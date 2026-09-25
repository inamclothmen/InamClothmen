import { shopifyFetch } from "../lib/shopifyClient";
import { 
  CREATE_CART, 
  GET_CART, 
  ADD_TO_CART, 
  UPDATE_CART_LINE, 
  REMOVE_CART_LINE, 
  CART_DISCOUNT_CODES_UPDATE,
  CART_BUYER_IDENTITY_UPDATE, 
  GET_SHOP_DOMAIN 
} from "../lib/graphql";

// Helper to transform Shopify Cart to Local Cart format
export const transformShopifyCart = (shopifyCart) => {
  if (!shopifyCart) return { id: null, lines: [], checkoutUrl: "", totalQuantity: 0, cost: {}, buyerIdentity: null, discountCodes: [], discountAllocations: [] };
  return {
    id: shopifyCart.id,
    checkoutUrl: shopifyCart.checkoutUrl,
    buyerIdentity: shopifyCart.buyerIdentity,
    totalQuantity: shopifyCart.totalQuantity,
    cost: shopifyCart.cost || {},
    discountCodes: shopifyCart.discountCodes || [],
    discountAllocations: shopifyCart.discountAllocations || [],
    lines: shopifyCart.lines?.edges?.map(edge => {
      const node = edge.node;
      const merch = node.merchandise;
      const product = merch.product;
      const colorOption = merch.selectedOptions?.find(o => o.name.toLowerCase() === "color" || o.name.toLowerCase() === "colour");
      const isDefaultTitle = !merch.title || merch.title === "Default Title";
      
      const attributes = node.attributes || [];
      const lengthAttr = attributes.find(a => a.key?.toLowerCase() === "length" || a.key?.toLowerCase() === "fabric length")?.value;
      const rateAttr = attributes.find(a => a.key?.toLowerCase() === "rate")?.value;
      const parsedMeter = lengthAttr ? parseFloat(lengthAttr) : null;
      const isMeterSelling = Boolean(
        lengthAttr || 
        attributes.some(a => a.key === "isMeterSelling" && a.value === "true")
      );

      return {
        id: node.id,
        quantity: node.quantity,
        variantId: merch.id,
        variantTitle: isDefaultTitle ? "" : merch.title,
        selectedOptions: merch.selectedOptions || [],
        selectedColor: colorOption ? { name: colorOption.value, hex: "#000000" } : { name: "Default", hex: "#000000" },
        attributes: attributes,
        meterLength: !isNaN(parsedMeter) && parsedMeter > 0 ? parsedMeter : null,
        isMeterSelling: isMeterSelling,
        lengthDisplay: lengthAttr || null,
        rateDisplay: rateAttr || null,
        discountAllocations: node.discountAllocations || [],
        product: {
          id: product.id,
          handle: product.handle,
          name: product.title,
          price: parseFloat(merch.price?.amount || 0),
          image: merch.image?.url || ""
        }
      };
    }) || []
  };
};

export const createCart = async (buyerIdentityData = null, lines = null, discountCodes = null) => {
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
  
  // Attach saved discount code from storage or argument
  const activeDiscount = discountCodes !== null 
    ? discountCodes 
    : (() => {
        try {
          const saved = localStorage.getItem("shopify_discount_code");
          return saved ? [saved.trim().toUpperCase()] : null;
        } catch {
          return null;
        }
      })();

  if (activeDiscount && activeDiscount.length > 0) {
    input.discountCodes = activeDiscount;
  }
  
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

export const updateCartDiscountCodes = async (cartId, discountCodes) => {
  if (!cartId) return null;
  const codes = Array.isArray(discountCodes) 
    ? discountCodes 
    : (discountCodes ? [discountCodes] : []);

  const data = await shopifyFetch({
    query: CART_DISCOUNT_CODES_UPDATE,
    variables: {
      cartId,
      discountCodes: codes
    }
  });
  const res = transformShopifyCart(data?.cartDiscountCodesUpdate?.cart);
  if (data?.cartDiscountCodesUpdate?.userErrors && data.cartDiscountCodesUpdate.userErrors.length > 0) {
    res.userErrors = data.cartDiscountCodesUpdate.userErrors;
  }
  return res;
};

let globalCartMutationLock = false;

export const updateCartBuyerIdentity = async (cartId, buyerIdentityData, isRetry = false) => {
  const token = typeof buyerIdentityData === "string"
    ? buyerIdentityData
    : (buyerIdentityData?.customerAccessToken || localStorage.getItem("inam_shopify_customer_token"));

  if (!token || token === "undefined" || token === "null" || token === "[object Object]") {
    return null;
  }

  if (globalCartMutationLock && !isRetry) {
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
        await new Promise(r => setTimeout(r, 1000));
        return await updateCartBuyerIdentity(cartId, buyerIdentityData, true);
      }
    } else if (data?.cartBuyerIdentityUpdate?.cart) {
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

export const addToCart = async (cartId, variantId, quantity, customAttributes = []) => {
  const lineInput = { 
    merchandiseId: variantId, 
    quantity: typeof quantity === "number" && Number.isInteger(quantity) && quantity > 0 ? quantity : 1 
  };
  if (customAttributes && customAttributes.length > 0) {
    lineInput.attributes = customAttributes;
  }
  const data = await shopifyFetch({
    query: ADD_TO_CART,
    variables: {
      cartId,
      lines: [lineInput]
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
