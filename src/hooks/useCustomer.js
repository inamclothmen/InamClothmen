import { useState, useEffect } from "react";
import { 
  loginCustomer, 
  registerCustomer, 
  getCustomer, 
  recoverCustomer,
  updateCustomer,
  addAddress,
  editAddress,
  deleteAddress
} from "../services/customers";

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
        setCustomer(data);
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
    const token = localStorage.getItem("inam_shopify_customer_token");
    if (token) {
      fetchCustomerProfile(token);
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const tokenObj = await loginCustomer(email, password);
      localStorage.setItem("inam_shopify_customer_token", tokenObj.accessToken);
      await fetchCustomerProfile(tokenObj.accessToken);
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
      await addAddress(token, address);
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
