import { shopifyFetch } from "../lib/shopifyClient";
import { GET_ALL_COLLECTIONS_NAVIGATION } from "../lib/graphql";

// Module level cache for lightweight session caching
let cachedNavigationTree = null;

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

const normalizeGroup = (group) => {
  if (!group) return "other";
  return group.toLowerCase().trim();
};

const getOrder = (orderValue) => {
  if (orderValue === null || orderValue === undefined || orderValue === "") {
    return Number.MAX_SAFE_INTEGER;
  }
  const parsed = parseInt(orderValue, 10);
  return isNaN(parsed) ? Number.MAX_SAFE_INTEGER : parsed;
};

const formatTitle = (group) => {
  const map = {
    cotton: "Cotton",
    boski: "Boski",
    "wash-wear": "Wash & Wear",
    other: "Other"
  };
  return map[group] || group.charAt(0).toUpperCase() + group.slice(1);
};

export const fetchNavigationTree = async (forceRefresh = false) => {
  if (cachedNavigationTree && !forceRefresh) {
    return cachedNavigationTree;
  }

  try {
    const data = await shopifyFetch({
      query: GET_ALL_COLLECTIONS_NAVIGATION,
      variables: { first: 250 }
    });

    if (!data?.collections?.edges) {
      throw new Error("Failed to fetch collections for navigation");
    }

    const collections = data.collections.edges.map(({ node }) => ({
      id: node.id,
      title: node.title,
      handle: node.handle,
      description: node.description,
      image: node.image?.url || null,
      parent: parseMetafieldValue(node.metafield_nav_parent?.value)?.toLowerCase().trim() || null,
      group: normalizeGroup(parseMetafieldValue(node.metafield_nav_group?.value)),
      order: getOrder(parseMetafieldValue(node.metafield_nav_order?.value))
    }));

    // Filter out invalid parents
    const validCollections = collections.filter(c => c.parent);

    // 1. Top Navigation
    const topNav = validCollections
      .filter(c => c.parent === "top-navigation")
      .sort((a, b) => a.order - b.order)
      .map(c => ({
        label: c.title,
        id: c.handle,
        description: c.description,
        image: c.image,
        order: c.order,
        hasChildren: false,
        isDynamicTopNav: true
      }));

    // 2. Stitched
    const stitchedList = validCollections
      .filter(c => c.parent === "stitched")
      .sort((a, b) => a.order - b.order)
      .map(c => ({
        label: c.title,
        id: c.handle,
        description: c.description,
        image: c.image
      }));

    const stitched = {
      label: "Stitched",
      id: "stitched",
      hasChildren: true,
      columns: stitchedList.length > 0 ? [
        {
          title: "Stitched",
          items: stitchedList
        }
      ] : []
    };

    // 3. Unstitched (Grouped)
    const unstitchedRaw = validCollections
      .filter(c => c.parent === "unstitched")
      .sort((a, b) => a.order - b.order);

    const unstitchedGroupsMap = {};
    
    // Grouping
    unstitchedRaw.forEach(c => {
      const g = c.group;
      if (!unstitchedGroupsMap[g]) {
        unstitchedGroupsMap[g] = [];
      }
      unstitchedGroupsMap[g].push({
        label: c.title,
        id: c.handle,
        description: c.description,
        image: c.image
      });
    });

    // Formatting into columns
    // Fixed order of groups if they exist: cotton, boski, wash-wear, other
    const groupOrder = ["cotton", "boski", "wash-wear", "other"];
    const activeGroups = Object.keys(unstitchedGroupsMap);
    
    // Sort groups based on standard order, then alphabetically for unknown ones
    activeGroups.sort((a, b) => {
      const indexA = groupOrder.indexOf(a);
      const indexB = groupOrder.indexOf(b);
      if (indexA !== -1 && indexB !== -1) return indexA - indexB;
      if (indexA !== -1) return -1;
      if (indexB !== -1) return 1;
      return a.localeCompare(b);
    });

    const unstitchedColumns = activeGroups.map(g => ({
      title: formatTitle(g),
      items: unstitchedGroupsMap[g]
    }));

    const unstitched = {
      label: "Unstitched",
      id: "unstitched",
      hasChildren: true,
      isMegaMenu: true,
      columns: unstitchedColumns
    };

    const tree = {
      topNav,
      stitched,
      unstitched
    };

    cachedNavigationTree = tree;
    return tree;

  } catch (error) {
    console.error("Navigation Fetch Error:", error);
    // Return safe fallback or empty structure so UI doesn't crash
    return {
      topNav: [],
      stitched: { label: "Stitched", id: "stitched", hasChildren: true, columns: [] },
      unstitched: { label: "Unstitched", id: "unstitched", hasChildren: true, isMegaMenu: true, columns: [] }
    };
  }
};
