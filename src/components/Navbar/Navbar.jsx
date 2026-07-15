import React, { useState, useEffect } from "react";
import {
  Search,
  ShoppingCart,
  User,
  Menu,
  X,
  ChevronRight,
  Phone,
  Heart,
} from "lucide-react";
import { GrInstagram } from "react-icons/gr";
import { FaFacebookF, FaYoutube, FaLinkedinIn } from "react-icons/fa";
import { BsWhatsapp } from "react-icons/bs";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
} from "motion/react";
import InamLogo from "../InamLogo";
import saleBadgeImg from "../../assets/images/sale_Badge_result.webp";
import { useProducts } from "../../hooks/useProducts";
import { useSupabaseAuth } from "../../hooks/useSupabaseAuth";

const NAV_STRUCTURE = [
  { label: "Home", id: "all", hasChildren: false },
  {
    label: "Shop By Collection",
    id: "shop_by_collection",
    hasChildren: true,
    isMegaMenu: true,
    columns: [
      {
        title: "Cotton",
        items: [
          { label: "Plain Cotton", id: "cotton-plain" },
          { label: "Embroidered Cotton", id: "cotton-embroidered" },
        ],
      },
      {
        title: "Boski",
        items: [
          { label: "Plain Boski", id: "plain-boski" },
          { label: "Embroidered Boski", id: "boski-embroidered" },
        ],
      },
      {
        title: "Wash & Wear",
        items: [
          { label: "Plain Wash & Wear", id: "plain-wash-wear" },
          {
            label: "Embroidered Wash & Wear",
            id: "embroidered-wash-wear",
          },
        ],
      },
    ],
  },
  { label: "New Arrivals", id: "new-arrivals", hasChildren: false },
  { label: "Sale / Discount", id: "sale-discount", hasChildren: false },
  {
    label: "Unstitched",
    id: "unstitched",
    hasChildren: true,
    isMegaMenu: true,
    columns: [
      {
        title: "Cotton",
        items: [
          { label: "Plain Cotton", id: "cotton-plain" },
          { label: "Embroidered Cotton", id: "cotton-embroidered" },
        ],
      },
      {
        title: "Boski",
        items: [
          { label: "Plain Boski", id: "plain-boski" },
          { label: "Embroidered Boski", id: "boski-embroidered" },
        ],
      },
      {
        title: "Wash & Wear",
        items: [
          { label: "Plain Wash & Wear", id: "plain-wash-wear" },
          {
            label: "Embroidered Wash & Wear",
            id: "embroidered-wash-wear",
          },
        ],
      },
    ],
  },
  {
    label: "Stitched",
    id: "stitched",
    hasChildren: true,
    columns: [
      {
        title: "Stitched",
        items: [
          { label: "Kurta Pajama", id: "kurta-pajama" },
          { label: "Kurta Shalwar", id: "kurta-shalwar" },
          { label: "Waistcoat", id: "waistcoat" },
        ],
      },
    ],
  },
  { label: "All Season Fabrics", id: "all-season-fabrics", hasChildren: false },
  { label: "Premium Suiting", id: "premium-suiting", hasChildren: false },
  { label: "Ihrams", id: "ihrams", hasChildren: false },
  { label: "Contact", id: "contact", hasChildren: false },
];

const MagneticIcon = ({
  children,
  className = "",
  onClick,
  ariaLabel,
  badge,
}) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springConfig = { stiffness: 150, damping: 15 };
  const dx = useSpring(x, springConfig);
  const dy = useSpring(y, springConfig);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const distanceX = (e.clientX - centerX) * 0.25;
    const distanceY = (e.clientY - centerY) * 0.25;
    x.set(distanceX);
    y.set(distanceY);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x: dx, y: dy }}
      className={`relative inline-flex items-center justify-center p-1.5 cursor-pointer outline-none select-none rounded-full transition-colors ${className}`}
      aria-label={ariaLabel}
    >
      <motion.div
        whileHover={{
          scale: 1.08,
          rotate: [0, -3, 3, -1, 1, 0],
          transition: {
            rotate: {
              repeat: Infinity,
              repeatType: "reverse",
              duration: 1.5,
              ease: "easeInOut",
            },
            scale: {
              duration: 0.2,
              ease: "easeOut",
            },
          },
        }}
        className="relative flex items-center justify-center"
      >
        {children}
        {badge}
      </motion.div>
    </motion.button>
  );
};

const MagneticSocial = ({ children }) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const dx = useSpring(x, { stiffness: 180, damping: 14 });
  const dy = useSpring(y, { stiffness: 180, damping: 14 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const distanceX = (e.clientX - centerX) * 0.22;
    const distanceY = (e.clientY - centerY) * 0.22;
    x.set(distanceX);
    y.set(distanceY);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x: dx, y: dy }}
      className="inline-flex items-center justify-center cursor-pointer p-0.5"
    >
      <motion.div
        whileHover={{
          scale: 1.06,
          y: -1,
          transition: { duration: 0.2, ease: "easeOut" },
        }}
        className="flex items-center justify-center"
      >
        {children}
      </motion.div>
    </motion.div>
  );
};

// const SaleBadge = ({ className = "-top-2.5 right-0", isHovered = false }) => {
//   const [badgeHovered, setBadgeHovered] = useState(false);
//   const activeHover = isHovered || badgeHovered;

//   return (
//     <motion.span
//       onMouseEnter={() => setBadgeHovered(true)}
//       onMouseLeave={() => setBadgeHovered(false)}
//       animate={
//         activeHover
//           ? {
//               scale: [1, 1.18, 1.15, 1.05, 1],
//               rotate: [0, -12, 12, -6, 6, 0],
//               x: 0,
//               y: 0,
//             }
//           : {
//               scale: 1,
//               rotate: 0,
//               x: [0, 0, -7, -5, 0, 5, 7, 5, 0, -5, 0],
//               y: [0, 0, 0, -5, -7, -5, 0, 5, 7, 5, 0],
//             }
//       }
//       transition={
//         activeHover
//           ? { duration: 0.65, ease: "easeOut" }
//           : {
//               duration: 7,
//               repeat: Infinity,
//               ease: "easeInOut",
//               times: [
//                 0, 0.75, 0.78, 0.81, 0.84, 0.87, 0.9, 0.93, 0.96, 0.98, 1,
//               ],
//             }
//       }
//       style={{ willChange: "transform" }}
//       className={`absolute ${className} z-30 pointer-events-auto inline-block cursor-pointer `}
//     >
//       <motion.span
//         animate={{
//           y: [0, -2.5, 0],
//           boxShadow: activeHover
//             ? "0 8px 20px rgba(231,0,11,0.85), inset 0 1px 2px rgba(255,255,255,0.6)"
//             : [
//                 "0 2px 8px rgba(231,0,11,0.45), inset 0 1px 1px rgba(255,255,255,0.3)",
//                 "0 6px 14px rgba(231,0,11,0.7), inset 0 1px 2px rgba(255,255,255,0.5)",
//                 "0 2px 8px rgba(231,0,11,0.45), inset 0 1px 1px rgba(255,255,255,0.3)",
//               ],
//         }}
//         transition={{
//           y: { duration: 3.2, repeat: Infinity, ease: "easeInOut" },
//           boxShadow: activeHover
//             ? { duration: 0.3 }
//             : { duration: 3.2, repeat: Infinity, ease: "easeInOut" },
//         }}
//         style={{ willChange: "transform, box-shadow" }}
//         className="bg-[#E7000B] text-white font-bold text-[14px] sm:text-[12px] px-2 py-0.5 rounded-full uppercase tracking-widest border border-white/30 backdrop-blur-[2px] leading-none flex items-center justify-center overflow-hidden relative"
//       >
//         <motion.span
//           key={activeHover ? "hover" : "normal"}
//           initial={{ x: "-200%" }}
//           animate={{ x: "200%" }}
//           transition={
//             activeHover
//               ? { duration: 0.5, ease: "easeOut" }
//               : {
//                   duration: 2,
//                   repeat: Infinity,
//                   ease: "easeInOut",
//                   repeatDelay: 1.5,
//                 }
//           }
//           style={{ willChange: "transform" }}
//           className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/45 to-transparent transform -skew-x-12 pointer-events-none"
//         />
//         <span className="relative z-10 drop-shadow-[0_1px_1px_rgba(0,0,0,0.4)]">
//           SALE
//         </span>
//       </motion.span>
//     </motion.span>
//   );
// };
// const SaleBadge = ({ className = "-top-2.5 right-0", isHovered = false }) => {
//   const [badgeHovered, setBadgeHovered] = useState(false);
//   const activeHover = isHovered || badgeHovered;

//   return (
//     <motion.span
//       onMouseEnter={() => setBadgeHovered(true)}
//       onMouseLeave={() => setBadgeHovered(false)}
//       animate={
//         activeHover
//           ? {
//               scale: [1, 1.12, 1],
//               rotate: 0,
//               x: [-2, 2, -2, 2, 0], // Hover zig-zag
//               y: 0,
//             }
//           : {
//               scale: 1,
//               rotate: 0,
//               x: 0,
//               y: [0, -3, 0], // Floating only
//             }
//       }
//       transition={
//         activeHover
//           ? {
//               duration: 0.35,
//               ease: "easeInOut",
//             }
//           : {
//               y: {
//                 duration: 2.8,
//                 repeat: Infinity,
//                 ease: "easeInOut",
//               },
//             }
//       }
//       style={{ willChange: "transform" }}
//       className={`absolute ${className} z-30 pointer-events-auto inline-block cursor-pointer`}
//     >
//       <motion.span
//         animate={{
//           boxShadow: activeHover
//             ? "0 8px 20px rgba(231,0,11,0.85), inset 0 1px 2px rgba(255,255,255,0.6)"
//             : [
//                 "0 2px 8px rgba(231,0,11,0.45), inset 0 1px 1px rgba(255,255,255,0.3)",
//                 "0 6px 14px rgba(231,0,11,0.7), inset 0 1px 2px rgba(255,255,255,0.5)",
//                 "0 2px 8px rgba(231,0,11,0.45), inset 0 1px 1px rgba(255,255,255,0.3)",
//               ],
//         }}
//         transition={{
//           boxShadow: activeHover
//             ? { duration: 0.3 }
//             : {
//                 duration: 2.8,
//                 repeat: Infinity,
//                 ease: "easeInOut",
//               },
//         }}
//         style={{ willChange: "box-shadow" }}
//         className="bg-[#E7000B] text-white font-bold text-[14px] sm:text-[12px] px-2 py-0.5 rounded-full uppercase tracking-widest border border-white/30 backdrop-blur-[2px] leading-none flex items-center justify-center overflow-hidden relative"
//       >
//         <motion.span
//           key={activeHover ? "hover" : "normal"}
//           initial={{ x: "-200%" }}
//           animate={{ x: "200%" }}
//           transition={
//             activeHover
//               ? {
//                   duration: 0.5,
//                   ease: "easeOut",
//                 }
//               : {
//                   duration: 2,
//                   repeat: Infinity,
//                   ease: "easeInOut",
//                   repeatDelay: 1.5,
//                 }
//           }
//           style={{ willChange: "transform" }}
//           className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/45 to-transparent -skew-x-12 pointer-events-none"
//         />

//         <span className="relative z-10 drop-shadow-[0_1px_1px_rgba(0,0,0,0.4)]">
//           SALE
//         </span>
//       </motion.span>
//     </motion.span>
//   );
// };

const SaleBadge = ({
  className = "bottom-full mb-1 -right-3",
  sizeClassName = "w-[78px] sm:w-[64px]",
  isHovered = false,
}) => {
  const [badgeHovered, setBadgeHovered] = useState(false);
  const activeHover = isHovered || badgeHovered;

  return (
    <motion.span
      onMouseEnter={() => setBadgeHovered(true)}
      onMouseLeave={() => setBadgeHovered(false)}
      animate={
        activeHover
          ? {
              scale: [1, 1.08, 1],
              rotate: 0,
            }
          : {
              scale: 1,
              y: [0, -4, 0],
            }
      }
      transition={
        activeHover
          ? {
              duration: 0.35,
              ease: "easeInOut",
            }
          : {
              y: {
                duration: 2.8,
                repeat: Infinity,
                ease: "easeInOut",
              },
            }
      }
      style={{ willChange: "transform" }}
      className={`absolute ${className} z-30 cursor-pointer pointer-events-auto`}
    >
      <motion.img
        src={saleBadgeImg}
        alt="Sale Badge"
        draggable={false}
        className={`${sizeClassName} h-auto select-none`}
        animate={{
          filter: activeHover
            ? "drop-shadow(0 8px 18px rgba(231,0,11,0.45))"
            : [
                "drop-shadow(0 2px 6px rgba(231,0,11,0.25))",
                "drop-shadow(0 6px 12px rgba(231,0,11,0.45))",
                "drop-shadow(0 2px 6px rgba(231,0,11,0.25))",
              ],
        }}
        transition={{
          filter: activeHover
            ? { duration: 0.3 }
            : {
                duration: 2.8,
                repeat: Infinity,
                ease: "easeInOut",
              },
        }}
      />
    </motion.span>
  );
};

const SaleButtonContainer = ({
  isSale,
  badgeClassName = "bottom-full mb-1 -right-3",
  sizeClassName = "w-[78px] sm:w-[64px]",
  containerClassName = "relative inline-block w-fit mt-1 overflow-visible",
  children,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  if (!isSale) return <div className={containerClassName}>{children}</div>;
  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={() => setIsHovered(true)}
      onTouchEnd={() => setIsHovered(false)}
      className={containerClassName}
    >
      <SaleBadge
        className={badgeClassName}
        sizeClassName={sizeClassName}
        isHovered={isHovered}
      />
      {children}
    </div>
  );
};

const MobileNavItemButton = ({
  label,
  onClick,
  hasSub,
  isExpanded,
  isActive,
}) => {
  const [isLHovered, setIsLHovered] = useState(false);
  const isSale = label === "Sale / Discount";
  return (
    <div className="relative mt-1 overflow-visible">
      {isSale && (
        <SaleBadge
          className="bottom-[9px] left-[120px]"
          isHovered={isLHovered}
        />
      )}
      <button
        onClick={onClick}
        onMouseEnter={() => setIsLHovered(true)}
        onMouseLeave={() => setIsLHovered(false)}
        onTouchStart={() => setIsLHovered(true)}
        onTouchEnd={() => setIsLHovered(false)}
        className="relative w-full text-left font-sans text-[14.5px] font-bold tracking-wide py-3 px-5 flex items-center justify-between overflow-hidden rounded-full select-none outline-none transition-all duration-300"
      >
        <motion.div
          initial={{ y: "100%" }}
          animate={{ y: isLHovered ? "0%" : "100%" }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0 bg-[#111111] rounded-full -z-10"
        />
        <span
          className={`relative z-10 transition-colors duration-250 ${
            isLHovered ? "text-white" : "text-neutral-900"
          }`}
        >
          {label}
        </span>
        {hasSub && (
          <ChevronRight
            className={`relative z-10 w-4 h-4 stroke-[1.8] transition-all duration-200 ${
              isLHovered ? "text-white" : "text-stone-400"
            } ${isExpanded ? "rotate-90 text-white" : ""}`}
          />
        )}
      </button>
    </div>
  );
};

const MobileBottomSheetItemButton = ({
  label,
  onClick,
  hasSub,
  isExpanded,
  isActive,
}) => {
  const [isLHovered, setIsLHovered] = useState(false);
  const isSale = label === "Sale / Discount";
  return (
    <div className="relative mt-1 overflow-visible">
      {isSale && (
        <SaleBadge
          className="bottom-[5px] left-[105px]"
          isHovered={isLHovered}
        />
      )}
      <button
        onClick={onClick}
        onMouseEnter={() => setIsLHovered(true)}
        onMouseLeave={() => setIsLHovered(false)}
        onTouchStart={() => setIsLHovered(true)}
        onTouchEnd={() => setIsLHovered(false)}
        className="relative w-full text-left font-sans text-[14px] font-bold tracking-wide py-2.5 px-4 flex items-center justify-between overflow-hidden rounded-full select-none outline-none transition-all duration-300"
      >
        <motion.div
          initial={{ y: "100%" }}
          animate={{ y: isLHovered ? "0%" : "100%" }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0 bg-[#111111] rounded-full -z-10"
        />
        <span
          className={`relative z-10 transition-colors duration-250 ${
            isLHovered ? "text-white" : "text-stone-900"
          }`}
        >
          {label}
        </span>
        {hasSub && (
          <ChevronRight
            className={`relative z-10 w-3.5 h-3.5 stroke-[2] transition-all duration-250 ${
              isLHovered ? "text-white" : "text-stone-400"
            } ${isExpanded ? "rotate-90 text-white" : ""}`}
          />
        )}
      </button>
    </div>
  );
};

export default function Navbar({
  cart = [],
  wishlistCount = 0,
  onOpenCart,
  onOpenProfile,
  onOpenWishlist,
  selectedCategory,
  onSelectCategory,
  searchTerm = "",
  onSearchChange,
  customer = null,
  customerLoading = false,
  onLogout,
}) {
  const isUserLoggedIn = !!customer;
  const { products } = useProducts();
  const { isAdmin, signOut } = useSupabaseAuth();

  const dynamicNavStructure = React.useMemo(() => {
    const isAdminRoute =
      selectedCategory === "admin" || selectedCategory === "admin-reviews";
    if (isAdmin && isAdminRoute) {
      const contactIndex = NAV_STRUCTURE.findIndex(
        (item) => item.id === "contact",
      );
      if (contactIndex !== -1) {
        const updatedNav = [...NAV_STRUCTURE];
        updatedNav.splice(contactIndex + 1, 0, {
          label: "Reviews",
          id: "admin-reviews",
          hasChildren: false,
        });
        return updatedNav;
      }
      return [
        ...NAV_STRUCTURE,
        { label: "Reviews", id: "admin-reviews", hasChildren: false },
      ];
    }
    return NAV_STRUCTURE;
  }, [isAdmin, selectedCategory]);

  // Local static search suggestion logic
  const searchResults = React.useMemo(() => {
    if (!searchTerm || searchTerm.trim() === "") return [];
    const query = searchTerm.toLowerCase().trim();
    return products.filter((prod) => {
      const matchName = prod.name
        ? prod.name.toLowerCase().includes(query)
        : false;
      const matchCat = prod.category
        ? prod.category.toLowerCase().includes(query)
        : false;
      const matchDesc = prod.description
        ? prod.description.toLowerCase().includes(query)
        : false;
      return matchName || matchCat || matchDesc;
    });
  }, [searchTerm, products]);

  const [isSideDrawerOpen, setIsSideDrawerOpen] = useState(false);
  const [isBottomSheetOpen, setIsBottomSheetOpen] = useState(false);
  const [activeMobileSubMenu, setActiveMobileSubMenu] = useState(null);
  const [unstitchedExpanded, setUnstitchedExpanded] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

  const [hoveredId, setHoveredId] = useState(null);
  const [dropdownOpenId, setDropdownOpenId] = useState(null);
  const [showSearchInput, setShowSearchInput] = useState(false);

  // Window size listener to auto-close responsiveness-based drawers/menus
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsBottomSheetOpen(false);
        setIsMobileSearchOpen(false);
      } else {
        setIsSideDrawerOpen(false);
      }
    };
    window.addEventListener("resize", handleResize, { passive: true });

    // Custom events for MobileBottomNav integration
    const onOpenMobileMenu = () => {
      if (window.innerWidth >= 768) setIsSideDrawerOpen(true);
      else setIsBottomSheetOpen(true);
    };
    const onCloseMobileMenu = () => setIsBottomSheetOpen(false);
    const onOpenMobileSearch = () => setIsMobileSearchOpen(true);
    const onCloseMobileSearch = () => setIsMobileSearchOpen(false);

    window.addEventListener("openMobileMenu", onOpenMobileMenu);
    window.addEventListener("closeMobileMenu", onCloseMobileMenu);
    window.addEventListener("openMobileSearch", onOpenMobileSearch);
    window.addEventListener("closeMobileSearch", onCloseMobileSearch);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("openMobileMenu", onOpenMobileMenu);
      window.removeEventListener("closeMobileMenu", onCloseMobileMenu);
      window.removeEventListener("openMobileSearch", onOpenMobileSearch);
      window.removeEventListener("closeMobileSearch", onCloseMobileSearch);
    };
  }, []);

  // Body scroll lock for Mobile Menu & Dispatch close event
  useEffect(() => {
    if (isBottomSheetOpen) {
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";
      document.body.style.touchAction = "none";
    } else {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
      document.body.style.touchAction = "";
      window.dispatchEvent(new CustomEvent("mobileMenuClosed"));
    }
  }, [isBottomSheetOpen]);

  // Body scroll lock for Mobile Search
  useEffect(() => {
    if (isMobileSearchOpen) {
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";
      document.body.style.touchAction = "none";
    } else {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
      document.body.style.touchAction = "";
      window.dispatchEvent(new CustomEvent("mobileSearchClosed"));
    }
  }, [isMobileSearchOpen]);

  // Auto focus and ESC key logic for mobile search
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") {
        setIsMobileSearchOpen(false);
      }
    };
    if (isMobileSearchOpen) {
      document.body.classList.add("mobile-search-active");
      document.addEventListener("keydown", handleEsc);
    } else {
      document.body.classList.remove("mobile-search-active");
      document.removeEventListener("keydown", handleEsc);
    }
    return () => {
      document.body.classList.remove("mobile-search-active");
      document.removeEventListener("keydown", handleEsc);
    };
  }, [isMobileSearchOpen]);

  const totalCartItems = cart.reduce((acc, item) => acc + item.quantity, 0);

  const handleCategoryNav = (catId) => {
    onSelectCategory(catId);
    setIsSideDrawerOpen(false);
    setIsBottomSheetOpen(false);
  };

  const handleOpenResponsiveMenu = () => {
    if (window.innerWidth >= 768) {
      setIsSideDrawerOpen(true);
    } else {
      setIsBottomSheetOpen(true);
    }
  };

  return (
    <motion.div
      initial={{ y: -30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="w-full relative z-50 font-sans"
      id="inam-navbar"
    >
      {/* 1. TOP BLACK ANNOUNCEMENT BAR (Scrolls out of view, doesn't stay sticky) */}
      <div className="bg-[#111111] text-white py-1.5 px-4 shadow-[inset_0_-1px_0_0_rgba(255,255,255,0.08)]">
        <div className="w-full max-w-[1400px] mx-auto flex flex-col sm:flex-row items-center justify-between text-[11px] font-sans font-medium text-stone-200 gap-2 relative">
          {/* Left social icons */}
          <div className="flex items-center gap-4 text-stone-400 hover:text-white transition-colors duration-300">
            <MagneticSocial>
              <a
                href="https://www.instagram.com/inamclothmen"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex items-center justify-center"
              >
                <GrInstagram size={17} className="transition-colors" />
              </a>
            </MagneticSocial>
            <MagneticSocial>
              <a
                href="https://www.youtube.com/@inamcloths"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="flex items-center justify-center"
              >
                <FaYoutube size={20} className="transition-colors" />
              </a>
            </MagneticSocial>
            <MagneticSocial>
              <a
                href="https://wa.me/918510809293"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="flex items-center justify-center"
              >
                <BsWhatsapp size={18} className="transition-colors" />
              </a>
            </MagneticSocial>
          </div>

          {/* Center Contact info */}
          <div className="flex items-center justify-center gap-1.5 text-center sm:absolute sm:left-1/2 sm:transform sm:-translate-x-1/2">
            <Phone size={11} className="shrink-0 text-stone-300" />
            <span>
              Need product video? WhatsApp{" "}
              <strong className="text-white font-semibold">
                +91 8510809293
              </strong>
            </span>
          </div>

          {/* Right spacer to keep flex layout balanced on desktop */}
          <div className="hidden sm:block w-24" />
        </div>
      </div>

      {/* 2. MAIN BRAND HEADER & CATEGORIES */}
      <div className="relative bg-white w-full rounded-t-[24px] md:rounded-t-[28px] border-b border-[#F0EAE1] pb-1 transition-shadow duration-300">
        <div className="max-w-[1400px] mx-auto px-4 md:px-10 py-1.5 md:py-2 flex items-center justify-between">
          <div className="hidden lg:flex items-center gap-4 w-1/4 relative z-50">
            <div
              className={`relative flex items-center transition-all duration-500 ease-out ${
                showSearchInput || searchTerm ? "w-64" : "w-10"
              }`}
            >
              <MagneticIcon
                onClick={() => setShowSearchInput(!showSearchInput)}
                ariaLabel="Search"
                className={`absolute left-0 z-10 ${showSearchInput || searchTerm ? "text-stone-500" : "text-stone-900"}`}
              >
                <Search className="w-[18px] h-[18px] stroke-[2]" />
              </MagneticIcon>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                onFocus={() => setShowSearchInput(true)}
                placeholder="Search collections..."
                className={`w-full bg-stone-100 text-[13px] rounded-full py-2 border transition-all duration-500 font-sans text-stone-900 ${
                  showSearchInput || searchTerm
                    ? "pl-9 pr-8 opacity-100 border-stone-200 shadow-sm focus:bg-white focus:shadow-md focus:border-[#C5A880] focus:ring-2 focus:ring-[#C5A880]/20 outline-none"
                    : "pl-0 pr-0 opacity-0 pointer-events-none border-transparent"
                }`}
              />
              {(showSearchInput || searchTerm) && (
                <button
                  onClick={() => {
                    onSearchChange("");
                    setShowSearchInput(false);
                  }}
                  className="absolute right-3 text-stone-400 hover:text-black cursor-pointer transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
          <div className="hidden lg:flex justify-center w-2/4 text-center">
            <button
              onClick={() => handleCategoryNav("all")}
              className="outline-none flex items-center justify-center cursor-pointer"
              aria-label="Home"
            >
              <InamLogo
                className="w-[130px] h-[58px] lg:w-[150px] lg:h-[66px]"
                showBorder={true}
                variant="light"
              />
            </button>
          </div>
          <div className="hidden lg:flex items-center justify-end gap-3 w-1/4">
            {isUserLoggedIn ? (
              <>
                <MagneticIcon
                  onClick={onOpenProfile}
                  ariaLabel={`Account (${customer?.firstName || "Client"})`}
                  badge={
                    <span
                      className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-[#C5A880] rounded-full ring-2 ring-white"
                      title="Authenticated Session"
                    />
                  }
                >
                  <User className="w-[21px] h-[21px] stroke-[1.5] text-[#C5A880]" />
                </MagneticIcon>
                <MagneticIcon
                  onClick={onOpenWishlist}
                  ariaLabel="Wishlist"
                  badge={
                    wishlistCount > 0 && (
                      <span className="absolute -top-1 -right-1 font-sans text-[11px] font-bold text-stone-900 bg-white shadow-sm border border-stone-100 rounded-full w-4.5 h-4.5 flex items-center justify-center">
                        {wishlistCount}
                      </span>
                    )
                  }
                >
                  <Heart className="w-[21px] h-[21px] stroke-[1.5]" />
                </MagneticIcon>
              </>
            ) : (
              <div className="flex items-center gap-2 mr-1">
                <button
                  onClick={() => onSelectCategory("login")}
                  className="px-3 py-1.5 text-xs font-poppins font-semibold text-stone-700 hover:text-[#C5A880] transition-colors cursor-pointer"
                >
                  Login
                </button>
                <button
                  onClick={() => onSelectCategory("signup")}
                  className="px-3 py-1.5 text-xs font-poppins font-semibold text-stone-700 hover:text-[#C5A880] transition-colors cursor-pointer"
                >
                  Signup
                </button>
              </div>
            )}
            <MagneticIcon
              onClick={onOpenCart}
              ariaLabel="Cart"
              badge={
                totalCartItems > 0 && (
                  <span className="absolute -top-1 -right-1 font-sans text-[11px] font-bold text-stone-900 bg-white shadow-sm border border-stone-100 rounded-full w-4.5 h-4.5 flex items-center justify-center">
                    {totalCartItems}
                  </span>
                )
              }
            >
              <ShoppingCart className="w-[21px] h-[21px] stroke-[1.5]" />
            </MagneticIcon>
          </div>
          <div className="flex lg:hidden items-center gap-2.5 w-1/4">
            <button
              onClick={handleOpenResponsiveMenu}
              className="p-1 text-stone-900 hover:opacity-70 cursor-pointer"
              aria-label="Toggle Menu"
            >
              <Menu className="w-[24px] h-[24px] stroke-[1.6]" />
            </button>
            <MagneticIcon
              onClick={() => setIsMobileSearchOpen(true)}
              ariaLabel="Search"
            >
              <Search className="w-[22px] h-[22px] stroke-[1.6]" />
            </MagneticIcon>
          </div>
          <div className="flex lg:hidden justify-center w-2/4 text-center">
            <button
              onClick={() => handleCategoryNav("all")}
              className="outline-none flex items-center justify-center cursor-pointer"
              aria-label="Home"
            >
              <InamLogo
                className="w-[130px] h-[58px] lg:w-[150px] lg:h-[66px]"
                showBorder={true}
                variant="light"
              />
            </button>
          </div>
          <div className="flex lg:hidden items-center justify-end gap-2.5 w-1/4">
            <MagneticIcon
              onClick={onOpenWishlist}
              ariaLabel="Wishlist"
              badge={
                wishlistCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 font-sans font-bold text-[10px] text-stone-900 bg-white border border-stone-150 rounded-full w-[17px] h-[17px] flex items-center justify-center shadow-xs">
                    {wishlistCount}
                  </span>
                )
              }
            >
              <Heart className="w-[22px] h-[22px] stroke-[1.6]" />
            </MagneticIcon>
            <MagneticIcon
              onClick={onOpenCart}
              ariaLabel="Cart"
              badge={
                totalCartItems > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 font-sans font-bold text-[10px] text-stone-900 bg-white border border-stone-150 rounded-full w-[17px] h-[17px] flex items-center justify-center shadow-xs">
                    {totalCartItems}
                  </span>
                )
              }
            >
              <ShoppingCart className="w-[22px] h-[22px] stroke-[1.6]" />
            </MagneticIcon>
          </div>
        </div>

        <div className="hidden lg:block w-full border-t border-neutral-100/90 pt-2 mt-0.5">
          <motion.nav
            initial="hidden"
            animate="visible"
            variants={{
              visible: {
                transition: { staggerChildren: 0.05, delayChildren: 0.1 },
              },
              hidden: {},
            }}
            className="max-w-[1400px] mx-auto px-8 flex flex-wrap justify-center items-center gap-x-1 gap-y-2 relative"
          >
            {dynamicNavStructure.map((item) => {
              const hasChildren = item.hasChildren;
              const isHovered = hoveredId === item.id;
              const isOpen = dropdownOpenId === item.id;
              const isActive =
                (item.id === "all" && selectedCategory === "all") ||
                (item.id === "shop_by_collection" &&
                  selectedCategory.startsWith("col_")) ||
                (item.id === "unstitched" &&
                  selectedCategory.startsWith("unstitched_")) ||
                item.id === selectedCategory;
              const isSale = item.id === "sale-discount";

              return (
                <motion.div
                  key={item.id}
                  variants={{
                    hidden: { y: 20, opacity: 0 },
                    visible: {
                      y: 0,
                      opacity: 1,
                      transition: { duration: 0.4, ease: "easeOut" },
                    },
                  }}
                  className={
                    item.id === "shop_by_collection"
                      ? "static overflow-visible"
                      : "relative overflow-visible"
                  }
                  onMouseEnter={() => {
                    setHoveredId(item.id);
                    if (hasChildren) setDropdownOpenId(item.id);
                  }}
                  onMouseLeave={() => {
                    setHoveredId(null);
                    if (hasChildren) setDropdownOpenId(null);
                  }}
                >
                  {isSale && (
                    <SaleBadge
                      className="bottom-[20%] -right-7"
                      isHovered={isHovered}
                    />
                  )}
                  <button
                    onClick={() => {
                      if (item.id === "admin-reviews") {
                        window.history.pushState({}, "", "/admin/reviews");
                        window.dispatchEvent(new PopStateEvent("popstate"));
                        return;
                      }
                      if (item.id === "contact") {
                        handleCategoryNav("contact");
                      } else if (!hasChildren) {
                        handleCategoryNav(item.id);
                      }
                    }}
                    className="relative px-2 lg:px-2.5 xl:px-3 py-1.5 cursor-pointer rounded-full outline-none select-none overflow-hidden transition-all duration-300"
                  >
                    {/* Active Pill */}
                    {isActive && (
                      <motion.span
                        layoutId="activeNavIndicator"
                        className="absolute inset-0 bg-[#1C1B19] rounded-full z-0"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 30,
                        }}
                      />
                    )}

                    {/* Rising Hover Pill */}
                    {isHovered && !isActive && (
                      <motion.span
                        layoutId="hoverNavIndicator"
                        initial={{ y: "80%", opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: "80%", opacity: 0 }}
                        className="absolute inset-0 bg-[#1C1B19] rounded-full z-0"
                        transition={{
                          type: "spring",
                          stiffness: 300,
                          damping: 24,
                        }}
                      />
                    )}

                    <span
                      className={`relative z-10 font-medium text-[12.5px] lg:text-[13.5px] xl:text-[14.5px] transition-colors duration-300 ${
                        isActive || isHovered ? "text-white" : "text-[#1C1B19]"
                      }`}
                    >
                      {item.label}
                    </span>
                  </button>

                  {/* Desktop Dropdown / Mega Menu with smooth slide-down and fade-in */}
                  <AnimatePresence>
                    {hasChildren && isOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.25, ease: "easeOut" }}
                        className={`absolute top-full mt-2 bg-white border border-[#F0EAE1] shadow-2xl p-6 z-[100] rounded-xl text-left ${
                          item.id === "shop_by_collection"
                            ? "left-0 w-full max-w-[780px] grid grid-cols-1 sm:grid-cols-3 gap-6"
                            : item.isMegaMenu
                            ? "w-[780px] -left-[280px] grid grid-cols-3 gap-6"
                            : "min-w-[240px] left-0 flex flex-col gap-4"
                        }`}
                        onMouseEnter={() => setDropdownOpenId(item.id)}
                        onMouseLeave={() => setDropdownOpenId(null)}
                      >
                        {item.isMegaMenu
                          ? item.columns.map((col, idx) => (
                              <div key={idx} className="flex flex-col">
                                <h4 className="font-poppins text-[10px] tracking-wider text-[#C5A880] font-bold uppercase mb-3 border-b border-stone-100 pb-1.5">
                                  {col.title}
                                </h4>
                                <div className="flex flex-col gap-2">
                                  {col.items.map((subItem, sIdx) => {
                                    const isSubSale =
                                      subItem.id === "sale-discount";
                                    const isNewArrivals =
                                      subItem.id === "new-arrivals";
                                    const isSubActive =
                                      selectedCategory === subItem.id;
                                    return (
                                      <SaleButtonContainer
                                        key={subItem.id}
                                        isSale={isSubSale}
                                        badgeClassName="bottom-[70%] -right-[22px]"
                                        sizeClassName={
                                          isNewArrivals
                                            ? "w-[88px] sm:w-[74px]"
                                            : "w-[78px] sm:w-[64px]"
                                        }
                                        containerClassName="relative inline-block w-fit overflow-visible"
                                      >
                                        <motion.button
                                          initial={{ opacity: 0, y: 5 }}
                                          animate={{ opacity: 1, y: 0 }}
                                          transition={{
                                            delay: sIdx * 0.03,
                                            duration: 0.2,
                                          }}
                                          onClick={() => {
                                            handleCategoryNav(subItem.id);
                                            setDropdownOpenId(null);
                                          }}
                                          className="text-left font-sans text-[13.5px] py-0.5 px-2.5 rounded-full transition-all duration-300 block cursor-pointer relative overflow-hidden text-stone-700 hover:text-[#C5A880]"
                                        >
                                          <span className="relative z-10">
                                            {subItem.label}
                                          </span>
                                        </motion.button>
                                      </SaleButtonContainer>
                                    );
                                  })}
                                </div>
                              </div>
                            ))
                          : item.columns[0].items.map((subItem, sIdx) => {
                              const isSubSale = subItem.id === "sale-discount";
                              const isNewArrivals =
                                subItem.id === "new-arrivals";
                              const isSubActive =
                                selectedCategory === subItem.id;
                              return (
                                <SaleButtonContainer
                                  key={subItem.id}
                                  isSale={isSubSale}
                                  badgeClassName="bottom-[5%] -right-[32px]"
                                  sizeClassName={
                                    isNewArrivals
                                      ? "w-[88px] sm:w-[74px]"
                                      : "w-[78px] sm:w-[64px]"
                                  }
                                  containerClassName="relative inline-block w-fit overflow-visible"
                                >
                                  <motion.button
                                    initial={{ opacity: 0, y: 5 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{
                                      delay: sIdx * 0.03,
                                      duration: 0.2,
                                    }}
                                    onClick={() => {
                                      handleCategoryNav(subItem.id);
                                      setDropdownOpenId(null);
                                    }}
                                    className="text-left font-sans text-[13.5px] py-0.5 px-2.5 rounded-full transition-all duration-300 block cursor-pointer relative overflow-hidden text-stone-700 hover:text-[#C5A880]"
                                  >
                                    <span className="relative z-10">
                                      {subItem.label}
                                    </span>
                                  </motion.button>
                                </SaleButtonContainer>
                              );
                            })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </motion.nav>
        </div>
      </div>

      {/* ==================================================== */}
      {/* 3. TABLET SIDE DRAWER (Opens from LEFT) */}
      {/* ==================================================== */}
      <AnimatePresence>
        {isSideDrawerOpen && (
          <div className="fixed inset-0 z-50 flex">
            {/* Dark crisp blur overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40"
              onClick={() => setIsSideDrawerOpen(false)}
            />
            {/* Drawer container (Slide from Left) */}
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 26, stiffness: 220 }}
              className="relative w-[340px] max-w-[85vw] h-full bg-white z-50 shadow-2xl flex flex-col pt-6"
            >
              {/* Outside close button aligned with screen */}
              <button
                onClick={() => setIsSideDrawerOpen(false)}
                className="absolute top-4 right-[-55px] w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg text-black hover:scale-105 transition-transform"
                aria-label="Close"
              >
                <X className="w-5 h-5 stroke-[2]" />
              </button>

              {/* Header Logo */}
              <div className="px-6 pb-6 border-b border-stone-100 flex items-center justify-between">
                <InamLogo
                  className="w-[130px] h-[58px]"
                  showBorder={true}
                  variant="light"
                />
              </div>

              {/* Core list of categories (Includes subcategories) */}
              <div className="flex-1 overflow-y-auto py-4 px-2">
                <motion.div
                  initial="hidden"
                  animate="visible"
                  variants={{
                    visible: { transition: { staggerChildren: 0.05 } },
                    hidden: {},
                  }}
                  className="flex flex-col gap-0.5"
                >
                  {/* HOME */}
                  <motion.div
                    variants={{
                      hidden: { y: 20, opacity: 0 },
                      visible: {
                        y: 0,
                        opacity: 1,
                        transition: { duration: 0.3 },
                      },
                    }}
                  >
                    <MobileNavItemButton
                      label="Home"
                      onClick={() => handleCategoryNav("all")}
                      hasSub={false}
                      isExpanded={false}
                      isActive={selectedCategory === "all"}
                    />
                  </motion.div>

                  {/* SHOP BY COLLECTION */}
                  <motion.div
                    variants={{
                      hidden: { y: 20, opacity: 0 },
                      visible: {
                        y: 0,
                        opacity: 1,
                        transition: { duration: 0.3 },
                      },
                    }}
                  >
                    <MobileNavItemButton
                      label="Shop By Collection"
                      onClick={() =>
                        setActiveMobileSubMenu(
                          activeMobileSubMenu === "shop_by_collection"
                            ? null
                            : "shop_by_collection",
                        )
                      }
                      hasSub={true}
                      isExpanded={activeMobileSubMenu === "shop_by_collection"}
                    />
                    {activeMobileSubMenu === "shop_by_collection" && (
                      <div className="bg-stone-50/70 border-y border-stone-100 pl-8 pr-4 py-2 flex flex-col gap-3 my-1 rounded-md">
                        <span className="font-sans text-[11px] tracking-wider text-[#C5A880] font-bold uppercase mt-1">
                          Cotton
                        </span>
                        <button
                          onClick={() => handleCategoryNav("cotton-plain")}
                          className="text-left font-sans text-[14px] font-medium text-stone-700 hover:text-black py-1 cursor-pointer"
                        >
                          Plain Cotton
                        </button>
                        <button
                          onClick={() =>
                            handleCategoryNav("cotton-embroidered")
                          }
                          className="text-left font-sans text-[14px] font-medium text-stone-700 hover:text-black py-1 cursor-pointer"
                        >
                          Embroidered Cotton
                        </button>

                        <span className="font-sans text-[11px] tracking-wider text-[#C5A880] font-bold uppercase mt-2">
                          Boski
                        </span>
                        <button
                          onClick={() => handleCategoryNav("plain-boski")}
                          className="text-left font-sans text-[14px] font-medium text-stone-700 hover:text-black py-1 cursor-pointer"
                        >
                          Plain Boski
                        </button>
                        <button
                          onClick={() => handleCategoryNav("boski-embroidered")}
                          className="text-left font-sans text-[14px] font-medium text-stone-700 hover:text-black py-1 cursor-pointer"
                        >
                          Embroidered Boski
                        </button>

                        <span className="font-sans text-[11px] tracking-wider text-[#C5A880] font-bold uppercase mt-2">
                          Wash & Wear
                        </span>
                        <button
                          onClick={() => handleCategoryNav("plain-wash-wear")}
                          className="text-left font-sans text-[14px] font-medium text-stone-700 hover:text-black py-1 cursor-pointer"
                        >
                          Plain Wash & Wear
                        </button>
                        <button
                          onClick={() =>
                            handleCategoryNav("embroidered-wash-wear")
                          }
                          className="text-left font-sans text-[14px] font-medium text-stone-700 hover:text-black py-1 cursor-pointer"
                        >
                          Embroidered Wash & Wear
                        </button>
                      </div>
                    )}
                  </motion.div>

                  {/* NEW ARRIVALS */}
                  <motion.div
                    variants={{
                      hidden: { y: 20, opacity: 0 },
                      visible: {
                        y: 0,
                        opacity: 1,
                        transition: { duration: 0.3 },
                      },
                    }}
                  >
                    <MobileNavItemButton
                      label="New Arrivals"
                      onClick={() => handleCategoryNav("new-arrivals")}
                      hasSub={false}
                      isExpanded={false}
                      isActive={selectedCategory === "new-arrivals"}
                    />
                  </motion.div>

                  {/* SALE / DISCOUNT */}
                  <motion.div
                    variants={{
                      hidden: { y: 20, opacity: 0 },
                      visible: {
                        y: 0,
                        opacity: 1,
                        transition: { duration: 0.3 },
                      },
                    }}
                  >
                    <MobileNavItemButton
                      label="Sale / Discount"
                      onClick={() => handleCategoryNav("sale-discount")}
                      hasSub={false}
                      isExpanded={false}
                      isActive={selectedCategory === "sale-discount"}
                    />
                  </motion.div>

                  {/* UNSTITCHED */}
                  <motion.div
                    variants={{
                      hidden: { y: 20, opacity: 0 },
                      visible: {
                        y: 0,
                        opacity: 1,
                        transition: { duration: 0.3 },
                      },
                    }}
                  >
                    <MobileNavItemButton
                      label="Unstitched"
                      onClick={() =>
                        setActiveMobileSubMenu(
                          activeMobileSubMenu === "unstitched"
                            ? null
                            : "unstitched",
                        )
                      }
                      hasSub={true}
                      isExpanded={activeMobileSubMenu === "unstitched"}
                    />
                    {activeMobileSubMenu === "unstitched" && (
                      <div className="bg-stone-50/70 border-y border-stone-100 pl-8 pr-4 py-2 flex flex-col gap-3 my-1 rounded-md">
                        <span className="font-sans text-[11px] tracking-wider text-[#C5A880] font-bold uppercase mt-1">
                          Cotton
                        </span>
                        <button
                          onClick={() => handleCategoryNav("cotton-plain")}
                          className="text-left font-sans text-[14px] font-medium text-stone-700 hover:text-black py-1 cursor-pointer"
                        >
                          Plain Cotton
                        </button>
                        <button
                          onClick={() =>
                            handleCategoryNav("cotton-embroidered")
                          }
                          className="text-left font-sans text-[14px] font-medium text-stone-700 hover:text-black py-1 cursor-pointer"
                        >
                          Embroidered Cotton
                        </button>

                        <span className="font-sans text-[11px] tracking-wider text-[#C5A880] font-bold uppercase mt-2">
                          Boski
                        </span>
                        <button
                          onClick={() => handleCategoryNav("plain-boski")}
                          className="text-left font-sans text-[14px] font-medium text-stone-700 hover:text-black py-1 cursor-pointer"
                        >
                          Plain Boski
                        </button>
                        <button
                          onClick={() => handleCategoryNav("boski-embroidered")}
                          className="text-left font-sans text-[14px] font-medium text-stone-700 hover:text-black py-1 cursor-pointer"
                        >
                          Embroidered Boski
                        </button>

                        <span className="font-sans text-[11px] tracking-wider text-[#C5A880] font-bold uppercase mt-2">
                          Wash & Wear
                        </span>
                        <button
                          onClick={() => handleCategoryNav("plain-wash-wear")}
                          className="text-left font-sans text-[14px] font-medium text-stone-700 hover:text-black py-1 cursor-pointer"
                        >
                          Plain Wash & Wear
                        </button>
                        <button
                          onClick={() =>
                            handleCategoryNav("embroidered-wash-wear")
                          }
                          className="text-left font-sans text-[14px] font-medium text-stone-700 hover:text-black py-1 cursor-pointer"
                        >
                          Embroidered Wash & Wear
                        </button>
                      </div>
                    )}
                  </motion.div>

                  {/* STITCHED */}
                  <motion.div
                    variants={{
                      hidden: { y: 20, opacity: 0 },
                      visible: {
                        y: 0,
                        opacity: 1,
                        transition: { duration: 0.3 },
                      },
                    }}
                  >
                    <MobileNavItemButton
                      label="Stitched"
                      onClick={() =>
                        setActiveMobileSubMenu(
                          activeMobileSubMenu === "stitched"
                            ? null
                            : "stitched",
                        )
                      }
                      hasSub={true}
                      isExpanded={activeMobileSubMenu === "stitched"}
                    />
                    {activeMobileSubMenu === "stitched" && (
                      <div className="bg-stone-50/70 border-y border-stone-100 pl-8 pr-4 py-2 flex flex-col gap-3 my-1 rounded-md">
                        <span className="font-sans text-[11px] tracking-wider text-[#C5A880] font-bold uppercase mt-1">
                          Stitched Collection
                        </span>
                        <button
                          onClick={() => handleCategoryNav("kurta-pajama")}
                          className="text-left font-sans text-[14px] font-medium text-stone-700 hover:text-black py-1 cursor-pointer"
                        >
                          Kurta Pajama
                        </button>
                        <button
                          onClick={() => handleCategoryNav("kurta-shalwar")}
                          className="text-left font-sans text-[14px] font-medium text-stone-700 hover:text-black py-1 cursor-pointer"
                        >
                          Kurta Shalwar
                        </button>
                        <button
                          onClick={() => handleCategoryNav("waistcoat")}
                          className="text-left font-sans text-[14px] font-medium text-stone-700 hover:text-black py-1 cursor-pointer"
                        >
                          Waistcoat
                        </button>
                      </div>
                    )}
                  </motion.div>

                  {/* ALL SEASON FABRICS */}
                  <motion.div
                    variants={{
                      hidden: { y: 20, opacity: 0 },
                      visible: {
                        y: 0,
                        opacity: 1,
                        transition: { duration: 0.3 },
                      },
                    }}
                  >
                    <MobileNavItemButton
                      label="All Season Fabrics"
                      onClick={() => handleCategoryNav("all-season-fabrics")}
                      hasSub={false}
                      isExpanded={false}
                      isActive={selectedCategory === "all-season-fabrics"}
                    />
                  </motion.div>

                  {/* PREMIUM SUITING */}
                  <motion.div
                    variants={{
                      hidden: { y: 20, opacity: 0 },
                      visible: {
                        y: 0,
                        opacity: 1,
                        transition: { duration: 0.3 },
                      },
                    }}
                  >
                    <MobileNavItemButton
                      label="Premium Suiting"
                      onClick={() => handleCategoryNav("premium-suiting")}
                      hasSub={false}
                      isExpanded={false}
                      isActive={selectedCategory === "premium-suiting"}
                    />
                  </motion.div>

                  {/* IHRAMS */}
                  <motion.div
                    variants={{
                      hidden: { y: 20, opacity: 0 },
                      visible: {
                        y: 0,
                        opacity: 1,
                        transition: { duration: 0.3 },
                      },
                    }}
                  >
                    <MobileNavItemButton
                      label="Ihrams"
                      onClick={() => handleCategoryNav("ihrams")}
                      hasSub={false}
                      isExpanded={false}
                      isActive={selectedCategory === "ihrams"}
                    />
                  </motion.div>

                  {/* CONTACT */}
                  <motion.div
                    variants={{
                      hidden: { y: 20, opacity: 0 },
                      visible: {
                        y: 0,
                        opacity: 1,
                        transition: { duration: 0.3 },
                      },
                    }}
                  >
                    <MobileNavItemButton
                      label="Contact"
                      onClick={() => {
                        setIsSideDrawerOpen(false);
                        handleCategoryNav("contact");
                      }}
                      hasSub={false}
                      isExpanded={false}
                      isActive={selectedCategory === "contact"}
                    />
                  </motion.div>

                  {isAdmin &&
                    (selectedCategory === "admin" ||
                      selectedCategory === "admin-reviews") && (
                      <>
                        <motion.div
                          variants={{
                            hidden: { y: 20, opacity: 0 },
                            visible: {
                              y: 0,
                              opacity: 1,
                              transition: { duration: 0.3 },
                            },
                          }}
                        >
                          <MobileNavItemButton
                            label="REVIEWS"
                            onClick={() => {
                              setIsSideDrawerOpen(false);
                              window.history.pushState(
                                {},
                                "",
                                "/admin/reviews",
                              );
                              window.dispatchEvent(
                                new PopStateEvent("popstate"),
                              );
                            }}
                            hasSub={false}
                            isExpanded={false}
                          />
                        </motion.div>
                      </>
                    )}
                </motion.div>
              </div>

              {/* Bottom Stamp Area inside side drawer */}
              <div className="p-5 bg-stone-50 border-t border-stone-200 flex items-center justify-between">
                {isUserLoggedIn ? (
                  <button
                    onClick={() => {
                      setIsSideDrawerOpen(false);
                      onOpenProfile();
                    }}
                    className="flex items-center gap-2 px-5 py-2.5 bg-black hover:bg-neutral-800 text-white rounded-full text-xs font-semibold tracking-wider transition-colors cursor-pointer"
                  >
                    <User
                      className="w-4 h-4 text-white fill-none"
                      strokeWidth={1.8}
                    />
                    <span>{`Account (${customer?.firstName || "Client"})`}</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setIsSideDrawerOpen(false);
                        onSelectCategory("login");
                      }}
                      className="px-4 py-2 bg-stone-200 hover:bg-stone-300 text-stone-900 rounded-full text-xs font-semibold tracking-wider transition-colors cursor-pointer"
                    >
                      Login
                    </button>
                    <button
                      onClick={() => {
                        setIsSideDrawerOpen(false);
                        onSelectCategory("signup");
                      }}
                      className="px-4 py-2 bg-stone-200 hover:bg-stone-300 text-stone-900 rounded-full text-xs font-semibold tracking-wider transition-colors cursor-pointer"
                    >
                      Signup
                    </button>
                  </div>
                )}

                {/* Social icons */}
                <div className="flex items-center gap-4 text-neutral-500 mt-2">
                  <motion.a
                    whileHover={{ scale: 1.12, color: "#C5A880" }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 300, damping: 15 }}
                    href="https://www.instagram.com/inamclothmen"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="hover:text-[#C5A880] transition-colors duration-300 flex items-center justify-center"
                  >
                    <GrInstagram size={15} />
                  </motion.a>
                  <motion.a
                    whileHover={{ scale: 1.12, color: "#C5A880" }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 300, damping: 15 }}
                    href="https://www.youtube.com/@inamcloths"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="YouTube"
                    className="hover:text-[#C5A880] transition-colors duration-300 flex items-center justify-center"
                  >
                    <FaYoutube size={16.5} />
                  </motion.a>
                  <motion.a
                    whileHover={{ scale: 1.12, color: "#C5A880" }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 300, damping: 15 }}
                    href="https://wa.me/918510809293"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="WhatsApp"
                    className="hover:text-[#C5A880] transition-colors duration-300 flex items-center justify-center"
                  >
                    <BsWhatsapp size={15.5} />
                  </motion.a>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ==================================================== */}
      {/* 4. MOBILE BOTTOM SHEET MENU (Slide from BOTTOM) */}
      {/* ==================================================== */}
      <AnimatePresence>
        {isBottomSheetOpen && (
          <div className="fixed inset-0 z-50 flex flex-col justify-end">
            {/* Blur dark backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/65 backdrop-blur-xs z-40"
              onClick={() => setIsBottomSheetOpen(false)}
            />
            {/* Bottom sheet dialog panel */}
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 250 }}
              className="relative w-full max-h-[85vh] bg-white rounded-t-[32px] overflow-hidden z-50 shadow-[0_-12px_40px_rgba(0,0,0,0.15)] flex flex-col"
            >
              {/* Grab Bar Handle */}
              <div className="w-12 h-1 bg-stone-300 rounded-full mx-auto my-3 md:my-4 shrink-0" />

              {/* Close panel cross */}
              <button
                onClick={() => setIsBottomSheetOpen(false)}
                className="absolute top-3 right-4 p-1.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 transition-colors"
                aria-label="Close sheet"
              >
                <X className="w-4 h-4 stroke-[2.2]" />
              </button>

              {/* List of scrollable categories inside bottom sheet */}
              <div className="flex-1 overflow-y-auto px-5 pt-2 pb-6">
                <div className="mb-4">
                  <span className="text-[11px] font-sans font-bold text-stone-400 tracking-widest uppercase block mb-2 px-2">
                    CATEGORIES
                  </span>

                  <div className="flex flex-col gap-0.5">
                    {/* HOME */}
                    <MobileBottomSheetItemButton
                      label="Home"
                      onClick={() => handleCategoryNav("all")}
                      hasSub={false}
                      isExpanded={false}
                    />

                    {/* SHOP BY COLLECTION */}
                    <div>
                      <MobileBottomSheetItemButton
                        label="Shop By Collection"
                        onClick={() =>
                          setActiveMobileSubMenu(
                            activeMobileSubMenu === "shop_by_collection"
                              ? null
                              : "shop_by_collection",
                          )
                        }
                        hasSub={true}
                        isExpanded={
                          activeMobileSubMenu === "shop_by_collection"
                        }
                      />
                      {activeMobileSubMenu === "shop_by_collection" && (
                        <div className="bg-stone-50/70 border-y border-stone-100 pl-8 pr-4 py-2 flex flex-col gap-3 my-1 rounded-md">
                          <span className="font-sans text-[10px] tracking-wider text-[#C5A880] font-bold uppercase mt-1">
                            Cotton
                          </span>
                          <button
                            onClick={() => handleCategoryNav("cotton-plain")}
                            className="text-left font-sans text-[13.5px] font-medium text-stone-700 hover:text-black py-1 cursor-pointer"
                          >
                            Plain Cotton
                          </button>
                          <button
                            onClick={() =>
                              handleCategoryNav("cotton-embroidered")
                            }
                            className="text-left font-sans text-[13.5px] font-medium text-stone-700 hover:text-black py-1 cursor-pointer"
                          >
                            Embroidered Cotton
                          </button>

                          <span className="font-sans text-[10px] tracking-wider text-[#C5A880] font-bold uppercase mt-2">
                            Boski
                          </span>
                          <button
                            onClick={() => handleCategoryNav("plain-boski")}
                            className="text-left font-sans text-[13.5px] font-medium text-stone-700 hover:text-black py-1 cursor-pointer"
                          >
                            Plain Boski
                          </button>
                          <button
                            onClick={() =>
                              handleCategoryNav("boski-embroidered")
                            }
                            className="text-left font-sans text-[13.5px] font-medium text-stone-700 hover:text-black py-1 cursor-pointer"
                          >
                            Embroidered Boski
                          </button>

                          <span className="font-sans text-[10px] tracking-wider text-[#C5A880] font-bold uppercase mt-2">
                            Wash & Wear
                          </span>
                          <button
                            onClick={() => handleCategoryNav("plain-wash-wear")}
                            className="text-left font-sans text-[13.5px] font-medium text-stone-700 hover:text-black py-1 cursor-pointer"
                          >
                            Plain Wash & Wear
                          </button>
                          <button
                            onClick={() =>
                              handleCategoryNav("embroidered-wash-wear")
                            }
                            className="text-left font-sans text-[13.5px] font-medium text-stone-700 hover:text-black py-1 cursor-pointer"
                          >
                            Embroidered Wash & Wear
                          </button>
                        </div>
                      )}
                    </div>

                    <MobileBottomSheetItemButton
                      label="New Arrivals"
                      onClick={() => handleCategoryNav("new-arrivals")}
                      hasSub={false}
                      isExpanded={false}
                    />

                    <MobileBottomSheetItemButton
                      label="Sale / Discount"
                      onClick={() => handleCategoryNav("sale-discount")}
                      hasSub={false}
                      isExpanded={false}
                      isActive={selectedCategory === "sale-discount"}
                    />

                    {/* UNSTITCHED */}
                    <div>
                      <MobileBottomSheetItemButton
                        label="Unstitched"
                        onClick={() =>
                          setActiveMobileSubMenu(
                            activeMobileSubMenu === "unstitched"
                              ? null
                              : "unstitched",
                          )
                        }
                        hasSub={true}
                        isExpanded={activeMobileSubMenu === "unstitched"}
                      />
                      {activeMobileSubMenu === "unstitched" && (
                        <div className="bg-stone-50/70 border-y border-stone-100 pl-8 pr-4 py-2 flex flex-col gap-3 my-1 rounded-md">
                          <span className="font-sans text-[10px] tracking-wider text-[#C5A880] font-bold uppercase mt-1">
                            Cotton
                          </span>
                          <button
                            onClick={() => handleCategoryNav("cotton-plain")}
                            className="text-left font-sans text-[13.5px] font-medium text-stone-700 hover:text-black py-1 cursor-pointer"
                          >
                            Plain Cotton
                          </button>
                          <button
                            onClick={() =>
                              handleCategoryNav("cotton-embroidered")
                            }
                            className="text-left font-sans text-[13.5px] font-medium text-stone-700 hover:text-black py-1 cursor-pointer"
                          >
                            Embroidered Cotton
                          </button>

                          <span className="font-sans text-[10px] tracking-wider text-[#C5A880] font-bold uppercase mt-2">
                            Boski
                          </span>
                          <button
                            onClick={() => handleCategoryNav("plain-boski")}
                            className="text-left font-sans text-[13.5px] font-medium text-stone-700 hover:text-black py-1 cursor-pointer"
                          >
                            Plain Boski
                          </button>
                          <button
                            onClick={() =>
                              handleCategoryNav("boski-embroidered")
                            }
                            className="text-left font-sans text-[13.5px] font-medium text-stone-700 hover:text-black py-1 cursor-pointer"
                          >
                            Embroidered Boski
                          </button>

                          <span className="font-sans text-[10px] tracking-wider text-[#C5A880] font-bold uppercase mt-2">
                            Wash & Wear
                          </span>
                          <button
                            onClick={() => handleCategoryNav("plain-wash-wear")}
                            className="text-left font-sans text-[13.5px] font-medium text-stone-700 hover:text-black py-1 cursor-pointer"
                          >
                            Plain Wash & Wear
                          </button>
                          <button
                            onClick={() =>
                              handleCategoryNav("embroidered-wash-wear")
                            }
                            className="text-left font-sans text-[13.5px] font-medium text-stone-700 hover:text-black py-1 cursor-pointer"
                          >
                            Embroidered Wash & Wear
                          </button>
                        </div>
                      )}
                    </div>

                    {/* STITCHED */}
                    <div>
                      <MobileBottomSheetItemButton
                        label="Stitched"
                        onClick={() =>
                          setActiveMobileSubMenu(
                            activeMobileSubMenu === "stitched"
                              ? null
                              : "stitched",
                          )
                        }
                        hasSub={true}
                        isExpanded={activeMobileSubMenu === "stitched"}
                      />
                      {activeMobileSubMenu === "stitched" && (
                        <div className="bg-stone-50/70 border-y border-stone-100 pl-8 pr-4 py-2 flex flex-col gap-3 my-1 rounded-md">
                          <span className="font-sans text-[10px] tracking-wider text-[#C5A880] font-bold uppercase mt-1">
                            Stitched Collection
                          </span>
                          <button
                            onClick={() => handleCategoryNav("kurta-pajama")}
                            className="text-left font-sans text-[13.5px] font-medium text-stone-700 hover:text-black py-1 cursor-pointer"
                          >
                            Kurta Pajama
                          </button>
                          <button
                            onClick={() => handleCategoryNav("kurta-shalwar")}
                            className="text-left font-sans text-[13.5px] font-medium text-stone-700 hover:text-black py-1 cursor-pointer"
                          >
                            Kurta Shalwar
                          </button>
                          <button
                            onClick={() => handleCategoryNav("waistcoat")}
                            className="text-left font-sans text-[13.5px] font-medium text-stone-700 hover:text-black py-1 cursor-pointer"
                          >
                            Waistcoat
                          </button>
                        </div>
                      )}
                    </div>

                    <MobileBottomSheetItemButton
                      label="All Season Fabrics"
                      onClick={() => handleCategoryNav("all-season-fabrics")}
                      hasSub={false}
                      isExpanded={false}
                    />

                    <MobileBottomSheetItemButton
                      label="Premium Suiting"
                      onClick={() => handleCategoryNav("premium-suiting")}
                      hasSub={false}
                      isExpanded={false}
                    />

                    <MobileBottomSheetItemButton
                      label="Ihrams"
                      onClick={() => handleCategoryNav("ihrams")}
                      hasSub={false}
                      isExpanded={false}
                    />

                    {/* CONTACT */}
                    <MobileBottomSheetItemButton
                      label="Contact"
                      onClick={() => {
                        setIsBottomSheetOpen(false);
                        handleCategoryNav("contact");
                      }}
                      hasSub={false}
                      isExpanded={false}
                    />

                    {isAdmin &&
                      (selectedCategory === "admin" ||
                        selectedCategory === "admin-reviews") && (
                        <>
                          <MobileBottomSheetItemButton
                            label="Reviews"
                            onClick={() => {
                              setIsBottomSheetOpen(false);
                              window.history.pushState(
                                {},
                                "",
                                "/admin/reviews",
                              );
                              window.dispatchEvent(
                                new PopStateEvent("popstate"),
                              );
                            }}
                            hasSub={false}
                            isExpanded={false}
                          />
                        </>
                      )}
                  </div>
                </div>

                {/* Account Login Option */}
                <div className="mt-6 border-t border-stone-100 pt-5">
                  <span className="text-[11px] font-sans font-bold text-stone-400 tracking-widest uppercase block mb-3 px-2">
                    ACCOUNT
                  </span>
                  <div className="px-2">
                    {isUserLoggedIn ? (
                      <button
                        onClick={() => {
                          setIsBottomSheetOpen(false);
                          onOpenProfile();
                        }}
                        className="w-full flex items-center justify-center gap-2 py-3 bg-black text-white hover:bg-neutral-800 text-[13px] font-semibold tracking-wider transition-colors cursor-pointer rounded-full"
                      >
                        <User
                          className="w-4 h-4 text-white fill-none"
                          strokeWidth={2}
                        />
                        <span>{`Account (${customer?.firstName || "Client"})`}</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => {
                            setIsBottomSheetOpen(false);
                            onSelectCategory("login");
                          }}
                          className="flex-1 py-3 bg-stone-200 hover:bg-stone-300 text-stone-900 font-semibold text-[13px] tracking-wider transition-colors cursor-pointer rounded-full"
                        >
                          Login
                        </button>
                        <button
                          onClick={() => {
                            setIsBottomSheetOpen(false);
                            onSelectCategory("signup");
                          }}
                          className="flex-1 py-3 bg-stone-200 hover:bg-stone-300 text-stone-900 font-semibold text-[13px] tracking-wider transition-colors cursor-pointer rounded-full"
                        >
                          Signup
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Cart Option Section */}
                <div className="mt-6 border-t border-stone-100 pt-5 mb-4">
                  <span className="text-[11px] font-sans font-bold text-stone-400 tracking-widest uppercase block mb-3 px-2">
                    SHOPPING BAG
                  </span>
                  <div className="px-2">
                    <button
                      onClick={() => {
                        setIsBottomSheetOpen(false);
                        onOpenCart();
                      }}
                      className="w-full flex items-center justify-between px-5 py-3 border border-stone-200 hover:bg-stone-50 transition-colors rounded-xl font-sans"
                    >
                      <div className="flex items-center gap-2">
                        <ShoppingCart className="w-[18px] h-[18px] text-stone-800 stroke-[1.8]" />
                        <span className="text-[13px] font-bold text-stone-850">
                          Bag luggage
                        </span>
                      </div>
                      <span className="px-2.5 py-0.5 bg-stone-100 text-stone-800 text-[11px] font-bold font-sans rounded-full">
                        {totalCartItems} Items
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 5. MOBILE SEARCH OVERLAY (Top Slide-Down) */}
      <AnimatePresence>
        {isMobileSearchOpen && (
          <div className="fixed inset-0 z-[150] lg:hidden flex flex-col justify-start">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => {
                setIsMobileSearchOpen(false);
                window.dispatchEvent(new CustomEvent("mobileSearchClosed"));
              }}
            />

            <motion.div
              initial={{ y: "-100%" }}
              animate={{ y: "0%" }}
              exit={{ y: "-100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="relative w-full h-[100vh] bg-[#FAF9F6] flex flex-col overflow-hidden"
            >
              <div className="w-full flex items-center justify-between p-5 border-b border-stone-200 bg-white">
                <span className="font-poppins text-sm font-bold tracking-wider uppercase text-stone-900">
                  Search
                </span>
                <button
                  onClick={() => {
                    setIsMobileSearchOpen(false);
                    window.dispatchEvent(new CustomEvent("mobileSearchClosed"));
                  }}
                  className="p-2 text-stone-400 hover:text-stone-900 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 flex-1 overflow-y-auto">
                <div className="relative mb-6">
                  <Search className="absolute left-4 top-3.5 w-5 h-5 text-stone-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Search collections..."
                    className="w-full bg-white text-[15px] rounded-xl pl-12 pr-12 py-3.5 border border-stone-200 focus:outline-none focus:border-[#C5A880] focus:ring-1 focus:ring-[#C5A880]/30 font-sans text-stone-900 transition-all"
                    autoFocus
                  />
                  {searchTerm && (
                    <button
                      onClick={() => onSearchChange("")}
                      className="absolute right-4 top-3.5 text-xs text-stone-500 hover:text-stone-900 uppercase font-bold tracking-wider cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>

                {searchTerm.length > 1 && (
                  <div className="flex flex-col gap-4 text-left">
                    <span className="text-[10px] font-poppins tracking-[0.2em] uppercase text-[#C5A880] font-black block">
                      MATCHING FABRIC SPECIMENS
                    </span>
                    <motion.div
                      initial="hidden"
                      animate="visible"
                      variants={{
                        hidden: { opacity: 0 },
                        visible: {
                          opacity: 1,
                          transition: { staggerChildren: 0.05 },
                        },
                      }}
                      className="flex flex-col gap-3"
                    >
                      {searchResults.slice(0, 5).map((prod) => (
                        <motion.div
                          variants={{
                            hidden: { opacity: 0, y: 10 },
                            visible: {
                              opacity: 1,
                              y: 0,
                              transition: { duration: 0.3 },
                            },
                          }}
                          key={prod.id}
                          className="flex items-center gap-4 p-3 border border-stone-200 rounded-2xl bg-white shadow-sm cursor-pointer"
                          onClick={() => {
                            onSearchChange(prod.name);
                            setIsMobileSearchOpen(false);
                          }}
                        >
                          <img
                            src={prod.image}
                            alt={prod.name}
                            className="w-14 h-16 object-cover rounded-xl border border-stone-100"
                          />
                          <div className="flex flex-col flex-1">
                            <span className="text-[9px] font-poppins text-[#C5A880] tracking-wider uppercase font-bold block mb-1">
                              {prod.category} COLLECTION
                            </span>
                            <span className="text-[13px] font-poppins font-bold text-stone-900 leading-tight">
                              {prod.name}
                            </span>
                            <span className="text-[11px] font-poppins text-stone-600 mt-1 font-semibold">
                              Rs. {prod.price.toLocaleString()}
                            </span>
                          </div>
                        </motion.div>
                      ))}
                      {searchResults.length === 0 && (
                        <div className="text-center py-8 text-stone-400 font-sans text-sm">
                          No matching luxury specimens found.
                        </div>
                      )}
                    </motion.div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
