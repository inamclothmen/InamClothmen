import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { WishlistProvider } from "./context/WishlistContext";
import { HelmetProvider } from "react-helmet-async";

createRoot(document.getElementById("root")!).render(
  <HelmetProvider>
    <WishlistProvider>
      <App />
    </WishlistProvider>
  </HelmetProvider>
);
