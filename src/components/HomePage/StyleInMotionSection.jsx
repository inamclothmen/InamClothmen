import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  X,
  ExternalLink,
  Volume2,
  VolumeX,
  Sparkles,
  Instagram,
} from "lucide-react";
import { videoService } from "../../services/videoService";

// Memoized individual video card with IntersectionObserver auto play/pause
const VideoCard = React.memo(({ video, index, onSelectVideo }) => {
  const videoRef = useRef(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.play().catch(() => {});
        } else {
          el.pause();
        }
      },
      { threshold: 0.35 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleInstagramClick = (e) => {
    e.stopPropagation();
    if (video.instagram_url) {
      window.open(video.instagram_url, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, scale: 0.9, y: 30 },
        visible: {
          opacity: 1,
          scale: 1,
          y: 0,
          transition: { duration: 0.6, ease: [0.25, 0.1, 0.25, 1] },
        },
      }}
      whileHover={{ scale: 1.03, y: -12 }}
      onClick={() => onSelectVideo(index)}
      className="group relative shrink-0 w-[240px] sm:w-[230px] md:w-[245px] lg:w-[256px] aspect-[9/16] rounded-3xl overflow-hidden bg-stone-900 border border-stone-200/80 shadow-[0_8px_30px_-6px_rgba(0,0,0,0.12)] hover:border-[#C5A880] hover:shadow-[0_16px_40px_-6px_rgba(197,168,128,0.35)] transition-all duration-500 ease-out cursor-pointer snap-start"
    >
      {/* Video Element */}
      <video
        ref={videoRef}
        src={video.video_url}
        poster={video.thumbnail_url}
        muted
        loop
        playsInline
        preload="metadata"
        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
      />

      {/* Glass Overlay Gradient */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity duration-300" />

      {/* Gold Accents & Badge */}
      <div className="absolute top-4 left-4 z-10 flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/15 text-[10px] font-poppins font-semibold uppercase tracking-[0.2em] text-[#C5A880]">
        <span className="w-1.5 h-1.5 rounded-full bg-[#C5A880] animate-pulse" />
        Style Reel
      </div>

      {/* Play Icon Indicator overlay in center on hover */}
      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
        <div className="w-14 h-14 rounded-full bg-[#C5A880]/90 backdrop-blur-md flex items-center justify-center shadow-lg transform scale-90 group-hover:scale-100 transition-transform duration-300">
          <Play className="w-6 h-6 text-stone-900 fill-stone-900 ml-1" />
        </div>
      </div>

      {/* Bottom Content & View Reel Overlay Button */}
      <div className="absolute bottom-0 inset-x-0 p-5 z-10 flex flex-col justify-end">
        <h3 className="font-serif text-lg text-white font-medium leading-snug line-clamp-2 drop-shadow-md mb-3">
          {video.title || "Inam Style In Motion"}
        </h3>

        {video.instagram_url && (
          <button
            onClick={handleInstagramClick}
            className="w-full py-2.5 px-4 rounded-xl bg-white/15 hover:bg-[#C5A880] backdrop-blur-md border border-white/20 hover:border-[#C5A880] text-white hover:text-stone-950 text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all duration-300 shadow-md cursor-pointer"
          >
            <span>View Reel</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </motion.div>
  );
});

export default function StyleInMotionSection() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedVideoIndex, setSelectedVideoIndex] = useState(null);

  // Horizontal Carousel Drag / Swipe Refs
  const carouselRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  useEffect(() => {
    fetchActiveVideos();
  }, []);

  const fetchActiveVideos = async () => {
    try {
      const data = await videoService.getActiveVideos();
      setVideos(data || []);
    } catch (err) {
      console.error("[StyleInMotion] Error fetching videos:", err);
      setVideos([]);
    } finally {
      setLoading(false);
    }
  };

  // Keyboard navigation for full screen modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (selectedVideoIndex === null) return;
      if (e.key === "Escape") setSelectedVideoIndex(null);
      else if (e.key === "ArrowRight") handleNextVideo();
      else if (e.key === "ArrowLeft") handlePrevVideo();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedVideoIndex, videos.length]);

  const handleNextVideo = useCallback(() => {
    setSelectedVideoIndex((prev) =>
      prev !== null && prev < videos.length - 1 ? prev + 1 : 0,
    );
  }, [videos.length]);

  const handlePrevVideo = useCallback(() => {
    setSelectedVideoIndex((prev) =>
      prev !== null && prev > 0 ? prev - 1 : videos.length - 1,
    );
  }, [videos.length]);

  // Drag to scroll handlers
  const handleMouseDown = (e) => {
    if (!carouselRef.current) return;
    setIsDragging(true);
    setStartX(e.pageX - carouselRef.current.offsetLeft);
    setScrollLeft(carouselRef.current.scrollLeft);
  };

  const handleMouseLeaveOrUp = () => {
    setIsDragging(false);
  };

  const handleMouseMove = (e) => {
    if (!isDragging || !carouselRef.current) return;
    e.preventDefault();
    const x = e.pageX - carouselRef.current.offsetLeft;
    const walk = (x - startX) * 1.5;
    carouselRef.current.scrollLeft = scrollLeft - walk;
  };

  const scrollByAmount = (direction) => {
    if (!carouselRef.current) return;
    const scrollAmount = direction === "left" ? -340 : 340;
    carouselRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
  };

  // Graceful Empty State: Hide section automatically if no active videos
  if (!loading && videos.length === 0) {
    return null;
  }

  const currentModalVideo =
    selectedVideoIndex !== null ? videos[selectedVideoIndex] : null;

  return (
    <motion.section
      aria-label="Style In Motion Showcase"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
      className="relative w-full overflow-hidden bg-[#FAF9F6] pt-8 sm:pt-10 md:pt-12 pb-8 sm:pb-10 md:pb-12 border-t border-stone-200/60"
    >
      {/* Subtle Gold Radial Glow */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-[#C5A880]/15 via-transparent to-transparent opacity-80" />

      {/* Section Header */}
      <div className="relative z-10 mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 mb-8 sm:mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          {/* Luxury Badge */}
          <div className="inline-flex items-center gap-2 mb-3 px-4 py-1.5 rounded-full bg-amber-500/5 border border-amber-500/20">
            <Sparkles className="w-3.5 h-3.5 text-[#C5A880]" />
            <span className="font-poppins text-[10px] sm:text-xs font-semibold uppercase tracking-[0.25em] text-[#A68A60]">
              Dynamic Elegance
            </span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-light tracking-tight text-[#1C1B19]">
            Style In <span className="font-normal text-[#9C8258]">Motion</span>
          </h2>
          <p className="mt-3 max-w-xl font-poppins text-xs sm:text-sm md:text-base font-light leading-relaxed text-stone-600">
            Experience the fluid drape, regal movement, and artisanal mastery of
            bespoke luxury fabrics captured in 9:16 vertical motion.
          </p>
        </div>

        {/* Carousel Navigation Arrows */}
        {videos.length > 3 && (
          <div className="hidden sm:flex items-center gap-3 ">
            <motion.button
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              onClick={() => scrollByAmount("left")}
              aria-label="Scroll left"
              className="w-12 h-12 rounded-full bg-white border border-stone-200 flex items-center justify-center text-stone-700 hover:border-[#C5A880] hover:text-[#1C1B19] shadow-sm hover:shadow-md transition-colors duration-300 cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              onClick={() => scrollByAmount("right")}
              aria-label="Scroll right"
              className="w-12 h-12 rounded-full bg-white border border-stone-200 flex items-center justify-center text-stone-700 hover:border-[#C5A880] hover:text-[#1C1B19] shadow-sm hover:shadow-md transition-colors duration-300 cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </motion.button>
          </div>
        )}
      </div>

      {/* Horizontal Carousel Track */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-10 h-10 border-2 border-[#C5A880]/30 border-t-[#C5A880] rounded-full animate-spin" />
        </div>
      ) : (
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: { staggerChildren: 0.08, delayChildren: 0.15 },
            },
          }}
          ref={carouselRef}
          onMouseDown={handleMouseDown}
          onMouseLeave={handleMouseLeaveOrUp}
          onMouseUp={handleMouseLeaveOrUp}
          onMouseMove={handleMouseMove}
          className="flex items-center gap-5 sm:gap-6 md:gap-8 overflow-x-auto pb-8 pt-4 pl-4 ml-3 xl:ml-6 sm:pl-6 md:pl-10 lg:pl-12 pr-4 sm:pr-6 md:pr-10 lg:pr-12 w-full select-none snap-x snap-mandatory scrollbar-none"
          style={{
            scrollbarWidth: "none",
            msOverflowStyle: "none",
            WebkitOverflowScrolling: "touch",
          }}
        >
          {videos.map((video, index) => (
            <VideoCard
              key={video.id}
              video={video}
              index={index}
              onSelectVideo={(idx) => setSelectedVideoIndex(idx)}
            />
          ))}
        </motion.div>
      )}

      {/* Premium Fullscreen Video Modal inside website */}
      <AnimatePresence>
        {currentModalVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedVideoIndex(null)}
            className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex items-center justify-center p-4 sm:p-6"
          >
            {/* Modal Close Button */}
            <motion.button
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              onClick={() => setSelectedVideoIndex(null)}
              aria-label="Close modal"
              className="absolute top-6 right-6 z-50 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white flex items-center justify-center transition-colors duration-300 cursor-pointer"
            >
              <X className="w-6 h-6" />
            </motion.button>

            {/* Modal Navigation Controls */}
            {videos.length > 1 && (
              <>
                <motion.button
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePrevVideo();
                  }}
                  aria-label="Previous video"
                  className="absolute left-4 sm:left-8 z-50 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white flex items-center justify-center transition-colors duration-300 cursor-pointer"
                >
                  <ChevronLeft className="w-6 h-6" />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNextVideo();
                  }}
                  aria-label="Next video"
                  className="absolute right-4 sm:right-8 z-50 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white flex items-center justify-center transition-colors duration-300 cursor-pointer"
                >
                  <ChevronRight className="w-6 h-6" />
                </motion.button>
              </>
            )}

            {/* Clean Minimal Video Container */}
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[420px] max-h-[88vh] aspect-[9/16] rounded-3xl overflow-hidden bg-black border border-stone-800/80 shadow-2xl flex items-center justify-center my-auto"
            >
              <video
                src={currentModalVideo.video_url}
                poster={currentModalVideo.thumbnail_url}
                controls
                autoPlay
                playsInline
                className="w-full h-full object-contain bg-black"
              />

              {/* Small Premium Instagram Icon Button at Top Right corner of video container */}
              {currentModalVideo.instagram_url && (
                <a
                  href={currentModalVideo.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  aria-label="Open on Instagram"
                  className="absolute top-4 right-4 z-30 w-10 h-10 rounded-full bg-white/15 hover:bg-[#C8A56A] backdrop-blur-md border border-white/20 hover:border-[#C8A56A] text-white hover:text-stone-950 flex items-center justify-center transition-all duration-300 shadow-lg hover:scale-108 cursor-pointer"
                >
                  <Instagram className="w-4.5 h-4.5" />
                </a>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
