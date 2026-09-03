import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import { fetchHomepageBanners } from "../../services/homepageBannerService";

const wrap = (min, max, v) => {
  const rangeSize = max - min;
  return ((((v - min) % rangeSize) + rangeSize) % rangeSize) + min;
};

// Resilient default fallback in case Shopify API is offline or unreachable
const FALLBACK_BANNERS = [
  {
    id: "col_white",
    handle: "white-collection",
    title: "White Collection",
    main: "White",
    sub: "Collection",
    image:
      "https://cdn.shopify.com/s/files/1/0982/9436/6578/collections/White_Collection_Home_result.webp?v=1784108233&width=800&format=webp",
    sortOrder: 1,
    redirectUrl: "/collection/white-collection",
    cta: "Explore White Collection",
  },
  {
    id: "col_jj_caps",
    handle: "koofi-caps",
    title: "JJ Caps",
    main: "JJ",
    sub: "Caps",
    image:
      "https://cdn.shopify.com/s/files/1/0982/9436/6578/collections/ChatGPT_Image_Aug_19_2026_02_56_48_PM.png?v=1787131764",
    sortOrder: 2,
    redirectUrl: "/collection/koofi-caps",
    cta: "Shop JJ Caps",
  },
  {
    id: "col_riwaz",
    handle: "riwaz-embroidery",
    title: "Riwaz Embroidery",
    main: "Riwaz",
    sub: "Embroidery",
    image:
      "https://cdn.shopify.com/s/files/1/0982/9436/6578/collections/Riwaj_Mizaaj_Catalogue.pdf.png?v=1784808711",
    sortOrder: 3,
    redirectUrl: "/collection/riwaz-embroidery",
    cta: "Explore Riwaz Embroidery",
  },
  {
    id: "col_ihrams",
    handle: "ihrams",
    title: "Ihrams",
    main: "Ihrams",
    sub: "Sacred Suiting",
    image:
      "https://cdn.shopify.com/s/files/1/0982/9436/6578/collections/Ihrams_Banner_result.webp?v=1784110963",
    sortOrder: 4,
    redirectUrl: "/collection/ihrams",
    cta: "Explore Ihrams",
  },
];

// Contiguous edge-to-edge slide transition:
// Incoming and outgoing images move in parallel like a continuous attached ribbon (flush side-by-side)
const wrapVariants = {
  enter: (dir) => ({
    x: dir >= 0 ? "100%" : "-100%",
  }),
  center: {
    x: "0%",
    transition: {
      x: { duration: 0.7, ease: [0.25, 1, 0.5, 1] },
    },
  },
  exit: (dir) => ({
    x: dir >= 0 ? "-100%" : "100%",
    transition: {
      x: { duration: 0.7, ease: [0.25, 1, 0.5, 1] },
    },
  }),
};

const imageVariants = {
  enter: { scale: 1 },
  center: { scale: 1 },
  exit: { scale: 1 },
};

const textVariants = {
  hidden: { y: 22, opacity: 0 },
  show: (delay = 0) => ({
    y: 0,
    opacity: 1,
    transition: { duration: 0.65, delay, ease: [0.16, 1, 0.3, 1] },
  }),
};

export default function HomeHeroSection({ onSelectCategory }) {
  const [banners, setBanners] = useState(FALLBACK_BANNERS);
  const [[page, direction], setPage] = useState([0, 0]);
  const [isFirstRender, setIsFirstRender] = useState(true);
  const containerRef = useRef(null);

  // Initial load entrance animation timer
  useEffect(() => {
    const t = setTimeout(() => setIsFirstRender(false), 1400);
    return () => clearTimeout(t);
  }, []);

  // Load Shopify Metaobjects (type: "homepage_banner") as single source of truth
  useEffect(() => {
    let isMounted = true;

    async function loadMetaobjectBanners() {
      try {
        const liveBanners = await fetchHomepageBanners();
        if (isMounted && Array.isArray(liveBanners) && liveBanners.length > 0) {
          setBanners(liveBanners);
        }
      } catch (err) {
        console.warn("[HomeHeroSection] Using fallback banners:", err);
      }
    }

    loadMetaobjectBanners();

    // Auto-revalidate every 60 seconds (matches 60s cache TTL)
    const interval = setInterval(loadMetaobjectBanners, 60000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  // Preload remaining banner images in background for instant transition
  useEffect(() => {
    if (banners && banners.length > 1) {
      banners.slice(1).forEach((b) => {
        if (b.image) {
          const img = new Image();
          img.src = b.image;
        }
      });
    }
  }, [banners]);

  const totalBanners = banners.length;
  const bannerIndex = totalBanners > 0 ? wrap(0, totalBanners, page) : 0;
  const currentBanner = banners[bannerIndex] || banners[0];

  const paginate = (newDirection) => {
    if (totalBanners <= 1) return;
    setPage([page + newDirection, newDirection]);
  };

  // Autoplay timer: 5s per slide, continuously slides without pausing on hover
  useEffect(() => {
    if (totalBanners <= 1) return;
    const timer = setInterval(() => {
      paginate(1);
    }, 5000);
    return () => clearInterval(timer);
  }, [page, totalBanners]);

  const swipeConfidenceThreshold = 10000;
  const swipePower = (offset, velocity) => Math.abs(offset) * velocity;

  // Handle banner navigation (clicking CTA button)
  const handleBannerClick = (banner) => {
    if (!banner || !banner.redirectUrl) return;
    const url = banner.redirectUrl.trim();

    // External link
    if (url.startsWith("http://") || url.startsWith("https://")) {
      try {
        const parsed = new URL(url);
        if (
          parsed.hostname === window.location.hostname ||
          parsed.hostname === "inamclothmen.com"
        ) {
          handleInternalRoute(parsed.pathname + parsed.search);
          return;
        }
      } catch (e) {}
      window.location.href = url;
      return;
    }

    handleInternalRoute(url);
  };

  const handleInternalRoute = (rawUrl) => {
    let target = rawUrl.trim();
    if (target.startsWith("/")) target = target.slice(1);

    if (target.startsWith("collection/")) {
      target = target.replace("collection/", "");
    } else if (target.startsWith("collections/")) {
      target = target.replace("collections/", "");
    }

    if (
      onSelectCategory &&
      (target.startsWith("white-") ||
        target.startsWith("new-") ||
        target.startsWith("koofi-") ||
        target.startsWith("all-") ||
        target.startsWith("ihram") ||
        target.startsWith("riwaz") ||
        target.length > 0)
    ) {
      onSelectCategory(target);
    } else {
      const fullPath = rawUrl.startsWith("/") ? rawUrl : `/${rawUrl}`;
      window.history.pushState(null, "", fullPath);
      window.dispatchEvent(new Event("popstate"));
    }
  };

  if (!currentBanner) return null;

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[260px] sm:h-[280px] md:h-[320px] lg:h-[500px] xl:h-[600px] overflow-hidden isolation-isolate bg-[#0f0e0d] select-none group"
      id="home-hero-stacked-banners"
    >
      <AnimatePresence initial={false} custom={direction} mode="parallel">
        <motion.div
          key={page}
          custom={direction}
          variants={wrapVariants}
          initial="enter"
          animate="center"
          exit="exit"
          drag={totalBanners > 1 ? "x" : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.8}
          onDragEnd={(e, { offset, velocity }) => {
            const swipe = swipePower(offset.x, velocity.x);
            if (swipe < -swipeConfidenceThreshold) {
              paginate(1);
            } else if (swipe > swipeConfidenceThreshold) {
              paginate(-1);
            }
          }}
          className="absolute inset-0 w-full h-full will-change-transform cursor-grab active:cursor-grabbing overflow-hidden"
        >
          {/* Animated Background Banner Image */}
          <motion.img
            custom={direction}
            variants={imageVariants}
            initial={isFirstRender ? { scale: 1.12, opacity: 0 } : "enter"}
            animate={isFirstRender ? { scale: 1, opacity: 1 } : "center"}
            exit="exit"
            transition={
              isFirstRender
                ? { duration: 1.3, ease: [0.16, 1, 0.3, 1] }
                : undefined
            }
            src={currentBanner.image}
            alt={currentBanner.title || "Homepage Banner"}
            loading={bannerIndex === 0 ? "eager" : "lazy"}
            fetchPriority={bannerIndex === 0 ? "high" : "auto"}
            decoding={bannerIndex === 0 ? "sync" : "async"}
            width="1200"
            height="1600"
            style={{ willChange: "transform" }}
            className="hero-bg-img absolute inset-0 w-full h-full object-cover object-center will-change-transform pointer-events-none"
          />

          {/* Banner Content (Typography & CTA Button) */}
          <div className="absolute inset-0 z-10 max-w-[1600px] mx-auto px-4 sm:px-8 md:px-12 lg:px-16 h-full pointer-events-none">
            {/* Center Text block - Generous left padding */}
            <motion.div
              initial={isFirstRender ? { y: 35, opacity: 0 } : false}
              animate={isFirstRender ? { y: 0, opacity: 1 } : undefined}
              transition={
                isFirstRender
                  ? { duration: 0.9, delay: 0.2, ease: [0.16, 1, 0.3, 1] }
                  : undefined
              }
              className="absolute left-7 sm:left-12 md:left-16 lg:left-24 xl:left-28 top-1/2 -translate-y-1/2"
            >
              <div className="flex flex-col items-start text-left">
                <div className="select-none relative">
                  <motion.div
                    custom={0.15}
                    variants={textVariants}
                    initial="hidden"
                    animate="show"
                    className="hero-title-part font-poppins italic text-[32px] sm:text-4xl md:text-5xl lg:text-6xl xl:text-[90px] text-[#C0A175] opacity-95 drop-shadow-2xl tracking-widest leading-none"
                  >
                    {currentBanner.main || currentBanner.title}
                  </motion.div>
                  <span className="absolute -top-3 left-0 w-2 h-10 bg-[#C5A880]/30 rounded-full hidden md:block"></span>
                </div>

                {currentBanner.sub && (
                  <motion.div
                    custom={0.3}
                    variants={textVariants}
                    initial="hidden"
                    animate="show"
                    className="hero-title-part font-poppins text-[13px] sm:text-base md:text-xl lg:text-2xl text-[#2B2B2B] uppercase tracking-[0.35em] font-semibold mt-1 md:mt-2"
                  >
                    {currentBanner.sub}
                  </motion.div>
                )}
              </div>
            </motion.div>

            {/* CTA Button - Enhanced mobile & desktop bottom padding */}
            <motion.div
              initial={isFirstRender ? { y: 25, opacity: 0, scale: 0.95 } : false}
              animate={isFirstRender ? { y: 0, opacity: 1, scale: 1 } : undefined}
              transition={
                isFirstRender
                  ? { duration: 0.8, delay: 0.4, ease: [0.16, 1, 0.3, 1] }
                  : undefined
              }
              custom={0.45}
              variants={textVariants}
              className="absolute left-7 sm:left-12 md:left-16 lg:left-24 xl:left-28 bottom-7 sm:bottom-8 md:bottom-10 lg:bottom-12 pointer-events-auto"
            >
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleBannerClick(currentBanner);
                }}
                className="hero-button group flex items-center gap-2 px-4 py-2 md:px-7 md:py-3 bg-black text-white hover:bg-[#c0a175] hover:text-black rounded-full text-[10px] sm:text-xs md:text-sm font-semibold uppercase tracking-[0.2em] transition-all duration-300 shadow-xl hover:scale-105 cursor-pointer"
                title={`Explore ${currentBanner.title}`}
              >
                <span>{currentBanner.cta || "EXPLORE COLLECTION"}</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </button>
            </motion.div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation Arrows (Desktop Only - Compact & Non-overlapping) */}
      {totalBanners > 1 && (
        <>
          <div className="hidden lg:block absolute left-3 lg:left-5 top-1/2 -translate-y-1/2 z-20 pointer-events-none">
            <button
              className="w-8 h-8 lg:w-9 lg:h-9 flex items-center justify-center rounded-full bg-black/25 hover:bg-black/60 text-white backdrop-blur-md border border-white/20 opacity-0 group-hover:opacity-100 hover:scale-110 transition-all duration-300 cursor-pointer pointer-events-auto shadow-md"
              onClick={(e) => {
                e.stopPropagation();
                paginate(-1);
              }}
              aria-label="Previous Banner"
            >
              <ChevronLeft className="w-4 h-4 stroke-[2]" />
            </button>
          </div>
          <div className="hidden lg:block absolute right-3 lg:right-5 top-1/2 -translate-y-1/2 z-20 pointer-events-none">
            <button
              className="w-8 h-8 lg:w-9 lg:h-9 flex items-center justify-center rounded-full bg-black/25 hover:bg-black/60 text-white backdrop-blur-md border border-white/20 opacity-0 group-hover:opacity-100 hover:scale-110 transition-all duration-300 cursor-pointer pointer-events-auto shadow-md"
              onClick={(e) => {
                e.stopPropagation();
                paginate(1);
              }}
              aria-label="Next Banner"
            >
              <ChevronRight className="w-4 h-4 stroke-[2]" />
            </button>
          </div>
        </>
      )}

      {/* Luxury Progress Indicators */}
      {totalBanners > 1 && (
        <div className="absolute bottom-3 sm:bottom-4 md:bottom-5 left-1/2 -translate-x-1/2 z-20 flex gap-2">
          {banners.map((_, index) => {
            const isActive = index === bannerIndex;
            return (
              <div
                key={index}
                onClick={(e) => {
                  e.stopPropagation();
                  const dir = index > bannerIndex ? 1 : -1;
                  if (!isActive) setPage([page + (index - bannerIndex), dir]);
                }}
                className={`h-[2px] bg-white/20 overflow-hidden cursor-pointer rounded-full transition-all duration-500 ${
                  isActive
                    ? "w-[45px] sm:w-[60px]"
                    : "w-[15px] hover:w-[25px] hover:bg-white/40"
                }`}
                aria-label={`Go to banner ${index + 1}`}
              >
                {isActive && (
                  <div
                    className="h-full bg-white origin-left hero-progress-fill"
                    key={page}
                  />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
