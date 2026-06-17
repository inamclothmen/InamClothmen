import { shopifyFetch } from "../lib/shopifyClient";
import { GET_ALL_PRODUCTS, GET_PRODUCT_BY_HANDLE } from "../lib/graphql";

// Mapper to transform Shopify Product node into the expected internal structure
export const transformShopifyProduct = (node) => {
  if (!node) return null;
  const firstVariant = node.variants?.edges?.[0]?.node;
  const price = firstVariant?.price?.amount ? parseFloat(firstVariant.price.amount) : 0;
  const originalPrice = firstVariant?.compareAtPrice?.amount ? parseFloat(firstVariant.compareAtPrice.amount) : price;

  const images = node.images?.edges?.map(edge => edge.node.url) || [];
  if (images.length === 0 && node.featuredImage) images.push(node.featuredImage.url);

  // Dynamic Color Extraction
  let colors = [];
  if (node.options) {
    const colorOption = node.options.find(opt => opt.name.toLowerCase() === 'color' || opt.name.toLowerCase() === 'colour');
    if (colorOption && colorOption.values) {
      colors = colorOption.values.map(val => ({ name: val, hex: val.toLowerCase() }));
    }
  }

  // Dynamic Fabric Extraction (Metafields -> Tags -> Product Type)
  let fabric = node.metafield_fabric?.value;
  if (!fabric && node.tags && node.tags.length > 0) {
    const knownFabrics = ['Cotton', 'Boski', 'Wash & Wear', 'Lawn', 'Silk', 'Japanese', 'Pakistani', 'Turkish'];
    const matchingTag = node.tags.find(tag => knownFabrics.some(kf => tag.toLowerCase() === kf.toLowerCase()));
    if (matchingTag) fabric = matchingTag;
  }
  if (!fabric && node.productType) {
    fabric = node.productType;
  }

  return {
    id: node.id,
    handle: node.handle,
    name: node.title,
    category: node.productType || "uncategorized",
    price: price,
    originalPrice: originalPrice > price ? originalPrice : undefined,
    description: node.description,
    longDescription: node.descriptionHtml,
    image: node.featuredImage?.url || images[0] || "",
    images: images,
    colors: colors,
    specs: [],
    fabricDetails: {},
    fabric: fabric || "Unspecified",
    tags: node.tags || [],
    rating: 0,
    reviewsCount: 0,
    // Add Shopify specific raw data if needed
    variants: node.variants?.edges?.map(e => e.node) || []
  };
};

export const getAllProducts = async (first = 50) => {
  const data = await shopifyFetch({
    query: GET_ALL_PRODUCTS,
    variables: { first }
  });
  return data?.products?.edges?.map(edge => transformShopifyProduct(edge.node)) || [];
};

export const getProductByHandle = async (handle) => {
  const data = await shopifyFetch({
    query: GET_PRODUCT_BY_HANDLE,
    variables: { handle }
  });
  return transformShopifyProduct(data?.product);
};
