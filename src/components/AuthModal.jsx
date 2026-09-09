import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Check, Loader2, ShieldCheck, Sparkles } from "lucide-react";
import { toast } from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { authService } from "../services/authService";

export default function AuthModal({ isOpen, onClose, onLoginSuccess }) {
  const auth = useAuth();
  const [step, setStep] = useState(1); // 1: Phone, 2: OTP, 3: Success
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState(["", "", "", ""]);
  const [timer, setTimer] = useState(30);
  const [loading, setLoading] = useState(false);

  const otpInputRefs = [useRef(null), useRef(null), useRef(null), useRef(null)];

  useEffect(() => {
    let interval = null;
    if (step === 2 && timer > 0) {
      interval = setInterval(() => setTimer((t) => t - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [step, timer]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      setStep(1);
      setPhone("");
      setOtp(["", "", "", ""]);
      setTimer(30);
      setLoading(false);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const handlePhoneSubmit = async (e) => {
    e?.preventDefault();
    const cleanPhone = phone.replace(/\D/g, "").slice(-10);
    if (cleanPhone.length < 10) {
      toast.error("Please enter a valid 10-digit mobile number");
      return;
    }
    setLoading(true);
    if (typeof window !== "undefined") {
      window.merchantInfo = window.merchantInfo || {};
      window.merchantInfo.customer = { phone: `+91${cleanPhone}` };
    }
    try {
      const res = await authService.sendKwikPassOtp(cleanPhone);
      setLoading(false);
      if (res.success || res.status === 200) {
        setStep(2);
        setTimer(30);
        toast.success(`OTP sent to +91 ${cleanPhone}`);
        setTimeout(() => {
          otpInputRefs[0].current?.focus();
        }, 100);
      } else {
        toast.error(res.message || "Failed to send OTP.");
      }
    } catch (err) {
      setLoading(false);
      toast.error("Could not send OTP. Please try again.");
    }
  };

  const handleOtpChange = (index, value) => {
    const cleanValue = value.replace(/\D/g, "");
    if (!cleanValue && value !== "") return;
    const newOtp = [...otp];
    newOtp[index] = cleanValue.slice(-1);
    setOtp(newOtp);
    if (cleanValue && index < 3) {
      otpInputRefs[index + 1].current?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpInputRefs[index - 1].current?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 4);
    if (!pasted) return;
    const newOtp = ["", "", "", ""];
    for (let i = 0; i < pasted.length; i++) {
      newOtp[i] = pasted[i];
    }
    setOtp(newOtp);
    if (pasted.length === 4) {
      otpInputRefs[3].current?.focus();
    }
  };

  const handleOtpVerify = async (e) => {
    e?.preventDefault();
    const enteredOtp = otp.join("");
    if (enteredOtp.length < 4) {
      toast.error("Please enter the complete 4-digit OTP");
      return;
    }
    setLoading(true);
    const cleanPhone = phone.replace(/\D/g, "").slice(-10);
    try {
      const res = await authService.verifyKwikPassOtp(cleanPhone, enteredOtp);
      setLoading(false);
      if (res.success) {
        auth.loginWithKwikPass?.(res);
        setStep(3);
        toast.success("Mobile OTP Verified Successfully!");
        setTimeout(() => {
          if (onLoginSuccess) onLoginSuccess(res);
          onClose();
        }, 1200);
      } else {
        toast.error(res.error || "Invalid OTP. Please try again.");
      }
    } catch (err) {
      setLoading(false);
      toast.error("Verification failed. Please try again.");
    }
  };

  const handleResendOtp = async () => {
    if (timer > 0) return;
    const cleanPhone = phone.replace(/\D/g, "").slice(-10);
    setLoading(true);
    try {
      const res = await authService.sendKwikPassOtp(cleanPhone);
      setLoading(false);
      if (res.success || res.status === 200) {
        setOtp(["", "", "", ""]);
        setTimer(30);
        toast.success("New OTP code sent!");
        otpInputRefs[0].current?.focus();
      }
    } catch {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 font-poppins">
          {/* Dark Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#111111]/75 backdrop-blur-xs cursor-pointer"
          />

          {/* Modal Container: Luxury Inam Cloth Aesthetic */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 10 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="relative z-10 w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-stone-200"
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              aria-label="Close modal"
              className="absolute top-4 right-4 p-2 text-stone-400 hover:text-stone-900 rounded-full hover:bg-stone-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Step 1: Phone Input */}
            {step === 1 && (
              <form onSubmit={handlePhoneSubmit} className="space-y-5">
                <div className="text-center pt-2">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#FAF7F2] border border-[#C5A880]/30 mb-3">
                    <ShieldCheck className="w-6 h-6 text-[#C5A880]" />
                  </div>
                  <h3 className="text-2xl font-serif font-bold text-stone-900 tracking-tight">
                    Inam Cloth Login
                  </h3>
                  <p className="text-xs text-stone-500 font-sans mt-1">
                    Enter your 10-digit mobile number to proceed
                  </p>
                </div>

                <div className="flex border border-stone-300 rounded-2xl overflow-hidden focus-within:border-[#C5A880] focus-within:ring-2 focus-within:ring-[#C5A880]/20 transition-all bg-stone-50/50">
                  <span className="px-4 py-3.5 text-sm font-bold bg-stone-100 text-stone-700 border-r border-stone-200 select-none flex items-center">
                    +91
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    autoFocus
                    placeholder="Enter Mobile Number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                    className="w-full px-4 py-3.5 text-sm font-medium text-stone-900 placeholder:text-stone-400 focus:outline-none bg-transparent"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || phone.length < 10}
                  className="w-full py-3.5 rounded-2xl bg-[#1C1B19] hover:bg-[#C5A880] hover:text-[#1C1B19] text-white font-bold text-xs uppercase tracking-widest transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-md flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    "Continue with OTP"
                  )}
                </button>

                <div className="text-center text-[11px] text-stone-400 font-sans tracking-wide pt-1">
                  ⚡ Powered by GoKwik KwikPass
                </div>
              </form>
            )}

            {/* Step 2: 4-digit OTP */}
            {step === 2 && (
              <form onSubmit={handleOtpVerify} className="space-y-5">
                <div className="text-center pt-2">
                  <h3 className="text-xl font-serif font-bold text-stone-900 tracking-tight">
                    Verify OTP
                  </h3>
                  <p className="text-xs text-stone-500 font-sans mt-1">
                    Code sent to <span className="font-semibold text-stone-900">+91 {phone}</span>
                  </p>
                </div>

                <div className="flex justify-center gap-3 pt-2" onPaste={handleOtpPaste}>
                  {otp.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={otpInputRefs[idx]}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      className="w-12 h-14 text-center text-xl font-bold border border-stone-300 rounded-xl focus:border-[#C5A880] focus:ring-2 focus:ring-[#C5A880]/20 focus:outline-none bg-stone-50/50 text-stone-900 transition-all"
                    />
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={loading || otp.join("").length < 4}
                  className="w-full py-3.5 rounded-2xl bg-[#1C1B19] hover:bg-[#C5A880] hover:text-[#1C1B19] text-white font-bold text-xs uppercase tracking-widest transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-md flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    "Verify & Login"
                  )}
                </button>

                <div className="flex justify-between items-center text-xs text-stone-500 font-sans pt-1">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="hover:text-stone-900 underline underline-offset-4 cursor-pointer"
                  >
                    Change Number
                  </button>
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={timer > 0}
                    className={`cursor-pointer transition-colors ${
                      timer === 0
                        ? "text-[#C5A880] font-bold hover:underline"
                        : "text-stone-400 cursor-not-allowed"
                    }`}
                  >
                    {timer > 0 ? `Resend in ${timer}s` : "Resend OTP"}
                  </button>
                </div>

                <div className="text-center text-[11px] text-stone-400 font-sans tracking-wide">
                  ⚡ Powered by GoKwik KwikPass
                </div>
              </form>
            )}

            {/* Step 3: Verified Success Animation */}
            {step === 3 && (
              <div className="text-center py-8 space-y-4">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  className="w-14 h-14 bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-full flex items-center justify-center mx-auto shadow-inner"
                >
                  <Check className="w-7 h-7 stroke-[2.5]" />
                </motion.div>
                <div>
                  <h4 className="text-lg font-serif font-bold text-stone-900">
                    Logged in Successfully
                  </h4>
                  <p className="text-xs text-stone-500 font-sans mt-1">
                    Welcome back to Inam Cloth
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
