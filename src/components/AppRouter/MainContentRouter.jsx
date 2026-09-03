import React from 'react';
import { motion, AnimatePresence } from "motion/react";
import { ProductDetailSkeleton } from "../../components/Skeletons";
import Footer from "../../components/Footer/Footer";
import HomePage from "../../components/HomePage/HomePage";

const ProductDetailPage = React.lazy(() => import("../../components/ProductDetailPage"));
const ContactPage = React.lazy(() => import("../../components/ContactPage"));
const Catalog = React.lazy(() => import("../../components/Catalog"));
const CheckoutPage = React.lazy(() => import("../../components/CheckoutPage/CheckoutPage"));
const AdminReviewsPage = React.lazy(() => import("../../components/Reviews/AdminReviewsPage"));
const AdminLogin = React.lazy(() => import("../../components/Reviews/AdminLogin"));
const LoginPage = React.lazy(() => import("../Auth/LoginPage"));
const ForgotPasswordPage = React.lazy(() => import("../Auth/ForgotPasswordPage"));
const AccountPage = React.lazy(() => import("../Auth/AccountPage"));
const ProtectedRoute = React.lazy(() => import("../Auth/ProtectedRoute"));
const LegalPage = React.lazy(() => import("../../components/Legal/LegalPage"));
const CartPage = React.lazy(() => import("../../components/CartPage/CartPage"));

export default function MainContentRouter({
  activeProductHandle,
  productLoading,
  activeProduct,
  selectedCategory,
  searchTerm,
  setSearchTerm,
  wishlist,
  cart,
  fullCart,
  cartCost,
  discountCodes,
  discountAllocations,
  appliedDiscountCode,
  isDiscountApplicable,
  applyDiscountCode,
  removeDiscountCode,
  cartId,
  updateCartQty,
  clearCart,
  checkoutUrl,
  handleCloseProductDetail,
  handleAddToCartWrapper,
  handleRemoveFromCartWrapper,
  handleToggleWishlistWrapper,
  handleSelectProduct,
  handleSelectCategory,
  setIsConciergeOpen,
  handleBuyNowWrapper,
  customer,
  customerLoading,
  login,
  register,
  forgotPassword,
  updateProfile,
  addAddress,
  editAddress,
  deleteAddress,
  onLogout,
  products,
  onAuthRequired
}) {
  return (
    <AnimatePresence mode="wait">
      {activeProductHandle ? (
        <motion.div
          key={`detail-page-${typeof activeProductHandle === 'string' ? activeProductHandle : activeProductHandle?.handle || activeProductHandle?.id || 'product'}`}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
        >
          {productLoading ? (
            <ProductDetailSkeleton />
          ) : activeProduct ? (
            <React.Suspense fallback={<ProductDetailSkeleton />}>
              <ProductDetailPage
                product={activeProduct}
                onClose={() => handleCloseProductDetail(selectedCategory)}
                onAddToCart={handleAddToCartWrapper}
                onBuyNow={handleBuyNowWrapper}
                onToggleWishlist={handleToggleWishlistWrapper}
                wishlist={wishlist}
                onSelectProduct={handleSelectProduct}
                onSelectCategory={handleSelectCategory}
                user={customer}
                onAuthRequired={onAuthRequired}
              />
            </React.Suspense>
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
          <React.Suspense fallback={<div className="min-h-screen"></div>}>
            <ContactPage />
          </React.Suspense>
          <Footer onSelectCategory={handleSelectCategory} />
        </motion.div>
      ) : ["privacy-policy", "terms-and-conditions", "shipping-policy", "return-refund-policy", "cancellation-policy"].includes(selectedCategory) ? (
        <motion.div
          key={`legal-${selectedCategory}`}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
        >
          <React.Suspense fallback={<div className="min-h-screen bg-white"></div>}>
            <LegalPage policyType={selectedCategory} onSelectCategory={handleSelectCategory} />
          </React.Suspense>
          <Footer onSelectCategory={handleSelectCategory} />
        </motion.div>
      ) : selectedCategory === "checkout" ? (
        <motion.div
          key="checkout-page"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
        >
          <React.Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading Checkout...</div>}>
            <CheckoutPage />
          </React.Suspense>
          <Footer onSelectCategory={handleSelectCategory} />
        </motion.div>
      ) : selectedCategory === "login" || selectedCategory === "signup" ? (
        <motion.div
          key="login-page"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
        >
          <React.Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading Sign In...</div>}>
            <LoginPage onSelectCategory={handleSelectCategory} login={login} />
          </React.Suspense>
          <Footer onSelectCategory={handleSelectCategory} />
        </motion.div>
      ) : selectedCategory === "forgot-password" ? (
        <motion.div
          key="forgot-password-page"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
        >
          <React.Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading Recovery...</div>}>
            <ForgotPasswordPage onSelectCategory={handleSelectCategory} forgotPassword={forgotPassword} />
          </React.Suspense>
          <Footer onSelectCategory={handleSelectCategory} />
        </motion.div>
      ) : selectedCategory === "wishlist" ? (
        <motion.div
          key="wishlist-page"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
        >
          <React.Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading Wishlist...</div>}>
            <AccountPage
              user={customer}
              onSelectCategory={handleSelectCategory}
              onUpdateProfile={updateProfile}
              onAddAddress={addAddress}
              onEditAddress={editAddress}
              onDeleteAddress={deleteAddress}
              wishlist={wishlist}
              products={products}
              onSelectProduct={handleSelectProduct}
              onRemoveWishlist={handleToggleWishlistWrapper}
              onLogout={onLogout}
              initialTab="wishlist"
            />
          </React.Suspense>
          <Footer onSelectCategory={handleSelectCategory} />
        </motion.div>
      ) : ["account", "orders", "addresses"].includes(selectedCategory) ? (
        <motion.div
          key="account-dashboard-page"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
        >
          <React.Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading Dossier...</div>}>
            <ProtectedRoute
              customer={customer}
              loading={customerLoading}
              onSelectCategory={handleSelectCategory}
              targetRoute={selectedCategory}
            >
              <AccountPage
                user={customer}
                onSelectCategory={handleSelectCategory}
                onUpdateProfile={updateProfile}
                onAddAddress={addAddress}
                onEditAddress={editAddress}
                onDeleteAddress={deleteAddress}
                wishlist={wishlist}
                products={products}
                onSelectProduct={handleSelectProduct}
                onRemoveWishlist={handleToggleWishlistWrapper}
                onLogout={onLogout}
                initialTab={selectedCategory === "account" ? "overview" : selectedCategory}
              />
            </ProtectedRoute>
          </React.Suspense>
          <Footer onSelectCategory={handleSelectCategory} />
        </motion.div>
      ) : selectedCategory === "admin" ? (
        <motion.div
          key="admin-login-page"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
        >
          <React.Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading Admin Login...</div>}>
            <AdminLogin />
          </React.Suspense>
          <Footer onSelectCategory={handleSelectCategory} />
        </motion.div>
      ) : selectedCategory === "admin-reviews" ? (
        <motion.div
          key="admin-reviews-page"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
        >
          <React.Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading Dashboard...</div>}>
            <AdminReviewsPage />
          </React.Suspense>
          <Footer onSelectCategory={handleSelectCategory} />
        </motion.div>
      ) : selectedCategory === "cart" ? (
        <motion.div
          key="cart-page"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
          className="w-full relative overflow-x-hidden"
        >
          <React.Suspense fallback={<div className="min-h-screen flex items-center justify-center text-xs font-poppins text-stone-400">Loading Shopping Cart...</div>}>
            <CartPage
              cart={cart}
              fullCart={fullCart}
              cartCost={cartCost}
              discountCodes={discountCodes}
              discountAllocations={discountAllocations}
              appliedDiscountCode={appliedDiscountCode}
              isDiscountApplicable={isDiscountApplicable}
              applyDiscountCode={applyDiscountCode}
              removeDiscountCode={removeDiscountCode}
              cartId={cartId}
              onUpdateQuantity={updateCartQty}
              onRemoveItem={handleRemoveFromCartWrapper}
              onClearCart={clearCart}
              checkoutUrl={checkoutUrl}
              customer={customer}
              onSelectCategory={handleSelectCategory}
              onSelectProduct={handleSelectProduct}
            />
          </React.Suspense>
          <Footer onSelectCategory={handleSelectCategory} />
        </motion.div>
      ) : selectedCategory !== "all" ? (
        <motion.div
          key="catalog-view"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
          className="w-full relative overflow-x-hidden"
        >
          <React.Suspense fallback={<div className="min-h-screen"></div>}>
            <Catalog 
              selectedCategory={selectedCategory}
              onSelectCategory={handleSelectCategory}
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              wishlist={wishlist}
              onProductClick={handleSelectProduct}
              onAddToCart={handleAddToCartWrapper}
              onBuyNow={handleBuyNowWrapper}
              onToggleWishlist={handleToggleWishlistWrapper}
            />
          </React.Suspense>
          <Footer onSelectCategory={handleSelectCategory} />
        </motion.div>
      ) : (
        <motion.div
          key="home-page"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full relative overflow-x-hidden"
        >
          <HomePage
            selectedCategory={selectedCategory}
            onSelectCategory={handleSelectCategory}
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            wishlist={wishlist}
            onProductClick={handleSelectProduct}
            onAddToCart={handleAddToCartWrapper}
            onBuyNow={handleBuyNowWrapper}
            onToggleWishlist={handleToggleWishlistWrapper}
            onOpenWizard={() => setIsConciergeOpen(true)}
          />
          <Footer onSelectCategory={handleSelectCategory} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
