import React, { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { useUser } from "@clerk/clerk-react";

export default function ProtectedRoute({ customer, loading, onSelectCategory, targetRoute, children }) {
  const { isSignedIn, isLoaded: clerkLoaded } = useUser();

  useEffect(() => {
    if (clerkLoaded && !loading && !customer && !isSignedIn) {
      if (targetRoute) {
        sessionStorage.setItem("inam_return_url", targetRoute);
      }
      onSelectCategory("login");
    }
  }, [customer, loading, isSignedIn, clerkLoaded, onSelectCategory, targetRoute]);

  if (!clerkLoaded || loading) {
    return (
      <div className="min-h-[75vh] flex flex-col items-center justify-center py-20 px-4 bg-[#FAFAFA]">
        <Loader2 className="w-8 h-8 text-[#C5A880] animate-spin mb-4" />
        <p className="font-poppins text-xs uppercase tracking-widest text-stone-500">Verifying Executive Session...</p>
      </div>
    );
  }

  if (isSignedIn || customer) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center py-20 px-4 bg-[#FAFAFA]">
      <Loader2 className="w-8 h-8 text-[#C5A880] animate-spin mb-4" />
      <p className="font-poppins text-xs uppercase tracking-widest text-stone-500">Redirecting to login...</p>
    </div>
  );
}
