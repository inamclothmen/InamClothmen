export function injectJSONLD(schemaId, schemaObj) {
  try {
    // Remove existing script element if present
    const existing = document.getElementById(schemaId);
    if (existing) {
      existing.remove();
    }

    if (!schemaObj) return;

    // Create and append new script tag
    const script = document.createElement("script");
    script.id = schemaId;
    script.type = "application/ld+json";
    script.innerHTML = JSON.stringify(schemaObj);
    document.head.appendChild(script);
  } catch (e) {
    console.error("JSON-LD Injection error", e);
  }
}

export function generateProductSchema(product) {
  if (!product) return null;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": product.name,
    "image": product.images || [product.image],
    "description": product.longDescription || product.description,
    "sku": product.handle || product.id,
    "brand": {
      "@type": "Brand",
      "name": "INAM Cloth Mens"
    },
    "offers": {
      "@type": "Offer",
      "url": window.location.href,
      "priceCurrency": "PKR",
      "price": product.price,
      "availability": "https://schema.org/InStock",
      "priceValidUntil": "2030-12-31"
    },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": product.rating || 4.8,
      "reviewCount": product.reviewsCount || 45
    }
  };
}

export function generateCollectionSchema(collection) {
  if (!collection) return null;

  const itemListElement = collection.products?.map((prod, idx) => ({
    "@type": "ListItem",
    "position": idx + 1,
    "url": `${window.location.origin}/product/${prod.handle || prod.id}`
  })) || [];

  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": collection.title,
    "description": collection.description,
    "numberOfItems": itemListElement.length,
    "itemListElement": itemListElement
  };
}

export function generateOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "ClothingStore"],
    "name": "INAM CLOTH MENS",
    "url": window.location.origin,
    "logo": `${window.location.origin}/images/inam_brand_badge.webp`,
    "telephone": "+91 8510809293",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "A-68, New Noorani Market, Patparganj Road, Near SBI",
      "addressLocality": "Khureji Khas, Delhi",
      "postalCode": "110051",
      "addressCountry": "IN"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "addressRegion": "IN-DL",
      "addressLocality": "Delhi"
    },
    "sameAs": [
      "https://www.instagram.com/inamclothmen",
      "https://www.youtube.com/@inamcloths"
    ]
  };
}

export function generateBreadcrumbSchema(crumbs) {
  if (!crumbs || crumbs.length === 0) return null;

  const itemListElement = crumbs.map((crumb, idx) => ({
    "@type": "ListItem",
    "position": idx + 1,
    "name": crumb.name,
    "item": crumb.url ? `${window.location.origin}${crumb.url}` : window.location.origin
  }));

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": itemListElement
  };
}
