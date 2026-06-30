import React, { useState, useEffect } from "react";
import { Mail, Lock, Eye, EyeOff, ArrowRight, ShieldCheck, RefreshCw } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "react-hot-toast";
import { useSignIn, useUser, useAuth } from "@clerk/clerk-react";

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export default function LoginPage({ onSelectCategory, login }) {
  const { signIn, isLoaded, setActive } = useSignIn();
  const { isSignedIn, user } = useUser();
  const { sessionId, isSignedIn: authSignedIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [emailError, setEmailError] = useState("");

  const [needsSecondFactor, setNeedsSecondFactor] = useState(false);
  const [secondFactorCode, setSecondFactorCode] = useState("");
  const [secondFactorEmailId, setSecondFactorEmailId] = useState(null);
  const [safeEmailIdentifier, setSafeEmailIdentifier] = useState("");
  const [isVerifyingCode, setIsVerifyingCode] = useState(false);

  const hasClerkSession = isSignedIn || authSignedIn || (typeof window !== "undefined" && window.Clerk && (window.Clerk.user || window.Clerk.session));

  const waitForShopifySync = async () => {
    const startTime = Date.now();
    while (Date.now() - startTime < 4500) {
      if (
        window.shopifySyncCompleted ||
        localStorage.getItem("shopify_sync_completed") === "true" ||
        localStorage.getItem("shopify_customer_id") ||
        localStorage.getItem("inam_shopify_customer_token")
      ) {
        break;
      }
      await new Promise(r => setTimeout(r, 150));
    }
  };

  const checkAlreadySignedInAndRedirect = () => {
    if (hasClerkSession) {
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
    console.log("[Debug - LoginPage] Redirect execution check -> isLoaded:", isLoaded, "| isSignedIn:", isSignedIn, "| user:", user?.id || window.Clerk?.user?.id, "| sessionId:", sessionId || window.Clerk?.session?.id);
    if (isLoaded && hasClerkSession) {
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
  }, [isLoaded, isSignedIn, sessionId, user, hasClerkSession, onSelectCategory]);

  const isGoogleConfigured = true;
  const isFacebookConfigured = true;

  const handleGoogleLogin = () => {
    if (checkAlreadySignedInAndRedirect()) return;
    if (!isLoaded || !signIn) return;
    try {
      signIn.authenticateWithRedirect({
        strategy: "oauth_google",
        redirectUrl: "/sso-callback",
        redirectUrlComplete: "/sso-callback"
      });
    } catch (err) {
      toast.error("Google login error: " + (err.message || err));
    }
  };

  const handleFacebookLogin = () => {
    if (checkAlreadySignedInAndRedirect()) return;
    if (!isLoaded || !signIn) return;
    try {
      signIn.authenticateWithRedirect({
        strategy: "oauth_facebook",
        redirectUrl: "/sso-callback",
        redirectUrlComplete: "/sso-callback"
      });
    } catch (err) {
      toast.error("Facebook login error: " + (err.message || err));
    }
  };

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
    try {
      if (password) {
        sessionStorage.setItem("inam_last_auth_password", password);
        localStorage.setItem("inam_last_auth_password", password);
      }
      if (isLoaded && signIn) {
        console.log("[Debug - LoginPage] Attempting signIn.create with identifier:", cleanEmail);
        const result = await signIn.create({
          identifier: cleanEmail,
          password: password,
        });
        console.log("FULL SIGNIN RESPONSE", result);
        console.log("STATUS", result.status);
        console.log("SUPPORTED FACTORS", result.supportedSecondFactors);
        console.log("FIRST FACTOR", result.firstFactorVerification);
        console.log("SECOND FACTOR", result.secondFactorVerification);

        if (result.status === "COMPLETE") {
          console.log("[Debug - LoginPage] Executing setActive with createdSessionId:", result.createdSessionId);
          await setActive({ session: result.createdSessionId });
          console.log("[Debug - LoginPage] setActive executed successfully. window.Clerk session:", window.Clerk?.session?.id);
        } else if (result.status === "needs_second_factor") {
          console.warn("[Debug - LoginPage] Second factor required. Supported factors:", result.supportedSecondFactors);
          const emailCodeFactor = result.supportedSecondFactors?.find(
            (factor) => factor.strategy === "email_code"
          );
          if (emailCodeFactor) {
            console.log("[Debug - LoginPage] Initiating prepareSecondFactor for email_code:", emailCodeFactor.emailAddressId);
            await signIn.prepareSecondFactor({
              strategy: "email_code",
              emailAddressId: emailCodeFactor.emailAddressId,
            });
            setSecondFactorEmailId(emailCodeFactor.emailAddressId);
            setSafeEmailIdentifier(emailCodeFactor.safeIdentifier || cleanEmail);
            setNeedsSecondFactor(true);
            toast.success("Verification code sent to your email.");
            setIsLoading(false);
            return;
          } else {
            toast.error("Second factor required but email verification code is not supported.");
            setIsLoading(false);
            return;
          }
        } else {
          console.warn("[Debug - LoginPage] signIn.create status not COMPLETE:", result.status);
          toast.error(`Sign in incomplete. Status: ${result.status}`);
          setIsLoading(false);
          return;
        }
      } else if (login) {
        await login(cleanEmail, password);
      }
      toast.success("Welcome back! Signed in successfully.");
      console.log("[Debug - LoginPage] Waiting for Shopify sync completion...");
      await waitForShopifySync();

      const returnUrl = sessionStorage.getItem("inam_return_url");
      if (returnUrl) {
        sessionStorage.removeItem("inam_return_url");
        onSelectCategory(returnUrl);
      } else {
        onSelectCategory("account");
      }
    } catch (err) {
      console.error("[Debug - LoginPage] Login error:", err);
      const errMsg = err.errors?.[0]?.message || err.message || "";
      const isSessionConflict = 
        errMsg.toLowerCase().includes("session already exists") || 
        errMsg.toLowerCase().includes("already signed in") || 
        errMsg.toLowerCase().includes("already active") ||
        err.errors?.[0]?.code === "session_exists" || 
        err.errors?.[0]?.code === "identifier_already_signed_in" ||
        err.errors?.[0]?.code === "already_signed_in";

      if (isSessionConflict) {
        console.log("[Debug - LoginPage] Redirect execution -> Session conflict detected (already signed in), waiting for sync and redirecting immediately. State:", { isLoaded, isSignedIn, user: user?.id, sessionId });
        await waitForShopifySync();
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
        return;
      }
      toast.error(errMsg || "Incorrect email or password.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifySecondFactor = async (e) => {
    e.preventDefault();
    if (!secondFactorCode || secondFactorCode.trim().length < 4) {
      toast.error("Please enter the verification code sent to your email.");
      return;
    }
    setIsVerifyingCode(true);
    try {
      console.log("[Debug - LoginPage] Attempting second factor verification with code:", secondFactorCode.trim());
      const verifyResult = await signIn.attemptSecondFactor({
        strategy: "email_code",
        code: secondFactorCode.trim(),
      });
      console.log("[Debug - LoginPage] attemptSecondFactor response:", verifyResult);

      if (verifyResult.status === "COMPLETE") {
        await setActive({ session: verifyResult.createdSessionId });
        toast.success("Welcome back! Signed in successfully.");
        console.log("[Debug - LoginPage] Waiting for Shopify sync completion...");
        await waitForShopifySync();

        const returnUrl = sessionStorage.getItem("inam_return_url");
        if (returnUrl) {
          sessionStorage.removeItem("inam_return_url");
          onSelectCategory(returnUrl);
        } else {
          onSelectCategory("account");
        }
      } else {
        toast.error(`Verification incomplete. Status: ${verifyResult.status}`);
      }
    } catch (err) {
      console.error("[Debug - LoginPage] Second factor verification error:", err);
      toast.error(err.errors?.[0]?.message || err.message || "Invalid verification code.");
    } finally {
      setIsVerifyingCode(false);
    }
  };

  const handleResendCode = async () => {
    if (!secondFactorEmailId) return;
    try {
      await signIn.prepareSecondFactor({
        strategy: "email_code",
        emailAddressId: secondFactorEmailId,
      });
      toast.success("Verification code resent successfully.");
    } catch (err) {
      console.error("[Debug - LoginPage] Resend code error:", err);
      toast.error(err.errors?.[0]?.message || err.message || "Failed to resend code.");
    }
  };

  if (needsSecondFactor) {
    return (
      <div className="min-h-[85vh] flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 bg-[#FAFAFA]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-md w-full bg-white p-8 sm:p-10 rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.04)] border border-stone-100"
        >
          <div className="text-center">
            <div className="w-12 h-12 rounded-full bg-[#FAFAFA] border border-[#C5A880]/30 flex items-center justify-center mx-auto mb-4 text-[#C5A880]">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h2 className="font-poppins text-2xl sm:text-3xl font-bold text-[#1C1B19] tracking-tight">
              Verification Required
            </h2>
            <p className="mt-2 text-sm text-stone-500 font-sans">
              Enter the verification code sent to your email <span className="font-semibold text-stone-700">{safeEmailIdentifier}</span>.
            </p>
          </div>

          <form className="mt-8 space-y-5" onSubmit={handleVerifySecondFactor} noValidate>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-1.5 font-poppins">
                Verification Code
              </label>
              <input
                type="text"
                value={secondFactorCode}
                onChange={(e) => setSecondFactorCode(e.target.value)}
                placeholder="Enter 6-digit code"
                required
                className="block w-full px-4 py-3.5 bg-stone-50/50 border border-stone-200 rounded-xl text-[#1C1B19] placeholder-stone-400 text-center tracking-[0.25em] font-mono text-lg focus:outline-none focus:ring-2 focus:ring-[#C5A880]/30 focus:border-[#C5A880] transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={isVerifyingCode}
              className="w-full py-3.5 px-4 bg-[#1C1B19] hover:bg-[#C5A880] text-white font-poppins font-medium text-sm rounded-xl shadow-sm transition-all duration-300 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isVerifyingCode ? (
                <>
                  <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  <span>Verifying Code...</span>
                </>
              ) : (
                <>
                  <span>Verify Code</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={handleResendCode}
                className="text-xs font-medium text-[#C5A880] hover:text-[#1C1B19] transition-colors inline-flex items-center space-x-1"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Resend Code</span>
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    );
  }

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

        {(isGoogleConfigured || isFacebookConfigured) && (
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
