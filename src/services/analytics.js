/**
 * Google Analytics 4 (GA4) Integration & Ecommerce Tracking
 * Measurement ID: G-Y6F9CYTWQ1
 */

export const GA_MEASUREMENT_ID =
  import.meta.env.VITE_GA_MEASUREMENT_ID || "G-Y6F9CYTWQ1";

let isInitialized = false;
let lastTrackedPath = "";

// Helper to check debug mode
const isDebugEnabled = () => {
  if (typeof window === "undefined") return false;
  return (
    import.meta.env.DEV ||
    window.location.search.includes("debug_ga=true") ||
    localStorage.getItem("debug_ga") === "true"
  );
};

/**
 * Initialize Google Analytics 4
 * Injects gtag.js script once into document head and configures standard settings.
 */
export function initGA() {
  if (typeof window === "undefined" || isInitialized) return;

  try {
    // 1. Initialize dataLayer & gtag function
    window.dataLayer = window.dataLayer || [];
    window.gtag =
      window.gtag ||
      function () {
        window.dataLayer.push(arguments);
      };

    window.gtag("js", new Date());

    // Disable automatic default pageview to prevent duplicates with SPA router
    window.gtag("config", GA_MEASUREMENT_ID, {
      send_page_view: false,
      cookie_flags: "SameSite=None;Secure",
      debug_mode: isDebugEnabled(),
    });

    // 2. Inject gtag script if not already present in DOM
    if (!document.getElementById("ga-gtag-script")) {
      const script = document.createElement("script");
      script.id = "ga-gtag-script";
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
      document.head.appendChild(script);
    }

    isInitialized = true;
  } catch (err) {
    console.warn("[Analytics] Failed to initialize GA4:", err);
  }
}

/**
 * Track Page Views for SPA Route changes
 * Deduplicates consecutive requests for the exact same path.
 */
export function trackPageView(path, title) {
  if (typeof window === "undefined") return;

  const currentPath = path || window.location.pathname + window.location.search;
  const currentTitle = title || document.title;

  // Prevent duplicate pageview tracking
  if (lastTrackedPath === currentPath) return;
  lastTrackedPath = currentPath;

  if (window.gtag) {
    window.gtag("event", "page_view", {
      page_path: currentPath,
      page_title: currentTitle,
      page_location: window.location.href,
      send_to: GA_MEASUREMENT_ID,
    });
  }
}

/**
 * Track Collection Views (view_item_list)
 */
export function trackViewItemList(categoryName, items = []) {
  if (typeof window === "undefined" || !window.gtag) return;

  try {
    const formattedItems = (items || []).slice(0, 30).map((item, index) => ({
      item_id: String(item.id || item.handle || index),
      item_name: item.name || item.title || "Product",
      item_brand: "Inam Cloth Men",
      item_category: item.category || categoryName || "Menswear",
      price: parseFloat(item.price) || 0,
      index: index + 1,
    }));

    window.gtag("event", "view_item_list", {
      item_list_id: categoryName || "collection",
      item_list_name: categoryName || "Collection",
      items: formattedItems,
    });
  } catch (err) {
    console.warn("[Analytics] trackViewItemList error:", err);
  }
}

/**
 * Track Product Detail View (view_item)
 */
export function trackViewItem(product, selectedVariant = null) {
  if (typeof window === "undefined" || !window.gtag || !product) return;

  try {
    const price = parseFloat(selectedVariant?.price ?? product.price) || 0;
    const variantName =
      selectedVariant?.name ||
      selectedVariant?.title ||
      selectedVariant?.selectedOptions?.map((o) => o.value).join(" / ") ||
      undefined;

    window.gtag("event", "view_item", {
      currency: "INR",
      value: price,
      items: [
        {
          item_id: String(product.id || product.handle),
          item_name: product.name || product.title || "Product",
          item_brand: "Inam Cloth Men",
          item_category: product.category || "Menswear",
          item_variant: variantName,
          price: price,
          quantity: 1,
        },
      ],
    });
  } catch (err) {
    console.warn("[Analytics] trackViewItem error:", err);
  }
}

/**
 * Track Add to Cart (add_to_cart)
 */
export function trackAddToCart(
  product,
  quantity = 1,
  selectedColor = null,
  selectedSize = null
) {
  if (typeof window === "undefined" || !window.gtag || !product) return;

  try {
    const qty = parseInt(quantity, 10) || 1;
    const price = parseFloat(product.price) || 0;
    const variantParts = [selectedColor?.name, selectedSize].filter(Boolean);
    const itemVariant =
      variantParts.length > 0 ? variantParts.join(" / ") : undefined;

    window.gtag("event", "add_to_cart", {
      currency: "INR",
      value: price * qty,
      items: [
        {
          item_id: String(product.id || product.handle),
          item_name: product.name || product.title || "Product",
          item_brand: "Inam Cloth Men",
          item_category: product.category || "Menswear",
          item_variant: itemVariant,
          price: price,
          quantity: qty,
        },
      ],
    });
  } catch (err) {
    console.warn("[Analytics] trackAddToCart error:", err);
  }
}

/**
 * Track Begin Checkout (begin_checkout)
 */
export function trackBeginCheckout(items = [], totalValue = 0, coupon = null) {
  if (typeof window === "undefined" || !window.gtag) return;

  try {
    const formattedItems = (items || []).map((item, index) => {
      const prod = item.product || item;
      const price = parseFloat(prod.price) || 0;
      const qty = parseInt(item.quantity, 10) || 1;
      const variantParts = [
        item.selectedColor?.name,
        item.selectedSize || item.size,
      ].filter(Boolean);
      const itemVariant =
        variantParts.length > 0 ? variantParts.join(" / ") : undefined;

      return {
        item_id: String(prod.id || prod.handle || index),
        item_name: prod.name || prod.title || "Product",
        item_brand: "Inam Cloth Men",
        item_category: prod.category || "Menswear",
        item_variant: itemVariant,
        price: price,
        quantity: qty,
      };
    });

    const val =
      parseFloat(totalValue) ||
      formattedItems.reduce((sum, it) => sum + it.price * it.quantity, 0);

    window.gtag("event", "begin_checkout", {
      currency: "INR",
      value: val,
      coupon: coupon || undefined,
      items: formattedItems,
    });
  } catch (err) {
    console.warn("[Analytics] trackBeginCheckout error:", err);
  }
}

/**
 * Track Purchase (purchase)
 */
export function trackPurchase({
  transactionId,
  items = [],
  value = 0,
  tax = 0,
  shipping = 0,
  coupon = null,
}) {
  if (typeof window === "undefined" || !window.gtag) return;

  try {
    const formattedItems = (items || []).map((item, index) => {
      const prod = item.product || item;
      const price = parseFloat(prod.price) || 0;
      const qty = parseInt(item.quantity, 10) || 1;
      const variantParts = [
        item.selectedColor?.name,
        item.selectedSize || item.size,
      ].filter(Boolean);
      const itemVariant =
        variantParts.length > 0 ? variantParts.join(" / ") : undefined;

      return {
        item_id: String(prod.id || prod.handle || index),
        item_name: prod.name || prod.title || "Product",
        item_brand: "Inam Cloth Men",
        item_category: prod.category || "Menswear",
        item_variant: itemVariant,
        price: price,
        quantity: qty,
      };
    });

    const finalVal =
      parseFloat(value) ||
      formattedItems.reduce((sum, it) => sum + it.price * it.quantity, 0);

    const payload = {
      transaction_id: String(transactionId || `INAM-${Date.now()}`),
      currency: "INR",
      value: finalVal,
      tax: parseFloat(tax) || 0,
      shipping: parseFloat(shipping) || 0,
      coupon: coupon || undefined,
      items: formattedItems,
    };

    window.gtag("event", "purchase", payload);
  } catch (err) {
    console.warn("[Analytics] trackPurchase error:", err);
  }
}

/**
 * Track Search (search)
 */
export function trackSearch(searchTerm) {
  if (typeof window === "undefined" || !window.gtag || !searchTerm) return;

  try {
    window.gtag("event", "search", {
      search_term: searchTerm,
    });
  } catch (err) {
    console.warn("[Analytics] trackSearch error:", err);
  }
}
