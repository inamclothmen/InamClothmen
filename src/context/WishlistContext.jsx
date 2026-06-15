import React, { createContext, useState, useEffect, useContext } from "react";

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const [wishlist, setWishlist] = useState([]);
  const [activeCustomerId, setActiveCustomerId] = useState("guest");

  const getWishlistKey = (cId) => `inam_wishlist_${cId}`;

  // Load wishlist from localStorage when active customer changes
  useEffect(() => {
    try {
      const cached = localStorage.getItem(getWishlistKey(activeCustomerId));
      if (cached) {
        setWishlist(JSON.parse(cached));
      } else {
        setWishlist([]); // Clear if none found
      }
    } catch (e) {
      console.error("Wishlist mount load error", e);
    }
  }, [activeCustomerId]);

  const handleToggleWishlist = (productId) => {
    let updated = [...wishlist];
    if (updated.includes(productId)) {
      updated = updated.filter(id => id !== productId);
    } else {
      updated.push(productId);
    }
    setWishlist(updated);
    try {
      localStorage.setItem(getWishlistKey(activeCustomerId), JSON.stringify(updated));
    } catch (e) {
      console.error("Wishlist save error", e);
    }
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        toggleWishlist: handleToggleWishlist,
        syncWithCustomer: setActiveCustomerId
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlistContext() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlistContext must be used within a WishlistProvider");
  }
  return context;
}
