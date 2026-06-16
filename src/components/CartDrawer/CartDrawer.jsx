import React, { useState } from "react";
import { X, ShoppingBag, Plus, Minus, Trash2, ArrowRight, Truck, CheckCircle, MapPin, Phone, CreditCard } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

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
  customer
}) {
  const [checkoutStep, setCheckoutStep] = useState("cart"); // 'cart' | 'form' | 'success'
  const [promoCode, setPromoCode] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);

  const handleProceedToCheckout = () => {
    if (checkoutUrl && checkoutUrl !== "https://checkout.shopify.com" && !checkoutUrl.includes("checkout.shopify.com")) {
      
      // TASK 5: CHECKOUT DEBUGGING
      console.log("--- SHOPIFY CHECKOUT DIAGNOSTICS ---", {
        cartId,
        checkoutUrl,
        buyerIdentity,
        customerEmail: customer?.email,
        customerPhone: customer?.phone,
        defaultAddress: customer?.defaultAddress
      });

      let finalCheckoutUrl = checkoutUrl;

      // TASK 7: FALLBACK URL PREFILL IMPLEMENTATION
      if (customer) {
        const urlObj = new URL(checkoutUrl);
        if (customer.email) {
          urlObj.searchParams.append('checkout[email]', customer.email);
        }
        
        const addr = customer.defaultAddress;
        if (addr) {
          if (addr.firstName) urlObj.searchParams.append('checkout[shipping_address][first_name]', addr.firstName);
          if (addr.lastName) urlObj.searchParams.append('checkout[shipping_address][last_name]', addr.lastName);
          if (addr.address1) urlObj.searchParams.append('checkout[shipping_address][address1]', addr.address1);
          if (addr.address2) urlObj.searchParams.append('checkout[shipping_address][address2]', addr.address2);
          if (addr.city) urlObj.searchParams.append('checkout[shipping_address][city]', addr.city);
          if (addr.province) urlObj.searchParams.append('checkout[shipping_address][province]', addr.province);
          if (addr.zip) urlObj.searchParams.append('checkout[shipping_address][zip]', addr.zip);
          if (addr.country) urlObj.searchParams.append('checkout[shipping_address][country]', addr.country);
          if (addr.phone) urlObj.searchParams.append('checkout[shipping_address][phone]', addr.phone);
        } else if (customer.firstName || customer.lastName || customer.phone) {
          if (customer.firstName) urlObj.searchParams.append('checkout[shipping_address][first_name]', customer.firstName);
          if (customer.lastName) urlObj.searchParams.append('checkout[shipping_address][last_name]', customer.lastName);
          if (customer.phone) urlObj.searchParams.append('checkout[shipping_address][phone]', customer.phone);
        }
        
        finalCheckoutUrl = urlObj.toString();
        console.log("Appended Fallback Prefill URL:", finalCheckoutUrl);
      }

      window.location.href = finalCheckoutUrl;
    } else {
      setCheckoutStep("form");
    }
  };

  // Delivery Courier Address parameters
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Karachi");
  const [phone, setPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cod");

  const [errorText, setErrorText] = useState("");
  const [generatedInvoice, setGeneratedInvoice] = useState("");
  const [generatedTCS, setGeneratedTCS] = useState("");

  // Managed gracefully inside Framer Motion AnimatePresence below

  const FREE_SHIPPING_LIMIT = 5000;
  const subtotal = cart.reduce((acc, item) => acc + (item?.product?.price || 0) * (item?.quantity || 1), 0);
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
    if (!phone.startsWith("03") || phone.length < 11) {
      setErrorText("Kindly specify a valid PAK mobile phone number starting with '03' (11 digits).");
      return;
    }

    // Success generation codes
    const invoiceNum = `NK-${Math.floor(100000 + Math.random() * 900000)}`;
    const tcsNum = `TCS-${Math.floor(1000000 + Math.random() * 9000000)}`;
    setGeneratedInvoice(invoiceNum);
    setGeneratedTCS(tcsNum);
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

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#1C1B19]/70 backdrop-blur-sm flex justify-end"
          id="cart-luggage-drawer"
        >
          {/* Backdrop absolute click handler */}
          <div className="absolute inset-0 cursor-crosshair" onClick={onClose}></div>

          {/* Cart side pane with Framer Motion slide */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.3, ease: "easeOut" }}
            className="bg-white w-full max-w-md h-full shadow-2xl relative z-40 flex flex-col justify-between border-l border-[#F0EAE1] font-poppins"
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
                ? "Your order qualifies for FREE TCS express shipment across India!"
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
                  {cart.map((item) => (
                    <div
                      key={`${item?.product?.id}-${item?.selectedColor?.name || "default"}`}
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

                        <p className="text-[10px] text-[#8A847A] font-poppins mt-1 flex items-center gap-1">
                          <span
                            className="w-2.5 h-2.5 rounded-full inline-block border border-stone-300"
                            style={{ backgroundColor: item?.selectedColor?.hex || "#CCCCCC" }}
                          ></span>
                          <span>Color: {item?.selectedColor?.name || "Default"}</span>
                        </p>

                        <p className="text-xs font-poppins font-bold text-[#1C1B19] mt-2">
                          Rs. {(item?.product?.price || 0).toLocaleString()}
                        </p>

                        <div className="flex items-center justify-between mt-3">
                          <div className="flex items-center border border-[#DDD2BE] rounded bg-white">
                            <button
                              onClick={() => onUpdateQuantity(item?.product?.id, Math.max(1, (item?.quantity || 1) - 1), item?.selectedColor?.name)}
                              className="px-2 py-1 text-[#8A847A] hover:text-[#1C1B19] font-poppins text-xs focus:outline-none cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-3 font-poppins text-xs font-semibold text-stone-900 leading-none">
                              {item?.quantity || 1}
                            </span>
                            <button
                              onClick={() => onUpdateQuantity(item?.product?.id, (item?.quantity || 1) + 1, item?.selectedColor?.name)}
                              className="px-2 py-1 text-[#8A847A] hover:text-[#1C1B19] font-poppins text-xs focus:outline-none cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <div className="text-xs font-poppins text-stone-500">
                            Sub: Rs. {((item?.product?.price || 0) * (item?.quantity || 1)).toLocaleString()}
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => onRemoveItem(item?.product?.id, item?.selectedColor?.name)}
                        className="absolute top-3 right-3 text-[#8A847A] hover:text-red-600 transition-colors cursor-pointer"
                        title="Remove specimen"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}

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
                Please complete the authentic shipping parameters below to unlock the secure courier track. We'll dispatch your fabric length with secure TCS Express across India.
              </p>

              <div className="flex flex-col font-poppins">
                <label className="text-[9px] font-poppins font-bold text-[#1C1B19] tracking-wider mb-1 uppercase">
                  RECIPIENT FULL NAME *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Salim Raja"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#FAF9F6] border border-[#DDD2BE] rounded-xl px-4 py-2.5 text-sm font-sans focus:outline-none focus:border-[#C5A880]"
                />
              </div>

              <div className="flex flex-col font-poppins">
                <label className="text-[9px] font-poppins font-bold text-[#1C1B19] tracking-wider mb-1 uppercase">
                  PAK SHIP PHONE * (COURIER MUST VERIFY VIA CALL)
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#8A847A] absolute left-3.5 top-3.5" />
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 03217654321"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-[#FAF9F6] border border-[#DDD2BE] rounded-xl pl-11 pr-4 py-2.5 text-sm font-sans focus:outline-none focus:border-[#C5A880]"
                  />
                </div>
                <span className="text-[9px] font-poppins text-stone-400 mt-1">
                  11 digits long, starting with 03 (e.g. 03XXXXXXXXX).
                </span>
              </div>

              <div className="flex flex-col font-poppins">
                <label className="text-[9px] font-poppins font-bold text-[#1C1B19] tracking-wider mb-1 uppercase">
                  SHIP METROPOLITAN CITY
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#8A847A] absolute left-3.5 top-3.5" />
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-[#FAF9F6] border border-[#DDD2BE] rounded-xl pl-11 pr-4 py-2.5 text-sm font-sans focus:outline-none focus:border-[#C5A880] cursor-pointer"
                  >
                    <option value="Karachi">Karachi (Flagship HQ)</option>
                    <option value="Lahore">Lahore Outpost</option>
                    <option value="Islamabad">Islamabad Pavilion</option>
                    <option value="Multan">Multan Outpost</option>
                    <option value="Peshawar">Peshawar Depot</option>
                    <option value="Rawalpindi">Rawalpindi Hub</option>
                    <option value="Faisalabad">Faisalabad</option>
                    <option value="Quetta">Quetta</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col font-poppins">
                <label className="text-[9px] font-poppins font-bold text-[#1C1B19] tracking-wider mb-1 uppercase">
                  STREET ADDRESS / SECTOR / HOUSE PARAMETERS *
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="e.g. Bungalow 112, Lane 8, DHA Phase 6"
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
                    TCS EXPRESS WAY-BILL INVOICE
                  </span>
                  <span className="text-[10px] font-poppins text-emerald-400 font-semibold uppercase">
                    ✓ STATUS: DISPATCHED
                  </span>
                </div>

                <div className="flex flex-col gap-1.5 text-xs font-sans font-light text-[#EBE6DD]">
                  <p><strong>RECIPIENT NAME:</strong> {name}</p>
                  <p><strong>METRO REGION:</strong> {city}, India</p>
                  <p><strong>REQUISITED LUGGAGE:</strong> {cart.reduce((acc, item) => acc + item.quantity, 0)} Premium Suit(s)</p>
                  <p><strong>TCS SECURE TRACKING:</strong> <span className="text-[#C5A880] font-poppins font-bold underline">{generatedTCS}</span></p>
                  <p><strong>TRANSACT AMOUNT:</strong> Rs. {grandTotal.toLocaleString()}</p>
                  <p><strong>METHODOLOGY:</strong> {paymentMethod === "cod" ? "Cash on Delivery (Verified COD)" : "Authorized Card Processing"}</p>
                </div>

                <div className="mt-5 border-t border-white/10 pt-3.5">
                  <div className="flex items-center justify-between text-[9px] font-poppins text-[#C5A880]">
                    <span>SECURED (COD)</span>
                    <span>TCS WAREHOUSE</span>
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
                A verification call has been dispatched to {phone}. Your premium unstitched package will arrive at {address} within 48 to 72 hours.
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
                <span>Nationwide TCS Express Shipping:</span>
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
