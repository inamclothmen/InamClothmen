import React, { useState } from "react";
import { Mail, ArrowLeft, CheckCircle, ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "react-hot-toast";

export default function ForgotPasswordPage({ onSelectCategory, forgotPassword }) {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error("Please enter your registered email address.");
      return;
    }

    setIsLoading(true);
    try {
      if (forgotPassword) {
        await forgotPassword(email.trim());
      }
      setIsSent(true);
      toast.success("Password recovery email sent.");
    } catch (err) {
      toast.error(err.message || "Failed to send recovery email. Please check your address.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 bg-[#FAFAFA]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-md w-full bg-white p-8 sm:p-10 rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.04)] border border-stone-100"
      >
        <button
          type="button"
          onClick={() => onSelectCategory("login")}
          className="inline-flex items-center text-xs font-semibold uppercase tracking-wider text-stone-500 hover:text-[#C5A880] transition-colors mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 mr-1.5" />
          Back to Sign In
        </button>

        {!isSent ? (
          <>
            <div className="text-center">
              <h2 className="font-poppins text-2xl sm:text-3xl font-bold text-[#1C1B19] tracking-tight">
                Reset Password
              </h2>
              <p className="mt-2 text-sm text-stone-500 font-sans">
                Enter the email associated with your account and we'll send recovery instructions.
              </p>
            </div>

            <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-1.5 font-poppins">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                    <Mail className="h-4 w-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full pl-10 pr-4 py-3 bg-stone-50/50 border border-stone-200 rounded-xl text-sm text-[#1C1B19] placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#C5A880]/40 focus:border-[#C5A880] transition-all duration-200"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 px-6 bg-[#1C1B19] text-white rounded-xl font-poppins font-medium text-sm hover:bg-[#2C2B29] active:scale-[0.99] transition-all duration-200 flex items-center justify-center space-x-2 shadow-lg shadow-black/10 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
              >
                <span>{isLoading ? "Sending Instructions..." : "Send Recovery Link"}</span>
                {!isLoading && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>
          </>
        ) : (
          <div className="text-center py-6 space-y-6">
            <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto text-emerald-600">
              <CheckCircle className="w-8 h-8" />
            </div>
            <div>
              <h3 className="font-poppins text-xl font-bold text-[#1C1B19]">
                Check Your Inbox
              </h3>
              <p className="mt-2 text-sm text-stone-500 font-sans">
                We sent password reset instructions to <span className="font-semibold text-stone-800">{email}</span>. Please follow the link in the email.
              </p>
            </div>
            <div className="pt-4 border-t border-stone-100">
              <button
                type="button"
                onClick={() => onSelectCategory("login")}
                className="w-full py-3 px-6 bg-[#1C1B19] text-white rounded-xl font-poppins font-medium text-sm hover:bg-[#2C2B29] transition-all duration-200 cursor-pointer"
              >
                Return to Sign In
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
