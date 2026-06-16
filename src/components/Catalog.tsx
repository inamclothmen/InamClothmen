import React, { useState, useMemo } from "react";
import { Product } from "../types";
import { Filter } from "lucide-react";
// @ts-ignore
import ProductCard from "./Cards/ProductCard";
const ProductCardAny = ProductCard as any;
import FilterDrawer from "./FilterDrawer";
import FAQSection from "./FAQSection";
import { useCollections } from "../hooks/useCollections";
import { collectionConfig } from "../config/collectionConfig";
import { CatalogSkeleton } from "./Skeletons";

interface CatalogProps {
  onProductClick: (product: Product) => void;
  onAddToCart: (
    product: Product,
    quantity: number,
    color: { name: string; hex: string },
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
  onToggleWishlist,
  wishlist,
  selectedCategory,
  onSelectCategory,
  searchTerm,
  onSearchChange,
}: CatalogProps) {
  const { collection, loading, error } = useCollections(selectedCategory);
  
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [selectedCategory]);

  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    fabricType: [],
    style: [],
    collection: [],
    maxPrice: 30000,
    availability: [],
    sorting: "featured",
  });

  const [productColorOverride, setProductColorOverride] = useState<
    Record<string, { name: string; hex: string }>
  >({});

  // 1. ADDITIVE FILTER & SEARCH LOGIC
  const filteredProducts = useMemo(() => {
    if (!collection || !collection.products) return [];
    
    return collection.products.filter((product) => {
      // ADDITIVE DRAWER FILTERS
      const f_fabric =
        filters.fabricType.length === 0 ||
        filters.fabricType.some(
          (t) =>
            product.category && product.category.toLowerCase() ===
            t.toLowerCase().replace(" & ", ""),
        );
      const f_style =
        filters.style.length === 0 ||
        filters.style.some((s) => {
          if (s === "Plain")
            return !(product.name && product.name.toLowerCase().includes("embroidered"));
          if (s === "Embroidered")
            return product.name && product.name.toLowerCase().includes("embroidered");
          return true;
        });
      const f_collection =
        filters.collection.length === 0 ||
        filters.collection.some((c) => {
          if (c === "White Collection")
            return (
              product.colors &&
              product.colors.some((col) =>
                col.name.toLowerCase().includes("white"),
              )
            );
          if (c === "Boutique Work")
            return product.name && product.name.toLowerCase().includes("embroidered");
          if (c === "New Arrivals") return product.isNew;
          if (c === "Sale / Discount") return !!product.originalPrice;
          return true;
        });
      const f_price = product.price <= filters.maxPrice;
      const f_avail =
        filters.availability.length === 0 ||
        filters.availability.includes("In Stock");

      // Text Search
      const keyword = searchTerm.toLowerCase().trim();
      const searchMatch =
        !keyword ||
        (product.name && product.name.toLowerCase().includes(keyword)) ||
        (product.category && product.category.toLowerCase().includes(keyword));

      return (
        f_fabric &&
        f_style &&
        f_collection &&
        f_price &&
        f_avail &&
        searchMatch
      );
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

  const getSelectedColor = (product: Product) => {
    return productColorOverride[product.id] || (product.colors && product.colors[0]) || { name: "Default", hex: "#000" };
  };

  const configHero = collectionConfig[selectedCategory];

  const currentHero = {
    title: configHero?.title || collection?.title || "Collection",
    desc: configHero?.description || collection?.description || "Explore our premium menswear fabrics.",
    image: configHero?.bannerImage || collection?.image || "/src/assets/images/narkins_hero_cotton_1781159750545.png"
  };

  if (loading) {
    return <CatalogSkeleton />;
  }
  if (error) {
    return <div className="py-24 text-center text-lg text-red-500">Failed to load collection: {error}</div>;
  }

  return (
    <div
      className="flex flex-col w-full"
      id={`collection-page-${selectedCategory}`}
    >
      {/* 1. HERO BANNER */}
      {!(searchTerm && searchTerm.trim() !== "") && (
      <div className="relative w-full h-[260px] sm:h-[280px] md:h-[320px] lg:h-[500px] xl:h-[600px] bg-[#1C1B19] overflow-hidden select-none flex items-center">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <img
            src={currentHero.image}
            alt={currentHero.title}
            className="w-full h-full object-cover object-[70%_center]"
          />

          {/* Overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/25 to-black/70"></div>
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 text-center text-white w-full flex flex-col items-center">
          <span className="text-[10px] md:text-xs font-poppins tracking-[0.3em] text-[#C5A880] font-black uppercase mb-3 block">
            CURATED SELECTION
          </span>

          <h1 className="font-poppins text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-medium tracking-tight mb-5 text-white">
            {currentHero.title}
          </h1>

          <div className="w-16 h-[2px] bg-[#C5A880] mb-5"></div>
        </div>
      </div>
      )}

      <section
        className="py-12 md:py-16 px-4 md:px-8 bg-white border-t border-[#F5EFE6]"
        id="inam-shop-section"
      >
        <div className="max-w-7xl mx-auto">
          {/* Header & Filter Trigger */}
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10 border-b border-[#F0EAE1] pb-6">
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
              className="px-6 py-3 rounded-none border border-[#1C1B19] text-[#1C1B19] bg-white hover:bg-[#1C1B19] hover:text-white text-xs font-poppins font-bold tracking-widest uppercase flex items-center gap-3 transition-colors cursor-pointer"
            >
              <Filter className="w-4 h-4" />
              <span>Show Filters</span>
            </button>
          </div>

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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-10">
              {sortedAndFilteredProducts.map((product) => {
                const currentSelColor = getSelectedColor(product);
                const isWishlisted = wishlist.includes(product.id) || wishlist.includes(product.handle);

                return (
                  <ProductCardAny
                    key={product.id}
                    product={product}
                    isWishlisted={isWishlisted}
                    selectedColor={currentSelColor}
                    onColorPick={(prodId, color) => {
                      setProductColorOverride((prev) => ({
                        ...prev,
                        [prodId]: color,
                      }));
                    }}
                    onProductClick={onProductClick}
                    onAddToCart={onAddToCart}
                    onToggleWishlist={onToggleWishlist}
                  />
                );
              })}
            </div>
          )}

          {/* COLLECTION DESCRIPTION */}
          {currentHero.desc && (
            <div className="mt-16 pt-10 border-t border-[#F0EAE1] max-w-4xl mx-auto text-center">
              <h3 className="font-poppins text-xl font-bold text-[#1C1B19] mb-4">
                About {currentHero.title}
              </h3>
              <p className="text-sm font-sans text-[#666666] leading-relaxed">
                {currentHero.desc}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* FILTER DRAWER INTEGRATION */}
      <FilterDrawer
        isOpen={showFilters}
        onClose={() => setShowFilters(false)}
        filters={filters}
        setFilters={setFilters}
        productCount={filteredProducts.length}
      />

      {/* GLOBAL FAQ INTEGRATION */}
      <FAQSection />
    </div>
  );
}
