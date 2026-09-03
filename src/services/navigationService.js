import { shopifyFetch } from "../lib/shopifyClient.js";
import { GET_ALL_COLLECTIONS_NAVIGATION } from "../lib/graphql.js";

// Module level cache for lightweight session caching
let cachedNavItems = null;

const parseMetafieldValue = (value) => {
  if (!value) return null;
  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed[0].toString();
    }
  } catch (e) {}
  return value.toString();
};

/**
 * Convert a raw group/parent string into a clean display title.
 * Handles known special cases and falls back to title-casing.
 */
const formatTitle = (str) => {
  if (!str) return "";
  const known = {
    "wash-wear": "Wash & Wear",
    "wash_wear": "Wash & Wear",
    "wash & wear": "Wash & Wear",
  };
  const lower = str.toLowerCase().trim();
  if (known[lower]) return known[lower];
  // Title-case each word, splitting on hyphens, underscores, spaces
  return lower
    .split(/[-_\s]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
};

/**
 * Slugify a parent name into a safe nav item ID.
 * e.g. "Shop By Collection" => "parent_shop_by_collection"
 */
const slugifyParent = (parentName) => {
  return (
    "parent_" +
    parentName
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_|_$/g, "")
  );
};

const getOrder = (orderValue) => {
  if (orderValue === null || orderValue === undefined || orderValue === "") {
    return Number.MAX_SAFE_INTEGER;
  }
  const parsed = parseInt(orderValue, 10);
  return isNaN(parsed) ? Number.MAX_SAFE_INTEGER : parsed;
};

/**
 * Fetch all collections with navigation metafields and build a fully dynamic
 * navigation items array. No hardcoded menu names — everything is derived
 * from Shopify collection metafields.
 *
 * Returns: Array of nav items, each shaped as:
 * {
 *   label: string,
 *   id: string,
 *   hasChildren: boolean,
 *   isMegaMenu?: boolean,
 *   isShopByCollection?: boolean,
 *   columns?: Array<{ title: string, items: Array<{ label, id, description, image }> }>,
 *   navOrder: number,
 *   childHandles?: string[],   // handles of all child collections (for isActive detection)
 * }
 */
export const fetchNavigationTree = async (forceRefresh = false) => {
  if (cachedNavItems && !forceRefresh) {
    return cachedNavItems;
  }

  try {
    const data = await shopifyFetch({
      query: GET_ALL_COLLECTIONS_NAVIGATION,
      variables: { first: 250 },
    });

    if (!data?.collections?.edges) {
      throw new Error("Failed to fetch collections for navigation");
    }

    // ── Step 1: Parse every collection ──
    const collections = data.collections.edges.map(({ node }) => ({
      id: node.id,
      title: node.title,
      handle: node.handle,
      description: node.description,
      image: node.image?.url || null,
      parent:
        parseMetafieldValue(node.metafield_nav_parent?.value)
          ?.toLowerCase()
          .trim() || null,
      group:
        parseMetafieldValue(node.metafield_nav_group?.value)
          ?.toLowerCase()
          .trim() || "none",
      order: getOrder(parseMetafieldValue(node.metafield_nav_order?.value)),
    }));

    // Only collections that have a Navigation Parent set
    const validCollections = collections.filter((c) => c.parent);

    // ── Step 2: Top-level nav items (Navigation Parent = "top-navigation") ──
    const topNavItems = validCollections
      .filter((c) => c.parent === "top-navigation")
      .sort((a, b) => a.order - b.order)
      .map((c) => ({
        label: c.title,
        id: c.handle,
        description: c.description,
        image: c.image,
        navOrder: c.order,
        hasChildren: false,
      }));

    // ── Step 3: Group non-top-navigation collections by parent ──
    const parentGroupsMap = {};
    validCollections
      .filter((c) => c.parent !== "top-navigation")
      .forEach((c) => {
        if (!parentGroupsMap[c.parent]) {
          parentGroupsMap[c.parent] = [];
        }
        parentGroupsMap[c.parent].push(c);
      });

    // ── Step 4: Build a dropdown nav item for each unique parent ──
    const dropdownItems = Object.entries(parentGroupsMap).map(
      ([parentName, children]) => {
        // Sort children by Navigation Order
        children.sort((a, b) => a.order - b.order);

        // Sub-group children by Navigation Group for column layout
        const columnsMap = {};
        children.forEach((c) => {
          // "none" group → goes into a default column named after the parent
          const effectiveGroup =
            !c.group || c.group === "none" || c.group === "other"
              ? "__default__"
              : c.group;
          if (!columnsMap[effectiveGroup]) columnsMap[effectiveGroup] = [];
          columnsMap[effectiveGroup].push({
            label: c.title,
            id: c.handle,
            description: c.description,
            image: c.image,
            order: c.order,
          });
        });

        // Sort items within each column by order
        Object.values(columnsMap).forEach((items) =>
          items.sort((a, b) => a.order - b.order),
        );

        // Build columns array
        const columnKeys = Object.keys(columnsMap);
        // Default column first, then sort by lowest item order ASC, then alphabetically
        columnKeys.sort((a, b) => {
          if (a === "__default__") return -1;
          if (b === "__default__") return 1;
          const minOrderA = Math.min(...columnsMap[a].map((i) => i.order));
          const minOrderB = Math.min(...columnsMap[b].map((i) => i.order));
          if (minOrderA !== minOrderB) return minOrderA - minOrderB;
          return a.localeCompare(b);
        });

        const columns = columnKeys.map((key) => ({
          title:
            key === "__default__"
              ? formatTitle(parentName)
              : formatTitle(key),
          items: columnsMap[key].map(
            ({ label, id, description, image, order }) => ({
              label,
              id,
              description,
              image,
              order,
            }),
          ),
        }));

        // Mega-menu when 2+ distinct effective groups
        const isMegaMenu = columnKeys.length >= 2;

        // Parent's navOrder = lowest order among its children
        const lowestOrder = Math.min(...children.map((c) => c.order));

        // Collect all child handles for isActive detection in navbar
        const childHandles = children.map((c) => c.handle);

        return {
          label: formatTitle(parentName),
          id: slugifyParent(parentName),
          hasChildren: true,
          isMegaMenu,
          columns,
          navOrder: lowestOrder,
          childHandles,
        };
      },
    );

    // ── Step 5: Build "Shop By Collection" — only unstitched groups ──
    const unstitchedParent = dropdownItems.find(
      (item) =>
        item.label.toLowerCase() === "unstitched" ||
        item.id === "parent_unstitched",
    );

    const shopByCollectionColumns = unstitchedParent
      ? unstitchedParent.columns
      : [];
    const shopByCollectionChildHandles = unstitchedParent
      ? unstitchedParent.childHandles
      : [];

    const shopByCollection = {
      label: "Shop By Collection",
      id: "shop_by_collection",
      hasChildren: true,
      isMegaMenu: true,
      isShopByCollection: true,
      columns: shopByCollectionColumns,
      navOrder: -1, // Always placed right after Home
      childHandles: shopByCollectionChildHandles,
    };

    // ── Step 6: Merge everything, sort by navOrder ──
    const allNavItems = [...topNavItems, ...dropdownItems];
    allNavItems.sort((a, b) => a.navOrder - b.navOrder);

    // Shop By Collection goes first (will be placed after Home in the navbar)
    const result = [shopByCollection, ...allNavItems];

    cachedNavItems = result;
    return result;
  } catch (error) {
    console.error("Navigation fetch failed:", error);
    // Return empty array so UI can show fallback
    return [];
  }
};
