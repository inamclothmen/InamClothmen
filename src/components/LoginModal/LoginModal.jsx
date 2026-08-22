import React, { useState } from "react";
import { X, Lock, User, Mail, ArrowRight, Check } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

const GoogleIcon = () => (
  <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.77c-.98.66-2.23 1.06-3.72 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
    />
  </svg>
);

// Email Regex Validation
const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(String(email).toLowerCase());
};

// Password Regex Validation
const validatePasswordStrength = (password) => {
  const re = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;
  return re.test(password);
};

export default function LoginModal({ isOpen, onClose, onLoginSubmit, onForgotPassword }) {
  const [mode, setMode] = useState("login"); // "login" | "forgot"
  
  // Login Fields
  const [loginEmailPhone, setLoginEmailPhone] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  
  // Forgot Fields
  const [forgotEmail, setForgotEmail] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorWord, setErrorWord] = useState("");

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = loginEmailPhone.trim();
    const cleanPassword = loginPassword;

    if (!cleanEmail || !cleanPassword) {
      setErrorWord("Please fill in all credentials.");
      return;
    }

    if (!validateEmail(cleanEmail)) {
      setErrorWord("Invalid Email Format");
      return;
    }

    if (!validatePasswordStrength(cleanPassword)) {
      setErrorWord("Password Must Contain: Uppercase, Lowercase, Number, Special Character");
      return;
    }

    setErrorWord("");
    setIsLoading(true);
    if (cleanPassword) {
      sessionStorage.setItem("inam_last_auth_password", cleanPassword);
      localStorage.setItem("inam_last_auth_password", cleanPassword);
    }

    try {
      if (onLoginSubmit) {
        await onLoginSubmit(cleanEmail, cleanPassword);
      }
      setSuccessMsg(`Signed In Successfully`);
      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        setLoginEmailPhone("");
        setLoginPassword("");
        onClose();
      }, 2000);
    } catch (err) {
      setErrorWord(err.message || "Incorrect Email or Password");
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = forgotEmail.trim();

    if (!cleanEmail) {
      setErrorWord("Please enter your email.");
      return;
    }

    if (!validateEmail(cleanEmail)) {
      setErrorWord("Invalid Email Format");
      return;
    }

    setErrorWord("");
    setIsLoading(true);

    try {
      if (onForgotPassword) {
        await onForgotPassword(cleanEmail);
      }
      setSuccessMsg("Recovery Link Dispatched");
      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        setForgotEmail("");
        setMode("login");
      }, 2500);
    } catch (err) {
      setErrorWord(err.message || "Failed to send reset link.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        >
          {/* Backdrop Click Close */}
          <div className="absolute inset-0" onClick={onClose} />

          {/* Modal Container */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="relative w-full max-w-[440px] bg-white rounded-3xl shadow-2xl overflow-hidden border border-stone-150 z-10"
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-5 right-5 p-2 text-stone-400 hover:text-stone-900 transition-colors z-20 cursor-pointer rounded-full hover:bg-stone-100 outline-none"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Content */}
            <div className="p-6 md:p-8">
              {/* Success Banner */}
              {isSuccess ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="py-12 flex flex-col items-center justify-center text-center"
                >
                  <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mb-4 shadow-sm border border-emerald-100">
                    <CheckCircle className="w-7 h-7" />
                  </div>
                  <h3 className="font-poppins text-lg font-bold text-stone-900 mb-1 tracking-wide">
                    {successMsg}
                  </h3>
                  <p className="text-xs text-stone-500 font-poppins">
                    Welcome to INAM Cloth Mens. Synchronizing client details...
                  </p>
                </motion.div>
              ) : (
                <div className="flex flex-col">
                  <AnimatePresence mode="wait">
                    {mode === "login" && (
                      <motion.form
                        key="login"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        onSubmit={handleLoginSubmit}
                        className="flex flex-col text-left"
                      >
                        <span className="text-[9px] font-poppins tracking-[0.25em] text-[#C5A880] font-black uppercase block mb-1">
                          CUSTOMER CABINET
                        </span>
                        <h2 className="font-poppins text-2xl md:text-3xl font-medium text-stone-950 mb-1.5 leading-none">
                          SIGN IN
                        </h2>
                        <p className="text-xs text-stone-450 font-light leading-relaxed mb-5">
                          Access your client file, order logs, and tailored unstitched dimensions.
                        </p>

                        <div className="flex flex-col gap-3.5">
                          {/* Email/Phone input */}
                          <div className="flex flex-col">
                            <label className="text-[11px] md:text-xs font-poppins font-semibold text-stone-500 tracking-widest mb-1.5 uppercase">
                              EMAIL OR PHONE NUMBER
                            </label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. name@domain.com or 9876543210"
                              value={loginEmailPhone}
                              onChange={(e) => setLoginEmailPhone(e.target.value)}
                              className="w-full bg-stone-50/50 text-[14px] md:text-[13px] placeholder:text-[14px] md:placeholder:text-[12px] border border-stone-250 focus:border-[#C5A880] focus:ring-1 focus:ring-[#C5A880]/30 rounded-xl px-4 h-12 md:h-[42px] placeholder-stone-400 focus:outline-none transition-all duration-300 font-sans text-stone-900"
                            />
                          </div>

                          {/* Password input */}
                          <div className="flex flex-col">
                            <div className="flex items-center justify-between mb-1.5">
                              <label className="text-[11px] md:text-xs font-poppins font-semibold text-stone-500 tracking-widest uppercase">
                                PASSWORD
                              </label>
                              <button
                                type="button"
                                onClick={() => setMode("forgot")}
                                className="text-[9px] md:text-[10px] font-poppins text-[#C5A880] hover:text-stone-900 transition-colors uppercase font-bold outline-none cursor-pointer"
                              >
                                FORGOT PASSWORD
                              </button>
                            </div>
                            <input
                              type="password"
                              required
                              placeholder="Enter password"
                              value={loginPassword}
                              onChange={(e) => setLoginPassword(e.target.value)}
                              className="w-full bg-stone-50/50 text-[14px] md:text-[13px] placeholder:text-[14px] md:placeholder:text-[12px] border border-stone-250 focus:border-[#C5A880] focus:ring-1 focus:ring-[#C5A880]/30 rounded-xl px-4 h-12 md:h-[42px] placeholder-stone-400 focus:outline-none transition-all duration-300 font-sans text-stone-900"
                            />
                          </div>
                        </div>

                        {errorWord && (
                          <motion.p
                            initial={{ opacity: 0, y: -5 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-[10px] md:text-[11px] text-red-500 font-poppins mt-3 leading-snug font-medium"
                          >
                            ⚠ {errorWord}
                          </motion.p>
                        )}

                        {/* Submit Button */}
                        <button
                          type="submit"
                          disabled={isLoading}
                          className="mt-6 h-12 md:h-[42px] bg-stone-900 hover:bg-[#C5A880] text-white hover:text-[#1C1B19] text-xs md:text-xs font-poppins font-bold tracking-[0.15em] uppercase rounded-full transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-md hover:shadow-lg active:scale-[0.98] outline-none disabled:opacity-60"
                        >
                          <span>{isLoading ? "AUTHENTICATING..." : "SIGN IN"}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </motion.form>
                    )}

                    {mode === "forgot" && (
                      <motion.form
                        key="forgot"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        onSubmit={handleForgotSubmit}
                        className="flex flex-col text-left"
                      >
                        <span className="text-[9px] font-poppins tracking-[0.25em] text-[#C5A880] font-black uppercase block mb-1.5">
                          PASSKEY ASSISTANCE
                        </span>
                        <h2 className="font-poppins text-2xl md:text-3xl font-medium text-stone-950 mb-2 leading-none">
                          RESET PASSWORD
                        </h2>
                        <p className="text-xs text-[#5C564E] font-sans font-light leading-relaxed mb-6">
                          Provide your registered email address and we'll transmit a secure credential recovery link.
                        </p>

                        <div className="flex flex-col gap-4">
                          {/* Email input */}
                          <div className="flex flex-col">
                            <label className="text-[11px] md:text-xs font-poppins font-semibold text-stone-500 tracking-widest mb-1.5 uppercase">
                              REGISTERED EMAIL
                            </label>
                            <input
                              type="email"
                              required
                              placeholder="Enter email address"
                              value={forgotEmail}
                              onChange={(e) => setForgotEmail(e.target.value)}
                              className="w-full bg-stone-50/50 text-[14px] md:text-[13px] placeholder:text-[14px] md:placeholder:text-[12px] border border-stone-250 focus:border-[#C5A880] focus:ring-1 focus:ring-[#C5A880]/30 rounded-xl px-4 h-12 md:h-[42px] placeholder-stone-400 focus:outline-none transition-all duration-300 font-sans text-stone-900"
                            />
                          </div>
                        </div>

                        {errorWord && (
                          <motion.p
                            initial={{ opacity: 0, y: -5 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-[10px] md:text-[11px] text-red-500 font-poppins mt-4 leading-snug font-medium"
                          >
                            ⚠ {errorWord}
                          </motion.p>
                        )}

                        {/* Submit Button */}
                        <button
                          type="submit"
                          disabled={isLoading}
                          className="mt-6 h-12 md:h-[42px] bg-stone-900 hover:bg-[#C5A880] text-white hover:text-[#1C1B19] text-xs md:text-xs font-poppins font-bold tracking-[0.15em] uppercase rounded-full transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-md hover:shadow-lg active:scale-[0.98] outline-none disabled:opacity-60"
                        >
                          <span>{isLoading ? "DISPATCHING..." : "DISPATCH RESET LINK"}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>

                        {/* Return to login prompt */}
                        <div className="mt-6 pt-4 border-t border-stone-100 text-center text-[10px] md:text-xs text-stone-450 font-poppins">
                          <button
                            type="button"
                            onClick={() => {
                              setErrorWord("");
                              setMode("login");
                            }}
                            className="text-[#C5A880] hover:text-stone-900 font-bold hover:underline transition-colors outline-none cursor-pointer font-semibold uppercase tracking-wider"
                          >
                            RETURN TO SIGN IN
                          </button>
                        </div>
                      </motion.form>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
