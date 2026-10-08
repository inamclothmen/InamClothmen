import { shopifyFetch } from "../lib/shopifyClient";
import { GET_COLLECTION_BY_HANDLE, GET_COLLECTION_IMAGES, GET_SHOP_BY_COLLECTION_METAOBJECTS, GET_BEST_COLLECTION_METAOBJECTS } from "../lib/graphql";
import { transformShopifyProduct } from "./products";

const collectionCache = new Map();

export const getCollectionByHandle = async (handle, first = 250) => {
  let lookupHandle = handle === "all-season-fabric" ? "all-season-fabrics" : handle;
  if (lookupHandle === "instagramsell") lookupHandle = "instagram-sell";
  const cacheKey = `${lookupHandle}_${first}`;
  if (collectionCache.has(cacheKey)) {
    return collectionCache.get(cacheKey);
  }

  let data = await shopifyFetch({
    query: GET_COLLECTION_BY_HANDLE,
    variables: { handle: lookupHandle, first }
  });

  if (!data?.collection && lookupHandle === "instagram-sell") {
    data = await shopifyFetch({
      query: GET_COLLECTION_BY_HANDLE,
      variables: { handle: "instagramsell", first }
    });
  }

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
  if (lookupHandle === "instagram-sell" || lookupHandle === "instagramsell" || collection.handle === "instagram-sell" || collection.handle === "instagramsell") standardizedHandle = "instagram-sell";
  if (lookupHandle === "jj-caps" || collection.handle === "koofi-caps" || collection.handle === "jj-caps") standardizedHandle = lookupHandle === "jj-caps" ? "jj-caps" : collection.handle;

  const collIsMeterSelling = collection.metafield_meter_wise?.value === "true" || collection.metafield_meter_wise?.value === true;
  const collMinMeter = collection.metafield_min_meter?.value ? parseFloat(collection.metafield_min_meter.value) : undefined;
  const collMeterStep = collection.metafield_meter_step?.value ? parseFloat(collection.metafield_meter_step.value) : undefined;
  const collMaxMeter = (collection.metafield_max_meter?.value || collection.metafield_inventory?.value)
    ? parseFloat(collection.metafield_max_meter?.value || collection.metafield_inventory?.value)
    : undefined;

  const result = {
    id: collection.id,
    handle: standardizedHandle,
    title: collection.title,
    description: collection.description,
    image: collection.image?.url || null,
    isMeterSelling: collIsMeterSelling,
    minimumMeter: collMinMeter || 1.6,
    meterStep: collMeterStep || 0.5,
    maximumMeter: collMaxMeter,
    products: collection.products?.edges?.map(edge => {
      const p = transformShopifyProduct(edge.node);
      const isMeter = p.isMeterSelling || collIsMeterSelling;
      return { 
        ...p, 
        _collectionHandle: standardizedHandle,
        isMeterSelling: isMeter,
        minimumMeter: p.minimumMeter || collMinMeter || 1.6,
        meterStep: p.meterStep || collMeterStep || 0.5,
        maximumMeter: p.maximumMeter || collMaxMeter
      };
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

export const fetchShopByCollectionMetaobjects = async () => {
  const cacheKey = "shop_by_collection_metaobjects";
  if (collectionCache.has(cacheKey)) {
    return collectionCache.get(cacheKey);
  }

  // Check sessionStorage for instant first render
  if (typeof window !== "undefined") {
    try {
      const cached = sessionStorage.getItem("cached_shop_by_collection");
      if (cached && cached !== "undefined" && cached !== "null") {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          collectionCache.set(cacheKey, parsed);
        }
      }
    } catch (_) {}
  }

  try {
    const data = await shopifyFetch({
      query: GET_SHOP_BY_COLLECTION_METAOBJECTS,
      variables: { type: "shop_by_collection", first: 50 }
    });

    const edges = data?.metaobjects?.edges || [];
    const items = [];

    for (const { node } of edges) {
      const collField = node.fields?.find(f => f.key === "collection");
      const imgField = node.fields?.find(f => f.key === "image" || f.key === "collection_image" || f.key === "banner");
      const orderField = node.fields?.find(f => f.key === "order" || f.key === "display_order");
      const titleField = node.fields?.find(f => f.key === "heading" || f.key === "title" || f.key === "name");
      const subHeadingField = node.fields?.find(f => f.key === "sub_heading" || f.key === "subheading" || f.key === "subtitle" || f.key === "sub_title");

      const collRef = collField?.reference;
      const mediaImgRef = imgField?.reference?.image?.url;
      const directImg = imgField?.value?.startsWith("http") ? imgField.value : null;

      const title = titleField?.value || collRef?.title || node.handle || "Collection";
      const subHeading = subHeadingField?.value || collRef?.description || "";
      const handle = collRef?.handle || node.handle || "all";
      const image = mediaImgRef || directImg || collRef?.image?.url || "";
      const order = orderField?.value ? parseInt(orderField.value, 10) : 999;
      const description = collRef?.description || "";

      items.push({
        id: node.id,
        handle,
        title: title.trim(),
        subHeading: subHeading.trim(),
        image,
        order,
        description
      });
    }

    items.sort((a, b) => a.order - b.order);
    collectionCache.set(cacheKey, items);

    if (typeof window !== "undefined" && items.length > 0) {
      try {
        sessionStorage.setItem("cached_shop_by_collection", JSON.stringify(items));
      } catch (_) {}
    }

    return items;
  } catch (err) {
    console.warn("[ShopByCollection] Metaobject query failed:", err);
    return collectionCache.get(cacheKey) || [];
  }
};

export const FALLBACK_BEST_COLLECTIONS = [
  {
    id: "fallback_armani",
    handle: "armani-embroidery",
    title: "Armani Embroidery",
    image: "https://cdn.shopify.com/s/files/1/0982/9436/6578/files/Luxury_Embroidered_Textile_Layers.png?v=1791282135",
    order: 1
  },
  {
    id: "fallback_giza",
    handle: "giza-cotton",
    title: "Giza Cotton",
    image: "https://cdn.shopify.com/s/files/1/0982/9436/6578/files/Luxurious_Pastel_Fabric_Collection.png?v=1791282135",
    order: 2
  }
];

export const getCachedBestCollections = () => {
  const cacheKey = "best_collection_metaobjects";
  if (collectionCache.has(cacheKey)) {
    return collectionCache.get(cacheKey);
  }
  if (typeof window !== "undefined") {
    try {
      const cached = sessionStorage.getItem("cached_best_collection");
      if (cached && cached !== "undefined" && cached !== "null") {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          collectionCache.set(cacheKey, parsed);
          return parsed;
        }
      }
    } catch (_) {}
  }
  return FALLBACK_BEST_COLLECTIONS;
};

export const fetchBestCollectionMetaobjects = async () => {
  const cacheKey = "best_collection_metaobjects";
  if (collectionCache.has(cacheKey)) {
    return collectionCache.get(cacheKey);
  }

  // Check sessionStorage for instant first render
  if (typeof window !== "undefined") {
    try {
      const cached = sessionStorage.getItem("cached_best_collection");
      if (cached && cached !== "undefined" && cached !== "null") {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          collectionCache.set(cacheKey, parsed);
        }
      }
    } catch (_) {}
  }

  try {
    const data = await shopifyFetch({
      query: GET_BEST_COLLECTION_METAOBJECTS,
      variables: { type: "best_collection", first: 50 }
    });

    const edges = data?.metaobjects?.edges || [];
    const items = [];

    for (const { node } of edges) {
      const collField = node.fields?.find(f => f.key === "add_collection" || f.key === "collection");
      const imgField = node.fields?.find(f => f.key === "image_banner" || f.key === "image" || f.key === "banner");
      const orderField = node.fields?.find(f => f.key === "order" || f.key === "display_order");
      const titleField = node.fields?.find(f => f.key === "name" || f.key === "display_name" || f.key === "title" || f.key === "heading");

      const collRef = collField?.reference;
      const mediaImgRef = imgField?.reference?.image?.url;
      const directImg = imgField?.value?.startsWith("http") ? imgField.value : null;

      const title = titleField?.value || collRef?.title || node.handle || "Collection";
      const handle = collRef?.handle || node.handle || "all";
      const image = mediaImgRef || directImg || collRef?.image?.url || "";
      const order = orderField?.value ? parseInt(orderField.value, 10) : 999;
      const description = collRef?.description || "";

      items.push({
        id: node.id,
        handle,
        title,
        image,
        order,
        description
      });
    }

    items.sort((a, b) => a.order - b.order);
    collectionCache.set(cacheKey, items);

    if (typeof window !== "undefined" && items.length > 0) {
      try {
        sessionStorage.setItem("cached_best_collection", JSON.stringify(items));
      } catch (_) {}
    }

    return items;
  } catch (err) {
    console.warn("[BestCollection] Metaobject query failed:", err);
    return collectionCache.get(cacheKey) || FALLBACK_BEST_COLLECTIONS;
  }
};


