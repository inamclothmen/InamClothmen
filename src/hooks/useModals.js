import { useState } from "react";

export const useModals = () => {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isConciergeOpen, setIsConciergeOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isWishlistModalOpen, setIsWishlistModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  return {
    isCartOpen, setIsCartOpen,
    isConciergeOpen, setIsConciergeOpen,
    isProfileOpen, setIsProfileOpen,
    isWishlistModalOpen, setIsWishlistModalOpen,
    isLoginModalOpen, setIsLoginModalOpen
  };
};
