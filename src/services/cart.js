import { shopifyFetch } from "../lib/shopifyClient";
import { CREATE_CART, GET_CART, ADD_TO_CART, UPDATE_CART_LINE, REMOVE_CART_LINE, CART_BUYER_IDENTITY_UPDATE, GET_SHOP_DOMAIN } from "../lib/graphql";

// Helper to transform Shopify Cart to Local Cart format
export const transformShopifyCart = (shopifyCart) => {
  if (!shopifyCart) return { id: null, lines: [], checkoutUrl: "", totalQuantity: 0, cost: {}, buyerIdentity: null };
  return {
    id: shopifyCart.id,
    checkoutUrl: shopifyCart.checkoutUrl,
    buyerIdentity: shopifyCart.buyerIdentity,
    totalQuantity: shopifyCart.totalQuantity,
    cost: shopifyCart.cost,
    lines: shopifyCart.lines?.edges?.map(edge => {
      const node = edge.node;
      const merch = node.merchandise;
      const product = merch.product;
      const colorOption = merch.selectedOptions?.find(o => o.name.toLowerCase() === "color");
      
      return {
        id: node.id,
        quantity: node.quantity,
        variantId: merch.id,
        selectedColor: colorOption ? { name: colorOption.value, hex: "#000000" } : { name: "Default", hex: "#000000" },
        product: {
          id: product.id,
          handle: product.handle,
          name: product.title,
          price: parseFloat(merch.price.amount),
          image: merch.image?.url || ""
        }
      };
    }) || []
  };
};

export const createCart = async (buyerIdentityData = null, lines = null) => {
  const input = {};
  if (buyerIdentityData) {
    // If a string is passed (legacy token), convert it.
    if (typeof buyerIdentityData === "string") {
      input.buyerIdentity = { customerAccessToken: buyerIdentityData };
    } else {
      input.buyerIdentity = { ...buyerIdentityData };
    }
    if (input.buyerIdentity && (!input.buyerIdentity.customerAccessToken || input.buyerIdentity.customerAccessToken === "undefined" || input.buyerIdentity.customerAccessToken === "null" || input.buyerIdentity.customerAccessToken === "[object Object]")) {
      delete input.buyerIdentity.customerAccessToken;
    }
  }
  if (lines) {
    input.lines = lines;
  }
  
  console.log("Cart Create Input:", input);
  
  const data = await shopifyFetch({
    query: CREATE_CART,
    variables: { input }
  });
  const res = transformShopifyCart(data?.cartCreate?.cart);
  if (data?.cartCreate?.userErrors && data.cartCreate.userErrors.length > 0) {
    res.userErrors = data.cartCreate.userErrors;
  }
  return res;
};

let globalCartMutationLock = false;

export const updateCartBuyerIdentity = async (cartId, buyerIdentityData, isRetry = false) => {
  const token = typeof buyerIdentityData === "string"
    ? buyerIdentityData
    : (buyerIdentityData?.customerAccessToken || localStorage.getItem("inam_shopify_customer_token"));

  if (!token || token === "undefined" || token === "null" || token === "[object Object]") {
    console.warn("Missing Shopify token");
    return null;
  }

  if (globalCartMutationLock && !isRetry) {
    console.warn("Cart mutation already running, returning immediately.");
    return null;
  }

  let buyerIdentity = typeof buyerIdentityData === "string" ? { customerAccessToken: buyerIdentityData } : { ...buyerIdentityData };
  if (buyerIdentity && (!buyerIdentity.customerAccessToken || buyerIdentity.customerAccessToken === "undefined" || buyerIdentity.customerAccessToken === "null" || buyerIdentity.customerAccessToken === "[object Object]")) {
    delete buyerIdentity.customerAccessToken;
  }

  try {
    globalCartMutationLock = true;
    const data = await shopifyFetch({
      query: CART_BUYER_IDENTITY_UPDATE,
      variables: {
        cartId,
        buyerIdentity
      }
    });

    const errors = data?.cartBuyerIdentityUpdate?.userErrors;
    if (errors && errors.length > 0) {
      const errorMsg = errors[0]?.message || "";
      if (!isRetry && (errorMsg.toLowerCase().includes("conflicted") || errorMsg.toLowerCase().includes("cart conflicted"))) {
        globalCartMutationLock = false;
        console.warn("The cart conflicted with another request. Retrying once after 1000ms...");
        await new Promise(r => setTimeout(r, 1000));
        return await updateCartBuyerIdentity(cartId, buyerIdentityData, true);
      }
      console.error("Cart buyer identity update errors:", errors);
    } else if (data?.cartBuyerIdentityUpdate?.cart) {
      console.log("[Cart Identity Updated]");
    }
    return transformShopifyCart(data?.cartBuyerIdentityUpdate?.cart);
  } finally {
    globalCartMutationLock = false;
  }
};

export const getCart = async (cartId) => {
  const data = await shopifyFetch({
    query: GET_CART,
    variables: { cartId }
  });
  return transformShopifyCart(data?.cart);
};

export const addToCart = async (cartId, variantId, quantity) => {
  const data = await shopifyFetch({
    query: ADD_TO_CART,
    variables: {
      cartId,
      lines: [{ merchandiseId: variantId, quantity }]
    }
  });
  return transformShopifyCart(data?.cartLinesAdd?.cart);
};

export const updateCartLine = async (cartId, lineId, quantity) => {
  const data = await shopifyFetch({
    query: UPDATE_CART_LINE,
    variables: {
      cartId,
      lines: [{ id: lineId, quantity }]
    }
  });
  return transformShopifyCart(data?.cartLinesUpdate?.cart);
};

export const removeCartLine = async (cartId, lineId) => {
  const data = await shopifyFetch({
    query: REMOVE_CART_LINE,
    variables: {
      cartId,
      lineIds: [lineId]
    }
  });
  return transformShopifyCart(data?.cartLinesRemove?.cart);
};

export const getShopPrimaryDomain = async () => {
  const data = await shopifyFetch({
    query: GET_SHOP_DOMAIN
  });
  return data?.shop?.primaryDomain?.url;
};
