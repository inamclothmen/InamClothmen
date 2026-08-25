import React, { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { getCollectionByHandle } from "../../services/collections";
import { getProductByHandle } from "../../services/products";

export default function CategoryShowcaseGrid({ onSelectCategory }) {
  const containerRef = useRef(null);
  const [homeProducts, setHomeProducts] = useState([]);
  const [loading, setLoading] = useState(true);



  useEffect(() => {
    const fetchHomeProducts = async () => {
      try {
        setLoading(true);
        let collection = await getCollectionByHandle("frontpage");
        
        // Fallback to home-page if frontpage is empty
        if (!collection || !collection.products || collection.products.length === 0) {
          collection = await getCollectionByHandle("home-page");
        }

        if (collection && collection.products) {
          let items = collection.products.slice(0, 6);
          
          items = items.map(product => {
            const rawDesc = (product.description || "").trim();
            const rawTitle = (product.name || "").trim();
            
            // 1. Extract target collection slug from description URL if present
            let targetSlug = "";
            const collectionMatch = rawDesc.match(/\/collection\/([a-zA-Z0-9_-]+)/i);
            if (collectionMatch && collectionMatch[1]) {
              targetSlug = collectionMatch[1].toLowerCase();
            } else if (rawDesc.startsWith("/")) {
              targetSlug = rawDesc.replace(/^\/+/, "").replace(/^collection\//, "").toLowerCase();
            } else if (rawTitle.toLowerCase().includes("white") || product.handle?.includes("white")) {
              targetSlug = "white-collection";
            } else if (rawTitle.toLowerCase().includes("all season") || product.handle?.includes("all-season")) {
              targetSlug = "all-season-fabrics";
            } else if (rawTitle.toLowerCase().includes("boutique") || product.handle?.includes("boutique")) {
              targetSlug = "boutique-work";
            } else if (rawTitle.toLowerCase().includes("arrival") || product.handle?.includes("new-arrivals")) {
              targetSlug = "new-arrivals";
            } else if (rawTitle.toLowerCase().includes("ihram") || product.handle?.includes("ihram")) {
              targetSlug = "ihrams";
            } else {
              targetSlug = product.handle || "all";
            }

            // Clean title formatting (e.g., 'White_Collection' -> 'White Collection')
            const cleanTitle = rawTitle.replace(/_/g, " ") || "Collection";

            // Clean luxury description caption for UI presentation
            let displayDesc = rawDesc;
            if (!displayDesc || displayDesc.startsWith("/") || displayDesc.includes("/collection/")) {
              const fallbackDescriptions = {
                "white-collection": "Signature luxury fabrics in pristine whites and soft ivory tones.",
                "boutique-work": "Exclusive boutique pieces crafted with bespoke intricate detailing.",
                "new-arrivals": "Discover the latest seasonal additions to our premium collection.",
                "all-season-fabrics": "Versatile all-weather fabrics engineered for effortless year-round comfort.",
                "ihrams": "Pure breathable sacred wear tailored for spiritual pilgrimage journeys.",
                "plain-boski": "Traditional Boski spun silk with a signature drape and timeless lustre.",
                "cotton-plain": "Breathable, lightweight, and exceptionally soft luxury plain cotton.",
              };
              displayDesc = fallbackDescriptions[targetSlug] || "Explore our exclusive handcrafted luxury menswear collection.";
            }

            return {
              ...product,
              name: cleanTitle,
              targetHandle: targetSlug,
              displayDesc: displayDesc,
            };
          });

          setHomeProducts(items);
        } else {
          setHomeProducts([]);
        }
      } catch (err) {      } finally {
        setLoading(false);
      }
    };
    fetchHomeProducts();
  }, []);

  return (
    <section
      ref={containerRef}
      className="py-10 md:py-12 px-4 md:px-6 bg-[#FAF9F6] border-b border-stone-200 font-poppins"
      id="homepage-category-showcase-grid"
    >
      <div className="max-w-5xl mx-auto">
        {/* Section Heading */}
        <div className="flex flex-col items-center text-center mb-8 md:mb-10">
          <span className="text-[9.5px] font-poppins tracking-[0.25em] text-[#C5A880] uppercase font-bold mb-1.5">
            PREMIER COLLECTIONS
          </span>
          <h2 className="font-poppins text-2xl md:text-3xl text-[#1C1B19] tracking-tight font-medium uppercase">
            Shop by Collections
          </h2>
          <div className="w-10 h-[2px] bg-[#C5A880] mt-2.5"></div>
          <p className="text-stone-500 text-[11px] md:text-xs font-sans font-light max-w-md mt-3 leading-relaxed">
            Select an elite collection below to view our hand-selected catalog
            of original unstitched fabrics, premium suiting, and spiritual wear.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-16 w-full">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#C5A880]"></div>
          </div>
        ) : homeProducts.length === 0 ? (
          <div className="text-center py-16 text-stone-500 italic w-full text-xs">
            No showcase collections found.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
            {/* Category Grid */}
            {homeProducts.map((product, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.8, delay: idx * 0.1, ease: [0.23, 1, 0.32, 1] }}
                whileHover={{
                  y: -4,
                  boxShadow: "0 16px 32px rgba(28,27,25,0.08)",
                  transition: { duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }
                }}
                onClick={() => {
                  const target = product.targetHandle || product.handle;
                  if (onSelectCategory) {
                    onSelectCategory(target);
                  }
                }}
                className="group relative cursor-pointer overflow-hidden aspect-[4/4.7] bg-stone-100 shadow-[0_4px_16px_rgba(28,27,25,0.02)] border border-stone-200/40 rounded-xl transition-colors duration-300 ease-out"
                id={`category-card-${product.targetHandle || product.handle}-${idx}`}
              >
                {/* Image with premium hover zoom and brightness effect */}
                <div className="absolute inset-0 w-full h-full overflow-hidden">
                  <motion.img
                    src={product.image || "https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?q=80&w=600&auto=format&fit=crop"}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    initial={{ scale: 1.08 }}
                    whileInView={{ scale: 1 }}
                    whileHover={{ scale: 1.03, filter: "brightness(1.03)" }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{
                      scale: { duration: 0.8, delay: idx * 0.1, ease: [0.23, 1, 0.32, 1] },
                      filter: { duration: 0.3, ease: [0.25, 0.1, 0.25, 1] },
                      default: { duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }
                    }}
                    style={{ willChange: "transform, filter" }}
                    className="w-full h-full object-cover object-center"
                  />
                  {/* Advanced Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-950/95 via-stone-900/35 to-transparent opacity-80 group-hover:opacity-90 transition-opacity duration-400 pointer-events-none" />
                </div>

                {/* White Typography Content */}
                <div className="absolute inset-x-0 bottom-0 p-5 md:p-6 z-10 flex flex-col justify-end h-full">
                  <span className="text-[8.5px] font-poppins tracking-[0.22em] text-[#C5A880] font-bold uppercase mb-1 block">
                    {product.category !== "uncategorized" ? product.category : "PREMIUM"}
                  </span>
                  <h3 className="font-poppins text-lg sm:text-xl text-white font-medium mb-1 leading-tight group-hover:text-[#FAF3E7] transition-colors duration-300">
                    {product.name}
                  </h3>
                  <p className="text-stone-300 font-sans font-light text-[11px] sm:text-xs leading-relaxed transform transition-transform duration-300 max-w-xs line-clamp-2">
                    {product.displayDesc || "Explore our premium selection."}
                  </p>

                  {/* Micro Action Button */}
                  <div className="mt-3.5 flex items-center gap-1.5 text-[9px] font-poppins tracking-[0.2em] uppercase text-[#C5A880] font-bold group-hover:text-white transition-colors duration-300">
                    <span>DISCOVER SUITE</span>
                    <ArrowRight className="w-3 h-3 transition-transform duration-300 group-hover:translate-x-1" />
                  </div>
                </div>

                {/* Subtle top edge premium gold light glow */}
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-[#C5A880] transform -translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
