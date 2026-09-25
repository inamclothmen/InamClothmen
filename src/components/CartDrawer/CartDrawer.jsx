import React, { useState, useEffect } from "react";
import { X, ShoppingBag, Plus, Minus, Trash2, ArrowRight, Truck, CheckCircle, MapPin, Phone, CreditCard } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { trackBeginCheckout, trackPurchase } from "../../services/analytics";

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  checkoutUrl,
  cartId,
  buyerIdentity,
  customer,
  onLoginRequest
}) {
  const [checkoutStep, setCheckoutStep] = useState("cart"); // 'cart' | 'form' | 'success'
  const [promoCode, setPromoCode] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);

  const handleProceedToCheckout = () => {
    trackBeginCheckout(cart, grandTotal, promoApplied ? "HERITAGE10" : null);
    localStorage.setItem("inam_checkout_source", "cart");
    sessionStorage.setItem("inam_checkout_source", "cart");
    localStorage.removeItem("inam_buy_now_item");
    sessionStorage.removeItem("inam_buy_now_item");
    window.history.pushState(null, "", "/checkout");
    window.dispatchEvent(new Event("popstate"));
    onClose();
  };

  // Delivery Courier Address parameters
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Delhi");
  const [phone, setPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cod");

  const [errorText, setErrorText] = useState("");
  const [generatedInvoice, setGeneratedInvoice] = useState("");
  const [generatedTracking, setGeneratedTracking] = useState("");

  // Managed gracefully inside Framer Motion AnimatePresence below

  const FREE_SHIPPING_LIMIT = 5000;
  const getItemUnits = (item) => (item?.meterLength && item.meterLength > 0 ? item.meterLength : (item?.quantity || 1));
  const subtotal = cart.reduce((acc, item) => acc + (item?.product?.price || 0) * getItemUnits(item), 0);
  const shippingFee = subtotal >= FREE_SHIPPING_LIMIT ? 0 : 250;
  const promoDiscount = promoApplied ? subtotal * 0.1 : 0; // 10% off
  const grandTotal = subtotal + shippingFee - promoDiscount;
  const shippingPercentage = Math.min((subtotal / FREE_SHIPPING_LIMIT) * 100, 100);

  const applyPromo = () => {
    if (promoCode.toUpperCase() === "HERITAGE10") {
      setPromoApplied(true);
      setErrorText("");
    } else {
      setErrorText("Invalid promo code. Use 'HERITAGE10' for 10% off.");
    }
  };

  const handleCheckoutSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !address.trim() || !phone.trim()) {
      setErrorText("Please fill in all courier parameters.");
      return;
    }
    const cleanPhone = phone.replace(/\D/g, "");
    if (cleanPhone.length < 10) {
      setErrorText("Kindly specify a valid 10-digit Indian mobile phone number.");
      return;
    }

    // Success generation codes
    const invoiceNum = `INAM-${Math.floor(100000 + Math.random() * 900000)}`;
    const trackNum = `EXP-${Math.floor(1000000 + Math.random() * 9000000)}`;
    setGeneratedInvoice(invoiceNum);
    setGeneratedTracking(trackNum);

    // GA4 Purchase Tracking
    trackPurchase({
      transactionId: invoiceNum,
      items: cart,
      value: grandTotal,
      shipping: shippingFee,
      coupon: promoApplied ? promoCode : undefined,
    });

    setErrorText("");
    setCheckoutStep("success");
  };

  const resetAfterSuccess = () => {
    onClearCart();
    setCheckoutStep("cart");
    setName("");
    setAddress("");
    setPhone("");
    setPromoCode("");
    setPromoApplied(false);
    onClose();
  };

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";
      document.body.style.touchAction = "none";
    } else {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
      document.body.style.touchAction = "";
    }
  }, [isOpen]);

  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
  const drawerVariants = isMobile
    ? {
        initial: { y: "100%" },
        animate: { y: 0 },
        exit: { y: "100%" },
      }
    : {
        initial: { x: "100%" },
        animate: { x: 0 },
        exit: { x: "100%" },
      };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-[#1C1B19]/70 backdrop-blur-sm flex flex-col md:flex-row md:justify-end"
          id="cart-luggage-drawer"
        >
          {/* Backdrop absolute click handler */}
          <div className="absolute inset-0 cursor-crosshair" onClick={onClose}></div>

          {/* Cart side pane with Framer Motion slide */}
          <motion.div
            initial="initial"
            animate="animate"
            exit="exit"
            variants={drawerVariants}
            transition={{ type: "tween", duration: 0.3, ease: "easeOut" }}
            className={`bg-white shadow-2xl relative z-40 flex flex-col justify-between font-poppins overflow-hidden ${
              isMobile 
                ? "w-full h-[100dvh] mt-auto border-t border-[#F0EAE1]" 
                : "w-full max-w-md h-[100dvh] border-l border-[#F0EAE1] ml-auto"
            }`}
          >
        
        {/* Drawer Header */}
        <div className="p-4 border-b border-[#F0EAE1] bg-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#C5A880]" />
            <h2 className="font-poppins text-lg md:text-xl font-medium text-[#1C1B19]">
              {checkoutStep === "cart" && "Your Suiting Luggage"}
              {checkoutStep === "form" && "Courier Dispatch Details"}
              {checkoutStep === "success" && "Fabric Dispatched!"}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-[#8A847A] hover:bg-[#FAF9F6] hover:text-[#1C1B19] transition-colors cursor-pointer"
            aria-label="Close cart drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 1. FREE SHIPPING PROGRESS BAR */}
        {checkoutStep === "cart" && cart.length > 0 && (
          <div className="bg-[#FAF3E7] px-4 py-3 border-b border-[#EADFC7] text-left">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[9px] font-poppins font-bold text-[#1C1B19]">
                NATIONWIDE DELIVERY EXPEDIENT
              </span>
              <span className="text-[10px] font-poppins text-[#C5A880] font-bold">
                {shippingPercentage === 100
                  ? "FREE SHIPPING UNLOCKED!"
                  : `Rs. ${(FREE_SHIPPING_LIMIT - subtotal).toLocaleString()} remaining`}
              </span>
            </div>

            {/* Visual Progress bar */}
            <div className="w-full bg-white/40 rounded-none h-1.5 overflow-hidden">
              <div
                className="bg-[#C5A880] h-full transition-all duration-500 rounded-none"
                style={{ width: `${shippingPercentage}%` }}
              ></div>
            </div>

            <p className="text-[10px] text-[#8A847A] font-sans mt-1.5 flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-[#C5A880]" />
              {shippingPercentage === 100
                ? "Your order qualifies for FREE express shipment across India!"
                : "Add Rs. 5,000 or above to bypass standard Rs. 250 shipping fees."}
            </p>
          </div>
        )}

        {/* 2. BODY CONTENT AREA */}
        <div className="flex-1 overflow-y-auto p-4 md:p-5 text-left">
          
          {/* STEP A: NORMAL CART LIST */}
          {checkoutStep === "cart" && (
            <>
              {cart.length === 0 ? (
                <div className="text-center py-20 flex flex-col items-center justify-center">
                  <ShoppingBag className="w-16 h-16 text-[#DDD2BE] mb-4 stroke-1" />
                  <p className="font-poppins text-lg font-medium text-[#1C1B19]">Your luggage is empty</p>
                  <p className="text-xs text-[#8A847A] font-sans mt-2 max-w-xs leading-relaxed font-light">
                    Explore INAM's premium linen, high-glow Bosky silk, or executive wash & wear to start tailoring your heritage wardrobes.
                  </p>
                  <button
                    onClick={onClose}
                    className="mt-6 px-6 py-3 bg-stone-900 text-[#FAF8F5] hover:bg-[#C5A880] hover:text-stone-900 text-xs font-poppins font-bold tracking-widest rounded-xl hover:shadow-lg transition-all duration-300 cursor-pointer outline-none"
                  >
                    CONTINUE SHOPPING
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {cart.map((item) => {
                    const itemKey = item?.id || item?.variantId || `${item?.product?.id}-${item?.selectedColor?.name || "default"}`;
                    const variantText = item?.variantTitle || (item?.selectedOptions && item.selectedOptions.length > 0 && !item.selectedOptions.every(o => o.name?.toLowerCase() === 'title' && o.value === 'Default Title')
                      ? item.selectedOptions.map(o => `${o.name}: ${o.value}`).join(' | ')
                      : null);

                    const isMeter = Boolean(item?.isMeterSelling || item?.meterLength || item?.lengthDisplay);
                    const meterLength = item?.meterLength || (isMeter ? item?.quantity : null);
                    const lineUnits = isMeter && meterLength ? meterLength : (item?.quantity || 1);
                    const lineTotal = (item?.product?.price || 0) * lineUnits;

                    return (
                      <div
                        key={itemKey}
                        className="flex items-start gap-4 p-3 bg-[#FAF9F6] border border-[#F0EAE1] rounded-none relative group hover:border-[#C5A880] transition-all"
                      >
                        <img
                          src={item?.product?.image}
                          alt={item?.product?.name || "Product"}
                          className="w-16 h-20 object-cover rounded-none bg-[#FAF8F5] border"
                          referrerPolicy="no-referrer"
                        />

                        <div className="flex-1 min-w-0 text-left">
                          <span className="text-[9px] font-poppins text-[#C5A880] tracking-widest font-semibold block uppercase">
                            {(item?.product?.category || "Standard").toUpperCase()} COLLECTION
                          </span>

                          <h4 className="font-poppins text-sm font-medium text-[#1C1B19] leading-tight truncate pr-6 mt-0.5">
                            {item?.product?.name || "Premium Item"}
                          </h4>

                          {isMeter && meterLength ? (
                            <div className="flex items-center gap-1.5 flex-wrap mt-1">
                              <span className="bg-[#1C1B19] text-white px-2 py-0.5 rounded-full text-[10px] font-medium font-poppins">
                                Length: {meterLength} Meter
                              </span>
                              <span className="bg-white text-stone-700 px-2 py-0.5 rounded-full border border-stone-200 text-[10px] font-medium font-poppins">
                                Rate: Rs. {(item?.product?.price || 0).toLocaleString()} / Meter
                              </span>
                            </div>
                          ) : (
                            <>
                              {variantText && (
                                <p className="text-[10px] text-[#8A847A] font-poppins font-medium mt-1">
                                  {variantText}
                                </p>
                              )}
                            </>
                          )}

                          {item?.selectedColor && item.selectedColor.name !== "Default" && !variantText?.includes(item.selectedColor.name) && (
                            <p className="text-[10px] text-[#8A847A] font-poppins mt-1 flex items-center gap-1">
                              <span
                                className="w-2.5 h-2.5 rounded-full inline-block border border-stone-300"
                                style={{ backgroundColor: item?.selectedColor?.hex || "#CCCCCC" }}
                              ></span>
                              <span>Color: {item?.selectedColor?.name}</span>
                            </p>
                          )}

                          <p className="text-xs font-poppins font-bold text-[#1C1B19] mt-2">
                            Rs. {(item?.product?.price || 0).toLocaleString()}{isMeter ? " / Meter" : ""}
                          </p>

                          <div className="flex items-center justify-between mt-3">
                            <div className="flex items-center border border-[#DDD2BE] rounded bg-white">
                              {isMeter ? (
                                <span className="px-2.5 py-1 font-poppins text-xs font-bold text-stone-900 leading-none">
                                  {meterLength}m
                                </span>
                              ) : (
                                <>
                                  <button
                                    onClick={() => onUpdateQuantity(item?.variantId || item?.product?.id, Math.max(1, (item?.quantity || 1) - 1), item?.selectedColor?.name)}
                                    className="px-2 py-1 text-[#8A847A] hover:text-[#1C1B19] font-poppins text-xs focus:outline-none cursor-pointer"
                                    aria-label={`Decrease quantity of ${item?.product?.name}`}
                                  >
                                    <Minus className="w-3 h-3" />
                                  </button>
                                  <span className="px-3 font-poppins text-xs font-semibold text-stone-900 leading-none">
                                    {item?.quantity || 1}
                                  </span>
                                  <button
                                    onClick={() => onUpdateQuantity(item?.variantId || item?.product?.id, (item?.quantity || 1) + 1, item?.selectedColor?.name)}
                                    className="px-2 py-1 text-[#8A847A] hover:text-[#1C1B19] font-poppins text-xs focus:outline-none cursor-pointer"
                                    aria-label={`Increase quantity of ${item?.product?.name}`}
                                  >
                                    <Plus className="w-3 h-3" />
                                  </button>
                                </>
                              )}
                            </div>

                            <div className="text-xs font-poppins text-stone-500">
                              Sub: Rs. {lineTotal.toLocaleString()}
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => onRemoveItem(item?.variantId || item?.product?.id, item?.selectedColor?.name)}
                          className="absolute top-3 right-3 text-[#8A847A] hover:text-red-600 transition-colors cursor-pointer"
                          title="Remove specimen"
                          aria-label={`Remove ${item?.product?.name} from cart`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}

                  {/* Promo vouchers apply segment */}
                  <div className="mt-4 border-t border-dashed border-[#DDD2BE] pt-4 text-left">
                    <span className="text-[10px] font-poppins tracking-widest text-[#1C1B19] font-bold block mb-1.5 uppercase">
                      DO YOU HAVE A DESIGNER COUPON?
                    </span>
                    <div className="flex items-center gap-2 font-poppins">
                      <input
                        type="text"
                        placeholder="e.g. HERITAGE10"
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value)}
                        className="flex-1 bg-[#FAF9F6] border border-[#DDD2BE] rounded-xl px-3.5 py-2.5 text-xs font-poppins uppercase focus:outline-none focus:border-[#C5A880]"
                        aria-label="Enter promotional code"
                      />
                      <button
                        onClick={applyPromo}
                        className="px-4 py-2.5 bg-stone-900 text-white hover:bg-[#C5A880] hover:text-stone-900 text-xs font-poppins font-bold rounded-xl transition-all duration-300 cursor-pointer outline-none"
                      >
                        APPLY
                      </button>
                    </div>
                    {promoApplied && (
                      <p className="text-[10px] text-green-600 font-poppins mt-1.5 flex items-center gap-1">
                        ✓ Voucher code 'HERITAGE10' successfully matched! 10% subtotal deducted.
                      </p>
                    )}
                    {errorText && (
                      <p className="text-[10px] text-red-500 font-poppins mt-1.5">
                        {errorText}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </>
          )}

          {/* STEP B: SECURE SHIPPING FORM FOR COURIER CHECKOUT */}
          {checkoutStep === "form" && (
            <form onSubmit={handleCheckoutSubmit} className="flex flex-col gap-4 text-left animate-fadeIn">
              <p className="text-xs text-stone-600 leading-relaxed font-sans font-light mb-1">
                Please complete the shipping details below. We will dispatch your order with express courier delivery across India.
              </p>

              <div className="flex flex-col font-poppins">
                <label className="text-[9px] font-poppins font-bold text-[#1C1B19] tracking-wider mb-1 uppercase">
                  RECIPIENT FULL NAME *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mohd. Aamir"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#FAF9F6] border border-[#DDD2BE] rounded-xl px-4 py-2.5 text-sm font-sans focus:outline-none focus:border-[#C5A880]"
                />
              </div>

              <div className="flex flex-col font-poppins">
                <label className="text-[9px] font-poppins font-bold text-[#1C1B19] tracking-wider mb-1 uppercase">
                  PHONE NUMBER * (COURIER MUST VERIFY VIA CALL/SMS)
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#8A847A] absolute left-3.5 top-3.5" />
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 9812345678"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-[#FAF9F6] border border-[#DDD2BE] rounded-xl pl-11 pr-4 py-2.5 text-sm font-sans focus:outline-none focus:border-[#C5A880]"
                  />
                </div>
                <span className="text-[9px] font-poppins text-stone-400 mt-1">
                  10-digit Indian mobile number (e.g. 98XXXXXXXX).
                </span>
              </div>

              <div className="flex flex-col font-poppins">
                <label className="text-[9px] font-poppins font-bold text-[#1C1B19] tracking-wider mb-1 uppercase">
                  SHIP CITY / METRO REGION *
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#8A847A] absolute left-3.5 top-3.5" />
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-[#FAF9F6] border border-[#DDD2BE] rounded-xl pl-11 pr-4 py-2.5 text-sm font-sans focus:outline-none focus:border-[#C5A880] cursor-pointer"
                  >
                    <option value="Delhi">Delhi (Flagship Store)</option>
                    <option value="Mumbai">Mumbai</option>
                    <option value="Bengaluru">Bengaluru</option>
                    <option value="Kolkata">Kolkata</option>
                    <option value="Hyderabad">Hyderabad</option>
                    <option value="Chennai">Chennai</option>
                    <option value="Ahmedabad">Ahmedabad</option>
                    <option value="Pune">Pune</option>
                    <option value="Jaipur">Jaipur</option>
                    <option value="Lucknow">Lucknow</option>
                    <option value="Other">Other City (All India)</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col font-poppins">
                <label className="text-[9px] font-poppins font-bold text-[#1C1B19] tracking-wider mb-1 uppercase">
                  STREET ADDRESS / HOUSE NUMBER / LANDMARK *
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="e.g. House No. 12, Main Road, Near Noorani Market"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-[#FAF9F6] border border-[#DDD2BE] rounded-xl px-4 py-2.5 text-sm font-sans focus:outline-none focus:border-[#C5A880]"
                />
              </div>

              <div className="flex flex-col">
                <label className="text-[9px] font-poppins font-bold text-[#1C1B19] tracking-wider mb-1 uppercase">
                  DELIVERY PAYMENT TYPE
                </label>
                <div className="grid grid-cols-2 gap-3 mt-1 font-poppins">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("cod")}
                    className={`p-3.5 border rounded-xl flex flex-col justify-center items-center transition-all duration-300 shadow-sm hover:shadow-md cursor-pointer ${
                      paymentMethod === "cod"
                        ? "border-[#C5A880] bg-[#FAF3E7] text-[#1C1B19] font-bold"
                        : "border-[#DDD2BE]/75 text-stone-600 bg-white hover:border-[#1C1B19]"
                    }`}
                  >
                    <span className="text-xs font-poppins font-bold">CASH ON DELIVERY</span>
                    <span className="text-[9px] font-sans text-stone-500 mt-0.5">COD SECURED</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("card")}
                    className={`p-3.5 border rounded-xl flex flex-col justify-center items-center transition-all duration-300 shadow-sm hover:shadow-md cursor-pointer ${
                      paymentMethod === "card"
                        ? "border-[#C5A880] bg-[#FAF3E7] text-[#1C1B19] font-bold"
                        : "border-[#DDD2BE]/75 text-stone-600 bg-white hover:border-[#1C1B19]"
                    }`}
                  >
                    <span className="text-xs font-poppins font-bold">CARD SECURE</span>
                    <span className="text-[9px] font-sans text-stone-500 mt-0.5">VISA / MASTERCARD</span>
                  </button>
                </div>
              </div>

              {errorText && (
                <p className="text-xs font-poppins text-red-500 bg-red-50 rounded-xl p-3 border border-red-200 mt-2">
                  ⚠ {errorText}
                </p>
              )}

              <button
                type="submit"
                className="w-full mt-5 py-4 bg-stone-900 hover:bg-[#C5A880] text-white hover:text-stone-900 text-xs font-poppins font-bold tracking-widest rounded-full transition-all duration-300 flex items-center justify-center gap-2.5 cursor-pointer shadow-md hover:shadow-lg hover:-translate-y-0.5 active:scale-[0.98] outline-none"
              >
                <span>EXECUTE VERIFIED DISPATCH</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setCheckoutStep("cart")}
                className="w-full text-center text-xs font-poppins text-[#8A847A] hover:text-[#1C1B19] underline py-1 cursor-pointer"
              >
                Return to shopping bag
              </button>
            </form>
          )}

          {/* STEP C: SUCCESSFUL CHECKOUT */}
          {checkoutStep === "success" && (
            <div className="text-center py-6 flex flex-col items-center justify-center animate-scaleIn text-left">
              <div className="w-16 h-16 bg-green-50 text-green-600 rounded-full flex items-center justify-center mb-4 border border-green-200">
                <CheckCircle className="w-10 h-10" />
              </div>

              <h3 className="font-poppins text-xl md:text-2xl text-[#1C1B19] font-medium leading-snug">
                Heritage Fabrics Dispatched!
              </h3>
              <p className="text-sm text-green-600 font-poppins mt-1 font-bold">
                ORDER SECURED: {generatedInvoice}
              </p>

              <div className="w-full bg-[#1C1B19] text-white p-5 rounded-2xl border border-[#C5A880] mt-6 text-left shadow-none font-poppins">
                <div className="flex items-center justify-between border-b border-white/20 pb-2.5 mb-3">
                  <span className="text-[9px] font-poppins tracking-widest text-[#C5A880] uppercase">
                    EXPRESS COURIER WAY-BILL INVOICE
                  </span>
                  <span className="text-[10px] font-poppins text-emerald-400 font-semibold uppercase">
                    ✓ STATUS: DISPATCHED
                  </span>
                </div>

                <div className="flex flex-col gap-1.5 text-xs font-sans font-light text-[#EBE6DD]">
                  <p><strong>RECIPIENT NAME:</strong> {name}</p>
                  <p><strong>METRO REGION:</strong> {city}, India</p>
                  <p><strong>REQUISITED LUGGAGE:</strong> {cart.reduce((acc, item) => acc + item.quantity, 0)} Premium Suit(s)</p>
                  <p><strong>EXPRESS TRACKING:</strong> <span className="text-[#C5A880] font-poppins font-bold underline">{generatedTracking}</span></p>
                  <p><strong>TRANSACT AMOUNT:</strong> Rs. {grandTotal.toLocaleString()}</p>
                  <p><strong>METHODOLOGY:</strong> {paymentMethod === "cod" ? "Cash on Delivery (Verified COD)" : "Authorized Card Processing"}</p>
                </div>

                <div className="mt-5 border-t border-white/10 pt-3.5">
                  <div className="flex items-center justify-between text-[9px] font-poppins text-[#C5A880]">
                    <span>SECURED (COD)</span>
                    <span>DISPATCH HUB</span>
                    <span className="text-stone-400">IN TRANSIT</span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-2">
                    <div className="h-1.5 bg-green-500 rounded-full flex-1"></div>
                    <div className="h-1.5 bg-green-500 rounded-full flex-1"></div>
                    <div className="h-1.5 bg-stone-700 rounded-full flex-1 animate-pulse"></div>
                  </div>
                </div>
              </div>

              <p className="text-xs text-stone-550 font-sans leading-relaxed mt-6 text-center max-w-sm font-light">
                A verification message has been dispatched to {phone}. Your premium package will arrive at {address} within 48 to 72 hours.
              </p>

              <button
                onClick={resetAfterSuccess}
                className="mt-8 w-full py-4 bg-[#C5A880] hover:bg-stone-900 text-white rounded-full text-xs font-poppins font-bold tracking-widest transition-all duration-300 cursor-pointer shadow-md hover:shadow-lg hover:-translate-y-0.5 outline-none"
              >
                <span>PROCEED & BACK TO MAIN SHOP</span>
              </button>
            </div>
          )}

        </div>

        {/* 3. ORDER SUMMARY FOOTER BLOCK */}
        {checkoutStep !== "success" && cart.length > 0 && (
          <div className="p-4 md:p-5 border-t border-[#F0EAE1] bg-[#FAF9F6] text-left">
            <div className="flex flex-col gap-2.5 text-xs text-[#5C564E] font-sans pb-4 border-b border-[#F5EFE6]">
              <div className="flex justify-between">
                <span>Fabric Subtotal:</span>
                <span className="font-poppins font-semibold text-[#1C1B19]">Rs. {subtotal.toLocaleString()}</span>
              </div>
              
              {promoApplied && (
                <div className="flex justify-between text-green-600">
                  <span>Specialist Coupon Discount (10%):</span>
                  <span className="font-poppins font-semibold">-Rs. {promoDiscount.toLocaleString()}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Nationwide Express Shipping:</span>
                <span className="font-poppins font-semibold text-[#1C1B19]">
                  {shippingFee === 0 ? "FREE" : `Rs. ${shippingFee.toLocaleString()}`}
                </span>
              </div>

              <div className="flex justify-between text-sm font-poppins font-bold text-[#1C1B19] pt-2 border-t border-[#F5EFE6]">
                <span>INVOICE GRAND TOTAL:</span>
                <span>Rs. {grandTotal.toLocaleString()}</span>
              </div>
            </div>

            {checkoutStep === "cart" && (
              <button
                onClick={handleProceedToCheckout}
                className="w-full mt-4 py-4 bg-stone-900 hover:bg-[#C5A880] text-white hover:text-stone-900 text-xs font-poppins font-bold tracking-widest rounded-full transition-all duration-300 flex items-center justify-center gap-2.5 cursor-pointer shadow-md hover:shadow-lg hover:-translate-y-0.5 active:scale-[0.98] outline-none"
              >
                <span>COLLECT & PROCEED TO CHECKOUT</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
