import React, { createContext, useState, useEffect, useContext } from "react";

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const [wishlist, setWishlist] = useState([]);
  const [activeCustomerId, setActiveCustomerId] = useState("guest");

  const getWishlistKey = (cId) => `inam_wishlist_${cId}`;

  // Load and migrate wishlist from localStorage when active customer changes
  useEffect(() => {
    try {
      const currentKey = getWishlistKey(activeCustomerId);
      let customerItems = [];
      const cachedCustomer = localStorage.getItem(currentKey);
      if (cachedCustomer) {
        customerItems = JSON.parse(cachedCustomer);
      }

      // If logging in (activeCustomerId !== "guest"), migrate guest items
      if (activeCustomerId !== "guest") {
        const guestKey = getWishlistKey("guest");
        const cachedGuest = localStorage.getItem(guestKey);
        if (cachedGuest) {
          const guestItems = JSON.parse(cachedGuest);
          if (Array.isArray(guestItems) && guestItems.length > 0) {
            // Merge unique items
            const merged = Array.from(new Set([...customerItems, ...guestItems]));
            customerItems = merged;
            localStorage.setItem(currentKey, JSON.stringify(merged));
            localStorage.removeItem(guestKey);
          }
        }
      }

      setWishlist(customerItems);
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
