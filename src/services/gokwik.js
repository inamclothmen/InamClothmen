/**
 * GoKwik Headless Checkout Service for Inam Cloth Men
 * Official Merchant ID: 1983dibvcu8t
 * Shopify Numeric Store ID: 98294366578
 */

import { trackPurchase } from "./analytics";
import { getSavedKwikPassCustomer } from "./kwikpass";

export const GOKWIK_CONFIG = {
  mid: "1983dibvcu8t",
  environment: "production",
  type: "merchantInfo",
  storeId: 98294366578,
  fbPixel: "1030096286449502"
};

let gokwikLoadingPromise = null;

/**
 * Dynamically loads GoKwik SDK script when needed or idle (never blocks initial render)
 */
export const loadGokwikScript = () => {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (typeof window.triggerGokwikCustomCheckout === "function") return Promise.resolve(true);
  if (gokwikLoadingPromise) return gokwikLoadingPromise;

  gokwikLoadingPromise = new Promise((resolve) => {
    const existing = document.querySelector('script[src*="merchant.integration.js"]');
    if (existing) {
      if (typeof window.triggerGokwikCustomCheckout === "function") {
        resolve(true);
      } else {
        existing.addEventListener("load", () => resolve(true), { once: true });
        existing.addEventListener("error", () => resolve(false), { once: true });
      }
      return;
    }

    const script = document.createElement("script");
    script.src = "https://pdp.gokwik.co/merchant-integration/build/merchant.integration.js?v4";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      console.warn("[GoKwik] Failed to load merchant integration script.");
      resolve(false);
    };
    document.head.appendChild(script);
  });

  return gokwikLoadingPromise;
};

/**
 * Syncs active customer session with window.merchantInfo
 */
export const syncCustomerToGokwik = () => {
  if (typeof window === "undefined") return;

  const customer = getSavedKwikPassCustomer();
  const phone = customer?.phone || localStorage.getItem("inam_current_user_phone") || localStorage.getItem("kpUnauthPhoneNumber") || "";
  const email = customer?.email || localStorage.getItem("inam_current_user_email") || "";
  const token = customer?.token || localStorage.getItem("KWIKUSERTOKEN") || localStorage.getItem("kp_token") || "";

  if (customer || phone || email) {
    window.merchantInfo = window.merchantInfo || {};
    window.merchantInfo.customer = {
      phone: phone,
      email: email,
      name: customer?.displayName || customer?.firstName || localStorage.getItem("inam_current_user_name") || ""
    };
    if (token) {
      window.merchantInfo.token = token;
    }
  }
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

  syncCustomerToGokwik();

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

  // Defer script injection to idle time so it doesn't block initial page load / LCP
  if (typeof window.triggerGokwikCustomCheckout !== "function") {
    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(() => {
        loadGokwikScript();
      }, { timeout: 3000 });
    } else {
      setTimeout(() => {
        loadGokwikScript();
      }, 2000);
    }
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
 * Automatically carries over KwikPass customer authentication so user does not have to log in again.
 * @param {string} cartId Format: "gid://shopify/Cart/<CART_ID>"
 * @returns {Promise<boolean>} True if checkout was triggered successfully
 */
export const triggerGokwikCheckout = async (cartId) => {
  if (typeof window === "undefined") return false;

  initGokwik();
  syncCustomerToGokwik();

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
    // If not ready yet, load immediately and attempt launch once loaded
    try {
      const loaded = await loadGokwikScript();
      if (loaded && typeof window.triggerGokwikCustomCheckout === "function") {
        syncCustomerToGokwik();
        if (cartId) {
          window.merchantInfo.cart = { id: cartId };
        }
        window.triggerGokwikCustomCheckout();
        return true;
      }
    } catch (err) {
      console.error("[GoKwik] Failed to trigger custom checkout on deferred load:", err);
    }
    return false;
  }
};
