import React from 'react';
import { Check, X } from "lucide-react";

export default function ToastNotification({ showToast, toastMessage, setShowToast }) {
  if (!showToast) return null;
  return (
    <div className="fixed top-24 left-1/2 transform -translate-x-1/2 z-50 animate-slideDown shadow-xl bg-[#1C1B19] text-[#FFFDF9] border-2 border-[#C5A880] py-3.5 px-6 rounded-xl flex items-center gap-3.5 max-w-[90%] w-[450px]">
      <div className="p-1 rounded-full bg-[#C5A880] text-[#1C1B19]">
        <Check className="w-4 h-4 text-white" />
      </div>
      <p className="text-xs font-sans font-light text-left flex-1 select-none pr-1">
        {toastMessage}
      </p>
      <button
        onClick={() => setShowToast(false)}
        className="text-white/40 hover:text-white"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
