import React, { useEffect } from "react";
import HomeHeroSection from "./HomeHeroSection";
import CategoryShowcaseGrid from "./CategoryShowcaseGrid";
import FeaturedProduct from "./FeaturedProduct";
import BestSellerSection from "./BestSellerSection";
import Catalog from "../Catalog";

export default function HomePage({
  selectedCategory,
  onSelectCategory,
  searchTerm,
  onSearchChange,
  wishlist,
  onProductClick,
  onAddToCart,
  onToggleWishlist,
  onOpenWizard
}) {
  // Whenever Selected Category shifts, let's scroll smoothly back to the top of home containment segment
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [selectedCategory]);

  // HomePage now strictly serves standard front-page content

  return (
    <div className="flex flex-col w-full" id="homepage-content-coordinator">
      <div className="w-full flex flex-col" id="homepage-main-slices">
        {/* Section 1: Hero Campaign Banners Board */}
          <HomeHeroSection
            onSelectCategory={onSelectCategory}
          />

          {/* Section 2: Category Showcase Grid */}
          <CategoryShowcaseGrid
            onSelectCategory={onSelectCategory}
          />

          {/* Section 3: Featured Product Section */}
          <FeaturedProduct
            onAddToCart={onAddToCart}
            onToggleWishlist={onToggleWishlist}
            wishlist={wishlist}
          />

          {/* Section 4: Brand Best Sellers with internal category filter tabs & horizontal scrolling product carousel */}
          <BestSellerSection
            wishlist={wishlist}
            onAddToCart={onAddToCart}
            onToggleWishlist={onToggleWishlist}
            onProductClick={onProductClick}
          />
        </div>
    </div>
  );
}
