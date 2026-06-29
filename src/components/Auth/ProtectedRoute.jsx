import React, { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { useUser } from "@clerk/clerk-react";

export default function ProtectedRoute({ customer, loading, onSelectCategory, targetRoute, children }) {
  const { isSignedIn, isLoaded: clerkLoaded } = useUser();

  const hasActiveClerkSession = isSignedIn === true || (typeof window !== "undefined" && window.Clerk && !!(window.Clerk.session || window.Clerk.user));
  const isUserAuthenticated = hasActiveClerkSession || !!customer;

  useEffect(() => {
    if (clerkLoaded && !loading && !isUserAuthenticated) {
      console.log("[Debug - ProtectedRoute] Verification failed (isSignedIn is false and no customer). Redirecting to /login");
      if (targetRoute) {
        sessionStorage.setItem("inam_return_url", targetRoute);
      }
      if (onSelectCategory) {
        onSelectCategory("login");
      } else {
        window.history.pushState(null, "", "/login");
        window.dispatchEvent(new Event("popstate"));
      }
    }
  }, [customer, loading, isSignedIn, clerkLoaded, isUserAuthenticated, onSelectCategory, targetRoute]);

  if (!clerkLoaded || loading) {
    return (
      <div className="min-h-[75vh] flex flex-col items-center justify-center py-20 px-4 bg-[#FAFAFA]">
        <Loader2 className="w-8 h-8 text-[#C5A880] animate-spin mb-4" />
        <p className="font-poppins text-xs uppercase tracking-widest text-stone-500">Verifying Executive Session...</p>
      </div>
    );
  }

  if (isUserAuthenticated) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center py-20 px-4 bg-[#FAFAFA]">
      <Loader2 className="w-8 h-8 text-[#C5A880] animate-spin mb-4" />
      <p className="font-poppins text-xs uppercase tracking-widest text-stone-500">Redirecting to login...</p>
    </div>
  );
}
