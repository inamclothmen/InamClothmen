import React, { useState, useEffect, useRef } from "react";
import {
  Star,
  Heart,
  ShoppingBag,
  Truck,
  ShieldCheck,
  Ruler,
  ClipboardList,
  Eye,
  Plus,
  Minus,
  Share2,
  Facebook,
  Twitter,
  Mail,
  HelpCircle,
  ChevronDown,
  Check,
  ChevronRight,
} from "lucide-react";
import Footer from "./Footer/Footer";
import { motion, AnimatePresence } from "motion/react";
import ReviewList from "./Reviews/ReviewList";
import { useProducts } from "../hooks/useProducts";
import { getCollectionByHandle } from "../services/collections";

export default function ProductDetailPage({
  product,
  onClose,
  onAddToCart,
  onBuyNow,
  onToggleWishlist,
  wishlist = [],
  onSelectProduct,
  user,
  onAuthRequired,
}) {
  const { products } = useProducts();

  const [selectedCol, setSelectedCol] = useState(
    product.colors?.[0] || { name: "Default", hex: "#000" },
  );
  const [orderQty, setOrderQty] = useState(1);
  const [selectedSize, setSelectedSize] = useState("");
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [addedConfirm, setAddedConfirm] = useState(false);
  const [faqOpen, setFaqOpen] = useState(null);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const sliderRef = useRef(null);

  useEffect(() => {
    // Reset page states when product shifts
    setSelectedCol(product.colors?.[0] || { name: "Default", hex: "#000" });
    setOrderQty(1);
    setActiveImageIndex(0);
    setAddedConfirm(false);

    // Auto-select first size based on category
    if (product.category === "sandals") {
      setSelectedSize("40/7");
    } else if (product.category === "stitched") {
      setSelectedSize("M");
    } else if (product.category === "fragrances") {
      setSelectedSize("12 ML");
    } else {
      setSelectedSize("Standard 4.5m Cut");
    }

    // Handle Recently Viewed in localStorage
    try {
      const stored = JSON.parse(
        localStorage.getItem("inam_recent_products") || "[]",
      );
      const updated = [
        product.id,
        ...stored.filter((id) => id !== product.id),
      ].slice(0, 8);
      localStorage.setItem("inam_recent_products", JSON.stringify(updated));

      const recent = updated
        .filter((id) => id !== product.id)
        .map((id) => products.find((p) => p.id === id))
        .filter(Boolean)
        .slice(0, 4);
      setRecentlyViewed(recent);
    } catch (e) {
      console.error(e);
    }
  }, [product]);

  const imagesList = product.images || [product.image];
  const isWishlisted = wishlist.includes(product.id);

  // Dynamically determine size options
  let sizeOptions = [];
  let soldOutSizes = [];
  if (product.category === "sandals") {
    sizeOptions = [
      "40/7",
      "41/8",
      "42/9",
      "43/10",
      "44/11",
      "45/12",
      "46/13",
      "47/14",
    ];
    soldOutSizes = ["45/12", "47/14"]; // realistic sold out options
  } else if (product.category === "stitched") {
    sizeOptions = ["S", "M", "L", "XL", "XXL"];
    soldOutSizes = ["XXL"];
  } else if (product.category === "fragrances") {
    sizeOptions = ["12 ML"];
  } else {
    sizeOptions = ["Standard 4.5m Cut"];
  }

  const triggerAddToCart = () => {
    onAddToCart(product, orderQty, selectedCol);
    setAddedConfirm(true);
    setTimeout(() => {
      setAddedConfirm(false);
    }, 2000);
  };

  const toggleFaq = (index) => {
    setFaqOpen((prev) => (prev === index ? null : index));
  };

  const isValidRealProduct = (p) => {
    if (!p || typeof p !== "object") return false;
    if (!p.id || !p.handle || !p.name) return false;

    const nameLow = String(p.name).toLowerCase().trim();
    const handleLow = String(p.handle).toLowerCase().trim();

    const excludedTitlesAndHandles = [
      "white collection",
      "white-collection",
      "boutique work",
      "boutique-work",
      "new arrivals",
      "new-arrivals",
      "ihrams",
      "ihram",
      "hero collection",
      "showcase",
    ];

    if (
      excludedTitlesAndHandles.some(
        (ex) => nameLow === ex || handleLow === ex,
      ) ||
      nameLow.startsWith("explore ") ||
      nameLow.includes("showcase") ||
      p.isBanner ||
      p.isShowcase ||
      p.isCollectionCard
    ) {
      return false;
    }

    if (typeof p.price !== "number" || isNaN(p.price) || p.price <= 0) {
      return false;
    }

    return true;
  };

  const [collectionProducts, setCollectionProducts] = useState([]);
  const [collectionTitle, setCollectionTitle] = useState("");
  const collectionHandle = product?._collectionHandle || null;

  useEffect(() => {
    let isMounted = true;
    const fetchRelatedFromCollection = async () => {
      console.log("CURRENT PRODUCT:", product);
      console.log("PRODUCT HANDLE:", product?.handle);
      console.log("PRODUCT COLLECTION HANDLE:", product?._collectionHandle);
      console.log("FETCH COLLECTION:", collectionHandle);

      if (collectionHandle) {
        try {
          const collData = await getCollectionByHandle(collectionHandle, 50);
          console.log("SHOPIFY COLLECTION RESPONSE:", collData);
          console.log(
            "COLLECTION PRODUCTS:",
            collData?.products?.map(p => ({
              id: p.id,
              title: p.name,
              handle: p.handle
            }))
          );
          if (isMounted && collData?.products) {
            setCollectionProducts(collData.products);
            setCollectionTitle(collData.title || collectionHandle);
          }
        } catch (err) {
          console.warn(
            "[Debug - RelatedProducts] Failed to fetch collection:",
            err,
          );
        }
      } else {
        if (isMounted) {
          setCollectionProducts([]);
          setCollectionTitle("");
        }
      }
    };
    fetchRelatedFromCollection();
    return () => {
      isMounted = false;
    };
  }, [collectionHandle, product]);

  // Strictly use getCollectionByHandle(product._collectionHandle). Never use global products array or fallback.
  const combinedCandidates = collectionProducts.filter(
    (p, idx, self) =>
      p &&
      p.id &&
      p.id !== product.id &&
      p.handle !== product.handle &&
      isValidRealProduct(p) &&
      idx === self.findIndex((o) => o.id === p.id),
  );

  const relatedProducts = combinedCandidates.slice(0, 15);

  console.log(
    "FINAL RELATED PRODUCTS:",
    relatedProducts.map(p => ({
      id: p.id,
      title: p.name,
      handle: p.handle
    }))
  );

  const scrollSlider = (direction) => {
    if (sliderRef.current) {
      const { scrollLeft, clientWidth } = sliderRef.current;
      const scrollAmount = clientWidth * 0.75;
      sliderRef.current.scrollTo({
        left:
          direction === "left"
            ? scrollLeft - scrollAmount
            : scrollLeft + scrollAmount,
        behavior: "smooth",
      });
    }
  };

  useEffect(() => {
    console.log(
      product,
      collectionTitle || collectionHandle,
      relatedProducts.length,
    );
  }, [product, collectionTitle, collectionHandle, relatedProducts.length]);

  // Get breadcrumbs based on product category
  const getBreadcrumbs = (prod) => {
    const crumbs = [{ label: "Home" }];
    const nameLow = prod.name.toLowerCase();

    if (prod.category === "cotton") {
      crumbs.push({ label: "Unstitched" });
      crumbs.push({ label: "Cotton" });
      crumbs.push({
        label: nameLow.includes("embroidered")
          ? "Embroidered Cotton"
          : "Plain Cotton",
      });
    } else if (prod.category === "bosky") {
      crumbs.push({ label: "Unstitched" });
      crumbs.push({ label: "Boski" });
      crumbs.push({
        label: nameLow.includes("embroidered")
          ? "Embroidered Boski"
          : "Plain Boski",
      });
    } else if (prod.category === "washwear") {
      crumbs.push({ label: "Unstitched" });
      crumbs.push({ label: "Wash & Wear" });
      crumbs.push({
        label: nameLow.includes("embroidered")
          ? "Embroidered Wash & Wear"
          : "Plain Wash & Wear",
      });
    } else if (prod.category === "stitched") {
      crumbs.push({ label: "Shop By Collection" });
      crumbs.push({ label: "Boutique Work" });
    } else {
      crumbs.push({ label: "Shop By Collection" });
    }
    crumbs.push({ label: prod.name });
    return crumbs;
  };

  const breadcrumbs = getBreadcrumbs(product);
  const currentIndex = products.findIndex((p) => p.id === product.id);
  const prevProduct = currentIndex > 0 ? products[currentIndex - 1] : null;
  const nextProduct =
    currentIndex < products.length - 1 ? products[currentIndex + 1] : null;

  return (
    <div
      className="w-full bg-[#FAF9F6] text-[#1C1B19] font-sans antialiased text-left"
      id="product-detail-page-coordinator"
    >
      {/* Top Navigation Bar (Breadcrumbs & Prev/Next) */}
      <div className="max-w-[1400px] mx-auto px-4 md:px-10 py-3 md:py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Breadcrumbs */}
        <div className="flex items-center flex-wrap gap-2 text-xs font-poppins text-[#8A847A]">
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={idx}>
              <span
                className={`${idx === breadcrumbs.length - 1 ? "text-black font-semibold" : "hover:text-black cursor-pointer transition-colors"}`}
                onClick={() => idx < breadcrumbs.length - 1 && onClose()}
              >
                {crumb.label}
              </span>
              {idx < breadcrumbs.length - 1 && (
                <ChevronRight className="w-3 h-3 text-stone-300 mx-0.5" />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Prev / Next Navigation */}
        <div className="flex items-center gap-4 text-xs font-poppins tracking-widest text-[#8A847A]">
          <button
            onClick={() =>
              prevProduct && onSelectProduct && onSelectProduct(prevProduct)
            }
            disabled={!prevProduct}
            className={`uppercase flex items-center gap-1.5 transition-colors ${prevProduct ? "hover:text-black cursor-pointer" : "opacity-50 cursor-not-allowed"}`}
          >
            ← Prev
          </button>
          <span className="text-stone-300">|</span>
          <button
            onClick={() =>
              nextProduct && onSelectProduct && onSelectProduct(nextProduct)
            }
            disabled={!nextProduct}
            className={`uppercase flex items-center gap-1.5 transition-colors ${nextProduct ? "hover:text-black cursor-pointer" : "opacity-50 cursor-not-allowed"}`}
          >
            Next →
          </button>
        </div>
      </div>
      {/* Main product structure (Gallery + Info) */}
      <div className="max-w-[1400px] mx-auto px-4 md:px-10 pb-12 grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 lg:gap-10 items-start">
        {/* COLUMN 1: PRODUCT GALLERY (7 cols on lg) */}
        <div className="lg:col-span-7 flex flex-col-reverse md:flex-row gap-3 md:gap-4 justify-center">
          {/* Thumbnails list */}
          <div className="flex flex-row md:flex-col gap-2 overflow-x-auto md:overflow-y-auto max-h-[580px] lg:max-h-[620px] xl:max-h-[700px] shrink-0 select-none pb-2 md:pb-0 scrollbar-none">
            {imagesList.map((img, i) => (
              <button
                key={i}
                onClick={() => setActiveImageIndex(i)}
                className={`w-[55px] h-[73px] md:w-[65px] md:h-[86px] xl:w-[72px] xl:h-[96px] shrink-0 overflow-hidden bg-[#FAF8F5] border transition-all ${
                  activeImageIndex === i
                    ? "border-[#1C1B19] ring-1 ring-[#1C1B19]"
                    : "border-[#EADFC7] hover:border-stone-500"
                }`}
              >
                <img
                  src={img}
                  alt={`${product.name} frame ${i + 1}`}
                  className="w-full h-full object-cover object-top"
                  referrerPolicy="no-referrer"
                />
              </button>
            ))}
          </div>

          {/* Large display image */}
          <div className="w-full max-w-[500px] lg:max-w-[465px] xl:max-w-[525px] aspect-[3/4] bg-[#FAF8F5] overflow-hidden relative border border-[#F0EAE1] mx-auto">
            <AnimatePresence mode="wait">
              <motion.img
                key={activeImageIndex}
                src={imagesList[activeImageIndex]}
                alt={product.name}
                initial={{ opacity: 0.8 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0.8 }}
                transition={{ duration: 0.3 }}
                className="w-full h-full object-cover object-top"
                referrerPolicy="no-referrer"
              />
            </AnimatePresence>
            {product.isBestSeller && (
              <span className="absolute top-4 left-4 bg-[#C5A880] text-white text-[9px] font-poppins tracking-widest px-3 py-1 font-bold uppercase shadow-sm">
                Best Seller
              </span>
            )}

            {/* Wishlist button */}
            <button
              onClick={() => onToggleWishlist(product.id)}
              className="absolute top-4 right-4 p-2.5 bg-white/95 hover:bg-white rounded-none border border-[#F5EFE6] transition-colors cursor-pointer shadow-sm z-10"
              aria-label="Toggle Wishlist"
            >
              <Heart
                className={`w-4 h-4 transition-all duration-300 ${
                  isWishlisted
                    ? "text-red-500 fill-red-500 scale-105"
                    : "text-[#8A847A]"
                }`}
              />
            </button>
          </div>
        </div>

        {/* COLUMN 2: PRODUCT INFORMATION PANEL (5 cols on lg) */}
        <motion.div
          variants={{
            hidden: { opacity: 0 },
            show: {
              opacity: 1,
              transition: {
                staggerChildren: 0.06,
              },
            },
          }}
          initial="hidden"
          animate="show"
          className="lg:col-span-5 flex flex-col justify-start"
        >
          {/* Brand & Category */}
          <motion.span
            variants={{
              hidden: { opacity: 0, y: 10 },
              show: { opacity: 1, y: 0 },
            }}
            className="text-[10px] font-poppins tracking-[0.25em] text-[#C5A880] font-black uppercase mb-1 block"
          >
            INAM MENSWEAR / {product.category.toUpperCase()}
          </motion.span>

          {/* Product Title */}
          <motion.h1
            variants={{
              hidden: { opacity: 0, y: 10 },
              show: { opacity: 1, y: 0 },
            }}
            className="font-poppins text-2xl md:text-4xl text-[#1C1B19] font-medium tracking-tight mb-2 leading-tight"
          >
            {product.name}
          </motion.h1>

          {/* Ratings & Review */}
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 10 },
              show: { opacity: 1, y: 0 },
            }}
            className="flex items-center gap-2 mb-4"
          >
            <div className="flex text-amber-500">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${
                    i < Math.floor(product.rating)
                      ? "fill-amber-500"
                      : "opacity-30"
                  }`}
                />
              ))}
            </div>
            <p className="text-xs font-poppins text-[#8A847A] font-bold mt-0.5">
              {product.rating} ({product.reviewsCount} reviews)
            </p>
          </motion.div>

          {/* Price Block */}
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 10 },
              show: { opacity: 1, y: 0 },
            }}
            className="flex items-baseline gap-3.5 mb-5 border-b border-[#F5EFE6] pb-4"
          >
            <span className="text-2xl font-poppins font-bold text-[#1C1B19]">
              Rs. {product.price.toLocaleString()}
            </span>
            {product.originalPrice && (
              <span className="text-sm font-poppins text-red-500 line-through">
                Rs. {product.originalPrice.toLocaleString()}
              </span>
            )}
          </motion.div>

          {/* Size Selector */}
          {sizeOptions.length > 0 && (
            <motion.div
              variants={{
                hidden: { opacity: 0, y: 10 },
                show: { opacity: 1, y: 0 },
              }}
              className="mb-5"
            >
              <div className="flex justify-between items-center mb-2">
                <span className="text-[10px] font-poppins tracking-widest text-[#1C1B19] font-bold uppercase">
                  SIZE: <span className="text-[#C5A880]">{selectedSize}</span>
                </span>
                {product.category === "sandals" && (
                  <button className="text-[10px] font-poppins text-[#8A847A] underline cursor-pointer hover:text-black">
                    SIZE CHART
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {sizeOptions.map((sz) => {
                  const isSoldOut = soldOutSizes.includes(sz);
                  const isSelected = selectedSize === sz;
                  return (
                    <button
                      key={sz}
                      onClick={() => !isSoldOut && setSelectedSize(sz)}
                      disabled={isSoldOut}
                      className={`px-4 py-2 border text-xs font-sans tracking-wider relative transition-all ${
                        isSoldOut
                          ? "border-stone-200 text-stone-300 cursor-not-allowed opacity-40 bg-stone-50"
                          : isSelected
                            ? "border-[#1C1B19] bg-[#1C1B19] text-white font-bold"
                            : "border-[#DDD2BE] bg-white text-stone-700 hover:border-black cursor-pointer"
                      }`}
                    >
                      {sz}
                      {isSoldOut && (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <div className="w-[85%] h-[1px] bg-red-400 rotate-45" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* Color Option Selector */}
          {product.colors && product.colors.length > 0 && (
            <motion.div
              variants={{
                hidden: { opacity: 0, y: 10 },
                show: { opacity: 1, y: 0 },
              }}
              className="mb-5"
            >
              <span className="text-[10px] font-poppins tracking-widest text-[#1C1B19] font-bold block mb-2 uppercase">
                COLOR:{" "}
                <span className="text-[#C5A880]">{selectedCol.name}</span>
              </span>
              <div className="flex items-center gap-2 flex-wrap">
                {product.colors.map((color) => (
                  <button
                    key={color.name}
                    onClick={() => setSelectedCol(color)}
                    className={`px-3 py-1.5 border text-xs font-poppins rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
                      selectedCol.name === color.name
                        ? "border-[#C5A880] bg-[#FAF3E7] font-semibold text-[#1C1B19] shadow-sm scale-102"
                        : "border-[#DDD2BE]/75 bg-white text-[#5C564E] hover:border-[#1C1B19]"
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-stone-300"
                      style={{ backgroundColor: color.hex }}
                    ></span>
                    <span>{color.name}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Stock countdown alert bar */}
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 10 },
              show: { opacity: 1, y: 0 },
            }}
            className="mb-6 bg-[#FFFDF7] border border-[#F5EFE6] p-3"
          >
            <div className="flex justify-between items-center text-[10px] font-poppins text-[#C5A880] font-bold uppercase mb-1.5">
              <span>Hurry, only 1 item left in stock!</span>
              <span>100% Original</span>
            </div>
            <div className="h-[2px] w-full bg-stone-100 rounded-none overflow-hidden">
              <div className="h-full w-[12%] bg-[#C5A880]" />
            </div>
          </motion.div>

          {/* Quantity and Actions */}
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 10 },
              show: { opacity: 1, y: 0 },
            }}
            className="flex flex-col gap-3 mb-6"
          >
            <div className="flex items-center gap-4">
              <div className="flex flex-col">
                <span className="text-[9px] font-poppins text-[#8A847A] tracking-wider block mb-1 uppercase">
                  Quantity
                </span>
                <div className="flex items-center border border-[#DDD2BE] bg-white h-11 rounded-xl overflow-hidden shadow-sm font-poppins">
                  <button
                    onClick={() => setOrderQty((q) => Math.max(1, q - 1))}
                    className="h-full px-3 text-stone-550 hover:bg-stone-50 font-poppins text-xs focus:outline-none cursor-pointer transition-colors"
                  >
                    -
                  </button>
                  <span className="px-4 font-poppins text-xs font-bold text-[#1C1B19] min-w-[30px] text-center">
                    {orderQty}
                  </span>
                  <button
                    onClick={() => setOrderQty((q) => q + 1)}
                    className="h-full px-3 text-stone-555 hover:bg-stone-50 font-poppins text-xs focus:outline-none cursor-pointer transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Add to Cart button */}
              <div className="flex-1 flex flex-col justify-end h-11 mt-4">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={triggerAddToCart}
                  className={`w-full h-full font-poppins text-xs font-bold tracking-widest flex items-center justify-center gap-2 border cursor-pointer transition-all rounded-full shadow-sm hover:shadow-md outline-none ${
                    addedConfirm
                      ? "bg-green-600 text-white border-transparent"
                      : "bg-[#1C1B19] text-[#FAF8F5] border-transparent hover:bg-[#C5A880] hover:text-stone-900"
                  }`}
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{addedConfirm ? "ADDED TO BAG" : "ADD TO CART"}</span>
                </motion.button>
              </div>
            </div>

            {/* Buy Now button */}
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => {
                if (onBuyNow) {
                  onBuyNow(product, orderQty, selectedCol, selectedSize);
                }
              }}
              className="w-full py-3 bg-white text-[#1C1B19] border border-[#1C1B19] hover:bg-[#1C1B19] hover:text-white font-poppins text-xs font-bold tracking-widest transition-all rounded-full shadow-sm hover:shadow-md outline-none cursor-pointer"
            >
              BUY IT NOW
            </motion.button>
          </motion.div>

          {/* Share row */}
          <div className="flex items-center justify-between border-t border-[#F5EFE6] pt-4 text-[11px] font-poppins text-stone-500">
            <div className="flex items-center gap-4">
              <span>Share:</span>
              <Facebook size={14} className="hover:text-black cursor-pointer" />
              <svg
                className="w-3.5 h-3.5 fill-current hover:text-black cursor-pointer"
                viewBox="0 0 24 24"
              >
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
              <Share2 size={14} className="hover:text-black cursor-pointer" />
            </div>
            <button className="flex items-center gap-1 hover:text-black cursor-pointer">
              <HelpCircle size={13.5} />
              <span>Need help?</span>
            </button>
          </div>
        </motion.div>
      </div>{" "}
      {/* SECTION 2: PRODUCT DESCRIPTION & SPECS */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-10%" }}
        transition={{ duration: 0.6 }}
        className="border-t border-[#F0EAE1] bg-white py-12 md:py-16"
      >
        <div className="max-w-[1400px] mx-auto px-4 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12">
          {/* Description Block */}
          <div className="lg:col-span-7">
            <h3 className="font-poppins text-lg md:text-xl font-bold text-stone-900 mb-4 tracking-tight uppercase">
              Product Description
            </h3>
            <div className="text-xs md:text-sm text-[#5C564E] leading-relaxed font-sans font-light flex flex-col gap-4">
              <div
                className="shopify-html-content space-y-2 [&>ul]:list-disc [&>ul]:pl-5 [&>ol]:list-decimal [&>ol]:pl-5 [&>p]:mb-2 [&>a]:text-[#C5A880] [&>a]:underline [&>strong]:font-bold"
                dangerouslySetInnerHTML={{
                  __html: product.longDescription || product.description,
                }}
              />
              <p>
                Our premium menswear is constructed with absolute attention to
                stitching precision, thread strength, and posture retention.
                Perfectly styled as bespoke custom dresses or worn as finished
                garments, this piece ensures maximum comfort and visual
                alignment for courtrooms, board meetings, and high-end wedding
                festivities.
              </p>
            </div>
          </div>

          {/* Specifications Table */}
          <div className="lg:col-span-5">
            <h3 className="font-poppins text-lg md:text-xl font-bold text-stone-900 mb-4 tracking-tight uppercase">
              Specifications
            </h3>
            <div className="border border-[#F0EAE1] overflow-hidden">
              {product.specs?.map((spec, i) => (
                <div
                  key={i}
                  className={`flex p-3 border-b border-[#F0EAE1] last:border-0 text-xs font-sans ${
                    i % 2 === 0 ? "bg-[#FAF9F6]" : "bg-white"
                  }`}
                >
                  <span className="w-1/3 font-poppins text-[10px] text-[#8A847A] font-bold tracking-wider uppercase">
                    {spec.label}
                  </span>
                  <span className="w-2/3 text-[#1C1B19] font-light">
                    {spec.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
      {/* SECTION 3: SIZE GUIDE & MEASUREMENTS */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-10%" }}
        transition={{ duration: 0.6 }}
        className="border-t border-[#F0EAE1] py-12 md:py-16 bg-[#FAF9F6]"
      >
        <div className="max-w-[1400px] mx-auto px-4 md:px-10">
          <h3 className="font-poppins text-lg md:text-xl font-bold text-stone-900 mb-6 tracking-tight uppercase">
            Size & Fitting Guide
          </h3>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Guide Info */}
            <div className="lg:col-span-5 text-xs md:text-sm text-[#5C564E] font-light leading-relaxed flex flex-col gap-4">
              <div className="flex items-start gap-2 bg-white p-4 border border-[#F0EAE1]">
                <Ruler className="w-5 h-5 text-[#C5A880] shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-[#1C1B19] font-poppins uppercase block text-[10px] tracking-wider mb-0.5">
                    How to measure your fit
                  </span>
                  <p>
                    For garments: Measure around the fullest part of your chest
                    and waist, keeping the measuring tape horizontal. For
                    footwear: Place your heel against a flat wall and measure
                    the total length in millimeters to match the guide below.
                  </p>
                </div>
              </div>
            </div>

            {/* Measurement Table */}
            <div className="lg:col-span-7 overflow-x-auto">
              {product.category === "sandals" ? (
                <table className="w-full bg-white border border-[#F0EAE1] text-xs font-sans">
                  <thead>
                    <tr className="bg-[#1C1B19] text-white text-[10px] font-poppins tracking-widest uppercase">
                      <th className="p-3 text-left">Size (PK/EU)</th>
                      <th className="p-3 text-left">US Equivalent</th>
                      <th className="p-3 text-left">Foot Length (mm)</th>
                      <th className="p-3 text-left">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0EAE1]">
                    {sizeOptions.map((sz, idx) => (
                      <tr key={idx} className="hover:bg-[#FFFDF7]">
                        <td className="p-3 font-poppins font-bold">{sz}</td>
                        <td className="p-3 text-stone-700">US {idx + 7}</td>
                        <td className="p-3 text-stone-700">
                          {250 + idx * 8} mm
                        </td>
                        <td className="p-3">
                          {soldOutSizes.includes(sz) ? (
                            <span className="text-red-500 font-poppins text-[9px] font-bold">
                              SOLD OUT
                            </span>
                          ) : (
                            <span className="text-green-600 font-poppins text-[9px] font-bold">
                              AVAILABLE
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <table className="w-full bg-white border border-[#F0EAE1] text-xs font-sans">
                  <thead>
                    <tr className="bg-[#1C1B19] text-white text-[10px] font-poppins tracking-widest uppercase">
                      <th className="p-3 text-left">Size Option</th>
                      <th className="p-3 text-left">Length (Meters)</th>
                      <th className="p-3 text-left">Width (Inches)</th>
                      <th className="p-3 text-left">Application</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0EAE1]">
                    <tr className="hover:bg-[#FFFDF7]">
                      <td className="p-3 font-poppins font-bold">
                        {selectedSize}
                      </td>
                      <td className="p-3 text-stone-700">4.5 Meters</td>
                      <td className="p-3 text-stone-700">54+ Inches</td>
                      <td className="p-3 text-stone-700">
                        Standard cut for customized tailored Shalwar Kameez /
                        Kurta.
                      </td>
                    </tr>
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </motion.div>
      {/* SECTION 4: RELATED PRODUCTS */}
      {relatedProducts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-10%" }}
          transition={{ duration: 0.6 }}
          className="border-t border-[#F0EAE1] bg-white py-[60px]"
        >
          <div className="max-w-[1450px] mx-auto px-4 md:px-10">
            {/* SECTION HEADER & TOP RIGHT ARROWS */}
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
              <div className="text-center md:text-left">
                <span className="text-[10px] font-poppins tracking-[0.3em] text-[#C5A880] font-black uppercase mb-2 block">
                  RELATED COLLECTION
                </span>
                <h3 className="font-poppins text-2xl md:text-3xl lg:text-4xl font-extrabold text-[#1C1B19] tracking-tight uppercase mb-1">
                  You May Also Like
                </h3>
                <p className="text-xs md:text-sm font-sans text-[#8A847A]">
                  More from the same collection
                </p>
              </div>

              {/* Top Right Scroll Arrows for Laptop/Desktop */}
              <div className="hidden md:flex items-center gap-3">
                <button
                  onClick={() => scrollSlider("left")}
                  className="w-10 h-10 md:w-11 md:h-11 bg-white hover:bg-[#1C1B19] text-[#1C1B19] hover:text-white rounded-full border border-[#EADFC7] shadow-sm hover:shadow-md flex items-center justify-center transition-all duration-300 cursor-pointer"
                  aria-label="Previous products"
                >
                  <ChevronRight className="w-5 h-5 rotate-180" />
                </button>
                <button
                  onClick={() => scrollSlider("right")}
                  className="w-10 h-10 md:w-11 md:h-11 bg-white hover:bg-[#1C1B19] text-[#1C1B19] hover:text-white rounded-full border border-[#EADFC7] shadow-sm hover:shadow-md flex items-center justify-center transition-all duration-300 cursor-pointer"
                  aria-label="Next products"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* CAROUSEL CONTAINER */}
            <div className="relative group/slider">
              {/* SLIDER TRACK */}
              <div
                ref={sliderRef}
                className="flex gap-[20px] overflow-x-auto pb-6 pt-3 px-1 snap-x snap-mandatory scrollbar-none [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
              >
                {relatedProducts.map((p, index) => {
                  const discount =
                    p.originalPrice && p.originalPrice > p.price
                      ? Math.round(
                          ((p.originalPrice - p.price) / p.originalPrice) * 100,
                        )
                      : 0;
                  return (
                    <motion.div
                      key={p.id}
                      initial={{ opacity: 0, y: 30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{
                        duration: 0.5,
                        delay: index * 0.08,
                        ease: "easeOut",
                      }}
                      whileHover={{
                        y: -10,
                        scale: 1.03,
                        transition: { duration: 0.25, ease: "easeOut" },
                      }}
                      onClick={() => {
                        onSelectProduct({
                          ...p,
                          _collectionHandle: collectionHandle,
                        });
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="group/card relative flex flex-col bg-white rounded-[20px] shadow-sm hover:shadow-xl border border-[#F0EAE1] p-3 transition-all duration-300 cursor-pointer snap-start shrink-0 w-[calc(50%-10px)] sm:w-[calc(33.333%-14px)] lg:w-[calc(25%-15px)] xl:w-[270px] xl:min-w-[270px] xl:max-w-[280px] min-h-[420px] xl:h-[450px]"
                    >
                      {/* Image container 4:5 */}
                      <div className="relative aspect-[4/5] bg-[#FAF8F5] rounded-[16px] overflow-hidden mb-3.5 shrink-0">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-full h-full object-cover object-top transition-transform duration-700 group-hover/card:scale-105"
                          referrerPolicy="no-referrer"
                        />
                        {discount > 0 && (
                          <span className="absolute top-3 left-3 bg-[#1C1B19] text-white text-[9px] font-poppins tracking-widest px-2.5 py-1 font-bold uppercase rounded-full shadow-md">
                            {discount}% OFF
                          </span>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectProduct({
                              ...p,
                              _collectionHandle: collectionHandle,
                            });
                          }}
                          className="absolute bottom-3 right-3 bg-white/95 hover:bg-[#1C1B19] hover:text-white text-[#1C1B19] p-2.5 rounded-full shadow-md opacity-0 group-hover/card:opacity-100 transition-all duration-300 flex items-center justify-center cursor-pointer"
                          aria-label="Quick View"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Card Info */}
                      <div className="flex flex-col flex-1 justify-between">
                        <div>
                          <span className="text-[9px] font-poppins text-[#C5A880] tracking-widest font-extrabold uppercase mb-1 block">
                            {p.category}
                          </span>
                          <h4 className="font-poppins text-xs md:text-sm text-[#1C1B19] font-bold line-clamp-2 group-hover/card:text-[#C5A880] transition-colors leading-snug mb-2">
                            {p.name}
                          </h4>
                        </div>
                        <div className="flex items-center gap-2 mt-auto pt-1">
                          <span className="text-xs md:text-sm font-poppins font-black text-[#1C1B19]">
                            Rs. {p.price.toLocaleString()}
                          </span>
                          {p.originalPrice && p.originalPrice > p.price && (
                            <span className="line-through text-[#8A847A] text-xs font-normal">
                              Rs. {p.originalPrice.toLocaleString()}
                            </span>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.div>
      )}
      {/* SECTION 4.5: RECENTLY VIEWED PRODUCTS */}
      {/* {recentlyViewed.length > 0 && (
        <div className="border-t border-[#F0EAE1] bg-[#FAF9F6] py-12 md:py-16">
          <div className="max-w-[1400px] mx-auto px-4 md:px-10">
            <h3 className="font-poppins text-lg md:text-xl font-bold text-stone-900 mb-6 tracking-tight uppercase text-center">
              Recently Viewed
            </h3>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {recentlyViewed.map((p) => {
                const discount = p.originalPrice
                  ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)
                  : 0;
                return (
                  <div
                    key={p.id}
                    onClick={() => {
                      onSelectProduct(p);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="group relative flex flex-col bg-white border border-[#F0EAE1] hover:border-[#1C1B19] p-2 transition-all duration-300 cursor-pointer"
                  >
                    <div className="relative aspect-[3/4] bg-[#FAF8F5] overflow-hidden mb-3">
                      <img
                        src={p.image}
                        alt={p.name}
                        className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-103"
                        referrerPolicy="no-referrer"
                      />
                      {discount > 0 && (
                        <span className="absolute top-2 left-2 bg-red-650 text-white text-[8px] font-poppins tracking-widest px-2 py-0.5 font-bold uppercase">
                          {discount}% OFF
                        </span>
                      )}
                    </div>
                    
                    <span className="text-[8px] font-poppins text-[#C5A880] tracking-wider uppercase mb-1">
                      {p.category}
                    </span>
                    <h4 className="font-poppins text-xs md:text-sm text-[#1C1B19] font-bold line-clamp-1 group-hover:text-[#C5A880] transition-colors mb-1">
                      {p.name}
                    </h4>
                    <span className="text-xs font-poppins font-bold text-[#1C1B19]">
                      Rs. {p.price.toLocaleString()}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )} */}
      {/* SECTION 5: FAQs ACCORDIONS */}
      <div className="border-t border-[#F0EAE1] py-12 md:py-16 bg-[#FAF9F6]">
        <div className="max-w-[800px] mx-auto px-4">
          <h3 className="font-poppins text-lg md:text-xl font-bold text-stone-900 mb-6 tracking-tight uppercase text-center">
            Frequently Asked Questions
          </h3>

          <div className="flex flex-col gap-2.5">
            {[
              {
                q: "What is the nationwide delivery timeline for my order?",
                a: "Nationwide shipping across India takes 2-3 working days. All packages are dispatched via premium courier services (TCS / Leopard) in secured INAM signature boxes.",
              },
              {
                q: "What is your return and exchange policy?",
                a: "We offer a hassle-free 7-day return policy for unused products in their original packaging. Please ensure the fabrics are unwashed and shoes are unworn to qualify.",
              },
              {
                q: "How should I care for my Egyptian Cotton fabrics?",
                a: "We highly recommend pre-soaking the unstitched cotton fabric for 45 minutes in warm water before drafting and tailoring. Machine wash warm with similar colors, and iron inside-out.",
              },
              {
                q: "Do you offer custom tailoring services for unstitched pieces?",
                a: "Currently, our online catalog offers unstitched fabric pieces (4.5 Meters cut) and finished, ready-to-wear stitched shirts/kurtas. Custom boutique tailoring is available at our flagship lounges.",
              },
            ].map((faq, idx) => (
              <div
                key={idx}
                className="border border-[#F0EAE1] bg-white overflow-hidden rounded-2xl shadow-sm font-poppins transition-all duration-300 hover:border-[#DDD2BE]"
              >
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full p-4 flex items-center justify-between font-sans text-xs md:text-sm font-bold text-stone-850 hover:bg-stone-50 cursor-pointer text-left focus:outline-none"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-stone-500 transition-transform duration-300 ${
                      faqOpen === idx ? "rotate-180" : ""
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {faqOpen === idx && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: "easeInOut" }}
                      className="overflow-hidden"
                    >
                      <div className="p-4 pt-0 text-xs text-[#5C564E] font-light leading-relaxed border-t border-[#F5EFE6] font-sans">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* SECTION 5.5: REVIEWS */}
      <div className="py-12 md:py-16 bg-white border-t border-[#F0EAE1]">
        <div className="max-w-5xl mx-auto px-4 md:px-10">
          <ReviewList
            productId={product.id}
            productHandle={product.handle}
            user={user}
            onAuthRequired={onAuthRequired}
          />
        </div>
      </div>
      {/* SECTION 6: FOOTER */}
      <Footer />
    </div>
  );
}
