import { shopifyFetch } from "../lib/shopifyClient";
import { 
  CUSTOMER_ACCESS_TOKEN_CREATE, 
  CUSTOMER_CREATE, 
  GET_CUSTOMER, 
  CUSTOMER_RECOVER,
  CUSTOMER_UPDATE, 
  CUSTOMER_ADDRESS_CREATE, 
  CUSTOMER_ADDRESS_UPDATE, 
  CUSTOMER_ADDRESS_DELETE,
  CUSTOMER_DEFAULT_ADDRESS_UPDATE
} from "../lib/graphql";

export const loginCustomer = async (email, password) => {
  const data = await shopifyFetch({
    query: CUSTOMER_ACCESS_TOKEN_CREATE,
    variables: {
      input: { email, password }
    }
  });
  
  const tokenCreate = data?.customerAccessTokenCreate;
  if (tokenCreate?.customerUserErrors?.length > 0) {
    throw new Error(tokenCreate.customerUserErrors[0].message);
  }
  const rawToken = tokenCreate?.customerAccessToken;
  const token = rawToken?.accessToken || (typeof rawToken === "string" ? rawToken : null);
  console.log("Shopify Token Created");
  console.log("Token:", token);
  return token;
};

export const registerCustomer = async (firstName, lastName, email, password) => {
  const data = await shopifyFetch({
    query: CUSTOMER_CREATE,
    variables: {
      input: { firstName, lastName, email, password }
    }
  });

  const custCreate = data?.customerCreate;
  if (custCreate?.customerUserErrors?.length > 0) {
    throw new Error(custCreate.customerUserErrors[0].message);
  }
  console.log("Shopify Customer Created");
  return custCreate?.customer;
};

export const getCustomer = async (customerAccessToken) => {
  console.log("Value of customerAccessToken before getCustomer query:", customerAccessToken);
  if (!customerAccessToken || typeof customerAccessToken !== "string" || customerAccessToken.trim() === "" || customerAccessToken === "undefined" || customerAccessToken === "null" || customerAccessToken === "[object Object]") {
    return null;
  }
  const data = await shopifyFetch({
    query: GET_CUSTOMER,
    variables: { customerAccessToken }
  });
  if (data?.customer) {
    console.log("Shopify Customer Found");
  }
  return data?.customer;
};

export const recoverCustomer = async (email) => {
  const data = await shopifyFetch({
    query: CUSTOMER_RECOVER,
    variables: { email }
  });
  const recover = data?.customerRecover;
  if (recover?.customerUserErrors?.length > 0) {
    throw new Error(recover.customerUserErrors[0].message);
  }
  return true;
};


export const updateCustomer = async (token, input) => {
  console.log("Value of customerAccessToken before updateCustomer query:", token);
  if (!token || typeof token !== "string" || token.trim() === "" || token === "undefined" || token === "null" || token === "[object Object]") {
    return null;
  }
  const { data, errors } = await shopifyFetch({
    query: CUSTOMER_UPDATE,
    variables: { customerAccessToken: token, customer: input }
  });
  if (errors) throw new Error(errors[0].message);
  if (data?.customerUpdate?.customerUserErrors?.length > 0) {
    throw new Error(data.customerUpdate.customerUserErrors[0].message);
  }
  return data?.customerUpdate?.customer;
};

export const addAddress = async (token, address) => {
  console.log("Value of customerAccessToken before addAddress query:", token);
  if (!token || typeof token !== "string" || token.trim() === "" || token === "undefined" || token === "null" || token === "[object Object]") {
    return null;
  }
  const { data, errors } = await shopifyFetch({
    query: CUSTOMER_ADDRESS_CREATE,
    variables: { customerAccessToken: token, address }
  });
  if (errors) throw new Error(errors[0].message);
  if (data?.customerAddressCreate?.customerUserErrors?.length > 0) {
    throw new Error(data.customerAddressCreate.customerUserErrors[0].message);
  }
  return data?.customerAddressCreate?.customerAddress;
};

export const editAddress = async (token, id, address) => {
  console.log("Value of customerAccessToken before editAddress query:", token);
  if (!token || typeof token !== "string" || token.trim() === "" || token === "undefined" || token === "null" || token === "[object Object]") {
    return null;
  }
  const { data, errors } = await shopifyFetch({
    query: CUSTOMER_ADDRESS_UPDATE,
    variables: { customerAccessToken: token, id, address }
  });
  if (errors) throw new Error(errors[0].message);
  if (data?.customerAddressUpdate?.customerUserErrors?.length > 0) {
    throw new Error(data.customerAddressUpdate.customerUserErrors[0].message);
  }
  return data?.customerAddressUpdate?.customerAddress;
};

export const deleteAddress = async (token, id) => {
  console.log("Value of customerAccessToken before deleteAddress query:", token);
  if (!token || typeof token !== "string" || token.trim() === "" || token === "undefined" || token === "null" || token === "[object Object]") {
    return null;
  }
  const { data, errors } = await shopifyFetch({
    query: CUSTOMER_ADDRESS_DELETE,
    variables: { customerAccessToken: token, id }
  });
  if (errors) throw new Error(errors[0].message);
  if (data?.customerAddressDelete?.customerUserErrors?.length > 0) {
    throw new Error(data.customerAddressDelete.customerUserErrors[0].message);
  }
  return data?.customerAddressDelete?.deletedCustomerAddressId;
};

export const updateDefaultAddress = async (token, addressId) => {
  console.log("Value of customerAccessToken before updateDefaultAddress query:", token);
  if (!token || typeof token !== "string" || token.trim() === "" || token === "undefined" || token === "null" || token === "[object Object]") {
    return null;
  }
  const { data, errors } = await shopifyFetch({
    query: CUSTOMER_DEFAULT_ADDRESS_UPDATE,
    variables: { customerAccessToken: token, addressId }
  });
  if (errors) throw new Error(errors[0].message);
  if (data?.customerDefaultAddressUpdate?.customerUserErrors?.length > 0) {
    throw new Error(data.customerDefaultAddressUpdate.customerUserErrors[0].message);
  }
  return data?.customerDefaultAddressUpdate?.customer;
};
