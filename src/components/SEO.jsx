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
  
  // Clean canonical URL by removing tracking and sorting params
  let canonicalUrl = siteUrl;
  if (url) {
    try {
      const urlObj = new URL(url.startsWith('http') ? url : `${siteUrl}${url}`);
      const paramsToRemove = ['utm_source', 'utm_medium', 'utm_campaign', 'fbclid', 'gclid', 'sort', 'filter', 'page'];
      paramsToRemove.forEach(param => urlObj.searchParams.delete(param));
      canonicalUrl = urlObj.toString();
    } catch (e) {
      canonicalUrl = url ? `${siteUrl}${url.split('?')[0]}` : siteUrl;
    }
  }

  const defaultDesc = "Premium Islamic products, watches, attars, prayer essentials and luxury collections from Inam Cloth Men.";
  const finalTitle = title ? `${title} | Inam Cloth Men` : "Inam Cloth Men | Inspired By Faith. Crafted With Excellence.";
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
        "priceCurrency": "PKR",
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
      <meta property="og:image" content={finalImage} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:site_name" content="Inam Cloth Men" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={finalTitle} />
      <meta name="twitter:description" content={finalDesc} />
      <meta name="twitter:image" content={finalImage} />

      {/* JSON-LD Structured Data */}
      <script type="application/ld+json">
        {JSON.stringify(baseSchema)}
      </script>
    </Helmet>
  );
}
