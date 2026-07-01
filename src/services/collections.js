import { shopifyFetch } from "../lib/shopifyClient";
import { GET_COLLECTION_BY_HANDLE } from "../lib/graphql";
import { transformShopifyProduct } from "./products";

export const getCollectionByHandle = async (handle, first = 250) => {
  const lookupHandle = handle === "all-season-fabric" ? "all-season-fabrics" : handle;
  console.log("GraphQL Query:", GET_COLLECTION_BY_HANDLE);
  let data = await shopifyFetch({
    query: GET_COLLECTION_BY_HANDLE,
    variables: { handle: lookupHandle, first }
  });

  if (!data?.collection && lookupHandle === "all-season-fabrics") {
    data = await shopifyFetch({
      query: GET_COLLECTION_BY_HANDLE,
      variables: { handle: "all-season-fabric", first }
    });
  }
  
  if (!data?.collection) return null;

  const collection = data.collection;
  const standardizedHandle = (lookupHandle === "all-season-fabrics" || collection.handle === "all-season-fabric") ? "all-season-fabrics" : collection.handle;
  return {
    id: collection.id,
    handle: standardizedHandle,
    title: collection.title,
    description: collection.description,
    image: collection.image?.url || null,
    products: collection.products?.edges?.map(edge => transformShopifyProduct(edge.node)) || []
  };
};
