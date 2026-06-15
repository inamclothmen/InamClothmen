import React, { useState } from "react";
import { Star, ShieldCheck, ShoppingCart, Info, Award } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useProducts } from "../../hooks/useProducts";

export default function PremiumProductShowcase({ onAddToCart, onSelectCategory }) {
  const { products } = useProducts();
  const product = products.find((p) => p.id === "dynasty-bosky-8") || products[0];
  const [currentImgIndex, setCurrentImgIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState(null);

  React.useEffect(() => {
    if (product && !selectedColor) {
      setSelectedColor(product.colors?.[0] || { name: "Default", hex: "#CCCCCC" });
    }
  }, [product, selectedColor]);

  if (!product) {
    return (
      <section className="py-16 px-4 md:px-8 bg-white border-t border-b border-[#F0EAE1] text-center text-stone-450 font-sans font-light text-sm">
        Loading Premium Specimen...
      </section>
    );
  }

  const activeColor = selectedColor || product.colors?.[0] || { name: "Default", hex: "#CCCCCC" };
  const activeImage = product.images?.[currentImgIndex] || product.image;

  const handleAdd = () => {
    onAddToCart(product, 1, activeColor);
  };

  return (
    <section className="py-16 md:py-20 px-4 md:px-8 bg-white border-t border-b border-[#F0EAE1]" id="premium-showcase-section">
      <div className="max-w-6xl mx-auto">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-12">
          <span className="text-[10px] font-sans tracking-[0.3em] text-[#C5A880] uppercase font-bold mb-2">
            PREMIER CRAFTSMANSHIP SHOWCASE
          </span>
          <h2 className="font-sans text-2xl md:text-3.5xl text-[#1C1B19] tracking-tight font-medium">
            The Dynasty Pure Silk Bosky
          </h2>
          <div className="w-10 h-[2px] bg-[#C5A880] mt-3"></div>
        </div>

        {/* Master Showcase Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          
          {/* Thumbnails Gallery Bar - LEFT (3 Column Grid Area) */}
          <div className="lg:col-span-2 flex lg:flex-col gap-2.5 order-2 lg:order-1 overflow-x-auto lg:overflow-x-visible py-1 lg:py-0">
            {product.images?.map((img, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setCurrentImgIndex(i)}
                className={`w-18 h-24 lg:w-full lg:h-28 border transition-all cursor-pointer overflow-hidden rounded-none flex-shrink-0 relative ${
                  i === currentImgIndex ? "border-[#1C1B19] ring-1 ring-[#1C1B19]/30" : "border-[#EADFC7] hover:border-black/50"
                }`}
              >
                <img
                  src={img}
                  alt={`Thumbnail ${i + 1}`}
                  className="w-full h-full object-cover object-top"
                  referrerPolicy="no-referrer"
                />
              </button>
            ))}
          </div>

          {/* Large Image Viewpoint - CENTER (5 Column Area) */}
          <div className="lg:col-span-5 order-1 lg:order-2 bg-[#FAF9F6] border border-[#F0EAE1] overflow-hidden rounded-none relative aspect-[4/5] flex items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.img
                key={currentImgIndex}
                src={activeImage}
                alt={product.name}
                referrerPolicy="no-referrer"
                initial={{ opacity: 0.1, scale: 1.02 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.1, scale: 0.98 }}
                transition={{ duration: 0.35, ease: "easeInOut" }}
                className="w-full h-full object-cover object-top"
              />
            </AnimatePresence>

            {/* Quality Crown Tag */}
            <span className="absolute top-4 left-4 bg-[#1C1B19] text-white text-[8px] font-sans font-bold tracking-[0.25em] px-3 py-1.5 rounded-none shadow-sm flex items-center gap-1.5 uppercase select-none">
              <Award className="w-3 h-3 text-[#C5A880]" />
              <span>100% PURE SILK</span>
            </span>
          </div>

          {/* Product Specifications & Buy Panel - RIGHT (5 Column Area) */}
          <div className="lg:col-span-5 order-3 flex flex-col justify-between text-left py-2">
            <div>
              {/* Category Breadcrumb */}
              <span className="text-[9px] font-sans text-[#C5A880] tracking-widest font-black uppercase block mb-1">
                Luxe Bosky Collection
              </span>

              {/* Product Title */}
              <h3 className="font-sans text-2xl md:text-3xl text-[#1C1B19] font-medium leading-snug mb-3 select-none">
                {product.name}
              </h3>

              {/* Verified Product Rating */}
              <div className="flex items-center gap-2 mb-4">
                <div className="flex text-amber-500">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className="w-4 h-4 fill-amber-500 text-amber-500"
                    />
                  ))}
                </div>
                <span className="text-xs text-stone-500 font-sans">
                  (310 Verified Custodians)
                </span>
              </div>

              {/* Pricing Spec block */}
              <div className="flex items-baseline gap-3 mb-5 border-b border-[#F0EAE1] pb-4">
                {product.originalPrice && (
                  <span className="text-xs font-sans text-red-500 line-through">
                    Rs. {product.originalPrice.toLocaleString()}
                  </span>
                )}
                <span className="text-xl md:text-2xl font-sans font-bold text-[#1C1B19]">
                  Rs. {product.price.toLocaleString()}
                </span>
                <span className="text-[10px] bg-green-50 text-green-600 px-2 py-0.5 rounded-none font-sans font-bold border border-green-100 uppercase scale-90 ml-1">
                  11% Authentic Save
                </span>
              </div>

              {/* Editorial long description */}
              <p className="text-xs text-stone-605 font-sans font-light leading-relaxed mb-6 select-none">
                Sourced from the legendary slopes of traditional mulberry silk forests, Dynasty Bosky is hand-crafted and double-twisted according to ancient master techniques. Standard 8-Pound classification denotes its ultimate heavy-fall pedigree, producing a magnificent fluid drape that stays perfectly elegant.
              </p>

              {/* Swatch color picker block */}
              <div className="mb-6">
                <label className="text-[9px] font-sans text-[#C5A880] tracking-widest font-bold uppercase block mb-2">
                  SELECT SHALWAR TINT
                </label>
                <div className="flex items-center gap-2.5">
                  {product.colors.map((color) => (
                    <button
                      key={color.name}
                      onClick={() => setSelectedColor(color)}
                      className={`w-6 h-6 rounded-full border transition-all relative ${
                        activeColor?.name === color.name
                          ? "ring-2 ring-[#C5A880] border-white scale-110"
                          : "border-stone-200 hover:scale-105"
                      }`}
                      style={{ backgroundColor: color.hex }}
                      title={color.name}
                    >
                      {activeColor?.name === color.name && (
                        <div className="absolute inset-0.5 rounded-full border border-white opacity-40"></div>
                      )}
                    </button>
                  ))}
                  <span className="text-xs font-sans text-stone-500 ml-1">
                    {activeColor?.name}
                  </span>
                </div>
              </div>

              {/* Detailed specs list */}
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 border-t border-b border-[#FAF3E7] py-4 bg-[#FAF9F6]/40 mb-6 rounded-sm">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#C5A880]" />
                  <span className="text-[10px] font-sans text-stone-600 leading-none"><strong>Standard Cut:</strong> 4.5 Meters</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-[#C5A880]" />
                  <span className="text-[10px] font-sans text-stone-600 leading-none"><strong>Blend:</strong> 100% Pure Silk</span>
                </div>
              </div>
            </div>

            {/* CTA action buttons */}
            <div className="flex flex-col sm:flex-row gap-3 w-full" id="showcase-cta-actions">
              <button
                onClick={handleAdd}
                className="flex-1 py-4 bg-[#1C1B19] text-white hover:bg-[#C5A880] text-xs font-sans font-bold tracking-[0.25em] uppercase rounded-none transition-all duration-300 shadow-lg flex items-center justify-center gap-3.5 group cursor-pointer"
                id="showcase-add-to-cart"
              >
                <ShoppingCart className="w-4 h-4 transition-transform group-hover:scale-110" />
                <span>ADD SPECIMEN TO BAG</span>
              </button>

              <button
                onClick={() => onSelectCategory && onSelectCategory("about")}
                className="flex-1 py-4 px-6 border-2 border-[#1C1B19] text-[#1C1B19] hover:bg-[#1C1B19] hover:text-white text-xs font-sans font-bold tracking-[0.25em] uppercase rounded-none transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer font-bold"
                id="showcase-our-story-btn"
              >
                <span>OUR STORY</span>
              </button>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
