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

export default function MainContentRouter({
  activeProductHandle,
  productLoading,
  activeProduct,
  selectedCategory,
  searchTerm,
  setSearchTerm,
  wishlist,
  handleCloseProductDetail,
  handleAddToCartWrapper,
  handleToggleWishlistWrapper,
  handleSelectProduct,
  handleSelectCategory,
  setIsConciergeOpen,
  handleBuyNowWrapper,
  customer,
  onAuthRequired
}) {
  return (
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
            <React.Suspense fallback={<ProductDetailSkeleton />}>
              <ProductDetailPage
                product={activeProduct}
                onClose={() => handleCloseProductDetail(selectedCategory)}
                onAddToCart={handleAddToCartWrapper}
                onBuyNow={handleBuyNowWrapper}
                onToggleWishlist={handleToggleWishlistWrapper}
                wishlist={wishlist}
                onSelectProduct={handleSelectProduct}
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
      ) : selectedCategory !== "all" ? (
        <motion.div
          key={`catalog-${selectedCategory}`}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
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
