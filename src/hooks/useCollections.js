import { useState, useEffect } from "react";
import { getCollectionByHandle } from "../services/collections";
import { getCollectionHandle } from "../lib/collectionMap";
import { getAllProducts } from "../services/products";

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
          const handle = getCollectionHandle(categoryKey);
          console.log("Selected Collection Handle:", handle);
          const data = await getCollectionByHandle(handle);
          console.log("Shopify Response:", data);
          if (data) {
            console.log("Collection ID:", data.id);
            console.log("Products Count:", data.products?.length || 0);
          }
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
