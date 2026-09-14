import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/authService';
import { toast } from 'react-hot-toast';

import { triggerKwikPassLogin } from '../services/kwikpass';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => authService.getStoredToken());
  const [provider, setProvider] = useState(() => authService.getStoredProvider());
  const [isAuthenticated, setIsAuthenticated] = useState(!!token);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState('login');

  useEffect(() => {
    setIsAuthenticated(!!token);
  }, [token]);

  // Synchronize across tabs or custom events
  useEffect(() => {
    const handleAuthChange = () => {
      const stored = authService.getStoredToken();
      setToken(stored);
      setIsAuthenticated(!!stored);
    };

    window.addEventListener('storage', handleAuthChange);
    window.addEventListener('customer_auth_change', handleAuthChange);
    window.addEventListener('user-loggedin', handleAuthChange);
    window.addEventListener('kwikpass-sso', handleAuthChange);
    window.addEventListener('kwikpass_logout', handleAuthChange);

    return () => {
      window.removeEventListener('storage', handleAuthChange);
      window.removeEventListener('customer_auth_change', handleAuthChange);
      window.removeEventListener('user-loggedin', handleAuthChange);
      window.removeEventListener('kwikpass-sso', handleAuthChange);
      window.removeEventListener('kwikpass_logout', handleAuthChange);
    };
  }, []);

  const openAuthModal = useCallback(() => {
    triggerKwikPassLogin();
  }, []);

  const closeAuthModal = useCallback(() => {
    setIsAuthModalOpen(false);
  }, []);

  const loginWithKwikPass = useCallback((res) => {
    if (res && res.token) {
      setToken(res.token);
      setProvider('kwikpass');
      setIsAuthenticated(true);
    }
  }, []);

  const logout = useCallback(() => {
    authService.clearSession();
    setToken(null);
    setProvider(null);
    setIsAuthenticated(false);
    toast.success('Logged Out Successfully');
  }, []);

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        token,
        provider,
        loginWithKwikPass,
        logout,
        isAuthModalOpen,
        authModalTab,
        openAuthModal,
        closeAuthModal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    return {
      isAuthenticated: !!authService.getStoredToken(),
      token: authService.getStoredToken(),
      provider: authService.getStoredProvider(),
      isAuthModalOpen: false,
      authModalTab: 'login',
      openAuthModal: () => {},
      closeAuthModal: () => {},
      loginWithKwikPass: () => {},
      logout: () => authService.clearSession()
    };
  }
  return ctx;
};
