import React, { useState, useEffect, useRef, memo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Home, Menu, Search, ShoppingCart, User } from "lucide-react";
import { triggerKwikPassLogin, getSavedKwikPassCustomer } from "../../services/kwikpass";

const MobileBottomNav = memo(({
  selectedCategory,
  onSelectCategory,
  onOpenCart,
  cart,
  isCartOpen,
}) => {
  const [visible, setVisible] = useState(false);
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("home");
  const ticking = useRef(false);

  // Sync active tab strictly based on pathname and modal states
  useEffect(() => {
    const updateActiveTab = () => {
      if (isCartOpen) {
        setActiveTab("cart");
        return;
      }
      if (isSearchActive) {
        setActiveTab("search");
        return;
      }
      if (isMenuOpen) {
        setActiveTab("menu");
        return;
      }

      const path = window.location.pathname;
      if (path === "/") {
        setActiveTab("home");
      } else if (path.includes("/login") || path.includes("/signup") || path.includes("/account")) {
        setActiveTab("account");
      } else if (path.includes("/cart")) {
        setActiveTab("cart");
      } else {
        // Fallback for collection pages handled by routing
        setActiveTab("home"); 
      }
    };
    updateActiveTab();
  }, [isCartOpen, isSearchActive, isMenuOpen, window.location.pathname]);

  // Listen to menu/search close events from Navbar
  useEffect(() => {
    const onSearchClosed = () => setIsSearchActive(false);
    const onMenuClosed = () => setIsMenuOpen(false);
    const onMenuOpened = () => setIsMenuOpen(true);
    
    window.addEventListener("mobileSearchClosed", onSearchClosed);
    window.addEventListener("mobileMenuClosed", onMenuClosed);
    window.addEventListener("openMobileMenu", onMenuOpened);
    
    return () => {
      window.removeEventListener("mobileSearchClosed", onSearchClosed);
      window.removeEventListener("mobileMenuClosed", onMenuClosed);
      window.removeEventListener("openMobileMenu", onMenuOpened);
    };
  }, []);

  // Scroll visibility (only if all overlays are closed)
  useEffect(() => {
    const handleScroll = () => {
      if (ticking.current) return;
      ticking.current = true;
      requestAnimationFrame(() => {
        const currentY = window.scrollY;
        // Default check based on scroll
        const shouldBeVisible = currentY >= 60;
        
        // Hide unconditionally if an overlay is open
        if (isCartOpen || isSearchActive || isMenuOpen) {
          setVisible(false);
        } else {
          setVisible(shouldBeVisible);
        }
        
        ticking.current = false;
      });
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isCartOpen, isSearchActive, isMenuOpen]);
  
  // Instant hide effect when overlays open
  useEffect(() => {
    if (isCartOpen || isSearchActive || isMenuOpen) {
      setVisible(false);
    } else {
      if (window.scrollY >= 60) setVisible(true);
    }
  }, [isCartOpen, isSearchActive, isMenuOpen]);

  const cartCount = cart?.lines?.edges?.reduce((sum, e) => sum + (e.node?.quantity || 0), 0) || 0;

  const handleMenuClick = () => {
    if (isSearchActive) {
      window.dispatchEvent(new CustomEvent("closeMobileSearch"));
      setIsSearchActive(false);
    }
    // Toggle menu
    if (isMenuOpen) {
      window.dispatchEvent(new CustomEvent("closeMobileMenu"));
    } else {
      window.dispatchEvent(new CustomEvent("openMobileMenu"));
    }
  };

  const handleSearchClick = () => {
    if (isMenuOpen) {
      window.dispatchEvent(new CustomEvent("closeMobileMenu"));
      setIsMenuOpen(false);
    }
    setIsSearchActive(true);
    window.dispatchEvent(new CustomEvent("openMobileSearch"));
  };

  const NAV_ITEMS = [
    { id: "home", label: "Home", icon: Home, action: () => { onSelectCategory("all"); } },
    { id: "menu", label: "Menu", icon: Menu, action: handleMenuClick },
    { id: "search", label: "Search", icon: Search, action: handleSearchClick },
    { id: "cart", label: "Cart", icon: ShoppingCart, action: () => { onOpenCart?.(); } },
    { 
      id: "account", 
      label: "Account", 
      icon: User, 
      action: () => { 
        const cust = getSavedKwikPassCustomer() || localStorage.getItem("inam_shopify_customer_token");
        if (cust) {
          window.dispatchEvent(new CustomEvent("openOrdersModal"));
        } else {
          triggerKwikPassLogin();
        }
      } 
    },
  ];

  return (
    <AnimatePresence>
      {visible && (
        <motion.nav
          key="mobile-bottom-nav"
          initial={{ y: 72, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 72, opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="md:hidden fixed bottom-0 left-0 right-0 z-[200] bg-white/95 backdrop-blur-md border-t border-[#EAE6DF] shadow-[0_-8px_30px_rgba(28,27,25,0.06)] h-[72px]"
          style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
          id="mobile-bottom-nav"
        >
          <div className="flex items-center justify-around h-full px-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={item.action}
                  className="flex flex-col items-center justify-center relative cursor-pointer outline-none select-none flex-1 h-full"
                  aria-label={item.label}
                >
                  <div
                    className={`relative flex items-center justify-center w-[46px] h-[32px] rounded-full transition-all duration-300 ${
                      isActive ? "bg-[#111111] text-white scale-105" : "bg-transparent text-stone-400 hover:text-stone-700"
                    }`}
                  >
                    <Icon className={`transition-all duration-300 ${isActive ? "w-[18px] h-[18px]" : "w-[20px] h-[20px]"}`} strokeWidth={isActive ? 2.5 : 1.8} />
                    {item.badge > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 flex items-center justify-center bg-[#C5A880] text-white text-[9px] font-poppins font-bold rounded-full px-0.5 leading-none shadow-sm z-10 border-[1.5px] border-white">
                        {item.badge > 9 ? "9+" : item.badge}
                      </span>
                    )}
                  </div>
                  <span className={`font-poppins text-[10px] tracking-wide mt-1 transition-all duration-300 ${isActive ? "font-bold text-[#111111]" : "font-medium text-stone-400"}`}>
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </motion.nav>
      )}
    </AnimatePresence>
  );
});

export default MobileBottomNav;
