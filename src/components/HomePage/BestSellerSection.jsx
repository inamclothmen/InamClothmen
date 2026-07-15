import React, { useState, useEffect, useRef } from "react";
import ProductCard from "../Cards/ProductCard";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { getCollectionByHandle } from "../../services/collections";
import { FALLBACK_STITCHED_PRODUCTS } from "../../services/products";

export default function BestSellerSection({
  wishlist,
  onAddToCart,
  onBuyNow,
  onToggleWishlist,
  onProductClick
}) {
  const [activeTab, setActiveTab] = useState("All Season Fabrics");
  const carouselRef = useRef(null);

  // Reset scroll position on tab change
  useEffect(() => {
    if (carouselRef.current) {
      carouselRef.current.scrollTo({ left: 0, behavior: "smooth" });
    }
  }, [activeTab]);

  // Maintain local selected colors overrides for each card swatch pick
  const [colorOverrides, setColorOverrides] = useState({});
  const [loading, setLoading] = useState(true);
  const [collectionsData, setCollectionsData] = useState({
    allSeason: [],
    unstitched: [],
    stitched: [],
    ihrams: []
  });

  const TABS = ["All Season Fabrics", "Unstitched", "Stitched", "Ihrams"];

  useEffect(() => {
    const fetchCollections = async () => {
      setLoading(true);
      try {
        // Fetch All Season Fabrics
        const allSeasonColl = await getCollectionByHandle("all-season-fabrics");
        const allSeason = allSeasonColl?.products?.slice(0, 5) || [];

        // Fetch Ihrams
        const ihramsColl = await getCollectionByHandle("ihrams");
        const ihrams = ihramsColl?.products?.slice(0, 5) || [];

        // Fetch Stitched: ONLY from Kurta Pajama, Kurta Shalwar, Waistcoat collections
        const stitchedHandles = ["kurta-pajama", "kurta-shalwar", "waistcoat"];
        const stitchedPromises = stitchedHandles.map(handle => getCollectionByHandle(handle, 10));
        const stitchedResults = await Promise.all(stitchedPromises);

        const rawStitched = [];
        stitchedResults.forEach(coll => {
          if (coll && coll.products && coll.products.length > 0) {
            rawStitched.push(...coll.products);
          }
        });

        // Prevent duplicate products from appearing
        const seenStitchedIds = new Set();
        let stitched = rawStitched.filter(p => {
          if (!p || !p.id || seenStitchedIds.has(p.id)) return false;
          seenStitchedIds.add(p.id);
          return true;
        });

        if (stitched.length === 0) {
          stitched = FALLBACK_STITCHED_PRODUCTS.filter(
            p =>
              p &&
              (stitchedHandles.includes(p.subcategory) ||
                (p.tags &&
                  p.tags.some(t =>
                    stitchedHandles.some(h => t.toLowerCase().includes(h))
                  ))) &&
              !seenStitchedIds.has(p.id)
          ).filter(p => {
            if (seenStitchedIds.has(p.id)) return false;
            seenStitchedIds.add(p.id);
            return true;
          });
        }

        // Fetch Unstitched: 1 from each of 6 specific collections
        const unstitchedHandles = [
          "cotton-plain",
          "cotton-embroidered",
          "plain-boski",
          "boski-embroidered",
          "plain-wash-wear",
          "embroidered-wash-wear"
        ];
        
        const unstitchedPromises = unstitchedHandles.map(handle => getCollectionByHandle(handle, 1));
        const unstitchedResults = await Promise.all(unstitchedPromises);
        
        const unstitched = [];
        unstitchedResults.forEach(coll => {
          if (coll && coll.products && coll.products.length > 0) {
            unstitched.push(coll.products[0]);
          }
        });

        setCollectionsData({
          allSeason,
          unstitched,
          stitched,
          ihrams
        });
      } catch (err) {      } finally {
        setLoading(false);
      }
    };
    fetchCollections();
  }, []);

  // Filter products by category tab
  const filteredProducts = activeTab === "All Season Fabrics" 
    ? collectionsData.allSeason
    : activeTab === "Unstitched"
    ? collectionsData.unstitched
    : activeTab === "Stitched"
    ? collectionsData.stitched
    : activeTab === "Ihrams"
    ? collectionsData.ihrams
    : [];

  // Smooth scroll logic for the horizontal carousel
  const scroll = (direction) => {
    if (carouselRef.current) {
      const cardWidth = 320; // estimate of a single card width + gap
      const scrollAmount = direction === "left" ? -cardWidth * 2 : cardWidth * 2;
      carouselRef.current.scrollBy({
        left: scrollAmount,
        behavior: "smooth"
      });
    }
  };

  return (
    <section className="py-14 md:py-16 px-4 md:px-8 bg-[#FAF9F6]" id="homepage-bestsellers-area">
      <div className="max-w-7xl mx-auto">
        
        {/* Section Heading Titles & Scroll buttons */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between mb-8 pb-4 border-b border-stone-200">
          <div>
            <span className="text-[10px] font-poppins tracking-[0.3em] text-[#C5A880] uppercase font-bold mb-2 block">
              PRESTIGE CROWN FAVORITES
            </span>
            <h2 className="font-poppins text-3xl md:text-4xl text-[#1C1B19] tracking-tight font-medium uppercase">
              Best Sellers
            </h2>
          </div>

          {/* Slider Navigation Buttons (Top-Right) */}
          <div className="flex items-center gap-3 mt-4 sm:mt-0 select-none">
            <button
              onClick={() => scroll("left")}
              className="w-10 h-10 md:w-12 md:h-12 rounded-full border border-stone-200 hover:border-[#1C1B19] flex items-center justify-center text-stone-700 hover:text-[#1C1B19] bg-white shadow-sm hover:shadow-md transition-all duration-300 transform hover:scale-105 active:scale-95 cursor-pointer outline-none"
              title="Scroll left"
              id="slider-nav-left"
            >
              <ChevronLeft className="w-5 h-5 stroke-[1.8]" />
            </button>
            <button
              onClick={() => scroll("right")}
              className="w-10 h-10 md:w-12 md:h-12 rounded-full border border-stone-200 hover:border-[#1C1B19] flex items-center justify-center text-stone-700 hover:text-[#1C1B19] bg-white shadow-sm hover:shadow-md transition-all duration-300 transform hover:scale-105 active:scale-95 cursor-pointer outline-none"
              title="Scroll right"
              id="slider-nav-right"
            >
              <ChevronRight className="w-5 h-5 stroke-[1.8]" />
            </button>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-2 md:gap-3 mb-10 overflow-x-auto no-scrollbar py-1" id="bestseller-category-tabs">
          {TABS.map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-5 py-2.5 rounded-full text-xs font-poppins font-bold tracking-[0.2em] uppercase transition-all duration-300 cursor-pointer outline-none select-none border ${
                  isActive
                    ? "bg-[#1C1B19] text-white border-transparent shadow-md"
                    : "bg-transparent text-stone-600 hover:text-black border-stone-200 hover:border-black"
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Product Container */}
        <div className="relative w-full overflow-hidden" id="horizontal-carousel-wrapper">
          <div
            ref={carouselRef}
            className="md:flex md:gap-6 md:overflow-x-auto md:scroll-smooth md:no-scrollbar md:select-none py-4 px-1"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="grid grid-cols-2 gap-3 md:flex md:gap-6 w-full"
              >
                {filteredProducts.map((product, idx) => {
                  const isWishlisted = wishlist.includes(product.id);
                  const activeColor = colorOverrides[product.id] || product.colors?.[0];

                  return (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: idx * 0.05 }}
                      className="w-full md:flex-shrink-0 md:w-[280px] lg:w-[320px]"
                    >
                      <ProductCard
                        product={product}
                        isWishlisted={isWishlisted}
                        selectedColor={activeColor}
                        onColorPick={(prodId, color) => {
                          setColorOverrides((prev) => ({
                            ...prev,
                            [prodId]: color
                          }));
                        }}
                        onProductClick={onProductClick}
                        onAddToCart={onAddToCart}
                        onBuyNow={onBuyNow}
                        onToggleWishlist={onToggleWishlist}
                      />
                    </motion.div>
                  );
                })}
              </motion.div>
            </AnimatePresence>
            
            {filteredProducts.length === 0 && (
              <div className="w-full text-center py-12 text-stone-500 font-sans">
                No items are available in this collection at the moment.
              </div>
            )}
          </div>
        </div>

      </div>
    </section>
  );
}
