import React, { useState, useEffect } from "react";
import { fetchShopByCollectionMetaobjects } from "../../services/collections";

// Live fallback items matching exact Shopify metaobject entries
const DEFAULT_SHOP_BY_COLLECTIONS = [
  {
    id: "meta_white_collection",
    handle: "white-collection",
    title: "White Collection",
    subHeading: "Timeless whites crafted for modern elegance",
    image: "https://cdn.shopify.com/s/files/1/0982/9436/6578/files/5.png?v=1784128601",
    order: 1
  },
  {
    id: "meta_armani_embroidery",
    handle: "armani-embroidery",
    title: "Armani Embroidery",
    subHeading: "Signature Embroidery, Modern Luxury",
    image: "https://cdn.shopify.com/s/files/1/0982/9436/6578/files/Embroidered_Sage_Green_Menswear_Package.png?v=1790778745",
    order: 2
  },
  {
    id: "meta_gul_ahmed",
    handle: "gul-ahmed",
    title: "Gul Ahmed",
    subHeading: "Classic Quality, Modern Elegance",
    image: "https://cdn.shopify.com/s/files/1/0982/9436/6578/files/ChatGPTImageAug23_2026_06_05_02PM.png?v=1789919332",
    order: 3
  },
  {
    id: "meta_giza_cotton",
    handle: "giza-cotton",
    title: "Giza Collection",
    subHeading: "Soft Textures, Elegant Details",
    image: "https://cdn.shopify.com/s/files/1/0982/9436/6578/files/ChatGPT_Image_Sep_18_2026_10_13_18_PM.png?v=1789749825",
    order: 4
  },
  {
    id: "meta_riwaz",
    handle: "riwaz-embroidery",
    title: "Riwaj",
    subHeading: "Classic Roots, Modern Grace",
    image: "https://cdn.shopify.com/s/files/1/0982/9436/6578/files/A_folded_white_kurta_or_tunic_with_a_narrow_vertical_embroidered_border.png?v=1785502868",
    order: 5
  },
  {
    id: "meta_jj_caps",
    handle: "koofi-caps",
    title: "JJ Caps",
    subHeading: "Distinctive Caps, Refined Style",
    image: "https://cdn.shopify.com/s/files/1/0982/9436/6578/files/JJ91-1_12.jpg?v=1787132223",
    order: 6
  }
];

function getInitialCollections() {
  if (typeof window !== "undefined") {
    try {
      const cached = sessionStorage.getItem("cached_shop_by_collection");
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (_) {}
  }
  return DEFAULT_SHOP_BY_COLLECTIONS;
}

export default function ShopByCollectionSection({ onSelectCategory }) {
  const [collections, setCollections] = useState(getInitialCollections);

  useEffect(() => {
    let isMounted = true;
    const loadCollections = async () => {
      try {
        const metaobjectItems = await fetchShopByCollectionMetaobjects();
        if (isMounted && metaobjectItems && metaobjectItems.length > 0) {
          setCollections(metaobjectItems);
        }
      } catch (err) {
        console.warn("[ShopByCollection] Error loading metaobjects:", err);
      }
    };

    loadCollections();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleCardClick = (handle) => {
    if (onSelectCategory) {
      onSelectCategory(handle || "all");
    } else {
      window.history.pushState(null, "", handle === "all" ? "/" : `/collection/${handle}`);
      window.dispatchEvent(new Event("popstate"));
      window.scrollTo(0, 0);
    }
  };

  return (
    <section 
      className="w-full py-8 sm:py-10 md:py-14 px-3 sm:px-4 md:px-8 bg-[#FAF9F6] border-b border-stone-200 font-poppins"
      id="homepage-shop-by-collection"
    >
      <div className="max-w-7xl mx-auto">
        
        {/* Section Header */}
        <div className="flex items-center justify-between gap-4 mb-4 sm:mb-6 md:mb-8 pb-3 md:pb-4 border-b border-stone-200">
          <h2 className="font-poppins text-xl sm:text-2xl md:text-3xl lg:text-4xl text-[#1C1B19] tracking-tight font-medium">
            Shop By Collection
          </h2>
        </div>

        {/* 
          Grid Showcase Layout:
          - Laptop / Desktop: 3 items in a row (grid-cols-3)
          - Mobile / Tablet: 2 items in a row (grid-cols-2)
          - Zero Border Radius (rounded-none)
          - No first load animation
        */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 sm:gap-3 md:gap-4 lg:gap-5 w-full">
          {collections.map((item) => (
            <div
              key={item.id || item.handle}
              onClick={() => handleCardClick(item.handle)}
              className="group relative w-full aspect-[4/5] overflow-hidden rounded-none cursor-pointer bg-stone-100 select-none shadow-xs hover:shadow-lg transition-shadow duration-300"
            >
              {/* Background Image (No border radius, smooth hover zoom) */}
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  className="w-full h-full object-cover object-top rounded-none transition-transform duration-700 ease-out group-hover:scale-105"
                />
              ) : (
                <div className="w-full h-full bg-[#E8E4DC] flex items-center justify-center p-4 text-center text-stone-500 font-poppins text-sm rounded-none">
                  {item.title}
                </div>
              )}

              {/* Gradient Overlay for high text contrast */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent pointer-events-none transition-opacity duration-300 group-hover:opacity-90 rounded-none" />

              {/* Bottom Centered Text: Title with Hover Underline & Subtitle */}
              <div className="absolute bottom-0 inset-x-0 p-3 sm:p-4 md:p-6 flex flex-col items-center justify-end text-center z-10 pointer-events-none">
                <h3 className="text-white font-poppins font-semibold text-xs sm:text-base md:text-lg lg:text-xl tracking-tight leading-tight drop-shadow-md">
                  <span className="relative inline-block pb-0.5 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[1.5px] after:bg-white after:transition-all after:duration-300 group-hover:after:w-full">
                    {item.title}
                  </span>
                </h3>

                {item.subHeading && (
                  <p className="text-white/85 font-poppins font-normal text-[10px] sm:text-xs md:text-sm mt-1 sm:mt-1.5 leading-snug drop-shadow-sm max-w-xs line-clamp-2">
                    {item.subHeading}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
