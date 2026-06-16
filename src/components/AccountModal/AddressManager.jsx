import React, { useState } from "react";
import { Edit2, Trash2, Plus, X, MapPin } from "lucide-react";
import { toast } from "react-hot-toast";

export default function AddressManager({ user, onAddAddress, onEditAddress, onDeleteAddress }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    address1: "",
    address2: "",
    city: "",
    province: "",
    country: "",
    zip: "",
    phone: ""
  });

  const addresses = user?.addresses?.edges?.map(e => e.node) || [];

  const handleOpenAdd = () => {
    setFormData({
      firstName: "", lastName: "", address1: "", address2: "",
      city: "", province: "", country: "India", zip: "", phone: ""
    });
    setEditingId(null);
    setIsEditing(true);
  };

  const handleOpenEdit = (addr) => {
    setFormData({
      firstName: addr.firstName || "",
      lastName: addr.lastName || "",
      address1: addr.address1 || "",
      address2: addr.address2 || "",
      city: addr.city || "",
      province: addr.province || "",
      country: addr.country || "",
      zip: addr.zip || "",
      phone: addr.phone || ""
    });
    setEditingId(addr.id);
    setIsEditing(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await onEditAddress(editingId, formData);
        toast.success("Address updated successfully!");
      } else {
        await onAddAddress(formData);
        toast.success("Address added successfully!");
      }
      setIsEditing(false);
    } catch (err) {
      toast.error(err.message || "Failed to save address");
    }
  };

  if (isEditing) {
    return (
      <div className="bg-white border border-stone-200/60 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h4 className="font-poppins font-bold text-stone-900 uppercase tracking-widest text-xs">
            {editingId ? "Edit Delivery Address" : "New Delivery Address"}
          </h4>
          <button onClick={() => setIsEditing(false)} className="p-1 hover:bg-stone-100 rounded-full transition-colors outline-none cursor-pointer">
            <X className="w-4 h-4 text-stone-400 hover:text-stone-700" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col">
              <label className="text-[8.5px] font-poppins font-bold text-stone-500 tracking-widest mb-1.5 uppercase">First Name</label>
              <input type="text" required value={formData.firstName} onChange={e => setFormData({...formData, firstName: e.target.value})} className="w-full bg-stone-50/50 text-xs border border-stone-200/80 focus:border-[#C5A880] focus:ring-1 focus:ring-[#C5A880]/30 rounded-xl px-4 py-3 placeholder-stone-400 outline-none" />
            </div>
            <div className="flex flex-col">
              <label className="text-[8.5px] font-poppins font-bold text-stone-500 tracking-widest mb-1.5 uppercase">Last Name</label>
              <input type="text" required value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} className="w-full bg-stone-50/50 text-xs border border-stone-200/80 focus:border-[#C5A880] focus:ring-1 focus:ring-[#C5A880]/30 rounded-xl px-4 py-3 placeholder-stone-400 outline-none" />
            </div>
          </div>
          <div className="flex flex-col">
            <label className="text-[8.5px] font-poppins font-bold text-stone-500 tracking-widest mb-1.5 uppercase">Address Line 1</label>
            <input type="text" required value={formData.address1} onChange={e => setFormData({...formData, address1: e.target.value})} className="w-full bg-stone-50/50 text-xs border border-stone-200/80 focus:border-[#C5A880] focus:ring-1 focus:ring-[#C5A880]/30 rounded-xl px-4 py-3 placeholder-stone-400 outline-none" />
          </div>
          <div className="flex flex-col">
            <label className="text-[8.5px] font-poppins font-bold text-stone-500 tracking-widest mb-1.5 uppercase">Address Line 2 (Optional)</label>
            <input type="text" value={formData.address2} onChange={e => setFormData({...formData, address2: e.target.value})} className="w-full bg-stone-50/50 text-xs border border-stone-200/80 focus:border-[#C5A880] focus:ring-1 focus:ring-[#C5A880]/30 rounded-xl px-4 py-3 placeholder-stone-400 outline-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col">
              <label className="text-[8.5px] font-poppins font-bold text-stone-500 tracking-widest mb-1.5 uppercase">City</label>
              <input type="text" required value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} className="w-full bg-stone-50/50 text-xs border border-stone-200/80 focus:border-[#C5A880] focus:ring-1 focus:ring-[#C5A880]/30 rounded-xl px-4 py-3 placeholder-stone-400 outline-none" />
            </div>
            <div className="flex flex-col">
              <label className="text-[8.5px] font-poppins font-bold text-stone-500 tracking-widest mb-1.5 uppercase">State / Province</label>
              <input type="text" required value={formData.province} onChange={e => setFormData({...formData, province: e.target.value})} className="w-full bg-stone-50/50 text-xs border border-stone-200/80 focus:border-[#C5A880] focus:ring-1 focus:ring-[#C5A880]/30 rounded-xl px-4 py-3 placeholder-stone-400 outline-none" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col">
              <label className="text-[8.5px] font-poppins font-bold text-stone-500 tracking-widest mb-1.5 uppercase">Country</label>
              <input type="text" required value={formData.country} onChange={e => setFormData({...formData, country: e.target.value})} className="w-full bg-stone-50/50 text-xs border border-stone-200/80 focus:border-[#C5A880] focus:ring-1 focus:ring-[#C5A880]/30 rounded-xl px-4 py-3 placeholder-stone-400 outline-none" />
            </div>
            <div className="flex flex-col">
              <label className="text-[8.5px] font-poppins font-bold text-stone-500 tracking-widest mb-1.5 uppercase">ZIP / Postal Code</label>
              <input type="text" required value={formData.zip} onChange={e => setFormData({...formData, zip: e.target.value})} className="w-full bg-stone-50/50 text-xs border border-stone-200/80 focus:border-[#C5A880] focus:ring-1 focus:ring-[#C5A880]/30 rounded-xl px-4 py-3 placeholder-stone-400 outline-none" />
            </div>
          </div>
          <div className="flex flex-col">
            <label className="text-[8.5px] font-poppins font-bold text-stone-500 tracking-widest mb-1.5 uppercase">Phone Number</label>
            <input type="text" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} placeholder="+91 9876543210" className="w-full bg-stone-50/50 text-xs border border-stone-200/80 focus:border-[#C5A880] focus:ring-1 focus:ring-[#C5A880]/30 rounded-xl px-4 py-3 placeholder-stone-400 outline-none" />
          </div>

          <div className="flex gap-4 pt-4 mt-2 border-t border-stone-100">
            <button type="button" onClick={() => setIsEditing(false)} className="flex-1 py-3.5 border border-stone-200 hover:bg-stone-50 text-stone-700 hover:text-stone-900 text-[10px] sm:text-xs font-poppins font-bold tracking-widest rounded-full uppercase transition-all duration-300 cursor-pointer outline-none">
              Cancel
            </button>
            <button type="submit" className="flex-1 py-3.5 bg-[#1C1B19] hover:bg-[#C5A880] text-white hover:text-[#1C1B19] text-[10px] sm:text-xs font-poppins font-bold tracking-widest rounded-full uppercase transition-all duration-300 cursor-pointer shadow-md hover:shadow-lg outline-none">
              Save Address
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-stone-100 pb-4">
        <div>
          <h3 className="font-poppins text-xl font-bold text-stone-950 font-medium">Delivery Addresses</h3>
          <p className="text-[11px] text-stone-450 font-sans mt-0.5">Manage your physical addresses for premium courier dispatch.</p>
        </div>
        <button onClick={handleOpenAdd} className="flex items-center gap-2 px-4 py-2 border border-[#C5A880] text-xs font-poppins font-bold tracking-wider uppercase text-[#C5A880] hover:bg-[#C5A880] hover:text-white rounded-full transition-colors cursor-pointer outline-none">
          <Plus className="w-3.5 h-3.5" />
          <span>Add New</span>
        </button>
      </div>

      {addresses.length === 0 ? (
        <div className="bg-stone-50/50 border border-stone-200/60 border-dashed rounded-2xl p-8 flex flex-col items-center text-center">
          <MapPin className="w-8 h-8 text-stone-300 mb-3" />
          <p className="text-sm font-poppins font-medium text-stone-700">No addresses found</p>
          <p className="text-xs text-stone-400 mt-1 mb-4">Add a delivery address to speed up your checkout process.</p>
          <button onClick={handleOpenAdd} className="px-5 py-2.5 bg-white border border-stone-200 hover:border-[#C5A880] text-stone-700 hover:text-[#C5A880] text-[10px] font-poppins font-bold tracking-widest rounded-full uppercase transition-all shadow-sm outline-none cursor-pointer">
            Add Address
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {addresses.map((addr) => (
            <div key={addr.id} className="border border-stone-200/60 hover:border-[#C5A880]/50 bg-white rounded-2xl p-5 flex flex-col justify-between transition-colors relative group">
              <div>
                <h4 className="font-poppins font-bold text-stone-900 text-sm mb-1">{addr.firstName} {addr.lastName}</h4>
                <div className="text-xs text-stone-500 leading-relaxed font-sans mt-2 space-y-0.5">
                  <p>{addr.address1}</p>
                  {addr.address2 && <p>{addr.address2}</p>}
                  <p>{addr.city}, {addr.province} {addr.zip}</p>
                  <p>{addr.country || "India"}</p>
                  {addr.phone && <p className="mt-2 text-stone-700">📞 {addr.phone}</p>}
                </div>
              </div>
              <div className="flex items-center gap-3 mt-5 pt-4 border-t border-stone-100">
                <button onClick={() => handleOpenEdit(addr)} className="text-[10px] font-poppins font-bold text-stone-500 hover:text-[#C5A880] uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer outline-none">
                  <Edit2 className="w-3 h-3" /> Edit
                </button>
                <div className="w-px h-3 bg-stone-200"></div>
                <button onClick={async () => {
                  try {
                    await onDeleteAddress(addr.id);
                    toast.success("Address removed!");
                  } catch (err) {
                    toast.error(err.message || "Failed to remove address");
                  }
                }} className="text-[10px] font-poppins font-bold text-red-400 hover:text-red-600 uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer outline-none">
                  <Trash2 className="w-3 h-3" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
