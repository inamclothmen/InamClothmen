import { shopifyFetch } from "../lib/shopifyClient";
import { SEARCH_PRODUCTS } from "../lib/graphql";
import { transformShopifyProduct } from "./products";

export const searchProducts = async (query, first = 10) => {
  if (!query) return [];
  const data = await shopifyFetch({
    query: SEARCH_PRODUCTS,
    variables: { query, first }
  });
  return data?.products?.edges?.map(edge => transformShopifyProduct(edge.node)) || [];
};
