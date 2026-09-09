import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, ShieldCheck } from "lucide-react";
import { getKwikPassLoginUrl, saveKwikPassSession } from "../../services/kwikpass";

export default function KwikPassModal({ isOpen, onClose, onLoginSuccess }) {
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const loginUrl = useRef("");

  useEffect(() => {
    if (isOpen) {
      loginUrl.current = getKwikPassLoginUrl();
      setIframeLoaded(false);
    }
  }, [isOpen]);

  // Listen for GoKwik KwikPass messages (login success, popup close)
  useEffect(() => {
    if (!isOpen) return;

    const handleMessage = (event) => {
      // Validate origin loosely to support pdp.gokwik.co, sandboxes, and localhost
      if (
        typeof event.origin === "string" &&
        !event.origin.includes("gokwik.co") &&
        !event.origin.includes("localhost")
      ) {
        return;
      }

      const data = event.data;
      if (!data) return;

      // 1. Close event from KwikPass
      if (
        data === "kp_close_popup" ||
        data?.type === "kp_close_popup" ||
        data?.event === "kp_close_popup"
      ) {
        onClose();
        return;
      }

      // 2. Login success event from KwikPass
      if (
        data.token ||
        data.KWIKUSERTOKEN ||
        data.kp_token ||
        data.gk_token ||
        data.type === "kp_shopify_logged_in" ||
        data.event === "kp_phone_number_logged_in" ||
        data.type === "kp_phone_number_logged_in"
      ) {
        const customer = saveKwikPassSession(data);
        if (customer && typeof onLoginSuccess === "function") {
          onLoginSuccess(customer);
        }
        onClose();
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [isOpen, onClose, onLoginSuccess]);

  // Handle Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-xs font-poppins">
        {/* Backdrop click to close */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0"
          onClick={onClose}
        />

        {/* Modal Dialog Card */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 15 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 15 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="relative w-full max-w-[430px] bg-white rounded-2xl shadow-2xl overflow-hidden z-10 flex flex-col border border-stone-200"
        >
          {/* Top Bar with Brand and Close Button */}
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-stone-100 bg-stone-50/60">
            <div className="flex items-center gap-2 text-xs font-medium text-stone-600">
              <ShieldCheck className="w-4 h-4 text-[#C5A880]" />
              <span className="tracking-wide">INAM Fast Login</span>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-full text-stone-400 hover:text-stone-900 hover:bg-stone-200/60 transition-colors cursor-pointer"
              aria-label="Close Login Modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Iframe Container */}
          <div className="relative w-full h-[540px] sm:h-[580px] bg-white">
            {!iframeLoaded && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white z-10">
                <div className="w-8 h-8 border-2 border-[#C5A880] border-t-transparent rounded-full animate-spin"></div>
                <p className="text-xs text-stone-400 font-medium">Opening KwikPass Login...</p>
              </div>
            )}
            <iframe
              src={loginUrl.current}
              title="KwikPass Phone Login"
              onLoad={() => setIframeLoaded(true)}
              className="w-full h-full border-0"
              allow="otp-credentials *"
            />
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
