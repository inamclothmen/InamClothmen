import React, { useState, useEffect, useRef } from "react";
import ProductCard from "../Cards/ProductCard";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import { getCollectionByHandle } from "../../services/collections";

export default function BestSellerSection({
  wishlist,
  onAddToCart,
  onBuyNow,
  onToggleWishlist,
  onProductClick,
  onSelectCategory
}) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [colorOverrides, setColorOverrides] = useState({});
  const carouselRef = useRef(null);

  useEffect(() => {
    let isMounted = true;
    const fetchInstagramSellProducts = async () => {
      setLoading(true);
      try {
        const coll = await getCollectionByHandle("instagram-sell", 50);
        if (isMounted) {
          if (coll && coll.products && coll.products.length > 0) {
            setProducts(coll.products);
          } else {
            // Fallback to all products or cotton if collection is empty
            const fallback = await getCollectionByHandle("cotton-plain", 20);
            setProducts(fallback?.products || []);
          }
        }
      } catch (err) {
        console.warn("[InstagramSell] Failed to load collection products:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchInstagramSellProducts();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleViewAll = () => {
    if (onSelectCategory) {
      onSelectCategory("instagramsell");
    } else {
      window.history.pushState(null, "", "/instagramsell");
      window.dispatchEvent(new Event("popstate"));
      window.scrollTo(0, 0);
    }
  };

  // Smooth scroll logic for the horizontal carousel
  const scroll = (direction) => {
    if (carouselRef.current) {
      const cardWidth = 300;
      const scrollAmount = direction === "left" ? -cardWidth * 2 : cardWidth * 2;
      carouselRef.current.scrollBy({
        left: scrollAmount,
        behavior: "smooth"
      });
    }
  };

  return (
    <section className="pt-3 md:pt-4 pb-10 md:pb-14 px-4 md:px-8 bg-[#FAF9F6] border-b border-stone-200" id="homepage-instagram-sell-area">
      <div className="max-w-7xl mx-auto">
        
        {/* Section Heading & View All (Left) + Carousel Controls (Right) */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8 pb-4 border-b border-stone-200">
          <div className="flex items-center gap-4 md:gap-6 flex-wrap">
            <h2 className="font-poppins text-2xl md:text-3xl lg:text-4xl text-[#1C1B19] tracking-tight font-medium">
              Instagram Sell
            </h2>
            <button
              onClick={handleViewAll}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-stone-300 hover:border-black bg-white hover:bg-[#1C1B19] text-[#1C1B19] hover:text-white transition-all duration-300 font-poppins text-xs font-medium tracking-wide cursor-pointer group shadow-xs hover:shadow-md"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          </div>

          {/* Slider Navigation Buttons (Top-Right, Hidden on Mobile) */}
          <div className="hidden sm:flex items-center gap-2.5 select-none">
            <button
              onClick={() => scroll("left")}
              className="w-10 h-10 md:w-11 md:h-11 rounded-full border border-stone-200 hover:border-[#1C1B19] flex items-center justify-center text-stone-700 hover:text-[#1C1B19] bg-white shadow-xs hover:shadow-md transition-all duration-300 transform hover:scale-105 active:scale-95 cursor-pointer outline-none"
              title="Scroll left"
              id="slider-nav-left"
            >
              <ChevronLeft className="w-5 h-5 stroke-[1.8]" />
            </button>
            <button
              onClick={() => scroll("right")}
              className="w-10 h-10 md:w-11 md:h-11 rounded-full border border-stone-200 hover:border-[#1C1B19] flex items-center justify-center text-stone-700 hover:text-[#1C1B19] bg-white shadow-xs hover:shadow-md transition-all duration-300 transform hover:scale-105 active:scale-95 cursor-pointer outline-none"
              title="Scroll right"
              id="slider-nav-right"
            >
              <ChevronRight className="w-5 h-5 stroke-[1.8]" />
            </button>
          </div>
        </div>

        {/* Product Carousel Container */}
        <div className="relative w-full overflow-hidden" id="horizontal-carousel-wrapper">
          <div
            ref={carouselRef}
            className="flex gap-4 md:gap-6 overflow-x-auto scroll-smooth no-scrollbar py-2 px-1 select-none"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {loading ? (
              [1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="w-[240px] sm:w-[260px] md:w-[280px] h-[380px] md:h-[420px] rounded-2xl bg-stone-200/70 animate-pulse shrink-0"
                />
              ))
            ) : products.length === 0 ? (
              <div className="w-full text-center py-12 text-stone-500 font-sans">
                No items available in Instagram Sell at the moment.
              </div>
            ) : (
              products.map((product, idx) => {
                const isWishlisted = wishlist.includes(product.id);
                const activeColor = colorOverrides[product.id] || product.colors?.[0];

                return (
                  <div
                    key={product.id || idx}
                    className="w-[240px] sm:w-[260px] md:w-[280px] shrink-0"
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
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>
    </section>
  );
}
