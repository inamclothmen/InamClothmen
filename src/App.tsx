import React, { useState, useEffect } from "react";
import { Product, CartItem } from "./types";
import { motion, AnimatePresence } from "motion/react";

// Import custom luxury widgets
import Navbar from "./components/Navbar/Navbar";
import HomePage from "./components/HomePage/HomePage";
import Footer from "./components/Footer/Footer";

// Overlays & drawer dialogs
import ProductDetailPage from "./components/ProductDetailPage";
import CartDrawer from "./components/CartDrawer/CartDrawer";
import VirtualConcierge from "./components/VirtualConcierge";
import WhatsAppButton from "./components/WhatsAppButton/WhatsAppButton";
import LoginModal from "./components/LoginModal/LoginModal";
import AccountModal from "./components/AccountModal/AccountModal";
import ContactPage from "./components/ContactPage";
import Catalog from "./components/Catalog";

// React icons
import { Check, X } from "lucide-react";

// Local static data & contexts
import { useWishlistContext } from "./context/WishlistContext";
import { injectJSONLD, generateOrganizationSchema } from "./seo/structuredData";
import { Toaster } from "react-hot-toast";

// Shopify Hooks
import { useCart } from "./hooks/useCart";
import { useCustomer } from "./hooks/useCustomer";
import { useProducts, useProduct } from "./hooks/useProducts";
import { ProductDetailSkeleton } from "./components/Skeletons";

export default function App() {
  const { products } = useProducts();
  const { customer, login, register, logout, forgotPassword, updateProfile, addAddress, editAddress, deleteAddress } = useCustomer();
  const { cart, checkoutUrl, addToCart, updateCartQty, removeFromCart, clearCart } = useCart(customer?.id);
  const isLoggedIn = !!customer;

  const { wishlist, toggleWishlist, syncWithCustomer } = useWishlistContext();

  // Sync wishlist when customer changes
  useEffect(() => {
    syncWithCustomer(customer?.id || 'guest');
  }, [customer?.id, syncWithCustomer]);

  // 2. Local UI states
  const [selectedCategory, setSelectedCategory] = useState(() => {
    return sessionStorage.getItem("inam_selected_category") || "all";
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeProductHandle, setActiveProductHandle] = useState<string | null>(null);
  
  // Use product hook for detail page
  const { product: activeProduct, loading: productLoading } = useProduct(activeProductHandle);

  const [isConciergeOpen, setIsConciergeOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isWishlistModalOpen, setIsWishlistModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  // Sign out confirmation / success states
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showLogoutSuccess, setShowLogoutSuccess] = useState(false);

  // Custom visual toast alerts
  const [toastMessage, setToastMessage] = useState("");
  const [showToast, setShowToast] = useState(false);

  // Popstate Routing Synchronizer
  useEffect(() => {
    const handleLocationChange = () => {
      const path = window.location.pathname;
      if (path.startsWith("/product/")) {
        const handle = path.replace("/product/", "");
        setActiveProductHandle(handle);
      } else if (path.startsWith("/collection/")) {
        const cat = path.replace("/collection/", "");
        setSelectedCategory(cat);
        setActiveProductHandle(null);
      } else {
        setActiveProductHandle(null);
        setSelectedCategory("all");
      }
    };

    window.addEventListener("popstate", handleLocationChange);
    handleLocationChange(); // Initial check

    // Inject Organization Schema
    injectJSONLD("org-schema", generateOrganizationSchema());

    return () => {
      window.removeEventListener("popstate", handleLocationChange);
    };
  }, []);

  // Handle URL change when product details display or category changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activeProduct, selectedCategory]);

  // Mapping profile parameters to local specifications
  const sampleUser = customer || {
    name: "Guest Client",
    email: "",
    avatar: "G",
    phone: "",
    address: "",
    orders: []
  };

  const handleSelectCategory = (cat: string) => {
    setActiveProductHandle(null);
    setSelectedCategory(cat);
    sessionStorage.setItem("inam_selected_category", cat);
    window.history.pushState(null, "", cat === "all" ? "/" : `/collection/${cat}`);
    window.scrollTo(0, 0);
  };

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
    }, 4000);
  };

  const handleAddToCartWrapper = async (product: Product, quantity: number, color: { name: string; hex: string }) => {
    try {
      await addToCart(product, quantity, color);
      triggerToast(`✓ Added ${quantity} unstitched ${product.name} suit (${color.name}) to your cart luggage!`);
    } catch(err) {
      triggerToast(`✕ Failed to add ${product.name} to cart.`);
    }
  };

  const handleRemoveFromCartWrapper = async (productId: string, colorName: string) => {
    try {
      await removeFromCart(productId, colorName);
      triggerToast("Suit specimen removed from cart luggage.");
    } catch(err) {
      triggerToast("Failed to remove item.");
    }
  };

  const handleToggleWishlistWrapper = (productId: string) => {
    toggleWishlist(productId);
    const inWishlist = wishlist.includes(productId);
    if (inWishlist) {
      triggerToast("Specimen removed from your private wishlist.");
    } else {
      const matchedProd = products.find((p) => p.id === productId || p.handle === productId);
      triggerToast(`✓ Added ${matchedProd?.name || "Specimen"} to your wishlist!`);
    }
  };

  const handleCloseProductDetail = () => {
    setActiveProductHandle(null);
    window.history.pushState(
      null,
      "",
      selectedCategory === "all" ? "/" : `/collection/${selectedCategory}`
    );
  };

  const handleSelectProduct = (prod: Product) => {
    window.history.pushState(null, "", `/product/${prod.handle || prod.id}`);
    setActiveProductHandle(prod.handle || prod.id);
  };

  const handleLoginSuccess = async (email, password) => {
    try {
      await login(email, password);
      setIsLoginModalOpen(false);
      triggerToast("Successfully signed in.");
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

  return (
    <div className="bg-stone-50 min-h-screen font-sans selection:bg-[#C5A880] selection:text-[#1C1B19] overflow-x-hidden w-full relative">
      <Toaster 
        position="top-center"
        toastOptions={{
          style: {
            background: '#1C1B19',
            color: '#fff',
            borderRadius: '100px',
            fontFamily: 'Poppins, sans-serif',
            fontSize: '13px',
            padding: '12px 24px',
          },
          success: {
            iconTheme: {
              primary: '#C5A880',
              secondary: '#1C1B19',
            },
          },
        }}
      />
      
      {/* 1. NAVBAR AND NAVIGATION BLOCK */}
      <Navbar
        cart={cart}
        wishlistCount={wishlist.length}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenProfile={() => {
          if (!isLoggedIn) {
            setIsLoginModalOpen(true);
          } else {
            setIsProfileOpen(true);
          }
        }}
        onOpenWishlist={() => setIsWishlistModalOpen(true)}
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
        searchTerm={searchTerm}
        onSearchChange={(tm) => {
          setActiveProductHandle(null);
          setSearchTerm(tm);
        }}
      />

      <AnimatePresence mode="wait">
        {activeProductHandle ? (
          <motion.div
            key="detail-page"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
          >
            {productLoading ? (
              <ProductDetailSkeleton />
            ) : activeProduct ? (
              <ProductDetailPage
                product={activeProduct}
                onClose={handleCloseProductDetail}
                onAddToCart={handleAddToCartWrapper}
                onToggleWishlist={handleToggleWishlistWrapper}
                wishlist={wishlist}
                onSelectProduct={handleSelectProduct}
              />
            ) : (
              <div className="py-20 text-center text-red-500">Product not found.</div>
            )}
          </motion.div>
        ) : selectedCategory === "contact" ? (
          <motion.div
            key="contact-page"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
          >
            <ContactPage />
            <Footer onSelectCategory={handleSelectCategory} />
          </motion.div>
        ) : selectedCategory !== "all" ? (
          <motion.div
            key={`catalog-${selectedCategory}`}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
          >
            <Catalog 
              selectedCategory={selectedCategory}
              onSelectCategory={handleSelectCategory}
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              wishlist={wishlist}
              onProductClick={handleSelectProduct}
              onAddToCart={handleAddToCartWrapper}
              onToggleWishlist={handleToggleWishlistWrapper}
            />
            <Footer onSelectCategory={handleSelectCategory} />
          </motion.div>
        ) : (
          <motion.div
            key="home-page"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
          >
            <HomePage
              selectedCategory={selectedCategory}
              onSelectCategory={handleSelectCategory}
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              wishlist={wishlist}
              onProductClick={handleSelectProduct}
              onAddToCart={handleAddToCartWrapper}
              onToggleWishlist={handleToggleWishlistWrapper}
              onOpenWizard={() => setIsConciergeOpen(true)}
            />
            <Footer onSelectCategory={handleSelectCategory} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cart drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQuantity={updateCartQty}
        onRemoveItem={handleRemoveFromCartWrapper}
        onClearCart={clearCart}
        checkoutUrl={checkoutUrl}
      />

      {/* Concierge assistant */}
      <VirtualConcierge
        isOpen={isConciergeOpen}
        onClose={() => setIsConciergeOpen(false)}
        onSelectProduct={handleSelectProduct}
        onAddToCart={handleAddToCartWrapper}
      />

      {/* WhatsApp chat button */}
      {!isCartOpen && !isLoginModalOpen && <WhatsAppButton />}

      {/* Customer login modal */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSubmit={handleLoginSuccess}
        onSignupSubmit={handleSignupSuccess}
        onForgotPassword={forgotPassword}
      />

      {/* Customer profile modal */}
      <AccountModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        user={customer || sampleUser}
        onUpdateProfile={updateProfile}
        onAddAddress={addAddress}
        onEditAddress={editAddress}
        onDeleteAddress={deleteAddress}
        wishlist={wishlist}
        onSelectProduct={handleSelectProduct}
        onRemoveWishlist={handleToggleWishlistWrapper}
        onLogout={() => {
          setIsProfileOpen(false);
          setShowLogoutConfirm(true);
        }}
      />

      {/* Logout confirmation */}
      <AnimatePresence>
        {showLogoutConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#111111]/70 backdrop-blur-md flex items-center justify-center p-4 font-poppins"
          >
            <div className="absolute inset-0 cursor-pointer" onClick={() => setShowLogoutConfirm(false)} />
            <motion.div
               initial={{ scale: 0.96, y: 15, opacity: 0 }}
               animate={{ scale: 1, y: 0, opacity: 1 }}
               exit={{ scale: 0.96, y: 15, opacity: 0 }}
               transition={{ type: "spring", damping: 30, stiffness: 300 }}
               className="bg-white border border-stone-200/50 w-full max-w-sm rounded-[28px] relative z-45 shadow-2xl p-6 text-center text-stone-900"
            >
              <h3 className="font-poppins text-xl font-medium tracking-tight mb-2">Sign Out?</h3>
              <p className="text-xs text-stone-500 font-sans font-light leading-relaxed mb-6">
                Are you sure you want to sign out of your account?
              </p>
              <div className="flex gap-3.5">
                <button
                  onClick={() => setShowLogoutConfirm(false)}
                  className="flex-1 py-3 border border-stone-200 hover:bg-stone-50 text-xs font-poppins font-bold tracking-widest uppercase rounded-full cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    logout();
                    setShowLogoutConfirm(false);
                    setShowLogoutSuccess(true);
                  }}
                  className="flex-1 py-3 bg-[#1C1B19] hover:bg-red-650 text-white text-xs font-poppins font-bold tracking-widest uppercase rounded-full cursor-pointer transition-colors"
                >
                  Sign Out
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Logout success */}
      <AnimatePresence>
        {showLogoutSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#111111]/70 backdrop-blur-md flex items-center justify-center p-4 font-poppins"
          >
            <motion.div
              initial={{ scale: 0.96, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.96, y: 15, opacity: 0 }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="bg-white border border-stone-200/50 w-full max-w-sm rounded-[28px] relative z-45 shadow-2xl p-8 text-center text-stone-900 flex flex-col items-center"
            >
              <motion.div
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: [0.6, 1.15, 1], opacity: 1 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="w-14 h-14 bg-green-50 text-green-600 border border-green-200 rounded-full flex items-center justify-center mb-5"
              >
                <Check className="w-6 h-6 stroke-[2.5]" />
              </motion.div>
              <h3 className="font-poppins text-xl font-medium tracking-tight mb-2">Successfully Signed Out</h3>
              <p className="text-xs text-stone-500 font-sans font-light leading-relaxed mb-6">
                You have been signed out successfully.
              </p>
              <button
                onClick={() => {
                  setShowLogoutSuccess(false);
                  handleSelectCategory("all");
                }}
                className="w-full py-3.5 bg-[#1C1B19] hover:bg-[#C5A880] text-white hover:text-[#1C1B19] text-xs font-poppins font-bold tracking-widest uppercase rounded-full cursor-pointer transition-colors outline-none"
              >
                Return to Home
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Wishlist portal */}
      <AnimatePresence>
        {isWishlistModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-stone-955/70 backdrop-blur-md flex items-center justify-center p-4 font-poppins"
          >
            <div className="absolute inset-0 cursor-pointer" onClick={() => setIsWishlistModalOpen(false)}></div>

            <motion.div
              initial={{ scale: 0.96, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.96, y: 15, opacity: 0 }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden border border-stone-200/50 relative z-40 text-left p-0"
            >
              <div className="p-5 bg-[#1C1B19] text-white flex items-center justify-between">
                <span className="font-sans text-lg font-light tracking-wide">Your Saved Specimens</span>
                <button
                  onClick={() => setIsWishlistModalOpen(false)}
                  className="p-1.5 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 max-h-[400px] overflow-y-auto">
                {wishlist.length === 0 ? (
                  <div className="text-center py-16 text-[#8A847A]">
                    <p className="font-sans text-base mb-1">Your wishlist is pristine.</p>
                    <p className="text-xs font-sans font-light leading-relaxed max-w-xs mx-auto">
                      Click on the heart icons across our Egyptian Cotton and Bosky silk suits cards to gather styles here!
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {wishlist.map((id) => {
                      const matchedProd = products.find((p) => p.id === id || p.handle === id);
                      if (!matchedProd) return null; // Gracefully handles orphaned IDs
                      return (
                        <div
                          key={id}
                          onClick={() => {
                            handleSelectProduct(matchedProd);
                            setIsWishlistModalOpen(false);
                          }}
                          className="p-4 bg-stone-50 hover:bg-stone-100/60 border border-stone-100 hover:border-[#C5A880]/30 rounded-2xl flex items-center justify-between gap-4 cursor-pointer transition-all"
                        >
                          <div className="flex items-center gap-4">
                            <img
                              src={matchedProd.image}
                              alt={matchedProd.name}
                              className="w-12 h-16 object-cover rounded-xl border border-stone-200 bg-white"
                            />
                            <div>
                              <p className="text-xs font-sans font-bold text-[#1C1B19]">{matchedProd.name}</p>
                              <p className="text-[10px] font-sans text-[#C5A880] uppercase tracking-wider mt-1">{matchedProd.category}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="text-xs font-sans font-bold text-[#1C1B19]">Rs. {matchedProd.price.toLocaleString()}</span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleWishlistWrapper(id);
                              }}
                              className="text-red-500 hover:text-stone-900 text-[11px] font-sans font-bold uppercase tracking-wider px-3 py-1.5 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating toast notification */}
      {showToast && (
        <div className="fixed top-24 left-1/2 transform -translate-x-1/2 z-50 animate-slideDown shadow-xl bg-[#1C1B19] text-[#FFFDF9] border-2 border-[#C5A880] py-3.5 px-6 rounded-xl flex items-center gap-3.5 max-w-[90%] w-[450px]">
          <div className="p-1 rounded-full bg-[#C5A880] text-[#1C1B19]">
            <Check className="w-4 h-4 text-white" />
          </div>
          <p className="text-xs font-sans font-light text-left flex-1 select-none pr-1">
            {toastMessage}
          </p>
          <button
            onClick={() => setShowToast(false)}
            className="text-white/40 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

    </div>
  );
}
