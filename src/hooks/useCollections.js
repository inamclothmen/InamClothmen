import { useState, useEffect, useRef } from "react";
import { getCollectionByHandle } from "../services/collections";
import { getAllProducts } from "../services/products";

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
        } else if (categoryKey === "shopbycollection" || categoryKey === "shop_by_collection") {
          data = await getCollectionByHandle("shopbycollection");
          if (!data || !data.products || data.products.length === 0) {
            const allProds = await getAllProducts();
            data = {
              title: "Shop By Collection",
              description: "Explore all premier collections and luxury fabrics.",
              products: allProds
            };
          }
        } else {
          data = await getCollectionByHandle(categoryKey);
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
