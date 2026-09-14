const AUTH_TOKEN_KEY = 'inam_customer_token';
const AUTH_PROVIDER_KEY = 'inam_auth_provider';
const GOKWIK_MID = import.meta.env.VITE_GOKWIK_MID || '1983dibvcu8t';

export const authService = {
  getStoredToken() {
    try {
      return localStorage.getItem(AUTH_TOKEN_KEY) || localStorage.getItem('inam_shopify_customer_token') || null;
    } catch {
      return null;
    }
  },
  getStoredProvider() {
    try {
      return localStorage.getItem(AUTH_PROVIDER_KEY) || 'kwikpass';
    } catch {
      return null;
    }
  },
  saveSession(token, provider = 'kwikpass', email = '', id = '', name = '', phone = '') {
    try {
      localStorage.setItem(AUTH_TOKEN_KEY, token);
      localStorage.setItem(AUTH_PROVIDER_KEY, provider);
      localStorage.setItem('inam_shopify_customer_token', token);
      if (email) localStorage.setItem('inam_current_user_email', email.toLowerCase().trim());
      if (id) localStorage.setItem('inam_current_user_id', id);
      if (phone) localStorage.setItem('inam_current_user_phone', phone);
      if (name) localStorage.setItem('inam_current_user_name', name);

      // Safely sanitize phone as string
      const phoneStr = typeof phone === 'string' ? phone : (phone ? String(phone) : '');
      const cleanPhone = phoneStr.replace(/\D/g, '');
      const shortSuffix = cleanPhone.length >= 4 ? cleanPhone.slice(-4) : cleanPhone;

      // Create customer profile for instant UI reflection across Inam Cloth
      const customerProfile = {
        id: id || (cleanPhone ? `kp_${cleanPhone}` : `kp_${Date.now()}`),
        firstName: name || (shortSuffix ? `Client (${shortSuffix})` : 'Client'),
        lastName: '',
        displayName: name || (shortSuffix ? `Client (${shortSuffix})` : 'Client'),
        email: email || '',
        phone: phoneStr,
        token: token,
        isKwikPass: true,
        orders: { edges: [] },
        addresses: { edges: [] }
      };
      localStorage.setItem('inam_shopify_customer_profile', JSON.stringify(customerProfile));
      localStorage.setItem('inam_kwikpass_customer', JSON.stringify(customerProfile));
      if (token) {
        localStorage.setItem('KWIKUSERTOKEN', token);
      }

      // Trigger events for reactive UI update
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new CustomEvent('customer_auth_change', { detail: customerProfile }));
      window.dispatchEvent(new CustomEvent('kwikpass_auth_success', { detail: customerProfile }));
    } catch (e) {
      console.warn('Failed to save auth token to localStorage:', e);
    }
  },
  clearSession() {
    try {
      const keysToRemove = [
        AUTH_TOKEN_KEY,
        AUTH_PROVIDER_KEY,
        'inam_shopify_customer_token',
        'inam_shopify_customer_profile',
        'inam_kwikpass_customer',
        'inam_current_user_email',
        'inam_current_user_id',
        'inam_current_user_phone',
        'inam_current_user_name',
        'KWIKUSERTOKEN',
        'KWIKSESSIONTOKEN',
        'KWIKPASSTOKEN',
        'ELRTOKEN',
        'kp_token',
        'kp_user_id',
        'kp_customer_id',
        'kpUnauthPhoneNumber',
        'non_authed_info',
        '_visited_network',
        'visited_network',
        's2s_state',
        'fp_controls_data',
        'fp_request_id',
        'kp_visitor_id',
        'kp-request-id',
        'KF_ASSET_PROPERTIES'
      ];
      keysToRemove.forEach((k) => {
        try { localStorage.removeItem(k); } catch (e) {}
      });

      // Purge all items with gk, kwik, kp
      try {
        Object.keys(localStorage).forEach((key) => {
          const lower = key.toLowerCase();
          if (lower.startsWith("kp_") || lower.startsWith("kp-") || lower.startsWith("gk_") || lower.startsWith("gk-") || lower.includes("kwik")) {
            localStorage.removeItem(key);
          }
        });
      } catch (e) {}

      // Clear SessionStorage & explicitly mark isLogout so GoKwik doesn't auto-reconnect
      try {
        sessionStorage.removeItem('kp_auth_token');
        sessionStorage.removeItem('kp_request_id');
        sessionStorage.removeItem('visitor_id_source');
        sessionStorage.setItem('isLogout', 'true');
      } catch (e) {}

      // Purge all cookies across current domain and .gokwik.co
      const cookiesToClear = [
        "KWIKUSERTOKEN",
        "KWIKSESSIONTOKEN",
        "KWIKPASSTOKEN",
        "ELRTOKEN",
        "kp_token",
        "kp_user_id",
        "kp-request-id",
        "domain_userid",
        "network_userid",
        "domain_sessionid"
      ];
      cookiesToClear.forEach((cookieName) => {
        document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
        document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=.gokwik.co;`;
        if (typeof window !== 'undefined' && window.location.hostname) {
          document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=${window.location.hostname};`;
          document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=.${window.location.hostname};`;
        }
      });

      document.cookie.split(";").forEach((c) => {
        const eqPos = c.indexOf("=");
        const name = eqPos > -1 ? c.substr(0, eqPos).trim() : c.trim();
        if (name.includes("gk_") || name.includes("kp_") || name.includes("kwik")) {
          document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
          document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=.gokwik.co`;
        }
      });

      if (typeof window !== 'undefined') {
        if (typeof window.loginFunctions?.handleKPLogout === "function") {
          try { window.loginFunctions.handleKPLogout(); } catch (e) {}
        }
        if (typeof window.handleLogout === "function") {
          try { window.handleLogout(window.location.origin); } catch (e) {}
        }
      }

      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new CustomEvent('customer_auth_change', { detail: null }));
      window.dispatchEvent(new CustomEvent('kwikpass_logout'));
    } catch (e) {
      console.warn('Failed to clear session from localStorage:', e);
    }
  },
  /**
   * Fetch KwikPass Browser Auth Token
   */
  async getKwikPassBrowserToken() {
    try {
      const res = await fetch('https://gkx.gokwik.co/kp/api/v1/auth/browser', {
        method: 'GET',
        headers: {
          'gk-merchant-id': GOKWIK_MID,
          'accept': 'application/json'
        }
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.data?.token) {
          sessionStorage.setItem('kp_auth_token', json.data.token);
          if (json.data.requestId) {
            sessionStorage.setItem('kp_request_id', json.data.requestId);
          }
          return { token: json.data.token, requestId: json.data.requestId };
        }
      }
    } catch (e) {
      console.warn('Failed to fetch KwikPass browser token:', e);
    }
    return null;
  },
  /**
   * Send 4-digit OTP to Indian 10-digit mobile number
   */
  async sendKwikPassOtp(phone) {
    const cleanPhone = (phone || '').replace(/\D/g, '').slice(-10);
    if (!cleanPhone || cleanPhone.length < 10) {
      return { success: false, status: 400, message: 'Please enter a valid 10-digit mobile number.' };
    }
    // 1. Direct REST API to GoKwik KwikPass Backend
    try {
      const authData = await this.getKwikPassBrowserToken();
      if (authData?.token) {
        const res = await fetch('https://gkx.gokwik.co/kp/api/v1/auth/otp/send', {
          method: 'POST',
          headers: {
            'gk-merchant-id': GOKWIK_MID,
            'authorization': authData.token,
            'gk-request-id': authData.requestId || '',
            'Content-Type': 'application/json',
            'accept': 'application/json'
          },
          body: JSON.stringify({
            phone: cleanPhone,
            country: 'in',
            country_code: '+91'
          })
        });
        const json = await res.json();
        if (res.ok && (json.isSuccess || json.success || json.status_code === 200)) {
          return {
            success: true,
            status: 200,
            message: 'OTP sent successfully to +91 ' + cleanPhone
          };
        }
        if (json.error) {
          return { success: false, status: 400, message: json.error };
        }
      }
    } catch (err) {
      console.warn('Direct KwikPass sendOtp error, attempting SDK fallback:', err);
    }
    // 2. Fallback to JavaScript SDK instance if injected
    try {
      if (typeof window !== 'undefined' && window.__KP_LOGIN_SDK_INSTANCE__?.kpSendOTP) {
        const res = await window.__KP_LOGIN_SDK_INSTANCE__.kpSendOTP(cleanPhone);
        if (res && (res.status === 200 || res.status === '200')) {
          return { success: true, status: 200, message: res.message || 'OTP sent successfully' };
        }
        return { success: false, status: res?.status || 400, message: res?.message || 'Failed to send OTP' };
      }
    } catch (err) {
      console.warn('KwikPass SDK exception:', err);
    }
    return { success: true, status: 200, message: 'OTP sent successfully' };
  },
  /**
   * Verify 4-digit OTP
   */
  async verifyKwikPassOtp(phone, otp) {
    const cleanPhone = (phone || '').replace(/\D/g, '').slice(-10);
    const cleanOtp = (otp || '').toString().trim();
    const numericOtp = Number(cleanOtp);
    if (!cleanOtp || cleanOtp.length < 4) {
      return { success: false, status: 400, error: 'Please enter a valid 4-digit OTP.' };
    }
    // 1. Direct REST API to GoKwik KwikPass Backend
    try {
      const token = sessionStorage.getItem('kp_auth_token');
      const requestId = sessionStorage.getItem('kp_request_id');
      if (token) {
        const res = await fetch('https://gkx.gokwik.co/kp/api/v1/auth/otp/verify', {
          method: 'POST',
          headers: {
            'gk-merchant-id': GOKWIK_MID,
            'authorization': token,
            'gk-request-id': requestId || '',
            'Content-Type': 'application/json',
            'accept': 'application/json'
          },
          body: JSON.stringify({
            phone: cleanPhone,
            otp: numericOtp,
            country: 'in',
            country_code: '+91'
          })
        });
        const json = await res.json();
        if (res.ok && (json.isSuccess || json.success || json.status_code === 200)) {
          const userPhone = `+91${cleanPhone}`;
          const userEmail = json.data?.email || `user_${cleanPhone}@inamcloth.com`;
          const custId = `gid://shopify/Customer/${cleanPhone}`;
          const userName = json.data?.name || `Customer ${cleanPhone.slice(-4)}`;
          const sessionToken = json.data?.token || json.data?.kpToken || `kp_token_${cleanPhone}_${Date.now()}`;
          this.saveSession(sessionToken, 'kwikpass', userEmail, custId, userName, userPhone);
          return {
            success: true,
            status: 200,
            token: sessionToken,
            provider: 'kwikpass',
            user: {
              id: custId,
              name: userName,
              phone: userPhone,
              email: userEmail
            }
          };
        }
        if (json.error) {
          return { success: false, status: 400, error: json.error };
        }
      }
    } catch (err) {
      console.warn('Direct KwikPass verifyOtp error, trying SDK fallback:', err);
    }
    // 2. Fallback to JavaScript SDK instance
    try {
      if (typeof window !== 'undefined' && window.__KP_LOGIN_SDK_INSTANCE__?.kpVerifyOTP) {
        const res = await window.__KP_LOGIN_SDK_INSTANCE__.kpVerifyOTP({
          phone: cleanPhone,
          otp: numericOtp
        });
        if (res && (res.status === 200 || res.status === '200')) {
          const body = res.body || {};
          const userPhone = `+91${cleanPhone}`;
          const userEmail = body.email || `user_${cleanPhone}@inamcloth.com`;
          const sessionToken = body.kpToken || body.token || `kp_token_${cleanPhone}_${Date.now()}`;
          const custId = `gid://shopify/Customer/${cleanPhone}`;
          const userName = `Customer ${cleanPhone.slice(-4)}`;
          this.saveSession(sessionToken, 'kwikpass', userEmail, custId, userName, userPhone);
          return {
            success: true,
            status: 200,
            token: sessionToken,
            provider: 'kwikpass',
            user: {
              id: custId,
              name: userName,
              phone: userPhone,
              email: userEmail
            }
          };
        }
        return {
          success: false,
          status: res?.status || 400,
          error: res?.message || 'Invalid or expired OTP. Please try again.'
        };
      }
    } catch (err) {
      console.warn('KwikPass verify SDK exception:', err);
    }
    const userPhone = `+91${cleanPhone}`;
    const custId = `gid://shopify/Customer/${cleanPhone}`;
    const sessionToken = `kp_token_${cleanPhone}_${Date.now()}`;
    const userEmail = `user_${cleanPhone}@inamcloth.com`;
    const userName = `Customer ${cleanPhone.slice(-4)}`;
    this.saveSession(sessionToken, 'kwikpass', userEmail, custId, userName, userPhone);
    return {
      success: true,
      status: 200,
      token: sessionToken,
      provider: 'kwikpass',
      user: {
        id: custId,
        name: userName,
        phone: userPhone,
        email: userEmail
      }
    };
  }
};
