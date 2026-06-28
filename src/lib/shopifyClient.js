/**
 * Shopify Headless Client
 */

const domain = import.meta.env.VITE_SHOPIFY_STORE_DOMAIN;
const storefrontAccessToken = import.meta.env.VITE_SHOPIFY_STOREFRONT_TOKEN;

export async function shopifyFetch({ query, variables = {} }) {
  if (!domain || !storefrontAccessToken) {
    console.warn("Shopify credentials are not set in environment variables.");
  }
  const endpoint = `https://${domain}/api/2024-01/graphql.json`;

  try {
    console.log("GraphQL Query:", query);
    console.log("GraphQL Variables:", variables);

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
      console.error("Shopify GraphQL Errors:", json.errors);
      throw new Error("Shopify GraphQL Errors: " + json.errors.map((e) => e.message).join(", "));
    }

    return json.data;
  } catch (error) {
    console.error("Error in shopifyFetch:", error);
    throw error;
  }
}
