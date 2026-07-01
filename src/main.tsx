import { createRoot } from "react-dom/client";
import { ClerkProvider } from "@clerk/clerk-react";
import App from "./App.tsx";
import "./index.css";
import { WishlistProvider } from "./context/WishlistContext";

const PUBLISHABLE_KEY =
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY || "pk_test_bWlzc2luZ19rZXk";
console.log(
  "[Debug - Env] VITE_CLERK_PUBLISHABLE_KEY:",
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);

createRoot(document.getElementById("root")!).render(
  <ClerkProvider
    publishableKey={PUBLISHABLE_KEY}
    afterSignInUrl="/account"
    afterSignUpUrl="/account"
    signInFallbackRedirectUrl="/account"
    signUpFallbackRedirectUrl="/account"
    signInForceRedirectUrl="/account"
    signUpForceRedirectUrl="/account"
  >
    <WishlistProvider>
      <App />
    </WishlistProvider>
  </ClerkProvider>,
);
