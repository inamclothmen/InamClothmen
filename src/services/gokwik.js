/**
 * GoKwik Headless Checkout Service for Inam Cloth Men
 * Official Merchant ID: 1983dibvcu8t
 * Shopify Numeric Store ID: 98294366578
 */

import { trackPurchase } from "./analytics";

export const GOKWIK_CONFIG = {
  mid: "1983dibvcu8t",
  environment: "production",
  type: "merchantInfo",
  storeId: 98294366578,
  fbPixel: ""
};

/**
 * Initializes GoKwik SDK global configuration and event listeners.
 */
export const initGokwik = () => {
  if (typeof window === "undefined") return;

  // Initialize or update merchantInfo
  window.merchantInfo = {
    ...GOKWIK_CONFIG,
    ...(window.merchantInfo || {})
  };

  // Attach Health Service / Shopify Fallback / Order Completion listener if not already attached
  if (!window.__gokwikListenerAttached) {
    window.addEventListener("message", (event) => {
      // GoKwik sends shopifyRedirect if payment method unavailable or on fallback
      if (event.data?.type === "shopifyRedirect") {
        if (event.data.url) {
          window.location.href = event.data.url;
        }
      }

      // GoKwik Order Placed Event
      if (
        event.data?.type === "gokwik_order_placed" ||
        event.data?.type === "order_placed" ||
        event.data?.type === "order_completed"
      ) {
        const orderData = event.data?.data || event.data?.payload || {};
        trackPurchase({
          transactionId: orderData.order_id || orderData.id || `GK-${Date.now()}`,
          value: parseFloat(orderData.total_price || orderData.amount || 0),
          items: orderData.line_items || [],
          shipping: parseFloat(orderData.shipping_fee || 0),
        });
      }
    });
    window.__gokwikListenerAttached = true;
  }
};

/**
 * Checks if GoKwik SDK is loaded and trigger function is available.
 */
export const isGokwikReady = () => {
  return typeof window !== "undefined" && typeof window.triggerGokwikCustomCheckout === "function";
};

/**
 * Triggers GoKwik custom checkout popup with the active Shopify Cart ID.
 * @param {string} cartId Format: "gid://shopify/Cart/<CART_ID>"
 * @returns {boolean} True if checkout was triggered successfully
 */
export const triggerGokwikCheckout = (cartId) => {
  if (typeof window === "undefined") return false;

  initGokwik();

  if (cartId) {
    window.merchantInfo.cart = { id: cartId };
  }

  if (typeof window.triggerGokwikCustomCheckout === "function") {
    try {
      window.triggerGokwikCustomCheckout();
      return true;
    } catch (err) {
      console.error("[GoKwik] Failed to trigger custom checkout:", err);
      return false;
    }
  } else {
    console.warn("[GoKwik] triggerGokwikCustomCheckout is not yet available on window.");
    return false;
  }
};
