import { useState, useEffect } from "react";
import { getAllProducts, getProductByHandle } from "../services/products";

/**
 * @returns {{ products: import('../types').Product[], loading: boolean, error: string | null }}
 */
export const useProducts = () => {
  const [products, setProducts] = useState(/** @type {import('../types').Product[]} */ ([]));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const data = await getAllProducts();
        setProducts(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  return { products, loading, error };
};

export const useProduct = (handleOrObj) => {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!handleOrObj) {
      setProduct(null);
      setLoading(false);
      return;
    }
    if (typeof handleOrObj === "object" && handleOrObj !== null) {
      setProduct(handleOrObj);
      setLoading(false);
      return;
    }
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const data = await getProductByHandle(handleOrObj);
        setProduct(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [handleOrObj]);

  return { product, loading, error };
};
