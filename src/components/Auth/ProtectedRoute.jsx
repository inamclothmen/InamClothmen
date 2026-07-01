import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useUser, useAuth } from "@clerk/clerk-react";

export default function ProtectedRoute({ customer, loading, onSelectCategory, targetRoute, children }) {
  const { isSignedIn, isLoaded: clerkLoaded, user } = useUser();
  const { sessionId, isLoaded: authLoaded } = useAuth();

  const [shopifySyncCompleted, setShopifySyncCompleted] = useState(() => {
    return typeof window !== "undefined" && (
      window.shopifySyncCompleted === true ||
      localStorage.getItem("shopify_sync_completed") === "true" ||
      !!localStorage.getItem("shopify_customer_id") ||
      !!localStorage.getItem("inam_shopify_customer_token")
    );
  });

  useEffect(() => {
    const checkSync = () => {
      if (
        window.shopifySyncCompleted ||
        localStorage.getItem("shopify_sync_completed") === "true" ||
        localStorage.getItem("shopify_customer_id") ||
        localStorage.getItem("inam_shopify_customer_token") ||
        !!customer
      ) {
        setShopifySyncCompleted(true);
      }
    };
    checkSync();
    window.addEventListener("inam_shopify_sync_complete", checkSync);
    window.addEventListener("storage", checkSync);
    return () => {
      window.removeEventListener("inam_shopify_sync_complete", checkSync);
      window.removeEventListener("storage", checkSync);
    };
  }, [customer, isSignedIn]);

  const hasWindowClerkSession = typeof window !== "undefined" && window.Clerk && !!(window.Clerk.session || window.Clerk.user || window.Clerk.client?.activeSessions?.length > 0);
  const isUserAuthenticated = isSignedIn === true || hasWindowClerkSession || !!customer;

  // Hydration is incomplete if Clerk SDKs aren't loaded, or user/sessionId are still resolving (undefined), or window session exists before React state syncs
  const isHydrating = !clerkLoaded || !authLoaded || user === undefined || sessionId === undefined || (hasWindowClerkSession && isSignedIn !== true);

  // Guest state is confirmed ONLY when fully loaded, resolved to null, and no active session exists
  const isConfirmedGuest = clerkLoaded && authLoaded && user === null && sessionId === null && isSignedIn === false && !hasWindowClerkSession && !customer;

  useEffect(() => {
    if (isConfirmedGuest) {
      console.log("[Debug - ProtectedRoute] Hydration complete. User confirmed guest (isSignedIn: false). Redirecting to /login.");
      if (targetRoute) {
        sessionStorage.setItem("inam_return_url", targetRoute);
      }
      if (onSelectCategory) {
        onSelectCategory("login");
      } else {
        window.history.pushState(null, "", "/login");
        window.dispatchEvent(new Event("popstate"));
      }
    }
  }, [isConfirmedGuest, onSelectCategory, targetRoute]);

  // State 1: Loading State (Clerk still initializing / hydrating)
  if (isHydrating && !isUserAuthenticated) {
    return (
      <div className="min-h-[75vh] flex flex-col items-center justify-center py-20 px-4 bg-[#FAFAFA]">
        <Loader2 className="w-8 h-8 text-[#C5A880] animate-spin mb-4" />
        <h3 className="font-poppins text-lg font-bold text-[#1C1B19]">Preparing your account...</h3>
        <p className="font-poppins text-xs uppercase tracking-widest text-stone-500 mt-1">Loading your dashboard...</p>
      </div>
    );
  }

  // State 2: Authenticated State
  if (isUserAuthenticated) {
    const isSyncReady =
      shopifySyncCompleted ||
      !!customer ||
      (typeof window !== "undefined" &&
        (window.shopifySyncCompleted === true ||
          localStorage.getItem("shopify_sync_completed") === "true" ||
          !!localStorage.getItem("shopify_customer_id") ||
          !!localStorage.getItem("inam_shopify_customer_token")));

    if (!isSyncReady) {
      return (
        <div className="min-h-[75vh] flex flex-col items-center justify-center py-20 px-4 bg-[#FAFAFA]">
          <Loader2 className="w-8 h-8 text-[#C5A880] animate-spin mb-4" />
          <h3 className="font-poppins text-lg font-bold text-[#1C1B19]">Preparing your account...</h3>
          <p className="font-poppins text-xs uppercase tracking-widest text-stone-500 mt-1">Synchronizing Shopify profile...</p>
        </div>
      );
    }
    return <>{children}</>;
  }

  // State 3: Guest State (Redirecting)
  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center py-20 px-4 bg-[#FAFAFA]">
      <Loader2 className="w-8 h-8 text-[#C5A880] animate-spin mb-4" />
      <p className="font-poppins text-xs uppercase tracking-widest text-stone-500">Redirecting to login...</p>
    </div>
  );
}
