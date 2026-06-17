import React, { useState, useRef } from "react";
import { Star, Heart, ShoppingCart, Eye } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function ProductCard({
  product,
  isWishlisted,
  selectedColor,
  onColorPick,
  onProductClick,
  onAddToCart,
  onBuyNow,
  onToggleWishlist
}) {
  const containerRef = useRef(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const discountRatio = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  // Track cursor x-axis position to switch images frame-by-frame
  const handleMouseMove = (e) => {
    const imagesList = product.images || [];
    if (imagesList.length <= 1 || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const width = rect.width;
    const percentage = Math.max(0, Math.min(1, x / width));

    const totalImages = imagesList.length;
    const index = Math.min(totalImages - 1, Math.floor(percentage * totalImages));
    if (index !== currentImageIndex) {
      setCurrentImageIndex(index);
    }
  };

  const handleMouseLeave = () => {
    setCurrentImageIndex(0);
  };

  const activeImage = (product.images && product.images[currentImageIndex]) || product.image;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-8% 0px" }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      whileHover={{
        y: -6,
        boxShadow: "0 20px 45px rgba(28, 27, 25, 0.08)"
      }}
      onClick={() => onProductClick(product)}
      className="group relative flex flex-col bg-white rounded-3xl border border-[#F0EAE1] hover:border-[#C5A880]/40 shadow-[0_4px_20px_rgba(28,27,25,0.02)] transition-all duration-300 ease-out cursor-pointer text-left overflow-hidden font-poppins"
      title={`View details of ${product.name}`}
    >
      {/* 1. VISUAL COVER SEGMENT */}
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="relative aspect-[3/4] bg-[#FAF8F5] overflow-hidden select-none"
      >
        <AnimatePresence mode="wait">
          <motion.img
            key={currentImageIndex}
            src={activeImage}
            alt={product.name}
            referrerPolicy="no-referrer"
            initial={{ opacity: 0.9 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0.9 }}
            transition={{ duration: 0.3 }}
            className="w-full h-full object-cover object-top scale-100 group-hover:scale-105 transition-transform duration-1000 ease-out"
          />
        </AnimatePresence>

        {/* Delicate progress indicators showing frame segments on hover */}
        {product.images && product.images.length > 1 && (
          <div className="absolute bottom-2.5 left-2.5 right-2.5 z-10 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            {product.images.map((_, i) => (
              <div
                key={i}
                className="h-[2px] flex-1 bg-white/40 overflow-hidden rounded-full"
              >
                <div
                  className={`h-full bg-white transition-all duration-150 ${
                    i === currentImageIndex ? "w-full" : "w-0"
                  }`}
                />
              </div>
            ))}
          </div>
        )}

        {/* Dynamic status tags and badges */}
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5 pointer-events-none">
          {product.isBestSeller && (
            <span className="bg-[#C5A880] text-white text-[8px] font-poppins tracking-[0.18em] px-2.5 py-1 rounded-full shadow-sm font-bold uppercase">
              BEST SELLER
            </span>
          )}
          {product.isNew && (
            <span className="bg-[#1C1B19] text-white text-[8px] font-poppins tracking-[0.18em] px-2.5 py-1 rounded-full shadow-sm font-bold uppercase">
              NEW ARRIVAL
            </span>
          )}
          {discountRatio > 0 && (
            <span className="bg-red-600 text-white text-[8px] font-poppins tracking-[0.18em] px-2.5 py-1 rounded-full shadow-sm font-bold uppercase">
              {discountRatio}% OFF
            </span>
          )}
        </div>

        {/* Wishlist Heart Specimen Pin */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product.id);
          }}
          className="absolute top-3 right-3 z-10 p-2 bg-white/95 hover:bg-white text-stone-600 hover:text-black rounded-full transition-all shadow-sm cursor-pointer border border-[#F5EFE6]/70 active:scale-95"
          aria-label="Wishlist"
        >
          <Heart
            className={`w-3.5 h-3.5 transition-all duration-300 ${
              isWishlisted ? "text-red-500 fill-red-500 scale-105" : "text-[#8A847A] hover:text-[#1C1B19]"
            }`}
          />
        </button>

        {/* Eye/View Icon in top-right corner, fading in on hover */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onProductClick(product);
          }}
          className="absolute top-[46px] right-3 z-10 p-2 bg-white/95 hover:bg-white text-[#8A847A] hover:text-[#1C1B19] rounded-full border border-[#F5EFE6]/70 shadow-sm cursor-pointer opacity-0 group-hover:opacity-100 transition-all duration-300 active:scale-95"
          aria-label="Quick View Details"
        >
          <Eye className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 2. SPEC DETAILS / COMPOSITION */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Collection tag / Category identifier */}
          <span className="text-[8.5px] font-poppins text-[#C5A880] font-bold tracking-[0.18em] uppercase block mb-1.5">
            {product.category.toUpperCase()} COLLECTION
          </span>

          {/* Product Title */}
          <h3 className="font-poppins text-sm md:text-[15px] text-[#1C1B19] font-medium leading-snug line-clamp-1 mb-2 group-hover:text-[#C5A880] transition-colors">
            {product.name}
          </h3>

          {/* Golden Stars review score */}
          <div className="flex flex-col gap-1 mb-4">
            <div className="flex text-amber-500">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`w-3 h-3 ${
                    i < Math.floor(product.rating || 5) ? "fill-amber-500" : "opacity-20"
                  }`}
                />
              ))}
            </div>
            <div className="text-[10px] text-stone-500 font-poppins flex flex-col gap-0.5">
              <span>{product.rating || "4.8"} Rating</span>
              <span>{product.reviewsCount || 25} Reviews</span>
            </div>
          </div>

          {/* Color Palettes Swatches block */}
          {product.colors && product.colors.length > 0 && (
            <div className="flex items-center gap-2 mb-5 flex-wrap">
              {product.colors.map((color) => (
                <button
                  key={color.name}
                  onClick={(e) => {
                    e.stopPropagation();
                    onColorPick(product.id, color);
                  }}
                  className={`w-3.5 h-3.5 rounded-full border transition-all pointer-events-auto relative ${
                    selectedColor && selectedColor.name === color.name
                      ? "ring-2 ring-[#C5A880] border-white scale-110 shadow-sm"
                      : "border-stone-200 hover:scale-105"
                  }`}
                  style={{ backgroundColor: color.hex }}
                  title={color.name}
                >
                  {selectedColor && selectedColor.name === color.name && (
                    <span className="absolute inset-0 rounded-full border border-white opacity-40"></span>
                  )}
                </button>
              ))}
              <span className="text-[9.5px] font-poppins text-stone-400 ml-1 truncate max-w-[90px]">
                {selectedColor ? selectedColor.name : ""}
              </span>
            </div>
          )}
        </div>

        {/* 3. INVOICE RATIO & LAUNCH BAG */}
        <div className="flex flex-col pt-3.5 border-t border-[#F5EFE6] mt-auto">
          <div className="flex flex-row items-center justify-between mb-3">
            <div className="flex flex-col">
              {product.originalPrice && (
                <span className="text-[9.5px] font-poppins text-red-500 line-through mb-0.5">
                  Rs. {product.originalPrice.toLocaleString()}
                </span>
              )}
              <span className="text-xs md:text-sm font-poppins font-semibold text-[#1C1B19]">
                Rs. {product.price.toLocaleString()}
              </span>
            </div>
            
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (onAddToCart) onAddToCart(product, 1, selectedColor);
              }}
              className="group/btn btn-liquid btn-liquid-black py-2 px-3.5 bg-white border border-[#1C1B19] text-[#1C1B19] rounded-md font-poppins text-[9.5px] font-extrabold tracking-[0.15em] flex items-center justify-center gap-1.5 cursor-pointer shadow-sm outline-none shrink-0"
              title="Add to cart"
            >
              <ShoppingCart className="w-3 h-3 relative z-10 transition-colors duration-500 group-hover/btn:text-white" />
              <span className="relative z-10 transition-colors duration-500 group-hover/btn:text-white">ADD TO CART</span>
            </button>
          </div>
          
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (onBuyNow) onBuyNow(product, 1, selectedColor);
            }}
            className="group/btn btn-liquid btn-liquid-white py-3.5 bg-[#1C1B19] text-white rounded-md font-poppins text-xs font-extrabold tracking-[0.2em] flex items-center justify-center cursor-pointer shadow-md outline-none w-full uppercase"
            title="Buy Now"
          >
            <span className="relative z-10 transition-colors duration-500 group-hover/btn:text-[#1C1B19]">BUY NOW</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
}
