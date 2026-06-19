import { createCart } from "../services/cart";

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
      if (!product) return;
      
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
        }
      }

      if (!variantId) {
        triggerToast("Selected variant is currently unavailable.");
        return;
      }

      triggerToast("Preparing your checkout session...", { duration: 2000 });

      const token = localStorage.getItem("inam_shopify_customer_token");
      const lines = [{ merchandiseId: variantId, quantity: quantity || 1 }];
      
      const newCart = await createCart(token, lines);
      
      console.log("Cart Create Response:", newCart);
      console.log("Checkout URL:", newCart?.checkoutUrl);

      if (newCart && newCart.checkoutUrl) {
        window.location.href = newCart.checkoutUrl;
      } else {
        triggerToast("Unable to create checkout session. Please try again.");
      }
    } catch(err) {
      console.error("Buy Now Error:", err);
      triggerToast(`✕ Failed to process buy now for ${product?.name || 'item'}.`);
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
