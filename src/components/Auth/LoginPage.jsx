import React, { useState, useEffect } from "react";
import { Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "react-hot-toast";

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export default function LoginPage({ onSelectCategory, login }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [emailError, setEmailError] = useState("");

  const hasShopifySession = typeof window !== "undefined" && !!(
    localStorage.getItem("inam_shopify_customer_token") &&
    localStorage.getItem("inam_shopify_customer_token") !== "undefined" &&
    localStorage.getItem("inam_shopify_customer_token") !== "null"
  );

  const isLoggingInRef = React.useRef(false);

  const checkAlreadySignedInAndRedirect = () => {
    if (hasShopifySession && !isLoggingInRef.current && !isLoading) {
      console.log("[Debug - LoginPage] Active session detected before login -> Redirecting immediately to /account");
      const returnUrl = sessionStorage.getItem("inam_return_url");
      if (returnUrl) {
        sessionStorage.removeItem("inam_return_url");
        if (onSelectCategory) onSelectCategory(returnUrl);
      } else {
        if (onSelectCategory) onSelectCategory("account");
        else {
          window.history.pushState(null, "", "/account");
          window.dispatchEvent(new Event("popstate"));
        }
      }
      return true;
    }
    return false;
  };

  useEffect(() => {
    if (hasShopifySession && !isLoggingInRef.current && !isLoading) {
      console.log("[Debug - LoginPage] Redirect execution -> User already authenticated, redirecting to /account");
      const returnUrl = sessionStorage.getItem("inam_return_url");
      if (returnUrl) {
        sessionStorage.removeItem("inam_return_url");
        if (onSelectCategory) onSelectCategory(returnUrl);
      } else {
        if (onSelectCategory) onSelectCategory("account");
        else {
          window.history.pushState(null, "", "/account");
          window.dispatchEvent(new Event("popstate"));
        }
      }
    }
  }, [hasShopifySession, onSelectCategory, isLoading]);

  const handleEmailChange = (e) => {
    const val = e.target.value;
    setEmail(val);
    if (val && !EMAIL_REGEX.test(val)) {
      setEmailError("Please enter a valid email format (e.g. name@example.com)");
    } else {
      setEmailError("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (checkAlreadySignedInAndRedirect()) return;
    const cleanEmail = email.trim();

    if (!cleanEmail || !password) {
      toast.error("Please enter both email and password.");
      return;
    }

    if (!EMAIL_REGEX.test(cleanEmail)) {
      setEmailError("Please enter a valid email format.");
      toast.error("Invalid email address format.");
      return;
    }

    setIsLoading(true);
    isLoggingInRef.current = true;
    try {
      if (password) {
        sessionStorage.setItem("inam_last_auth_password", password);
        localStorage.setItem("inam_last_auth_password", password);
      }
      if (login) {
        await login(cleanEmail, password);
        toast.success("Welcome back! Signed in successfully.");
        const returnUrl = sessionStorage.getItem("inam_return_url");
        if (returnUrl) {
          sessionStorage.removeItem("inam_return_url");
          if (onSelectCategory) onSelectCategory(returnUrl);
        } else {
          if (onSelectCategory) onSelectCategory("account");
          window.history.pushState(null, "", "/account");
          window.dispatchEvent(new Event("popstate"));
        }
      }
    } catch (err) {
      console.error("[Debug - LoginPage] Login error:", err);
      const errMsg = err.errors?.[0]?.message || err.message || "";
      toast.error(errMsg || "Incorrect email or password.");
    } finally {
      setIsLoading(false);
      isLoggingInRef.current = false;
    }
  };

  if (hasShopifySession && !isLoggingInRef.current) {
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
            Sign In
          </h2>
          <p className="mt-2 text-sm text-stone-500 font-sans">
            Enter your email and password to access your account.
          </p>
        </div>

        <form className="mt-8 space-y-5" onSubmit={handleSubmit} noValidate>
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

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700 font-poppins">
                Password
              </label>
              <button
                type="button"
                onClick={() => onSelectCategory("forgot-password")}
                className="text-xs font-semibold text-[#1C1B19] hover:text-[#C5A880] transition-colors underline underline-offset-4 cursor-pointer"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                <Lock className="h-4 w-4" />
              </div>
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-11 py-3 bg-stone-50/50 border border-stone-200 rounded-xl text-sm text-[#1C1B19] placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#C5A880]/40 focus:border-[#C5A880] transition-all duration-200"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-stone-400 hover:text-stone-600 transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-1">
            <label className="flex items-center space-x-2 cursor-pointer text-stone-600 select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-stone-300 text-[#1C1B19] focus:ring-[#C5A880] h-4 w-4 transition duration-150"
              />
              <span>Remember this device</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={isLoading || !!emailError}
            className="w-full py-3.5 px-6 bg-[#1C1B19] text-white rounded-xl font-poppins font-medium text-sm hover:bg-[#2C2B29] active:scale-[0.99] transition-all duration-200 flex items-center justify-center space-x-2 shadow-lg shadow-black/10 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer mt-4"
          >
            <span>{isLoading ? "Authenticating..." : "Sign In"}</span>
            {!isLoading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <div className="pt-6 mt-6 border-t border-stone-100 text-center">
          <p className="text-xs text-stone-500">
            Don't have an account?{" "}
            <button
              type="button"
              onClick={() => onSelectCategory("signup")}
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
