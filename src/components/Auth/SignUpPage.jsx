import React, { useState, useEffect } from "react";
import { Mail, Lock, User, Eye, EyeOff, ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "react-hot-toast";

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export default function SignUpPage({ onSelectCategory, register, login }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [emailError, setEmailError] = useState("");

  const hasShopifySession = typeof window !== "undefined" && !!(
    localStorage.getItem("inam_shopify_customer_token") &&
    localStorage.getItem("inam_shopify_customer_token") !== "undefined" &&
    localStorage.getItem("inam_shopify_customer_token") !== "null"
  );

  useEffect(() => {
    if (hasShopifySession) {
      console.log("[Debug - SignUpPage] Redirect execution -> User already authenticated, redirecting to /account");
      if (onSelectCategory) onSelectCategory("account");
      else {
        window.history.pushState(null, "", "/account");
        window.dispatchEvent(new Event("popstate"));
      }
    }
  }, [hasShopifySession, onSelectCategory]);

  const handleEmailChange = (e) => {
    const val = e.target.value;
    setEmail(val);
    if (val && !EMAIL_REGEX.test(val)) {
      setEmailError("Please enter a valid email address format");
    } else {
      setEmailError("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanName = fullName.trim();
    const cleanEmail = email.trim();

    if (!cleanName || !cleanEmail || !password || !confirmPassword) {
      toast.error("Please fill in all required fields.");
      return;
    }

    if (!EMAIL_REGEX.test(cleanEmail)) {
      setEmailError("Please enter a valid email address format.");
      toast.error("Invalid email address format.");
      return;
    }

    if (password.length < 8) {
      toast.error("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    const nameParts = cleanName.split(" ");
    const firstName = nameParts[0];
    const lastName = nameParts.length > 1 ? nameParts.slice(1).join(" ") : "-";

    setIsLoading(true);
    try {
      if (password) {
        sessionStorage.setItem("inam_last_auth_password", password);
        localStorage.setItem("inam_last_auth_password", password);
      }
      if (register) {
        await register(firstName, lastName, cleanEmail, password);
        toast.success("Account created!");
        if (login) {
          try {
            await login(cleanEmail, password);
            if (onSelectCategory) onSelectCategory("account");
            return;
          } catch (loginErr) {}
        }
        if (onSelectCategory) onSelectCategory("login");
      }
    } catch (err) {
      console.error("[Debug - SignUpPage] Sign up error:", err);
      const errMsg = err.errors?.[0]?.message || err.message || "";
      toast.error(errMsg || "Failed to create account. Email may already be registered.");
    } finally {
      setIsLoading(false);
    }
  };

  if (hasShopifySession) {
    return (
      <div className="min-h-[85vh] flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 bg-[#FAFAFA]">
        <div className="max-w-md w-full bg-white p-10 rounded-2xl shadow-[0_15px_50px_rgba(0,0,0,0.06)] border border-stone-100 text-center flex flex-col items-center">
          <div className="w-12 h-12 rounded-full border-2 border-[#C5A880] border-t-transparent animate-spin mb-4"></div>
          <h3 className="font-poppins text-lg font-bold text-[#1C1B19]">Redirecting to your account...</h3>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 bg-[#FAFAFA]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-md w-full bg-white p-8 sm:p-10 rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.04)] border border-stone-100"
      >
        <div className="text-center">
          <h2 className="font-poppins text-2xl sm:text-3xl font-bold text-[#1C1B19] tracking-tight">
            Create Account
          </h2>
          <p className="mt-2 text-sm text-stone-500 font-sans">
            Register your profile to enjoy personalized tailoring benefits.
          </p>
        </div>

        <form className="mt-8 space-y-4" onSubmit={handleSubmit} noValidate>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-1.5 font-poppins">
              Full Name
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                <User className="h-4 w-4" />
              </div>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Inam Khan"
                className="w-full pl-10 pr-4 py-3 bg-stone-50/50 border border-stone-200 rounded-xl text-sm text-[#1C1B19] placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#C5A880]/40 focus:border-[#C5A880] transition-all duration-200"
              />
            </div>
          </div>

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
                onChange={handleEmailChange}
                placeholder="name@example.com"
                className={`w-full pl-10 pr-4 py-3 bg-stone-50/50 border rounded-xl text-sm text-[#1C1B19] placeholder-stone-400 focus:outline-none focus:ring-2 transition-all duration-200 ${
                  emailError 
                    ? "border-red-400 focus:ring-red-200 focus:border-red-500 bg-red-50/20" 
                    : "border-stone-200 focus:ring-[#C5A880]/40 focus:border-[#C5A880]"
                }`}
              />
            </div>
            {emailError && (
              <p className="mt-1.5 text-[11px] font-sans text-red-500 flex items-center gap-1">
                <span>⚠</span> {emailError}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-1.5 font-poppins">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 8 chars"
                  className="w-full pl-10 pr-9 py-3 bg-stone-50/50 border border-stone-200 rounded-xl text-sm text-[#1C1B19] placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#C5A880]/40 focus:border-[#C5A880] transition-all duration-200"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-stone-400 hover:text-stone-600 transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-1.5 font-poppins">
                Confirm Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat"
                  className="w-full pl-10 pr-4 py-3 bg-stone-50/50 border border-stone-200 rounded-xl text-sm text-[#1C1B19] placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#C5A880]/40 focus:border-[#C5A880] transition-all duration-200"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading || !!emailError}
            className="w-full py-3.5 px-6 bg-[#1C1B19] text-white rounded-xl font-poppins font-medium text-sm hover:bg-[#2C2B29] active:scale-[0.99] transition-all duration-200 flex items-center justify-center space-x-2 shadow-lg shadow-black/10 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer mt-6"
          >
            <span>{isLoading ? "Creating Account..." : "Create Account"}</span>
            {!isLoading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <div className="pt-6 mt-6 border-t border-stone-100 text-center">
          <p className="text-xs text-stone-500">
            Already have an account?{" "}
            <button
              type="button"
              onClick={() => onSelectCategory("login")}
              className="font-bold text-[#1C1B19] hover:text-[#C5A880] underline underline-offset-4 transition-colors cursor-pointer ml-1"
            >
              Sign Up
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
