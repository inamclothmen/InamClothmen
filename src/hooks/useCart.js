import { useState, useEffect } from "react";
import { createCart, getCart, addToCart, updateCartLine, removeCartLine, updateCartBuyerIdentity } from "../services/cart";

export const useCart = (customerId = null) => {
  const [cart, setCart] = useState({ id: null, lines: [], checkoutUrl: "", totalQuantity: 0, cost: {} });
  const [loading, setLoading] = useState(true);

  const getCartKey = () => {
    return customerId ? `inam_shopify_cart_id_${customerId}` : "inam_shopify_cart_id_guest";
  };

  // Initialize Cart
  useEffect(() => {
    const initCart = async () => {
      try {
        setLoading(true);
        const cartKey = getCartKey();
        let cartId = localStorage.getItem(cartKey);
        if (cartId) {
          const existingCart = await getCart(cartId);
          if (existingCart && existingCart.id) {
            setCart(existingCart);
            setLoading(false);
            return;
          }
        }
        const token = localStorage.getItem("inam_shopify_customer_token");
        const newCart = await createCart(token);
        localStorage.setItem(cartKey, newCart.id);
        setCart(newCart);
      } catch (err) {
        console.error("Cart initialization failed:", err);
      } finally {
        setLoading(false);
      }
    };
    initCart();
  }, [customerId]);

  const handleAddToCart = async (product, quantity, color) => {
    try {
      setLoading(true);
      // product parameter here should ideally contain a variantId.
      // For fallback if variantId is not directly passed but we have variants list:
      const variantId = product.variants?.[0]?.id || product.variantId;
      if (!variantId) throw new Error("Variant ID not found for product.");
      
      const cartKey = getCartKey();
      const cartId = localStorage.getItem(cartKey);
      const updatedCart = await addToCart(cartId, variantId, quantity);
      setCart(updatedCart);
    } catch (err) {
      console.error("Failed to add to cart:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateCartQty = async (productId, quantity, colorName) => {
    try {
      setLoading(true);
      const cartKey = getCartKey();
      const cartId = localStorage.getItem(cartKey);
      // Find the lineId associated with this product
      // Since local cart was using productId and colorName, we find matching line
      const line = cart.lines.find(l => l.product.id === productId && l.selectedColor.name === colorName);
      if (!line) return;

      if (quantity <= 0) {
        const updatedCart = await removeCartLine(cartId, line.id);
        setCart(updatedCart);
      } else {
        const updatedCart = await updateCartLine(cartId, line.id, quantity);
        setCart(updatedCart);
      }
    } catch (err) {
      console.error("Failed to update cart quantity:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFromCart = async (productId, colorName) => {
    try {
      setLoading(true);
      const cartKey = getCartKey();
      const cartId = localStorage.getItem(cartKey);
      const line = cart.lines.find(l => l.product.id === productId && l.selectedColor.name === colorName);
      if (!line) return;
      
      const updatedCart = await removeCartLine(cartId, line.id);
      setCart(updatedCart);
    } catch (err) {
      console.error("Failed to remove cart line:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleClearCart = async () => {
    try {
      setLoading(true);
      const cartKey = getCartKey();
      const token = localStorage.getItem("inam_shopify_customer_token");
      const newCart = await createCart(token);
      localStorage.setItem(cartKey, newCart.id);
      setCart(newCart);
    } catch (err) {
      console.error("Failed to clear cart:", err);
    } finally {
      setLoading(false);
    }
  };

  const attachIdentity = async (token) => {
    try {
      if (cart.id && token) {
        const updatedCart = await updateCartBuyerIdentity(cart.id, token);
        setCart(updatedCart);
      }
    } catch (err) {
      console.error("Failed to attach customer identity to cart:", err);
    }
  };

  return {
    cartId: cart.id,
    cart: cart.lines,
    checkoutUrl: cart.checkoutUrl,
    buyerIdentity: cart.buyerIdentity,
    cartLoading: loading,
    addToCart: handleAddToCart,
    updateCartQty: handleUpdateCartQty,
    removeFromCart: handleRemoveFromCart,
    clearCart: handleClearCart,
    attachIdentity
  };
};


