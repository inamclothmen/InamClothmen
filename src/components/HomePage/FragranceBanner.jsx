import React, { useEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";
import gsap from "gsap";

export default function FragranceBanner({ onSelectCategory }) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (containerRef.current) {
      const img = containerRef.current.querySelector(".hero-bg-img");
      const tagline = containerRef.current.querySelector(".hero-tagline");
      const titles = containerRef.current.querySelectorAll(".hero-title-part");
      const button = containerRef.current.querySelector(".hero-button");

      const tl = gsap.timeline({
        defaults: { ease: "power4.out" },
      });

      gsap.set(containerRef.current, { opacity: 0 });

      if (img) {
        gsap.set(img, {
          scale: 1.15,
          opacity: 0,
          filter: "blur(6px)",
        });
      }

      if (tagline) gsap.set(tagline, { y: 20, opacity: 0 });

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
        .to(tagline, { y: 0, opacity: 1, duration: 0.8 }, "-=0.9")
        .to(
          titles,
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.1,
          },
          "-=0.8",
        )
        .to(
          button,
          {
            scale: 1,
            opacity: 1,
            duration: 0.8,
          },
          "-=0.7",
        );
    }
  }, []);

  return (
    <section
      ref={containerRef}
      id="hero-banner-all-seasons"
      className="relative w-full h-[280px] sm:h-[380px] md:h-[520px] lg:h-[650px] xl:h-[760px] overflow-hidden bg-[#111] select-none group"
    >
      <div className="absolute inset-0 overflow-hidden">
        <img
          src="src/assets/images/Banners/All_Seasons_Fabrics_result.webp"
          alt="All Season Fabrics"
          style={{ willChange: "transform, opacity, filter" }}
          className="hero-bg-img absolute inset-0 w-full h-full object-cover object-center group-hover:scale-103 group-hover:brightness-[1.03] transition-all duration-400 ease-out"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/25 to-transparent pointer-events-none" />
      </div>

      <div className="absolute inset-0 z-10 max-w-[1600px] mx-auto px-4 sm:px-8 md:px-12 lg:px-16 h-full pointer-events-none">
        <div className="flex justify-between items-center w-full mt-6">
          <span className="hero-tagline text-[10px] uppercase font-poppins tracking-[0.28em] text-[#C5A880] font-bold bg-[#1C1B19]/45 backdrop-blur-md px-4 py-1.5 rounded-sm border border-[#C5A880]/30 shadow-lg">
            FINE COTTONS & TRADITIONAL WEAVES
          </span>
        </div>

        <div className="absolute left-4 sm:left-8 md:left-12 lg:left-16 top-1/2 -translate-y-1/2">
          <div className="flex flex-col items-start text-left">
            <div className="select-none relative">
              <div className="hero-title-part font-poppins italic text-[38px] sm:text-5xl md:text-6xl lg:text-7xl xl:text-[110px] text-[#C0A175] opacity-95 drop-shadow-2xl tracking-widest leading-none font-bold">
                ALL SEASON FABRICS
              </div>
              <span className="absolute -top-3 left-0 w-2 h-10 bg-[#C5A880]/40 rounded-full hidden md:block shadow-[0_0_15px_rgba(197,168,128,0.5)]"></span>
            </div>

            <div className="hero-title-part font-poppins text-[15px] sm:text-lg md:text-2xl lg:text-3xl text-white/90 uppercase tracking-[0.35em] font-semibold mt-1 md:mt-3 drop-shadow-md">
              COLLECTION
            </div>
          </div>
        </div>

        <div className="absolute left-4 sm:left-8 md:left-12 lg:left-16 bottom-4 sm:bottom-8 md:bottom-12 lg:bottom-16 pointer-events-auto">
          <button
            onClick={() => onSelectCategory("all-season-fabrics")}
            className="hero-button group flex items-center gap-3 px-6 py-3 md:px-9 md:py-4 bg-black/90 hover:bg-[#C0A175] text-white hover:text-black rounded-full text-[11px] sm:text-xs md:text-sm font-semibold uppercase tracking-[0.25em] transition-all duration-400 ease-out shadow-2xl hover:scale-103 cursor-pointer border border-white/10"
          >
            <span>View Collection</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </section>
  );
}
