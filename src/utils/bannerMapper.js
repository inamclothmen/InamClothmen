/**
 * Banner Mapper Utility for Shopify Metaobjects
 * Metaobject Type: homepage_banner
 *
 * Expected Fields:
 * - Banner_Name: Hero title (e.g. "White Collection", "JJ Caps", "Ihrams")
 * - Banner_Url: Banner image URL
 * - order: Sort order (ascending 1, 2, 3...)
 * - Redirect_Collection: Destination URL (internal collection route or external link)
 * - Button name: Dynamic CTA text (e.g. "Explore White Collection", fallback: "EXPLORE COLLECTION")
 */

/**
 * Extracts field value by checking multiple candidate keys case-insensitively
 * @param {Array} fields
 * @param {...string} candidateKeys
 * @returns {string|null}
 */
export const getMetafieldValue = (fields, ...candidateKeys) => {
  if (!Array.isArray(fields)) return null;
  const normalizedCandidates = candidateKeys.map((k) =>
    k.toLowerCase().replace(/[^a-z0-9]/g, "")
  );

  for (const field of fields) {
    if (!field || !field.key) continue;
    const normalizedKey = field.key.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (normalizedCandidates.includes(normalizedKey)) {
      if (field.value && typeof field.value === "string" && field.value.trim() !== "") {
        return field.value.trim();
      }
      if (field.reference?.image?.url) {
        return field.reference.image.url;
      }
      if (field.reference?.url) {
        return field.reference.url;
      }
    }
  }
  return null;
};

/**
 * Validates whether a URL is safe and valid
 * @param {string} url
 * @returns {boolean}
 */
export const isValidUrl = (url) => {
  if (!url || typeof url !== "string") return false;
  const trimmed = url.trim();
  // Valid internal routes (/collection/..., collection/..., /product/..., etc.)
  if (
    trimmed.startsWith("/") ||
    trimmed.startsWith("collection") ||
    trimmed.startsWith("product")
  ) {
    return true;
  }
  // Valid absolute web URLs
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

/**
 * Normalizes redirect URL for seamless SPA or external navigation
 * @param {string} rawUrl
 * @returns {string}
 */
export const normalizeRedirectUrl = (rawUrl) => {
  if (!rawUrl || typeof rawUrl !== "string") return "/";
  const trimmed = rawUrl.trim();
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  // Ensure leading slash for internal SPA routes
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
};

/**
 * Splits Banner_Name into main (italic gold title) and sub (bold uppercase subtitle)
 * to preserve 100% exact styling of the hero design.
 *
 * Examples:
 * - "White Collection" -> main: "White", sub: "Collection"
 * - "JJ Caps" -> main: "JJ", sub: "Caps"
 * - "Ihrams" -> main: "Ihrams", sub: ""
 * - "Riwaz Embroidery" -> main: "Riwaz", sub: "Embroidery"
 *
 * @param {string} title
 * @returns {{ main: string, sub: string }}
 */
export const parseTitleTypography = (title) => {
  if (!title || typeof title !== "string") {
    return { main: "Inam Cloth Men", sub: "" };
  }
  const trimmed = title.trim();
  const spaceIndex = trimmed.indexOf(" ");
  if (spaceIndex === -1) {
    return { main: trimmed, sub: "" };
  }
  return {
    main: trimmed.slice(0, spaceIndex),
    sub: trimmed.slice(spaceIndex + 1).trim(),
  };
};

/**
 * Maps a single Shopify Metaobject node to a normalized banner object
 * @param {object} node
 * @returns {object|null}
 */
export const mapMetaobjectToBanner = (node) => {
  if (!node || !node.fields) return null;

  const fields = node.fields;

  // 1. Extract Banner_Name
  const title =
    getMetafieldValue(
      fields,
      "Banner_Name",
      "banner_name",
      "bannerName",
      "Banner Name",
      "title",
      "name"
    ) ||
    node.handle ||
    "Inam Cloth Men";

  const { main, sub } = parseTitleTypography(title);

  // 2. Extract Banner_Url (Image source)
  const image = getMetafieldValue(
    fields,
    "Banner_Url",
    "banner_url",
    "bannerUrl",
    "Banner Url",
    "banner_link",
    "bannerLink",
    "Banner Link",
    "image",
    "url"
  );

  // Skip entries without valid banner URL
  if (!image || !isValidUrl(image)) {
    return null;
  }

  // 3. Extract order (sort ascending)
  const rawOrder = getMetafieldValue(
    fields,
    "order",
    "Order",
    "sort_order",
    "sortOrder",
    "Sort Order"
  );
  const parsedOrder = parseInt(rawOrder, 10);
  const sortOrder = !isNaN(parsedOrder) ? parsedOrder : 999;

  // 4. Extract Redirect_Collection (destination)
  const rawRedirect = getMetafieldValue(
    fields,
    "Redirect_Collection",
    "redirect_collection",
    "redirectCollection",
    "Redirect Collection",
    "Redirect",
    "redirect",
    "banner_redirect_url",
    "redirect_url",
    "redirectUrl",
    "collection",
    "collection_handle"
  );
  const redirectUrl = normalizeRedirectUrl(rawRedirect);

  // 5. Extract Button name from Shopify field (Fallback: "EXPLORE COLLECTION")
  const rawButtonName = getMetafieldValue(
    fields,
    "Button name",
    "Button_name",
    "Button_Name",
    "button_name",
    "buttonName",
    "Button Name",
    "button",
    "cta",
    "button_text"
  );
  const cta =
    rawButtonName && typeof rawButtonName === "string" && rawButtonName.trim() !== ""
      ? rawButtonName.trim()
      : "EXPLORE COLLECTION";

  return {
    id: node.id || node.handle || `banner-${Math.random()}`,
    handle: node.handle || "",
    title,
    main,
    sub,
    image,
    sortOrder,
    redirectUrl,
    cta,
    updatedAt: node.updatedAt || null,
  };
};

/**
 * Maps an array of Shopify Metaobject edges/nodes into sorted banners
 * @param {Array} edgesOrNodes
 * @returns {Array}
 */
export const mapShopifyBanners = (edgesOrNodes = []) => {
  if (!Array.isArray(edgesOrNodes)) return [];

  const rawList = edgesOrNodes.map((item) => (item?.node ? item.node : item));

  const validBanners = rawList
    .map(mapMetaobjectToBanner)
    .filter(Boolean);

  // Sort by order ASC (1 appears first, 2 appears second, 3 appears third, etc.)
  validBanners.sort((a, b) => a.sortOrder - b.sortOrder);

  return validBanners;
};
