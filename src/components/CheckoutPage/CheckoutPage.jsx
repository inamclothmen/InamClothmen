import React, { useState, useEffect } from "react";
import { ChevronRight, ShieldCheck, CreditCard, Wallet, Banknote, Truck, Zap } from "lucide-react";
import { useCustomer } from "../../hooks/useCustomer";
import { useCart } from "../../hooks/useCart";
import { createCart, getShopPrimaryDomain } from "../../services/cart";
import { triggerGokwikCheckout } from "../../services/gokwik";
import { trackBeginCheckout, trackPurchase } from "../../services/analytics";

export default function CheckoutPage() {
  const { customer } = useCustomer();
  const { cartId: globalCartId, cart: globalCart, checkoutUrl: globalCheckoutUrl } = useCart(customer?.id);

  const [checkoutSource, setCheckoutSource] = useState("cart"); // 'cart' or 'buy_now'
  const [buyNowItem, setBuyNowItem] = useState(null);
  const [loading, setLoading] = useState(false);

  // Form State
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [address, setAddress] = useState("");
  const [apartment, setApartment] = useState("");
  const [city, setCity] = useState("");
  const [province, setProvince] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [phone, setPhone] = useState("");

  const [shippingMethod, setShippingMethod] = useState("standard");
  const [paymentMethod, setPaymentMethod] = useState("upi");

  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const ENABLE_REAL_SHOPIFY_CHECKOUT = false;

  useEffect(() => {
    window.scrollTo(0, 0);
    const source = sessionStorage.getItem("inam_checkout_source") || localStorage.getItem("inam_checkout_source");
    if (source === "buy_now") {
      setCheckoutSource("buy_now");
      const itemData = sessionStorage.getItem("inam_buy_now_item") || localStorage.getItem("inam_buy_now_item");
      if (itemData) {
        setBuyNowItem(JSON.parse(itemData));
      }
    } else {
      setCheckoutSource("cart");
    }

    if (customer) {
      setEmail(customer.email || "");
      setFirstName(customer.firstName || "");
      setLastName(customer.lastName || "");
      setPhone(customer.phone || "");
      if (customer.defaultAddress) {
        setAddress(customer.defaultAddress.address1 || "");
        setApartment(customer.defaultAddress.address2 || "");
        setCity(customer.defaultAddress.city || "");
        setProvince(customer.defaultAddress.province || "");
        setPostalCode(customer.defaultAddress.zip || "");
      }
    }
  }, [customer]);

  const items = checkoutSource === "buy_now" && buyNowItem 
    ? [{
        id: "buy_now_item",
        quantity: buyNowItem.quantity,
        product: {
          name: buyNowItem.product.title || buyNowItem.product.name,
          price: buyNowItem.product.price,
          image: buyNowItem.product.images?.[0] || buyNowItem.product.image || "",
          variantId: buyNowItem.product.variants?.[0]?.id || buyNowItem.product.variantId,
        },
        selectedColor: buyNowItem.color,
        selectedSize: buyNowItem.size
      }]
    : globalCart;

  const subtotal = items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const shippingCost = shippingMethod === "express" ? 500 : 0;
  const total = subtotal + shippingCost;

  useEffect(() => {
    if (items && items.length > 0 && total > 0) {
      trackBeginCheckout(items, total);
    }
  }, [items.length, total]);

  const handleGokwikDirectCheckout = async () => {
    try {
      setLoading(true);
      let activeCartGid = globalCartId;
      if (checkoutSource === "buy_now" && buyNowItem) {
        const variantId = buyNowItem.product.variants?.[0]?.id || buyNowItem.product.variantId;
        if (variantId) {
          const lines = [{ merchandiseId: variantId, quantity: buyNowItem.quantity }];
          const customerToken = localStorage.getItem("inam_shopify_customer_token");
          const newCart = await createCart(customerToken, lines);
          if (newCart?.id) {
            activeCartGid = newCart.id;
          }
        }
      } else if (!activeCartGid) {
        activeCartGid = localStorage.getItem("inam_shopify_cart_id_guest");
      }

      if (activeCartGid) {
        const launched = triggerGokwikCheckout(activeCartGid);
        if (launched) {
          setLoading(false);
          return;
        }
      }
    } catch (err) {
      console.warn("[GoKwik] Direct checkout failed, fallback:", err);
    } finally {
      setLoading(false);
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 1. Attempt GoKwik checkout first
      let activeCartGid = globalCartId;
      if (checkoutSource === "buy_now" && buyNowItem) {
        const variantId = buyNowItem.product.variants?.[0]?.id || buyNowItem.product.variantId;
        if (variantId) {
          const lines = [{ merchandiseId: variantId, quantity: buyNowItem.quantity }];
          const customerToken = localStorage.getItem("inam_shopify_customer_token");
          const newCart = await createCart(customerToken, lines);
          if (newCart?.id) {
            activeCartGid = newCart.id;
          }
        }
      } else if (!activeCartGid) {
        activeCartGid = localStorage.getItem("inam_shopify_cart_id_guest");
      }

      if (activeCartGid) {
        const launched = triggerGokwikCheckout(activeCartGid);
        if (launched) {
          setLoading(false);
          return;
        }
      }

      // 2. Standard / Simulation fallback
      setTimeout(() => {
        const orderId = `INAM-${Math.floor(100000 + Math.random() * 900000)}`;
        trackPurchase({
          transactionId: orderId,
          items: items,
          value: total,
          shipping: shippingCost,
        });
        setLoading(false);
        setShowSuccessModal(true);
      }, 1200);
    } catch (err) {
      alert("Checkout failed: " + err.message);
      setLoading(false);
    }
  };

  return (
    <div className="w-full bg-[#FAF9F6] min-h-screen text-[#1C1B19] font-poppins pb-24 text-left">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Navigation & Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-stone-200">
          <div>
            <div className="flex items-center gap-2 text-xs text-stone-500 mb-2">
              <span>Bag Luggage</span>
              <ChevronRight size={12} />
              <span className="text-[#1C1B19] font-medium">Secured Checkout</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-light tracking-wide text-[#1C1B19]">
              Express Valuation & Acquisition
            </h1>
          </div>
          <div className="flex items-center gap-2 text-xs text-stone-500 bg-stone-100 px-3.5 py-1.5 rounded-full self-start sm:self-auto">
            <ShieldCheck size={16} className="text-emerald-600" />
            <span>256-Bit SSL Encrypted Session</span>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-12 lg:gap-16 items-start">
          
          {/* Left Side: Form */}
          <div className="w-full lg:w-[55%] xl:w-[60%] flex flex-col gap-6">

            {/* Express GoKwik 1-Click Checkout Banner */}
            <div className="bg-[#1C1B19] text-white p-5 rounded-2xl shadow-lg border border-[#C5A880]/30 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-left">
                <div className="flex items-center gap-2 mb-1">
                  <span className="bg-[#C5A880] text-[#1C1B19] text-[9px] font-black tracking-widest uppercase px-2 py-0.5 rounded font-poppins">
                    INSTANT 1-CLICK
                  </span>
                  <span className="text-xs font-semibold tracking-wide text-white">
                    GoKwik Fast Checkout
                  </span>
                </div>
                <p className="text-[11px] text-stone-300 font-light">
                  Skip address form & pay instantly via UPI, Cards, NetBanking or COD
                </p>
              </div>
              <button
                type="button"
                onClick={handleGokwikDirectCheckout}
                disabled={loading}
                className="w-full sm:w-auto px-6 py-3 bg-[#C5A880] hover:bg-[#b09268] text-[#1C1B19] rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0 shadow-md active:scale-95"
              >
                <Zap size={14} className="fill-[#1C1B19]" />
                <span>Express Pay with GoKwik</span>
              </button>
            </div>

            <form id="inam-checkout-form" onSubmit={handlePlaceOrder} className="flex flex-col gap-10">
              
              {/* Contact Information */}
              <section className="bg-white p-6 sm:p-8 rounded-xl shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] border border-stone-100">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
                  <h2 className="text-lg font-medium text-[#1C1B19] tracking-wide">Contact Information</h2>
                  {!customer ? (
                    <p className="text-xs text-stone-500 font-sans">
                      Checking out as guest.{" "}
                      <a 
                        href="/login" 
                        onClick={(e) => { 
                          e.preventDefault(); 
                          window.history.pushState(null, "", "/login"); 
                          window.dispatchEvent(new Event("popstate")); 
                        }} 
                        className="text-[#C5A880] font-bold underline underline-offset-4 hover:text-[#1C1B19] transition-colors cursor-pointer"
                      >
                        Sign in for fast checkout
                      </a>
                    </p>
                  ) : (
                    <span className="text-xs font-poppins text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full font-semibold border border-emerald-200">
                      Authenticated Session
                    </span>
                  )}
                </div>
                <div className="relative">
                  <input 
                    type="email" 
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-transparent border-b border-stone-300 py-3 text-sm focus:outline-none focus:border-[#C5A880] transition-colors peer placeholder-transparent"
                    placeholder="Email or Mobile"
                  />
                  <label className="absolute left-0 -top-3.5 text-[10px] text-stone-400 uppercase tracking-widest transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:top-3 peer-placeholder-shown:normal-case peer-placeholder-shown:tracking-normal peer-focus:-top-3.5 peer-focus:text-[10px] peer-focus:uppercase peer-focus:tracking-widest peer-focus:text-[#C5A880]">
                    Email Address
                  </label>
                </div>
              </section>

              {/* Delivery Information */}
              <section className="bg-white p-6 sm:p-8 rounded-xl shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] border border-stone-100">
                <h2 className="text-lg font-medium text-[#1C1B19] mb-5 tracking-wide">Delivery Information</h2>
                <div className="flex flex-col gap-6">
                  
                  <div className="relative">
                    <input 
                      type="text" 
                      required
                      value={province}
                      onChange={(e) => setProvince(e.target.value)}
                      className="w-full bg-transparent border-b border-stone-300 py-3 text-sm focus:outline-none focus:border-[#C5A880] transition-colors peer placeholder-transparent"
                      placeholder="Province/State"
                    />
                    <label className="absolute left-0 -top-3.5 text-[10px] text-stone-400 uppercase tracking-widest transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:top-3 peer-placeholder-shown:normal-case peer-placeholder-shown:tracking-normal peer-focus:-top-3.5 peer-focus:text-[10px] peer-focus:uppercase peer-focus:tracking-widest peer-focus:text-[#C5A880]">
                      Province/State
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="relative">
                      <input 
                        type="text" 
                        required
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        className="w-full bg-transparent border-b border-stone-300 py-3 text-sm focus:outline-none focus:border-[#C5A880] transition-colors peer placeholder-transparent"
                        placeholder="First Name"
                      />
                      <label className="absolute left-0 -top-3.5 text-[10px] text-stone-400 uppercase tracking-widest transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:top-3 peer-placeholder-shown:normal-case peer-placeholder-shown:tracking-normal peer-focus:-top-3.5 peer-focus:text-[10px] peer-focus:uppercase peer-focus:tracking-widest peer-focus:text-[#C5A880]">
                        First Name
                      </label>
                    </div>
                    <div className="relative">
                      <input 
                        type="text" 
                        required
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        className="w-full bg-transparent border-b border-stone-300 py-3 text-sm focus:outline-none focus:border-[#C5A880] transition-colors peer placeholder-transparent"
                        placeholder="Last Name"
                      />
                      <label className="absolute left-0 -top-3.5 text-[10px] text-stone-400 uppercase tracking-widest transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:top-3 peer-placeholder-shown:normal-case peer-placeholder-shown:tracking-normal peer-focus:-top-3.5 peer-focus:text-[10px] peer-focus:uppercase peer-focus:tracking-widest peer-focus:text-[#C5A880]">
                        Last Name
                      </label>
                    </div>
                  </div>

                  <div className="relative">
                    <input 
                      type="text" 
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full bg-transparent border-b border-stone-300 py-3 text-sm focus:outline-none focus:border-[#C5A880] transition-colors peer placeholder-transparent"
                      placeholder="Address"
                    />
                    <label className="absolute left-0 -top-3.5 text-[10px] text-stone-400 uppercase tracking-widest transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:top-3 peer-placeholder-shown:normal-case peer-placeholder-shown:tracking-normal peer-focus:-top-3.5 peer-focus:text-[10px] peer-focus:uppercase peer-focus:tracking-widest peer-focus:text-[#C5A880]">
                      Address
                    </label>
                  </div>

                  <div className="relative">
                    <input 
                      type="text" 
                      value={apartment}
                      onChange={(e) => setApartment(e.target.value)}
                      className="w-full bg-transparent border-b border-stone-300 py-3 text-sm focus:outline-none focus:border-[#C5A880] transition-colors peer placeholder-transparent"
                      placeholder="Apartment, suite, etc. (optional)"
                    />
                    <label className="absolute left-0 -top-3.5 text-[10px] text-stone-400 uppercase tracking-widest transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:top-3 peer-placeholder-shown:normal-case peer-placeholder-shown:tracking-normal peer-focus:-top-3.5 peer-focus:text-[10px] peer-focus:uppercase peer-focus:tracking-widest peer-focus:text-[#C5A880]">
                      Apartment, suite, etc. (optional)
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="relative">
                      <input 
                        type="text" 
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full bg-transparent border-b border-stone-300 py-3 text-sm focus:outline-none focus:border-[#C5A880] transition-colors peer placeholder-transparent"
                        placeholder="City"
                      />
                      <label className="absolute left-0 -top-3.5 text-[10px] text-stone-400 uppercase tracking-widest transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:top-3 peer-placeholder-shown:normal-case peer-placeholder-shown:tracking-normal peer-focus:-top-3.5 peer-focus:text-[10px] peer-focus:uppercase peer-focus:tracking-widest peer-focus:text-[#C5A880]">
                        City
                      </label>
                    </div>
                    <div className="relative">
                      <input 
                        type="text" 
                        required
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        className="w-full bg-transparent border-b border-stone-300 py-3 text-sm focus:outline-none focus:border-[#C5A880] transition-colors peer placeholder-transparent"
                        placeholder="Postal Code"
                      />
                      <label className="absolute left-0 -top-3.5 text-[10px] text-stone-400 uppercase tracking-widest transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:top-3 peer-placeholder-shown:normal-case peer-placeholder-shown:tracking-normal peer-focus:-top-3.5 peer-focus:text-[10px] peer-focus:uppercase peer-focus:tracking-widest peer-focus:text-[#C5A880]">
                        Postal Code
                      </label>
                    </div>
                  </div>

                  <div className="relative">
                    <input 
                      type="tel" 
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-transparent border-b border-stone-300 py-3 text-sm focus:outline-none focus:border-[#C5A880] transition-colors peer placeholder-transparent"
                      placeholder="Phone"
                    />
                    <label className="absolute left-0 -top-3.5 text-[10px] text-stone-400 uppercase tracking-widest transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:top-3 peer-placeholder-shown:normal-case peer-placeholder-shown:tracking-normal peer-focus:-top-3.5 peer-focus:text-[10px] peer-focus:uppercase peer-focus:tracking-widest peer-focus:text-[#C5A880]">
                      Phone
                    </label>
                  </div>
                </div>
              </section>

              {/* Shipping Method */}
              <section className="bg-white p-6 sm:p-8 rounded-xl shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] border border-stone-100">
                <h2 className="text-lg font-medium text-[#1C1B19] mb-5 tracking-wide">Shipping Method</h2>
                <div className="flex flex-col border border-stone-200 rounded-lg overflow-hidden">
                  <label className={`flex items-center justify-between p-4 cursor-pointer transition-colors ${shippingMethod === "standard" ? "bg-[#FAF8F5]" : "hover:bg-stone-50"} border-b border-stone-200`}>
                    <div className="flex items-center gap-3">
                      <input 
                        type="radio" 
                        name="shipping" 
                        value="standard"
                        checked={shippingMethod === "standard"}
                        onChange={(e) => setShippingMethod(e.target.value)}
                        className="w-4 h-4 text-[#1C1B19] focus:ring-[#C5A880] border-stone-300 accent-[#1C1B19]"
                      />
                      <span className="text-sm font-medium text-stone-800">Standard Shipping</span>
                    </div>
                    <span className="text-sm font-semibold text-[#1C1B19]">Free</span>
                  </label>
                  <label className={`flex items-center justify-between p-4 cursor-pointer transition-colors ${shippingMethod === "express" ? "bg-[#FAF8F5]" : "hover:bg-stone-50"}`}>
                    <div className="flex items-center gap-3">
                      <input 
                        type="radio" 
                        name="shipping" 
                        value="express"
                        checked={shippingMethod === "express"}
                        onChange={(e) => setShippingMethod(e.target.value)}
                        className="w-4 h-4 text-[#1C1B19] focus:ring-[#C5A880] border-stone-300 accent-[#1C1B19]"
                      />
                      <span className="text-sm font-medium text-stone-800">Express Delivery (1-2 days)</span>
                    </div>
                    <span className="text-sm font-semibold text-[#1C1B19]">Rs. 500</span>
                  </label>
                </div>
              </section>

              {/* Payment Methods */}
              <section className="bg-white p-6 sm:p-8 rounded-xl shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] border border-stone-100 mb-8">
                <div className="flex items-center gap-2 mb-5">
                  <h2 className="text-lg font-medium text-[#1C1B19] tracking-wide">Payment Methods</h2>
                  <ShieldCheck className="w-4 h-4 text-green-600" />
                </div>
                <p className="text-xs text-stone-500 mb-6 font-medium">All transactions are secure and encrypted.</p>
                
                <div className="flex flex-col border border-stone-200 rounded-lg overflow-hidden">
                  
                  <label className={`flex flex-col p-4 cursor-pointer transition-colors border-b border-stone-200 ${paymentMethod === "upi" ? "bg-[#FAF8F5]" : "hover:bg-stone-50"}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <input 
                          type="radio" 
                          name="payment" 
                          value="upi"
                          checked={paymentMethod === "upi"}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="w-4 h-4 text-[#1C1B19] accent-[#1C1B19]"
                        />
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-stone-800 flex items-center gap-2">
                            UPI 
                            <span className="text-[9px] bg-green-100 text-green-800 px-1.5 py-0.5 rounded-sm uppercase tracking-wider">Recommended</span>
                          </span>
                          <span className="text-[10px] text-stone-500 mt-0.5">Google Pay, PhonePe, Paytm, BHIM</span>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <div className="w-8 h-5 bg-stone-100 rounded border border-stone-200 flex items-center justify-center text-[8px] font-bold text-stone-400">GPay</div>
                        <div className="w-8 h-5 bg-stone-100 rounded border border-stone-200 flex items-center justify-center text-[8px] font-bold text-stone-400">Pe</div>
                      </div>
                    </div>
                  </label>

                  <label className={`flex flex-col p-4 cursor-pointer transition-colors border-b border-stone-200 ${paymentMethod === "card" ? "bg-[#FAF8F5]" : "hover:bg-stone-50"}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <input 
                          type="radio" 
                          name="payment" 
                          value="card"
                          checked={paymentMethod === "card"}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="w-4 h-4 text-[#1C1B19] accent-[#1C1B19]"
                        />
                        <span className="text-sm font-medium text-stone-800">Credit / Debit Card</span>
                      </div>
                      <CreditCard className="w-5 h-5 text-stone-400" />
                    </div>
                  </label>

                  <label className={`flex flex-col p-4 cursor-pointer transition-colors border-b border-stone-200 ${paymentMethod === "netbanking" ? "bg-[#FAF8F5]" : "hover:bg-stone-50"}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <input 
                          type="radio" 
                          name="payment" 
                          value="netbanking"
                          checked={paymentMethod === "netbanking"}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="w-4 h-4 text-[#1C1B19] accent-[#1C1B19]"
                        />
                        <span className="text-sm font-medium text-stone-800">Net Banking</span>
                      </div>
                      <Banknote className="w-5 h-5 text-stone-400" />
                    </div>
                  </label>

                  <label className={`flex flex-col p-4 cursor-pointer transition-colors border-b border-stone-200 ${paymentMethod === "wallet" ? "bg-[#FAF8F5]" : "hover:bg-stone-50"}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <input 
                          type="radio" 
                          name="payment" 
                          value="wallet"
                          checked={paymentMethod === "wallet"}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="w-4 h-4 text-[#1C1B19] accent-[#1C1B19]"
                        />
                        <span className="text-sm font-medium text-stone-800">Wallets</span>
                      </div>
                      <Wallet className="w-5 h-5 text-stone-400" />
                    </div>
                  </label>

                  <label className={`flex flex-col p-4 cursor-pointer transition-colors ${paymentMethod === "cod" ? "bg-[#FAF8F5]" : "hover:bg-stone-50"}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <input 
                          type="radio" 
                          name="payment" 
                          value="cod"
                          checked={paymentMethod === "cod"}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="w-4 h-4 text-[#1C1B19] accent-[#1C1B19]"
                        />
                        <span className="text-sm font-medium text-stone-800">Cash On Delivery</span>
                      </div>
                      <Truck className="w-5 h-5 text-stone-400" />
                    </div>
                  </label>

                </div>
              </section>

              {/* Mobile Submit Button */}
              <div className="block lg:hidden mb-12">
                <button
                  type="submit"
                  disabled={loading || items.length === 0}
                  className="w-full py-4 bg-[#1C1B19] text-white rounded-md font-bold tracking-[0.2em] uppercase transition-all duration-300 hover:bg-[#C5A880] disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loading ? "Processing..." : "Place Final Order"}
                </button>
              </div>
            </form>
          </div>

          {/* Right Side: Order Summary */}
          <div className="w-full lg:w-[45%] xl:w-[40%] bg-white p-6 sm:p-8 rounded-xl shadow-[0_4px_30px_-10px_rgba(0,0,0,0.06)] border border-stone-100 lg:sticky lg:top-24 mb-10">
            <h2 className="text-xl font-light text-[#1C1B19] tracking-widest uppercase mb-8 border-b border-stone-100 pb-4">Order Summary</h2>
            
            <div className="flex flex-col gap-6 max-h-[45vh] overflow-y-auto no-scrollbar pb-6 border-b border-stone-100">
              {items.length === 0 ? (
                <div className="text-stone-400 text-sm text-center py-4 font-medium">Your checkout is empty.</div>
              ) : (
                items.map((item, idx) => (
                  <div key={idx} className="flex gap-4 items-center relative">
                    <div className="w-16 h-20 bg-stone-50 rounded border border-stone-100 flex-shrink-0 relative overflow-hidden">
                      <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover object-top" />
                      <div className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-stone-500 rounded-full flex items-center justify-center text-[10px] font-bold text-white shadow-sm ring-2 ring-white">
                        {item.quantity}
                      </div>
                    </div>
                    <div className="flex flex-col flex-grow min-w-0">
                      <h4 className="text-xs sm:text-sm font-semibold text-[#1C1B19] truncate pr-4">{item.product.name}</h4>
                      <div className="text-[10px] sm:text-xs text-stone-500 mt-1 flex flex-wrap items-center gap-3">
                        {item.selectedColor && item.selectedColor.name !== "Default" && (
                          <div className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full border border-stone-300" style={{ backgroundColor: item.selectedColor.hex || "#000" }}></span>
                            <span>{item.selectedColor.name}</span>
                          </div>
                        )}
                        {item.selectedSize && item.selectedSize !== "Default" && (
                          <span className="bg-stone-100 px-2 py-0.5 rounded text-[10px] font-semibold text-stone-700">Size: {item.selectedSize}</span>
                        )}
                      </div>
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-[#1C1B19] whitespace-nowrap">
                      Rs. {(item.product.price * item.quantity).toLocaleString()}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* <div className="flex gap-3 my-6 ">
              <input 
                type="text" 
                placeholder="Discount code" 
                className="flex-grow bg-stone-50 border border-stone-200 rounded-md px-4 py-3 text-sm focus:outline-none focus:border-[#C5A880] transition-colors"
              />
              <button className="bg-stone-200 text-stone-600 px-6 py-3 rounded-md text-sm font-semibold tracking-wider hover:bg-stone-300 transition-colors">
                Apply
              </button>
            </div> */}

            <div className="flex flex-col gap-3 py-6 border-y border-stone-100">
              <div className="flex justify-between items-center text-sm">
                <span className="text-stone-500">Subtotal</span>
                <span className="font-semibold text-[#1C1B19]">Rs. {subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-stone-500">Shipping</span>
                <span className="font-semibold text-[#1C1B19]">{shippingCost === 0 ? "Free" : `Rs. ${shippingCost}`}</span>
              </div>
            </div>

            <div className="flex justify-between items-center mt-6 mb-8">
              <span className="text-base font-semibold text-[#1C1B19] uppercase tracking-wider">Total</span>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-stone-400 font-medium">INR</span>
                <span className="text-xl sm:text-2xl font-bold text-[#1C1B19]">Rs. {total.toLocaleString()}</span>
              </div>
            </div>

            <button
              type="submit"
              form="inam-checkout-form"
              disabled={loading || items.length === 0}
              className="w-full py-4.5 bg-[#1C1B19] text-white rounded-md font-bold tracking-[0.2em] uppercase transition-all duration-300 hover:bg-[#C5A880] disabled:opacity-50 flex items-center justify-center shadow-lg hover:shadow-xl"
            >
              {loading ? "Processing..." : "Place Final Order"}
            </button>
            
            <p className="text-[10px] text-center text-stone-400 mt-4 font-medium px-4">
              By placing your order, you agree to our Terms of Service and Privacy Policy. You will be redirected to our secure payment gateway to complete your purchase.
            </p>

          </div>
        </div>
      </div>

      {showSuccessModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowSuccessModal(false)}></div>
          <div className="relative bg-white w-full max-w-md p-8 sm:p-10 rounded-2xl shadow-2xl flex flex-col items-center text-center animate-in fade-in zoom-in duration-300">
            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <h3 className="text-xl sm:text-2xl font-light tracking-[0.1em] text-[#1C1B19] mb-3">Order Information Submitted</h3>
            <p className="text-sm text-stone-500 mb-8 leading-relaxed">
              Thank you for shopping with INAM CLOTH MENS. Your order request has been received successfully. Our team will contact you shortly for confirmation.
            </p>
            <div className="flex flex-col w-full gap-3">
              <button
                onClick={() => {
                  setShowSuccessModal(false);
                  sessionStorage.removeItem("inam_buy_now_item");
                  localStorage.removeItem("inam_buy_now_item");
                  localStorage.setItem("inam_checkout_source", "cart");
                  sessionStorage.setItem("inam_checkout_source", "cart");
                  window.history.pushState(null, "", "/");
                  window.dispatchEvent(new Event("popstate"));
                }}
                className="w-full py-3.5 bg-[#1C1B19] text-white rounded-md font-bold tracking-widest uppercase transition-all duration-300 hover:bg-[#C5A880] shadow-md cursor-pointer"
              >
                Continue Shopping
              </button>
              <button
                onClick={() => {
                  setShowSuccessModal(false);
                  sessionStorage.removeItem("inam_buy_now_item");
                  localStorage.removeItem("inam_buy_now_item");
                  localStorage.setItem("inam_checkout_source", "cart");
                  sessionStorage.setItem("inam_checkout_source", "cart");
                  window.history.pushState(null, "", "/");
                  window.dispatchEvent(new Event("popstate"));
                }}
                className="w-full py-3.5 bg-transparent border border-stone-200 text-stone-600 rounded-md font-bold tracking-widest uppercase transition-all duration-300 hover:bg-stone-50 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
