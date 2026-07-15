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
        let collection = await getCollectionByHandle("home-page");
        
        // Fallback to frontpage if home-page handle is empty or not found
        if (!collection || !collection.products || collection.products.length === 0) {
          collection = await getCollectionByHandle("frontpage");
        }

        // Fetch new arrivals to inject into the grid
        const newArrivals = await getCollectionByHandle("new-arrivals");
        const newArrivalsProduct = await getProductByHandle("new-arrivals");

        if (collection && collection.products) {
          let items = collection.products.slice(0, 6).reverse();
          
          items = items.map(product => {
            // Replace 'Unstitched' card with 'New Arrivals'
            if (product.handle === "unstitched" || product.name === "Unstitched" || product.category === "unstitched") {
              if (newArrivals) {
                return {
                  ...product,
                  name: newArrivals.title || "New Arrivals",
                  handle: "new-arrivals", // Use exact handle from Navbar
                  category: "LATEST",
                  image: newArrivalsProduct?.image || newArrivals.image || product.image,
                  description: newArrivals.description || "Discover the latest premium additions to our collection.",
                };
              } else {
                // Fallback if newArrivals fetching failed
                return {
                  ...product,
                  name: "New Arrivals",
                  handle: "new-arrivals",
                  category: "LATEST",
                  description: "Discover the latest premium additions to our collection.",
                };
              }
            }
            // Ensure All Season Fabrics links correctly
            if (product.name === "All Season Fabrics") {
              return {
                ...product,
                handle: "all-season-fabrics",
              };
            }
            return product;
          });

          setHomeProducts(items);
        } else {
          setHomeProducts([]);
        }
      } catch (err) {      } finally {
        setLoading(false);
      }
    };
    fetchHomeProducts();
  }, []);



  return (
    <section
      ref={containerRef}
      className="py-14 md:py-16 px-4 md:px-8 bg-[#FAF9F6] border-b border-stone-200 font-poppins"
      id="homepage-category-showcase-grid"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Heading */}
        <div className="flex flex-col items-center text-center mb-12">
          <span className="text-[10px] font-poppins tracking-[0.3em] text-[#C5A880] uppercase font-bold mb-2">
            PREMIER COLLECTIONS
          </span>
          <h2 className="font-poppins text-3xl md:text-4xl text-[#1C1B19] tracking-tight font-medium uppercase">
            Shop by Collections
          </h2>
          <div className="w-12 h-[2px] bg-[#C5A880] mt-3"></div>
          <p className="text-stone-500 text-xs font-sans font-light max-w-md mt-4 leading-relaxed">
            Select an elite collection below to view our hand-selected catalog
            of original unstitched fabrics, premium suiting, and spiritual wear.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-20 w-full">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#C5A880]"></div>
          </div>
        ) : homeProducts.length === 0 ? (
          <div className="text-center py-20 text-stone-500 italic w-full">
            No showcase collections found.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* 6-Card Category Grid */}
            {homeProducts.map((product, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 1.0, delay: idx * 0.12, ease: [0.23, 1, 0.32, 1] }}
                whileHover={{
                  y: -6,
                  boxShadow: "0 20px 40px rgba(28,27,25,0.08)",
                  transition: { duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }
                }}
                onClick={() => {
                  onSelectCategory && onSelectCategory(product.handle);
                }}
                className="group relative cursor-pointer overflow-hidden aspect-[4/5] bg-stone-100 shadow-[0_4px_20px_rgba(28,27,25,0.02)] border border-stone-200/40 rounded-2xl transition-colors duration-400 ease-out"
                id={`category-card-${product.handle}-${idx}`}
              >
                {/* Image with premium hover zoom and brightness effect */}
                <div className="absolute inset-0 w-full h-full overflow-hidden">
                  <motion.img
                    src={product.image || "https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?q=80&w=600&auto=format&fit=crop"}
                    alt={product.name}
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
                    className="w-full h-full object-cover object-center"
                  />
                  {/* Advanced Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-950/95 via-stone-900/40 to-transparent opacity-80 group-hover:opacity-90 transition-opacity duration-500 pointer-events-none" />
                </div>

                {/* White Typography Content */}
                <div className="absolute inset-x-0 bottom-0 p-6 md:p-8 z-10 flex flex-col justify-end h-full">
                  <span className="text-[9px] font-poppins tracking-[0.25em] text-[#C5A880] font-bold uppercase mb-1.5 block">
                    {product.category !== "uncategorized" ? product.category : "PREMIUM"}
                  </span>
                  <h3 className="font-poppins text-xl sm:text-2xl text-white font-medium mb-1.5 leading-tight group-hover:text-[#FAF3E7] transition-colors duration-300">
                    {product.name}
                  </h3>
                  <p className="text-stone-300 font-sans font-light text-xs leading-relaxed transform transition-transform duration-300 max-w-xs line-clamp-2">
                    {product.description || "Explore our premium selection."}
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
        )}
      </div>
    </section>
  );
}
