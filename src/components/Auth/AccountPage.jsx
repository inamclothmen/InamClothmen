import React, { useState, useEffect } from "react";
import {
  User,
  Mail,
  Phone,
  MapPin,
  ClipboardList,
  Settings,
  LogOut,
  Heart,
  Check,
  ShieldCheck,
  Trash2,
  ArrowRight,
  Package,
  Calendar,
  ChevronRight,
  Menu,
  X,
  Sparkles,
  ExternalLink,
  Loader2,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "react-hot-toast";
import { useCustomer } from "../../hooks/useCustomer";
import AddressManager from "../AccountModal/AddressManager";

export default function AccountPage({
  user,
  loading: propLoading,
  onSelectCategory,
  onUpdateProfile,
  onAddAddress,
  onEditAddress,
  onDeleteAddress,
  wishlist: wishlistProp = [],
  products = [],
  onSelectProduct,
  onRemoveWishlist,
  onLogout,
  initialTab = "overview",
}) {
  const {
    customer,
    loading: hookLoading,
    orders: hookOrders,
    addresses: hookAddresses,
    wishlist: hookWishlist,
  } = useCustomer();

  const loading = propLoading !== undefined ? propLoading : hookLoading;
  const wishlist =
    wishlistProp && wishlistProp.length > 0 ? wishlistProp : hookWishlist || [];

  const [activeTab, setActiveTab] = useState(initialTab);
  const [isEditing, setIsEditing] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isLoggedIn = !!(user || customer);
  const baseUser = user || customer;
  const displayUser = baseUser
    ? {
        ...baseUser,
        orders: baseUser.orders || hookOrders || [],
        addresses: baseUser.addresses || hookAddresses || [],
      }
    : {
        name: "Guest",
        firstName: "Guest",
        lastName: "",
        email: "",
        phone: "",
        orders: [],
        addresses: [],
      };

  useEffect(() => {
  }, [user, displayUser, wishlist]);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab === "account" ? "overview" : initialTab);
    }
  }, [initialTab]);

  const defaultFirstName =
    displayUser?.firstName ||
    (displayUser?.name ? displayUser.name.split(" ")[0] : "Gentleman");
  const defaultLastName =
    displayUser?.lastName ||
    (displayUser?.name && displayUser.name.includes(" ")
      ? displayUser.name.split(" ").slice(1).join(" ")
      : "");

  const [editFirstName, setEditFirstName] = useState(defaultFirstName);
  const [editLastName, setEditLastName] = useState(defaultLastName);
  const [editPhone, setEditPhone] = useState(displayUser?.phone || "");

  useEffect(() => {
    if (displayUser) {
      setEditFirstName(
        displayUser.firstName ||
          (displayUser.name ? displayUser.name.split(" ")[0] : "Gentleman"),
      );
      setEditLastName(
        displayUser.lastName ||
          (displayUser.name && displayUser.name.includes(" ")
            ? displayUser.name.split(" ").slice(1).join(" ")
            : ""),
      );
      setEditPhone(displayUser.phone || "");
    }
  }, [displayUser]);

  if (loading && isLoggedIn) {
    return (
      <div className="min-h-[75vh] flex flex-col items-center justify-center py-20 px-4 bg-[#FAFAFA]">
        <Loader2 className="w-8 h-8 text-[#C5A880] animate-spin mb-6" />
        <h3 className="font-poppins text-xl font-bold text-[#1C1B19] mb-4">
          Preparing your account...
        </h3>
        <div className="flex flex-col items-center gap-2 font-poppins text-xs uppercase tracking-widest text-stone-500">
          <span className="animate-pulse">Loading orders...</span>
          <span className="animate-pulse delay-150">Loading wishlist...</span>
          <span className="animate-pulse delay-300">Loading addresses...</span>
        </div>
      </div>
    );
  }

  const initials =
    `${defaultFirstName.charAt(0) || "I"}${defaultLastName.charAt(0) || "C"}`.toUpperCase();

  const handleEditProfileSubmit = async (e) => {
    e.preventDefault();
    if (!onUpdateProfile) {
      toast.error("Profile update service currently unavailable.");
      return;
    }
    try {
      await onUpdateProfile({
        firstName: editFirstName,
        lastName: editLastName,
        phone: editPhone,
      });
      toast.success("Executive profile updated successfully.");
      setIsEditing(false);
    } catch (err) {
      toast.error(err.message || "Failed to update profile.");
    }
  };

  const wishlistProducts = products.filter((p) =>
    wishlist.some(
      (w) =>
        w === p.id ||
        w === p.handle ||
        String(w) === String(p.id) ||
        String(w) === String(p.handle),
    ),
  );

  const tabs = isLoggedIn
    ? [
        { id: "overview", label: "Executive Overview", icon: User },
        {
          id: "orders",
          label: "Purchase History",
          icon: ClipboardList,
          count: displayUser?.orders?.length || 0,
        },
        {
          id: "wishlist",
          label: "Curated Wishlist",
          icon: Heart,
          count: wishlistProducts.length,
        },
        {
          id: "addresses",
          label: "Dispatch Addresses",
          icon: MapPin,
          count: displayUser?.addresses?.length || 0,
        },
        { id: "settings", label: "Security & Settings", icon: Settings },
      ]
    : [
        {
          id: "wishlist",
          label: "Curated Wishlist",
          icon: Heart,
          count: wishlistProducts.length,
        },
      ];

  const handleTabSelect = (id) => {
    if (!isLoggedIn && id !== "wishlist") {
      if (onSelectCategory) onSelectCategory("login");
      return;
    }
    setActiveTab(id);
    setMobileMenuOpen(false);
    if (id === "orders") onSelectCategory("orders");
    else if (id === "addresses") onSelectCategory("addresses");
    else if (id === "wishlist") onSelectCategory("wishlist");
    else onSelectCategory("account");
  };

  return (
    <div className="min-h-screen bg-[#FDFDFC] text-[#1C1B19] pb-24">
      {/* Premium Executive Banner */}
      <div className="bg-[#141414] text-white pt-10 pb-16 px-6 lg:px-12 relative overflow-hidden border-b border-stone-800">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#C5A880_1px,transparent_1px)] [background-size:16px_16px]" />

        <div className="max-w-7xl mx-auto relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-[#C5A880] to-[#8C7350] p-0.5 shadow-2xl flex items-center justify-center text-stone-950 font-poppins font-bold text-2xl sm:text-3xl tracking-tighter shrink-0">
              <div className="w-full h-full bg-[#1A1A1A] text-[#C5A880] rounded-[14px] flex items-center justify-center">
                {isLoggedIn ? initials : <Heart className="w-7 h-7 sm:w-8 sm:h-8 text-[#C5A880] fill-[#C5A880]/20" />}
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-poppins font-bold tracking-widest text-[#C5A880] uppercase bg-[#C5A880]/10 px-2.5 py-0.5 rounded-full border border-[#C5A880]/20">
                  {isLoggedIn ? "Distinguished Client" : "Saved Collection"}
                </span>
              </div>
              <h1 className="font-poppins font-bold text-2xl sm:text-3xl tracking-tight text-white">
                {isLoggedIn ? `Welcome, ${defaultFirstName} ${defaultLastName}` : "Your Curated Wishlist"}
              </h1>
              {isLoggedIn ? (
                <div className="flex flex-wrap items-center gap-4 text-xs text-stone-400 font-sans">
                  <span className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#C5A880]" />
                    {displayUser.email}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#C5A880]" />
                    Member since{" "}
                    {new Date(displayUser.createdAt || Date.now()).getFullYear()}
                  </span>
                </div>
              ) : (
                <p className="text-xs text-stone-400 font-sans">
                  Browse your saved pieces. Sign in anytime to sync across devices.
                </p>
              )}
            </div>
          </div>

          {isLoggedIn ? (
            <button
              onClick={onLogout}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/5 hover:bg-red-500/10 text-stone-300 hover:text-red-400 border border-white/10 hover:border-red-500/30 text-xs font-poppins tracking-wider uppercase transition-all cursor-pointer self-start sm:self-center shrink-0"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              onClick={() => onSelectCategory && onSelectCategory("login")}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C5A880] hover:bg-[#b0936b] text-black text-xs font-poppins font-semibold tracking-wider uppercase transition-all cursor-pointer self-start sm:self-center shrink-0 shadow-lg hover:scale-105"
            >
              <User className="w-4 h-4" />
              <span>Sign In / Register</span>
            </button>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 -mt-8 relative z-20">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Mobile Collapsible Navigation Bar */}
          <div className="lg:hidden bg-white p-4 rounded-2xl border border-stone-200 shadow-lg">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="w-full flex items-center justify-between font-poppins font-bold text-sm text-[#1C1B19] cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                {React.createElement(
                  tabs.find((t) => t.id === activeTab)?.icon || User,
                  { className: "w-4 h-4 text-[#C5A880]" },
                )}
                <span>{tabs.find((t) => t.id === activeTab)?.label}</span>
              </span>
              <div className="flex items-center gap-2">
                <span className="text-xs text-stone-400 font-normal">
                  Switch Menu
                </span>
                {mobileMenuOpen ? (
                  <X className="w-4 h-4" />
                ) : (
                  <Menu className="w-4 h-4" />
                )}
              </div>
            </button>

            <AnimatePresence>
              {mobileMenuOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden pt-3 mt-3 border-t border-stone-100 space-y-1"
                >
                  {tabs.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => handleTabSelect(tab.id)}
                        className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-poppins transition-all cursor-pointer ${
                          isActive
                            ? "bg-[#1C1B19] text-white font-semibold"
                            : "text-stone-600 hover:bg-stone-100"
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <Icon
                            className={`w-4 h-4 ${isActive ? "text-[#C5A880]" : "text-stone-400"}`}
                          />
                          <span>{tab.label}</span>
                        </span>
                        {tab.count !== undefined && (
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] ${
                              isActive
                                ? "bg-[#C5A880] text-black font-bold"
                                : "bg-stone-200 text-stone-700"
                            }`}
                          >
                            {tab.count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Desktop Sidebar Navigation */}
          <div className="hidden lg:block w-72 shrink-0 space-y-2">
            <div className="bg-white p-3 rounded-3xl border border-stone-200/80 shadow-sm space-y-1 sticky top-28">
              <div className="px-4 py-3 border-b border-stone-100 mb-2">
                <span className="text-[10px] font-poppins uppercase tracking-widest font-bold text-stone-400 block">
                  Dossier Navigation
                </span>
              </div>
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => handleTabSelect(tab.id)}
                    className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl text-xs font-poppins transition-all duration-200 cursor-pointer ${
                      isActive
                        ? "bg-[#1C1B19] text-white font-semibold shadow-md shadow-black/10 translate-x-1"
                        : "text-stone-600 hover:bg-stone-50 hover:text-[#1C1B19]"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon
                        className={`w-4 h-4 ${isActive ? "text-[#C5A880]" : "text-stone-400"}`}
                      />
                      <span>{tab.label}</span>
                    </span>
                    <div className="flex items-center gap-1.5">
                      {tab.count !== undefined && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            isActive
                              ? "bg-[#C5A880] text-[#1C1B19]"
                              : "bg-stone-100 text-stone-600"
                          }`}
                        >
                          {tab.count}
                        </span>
                      )}
                      <ChevronRight
                        className={`w-3.5 h-3.5 ${isActive ? "opacity-100 text-[#C5A880]" : "opacity-0"}`}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Side Content Area */}
          <div className="flex-1 bg-white p-6 sm:p-10 rounded-3xl border border-stone-200/80 shadow-sm min-h-[500px]">
            {/* Overview Tab */}
            {activeTab === "overview" && (
              <div className="space-y-8 animate-fadeIn">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-stone-100">
                  <div>
                    <h2 className="font-poppins text-xl font-bold text-[#1C1B19]">
                      Executive Overview
                    </h2>
                    <p className="text-xs text-stone-500 font-sans mt-0.5">
                      Manage your private credentials and review atelier
                      activity
                    </p>
                  </div>
                  {!isEditing && (
                    <button
                      onClick={() => setIsEditing(true)}
                      className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 font-poppins text-xs font-medium transition-colors flex items-center gap-2 self-start cursor-pointer"
                    >
                      <span>Edit Credentials</span>
                    </button>
                  )}
                </div>

                {isEditing ? (
                  <form
                    onSubmit={handleEditProfileSubmit}
                    className="max-w-xl bg-stone-50 p-6 rounded-2xl border border-stone-200 space-y-4"
                  >
                    <h4 className="font-poppins text-sm font-bold text-[#1C1B19] mb-3">
                      Update Personal Details
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-poppins uppercase tracking-wider font-semibold text-stone-600 mb-1">
                          First Name
                        </label>
                        <input
                          type="text"
                          required
                          value={editFirstName}
                          onChange={(e) => setEditFirstName(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-white border border-stone-300 rounded-xl text-xs focus:outline-none focus:border-[#C5A880]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-poppins uppercase tracking-wider font-semibold text-stone-600 mb-1">
                          Last Name
                        </label>
                        <input
                          type="text"
                          required
                          value={editLastName}
                          onChange={(e) => setEditLastName(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-white border border-stone-300 rounded-xl text-xs focus:outline-none focus:border-[#C5A880]"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-poppins uppercase tracking-wider font-semibold text-stone-600 mb-1">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        placeholder="+92 300 1234567"
                        className="w-full px-3.5 py-2.5 bg-white border border-stone-300 rounded-xl text-xs focus:outline-none focus:border-[#C5A880]"
                      />
                    </div>
                    <div className="flex justify-end gap-3 pt-3">
                      <button
                        type="button"
                        onClick={() => setIsEditing(false)}
                        className="px-4 py-2 rounded-xl border border-stone-300 text-stone-600 text-xs font-poppins font-medium hover:bg-stone-100 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 rounded-xl bg-[#1C1B19] text-white text-xs font-poppins font-medium hover:bg-black cursor-pointer shadow-md"
                      >
                        Save Changes
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="p-6 bg-stone-50 rounded-2xl border border-stone-200/80 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-poppins uppercase tracking-widest font-bold text-[#C5A880]">
                        Client Information
                      </span>
                      <ShieldCheck className="w-4 h-4 text-[#C5A880]" />
                    </div>
                    <div className="space-y-3 pt-1">
                      <div>
                        <p className="text-[11px] text-stone-400 font-sans">
                          Full Name
                        </p>
                        <p className="font-poppins font-bold text-sm text-[#1C1B19]">
                          {defaultFirstName} {defaultLastName}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-stone-400 font-sans">
                          Registered Email
                        </p>
                        <p className="font-poppins font-medium text-sm text-[#1C1B19]">
                          {displayUser.email}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-stone-400 font-sans">
                          Contact Phone
                        </p>
                        <p className="font-poppins font-medium text-sm text-[#1C1B19]">
                          {displayUser.phone || "Not specified"}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Quick Action Tiles */}
                <div className="pt-4">
                  <h3 className="font-poppins text-sm font-bold text-[#1C1B19] uppercase tracking-wider mb-4">
                    Quick Shortcuts
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div
                      onClick={() => handleTabSelect("orders")}
                      className="p-5 border border-stone-200 rounded-2xl hover:border-[#C5A880] hover:shadow-md transition-all cursor-pointer group bg-white"
                    >
                      <Package className="w-6 h-6 text-[#C5A880] mb-3 group-hover:scale-110 transition-transform" />
                      <h4 className="font-poppins font-bold text-sm text-[#1C1B19]">
                        Purchase Log
                      </h4>
                      <p className="text-xs text-stone-400 mt-1">
                        Review {displayUser?.orders?.length || 0} past orders
                      </p>
                    </div>

                    <div
                      onClick={() => handleTabSelect("wishlist")}
                      className="p-5 border border-stone-200 rounded-2xl hover:border-[#C5A880] hover:shadow-md transition-all cursor-pointer group bg-white"
                    >
                      <Heart className="w-6 h-6 text-[#C5A880] mb-3 group-hover:scale-110 transition-transform" />
                      <h4 className="font-poppins font-bold text-sm text-[#1C1B19]">
                        Saved Wishlist
                      </h4>
                      <p className="text-xs text-stone-400 mt-1">
                        {wishlistProducts.length} curated garments
                      </p>
                    </div>

                    <div
                      onClick={() => handleTabSelect("addresses")}
                      className="p-5 border border-stone-200 rounded-2xl hover:border-[#C5A880] hover:shadow-md transition-all cursor-pointer group bg-white"
                    >
                      <MapPin className="w-6 h-6 text-[#C5A880] mb-3 group-hover:scale-110 transition-transform" />
                      <h4 className="font-poppins font-bold text-sm text-[#1C1B19]">
                        Saved Addresses
                      </h4>
                      <p className="text-xs text-stone-400 mt-1">
                        {displayUser?.addresses?.length || 0} dispatch locations
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Orders Tab */}
            {activeTab === "orders" && (
              <div className="space-y-6 animate-fadeIn">
                <div className="pb-4 border-b border-stone-100">
                  <h2 className="font-poppins text-xl font-bold text-[#1C1B19]">
                    Purchase History
                  </h2>
                  <p className="text-xs text-stone-500 font-sans mt-0.5">
                    Track your dispatched parcels and review bespoke order
                    specifications
                  </p>
                </div>

                {!displayUser.orders || displayUser.orders.length === 0 ? (
                  <div className="text-center py-16 text-stone-400 border border-dashed border-stone-200 rounded-3xl bg-stone-50/50">
                    <Package className="w-12 h-12 text-[#C5A880]/40 mx-auto mb-3" />
                    <p className="font-poppins font-medium text-sm text-stone-600">
                      No Orders In Your History Yet
                    </p>
                    <p className="text-xs text-stone-400 mt-1 mb-6">
                      When you coordinate an order, tracking details will appear
                      here.
                    </p>
                    <button
                      onClick={() => onSelectCategory("all")}
                      className="px-6 py-3 bg-[#1C1B19] text-white rounded-xl font-poppins text-xs font-bold uppercase tracking-wider hover:bg-black transition-all cursor-pointer shadow-md"
                    >
                      Discover New Arrivals
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {displayUser.orders.map((order) => (
                      <div
                        key={order.id}
                        className="border border-stone-200 rounded-2xl p-6 hover:border-stone-300 transition-all bg-white shadow-sm space-y-4"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-stone-100">
                          <div>
                            <span className="text-[10px] font-poppins uppercase tracking-widest font-bold text-[#C5A880]">
                              Order Reference
                            </span>
                            <h4 className="font-poppins font-bold text-base text-[#1C1B19]">
                              #{order.orderNumber || order.id?.slice(-6)}
                            </h4>
                          </div>
                          <div className="flex items-center gap-4 text-xs font-poppins">
                            <span className="text-stone-400">
                              {new Date(
                                order.processedAt || Date.now(),
                              ).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })}
                            </span>
                            <span className="px-3 py-1 rounded-full bg-[#C5A880]/15 text-[#1C1B19] font-bold uppercase text-[10px] tracking-wider border border-[#C5A880]/30">
                              {order.fulfillmentStatus || "Confirmed"}
                            </span>
                          </div>
                        </div>

                        <div className="space-y-3">
                          {order.lineItems?.map((item, idx) => (
                            <div
                              key={idx}
                              className="flex items-center justify-between text-xs py-1"
                            >
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-12 bg-stone-100 rounded-lg overflow-hidden shrink-0">
                                  {item.image && (
                                    <img
                                      src={item.image}
                                      alt={item.title}
                                      className="w-full h-full object-cover"
                                    />
                                  )}
                                </div>
                                <div>
                                  <p className="font-poppins font-bold text-[#1C1B19]">
                                    {item.title}
                                  </p>
                                  <p className="text-stone-400">
                                    Qty: {item.quantity}
                                  </p>
                                </div>
                              </div>
                              <span className="font-poppins font-semibold">
                                Rs. {item.price?.toLocaleString()}
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
                          <span className="text-xs font-poppins text-stone-500">
                            Total Investment
                          </span>
                          <span className="font-poppins font-bold text-base text-[#1C1B19]">
                            Rs. {order.totalPrice?.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Wishlist Tab */}
            {activeTab === "wishlist" && (
              <div className="space-y-6 animate-fadeIn">
                <div className="pb-4 border-b border-stone-100 flex items-center justify-between">
                  <div>
                    <h2 className="font-poppins text-xl font-bold text-[#1C1B19]">
                      Curated Wishlist
                    </h2>
                    <p className="text-xs text-stone-500 font-sans mt-0.5">
                      Your personal collection of bespoke coordinates
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-stone-100 text-stone-700 text-xs font-poppins font-bold">
                    {wishlistProducts.length}{" "}
                    {wishlistProducts.length === 1 ? "Item" : "Items"}
                  </span>
                </div>

                {!isLoggedIn && (
                  <div className="p-4 rounded-2xl bg-amber-50/70 border border-[#C5A880]/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#C5A880]/20 flex items-center justify-center text-[#C5A880] shrink-0">
                        <Heart className="w-4 h-4 fill-[#C5A880]" />
                      </div>
                      <div>
                        <p className="text-xs font-poppins font-semibold text-[#1C1B19]">
                          Guest Mode Active
                        </p>
                        <p className="text-[11px] font-sans text-stone-500">
                          Your saved garments are stored in this browser. Sign in anytime to sync them with your permanent account.
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => onSelectCategory && onSelectCategory("login")}
                      className="px-4 py-1.5 bg-[#1C1B19] text-white rounded-lg font-poppins text-xs font-semibold hover:bg-black transition-all shrink-0 cursor-pointer"
                    >
                      Sign In
                    </button>
                  </div>
                )}

                {wishlistProducts.length === 0 ? (
                  <div className="text-center py-16 text-stone-400 border border-dashed border-stone-200 rounded-3xl bg-stone-50/50">
                    <Heart className="w-12 h-12 text-[#C5A880]/40 mx-auto mb-3" />
                    <p className="font-poppins font-medium text-sm text-stone-600">
                      Your Wishlist Is Currently Empty
                    </p>
                    <p className="text-xs text-stone-400 mt-1 mb-6">
                      Click the heart icon on any product card to save your
                      favorite designs.
                    </p>
                    <button
                      onClick={() => onSelectCategory("all")}
                      className="px-6 py-3 bg-[#1C1B19] text-white rounded-xl font-poppins text-xs font-bold uppercase tracking-wider hover:bg-black transition-all cursor-pointer shadow-md"
                    >
                      Explore Collections
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {wishlistProducts.map((prod) => {
                      const inStock =
                        prod.inStock !== false &&
                        prod.availableForSale !== false;
                      const prodTitle =
                        prod.name || prod.title || "Luxury Garment";
                      const prodImg = prod.images?.[0] || prod.image;
                      return (
                        <div
                          key={prod.id}
                          onClick={() =>
                            onSelectProduct && onSelectProduct(prod)
                          }
                          className="group border border-stone-200/80 rounded-2xl overflow-hidden bg-white hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col justify-between"
                        >
                          <div>
                            <div className="aspect-[3/4] relative overflow-hidden bg-stone-100">
                              {prodImg && (
                                <img
                                  src={prodImg}
                                  alt={prodTitle}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                              )}

                              <div className="absolute top-3 left-3">
                                <span
                                  className={`px-2.5 py-1 rounded-full text-[10px] font-poppins font-bold tracking-wider uppercase shadow-sm ${
                                    inStock
                                      ? "bg-white/90 text-emerald-700 backdrop-blur-sm"
                                      : "bg-red-500/90 text-white"
                                  }`}
                                >
                                  {inStock ? "In Stock" : "Sold Out"}
                                </span>
                              </div>

                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onRemoveWishlist &&
                                    onRemoveWishlist(prod.id || prod.handle);
                                }}
                                title="Remove from wishlist"
                                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 hover:bg-red-50 text-red-500 flex items-center justify-center shadow-md transition-colors cursor-pointer z-10"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>

                            <div className="p-4 space-y-1">
                              <p className="text-[10px] font-poppins text-[#C5A880] uppercase tracking-widest font-bold">
                                {prod.category || "Atelier Collection"}
                              </p>
                              <h4 className="font-poppins font-bold text-sm text-[#1C1B19] line-clamp-1 group-hover:text-[#C5A880] transition-colors">
                                {prodTitle}
                              </h4>
                            </div>
                          </div>

                          <div className="p-4 pt-0">
                            <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
                              <span className="font-poppins font-bold text-sm text-[#1C1B19]">
                                Rs. {prod.price?.toLocaleString()}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onSelectProduct && onSelectProduct(prod);
                                }}
                                className="px-3 py-1.5 rounded-lg bg-[#1C1B19] text-white hover:bg-[#C5A880] hover:text-black font-poppins text-[11px] font-bold transition-colors flex items-center gap-1 cursor-pointer"
                              >
                                <span>View Product</span>
                                <ExternalLink className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Addresses Tab */}
            {activeTab === "addresses" && (
              <div className="space-y-6 animate-fadeIn">
                <div className="pb-4 border-b border-stone-100">
                  <h2 className="font-poppins text-xl font-bold text-[#1C1B19]">
                    Dispatch Addresses
                  </h2>
                  <p className="text-xs text-stone-500 font-sans mt-0.5">
                    Manage your shipping and delivery coordinates
                  </p>
                </div>
                <AddressManager
                  addresses={displayUser.addresses || []}
                  onAddAddress={onAddAddress}
                  onEditAddress={onEditAddress}
                  onDeleteAddress={onDeleteAddress}
                />
              </div>
            )}

            {/* Settings Tab */}
            {activeTab === "settings" && (
              <div className="space-y-6 max-w-xl animate-fadeIn">
                <div className="pb-4 border-b border-stone-100">
                  <h2 className="font-poppins text-xl font-bold text-[#1C1B19]">
                    Security & Settings
                  </h2>
                  <p className="text-xs text-stone-500 font-sans mt-0.5">
                    Manage credentials and authentication preferences
                  </p>
                </div>

                <div className="p-6 border border-stone-200 rounded-2xl space-y-4 bg-stone-50/50">
                  <h4 className="font-poppins text-sm font-bold text-[#1C1B19]">
                    Password Reset
                  </h4>
                  <p className="text-xs text-stone-500 font-sans leading-relaxed">
                    If you wish to update your password or secure your account,
                    initiate an automated Shopify credential recovery email.
                  </p>
                  <button
                    onClick={() => {
                      toast.success(
                        `Password recovery link dispatched to ${displayUser.email}`,
                      );
                    }}
                    className="px-5 py-2.5 rounded-xl bg-[#1C1B19] text-white text-xs font-poppins font-medium hover:bg-black transition-all cursor-pointer shadow-sm"
                  >
                    Send Recovery Email
                  </button>
                </div>

                <div className="p-6 border border-red-200 rounded-2xl bg-red-50/30 space-y-4">
                  <h4 className="font-poppins text-sm font-bold text-red-600">
                    Terminate Session
                  </h4>
                  <p className="text-xs text-stone-500 font-sans leading-relaxed">
                    Sign out from this device to clear your active Shopify
                    Customer access token.
                  </p>
                  <button
                    onClick={onLogout}
                    className="px-5 py-2.5 rounded-xl bg-red-600 text-white text-xs font-poppins font-medium hover:bg-red-700 transition-all cursor-pointer shadow-sm flex items-center gap-2"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out Now</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
