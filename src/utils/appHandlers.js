import { createCart, addToCart as apiAddToCart, getShopPrimaryDomain } from "../services/cart";

export const useAppHandlers = ({
  setActiveProductHandle,
  setSelectedCategory,
  setSearchTerm,
  setIsLoginModalOpen,
  setShowLogoutConfirm,
  setShowLogoutSuccess,
  setIsWishlistModalOpen,
  login, register, logout,
  addToCart, removeFromCart,
  toggleWishlist, wishlist, products,
  triggerToast, checkoutUrl, isLoggedIn
}) => {
  const handleSelectCategory = (cat) => {
    setActiveProductHandle(null);
    setSelectedCategory(cat);
    sessionStorage.setItem("inam_selected_category", cat);
    window.history.pushState(null, "", cat === "all" ? "/" : `/collection/${cat}`);
    window.scrollTo(0, 0);
  };

  const handleAddToCartWrapper = async (product, quantity, color) => {
    try {
      await addToCart(product, quantity, color);
      triggerToast(`✓ Added ${quantity} unstitched ${product.name} suit (${color.name}) to your cart luggage!`);
    } catch(err) {
      triggerToast(`✕ Failed to add ${product.name} to cart.`);
    }
  };

  const handleRemoveFromCartWrapper = async (productId, colorName) => {
    try {
      await removeFromCart(productId, colorName);
      triggerToast("Suit specimen removed from cart luggage.");
    } catch(err) {
      triggerToast("Failed to remove item.");
    }
  };

  const handleToggleWishlistWrapper = (productId) => {
    toggleWishlist(productId);
    const inWishlist = wishlist.includes(productId);
    if (inWishlist) {
      triggerToast("Specimen removed from your private wishlist.");
    } else {
      const matchedProd = products.find((p) => p.id === productId || p.handle === productId);
      triggerToast(`✓ Added ${matchedProd?.name || "Specimen"} to your wishlist!`);
    }
  };

  const handleCloseProductDetail = (selectedCategory) => {
    setActiveProductHandle(null);
    window.history.pushState(
      null,
      "",
      selectedCategory === "all" ? "/" : `/collection/${selectedCategory}`
    );
  };

  const handleSelectProduct = (prod) => {
    window.history.pushState(null, "", `/product/${prod.handle || prod.id}`);
    setActiveProductHandle(prod.handle || prod.id);
  };

  const handleLoginSuccess = async (email, password) => {
    try {
      await login(email, password);
      setIsLoginModalOpen(false);
      triggerToast("Successfully signed in.");
      
      const pendingCheckout = localStorage.getItem("inam_pending_checkout");
      if (pendingCheckout) {
        localStorage.removeItem("inam_pending_checkout");
        window.history.pushState(null, "", "/checkout");
        window.dispatchEvent(new Event("popstate"));
      }
    } catch (err) {
      throw err;
    }
  };

  const handleSignupSuccess = async (firstName, lastName, email, password) => {
    try {
      await register(firstName, lastName, email, password);
    } catch (err) {
      throw err;
    }
  };

  const handleBuyNowWrapper = async (product, quantity, color, size) => {
    try {
      if (!product) {
        triggerToast("Product data is missing.");
        return;
      }
      
      console.log("=== BUY NOW DEBUG ===");
      console.log("Product:", product);
      console.log("Selected Size:", size);
      console.log("Selected Color:", color);
      console.log("Available Variants:", product.variants);

      let variantId = product.variants?.[0]?.id || product.variantId;
      
      if (product.variants && product.variants.length > 0) {
        const exactMatch = product.variants.find(v => {
          let matches = true;
          if (v.selectedOptions) {
            const sizeOpt = v.selectedOptions.find(o => o.name.toLowerCase() === 'size');
            if (sizeOpt && sizeOpt.value !== size) matches = false;
            
            const colorOpt = v.selectedOptions.find(o => o.name.toLowerCase() === 'color' || o.name.toLowerCase() === 'colour');
            if (colorOpt && color && colorOpt.value !== color.name) matches = false;
          } else if (v.title) {
            if (size && !v.title.includes(size)) matches = false;
            if (color && color.name && !v.title.includes(color.name)) matches = false;
          }
          return matches;
        });
        
        if (exactMatch) {
          variantId = exactMatch.id;
        } else if (!variantId) {
           variantId = product.variants[0].id; // Fallback to first variant
        }
      }

      console.log("Resolved Variant ID:", variantId);

      if (!variantId) {
        console.error("Variant ID resolution failed.");
        triggerToast(`Variant not found for selected size: ${size || 'default'} or color: ${color?.name || 'default'}`);
        return;
      }

      triggerToast("Preparing your checkout session...", { duration: 2000 });

      let token = localStorage.getItem("inam_shopify_customer_token");
      if (token === "null" || token === "undefined") {
        token = null;
      }
      
      console.log("Buy Now Quantity:", quantity || 1);
      
      // 1. Create empty checkout session
      const newCart = await createCart(token);
      console.log("Empty Cart Create Response:", newCart);
      
      if (!newCart || !newCart.id) {
        throw new Error(newCart?.userErrors?.[0]?.message || "Cart create failed. Shopify returned null.");
      }
      
      // 2. Add line item to the newly created cart
      console.log("Attempting to apiAddToCart with Cart ID:", newCart.id, "Variant ID:", variantId);
      const updatedCart = await apiAddToCart(newCart.id, variantId, quantity || 1);
      
      console.log("Add To Cart (Lines) Response:", updatedCart);
      if (updatedCart?.userErrors && updatedCart.userErrors.length > 0) {
        console.log("User Errors:", updatedCart.userErrors);
        throw new Error(`Shopify API error: ${updatedCart.userErrors[0].message}`);
      }

      const shopDomain = await getShopPrimaryDomain();
      console.log("Shop Domain:", shopDomain);
      console.log("Checkout URL:", updatedCart?.checkoutUrl);

      if (updatedCart && updatedCart.checkoutUrl && shopDomain) {
        // Construct the final checkout URL using the API-provided primary domain
        const checkoutUrlObj = new URL(updatedCart.checkoutUrl);
        const shopDomainObj = new URL(shopDomain.startsWith('http') ? shopDomain : `https://${shopDomain}`);
        
        checkoutUrlObj.hostname = shopDomainObj.hostname;
        
        window.location.href = checkoutUrlObj.toString();
      } else if (updatedCart && updatedCart.checkoutUrl) {
        window.location.href = updatedCart.checkoutUrl;
      } else {
        throw new Error("checkoutUrl missing from Shopify response.");
      }
    } catch(err) {
      console.error("Buy Now Error Trace:", err);
      triggerToast(err.message || "Failed to process buy now.");
    }
  };

  return {
    handleSelectCategory,
    handleAddToCartWrapper,
    handleBuyNowWrapper,
    handleRemoveFromCartWrapper,
    handleToggleWishlistWrapper,
    handleCloseProductDetail,
    handleSelectProduct,
    handleLoginSuccess,
    handleSignupSuccess
  };
};
