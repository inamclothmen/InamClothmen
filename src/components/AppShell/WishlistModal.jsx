import React from 'react';
import { motion, AnimatePresence } from "motion/react";
import { X } from "lucide-react";

export default function WishlistModal({
  isWishlistModalOpen,
  setIsWishlistModalOpen,
  wishlist,
  products,
  handleSelectProduct,
  handleToggleWishlistWrapper
}) {
  return (
    <AnimatePresence>
      {isWishlistModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-stone-955/70 backdrop-blur-md flex items-center justify-center p-4 font-poppins"
        >
          <div className="absolute inset-0 cursor-pointer" onClick={() => setIsWishlistModalOpen(false)}></div>

          <motion.div
            initial={{ scale: 0.96, y: 15, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.96, y: 15, opacity: 0 }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden border border-stone-200/50 relative z-40 text-left p-0"
          >
            <div className="p-5 bg-[#1C1B19] text-white flex items-center justify-between">
              <span className="font-sans text-lg font-light tracking-wide">Your Saved Specimens</span>
              <button
                onClick={() => setIsWishlistModalOpen(false)}
                className="p-1.5 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 max-h-[400px] overflow-y-auto">
              {wishlist.length === 0 ? (
                <div className="text-center py-16 text-[#8A847A]">
                  <p className="font-sans text-base mb-1">Your wishlist is pristine.</p>
                  <p className="text-xs font-sans font-light leading-relaxed max-w-xs mx-auto">
                    Click on the heart icons across our Egyptian Cotton and Bosky silk suits cards to gather styles here!
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {wishlist.map((id) => {
                    const matchedProd = products.find((p) => p.id === id || p.handle === id);
                    if (!matchedProd) return null; // Gracefully handles orphaned IDs
                    return (
                      <div
                        key={id}
                        onClick={() => {
                          handleSelectProduct(matchedProd);
                          setIsWishlistModalOpen(false);
                        }}
                        className="p-4 bg-stone-50 hover:bg-stone-100/60 border border-stone-100 hover:border-[#C5A880]/30 rounded-2xl flex items-center justify-between gap-4 cursor-pointer transition-all"
                      >
                        <div className="flex items-center gap-4">
                          <img
                            src={matchedProd.image}
                            alt={matchedProd.name}
                            className="w-12 h-16 object-cover rounded-xl border border-stone-200 bg-white"
                          />
                          <div>
                            <p className="text-xs font-sans font-bold text-[#1C1B19]">{matchedProd.name}</p>
                            <p className="text-[10px] font-sans text-[#C5A880] uppercase tracking-wider mt-1">{matchedProd.category}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="text-xs font-sans font-bold text-[#1C1B19]">Rs. {matchedProd.price.toLocaleString()}</span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleWishlistWrapper(id);
                            }}
                            className="text-red-500 hover:text-stone-900 text-[11px] font-sans font-bold uppercase tracking-wider px-3 py-1.5 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
