import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ShoppingCart, Heart, Plus, Minus, Star, ShieldCheck, HelpCircle } from "lucide-react";
import { getCollectionByHandle } from "../../services/collections";
import { useProducts } from "../../hooks/useProducts";

export default function FeaturedProduct({ onAddToCart, onToggleWishlist, wishlist = [] }) {
  const { products: fallbackProducts } = useProducts();
  const [featuredProduct, setFeaturedProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentImgIndex, setCurrentImgIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [zoomStyle, setZoomStyle] = useState({ transformOrigin: "center" });

  useEffect(() => {
    let isMounted = true;
    const fetchFeatured = async () => {
      try {
        setLoading(true);
        const coll = await getCollectionByHandle("home-page-first-products");
        if (coll && coll.products && coll.products.length > 0) {
          if (isMounted) {
            setFeaturedProduct(coll.products[0]);
          }
        } else if (fallbackProducts && fallbackProducts.length > 0) {
          if (isMounted) {
            setFeaturedProduct(fallbackProducts[0]);
          }
        }
      } catch (e) {
        if (isMounted && fallbackProducts && fallbackProducts.length > 0) {
          setFeaturedProduct(fallbackProducts[0]);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchFeatured();
    return () => {
      isMounted = false;
    };
  }, [fallbackProducts]);

  const product = featuredProduct || fallbackProducts?.[0];

  // Update selectedColor when product is loaded
  useEffect(() => {
    if (product) {
      setCurrentImgIndex(0);
      setSelectedColor(product.colors?.[0] || { name: "Default", hex: "#CCCCCC" });
    }
  }, [product]);

  if (!product) {
    return (
      <section className="py-24 px-4 md:px-8 bg-white border-b border-stone-200 text-center text-stone-450 font-sans font-light text-sm">
        Loading Featured Specimen...
      </section>
    );
  }

  const activeColor = selectedColor || product.colors?.[0] || { name: "Default", hex: "#CCCCCC" };
  const isWishlisted = wishlist.includes(product.id);
  const activeImage = product.images?.[currentImgIndex] || product.image;

  // Handle quantity modification with safe bounding
  const adjustQuantity = (amount) => {
    setQuantity((prev) => Math.max(1, Math.min(10, prev + amount)));
  };

  const handleAddToCart = () => {
    if (onAddToCart) {
      onAddToCart(product, quantity, activeColor);
    }
  };

  const handleToggleWishlist = () => {
    if (onToggleWishlist) {
      onToggleWishlist(product.id);
    }
  };

  // Magnifying hover zoom effect on main visual frame
  const handleMouseMove = (e) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomStyle({
      transformOrigin: `${x}% ${y}%`,
      transform: "scale(1.15)"
    });
  };

  const handleMouseLeave = () => {
    setZoomStyle({
      transformOrigin: "center",
      transform: "scale(1)"
    });
  };

  return (
    <motion.section 
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10%" }}
      transition={{ duration: 0.7, ease: "easeOut" }}
      className="py-14 md:py-18 px-4 md:px-8 bg-white border-b border-stone-200 font-poppins" 
      id="homepage-featured-product"
    >
      <div className="max-w-7xl mx-auto">
        
        {/* Section Title Heading */}
        <div className="flex flex-col items-center text-center mb-12">
          <span className="text-[10px] font-poppins tracking-[0.35em] text-[#C5A880] uppercase font-bold mb-2 block">
            FEATURED SPECIMEN
          </span>
          <h2 className="font-poppins text-3xl sm:text-4xl md:text-[2.5rem] text-[#1C1B19] tracking-tight font-medium uppercase leading-tight">
            Signature Artifact of the Season
          </h2>
          <div className="w-16 h-[2px] bg-[#C5A880] mt-3.5"></div>
        </div>

        {/* Multi-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          
          {/* LEFT SIDE: Image Gallery & Vertical Thumbnails (6 Columns ~50%) */}
          <div className="lg:col-span-6 flex flex-col md:flex-row gap-4 w-full items-start justify-center">
            
            {/* Vertical thumbnails on desktop, horizontal on mobile */}
            <div className="flex row md:flex-col gap-3 order-2 md:order-1 overflow-x-auto md:overflow-y-auto no-scrollbar py-1 md:py-0 select-none shrink-0">
              {product.images?.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setCurrentImgIndex(i)}
                  className={`w-14 h-[72px] md:w-20 md:h-26 border flex-shrink-0 transition-all duration-300 relative overflow-hidden rounded-lg cursor-pointer outline-none ${
                    i === currentImgIndex
                      ? "border-[#C5A880] ring-1 ring-[#C5A880] shadow-md"
                      : "border-stone-200 hover:border-stone-400"
                  }`}
                >
                  <img
                    src={img}
                    alt={`Product angle ${i + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                  {i === currentImgIndex && (
                    <div className="absolute inset-0 bg-[#C5A880]/5" />
                  )}
                </button>
              ))}
            </div>

            {/* Main Visual Display Window (~15-20% smaller max-width) */}
            <div className="w-full max-w-[420px] lg:max-w-[390px] xl:max-w-[430px] order-1 md:order-2 mx-auto">
              <div className="p-1.5 bg-white border border-[#DDD2BE]/50 shadow-[0_12px_35px_rgba(28,27,25,0.04)] rounded-2xl">
                <div 
                  className="relative aspect-[3/4] bg-stone-50 overflow-hidden rounded-xl select-none cursor-zoom-in"
                  onMouseMove={handleMouseMove}
                  onMouseLeave={handleMouseLeave}
                >
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={currentImgIndex}
                      src={activeImage}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      style={{
                        transformOrigin: zoomStyle.transformOrigin,
                        transform: zoomStyle.transform || "scale(1)"
                      }}
                      initial={{ opacity: 0, scale: 1.02 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                      className="w-full h-full object-cover object-top transition-transform duration-100 ease-out"
                    />
                  </AnimatePresence>

                  {/* Prestige badge tag */}
                  <div className="absolute top-3.5 left-3.5 bg-[#1C1B19] text-white text-[8.5px] font-poppins tracking-[0.25em] px-3.5 py-1.5 uppercase font-semibold shadow-md rounded-sm border-l-2 border-[#C5A880]">
                    100% SUPREME GIZA
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* RIGHT SIDE: Interactive Configuration Specs & Pricing (6 Columns) */}
          <div className="lg:col-span-6 flex flex-col justify-start h-full text-left">
            <div>
              {/* Collection breadcrumb */}
              <span className="text-[10px] font-poppins text-[#C5A880] tracking-[0.3em] font-semibold uppercase block mb-3">
                Unstitched Egyptian Heritage
              </span>

              {/* Title & Star Count */}
              <h3 className="font-poppins text-3xl md:text-3.5xl text-[#1C1B19] font-medium leading-tight mb-3 tracking-tight">
                {product.name}
              </h3>

              {product.reviewsCount > 0 && (
                <div className="flex items-center gap-2 mb-6">
                  <div className="flex text-amber-500">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <span className="text-xs text-stone-500 font-poppins tracking-wider font-medium">
                    {product.rating} / 5.0 ({product.reviewsCount} verified reviews)
                  </span>
                </div>
              )}

              {/* Cost Specifications Box - Redesigned as a Premium Card */}
              <div className="bg-[#FAF9F6] border border-stone-200/60 rounded-xl p-4.5 flex items-center justify-between mb-6 shadow-[inset_0_1px_2px_rgba(0,0,0,0.01)]">
                <div className="flex flex-col items-start">
                  <span className="text-[9px] font-poppins text-stone-400 tracking-wider uppercase mb-0.5">
                    Premium Price
                  </span>
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-2.5xl font-poppins font-semibold text-[#1C1B19]">
                      Rs. {product.price.toLocaleString()}
                    </span>
                    {product.originalPrice && (
                      <span className="text-xs font-poppins text-stone-400 line-through">
                        Rs. {product.originalPrice.toLocaleString()}
                      </span>
                    )}
                  </div>
                </div>
                {product.originalPrice && (
                  <span className="text-[9.5px] bg-[#C5A880]/10 text-[#a3804d] border border-[#C5A880]/20 px-2.5 py-1 font-poppins font-bold uppercase tracking-wider rounded-md">
                    SAVE {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%
                  </span>
                )}
              </div>

              {/* Description Editorial */}
              <div 
                className="text-[#555047] font-sans font-light text-sm leading-relaxed mb-6 shopify-html-content space-y-2 [&>ul]:list-disc [&>ul]:pl-5 [&>ol]:list-decimal [&>ol]:pl-5 [&>p]:mb-2 [&>a]:text-[#C5A880] [&>a]:underline [&>strong]:font-bold"
                dangerouslySetInnerHTML={{ __html: product.longDescription || product.description }}
              />

              {/* Swatch color selection */}
              {product.colors && product.colors.length > 0 && (
                <div className="mb-6">
                  <span className="text-[10px] font-poppins text-[#C5A880] tracking-[0.2em] font-semibold uppercase block mb-3">
                    SELECT FABRIC TINT: <span className="text-stone-900 font-bold">{activeColor?.name}</span>
                  </span>
                  <div className="flex items-center gap-3">
                    {product.colors.map((color) => {
                      const isSelected = activeColor?.name === color.name;
                      return (
                        <button
                          key={color.name}
                          onClick={() => setSelectedColor(color)}
                          className={`w-8 h-8 rounded-full border transition-all duration-300 relative ${
                            isSelected
                              ? "ring-2 ring-[#C5A880] border-white scale-110 shadow-md"
                              : "border-stone-200 hover:scale-105"
                          }`}
                          style={{ backgroundColor: color.hex }}
                          title={color.name}
                        >
                          {isSelected && (
                            <div className="absolute inset-0.5 rounded-full border border-white opacity-40 shadow-inner" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Premium attributes indicators */}
              <div className="grid grid-cols-2 gap-4 border-t border-b border-stone-100 py-4 mb-8 bg-stone-50/50 px-4 rounded-xl select-none">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#C5A880]" />
                  <span className="text-xs font-poppins text-stone-600">Standard 4.5m Cut</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <HelpCircle className="w-4 h-4 text-[#C5A880]" />
                  <span className="text-xs font-poppins text-stone-600">Breathable Summer Weave</span>
                </div>
              </div>
            </div>

            {/* Interactive Buying Options: Quantity & Cart/Wishlist row */}
            <div className="flex flex-col sm:flex-row items-stretch gap-4 w-full" id="featured-buy-actions">
              
              {/* Premium Quantity Selector */}
              <div className="flex items-center justify-between border border-stone-200 rounded-full py-2.5 px-5 sm:w-32 flex-shrink-0 select-none bg-[#FAF9F6]">
                <button
                  type="button"
                  onClick={() => adjustQuantity(-1)}
                  disabled={quantity <= 1}
                  className="w-5 h-5 hover:text-black flex items-center justify-center text-stone-400 disabled:opacity-35 cursor-pointer outline-none transition-colors"
                >
                  <Minus className="w-3.5 h-3.5 stroke-[2.5]" />
                </button>
                <span className="font-poppins font-bold text-sm text-stone-850">{quantity}</span>
                <button
                  type="button"
                  onClick={() => adjustQuantity(1)}
                  disabled={quantity >= 10}
                  className="w-5 h-5 hover:text-black flex items-center justify-center text-stone-400 disabled:opacity-35 cursor-pointer outline-none transition-colors"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                </button>
              </div>

              {/* Master Add-To-Cart Button with Premium Liquid Fill Animation */}
              <button
                onClick={handleAddToCart}
                className="group/btn btn-liquid btn-liquid-white flex-1 py-4 bg-[#1C1B19] text-white rounded-full font-poppins text-xs font-bold tracking-[0.25em] flex items-center justify-center gap-2 cursor-pointer shadow-xl outline-none"
              >
                <ShoppingCart className="w-4 h-4 relative z-10 transition-colors duration-500 group-hover/btn:text-[#1C1B19]" />
                <span className="relative z-10 transition-colors duration-500 group-hover/btn:text-[#1C1B19]">ADD TO CART</span>
              </button>

              {/* Wishlist Button */}
              <button
                onClick={handleToggleWishlist}
                className={`w-14 items-center justify-center rounded-full border hidden sm:flex cursor-pointer transition-all duration-300 outline-none ${
                  isWishlisted
                    ? "bg-[#1C1B19] border-transparent text-[#C5A880] shadow-md"
                    : "border-stone-200 text-stone-600 bg-white hover:border-[#1C1B19] hover:text-[#1C1B19]"
                }`}
                title={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
              >
                <Heart className={`w-[18px] h-[18px] transition-transform duration-300 active:scale-90 ${isWishlisted ? "fill-current scale-110" : ""}`} />
              </button>
            </div>

            {/* Mobile-only secondary floating actions layout compatibility */}
            <button
              onClick={handleToggleWishlist}
              className={`w-full py-3 mt-3.5 border rounded-full font-poppins text-[9px] font-bold tracking-[0.2em] sm:hidden flex items-center justify-center gap-2 outline-none transition-all duration-300 ${
                isWishlisted
                  ? "bg-stone-100 border-transparent text-[#1C1B19]"
                  : "border-stone-200 text-stone-700 hover:border-black"
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${isWishlisted ? "fill-red-500 text-red-500" : ""}`} />
              <span>{isWishlisted ? "WISHED IN COLLECTION" : "ADD TO WISHLIST"}</span>
            </button>

          </div>

        </div>

      </div>
    </motion.section>
  );
}
