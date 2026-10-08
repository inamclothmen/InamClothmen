import { shopifyFetch } from "../lib/shopifyClient.js";
import { mapShopifyBanners } from "../utils/bannerMapper.js";

/**
 * Baseline 4 Homepage Banners
 * Guarantees that all 4 iconic banners always render in the slider
 * until they are all published/active in Shopify Metaobjects.
 */
export const DEFAULT_HOMEPAGE_BANNERS = [
  {
    id: "col_armani",
    handle: "armani-embroidery",
    title: "Armani Embroidery",
    main: "Armani",
    sub: "Embroidery",
    image:
      "https://cdn.shopify.com/s/files/1/0982/9436/6578/collections/ChatGPT_Image_Sep_30_2026_09_07_32_PM.png?v=1791288095",
    sortOrder: 1,
    redirectUrl: "/collection/armani-embroidery",
    cta: "Explore Armani Embroidery",
  },
  {
    id: "col_mtj",
    handle: "mtj-premium-wash-wear-fabric",
    title: "MTJ",
    main: "MTJ",
    sub: "",
    image:
      "https://cdn.shopify.com/s/files/1/0982/9436/6578/collections/ChatGPT_Image_Sep_1_2026_07_47_24_PM.png?v=1791286916",
    sortOrder: 3,
    redirectUrl: "/collection/mtj-premium-wash-wear-fabric",
    cta: "Explore MTJ",
  },
  {
    id: "col_jj_caps",
    handle: "koofi-caps",
    title: "JJ Caps",
    main: "JJ",
    sub: "Caps",
    image:
      "https://cdn.shopify.com/s/files/1/0982/9436/6578/collections/ChatGPT_Image_Aug_19_2026_02_56_48_PM.png?v=1787131764",
    sortOrder: 4,
    redirectUrl: "/collection/koofi-caps",
    cta: "Explore JJ Caps",
  },
  {
    id: "col_riwaz",
    handle: "riwaz-embroidery",
    title: "Riwaj",
    main: "Riwaj",
    sub: "",
    image:
      "https://cdn.shopify.com/s/files/1/0982/9436/6578/collections/Riwaj_Mizaaj_Catalogue.pdf.png?v=1784808711",
    sortOrder: 5,
    redirectUrl: "/collection/riwaz-embroidery",
    cta: "Explore Riwaj",
  },
];

/**
 * Returns currently cached banners synchronously from memory or sessionStorage
 */
export function getCachedBanners() {
  if (cachedBanners && cachedBanners.length > 0) return cachedBanners;
  try {
    if (typeof window !== "undefined" && window.sessionStorage) {
      const stored = window.sessionStorage.getItem("inam_cached_banners");
      if (stored && stored !== "undefined" && stored !== "null") {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          cachedBanners = parsed;
          return parsed;
        }
      }
    }
  } catch (e) {}
  return DEFAULT_HOMEPAGE_BANNERS;
}

/**
 * GraphQL Query for Shopify Metaobjects of type "homepage_banner"
 * Fetches up to 250 items per page with cursor pagination to support unlimited banners.
 */
export const GET_HOMEPAGE_BANNERS_QUERY = `
  query getHomepageBanners($type: String = "homepage_banner", $first: Int = 250, $after: String) {
    metaobjects(type: $type, first: $first, after: $after) {
      pageInfo {
        hasNextPage
        endCursor
      }
      edges {
        node {
          id
          handle
          type
          updatedAt
          fields {
            key
            value
            type
            reference {
              ... on Collection {
                id
                title
                handle
                description
                image {
                  url
                  altText
                  width
                  height
                }
              }
              ... on MediaImage {
                image {
                  url
                  altText
                  width
                  height
                }
              }
              ... on GenericFile {
                url
              }
            }
          }
        }
      }
    }
  }
`;

// In-memory cache with 60-second TTL
const CACHE_TTL_MS = 60 * 1000; // 60 seconds
let cachedBanners = null;
let lastFetchTime = 0;
let inFlightPromise = null;

/**
 * Merges live Shopify metaobject banners with baseline default banners.
 * If live banners are returned from Shopify Metaobjects, they are sorted and used.
 */
export const mergeBanners = (liveBanners, defaultBanners = DEFAULT_HOMEPAGE_BANNERS) => {
  if (!Array.isArray(liveBanners) || liveBanners.length === 0) {
    return defaultBanners;
  }

  const result = [...liveBanners];
  result.sort((a, b) => (a.sortOrder || 999) - (b.sortOrder || 999));
  return result;
};

/**
 * Fetches homepage banners from Shopify Metaobjects.
 * Auto-revalidates cache every 60 seconds.
 * Supports unlimited banners via Storefront API cursor pagination.
 *
 * @param {boolean} forceRefresh If true, bypasses the 60s cache immediately
 * @returns {Promise<Array>} Array of mapped and sorted banner objects
 */
export async function fetchHomepageBanners(forceRefresh = false) {
  const now = Date.now();

  // Return cached banners if still within 60s window and not forcing refresh
  if (!forceRefresh && cachedBanners && now - lastFetchTime < CACHE_TTL_MS) {
    return cachedBanners;
  }

  // Deduplicate simultaneous requests
  if (inFlightPromise) {
    return inFlightPromise;
  }

  inFlightPromise = (async () => {
    try {
      const allEdges = [];
      let hasNextPage = true;
      let afterCursor = null;

      // Loop to fetch all pages (supporting unlimited banners)
      while (hasNextPage) {
        const response = await shopifyFetch({
          query: GET_HOMEPAGE_BANNERS_QUERY,
          variables: {
            type: "homepage_banner",
            first: 250,
            after: afterCursor,
          },
          bypassCache: true, // Always request fresh data from Shopify once cache TTL expires
        });

        const metaobjectsData = response?.metaobjects;
        const edges = metaobjectsData?.edges || [];
        allEdges.push(...edges);

        hasNextPage = metaobjectsData?.pageInfo?.hasNextPage || false;
        afterCursor = metaobjectsData?.pageInfo?.endCursor || null;

        // Safety break if cursor is missing to prevent infinite loop
        if (hasNextPage && !afterCursor) break;
      }

      const liveBanners = mapShopifyBanners(allEdges);

      // Merge Shopify live metaobjects with default banners
      const merged = mergeBanners(liveBanners, DEFAULT_HOMEPAGE_BANNERS);

      if (merged && merged.length > 0) {
        cachedBanners = merged;
        lastFetchTime = Date.now();
        try {
          if (typeof window !== "undefined" && window.sessionStorage) {
            window.sessionStorage.setItem("inam_cached_banners", JSON.stringify(merged));
          }
        } catch (e) {}
        return merged;
      }

      return DEFAULT_HOMEPAGE_BANNERS;
    } catch (err) {
      console.warn("[HomepageBannerService] Error fetching metaobjects, using fallback:", err);
      // Graceful fallback: return existing cache or default banners (never crash)
      return cachedBanners || DEFAULT_HOMEPAGE_BANNERS;
    } finally {
      inFlightPromise = null;
    }
  })();

  return inFlightPromise;
}

/**
 * Clears the local banner cache
 */
export function clearBannerCache() {
  cachedBanners = null;
  lastFetchTime = 0;
}
