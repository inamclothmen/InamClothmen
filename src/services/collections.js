import { shopifyFetch } from "../lib/shopifyClient";
import { GET_COLLECTION_BY_HANDLE } from "../lib/graphql";
import { transformShopifyProduct } from "./products";

export const getCollectionByHandle = async (handle, first = 250) => {
  console.log("GraphQL Query:", GET_COLLECTION_BY_HANDLE);
  const data = await shopifyFetch({
    query: GET_COLLECTION_BY_HANDLE,
    variables: { handle, first }
  });
  
  if (!data?.collection) return null;

  const collection = data.collection;
  return {
    id: collection.id,
    handle: collection.handle,
    title: collection.title,
    description: collection.description,
    image: collection.image?.url || null,
    products: collection.products?.edges?.map(edge => transformShopifyProduct(edge.node)) || []
  };
};
