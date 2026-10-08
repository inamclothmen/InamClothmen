import React, { useState, useMemo, useCallback } from "react";
import { Product } from "../types";
import { Filter, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
// @ts-ignore
import ProductCard from "./Cards/ProductCard";
const ProductCardAny = ProductCard as any;
import FilterDrawer from "./FilterDrawer";
import FAQSection from "./FAQSection";
import { useCollections } from "../hooks/useCollections";
import SEO from "./SEO";
import { useCollectionImagesStore } from "../store/useCollectionImagesStore";
import { useNavigationStore } from "../store/useNavigationStore";
import { CatalogSkeleton } from "./Skeletons";
import { trackViewItemList } from "../services/analytics";

interface CatalogProps {
  onProductClick: (product: Product) => void;
  onAddToCart: (
    product: Product,
    quantity: number,
    color?: { name: string; hex: string },
  ) => void;
  onBuyNow?: (
    product: Product,
    quantity: number,
    color?: { name: string; hex: string },
  ) => void;
  onToggleWishlist: (productId: string) => void;
  wishlist: string[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  searchTerm: string;
  onSearchChange: (phrase: string) => void;
}

export default function Catalog({
  onProductClick,
  onAddToCart,
  onBuyNow,
  onToggleWishlist,
  wishlist,
  selectedCategory,
  onSelectCategory,
  searchTerm,
  onSearchChange,
}: CatalogProps) {
  const { collection, loading, error } = useCollections(selectedCategory);

  React.useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [selectedCategory]);

  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    fabricType: [],
    colors: [],
    priceRanges: [],
    sorting: "featured",
  });

  const [productColorOverride, setProductColorOverride] = useState<
    Record<string, { name: string; hex: string }>
  >({});

  // DYNAMIC FILTER EXTRACTION
  const availableColors = useMemo(() => {
    if (!collection?.products) return [];
    const colorSet = new Set<string>();
    collection.products.forEach((p) => {
      p.colors?.forEach((c) => colorSet.add(c.name));
    });
    return Array.from(colorSet);
  }, [collection]);

  const availableFabrics = useMemo(() => {
    if (!collection?.products) return [];
    const fabricSet = new Set<string>();
    collection.products.forEach((p) => {
      if (p.fabric && p.fabric !== "Unspecified") {
        fabricSet.add(p.fabric);
      }
    });
    return Array.from(fabricSet).sort();
  }, [collection]);

  const availablePriceRanges = useMemo(() => {
    if (!collection?.products) return [];
    const ranges = new Set<string>();
    collection.products.forEach((p) => {
      if (p.price >= 400 && p.price <= 1000) ranges.add("₹400 - ₹1000");
      if (p.price > 1000 && p.price <= 2000) ranges.add("₹1000 - ₹2000");
      if (p.price > 2000 && p.price <= 3000) ranges.add("₹2000 - ₹3000");
      if (p.price > 3000) ranges.add("₹3000+");
    });
    const order = ["₹400 - ₹1000", "₹1000 - ₹2000", "₹2000 - ₹3000", "₹3000+"];
    return Array.from(ranges).sort(
      (a, b) => order.indexOf(a) - order.indexOf(b),
    );
  }, [collection]);

  // 1. ADDITIVE FILTER & SEARCH LOGIC
  const filteredProducts = useMemo(() => {
    if (!collection || !collection.products) return [];

    return collection.products.filter((product) => {
      // 1. Price Range
      let priceMatch = filters.priceRanges.length === 0;
      if (!priceMatch) {
        if (
          filters.priceRanges.includes("₹400 - ₹1000") &&
          product.price >= 400 &&
          product.price <= 1000
        )
          priceMatch = true;
        if (
          filters.priceRanges.includes("₹1000 - ₹2000") &&
          product.price > 1000 &&
          product.price <= 2000
        )
          priceMatch = true;
        if (
          filters.priceRanges.includes("₹2000 - ₹3000") &&
          product.price > 2000 &&
          product.price <= 3000
        )
          priceMatch = true;
        if (filters.priceRanges.includes("₹3000+") && product.price > 3000)
          priceMatch = true;
      }

      // 2. Fabric Match
      const f_fabric =
        filters.fabricType.length === 0 ||
        filters.fabricType.includes(product.fabric);

      // 3. Color Match
      let colorMatch = filters.colors.length === 0;
      if (!colorMatch && product.colors) {
        colorMatch = product.colors.some((c) =>
          filters.colors.includes(c.name),
        );
      }

      const keyword = searchTerm.toLowerCase().trim();
      const searchMatch =
        !keyword ||
        (product.name && product.name.toLowerCase().includes(keyword)) ||
        (product.category &&
          product.category.toLowerCase().includes(keyword)) ||
        (product.subcategory &&
          product.subcategory.toLowerCase().includes(keyword)) ||
        (product.tags &&
          product.tags.some((t) => t.toLowerCase().includes(keyword))) ||
        (product.description &&
          product.description.toLowerCase().includes(keyword));

      return priceMatch && f_fabric && colorMatch && searchMatch;
    });
  }, [collection, filters, searchTerm]);

  // 2. SORT PRODUCTS DYNAMICALLY
  const sortedAndFilteredProducts = useMemo(() => {
    const list = [...filteredProducts];
    if (filters.sorting === "price-asc") {
      list.sort((a, b) => a.price - b.price);
    } else if (filters.sorting === "price-desc") {
      list.sort((a, b) => b.price - a.price);
    } else if (filters.sorting === "latest") {
      list.sort((a, b) => (a.isNew === b.isNew ? 0 : a.isNew ? -1 : 1));
    } else {
      list.sort((a, b) => {
        if (a.isBestSeller && !b.isBestSeller) return -1;
        if (!a.isBestSeller && b.isBestSeller) return 1;
        return 0;
      });
    }
    return list;
  }, [filteredProducts, filters.sorting]);

  const removeFilter = (group: string, value: string) => {
    setFilters((prev) => ({
      ...prev,
      // @ts-ignore
      [group]: prev[group].filter((item) => item !== value),
    }));
  };

  const clearAllFilters = () => {
    setFilters({
      fabricType: [],
      colors: [],
      priceRanges: [],
      sorting: "featured",
    });
  };

  const activeFilterCount =
    filters.fabricType.length +
    filters.colors.length +
    filters.priceRanges.length;

  const getSelectedColor = (product: Product) => {
    return (
      productColorOverride[product.id] ||
      (product.colors && product.colors[0]) || { name: "Default", hex: "#000" }
    );
  };

  const handleColorPick = useCallback((prodId: string, color: any) => {
    setProductColorOverride((prev) => ({
      ...prev,
      [prodId]: color,
    }));
  }, []);

  const handleProductClickWrapped = useCallback((p: Product) => {
    onProductClick({
      ...p,
      _collectionHandle:
        selectedCategory !== "all" ? selectedCategory : p._collectionHandle,
    });
  }, [onProductClick, selectedCategory]);

  const activeCatHandle = selectedCategory === "all-season-fabric" ? "all-season-fabrics" : selectedCategory;
  const isInstagramSell =
    selectedCategory === "instagram-sell" ||
    selectedCategory === "instagramsell" ||
    activeCatHandle === "instagram-sell" ||
    activeCatHandle === "instagramsell";

  const { getCollectionByHandle } = useCollectionImagesStore();
  const shopifyImage = getCollectionByHandle(activeCatHandle)?.imageUrl;

  const currentHero = {
    title: isInstagramSell ? "Instagram Sell" : (collection?.title || "Collection"),
    desc: collection?.description || "",
    image:
      collection?.image ||
      shopifyImage ||
      "/images/narkins_hero_cotton_1781159750545.png",
  };

  const { tree } = useNavigationStore();

  React.useEffect(() => {
    if (collection && collection.products && collection.products.length > 0) {
      trackViewItemList(collection.title || selectedCategory, collection.products);
    }
  }, [collection, selectedCategory]);

  if (loading) {
    return <CatalogSkeleton />;
  }
  if (error) {
    return (
      <div className="py-24 text-center text-lg text-red-500">
        Failed to load collection: {error}
      </div>
    );
  }

  return (
    <div
      className="flex flex-col w-full relative overflow-x-hidden"
      id={`collection-page-${selectedCategory}`}
    >
      <SEO 
        title={currentHero.title}
        description={currentHero.desc}
        image={currentHero.image}
        url={`/collections/${activeCatHandle}`}
        type="website"
        collection={collection}
      />
      {/* 1. HERO BANNER */}
      {!isInstagramSell && !(searchTerm && searchTerm.trim() !== "") && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
          className="relative w-full h-[260px] sm:h-[280px] md:h-[320px] lg:h-[500px] xl:h-[600px] bg-[#1C1B19] overflow-hidden select-none flex items-center"
        >
          {/* Background Image with Premium Apple/Nike Entrance */}
          <div className="absolute inset-0 z-0 overflow-hidden isolation-isolate pointer-events-none">
            <motion.img
              key={currentHero.image}
              src={currentHero.image}
              alt={currentHero.title}
              initial={{ scale: 1.1, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{
                duration: 1.2,
                ease: [0.23, 1, 0.32, 1],
              }}
              style={{ willChange: "transform, opacity" }}
              className="w-full h-full object-cover object-[70%_center]"
            />

            {/* Soft Luxury Overlay */}
            {selectedCategory !== "sale-discount" && (
              <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-black/5 to-black/10 pointer-events-none"></div>
            )}
          </div>

          {/* Content Staggered Reveal on Page Load */}
          {selectedCategory !== "sale-discount" && (
            <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 text-center text-white w-full flex flex-col items-center pointer-events-auto">
              {/* Breadcrumbs */}
              <motion.span
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.8,
                  delay: 0.3,
                  ease: [0.23, 1, 0.32, 1],
                }}
                className="text-[10px] md:text-xs font-poppins tracking-[0.3em] text-[black] font-black uppercase mb-3 block"
              >
                CURATED SELECTION
              </motion.span>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.8,
                  delay: 0.4,
                  ease: [0.23, 1, 0.32, 1],
                }}
                className="font-poppins text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-medium tracking-tight mb-5 text-white drop-shadow-lg"
              >
                {currentHero.title}
              </motion.h1>

              <motion.div
                initial={{ scaleX: 0, opacity: 0 }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={{
                  duration: 0.8,
                  delay: 0.5,
                  ease: [0.23, 1, 0.32, 1],
                }}
                className="w-16 h-[2px] bg-[#C5A880] mb-5 origin-center shadow-[0_0_10px_#C5A880]"
              ></motion.div>
            </div>
          )}
        </motion.div>
      )}

      <section
        className={`px-4 md:px-6 bg-white ${isInstagramSell ? "pt-4 md:pt-6 pb-6 md:pb-12 border-t-0" : "py-6 md:py-12 border-t border-[#F5EFE6]"}`}
        id="inam-shop-section"
      >
        <div className="max-w-6xl mx-auto">
          {/* Header & Filter Trigger */}
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-8 border-b border-[#F0EAE1] pb-6">
            <div>
              {searchTerm && searchTerm.trim() !== "" ? (
                <div className="pt-2 md:pt-4">
                  <h3 className="font-poppins text-sm md:text-base text-stone-500 tracking-wider uppercase">
                    Search Results For
                  </h3>
                  <p className="font-poppins text-3xl md:text-4xl font-medium text-[#1C1B19] mt-2 tracking-tight">
                    "{searchTerm}"
                  </p>
                </div>
              ) : (
                <>
                  <span className="text-[0.65rem] font-poppins tracking-[0.25em] text-[#C5A880] font-bold uppercase block mb-1">
                    CURATED SELECTIONS
                  </span>
                  <h2 className="font-poppins text-2xl md:text-3xl text-[#1C1B19] font-medium tracking-tight">
                    {currentHero.title}
                  </h2>
                </>
              )}
              <p className="text-xs text-[#8A847A] font-sans font-light mt-3">
                Showing {sortedAndFilteredProducts.length} premium selections
              </p>
            </div>

            <button
              onClick={() => setShowFilters(true)}
              className="hidden md:flex px-6 py-3 rounded-none border border-[#1C1B19] text-[#1C1B19] bg-white hover:bg-[#1C1B19] hover:text-white text-xs font-poppins font-bold tracking-widest uppercase items-center gap-3 transition-colors cursor-pointer"
            >
              <Filter className="w-4 h-4" />
              <span>Show Filters</span>
            </button>
          </div>

          {/* ACTIVE FILTER CHIPS */}
          <AnimatePresence>
            {activeFilterCount > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                animate={{ opacity: 1, height: "auto", marginBottom: 32 }}
                exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                className="flex flex-wrap items-center gap-2 overflow-hidden"
              >
                <span className="text-[10px] font-poppins tracking-[0.1em] text-stone-400 font-medium uppercase mr-2">
                  Active Constraints:
                </span>

                {filters.fabricType.map((f) => (
                  <motion.div
                    key={`fab-${f}`}
                    layout
                    className="flex items-center gap-1.5 bg-[#FAF9F6] border border-[#EADFC7] px-3 py-1.5 rounded-full"
                  >
                    <span className="text-[11px] font-poppins text-stone-700 font-medium">
                      {f}
                    </span>
                    <button
                      onClick={() => removeFilter("fabricType", f)}
                      className="hover:text-black text-stone-400 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </motion.div>
                ))}

                {filters.colors.map((c) => (
                  <motion.div
                    key={`col-${c}`}
                    layout
                    className="flex items-center gap-1.5 bg-[#FAF9F6] border border-[#EADFC7] px-3 py-1.5 rounded-full"
                  >
                    <span className="text-[11px] font-poppins text-stone-700 font-medium">
                      {c}
                    </span>
                    <button
                      onClick={() => removeFilter("colors", c)}
                      className="hover:text-black text-stone-400 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </motion.div>
                ))}

                {filters.priceRanges.map((pr) => (
                  <motion.div
                    key={`pr-${pr}`}
                    layout
                    className="flex items-center gap-1.5 bg-[#FAF9F6] border border-[#EADFC7] px-3 py-1.5 rounded-full"
                  >
                    <span className="text-[11px] font-poppins text-stone-700 font-medium">
                      {pr}
                    </span>
                    <button
                      onClick={() => removeFilter("priceRanges", pr)}
                      className="hover:text-black text-stone-400 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </motion.div>
                ))}

                <button
                  onClick={clearAllFilters}
                  className="text-[10px] font-poppins tracking-[0.1em] text-black font-bold uppercase underline ml-2 hover:text-[#C5A880] transition-colors cursor-pointer"
                >
                  Clear All
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Mobile-only full-width SHOW FILTERS button */}
          <button
            onClick={() => setShowFilters(true)}
            className="md:hidden w-full flex items-center justify-center gap-2.5 h-12 mb-5 bg-[#111111] text-white text-[11px] font-poppins font-bold tracking-[0.2em] uppercase cursor-pointer active:opacity-80 transition-opacity"
          >
            <Filter className="w-3.5 h-3.5" />
            <span>SHOW FILTERS{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}</span>
          </button>

          {/* PRODUCT GRID */}

          {sortedAndFilteredProducts.length === 0 ? (
            <div className="w-full text-center py-24 bg-gradient-to-b from-[#FAF9F6] to-white rounded-2xl border border-stone-200 px-6 shadow-sm">
              <div className="w-16 h-16 bg-stone-50 rounded-full flex items-center justify-center mx-auto mb-5 shadow-inner border border-stone-100">
                <Filter className="w-7 h-7 text-[#C5A880] stroke-[1.5]" />
              </div>
              <h3 className="font-poppins text-2xl font-medium text-[#111111]">
                No products found in this collection.
              </h3>
              <p className="text-[14.5px] text-[#666666] font-sans mt-3 max-w-md mx-auto leading-relaxed">
                We are currently preparing exclusive, premium additions for this
                collection. Please adjust your additive filters or explore other
                categories.
              </p>
              <button
                onClick={() => {
                  onSearchChange("");
                  onSelectCategory("all");
                }}
                className="mt-8 px-6 py-3 bg-black text-white font-sans text-[13px] font-semibold tracking-wider rounded-full hover:bg-[#C5A880] transition-colors duration-300 cursor-pointer"
              >
                Clear Constraints
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-2.5 gap-y-4 md:gap-x-4 md:gap-y-6">
              {sortedAndFilteredProducts.map((product, index) => {
                const currentSelColor = getSelectedColor(product);
                const isWishlisted =
                  wishlist.includes(product.id) ||
                  wishlist.includes(product.handle);

                return (
                  <ProductCardAny
                    key={product.id}
                    product={product}
                    isWishlisted={isWishlisted}
                    selectedColor={currentSelColor}
                    priority={index < 4}
                    onColorPick={handleColorPick}
                    onProductClick={handleProductClickWrapped}
                    onAddToCart={onAddToCart}
                    onBuyNow={onBuyNow}
                    onToggleWishlist={onToggleWishlist}
                  />
                );
              })}
            </div>
          )}

          {/* COLLECTION DESCRIPTION */}
          {currentHero.desc && currentHero.desc.trim() !== "" && selectedCategory !== "sale-discount" && (
            <div className="mt-16 pt-10 border-t border-[#F0EAE1] max-w-4xl mx-auto text-center">
              <h3 className="font-poppins text-xl font-bold text-[#1C1B19] mb-4">
                About {currentHero.title}
              </h3>
              <p className="text-sm font-sans text-[#666666] leading-relaxed">
                {currentHero.desc}
              </p>
            </div>
          )}

          {/* RELATED COLLECTIONS */}
          {(() => {
            if (!tree || selectedCategory === "all") return null;
            const activeCat = selectedCategory === "all-season-fabric" ? "all-season-fabrics" : selectedCategory;
            
            // Find current collection in the tree to determine its parent
            let parentCategory = null;
            let siblings = [];
            
            // Extract all flat items
            const allUnstitched = tree.unstitched?.columns?.flatMap(c => c.items) || [];
            const allStitched = tree.stitched?.columns?.flatMap(c => c.items) || [];
            const allTopNav = tree.topNav || [];

            // Add the parent roots themselves in case we are viewing "stitched" or "unstitched" directly
            const roots = [
              { id: 'unstitched', label: 'Unstitched' },
              { id: 'stitched', label: 'Stitched' }
            ];

            if (activeCat === 'unstitched') {
              parentCategory = 'unstitched';
              siblings = allUnstitched;
            } else if (activeCat === 'stitched') {
              parentCategory = 'stitched';
              siblings = allStitched;
            } else if (allUnstitched.some(item => item.id === activeCat)) {
              parentCategory = 'unstitched';
              siblings = allUnstitched;
            } else if (allStitched.some(item => item.id === activeCat)) {
              parentCategory = 'stitched';
              siblings = allStitched;
            } else if (allTopNav.some(item => item.id === activeCat)) {
              // Top Nav has no "related" sibling groups to show usually, per instructions only Unstitched/Stitched have related sections
              return null;
            } else {
              return null; // Not part of stitched/unstitched
            }

            const displayItems = siblings.filter(item => item.id !== activeCat);

            if (displayItems.length === 0) return null;

            const sectionTitle = parentCategory === 'stitched'
              ? "Related Stitched Collections"
              : "Related Unstitched Collections";

            return (
              <div className="mt-16 pt-10 border-t border-[#F0EAE1] max-w-6xl mx-auto text-center">
                <span className="text-[10px] font-poppins tracking-[0.25em] text-[#C5A880] font-bold uppercase block mb-2">
                  EXPLORE MORE
                </span>
                <h3 className="font-poppins text-xl md:text-2xl font-bold text-[#1C1B19] mb-6">
                  {sectionTitle}
                </h3>
                <div
                  className={`grid gap-4 ${
                    displayItems.length === 1
                      ? "grid-cols-1 max-w-sm mx-auto"
                      : parentCategory === 'stitched'
                        ? "grid-cols-1 sm:grid-cols-3"
                        : "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
                  }`}
                >
                  {displayItems.map((item) => {
                    // Fetch full collection details from store if we need image/desc, but tree only has label/id.
                    // Wait, tree only has label/id. I need image and description for Related Collections. 
                    // Let's modify the map inside Related Collections to use the raw collection data? 
                    // No, `tree` from navigationStore doesn't expose raw description and image on `items`. 
                    // I need to update navigationStore to return `image` and `description` as well!
                    // Let me fallback to label and use placeholder desc for now, I'll update navigationService next.
                    return (
                      <button
                        key={item.id}
                        onClick={() =>
                          onSelectCategory && onSelectCategory(item.id)
                        }
                        className="group p-6 bg-stone-50 border border-stone-200/80 rounded-xl hover:border-[#C5A880] hover:shadow-lg transition-all duration-300 text-left cursor-pointer flex flex-col justify-between"
                      >
                        <div>
                          {item.image && (
                            <div className="w-full h-32 mb-4 overflow-hidden rounded-md bg-stone-200">
                              <img src={item.image} alt={item.label} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                            </div>
                          )}
                          <h4 className="font-poppins text-base font-bold text-stone-800 group-hover:text-[#C5A880] transition-colors mb-1">
                            {item.label}
                          </h4>
                          <p className="font-sans text-xs text-stone-500 line-clamp-2">
                            {item.description ? item.description.split(" ").slice(0, 5).join(" ") + "..." : "Explore this curated premium collection."}
                          </p>
                        </div>
                        <span className="mt-4 text-[11px] font-poppins font-semibold text-[#C5A880] flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                          Explore Collection &rarr;
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </div>
      </section>

      {/* FILTER DRAWER INTEGRATION */}
      <FilterDrawer
        isOpen={showFilters}
        onClose={() => setShowFilters(false)}
        filters={filters}
        setFilters={setFilters}
        productCount={filteredProducts.length}
        availableFabrics={availableFabrics}
        availableColors={availableColors}
        availablePriceRanges={availablePriceRanges}
      />

      {/* GLOBAL FAQ INTEGRATION */}
      <FAQSection selectedCategory={selectedCategory} />
    </div>
  );
}
