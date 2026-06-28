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
          
          console.log("----------------------------------------");
          console.log("URL pathname:", window.location.pathname);
          console.log("URL Handle:", handle);
          console.log("Shopify Collection Handle Requested:", handle);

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

          if (data) {
            console.log("Collection found/not found: FOUND");
            console.log("Collection Title Returned:", data.title);
            console.log("Product count returned:", data.products?.length || 0);
          } else {
            console.log("Collection found/not found: NOT FOUND");
            console.log("Product count returned: 0");
          }
          console.log("----------------------------------------");
          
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
