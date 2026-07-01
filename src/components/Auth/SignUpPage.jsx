import React, { useState, useEffect } from "react";
import { Mail, Lock, User, Eye, EyeOff, ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "react-hot-toast";
import { useSignUp, useUser, useAuth } from "@clerk/clerk-react";

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export default function SignUpPage({ onSelectCategory, register, login }) {
  const { signUp, isLoaded, setActive } = useSignUp();
  const { isSignedIn, user } = useUser();
  const { sessionId } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [emailError, setEmailError] = useState("");
  
  // Verification code state required by Clerk
  const [pendingVerification, setPendingVerification] = useState(false);

  const hasClerkSession = isSignedIn || (typeof window !== "undefined" && window.Clerk && (window.Clerk.user || window.Clerk.session));

  useEffect(() => {
    console.log("[Debug - SignUpPage] Redirect execution check -> isLoaded:", isLoaded, "| isSignedIn:", isSignedIn, "| user:", user?.id || window.Clerk?.user?.id, "| sessionId:", sessionId || window.Clerk?.session?.id);
    if (isLoaded && hasClerkSession) {
      console.log("[Debug - SignUpPage] Redirect execution -> User already authenticated, redirecting to /account");
      if (onSelectCategory) onSelectCategory("account");
      else {
        window.history.pushState(null, "", "/account");
        window.dispatchEvent(new Event("popstate"));
      }
    }
  }, [isLoaded, isSignedIn, sessionId, user, hasClerkSession, onSelectCategory]);
  const [code, setCode] = useState("");

  const isGoogleConfigured = true;
  const isFacebookConfigured = true;

  const handleGoogleLogin = () => {
    if (!isLoaded || !signUp) return;
    try {
      const origin = window.location.origin;
      signUp.authenticateWithRedirect({
        strategy: "oauth_google",
        redirectUrl: `${origin}/sso-callback`,
        redirectUrlComplete: `${origin}/account`,
        forceRedirectUrl: `${origin}/account`,
        fallbackRedirectUrl: `${origin}/account`,
      });
    } catch (err) {
      toast.error("Google sign up error: " + (err.message || err));
    }
  };

  const handleFacebookLogin = () => {
    if (!isLoaded || !signUp) return;
    try {
      const origin = window.location.origin;
      signUp.authenticateWithRedirect({
        strategy: "oauth_facebook",
        redirectUrl: `${origin}/sso-callback`,
        redirectUrlComplete: `${origin}/account`,
        forceRedirectUrl: `${origin}/account`,
        fallbackRedirectUrl: `${origin}/account`,
      });
    } catch (err) {
      toast.error("Facebook sign up error: " + (err.message || err));
    }
  };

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
      if (isLoaded && signUp) {
        await signUp.create({
          emailAddress: cleanEmail,
          password: password,
          firstName: firstName,
          lastName: lastName,
        });
        await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
        setPendingVerification(true);
        toast.success("Verification code sent to your email!");
      } else if (register) {
        await register(firstName, lastName, cleanEmail, password);
        toast.success("Account created!");
        if (login) {
          try {
            await login(cleanEmail, password);
            onSelectCategory("account");
            return;
          } catch (loginErr) {}
        }
        onSelectCategory("login");
      }
    } catch (err) {
      console.error("[Debug - SignUpPage] Sign up error:", err);
      const errMsg = err.errors?.[0]?.message || err.message || "";
      const isSessionConflict = 
        errMsg.toLowerCase().includes("session already exists") || 
        errMsg.toLowerCase().includes("already signed in") || 
        errMsg.toLowerCase().includes("already active") ||
        err.errors?.[0]?.code === "session_exists" || 
        err.errors?.[0]?.code === "identifier_already_signed_in" ||
        err.errors?.[0]?.code === "already_signed_in";

      if (isSessionConflict) {
        console.log("[Debug - SignUpPage] Redirect execution -> Session conflict detected (already signed in), redirecting immediately. State:", { isLoaded, isSignedIn, user: user?.id, sessionId });
        if (onSelectCategory) onSelectCategory("account");
        else {
          window.history.pushState(null, "", "/account");
          window.dispatchEvent(new Event("popstate"));
        }
        return;
      }
      toast.error(errMsg || "Failed to create account. Email may already be registered.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCode = async (e) => {
    e.preventDefault();
    if (!code) return;
    setIsLoading(true);
    try {
      const completeSignUp = await signUp.attemptEmailAddressVerification({
        code,
      });
      if (completeSignUp.status === "complete" || completeSignUp.status?.toLowerCase() === "complete") {
        await setActive({ session: completeSignUp.createdSessionId });
        toast.success("Email verified and account created!");
        if (onSelectCategory) onSelectCategory("account");
        else {
          window.history.pushState(null, "", "/account");
          window.dispatchEvent(new Event("popstate"));
        }
      }
    } catch (err) {
      console.error("[Debug - SignUpPage] Verification error:", err);
      const errMsg = err.errors?.[0]?.message || err.message || "";
      const isSessionConflict = 
        errMsg.toLowerCase().includes("session already exists") || 
        errMsg.toLowerCase().includes("already signed in") || 
        errMsg.toLowerCase().includes("already active") ||
        err.errors?.[0]?.code === "session_exists" || 
        err.errors?.[0]?.code === "identifier_already_signed_in" ||
        err.errors?.[0]?.code === "already_signed_in";

      if (isSessionConflict) {
        console.log("[Debug - SignUpPage] Redirect execution -> Session conflict detected during OTP (already signed in), redirecting immediately. State:", { isLoaded, isSignedIn, user: user?.id, sessionId });
        if (onSelectCategory) onSelectCategory("account");
        else {
          window.history.pushState(null, "", "/account");
          window.dispatchEvent(new Event("popstate"));
        }
        return;
      }
      toast.error(errMsg || "Invalid verification code.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoaded && hasClerkSession) {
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
            {pendingVerification ? "Verify Email" : "Create Account"}
          </h2>
          <p className="mt-2 text-sm text-stone-500 font-sans">
            {pendingVerification 
              ? `We sent a 6-digit code to ${email}` 
              : "Register your profile to enjoy personalized tailoring benefits."}
          </p>
        </div>

        {pendingVerification ? (
          <form className="mt-8 space-y-5" onSubmit={handleVerifyCode}>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-1.5 font-poppins">
                Verification Code
              </label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="123456"
                className="w-full px-4 py-3 bg-stone-50/50 border border-stone-200 rounded-xl text-center text-lg tracking-widest font-bold text-[#1C1B19] focus:outline-none focus:ring-2 focus:ring-[#C5A880]/40 focus:border-[#C5A880]"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading || !code}
              className="w-full py-3.5 px-6 bg-[#1C1B19] text-white rounded-xl font-poppins font-medium text-sm hover:bg-[#2C2B29] transition-all flex items-center justify-center space-x-2 shadow-lg disabled:opacity-70 cursor-pointer"
            >
              <span>{isLoading ? "Verifying..." : "Verify & Complete"}</span>
              {!isLoading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>
        ) : (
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
        )}

        {!pendingVerification && (isGoogleConfigured || isFacebookConfigured) && (
          <div className="mt-6 space-y-3 pt-2">
            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-stone-200"></div>
              <span className="flex-shrink mx-4 text-[11px] font-poppins uppercase tracking-wider text-stone-400">Or continue with</span>
              <div className="flex-grow border-t border-stone-200"></div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {isGoogleConfigured && (
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  className="w-full py-3 px-4 bg-white border border-stone-200 hover:border-stone-300 rounded-xl font-poppins font-medium text-xs text-[#1C1B19] flex items-center justify-center gap-2.5 shadow-sm hover:bg-stone-50 transition-all duration-200 cursor-pointer"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.77c-.98.66-2.23 1.06-3.72 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  <span>Google</span>
                </button>
              )}
              {isFacebookConfigured && (
                <button
                  type="button"
                  onClick={handleFacebookLogin}
                  className="w-full py-3 px-4 bg-[#1877F2] hover:bg-[#166FE5] border border-transparent rounded-xl font-poppins font-medium text-xs text-white flex items-center justify-center gap-2.5 shadow-sm transition-all duration-200 cursor-pointer"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                  <span>Facebook</span>
                </button>
              )}
            </div>
          </div>
        )}

        {!pendingVerification && (
          <div className="pt-6 mt-6 border-t border-stone-100 text-center">
            <p className="text-xs text-stone-500">
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => onSelectCategory("login")}
                className="font-bold text-[#1C1B19] hover:text-[#C5A880] underline underline-offset-4 transition-colors cursor-pointer ml-1"
              >
                Sign In
              </button>
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
