import { useState, useEffect } from "react";
import { getCollectionByHandle } from "../services/collections";
import { getCollectionHandle } from "../lib/collectionMap";
import { getAllProducts, FALLBACK_STITCHED_PRODUCTS } from "../services/products";

export const useCollections = (categoryKey) => {
  const [collection, setCollection] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCollection = async () => {
      try {
        setLoading(true);
        if (!categoryKey || categoryKey === "all") {
          // Fetch all products instead
          const allProds = await getAllProducts();
          setCollection({
            title: "All Products",
            products: allProds
          });
        } else {
          // Use exact Shopify collection handle from URL directly
          const handle = categoryKey;
          let data = await getCollectionByHandle(handle);
          
          const stitchedHandles = ["stitched", "kurta-pajama", "kurta-shalwar", "waistcoat"];
          if ((!data || !data.products || data.products.length === 0) && stitchedHandles.includes(handle)) {
            const matchedProducts = FALLBACK_STITCHED_PRODUCTS.filter(p => {
              if (handle === "stitched") return true;
              return p.subcategory === handle || p.tags?.some(t => t.toLowerCase().includes(handle));
            });
            data = {
              id: `fallback-${handle}`,
              handle: handle,
              title: handle === "stitched" ? "Stitched Collection" : handle === "kurta-pajama" ? "Kurta Pajama" : handle === "kurta-shalwar" ? "Kurta Shalwar" : "Waistcoat Collection",
              description: "",
              image: null,
              products: matchedProducts
            };
          }

          if (data) {          } else {          }          
          setCollection(data);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchCollection();
  }, [categoryKey]);

  return { collection, loading, error };
};
