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

  const handleBuyNowWrapper = async (product, quantity, color) => {
    try {
      const buyNowItem = { product, quantity, color };
      localStorage.setItem("inam_buy_now_item", JSON.stringify(buyNowItem));
      localStorage.setItem("inam_checkout_source", "buy_now");
      
      if (!isLoggedIn) {
        localStorage.setItem("inam_pending_checkout", "buy_now");
        setIsLoginModalOpen(true);
        triggerToast("Please login to continue checkout.");
        return;
      }
      
      setActiveProductHandle(null);
      setSelectedCategory("checkout");
      window.history.pushState(null, "", "/checkout");
      window.dispatchEvent(new Event("popstate"));
      window.scrollTo(0, 0);
    } catch(err) {
      triggerToast(`✕ Failed to process buy now for ${product.name}.`);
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
