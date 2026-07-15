import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "motion/react";
import brandBadgeImg from "../../assets/images/inam_brand_badge.webp";

const BOTTOM_SAFE_MARGIN = 90;
const SESSION_KEY = "inam_whatsapp_pos";

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export default function WhatsAppButton() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [pos, setPos] = useState(null);
  const dragging = useRef(false);
  const startPointer = useRef({ x: 0, y: 0 });
  const startPos = useRef({ right: 0, bottom: 0 });
  const widgetRef = useRef(null);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check, { passive: true });
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(SESSION_KEY);
      if (saved) {
        setPos(JSON.parse(saved));
        return;
      }
    } catch (_) {}
    setPos({ right: 24, bottom: 24 });
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      setScrollProgress(progress);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const onPointerDown = useCallback(
    (e) => {
      if (!isMobile || !pos) return;
      dragging.current = true;
      startPointer.current = { x: e.clientX, y: e.clientY };
      startPos.current = { right: pos.right, bottom: pos.bottom };
      e.currentTarget.setPointerCapture(e.pointerId);
      e.preventDefault();
    },
    [isMobile, pos],
  );

  const onPointerMove = useCallback(
    (e) => {
      if (!dragging.current || !isMobile) return;
      const dx = e.clientX - startPointer.current.x;
      const dy = e.clientY - startPointer.current.y;
      const W = window.innerWidth;
      const H = window.innerHeight;
      const newRight = clamp(startPos.current.right - dx, 8, W - 80);
      const newBottom = clamp(
        startPos.current.bottom - dy,
        BOTTOM_SAFE_MARGIN,
        H - 150,
      );
      setPos({ right: newRight, bottom: newBottom });
    },
    [isMobile],
  );

  const onPointerUp = useCallback(() => {
    if (!dragging.current) return;
    dragging.current = false;
    setPos((prev) => {
      if (prev) {
        try {
          sessionStorage.setItem(SESSION_KEY, JSON.stringify(prev));
        } catch (_) {}
      }
      return prev;
    });
  }, []);

  const handleWhatsAppClick = (e) => {
    e.preventDefault();
    const mob =
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent,
      );
    const phoneNumber = "918510809293";
    const message =
      "Hello INAM Cloth Mens,\nI would like to know more about your products.";
    const encodedMessage = encodeURIComponent(message);
    const url = mob
      ? `whatsapp://send?phone=${phoneNumber}&text=${encodedMessage}`
      : `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const strokeDashoffset = 175.93 * (1 - scrollProgress / 100);

  if (!pos) return null;

  const style = isMobile
    ? {
        position: "fixed",
        right: `${pos.right}px`,
        bottom: `${pos.bottom}px`,
        zIndex: 150,
        touchAction: "none",
        userSelect: "none",
      }
    : { position: "fixed", bottom: "24px", right: "24px", zIndex: 150 };

  return (
    <div
      ref={widgetRef}
      className="flex flex-col items-center gap-3 select-none"
      id="inam-whatsapp-widget"
      style={style}
      onPointerDown={isMobile ? onPointerDown : undefined}
      onPointerMove={isMobile ? onPointerMove : undefined}
      onPointerUp={isMobile ? onPointerUp : undefined}
      onPointerCancel={isMobile ? onPointerUp : undefined}
    >
      <div className="relative w-16 h-16 flex items-center justify-center">
        <svg
          className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
          viewBox="0 0 64 64"
        >
          <circle
            cx="32"
            cy="32"
            r="28"
            stroke="#EADFC7"
            strokeWidth="2"
            fill="transparent"
            opacity="0.35"
          />
          <circle
            cx="32"
            cy="32"
            r="28"
            stroke="#C5A880"
            strokeWidth="2"
            fill="transparent"
            strokeDasharray="175.93"
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{ transition: "stroke-dashoffset 0.08s linear" }}
          />
        </svg>
        <motion.button
          onClick={handleScrollToTop}
          whileHover={{
            scale: 1.04,
            y: -2,
            boxShadow: "0 10px 25px rgba(28, 27, 25, 0.12)",
          }}
          whileTap={{ scale: 0.95 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className="w-[48px] h-[48px] bg-white rounded-full border border-[#DDD2BE] shadow-[0_6px_20px_rgba(0,0,0,0.06)] cursor-pointer overflow-hidden outline-none flex items-center justify-center relative z-10"
          title="Scroll to Top"
          aria-label="Scroll to Top"
          style={{ pointerEvents: "auto" }}
        >
          <img
            src={brandBadgeImg}
            alt="INAM Brand Badge"
            className="w-[90%] h-[90%] object-contain rounded-full"
            draggable={false}
          />
        </motion.button>
      </div>

      <motion.button
        onClick={handleWhatsAppClick}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{
          scale: 1.04,
          y: -2,
          boxShadow: "0 12px 28px rgba(18, 140, 126, 0.35)",
        }}
        whileTap={{ scale: 0.95 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="flex items-center justify-center w-[48px] h-[48px] bg-gradient-to-tr from-[#128C7E] to-[#25D366] text-white rounded-full shadow-[0_6px_20px_rgba(18,140,126,0.25)] border border-white/10 cursor-pointer relative outline-none"
        id="whatsapp-floating-ball"
        title="Chat on WhatsApp"
        aria-label="Chat on WhatsApp"
        style={{ pointerEvents: "auto" }}
      >
        <svg className="w-5 h-5 fill-white" viewBox="0 0 24 24">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.458 5.704 1.459h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
        </svg>
      </motion.button>
    </div>
  );
}
