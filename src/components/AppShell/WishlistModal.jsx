import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Heart, Trash2, ShoppingCart, ArrowRight, ArrowLeft } from "lucide-react";

export default function WishlistModal({
  isWishlistModalOpen,
  setIsWishlistModalOpen,
  wishlist = [],
  products = [],
  handleSelectProduct,
  handleToggleWishlistWrapper,
  onAddToCart,
  clearWishlist,
}) {
  // Check for mobile viewport (< 768px)
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 768
  );

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize, { passive: true });
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isWishlistModalOpen) {
        setIsWishlistModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isWishlistModalOpen, setIsWishlistModalOpen]);

  // Normalize IDs to match both Shopify GIDs and raw numbers/handles
  const cleanId = (val) => String(val || "").replace(/\D/g, "");

  const matchedProducts = wishlist
    .map((id) => {
      const direct = products.find((p) => p.id === id || p.handle === id);
      if (direct) return direct;
      const targetNum = cleanId(id);
      if (!targetNum) return null;
      return products.find((p) => cleanId(p.id) === targetNum);
    })
    .filter(Boolean);

  const containerVariants = {
    hidden: isMobile
      ? { x: "100%", opacity: 1 }
      : { scale: 0.95, opacity: 0, y: 12 },
    visible: isMobile
      ? { x: 0, opacity: 1 }
      : { scale: 1, opacity: 1, y: 0 },
    exit: isMobile
      ? { x: "100%", opacity: 1 }
      : { scale: 0.95, opacity: 0, y: 12 },
  };

  return (
    <AnimatePresence>
      {isWishlistModalOpen && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center font-poppins">
          {/* Backdrop (visible on desktop) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs cursor-pointer"
            onClick={() => setIsWishlistModalOpen(false)}
          />

          {/* Drawer / Modal Container */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            transition={{ type: "spring", damping: 30, stiffness: 320 }}
            className={`
              fixed z-[1000] flex flex-col bg-[#FAF9F6] text-left
              ${
                isMobile
                  ? "inset-0 w-full h-full"
                  : "relative w-full max-w-xl md:max-w-2xl max-h-[85vh] rounded-2xl shadow-2xl border border-[#EBE5DA] overflow-hidden"
              }
            `}
          >
            {/* Header: Clean & Simple, No Horizontal Dividing Lines */}
            <div className="p-4 md:p-5 bg-[#FAF9F6] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                {isMobile ? (
                  <button
                    type="button"
                    onClick={() => setIsWishlistModalOpen(false)}
                    className="p-1 -ml-1 text-stone-700 hover:text-black cursor-pointer"
                    title="Back"
                    aria-label="Back"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                ) : (
                  <Heart className="w-5 h-5 text-[#C5A880] fill-[#C5A880]" />
                )}

                <div className="flex items-center gap-2">
                  <span className="font-poppins text-base font-semibold text-[#1C1B19]">
                    Saved Items
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#F0EBE1] text-[#1C1B19] text-[11px] font-bold">
                    {matchedProducts.length}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsWishlistModalOpen(false)}
                className="p-1.5 rounded-full text-stone-500 hover:text-black hover:bg-stone-200/60 transition-colors cursor-pointer"
                title="Close Wishlist"
              >
                <X className="w-5 h-5 md:w-4 md:h-4" />
              </button>
            </div>

            {/* Content Body: Clean simple list with zero horizontal dividing lines */}
            <div className="p-4 md:p-6 overflow-y-auto flex-1 scrollbar-none">
              {matchedProducts.length === 0 ? (
                <div className="text-center py-16 md:py-20 text-[#8A847A] flex flex-col items-center justify-center">
                  <div className="w-14 h-14 rounded-full bg-[#F4F1EB] flex items-center justify-center mb-3 text-[#C5A880]">
                    <Heart className="w-7 h-7 stroke-[1.5]" />
                  </div>
                  <h3 className="font-poppins text-base font-semibold text-[#1C1B19] mb-1">
                    Your wishlist is currently empty
                  </h3>
                  <p className="text-xs text-stone-500 font-light leading-relaxed max-w-sm mx-auto mb-6">
                    Tap the heart icon on any fabric, kurta, or suit to save your favorite styles here.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsWishlistModalOpen(false);
                      const catalogSection =
                        document.getElementById("catalog-section") ||
                        document.getElementById("main-content");
                      if (catalogSection) {
                        catalogSection.scrollIntoView({ behavior: "smooth" });
                      }
                    }}
                    className="px-5 py-2.5 bg-[#1C1B19] hover:bg-[#C5A880] text-white rounded-xl text-xs font-semibold tracking-wider transition-colors cursor-pointer flex items-center gap-2"
                  >
                    <span>Discover Collections</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {matchedProducts.map((prod) => {
                    const prodImg = prod.image || prod.images?.[0] || "";
                    const categoryTag =
                      prod.fabric && prod.fabric !== "Unspecified"
                        ? prod.fabric
                        : prod.collectionTitle || prod.category || "UNSTITCHED";

                    return (
                      <div
                        key={prod.id}
                        onClick={() => {
                          handleSelectProduct?.(prod);
                          setIsWishlistModalOpen(false);
                        }}
                        className="p-3 bg-white hover:bg-[#FAF8F5] rounded-xl flex items-center justify-between gap-3 cursor-pointer transition-all shadow-[0_2px_8px_rgba(0,0,0,0.03)] group select-none"
                      >
                        {/* Product Image + Details */}
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          {prodImg && (
                            <img
                              src={prodImg}
                              alt={prod.name}
                              className="w-14 h-18 md:w-16 md:h-20 object-cover rounded-[4px] bg-[#FAF8F5] shrink-0"
                            />
                          )}

                          <div className="flex flex-col min-w-0 pr-2">
                            <span className="text-[8.5px] md:text-[9px] font-poppins font-bold text-[#C5A880] tracking-[0.14em] uppercase truncate">
                              {categoryTag}
                            </span>
                            <h4 className="text-xs md:text-[13px] font-poppins font-semibold text-[#1C1B19] group-hover:text-black line-clamp-2 leading-snug my-0.5">
                              {prod.name}
                            </h4>
                            <div className="flex items-baseline gap-2 mt-0.5">
                              <span className="text-xs md:text-sm font-poppins font-bold text-[#1C1B19]">
                                Rs. {prod.price?.toLocaleString()}
                              </span>
                              {prod.originalPrice && (
                                <span className="text-[10px] text-stone-400 line-through">
                                  Rs. {prod.originalPrice?.toLocaleString()}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Action Buttons: Add to Cart + Remove */}
                        <div className="flex items-center gap-2 shrink-0">
                          {onAddToCart && prod.availableForSale !== false && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onAddToCart(prod, 1, prod.colors?.[0]);
                                setIsWishlistModalOpen(false);
                              }}
                              className="w-9 h-9 rounded-xl bg-[#1C1B19] hover:bg-[#C5A880] text-white flex items-center justify-center shadow-xs transition-colors cursor-pointer active:scale-95"
                              title="Add to Cart"
                              aria-label="Add to cart"
                            >
                              <ShoppingCart className="w-4 h-4" />
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleWishlistWrapper(prod.id);
                            }}
                            className="p-2 text-stone-400 hover:text-red-500 rounded-lg hover:bg-red-50/60 transition-colors cursor-pointer shrink-0"
                            title="Remove from wishlist"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer: Simple, Clean, No Horizontal Dividing Lines */}
            {matchedProducts.length > 0 && (
              <div className="p-4 bg-[#FAF9F6] flex items-center justify-between text-xs text-stone-600 shrink-0 pb-7 md:pb-5">
                <span className="text-[11px] font-medium text-stone-500">
                  {matchedProducts.length} {matchedProducts.length === 1 ? "item" : "items"} saved
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (typeof clearWishlist === "function") {
                        clearWishlist();
                      } else {
                        wishlist.forEach((id) => handleToggleWishlistWrapper(id));
                      }
                    }}
                    className="px-3 py-2 text-stone-500 hover:text-red-600 font-medium transition-colors cursor-pointer text-[11px]"
                  >
                    Clear All
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsWishlistModalOpen(false)}
                    className="px-4 py-2 bg-white hover:bg-stone-100 text-[#1C1B19] font-medium rounded-xl shadow-xs transition-colors cursor-pointer text-[11px]"
                  >
                    Continue Shopping
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
