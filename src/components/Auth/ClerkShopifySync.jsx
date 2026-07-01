import React, { useEffect } from "react";
import { useUser, useAuth } from "@clerk/clerk-react";
import toast from "react-hot-toast";
import { loginCustomer, registerCustomer, getCustomer } from "../../services/customers";
import { useCustomer } from "../../hooks/useCustomer";

export default function ClerkShopifySync() {
  const { isSignedIn, user, isLoaded } = useUser();
  const { signOut } = useAuth();
  const { logout } = useCustomer();

  useEffect(() => {
    console.log("[Debug - ClerkShopifySync] Clerk Loaded:", isLoaded, "| Signed In:", isSignedIn, "| User:", user?.id);
    if (!isLoaded) return;

    if (!isSignedIn || !user) {
      const syncedUser = localStorage.getItem("inam_clerk_synced_user");
      if (syncedUser) {
        localStorage.removeItem("inam_clerk_synced_user");
        if (logout) logout();
      }
      return;
    }

    const syncUserToShopify = async () => {
      console.log("[Shopify Sync Started]");
      const clerkId = user.id;
      const email = user.primaryEmailAddress?.emailAddress;
      if (!email) return;

      const syncedId = localStorage.getItem("inam_clerk_synced_user");
      const currentToken = localStorage.getItem("inam_shopify_customer_token");

      if (syncedId === clerkId && currentToken && currentToken !== "undefined" && currentToken !== "null" && currentToken !== "[object Object]") {
        try {
          const profile = await getCustomer(currentToken);
          if (profile) {
            console.log("[Customer Profile Loaded]");
            if (profile.id) localStorage.setItem("shopify_customer_id", profile.id);
            console.log("[Shopify Sync Complete]");
            window.shopifySyncCompleted = true;
            localStorage.setItem("shopify_sync_completed", "true");
            window.dispatchEvent(new Event("storage"));
            window.dispatchEvent(new CustomEvent("inam_shopify_sync_complete"));
            return;
          }
        } catch (e) {
          console.warn("[Debug - ClerkShopifySync] Existing Shopify token expired, re-syncing...");
        }
      }

      console.log("[Debug - ClerkShopifySync] Syncing Clerk User to Shopify:", email);
      const deterministicPassword = `Clerk#${clerkId.slice(-12)}!99`;
      const userEnteredPassword = sessionStorage.getItem("inam_last_auth_password") || localStorage.getItem("inam_last_auth_password");
      const firstName = user.firstName || user.username || "Customer";
      const lastName = user.lastName || "Inam";

      const handleSuccessfulToken = async (token) => {
        if (token && token !== "undefined" && token !== "null" && token !== "[object Object]") {
          localStorage.setItem("inam_shopify_customer_token", token);
          console.log("[Shopify Token Saved]");
          localStorage.setItem("inam_clerk_synced_user", clerkId);
          const profile = await getCustomer(token);
          if (profile) {
            console.log("[Customer Profile Loaded]");
            if (profile.id) localStorage.setItem("shopify_customer_id", profile.id);
          }
          console.log("[Shopify Sync Complete]");
          window.shopifySyncCompleted = true;
          localStorage.setItem("shopify_sync_completed", "true");
          window.dispatchEvent(new Event("storage"));
          window.dispatchEvent(new CustomEvent("inam_shopify_sync_complete"));
          return true;
        }
        return false;
      };

      try {
        const token = await loginCustomer(email, deterministicPassword);
        if (await handleSuccessfulToken(token)) return;
      } catch (loginErr) {
        console.log("[Debug - ClerkShopifySync] Deterministic login failed:", loginErr?.message || loginErr);
      }

      if (userEnteredPassword && userEnteredPassword !== deterministicPassword) {
        try {
          console.log("[Debug - ClerkShopifySync] Attempting login with user entered password...");
          const token = await loginCustomer(email, userEnteredPassword);
          if (await handleSuccessfulToken(token)) return;
        } catch (userPassErr) {
          console.log("[Debug - ClerkShopifySync] User entered password login failed:", userPassErr?.message || userPassErr);
        }
      }

      try {
        const regPassword = userEnteredPassword || deterministicPassword;
        await registerCustomer(firstName, lastName, email, regPassword);
        const token = await loginCustomer(email, regPassword);
        if (await handleSuccessfulToken(token)) return;
      } catch (regErr) {
        const errorMsg = regErr?.message || regErr || "";
        console.warn("[Debug - ClerkShopifySync] Registration warning:", errorMsg);
        if (typeof errorMsg === "string" && (errorMsg.toLowerCase().includes("taken") || errorMsg.toLowerCase().includes("already exists"))) {
          console.log("[Shopify Sync Complete - Existing Account]");
          window.shopifySyncCompleted = true;
          localStorage.setItem("shopify_sync_completed", "true");
          localStorage.setItem("inam_clerk_synced_user", clerkId);
          window.dispatchEvent(new CustomEvent("inam_shopify_sync_complete"));
        } else {
          toast.error("Shopify Sync Error: " + (errorMsg || "Failed to create customer token."));
        }
      }
    };

    syncUserToShopify();
  }, [isLoaded, isSignedIn, user]);

  return null;
}
