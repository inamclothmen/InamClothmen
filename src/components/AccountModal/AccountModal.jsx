import React, { useState } from "react";
import { 
  X, User, Mail, Phone, MapPin, ClipboardList, Settings, 
  LogOut, Heart, Camera, Check, ChevronRight, Edit2, ShieldCheck, Trash2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useProducts } from "../../hooks/useProducts";
import AddressManager from "./AddressManager";
import { toast } from "react-hot-toast";

export default function AccountModal({ 
  isOpen, 
  onClose, 
  user, 
  onUpdateProfile,
  onAddAddress,
  onEditAddress,
  onDeleteAddress,
  wishlist, 
  onSelectProduct, 
  onRemoveWishlist,
  onLogout 
}) {
  const { products } = useProducts();

  const [activeTab, setActiveTab] = useState("overview"); // "overview" | "orders" | "wishlist" | "settings"
  const [isEditing, setIsEditing] = useState(false);

  // Edit Profile Form State
  const defaultFirstName = user?.firstName || (user?.name ? user.name.split(" ")[0] : "");
  const defaultLastName = user?.lastName || (user?.name && user.name.includes(" ") ? user.name.split(" ").slice(1).join(" ") : "");
  
  const [editFirstName, setEditFirstName] = useState(defaultFirstName);
  const [editLastName, setEditLastName] = useState(defaultLastName);
  const [editEmail, setEditEmail] = useState(user?.email || "");
  const [editPhone, setEditPhone] = useState(user?.phone || "");
  const [editPicUrl, setEditPicUrl] = useState(user?.profilePicture || "");

  const handleEditProfileSubmit = async (e) => {
    e.preventDefault();
    if (!onUpdateProfile) {
      toast.error("Profile update not ready.");
      return;
    }

    try {
      await onUpdateProfile({
        firstName: editFirstName,
        lastName: editLastName,
        phone: editPhone
      });

      // Handle avatar explicitly
      if (editPicUrl && user?.id) {
        localStorage.setItem(`inam_avatar_${user.id}`, editPicUrl);
      } else if (!editPicUrl && user?.id) {
        localStorage.removeItem(`inam_avatar_${user.id}`);
      }

      toast.success("Profile updated successfully!");
      setIsEditing(false);
    } catch (err) {
      toast.error(err.message || "Failed to update profile");
    }
  };

  const openEditModal = (e) => {
    e?.preventDefault();
    e?.stopPropagation();
    setEditFirstName(defaultFirstName);
    setEditLastName(defaultLastName);
    setEditEmail(user?.email || "");
    setEditPhone(user?.phone || "");
    setEditPicUrl(user?.profilePicture || "");
    setIsEditing(true);
  };

  const processFile = (file) => {
    if (!file) return;
    
    // Validate type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      toast.error("Invalid file format. Please use JPG, PNG, or WEBP.");
      return;
    }

    // Validate size (2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error("File is too large. Max 2MB allowed.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      // Create an image to resize/compress
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX_WIDTH = 300;
        const MAX_HEIGHT = 300;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL("image/webp", 0.8);
        setEditPicUrl(dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e) => {
    processFile(e.target.files?.[0]);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    processFile(e.dataTransfer.files?.[0]);
  };

  // Fetch wishlist products
  const wishlistProducts = products.filter(p => wishlist.includes(p.id));

  // Mock Orders list
  const orders = [
    {
      id: user.recentOrder?.id || "INAM-729110",
      product: user.recentOrder?.product || "Dynasty Bosky (8-Pound)",
      status: user.recentOrder?.status || "Dispatched",
      courier: "BlueDart",
      ticket: user.recentOrder?.courierTicket || "BD-9302188",
      price: "Rs. 18,500",
      date: "June 10, 2026"
    },
    {
      id: "INAM-728045",
      product: "Supreme Egyptian White Giza Cotton",
      status: "Delivered",
      courier: "Delhivery",
      ticket: "DLH-8491022",
      price: "Rs. 14,000",
      date: "May 24, 2026"
    }
  ];

  if (!user) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-50 bg-stone-955/75 backdrop-blur-md flex items-center justify-center p-4 font-poppins"
          id="account-dashboard-modal"
        >
          {/* Backdrop click handler */}
          <div className="absolute inset-0 cursor-pointer" onClick={onClose} />

          {/* Premium Dashboard Card */}
          <motion.div
            initial={{ scale: 0.96, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.96, y: 20, opacity: 0 }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="bg-white border border-stone-200/50 w-full max-w-[1100px] rounded-[32px] relative z-40 shadow-[0_30px_70px_rgba(28,27,25,0.25)] overflow-hidden flex flex-col md:flex-row h-[90vh] max-h-[90vh]"
          >
            {/* 1. LEFT SIDEBAR NAVIGATION */}
            <div className="w-full md:w-[220px] bg-stone-50 border-b md:border-b-0 md:border-r border-stone-200/60 p-6 flex flex-col justify-between shrink-0 overflow-y-auto no-scrollbar">
              <div>
                {/* Header branding */}
                <div className="mb-8 hidden md:block text-left">
                  <span className="text-[9px] font-poppins tracking-[0.25em] text-[#C5A880] font-black uppercase">
                    CABINET CLIENT
                  </span>
                  <h3 className="font-poppins text-xl text-stone-900 font-medium mt-1">
                    INAM Cloth
                  </h3>
                </div>

                {/* Nav Links */}
                <div className="flex md:flex-col gap-1.5 overflow-x-auto md:overflow-x-visible no-scrollbar pb-2 md:pb-0">
                  {[
                    { id: "overview", label: "Overview", icon: User },
                    { id: "orders", label: "Order History", icon: ClipboardList },
                    { id: "wishlist", label: "Wishlist", icon: Heart, count: wishlist.length },
                    { id: "addresses", label: "Addresses", icon: MapPin },
                    { id: "settings", label: "Settings", icon: Settings }
                  ].map(tab => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-3 px-4 py-3 rounded-full text-xs font-poppins font-bold tracking-wider uppercase transition-all duration-300 cursor-pointer shrink-0 ${
                          isActive
                            ? "bg-[#1C1B19] text-white shadow-md"
                            : "text-stone-500 hover:text-stone-900 hover:bg-stone-200/40"
                        }`}
                      >
                        <Icon className={`w-4 h-4 ${isActive ? "text-[#C5A880]" : ""}`} />
                        <span>{tab.label}</span>
                        {tab.count !== undefined && (
                          <span className={`ml-auto text-[10px] px-2 py-0.5 rounded-full ${isActive ? "bg-white/10 text-white" : "bg-stone-200 text-stone-600"}`}>
                            {tab.count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Logout button at bottom of sidebar on desktop */}
              <div className="hidden md:block">
                <button
                  onClick={onLogout}
                  className="w-full flex items-center justify-center gap-2.5 py-3 border border-red-100 hover:border-red-200 text-red-600 hover:bg-red-50/50 rounded-full text-xs font-poppins font-bold tracking-widest uppercase transition-all duration-300 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>SIGN OUT</span>
                </button>
              </div>
            </div>

            {/* 2. MAIN CONTENT AREA */}
            <div className="flex-1 flex flex-col min-h-0 bg-white text-left">
              {/* Top Bar inside Content Panel */}
              <div className="p-6 border-b border-stone-100 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                  {/* Small Avatar showing in Header */}
                  {user.profilePicture ? (
                    <img 
                      src={user.profilePicture} 
                      alt={user.name} 
                      className="w-8 h-8 rounded-full object-cover border border-stone-200" 
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-[#FAF3E7] text-[#C5A880] flex items-center justify-center font-bold text-sm border border-[#DDD2BE]">
                      {user.avatar}
                    </div>
                  )}
                  <div className="leading-none">
                    <h4 className="text-xs font-poppins font-bold text-stone-900">{user?.firstName} {user?.lastName}</h4>
                    <span className="text-[9px] font-poppins text-stone-400 tracking-wider uppercase">Classic Suiter</span>
                  </div>
                </div>
                
                <button
                  onClick={onClose}
                  className="p-1.5 hover:bg-stone-100 rounded-full transition-colors cursor-pointer text-stone-400 hover:text-stone-900 outline-none"
                  aria-label="Close dashboard"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>

              {/* Scrollable Content Body */}
              <div className="flex-1 overflow-y-auto no-scrollbar p-6 md:p-8 min-h-0">
                <AnimatePresence mode="wait">
                  {activeTab === "overview" && (
                    <motion.div
                      key="overview"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      transition={{ duration: 0.25 }}
                      className="space-y-6"
                    >
                      {/* Premium Welcome Box */}
                      <div className="bg-gradient-to-br from-[#FAF9F6] to-[#F5EFE6] border border-stone-200/50 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-center gap-6 relative overflow-hidden">
                        <div className="relative group shrink-0">
                          {user.profilePicture ? (
                            <img 
                              src={user.profilePicture} 
                              alt={user.name} 
                              className="w-24 h-24 rounded-full object-cover border-2 border-[#C5A880] shadow-md"
                            />
                          ) : (
                            <div className="w-24 h-24 rounded-full bg-white text-[#C5A880] flex items-center justify-center font-poppins text-3xl font-medium border-2 border-[#C5A880] shadow-md">
                              {user.avatar}
                            </div>
                          )}
                        </div>

                        <div className="flex-1 text-center md:text-left">
                          <h3 className="font-poppins text-xl font-medium text-stone-900 mb-1">{user?.firstName} {user?.lastName}</h3>
                          <div className="flex items-center gap-2 text-stone-500 text-xs font-sans">
                            <Mail className="w-3.5 h-3.5" />
                            <span>{user?.email}</span>
                          </div>
                          {user?.phone && (
                            <div className="flex items-center gap-2 text-stone-500 text-xs font-sans mt-1">
                              <Phone className="w-3.5 h-3.5" />
                              <span>{user.phone}</span>
                            </div>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={openEditModal}
                          className="px-6 py-3 bg-[#1C1B19] text-white hover:bg-[#C5A880] hover:text-[#1C1B19] rounded-full text-xs font-poppins font-bold tracking-widest uppercase transition-all duration-300 flex items-center gap-2 shadow-md hover:shadow-lg cursor-pointer outline-none shrink-0"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          <span>Edit Profile</span>
                        </button>
                      </div>

                      {/* Info grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Profile Info Cards */}
                        <div className="border border-stone-200/60 rounded-2xl p-6 bg-white flex flex-col gap-4">
                          <h4 className="font-poppins font-bold text-stone-900 border-b border-stone-105 pb-3 flex items-center gap-2">
                            <User className="w-4 h-4 text-[#C5A880]" />
                            <span>Contact Information</span>
                          </h4>
                          <div className="space-y-3.5 text-xs text-stone-600">
                            <div className="flex items-center gap-3">
                              <Mail className="w-4 h-4 text-stone-400" />
                              <div>
                                <p className="text-[9px] font-poppins text-stone-400 uppercase tracking-wider mb-0.5">Email Address</p>
                                <p className="font-semibold text-stone-900">{user.email}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <Phone className="w-4 h-4 text-stone-400" />
                              <div>
                                <p className="text-[9px] font-poppins text-stone-400 uppercase tracking-wider mb-0.5">Phone Number</p>
                                <p className="font-semibold text-stone-900">{user.phone || "Not specified"}</p>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Shipping Address */}
                        <div className="border border-stone-200/60 rounded-2xl p-6 bg-white flex flex-col gap-4">
                          <h4 className="font-poppins font-bold text-stone-900 border-b border-stone-105 pb-3 flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-[#C5A880]" />
                            <span>Primary Atelier Address</span>
                          </h4>
                          <div className="space-y-1 text-xs text-stone-600 flex-1">
                            <p className="text-[9px] font-poppins text-stone-400 uppercase tracking-wider mb-2">Delivery Address</p>
                            {user?.addresses?.edges?.length > 0 ? (
                              <div className="font-light text-stone-850 leading-relaxed">
                                <p>{user.addresses.edges[0].node.address1}</p>
                                {user.addresses.edges[0].node.address2 && <p>{user.addresses.edges[0].node.address2}</p>}
                                <p>{user.addresses.edges[0].node.city}, {user.addresses.edges[0].node.province} {user.addresses.edges[0].node.zip}</p>
                                <p>{user.addresses.edges[0].node.country}</p>
                              </div>
                            ) : (
                              <p className="text-stone-400 italic">No delivery address saved yet.</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activeTab === "orders" && (
                    <motion.div
                      key="orders"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      transition={{ duration: 0.25 }}
                      className="space-y-6"
                    >
                      <div className="flex flex-col gap-1 text-left mb-6">
                        <h3 className="font-poppins text-xl font-bold text-stone-950 font-medium">Purchase Log</h3>
                        <p className="text-xs text-stone-450">Track the shipment stages of your unstitched fabric coordinates.</p>
                      </div>

                      <div className="space-y-4">
                        {orders.map(order => (
                          <div 
                            key={order.id} 
                            className="border border-stone-200/70 hover:border-stone-400/50 transition-colors bg-white rounded-2xl p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-sm"
                          >
                            <div className="flex flex-col gap-2">
                              <div className="flex items-center gap-3">
                                <span className="font-poppins text-xs font-bold text-stone-900">{order.id}</span>
                                <span className={`px-2.5 py-0.5 text-[9px] font-poppins rounded-full font-bold border uppercase tracking-wider ${
                                  order.status === "Delivered" 
                                    ? "bg-green-50 border-green-200 text-green-600" 
                                    : "bg-amber-50 border-amber-200 text-amber-600"
                                }`}>
                                  {order.status}
                                </span>
                              </div>
                              <h4 className="font-poppins text-sm font-bold text-stone-855">{order.product}</h4>
                              <p className="text-[11px] text-stone-400 font-sans">Ordered on: {order.date}</p>
                            </div>

                            <div className="flex flex-col md:items-end gap-2.5 border-t md:border-t-0 pt-4 md:pt-0 border-stone-100">
                              <span className="font-poppins text-sm font-bold text-stone-900">{order.price}</span>
                              <div className="text-[10px] text-stone-500 font-poppins flex flex-wrap gap-2.5">
                                <span>Courier: <strong className="text-stone-800">{order.courier}</strong></span>
                                <span>•</span>
                                <span>Ticket: <strong className="text-stone-800 underline">{order.ticket}</strong></span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {activeTab === "wishlist" && (
                    <motion.div
                      key="wishlist"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      transition={{ duration: 0.25 }}
                      className="space-y-6"
                    >
                      <div className="flex flex-col gap-1 text-left mb-6">
                        <h3 className="font-poppins text-xl font-bold text-stone-950 font-medium">Selected Wishlist</h3>
                        <p className="text-xs text-stone-450">Review and coordinate your private selections before proceeding to the checkout bag.</p>
                      </div>

                      {wishlistProducts.length === 0 ? (
                        <div className="text-center py-16 text-stone-400 border border-dashed border-stone-200 rounded-3xl bg-stone-50/50">
                          <Heart className="w-8 h-8 text-[#C5A880]/40 mx-auto mb-3" />
                          <p className="font-poppins text-base mb-1 text-stone-800">Your wishlist is pristine.</p>
                          <p className="text-xs font-sans font-light leading-relaxed max-w-xs mx-auto text-stone-500">
                            Explore our White Collection, Boutique embroidery, or All Season Fabrics to curate your wardrobe.
                          </p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {wishlistProducts.map(product => (
                            <div 
                              key={product.id}
                              className="border border-stone-200/65 rounded-xl p-3 bg-white hover:border-[#C5A880] transition-colors flex gap-4 items-center group cursor-pointer"
                              onClick={() => {
                                onSelectProduct(product);
                                onClose();
                              }}
                            >
                              <div className="w-16 h-20 bg-stone-50 rounded-lg overflow-hidden shrink-0 border border-stone-100">
                                <img 
                                  src={product.images?.[0] || product.image} 
                                  alt={product.name} 
                                  className="w-full h-full object-cover object-top scale-100 group-hover:scale-105 transition-transform duration-300"
                                />
                              </div>
                              <div className="flex-1 min-w-0 text-left">
                                <span className="text-[8.5px] font-poppins text-[#C5A880] uppercase tracking-wider block mb-0.5">{product.category}</span>
                                <h4 className="font-poppins text-xs font-bold text-stone-800 truncate mb-1">{product.name}</h4>
                                <span className="font-poppins text-xs text-stone-900 font-semibold">Rs. {product.price.toLocaleString()}</span>
                              </div>
                              
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onRemoveWishlist(product.id);
                                }}
                                className="p-2 text-stone-400 hover:text-red-505 rounded-full hover:bg-stone-50 transition-colors cursor-pointer outline-none"
                                title="Remove from wishlist"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  )}

                  {activeTab === "addresses" && (
                    <motion.div
                      key="addresses"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      transition={{ duration: 0.25 }}
                    >
                      <AddressManager
                        user={user}
                        onAddAddress={onAddAddress}
                        onEditAddress={onEditAddress}
                        onDeleteAddress={onDeleteAddress}
                      />
                    </motion.div>
                  )}

                  {activeTab === "settings" && (
                    <motion.div
                      key="settings"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      transition={{ duration: 0.25 }}
                      className="space-y-6"
                    >
                      <div className="flex flex-col gap-1 text-left mb-6">
                        <h3 className="font-poppins text-xl font-bold text-stone-950 font-medium">Atelier Settings</h3>
                        <p className="text-xs text-stone-450">Configure your account passkey, measurement records, and communication options.</p>
                      </div>

                      <div className="border border-stone-200/60 rounded-2xl p-6 bg-white flex flex-col gap-5">
                        {/* Option 1: Mock toggle 2FA */}
                        <div className="flex items-center justify-between pb-4 border-b border-stone-100">
                          <div>
                            <h4 className="text-xs font-poppins font-bold text-stone-900 tracking-wide uppercase">Two-Factor Authentication</h4>
                            <p className="text-[11px] text-stone-450 font-sans mt-0.5">Encrypt authentication updates using an SMS passkey link.</p>
                          </div>
                          <label className="relative inline-flex items-center cursor-pointer select-none">
                            <input type="checkbox" defaultChecked className="sr-only peer" />
                            <div className="w-9 h-5 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#C5A880]"></div>
                          </label>
                        </div>

                        {/* Option 2: Mock communications */}
                        <div className="flex items-center justify-between pb-4 border-b border-stone-100">
                          <div>
                            <h4 className="text-xs font-poppins font-bold text-stone-900 tracking-wide uppercase">Launch Notifications</h4>
                            <p className="text-[11px] text-stone-450 font-sans mt-0.5">Receive catalog updates, stock additions, and seasonal markdowns.</p>
                          </div>
                          <label className="relative inline-flex items-center cursor-pointer select-none">
                            <input type="checkbox" defaultChecked className="sr-only peer" />
                            <div className="w-9 h-5 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#C5A880]"></div>
                          </label>
                        </div>

                        {/* Mobile sign-out inside settings */}
                        <div className="md:hidden pt-4">
                          <button
                            onClick={onLogout}
                            className="w-full flex items-center justify-center gap-2 py-3.5 bg-red-50 text-red-650 hover:bg-red-100 border border-red-200/50 rounded-xl text-xs font-poppins font-bold tracking-widest uppercase transition-all duration-300 cursor-pointer"
                          >
                            <LogOut className="w-4 h-4" />
                            <span>SIGN OUT CLIENT</span>
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* 3. NESTED EDIT PROFILE OVERLAY MODAL */}
            <AnimatePresence>
              {isEditing && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="absolute inset-0 z-50 bg-stone-950/60 backdrop-blur-sm flex items-center justify-center p-4"
                >
                  <motion.div
                    initial={{ scale: 0.95, y: 15, opacity: 0 }}
                    animate={{ scale: 1, y: 0, opacity: 1 }}
                    exit={{ scale: 0.95, y: 15, opacity: 0 }}
                    transition={{ type: "spring", damping: 25, stiffness: 220 }}
                    className="bg-white border border-stone-200/60 w-full max-w-lg rounded-3xl shadow-2xl p-6 md:p-8 text-left relative z-50 overflow-y-auto no-scrollbar max-h-[95%]"
                  >
                    <div className="flex items-center justify-between border-b border-stone-100 pb-4 mb-6">
                      <h3 className="font-poppins text-lg font-bold text-stone-900">Edit Client Profile</h3>
                      <button
                        onClick={() => setIsEditing(false)}
                        className="p-1.5 hover:bg-stone-100 rounded-full transition-colors cursor-pointer text-stone-400 hover:text-stone-900 outline-none"
                      >
                        <X className="w-4.5 h-4.5" />
                      </button>
                    </div>

                    <form onSubmit={handleEditProfileSubmit} className="space-y-5">
                      
                      {/* Image Upload Area with live preview & Drag & Drop */}
                      <div className="flex flex-col gap-2">
                        <label className="text-[8.5px] font-poppins font-bold text-stone-500 tracking-widest uppercase">
                          PROFILE IMAGE
                        </label>
                        <div 
                          onDragOver={handleDragOver}
                          onDrop={handleDrop}
                          className="border-2 border-dashed border-stone-200 hover:border-[#C5A880]/50 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-center gap-4 bg-stone-50/50 transition-colors relative group"
                        >
                          <div className="relative group cursor-pointer shrink-0">
                            {editPicUrl ? (
                              <img 
                                src={editPicUrl} 
                                alt="Preview" 
                                className="w-16 h-16 rounded-full object-cover border border-stone-200 shadow-sm"
                              />
                            ) : (
                              <div className="w-16 h-16 rounded-full bg-white text-stone-400 flex items-center justify-center font-bold text-xl border border-stone-200 shadow-sm">
                                {(editFirstName || "U").charAt(0).toUpperCase()}
                              </div>
                            )}
                            <div className="absolute inset-0 bg-black/45 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                              <Camera className="w-4 h-4 text-white" />
                            </div>
                          </div>

                          <div className="text-center sm:text-left flex-1 min-w-0">
                            <p className="text-[11px] font-sans text-stone-600 font-medium leading-none mb-1">
                              Drag & drop image here or click to browse
                            </p>
                            <p className="text-[9px] font-poppins text-stone-400 uppercase tracking-wide">
                              Supports JPG, PNG, WEBP (Max 2MB)
                            </p>
                            
                            {/* Hidden file input */}
                            <input 
                              type="file" 
                              accept="image/*"
                              onChange={handleFileChange}
                              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                              id="profile-picture-upload-input"
                              title=""
                            />
                          </div>

                          {editPicUrl && (
                            <button
                              type="button"
                              onClick={() => setEditPicUrl("")}
                              className="text-[9px] font-poppins text-red-500 hover:text-red-700 font-bold uppercase tracking-wider border border-red-200 rounded-lg px-2.5 py-1 z-10 cursor-pointer bg-white"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Name inputs */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col">
                          <label className="text-[8.5px] font-poppins font-bold text-stone-500 tracking-widest mb-1.5 uppercase">
                            FIRST NAME
                          </label>
                          <input
                            type="text"
                            required
                            value={editFirstName}
                            onChange={(e) => setEditFirstName(e.target.value)}
                            className="w-full bg-stone-50/50 text-xs border border-stone-200/80 focus:border-[#C5A880] focus:ring-1 focus:ring-[#C5A880]/30 rounded-xl px-4 py-3 placeholder-stone-400 focus:outline-none transition-all duration-300 font-sans"
                          />
                        </div>
                        <div className="flex flex-col">
                          <label className="text-[8.5px] font-poppins font-bold text-stone-500 tracking-widest mb-1.5 uppercase">
                            LAST NAME
                          </label>
                          <input
                            type="text"
                            required
                            value={editLastName}
                            onChange={(e) => setEditLastName(e.target.value)}
                            className="w-full bg-stone-50/50 text-xs border border-stone-200/80 focus:border-[#C5A880] focus:ring-1 focus:ring-[#C5A880]/30 rounded-xl px-4 py-3 placeholder-stone-400 focus:outline-none transition-all duration-300 font-sans"
                          />
                        </div>
                      </div>

                      {/* Email input */}
                      <div className="flex flex-col">
                        <label className="text-[8.5px] font-poppins font-bold text-stone-500 tracking-widest mb-1.5 uppercase">
                          EMAIL ADDRESS
                        </label>
                        <input
                          type="email"
                          required
                          value={editEmail}
                          onChange={(e) => setEditEmail(e.target.value)}
                          className="w-full bg-stone-50/50 text-xs border border-stone-200/80 focus:border-[#C5A880] focus:ring-1 focus:ring-[#C5A880]/30 rounded-xl px-4 py-3 placeholder-stone-400 focus:outline-none transition-all duration-300 font-sans"
                        />
                      </div>

                      {/* Phone Input */}
                      <div className="flex flex-col">
                        <label className="text-[8.5px] font-poppins font-bold text-stone-500 tracking-widest mb-1.5 uppercase">
                          PHONE NUMBER
                        </label>
                        <input
                          type="text"
                          value={editPhone}
                          onChange={(e) => setEditPhone(e.target.value)}
                          placeholder="e.g. +91 9876543210"
                          className="w-full bg-stone-50/50 text-xs border border-stone-200/80 focus:border-[#C5A880] focus:ring-1 focus:ring-[#C5A880]/30 rounded-xl px-4 py-3 placeholder-stone-400 focus:outline-none transition-all duration-300 font-sans"
                        />
                      </div>

                      {/* Actions */}
                      <div className="flex gap-4 pt-4 border-t border-stone-100">
                        <button
                          type="button"
                          onClick={() => setIsEditing(false)}
                          className="flex-1 py-3.5 border border-stone-200 hover:bg-stone-50 text-stone-700 hover:text-stone-900 text-xs font-poppins font-bold tracking-widest rounded-full uppercase transition-all duration-300 cursor-pointer outline-none"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="flex-1 py-3.5 bg-[#1C1B19] hover:bg-[#C5A880] text-white hover:text-[#1C1B19] text-xs font-poppins font-bold tracking-widest rounded-full uppercase transition-all duration-300 cursor-pointer shadow-md hover:shadow-lg outline-none"
                        >
                          Save Changes
                        </button>
                      </div>

                    </form>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
