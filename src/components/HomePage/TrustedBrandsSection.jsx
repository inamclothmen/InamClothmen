import React, { useState } from "react";
import { motion } from "motion/react";

// Dynamically importing all 13 partner logos in exact numerical order
import logo1 from "../../assets/images/Inam LOGO Web/1.webp";
import logo2 from "../../assets/images/Inam LOGO Web/2.webp";
import logo3 from "../../assets/images/Inam LOGO Web/3.webp";
import logo4 from "../../assets/images/Inam LOGO Web/4.webp";
import logo5 from "../../assets/images/Inam LOGO Web/5.webp";
import logo6 from "../../assets/images/Inam LOGO Web/6.webp";
import logo7 from "../../assets/images/Inam LOGO Web/7.webp";
import logo8 from "../../assets/images/Inam LOGO Web/8.webp";
import logo9 from "../../assets/images/Inam LOGO Web/9.webp";
import logo10 from "../../assets/images/Inam LOGO Web/10.webp";
import logo11 from "../../assets/images/Inam LOGO Web/11.webp";
import logo12 from "../../assets/images/Inam LOGO Web/12.webp";
import logo13 from "../../assets/images/Inam LOGO Web/13.webp";

const BRAND_LOGOS = [
  { id: 1, name: "Luxury Textile Mill 1", src: logo1 },
  { id: 2, name: "Luxury Textile Mill 2", src: logo2 },
  { id: 3, name: "Luxury Textile Mill 3", src: logo3 },
  { id: 4, name: "Luxury Textile Mill 4", src: logo4 },
  { id: 5, name: "Luxury Textile Mill 5", src: logo5 },
  { id: 6, name: "Luxury Textile Mill 6", src: logo6 },
  { id: 7, name: "Luxury Textile Mill 7", src: logo7 },
  { id: 8, name: "Luxury Textile Mill 8", src: logo8 },
  { id: 9, name: "Luxury Textile Mill 9", src: logo9 },
  { id: 10, name: "Luxury Textile Mill 10", src: logo10 },
  { id: 11, name: "Luxury Textile Mill 11", src: logo11 },
  { id: 12, name: "Luxury Textile Mill 12", src: logo12 },
  { id: 13, name: "Luxury Textile Mill 13", src: logo13 },
];

// Framer Motion Entrance Animation Variants
const sectionVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      ease: [0.25, 0.1, 0.25, 1],
    },
  },
};

const titleVariants = {
  hidden: { opacity: 0, y: 25 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.25, 0.1, 0.25, 1],
    },
  },
};

const subtitleVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      delay: 0.15,
      ease: [0.25, 0.1, 0.25, 1],
    },
  },
};

const trackVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.25,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, scale: 0.92 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.5,
      ease: [0.25, 0.1, 0.25, 1],
    },
  },
};

export default function TrustedBrandsSection() {
  const [marqueeReady, setMarqueeReady] = useState(false);

  // Duplicate array for 100% seamless infinite looping marquee
  const loopedLogos = [...BRAND_LOGOS, ...BRAND_LOGOS];

  return (
    <motion.section
      aria-label="Trusted Fabric Partners"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      onViewportEnter={() => {
        setTimeout(() => {
          setMarqueeReady(true);
        }, 600);
      }}
      variants={sectionVariants}
      className="relative w-full overflow-hidden bg-[#FAFAFA] pt-10 sm:pt-12 md:pt-14 pb-14 sm:pb-16 md:pb-18 border-t border-stone-200/60"
    >
      {/* GPU Accelerated Marquee Keyframes (Left -> Right Continuous Motion) */}
      <style>{`
        @keyframes trustedMarqueeLeftToRight {
          0% {
            transform: translate3d(-50%, 0, 0);
          }
          100% {
            transform: translate3d(0, 0, 0);
          }
        }
        .animate-trusted-marquee {
          animation: trustedMarqueeLeftToRight 35s linear infinite;
          will-change: transform;
        }
      `}</style>

      {/* Subtle Gold Radial Glow Background */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#C5A880]/15 via-transparent to-transparent opacity-80" />

      {/* Section Header Container */}
      <div className="relative z-10 mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 text-center mb-9 sm:mb-11">
        {/* Luxury Gold Badge */}
        <motion.div
          variants={titleVariants}
          className="inline-flex items-center justify-center gap-3 mb-3 px-4 py-1.5 rounded-full bg-amber-500/5 border border-amber-500/20"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#C5A880]" />
          <span className="font-poppins text-[10px] sm:text-xs font-semibold uppercase tracking-[0.25em] text-[#A68A60]">
            Excellence In Textiles
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-[#C5A880]" />
        </motion.div>

        {/* Section Title */}
        <motion.h2
          variants={titleVariants}
          className="font-serif text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-light tracking-tight text-[#1C1B19]"
        >
          Trusted Fabric <span className="font-normal text-[#9C8258]">Partners</span>
        </motion.h2>

        {/* Section Subtitle */}
        <motion.p
          variants={subtitleVariants}
          className="mt-3 sm:mt-4 max-w-2xl mx-auto font-poppins text-xs sm:text-sm md:text-base font-light leading-relaxed text-stone-600"
        >
          Featuring the finest fabric mills and textile brands trusted for exceptional quality and craftsmanship.
        </motion.p>
      </div>

      {/* Infinite Marquee Track Wrapper */}
      <div className="relative w-full max-w-[1600px] mx-auto overflow-hidden">
        {/* Left Edge Gradient Mask */}
        <div className="pointer-events-none absolute left-0 top-0 bottom-0 z-20 w-10 sm:w-20 md:w-32 bg-gradient-to-r from-[#FAFAFA] via-[#FAFAFA]/85 to-transparent" />

        {/* Right Edge Gradient Mask */}
        <div className="pointer-events-none absolute right-0 top-0 bottom-0 z-20 w-10 sm:w-20 md:w-32 bg-gradient-to-l from-[#FAFAFA] via-[#FAFAFA]/85 to-transparent" />

        {/* Framer Motion Stagger Wrapper (Outer) */}
        <motion.div variants={trackVariants} className="w-full">
          {/* Pure CSS Marquee Track (Inner) - Isolated from Framer Motion */}
          <div
            className={`flex w-max items-center gap-3 sm:gap-4 md:gap-5 py-4 px-2 ${
              marqueeReady ? "animate-trusted-marquee" : ""
            }`}
          >
            {loopedLogos.map((logo, index) => (
              <motion.div
                key={`${logo.id}-${index}`}
                variants={cardVariants}
                whileHover={{ y: -4, scale: 1.03 }}
                transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
                className="group relative flex h-[52px] w-[110px] sm:h-[60px] sm:w-[130px] md:h-[68px] md:w-[150px] lg:h-[74px] lg:w-[166px] shrink-0 items-center justify-center rounded-xl bg-white p-1 sm:p-1.5 md:p-2 border border-stone-200/70 shadow-[0_2px_12px_-3px_rgba(0,0,0,0.03)] hover:border-[#C5A880]/60 hover:shadow-[0_8px_24px_-4px_rgba(197,168,128,0.22)] cursor-pointer"
              >
                {/* Subtle Gold Corner Glow on Card Hover */}
                <div className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-br from-[#C5A880]/0 via-transparent to-[#C5A880]/0 opacity-0 transition-opacity duration-300 group-hover:from-[#C5A880]/8 group-hover:opacity-100" />

                <img
                  src={logo.src}
                  alt={`Trusted Fabric Partner - ${logo.name}`}
                  loading="lazy"
                  decoding="async"
                  className="h-[88%] w-[92%] object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.section>
  );
}
