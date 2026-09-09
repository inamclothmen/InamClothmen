import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, ArrowLeft } from "lucide-react";
import InamLogo from "../InamLogo";
import { saveKwikPassSession } from "../../services/kwikpass";

export default function KwikPassModal({ isOpen, onClose, onLoginSuccess }) {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [step, setStep] = useState("phone"); // "phone" | "otp"
  const [otp, setOtp] = useState(["", "", "", ""]);
  const [notifyOffers, setNotifyOffers] = useState(true);
  const [showDetails, setShowDetails] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resendTimer, setResendTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const otpInputsRef = useRef([]);

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setPhoneNumber("");
      setStep("phone");
      setOtp(["", "", "", ""]);
      setErrorMsg("");
      setIsSubmitting(false);
      setShowDetails(false);
      setResendTimer(30);
      setCanResend(false);
    }
  }, [isOpen]);

  // Resend OTP countdown timer
  useEffect(() => {
    if (step !== "otp" || !isOpen) return;
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer((t) => t - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [step, resendTimer, isOpen]);

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Handle Phone Submit
  const handlePhoneSubmit = (e) => {
    e?.preventDefault();
    const cleanPhone = phoneNumber.trim().replace(/\D/g, "");
    if (cleanPhone.length !== 10) {
      setErrorMsg("Please enter a valid 10-digit mobile number");
      return;
    }
    setErrorMsg("");
    setIsSubmitting(true);

    // Simulate fast KwikPass OTP dispatch
    setTimeout(() => {
      setIsSubmitting(false);
      setStep("otp");
      setResendTimer(30);
      setCanResend(false);
      setTimeout(() => {
        otpInputsRef.current[0]?.focus();
      }, 100);
    }, 400);
  };

  // Handle OTP digit change
  const handleOtpChange = (index, value) => {
    const val = value.replace(/\D/g, "").slice(-1);
    const newOtp = [...otp];
    newOtp[index] = val;
    setOtp(newOtp);
    setErrorMsg("");

    // Auto advance focus to next input
    if (val && index < 3) {
      otpInputsRef.current[index + 1]?.focus();
    }

    // Auto verify when all 4 digits entered
    if (val && index === 3 && newOtp.every((digit) => digit !== "")) {
      verifyOtp(newOtp.join(""));
    }
  };

  // Handle Backspace in OTP
  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpInputsRef.current[index - 1]?.focus();
    }
  };

  // Handle OTP paste
  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 4);
    if (!pasted) return;
    const newOtp = [...otp];
    for (let i = 0; i < pasted.length; i++) {
      newOtp[i] = pasted[i];
    }
    setOtp(newOtp);
    if (pasted.length === 4) {
      verifyOtp(pasted);
    } else {
      otpInputsRef.current[Math.min(pasted.length, 3)]?.focus();
    }
  };

  // Verify OTP and complete login
  const verifyOtp = (code) => {
    setIsSubmitting(true);
    setErrorMsg("");

    setTimeout(() => {
      const cleanPhone = phoneNumber.trim().replace(/\D/g, "");
      const customerData = {
        phone: cleanPhone,
        firstName: `Customer (+91 ${cleanPhone.slice(-4)})`,
        name: `Customer (+91 ${cleanPhone.slice(-4)})`,
        token: `kp_token_${Date.now()}_${cleanPhone}`,
        isKwikPass: true,
      };

      const customer = saveKwikPassSession(customerData);
      setIsSubmitting(false);

      if (typeof onLoginSuccess === "function") {
        onLoginSuccess(customer || customerData);
      }
      onClose();
    }, 450);
  };

  const handleResendOtp = () => {
    if (!canResend) return;
    setCanResend(false);
    setResendTimer(30);
    setOtp(["", "", "", ""]);
    setErrorMsg("");
    otpInputsRef.current[0]?.focus();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-poppins">
        {/* Backdrop click to close */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0"
          onClick={onClose}
        />

        {/* Modal Dialog Card (Exact aspect ratio & design from Image 2) */}
        <motion.div
          initial={{ scale: 0.96, opacity: 0, y: 12 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.96, opacity: 0, y: 12 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="relative w-full max-w-[690px] bg-white rounded-3xl shadow-2xl p-6 sm:p-9 md:p-10 z-10 border border-stone-200/80 select-none"
        >
          {/* Top Right Close Button */}
          <button
            onClick={onClose}
            className="absolute top-5 right-5 sm:top-6 sm:right-6 text-stone-700 hover:text-black transition-colors p-1 cursor-pointer z-20"
            aria-label="Close"
          >
            <X className="w-5 h-5 stroke-[2.2]" />
          </button>

          {/* 2-Column Split Layout */}
          <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-6 md:gap-8">
            {/* Left Column: Logo inside Camera/Viewfinder Brackets */}
            <div className="md:col-span-5 flex flex-col items-center justify-center py-2 sm:py-6">
              <div className="relative flex items-center justify-center p-6 sm:p-8">
                {/* Left Viewfinder Bracket */}
                <div className="absolute left-0 top-0 bottom-0 w-3.5 sm:w-4 border-l-2 border-t-2 border-b-2 border-[#C5A880] rounded-l-xs pointer-events-none" />

                {/* INAM Official Logo */}
                <div className="px-4 sm:px-5 py-2 flex flex-col items-center justify-center">
                  <InamLogo
                    className="w-[140px] h-[65px] sm:w-[155px] sm:h-[72px]"
                    showBorder={false}
                    variant="light"
                  />
                </div>

                {/* Right Viewfinder Bracket */}
                <div className="absolute right-0 top-0 bottom-0 w-3.5 sm:w-4 border-r-2 border-t-2 border-b-2 border-[#C5A880] rounded-r-xs pointer-events-none" />
              </div>
            </div>

            {/* Right Column: Form (Phone or OTP Step) */}
            <div className="md:col-span-7 flex flex-col justify-center">
              {step === "phone" ? (
                <form onSubmit={handlePhoneSubmit} className="flex flex-col">
                  {/* Phone Input Row */}
                  <div className="flex items-center gap-2 mb-3">
                    {/* Country Code Pill */}
                    <div className="px-3.5 py-2.5 bg-white border border-stone-300 rounded-lg text-sm font-medium text-stone-800 shrink-0">
                      +91
                    </div>

                    {/* Mobile Input */}
                    <input
                      type="tel"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={10}
                      autoFocus
                      value={phoneNumber}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, "").slice(0, 10);
                        setPhoneNumber(val);
                        if (errorMsg) setErrorMsg("");
                      }}
                      placeholder="Enter Mobile Number"
                      className="flex-1 min-w-0 px-4 py-2.5 bg-white border border-stone-300 rounded-lg text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-stone-500 font-sans transition-colors"
                    />
                  </div>

                  {errorMsg && (
                    <p className="text-xs text-red-500 mb-2 font-medium">
                      {errorMsg}
                    </p>
                  )}

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={phoneNumber.length < 10 || isSubmitting}
                    className="w-full py-3 bg-black hover:bg-neutral-800 disabled:bg-stone-300 disabled:cursor-not-allowed text-white font-semibold text-sm rounded-lg transition-colors cursor-pointer mb-3 mt-1 text-center"
                  >
                    {isSubmitting ? "Sending OTP..." : "Submit"}
                  </button>

                  {/* Notify Checkbox & Read Details */}
                  <div className="flex items-center justify-between text-xs text-stone-600 mb-6">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={notifyOffers}
                        onChange={(e) => setNotifyOffers(e.target.checked)}
                        className="w-3.5 h-3.5 rounded border-stone-300 text-black focus:ring-0 cursor-pointer accent-black"
                      />
                      <span className="text-stone-600 text-[11px] sm:text-xs">
                        Notify me with offers &amp; updates
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowDetails(!showDetails)}
                      className="text-[#64748B] hover:text-stone-900 text-[11px] sm:text-xs underline cursor-pointer ml-2 shrink-0"
                    >
                      Read details
                    </button>
                  </div>

                  {/* Read details expanded card */}
                  {showDetails && (
                    <div className="mb-4 p-3 bg-stone-50 border border-stone-200 rounded-lg text-[11px] text-stone-600 leading-relaxed animate-fadeIn">
                      By continuing, you agree to receive order status, delivery notifications, and promotional updates via SMS and WhatsApp. You can opt-out at any time.
                    </div>
                  )}

                  {/* Powered by KwikPass Footer */}
                  <div className="flex items-center justify-center md:justify-end gap-1 text-[11px] text-stone-400 font-sans pt-1">
                    <span>Powered by</span>
                    <span className="font-bold text-stone-800 flex items-center tracking-tight">
                      Kwik
                      <span className="text-amber-500 mx-0.5 text-xs">⚡</span>
                      Pass
                    </span>
                  </div>
                </form>
              ) : (
                /* Step 2: OTP Verification */
                <div className="flex flex-col animate-fadeIn">
                  {/* Back to change phone */}
                  <button
                    type="button"
                    onClick={() => {
                      setStep("phone");
                      setErrorMsg("");
                    }}
                    className="flex items-center gap-1.5 text-xs text-stone-500 hover:text-stone-900 mb-3 cursor-pointer self-start"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Change number</span>
                  </button>

                  <h3 className="font-poppins text-base font-bold text-stone-900 mb-1">
                    Verify with OTP
                  </h3>
                  <p className="text-xs text-stone-500 mb-4 font-sans">
                    Sent to{" "}
                    <span className="font-semibold text-stone-800">
                      +91 {phoneNumber}
                    </span>
                  </p>

                  {/* 4 Digit OTP Inputs */}
                  <div
                    className="flex items-center gap-2.5 sm:gap-3 mb-4 justify-center sm:justify-start"
                    onPaste={handleOtpPaste}
                  >
                    {otp.map((digit, idx) => (
                      <input
                        key={idx}
                        ref={(el) => (otpInputsRef.current[idx] = el)}
                        type="tel"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(idx, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                        className="w-11 h-12 sm:w-12 sm:h-12 text-center text-lg font-bold bg-stone-50 border border-stone-300 rounded-lg text-stone-900 focus:outline-none focus:bg-white focus:border-black transition-all"
                      />
                    ))}
                  </div>

                  {errorMsg && (
                    <p className="text-xs text-red-500 mb-2 font-medium">
                      {errorMsg}
                    </p>
                  )}

                  {/* Verify & Login Button */}
                  <button
                    type="button"
                    onClick={() => verifyOtp(otp.join(""))}
                    disabled={otp.some((d) => d === "") || isSubmitting}
                    className="w-full py-3 bg-black hover:bg-neutral-800 disabled:bg-stone-300 disabled:cursor-not-allowed text-white font-semibold text-sm rounded-lg transition-colors cursor-pointer mb-3 text-center"
                  >
                    {isSubmitting ? "Verifying..." : "Verify & Login"}
                  </button>

                  {/* Resend OTP */}
                  <div className="flex items-center justify-between text-xs text-stone-500 mb-5">
                    {canResend ? (
                      <button
                        type="button"
                        onClick={handleResendOtp}
                        className="text-black font-semibold hover:underline cursor-pointer"
                      >
                        Resend OTP
                      </button>
                    ) : (
                      <span>Resend OTP in {resendTimer}s</span>
                    )}
                    <span className="text-stone-400 text-[11px]">Via SMS / WhatsApp</span>
                  </div>

                  {/* Powered by KwikPass */}
                  <div className="flex items-center justify-center md:justify-end gap-1 text-[11px] text-stone-400 font-sans pt-1">
                    <span>Powered by</span>
                    <span className="font-bold text-stone-800 flex items-center tracking-tight">
                      Kwik
                      <span className="text-amber-500 mx-0.5 text-xs">⚡</span>
                      Pass
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
