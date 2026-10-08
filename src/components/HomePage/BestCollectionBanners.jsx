import React, { useState, useEffect } from "react";
import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import { fetchBestCollectionMetaobjects } from "../../services/collections";

// High-quality fallback items matching the Shopify admin entries in Image 1
const FALLBACK_BEST_COLLECTIONS = [
  {
    id: "fallback_armani",
    handle: "armani-embroidery",
    title: "Armani Embroidery",
    image: "https://cdn.shopify.com/s/files/1/0982/9436/6578/files/Luxury_Embroidered_Textile_Layers.png?v=1791282135",
    order: 1
  },
  {
    id: "fallback_giza",
    handle: "giza-cotton",
    title: "Giza Cotton",
    image: "https://cdn.shopify.com/s/files/1/0982/9436/6578/files/Luxurious_Pastel_Fabric_Collection.png?v=1791282135",
    order: 2
  }
];

export default function BestCollectionBanners({ onSelectCategory }) {
  const [collections, setCollections] = useState(FALLBACK_BEST_COLLECTIONS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadBestCollections() {
      try {
        const metaItems = await fetchBestCollectionMetaobjects();
        if (isMounted) {
          if (metaItems && metaItems.length > 0) {
            const combined = [...metaItems];
            FALLBACK_BEST_COLLECTIONS.forEach(fb => {
              if (!combined.some(c => c.handle === fb.handle || c.title?.toLowerCase() === fb.title?.toLowerCase() || c.order === fb.order)) {
                combined.push(fb);
              }
            });
            combined.sort((a, b) => (a.order || 99) - (b.order || 99));
            setCollections(combined);
          } else {
            setCollections(FALLBACK_BEST_COLLECTIONS);
          }
        }
      } catch (err) {
        console.warn("[BestCollectionBanners] Failed to load metaobjects:", err);
        if (isMounted) setCollections(FALLBACK_BEST_COLLECTIONS);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadBestCollections();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleCardClick = (handle) => {
    if (onSelectCategory) {
      onSelectCategory(handle || "all");
    } else {
      window.history.pushState(null, "", handle === "all" ? "/" : `/collection/${handle}`);
      window.dispatchEvent(new Event("popstate"));
      window.scrollTo(0, 0);
    }
  };

  if (!collections || collections.length === 0) {
    return null;
  }

  return (
    <section 
      className="w-full p-0 pt-[2px] sm:pt-1 md:pt-1.5 m-0 bg-[#FAF9F6]"
      id="homepage-best-collection-banners"
    >
      <div className="w-full">
        <div className="grid grid-cols-2 gap-[2px] sm:gap-1 md:gap-1.5 items-stretch w-full p-0 m-0">
          {collections.map((item, idx) => {
            // Dynamic rule: If total items is odd (e.g. 1, 3, 5) and this is the last card, span full width
            const isLastOdd = collections.length % 2 !== 0 && idx === collections.length - 1;
            const isFullWidthBanner = isLastOdd || collections.length === 1;

            return (
              <div
                key={item.id || item.handle || idx}
                onClick={() => handleCardClick(item.handle)}
                className={`group relative overflow-hidden shadow-none transition-all duration-500 cursor-pointer select-none flex flex-col justify-end bg-stone-900 ${
                  isFullWidthBanner
                    ? "col-span-2 h-[260px] sm:h-[280px] md:h-[320px] lg:h-[500px] xl:h-[600px] p-6 sm:p-10 md:p-14 lg:p-20"
                    : "col-span-1 min-h-[160px] sm:min-h-[200px] md:min-h-[260px] lg:min-h-[320px] p-3.5 sm:p-5 md:p-8"
                }`}
              >
                {/* Background Image with on-scroll ultra-smooth cinematic zoom-to-normal animation */}
                {item.image ? (
                  <motion.img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    initial={{ scale: 1.20 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 2.4, ease: [0.16, 1, 0.3, 1], delay: idx * 0.1 }}
                    className="absolute inset-0 w-full h-full object-cover object-center"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-[#2b2723] to-[#1C1B19]" />
                )}

                {/* Soft Minimal Gradient Overlay for text contrast (No heavy black shadiness) */}
                <div
                  className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none transition-opacity duration-300 group-hover:opacity-60"
                />

                {/* Card Info & Explore Button */}
                <div
                  className={`relative z-10 flex flex-col items-start justify-end ${
                    isFullWidthBanner ? "max-w-xl" : "max-w-md"
                  }`}
                >
                  <h3
                    className={`text-white font-serif font-medium tracking-tight leading-tight drop-shadow-sm ${
                      isFullWidthBanner
                        ? "text-xl sm:text-3xl md:text-4xl lg:text-5xl mb-2 sm:mb-3 md:mb-4"
                        : "text-base sm:text-2xl md:text-3xl lg:text-4xl mb-1.5 sm:mb-2 md:mb-3"
                    }`}
                  >
                    {item.title}
                  </h3>

                  {/* Explore CTA (Text Only) */}
                  <div
                    className={`inline-flex items-center gap-1.5 md:gap-2 text-white font-poppins font-medium uppercase tracking-wider transition-all duration-300 drop-shadow-md ${
                      isFullWidthBanner
                        ? "text-[11px] sm:text-xs md:text-sm tracking-[0.18em]"
                        : "text-[10px] sm:text-xs tracking-[0.15em]"
                    }`}
                  >
                    <span className="relative pb-0.5 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[1.5px] after:bg-white after:transition-all after:duration-300 group-hover:after:w-full">
                      {isFullWidthBanner ? "Explore Collection" : "Explore"}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-300 group-hover:translate-x-1.5" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
