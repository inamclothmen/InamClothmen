import { shopifyFetch } from "../lib/shopifyClient";
import { GET_COLLECTION_BY_HANDLE, GET_COLLECTION_IMAGES } from "../lib/graphql";
import { transformShopifyProduct } from "./products";

const collectionCache = new Map();

export const getCollectionByHandle = async (handle, first = 250) => {
  const lookupHandle = handle === "all-season-fabric" ? "all-season-fabrics" : handle;
  const cacheKey = `${lookupHandle}_${first}`;
  if (collectionCache.has(cacheKey)) {
    return collectionCache.get(cacheKey);
  }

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

  if (!data?.collection && (lookupHandle === "jj-caps" || lookupHandle === "jj-cap" || lookupHandle === "caps" || lookupHandle === "koofi-caps")) {
    const altCap = lookupHandle === "koofi-caps" ? "jj-caps" : "koofi-caps";
    data = await shopifyFetch({
      query: GET_COLLECTION_BY_HANDLE,
      variables: { handle: altCap, first }
    });
  }

  if (!data?.collection && (lookupHandle === "sale-discount" || lookupHandle === "sale")) {
    const altSale = lookupHandle === "sale-discount" ? "sale" : "sale-discount";
    data = await shopifyFetch({
      query: GET_COLLECTION_BY_HANDLE,
      variables: { handle: altSale, first }
    });
  }
  
  if (!data?.collection) return null;

  const collection = data.collection;
  let standardizedHandle = collection.handle;
  if (lookupHandle === "all-season-fabrics" || collection.handle === "all-season-fabric") standardizedHandle = "all-season-fabrics";
  if (lookupHandle === "sale-discount" || collection.handle === "sale") standardizedHandle = "sale-discount";
  if (lookupHandle === "jj-caps" || collection.handle === "koofi-caps" || collection.handle === "jj-caps") standardizedHandle = lookupHandle === "jj-caps" ? "jj-caps" : collection.handle;

  const result = {
    id: collection.id,
    handle: standardizedHandle,
    title: collection.title,
    description: collection.description,
    image: collection.image?.url || null,
    products: collection.products?.edges?.map(edge => {
      const p = transformShopifyProduct(edge.node);
      return { ...p, _collectionHandle: standardizedHandle };
    }) || []
  };

  collectionCache.set(cacheKey, result);
  return result;
};

export const getCollectionImages = async (first = 10) => {
  const cacheKey = `images_${first}`;
  if (collectionCache.has(cacheKey)) {
    return collectionCache.get(cacheKey);
  }

  const data = await shopifyFetch({
    query: GET_COLLECTION_IMAGES,
    variables: { first }
  });

  if (!data?.collections?.edges) return [];

  const mappedCollections = data.collections.edges.map(edge => ({
    id: edge.node.id,
    title: edge.node.title,
    handle: edge.node.handle,
    imageUrl: edge.node.image?.url || null,
    altText: edge.node.image?.altText || null
  }));

  collectionCache.set(cacheKey, mappedCollections);
  return mappedCollections;
};
