import React, { useState, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import { fetchHomepageBanners, getCachedBanners } from "../../services/homepageBannerService";

// Resilient default fallback matching live Shopify Metaobjects
const FALLBACK_BANNERS = [
  {
    id: "col_armani",
    handle: "armani-embroidery",
    title: "Armani Embroidery",
    main: "Armani",
    sub: "Embroidery",
    image:
      "https://cdn.shopify.com/s/files/1/0982/9436/6578/collections/ChatGPT_Image_Sep_30_2026_09_07_32_PM.png?v=1791288095",
    sortOrder: 1,
    redirectUrl: "/collection/armani-embroidery",
    cta: "Explore Armani Embroidery",
  },
  {
    id: "col_mtj",
    handle: "mtj-premium-wash-wear-fabric",
    title: "MTJ",
    main: "MTJ",
    sub: "",
    image:
      "https://cdn.shopify.com/s/files/1/0982/9436/6578/collections/ChatGPT_Image_Sep_1_2026_07_47_24_PM.png?v=1791286916",
    sortOrder: 3,
    redirectUrl: "/collection/mtj-premium-wash-wear-fabric",
    cta: "Explore MTJ",
  },
  {
    id: "col_jj_caps",
    handle: "koofi-caps",
    title: "JJ Caps",
    main: "JJ",
    sub: "Caps",
    image:
      "https://cdn.shopify.com/s/files/1/0982/9436/6578/collections/ChatGPT_Image_Aug_19_2026_02_56_48_PM.png?v=1787131764",
    sortOrder: 4,
    redirectUrl: "/collection/koofi-caps",
    cta: "Explore JJ Caps",
  },
  {
    id: "col_riwaz",
    handle: "riwaz-embroidery",
    title: "Riwaj",
    main: "Riwaj",
    sub: "",
    image:
      "https://cdn.shopify.com/s/files/1/0982/9436/6578/collections/Riwaj_Mizaaj_Catalogue.pdf.png?v=1784808711",
    sortOrder: 5,
    redirectUrl: "/collection/riwaz-embroidery",
    cta: "Explore Riwaj",
  },
];

export default function HomeHeroSection({ onSelectCategory }) {
  const [banners, setBanners] = useState(() => getCachedBanners());
  const totalBanners = banners.length;

  // Infinite contiguous slider state
  // Index 1 corresponds to banners[0] because index 0 is banners[last] clone
  const [index, setIndex] = useState(1);
  const [withTransition, setWithTransition] = useState(true);
  const [isAnimating, setIsAnimating] = useState(false);

  const containerRef = useRef(null);
  const touchStartX = useRef(null);
  const touchStartY = useRef(null);
  const isSwiping = useRef(false);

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

  // Preload all banner images in background for instant transition
  useEffect(() => {
    if (banners && banners.length > 0) {
      banners.forEach((b) => {
        if (b.image) {
          const img = new Image();
          img.src = b.image;
        }
      });
    }
  }, [banners]);

  // Extended banners for contiguous infinite loop:
  // [LastBanner_Clone, Banner0, Banner1, ..., BannerN, Banner0_Clone]
  const displayBanners =
    totalBanners > 1
      ? [banners[totalBanners - 1], ...banners, banners[0]]
      : banners;

  // Active banner index for indicators (0 to totalBanners - 1)
  const activeBannerIndex =
    totalBanners <= 1
      ? 0
      : index === 0
      ? totalBanners - 1
      : index === totalBanners + 1
      ? 0
      : index - 1;

  const paginate = (dir) => {
    if (totalBanners <= 1 || isAnimating) return;
    setWithTransition(true);
    setIsAnimating(true);
    setIndex((prev) => prev + dir);
  };

  const goToBanner = (targetIdx) => {
    if (isAnimating) return;
    setWithTransition(true);
    setIsAnimating(true);
    setIndex(targetIdx + 1);
  };

  // Re-enable CSS transition after instantaneous boundary rewinds
  useEffect(() => {
    if (!withTransition) {
      const raf = requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setWithTransition(true);
        });
      });
      return () => cancelAnimationFrame(raf);
    }
  }, [withTransition]);

  // Handle seamless wrap when sliding past boundaries
  const handleTransitionEnd = (e) => {
    // Only respond to main slider container transform transition
    if (e.target !== e.currentTarget) return;
    setIsAnimating(false);

    if (index === totalBanners + 1) {
      // Reached Banner0 clone at end -> jump to real Banner0 (index 1) instantly
      setWithTransition(false);
      setIndex(1);
    } else if (index === 0) {
      // Reached LastBanner clone at start -> jump to real LastBanner (index totalBanners) instantly
      setWithTransition(false);
      setIndex(totalBanners);
    }
  };

  // Autoplay timer: 5s per slide
  useEffect(() => {
    if (totalBanners <= 1) return;
    const timer = setInterval(() => {
      paginate(1);
    }, 5000);
    return () => clearInterval(timer);
  }, [totalBanners, isAnimating, index]);

  // Mobile Touch Swipe Handling
  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    isSwiping.current = true;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null || !isSwiping.current) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;

    // Horizontal swipe threshold
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 35) {
      if (dx < 0) {
        paginate(1);
      } else {
        paginate(-1);
      }
    }
    touchStartX.current = null;
    touchStartY.current = null;
    isSwiping.current = false;
  };

  // Handle banner navigation (clicking CTA button)
  const handleBannerClick = (banner) => {
    if (!banner || !banner.redirectUrl) return;
    const url = banner.redirectUrl.trim();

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

  if (!banners || banners.length === 0) return null;

  return (
    <div
      ref={containerRef}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative w-full h-[260px] sm:h-[280px] md:h-[320px] lg:h-[500px] xl:h-[600px] overflow-hidden bg-transparent select-none group"
      id="home-hero-stacked-banners"
    >
      {/* ── Contiguous Horizontal Sliding Ribbon (Touching side-by-side, ZERO black screen gap) ── */}
      <div
        onTransitionEnd={handleTransitionEnd}
        className="flex w-full h-full will-change-transform"
        style={{
          transform: `translateX(-${totalBanners > 1 ? index * 100 : 0}%)`,
          transition: withTransition
            ? "transform 0.65s cubic-bezier(0.25, 1, 0.5, 1)"
            : "none",
        }}
      >
        {displayBanners.map((banner, i) => (
          <div
            key={`${banner.id}-${i}`}
            onClick={() => handleBannerClick(banner)}
            className="relative w-full h-full shrink-0 overflow-hidden bg-transparent cursor-pointer"
          >
            {/* Background Banner Image with ultra-smooth cinematic zoom-to-normal animation */}
            <motion.img
              src={banner.image}
              alt={banner.title || "Homepage Banner"}
              loading={i === 1 || i === 0 ? "eager" : "lazy"}
              fetchPriority={i === 1 || i === 0 ? "high" : "auto"}
              decoding="async"
              initial={{ scale: 1.20 }}
              animate={{ scale: 1 }}
              transition={{ duration: 2.4, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
            />

            {/* Banner Content (Typography & CTA Button) */}
            <div className="absolute inset-0 z-10 max-w-[1600px] mx-auto px-4 sm:px-8 md:px-12 lg:px-16 h-full pointer-events-none">
              {/* Center Text block */}
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center w-full px-4">
                <div className="flex flex-col items-center justify-center text-center">
                  <div className="select-none relative">
                    <div className="hero-title-part font-serif text-[32px] sm:text-4xl md:text-5xl lg:text-6xl xl:text-[80px] text-white tracking-tight leading-none drop-shadow-sm">
                      {banner.main || banner.title}
                    </div>
                  </div>

                  {banner.sub && (
                    <div className="hero-title-part font-poppins text-[13px] sm:text-base md:text-xl lg:text-2xl text-black uppercase tracking-[0.25em] font-semibold mt-1.5 md:mt-2.5">
                      {banner.sub}
                    </div>
                  )}
                </div>
              </div>

              {/* CTA Button */}
              <div className="absolute left-7 sm:left-12 md:left-16 lg:left-24 xl:left-28 bottom-7 sm:bottom-8 md:bottom-10 lg:bottom-12 pointer-events-auto">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleBannerClick(banner);
                  }}
                  className="group inline-flex items-center gap-2 text-white hover:text-white/90 font-poppins text-xs sm:text-sm font-medium uppercase tracking-[0.18em] transition-all duration-300 cursor-pointer drop-shadow-md"
                  title={`Explore ${banner.title}`}
                >
                  <span className="relative pb-0.5 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[1.5px] after:bg-white after:transition-all after:duration-300 group-hover:after:w-full">
                    {banner.cta || "EXPLORE COLLECTION"}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-300 group-hover:translate-x-1.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation Arrows (Desktop Only) */}
      {totalBanners > 1 && (
        <>
          <div className="hidden lg:block absolute left-3 lg:left-5 top-1/2 -translate-y-1/2 z-20 pointer-events-none">
            <button
              type="button"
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
              type="button"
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

      {/* Progress Indicators */}
      {totalBanners > 1 && (
        <div className="absolute bottom-3 sm:bottom-4 md:bottom-5 left-1/2 -translate-x-1/2 z-20 flex gap-2">
          {banners.map((_, i) => {
            const isActive = i === activeBannerIndex;
            return (
              <div
                key={i}
                onClick={(e) => {
                  e.stopPropagation();
                  goToBanner(i);
                }}
                className={`h-[2px] bg-white/30 overflow-hidden cursor-pointer rounded-full transition-all duration-300 ${
                  isActive
                    ? "w-[45px] sm:w-[60px] bg-white"
                    : "w-[15px] hover:w-[25px] hover:bg-white/60"
                }`}
                aria-label={`Go to banner ${i + 1}`}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
