import React, { useEffect } from "react";
import SEO from "../SEO";
import HomeHeroSection from "./HomeHeroSection";
import CategoryShowcaseGrid from "./CategoryShowcaseGrid";
import FeaturedProduct from "./FeaturedProduct";
import BestSellerSection from "./BestSellerSection";
import StyleInMotionSection from "./StyleInMotionSection";
import TrustedBrandsSection from "./TrustedBrandsSection";

export default function HomePage({
  selectedCategory,
  onSelectCategory,
  searchTerm,
  onSearchChange,
  wishlist,
  onProductClick,
  onAddToCart,
  onBuyNow,
  onToggleWishlist,
  onOpenWizard,
}) {
  // Whenever Selected Category shifts, let's scroll smoothly back to the top of home containment segment
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [selectedCategory]);

  // HomePage now strictly serves standard front-page content

  return (
    <div className="flex flex-col w-full" id="homepage-content-coordinator">
      <SEO 
        title="INAM Cloth Mens" 
        description="Shop Premium Mens Clothing and Unstitched Fabric from Inam Cloth Men. Luxury fabrics with nationwide delivery."
        url="/"
        type="website"
      />
      <div className="w-full flex flex-col" id="homepage-main-slices">
        {/* Section 1: Hero Campaign Banners Board */}
        <HomeHeroSection onSelectCategory={onSelectCategory} />

        {/* Section 2: Category Showcase Grid */}
        <CategoryShowcaseGrid onSelectCategory={onSelectCategory} />

        <BestSellerSection
          wishlist={wishlist}
          onAddToCart={onAddToCart}
          onBuyNow={onBuyNow}
          onToggleWishlist={onToggleWishlist}
          onProductClick={onProductClick}
        />

        <FeaturedProduct
          onAddToCart={onAddToCart}
          onToggleWishlist={onToggleWishlist}
          wishlist={wishlist}
        />

        {/* Style In Motion Video Showcase Section */}
        <StyleInMotionSection />

        {/* Trusted Fabric Partners Section (Directly Above Footer) */}
        <TrustedBrandsSection />
      </div>
    </div>
  );
}
