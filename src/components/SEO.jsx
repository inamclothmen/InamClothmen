import React from 'react';
import { Helmet } from 'react-helmet-async';

export default function SEO({ 
  title, 
  description, 
  image, 
  url, 
  type = 'website', 
  product = null, 
  collection = null,
  isFAQ = false
}) {
  const siteUrl = 'https://inamclothmen.com';
  
  // Strip marketing and tracking parameters to prevent duplicate indexing
  let canonicalUrl = url ? `${siteUrl}${url}` : siteUrl;
  try {
    const parsedUrl = new URL(canonicalUrl);
    const paramsToStrip = ['utm_source', 'utm_medium', 'utm_campaign', 'fbclid', 'gclid', 'sort', 'page'];
    paramsToStrip.forEach(param => parsedUrl.searchParams.delete(param));
    canonicalUrl = parsedUrl.toString();
  } catch(e) {
    // fallback if URL parsing fails
    canonicalUrl = url ? `${siteUrl}${url.split('?')[0]}` : siteUrl;
  }

  const defaultDesc = "Shop Premium Mens Clothing and Unstitched Fabric from Inam Cloth Men. Luxury fabrics with nationwide delivery.";
  
  const finalTitle = title ? `${title} | Inam Cloth Men` : "INAM Cloth Mens | Premium Men's Clothing | Heritage Suiting";
  const finalDesc = description || defaultDesc;
  const finalImage = image || `${siteUrl}/assets/inam_logo.png`;

  // Organization & Website Base Schema
  const baseSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        "name": "Inam Cloth Men",
        "url": siteUrl,
        "logo": {
          "@type": "ImageObject",
          "url": `${siteUrl}/assets/inam_logo.png`
        },
        "sameAs": [
          "https://inamclothmen.myshopify.com",
          "https://www.instagram.com/inamclothmen",
          "https://www.youtube.com/@inamcloths"
        ]
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        "url": siteUrl,
        "name": "Inam Cloth Men",
        "publisher": {
          "@id": `${siteUrl}/#organization`
        }
      }
    ]
  };

  if (product) {
    baseSchema["@graph"].push({
      "@type": "Product",
      "@id": `${canonicalUrl}/#product`,
      "name": product.name,
      "description": finalDesc,
      "image": product.images || [finalImage],
      "brand": {
        "@type": "Brand",
        "name": "Inam Cloth Men"
      },
      "offers": {
        "@type": "Offer",
        "url": canonicalUrl,
        "priceCurrency": "INR",
        "price": product.price,
        "availability": "https://schema.org/InStock",
        "itemCondition": "https://schema.org/NewCondition"
      }
    });
    
    // Breadcrumb for Product
    baseSchema["@graph"].push({
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": siteUrl
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": product.name,
          "item": canonicalUrl
        }
      ]
    });
  } else if (collection) {
    // Breadcrumb for Collection
    baseSchema["@graph"].push({
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": siteUrl
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": collection.name,
          "item": canonicalUrl
        }
      ]
    });
  }

  return (
    <Helmet>
      {/* Standard Meta */}
      <title>{finalTitle}</title>
      <meta name="description" content={finalDesc} />
      <link rel="canonical" href={canonicalUrl} />

      {/* Open Graph */}
      <meta property="og:type" content={type} />
      <meta property="og:title" content={finalTitle} />
      <meta property="og:description" content={finalDesc} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:image" content={finalImage} />
      <meta property="og:type" content={type} />
      
      {/* Twitter Cards */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={finalTitle} />
      <meta name="twitter:description" content={finalDesc} />
      <meta name="twitter:image" content={finalImage} />

      {/* JSON-LD Schema */}
      <script type="application/ld+json">
        {JSON.stringify(baseSchema)}
      </script>
    </Helmet>
  );
}
