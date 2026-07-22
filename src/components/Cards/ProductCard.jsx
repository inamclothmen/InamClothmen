import React, { useState, useRef, useCallback, useEffect, memo } from "react";
import {
  Star,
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

// ─── Lightbox ─────────────────────────────────────────────────────────────────
const Lightbox = ({ images, initialIndex, productName, onClose }) => {
  const [current, setCurrent] = useState(initialIndex);
  const [dir, setDir] = useState(1);
  const total = images.length;

  const lbTouchX = useRef(null);
  const lbTouchY = useRef(null);
  const lbSwiping = useRef(false);

  const goNext = useCallback(() => {
    if (current < total - 1) {
      setDir(1);
      setCurrent((i) => i + 1);
    }
  }, [current, total]);

  const goPrev = useCallback(() => {
    if (current > 0) {
      setDir(-1);
      setCurrent((i) => i - 1);
    }
  }, [current]);

  useEffect(() => {
    const handler = (e) => {
      if (e.key === "ArrowRight") goNext();
      else if (e.key === "ArrowLeft") goPrev();
      else if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [goNext, goPrev, onClose]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const handleLbTouchStart = (e) => {
    lbTouchX.current = e.touches[0].clientX;
    lbTouchY.current = e.touches[0].clientY;
    lbSwiping.current = false;
  };
  const handleLbTouchMove = (e) => {
    if (lbTouchX.current === null) return;
    const dx = e.touches[0].clientX - lbTouchX.current;
    const dy = e.touches[0].clientY - lbTouchY.current;
    if (!lbSwiping.current) {
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 8)
        lbSwiping.current = true;
      else if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) {
        lbTouchX.current = null;
        return;
      }
    }
    if (lbSwiping.current) e.preventDefault();
  };
  const handleLbTouchEnd = (e) => {
    if (lbTouchX.current === null || !lbSwiping.current) return;
    const dx = e.changedTouches[0].clientX - lbTouchX.current;
    if (dx < -40) goNext();
    else if (dx > 40) goPrev();
    lbTouchX.current = null;
    lbSwiping.current = false;
  };

  const imgVariants = {
    enter: (d) => ({ opacity: 0, x: d * 40 }),
    center: { opacity: 1, x: 0 },
    exit: (d) => ({ opacity: 0, x: d * -28 }),
  };

  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      className="fixed inset-0 z-[9999] flex items-center justify-center"
      style={{
        background: "rgba(10,9,8,0.92)",
        backdropFilter: "blur(18px)",
        WebkitBackdropFilter: "blur(18px)",
      }}
      onClick={onClose}
    >
      <button
        onClick={onClose}
        className="absolute top-4 right-4 z-20 w-9 h-9 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-all border border-white/10 backdrop-blur-sm"
        aria-label="Close"
      >
        <X className="w-4 h-4" />
      </button>

      {total > 1 && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm border border-white/10 text-white/70 text-[11px] font-poppins tracking-widest">
          {current + 1} / {total}
        </div>
      )}

      <div
        className="hidden lg:flex items-center justify-center w-full h-full px-6 py-16 gap-5"
        onClick={(e) => e.stopPropagation()}
      >
        {total > 1 && (
          <div className="flex flex-col gap-2.5 overflow-y-auto max-h-[75vh] pr-1 scrollbar-none flex-shrink-0">
            {images.map((img, i) => (
              <button
                key={i}
                onClick={() => {
                  setDir(i > current ? 1 : -1);
                  setCurrent(i);
                }}
                className={`flex-shrink-0 w-[72px] h-[72px] rounded-xl overflow-hidden border-2 transition-all duration-200 ${
                  i === current
                    ? "border-[#C5A880] opacity-100 scale-105 shadow-[0_0_0_2px_rgba(197,168,128,0.3)]"
                    : "border-white/10 opacity-40 hover:opacity-70 hover:border-white/25"
                }`}
              >
                <img
                  src={img}
                  alt=""
                  className="w-full h-full object-cover object-top"
                  draggable={false}
                />
              </button>
            ))}
          </div>
        )}

        <div className="relative flex items-center justify-center flex-1 h-full">
          <AnimatePresence mode="wait" custom={dir}>
            <motion.img
              key={current}
              src={images[current]}
              alt={`${productName} — ${current + 1}`}
              custom={dir}
              variants={imgVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
              style={{
                willChange: "transform, opacity",
                maxHeight: "75vh",
                maxWidth: "100%",
                objectFit: "contain",
              }}
              className="rounded-xl shadow-2xl select-none"
              draggable={false}
            />
          </AnimatePresence>

          {total > 1 && (
            <>
              <button
                onClick={goPrev}
                disabled={current === 0}
                className="absolute left-2 w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/10 backdrop-blur-sm transition-all disabled:opacity-20 disabled:cursor-not-allowed active:scale-95"
                aria-label="Previous"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={goNext}
                disabled={current === total - 1}
                className="absolute right-2 w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/10 backdrop-blur-sm transition-all disabled:opacity-20 disabled:cursor-not-allowed active:scale-95"
                aria-label="Next"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>
      </div>

      <div
        className="flex lg:hidden flex-col items-center justify-center w-full h-full"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleLbTouchStart}
        onTouchMove={handleLbTouchMove}
        onTouchEnd={handleLbTouchEnd}
      >
        <div className="relative flex items-center justify-center w-full flex-1 px-14">
          <AnimatePresence mode="wait" custom={dir}>
            <motion.img
              key={current}
              src={images[current]}
              alt={`${productName} — ${current + 1}`}
              custom={dir}
              variants={imgVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
              style={{
                willChange: "transform, opacity",
                maxHeight: "65vh",
                maxWidth: "85vw",
                objectFit: "contain",
              }}
              className="rounded-xl shadow-2xl select-none"
              draggable={false}
            />
          </AnimatePresence>

          {total > 1 && (
            <>
              <button
                onClick={goPrev}
                disabled={current === 0}
                className="absolute left-3 w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/10 backdrop-blur-sm transition-all disabled:opacity-20 disabled:cursor-not-allowed active:scale-95"
                aria-label="Previous"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={goNext}
                disabled={current === total - 1}
                className="absolute right-3 w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/10 backdrop-blur-sm transition-all disabled:opacity-20 disabled:cursor-not-allowed active:scale-95"
                aria-label="Next"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>

        {total > 1 && (
          <div className="flex items-center justify-center gap-2 px-4 pb-5 pt-3 overflow-x-auto flex-shrink-0">
            {images.map((img, i) => (
              <button
                key={i}
                onClick={() => {
                  setDir(i > current ? 1 : -1);
                  setCurrent(i);
                }}
                className={`flex-shrink-0 w-12 h-12 rounded-lg overflow-hidden border-2 transition-all duration-200 ${
                  i === current
                    ? "border-[#C5A880] opacity-100 scale-105"
                    : "border-white/10 opacity-40 hover:opacity-70"
                }`}
              >
                <img
                  src={img}
                  alt=""
                  className="w-full h-full object-cover object-top"
                  draggable={false}
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </motion.div>,
    document.body,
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
  const [slideDirection, setSlideDirection] = useState(1);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const touchStartX = useRef(null);
  const touchStartY = useRef(null);
  const isSwiping = useRef(false);

  const rawImages =
    product.images && product.images.length > 0
      ? product.images
      : [product.image || "/images/placeholder.webp"];
  const images = rawImages.map(img => getOptimizedShopifyImage(img, 400, null, 'avif'));
  const totalImages = images.length;

  const discountRatio = product.originalPrice
    ? Math.round(
        ((product.originalPrice - product.price) / product.originalPrice) * 100,
      )
    : 0;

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
        setSlideDirection(index > currentImageIndex ? 1 : -1);
        setCurrentImageIndex(index);
      }
    },
    [currentImageIndex, totalImages],
  );

  const handleMouseLeave = useCallback(() => {
    setSlideDirection(-1);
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
      if (isSwiping.current) {
        // Handled via CSS touch-action: pan-y
      }
    },
    [totalImages],
  );

  const handleTouchEnd = useCallback(
    (e) => {
      if (touchStartX.current === null || !isSwiping.current) return;
      const dx = e.changedTouches[0].clientX - touchStartX.current;
      const threshold = 35;
      if (dx < -threshold && currentImageIndex < totalImages - 1) {
        setSlideDirection(1);
        setCurrentImageIndex((i) => i + 1);
      } else if (dx > threshold && currentImageIndex > 0) {
        setSlideDirection(-1);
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

  const swipeHintDirection =
    currentImageIndex < totalImages - 1 ? "right" : "left";
  const activeImage = images[currentImageIndex];

  const imageVariants = {
    enter: (dir) => ({ opacity: 0, x: dir * 18 }),
    center: { opacity: 1, x: 0 },
    exit: (dir) => ({ opacity: 0, x: dir * -12 }),
  };

  const handleImageClick = useCallback((e) => {
    e.stopPropagation();
    setLightboxOpen(true);
  }, []);

  return (
    <>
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
        className="group relative flex flex-col bg-white/90 backdrop-blur-md rounded-2xl border border-white/40 hover:border-[#C5A880]/50 shadow-[0_8px_30px_rgba(0,0,0,0.08)] transition-all duration-300 ease-out cursor-pointer text-left overflow-hidden font-poppins w-full mx-auto md:max-w-[330px]"
        title={`View details of ${product.name}`}
      >
        {/* ── IMAGE ZONE ───────────────────────────────────────────────── */}
        <div
          ref={containerRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative bg-[#F7F4F0] overflow-hidden select-none aspect-[4/5] md:aspect-[3/3.5]"
        >
          <AnimatePresence mode="wait" custom={slideDirection}>
            <motion.img
              key={currentImageIndex}
              src={activeImage}
              srcSet={`${getOptimizedShopifyImage(rawImages[currentImageIndex], 400, null, 'avif')} 400w, ${getOptimizedShopifyImage(rawImages[currentImageIndex], 600, null, 'avif')} 600w, ${getOptimizedShopifyImage(rawImages[currentImageIndex], 800, null, 'avif')} 800w`}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              alt={product.name}
              referrerPolicy="no-referrer"
              custom={slideDirection}
              variants={imageVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.28, ease: "easeOut" }}
              style={{ willChange: "transform, opacity" }}
              className="absolute inset-0 w-full h-full object-cover object-top scale-100 group-hover:scale-[1.04] transition-transform duration-[900ms] ease-out"
              draggable={false}
              onClick={handleImageClick}
              loading={priority && currentImageIndex === 0 ? "eager" : "lazy"}
              fetchpriority={priority && currentImageIndex === 0 ? "high" : "auto"}
              fetchPriority={priority && currentImageIndex === 0 ? "high" : "auto"}
              decoding={priority && currentImageIndex === 0 ? "sync" : "async"}
              width="400"
              height="500"
            />
          </AnimatePresence>

          {/* Zoom hint on desktop hover */}
          <div className="absolute inset-0 z-[6] hidden md:flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
            <div className="w-9 h-9 rounded-full bg-black/25 backdrop-blur-sm flex items-center justify-center text-white/80 border border-white/20">
              <ZoomIn className="w-4 h-4" />
            </div>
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

          {/* Badges - Hidden on mobile per requirements */}
          <div className="absolute top-2.5 left-2.5 z-10 hidden md:flex flex-col gap-1.5 pointer-events-none">
            {product.isBestSeller && (
              <span className="bg-[#C5A880] text-white text-[7.5px] font-poppins tracking-[0.18em] px-2.5 py-[3px] rounded-full shadow-sm font-bold uppercase">
                BEST SELLER
              </span>
            )}
            {product.isNew && (
              <span className="bg-[#1C1B19] text-white text-[7.5px] font-poppins tracking-[0.18em] px-2.5 py-[3px] rounded-full shadow-sm font-bold uppercase">
                NEW ARRIVAL
              </span>
            )}
            {discountRatio > 0 && (
              <span className="bg-red-600 text-white text-[9px] font-poppins tracking-[0.15em] px-2.5 py-[3px] rounded-full shadow-sm font-bold uppercase">
                {discountRatio}% OFF
              </span>
            )}
          </div>

          {/* Wishlist */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(product.id);
            }}
            className="absolute top-2.5 right-2.5 z-10 p-1.5 bg-white/95 hover:bg-white rounded-full transition-all shadow-sm cursor-pointer border border-white/60 active:scale-95"
            aria-label="Wishlist"
          >
            <Heart
              className={`w-3 h-3 transition-all duration-300 ${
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
            className="hidden md:flex absolute top-[40px] right-2.5 z-10 p-1.5 bg-white/95 hover:bg-white text-[#8A847A] hover:text-[#1C1B19] rounded-full border border-white/60 shadow-sm cursor-pointer opacity-0 group-hover:opacity-100 transition-all duration-300 active:scale-95"
            aria-label="Quick View Details"
          >
            <Eye className="w-3 h-3" />
          </button>

          {/* Mobile Cart Icon - Bottom Right */}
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
        </div>

        {/* ── CONTENT ZONE ─────────────────────────────────────────────── */}
        <div className="px-3 pb-3 pt-2 md:px-4 md:pb-4 md:pt-3 flex-1 flex flex-col justify-between">
          <div className="flex flex-col">
            <span className="text-[7.5px] font-poppins text-[#C5A880] font-bold tracking-[0.2em] uppercase block mb-0.5 md:mb-1 truncate w-full">
              {product.vendor || `${product.category} COLLECTION`}
            </span>
            
            {/* Mobile Discount (Above title) */}
            {discountRatio > 0 && (
              <span className="md:hidden text-[9px] font-poppins font-bold text-red-500 tracking-wide mb-0.5">
                {discountRatio}% OFF
              </span>
            )}

            <h3 className="font-poppins text-[11px] md:text-[14px] text-[#1C1B19] font-semibold leading-snug truncate mb-1 md:mb-1.5 group-hover:text-[#C5A880] transition-colors duration-200">
              {product.name}
            </h3>

            <div className="hidden md:flex items-center gap-1.5 mb-2.5 flex-wrap">
              <div className="flex text-amber-500">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-2.5 h-2.5 ${i < Math.floor(product.rating || 5) ? "fill-amber-500" : "opacity-20"}`}
                  />
                ))}
              </div>
              <span className="text-[9.5px] text-stone-500 font-poppins">
                {product.rating || "4.8"}
              </span>
              <span className="text-[9.5px] text-stone-300">·</span>
              <span className="text-[9.5px] text-stone-400 font-poppins">
                {product.reviewsCount || 25} reviews
              </span>
            </div>

            {product.colors && product.colors.length > 0 && (
              <div className="hidden md:flex items-center gap-1.5 mb-3 flex-wrap">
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
                  <span className="text-[9px] font-poppins text-stone-400 ml-0.5 truncate max-w-[80px]">
                    {selectedColor.name}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Price + CTA */}
          <div className="flex flex-col pt-1.5 md:pt-2.5 border-t border-[#F0EBE3] mt-auto min-h-[40px] md:min-h-0 justify-center">
            {/* Mobile price layout */}
            <div className="flex md:hidden flex-row items-center gap-1.5">
              <span className="text-[12px] font-poppins font-bold text-[#1C1B19] leading-tight">
                Rs. {product.price.toLocaleString()}
              </span>
              {product.originalPrice && (
                <span className="text-[9.5px] font-poppins text-stone-400 line-through leading-none">
                  Rs. {product.originalPrice.toLocaleString()}
                </span>
              )}
            </div>

            {/* Desktop price + CTA row */}
            <div className="hidden md:flex flex-row items-center justify-between mb-2">
              <div className="flex flex-col">
                {product.originalPrice && (
                  <span className="text-[9px] font-poppins text-red-400 line-through mb-0.5 leading-none">
                    Rs. {product.originalPrice.toLocaleString()}
                  </span>
                )}
                <span className="text-[12px] md:text-[13px] font-poppins font-bold text-[#1C1B19] leading-tight">
                  Rs. {product.price.toLocaleString()}
                </span>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (onAddToCart) onAddToCart(product, 1, selectedColor);
                }}
                className="group/btn btn-liquid btn-liquid-black py-1.5 px-3 bg-white border border-[#1C1B19] text-[#1C1B19] rounded-md font-poppins text-[8.5px] font-extrabold tracking-[0.15em] flex items-center justify-center gap-1.5 cursor-pointer shadow-sm outline-none shrink-0"
                title="Add to cart"
              >
                <ShoppingCart className="w-2.5 h-2.5 relative z-10 transition-colors duration-500 group-hover/btn:text-white" />
                <span className="relative z-10 transition-colors duration-500 group-hover/btn:text-white">
                  ADD TO CART
                </span>
              </button>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                if (onBuyNow) onBuyNow(product, 1, selectedColor);
              }}
              className="hidden md:flex group/btn btn-liquid btn-liquid-white py-2.5 bg-[#1C1B19] text-white rounded-md font-poppins text-[10.5px] font-extrabold tracking-[0.2em] items-center justify-center cursor-pointer shadow-md outline-none w-full uppercase"
              title="Buy Now"
            >
              <span className="relative z-10 transition-colors duration-500 group-hover/btn:text-[#1C1B19]">
                BUY NOW
              </span>
            </button>
          </div>
        </div>
      </motion.div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxOpen && (
          <Lightbox
            images={images}
            initialIndex={currentImageIndex}
            productName={product.name}
            onClose={() => setLightboxOpen(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
});

export default ProductCard;
