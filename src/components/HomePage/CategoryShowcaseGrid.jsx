import React, { useEffect, useRef } from "react";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function CategoryShowcaseGrid({ onSelectCategory }) {
  const containerRef = useRef(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    if (containerRef.current) {
      const cards = containerRef.current.querySelectorAll(".category-card-gsap");
      gsap.fromTo(
        cards,
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.12,
          ease: "power2.out",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 82%",
            toggleActions: "play none none none"
          }
        }
      );
    }
  }, []);

  const categories = [
    {
      id: "white-collection",
      title: "White Collection",
      subtitle: "Pure & Immaculate Giza Cottons",
      image: "https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?q=80&w=600&auto=format&fit=crop",
      tag: "PURE ALABASTER"
    },
    {
      id: "boutique-work",
      title: "Boutique Work",
      subtitle: "Bespoke Handcrafted Embroidery",
      image: "https://images.unsplash.com/photo-1617137968427-85924c800a22?q=80&w=600&auto=format&fit=crop",
      tag: "ARTISANAL ROYALTY"
    },
    {
      id: "unstitched",
      title: "Unstitched",
      subtitle: "Heritage Mulberry Silk & Cottons",
      image: "/src/assets/images/narkins_luxury_fabric_1781159784701.png",
      tag: "ORIGINAL DRAPE"
    },
    {
      id: "all-season-fabrics",
      title: "All Season Fabrics",
      subtitle: "Wrinkle-Free Year-Round Crepe",
      image: "/src/assets/images/narkins_hero_cotton_1781159750545.png",
      tag: "PERFORMANCE WEAVE"
    },
    {
      id: "premium-suiting",
      title: "Premium Suiting",
      subtitle: "Heavyweight Worsteds & Posture",
      image: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?q=80&w=600&auto=format&fit=crop",
      tag: "EXECUTIVE SUITE"
    },
    {
      id: "ihrams",
      title: "Ihrams",
      subtitle: "Absorbent Spiritual Pilgrimage Towels",
      image: "https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=600&auto=format&fit=crop",
      tag: "SACRED COUREUR"
    }
  ];

  return (
    <section 
      ref={containerRef}
      className="py-20 px-4 md:px-8 bg-[#FAF9F6] border-b border-stone-200 font-poppins" 
      id="homepage-category-showcase-grid"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Heading */}
        <div className="flex flex-col items-center text-center mb-16">
          <span className="text-[10px] font-poppins tracking-[0.3em] text-[#C5A880] uppercase font-bold mb-2">
            PREMIER COLLECTIONS
          </span>
          <h2 className="font-poppins text-3xl md:text-4xl text-[#1C1B19] tracking-tight font-medium uppercase">
            Curated Category Showcase
          </h2>
          <div className="w-12 h-[2px] bg-[#C5A880] mt-3"></div>
          <p className="text-stone-500 text-xs font-sans font-light max-w-md mt-4 leading-relaxed">
            Select an elite collection below to view our hand-selected catalog of original unstitched fabrics, premium suiting, and spiritual wear.
          </p>
        </div>

        {/* 6-Card Category Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {categories.map((cat, idx) => (
            <motion.div
              key={idx}
              whileHover={{ 
                y: -6,
                scale: 1.01,
                boxShadow: "0 20px 40px rgba(28,27,25,0.08)"
              }}
              onClick={() => {
                onSelectCategory && onSelectCategory(cat.id);
              }}
              className="category-card-gsap group relative cursor-pointer overflow-hidden aspect-[4/5] bg-stone-100 shadow-[0_8px_30px_rgba(28,27,25,0.03)] border border-stone-200/40 rounded-2xl transition-all duration-300 ease-out"
              id={`category-card-${cat.id}-${idx}`}
            >
              {/* Image with hover scale and zoom effect */}
              <div className="absolute inset-0 w-full h-full overflow-hidden">
                <img
                  src={cat.image}
                  alt={cat.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center scale-100 group-hover:scale-103 transition-transform duration-700 ease-out"
                />
                {/* Advanced Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/95 via-stone-900/40 to-transparent opacity-80 group-hover:opacity-90 transition-opacity duration-500" />
              </div>

              {/* White Typography Content */}
              <div className="absolute inset-x-0 bottom-0 p-6 md:p-8 z-10 flex flex-col justify-end h-full">
                <span className="text-[9px] font-poppins tracking-[0.25em] text-[#C5A880] font-bold uppercase mb-1.5 block">
                  {cat.tag}
                </span>
                <h3 className="font-poppins text-xl sm:text-2xl text-white font-medium mb-1.5 leading-tight group-hover:text-[#FAF3E7] transition-colors duration-300">
                  {cat.title}
                </h3>
                <p className="text-stone-300 font-sans font-light text-xs leading-relaxed transform transition-transform duration-300 max-w-xs">
                  {cat.subtitle}
                </p>

                {/* Micro Action Button */}
                <div className="mt-5 flex items-center gap-2 text-[10px] font-poppins tracking-[0.2em] uppercase text-[#C5A880] font-bold group-hover:text-white transition-colors duration-300">
                  <span>DISCOVER SUITE</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                </div>
              </div>

              {/* Subtle top edge premium gold light glow */}
              <div className="absolute top-0 left-0 right-0 h-[2.5px] bg-[#C5A880] transform -translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
