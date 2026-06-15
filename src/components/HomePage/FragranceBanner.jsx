import React, { useEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";
import gsap from "gsap";

export default function FragranceBanner({ onSelectCategory }) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (containerRef.current) {
      const img = containerRef.current.querySelector(".hero-bg-img");
      const titles = containerRef.current.querySelectorAll(".hero-title-part");
      const button = containerRef.current.querySelector(".hero-button");

      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
      });

      gsap.set(containerRef.current, { opacity: 0 });

      if (img) {
        gsap.set(img, {
          scale: 1.05,
          opacity: 0,
        });
      }

      if (titles.length) {
        gsap.set(titles, {
          y: 30,
          opacity: 0,
        });
      }

      if (button) {
        gsap.set(button, {
          y: 20,
          opacity: 0,
        });
      }

      tl.to(containerRef.current, {
        opacity: 1,
        duration: 0.6,
      })
        .to(
          img,
          {
            scale: 1,
            opacity: 1,
            duration: 1.8,
            ease: "power2.out",
          },
          "-=0.3",
        )
        .to(
          titles,
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.15,
          },
          "-=1.2",
        )
        .to(
          button,
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
          },
          "-=0.8",
        );
    }
  }, []);

  return (
    <section
      ref={containerRef}
      id="hero-banner-white-collection"
      className="relative w-full h-[280px] sm:h-[380px] md:h-[520px] lg:h-[650px] xl:h-[760px] overflow-hidden bg-white select-none
      "
    >
      <img
        src="src\assets\images\Banners\All_Seasons_Fabrics_result.webp"
        alt="White Collection"
        className="hero-bg-img absolute inset-0 w-full h-full object-cover object-center"
      />

      {/* Content */}
      <div className="absolute inset-0 z-10 max-w-[1600px] mx-auto px-4 sm:px-8 md:px-12 lg:px-16 h-full">
        <div className="flex justify-between items-center w-full mt-5">
          <span className="hero-tagline text-[10px] uppercase font-poppins tracking-[0.25em] text-[#C5A880] font-bold bg-[#1C1B19]/35 backdrop-blur-xs px-3.5 py-1 rounded-sm">
            FINE COTTONS, WASH & WEAR AND TRADITIONAL FABRICS
          </span>
        </div>
        {/* Center Text */}
        <div className="absolute left-4 sm:left-8 md:left-12 lg:left-16 top-1/2 -translate-y-1/2">
          <div className="flex flex-col items-start text-left">
            <div className="select-none relative">
              <div className="hero-title-part font-poppins italic text-[38px] sm:text-5xl md:text-6xl lg:text-7xl xl:text-[110px] text-[#C0A175] opacity-95 drop-shadow-2xl tracking-widest leading-none">
                ALL SEASON FABRICS
              </div>

              <span className="absolute -top-3 left-0 w-2 h-10 bg-[#C5A880]/30 rounded-full hidden md:block"></span>
            </div>

            <div className="hero-title-part font-poppins text-[15px] sm:text-lg md:text-2xl lg:text-3xl text-[#2B2B2B] uppercase tracking-[0.35em] font-semibold mt-1 md:mt-3">
              collection
            </div>
          </div>
        </div>

        {/* Bottom Left Button */}
        <div className="absolute left-4 sm:left-8 md:left-12 lg:left-16 bottom-3 sm:bottom-8 md:bottom-12 lg:bottom-16">
          <button
            onClick={() => onSelectCategory("col_white")}
            className="hero-button group flex items-center gap-2 px-4 py-2 md:px-8 md:py-3.5 bg-black text-white hover:bg-[#c0a175] hover:text-black rounded-full text-[10px] sm:text-xs md:text-sm font-semibold uppercase tracking-[0.2em] transition-all duration-300 shadow-xl hover:scale-105"
          >
            <span>View Collection</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </section>
  );
}
