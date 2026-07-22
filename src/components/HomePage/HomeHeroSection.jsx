import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import gsap from "gsap";

const wrap = (min, max, v) => {
  const rangeSize = max - min;
  return ((((v - min) % rangeSize) + rangeSize) % rangeSize) + min;
};

import { useCollectionImagesStore } from "../../store/useCollectionImagesStore";
import { getOptimizedShopifyImage } from "../../utils/imageUtils";

const baseBanners = [
  {
    id: "col_white",
    tagline: null,
    main: "WHITE",
    sub: "COLLECTION",
    cta: "Explore Collection",
    categoryId: "white-collection",
    fallbackImage: "https://cdn.shopify.com/s/files/1/0982/9436/6578/files/White_Collection_Home_result.webp?v=1781522285"
  },
  {
    id: "col_new",
    tagline: null,
    main: "NEW ARRIVALS",
    sub: "PURE COTTON LUXURY",
    cta: "Shop Now",
    categoryId: "new-arrivals",
    fallbackImage: "https://cdn.shopify.com/s/files/1/0982/9436/6578/files/New_Arrivals_result_b9698a8c-d6ab-459f-9c97-0d79f1c1a6e2.webp?v=1781523750"
  },
  {
    id: "all_season_fabrics",
    tagline: "FINE COTTONS, WASH & WEAR AND TRADITIONAL FABRICS",
    main: "ALL SEASON FABRICS",
    sub: "COLLECTION",
    cta: "View Collection",
    categoryId: "all-season-fabrics",
    fallbackImage: "https://cdn.shopify.com/s/files/1/0982/9436/6578/collections/All_Seasons_Fabrics_result.webp?v=1784108866"
  },
  {
    id: "ihrams",
    tagline: null,
    main: "IHRAMS",
    sub: "COLLECTION",
    cta: "Explore Ihrams",
    categoryId: "ihrams",
    fallbackImage: "https://cdn.shopify.com/s/files/1/0982/9436/6578/collections/Ihrams_Banner_result.webp?v=1781525293"
  },
];

const wrapVariants = {
  enter: (dir) => ({
    x: dir > 0 ? "10%" : "-10%",
    opacity: 0,
    zIndex: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
    zIndex: 1,
    transition: { duration: 1.1, ease: [0.25, 0.1, 0.25, 1] },
  },
  exit: (dir) => ({
    x: dir < 0 ? "10%" : "-10%",
    opacity: 0,
    zIndex: 0,
    transition: { duration: 0.9, ease: [0.25, 0.1, 0.25, 1] },
  }),
};

const imageVariants = {
  enter: (dir) => ({
    scale: 1.12,
    x: dir > 0 ? 15 : -15,
    filter: "blur(3px)",
  }),
  center: {
    scale: 1,
    x: 0,
    filter: "blur(0px)",
    transition: { duration: 1.2, ease: [0.25, 0.1, 0.25, 1] },
  },
  exit: (dir) => ({
    scale: 1.08,
    x: dir < 0 ? 15 : -15,
    filter: "blur(2px)",
    transition: { duration: 1.2, ease: [0.25, 0.1, 0.25, 1] },
  }),
};

const textVariants = {
  hidden: { y: 30, opacity: 0 },
  show: (delay) => ({
    y: 0,
    opacity: 1,
    transition: { duration: 0.8, delay, ease: [0.25, 0.1, 0.25, 1] },
  }),
};

export default function HomeHeroSection({ onSelectCategory }) {
  const [[page, direction], setPage] = useState([0, 0]);
  const [isHovered, setIsHovered] = useState(false);
  const containerRef = useRef(null);

  const { collections, getCollectionByHandle } = useCollectionImagesStore();

  const banners = baseBanners.map(banner => {
    let shopifyImg = getCollectionByHandle(banner.categoryId)?.imageUrl;
    
    if (shopifyImg) {
      // Fetch 800w for mobile LCP/CLS optimization, 1200w for desktop if responsive, but for now 800 is a safe global hero bounds
      const isMobile = window.innerWidth < 768;
      shopifyImg = getOptimizedShopifyImage(shopifyImg, isMobile ? 600 : 1200);
    }

    return {
      ...banner,
      image: shopifyImg || banner.fallbackImage
    };
  });
  const isFirstLoad = useRef(true);

  const bannerIndex = wrap(0, banners.length, page);

  const paginate = (newDirection) => {
    setPage([page + newDirection, newDirection]);
  };

  useEffect(() => {
    if (isHovered) return;
    const timer = setInterval(() => {
      paginate(1);
    }, 5000);
    return () => clearInterval(timer);
  }, [page, isHovered]);

  // First-load animation (matches HeroBanner's GSAP intro sequence exactly)
  useEffect(() => {
    if (containerRef.current) {
      const img = containerRef.current.querySelector(".hero-bg-img");
      const titles = containerRef.current.querySelectorAll(".hero-title-part");
      const button = containerRef.current.querySelector(".hero-button");

      const tl = gsap.timeline({
        defaults: { ease: "power4.out" },
      });

      gsap.set(containerRef.current, { opacity: 1 });

      if (img) {
        gsap.set(img, {
          scale: 1.05,
          opacity: 1,
          filter: "blur(0px)",
        });
      }

      if (titles.length) {
        gsap.set(titles, {
          y: 20,
          opacity: 0,
        });
      }

      if (button) {
        gsap.set(button, {
          scale: 0.95,
          opacity: 0,
        });
      }

      tl.to(containerRef.current, {
        opacity: 1,
        duration: 0.3,
      })
        .to(
          img,
          {
            scale: 1,
            opacity: 1,
            filter: "blur(0px)",
            duration: 1.4,
            ease: "power4.out",
          },
          "-=0.2",
        )
        .to(
          titles,
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.1,
          },
          "-=0.9",
        )
        .to(
          button,
          {
            scale: 1,
            opacity: 1,
            duration: 0.8,
          },
          "-=0.7",
        )
        .call(() => {
          isFirstLoad.current = false;
        });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const swipeConfidenceThreshold = 10000;
  const swipePower = (offset, velocity) => Math.abs(offset) * velocity;

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[280px] sm:h-[380px] md:h-[520px] lg:h-[650px] xl:h-[760px] overflow-hidden isolation-isolate bg-[#111] select-none group"
      id="home-hero-stacked-banners"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={() => setIsHovered(true)}
      onTouchEnd={() => setIsHovered(false)}
    >
      <AnimatePresence initial={false} custom={direction} mode="parallel">
        <motion.div
          key={page}
          custom={direction}
          variants={wrapVariants}
          initial="enter"
          animate="center"
          exit="exit"
          drag="x"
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
          className="absolute inset-0 w-full h-full will-change-transform cursor-grab active:cursor-grabbing"
        >
          {/* Animated Background Parallax Image */}
          <motion.img
            custom={direction}
            variants={imageVariants}
            src={banners[bannerIndex].image}
            alt={banners[bannerIndex].main}
            loading={bannerIndex === 0 ? "eager" : "lazy"}
            fetchPriority={bannerIndex === 0 ? "high" : "auto"}
            fetchpriority={bannerIndex === 0 ? "high" : "auto"}
            decoding={bannerIndex === 0 ? "sync" : "async"}
            width="1200"
            height="1600"
            style={{ willChange: "transform" }}
            className="hero-bg-img absolute inset-0 w-full h-full object-cover object-center will-change-transform"
          />

          {/* Banner Content */}
          <div className="absolute inset-0 z-10 max-w-[1600px] mx-auto px-4 sm:px-8 md:px-12 lg:px-16 h-full pointer-events-none">
            {banners[bannerIndex].tagline && (
              <motion.div
                custom={0.1}
                variants={textVariants}
                initial="hidden"
                animate="show"
                className="flex justify-between items-center w-full mt-5"
              >
                <span className="hero-tagline hero-title-part text-[10px] uppercase font-poppins tracking-[0.25em] text-[#C5A880] font-bold bg-[#1C1B19]/35 backdrop-blur-xs px-3.5 py-1 rounded-sm">
                  {banners[bannerIndex].tagline}
                </span>
              </motion.div>
            )}

            {/* Center Text block */}
            <div className="absolute left-4 sm:left-8 md:left-12 lg:left-16 top-1/2 -translate-y-1/2">
              <div className="flex flex-col items-start text-left">
                <div className="select-none relative">
                  <motion.div
                    custom={0.15}
                    variants={textVariants}
                    initial="hidden"
                    animate="show"
                    className="hero-title-part font-poppins italic text-[38px] sm:text-5xl md:text-6xl lg:text-7xl xl:text-[110px] text-[#C0A175] opacity-95 drop-shadow-2xl tracking-widest leading-none"
                  >
                    {banners[bannerIndex].main}
                  </motion.div>
                  <span className="absolute -top-3 left-0 w-2 h-10 bg-[#C5A880]/30 rounded-full hidden md:block"></span>
                </div>

                <motion.div
                  custom={0.3}
                  variants={textVariants}
                  initial="hidden"
                  animate="show"
                  className="hero-title-part font-poppins text-[15px] sm:text-lg md:text-2xl lg:text-3xl text-[#2B2B2B] uppercase tracking-[0.35em] font-semibold mt-1 md:mt-3"
                >
                  {banners[bannerIndex].sub}
                </motion.div>
              </div>
            </div>

            {/* CTA Button */}
            <motion.div
              custom={0.45}
              variants={textVariants}
              initial="hidden"
              animate="show"
              className="absolute left-4 sm:left-8 md:left-12 lg:left-16 bottom-3 sm:bottom-8 md:bottom-12 lg:bottom-16 pointer-events-auto"
            >
              <button
                onClick={() =>
                  onSelectCategory(banners[bannerIndex].categoryId)
                }
                className="hero-button group flex items-center gap-2 px-4 py-2 md:px-8 md:py-3.5 bg-black text-white hover:bg-[#c0a175] hover:text-black rounded-full text-[10px] sm:text-xs md:text-sm font-semibold uppercase tracking-[0.2em] transition-all duration-300 shadow-xl hover:scale-105 cursor-pointer"
              >
                <span>{banners[bannerIndex].cta}</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </button>
            </motion.div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation Arrows (Desktop Only) */}
      <div className="hidden lg:block absolute left-8 top-1/2 -translate-y-1/2 z-20 pointer-events-none">
        <button
          className="p-3.5 rounded-full bg-black/20 hover:bg-black/50 text-white backdrop-blur-md border border-white/20 opacity-0 group-hover:opacity-100 hover:scale-110 transition-all duration-500 cursor-pointer pointer-events-auto"
          onClick={() => paginate(-1)}
          aria-label="Previous Banner"
        >
          <ChevronLeft className="w-6 h-6 stroke-[1.5]" />
        </button>
      </div>
      <div className="hidden lg:block absolute right-8 top-1/2 -translate-y-1/2 z-20 pointer-events-none">
        <button
          className="p-3.5 rounded-full bg-black/20 hover:bg-black/50 text-white backdrop-blur-md border border-white/20 opacity-0 group-hover:opacity-100 hover:scale-110 transition-all duration-500 cursor-pointer pointer-events-auto"
          onClick={() => paginate(1)}
          aria-label="Next Banner"
        >
          <ChevronRight className="w-6 h-6 stroke-[1.5]" />
        </button>
      </div>

      {/* Luxury Progress Indicators */}
      <div className="absolute bottom-4 sm:bottom-6 md:bottom-8 left-1/2 -translate-x-1/2 z-20 flex gap-2">
        {banners.map((_, index) => {
          const isActive = index === bannerIndex;
          return (
            <div
              key={index}
              onClick={() => {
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
                  className={`h-full bg-white origin-left ${
                    isHovered ? "hero-progress-paused" : "hero-progress-fill"
                  }`}
                  key={page} // Resets animation on page change
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
