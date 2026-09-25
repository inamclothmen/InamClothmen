import { shopifyFetch } from "../lib/shopifyClient.js";
import { GET_ALL_PRODUCTS, GET_PRODUCT_BY_HANDLE } from "../lib/graphql.js";
import { getColorHex } from "../utils/colorUtils.js";

// Mapper to transform Shopify Product node into the expected internal structure
export const transformShopifyProduct = (node) => {
  if (!node) return null;
  const firstVariant = node.variants?.edges?.[0]?.node;
  const price = firstVariant?.price?.amount ? parseFloat(firstVariant.price.amount) : 0;
  const originalPrice = firstVariant?.compareAtPrice?.amount ? parseFloat(firstVariant.compareAtPrice.amount) : price;

  // Extract Media (Images & Videos) from Shopify media connection
  const mediaList = [];
  const rawMediaEdges = node.media?.edges || [];

  if (rawMediaEdges.length > 0) {
    for (const edge of rawMediaEdges) {
      const m = edge.node;
      if (!m) continue;

      if (m.mediaContentType === 'VIDEO') {
        const mp4Sources = (m.sources || []).filter(
          s => s.format === 'mp4' || s.mimeType?.includes('mp4')
        );
        // Prefer highest available resolution (1080p -> 720p -> 480p)
        const bestSource =
          mp4Sources.find(s => s.height === 1080) ||
          mp4Sources.find(s => s.height === 720) ||
          mp4Sources[0] ||
          m.sources?.[0];

        if (bestSource?.url) {
          mediaList.push({
            type: 'video',
            id: m.id,
            url: bestSource.url,
            sources: m.sources || [],
            previewImage: m.previewImage?.url || '',
            alt: m.alt || node.title || 'Product video'
          });
        }
      } else if (m.mediaContentType === 'IMAGE' || m.image?.url) {
        mediaList.push({
          type: 'image',
          id: m.id,
          url: m.image?.url || '',
          previewImage: m.image?.url || '',
          alt: m.image?.altText || m.alt || node.title || ''
        });
      } else if (m.mediaContentType === 'EXTERNAL_VIDEO') {
        mediaList.push({
          type: 'external_video',
          id: m.id,
          embedUrl: m.embedUrl,
          host: m.host,
          previewImage: m.previewImage?.url || '',
          alt: m.alt || node.title || 'External video'
        });
      }
    }
  }

  // Fallback / legacy images mapping
  let images = [];
  if (mediaList.length > 0) {
    images = mediaList.map(m => m.previewImage || m.url).filter(Boolean);
  } else {
    images = node.images?.edges?.map(edge => edge.node.url) || [];
  }
  if (images.length === 0 && node.featuredImage?.url) {
    images.push(node.featuredImage.url);
  }

  const videoItem = mediaList.find(m => m.type === 'video' || m.type === 'external_video') || null;

  const SIZE_ORDER = ["xs", "s", "m", "l", "xl", "2xl", "xxl", "3xl", "xxxl", "4xl", "xxxxl"];
  const sortOptionValues = (optName, values) => {
    if (!Array.isArray(values)) return [];
    const nameLow = (optName || "").toLowerCase();
    const isClothingSize = nameLow === "size" && values.some(v => SIZE_ORDER.includes(String(v).toLowerCase().trim()));
    if (isClothingSize) {
      return [...values].sort((a, b) => {
        const idxA = SIZE_ORDER.indexOf(String(a).toLowerCase().trim());
        const idxB = SIZE_ORDER.indexOf(String(b).toLowerCase().trim());
        if (idxA !== -1 && idxB !== -1) return idxA - idxB;
        if (idxA !== -1) return -1;
        if (idxB !== -1) return 1;
        return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });
      });
    }
    return [...values].sort((a, b) =>
      String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' })
    );
  };

  // Dynamic Options extraction with sorted values
  const rawOptions = node.options || [];
  const options = rawOptions
    .filter(opt => opt && opt.name && !(opt.name.toLowerCase() === 'title' && opt.values?.[0] === 'Default Title'))
    .map(opt => ({
      id: opt.id,
      name: opt.name,
      values: sortOptionValues(opt.name, opt.values),
      optionValues: opt.optionValues || []
    }));

  // Dynamic Variants extraction sorted by title sequence
  const variants = (node.variants?.edges?.map(edge => {
    const v = edge.node;
    const vPrice = v.price?.amount ? parseFloat(v.price.amount) : price;
    const vComparePrice = v.compareAtPrice?.amount ? parseFloat(v.compareAtPrice.amount) : undefined;
    const vQty = typeof v.quantityAvailable === "number" ? v.quantityAvailable : (v.quantityAvailable != null ? Number(v.quantityAvailable) : null);
    return {
      id: v.id,
      title: v.title,
      availableForSale: v.availableForSale ?? true,
      quantityAvailable: vQty,
      price: vPrice,
      originalPrice: vComparePrice && vComparePrice > vPrice ? vComparePrice : undefined,
      selectedOptions: v.selectedOptions || [],
      image: v.image?.url || null
    };
  }) || []).sort((a, b) =>
    (a.title || "").localeCompare(b.title || "", undefined, { numeric: true, sensitivity: 'base' })
  );

  // 1. Dynamic Extraction from Shopify Category Metafields (shopify.color-pattern)
  const categorySwatches = [];
  const catNodes = node.categoryColor?.references?.nodes || [];
  for (const catNode of catNodes) {
    const fields = catNode.fields || [];
    const label = fields.find(f => f.key === 'label')?.value;
    const color = fields.find(f => f.key === 'color')?.value;
    const imgField = fields.find(f => f.key === 'image' || f.key === 'pattern');
    const imgUrl = imgField?.reference?.image?.url || null;
    if (label || color) {
      categorySwatches.push({
        name: label || 'Standard Color',
        hex: color || null,
        image: imgUrl
      });
    }
  }

  // 2. Dynamic Color Extraction from Variant Options & Swatches
  let colors = [];
  const colorOption = options.find(opt => opt.name.toLowerCase() === 'color' || opt.name.toLowerCase() === 'colour');
  if (colorOption) {
    if (colorOption.optionValues && colorOption.optionValues.length > 0) {
      colors = colorOption.optionValues
        .filter(ov => ov.name && !ov.name.startsWith('#'))
        .map(ov => {
          let hex = ov.swatch?.color;
          let img = ov.swatch?.image?.previewImage?.url;

          // If no option swatch, look in category metafield swatches
          if (!hex) {
            const matchedCat = categorySwatches.find(
              cs => cs.name && cs.name.toLowerCase().trim() === ov.name.toLowerCase().trim()
            );
            if (matchedCat) {
              hex = matchedCat.hex;
              img = img || matchedCat.image;
            }
          }

          // Check if option value itself is a hex code
          if (!hex && /^#([0-9A-F]{3}){1,2}$/i.test(ov.name)) {
            hex = ov.name;
          }

          return {
            name: ov.name,
            hex: hex || getColorHex(ov.name),
            image: img || null
          };
        });
    } else if (colorOption.values && colorOption.values.length > 0) {
      colors = colorOption.values
        .filter(val => !val.startsWith('#'))
        .map(val => {
          const matchedCat = categorySwatches.find(
            cs => cs.name && cs.name.toLowerCase().trim() === val.toLowerCase().trim()
          );
          return {
            name: val,
            hex: matchedCat?.hex || (val.startsWith('#') ? val : getColorHex(val)),
            image: matchedCat?.image || null
          };
        });
    }
  }

  // 3. If product has no variant color options, but has Category Metafield swatches, use them!
  if (colors.length === 0 && categorySwatches.length > 0) {
    colors = categorySwatches.map(cs => ({
      name: cs.name,
      hex: cs.hex || getColorHex(cs.name),
      image: cs.image || null
    }));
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

  // Dynamic Meter-wise Selling Detection
  let isMeterSelling = false;
  let minimumMeter = 1.6;
  let meterStep = 0.5;
  let maximumMeter = undefined;

  // 1. Check all attached collections
  for (const coll of rawCollections) {
    const val = coll?.metafield_meter_wise?.value;
    if (val === "true" || val === true) {
      isMeterSelling = true;
      if (coll.metafield_min_meter?.value) {
        const pMin = parseFloat(coll.metafield_min_meter.value);
        if (!isNaN(pMin) && pMin > 0) minimumMeter = pMin;
      }
      if (coll.metafield_meter_step?.value) {
        const pStep = parseFloat(coll.metafield_meter_step.value);
        if (!isNaN(pStep) && pStep > 0) meterStep = pStep;
      }
      if (coll.metafield_max_meter?.value || coll.metafield_inventory?.value) {
        const pMax = parseFloat(coll.metafield_max_meter?.value || coll.metafield_inventory?.value);
        if (!isNaN(pMax) && pMax > 0) maximumMeter = pMax;
      }
      break;
    }
  }

  // 2. Check product-level metafield
  if (node.metafield_meter_wise?.value === "true" || node.metafield_meter_wise?.value === true) {
    isMeterSelling = true;
    if (node.metafield_min_meter?.value) {
      const pMin = parseFloat(node.metafield_min_meter.value);
      if (!isNaN(pMin) && pMin > 0) minimumMeter = pMin;
    }
    if (node.metafield_meter_step?.value) {
      const pStep = parseFloat(node.metafield_meter_step.value);
      if (!isNaN(pStep) && pStep > 0) meterStep = pStep;
    }
    if (node.metafield_max_meter?.value || node.metafield_inventory?.value) {
      const pMax = parseFloat(node.metafield_max_meter?.value || node.metafield_inventory?.value);
      if (!isNaN(pMax) && pMax > 0) maximumMeter = pMax;
    }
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
    media: mediaList.length > 0 ? mediaList : images.map((url, idx) => ({
      type: 'image',
      id: `img_${idx}`,
      url: url,
      previewImage: url,
      alt: node.title
    })),
    hasVideo: !!videoItem,
    video: videoItem,
    videoUrl: videoItem?.url || null,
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
    _collectionHandle: primaryCollection?.handle || null,
    isMeterSelling,
    minimumMeter,
    meterStep,
    maximumMeter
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
