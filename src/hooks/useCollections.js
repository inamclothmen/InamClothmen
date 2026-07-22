import { useState, useEffect, useRef } from "react";
import { getCollectionByHandle } from "../services/collections";
import { getAllProducts, FALLBACK_STITCHED_PRODUCTS } from "../services/products";

export const useCollections = (categoryKey) => {
  const [collection, setCollection] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const currentKeyRef = useRef(categoryKey);

  useEffect(() => {
    currentKeyRef.current = categoryKey;
    let isSubscribed = true;

    const fetchCollection = async () => {
      try {
        // If we don't have a collection yet, show loading
        if (!collection) {
          setLoading(true);
        }
        
        let data = null;
        if (!categoryKey || categoryKey === "all") {
          const allProds = await getAllProducts();
          data = {
            title: "All Products",
            products: allProds
          };
        } else {
          const handle = categoryKey;
          data = await getCollectionByHandle(handle);
          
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
        }

        if (isSubscribed && currentKeyRef.current === categoryKey) {
          setCollection(data);
          setError(null);
          setLoading(false);
        }
      } catch (err) {
        if (isSubscribed) {
          setError(err.message);
          setLoading(false);
        }
      }
    };

    fetchCollection();

    return () => {
      isSubscribed = false;
    };
  }, [categoryKey]);

  return { collection, loading: loading && !collection, error };
};
