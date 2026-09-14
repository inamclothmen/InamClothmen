import { useState, useEffect } from "react";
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
import {
  getSavedKwikPassCustomer,
  checkUrlForKwikPassToken,
  handleKwikPassLogout
} from "../services/kwikpass";

export const useCustomer = () => {
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchCustomerProfile = async (token) => {
    if (!token || typeof token !== "string" || token.trim() === "" || token === "undefined" || token === "null" || token === "[object Object]") {
      setLoading(false);
      return;
    }
    try {
      const data = await getCustomer(token);
      if (data) {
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
          } catch(e) { }
        }

      } else {
        // Token invalid or expired
        localStorage.removeItem("inam_shopify_customer_token");
        setCustomer(null);
      }
    } catch (err) {
      localStorage.removeItem("inam_shopify_customer_token");
      setCustomer(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const checkAndFetch = () => {
      const migrateCartForCustomer = (cust) => {
        if (!cust?.id) return;
        const cartKey = `inam_shopify_cart_id_${cust.id}`;
        let cartId = localStorage.getItem(cartKey);
        if (!cartId) {
          const guestCartId = localStorage.getItem('inam_shopify_cart_id_guest');
          if (guestCartId) {
            localStorage.setItem(cartKey, guestCartId);
          }
        }
      };

      // 1. Check if returning from KwikPass redirect with ?gk_token
      const redirectedCustomer = checkUrlForKwikPassToken();
      if (redirectedCustomer) {
        migrateCartForCustomer(redirectedCustomer);
        setCustomer(redirectedCustomer);
        setLoading(false);
        return;
      }

      // 2. Check saved KwikPass customer
      const kpCustomer = getSavedKwikPassCustomer();
      if (kpCustomer) {
        migrateCartForCustomer(kpCustomer);
        setCustomer(kpCustomer);
        setLoading(false);
        return;
      }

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
      const kpCustomer = getSavedKwikPassCustomer();
      if (kpCustomer) {
        if (kpCustomer.id) {
          const cartKey = `inam_shopify_cart_id_${kpCustomer.id}`;
          let cartId = localStorage.getItem(cartKey);
          if (!cartId) {
            const guestCartId = localStorage.getItem('inam_shopify_cart_id_guest');
            if (guestCartId) {
              localStorage.setItem(cartKey, guestCartId);
            }
          }
        }
        setCustomer(kpCustomer);
        return;
      }
      const token = localStorage.getItem("inam_shopify_customer_token");
      if (token && token !== "undefined" && token !== "null" && token !== "[object Object]") {
        fetchCustomerProfile(token);
      } else {
        setCustomer(null);
      }
    };

    window.addEventListener("storage", handleStorage);
    window.addEventListener("inam_shopify_sync_complete", handleStorage);
    window.addEventListener("kwikpass_auth_success", handleStorage);
    window.addEventListener("kwikpass_logout", () => setCustomer(null));
    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("inam_shopify_sync_complete", handleStorage);
      window.removeEventListener("kwikpass_auth_success", handleStorage);
      window.removeEventListener("kwikpass_logout", () => setCustomer(null));
    };
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const tokenStr = await loginCustomer(email, password);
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
          } catch(e) { }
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
    handleKwikPassLogout();

    // 1. Clear Shopify Customer Token & Customer ID
    if (customer?.id) {
      localStorage.removeItem(`inam_avatar_${customer.id}`);
      localStorage.removeItem(`inam_wishlist_${customer.id}`);
    }
    localStorage.removeItem("inam_shopify_customer_token");
    localStorage.removeItem("shopify_customer_id");

    // 3. Clear Wishlist Cache, Account Cache, Address Cache, Order Cache
    Object.keys(localStorage).forEach((key) => {
      if (
        key.startsWith("inam_wishlist_") ||
        key.startsWith("inam_avatar_") ||
        key.includes("shopify_customer") ||
        key.includes("address") ||
        key.includes("order") ||
        key.includes("kwikpass")
      ) {
        localStorage.removeItem(key);
      }
    });

    // 4. Clear Session Storage
    sessionStorage.clear();

    // 5. Reset React state
    setCustomer(null);

    // Trigger storage event for cross-component and cross-tab synchronization
    window.dispatchEvent(new Event("storage"));

    // 6. Redirect To: / (Home)
    if (typeof onRedirect === "function") {
      onRedirect("all");
    } else {
      window.history.pushState(null, "", "/");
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
        } catch(e) { }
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
