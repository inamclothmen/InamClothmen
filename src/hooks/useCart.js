import { useState, useEffect, useCallback } from "react";
import { 
  createCart, 
  getCart, 
  addToCart, 
  updateCartLine, 
  removeCartLine, 
  updateCartBuyerIdentity,
  updateCartDiscountCodes 
} from "../services/cart";

export const useCart = (customerId = null) => {
  const [cart, setCart] = useState({ 
    id: null, 
    lines: [], 
    checkoutUrl: "", 
    totalQuantity: 0, 
    cost: {},
    discountCodes: [],
    discountAllocations: []
  });
  const [loading, setLoading] = useState(true);

  const getCartKey = useCallback(() => {
    return customerId ? `inam_shopify_cart_id_${customerId}` : "inam_shopify_cart_id_guest";
  }, [customerId]);

  // Initialize Cart with persistent discount sync
  useEffect(() => {
    const initCart = async () => {
      try {
        setLoading(true);
        const cartKey = getCartKey();
        let cartId = localStorage.getItem(cartKey);
        const savedDiscount = localStorage.getItem("shopify_discount_code");

        // If authenticated customer doesn't have a cart saved yet, migrate from guest cart
        if (!cartId && customerId) {
          const guestCartId = localStorage.getItem("inam_shopify_cart_id_guest");
          if (guestCartId) {
            cartId = guestCartId;
            localStorage.setItem(cartKey, guestCartId);
          }
        }

        // Also check if existing cart in memory has an id
        if (!cartId && cart?.id) {
          cartId = cart.id;
          localStorage.setItem(cartKey, cartId);
        }

        if (cartId) {
          let existingCart = await getCart(cartId);
          if (existingCart && existingCart.id) {
            // Attach customer token if logged in
            const token = localStorage.getItem("inam_shopify_customer_token");
            if (token && customerId) {
              try {
                await updateCartBuyerIdentity(existingCart.id, token);
              } catch (e) {}
            }

            // If a saved discount code exists and is not present in Shopify cart, sync it immediately
            if (savedDiscount) {
              const normalizedCode = savedDiscount.trim().toUpperCase();
              const hasCode = existingCart.discountCodes?.some(
                dc => dc.code.toUpperCase() === normalizedCode
              );
              if (!hasCode) {
                const discountedCart = await updateCartDiscountCodes(existingCart.id, [normalizedCode]);
                if (discountedCart && discountedCart.id) {
                  existingCart = discountedCart;
                }
              }
            }
            setCart(existingCart);
            setLoading(false);
            return;
          }
        }

        const token = localStorage.getItem("inam_shopify_customer_token");
        const newCart = await createCart(
          token, 
          null, 
          savedDiscount ? [savedDiscount.trim().toUpperCase()] : null
        );
        if (newCart?.id) {
          localStorage.setItem(cartKey, newCart.id);
          if (!customerId) {
            localStorage.setItem("inam_shopify_cart_id_guest", newCart.id);
          }
        }
        setCart(newCart);
      } catch (err) {
        console.warn("[useCart] Init cart failed:", err);
      } finally {
        setLoading(false);
      }
    };
    initCart();
  }, [customerId, getCartKey]);

  const handleApplyDiscountCode = async (code) => {
    if (!code || typeof code !== "string" || !code.trim()) return null;
    const normalizedCode = code.trim().toUpperCase();
    try {
      setLoading(true);
      localStorage.setItem("shopify_discount_code", normalizedCode);
      const cartKey = getCartKey();
      let cartId = cart.id || localStorage.getItem(cartKey);

      if (!cartId) {
        const token = localStorage.getItem("inam_shopify_customer_token");
        const newCart = await createCart(token, null, [normalizedCode]);
        if (newCart?.id) {
          localStorage.setItem(cartKey, newCart.id);
        }
        setCart(newCart);
        return newCart;
      }

      const updatedCart = await updateCartDiscountCodes(cartId, [normalizedCode]);
      if (updatedCart && updatedCart.id) {
        setCart(updatedCart);
        return updatedCart;
      }
      return null;
    } catch (err) {
      console.error("[useCart] Failed to apply discount code:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveDiscountCode = async () => {
    try {
      setLoading(true);
      localStorage.removeItem("shopify_discount_code");
      const cartKey = getCartKey();
      const cartId = cart.id || localStorage.getItem(cartKey);

      if (cartId) {
        const updatedCart = await updateCartDiscountCodes(cartId, []);
        if (updatedCart && updatedCart.id) {
          setCart(updatedCart);
          return updatedCart;
        }
      }
      return null;
    } catch (err) {
      console.error("[useCart] Failed to remove discount code:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Listen for discount code captured event from URL (/discount/:code)
  useEffect(() => {
    const onDiscountCaptured = async (e) => {
      const code = e.detail?.code;
      if (code) {
        await handleApplyDiscountCode(code);
      }
    };
    window.addEventListener("discountCodeCaptured", onDiscountCaptured);
    return () => {
      window.removeEventListener("discountCodeCaptured", onDiscountCaptured);
    };
  }, [cart.id, getCartKey]);

  const handleAddToCart = async (product, quantity, color, customAttributes = null) => {
    try {
      setLoading(true);
      const variantId = product.selectedVariantId || product.variantId || product.variants?.[0]?.id;
      if (!variantId) throw new Error("Variant ID not found for product.");
      
      const cartKey = getCartKey();
      let cartId = cart.id || localStorage.getItem(cartKey);

      const isMeter = Boolean(
        product.isMeterSelling ||
        product.meterLength ||
        (customAttributes && customAttributes.some(a => a.key === "isMeterSelling" && a.value === "true"))
      );

      const meterVal = isMeter
        ? parseFloat(product.meterLength || quantity || 1)
        : null;

      // Build custom attributes if meter selling or passed
      let attributes = customAttributes ? [...customAttributes] : [];
      if (isMeter && meterVal) {
        const hasLength = attributes.some(a => a.key === "Length" || a.key === "Fabric Length");
        if (!hasLength) {
          attributes.unshift(
            { key: "Length", value: `${meterVal} Meter` },
            { key: "Fabric Length", value: `${meterVal} Meter` },
            { key: "Rate", value: `₹${product.price} / Meter` },
            { key: "Total Price", value: `₹${(product.price * meterVal).toFixed(2)}` },
            { key: "isMeterSelling", value: "true" }
          );
        }
      }

      const lineQty = isMeter
        ? (Number.isInteger(meterVal) ? meterVal : Math.round(meterVal))
        : (typeof quantity === "number" && Number.isInteger(quantity) && quantity > 0 ? quantity : 1);

      if (!cartId) {
        const token = localStorage.getItem("inam_shopify_customer_token");
        const savedDiscount = localStorage.getItem("shopify_discount_code");
        const initialLines = [{ 
          merchandiseId: variantId, 
          quantity: lineQty,
          attributes: attributes.length > 0 ? attributes : undefined
        }];
        const newCart = await createCart(
          token, 
          initialLines, 
          savedDiscount ? [savedDiscount.trim().toUpperCase()] : null
        );
        if (newCart?.id) {
          localStorage.setItem(cartKey, newCart.id);
        }
        setCart(newCart);
        return;
      }

      const updatedCart = await addToCart(cartId, variantId, lineQty, attributes);
      setCart(updatedCart);
    } catch (err) {
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateCartQty = async (productIdOrVariantId, arg2, arg3) => {
    try {
      setLoading(true);
      const cartKey = getCartKey();
      const cartId = cart.id || localStorage.getItem(cartKey);

      let targetQty = typeof arg2 === "number" ? arg2 : (typeof arg3 === "number" ? arg3 : 1);
      let targetColor = typeof arg3 === "string" ? arg3 : (typeof arg2 === "string" ? arg2 : null);

      const line = cart.lines.find(l => 
        l.variantId === productIdOrVariantId ||
        l.id === productIdOrVariantId ||
        (l.product.id === productIdOrVariantId && 
          (!targetColor || l.selectedColor?.name === targetColor || !l.selectedColor))
      );
      if (!line) return;

      if (targetQty <= 0) {
        const updatedCart = await removeCartLine(cartId, line.id);
        setCart(updatedCart);
      } else {
        const updatedCart = await updateCartLine(cartId, line.id, targetQty);
        setCart(updatedCart);
      }
    } catch (err) {
      console.warn("[useCart] Update qty error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFromCart = async (productIdOrVariantId, colorName) => {
    try {
      setLoading(true);
      const cartKey = getCartKey();
      const cartId = cart.id || localStorage.getItem(cartKey);
      const line = cart.lines.find(l => 
        l.variantId === productIdOrVariantId ||
        l.id === productIdOrVariantId ||
        (l.product.id === productIdOrVariantId && 
          (!colorName || l.selectedColor?.name === colorName || !l.selectedColor))
      );
      if (!line) return;
      
      const updatedCart = await removeCartLine(cartId, line.id);
      setCart(updatedCart);
    } catch (err) {
      console.warn("[useCart] Remove line error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleClearCart = async () => {
    try {
      setLoading(true);
      const cartKey = getCartKey();
      const token = localStorage.getItem("inam_shopify_customer_token");
      const savedDiscount = localStorage.getItem("shopify_discount_code");
      const newCart = await createCart(
        token, 
        null, 
        savedDiscount ? [savedDiscount.trim().toUpperCase()] : null
      );
      if (newCart?.id) {
        localStorage.setItem(cartKey, newCart.id);
      }
      setCart(newCart);
    } catch (err) {
      console.warn("[useCart] Clear cart error:", err);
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
      console.warn("[useCart] Attach identity error:", err);
    }
  };

  return {
    cartId: cart.id,
    cart: cart.lines,
    fullCart: cart,
    cost: cart.cost || {},
    discountCodes: cart.discountCodes || [],
    discountAllocations: cart.discountAllocations || [],
    appliedDiscountCode: cart.discountCodes?.[0]?.code || (typeof window !== "undefined" ? localStorage.getItem("shopify_discount_code") : null),
    isDiscountApplicable: cart.discountCodes?.[0]?.applicable ?? false,
    checkoutUrl: cart.checkoutUrl,
    buyerIdentity: cart.buyerIdentity,
    cartLoading: loading,
    addToCart: handleAddToCart,
    updateCartQty: handleUpdateCartQty,
    removeFromCart: handleRemoveFromCart,
    clearCart: handleClearCart,
    applyDiscountCode: handleApplyDiscountCode,
    removeDiscountCode: handleRemoveDiscountCode,
    attachIdentity
  };
};



