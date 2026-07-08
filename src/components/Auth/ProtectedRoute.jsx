import React, { useEffect } from "react";
import { Loader2 } from "lucide-react";

export default function ProtectedRoute({ customer, loading, onSelectCategory, targetRoute, children }) {
  const hasShopifyToken = typeof window !== "undefined" && !!(
    localStorage.getItem("inam_shopify_customer_token") &&
    localStorage.getItem("inam_shopify_customer_token") !== "undefined" &&
    localStorage.getItem("inam_shopify_customer_token") !== "null"
  );
  const isUserAuthenticated = !!customer || hasShopifyToken;

  useEffect(() => {
    if (!loading && !isUserAuthenticated) {
      console.log("[Debug - ProtectedRoute] User confirmed guest. Redirecting to /login.");
      if (targetRoute && typeof window !== "undefined") {
        sessionStorage.setItem("inam_return_url", targetRoute);
      }
      if (onSelectCategory) {
        onSelectCategory("login");
      } else if (typeof window !== "undefined") {
        window.history.pushState(null, "", "/login");
        window.dispatchEvent(new Event("popstate"));
      }
    }
  }, [loading, isUserAuthenticated, onSelectCategory, targetRoute]);

  if (loading && !isUserAuthenticated) {
    return (
      <div className="min-h-[75vh] flex flex-col items-center justify-center py-20 px-4 bg-[#FAFAFA]">
        <Loader2 className="w-8 h-8 text-[#C5A880] animate-spin mb-4" />
        <h3 className="font-poppins text-lg font-bold text-[#1C1B19]">Preparing your account...</h3>
        <p className="font-poppins text-xs uppercase tracking-widest text-stone-500 mt-1">Loading your dashboard...</p>
      </div>
    );
  }

  if (isUserAuthenticated) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center py-20 px-4 bg-[#FAFAFA]">
      <Loader2 className="w-8 h-8 text-[#C5A880] animate-spin mb-4" />
      <p className="font-poppins text-xs uppercase tracking-widest text-stone-500">Redirecting to login...</p>
    </div>
  );
}
