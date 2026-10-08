import React, { useEffect } from "react";
import SEO from "../SEO";
import HomeHeroSection from "./HomeHeroSection";
import BestCollectionBanners from "./BestCollectionBanners";
import BestSellerSection from "./BestSellerSection";
import ShopByCollectionSection from "./ShopByCollectionSection";
const TrustedBrandsSection = React.lazy(() => import("./TrustedBrandsSection"));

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

        {/* Section 2: Best Collection Banners (Shopify Metaobjects) */}
        <BestCollectionBanners onSelectCategory={onSelectCategory} />

        {/* Section 3: Instagram Sell (formerly Best Sellers) */}
        <BestSellerSection
          wishlist={wishlist}
          onAddToCart={onAddToCart}
          onBuyNow={onBuyNow}
          onToggleWishlist={onToggleWishlist}
          onProductClick={onProductClick}
          onSelectCategory={onSelectCategory}
        />

        {/* Section 4: Shop By Collection (Metaobjects Powered) */}
        <ShopByCollectionSection onSelectCategory={onSelectCategory} />

        {/* Trusted Fabric Partners Section (Directly Above Footer) */}
        <React.Suspense fallback={<div className="h-40"></div>}>
          <TrustedBrandsSection />
        </React.Suspense>
      </div>
    </div>
  );
}
