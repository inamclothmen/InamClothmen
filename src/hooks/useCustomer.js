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

export const useCustomer = () => {
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchCustomerProfile = async (token) => {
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
        
        // Now safely set customer so useCart hook reads the migrated local storage
        setCustomer(data);
        
        // Attach full buyer identity
        if (cartId) {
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
      if (token) {
        fetchCustomerProfile(token);
      } else {
        setLoading(false);
      }
    };

    checkAndFetch();

    const handleStorage = () => {
      const token = localStorage.getItem("inam_shopify_customer_token");
      if (token && !customer) {
        setLoading(true);
        fetchCustomerProfile(token);
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [customer]);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const tokenObj = await loginCustomer(email, password);
      localStorage.setItem("inam_shopify_customer_token", tokenObj.accessToken);
      const profile = await getCustomer(tokenObj.accessToken);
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

        // Now safely set customer
        setCustomer(profile);

        if (targetCartId) {
          // Construct Full Buyer Identity
          const identityData = { customerAccessToken: tokenObj.accessToken, email: profile.email };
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

  const logout = () => {
    if (customer?.id) {
      localStorage.removeItem(`inam_avatar_${customer.id}`);
    }
    localStorage.removeItem("inam_shopify_customer_token");
    setCustomer(null);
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
