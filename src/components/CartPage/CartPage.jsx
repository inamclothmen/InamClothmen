import React, { useState } from "react";
import { 
  ShoppingBag, 
  Trash2, 
  Plus, 
  Minus, 
  ArrowLeft, 
  ShieldCheck, 
  Truck, 
  Tag, 
  ChevronRight,
  Lock,
  ArrowRight
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { getOptimizedShopifyImage } from "../../utils/imageUtils";
import { triggerGokwikCheckout } from "../../services/gokwik";
import ContactForm from "../ContactForm";
import BusinessInfoCard from "../BusinessInfoCard";
import SEO from "../SEO";
import { trackBeginCheckout } from "../../services/analytics";

export default function CartPage({
  cart = [],
  fullCart,
  cartCost,
  discountCodes = [],
  discountAllocations = [],
  appliedDiscountCode,
  isDiscountApplicable,
  applyDiscountCode,
  removeDiscountCode,
  cartId,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  checkoutUrl,
  customer,
  onSelectCategory,
  onSelectProduct,
}) {
  const [couponCode, setCouponCode] = useState("");
  const [isApplying, setIsApplying] = useState(false);
  const [couponStatus, setCouponStatus] = useState({ type: "", message: "" });

  const getItemUnits = (item) => (item.meterLength && item.meterLength > 0 ? item.meterLength : item.quantity);

  // 1. Raw Cart Items Subtotal (Sum of product item prices in bag)
  const bagSubtotal = cart.reduce((acc, item) => acc + (item.product.price * getItemUnits(item)), 0);

  // 2. Catalog compareAt savings (if originalPrice > price)
  const originalCompareTotal = cart.reduce((acc, item) => {
    const orig = item.product.originalPrice || item.product.price;
    return acc + (orig * getItemUnits(item));
  }, 0);
  const catalogSavings = originalCompareTotal > bagSubtotal ? originalCompareTotal - bagSubtotal : 0;

  // 3. Real Shopify Voucher Discount Amount (from allocations or Shopify total difference)
  const cartDiscountAllocated = discountAllocations.reduce((sum, da) => {
    return sum + (da?.discountedAmount?.amount ? parseFloat(da.discountedAmount.amount) : 0);
  }, 0);
  const lineDiscountAllocated = cart.reduce((sum, item) => {
    const itemDisc = (item.discountAllocations || []).reduce((dSum, da) => {
      return dSum + (da?.discountedAmount?.amount ? parseFloat(da.discountedAmount.amount) : 0);
    }, 0);
    return sum + itemDisc;
  }, 0);
  const totalAllocatedDiscount = cartDiscountAllocated + lineDiscountAllocated;
  
  const shopifyTotalAmount = cartCost?.totalAmount?.amount ? parseFloat(cartCost.totalAmount.amount) : null;
  const shopifyDiscountAmount = totalAllocatedDiscount > 0 
    ? totalAllocatedDiscount 
    : (shopifyTotalAmount !== null && shopifyTotalAmount < bagSubtotal ? (bagSubtotal - shopifyTotalAmount) : 0);

  // 4. Final Total Payable (Shopify's total or bagSubtotal - discount)
  const finalTotalPayable = shopifyTotalAmount !== null 
    ? shopifyTotalAmount 
    : Math.max(0, bagSubtotal - shopifyDiscountAmount);

  const activeDiscountEntry = discountCodes?.[0] || null;
  const activeCodeName = activeDiscountEntry?.code || appliedDiscountCode || (typeof window !== "undefined" ? localStorage.getItem("shopify_discount_code") : "");
  const isCodeApplicable = activeDiscountEntry ? activeDiscountEntry.applicable : (shopifyDiscountAmount > 0 || isDiscountApplicable);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    setIsApplying(true);
    setCouponStatus({ type: "", message: "" });
    try {
      if (applyDiscountCode) {
        const res = await applyDiscountCode(couponCode);
        const firstDiscount = res?.discountCodes?.[0];
        if (firstDiscount) {
          if (firstDiscount.applicable) {
            setCouponStatus({ type: "success", message: `✓ Discount code ${firstDiscount.code} applied!` });
          } else {
            setCouponStatus({ type: "warning", message: `ℹ Code ${firstDiscount.code} attached, but does not apply to the items currently in your bag.` });
          }
        } else {
          setCouponStatus({ type: "success", message: `✓ Code ${couponCode.trim().toUpperCase()} attached to checkout.` });
        }
      }
      setCouponCode("");
    } catch (err) {
      setCouponStatus({ type: "error", message: err?.message || "Failed to apply discount code." });
    } finally {
      setIsApplying(false);
    }
  };

  const handleRemoveCoupon = async () => {
    setIsApplying(true);
    setCouponStatus({ type: "", message: "" });
    try {
      if (removeDiscountCode) {
        await removeDiscountCode();
        setCouponStatus({ type: "info", message: "Discount code removed." });
      }
    } catch (err) {
      setCouponStatus({ type: "error", message: "Failed to remove discount." });
    } finally {
      setIsApplying(false);
    }
  };

  const handleProceedToCheckout = async () => {
    // GA4 Tracking
    trackBeginCheckout(cart, finalTotalPayable, activeCodeName);

    // Attempt GoKwik Fast Checkout
    const effectiveCartId =
      cartId ||
      (customer?.id ? localStorage.getItem(`inam_shopify_cart_id_${customer.id}`) : null) ||
      localStorage.getItem("inam_shopify_cart_id_guest");

    if (effectiveCartId) {
      const launched = await triggerGokwikCheckout(effectiveCartId);
      if (launched) return;
    }

    if (checkoutUrl) {
      window.location.href = checkoutUrl;
    }
  };

  return (
    <div className="w-full bg-[#FAF9F6] min-h-screen text-[#1C1B19] font-poppins pb-20 text-left">
      <SEO 
        title="Shopping Cart Luggage | INAM Cloth Mens"
        description="Review your unstitched suitings and luxury menswear selection in your INAM shopping cart."
        url="/cart"
      />

      {/* Page Header & Breadcrumb */}
      <div className="bg-white border-b border-[#F0EAE1] py-6 px-4 md:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#8A847A] mb-1">
              <button 
                onClick={() => onSelectCategory("all")}
                className="hover:text-black cursor-pointer transition-colors"
              >
                Home
              </button>
              <ChevronRight size={12} className="text-stone-300" />
              <span className="text-black font-semibold">Shopping Cart</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-medium tracking-tight text-[#1C1B19]">
              Shopping Cart Bag <span className="text-base text-stone-400 font-light">({cart.length} {cart.length === 1 ? 'Item' : 'Items'})</span>
            </h1>
          </div>

          <button
            onClick={() => onSelectCategory("all")}
            className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-[#1C1B19] hover:text-[#C5A880] uppercase transition-colors self-start md:self-auto cursor-pointer"
          >
            <ArrowLeft size={14} />
            <span>Continue Shopping</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 pt-8">
        {cart.length === 0 ? (
          /* EMPTY CART STATE */
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl border border-[#F0EAE1] p-12 md:p-16 text-center max-w-2xl mx-auto my-8 shadow-xs flex flex-col items-center"
          >
            <div className="w-20 h-20 bg-[#FAF9F6] rounded-full flex items-center justify-center mb-6 text-[#C5A880] border border-[#F0EAE1]">
              <ShoppingBag size={36} strokeWidth={1.5} />
            </div>
            <span className="text-[10px] tracking-[0.3em] text-[#C5A880] font-black uppercase mb-2 block">
              HERITAGE SELECTION
            </span>
            <h2 className="text-2xl md:text-3xl font-medium text-[#1C1B19] mb-3">
              Your Shopping Cart is Empty
            </h2>
            <p className="text-stone-500 text-sm font-sans font-light max-w-md mx-auto leading-relaxed mb-8">
              Explore our master unstitched Egyptian Giza cottons, Mulberry Silk Boski, and executive wash & wear fabrics.
            </p>
            <button
              onClick={() => onSelectCategory("all")}
              className="group/btn btn-liquid btn-liquid-white py-3.5 px-8 bg-[#1C1B19] text-white rounded-full font-poppins text-xs font-bold tracking-widest uppercase transition-all duration-300 shadow-md hover:shadow-xl cursor-pointer"
            >
              <span className="relative z-10 transition-colors duration-500 group-hover/btn:text-[#1C1B19]">
                EXPLORE COLLECTIONS →
              </span>
            </button>
          </motion.div>
        ) : (
          /* CART HAS PRODUCTS */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            
            {/* LEFT 68% - PRODUCT ITEMS LIST */}
            <div className="lg:col-span-8 flex flex-col gap-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#EADFC7] text-xs font-bold text-stone-500 uppercase tracking-wider">
                <span>Selected Suit Specimen</span>
                {cart.length > 1 && (
                  <button 
                    onClick={onClearCart}
                    className="text-stone-400 hover:text-red-600 transition-colors text-[11px] font-normal cursor-pointer"
                  >
                    Clear All Items
                  </button>
                )}
              </div>

              <AnimatePresence>
                {cart.map((item, index) => {
                  const prod = item.product;
                  const itemImg = prod.image || prod.images?.[0];
                  const origPrice = prod.originalPrice || prod.price;
                  const hasDiscount = origPrice > prod.price;
                  const discountPercent = hasDiscount ? Math.round(((origPrice - prod.price) / origPrice) * 100) : 0;
                  
                  const isMeter = Boolean(item.isMeterSelling || item.meterLength || item.lengthDisplay);
                  const meterLength = item.meterLength || (isMeter ? item.quantity : null);
                  const lineUnits = isMeter && meterLength ? meterLength : item.quantity;
                  const lineTotal = prod.price * lineUnits;
                  const origLineTotal = origPrice * lineUnits;

                  const variantText = item?.variantTitle || (item?.selectedOptions && item.selectedOptions.length > 0 && !item.selectedOptions.every(o => o.name?.toLowerCase() === 'title' && o.value === 'Default Title')
                    ? item.selectedOptions.map(o => `${o.name}: ${o.value}`).join(' | ')
                    : null);

                  return (
                    <motion.div
                      key={item?.id || item?.variantId || `${prod.id}-${index}`}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                      transition={{ duration: 0.3 }}
                      className="bg-white rounded-2xl p-4 md:p-6 border border-[#F0EAE1] shadow-xs flex flex-col sm:flex-row gap-5 items-start sm:items-center justify-between"
                    >
                      {/* Product Image & Meta Info */}
                      <div className="flex gap-4 items-center flex-1">
                        <div 
                          onClick={() => onSelectProduct && onSelectProduct(prod)}
                          className="w-20 h-26 md:w-24 md:h-32 bg-[#FAF9F6] rounded-xl overflow-hidden shrink-0 border border-[#F0EAE1] cursor-pointer group"
                        >
                          <img
                            src={itemImg}
                            alt={prod.name}
                            className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>

                        <div className="flex flex-col text-left">
                          <span className="text-[9px] font-poppins text-[#C5A880] font-bold tracking-widest uppercase mb-1">
                            {prod.category?.toUpperCase() || "UNSTITCHED"} FABRIC
                          </span>
                          <h3 
                            onClick={() => onSelectProduct && onSelectProduct(prod)}
                            className="text-sm md:text-base font-semibold text-[#1C1B19] hover:text-[#C5A880] transition-colors cursor-pointer leading-snug mb-1"
                          >
                            {prod.name}
                          </h3>

                          {/* Color, Length & Spec Badges */}
                          <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-stone-500">
                            {isMeter && meterLength ? (
                              <>
                                <span className="bg-[#1C1B19] text-white px-2.5 py-0.5 rounded-full text-[11px] font-medium font-poppins shadow-2xs">
                                  Length: {meterLength} Meter
                                </span>
                                <span className="bg-[#FAF9F6] text-stone-700 px-2.5 py-0.5 rounded-full border border-stone-200 text-[11px] font-medium font-poppins">
                                  Rate: Rs. {prod.price.toLocaleString()} / Meter
                                </span>
                              </>
                            ) : (
                              <>
                                {variantText && (
                                  <span className="bg-[#FAF9F6] px-2.5 py-1 rounded-full border border-stone-200 text-[11px] font-medium text-stone-800">
                                    {variantText}
                                  </span>
                                )}
                                {!variantText && (
                                  <span className="bg-[#FAF9F6] px-2.5 py-1 rounded-full border border-stone-200 text-[11px]">
                                    Standard 4.5m Cut
                                  </span>
                                )}
                              </>
                            )}

                            {item.selectedColor && item.selectedColor.name !== "Default" && !variantText?.includes(item.selectedColor.name) && (
                              <div className="flex items-center gap-1.5 bg-[#FAF9F6] px-2.5 py-1 rounded-full border border-stone-200 text-[11px]">
                                <span
                                  className="w-2.5 h-2.5 rounded-full border border-stone-300 shrink-0"
                                  style={{ backgroundColor: item.selectedColor.hex }}
                                />
                                <span>{item.selectedColor.name}</span>
                              </div>
                            )}
                          </div>

                          {/* Price breakdown for mobile */}
                          <div className="flex items-baseline gap-2 mt-3 sm:hidden">
                            <span className="text-sm font-bold text-[#1C1B19]">
                              Rs. {lineTotal.toLocaleString()}
                            </span>
                            {hasDiscount && (
                              <span className="text-xs text-stone-400 line-through">
                                Rs. {origLineTotal.toLocaleString()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Quantity & Desktop Price & Remove */}
                      <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-0 border-stone-100">
                        {/* Quantity Selector (or Meter Length indicator) */}
                        <div className="flex items-center border border-stone-200 rounded-full py-1.5 px-3 bg-[#FAF9F6]">
                          {isMeter ? (
                            <span className="px-2 font-bold text-xs text-[#1C1B19]">
                              {meterLength}m
                            </span>
                          ) : (
                            <>
                              <button
                                onClick={() => onUpdateQuantity(item.variantId || prod.id, item.quantity - 1, item.selectedColor?.name)}
                                className="w-6 h-6 flex items-center justify-center text-stone-600 hover:text-black transition-colors cursor-pointer"
                                aria-label="Decrease quantity"
                              >
                                <Minus size={12} />
                              </button>
                              <span className="px-3 font-bold text-xs min-w-[24px] text-center">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => onUpdateQuantity(item.variantId || prod.id, item.quantity + 1, item.selectedColor?.name)}
                                className="w-6 h-6 flex items-center justify-center text-stone-600 hover:text-black transition-colors cursor-pointer"
                                aria-label="Increase quantity"
                              >
                                <Plus size={12} />
                              </button>
                            </>
                          )}
                        </div>

                        {/* Desktop Price */}
                        <div className="hidden sm:flex flex-col items-end min-w-[100px]">
                          <span className="text-base font-bold text-[#1C1B19]">
                            Rs. {lineTotal.toLocaleString()}
                          </span>
                          {hasDiscount && (
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs text-red-400 line-through">
                                Rs. {origLineTotal.toLocaleString()}
                              </span>
                              <span className="text-[9px] bg-red-50 text-red-600 font-bold px-1.5 py-0.5 rounded">
                                -{discountPercent}%
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Delete Button */}
                        <button
                          onClick={() => onRemoveItem(item.variantId || prod.id, item.selectedColor?.name)}
                          className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors cursor-pointer"
                          aria-label="Remove item"
                          title="Remove from cart"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {/* Security Trust Features */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 bg-white p-5 rounded-2xl border border-[#F0EAE1]">
                <div className="flex items-center gap-3">
                  <Truck className="text-[#C5A880] shrink-0" size={20} />
                  <div className="text-left">
                    <p className="text-xs font-bold text-[#1C1B19]">Express Nationwide Dispatch</p>
                    <p className="text-[11px] text-stone-500 font-light">Dispatched within 24 hours</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <ShieldCheck className="text-[#C5A880] shrink-0" size={20} />
                  <div className="text-left">
                    <p className="text-xs font-bold text-[#1C1B19]">100% Cotton Compliant</p>
                    <p className="text-[11px] text-stone-500 font-light">Authenticity & Drape Guaranteed</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Lock className="text-[#C5A880] shrink-0" size={20} />
                  <div className="text-left">
                    <p className="text-xs font-bold text-[#1C1B19]">Secured Encrypted Checkout</p>
                    <p className="text-[11px] text-stone-500 font-light">Shopify SSL 256-bit Protection</p>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT 32% - STICKY ORDER SUMMARY CARD */}
            <div className="lg:col-span-4 sticky top-24">
              <div className="bg-white rounded-3xl p-6 border border-[#F0EAE1] shadow-sm flex flex-col gap-6">
                <div className="border-b border-[#F0EAE1] pb-4 text-left">
                  <span className="text-[10px] tracking-[0.25em] text-[#C5A880] font-black uppercase block mb-1">
                    VALUATION SPECIFICATIONS
                  </span>
                  <h2 className="text-xl font-medium text-[#1C1B19]">
                    Order Summary
                  </h2>
                </div>

                {/* Pricing Rows */}
                <div className="flex flex-col gap-3.5 text-xs text-stone-600 font-poppins">
                  <div className="flex justify-between items-center">
                    <span>Bag Subtotal</span>
                    <span className="font-semibold text-[#1C1B19]">
                      Rs. {bagSubtotal.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                    </span>
                  </div>

                  {catalogSavings > 0 && (
                    <div className="flex justify-between items-center text-green-600 font-medium">
                      <span>Catalog Savings</span>
                      <span>- Rs. {catalogSavings.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</span>
                    </div>
                  )}

                  {activeCodeName && (
                    <div className="bg-emerald-50/80 border border-emerald-200/80 rounded-xl px-3 py-2.5 flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-1.5 min-w-0 flex-1">
                        <Tag size={13} className="text-emerald-700 shrink-0" />
                        <span className="font-semibold text-emerald-900 tracking-wide truncate">
                          Voucher ({activeCodeName})
                        </span>
                        {isCodeApplicable ? (
                          <span className="text-[9px] bg-emerald-600 text-white font-bold px-1.5 py-0.5 rounded tracking-wide shrink-0">
                            APPLIED
                          </span>
                        ) : (
                          <span className="text-[9px] bg-amber-500 text-white font-bold px-1.5 py-0.5 rounded tracking-wide shrink-0">
                            INELIGIBLE
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0 whitespace-nowrap">
                        <span className="font-bold text-emerald-700 font-poppins">
                          {shopifyDiscountAmount > 0 
                            ? `- Rs. ${shopifyDiscountAmount.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}` 
                            : "At Checkout"}
                        </span>
                        <button
                          type="button"
                          onClick={handleRemoveCoupon}
                          disabled={isApplying}
                          className="text-[10px] text-red-500 hover:text-red-700 font-medium underline cursor-pointer transition-colors"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="flex justify-between items-center">
                    <span>Estimated Shipping</span>
                    <span className="text-green-600 font-bold uppercase text-[11px] bg-green-50 px-2 py-0.5 rounded">FREE EXPRESS</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span>Applicable Taxes & GST</span>
                    <span className="text-stone-400 text-[11px]">Included in Prices</span>
                  </div>
                </div>

                {/* Voucher Code Form */}
                <form onSubmit={handleApplyCoupon} className="flex flex-col gap-2 pt-2 border-t border-stone-100">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <input
                        type="text"
                        placeholder="Enter Voucher / Discount Code"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        disabled={isApplying}
                        className="w-full bg-[#FAF9F6] border border-[#DDD2BE] rounded-xl px-3.5 py-2.5 text-xs uppercase focus:outline-none focus:border-[#C5A880] disabled:opacity-50"
                      />
                      <Tag size={13} className="absolute right-3 top-3 text-stone-400" />
                    </div>
                    <button
                      type="submit"
                      disabled={isApplying || !couponCode.trim()}
                      className="px-4 py-2.5 bg-[#1C1B19] text-white rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-[#C5A880] transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {isApplying ? "..." : "Apply"}
                    </button>
                  </div>
                  {couponStatus.message && (
                    <p className={`text-[11px] font-medium ${
                      couponStatus.type === "success" 
                        ? "text-green-600" 
                        : couponStatus.type === "warning" 
                        ? "text-amber-600" 
                        : "text-red-500"
                    }`}>
                      {couponStatus.message}
                    </p>
                  )}
                  {activeCodeName && !isCodeApplicable && (
                    <p className="text-[10px] text-amber-600 font-light">
                      * Voucher {activeCodeName} is active, but only applies to specific eligible collections on Shopify.
                    </p>
                  )}
                </form>

                {/* Final Total */}
                <div className="border-t border-[#F0EAE1] pt-4 flex justify-between items-baseline">
                  <div>
                    <span className="text-xs font-bold text-[#1C1B19] block">Total Payable</span>
                    <span className="text-[10px] text-stone-400">All India Taxes Included</span>
                  </div>
                  <span className="text-2xl font-bold text-[#1C1B19]">
                    Rs. {finalTotalPayable.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                  </span>
                </div>

                {/* Proceed to Checkout Button */}
                <button
                  onClick={handleProceedToCheckout}
                  className="group/btn btn-liquid btn-liquid-white w-full py-4 bg-[#1C1B19] text-white rounded-full font-poppins text-xs font-bold tracking-[0.2em] flex items-center justify-center gap-2 cursor-pointer shadow-lg hover:shadow-xl transition-all"
                >
                  <span className="relative z-10 transition-colors duration-500 group-hover/btn:text-[#1C1B19]">
                    PROCEED TO CHECKOUT
                  </span>
                  <ArrowRight size={16} className="relative z-10 transition-colors duration-500 group-hover/btn:text-[#1C1B19]" />
                </button>

                <p className="text-[10px] text-stone-400 text-center font-light">
                  
                </p>
              </div>
            </div>

          </div>
        )}

        {/* 50% / 50% BOTTOM SECTION: REUSED BUSINESS INFORMATION & CONTACT FORM */}
        <section className="mt-20 pt-12 border-t border-[#F0EAE1] w-full">
          <div className="text-center mb-10">
            <span className="text-[10px] tracking-[0.3em] text-[#C5A880] font-black uppercase mb-2 block">
              OFFICIAL GOVERNMENT REGISTERED BUSINESS & ASSISTANCE
            </span>
            <h2 className="text-2xl md:text-3xl text-[#1C1B19] font-medium tracking-tight">
              Official Business & Concierge Support
            </h2>
            <div className="w-12 h-[2px] bg-[#C5A880] mt-3.5 mx-auto"></div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start max-w-7xl mx-auto w-full">
            {/* Left 50% - Reused Official Business Registration Certificate */}
            <div className="w-full">
              <BusinessInfoCard className="shadow-xs" />
            </div>

            {/* Right 50% - Reused Compact Contact Form */}
            <div className="w-full">
              <ContactForm title="Concierge Inquiry" className="shadow-xs" />
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
