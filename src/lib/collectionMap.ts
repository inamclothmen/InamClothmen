export const COLLECTION_MAP: Record<string, string> = {
  col_white: "white-collection",
  col_boutique: "boutique-work-4",
  col_new: "new-arrivals-2",
  col_sale: "sale-discount",

  unstitched_cotton_plain: "cotton-plain",
  unstitched_cotton_embroidered: "cotton-embroidered",

  unstitched_boski_plain: "plain-boski",
  unstitched_boski_embroidered: "boski-embroidered",

  unstitched_washwear_plain: "plain-wash-wear",
  unstitched_washwear_embroidered: "embroidered-wash-wear",

  all_season_fabrics: "all-season-fabrics",
  all_season_fabric: "all-season-fabrics",
  "all-season-fabric": "all-season-fabrics",
  premium_suiting: "premium-suiting",
  ihrams: "ihrams",

  new_arrivals: "new-arrivals-2",
  sale_discount: "sale-discount",

  stitched: "stitched",
  "kurta-pajama": "kurta-pajama",
  "kurta-shalwar": "kurta-shalwar",
  waistcoat: "waistcoat",
};

export const getCollectionHandle = (key: string): string => {
  if (key === "all-season-fabric") return "all-season-fabrics";
  return COLLECTION_MAP[key] || key;
};
