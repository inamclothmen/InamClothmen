export const COLLECTION_MAP: Record<string, string> = {
  col_white: "white-collection",
  col_boutique: "boutique-work",
  col_new: "new-arrivals",
  col_sale: "sale-discount",

  unstitched_cotton_plain: "plain-cotton",
  unstitched_cotton_embroidered: "embroidered-cotton",

  unstitched_boski_plain: "plain-boski",
  unstitched_boski_embroidered: "embroidered-boski",

  unstitched_washwear_plain: "plain-wash-wear",
  unstitched_washwear_embroidered: "embroidered-wash-wear",

  all_season_fabrics: "all-season-fabrics",
  premium_suiting: "premium-suiting",
  ihrams: "ihrams",

  new_arrivals: "new-arrivals",
  sale_discount: "sale-discount",
};

export const getCollectionHandle = (key: string): string => {
  return COLLECTION_MAP[key] || key;
};
