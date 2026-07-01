import React, { useEffect, useState } from "react";
import { AuthenticateWithRedirectCallback, useUser } from "@clerk/clerk-react";
import { motion } from "motion/react";

export default function SSOCallbackPage({ onSelectCategory }) {
  const { isLoaded, isSignedIn, user } = useUser();
  const [statusText, setStatusText] = useState("Signing you in...");

  useEffect(() => {
    // Sequence loading text to give a luxury feel while processing
    const textTimer1 = setTimeout(() => setStatusText("Preparing your account..."), 1200);
    const textTimer2 = setTimeout(() => setStatusText("Redirecting..."), 2400);

    return () => {
      clearTimeout(textTimer1);
      clearTimeout(textTimer2);
    };
  }, []);

  useEffect(() => {
    if (!isLoaded) return;

    // If user is not signed in after 5 seconds of loading on callback page, redirect to login
    if (!isSignedIn) {
      const fallbackTimer = setTimeout(() => {
        if (!isSignedIn) {
          if (onSelectCategory) onSelectCategory("login");
          else {
            window.history.pushState(null, "", "/login");
            window.dispatchEvent(new Event("popstate"));
          }
        }
      }, 5000);
      return () => clearTimeout(fallbackTimer);
    }

    if (isSignedIn && user) {
      setStatusText("Preparing your account...");

      const checkAndRedirect = () => {
        setStatusText("Redirecting...");
        console.log("[Debug - SSOCallbackPage] Redirecting to account -> isLoaded:", isLoaded, "| isSignedIn:", isSignedIn, "| user:", user?.id, "| sessionId:", window.Clerk?.session?.id);
        if (onSelectCategory) {
          onSelectCategory("account");
        }
        window.history.pushState(null, "", "/account");
        window.dispatchEvent(new Event("popstate"));
        window.scrollTo(0, 0);
      };

      const isSynced = () => localStorage.getItem("shopify_customer_id") || (localStorage.getItem("inam_clerk_synced_user") === user.id && localStorage.getItem("inam_shopify_customer_token"));

      // Check if already synced
      if (isSynced()) {
        checkAndRedirect();
        return;
      }

      // Listen for storage update when ClerkShopifySync finishes
      const handleStorage = () => {
        if (isSynced()) {
          window.removeEventListener("storage", handleStorage);
          window.removeEventListener("inam_shopify_sync_complete", handleStorage);
          checkAndRedirect();
        }
      };
      window.addEventListener("storage", handleStorage);
      window.addEventListener("inam_shopify_sync_complete", handleStorage);

      // Polling check in case event missed in same window
      const interval = setInterval(() => {
        if (isSynced()) {
          clearInterval(interval);
          window.removeEventListener("storage", handleStorage);
          window.removeEventListener("inam_shopify_sync_complete", handleStorage);
          checkAndRedirect();
        }
      }, 150);

      // Timeout protection: force redirect after 3 seconds max so user is never stuck
      const timeout = setTimeout(() => {
        clearInterval(interval);
        window.removeEventListener("storage", handleStorage);
        window.removeEventListener("inam_shopify_sync_complete", handleStorage);
        console.warn("Shopify sync timed out or took >3s, redirecting to account anyway.");
        checkAndRedirect();
      }, 3500);

      return () => {
        clearInterval(interval);
        clearTimeout(timeout);
        window.removeEventListener("storage", handleStorage);
        window.removeEventListener("inam_shopify_sync_complete", handleStorage);
      };
    }
  }, [isLoaded, isSignedIn, user, onSelectCategory]);

  return (
    <div className="min-h-[85vh] flex flex-col items-center justify-center py-16 px-4 sm:px-6 lg:px-8 bg-[#FAFAFA] relative">
      {/* Hidden Clerk callback component processing OAuth hashes/tokens */}
      <div className="hidden">
        <AuthenticateWithRedirectCallback
          signInForceRedirectUrl="/account"
          signUpForceRedirectUrl="/account"
          signInFallbackRedirectUrl="/account"
          signUpFallbackRedirectUrl="/account"
          afterSignInUrl="/account"
          afterSignUpUrl="/account"
        />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-md w-full bg-white p-10 rounded-2xl shadow-[0_15px_50px_rgba(0,0,0,0.06)] border border-stone-100 text-center flex flex-col items-center"
      >
        {/* Luxury Spinner */}
        <div className="relative w-16 h-16 mb-6 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-2 border-stone-100"></div>
          <div className="absolute inset-0 rounded-full border-2 border-[#C5A880] border-t-transparent animate-spin"></div>
          <div className="w-8 h-8 bg-[#1C1B19] rounded-full flex items-center justify-center">
            <span className="text-[#C5A880] font-serif font-bold text-xs">I</span>
          </div>
        </div>

        <h3 className="font-poppins text-xl sm:text-2xl font-bold text-[#1C1B19] tracking-tight mb-2">
          {statusText}
        </h3>
        <p className="text-xs text-stone-500 font-sans tracking-wide uppercase">
          Securing your session & tailoring benefits
        </p>
      </motion.div>
    </div>
  );
}
