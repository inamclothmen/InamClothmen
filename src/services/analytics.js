/**
 * Analytics Integration (GA4 & Meta Pixel)
 * Measurement ID: G-Y6F9CYTWQ1
 * Meta Pixel ID: 1030096286449502
 */

export const GA_MEASUREMENT_ID =
  import.meta.env.VITE_GA_MEASUREMENT_ID || "G-Y6F9CYTWQ1";

export const META_PIXEL_ID = "1030096286449502";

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

  // Meta Pixel PageView
  if (window.fbq) {
    try {
      window.fbq("track", "PageView");
    } catch (e) {}
  }
}

/**
 * Track Collection Views (view_item_list)
 */
export function trackViewItemList(categoryName, items = []) {
  if (typeof window === "undefined") return;

  try {
    const formattedItems = (items || []).slice(0, 30).map((item, index) => ({
      item_id: String(item.id || item.handle || index),
      item_name: item.name || item.title || "Product",
      item_brand: "Inam Cloth Men",
      item_category: item.category || categoryName || "Menswear",
      price: parseFloat(item.price) || 0,
      index: index + 1,
    }));

    if (window.gtag) {
      window.gtag("event", "view_item_list", {
        item_list_id: categoryName || "collection",
        item_list_name: categoryName || "Collection",
        items: formattedItems,
      });
    }

    if (window.fbq) {
      window.fbq("trackCustom", "ViewCategory", {
        content_category: categoryName || "Collection",
        content_name: categoryName || "Collection",
      });
    }
  } catch (err) {
    console.warn("[Analytics] trackViewItemList error:", err);
  }
}

/**
 * Track Product Detail View (view_item)
 */
export function trackViewItem(product, selectedVariant = null) {
  if (typeof window === "undefined" || !product) return;

  try {
    const price = parseFloat(selectedVariant?.price ?? product.price) || 0;
    const variantName =
      selectedVariant?.name ||
      selectedVariant?.title ||
      selectedVariant?.selectedOptions?.map((o) => o.value).join(" / ") ||
      undefined;

    if (window.gtag) {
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
    }

    if (window.fbq) {
      const rawProdId = String(product.id || product.handle || "");
      const numericProdId = rawProdId.startsWith("gid://") ? rawProdId.split("/").pop() : rawProdId;
      const rawVariantId = selectedVariant?.id ? String(selectedVariant.id) : "";
      const numericVariantId = rawVariantId.startsWith("gid://") ? rawVariantId.split("/").pop() : rawVariantId;
      const resolvedContentIds = Array.from(new Set([numericVariantId, numericProdId, rawProdId, product.handle].filter(Boolean)));

      window.fbq("track", "ViewContent", {
        content_ids: resolvedContentIds,
        content_name: product.name || product.title || "Product",
        content_type: "product",
        content_category: product.category || "Menswear",
        value: price,
        currency: "INR",
      });
    }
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
  if (typeof window === "undefined" || !product) return;

  try {
    const qty = parseInt(quantity, 10) || 1;
    const price = parseFloat(product.price) || 0;
    const variantParts = [selectedColor?.name, selectedSize].filter(Boolean);
    const itemVariant =
      variantParts.length > 0 ? variantParts.join(" / ") : undefined;

    if (window.gtag) {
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
    }

    if (window.fbq) {
      const rawProdId = String(product.id || product.handle || "");
      const numericProdId = rawProdId.startsWith("gid://") ? rawProdId.split("/").pop() : rawProdId;
      const resolvedContentIds = Array.from(new Set([numericProdId, rawProdId, product.handle].filter(Boolean)));

      window.fbq("track", "AddToCart", {
        content_ids: resolvedContentIds,
        content_name: product.name || product.title || "Product",
        content_type: "product",
        value: price * qty,
        currency: "INR",
      });
    }
  } catch (err) {
    console.warn("[Analytics] trackAddToCart error:", err);
  }
}

/**
 * Track Begin Checkout (begin_checkout)
 */
export function trackBeginCheckout(items = [], totalValue = 0, coupon = null) {
  if (typeof window === "undefined") return;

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

    if (window.gtag) {
      window.gtag("event", "begin_checkout", {
        currency: "INR",
        value: val,
        coupon: coupon || undefined,
        items: formattedItems,
      });
    }

    if (window.fbq) {
      window.fbq("track", "InitiateCheckout", {
        content_ids: formattedItems.map((it) => it.item_id),
        num_items: formattedItems.reduce((sum, it) => sum + it.quantity, 0),
        value: val,
        currency: "INR",
      });
    }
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
  if (typeof window === "undefined") return;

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

    if (window.gtag) {
      window.gtag("event", "purchase", payload);
    }

    if (window.fbq) {
      window.fbq("track", "Purchase", {
        content_ids: formattedItems.map((it) => it.item_id),
        content_type: "product",
        value: finalVal,
        currency: "INR",
        num_items: formattedItems.reduce((sum, it) => sum + it.quantity, 0),
      });
    }
  } catch (err) {
    console.warn("[Analytics] trackPurchase error:", err);
  }
}

/**
 * Track Search (search)
 */
export function trackSearch(searchTerm) {
  if (typeof window === "undefined" || !searchTerm) return;

  try {
    if (window.gtag) {
      window.gtag("event", "search", {
        search_term: searchTerm,
      });
    }

    if (window.fbq) {
      window.fbq("track", "Search", {
        search_string: searchTerm,
      });
    }
  } catch (err) {
    console.warn("[Analytics] trackSearch error:", err);
  }
}
