import { useEffect } from "react";

export default function CheckoutPage() {
  useEffect(() => {
    window.location.replace("/cart");
  }, []);
  return null;
}
