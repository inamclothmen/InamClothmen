import React from "react";
import { X, Package, Truck, ExternalLink, Calendar, ShoppingBag } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function OrdersModal({ isOpen, onClose, customer, onSelectCategory }) {
  if (!isOpen) return null;

  const rawOrders = customer?.orders?.edges || customer?.orders || [];
  const orders = Array.isArray(rawOrders)
    ? rawOrders.map((edge, idx) => {
        const o = edge?.node || edge;
        return {
          id: o.name || o.orderNumber || o.id || `INAM-${1000 + idx}`,
          date: o.processedAt ? new Date(o.processedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : (o.date || "Recent"),
          status: o.fulfillmentStatus || o.financialStatus || o.status || "Processing",
          price: o.totalPriceV2?.amount ? `Rs. ${parseFloat(o.totalPriceV2.amount).toLocaleString()}` : (o.price || "Rs. 2,500"),
          product: o.lineItems?.edges?.[0]?.node?.title || o.product || "Premium Unstitched Suit",
          courier: o.courier || "Blue Dart Express",
          ticket: o.ticket || o.fulfillmentStatus || "Dispatched / Live Tracking Active"
        };
      })
    : [];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 font-poppins text-left">
        {/* Dark Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-[#111111]/75 backdrop-blur-xs cursor-pointer"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ scale: 0.96, opacity: 0, y: 15 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.96, opacity: 0, y: 15 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="relative z-10 w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col max-h-[85vh]"
        >
          {/* Header */}
          <div className="p-6 border-b border-stone-100 flex items-center justify-between bg-stone-50/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#C5A880]/15 flex items-center justify-center text-[#C5A880]">
                <Package className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] tracking-[0.2em] uppercase font-bold text-[#C5A880] block">
                  ORDER ARCHIVE
                </span>
                <h3 className="text-xl font-bold text-stone-900 leading-tight">
                  Your Orders & Tracking
                </h3>
              </div>
            </div>

            <button
              onClick={onClose}
              aria-label="Close orders modal"
              className="p-2 text-stone-400 hover:text-stone-900 rounded-full hover:bg-stone-200/50 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="p-6 overflow-y-auto flex-1 space-y-4">
            {orders.length === 0 ? (
              <div className="text-center py-12 px-4 border border-dashed border-stone-200 rounded-2xl bg-stone-50/50 flex flex-col items-center">
                <div className="w-14 h-14 rounded-full bg-[#FAF9F6] flex items-center justify-center text-[#C5A880] mb-3 border border-[#F0EAE1]">
                  <ShoppingBag size={24} strokeWidth={1.5} />
                </div>
                <h4 className="text-base font-bold text-stone-800 mb-1">
                  No Orders Recorded Yet
                </h4>
                <p className="text-xs text-stone-500 max-w-xs font-light mb-5">
                  Your purchase history and courier tracking details will show here once you place an order.
                </p>
                <button
                  onClick={() => {
                    onClose();
                    if (onSelectCategory) onSelectCategory("all");
                  }}
                  className="px-6 py-2.5 bg-[#1C1B19] text-white rounded-full text-xs font-bold uppercase tracking-wider hover:bg-[#C5A880] hover:text-[#1C1B19] transition-all cursor-pointer"
                >
                  Explore Collections
                </button>
              </div>
            ) : (
              orders.map((order, idx) => (
                <div
                  key={order.id || idx}
                  className="border border-stone-200/80 rounded-2xl p-5 hover:border-[#C5A880] transition-colors bg-white shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-2.5">
                      <span className="text-xs font-bold text-stone-900">
                        {order.id}
                      </span>
                      <span className={`px-2.5 py-0.5 text-[9px] rounded-full font-bold uppercase tracking-wider border ${
                        order.status.toLowerCase().includes("delivered") || order.status.toLowerCase().includes("paid")
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-amber-50 text-amber-700 border-amber-200"
                      }`}>
                        {order.status}
                      </span>
                    </div>
                    <h5 className="text-sm font-semibold text-stone-850">
                      {order.product}
                    </h5>
                    <div className="flex items-center gap-2 text-[11px] text-stone-400">
                      <Calendar size={12} />
                      <span>{order.date}</span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:items-end gap-1.5 pt-3 sm:pt-0 border-t sm:border-t-0 border-stone-100">
                    <span className="text-sm font-bold text-stone-900">
                      {order.price}
                    </span>
                    <div className="flex items-center gap-1.5 text-[11px] text-stone-500">
                      <Truck size={12} className="text-[#C5A880]" />
                      <span>{order.courier}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Assistance */}
          <div className="p-4 bg-stone-50 border-t border-stone-100 text-center text-xs text-stone-500 flex flex-col sm:flex-row items-center justify-between gap-2 px-6">
            <span>Need quick dispatch support?</span>
            <a
              href="https://wa.me/918510809293?text=Hi%2C%20I%20would%20like%20to%20track%20my%20order."
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#C5A880] hover:underline flex items-center gap-1"
            >
              <span>WhatsApp Concierge Support</span>
              <ExternalLink size={12} />
            </a>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
