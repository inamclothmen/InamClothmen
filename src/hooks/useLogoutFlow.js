import { useState } from "react";

export const useLogoutFlow = () => {
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showLogoutSuccess, setShowLogoutSuccess] = useState(false);

  return {
    showLogoutConfirm,
    setShowLogoutConfirm,
    showLogoutSuccess,
    setShowLogoutSuccess
  };
};
