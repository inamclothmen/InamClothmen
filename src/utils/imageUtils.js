/**
 * Generates an optimized Shopify CDN image URL based on requested width.
 * Prevents loading massive original source images on mobile devices, vastly improving LCP.
 * 
 * @param {string} url - The raw Shopify CDN image URL
 * @param {number} width - The desired width in pixels
 * @returns {string} The optimized URL
 */
export function getOptimizedShopifyImage(url, width = 800, height = null, format = 'webp') {
  if (!url) return '';
  
  // If it's not a Shopify CDN URL, return it safely
  if (!url.includes('cdn.shopify.com')) {
    return url;
  }

  try {
    const parsedUrl = new URL(url);
    // Always override width/height/format to ensure correct sizing
    if (width) {
      parsedUrl.searchParams.set('width', width.toString());
    }
    if (height) {
      parsedUrl.searchParams.set('height', height.toString());
    }
    if (format) {
      parsedUrl.searchParams.set('format', format);
    }
    return parsedUrl.toString();
  } catch (error) {
    return url;
  }
}
