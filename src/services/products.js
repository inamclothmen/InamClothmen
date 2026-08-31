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

  // Dynamic Options extraction
  const rawOptions = node.options || [];
  const options = rawOptions
    .filter(opt => opt && opt.name && !(opt.name.toLowerCase() === 'title' && opt.values?.[0] === 'Default Title'))
    .map(opt => ({
      name: opt.name,
      values: opt.values || []
    }));

  // Dynamic Variants extraction
  const variants = node.variants?.edges?.map(edge => {
    const v = edge.node;
    const vPrice = v.price?.amount ? parseFloat(v.price.amount) : price;
    const vComparePrice = v.compareAtPrice?.amount ? parseFloat(v.compareAtPrice.amount) : undefined;
    return {
      id: v.id,
      title: v.title,
      availableForSale: v.availableForSale ?? true,
      price: vPrice,
      originalPrice: vComparePrice && vComparePrice > vPrice ? vComparePrice : undefined,
      selectedOptions: v.selectedOptions || [],
      image: v.image?.url || null
    };
  }) || [];

  // Dynamic Color Extraction
  let colors = [];
  const colorOption = options.find(opt => opt.name.toLowerCase() === 'color' || opt.name.toLowerCase() === 'colour');
  if (colorOption && colorOption.values && colorOption.values.length > 0) {
    colors = colorOption.values.map(val => ({ name: val, hex: val.toLowerCase() }));
  }

  // Dynamic Fabric Extraction (Metafields -> Options -> Tags -> Product Type)
  let fabric = node.metafield_fabric?.value;
  if (!fabric) {
    const fabricOpt = options.find(opt => opt.name.toLowerCase() === 'fabric' || opt.name.toLowerCase() === 'material');
    if (fabricOpt && fabricOpt.values && fabricOpt.values.length > 0) {
      fabric = fabricOpt.values[0];
    }
  }
  if (!fabric && node.tags && node.tags.length > 0) {
    const knownFabrics = ['Cotton', 'Boski', 'Wash & Wear', 'Lawn', 'Silk', 'Japanese', 'Turkish'];
    const matchingTag = node.tags.find(tag => knownFabrics.some(kf => tag.toLowerCase() === kf.toLowerCase()));
    if (matchingTag) fabric = matchingTag;
  }
  if (!fabric && node.productType) {
    fabric = node.productType;
  }

  // Dynamic Collection Extraction
  const rawCollections = node.collections?.edges?.map(e => e.node) || [];
  const primaryCollection = rawCollections.find(c => c.handle !== 'frontpage' && c.handle !== 'all') || rawCollections[0];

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
    options: options,
    variants: variants,
    availableForSale:
      node.availableForSale !== undefined
        ? node.availableForSale
        : variants.length > 0
        ? variants.some((v) => v.availableForSale !== false)
        : true,
    collections: rawCollections,
    collectionTitle: primaryCollection?.title || null,
    collectionHandle: primaryCollection?.handle || null,
    _collectionTitle: primaryCollection?.title || null,
    _collectionHandle: primaryCollection?.handle || null
  };
};

export const FALLBACK_STITCHED_PRODUCTS = [];

export const getAllProducts = async (first = 50) => {
  const data = await shopifyFetch({
    query: GET_ALL_PRODUCTS,
    variables: { first }
  });
  const shopifyProducts = data?.products?.edges?.map(edge => transformShopifyProduct(edge.node)) || [];
  return shopifyProducts;
};

export const getProductByHandle = async (handle) => {
  const data = await shopifyFetch({
    query: GET_PRODUCT_BY_HANDLE,
    variables: { handle }
  });
  const prod = transformShopifyProduct(data?.product);
  return prod || null;
};
