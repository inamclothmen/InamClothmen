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

export default function LoginModal({ isOpen, onClose, onLoginSubmit, onSignupSubmit, onForgotPassword }) {
  const [mode, setMode] = useState("login"); // "login" | "signup" | "forgot"
  
  // Login Fields
  const [loginEmailPhone, setLoginEmailPhone] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  
  // Signup Fields
  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupConfirmPassword, setSignupConfirmPassword] = useState("");
  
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

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    const cleanName = signupName.trim();
    const cleanEmail = signupEmail.trim();
    const cleanPassword = signupPassword;
    const cleanConfirm = signupConfirmPassword;

    if (!cleanName || !cleanEmail || !cleanPassword || !cleanConfirm) {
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

    if (cleanPassword !== cleanConfirm) {
      setErrorWord("Passwords do not match.");
      return;
    }

    setErrorWord("");
    setIsLoading(true);
    if (cleanPassword) {
      sessionStorage.setItem("inam_last_auth_password", cleanPassword);
      localStorage.setItem("inam_last_auth_password", cleanPassword);
    }

    try {
      if (onSignupSubmit) {
        const nameParts = cleanName.split(' ');
        const firstName = nameParts[0];
        const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : "Customer";
        await onSignupSubmit(firstName, lastName, cleanEmail, cleanPassword);
      }
      setSuccessMsg("Account Created Successfully");
      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        setSignupName("");
        setSignupEmail("");
        setSignupPassword("");
        setSignupConfirmPassword("");
        setMode("login");
      }, 2000);
    } catch (err) {
      setErrorWord(err.message || "Error creating account.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = forgotEmail.trim();
    if (!cleanEmail) {
      setErrorWord("Please enter your email address.");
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
      setSuccessMsg("Reset Link Dispatched");
      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        setForgotEmail("");
        setMode("login");
      }, 2000);
    } catch (err) {
      setErrorWord(err.message || "Error resetting password.");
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
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-50 bg-stone-955/75 backdrop-blur-md flex items-center justify-center p-4 font-poppins"
          id="login-elite-modal"
        >
          {/* Backdrop close-on-click */}
          <div className="absolute inset-0 cursor-pointer" onClick={onClose} />

          {/* Compact Premium Split Modal Container */}
          <motion.div
            initial={{ scale: 0.96, y: 15, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.96, y: 15, opacity: 0 }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="bg-white border border-stone-200/50 w-full max-w-md md:max-w-2xl rounded-3xl relative z-40 shadow-[0_30px_70px_rgba(28,27,25,0.2)] overflow-hidden flex flex-col md:flex-row min-h-[400px] md:min-h-[430px] max-h-[90vh]"
          >
            {/* Left Column: Brand Image Panel (Desktop only) */}
            <div className="hidden md:flex md:w-1/2 relative overflow-hidden bg-stone-950 select-none">
              <img
                src="https://images.unsplash.com/photo-1593032465175-481ac7f401a0?q=80&w=600&auto=format&fit=crop"
                alt="INAM Luxe Heritage"
                className="absolute inset-0 w-full h-full object-cover opacity-60 scale-100 hover:scale-103 transition-transform duration-[4000ms] ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-900/10 to-stone-950/70" />
              
              <div className="relative z-10 p-9 flex flex-col justify-between h-full w-full text-left">
                {/* Premium Typography Branding */}
                <div className="flex flex-col items-start font-poppins font-medium tracking-tight text-white mb-2 leading-none select-none">
                  <div className="text-4xl md:text-5xl lg:text-6xl tracking-[0.12em] font-black uppercase text-[#C5A880]">
                    INAM
                  </div>
                  <div className="text-lg md:text-xl tracking-[0.35em] font-light text-stone-200 uppercase mt-2.5">
                    CLOTH MENS
                  </div>
                </div>

                <div className="mt-auto">
                  <h4 className="text-[#C5A880] font-poppins text-[9px] font-bold tracking-[0.25em] uppercase mb-2 block">
                    Luxury Menswear Atelier
                  </h4>
                  <p className="text-[11px] font-sans text-stone-300 font-light leading-relaxed max-w-xs">
                    Crafted for the modern gentleman, combining executive heritage weaves with meticulous tailoring standards.
                  </p>
                  <div className="w-10 h-[2px] bg-[#C5A880] mt-3.5" />
                </div>
              </div>
            </div>

            {/* Right Column: Compact Form Panel */}
            <div className="w-full md:w-1/2 p-6 md:p-8 flex flex-col justify-start md:justify-center bg-white relative overflow-y-auto no-scrollbar">
              {/* Close Button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-2 text-stone-400 hover:text-stone-900 rounded-full hover:bg-stone-50 transition-colors cursor-pointer z-20 outline-none"
                aria-label="Close modal"
              >
                <X className="w-4.5 h-4.5" />
              </button>

              <div className="w-full">
                {isLoading ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="w-8 h-8 border-2 border-[#C5A880]/30 border-t-[#C5A880] rounded-full animate-spin mb-3" />
                    <p className="text-[9px] font-poppins text-[#C5A880] tracking-[0.18em] uppercase font-bold">
                      VERIFYING CONNECTION...
                    </p>
                  </div>
                ) : isSuccess ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-8 flex flex-col items-center justify-center font-poppins"
                  >
                    <motion.div
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: [0.6, 1.1, 1], opacity: 1 }}
                      transition={{ duration: 0.5, delay: 0.1 }}
                      className="w-14 h-14 bg-[#C5A880]/10 text-[#C5A880] rounded-full flex items-center justify-center mb-4 border border-[#C5A880]/20"
                    >
                      <Check className="w-6 h-6 stroke-[2.5]" />
                    </motion.div>
                    <h3 className="font-poppins text-xl md:text-2xl font-medium text-stone-955 tracking-tight">
                      {successMsg}
                    </h3>
                    <p className="text-xs text-stone-450 font-sans mt-2.5 max-w-[260px] leading-relaxed">
                      Welcome to INAM Cloth Mens. Synchronizing client portfolio details...
                    </p>
                  </motion.div>
                ) : (
                  <div className="flex flex-col">
                    {/* Header Tabs */}
                    {mode !== "forgot" && (
                      <div className="flex border-b border-stone-100 mb-5 font-poppins">
                        <button
                          type="button"
                          onClick={() => { setMode("login"); setErrorWord(""); }}
                          className={`flex-1 pb-2.5 text-center text-xs md:text-sm font-poppins font-bold tracking-widest uppercase transition-all border-b-2 cursor-pointer outline-none ${
                            mode === "login"
                              ? "border-[#C5A880] text-stone-900 font-bold"
                              : "border-transparent text-stone-400 hover:text-stone-750"
                          }`}
                        >
                          SIGN IN
                        </button>
                        <button
                          type="button"
                          onClick={() => { setMode("signup"); setErrorWord(""); }}
                          className={`flex-1 pb-2.5 text-center text-xs md:text-sm font-poppins font-bold tracking-widest uppercase transition-all border-b-2 cursor-pointer outline-none ${
                            mode === "signup"
                              ? "border-[#C5A880] text-stone-900 font-bold"
                              : "border-transparent text-stone-400 hover:text-stone-750"
                          }`}
                        >
                          SIGN UP
                        </button>
                      </div>
                    )}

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
                            Access your client file, order logs, and tailored unstitched dimensions from anywhere.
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
                                placeholder="e.g. name@domain.com or 03001234567"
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
                            className="mt-6 h-12 md:h-[42px] bg-stone-900 hover:bg-[#C5A880] text-white hover:text-[#1C1B19] text-xs md:text-xs font-poppins font-bold tracking-[0.15em] uppercase rounded-full transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-md hover:shadow-lg active:scale-[0.98] outline-none"
                          >
                            <span>SIGN IN</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>



                          {/* Switch Link */}
                          <div className="mt-6 pt-4 border-t border-stone-100 text-center text-[10px] md:text-xs text-stone-450 font-poppins">
                            <span>Don't have an account? </span>
                            <button
                              type="button"
                              onClick={() => {
                                setErrorWord("");
                                setMode("signup");
                              }}
                              className="text-[#C5A880] hover:text-stone-900 font-bold hover:underline transition-colors outline-none cursor-pointer font-semibold uppercase tracking-wider"
                            >
                              CREATE ACCOUNT
                            </button>
                          </div>
                        </motion.form>
                      )}

                      {mode === "signup" && (
                        <motion.form
                          key="signup"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.2 }}
                          onSubmit={handleSignupSubmit}
                          className="flex flex-col text-left"
                        >
                          <span className="text-[9px] font-poppins tracking-[0.25em] text-[#C5A880] font-black uppercase block mb-1">
                            JOIN THE CLUB
                          </span>
                          <h2 className="font-poppins text-2xl md:text-3xl font-medium text-stone-950 mb-1.5 leading-none">
                            SIGN UP
                          </h2>
                          <p className="text-xs text-stone-450 font-light leading-relaxed mb-4">
                            Join INAM Cloth Mens to save measurement files, shipping records, and curated orders.
                          </p>

                          <div className="flex flex-col gap-3">
                            {/* Name input */}
                            <div className="flex flex-col">
                              <label className="text-[11px] md:text-xs font-poppins font-semibold text-stone-500 tracking-widest mb-1.5 uppercase">
                                FULL NAME
                              </label>
                              <input
                                type="text"
                                required
                                placeholder="Enter full name"
                                value={signupName}
                                onChange={(e) => setSignupName(e.target.value)}
                                className="w-full bg-stone-50/50 text-[14px] md:text-[13px] placeholder:text-[14px] md:placeholder:text-[12px] border border-stone-250 focus:border-[#C5A880] focus:ring-1 focus:ring-[#C5A880]/30 rounded-xl px-4 h-12 md:h-[42px] placeholder-stone-400 focus:outline-none transition-all duration-300 font-sans text-stone-900"
                              />
                            </div>

                            {/* Email input */}
                            <div className="flex flex-col">
                              <label className="text-[11px] md:text-xs font-poppins font-semibold text-stone-500 tracking-widest mb-1.5 uppercase">
                                EMAIL ADDRESS
                              </label>
                              <input
                                type="email"
                                required
                                placeholder="e.g. name@domain.com"
                                value={signupEmail}
                                onChange={(e) => setSignupEmail(e.target.value)}
                                className="w-full bg-stone-50/50 text-[14px] md:text-[13px] placeholder:text-[14px] md:placeholder:text-[12px] border border-stone-250 focus:border-[#C5A880] focus:ring-1 focus:ring-[#C5A880]/30 rounded-xl px-4 h-12 md:h-[42px] placeholder-stone-400 focus:outline-none transition-all duration-300 font-sans text-stone-900"
                              />
                            </div>

                            {/* Password input */}
                            <div className="flex flex-col">
                              <label className="text-[11px] md:text-xs font-poppins font-semibold text-stone-500 tracking-widest mb-1.5 uppercase">
                                PASSWORD
                              </label>
                              <input
                                type="password"
                                required
                                placeholder="Min 8 characters (A-Z, a-z, 0-9, symbol)"
                                value={signupPassword}
                                onChange={(e) => setSignupPassword(e.target.value)}
                                className="w-full bg-stone-50/50 text-[14px] md:text-[13px] placeholder:text-[14px] md:placeholder:text-[12px] border border-stone-250 focus:border-[#C5A880] focus:ring-1 focus:ring-[#C5A880]/30 rounded-xl px-4 h-12 md:h-[42px] placeholder-stone-400 focus:outline-none transition-all duration-300 font-sans text-stone-900"
                              />
                            </div>

                            {/* Confirm Password input */}
                            <div className="flex flex-col">
                              <label className="text-[11px] md:text-xs font-poppins font-semibold text-stone-500 tracking-widest mb-1.5 uppercase">
                                CONFIRM PASSWORD
                              </label>
                              <input
                                type="password"
                                required
                                placeholder="Re-enter password"
                                value={signupConfirmPassword}
                                onChange={(e) => setSignupConfirmPassword(e.target.value)}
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
                            className="mt-5 h-12 md:h-[42px] bg-stone-900 hover:bg-[#C5A880] text-white hover:text-[#1C1B19] text-xs md:text-xs font-poppins font-bold tracking-[0.15em] uppercase rounded-full transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-md hover:shadow-lg active:scale-[0.98] outline-none"
                          >
                            <span>CREATE ACCOUNT</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>



                          {/* Login prompt */}
                          <div className="mt-5 pt-4 border-t border-stone-100 text-center text-[10px] md:text-xs text-stone-450 font-poppins">
                            <span>Already have an account? </span>
                            <button
                              type="button"
                              onClick={() => {
                                setErrorWord("");
                                setMode("login");
                              }}
                              className="text-[#C5A880] hover:text-stone-900 font-bold hover:underline transition-colors outline-none cursor-pointer font-semibold uppercase tracking-wider"
                            >
                              SIGN IN
                            </button>
                          </div>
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
                            className="mt-6 h-12 md:h-[42px] bg-stone-900 hover:bg-[#C5A880] text-white hover:text-[#1C1B19] text-xs md:text-xs font-poppins font-bold tracking-[0.15em] uppercase rounded-full transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-md hover:shadow-lg active:scale-[0.98] outline-none"
                          >
                            <span>DISPATCH RESET LINK</span>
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
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
