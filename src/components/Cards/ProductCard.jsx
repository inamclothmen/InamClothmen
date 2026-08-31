import React, { useState, useRef, useCallback, useEffect, memo } from "react";
import {
  Heart,
  ShoppingCart,
  Eye,
  ChevronRight,
  ChevronLeft,
  X,
  ZoomIn,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { createPortal } from "react-dom";
import { getOptimizedShopifyImage } from "../../utils/imageUtils";

// ─── Image Dots (inside image, bottom-center) ─────────────────────────────────
const ImageDots = ({ total, current }) => {
  if (total <= 1) return null;
  return (
    <div className="flex items-center justify-center gap-1.5">
      {Array.from({ length: total }).map((_, i) => (
        <motion.div
          key={i}
          animate={{
            width: i === current ? 16 : 5,
            opacity: i === current ? 1 : 0.55,
            backgroundColor:
              i === current ? "#ffffff" : "rgba(255,255,255,0.6)",
          }}
          transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
          className="h-[4px] rounded-full"
          style={{ width: i === current ? 16 : 5 }}
        />
      ))}
    </div>
  );
};

// ─── ProductCard ───────────────────────────────────────────────────────────────
const ProductCard = memo(({
  product,
  isWishlisted,
  selectedColor,
  priority = false,
  onColorPick,
  onProductClick,
  onAddToCart,
  onBuyNow,
  onToggleWishlist,
}) => {
  const containerRef = useRef(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const touchStartX = useRef(null);
  const touchStartY = useRef(null);
  const isSwiping = useRef(false);

  const rawImages =
    product.images && product.images.length > 0
      ? product.images
      : [product.image || "/images/placeholder.webp"];
  const images = rawImages.map(img => getOptimizedShopifyImage(img, 400, null, 'avif'));
  const totalImages = images.length;

  // Preload all product images to memory so cursor move & swipe are 100% instant with zero white flash
  useEffect(() => {
    if (rawImages && rawImages.length > 1) {
      rawImages.forEach((imgSrc) => {
        const img = new Image();
        img.src = getOptimizedShopifyImage(imgSrc, 400, null, 'avif');
      });
    }
  }, [rawImages]);

  const discountRatio = product.originalPrice
    ? Math.round(
        ((product.originalPrice - product.price) / product.originalPrice) * 100,
      )
    : 0;

  const isOutOfStock = React.useMemo(() => {
    if (product.availableForSale === false) return true;
    if (product.inStock === false) return true;
    if (product.available === false) return true;
    if (product.isSoldOut === true) return true;
    if (product.isOutOfStock === true) return true;
    if (Array.isArray(product.tags) && (
      product.tags.some(t => typeof t === 'string' && (
        t.toLowerCase() === 'out of stock' ||
        t.toLowerCase() === 'sold out' ||
        t.toLowerCase() === 'out-of-stock' ||
        t.toLowerCase() === 'sold-out' ||
        t.toLowerCase() === 'outofstock' ||
        t.toLowerCase() === 'soldout'
      ))
    )) {
      return true;
    }
    if (Array.isArray(product.variants) && product.variants.length > 0) {
      const anyAvailable = product.variants.some(v => v.availableForSale !== false);
      if (!anyAvailable) return true;
    }
    return false;
  }, [product]);

  const handleMouseMove = useCallback(
    (e) => {
      if (totalImages <= 1 || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const percentage = Math.max(0, Math.min(1, x / rect.width));
      const index = Math.min(
        totalImages - 1,
        Math.floor(percentage * totalImages),
      );
      if (index !== currentImageIndex) {
        setCurrentImageIndex(index);
      }
    },
    [currentImageIndex, totalImages],
  );

  const handleMouseLeave = useCallback(() => {
    setCurrentImageIndex(0);
  }, []);

  const handleTouchStart = useCallback((e) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    isSwiping.current = false;
  }, []);

  const handleTouchMove = useCallback(
    (e) => {
      if (touchStartX.current === null || totalImages <= 1) return;
      const dx = e.touches[0].clientX - touchStartX.current;
      const dy = e.touches[0].clientY - touchStartY.current;
      if (!isSwiping.current) {
        if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 8) {
          isSwiping.current = true;
        } else if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) {
          touchStartX.current = null;
          return;
        }
      }
    },
    [totalImages],
  );

  const handleTouchEnd = useCallback(
    (e) => {
      if (touchStartX.current === null || !isSwiping.current) return;
      const dx = e.changedTouches[0].clientX - touchStartX.current;
      const threshold = 30;
      if (dx < -threshold && currentImageIndex < totalImages - 1) {
        setCurrentImageIndex((i) => i + 1);
      } else if (dx > threshold && currentImageIndex > 0) {
        setCurrentImageIndex((i) => i - 1);
      }
      touchStartX.current = null;
      touchStartY.current = null;
      isSwiping.current = false;
    },
    [currentImageIndex, totalImages],
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.addEventListener("touchmove", handleTouchMove, { passive: true });
    return () => el.removeEventListener("touchmove", handleTouchMove);
  }, [handleTouchMove]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-8% 0px" }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      whileHover={{
        y: -5,
        boxShadow:
          "0 24px 52px rgba(28,27,25,0.10), 0 4px 16px rgba(197,168,128,0.08)",
      }}
      onClick={() => onProductClick(product)}
      className="group relative flex flex-col bg-white/90 backdrop-blur-md rounded-xl border border-white/40 hover:border-[#C5A880]/50 shadow-[0_4px_20px_rgba(0,0,0,0.06)] transition-all duration-300 ease-out cursor-pointer text-left overflow-hidden font-poppins w-full mx-auto md:max-w-[270px]"
      title={`View details of ${product.name}`}
    >
      {/* ── IMAGE ZONE (Side-by-side contiguous sliding strip) ─────────────── */}
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative bg-[#F7F4F0] overflow-hidden select-none aspect-[4/4.8] md:aspect-[4/4.4]"
      >
        <div
          className="flex w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            transform: `translateX(-${currentImageIndex * 100}%)`,
            willChange: "transform",
          }}
        >
          {images.map((imgUrl, idx) => (
            <div key={idx} className="w-full h-full shrink-0 relative overflow-hidden bg-[#F7F4F0]">
              <img
                src={imgUrl}
                srcSet={`${getOptimizedShopifyImage(rawImages[idx], 400, null, 'avif')} 400w, ${getOptimizedShopifyImage(rawImages[idx], 600, null, 'avif')} 600w, ${getOptimizedShopifyImage(rawImages[idx], 800, null, 'avif')} 800w`}
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                alt={`${product.name} frame ${idx + 1}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top scale-100 group-hover:scale-[1.04] transition-transform duration-[900ms] ease-out select-none"
                draggable={false}
                loading={priority || idx <= 1 ? "eager" : "lazy"}
                fetchPriority={priority && idx === 0 ? "high" : "auto"}
                decoding="async"
                width="400"
                height="500"
              />
            </div>
          ))}
        </div>

        {/* Desktop frame-progress bar */}
        {totalImages > 1 && (
          <div className="absolute bottom-0 left-0 right-0 z-10 flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
            {images.map((_, i) => (
              <div
                key={i}
                className="h-[2px] flex-1 bg-white/20 overflow-hidden"
              >
                <div
                  className={`h-full bg-white/80 transition-all duration-150 ${i === currentImageIndex ? "w-full" : "w-0"}`}
                />
              </div>
            ))}
          </div>
        )}

        {/* Gradient scrim at bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-14 bg-gradient-to-t from-black/35 to-transparent pointer-events-none z-[5]" />

        {/* ── DOTS inside image, bottom-center, above scrim ── */}
        {totalImages > 1 && (
          <div className="absolute bottom-3 left-0 right-0 z-[8] flex items-center justify-center pointer-events-none">
            <ImageDots total={totalImages} current={currentImageIndex} />
          </div>
        )}

        {/* Badges - Top Left */}
        <div className="absolute top-2.5 left-2.5 z-10 flex flex-col gap-1.5 pointer-events-none">
          {isOutOfStock ? (
            <span className="bg-[#1C1B19]/90 text-white text-[7px] sm:text-[7.5px] md:text-[8px] font-poppins tracking-[0.16em] px-2 md:px-2.5 py-[2.5px] md:py-[3px] rounded-full shadow-md font-extrabold uppercase border border-white/20 backdrop-blur-xs">
              OUT OF STOCK
            </span>
          ) : (
            <>
              {product.isBestSeller && (
                <span className="hidden md:inline-block bg-[#C5A880] text-white text-[7.5px] font-poppins tracking-[0.18em] px-2.5 py-[3px] rounded-full shadow-sm font-bold uppercase">
                  BEST SELLER
                </span>
              )}
              {product.isNew && (
                <span className="hidden md:inline-block bg-[#1C1B19] text-white text-[7.5px] font-poppins tracking-[0.18em] px-2.5 py-[3px] rounded-full shadow-sm font-bold uppercase">
                  NEW ARRIVAL
                </span>
              )}
              {discountRatio > 0 && (
                <span className="hidden md:inline-block bg-red-600 text-white text-[9px] font-poppins tracking-[0.15em] px-2.5 py-[3px] rounded-full shadow-sm font-bold uppercase">
                  {discountRatio}% OFF
                </span>
              )}
            </>
          )}
        </div>

        {/* Wishlist */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product.id);
          }}
          className="absolute top-2.5 right-2.5 z-10 w-7 h-7 flex items-center justify-center bg-white/95 hover:bg-white rounded-full transition-all shadow-sm cursor-pointer border border-white/60 active:scale-95"
          aria-label="Wishlist"
        >
          <Heart
            className={`w-3.5 h-3.5 transition-all duration-300 ${
              isWishlisted
                ? "text-red-500 fill-red-500 scale-105"
                : "text-[#8A847A] hover:text-[#1C1B19]"
            }`}
          />
        </button>

        {/* Quick View - Desktop only */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onProductClick(product);
          }}
          className="hidden md:flex absolute top-[40px] right-2.5 z-10 w-7 h-7 items-center justify-center bg-white/95 hover:bg-white text-[#8A847A] hover:text-[#1C1B19] rounded-full border border-white/60 shadow-sm cursor-pointer opacity-0 group-hover:opacity-100 transition-all duration-300 active:scale-95"
          aria-label="Quick View Details"
        >
          <Eye className="w-3.5 h-3.5" />
        </button>

        {/* Mobile Cart Icon - Bottom Right */}
        {!isOutOfStock ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (onAddToCart) onAddToCart(product, 1, selectedColor);
            }}
            className="md:hidden absolute bottom-2.5 right-2.5 z-10 w-9 h-9 flex items-center justify-center rounded-full bg-[#111111] text-white shadow-md cursor-pointer active:scale-95 transition-all"
            aria-label="Add to cart"
          >
            <ShoppingCart className="w-4 h-4" />
          </button>
        ) : (
          <div
            className="md:hidden absolute bottom-2.5 right-2.5 z-10 px-2 py-1 rounded-full bg-stone-900/80 text-white text-[7.5px] font-bold uppercase tracking-wider shadow-sm pointer-events-none"
          >
            Sold Out
          </div>
        )}
      </div>

      {/* ── CONTENT ZONE ─────────────────────────────────────────────── */}
      <div className="px-2.5 pb-2.5 pt-1.5 md:px-3 md:pb-3 md:pt-2 flex-1 flex flex-col justify-between">
        <div className="flex flex-col">
          <span className="text-[7px] md:text-[7.5px] font-poppins text-[#C5A880] font-bold tracking-[0.2em] uppercase block mb-0.5 md:mb-0.5 truncate w-full">
            {product.vendor || `${product.category} COLLECTION`}
          </span>
          
          {/* Mobile Discount (Above title) */}
          {discountRatio > 0 && (
            <span className="md:hidden text-[8.5px] font-poppins font-bold text-red-500 tracking-wide mb-0.5">
              {discountRatio}% OFF
            </span>
          )}

          <h3 className="font-poppins text-[10.5px] md:text-[12px] text-[#1C1B19] font-semibold leading-snug truncate mb-1 md:mb-1 group-hover:text-[#C5A880] transition-colors duration-200">
            {product.name}
          </h3>

          {product.colors && product.colors.length > 0 && (
            <div className="hidden md:flex items-center gap-1.5 mb-1.5 flex-wrap">
              {product.colors.map((color) => (
                <button
                  key={color.name}
                  onClick={(e) => {
                    e.stopPropagation();
                    onColorPick(product.id, color);
                  }}
                  className={`w-3 h-3 rounded-full border transition-all pointer-events-auto relative ${
                    selectedColor && selectedColor.name === color.name
                      ? "ring-2 ring-[#C5A880] border-white scale-110 shadow-sm"
                      : "border-stone-200 hover:scale-110"
                  }`}
                  style={{ backgroundColor: color.hex }}
                  title={color.name}
                >
                  {selectedColor && selectedColor.name === color.name && (
                    <span className="absolute inset-0 rounded-full border border-white opacity-40" />
                  )}
                </button>
              ))}
              {selectedColor && (
                <span className="text-[8.5px] font-poppins text-stone-400 ml-0.5 truncate max-w-[70px]">
                  {selectedColor.name}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Price + CTA */}
        <div className="flex flex-col pt-1.5 md:pt-2 border-t border-[#F0EBE3] mt-auto justify-center">
          {/* Mobile price layout */}
          <div className="flex md:hidden flex-row items-center gap-1.5">
            <span className="text-[11.5px] font-poppins font-bold text-[#1C1B19] leading-tight">
              Rs. {product.price.toLocaleString()}
            </span>
            {product.originalPrice && (
              <span className="text-[9px] font-poppins text-stone-400 line-through leading-none">
                Rs. {product.originalPrice.toLocaleString()}
              </span>
            )}
          </div>

          {/* Desktop price + CTA row */}
          <div className="hidden md:flex flex-row items-center justify-between">
            <div className="flex flex-col">
              {product.originalPrice && (
                <span className="text-[8.5px] font-poppins text-red-400 line-through mb-0.5 leading-none">
                  Rs. {product.originalPrice.toLocaleString()}
                </span>
              )}
              <span className="text-[11.5px] md:text-[12.5px] font-poppins font-bold text-[#1C1B19] leading-tight">
                Rs. {product.price.toLocaleString()}
              </span>
            </div>

            {isOutOfStock ? (
              <button
                disabled
                className="py-1.5 px-3 bg-stone-100 border border-stone-200 text-stone-400 rounded-md font-poppins text-[8.5px] font-bold tracking-[0.15em] flex items-center justify-center gap-1.5 cursor-not-allowed outline-none shrink-0 uppercase pointer-events-none"
                title="Product is currently out of stock"
              >
                <span>OUT OF STOCK</span>
              </button>
            ) : (
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={(e) => {
                  e.stopPropagation();
                  if (onAddToCart) onAddToCart(product, 1, selectedColor);
                }}
                className="group/btn btn-liquid btn-liquid-white py-1.5 px-3 bg-[#1C1B19] text-white rounded-md font-poppins text-[8.5px] font-extrabold tracking-[0.15em] flex items-center justify-center gap-1.5 cursor-pointer shadow-sm hover:shadow-md outline-none shrink-0 uppercase transition-all duration-300"
                title="Add to cart"
              >
                <ShoppingCart className="w-3.5 h-3.5 relative z-10 transition-colors duration-500 group-hover/btn:text-[#1C1B19]" />
                <span className="relative z-10 transition-colors duration-500 group-hover/btn:text-[#1C1B19]">
                  ADD TO CART
                </span>
              </motion.button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
});

export default ProductCard;
