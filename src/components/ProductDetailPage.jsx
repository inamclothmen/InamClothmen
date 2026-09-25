import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Heart,
  ShoppingBag,
  Truck,
  ShieldCheck,
  Ruler,
  ClipboardList,
  Eye,
  Plus,
  Minus,
  Share2,
  Facebook,
  Twitter,
  Mail,
  HelpCircle,
  ChevronDown,
  Check,
  ChevronRight,
  ChevronLeft,
  X,
  ZoomIn,
  Play,
  Maximize,
} from "lucide-react";
import { createPortal } from "react-dom";
import Footer from "./Footer/Footer";
import { motion, AnimatePresence } from "motion/react";
import ReviewList from "./Reviews/ReviewList";
import ProductCard from "./Cards/ProductCard";
import { useProducts } from "../hooks/useProducts";
import { getCollectionByHandle } from "../services/collections";
import SEO from "./SEO";
import { trackViewItem } from "../services/analytics";
import { getColorHex } from "../utils/colorUtils";

// ─── ProductLightbox (Fullscreen Modal matching exact luxury specs) ───────────
const ProductLightbox = ({ media = [], images = [], initialIndex = 0, productName, onClose }) => {
  const items = React.useMemo(() => {
    if (media && media.length > 0) return media;
    return images.map((img) =>
      typeof img === "string"
        ? { type: "image", url: img, previewImage: img }
        : img
    );
  }, [media, images]);

  const [current, setCurrent] = useState(initialIndex);
  const total = items.length;

  const touchStartX = useRef(null);
  const touchStartY = useRef(null);
  const isSwiping = useRef(false);
  const videoRef = useRef(null);

  const handleFullScreenVideo = (e) => {
    e?.stopPropagation?.();
    if (videoRef.current) {
      if (videoRef.current.requestFullscreen) {
        videoRef.current.requestFullscreen();
      } else if (videoRef.current.webkitRequestFullscreen) {
        videoRef.current.webkitRequestFullscreen();
      } else if (videoRef.current.webkitEnterFullscreen) {
        videoRef.current.webkitEnterFullscreen();
      }
    }
  };

  const goNext = useCallback(() => {
    setCurrent((i) => (i < total - 1 ? i + 1 : 0));
  }, [total]);

  const goPrev = useCallback(() => {
    setCurrent((i) => (i > 0 ? i - 1 : total - 1));
  }, [total]);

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

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    isSwiping.current = false;
  };

  const handleTouchMove = (e) => {
    if (touchStartX.current === null) return;
    const dx = e.touches[0].clientX - touchStartX.current;
    const dy = e.touches[0].clientY - touchStartY.current;
    if (!isSwiping.current) {
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 10) {
        isSwiping.current = true;
      } else if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 10) {
        touchStartX.current = null;
        return;
      }
    }
    if (isSwiping.current) e.preventDefault();
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null || !isSwiping.current) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (dx < -40) goNext();
    else if (dx > 40) goPrev();
    touchStartX.current = null;
    isSwiping.current = false;
  };

  const currentItem = items[current] || items[0];
  const isCurrentVideo = currentItem?.type === "video";

  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-[999999] bg-[#0E0E0E] bg-opacity-98 flex flex-col justify-between select-none"
      onClick={onClose}
    >
      {/* ── TOP BAR ─────────────────────────────────────────────────── */}
      <div
        className="w-full flex items-center justify-between px-4 md:px-8 py-4 z-20"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Placeholder to balance center */}
        <div className="w-9 h-9" />

        {/* Counter Badge */}
        {total > 1 && (
          <div className="px-3.5 py-1 rounded-full bg-[#222222] border border-stone-700/60 text-stone-300 text-xs font-mono tracking-widest shadow-md">
            {current + 1} / {total}
          </div>
        )}

        {/* Close Button */}
        <button
          onClick={onClose}
          className="w-9 h-9 flex items-center justify-center rounded-full bg-[#222222] hover:bg-[#333333] text-stone-300 hover:text-white transition-all border border-stone-700/60 shadow-md cursor-pointer active:scale-95"
          aria-label="Close Lightbox"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* ── MAIN CONTENT (Centered Image/Video + Spaced Arrows + Right Thumbnails) ─────── */}
      <div
        className="relative flex-1 flex items-center justify-center w-full px-4 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Prev Arrow — Far Left side */}
        {total > 1 && (
          <button
            onClick={goPrev}
            className="absolute left-3 sm:left-6 md:left-10 lg:left-14 top-1/2 -translate-y-1/2 w-11 h-11 md:w-12 md:h-12 flex items-center justify-center rounded-full bg-[#1A1A1A]/90 hover:bg-[#2A2A2A] text-stone-200 hover:text-white border border-stone-700/60 shadow-2xl transition-all hover:scale-105 active:scale-95 cursor-pointer z-40"
            aria-label="Previous media"
          >
            <ChevronLeft className="w-5 h-5 md:w-6 md:h-6" />
          </button>
        )}

        {/* Center Display Image / Video — TRUE SCREEN CENTER */}
        <div className="relative flex items-center justify-center max-h-[86vh] h-[84vh] aspect-[3/4] max-w-[90vw] z-10">
          <AnimatePresence mode="wait">
            {isCurrentVideo ? (
              <motion.div
                key={`lightbox-vid-${current}`}
                initial={{ opacity: 0.6, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.6, scale: 0.98 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="w-full h-full relative flex items-center justify-center rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.8)] bg-black select-none border border-stone-800/80"
              >
                <video
                  ref={videoRef}
                  src={currentItem.url}
                  poster={currentItem.previewImage}
                  controls
                  autoPlay
                  loop
                  playsInline
                  className="w-full h-full object-contain select-none"
                />
                {/* Full Screen Button on top-right of the video */}
                <button
                  type="button"
                  onClick={handleFullScreenVideo}
                  className="absolute top-3 right-3 z-20 px-3 py-1.5 rounded-full bg-black/70 hover:bg-black/90 text-white flex items-center gap-1.5 cursor-pointer transition-all shadow-md active:scale-95 text-[10px] font-poppins tracking-wider font-medium backdrop-blur-sm border border-white/20"
                  title="Watch full screen"
                  aria-label="Full screen video"
                >
                  <Maximize className="w-3.5 h-3.5" />
                  <span className="uppercase font-semibold">Full Screen</span>
                </button>
              </motion.div>
            ) : (
              <motion.div
                key={`lightbox-img-${current}`}
                initial={{ opacity: 0.6, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.6, scale: 0.98 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="w-full h-full relative flex items-center justify-center rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.8)] bg-[#141414] select-none border border-stone-800/80"
              >
                <img
                  src={typeof currentItem === "string" ? currentItem : currentItem?.url}
                  alt={`${productName} — ${current + 1}`}
                  className="w-full h-full object-contain select-none"
                  draggable={false}
                  referrerPolicy="no-referrer"
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Right Thumbnails Column (Desktop: between center card and far-right arrow) */}
          {total > 1 && (
            <div className="hidden md:flex absolute left-[calc(100%+24px)] lg:left-[calc(100%+38px)] top-1/2 -translate-y-1/2 flex-col gap-3 max-h-[82vh] overflow-y-auto pr-2 scrollbar-none z-20 shrink-0">
              {items.map((item, i) => {
                const isVideo = item.type === "video";
                const thumbSrc = isVideo ? (item.previewImage || item.url) : (typeof item === "string" ? item : item.url);
                return (
                  <button
                    key={i}
                    onClick={() => setCurrent(i)}
                    className={`relative w-[58px] h-[76px] xl:w-[66px] xl:h-[86px] rounded-xl overflow-hidden border-2 transition-all duration-200 cursor-pointer shrink-0 ${
                      i === current
                        ? "border-[#C5A880] ring-2 ring-[#C5A880]/50 opacity-100 scale-105 shadow-xl"
                        : "border-stone-800 opacity-45 hover:opacity-85 hover:border-stone-600"
                    }`}
                    aria-label={`Thumbnail ${i + 1}`}
                  >
                    <img
                      src={thumbSrc}
                      alt={`${productName} thumbnail ${i + 1}`}
                      className="w-full h-full object-cover object-top"
                      draggable={false}
                      referrerPolicy="no-referrer"
                    />
                    {isVideo && (
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center pointer-events-none">
                        <div className="w-6 h-6 rounded-full bg-black/80 text-white flex items-center justify-center shadow">
                          <Play className="w-3 h-3 fill-white ml-0.5" />
                        </div>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Next Arrow — Far Right side */}
        {total > 1 && (
          <button
            onClick={goNext}
            className="absolute right-3 sm:right-6 md:right-10 lg:right-14 top-1/2 -translate-y-1/2 w-11 h-11 md:w-12 md:h-12 flex items-center justify-center rounded-full bg-[#1A1A1A]/90 hover:bg-[#2A2A2A] text-stone-200 hover:text-white border border-stone-700/60 shadow-2xl transition-all hover:scale-105 active:scale-95 cursor-pointer z-40"
            aria-label="Next media"
          >
            <ChevronRight className="w-5 h-5 md:w-6 md:h-6" />
          </button>
        )}
      </div>

      {/* ── BOTTOM MOBILE THUMBNAIL STRIP ──────────────────────────── */}
      {total > 1 && (
        <div
          className="flex md:hidden items-center justify-center gap-2 px-4 py-4 overflow-x-auto z-20 shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          {items.map((item, i) => {
            const isVideo = item.type === "video";
            const thumbSrc = isVideo ? (item.previewImage || item.url) : (typeof item === "string" ? item : item.url);
            return (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={`relative w-12 h-15 rounded-lg overflow-hidden border-2 transition-all duration-200 cursor-pointer ${
                  i === current
                    ? "border-[#C5A880] ring-1 ring-[#C5A880] opacity-100 scale-105"
                    : "border-stone-800 opacity-50"
                }`}
              >
                <img
                  src={thumbSrc}
                  alt=""
                  className="w-full h-full object-cover object-top"
                  draggable={false}
                  referrerPolicy="no-referrer"
                />
                {isVideo && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center pointer-events-none">
                    <Play className="w-3 h-3 fill-white text-white ml-0.5" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      )}
      {total <= 1 && <div className="h-4" />}
    </motion.div>,
    document.body,
  );
};

export default function ProductDetailPage({
  product,
  onClose,
  onAddToCart,
  onBuyNow,
  onToggleWishlist,
  wishlist = [],
  onSelectProduct,
  onSelectCategory,
  user,
  onAuthRequired,
}) {
  if (!product || typeof product !== "object") {
    return (
      <div className="min-h-[70vh] bg-[#FAF9F6] flex flex-col items-center justify-center p-8 text-center font-poppins">
        <h2 className="text-2xl font-medium text-[#1C1B19] mb-3">Product Specimen Not Found</h2>
        <p className="text-stone-500 text-sm mb-6">The requested luxury suit specimen could not be located in our catalog.</p>
        <button
          onClick={onClose}
          className="px-6 py-3 bg-[#1C1B19] text-white rounded-full text-xs font-bold uppercase tracking-widest hover:bg-[#C5A880] transition-colors cursor-pointer"
        >
          Return to Catalog
        </button>
      </div>
    );
  }

  const { products } = useProducts();

  const [selectedOptionsMap, setSelectedOptionsMap] = useState({});
  const [selectedCol, setSelectedCol] = useState(
    product.colors?.[0] || { name: "Default", hex: "#000" },
  );
  const [orderQty, setOrderQty] = useState(1);
  const [selectedSize, setSelectedSize] = useState("");
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [addedConfirm, setAddedConfirm] = useState(false);
  const [faqOpen, setFaqOpen] = useState(null);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [shareSuccess, setShareSuccess] = useState(false);

  const handleShare = async (e) => {
    e?.stopPropagation?.();
    const shareData = {
      title: product.name,
      text: `Check out ${product.name} on INAM Menswear`,
      url: window.location.href,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        // user cancelled
      }
    } else {
      try {
        await navigator.clipboard?.writeText(window.location.href);
        setShareSuccess(true);
        setTimeout(() => setShareSuccess(false), 2000);
      } catch (err) {
        // fallback
      }
    }
  };
  const sliderRef = useRef(null);

  const SIZE_ORDER = ["xs", "s", "m", "l", "xl", "2xl", "xxl", "3xl", "xxxl", "4xl", "xxxxl"];
  const sortOptionValues = (optName, values) => {
    if (!Array.isArray(values)) return [];
    const nameLow = (optName || "").toLowerCase();
    const isClothingSize = nameLow === "size" && values.some(v => SIZE_ORDER.includes(String(v).toLowerCase().trim()));
    if (isClothingSize) {
      return [...values].sort((a, b) => {
        const idxA = SIZE_ORDER.indexOf(String(a).toLowerCase().trim());
        const idxB = SIZE_ORDER.indexOf(String(b).toLowerCase().trim());
        if (idxA !== -1 && idxB !== -1) return idxA - idxB;
        if (idxA !== -1) return -1;
        if (idxB !== -1) return 1;
        return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });
      });
    }
    return [...values].sort((a, b) =>
      String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' })
    );
  };

  // Dynamic options extractor (supporting dynamic Shopify options or synthetic variant options) with natural sequential ordering
  const displayOptions = React.useMemo(() => {
    if (product.options && product.options.length > 0) {
      return product.options.map(opt => ({
        ...opt,
        values: sortOptionValues(opt.name, opt.values)
      }));
    }
    if (product.variants && product.variants.length > 1) {
      const variantTitles = product.variants
        .map((v) => v.title)
        .filter((t) => t && t !== "Default Title");
      if (variantTitles.length > 1) {
        return [
          {
            id: "opt_design",
            name: "Design",
            values: sortOptionValues("Design", variantTitles),
          },
        ];
      }
    }
    return [];
  }, [product]);

  useEffect(() => {
    // Initialize dynamic Shopify options from displayOptions
    const initialOptions = {};
    if (displayOptions && displayOptions.length > 0) {
      displayOptions.forEach((opt) => {
        if (opt.values && opt.values.length > 0) {
          initialOptions[opt.name] = opt.values[0];
        }
      });
    }
    setSelectedOptionsMap(initialOptions);

    // Initial color sync
    const colorOptKey = Object.keys(initialOptions).find(
      (k) => k.toLowerCase() === "color" || k.toLowerCase() === "colour"
    );
    if (colorOptKey) {
      const val = initialOptions[colorOptKey];
      setSelectedCol({ name: val, hex: getColorHex(val) });
    } else if (product.colors?.[0]) {
      setSelectedCol(product.colors[0]);
    } else {
      setSelectedCol({ name: "Default", hex: "#000" });
    }

    // Initial size sync
    const sizeOptKey = Object.keys(initialOptions).find(
      (k) => k.toLowerCase() === "size" || k.toLowerCase() === "cut" || k.toLowerCase() === "length"
    );
    if (sizeOptKey) {
      setSelectedSize(initialOptions[sizeOptKey]);
    } else if (product.category === "sandals") {
      setSelectedSize("40/7");
    } else if (product.category === "stitched") {
      setSelectedSize("M");
    } else if (product.category === "fragrances") {
      setSelectedSize("12 ML");
    } else {
      setSelectedSize("Standard 4.5m Cut");
    }

    setOrderQty(1);
    setActiveImageIndex(0);
    setAddedConfirm(false);

    // Handle Recently Viewed in localStorage
    try {
      const stored = JSON.parse(
        localStorage.getItem("inam_recent_products") || "[]",
      );
      const productSnapshot = {
        id: product.id,
        handle: product.handle,
        name: product.name,
        title: product.title || product.name,
        price: product.price,
        originalPrice: product.originalPrice,
        image: product.image || product.images?.[0] || "",
        images: product.images || (product.image ? [product.image] : []),
        category: product.category || "Fabrics",
        isMeterSelling: product.isMeterSelling,
        minimumMeter: product.minimumMeter,
        meterStep: product.meterStep,
        colors: product.colors || [],
        availableForSale: product.availableForSale ?? true,
      };

      const filtered = stored.filter(
        (item) => (typeof item === "object" ? item.id !== product.id : item !== product.id)
      );
      const updated = [productSnapshot, ...filtered].slice(0, 10);
      localStorage.setItem("inam_recent_products", JSON.stringify(updated));

      const recent = updated
        .filter((item) => (typeof item === "object" ? item.id !== product.id : item !== product.id))
        .map((item) => {
          if (typeof item === "object") {
            const found = products.find((p) => p.id === item.id || p.handle === item.handle);
            return found || item;
          }
          return products.find((p) => p.id === item);
        })
        .filter(Boolean)
        .slice(0, 4);

      setRecentlyViewed(recent);
    } catch (e) {}
  }, [product, displayOptions, products]);

  // Find exact matching variant based on user-selected options
  const currentVariant = React.useMemo(() => {
    if (!product.variants || product.variants.length === 0) return null;
    const matched = product.variants.find((v) => {
      if (v.selectedOptions && v.selectedOptions.length > 0) {
        return v.selectedOptions.every((so) => {
          const userVal = selectedOptionsMap[so.name];
          if (!userVal) return true;
          return userVal.toLowerCase() === so.value.toLowerCase();
        });
      }
      if (v.title && v.title !== "Default Title") {
        const optionValues = Object.values(selectedOptionsMap).filter(Boolean);
        if (optionValues.length > 0) {
          return optionValues.every((val) =>
            v.title.toLowerCase().includes(val.toLowerCase())
          );
        }
      }
      return false;
    });
    return matched || product.variants[0];
  }, [product, selectedOptionsMap]);

  const displayPrice = currentVariant?.price ?? product.price;
  const displayOriginalPrice = currentVariant?.originalPrice ?? product.originalPrice;
  const isAvailable = (currentVariant?.availableForSale ?? product.availableForSale ?? true) && (
    typeof currentVariant?.quantityAvailable === "number" ? currentVariant.quantityAvailable > 0 : true
  );

  // GA4 Product View Tracking
  useEffect(() => {
    if (product) {
      trackViewItem(product, currentVariant);
    }
  }, [product?.id, currentVariant?.id]);

  // Determine if product is strictly from Stitched Collection (Kurta Pajama, Kurta Shalwar, Waistcoat) or JJ Caps
  const isStitchedOrCap = React.useMemo(() => {
    // 1. Primary & direct collection handle / title
    const collHandle = (product._collectionHandle || product.collectionHandle || "").toLowerCase().trim();
    const collTitle = (product._collectionTitle || product.collectionTitle || "").toLowerCase().trim();
    
    // 2. All attached collection handles & titles
    const allCollHandles = (product.collections || []).map((c) =>
      (typeof c === "string" ? c : c?.handle || "").toLowerCase().trim()
    );
    const allCollTitles = (product.collections || []).map((c) =>
      (typeof c === "string" ? "" : c?.title || "").toLowerCase().trim()
    );
    
    const category = (product.category || "").toLowerCase().trim();
    const subcategory = (product.subcategory || "").toLowerCase().trim();
    const productType = (product.productType || "").toLowerCase().trim();

    const stitchedCollectionHandles = [
      "stitched",
      "kurta-pajama",
      "kurta-shalwar",
      "waistcoat",
    ];

    const isStitched =
      stitchedCollectionHandles.includes(collHandle) ||
      stitchedCollectionHandles.includes(category) ||
      stitchedCollectionHandles.includes(subcategory) ||
      allCollHandles.some((h) => stitchedCollectionHandles.includes(h)) ||
      allCollTitles.some((t) =>
        t === "stitched" ||
        t === "kurta pajama" ||
        t === "kurta shalwar" ||
        t === "waistcoat"
      ) ||
      collTitle === "stitched" ||
      collTitle === "kurta pajama" ||
      collTitle === "kurta shalwar" ||
      collTitle === "waistcoat" ||
      productType === "stitched" ||
      productType === "kurta pajama" ||
      productType === "kurta shalwar" ||
      productType === "waistcoat";

    const capCollectionHandles = ["jj-caps", "jj-cap", "caps", "cap"];

    const isCap =
      capCollectionHandles.includes(collHandle) ||
      capCollectionHandles.includes(category) ||
      capCollectionHandles.includes(subcategory) ||
      allCollHandles.some((h) => capCollectionHandles.includes(h)) ||
      allCollTitles.some((t) => t.includes("cap")) ||
      collTitle.includes("cap") ||
      productType.includes("cap") ||
      category === "jj-caps" ||
      category === "caps" ||
      category === "cap";

    return isStitched || isCap;
  }, [product]);

  // ─── Dynamic Meter-Wise Fabric Selling Detection & Config ─────────────────
  const isMeterSelling = React.useMemo(() => {
    if (product.isMeterSelling !== undefined) return Boolean(product.isMeterSelling);
    const rawCollections = product.collections || [];
    for (const coll of rawCollections) {
      const val = typeof coll === "object" ? coll?.metafield_meter_wise?.value : null;
      if (val === "true" || val === true) return true;
    }
    return false;
  }, [product]);

  const minimumMeter = Number(product.minimumMeter || 1.6);
  const meterStep = Number(product.meterStep || 0.5);

  // Maximum selectable length strictly from Shopify Live Inventory
  const availableInventory = React.useMemo(() => {
    if (!isAvailable) return 0;
    if (typeof currentVariant?.quantityAvailable === "number") {
      return currentVariant.quantityAvailable;
    }
    if (typeof product.quantityAvailable === "number") {
      return product.quantityAvailable;
    }
    if (typeof product.maximumMeter === "number" && product.maximumMeter > 0) {
      return product.maximumMeter;
    }
    return 0;
  }, [currentVariant, product, isAvailable]);

  const maxMeter = Math.max(minimumMeter, availableInventory);

  const meterLengths = React.useMemo(() => {
    if (!isMeterSelling || !isAvailable || availableInventory <= 0) return [];
    const lengths = [];
    let current = parseFloat(Number(minimumMeter).toFixed(2));
    const max = parseFloat(Number(maxMeter).toFixed(2));

    if (isNaN(current) || current <= 0) current = 1.6;
    if (isNaN(max) || max < current) return [current];

    lengths.push(current);

    let next = 2.0;
    if (current >= 2.0) {
      next = parseFloat((Math.floor(current / 0.5) * 0.5 + 0.5).toFixed(1));
    }

    while (next <= max + 0.001) {
      lengths.push(parseFloat(next.toFixed(1)));
      next = parseFloat((next + 0.5).toFixed(1));
    }

    return lengths;
  }, [isMeterSelling, isAvailable, availableInventory, minimumMeter, maxMeter]);

  const [selectedMeter, setSelectedMeter] = useState(minimumMeter);

  useEffect(() => {
    if (isMeterSelling) {
      setSelectedMeter(minimumMeter);
    }
  }, [product.id, isMeterSelling, minimumMeter]);

  const totalMeterPrice = isMeterSelling ? displayPrice * selectedMeter : displayPrice * orderQty;
  const totalMeterOriginalPrice = displayOriginalPrice
    ? (isMeterSelling ? displayOriginalPrice * selectedMeter : displayOriginalPrice * orderQty)
    : null;

  const handleOptionChange = (optionName, optionValue) => {
    setSelectedOptionsMap((prev) => ({
      ...prev,
      [optionName]: optionValue,
    }));

    if (optionName.toLowerCase() === "color" || optionName.toLowerCase() === "colour") {
      setSelectedCol({ name: optionValue, hex: getColorHex(optionValue) });
    }
    if (optionName.toLowerCase() === "size" || optionName.toLowerCase() === "cut" || optionName.toLowerCase() === "length") {
      setSelectedSize(optionValue);
    }
  };

  const mediaList = React.useMemo(() => {
    let baseMedia = [];
    if (product.media && product.media.length > 0) {
      baseMedia = [...product.media];
    } else {
      const fallbackImgs =
        product.images && product.images.length > 0
          ? product.images
          : [product.image || "/images/placeholder.webp"];
      baseMedia = fallbackImgs.filter(Boolean).map((img, idx) => ({
        type: "image",
        id: `img_${idx}`,
        url: typeof img === "string" ? img : img.url,
        previewImage: typeof img === "string" ? img : img.url,
        alt: product.name,
      }));
    }

    // Sort variants naturally: Design 1, Design 2, Design 3, Design 4, Design 5...
    const sortedVariants = [...(product.variants || [])].sort((a, b) =>
      (a.title || "").localeCompare(b.title || "", undefined, { numeric: true, sensitivity: "base" })
    );

    // Build ordered list of variant images matching the exact 1, 2, 3, 4, 5 sequence
    const variantMediaItems = [];
    sortedVariants.forEach((v, vIdx) => {
      if (v.image && typeof v.image === "string") {
        const cleanV = v.image.split("?")[0];
        const matchedBase = baseMedia.find((m) => {
          const u = (m.previewImage || m.url || "").split("?")[0];
          return u === cleanV;
        });

        if (matchedBase) {
          variantMediaItems.push({
            ...matchedBase,
            variant: v,
            variantTitle: v.title,
          });
        } else {
          variantMediaItems.push({
            type: "image",
            id: `variant_media_${vIdx}`,
            url: v.image,
            previewImage: v.image,
            alt: `${product.name} - ${v.title || ""}`,
            variant: v,
            variantTitle: v.title,
          });
        }
      }
    });

    // If variants have attached images, place them at the very top in exact sequence 1, 2, 3, 4, 5...
    if (variantMediaItems.length > 0) {
      const remainingBaseMedia = baseMedia.filter((m) => {
        const u = (m.previewImage || m.url || "").split("?")[0];
        return !variantMediaItems.some((vm) => (vm.previewImage || vm.url || "").split("?")[0] === u);
      });
      return [...variantMediaItems, ...remainingBaseMedia];
    }

    // If no distinct variant images, sort baseMedia naturally by any sequence numbers in alt/URL
    const sortedBaseMedia = [...baseMedia].sort((a, b) => {
      const strA = `${a.alt || ""} ${a.url || ""}`;
      const strB = `${b.alt || ""} ${b.url || ""}`;
      return strA.localeCompare(strB, undefined, { numeric: true, sensitivity: "base" });
    });

    return sortedBaseMedia;
  }, [product]);

  const imagesList = React.useMemo(() => {
    return mediaList.map((m) => m.previewImage || m.url);
  }, [mediaList]);

  // Sync active image when user selects a variant that has its own image
  useEffect(() => {
    if (currentVariant?.image && imagesList.length > 0) {
      const cleanTarget = currentVariant.image.split("?")[0];
      const matchIdx = imagesList.findIndex(
        (img) => (typeof img === "string" ? img.split("?")[0] : "") === cleanTarget
      );
      if (matchIdx !== -1) {
        setActiveImageIndex(matchIdx);
      }
    }
  }, [currentVariant, imagesList]);

  const currentMediaItem = mediaList[activeImageIndex] || mediaList[0];
  const isWishlisted = wishlist.includes(product.id);

  // Dynamically determine size options
  let sizeOptions = [];
  let soldOutSizes = [];
  if (product.category === "sandals") {
    sizeOptions = [
      "40/7",
      "41/8",
      "42/9",
      "43/10",
      "44/11",
      "45/12",
      "46/13",
      "47/14",
    ];
    soldOutSizes = ["45/12", "47/14"];
  } else if (product.category === "stitched") {
    sizeOptions = ["S", "M", "L", "XL", "XXL"];
    soldOutSizes = ["XXL"];
  } else if (product.category === "fragrances") {
    sizeOptions = ["12 ML"];
  } else if (isMeterSelling) {
    sizeOptions = [];
  } else {
    sizeOptions = ["Standard 4.5m Cut"];
  }

  const triggerAddToCart = () => {
    const itemToAdd = {
      ...product,
      selectedVariantId: currentVariant?.id || product.variants?.[0]?.id,
      variantId: currentVariant?.id || product.variants?.[0]?.id,
      variantTitle: currentVariant?.title && currentVariant.title !== "Default Title" 
        ? currentVariant.title 
        : (isMeterSelling ? `${selectedMeter} Meter` : ""),
      price: displayPrice,
      originalPrice: displayOriginalPrice,
      image: currentVariant?.image || product.image || product.images?.[0],
      selectedOptions: isMeterSelling 
        ? { ...selectedOptionsMap, Length: `${selectedMeter} Meter` } 
        : selectedOptionsMap,
      isMeterSelling: isMeterSelling,
      meterLength: isMeterSelling ? selectedMeter : null,
      pricePerMeter: isMeterSelling ? displayPrice : null,
      totalPrice: isMeterSelling ? (displayPrice * selectedMeter) : (displayPrice * orderQty),
    };
    onAddToCart(itemToAdd, isMeterSelling ? selectedMeter : orderQty, selectedCol, currentVariant);
    setAddedConfirm(true);
    setTimeout(() => {
      setAddedConfirm(false);
    }, 2000);
  };

  const toggleFaq = (index) => {
    setFaqOpen((prev) => (prev === index ? null : index));
  };

  const isValidRealProduct = (p) => {
    if (!p || typeof p !== "object") return false;
    if (!p.id || !p.handle || !p.name) return false;

    const nameLow = String(p.name).toLowerCase().trim();
    const handleLow = String(p.handle).toLowerCase().trim();

    const excludedTitlesAndHandles = [
      "white collection",
      "white-collection",
      "boutique work",
      "boutique-work",
      "new arrivals",
      "new-arrivals",
      "ihrams",
      "ihram",
      "hero collection",
      "showcase",
    ];

    if (
      excludedTitlesAndHandles.some(
        (ex) => nameLow === ex || handleLow === ex,
      ) ||
      nameLow.startsWith("explore ") ||
      nameLow.includes("showcase") ||
      p.isBanner ||
      p.isShowcase ||
      p.isCollectionCard
    ) {
      return false;
    }

    if (typeof p.price !== "number" || isNaN(p.price) || p.price <= 0) {
      return false;
    }

    return true;
  };

  const activeCollectionHandle =
    product?._collectionHandle ||
    product?.collectionHandle ||
    product?.collections?.[0]?.handle ||
    null;

  const [collectionProducts, setCollectionProducts] = useState([]);
  const [collectionTitle, setCollectionTitle] = useState(
    product?._collectionTitle ||
    product?.collectionTitle ||
    product?.collections?.[0]?.title ||
    ""
  );

  useEffect(() => {
    let isMounted = true;
    const fetchRelatedFromCollection = async () => {
      if (activeCollectionHandle) {
        try {
          const collData = await getCollectionByHandle(activeCollectionHandle, 100);
          if (isMounted && collData?.products) {
            setCollectionProducts(collData.products);
            if (collData.title) {
              setCollectionTitle(collData.title);
            }
          }
        } catch (err) {}
      } else {
        if (isMounted) {
          setCollectionProducts([]);
        }
      }
    };
    fetchRelatedFromCollection();
    return () => {
      isMounted = false;
    };
  }, [activeCollectionHandle, product]);

  // Candidate products from active collection
  const combinedCandidates = collectionProducts.filter(
    (p, idx, self) =>
      p &&
      p.id &&
      p.id !== product.id &&
      p.handle !== product.handle &&
      isValidRealProduct(p) &&
      idx === self.findIndex((o) => o.id === p.id),
  );

  const relatedProducts = combinedCandidates.slice(0, 15);
  const scrollSlider = (direction) => {
    if (sliderRef.current) {
      const { scrollLeft, clientWidth } = sliderRef.current;
      const scrollAmount = clientWidth * 0.75;
      sliderRef.current.scrollTo({
        left:
          direction === "left"
            ? scrollLeft - scrollAmount
            : scrollLeft + scrollAmount,
        behavior: "smooth",
      });
    }
  };

  // Get dynamic breadcrumbs based on collection and product title
  const getBreadcrumbs = (prod) => {
    const crumbs = [{ label: "Home", handle: "home" }];

    // Determine the real collection title
    const cTitle =
      collectionTitle ||
      prod?._collectionTitle ||
      prod?.collectionTitle ||
      prod?.collections?.[0]?.title ||
      (prod?.category && prod?.category !== "uncategorized" ? prod.category : null);

    const cHandle =
      activeCollectionHandle ||
      prod?._collectionHandle ||
      prod?.collectionHandle ||
      prod?.collections?.[0]?.handle ||
      null;

    if (cTitle && cTitle.toLowerCase() !== "home" && cTitle.toLowerCase() !== "frontpage") {
      crumbs.push({ label: cTitle, handle: cHandle });
    }

    crumbs.push({ label: prod?.name || "Product", handle: null });
    return crumbs;
  };

  const breadcrumbs = getBreadcrumbs(product);

  // Use collection products if available, otherwise global products list
  const navList = React.useMemo(() => {
    if (collectionProducts && collectionProducts.length > 0) {
      return collectionProducts;
    }
    return products || [];
  }, [collectionProducts, products]);

  const currentIdx = navList.findIndex(
    (p) =>
      (p.id && p.id === product.id) ||
      (p.handle && p.handle === product.handle)
  );

  const prevProduct =
    currentIdx > 0
      ? navList[currentIdx - 1]
      : currentIdx === 0 && navList.length > 1
      ? navList[navList.length - 1]
      : null;

  const nextProduct =
    currentIdx >= 0 && currentIdx < navList.length - 1
      ? navList[currentIdx + 1]
      : currentIdx === navList.length - 1 && navList.length > 1
      ? navList[0]
      : null;

  const handleNavigateProduct = (targetProd) => {
    if (onSelectProduct && targetProd) {
      onSelectProduct({
        ...targetProd,
        _collectionHandle: activeCollectionHandle,
        _collectionTitle:
          collectionTitle ||
          product._collectionTitle ||
          product.collections?.[0]?.title,
      });
    }
  };

  return (
    <div
      className="w-full bg-[#FAF9F6] text-[#1C1B19] font-sans antialiased text-left"
      id="product-detail-page-coordinator"
    >
      <SEO 
        title={product.name}
        description={product.description || `Shop ${product.name} at Inam Cloth Men.`}
        image={product.image || product.images?.[0]}
        url={`/product/${product.handle || product.id}`}
        type="product"
        product={product}
      />
      {/* Top Navigation Bar (Breadcrumbs & Prev/Next) */}
      <div className="max-w-[1400px] mx-auto px-4 md:px-10 py-3 md:py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Breadcrumbs */}
        <div className="flex items-center flex-wrap gap-2 text-xs font-poppins text-[#8A847A]">
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={idx}>
              <span
                className={`${
                  idx === breadcrumbs.length - 1
                    ? "text-black font-semibold"
                    : "hover:text-black cursor-pointer transition-colors"
                }`}
                onClick={() => {
                  if (idx === breadcrumbs.length - 1) return;
                  if (crumb.handle === "home") {
                    onClose();
                  } else if (onSelectCategory && crumb.handle) {
                    onSelectCategory(crumb.handle);
                  } else {
                    onClose();
                  }
                }}
              >
                {crumb.label}
              </span>
              {idx < breadcrumbs.length - 1 && (
                <ChevronRight className="w-3 h-3 text-stone-300 mx-0.5" />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Prev / Next Navigation */}
        <div className="flex items-center gap-4 text-xs font-poppins tracking-widest text-[#8A847A]">
          <button
            onClick={() => prevProduct && handleNavigateProduct(prevProduct)}
            disabled={!prevProduct}
            className={`uppercase flex items-center gap-1.5 transition-colors ${
              prevProduct
                ? "hover:text-black cursor-pointer font-medium"
                : "opacity-40 cursor-not-allowed"
            }`}
          >
            ← Prev
          </button>
          <span className="text-stone-300">|</span>
          <button
            onClick={() => nextProduct && handleNavigateProduct(nextProduct)}
            disabled={!nextProduct}
            className={`uppercase flex items-center gap-1.5 transition-colors ${
              nextProduct
                ? "hover:text-black cursor-pointer font-medium"
                : "opacity-40 cursor-not-allowed"
            }`}
          >
            Next →
          </button>
        </div>
      </div>
      {/* Main product structure (Gallery + Info) */}
      <div className="max-w-[1400px] mx-auto px-4 md:px-10 pb-12 grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 lg:gap-10 items-start">
        {/* COLUMN 1: PRODUCT GALLERY (5 cols on lg - compact for laptops) */}
        <div className="lg:col-span-5 flex flex-col-reverse md:flex-row gap-3 md:gap-3.5 justify-center items-start">
          {/* Thumbnails list */}
          <div className="flex flex-row md:flex-col gap-2 overflow-x-auto md:overflow-y-auto max-h-[460px] lg:max-h-[500px] xl:max-h-[540px] shrink-0 select-none pb-2 md:pb-0 scrollbar-none">
            {mediaList.map((item, i) => {
              const isVideo = item.type === "video";
              const thumbSrc = isVideo ? (item.previewImage || item.url) : item.url;
              const isSelected = activeImageIndex === i;
              const displayNum = item.variantTitle?.match(/\d+/)?.[0] || (i + 1);

              return (
                <button
                  key={i}
                  onClick={() => {
                    setActiveImageIndex(i);
                    if (item.variant) {
                      if (item.variant.selectedOptions && item.variant.selectedOptions.length > 0) {
                        item.variant.selectedOptions.forEach((so) => {
                          handleOptionChange(so.name, so.value);
                        });
                      } else if (item.variant.title && item.variant.title !== "Default Title") {
                        const optKey = displayOptions[0]?.name || "Design";
                        handleOptionChange(optKey, item.variant.title);
                      }
                    }
                  }}
                  className={`relative w-[48px] h-[64px] md:w-[54px] md:h-[72px] xl:w-[60px] xl:h-[80px] shrink-0 overflow-hidden bg-[#FAF8F5] rounded-[6px] transition-all cursor-pointer ${
                    isSelected
                      ? "border-2 border-[#1C1B19] ring-2 ring-[#1C1B19]/30 shadow-md scale-[1.03]"
                      : "border border-[#EADFC7] hover:border-stone-600 opacity-85 hover:opacity-100"
                  }`}
                  aria-label={isVideo ? `Play video ${i + 1}` : `View image ${i + 1}`}
                >
                  <img
                    src={thumbSrc}
                    alt={`${product.name} frame ${i + 1}`}
                    className="w-full h-full object-cover object-top"
                    referrerPolicy="no-referrer"
                  />

                  {/* Bottom-right sequence number badge */}
                  <div
                    className={`absolute bottom-0 right-0 z-10 px-1.5 py-0.5 text-[9px] md:text-[10px] font-mono font-bold leading-none rounded-tl-md transition-all ${
                      isSelected
                        ? "bg-[#1C1B19] text-white shadow-sm"
                        : "bg-black/70 text-stone-200 backdrop-blur-xs"
                    }`}
                  >
                    {displayNum}
                  </div>

                  {isVideo && (
                    <div className="absolute inset-0 bg-black/35 flex items-center justify-center pointer-events-none">
                      <div className="w-5 h-5 md:w-6 md:h-6 rounded-full bg-black/75 text-white flex items-center justify-center shadow">
                        <Play className="w-2.5 h-2.5 md:w-3 md:h-3 fill-white ml-0.5" />
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Large display image + Right action buttons matching Image 5 */}
          <div className="relative flex items-stretch gap-2.5 w-full max-w-[370px] md:max-w-[400px] lg:max-w-[380px] xl:max-w-[410px] mx-auto">
            {/* Big Image / Video with minimal border radius */}
            <div
              onClick={() => {
                if (currentMediaItem?.type !== "video") {
                  setLightboxOpen(true);
                }
              }}
              className={`group/img relative flex-1 aspect-[3/4] bg-[#FAF8F5] overflow-hidden border border-[#F0EAE1] rounded-[5px] shadow-2xs select-none ${
                currentMediaItem?.type === "video" ? "cursor-default" : "cursor-zoom-in"
              }`}
              title={currentMediaItem?.type === "video" ? "Product video" : "Click to view full image lightbox"}
            >
              <AnimatePresence mode="wait">
                {currentMediaItem?.type === "video" ? (
                  <motion.div
                    key={`video-${activeImageIndex}`}
                    initial={{ opacity: 0.7 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0.7 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    className="w-full h-full relative bg-black flex items-center justify-center overflow-hidden"
                  >
                    <video
                      src={currentMediaItem.url}
                      poster={currentMediaItem.previewImage}
                      controls
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="w-full h-full object-cover object-top"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setLightboxOpen(true);
                      }}
                      className="absolute top-3 right-3 z-20 px-2.5 py-1.5 rounded-full bg-black/70 hover:bg-black/90 text-white flex items-center gap-1.5 cursor-pointer transition-all shadow-md active:scale-95 text-[10px] font-poppins tracking-wider font-medium backdrop-blur-sm border border-white/20"
                      title="Full screen view"
                      aria-label="Expand video"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline uppercase">Expand</span>
                    </button>
                  </motion.div>
                ) : (
                  <motion.img
                    key={activeImageIndex}
                    src={imagesList[activeImageIndex]}
                    alt={product.name}
                    initial={{ opacity: 0.7 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0.7 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover/img:scale-[1.03]"
                    referrerPolicy="no-referrer"
                  />
                )}
              </AnimatePresence>

              {/* Zoom hint on hover for images */}
              {currentMediaItem?.type !== "video" && (
                <div className="absolute inset-0 z-[5] hidden md:flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition-opacity duration-300 pointer-events-none bg-black/15">
                  <div className="w-11 h-11 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center text-white border border-white/20 shadow-xl">
                    <ZoomIn className="w-5 h-5" />
                  </div>
                </div>
              )}

              {product.isBestSeller && (
                <span className="absolute top-3 left-3 bg-[#C5A880] text-white text-[9px] font-poppins tracking-widest px-2.5 py-0.5 font-bold uppercase shadow-sm z-10 rounded-[2px]">
                  Best Seller
                </span>
              )}
            </div>

            {/* Right Side Action Bar (Matching Image 5: Share & Wishlist on top, Prev & Next image on bottom) */}
            <div className="flex flex-col justify-between py-0.5 shrink-0 select-none">
              {/* Top cluster: Share + Wishlist */}
              <div className="flex flex-col gap-2">
                {/* Share button */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={handleShare}
                    className="w-9 h-9 rounded-xl bg-[#F5F3EF] hover:bg-white text-stone-700 hover:text-black flex items-center justify-center border border-black/[0.06] shadow-xs cursor-pointer transition-all active:scale-95"
                    title="Share"
                    aria-label="Share"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                  {shareSuccess && (
                    <span className="absolute -left-16 top-1.5 px-2 py-0.5 bg-[#1C1B19] text-white text-[9px] font-poppins rounded shadow-sm pointer-events-none whitespace-nowrap">
                      Copied!
                    </span>
                  )}
                </div>

                {/* Wishlist button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleWishlist(product.id);
                  }}
                  className="w-9 h-9 rounded-xl bg-[#F5F3EF] hover:bg-white text-stone-700 hover:text-black flex items-center justify-center border border-black/[0.06] shadow-xs cursor-pointer transition-all active:scale-95"
                  title={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                  aria-label="Toggle Wishlist"
                >
                  <Heart
                    className={`w-4 h-4 transition-all duration-200 ${
                      isWishlisted
                        ? "text-red-500 fill-red-500 scale-105"
                        : "text-stone-700"
                    }`}
                  />
                </button>
              </div>

              {/* Bottom cluster: Image Prev & Next Navigation */}
              {imagesList.length > 1 && (
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveImageIndex((prev) =>
                        prev === 0 ? imagesList.length - 1 : prev - 1
                      );
                    }}
                    className="w-9 h-9 rounded-xl bg-[#F5F3EF] hover:bg-white text-stone-700 hover:text-black flex items-center justify-center border border-black/[0.06] shadow-xs cursor-pointer transition-all active:scale-95"
                    title="Previous image"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveImageIndex((prev) =>
                        prev === imagesList.length - 1 ? 0 : prev + 1
                      );
                    }}
                    className="w-9 h-9 rounded-xl bg-[#F5F3EF] hover:bg-white text-stone-700 hover:text-black flex items-center justify-center border border-black/[0.06] shadow-xs cursor-pointer transition-all active:scale-95"
                    title="Next image"
                    aria-label="Next image"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* COLUMN 2: PRODUCT INFORMATION PANEL (7 cols on lg) */}
        <motion.div
          variants={{
            hidden: { opacity: 0 },
            show: {
              opacity: 1,
              transition: {
                staggerChildren: 0.06,
              },
            },
          }}
          initial="hidden"
          animate="show"
          className="lg:col-span-6 flex flex-col justify-start"
        >
          {/* Brand & Category */}
          <motion.span
            variants={{
              hidden: { opacity: 0, y: 10 },
              show: { opacity: 1, y: 0 },
            }}
            className="text-[10px] font-poppins tracking-[0.25em] text-[#C5A880] font-black uppercase mb-1 block"
          >
            INAM MENSWEAR / {(product?.category && product.category.toLowerCase() !== "uncategorized" ? product.category : product?.collectionTitle || "UNSTITCHED").toUpperCase()}
          </motion.span>

          {/* Product Title */}
          <motion.h1
            variants={{
              hidden: { opacity: 0, y: 10 },
              show: { opacity: 1, y: 0 },
            }}
            className="font-poppins text-2xl md:text-4xl text-[#1C1B19] font-medium tracking-tight mb-2 leading-tight"
          >
            {product.name}
          </motion.h1>

          {/* Price Block */}
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 10 },
              show: { opacity: 1, y: 0 },
            }}
            className="flex flex-col gap-2.5 mb-5 border-b border-[#F5EFE6] pb-4"
          >
            <div className="flex items-baseline gap-3.5">
              <span className="text-2xl font-poppins font-bold text-[#1C1B19]">
                Rs. {displayPrice.toLocaleString()}{isMeterSelling && <span className="text-xs md:text-sm font-normal text-stone-500 font-poppins"> / Meter</span>}
              </span>
              {displayOriginalPrice && displayOriginalPrice > displayPrice && (
                <span className="text-sm font-poppins text-red-500 line-through">
                  Rs. {displayOriginalPrice.toLocaleString()}{isMeterSelling && " / Meter"}
                </span>
              )}
              {!isAvailable && (
                <span className="text-xs font-poppins text-red-600 bg-red-50 px-2.5 py-1 rounded-md border border-red-200 font-semibold uppercase tracking-wider">
                  Out of Stock
                </span>
              )}
            </div>

            {/* Live Calculated Total & Selected Length Box (for Meter-Wise Selling) */}
            {isMeterSelling && (
              <div className="flex items-center justify-between bg-[#FBF9F5] border border-[#EADFC7] rounded-xl px-4 py-2.5 mt-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] md:text-[11px] font-poppins font-bold text-stone-600 uppercase tracking-wider">
                    Selected:
                  </span>
                  <span className="text-xs font-poppins font-bold text-[#1C1B19] bg-white px-2.5 py-0.5 rounded-md border border-stone-200 shadow-2xs">
                    {selectedMeter} Meter
                  </span>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-[10px] md:text-[11px] font-poppins text-stone-500 uppercase tracking-wider">
                    Total:
                  </span>
                  <span className="text-base md:text-lg font-poppins font-black text-[#1C1B19]">
                    Rs. {totalMeterPrice.toLocaleString()}
                  </span>
                  {totalMeterOriginalPrice && totalMeterOriginalPrice > totalMeterPrice && (
                    <span className="text-xs font-poppins text-stone-400 line-through">
                      Rs. {totalMeterOriginalPrice.toLocaleString()}
                    </span>
                  )}
                </div>
              </div>
            )}
          </motion.div>

          {/* Dynamic Shopify Options Selector - Horizontal Single Row Layout */}
          {displayOptions && displayOptions.length > 0 ? (
            <div className="flex flex-wrap items-start gap-6 sm:gap-8 mb-6">
              {displayOptions.map((opt) => {
                const optNameLow = (opt.name || "").toLowerCase().trim();
                const currentVal =
                  selectedOptionsMap[opt.name] || opt.values[0];
                const currentValLow = (currentVal || "").toLowerCase().trim();

                const knownColors = [
                  "white",
                  "black",
                  "off white",
                  "cream",
                  "blue",
                  "navy",
                  "green",
                  "grey",
                  "gray",
                  "brown",
                  "beige",
                  "maroon",
                  "red",
                ];
                const knownFabrics = [
                  "cotton",
                  "boski",
                  "lawn",
                  "silk",
                  "wash & wear",
                  "wash and wear",
                  "linen",
                  "khaddar",
                  "karandi",
                  "wool",
                  "lawn cotton",
                ];

                const isColorOption =
                  optNameLow === "color" ||
                  optNameLow === "colour" ||
                  knownColors.includes(optNameLow);
                const isSizeOption = optNameLow === "size";

                let cleanLabel =
                  opt.name.charAt(0).toUpperCase() + opt.name.slice(1);
                if (optNameLow === currentValLow || optNameLow === "title") {
                  if (knownColors.includes(currentValLow)) cleanLabel = "Color";
                  else if (knownFabrics.includes(currentValLow))
                    cleanLabel = "Fabric";
                  else if (currentValLow.includes("design"))
                    cleanLabel = "Design";
                  else cleanLabel = "Design";
                }

                return (
                  <motion.div
                    key={opt.name}
                    variants={{
                      hidden: { opacity: 0, y: 10 },
                      show: { opacity: 1, y: 0 },
                    }}
                    className="flex flex-col items-start"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-[10px] font-poppins tracking-widest text-[#8A847A] font-bold uppercase">
                        {cleanLabel}
                      </span>
                      {isSizeOption && product.category === "sandals" && (
                        <button className="text-[9px] font-poppins text-[#8A847A] underline cursor-pointer hover:text-black">
                          SIZE CHART
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      {opt.values.map((val) => {
                        const isSelected = currentVal === val;
                        return (
                          <button
                            key={val}
                            type="button"
                            onClick={() => handleOptionChange(opt.name, val)}
                            className={`px-4 py-2 text-xs font-poppins rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
                              isColorOption
                                ? isSelected
                                  ? "bg-[#F4F1EB] text-[#1C1B19] font-semibold shadow-xs border-0"
                                  : "bg-[#FAF8F5]/80 hover:bg-[#F4F1EB] text-stone-700 hover:text-black border-0"
                                : isSelected
                                ? "border border-[#1C1B19] bg-[#1C1B19] text-white font-medium shadow-sm scale-102"
                                : "border border-stone-200 bg-white text-stone-700 hover:border-stone-400 hover:text-black"
                            }`}
                          >
                            {isColorOption && (() => {
                              const foundColor = product.colors?.find(c => c.name.toLowerCase() === val.toLowerCase());
                              const hexBg = foundColor?.hex || getColorHex(val);
                              const imgBg = foundColor?.image;
                              return (
                                <span
                                  className={`w-3.5 h-3.5 rounded-full border shadow-sm shrink-0 ${
                                    isSelected
                                      ? "border-stone-400 ring-1 ring-stone-300"
                                      : "border-stone-300"
                                  }`}
                                  style={{
                                    backgroundColor: hexBg,
                                    backgroundImage: imgBg ? `url(${imgBg})` : undefined,
                                    backgroundSize: "cover",
                                  }}
                                />
                              );
                            })()}
                            <span className="capitalize">{val}</span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-wrap items-start gap-6 sm:gap-8 mb-6">
              {/* Fallback Size Selector */}
              {sizeOptions.length > 0 && (
                <motion.div
                  variants={{
                    hidden: { opacity: 0, y: 10 },
                    show: { opacity: 1, y: 0 },
                  }}
                  className="flex flex-col items-start"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[10px] font-poppins tracking-widest text-[#8A847A] font-bold uppercase">
                      SIZE
                    </span>
                    {product.category === "sandals" && (
                      <button className="text-[9px] font-poppins text-[#8A847A] underline cursor-pointer hover:text-black">
                        SIZE CHART
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {sizeOptions.map((sz) => {
                      const isSoldOut = soldOutSizes.includes(sz);
                      const isSelected = selectedSize === sz;
                      return (
                        <button
                          key={sz}
                          onClick={() => !isSoldOut && setSelectedSize(sz)}
                          disabled={isSoldOut}
                          className={`px-4 py-2 border text-xs font-poppins relative transition-all rounded-xl ${
                            isSoldOut
                              ? "border-stone-200 text-stone-300 cursor-not-allowed opacity-40 bg-stone-50"
                              : isSelected
                                ? "border-[#1C1B19] bg-[#1C1B19] text-white font-medium shadow-sm scale-102"
                                : "border-stone-200 bg-white text-stone-700 hover:border-stone-400 hover:text-black cursor-pointer"
                          }`}
                        >
                          <span>{sz}</span>
                          {isSoldOut && (
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                              <div className="w-[85%] h-[1px] bg-red-400 rotate-45" />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {/* Fallback Color Option Selector */}
              {product.colors && product.colors.length > 0 && (
                <motion.div
                  variants={{
                    hidden: { opacity: 0, y: 10 },
                    show: { opacity: 1, y: 0 },
                  }}
                  className="flex flex-col items-start"
                >
                  <span className="text-[10px] font-poppins tracking-widest text-[#8A847A] font-bold uppercase block mb-2">
                    COLOR
                  </span>
                  <div className="flex items-center gap-2 flex-wrap">
                    {product.colors.map((color) => (
                      <button
                        key={color.name}
                        onClick={() => setSelectedCol(color)}
                        className={`px-4 py-2 text-xs font-poppins rounded-xl transition-all flex items-center gap-2 cursor-pointer border-0 ${
                          selectedCol.name === color.name
                            ? "bg-[#F4F1EB] text-[#1C1B19] font-semibold shadow-xs"
                            : "bg-[#FAF8F5]/80 hover:bg-[#F4F1EB] text-stone-700 hover:text-black"
                        }`}
                      >
                        <span
                          className={`w-3.5 h-3.5 rounded-full border shadow-sm shrink-0 ${
                            selectedCol.name === color.name
                              ? "border-stone-400 ring-1 ring-stone-300"
                              : "border-stone-300"
                          }`}
                          style={{ backgroundColor: color.hex }}
                        ></span>
                        <span className="capitalize">{color.name}</span>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </div>
          )}

          {/* Quantity / Meter Length and Actions */}
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 10 },
              show: { opacity: 1, y: 0 },
            }}
            className="flex flex-col gap-3 mb-6"
          >
            {isMeterSelling ? (
              /* METER SELLING LENGTH SELECTOR */
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-poppins tracking-widest text-[#8A847A] font-bold uppercase">
                    Fabric Length
                  </span>
                  <span className={`text-[11px] font-poppins font-medium ${isAvailable ? "text-stone-600" : "text-red-500 font-semibold"}`}>
                    {isAvailable ? `Stock: ${availableInventory} Meter Available` : "Out of Stock"}
                  </span>
                </div>

                {/* Stepper + Add To Cart Row matching uploaded design */}
                <div className="flex items-center gap-4 mt-1">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-poppins font-semibold text-[#1C1B19] whitespace-nowrap">
                      Quantity:
                    </span>
                    <div className="flex items-center border border-[#DDD2BE] bg-white h-11 px-2 rounded-xl shadow-sm font-poppins gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedMeter((prev) => {
                            let nextVal;
                            if (prev <= 2.0) {
                              nextVal = minimumMeter;
                            } else {
                              nextVal = parseFloat((prev - 0.5).toFixed(1));
                              if (nextVal < 2.0) {
                                nextVal = minimumMeter;
                              }
                            }
                            return Math.max(minimumMeter, nextVal);
                          });
                        }}
                        disabled={!isAvailable || selectedMeter <= minimumMeter}
                        className="w-7 h-7 flex items-center justify-center text-stone-600 hover:text-black hover:bg-stone-100 rounded-lg text-base font-bold disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
                        aria-label="Decrease meter length"
                      >
                        –
                      </button>
                      <div className="border border-stone-200 rounded-lg px-2.5 py-1 min-w-[76px] text-center bg-stone-50/70">
                        <span className="text-xs font-poppins font-bold text-[#1C1B19]">
                          {selectedMeter} <span className="text-[11px] font-normal text-stone-500">meter</span>
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedMeter((prev) => {
                            let nextVal;
                            if (prev < 2.0) {
                              nextVal = 2.0;
                            } else {
                              nextVal = parseFloat((prev + 0.5).toFixed(1));
                            }
                            return Math.min(maxMeter, nextVal);
                          });
                        }}
                        disabled={!isAvailable || selectedMeter >= maxMeter}
                        className="w-7 h-7 flex items-center justify-center text-stone-600 hover:text-black hover:bg-stone-100 rounded-lg text-base font-bold disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
                        aria-label="Increase meter length"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Add to Cart button */}
                  <div className="flex-1 flex flex-col justify-end h-11">
                    <motion.button
                      whileHover={isAvailable ? { scale: 1.02 } : {}}
                      whileTap={isAvailable ? { scale: 0.98 } : {}}
                      onClick={isAvailable ? triggerAddToCart : undefined}
                      disabled={!isAvailable}
                      className={`group/btn btn-liquid ${
                        !isAvailable
                          ? "bg-stone-200 text-stone-400 border-transparent cursor-not-allowed"
                          : addedConfirm
                          ? "bg-green-600 text-white border-transparent"
                          : "btn-liquid-white bg-[#1C1B19] text-[#FAF8F5] border-transparent cursor-pointer"
                      } w-full h-full font-poppins text-xs font-bold tracking-widest flex items-center justify-center gap-2 border transition-all rounded-full shadow-sm hover:shadow-md outline-none`}
                    >
                      <ShoppingBag className="w-4 h-4 relative z-10 transition-colors duration-500 group-hover/btn:text-[#1C1B19]" />
                      <span className="relative z-10 transition-colors duration-500 group-hover/btn:text-[#1C1B19]">
                        {!isAvailable ? "OUT OF STOCK" : addedConfirm ? "ADDED TO BAG" : "ADD TO CART"}
                      </span>
                    </motion.button>
                  </div>
                </div>
              </div>
            ) : (
              /* STANDARD QUANTITY SELECTOR */
              <div className="flex items-center gap-4">
                <div className="flex flex-col">
                  <span className="text-[9px] font-poppins text-[#8A847A] tracking-wider block mb-1 uppercase">
                    Quantity
                  </span>
                  <div className="flex items-center border border-[#DDD2BE] bg-white h-11 rounded-xl overflow-hidden shadow-sm font-poppins">
                    <button
                      onClick={() => setOrderQty((q) => Math.max(1, q - 1))}
                      disabled={!isAvailable}
                      className="h-full px-3 text-stone-550 hover:bg-stone-50 font-poppins text-xs focus:outline-none cursor-pointer transition-colors disabled:opacity-40"
                    >
                      -
                    </button>
                    <span className="px-4 font-poppins text-xs font-bold text-[#1C1B19] min-w-[30px] text-center">
                      {orderQty}
                    </span>
                    <button
                      onClick={() => setOrderQty((q) => q + 1)}
                      disabled={!isAvailable}
                      className="h-full px-3 text-stone-555 hover:bg-stone-50 font-poppins text-xs focus:outline-none cursor-pointer transition-colors disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Add to Cart button */}
                <div className="flex-1 flex flex-col justify-end h-11 mt-4">
                  <motion.button
                    whileHover={isAvailable ? { scale: 1.02 } : {}}
                    whileTap={isAvailable ? { scale: 0.98 } : {}}
                    onClick={isAvailable ? triggerAddToCart : undefined}
                    disabled={!isAvailable}
                    className={`group/btn btn-liquid ${
                      !isAvailable
                        ? "bg-stone-200 text-stone-400 border-transparent cursor-not-allowed"
                        : addedConfirm
                        ? "bg-green-600 text-white border-transparent"
                        : "btn-liquid-white bg-[#1C1B19] text-[#FAF8F5] border-transparent cursor-pointer"
                    } w-full h-full font-poppins text-xs font-bold tracking-widest flex items-center justify-center gap-2 border transition-all rounded-full shadow-sm hover:shadow-md outline-none`}
                  >
                    <ShoppingBag className="w-4 h-4 relative z-10 transition-colors duration-500 group-hover/btn:text-[#1C1B19]" />
                    <span className="relative z-10 transition-colors duration-500 group-hover/btn:text-[#1C1B19]">
                      {!isAvailable ? "OUT OF STOCK" : addedConfirm ? "ADDED TO BAG" : "ADD TO CART"}
                    </span>
                  </motion.button>
                </div>
              </div>
            )}

            {/* Buy Now button */}
            <motion.button
              whileHover={isAvailable ? { scale: 1.01 } : {}}
              whileTap={isAvailable ? { scale: 0.99 } : {}}
              disabled={!isAvailable}
              onClick={() => {
                if (!isAvailable) return;
                if (onBuyNow) {
                  const itemToBuy = {
                    ...product,
                    selectedVariantId:
                      currentVariant?.id || product.variants?.[0]?.id,
                    variantId:
                      currentVariant?.id || product.variants?.[0]?.id,
                    variantTitle:
                      currentVariant?.title && currentVariant.title !== "Default Title"
                        ? currentVariant.title
                        : (isMeterSelling ? `${selectedMeter} Meter` : ""),
                    price: displayPrice,
                    originalPrice: displayOriginalPrice,
                    image: currentVariant?.image || product.image || product.images?.[0],
                    selectedOptions: isMeterSelling
                      ? { ...selectedOptionsMap, Length: `${selectedMeter} Meter` }
                      : selectedOptionsMap,
                    isMeterSelling: isMeterSelling,
                    meterLength: isMeterSelling ? selectedMeter : null,
                    pricePerMeter: isMeterSelling ? displayPrice : null,
                    totalPrice: isMeterSelling ? (displayPrice * selectedMeter) : (displayPrice * orderQty),
                  };
                  onBuyNow(
                    itemToBuy,
                    isMeterSelling ? selectedMeter : orderQty,
                    selectedCol,
                    isMeterSelling 
                      ? `${selectedMeter} Meter` 
                      : (currentVariant?.title && currentVariant.title !== "Default Title"
                          ? currentVariant.title
                          : selectedSize || Object.values(selectedOptionsMap).join(" / ")),
                    currentVariant
                  );
                }
              }}
              className={`group/btn btn-liquid btn-liquid-black w-full py-3.5 ${
                !isAvailable
                  ? "bg-stone-100 text-stone-400 border-stone-300 cursor-not-allowed"
                  : "bg-white text-[#1C1B19] border border-[#1C1B19] cursor-pointer"
              } font-poppins text-xs font-bold tracking-widest rounded-full shadow-sm hover:shadow-md outline-none`}
            >
              <span className={`relative z-10 transition-colors duration-500 ${isAvailable ? "group-hover/btn:text-white" : ""}`}>
                {!isAvailable ? "OUT OF STOCK" : "BUY IT NOW"}
              </span>
            </motion.button>
          </motion.div>

          {/* Share row */}
          <div className="flex items-center justify-between border-t border-[#F5EFE6] pt-4 text-[11px] font-poppins text-stone-500">
            <div className="flex items-center gap-4">
              <span>Share:</span>
              <Facebook size={14} className="hover:text-black cursor-pointer" />
              <svg
                className="w-3.5 h-3.5 fill-current hover:text-black cursor-pointer"
                viewBox="0 0 24 24"
              >
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
              <Share2 size={14} className="hover:text-black cursor-pointer" />
            </div>
            <button className="flex items-center gap-1 hover:text-black cursor-pointer">
              <HelpCircle size={13.5} />
              <span>Need help?</span>
            </button>
          </div>
        </motion.div>
      </div>{" "}
      {/* SECTION 2: PRODUCT DESCRIPTION */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-10%" }}
        transition={{ duration: 0.6 }}
        className="border-t border-[#F0EAE1] bg-white py-12 md:py-16"
      >
        <div className="max-w-[1400px] mx-auto px-4 md:px-10">
          {/* Description Block */}
          <div className="max-w-4xl">
            <h3 className="font-poppins text-lg md:text-xl font-bold text-stone-900 mb-4 tracking-tight uppercase">
              Product Description
            </h3>
            <div className="text-xs md:text-sm text-[#5C564E] leading-relaxed font-sans font-light flex flex-col gap-4">
              <div
                className="shopify-html-content space-y-2 [&>ul]:list-disc [&>ul]:pl-5 [&>ol]:list-decimal [&>ol]:pl-5 [&>p]:mb-2 [&>a]:text-[#C5A880] [&>a]:underline [&>strong]:font-bold"
                dangerouslySetInnerHTML={{
                  __html: product.longDescription || product.description,
                }}
              />
              <p>
                Our premium menswear is constructed with absolute attention to
                stitching precision, thread strength, and posture retention.
                Perfectly styled as bespoke custom dresses or worn as finished
                garments, this piece ensures maximum comfort and visual
                alignment for courtrooms, board meetings, and high-end wedding
                festivities.
              </p>
            </div>
          </div>
        </div>
      </motion.div>
      {/* SECTION 3: SIZE GUIDE & MEASUREMENTS (Hidden for Stitched & Caps) */}
      {!isStitchedOrCap && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-10%" }}
          transition={{ duration: 0.6 }}
          className="border-t border-[#F0EAE1] py-12 md:py-16 bg-[#FAF9F6]"
        >
          <div className="max-w-[1400px] mx-auto px-4 md:px-10">
            <h3 className="font-poppins text-lg md:text-xl font-bold text-stone-900 mb-6 tracking-tight uppercase">
              Size & Fitting Guide
            </h3>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Guide Info */}
              <div className="lg:col-span-5 text-xs md:text-sm text-[#5C564E] font-light leading-relaxed flex flex-col gap-4">
                <div className="flex items-start gap-2 bg-white p-4 border border-[#F0EAE1]">
                  <Ruler className="w-5 h-5 text-[#C5A880] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-[#1C1B19] font-poppins uppercase block text-[10px] tracking-wider mb-0.5">
                      How to measure your fit
                    </span>
                    <p>
                      For garments: Measure around the fullest part of your chest
                      and waist, keeping the measuring tape horizontal. For
                      footwear: Place your heel against a flat wall and measure
                      the total length in millimeters to match the guide below.
                    </p>
                  </div>
                </div>
              </div>

              {/* Measurement Table */}
              <div className="lg:col-span-7 overflow-x-auto">
                {product.category === "sandals" ? (
                  <table className="w-full bg-white border border-[#F0EAE1] text-xs font-sans">
                    <thead>
                      <tr className="bg-[#1C1B19] text-white text-[10px] font-poppins tracking-widest uppercase">
                        <th className="p-3 text-left">Size (IND/EU)</th>
                        <th className="p-3 text-left">US Equivalent</th>
                        <th className="p-3 text-left">Foot Length (mm)</th>
                        <th className="p-3 text-left">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0EAE1]">
                      {sizeOptions.map((sz, idx) => (
                        <tr key={idx} className="hover:bg-[#FFFDF7]">
                          <td className="p-3 font-poppins font-bold">{sz}</td>
                          <td className="p-3 text-stone-700">US {idx + 7}</td>
                          <td className="p-3 text-stone-700">
                            {250 + idx * 8} mm
                          </td>
                          <td className="p-3">
                            {soldOutSizes.includes(sz) ? (
                              <span className="text-red-500 font-poppins text-[9px] font-bold">
                                SOLD OUT
                              </span>
                            ) : (
                              <span className="text-green-600 font-poppins text-[9px] font-bold">
                                AVAILABLE
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (() => {
                  const shopifyLengthOpt = product.options?.find(
                    (o) => o.name && o.name.toLowerCase().trim() === "length"
                  );
                  const shopifyWidthOpt = product.options?.find(
                    (o) => o.name && o.name.toLowerCase().trim() === "width"
                  );
                  const shopifySizeOpt = product.options?.find(
                    (o) => o.name && (o.name.toLowerCase().trim() === "size" || o.name.toLowerCase().trim() === "cut")
                  );

                  const displayLength =
                    (shopifyLengthOpt && selectedOptionsMap[shopifyLengthOpt.name]) ||
                    shopifyLengthOpt?.values?.[0] ||
                    (shopifySizeOpt && selectedOptionsMap[shopifySizeOpt.name]?.toLowerCase().includes("meter") ? selectedOptionsMap[shopifySizeOpt.name] : null) ||
                    product.fabricDetails?.cut ||
                    "4.5 Meters";

                  const displayWidth =
                    (shopifyWidthOpt && selectedOptionsMap[shopifyWidthOpt.name]) ||
                    shopifyWidthOpt?.values?.[0] ||
                    (shopifySizeOpt && selectedOptionsMap[shopifySizeOpt.name]?.toLowerCase().includes("inch") ? selectedOptionsMap[shopifySizeOpt.name] : null) ||
                    product.fabricDetails?.width ||
                    "54+ Inches";

                  const displaySizeOption =
                    (shopifySizeOpt && selectedOptionsMap[shopifySizeOpt.name]) ||
                    (shopifyLengthOpt && selectedOptionsMap[shopifyLengthOpt.name]) ||
                    selectedSize ||
                    displayLength;

                  return (
                    <table className="w-full bg-white border border-[#F0EAE1] text-xs font-sans">
                      <thead>
                        <tr className="bg-[#1C1B19] text-white text-[10px] font-poppins tracking-widest uppercase">
                          <th className="p-3 text-left">Size Option</th>
                          <th className="p-3 text-left">Length (Meters)</th>
                          <th className="p-3 text-left">Width (Inches)</th>
                          <th className="p-3 text-left">Application</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F0EAE1]">
                        {shopifyLengthOpt?.values && shopifyLengthOpt.values.length > 1 ? (
                          shopifyLengthOpt.values.map((lenVal, lIdx) => {
                            const isCurrent = (selectedOptionsMap[shopifyLengthOpt.name] || shopifyLengthOpt.values[0]) === lenVal;
                            return (
                              <tr
                                key={lIdx}
                                className={`transition-colors ${
                                  isCurrent ? "bg-[#FFFDF7] font-semibold" : "hover:bg-[#FFFDF7]"
                                }`}
                              >
                                <td className="p-3 font-poppins font-bold">
                                  {lenVal}
                                </td>
                                <td className="p-3 text-stone-700">{lenVal}</td>
                                <td className="p-3 text-stone-700">{displayWidth}</td>
                                <td className="p-3 text-stone-700">
                                  Standard cut for customized tailored Shalwar Kameez / Kurta.
                                </td>
                              </tr>
                            );
                          })
                        ) : (
                          <tr className="hover:bg-[#FFFDF7]">
                            <td className="p-3 font-poppins font-bold">
                              {displaySizeOption}
                            </td>
                            <td className="p-3 text-stone-700">{displayLength}</td>
                            <td className="p-3 text-stone-700">{displayWidth}</td>
                            <td className="p-3 text-stone-700">
                              Standard cut for customized tailored Shalwar Kameez /
                              Kurta.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  );
                })()}
              </div>
            </div>
          </div>
        </motion.div>
      )}
      {/* SECTION 4: RELATED PRODUCTS */}
      {relatedProducts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-10%" }}
          transition={{ duration: 0.6 }}
          className="border-t border-[#F0EAE1] bg-white py-[60px]"
        >
          <div className="max-w-[1450px] mx-auto px-4 md:px-10">
            {/* SECTION HEADER & TOP RIGHT ARROWS */}
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
              <div className="text-center md:text-left">
                <span className="text-[10px] font-poppins tracking-[0.3em] text-[#C5A880] font-black uppercase mb-2 block">
                  RELATED COLLECTION
                </span>
                <h3 className="font-poppins text-2xl md:text-3xl lg:text-4xl font-extrabold text-[#1C1B19] tracking-tight uppercase mb-1">
                  You May Also Like
                </h3>
                <p className="text-xs md:text-sm font-sans text-[#8A847A]">
                  More from the same collection
                </p>
              </div>

              {/* Top Right Scroll Arrows for Laptop/Desktop */}
              <div className="hidden md:flex items-center gap-3">
                <button
                  onClick={() => scrollSlider("left")}
                  className="w-10 h-10 md:w-11 md:h-11 bg-white hover:bg-[#1C1B19] text-[#1C1B19] hover:text-white rounded-full border border-[#EADFC7] shadow-sm hover:shadow-md flex items-center justify-center transition-all duration-300 cursor-pointer"
                  aria-label="Previous products"
                >
                  <ChevronRight className="w-5 h-5 rotate-180" />
                </button>
                <button
                  onClick={() => scrollSlider("right")}
                  className="w-10 h-10 md:w-11 md:h-11 bg-white hover:bg-[#1C1B19] text-[#1C1B19] hover:text-white rounded-full border border-[#EADFC7] shadow-sm hover:shadow-md flex items-center justify-center transition-all duration-300 cursor-pointer"
                  aria-label="Next products"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* CAROUSEL CONTAINER */}
            <div className="relative group/slider">
              {/* SLIDER / GRID TRACK */}
              <div
                ref={sliderRef}
                className="grid grid-cols-2 gap-3 md:flex md:gap-[20px] md:overflow-x-auto pb-6 pt-3 px-1 snap-x snap-mandatory scrollbar-none [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
              >
                {relatedProducts.map((p, index) => {
                  const isWishlisted = wishlist.includes(p.id);
                  return (
                    <motion.div
                      key={p.id}
                      initial={{ opacity: 0, y: 30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{
                        duration: 0.5,
                        delay: index * 0.08,
                        ease: "easeOut",
                      }}
                      className="w-full snap-start shrink-0 md:w-[calc(33.333%-14px)] lg:w-[calc(25%-15px)] xl:w-[270px] xl:min-w-[270px] xl:max-w-[280px]"
                    >
                      <ProductCard
                        product={p}
                        isWishlisted={isWishlisted}
                        selectedColor={p.colors?.[0]}
                        onProductClick={(clickedProduct) => {
                          handleNavigateProduct(clickedProduct);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        onAddToCart={onAddToCart}
                        onBuyNow={onBuyNow}
                        onToggleWishlist={onToggleWishlist}
                      />
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.div>
      )}
      {/* SECTION 4.5: RECENTLY VIEWED PRODUCTS */}
      {recentlyViewed.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="border-t border-[#F0EAE1] bg-[#FAF9F6] py-12 md:py-16"
        >
          <div className="max-w-[1440px] mx-auto px-4 md:px-10">
            <div className="flex flex-col items-center mb-8 md:mb-10 text-center">
              <span className="text-[10px] md:text-xs font-poppins tracking-[0.25em] text-[#C5A880] uppercase font-bold mb-1">
                Your Browsing History
              </span>
              <h3 className="font-poppins text-xl md:text-2xl font-bold text-[#1C1B19] tracking-tight uppercase">
                Recently Viewed
              </h3>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-6">
              {recentlyViewed.map((p, index) => {
                const isWishlisted = wishlist.includes(p.id);
                return (
                  <motion.div
                    key={p.id || index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{
                      duration: 0.4,
                      delay: index * 0.06,
                      ease: "easeOut",
                    }}
                    className="w-full"
                  >
                    <ProductCard
                      product={p}
                      isWishlisted={isWishlisted}
                      selectedColor={p.colors?.[0]}
                      onProductClick={(clickedProduct) => {
                        handleNavigateProduct(clickedProduct);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      onAddToCart={onAddToCart}
                      onBuyNow={onBuyNow}
                      onToggleWishlist={onToggleWishlist}
                    />
                  </motion.div>
                );
              })}
            </div>
          </div>
        </motion.div>
      )}
      {/* SECTION 5: FAQs ACCORDIONS */}
      <div className="border-t border-[#F0EAE1] py-12 md:py-16 bg-[#FAF9F6]">
        <div className="max-w-[800px] mx-auto px-4">
          <h3 className="font-poppins text-lg md:text-xl font-bold text-stone-900 mb-6 tracking-tight uppercase text-center">
            Frequently Asked Questions
          </h3>

          <div className="flex flex-col gap-2.5">
            {[
              {
                q: "What is the nationwide delivery timeline for my order?",
                a: "Nationwide shipping across India takes 2-3 working days. All packages are dispatched via premium courier services (BlueDart / Delhivery / DTDC) in secured INAM signature boxes.",
              },
              {
                q: "What is your return and exchange policy?",
                a: "We offer a hassle-free 7-day return policy for unused products in their original packaging. Please ensure the fabrics are unwashed and shoes are unworn to qualify.",
              },
              {
                q: "How should I care for my Egyptian Cotton fabrics?",
                a: "We highly recommend pre-soaking the unstitched cotton fabric for 45 minutes in warm water before drafting and tailoring. Machine wash warm with similar colors, and iron inside-out.",
              },
              {
                q: "Do you offer custom tailoring services for unstitched pieces?",
                a: "Currently, our online catalog offers unstitched fabric pieces (4.5 Meters cut) and finished, ready-to-wear stitched shirts/kurtas. Custom boutique tailoring is available at our flagship lounges.",
              },
            ].map((faq, idx) => (
              <div
                key={idx}
                className="border border-[#F0EAE1] bg-white overflow-hidden rounded-2xl shadow-sm font-poppins transition-all duration-300 hover:border-[#DDD2BE]"
              >
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full p-4 flex items-center justify-between font-sans text-xs md:text-sm font-bold text-stone-850 hover:bg-stone-50 cursor-pointer text-left focus:outline-none"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-stone-500 transition-transform duration-300 ${
                      faqOpen === idx ? "rotate-180" : ""
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {faqOpen === idx && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: "easeInOut" }}
                      className="overflow-hidden"
                    >
                      <div className="p-4 pt-0 text-xs text-[#5C564E] font-light leading-relaxed border-t border-[#F5EFE6] font-sans">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* SECTION 5.5: REVIEWS */}
      <div className="py-12 md:py-16 bg-white border-t border-[#F0EAE1]">
        <div className="max-w-5xl mx-auto px-4 md:px-10">
          <ReviewList
            productId={product.id}
            productHandle={product.handle}
            user={user}
            onAuthRequired={onAuthRequired}
          />
        </div>
      </div>
      {/* SECTION 6: FOOTER */}
      <Footer />

      {/* Fullscreen Lightbox Modal */}
      <AnimatePresence>
        {lightboxOpen && (
          <ProductLightbox
            media={mediaList}
            images={imagesList}
            initialIndex={activeImageIndex}
            productName={product.name}
            onClose={() => setLightboxOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
