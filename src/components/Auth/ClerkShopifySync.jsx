import React, { useEffect } from "react";
import { useUser, useAuth } from "@clerk/clerk-react";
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
      const clerkId = user.id;
      const email = user.primaryEmailAddress?.emailAddress;
      if (!email) return;

      const syncedId = localStorage.getItem("inam_clerk_synced_user");
      const currentToken = localStorage.getItem("inam_shopify_customer_token");

      if (syncedId === clerkId && currentToken) {
        try {
          const profile = await getCustomer(currentToken);
          if (profile) {
            console.log("[Debug - ClerkShopifySync] Shopify sync status -> Already synced and token valid for:", email);
            if (profile.id) localStorage.setItem("shopify_customer_id", profile.id);
            window.dispatchEvent(new CustomEvent("inam_shopify_sync_complete"));
            return;
          }
        } catch (e) {
          console.warn("[Debug - ClerkShopifySync] Existing Shopify token expired, re-syncing...");
        }
      }

      console.log("[Debug - ClerkShopifySync] Syncing Clerk User to Shopify:", email);
      const deterministicPassword = `Clerk#${clerkId.slice(-12)}!99`;
      const firstName = user.firstName || user.username || "Customer";
      const lastName = user.lastName || "Inam";

      try {
        const token = await loginCustomer(email, deterministicPassword);
        if (token) {
          console.log("[Debug - ClerkShopifySync] Shopify sync status -> Login successful!");
          localStorage.setItem("inam_shopify_customer_token", token);
          localStorage.setItem("inam_clerk_synced_user", clerkId);
          const profile = await getCustomer(token);
          if (profile?.id) localStorage.setItem("shopify_customer_id", profile.id);
          window.dispatchEvent(new Event("storage"));
          window.dispatchEvent(new CustomEvent("inam_shopify_sync_complete"));
          return;
        }
      } catch (loginErr) {
        console.log("[Debug - ClerkShopifySync] Shopify login failed, attempting registration...", loginErr.message);
      }

      try {
        await registerCustomer(firstName, lastName, email, deterministicPassword);
        const token = await loginCustomer(email, deterministicPassword);
        if (token) {
          console.log("[Debug - ClerkShopifySync] Shopify sync status -> Registration & Login successful!");
          localStorage.setItem("inam_shopify_customer_token", token);
          localStorage.setItem("inam_clerk_synced_user", clerkId);
          const profile = await getCustomer(token);
          if (profile?.id) localStorage.setItem("shopify_customer_id", profile.id);
          window.dispatchEvent(new Event("storage"));
          window.dispatchEvent(new CustomEvent("inam_shopify_sync_complete"));
        }
      } catch (regErr) {
        console.warn("[Debug - ClerkShopifySync] Shopify registration/sync fallback:", regErr.message);
        localStorage.setItem("inam_clerk_synced_user", clerkId);
        window.dispatchEvent(new Event("storage"));
        window.dispatchEvent(new CustomEvent("inam_shopify_sync_complete"));
      }
    };

    syncUserToShopify();
  }, [isLoaded, isSignedIn, user]);

  return null;
}
