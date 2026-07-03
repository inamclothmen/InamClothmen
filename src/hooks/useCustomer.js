import { useState, useEffect } from "react";
import { useAuth, useUser } from "@clerk/clerk-react";
import { 
  loginCustomer, 
  registerCustomer, 
  getCustomer, 
  recoverCustomer,
  updateCustomer,
  addAddress,
  editAddress,
  deleteAddress,
  updateDefaultAddress
} from "../services/customers";
import { updateCartBuyerIdentity } from "../services/cart";

export const useCustomer = () => {
  const { signOut, sessionId } = useAuth();
  const { isSignedIn, user: clerkUser } = useUser();
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchCustomerProfile = async (token) => {
    if (!token || typeof token !== "string" || token.trim() === "" || token === "undefined" || token === "null" || token === "[object Object]") {
      console.warn("Missing Shopify token");
      setLoading(false);
      return;
    }
    try {
      const data = await getCustomer(token);
      if (data) {
        console.log("[Customer Profile Loaded]");
        const avatarUrl = localStorage.getItem(`inam_avatar_${data.id}`);
        if (avatarUrl) {
          data.profilePicture = avatarUrl;
        }
        // Ensure the authenticated cart exists and has the latest identity
        const cartKey = `inam_shopify_cart_id_${data.id}`;
        let cartId = localStorage.getItem(cartKey);
        
        // If there's no authenticated cart, check if there's a guest cart to migrate during session restore
        if (!cartId) {
          const guestCartId = localStorage.getItem('inam_shopify_cart_id_guest');
          if (guestCartId) {
            cartId = guestCartId;
            localStorage.setItem(cartKey, cartId);
            localStorage.removeItem('inam_shopify_cart_id_guest');
          }
        }
        
        if (data.id) {
          localStorage.setItem("shopify_customer_id", data.id);
        }
        // Now safely set customer so useCart hook reads the migrated local storage
        setCustomer(data);
        
        // Attach full buyer identity strictly after token and cartId exist
        if (cartId && token) {
          const identityData = { customerAccessToken: token, email: data.email };
          if (data.phone) identityData.phone = data.phone;
          if (data.defaultAddress) {
            identityData.deliveryAddressPreferences = [{
              deliveryAddress: {
                firstName: data.defaultAddress.firstName || data.firstName || "",
                lastName: data.defaultAddress.lastName || data.lastName || "",
                address1: data.defaultAddress.address1 || "",
                address2: data.defaultAddress.address2 || "",
                city: data.defaultAddress.city || "",
                province: data.defaultAddress.province || "",
                country: data.defaultAddress.country || "",
                zip: data.defaultAddress.zip || "",
                phone: data.defaultAddress.phone || data.phone || ""
              }
            }];
          }
          try {
            await updateCartBuyerIdentity(cartId, identityData);
          } catch(e) { console.error("Failed to restore cart identity", e); }
        }

      } else {
        // Token invalid or expired
        localStorage.removeItem("inam_shopify_customer_token");
        setCustomer(null);
      }
    } catch (err) {
      console.error("Failed to fetch customer:", err);
      localStorage.removeItem("inam_shopify_customer_token");
      setCustomer(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const checkAndFetch = () => {
      const token = localStorage.getItem("inam_shopify_customer_token");
      if (token && token !== "undefined" && token !== "null" && token !== "[object Object]") {
        fetchCustomerProfile(token);
      } else {
        if (token === "undefined" || token === "null" || token === "[object Object]") {
          localStorage.removeItem("inam_shopify_customer_token");
        }
        setLoading(false);
      }
    };

    checkAndFetch();

    const handleStorage = () => {
      const token = localStorage.getItem("inam_shopify_customer_token");
      if (token && token !== "undefined" && token !== "null" && token !== "[object Object]") {
        fetchCustomerProfile(token);
      }
    };

    window.addEventListener("storage", handleStorage);
    window.addEventListener("inam_shopify_sync_complete", handleStorage);
    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("inam_shopify_sync_complete", handleStorage);
    };
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      let tokenStr;
      try {
        tokenStr = await loginCustomer(email, password);
      } catch (err) {
        const clerkId = typeof window !== "undefined" && window.Clerk?.user?.id;
        const errMsg = err?.message || "";
        if (clerkId && (errMsg.includes("Unidentified") || errMsg.includes("customer") || errMsg.includes("Incorrect"))) {
          const deterministicPassword = `Clerk#${clerkId.slice(-12)}!99`;
          console.log("[Debug - useCustomer] Falling back to deterministic password for Shopify login...");
          tokenStr = await loginCustomer(email, deterministicPassword);
        } else {
          throw err;
        }
      }
      localStorage.setItem("inam_shopify_customer_token", tokenStr);
      const profile = await getCustomer(tokenStr);
      if (profile) {
        // Cart Migration Logic (execute before React state update)
        const guestCartKey = `inam_shopify_cart_id_guest`; 
        const authCartKey = `inam_shopify_cart_id_${profile.id}`;
        
        let targetCartId = localStorage.getItem(guestCartKey);
        
        // If user already had an authenticated cart but no guest cart
        if (!targetCartId) {
          targetCartId = localStorage.getItem(authCartKey);
        } else {
          // Migrate guest cart to authenticated cart
          localStorage.setItem(authCartKey, targetCartId);
          localStorage.removeItem(guestCartKey);
        }

        if (profile.id) {
          localStorage.setItem("shopify_customer_id", profile.id);
        }
        window.shopifySyncCompleted = true;
        localStorage.setItem("shopify_sync_completed", "true");
        setCustomer(profile);
        setLoading(false);
        window.dispatchEvent(new CustomEvent("inam_shopify_sync_complete"));
        window.dispatchEvent(new Event("storage"));

        if (targetCartId) {
          // Construct Full Buyer Identity
          const identityData = { customerAccessToken: tokenStr, email: profile.email };
          if (profile.phone) identityData.phone = profile.phone;
          if (profile.defaultAddress) {
            identityData.deliveryAddressPreferences = [{
              deliveryAddress: {
                firstName: profile.defaultAddress.firstName || profile.firstName || "",
                lastName: profile.defaultAddress.lastName || profile.lastName || "",
                address1: profile.defaultAddress.address1 || "",
                address2: profile.defaultAddress.address2 || "",
                city: profile.defaultAddress.city || "",
                province: profile.defaultAddress.province || "",
                country: profile.defaultAddress.country || "",
                zip: profile.defaultAddress.zip || "",
                phone: profile.defaultAddress.phone || profile.phone || ""
              }
            }];
          }

          try {
            await updateCartBuyerIdentity(targetCartId, identityData);
          } catch(e) { console.error("Failed to link cart identity", e); }
        }
      } else {
        setLoading(false);
      }
      return true;
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  const register = async (firstName, lastName, email, password) => {
    setLoading(true);
    try {
      await registerCustomer(firstName, lastName, email, password);
      setLoading(false);
      return true;
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  const logout = async (onRedirect) => {
    console.log("[Debug - Logout] Before Logout -> isSignedIn:", isSignedIn, "| user:", clerkUser?.id, "| customer:", customer?.id, "| session:", sessionId);

    // 1. Clerk signOut() & clear Clerk session
    try {
      if (signOut) {
        await signOut();
      }
    } catch (e) {
      console.warn("[Debug - Logout] Clerk signOut error:", e);
    }

    // 2. Clear Shopify Customer Token & Customer ID
    if (customer?.id) {
      localStorage.removeItem(`inam_avatar_${customer.id}`);
      localStorage.removeItem(`inam_wishlist_${customer.id}`);
    }
    if (clerkUser?.id) {
      localStorage.removeItem(`inam_wishlist_${clerkUser.id}`);
    }
    localStorage.removeItem("inam_shopify_customer_token");
    localStorage.removeItem("shopify_customer_id");
    localStorage.removeItem("inam_clerk_synced_user");

    // 3. Clear Wishlist Cache, Account Cache, Address Cache, Order Cache
    Object.keys(localStorage).forEach((key) => {
      if (
        key.startsWith("inam_wishlist_") ||
        key.startsWith("inam_avatar_") ||
        key.includes("shopify_customer") ||
        key.includes("clerk") ||
        key.includes("address") ||
        key.includes("order")
      ) {
        localStorage.removeItem(key);
      }
    });

    // 4. Clear Session Storage
    sessionStorage.clear();

    // 5. Reset React state
    setCustomer(null);

    console.log("[Debug - Logout] After Logout -> isSignedIn: false | user: null | customer: null | session: null");

    // Trigger storage event for cross-component and cross-tab synchronization
    window.dispatchEvent(new Event("storage"));

    // 6. Redirect To: /login
    if (typeof onRedirect === "function") {
      onRedirect("login");
    } else {
      window.history.pushState(null, "", "/login");
      window.dispatchEvent(new Event("popstate"));
    }
  };

  const forgotPassword = async (email) => {
    try {
      await recoverCustomer(email);
      return true;
    } catch (err) {
      throw err;
    }
  };

  const handleUpdateProfile = async (input) => {
    setLoading(true);
    try {
      const token = localStorage.getItem("inam_shopify_customer_token");
      await updateCustomer(token, input);
      await fetchCustomerProfile(token);
      return true;
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  const handleAddAddress = async (address) => {
    setLoading(true);
    try {
      const token = localStorage.getItem("inam_shopify_customer_token");
      const newAddr = await addAddress(token, address);
      
      // If it's the first address, or we want it default, we set it as default
      if (newAddr && (!customer?.addresses?.edges || customer.addresses.edges.length === 0)) {
        try {
          await updateDefaultAddress(token, newAddr.id);
        } catch(e) { console.error("Failed to set default address", e); }
      }
      
      await fetchCustomerProfile(token);
      return true;
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  const handleEditAddress = async (id, address) => {
    setLoading(true);
    try {
      const token = localStorage.getItem("inam_shopify_customer_token");
      await editAddress(token, id, address);
      await fetchCustomerProfile(token);
      return true;
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  const handleDeleteAddress = async (id) => {
    setLoading(true);
    try {
      const token = localStorage.getItem("inam_shopify_customer_token");
      await deleteAddress(token, id);
      await fetchCustomerProfile(token);
      return true;
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  return { 
    customer, 
    loading, 
    orders: customer?.orders || [],
    addresses: customer?.addresses || [],
    wishlist: customer?.wishlist || [],
    login, 
    register, 
    logout, 
    forgotPassword, 
    updateProfile: handleUpdateProfile, 
    addAddress: handleAddAddress, 
    editAddress: handleEditAddress, 
    deleteAddress: handleDeleteAddress 
  };
};
