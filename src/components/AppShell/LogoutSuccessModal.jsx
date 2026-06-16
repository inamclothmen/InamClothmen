import React from 'react';
import { motion, AnimatePresence } from "motion/react";
import { Check } from "lucide-react";

export default function LogoutSuccessModal({ showLogoutSuccess, setShowLogoutSuccess, handleSelectCategory }) {
  return (
    <AnimatePresence>
      {showLogoutSuccess && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#111111]/70 backdrop-blur-md flex items-center justify-center p-4 font-poppins"
        >
          <motion.div
            initial={{ scale: 0.96, y: 15, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.96, y: 15, opacity: 0 }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="bg-white border border-stone-200/50 w-full max-w-sm rounded-[28px] relative z-45 shadow-2xl p-8 text-center text-stone-900 flex flex-col items-center"
          >
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: [0.6, 1.15, 1], opacity: 1 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="w-14 h-14 bg-green-50 text-green-600 border border-green-200 rounded-full flex items-center justify-center mb-5"
            >
              <Check className="w-6 h-6 stroke-[2.5]" />
            </motion.div>
            <h3 className="font-poppins text-xl font-medium tracking-tight mb-2">Successfully Signed Out</h3>
            <p className="text-xs text-stone-500 font-sans font-light leading-relaxed mb-6">
              You have been signed out successfully.
            </p>
            <button
              onClick={() => {
                setShowLogoutSuccess(false);
                handleSelectCategory("all");
              }}
              className="w-full py-3.5 bg-[#1C1B19] hover:bg-[#C5A880] text-white hover:text-[#1C1B19] text-xs font-poppins font-bold tracking-widest uppercase rounded-full cursor-pointer transition-colors outline-none"
            >
              Return to Home
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
