import { createCart, addToCart as apiAddToCart, getShopPrimaryDomain } from "../services/cart";
import { triggerGokwikCheckout } from "../services/gokwik";
import { trackAddToCart, trackBeginCheckout } from "../services/analytics";
import { triggerKwikPassLogin } from "../services/kwikpass";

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
  const handleSelectCategory = (rawCat) => {
    let cat = rawCat;
    if (typeof cat === "string") {
      cat = cat.trim();
      if (cat.startsWith("/collection/")) {
        cat = cat.replace("/collection/", "");
      } else if (cat.startsWith("/")) {
        cat = cat.replace(/^\/+/, "");
      }
    }
    cat = cat === "all-season-fabric" ? "all-season-fabrics" : cat;
    if (cat === "shop_by_collection" || cat === "shop-by-collection") {
      cat = "shopbycollection";
    }
    if (cat === "instagramsell") {
      cat = "instagram-sell";
    }
    if (cat === "wishlist") {
      setIsWishlistModalOpen(true);
      return;
    }
    if (cat === "login" || cat === "signup" || cat === "forgot-password") {
      setIsLoginModalOpen(true);
      window.dispatchEvent(new CustomEvent("openLoginModal"));
      triggerKwikPassLogin();
      return;
    }
    if (cat === "account" || cat === "orders" || cat === "addresses") {
      window.dispatchEvent(new CustomEvent("openOrdersModal"));
      return;
    }
    if (cat === "checkout") {
      cat = "cart";
    }
    setActiveProductHandle(null);
    setSelectedCategory(cat);
    const exactRoutes = [
      "contact", "cart", "shopbycollection", "instagramsell",
      "privacy-policy", "terms-and-conditions", "shipping-policy", "return-refund-policy", "cancellation-policy"
    ];
    const targetPath = cat === "all"
      ? "/"
      : cat === "instagram-sell" || cat === "instagramsell"
      ? "/instagramsell"
      : exactRoutes.includes(cat)
      ? `/${cat}`
      : `/collection/${cat}`;
    window.history.pushState(null, "", targetPath);
    window.dispatchEvent(new Event("popstate"));
    window.scrollTo(0, 0);
  };

  const handleAddToCartWrapper = async (product, quantity, color) => {
    try {
      await addToCart(product, quantity, color);
      trackAddToCart(product, quantity, color);
      const variantName = product.variantTitle || (typeof color === 'string' ? color : color?.name) || 'Default';
      const isMeter = product.isMeterSelling || product.meterLength;
      const qtyText = isMeter ? `${product.meterLength || quantity} Meter` : `${quantity} unstitched`;
      triggerToast(`✓ Added ${qtyText} ${product.name || product.title} (${variantName}) to your cart!`);
      handleSelectCategory("cart");
    } catch(err) {
      triggerToast(`✕ Failed to add ${product?.name || product?.title || 'item'} to cart.`);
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
  };

  const handleCloseProductDetail = (selectedCategory) => {
    const cat = selectedCategory === "all-season-fabric" ? "all-season-fabrics" : selectedCategory;
    setActiveProductHandle(null);
    window.history.pushState(
      null,
      "",
      cat === "all" ? "/" : `/collection/${cat}`
    );
  };

  const handleSelectProduct = (prod) => {
    const handleStr = typeof prod === "string" ? prod : (prod?.handle || prod?.id);
    if (handleStr) {
      window.history.pushState(null, "", `/product/${handleStr}`);
    }
    setActiveProductHandle(prod);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLoginSuccess = async (email, password) => {
    try {
      await login(email, password);
      setIsLoginModalOpen(false);
      triggerToast("Successfully signed in.");
      
      const pendingCheckout = localStorage.getItem("inam_pending_checkout");
      if (pendingCheckout) {
        localStorage.removeItem("inam_pending_checkout");
        window.history.pushState(null, "", "/cart");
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
      
      const isMeter = Boolean(
        product.isMeterSelling ||
        product.meterLength ||
        (typeof size === "string" && size.toLowerCase().includes("meter"))
      );

      const rawMeter = product.meterLength || quantity || (typeof size === "string" ? parseFloat(size) : null);
      const meterVal = isMeter && rawMeter ? parseFloat(Number(rawMeter).toFixed(2)) : null;

      const parsedQty = parseInt(quantity, 10);
      const validQty = (!isNaN(parsedQty) && parsedQty > 0) ? parsedQty : 1;
      const lineQty = isMeter 
        ? (Number.isInteger(meterVal) ? meterVal : Math.round(meterVal))
        : validQty;

      let variantId = product.selectedVariantId || product.variantId;
      let selectedVariantObj = null;

      if (variantId && product.variants && product.variants.length > 0) {
        selectedVariantObj = product.variants.find(v => v.id === variantId) || null;
      }

      if (!variantId && product.variants && product.variants.length > 0) {
        const exactMatch = product.variants.find(v => {
          let matches = true;
          if (v.selectedOptions) {
            if (size && size !== "Default") {
              const sizeOpt = v.selectedOptions.find(o => o.name.toLowerCase() === 'size' || o.name.toLowerCase() === 'design');
              if (sizeOpt && sizeOpt.value.toLowerCase() !== size.toLowerCase()) matches = false;
            }
            if (color && (color.name || typeof color === 'string') && color.name !== "Default") {
              const colorVal = typeof color === 'string' ? color : color.name;
              const colorOpt = v.selectedOptions.find(o => o.name.toLowerCase() === 'color' || o.name.toLowerCase() === 'colour');
              if (colorOpt && colorOpt.value.toLowerCase() !== colorVal.toLowerCase()) matches = false;
            }
          } else if (v.title) {
            if (size && size !== "Default" && !v.title.toLowerCase().includes(size.toLowerCase())) matches = false;
            if (color && (color.name || typeof color === 'string') && color.name !== "Default") {
              const colorVal = typeof color === 'string' ? color : color.name;
              if (!v.title.toLowerCase().includes(colorVal.toLowerCase())) matches = false;
            }
          }
          return matches;
        });

        if (exactMatch) {
          variantId = exactMatch.id;
          selectedVariantObj = exactMatch;
        } else {
          variantId = product.variants[0].id;
          selectedVariantObj = product.variants[0];
        }
      } else if (!variantId) {
        variantId = product.variants?.[0]?.id;
        selectedVariantObj = product.variants?.[0] || null;
      }

      if (!variantId) {
        triggerToast(`Variant not available for selected options.`);
        return;
      }

      if (selectedVariantObj && selectedVariantObj.availableForSale === false) {
        triggerToast("This product variant is currently out of stock.");
        return;
      }

      // Build custom line attributes for GoKwik / Shopify
      let lineAttributes = [];
      if (isMeter && meterVal) {
        lineAttributes = [
          { key: "Length", value: `${meterVal} Meter` },
          { key: "Fabric Length", value: `${meterVal} Meter` },
          { key: "Rate", value: `₹${product.price} / Meter` },
          { key: "Total Price", value: `₹${(product.price * meterVal).toFixed(2)}` },
          { key: "isMeterSelling", value: "true" }
        ];
      } else if (size && size !== "Default") {
        lineAttributes.push({ key: "Size", value: size });
      }
      if (color && (color.name || typeof color === "string") && (color.name !== "Default" && color !== "Default")) {
        lineAttributes.push({ key: "Color", value: typeof color === "string" ? color : color.name });
      }

      triggerToast("Opening GoKwik Fast Checkout...", { duration: 2000 });

      // Save exact Buy Now payload
      const buyNowPayload = {
        product: {
          id: product.id,
          variantId: variantId,
          variantTitle: isMeter 
            ? `${meterVal} Meter` 
            : (selectedVariantObj?.title && selectedVariantObj.title !== "Default Title" ? selectedVariantObj.title : (product.variantTitle || "")),
          title: product.name || product.title,
          price: selectedVariantObj?.price ? parseFloat(selectedVariantObj.price.amount || selectedVariantObj.price) : product.price,
          image: selectedVariantObj?.image || product.images?.[0] || product.image || "",
          isMeterSelling: isMeter,
          meterLength: meterVal,
          pricePerMeter: isMeter ? product.price : null,
          totalPrice: isMeter ? (product.price * meterVal) : ((product.price || 0) * validQty)
        },
        quantity: isMeter ? meterVal : validQty,
        color: color || { name: "Default" },
        size: isMeter ? `${meterVal} Meter` : (size || selectedVariantObj?.title || "Default"),
        attributes: lineAttributes
      };
      sessionStorage.setItem("inam_checkout_source", "buy_now");
      sessionStorage.setItem("inam_buy_now_item", JSON.stringify(buyNowPayload));
      localStorage.setItem("inam_checkout_source", "buy_now");
      localStorage.setItem("inam_buy_now_item", JSON.stringify(buyNowPayload));

      // GA4 Tracking for Buy Now
      trackAddToCart(product, isMeter ? meterVal : validQty, color, size);
      trackBeginCheckout(
        [{ product, quantity: isMeter ? meterVal : validQty, meterLength: meterVal, isMeterSelling: isMeter }],
        isMeter ? (product.price * meterVal) : ((product.price || 0) * validQty)
      );

      // Attempt GoKwik Instant 1-Click Checkout
      try {
        const customerToken = localStorage.getItem("inam_shopify_customer_token");
        const singleItemCart = await createCart(customerToken, [
          {
            merchandiseId: variantId,
            quantity: lineQty,
            attributes: lineAttributes.length > 0 ? lineAttributes : undefined
          }
        ]);

        if (singleItemCart?.id) {
          const launched = await triggerGokwikCheckout(singleItemCart.id);
          if (launched) {
            return;
          }
        }
      } catch (gkErr) {
        console.warn("[GoKwik] Buy now single-cart direct trigger fallback:", gkErr);
      }

      // Add to main cart and route to /cart, NEVER /checkout
      try {
        await addToCart(product, isMeter ? meterVal : validQty, color, lineAttributes);
      } catch (e) {}
      handleSelectCategory("cart");
    } catch(err) {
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
