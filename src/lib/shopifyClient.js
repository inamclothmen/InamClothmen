/**
 * Shopify Headless Client
 */

const domain = import.meta.env.VITE_SHOPIFY_STORE_DOMAIN;
const storefrontAccessToken = import.meta.env.VITE_SHOPIFY_STOREFRONT_TOKEN;

export async function shopifyFetch({ query, variables = {} }) {
  if (!domain || !storefrontAccessToken) {
  }
  const endpoint = `https://${domain}/api/2024-01/graphql.json`;

  try {

    const isBadToken = (t) => !t || typeof t !== "string" || t.trim() === "" || t === "undefined" || t === "null" || t === "[object Object]";
    if (variables && "customerAccessToken" in variables) {
      if (isBadToken(variables.customerAccessToken)) {
        return null;
      }
    }
    if (variables?.buyerIdentity?.customerAccessToken && isBadToken(variables.buyerIdentity.customerAccessToken)) {
      delete variables.buyerIdentity.customerAccessToken;
    }
    if (variables?.input?.buyerIdentity?.customerAccessToken && isBadToken(variables.input.buyerIdentity.customerAccessToken)) {
      delete variables.input.buyerIdentity.customerAccessToken;
    }

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Storefront-Access-Token": storefrontAccessToken,
      },
      body: JSON.stringify({ query, variables }),
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Network error ${response.status}: ${text}`);
    }

    const json = await response.json();

    if (json.errors) {
      throw new Error("Shopify GraphQL Errors: " + json.errors.map((e) => e.message).join(", "));
    }

    return json.data;
  } catch (error) {
    throw error;
  }
}
