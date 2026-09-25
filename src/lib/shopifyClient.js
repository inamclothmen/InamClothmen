/**
 * Shopify Headless Client
 */

const domain = (typeof import.meta !== "undefined" && import.meta.env?.VITE_SHOPIFY_STORE_DOMAIN) || "ipstjh-tv.myshopify.com";
const storefrontAccessToken = (typeof import.meta !== "undefined" && import.meta.env?.VITE_SHOPIFY_STOREFRONT_TOKEN) || "1e8b3b69d68a789d8b8b0a4c3c261148";

// Request Deduplication and Caching
const pendingRequests = new Map();
const cacheMap = new Map();

export async function shopifyFetch({ query, variables = {}, bypassCache = false }) {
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

    const isMutation = query.trim().startsWith("mutation");
    const shouldCache = !bypassCache && !isMutation;
    const requestKey = JSON.stringify({ query, variables });

    // 1. Return cached result if available and allowed
    if (shouldCache && cacheMap.has(requestKey)) {
      return cacheMap.get(requestKey);
    }

    // 2. Return in-flight promise to deduplicate concurrent requests
    if (shouldCache && pendingRequests.has(requestKey)) {
      return pendingRequests.get(requestKey);
    }

    const abortController = new AbortController();
    const fetchPromise = fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Storefront-Access-Token": storefrontAccessToken,
      },
      body: JSON.stringify({ query, variables }),
      signal: abortController.signal
    })
    .then(async (response) => {
      if (!response.ok) {
        const text = await response.text();
        throw new Error(`Network error ${response.status}: ${text}`);
      }
      const json = await response.json();
      if (json.errors && !json.data) {
        throw new Error("Shopify GraphQL Errors: " + json.errors.map((e) => e.message).join(", "));
      }
      
      // Store in persistent session cache
      if (shouldCache && json.data) {
        cacheMap.set(requestKey, json.data);
      }
      
      return json.data;
    })
    .finally(() => {
      pendingRequests.delete(requestKey);
    });

    if (shouldCache) {
      pendingRequests.set(requestKey, fetchPromise);
    }

    return fetchPromise;
  } catch (error) {
    if (error.name === 'AbortError') return null;
    throw error;
  }
}
