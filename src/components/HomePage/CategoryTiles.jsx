import React from "react";
import { ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";

export default function CategoryTiles({ onSelectCategory }) {
  const tiles = [
    {
      id: "sale",
      categoryTarget: "sale-discount",
      image: "https://images.unsplash.com/photo-1617137968427-85924c800a22?q=80&w=600&auto=format&fit=crop",
      isSale: true,
      title: "ON SALE",
      count: "93",
      subtitle: "UPTO 40% OFF",
      cols: "md:col-span-1 md:row-span-2"
    },
    {
      id: "washwear",
      categoryTarget: "plain-wash-wear",
      image: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?q=80&w=600&auto=format&fit=crop",
      title: "Summer Wash & Wear Fabrics",
      count: "27",
      subtitle: "Luxury feel & fall",
      cols: "md:col-span-1 md:row-span-1"
    },
    {
      id: "cotton",
      categoryTarget: "plain-cotton",
      image: "/images/narkins_luxury_fabric_1781159784701.png",
      title: "Summer Cotton Fabrics",
      count: "41",
      subtitle: "Where fine fabric meets timeless class",
      cols: "md:col-span-1 md:row-span-1"
    },
    {
      id: "stitched",
      categoryTarget: "stitched",
      image: "/images/banners/Boutique_Work_result.webp",
      title: "Stitched Collection",
      count: "63",
      subtitle: "Kurta Pajama, Shalwar & Waistcoats",
      cols: "md:col-span-1 md:row-span-1"
    },
    {
      id: "sandals",
      categoryTarget: "sandals",
      image: "/images/narkins_peshawari_sandals_1781159767355.png",
      title: "Sandals",
      count: "27",
      subtitle: "Classics Redefined",
      cols: "md:col-span-1 md:row-span-1"
    },
    {
      id: "koofi",
      categoryTarget: "koofi",
      image: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=600&auto=format&fit=crop",
      title: "Koofis",
      count: "7",
      subtitle: "Made with Premium Fabrics",
      cols: "md:col-span-1 md:row-span-1"
    }
  ];

  return (
    <section className="py-16 md:py-20 px-4 md:px-8 bg-[#FAF9F6]" id="category-tiles-board">
      <div className="max-w-7xl mx-auto">
        
        {/* Section Title Header */}
        <div className="flex flex-col items-center text-center mb-10 md:mb-12">
          <span className="text-[10px] font-sans tracking-[0.3em] text-[#C5A880] uppercase font-bold mb-2">
            SELECT BY HERITAGE TYPE
          </span>
          <h2 className="font-sans text-3xl md:text-4xl text-[#1C1B19] tracking-tight font-medium">
            Explore Heritage Categories
          </h2>
          <div className="w-12 h-[2px] bg-[#C5A880] mt-3"></div>
        </div>

        {/* 6-Card Category Grid Board matching exact layout proportions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[280px] md:auto-rows-[250px]">
          {tiles.map((tile, idx) => (
            <motion.button
              key={tile.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 1.0, delay: idx * 0.12, ease: [0.23, 1, 0.32, 1] }}
              whileHover={{
                y: -4,
                boxShadow: "0 15px 35px rgba(28,27,25,0.08)",
                transition: { duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }
              }}
              onClick={() => {
                onSelectCategory(tile.categoryTarget);
              }}
              className={`group relative overflow-hidden rounded-none text-left cursor-pointer border border-[#F0EAE1]/80 shadow-none transition-colors duration-400 hover:border-[#1C1B19] ${tile.cols}`}
              id={`category-tile-btn-${tile.id}`}
            >
              {/* Cover Photo */}
              <div className="absolute inset-0 z-0 overflow-hidden">
                <motion.img
                  src={tile.image}
                  alt={tile.title}
                  referrerPolicy="no-referrer"
                  initial={{ scale: 1.1 }}
                  whileInView={{ scale: 1 }}
                  whileHover={{ scale: 1.03, filter: "brightness(1.03)" }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{
                    scale: { duration: 1.0, delay: idx * 0.12, ease: [0.23, 1, 0.32, 1] },
                    filter: { duration: 0.4, ease: [0.25, 0.1, 0.25, 1] },
                    default: { duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }
                  }}
                  style={{ willChange: "transform, filter" }}
                  className="w-full h-full object-cover object-top"
                />
                {/* Subtle dark gradient overlay so text reads perfectly */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent transition-opacity duration-300 group-hover:via-black/55 pointer-events-none"></div>
              </div>

              {/* Text Layout Inside Tile Overlay */}
              <div className="absolute inset-0 z-10 p-5 md:p-6 flex flex-col justify-end h-full">
                {tile.isSale ? (
                  <div className="flex flex-col items-start">
                    <div className="font-sans font-black text-3xl md:text-4xl text-[#F97316] uppercase leading-none select-none">
                      {tile.title} <span className="text-[18px] font-bold align-super bg-[#1C1B19]/50 text-[#C5A880] px-1.5 py-0.5 rounded-sm select-none">{tile.count}</span>
                    </div>
                    <div className="text-white font-sans tracking-widest text-xs font-semibold mt-1.5">
                      {tile.subtitle}
                    </div>
                  </div>
                ) : (
                  <div>
                    <h3 className="font-sans text-lg md:text-xl text-white font-medium mb-1 group-hover:text-[#EADFC7] transition-colors leading-tight">
                      {tile.title} <span className="text-[11px] font-sans font-bold align-super bg-[#C5A880]/30 text-[#C5A880] px-1 rounded-sm">{tile.count}</span>
                    </h3>
                    <p className="text-[11px] text-[#DDD2BE] font-sans font-light opacity-90 group-hover:opacity-100 transition-opacity">
                      {tile.subtitle}
                    </p>
                  </div>
                )}

                {/* Arrow up right hover feedback */}
                <div className="mt-4 flex items-center gap-1.5 text-[10px] font-sans tracking-widest text-[#C5A880] uppercase group-hover:text-white transition-colors">
                  <span>View Suite</span>
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </div>

              {/* Elegant golden side borders on hover */}
              <span className="absolute top-0 right-0 w-[3px] h-0 bg-[#C5A880] transition-all duration-300 group-hover:h-full pointer-events-none"></span>
              <span className="absolute bottom-0 left-0 w-0 h-[3px] bg-[#C5A880] transition-all duration-300 group-hover:w-full pointer-events-none"></span>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}
