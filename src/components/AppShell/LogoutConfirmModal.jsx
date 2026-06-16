import React from 'react';
import { motion, AnimatePresence } from "motion/react";

export default function LogoutConfirmModal({ showLogoutConfirm, setShowLogoutConfirm, logout, setShowLogoutSuccess }) {
  return (
    <AnimatePresence>
      {showLogoutConfirm && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#111111]/70 backdrop-blur-md flex items-center justify-center p-4 font-poppins"
        >
          <div className="absolute inset-0 cursor-pointer" onClick={() => setShowLogoutConfirm(false)} />
          <motion.div
             initial={{ scale: 0.96, y: 15, opacity: 0 }}
             animate={{ scale: 1, y: 0, opacity: 1 }}
             exit={{ scale: 0.96, y: 15, opacity: 0 }}
             transition={{ type: "spring", damping: 30, stiffness: 300 }}
             className="bg-white border border-stone-200/50 w-full max-w-sm rounded-[28px] relative z-45 shadow-2xl p-6 text-center text-stone-900"
          >
            <h3 className="font-poppins text-xl font-medium tracking-tight mb-2">Sign Out?</h3>
            <p className="text-xs text-stone-500 font-sans font-light leading-relaxed mb-6">
              Are you sure you want to sign out of your account?
            </p>
            <div className="flex gap-3.5">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 py-3 border border-stone-200 hover:bg-stone-50 text-xs font-poppins font-bold tracking-widest uppercase rounded-full cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  logout();
                  setShowLogoutConfirm(false);
                  setShowLogoutSuccess(true);
                }}
                className="flex-1 py-3 bg-[#1C1B19] hover:bg-red-650 text-white text-xs font-poppins font-bold tracking-widest uppercase rounded-full cursor-pointer transition-colors"
              >
                Sign Out
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
