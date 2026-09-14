import React, { useEffect, useState } from "react";
import { Toaster } from "react-hot-toast";

// Components
import Navbar from "./components/Navbar/Navbar";
import MainContentRouter from "./components/AppRouter/MainContentRouter";

// Lazy components
const MobileBottomNav = React.lazy(
  () => import("./components/Navbar/MobileBottomNav"),
);
const VirtualConcierge = React.lazy(
  () => import("./components/VirtualConcierge"),
);
const WhatsAppButton = React.lazy(
  () => import("./components/WhatsAppButton/WhatsAppButton"),
);
const OrdersModal = React.lazy(
  () => import("./components/OrdersModal/OrdersModal"),
);
const AccountModal = React.lazy(
  () => import("./components/AccountModal/AccountModal"),
);
const ToastNotification = React.lazy(
  () => import("./components/AppShell/ToastNotification"),
);
const LogoutConfirmModal = React.lazy(
  () => import("./components/AppShell/LogoutConfirmModal"),
);
const LogoutSuccessModal = React.lazy(
  () => import("./components/AppShell/LogoutSuccessModal"),
);
const WishlistModal = React.lazy(
  () => import("./components/AppShell/WishlistModal"),
);

// Contexts & Data Hooks
import { useWishlistContext } from "./context/WishlistContext";
import { useCart } from "./hooks/useCart";
import { useCustomer } from "./hooks/useCustomer";
import { useProducts, useProduct } from "./hooks/useProducts";

// Custom App Hooks
import { useAppRouting } from "./hooks/useAppRouting";
import { useToast } from "./hooks/useToast";
import { useLogoutFlow } from "./hooks/useLogoutFlow";
import { useModals } from "./hooks/useModals";
import { useAppHandlers } from "./utils/appHandlers";

import { useCollectionImagesStore } from "./store/useCollectionImagesStore";
import { getCollectionImages } from "./services/collections";
import { initGokwik } from "./services/gokwik";
import { initGA } from "./services/analytics";
import { triggerKwikPassLogin } from "./services/kwikpass";
import { AuthProvider, useAuth } from "./context/AuthContext";

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

function AppContent() {
  const auth = useAuth();
  const { collections, setCollections } = useCollectionImagesStore();

  useEffect(() => {
    initGA();
    initGokwik();
  }, []);

  useEffect(() => {
    let cancel = false;
    const run = async () => {
      if (collections.length === 0) {
        const images = await getCollectionImages(250);
        if (!cancel) setCollections(images);
      }
    };

    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      const handle = (window as any).requestIdleCallback(run, { timeout: 2500 });
      return () => {
        cancel = true;
        (window as any).cancelIdleCallback(handle);
      };
    } else {
      const timer = setTimeout(run, 1500);
      return () => {
        cancel = true;
        clearTimeout(timer);
      };
    }
  }, [collections.length, setCollections]);
  const { products } = useProducts();
  const {
    customer,
    loading: customerLoading,
    login,
    register,
    logout,
    updateProfile,
    addAddress,
    editAddress,
    deleteAddress,
  } = useCustomer();
  const {
    cartId,
    buyerIdentity,
    cart,
    fullCart,
    cost,
    discountCodes,
    discountAllocations,
    appliedDiscountCode,
    isDiscountApplicable,
    checkoutUrl,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    applyDiscountCode,
    removeDiscountCode,
  } = useCart(customer?.id);
  const isLoggedIn = !!customer;

  const { wishlist, toggleWishlist, clearWishlist, syncWithCustomer } = useWishlistContext();

  useEffect(() => {
    syncWithCustomer(customer?.id || "guest");
  }, [customer?.id, syncWithCustomer]);

  const { toastMessage, showToast, setShowToast, triggerToast } = useToast();

  useEffect(() => {
    const handleDiscountCaptured = (e: any) => {
      const code = e.detail?.code;
      if (code) {
        triggerToast(`✓ Discount voucher ${code} applied to your bag!`);
      }
    };
    window.addEventListener("discountCodeCaptured", handleDiscountCaptured);
    return () => {
      window.removeEventListener("discountCodeCaptured", handleDiscountCaptured);
    };
  }, [triggerToast]);

  const {
    selectedCategory,
    setSelectedCategory,
    searchTerm,
    setSearchTerm,
    activeProductHandle,
    setActiveProductHandle,
  } = useAppRouting();

  const { product: activeProduct, loading: productLoading } =
    useProduct(activeProductHandle);

  const {
    showLogoutConfirm,
    setShowLogoutConfirm,
    showLogoutSuccess,
    setShowLogoutSuccess,
  } = useLogoutFlow();

  const {
    isCartOpen,
    setIsCartOpen,
    isConciergeOpen,
    setIsConciergeOpen,
    isProfileOpen,
    setIsProfileOpen,
    isWishlistModalOpen,
    setIsWishlistModalOpen,
    isLoginModalOpen,
    setIsLoginModalOpen,
  } = useModals();

  const [hasOpenedProfile, setHasOpenedProfile] = useState(false);
  const [hasOpenedWishlist, setHasOpenedWishlist] = useState(false);

  useEffect(() => {
    if (isProfileOpen) setHasOpenedProfile(true);
  }, [isProfileOpen]);

  useEffect(() => {
    if (isWishlistModalOpen) setHasOpenedWishlist(true);
  }, [isWishlistModalOpen]);

  const handlers = useAppHandlers({
    setActiveProductHandle,
    setSelectedCategory,
    setSearchTerm,
    setIsLoginModalOpen,
    setShowLogoutConfirm,
    setShowLogoutSuccess,
    setIsWishlistModalOpen,
    isLoggedIn: !!customer,
    login,
    register,
    logout,
    addToCart,
    removeFromCart,
    toggleWishlist,
    wishlist,
    products,
    triggerToast,
    checkoutUrl,
  });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [activeProduct, selectedCategory]);

  useEffect(() => {
    const handleOpenWishlist = () => setIsWishlistModalOpen(true);
    window.addEventListener("openWishlistModal", handleOpenWishlist);
    return () => window.removeEventListener("openWishlistModal", handleOpenWishlist);
  }, [setIsWishlistModalOpen]);

  const [isOrdersModalOpen, setIsOrdersModalOpen] = useState(false);

  const handleOpenLoginModal = () => {
    triggerKwikPassLogin();
  };

  useEffect(() => {
    const handleOpenLogin = () => triggerKwikPassLogin();
    const handleOpenOrders = () => setIsOrdersModalOpen(true);
    window.addEventListener("openLoginModal", handleOpenLogin);
    window.addEventListener("openOrdersModal", handleOpenOrders);
    return () => {
      window.removeEventListener("openLoginModal", handleOpenLogin);
      window.removeEventListener("openOrdersModal", handleOpenOrders);
    };
  }, []);

  const sampleUser = customer || {
    name: "Guest Client",
    email: "",
    avatar: "G",
    phone: "",
    address: "",
    orders: [],
  };

  return (
    <div className="bg-stone-50 min-h-screen font-sans selection:bg-[#C5A880] selection:text-[#1C1B19] overflow-x-hidden w-full relative">
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "#1C1B19",
            color: "#FAF9F6",
            border: "1px solid #C5A880",
            borderRadius: "100px",
            fontFamily: "Poppins, sans-serif",
            fontSize: "13px",
            padding: "12px 24px",
          },
          success: { iconTheme: { primary: "#C5A880", secondary: "#1C1B19" } },
        }}
      />

      {React.createElement(Navbar as any, {
        cart,
        wishlistCount: wishlist.length,
        onOpenCart: () => handlers.handleSelectCategory("cart"),
        onOpenProfile: () => {
          if (!isLoggedIn) {
            handleOpenLoginModal();
          } else {
            handlers.handleSelectCategory("account");
          }
        },
        onOpenLogin: handleOpenLoginModal,
        onOpenWishlist: () => setIsWishlistModalOpen(true),
        selectedCategory,
        onSelectCategory: handlers.handleSelectCategory,
        searchTerm,
        onSearchChange: (tm: any) => {
          setActiveProductHandle(null);
          setSearchTerm(tm);
        },
        customer,
        customerLoading,
        onLogout: () => {
          auth.logout();
          logout();
          triggerToast("Logged out successfully.");
        },
      })}

      <main id="main-content" className="w-full relative overflow-x-hidden">
      <MainContentRouter
        activeProductHandle={activeProductHandle}
        productLoading={productLoading}
        activeProduct={activeProduct}
        selectedCategory={selectedCategory}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        wishlist={wishlist}
        cart={cart}
        fullCart={fullCart}
        cartCost={cost}
        discountCodes={discountCodes}
        discountAllocations={discountAllocations}
        appliedDiscountCode={appliedDiscountCode}
        isDiscountApplicable={isDiscountApplicable}
        applyDiscountCode={applyDiscountCode}
        removeDiscountCode={removeDiscountCode}
        cartId={cartId}
        updateCartQty={updateCartQty}
        clearCart={clearCart}
        checkoutUrl={checkoutUrl}
        handleCloseProductDetail={handlers.handleCloseProductDetail}
        handleAddToCartWrapper={handlers.handleAddToCartWrapper}
        handleRemoveFromCartWrapper={handlers.handleRemoveFromCartWrapper}
        handleBuyNowWrapper={handlers.handleBuyNowWrapper}
        handleToggleWishlistWrapper={handlers.handleToggleWishlistWrapper}
        handleSelectProduct={handlers.handleSelectProduct}
        handleSelectCategory={handlers.handleSelectCategory}
        setIsConciergeOpen={setIsConciergeOpen}
        customer={customer}
        customerLoading={customerLoading}
        login={login}
        register={register}
        updateProfile={updateProfile}
        addAddress={addAddress}
        editAddress={editAddress}
        deleteAddress={deleteAddress}
        onLogout={() => {
          auth.logout();
          logout();
          triggerToast("Logged out successfully.");
        }}
        products={products}
        onAuthRequired={handleOpenLoginModal}
      />
      </main>

      {isConciergeOpen && (
        <React.Suspense fallback={null}>
          <VirtualConcierge
            isOpen={isConciergeOpen}
            onClose={() => setIsConciergeOpen(false)}
            onSelectProduct={handlers.handleSelectProduct}
            onAddToCart={handlers.handleAddToCartWrapper}
          />
        </React.Suspense>
      )}

      <React.Suspense fallback={null}>
        {!isCartOpen && <WhatsAppButton />}
      </React.Suspense>

      {/* Mobile Bottom Navigation — mobile only, no desktop impact */}
      <React.Suspense fallback={null}>
        {React.createElement(MobileBottomNav as any, {
          selectedCategory,
          onSelectCategory: handlers.handleSelectCategory,
          onOpenCart: () => handlers.handleSelectCategory("cart"),
          onOpenSearch: () => {},
          cart,
          isCartOpen: selectedCategory === "cart",
        })}
      </React.Suspense>

      {isOrdersModalOpen && (
        <React.Suspense fallback={null}>
          <OrdersModal
            isOpen={isOrdersModalOpen}
            onClose={() => setIsOrdersModalOpen(false)}
            customer={customer}
            onSelectCategory={handlers.handleSelectCategory}
          />
        </React.Suspense>
      )}

      {hasOpenedProfile && (
        <React.Suspense fallback={null}>
          <AccountModal
            isOpen={isProfileOpen}
            onClose={() => setIsProfileOpen(false)}
            user={customer || sampleUser}
            onUpdateProfile={updateProfile}
            onAddAddress={addAddress}
            onEditAddress={editAddress}
            onDeleteAddress={deleteAddress}
            wishlist={wishlist}
            onSelectProduct={handlers.handleSelectProduct}
            onRemoveWishlist={handlers.handleToggleWishlistWrapper}
            onLogout={() => {
              setIsProfileOpen(false);
              setShowLogoutConfirm(true);
            }}
          />
        </React.Suspense>
      )}

      {showLogoutConfirm && (
        <React.Suspense fallback={null}>
          <LogoutConfirmModal
            showLogoutConfirm={showLogoutConfirm}
            setShowLogoutConfirm={setShowLogoutConfirm}
            logout={() => {
              auth.logout();
              logout(handlers.handleSelectCategory);
            }}
            setShowLogoutSuccess={setShowLogoutSuccess}
          />
        </React.Suspense>
      )}

      {showLogoutSuccess && (
        <React.Suspense fallback={null}>
          <LogoutSuccessModal
            showLogoutSuccess={showLogoutSuccess}
            setShowLogoutSuccess={setShowLogoutSuccess}
            handleSelectCategory={handlers.handleSelectCategory}
          />
        </React.Suspense>
      )}

      {hasOpenedWishlist && (
        <React.Suspense fallback={null}>
          <WishlistModal
            isWishlistModalOpen={isWishlistModalOpen}
            setIsWishlistModalOpen={setIsWishlistModalOpen}
            wishlist={wishlist}
            products={products}
            handleSelectProduct={handlers.handleSelectProduct}
            handleToggleWishlistWrapper={handlers.handleToggleWishlistWrapper}
            onAddToCart={handlers.handleAddToCartWrapper}
            clearWishlist={clearWishlist}
          />
        </React.Suspense>
      )}

      {showToast && (
        <React.Suspense fallback={null}>
          <ToastNotification
            showToast={showToast}
            toastMessage={toastMessage}
            setShowToast={setShowToast}
          />
        </React.Suspense>
      )}
    </div>
  );
}
