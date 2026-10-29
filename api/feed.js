/**
 * Meta & Google Product Catalog XML Feed (RSS 2.0)
 * Headless Inam Cloth Men Storefront
 * Live Feed Endpoint: https://inamclothmen.com/feed.xml or /api/feed.xml
 */

const SHOPIFY_DOMAIN = process.env.VITE_SHOPIFY_STORE_DOMAIN || "ipstjh-tv.myshopify.com";
const SHOPIFY_TOKEN = process.env.VITE_SHOPIFY_STOREFRONT_TOKEN || "1e8b3b69d68a789d8b8b0a4c3c261148";
const STORE_URL = "https://inamclothmen.com";

// Helper to sanitize XML special characters
function escapeXml(unsafe) {
  if (!unsafe) return "";
  return String(unsafe)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

// Strip HTML tags for clean description
function stripHtml(html) {
  if (!html) return "";
  return String(html)
    .replace(/<[^>]*>?/gm, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Extract numeric ID from Shopify GID
function getNumericId(gid) {
  if (!gid) return "";
  return String(gid).split("/").pop();
}

async function fetchProductsFromShopify() {
  const query = `
    query GetProductsForFeed($cursor: String) {
      products(first: 100, after: $cursor) {
        pageInfo {
          hasNextPage
          endCursor
        }
        edges {
          node {
            id
            handle
            title
            description
            descriptionHtml
            vendor
            productType
            availableForSale
            featuredImage {
              url
            }
            images(first: 5) {
              edges {
                node {
                  url
                }
              }
            }
            variants(first: 100) {
              edges {
                node {
                  id
                  title
                  availableForSale
                  price {
                    amount
                    currencyCode
                  }
                  compareAtPrice {
                    amount
                    currencyCode
                  }
                  image {
                    url
                  }
                  selectedOptions {
                    name
                    value
                  }
                }
              }
            }
          }
        }
      }
    }
  `;

  let allProducts = [];
  let cursor = null;
  let hasNextPage = true;
  let pageCount = 0;

  while (hasNextPage && pageCount < 5) {
    pageCount++;
    const response = await fetch(`https://${SHOPIFY_DOMAIN}/api/2024-01/graphql.json`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Storefront-Access-Token": SHOPIFY_TOKEN,
      },
      body: JSON.stringify({ query, variables: { cursor } }),
    });

    if (!response.ok) {
      throw new Error(`Shopify API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    const productEdges = data?.data?.products?.edges || [];
    for (const edge of productEdges) {
      if (edge?.node) {
        allProducts.push(edge.node);
      }
    }

    const pageInfo = data?.data?.products?.pageInfo;
    hasNextPage = pageInfo?.hasNextPage || false;
    cursor = pageInfo?.endCursor || null;
  }

  return allProducts;
}

export default async function handler(req, res) {
  try {
    const products = await fetchProductsFromShopify();

    let itemsXml = "";

    for (const prod of products) {
      const prodNumericId = getNumericId(prod.id);
      const productHandle = prod.handle || prodNumericId;
      const productUrl = `${STORE_URL}/product/${productHandle}`;
      const rawDescription = prod.description || prod.descriptionHtml || `${prod.title} by Inam Cloth Men`;
      const cleanDesc = stripHtml(rawDescription).slice(0, 5000);
      const brand = prod.vendor || "Inam Cloth Men";
      const featuredImgUrl = prod.featuredImage?.url || prod.images?.edges?.[0]?.node?.url || "";

      const variants = prod.variants?.edges?.map((e) => e.node) || [];

      if (variants.length === 0) {
        // Fallback for product with no variants
        itemsXml += `
    <item>
      <g:id>${escapeXml(prodNumericId || prod.id)}</g:id>
      <g:title><![CDATA[${prod.title}]]></g:title>
      <g:description><![CDATA[${cleanDesc}]]></g:description>
      <g:link>${escapeXml(productUrl)}</g:link>
      <g:image_link>${escapeXml(featuredImgUrl)}</g:image_link>
      <g:brand><![CDATA[${brand}]]></g:brand>
      <g:condition>new</g:condition>
      <g:availability>${prod.availableForSale ? "in stock" : "out of stock"}</g:availability>
      <g:price>0.00 INR</g:price>
      <g:google_product_category>Apparel &amp; Accessories &gt; Clothing</g:google_product_category>
    </item>`;
        continue;
      }

      for (const variant of variants) {
        const variantNumericId = getNumericId(variant.id);
        const itemId = variantNumericId || prodNumericId || prod.id;
        const variantImgUrl = variant.image?.url || featuredImgUrl;

        const isAvailable = variant.availableForSale ?? prod.availableForSale ?? true;
        const priceAmount = parseFloat(variant.price?.amount || 0).toFixed(2);
        const comparePriceAmount = variant.compareAtPrice?.amount
          ? parseFloat(variant.compareAtPrice.amount).toFixed(2)
          : null;

        // Title: If variant has custom title (e.g. "Unstitched / Navy Blue"), include it
        const variantSuffix =
          variant.title && variant.title.toLowerCase() !== "default title"
            ? ` - ${variant.title}`
            : "";
        const itemTitle = `${prod.title}${variantSuffix}`;

        // Color and Size from options
        let colorOption = "";
        let sizeOption = "";
        for (const opt of variant.selectedOptions || []) {
          const optName = (opt.name || "").toLowerCase();
          if (optName.includes("color") || optName.includes("colour")) {
            colorOption = opt.value;
          } else if (optName.includes("size")) {
            sizeOption = opt.value;
          }
        }

        // Pricing logic: if compareAtPrice is higher than price, use sale_price
        let pricingXml = `<g:price>${priceAmount} INR</g:price>`;
        if (comparePriceAmount && parseFloat(comparePriceAmount) > parseFloat(priceAmount)) {
          pricingXml = `
      <g:price>${comparePriceAmount} INR</g:price>
      <g:sale_price>${priceAmount} INR</g:sale_price>`;
        }

        itemsXml += `
    <item>
      <g:id>${escapeXml(itemId)}</g:id>
      <g:item_group_id>${escapeXml(prodNumericId)}</g:item_group_id>
      <g:title><![CDATA[${itemTitle}]]></g:title>
      <g:description><![CDATA[${cleanDesc}]]></g:description>
      <g:link>${escapeXml(productUrl)}</g:link>
      <g:image_link>${escapeXml(variantImgUrl)}</g:image_link>
      <g:brand><![CDATA[${brand}]]></g:brand>
      <g:condition>new</g:condition>
      <g:availability>${isAvailable ? "in stock" : "out of stock"}</g:availability>
      ${pricingXml}
      <g:google_product_category>Apparel &amp; Accessories &gt; Clothing</g:google_product_category>${
        colorOption ? `\n      <g:color><![CDATA[${colorOption}]]></g:color>` : ""
      }${sizeOption ? `\n      <g:size><![CDATA[${sizeOption}]]></g:size>` : ""}
    </item>`;
      }
    }

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <title>Inam Cloth Men</title>
    <link>${STORE_URL}</link>
    <description>Premium Unstitched Fabrics &amp; Heritage Men's Suiting - Inam Cloth Men</description>
${itemsXml}
  </channel>
</rss>`;

    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=1800");
    return res.status(200).send(xml);
  } catch (error) {
    console.error("[Feed Error]", error);
    // Return valid minimal XML so crawler does not crash with 500 error
    const fallbackXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <title>Inam Cloth Men</title>
    <link>${STORE_URL}</link>
    <description>Inam Cloth Men Product Catalog</description>
  </channel>
</rss>`;
    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    return res.status(200).send(fallbackXml);
  }
}
