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
    collections: rawCollections,
    collectionTitle: primaryCollection?.title || null,
    collectionHandle: primaryCollection?.handle || null,
    _collectionTitle: primaryCollection?.title || null,
    _collectionHandle: primaryCollection?.handle || null
  };
};

export const FALLBACK_STITCHED_PRODUCTS = [
  {
    id: "fallback-stitched-1",
    handle: "imperial-black-kurta-pajama",
    name: "Imperial Black Egyptian Silk Kurta Pajama",
    category: "stitched",
    subcategory: "kurta-pajama",
    price: 14500,
    originalPrice: 16500,
    description: "Immaculately tailored luxury Kurta Pajama set in deep imperial black spun silk. Features reinforced stitching and bespoke fit.",
    longDescription: "<p>Crafted for the discerning gentleman, our Imperial Black Kurta Pajama combines traditional heritage with executive tailoring. Made from ultra-fine Egyptian silk blend that drapes effortlessly.</p>",
    image: "/images/banners/Boutique_Work_result.webp",
    images: ["/images/banners/Boutique_Work_result.webp"],
    colors: [{ name: "Imperial Black", hex: "#1C1B19" }],
    specs: ["Handcrafted Tailoring", "Ready to Wear", "4.5M Equivalent Drape"],
    fabricDetails: { weave: "Spun Silk", weight: "Medium Luxury" },
    fabric: "Silk",
    tags: ["collection: stitched", "subcategory: kurta-pajama", "kurta", "pajama", "stitched", "Silk", "New Arrivals", "Best Seller"],
    rating: 4.9,
    reviewsCount: 38,
    isBestSeller: true,
    isNew: true
  },
  {
    id: "fallback-stitched-2",
    handle: "royal-cream-kurta-shalwar",
    name: "Royal Cream Egyptian Cotton Kurta Shalwar",
    category: "stitched",
    subcategory: "kurta-shalwar",
    price: 12500,
    originalPrice: 14000,
    description: "Classic royal cream Kurta Shalwar set made from 100% Egyptian Giza Cotton.",
    longDescription: "<p>A timeless wardrobe essential featuring structured band collar and traditional Shalwar drape.</p>",
    image: "/images/banners/All_Season_Fabrics_result.webp",
    images: ["/images/banners/All_Season_Fabrics_result.webp"],
    colors: [{ name: "Royal Cream", hex: "#FFFDD0" }],
    specs: ["100% Giza Cotton", "Executive Drape", "Mandarin Collar"],
    fabricDetails: { weave: "Cotton Twill", weight: "Lightweight Crisp" },
    fabric: "Cotton",
    tags: ["collection: stitched", "subcategory: kurta-shalwar", "kurta", "shalwar", "stitched", "Cotton", "Best Seller"],
    rating: 4.8,
    reviewsCount: 29,
    isBestSeller: true,
    isNew: false
  },
  {
    id: "fallback-stitched-3",
    handle: "velvet-embroidered-waistcoat",
    name: "Executive Emerald Velvet Waistcoat",
    category: "stitched",
    subcategory: "waistcoat",
    price: 16500,
    originalPrice: 18500,
    description: "Executive-grade velvet waistcoat with subtle metallic thread embroidery and structured shoulder drape.",
    longDescription: "<p>Elevate any traditional attire with this master-crafted waistcoat. Designed with tailored precision and brass button detailing.</p>",
    image: "/images/banners/Premium_Sutting_result.webp",
    images: ["/images/banners/Premium_Sutting_result.webp"],
    colors: [{ name: "Deep Emerald", hex: "#043927" }],
    specs: ["Premium Velvet", "Hand Embroidered", "Structured Chest"],
    fabricDetails: { weave: "Velvet", weight: "Heavy Luxury" },
    fabric: "Cotton",
    tags: ["collection: stitched", "subcategory: waistcoat", "waistcoat", "stitched", "Best Seller"],
    rating: 5.0,
    reviewsCount: 42,
    isBestSeller: true,
    isNew: false
  },
  {
    id: "fallback-stitched-4",
    handle: "heirloom-jamawar-waistcoat",
    name: "Heirloom Jamawar Waistcoat",
    category: "stitched",
    subcategory: "waistcoat",
    price: 19500,
    originalPrice: 22000,
    description: "Bespoke Jamawar motif waistcoat designed for groomsmen and royal festivities.",
    longDescription: "<p>An exquisite showcase of traditional craftsmanship. Features rich woven Jamawar patterns with modern tailored lines.</p>",
    image: "/images/narkins_hero_cotton_1781159750545.png",
    images: ["/images/narkins_hero_cotton_1781159750545.png"],
    colors: [{ name: "Antique Gold", hex: "#C5A880" }],
    specs: ["Woven Jamawar", "Mandarin Collar", "Bespoke Cut"],
    fabricDetails: { weave: "Jamawar", weight: "Structured" },
    fabric: "Cotton",
    tags: ["collection: stitched", "subcategory: waistcoat", "waistcoat", "stitched", "New Arrivals"],
    rating: 4.9,
    reviewsCount: 19,
    isBestSeller: false,
    isNew: true
  },
  {
    id: "fallback-stitched-5",
    handle: "dynasty-navy-kurta-shalwar",
    name: "Dynasty Navy Wash & Wear Kurta Shalwar",
    category: "stitched",
    subcategory: "kurta-shalwar",
    price: 12500,
    originalPrice: 14000,
    description: "Wrinkle-resistant premium Kurta Shalwar set in executive navy blue. Low maintenance with luxury fall.",
    longDescription: "<p>Our Dynasty Wash & Wear Kurta Shalwar is engineered for busy executives. Keeps a crisp, freshly ironed look all day long.</p>",
    image: "/images/banners/All_Seasons_Fabrics_result.webp",
    images: ["/images/banners/All_Seasons_Fabrics_result.webp"],
    colors: [{ name: "Executive Navy", hex: "#001F3F" }],
    specs: ["Wrinkle Free", "Relaxed Shalwar", "Double Stitching"],
    fabricDetails: { weave: "Matte Wash & Wear", weight: "All Season" },
    fabric: "Wash & Wear",
    tags: ["collection: stitched", "subcategory: kurta-shalwar", "kurta", "shalwar", "stitched", "Wash & Wear", "Best Seller"],
    rating: 4.8,
    reviewsCount: 31,
    isBestSeller: true,
    isNew: false
  },
  {
    id: "fallback-stitched-6",
    handle: "charcoal-boski-kurta-shalwar",
    name: "Charcoal Spun Boski Kurta Shalwar",
    category: "stitched",
    subcategory: "kurta-shalwar",
    price: 15500,
    originalPrice: 17500,
    description: "Traditional 8-pound Boski feel stitched Kurta Shalwar in rich charcoal grey.",
    longDescription: "<p>Featuring signature dense Boski drape and mother-of-pearl buttons. Unparalleled comfort and classic aesthetic.</p>",
    image: "/images/banners/New_Arrivals_result.webp",
    images: ["/images/banners/New_Arrivals_result.webp"],
    colors: [{ name: "Charcoal Grey", hex: "#36454F" }],
    specs: ["Heavy Boski Fall", "Traditional Shalwar", "Executive Collar"],
    fabricDetails: { weave: "Spun Boski", weight: "Medium Heavy" },
    fabric: "Boski",
    tags: ["collection: stitched", "subcategory: kurta-shalwar", "kurta", "shalwar", "stitched", "Boski"],
    rating: 4.9,
    reviewsCount: 28,
    isBestSeller: false,
    isNew: false
  }
];

export const getAllProducts = async (first = 50) => {
  const data = await shopifyFetch({
    query: GET_ALL_PRODUCTS,
    variables: { first }
  });
  const shopifyProducts = data?.products?.edges?.map(edge => transformShopifyProduct(edge.node)) || [];
  
  // Future-proofing: check if Shopify already returned any stitched products
  const hasShopifyStitched = shopifyProducts.some(p => 
    p.category === "stitched" || p.tags?.some(t => t.toLowerCase().includes("stitched"))
  );

  if (!hasShopifyStitched) {
    return [...shopifyProducts, ...FALLBACK_STITCHED_PRODUCTS];
  }
  return shopifyProducts;
};

export const getProductByHandle = async (handle) => {
  const data = await shopifyFetch({
    query: GET_PRODUCT_BY_HANDLE,
    variables: { handle }
  });
  const prod = transformShopifyProduct(data?.product);
  if (prod) return prod;

  // Fallback check
  return FALLBACK_STITCHED_PRODUCTS.find(p => p.handle === handle) || null;
};
