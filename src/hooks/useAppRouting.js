import { useState, useEffect } from "react";
import { injectJSONLD, generateOrganizationSchema } from "../seo/structuredData";
import { trackPageView } from "../services/analytics";

export const useAppRouting = () => {
  const [selectedCategory, setSelectedCategory] = useState(() => {
    return sessionStorage.getItem("inam_selected_category") || "all";
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [activeProductHandle, setActiveProductHandle] = useState(null);

  useEffect(() => {
    const handleLocationChange = () => {
      const path = window.location.pathname;
      const exactRoutes = [
        "account", "orders", "addresses", "contact", "cart", "sso-callback",
        "privacy-policy", "terms-and-conditions", "shipping-policy", "return-refund-policy", "cancellation-policy"
      ];
      const exactRoute = path.replace(/^\//, "");
      if (exactRoute === "wishlist" || path === "/wishlist") {
        window.history.replaceState(null, "", "/");
        setSelectedCategory("all");
        setActiveProductHandle(null);
        window.dispatchEvent(new CustomEvent("openWishlistModal"));
        return;
      }
      if (
        exactRoute === "login" ||
        exactRoute === "signup" ||
        exactRoute === "forgot-password" ||
        path === "/login" ||
        path === "/signup" ||
        path === "/forgot-password"
      ) {
        window.history.replaceState(null, "", "/");
        setSelectedCategory("all");
        setActiveProductHandle(null);
        window.dispatchEvent(new CustomEvent("openLoginModal"));
        return;
      }
      if (path.startsWith("/discount/") || path === "/discount") {
        const rawCode = path.replace(/^\/discount\/?/, "").split("/")[0].split("?")[0];
        const normalizedCode = rawCode ? decodeURIComponent(rawCode).trim().toUpperCase() : "";
        if (normalizedCode) {
          try {
            localStorage.setItem("shopify_discount_code", normalizedCode);
            window.dispatchEvent(new CustomEvent("discountCodeCaptured", { detail: { code: normalizedCode } }));
          } catch (e) {
            console.warn("[Router] Failed saving discount code:", e);
          }
        }
        const urlParams = new URLSearchParams(window.location.search);
        const redirectTarget = urlParams.get("redirect") || "/";
        window.history.replaceState(null, "", redirectTarget);
        setActiveProductHandle(null);
        setSelectedCategory("all");
        return;
      } else if (path === "/checkout") {
        window.history.replaceState(null, "", "/cart");
        setSelectedCategory("cart");
        setActiveProductHandle(null);
      } else if (["account", "orders", "addresses"].includes(exactRoute)) {
        window.history.replaceState(null, "", "/");
        setSelectedCategory("all");
        setActiveProductHandle(null);
        window.dispatchEvent(new CustomEvent("openOrdersModal"));
        return;
      } else if (exactRoutes.includes(exactRoute)) {
        setSelectedCategory(exactRoute);
        setActiveProductHandle(null);
      } else if (path.startsWith("/product/")) {
        const handle = path.replace("/product/", "");
        setActiveProductHandle(handle);
      } else if (path.startsWith("/products/")) {
        const handle = path.replace("/products/", "");
        setActiveProductHandle(handle);
      } else if (path === "/shopbycollection" || path === "/shop-by-collection" || exactRoute === "shopbycollection" || exactRoute === "shop-by-collection") {
        setSelectedCategory("shopbycollection");
        setActiveProductHandle(null);
      } else if (path === "/instagramsell" || path === "/instagram-sell" || exactRoute === "instagramsell" || exactRoute === "instagram-sell") {
        setSelectedCategory("instagram-sell");
        setActiveProductHandle(null);
      } else if (path.startsWith("/collection/")) {
        let cat = path.replace("/collection/", "");
        if (cat === "all-season-fabric") {
          cat = "all-season-fabrics";
          window.history.replaceState(null, "", "/collection/all-season-fabrics");
        } else if (cat === "instagramsell") {
          cat = "instagram-sell";
        }
        setSelectedCategory(cat);
        setActiveProductHandle(null);
      } else {
        setActiveProductHandle(null);
        setSelectedCategory("all");
      }
    };

    window.addEventListener("popstate", handleLocationChange);
    handleLocationChange();

    injectJSONLD("org-schema", generateOrganizationSchema());

    return () => {
      window.removeEventListener("popstate", handleLocationChange);
    };
  }, []);

  // GA4 SPA Page View Tracking
  useEffect(() => {
    trackPageView(window.location.pathname + window.location.search, document.title);
  }, [selectedCategory, activeProductHandle]);

  return {
    selectedCategory,
    setSelectedCategory,
    searchTerm,
    setSearchTerm,
    activeProductHandle,
    setActiveProductHandle
  };
};
