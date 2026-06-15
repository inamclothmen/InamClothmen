import React from "react";
import { ArrowUpRight } from "lucide-react";

interface CategoryGridProps {
  onSelectCategory: (category: string) => void;
}

export default function CategoryGrid({ onSelectCategory }: CategoryGridProps) {
  const categories = [
    {
      id: "cotton",
      title: "Egyptian & Giza Cotton",
      subtitle: "REFINED SUMMER WEAVES",
      desc: "Crisp, starched elegance that keeps your poise pristine under intense climates.",
      image: "/src/assets/images/narkins_luxury_fabric_1781159784701.png",
      cols: "md:col-span-2 md:row-span-1"
    },
    {
      id: "bosky",
      title: "Mulberry Silk Bosky",
      subtitle: "THE EMBRACE OF ROYALTY",
      desc: "100% genuine Chinese heavy-fall silk, radiating an ivory luster.",
      image: "https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=600&auto=format&fit=crop",
      cols: "md:col-span-1 md:row-span-2"
    },
    {
      id: "washwear",
      title: "Executive Wash & Wear",
      subtitle: "WRINKLE-RESISTANT SHIELD",
      desc: "Micro-filament suiting crafted for pristine executive posture throughout the day.",
      image: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?q=80&w=600&auto=format&fit=crop",
      cols: "md:col-span-1 md:row-span-1"
    },
    {
      id: "sandals",
      title: "Peshawari & sandals",
      subtitle: "ROYAL STRIDE",
      desc: "Hand-crafted in Peshawar using full-grain oil cowhide and sturdy structures.",
      image: "/src/assets/images/narkins_peshawari_sandals_1781159767355.png",
      cols: "md:col-span-2 md:row-span-1"
    }
  ];

  return (
    <section className="py-16 md:py-24 px-4 md:px-8 bg-[#FAF9F6]" id="aesthetic-categories-grid">
      <div className="max-w-7xl mx-auto">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-12 md:mb-16">
          <span className="text-[0.7rem] md:text-xs font-sans tracking-[0.3em] text-[#C5A880] uppercase font-bold mb-2">
            CONCURRENCE OF TRADITION & FINISH
          </span>
          <h2 className="font-sans text-3xl md:text-5xl text-[#1C1B19] tracking-tight font-medium">
            Explore Heritage Weavings
          </h2>
          <div className="w-16 h-[2.5px] bg-[#C5A880] mt-4 mb-4"></div>
          <p className="text-[#5C564E] text-xs md:text-sm font-sans max-w-lg font-light leading-relaxed">
            From the hand-woven pure silk looms of ancient mulberry forests to the high-performance anti-crease executive suiting of today's boardrooms, find the thread aligned with your status.
          </p>
        </div>

        {/* Asymmetrical Grid Board */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[300px] md:auto-rows-[320px]">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                onSelectCategory(cat.id);
              }}
              className={`group relative overflow-hidden rounded-none bg-stone-100 text-left cursor-pointer border border-[#F0EAE1]/80 shadow-none ${cat.cols}`}
              id={`category-tile-${cat.id}`}
            >
              {/* Cover Image */}
              <div className="absolute inset-0 z-0">
                <img
                  src={cat.image}
                  alt={cat.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out scale-100 group-hover:scale-108"
                />
                {/* Subtle dark filter to guarantee text overlay legibility */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent transition-opacity duration-300 group-hover:via-black/55"></div>
              </div>

              {/* Dynamic Content */}
              <div className="absolute inset-0 z-10 p-6 md:p-8 flex flex-col justify-end">
                <span className="text-[0.65rem] font-sans tracking-[0.2em] text-[#C5A880] font-bold uppercase mb-1">
                  {cat.subtitle}
                </span>

                <h3 className="font-sans text-xl md:text-2xl text-white font-medium mb-2 group-hover:text-[#EADFC7] transition-colors">
                  {cat.title}
                </h3>

                <p className="text-xs text-[#DDD2BE] line-clamp-2 max-w-sm font-sans font-light mb-4 transition-all opacity-85 group-hover:opacity-100">
                  {cat.desc}
                </p>

                <div className="flex items-center gap-2 text-xs font-sans font-bold tracking-widest text-[#C5A880] uppercase group-hover:text-white transition-colors">
                  <span>DISCOVER COLLECTION</span>
                  <div className="p-1 rounded-full bg-white/10 group-hover:bg-[#C5A880] transition-colors">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>

              {/* Decorative side accent lines */}
              <span className="absolute top-0 right-0 w-[4px] h-0 bg-[#C5A880] transition-all duration-500 group-hover:h-full"></span>
              <span className="absolute bottom-0 left-0 w-0 h-[4px] bg-[#C5A880] transition-all duration-500 group-hover:w-full"></span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
