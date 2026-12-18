/**
 * GoKwik KwikPass Authentication Service
 * Inam Cloth Men - Live Production Configuration
 * Mid: 1983dibvcu8t | StoreID: 98294366578
 */

export const KWIKPASS_CONFIG = {
  mid: "1983dibvcu8t",
  storeId: 98294366578,
  environment: "production"
};

/**
 * Triggers GoKwik KwikPass Native Login Modal directly (zero custom UI)
 */
export const openKwikPassIframeModal = () => {
  if (typeof window === "undefined") return;
  const existing = document.getElementById("gokwik-native-login-iframe-container");
  if (existing) return;

  const url = getKwikPassLoginUrl();
  const overlay = document.createElement("div");
  overlay.id = "gokwik-native-login-iframe-container";
  overlay.style.position = "fixed";
  overlay.style.inset = "0";
  overlay.style.zIndex = "999999";
  overlay.style.backgroundColor = "rgba(0,0,0,0.65)";
  overlay.style.backdropFilter = "blur(8px)";
  overlay.style.display = "flex";
  overlay.style.alignItems = "center";
  overlay.style.justifyContent = "center";
  overlay.style.padding = "16px";

  const wrapper = document.createElement("div");
  wrapper.style.position = "relative";
  wrapper.style.width = "100%";
  wrapper.style.maxWidth = "440px";
  wrapper.style.height = "580px";
  wrapper.style.maxHeight = "92vh";
  wrapper.style.borderRadius = "24px";
  wrapper.style.overflow = "hidden";
  wrapper.style.backgroundColor = "#ffffff";
  wrapper.style.boxShadow = "0 25px 50px -12px rgba(0, 0, 0, 0.4)";

  const closeBtn = document.createElement("button");
  closeBtn.innerHTML = "&#x2715;";
  closeBtn.setAttribute("aria-label", "Close");
  closeBtn.style.position = "absolute";
  closeBtn.style.top = "14px";
  closeBtn.style.right = "16px";
  closeBtn.style.width = "34px";
  closeBtn.style.height = "34px";
  closeBtn.style.fontSize = "18px";
  closeBtn.style.border = "none";
  closeBtn.style.borderRadius = "50%";
  closeBtn.style.background = "#f4f4f5";
  closeBtn.style.color = "#18181b";
  closeBtn.style.cursor = "pointer";
  closeBtn.style.zIndex = "20";
  closeBtn.onclick = () => overlay.remove();

  const iframe = document.createElement("iframe");
  iframe.src = url;
  iframe.title = "Kwik Pass Login";
  iframe.setAttribute("allow", "otp-credentials");
  iframe.style.width = "100%";
  iframe.style.height = "100%";
  iframe.style.border = "none";

  iframe.onload = () => {
    try {
      const payload = {
        merchantInfo: {
          mid: KWIKPASS_CONFIG.mid,
          environment: KWIKPASS_CONFIG.environment,
          type: "merchantInfo",
          storeId: KWIKPASS_CONFIG.storeId,
          fbPixel: "1030096286449502",
          gkPlatform: "shopify",
          integrationType: "custom_headless"
        },
        kpRequestId: localStorage.getItem("kp-request-id") || "f19be286-4db5-4701-8744-0ec703054eb2",
        kwikFormProperties: {},
        merchantUrl: window.location.origin,
        pageUrl: window.location.href,
        isLogout: false,
        isHeadless: true,
        openIframe: true,
        gkPlatform: "shopify",
        integrationType: "custom_headless",
        embeddedForm: {},
        customFieldValues: {}
      };
      iframe.contentWindow?.postMessage(payload, "https://pdp.gokwik.co");
    } catch (e) {}
  };

  wrapper.appendChild(closeBtn);
  wrapper.appendChild(iframe);
  overlay.appendChild(wrapper);
  document.body.appendChild(overlay);

  overlay.onclick = (e) => {
    if (e.target === overlay) overlay.remove();
  };
};

// Global postMessage listener for KwikPass events
if (typeof window !== "undefined" && !window.__kpMessageListenerAttached) {
  window.addEventListener("message", (event) => {
    // 1. Close modal request from GoKwik
    if (
      event.data === "close_kf_modal" ||
      event.data === "closeIframe" ||
      event.data === "close_popup" ||
      event.data?.type === "close_kf_modal" ||
      event.data?.type === "kp_close_modal" ||
      event.data?.type === "close_popup"
    ) {
      const nativeContainer = document.getElementById("gokwik-native-login-iframe-container");
      if (nativeContainer) nativeContainer.remove();
      const iframeKp = document.getElementById("iframe-kp");
      if (iframeKp) {
        iframeKp.classList.add("hidden");
      }
      document.body.style.overflow = "";
      return;
    }

    if (event.data === "clearKpIframeInterval") {
      window.__kpIframeAcked = true;
      return;
    }

    // 2. Auth success from GoKwik: strictly filter for GoKwik origin AND explicit verified login event types
    const origin = String(event.origin || "");
    const isGkOrigin = origin.includes("gokwik.co") || origin.includes("pdp.gokwik.co");
    const eventType = String(event.data?.type || "");
    const isExplicitType =
      eventType === "kwikpass_login_success" ||
      eventType === "kp_login_success" ||
      eventType === "login_success" ||
      eventType === "otp_verified" ||
      (eventType === "kp_token" && event.data?.isCoreTokenValid) ||
      (eventType === "kf_token" && event.data?.isCoreTokenValid);

    // CRITICAL: NEVER auto-login from passive visitor/SSO events or just phone numbers!
    // A user is ONLY logged in when an explicit auth token is issued after verification.
    if (isGkOrigin && isExplicitType) {
      const token =
        event.data?.token ||
        event.data?.gk_token ||
        event.data?.data?.token ||
        event.data?.core_token ||
        event.data?.coreToken;
      if (token && typeof token === "string" && token.length > 10) {
        saveKwikPassSession(event.data);
      }
    }
  });

  // Also listen to GoKwik's native user-loggedin custom event
  window.addEventListener("user-loggedin", (e) => {
    if (e?.detail?.token) {
      saveKwikPassSession(e.detail);
    }
  });

  window.__kpMessageListenerAttached = true;
}

/**
 * Triggers GoKwik KwikPass Official Theme Login Modal guaranteed
 */
export const triggerKwikPassLogin = () => {
  if (typeof window === "undefined") return;

  // 1. Ensure merchantInfo is defined with apiKey
  if (!window.merchantInfo) {
    window.merchantInfo = {
      mid: KWIKPASS_CONFIG.mid,
      environment: KWIKPASS_CONFIG.environment,
      type: "merchantInfo",
      storeId: KWIKPASS_CONFIG.storeId,
      fbPixel: "1030096286449502",
      apiKey: KWIKPASS_CONFIG.mid,
      gkPlatform: "shopify",
      platform: "shopify",
      integrationType: "PLUGIN"
    };
  }

  window.__kpIframeAcked = false;

  // 2. Dispatch official GoKwik Theme event for kp-merchant.js
  window.dispatchEvent(new CustomEvent("open_login_modal", {
    bubbles: true,
    cancelable: true,
    detail: { customLogin: false, params: { from: "header" } }
  }));

  // 3. Fallback event for KwikForms if present
  window.dispatchEvent(new CustomEvent("open_kf_modal", {
    bubbles: true,
    cancelable: true,
    detail: { show: true, pageUrl: window.location.href }
  }));

  const buildInitPayload = () => ({
    merchantInfo: window.merchantInfo,
    platform: "shopify",
    merchantUrl: window.location.origin,
    merchantName: "Inam Cloth Mens",
    apiKey: KWIKPASS_CONFIG.mid,
    integrationType: "PLUGIN",
    showLogin: true,
    createIframe: true,
    showPage: 1,
    loginModalAssets: window.__KP_LOGIN_MODAL_ASSETS__ || null,
    triggerPage: "header",
    fullPageUrl: window.location.href,
    pathName: window.location.pathname,
    pageOriginURL: window.location.origin,
    kpRequestId: localStorage.getItem("kp-request-id") || "1e26057d-c16f-4a1f-951e-e6008bf55f42",
    isDPDPPopup: false,
    isLogout: false,
    autoloadLogin: false,
    isShopifyLoginNeeded: false
  });

  // 4. Sync #iframe-kp visibility and send full payload (including loginModalAssets & createIframe: true)
  // kp-merchant.js omits createIframe when instantiating its iframe component, which leaves #iframe-kp hidden
  // and causes kwikpass.html to strip .container unless createIframe: true and loginModalAssets are sent.
  const syncIframeAndPost = () => {
    const iframeKp = document.getElementById("iframe-kp");
    if (!iframeKp) return false;

    const sendPayload = () => {
      iframeKp.classList.remove("hidden");
      try {
        iframeKp.contentWindow?.postMessage(buildInitPayload(), "*");
      } catch (e) {}
    };

    if (!iframeKp.dataset.kpLoadBound) {
      iframeKp.dataset.kpLoadBound = "1";
      iframeKp.addEventListener("load", () => {
        sendPayload();
      });
    }

    sendPayload();
    return true;
  };

  let attempts = 0;
  const poll = () => {
    attempts += 1;
    const found = syncIframeAndPost();
    if (window.__kpIframeAcked) return;
    if (attempts < 10) {
      setTimeout(poll, found ? 150 : 60);
    } else if (!found && !document.getElementById("d2c-pass")) {
      openKwikPassIframeModal();
    }
  };
  setTimeout(poll, 30);
};

/**
 * Builds the URL for the GoKwik KwikPass published login popup
 */
export const getKwikPassLoginUrl = () => {
  if (typeof window === "undefined") return "";

  const origin = window.location.origin;
  const payload = {
    mid: KWIKPASS_CONFIG.mid,
    merchantUrl: origin,
    environment: KWIKPASS_CONFIG.environment,
    storeId: KWIKPASS_CONFIG.storeId
  };

  try {
    const midObj = btoa(JSON.stringify(payload));
    return `https://pdp.gokwik.co/kwikpass/login.html?midObj=${encodeURIComponent(midObj)}`;
  } catch (err) {
    console.error("[KwikPass] Error creating login URL:", err);
    return `https://pdp.gokwik.co/kwikpass/login.html?mid=${KWIKPASS_CONFIG.mid}`;
  }
};

/**
 * Parses and saves customer data from KwikPass token payload
 */
export const saveKwikPassSession = (tokenData) => {
  if (!tokenData || typeof window === "undefined") return null;

  try {
    let raw = tokenData;
    if (typeof tokenData === "string") {
      try {
        raw = JSON.parse(atob(tokenData));
      } catch (e) {
        try {
          raw = JSON.parse(tokenData);
        } catch (e2) {
          raw = { token: tokenData };
        }
      }
    }

    const payload = raw?.data || raw;
    const token = payload.token || payload.KWIKUSERTOKEN || payload.kp_token || payload.accessToken || payload.coreToken || raw.token || "";
    
    // Safely sanitize phone as string
    const rawPhone = payload.phone || payload.kcPhone || payload.phoneNumber || payload.mobile || raw.phone || "";
    const phoneStr = typeof rawPhone === "string" ? rawPhone : (rawPhone && typeof rawPhone === "object" && rawPhone.value ? String(rawPhone.value) : (rawPhone ? String(rawPhone) : ""));
    const cleanPhone = phoneStr.replace(/\D/g, "");
    const shortSuffix = cleanPhone.length >= 4 ? cleanPhone.slice(-4) : cleanPhone;

    const email = typeof payload.email === "string" ? payload.email : (typeof raw.email === "string" ? raw.email : "");
    const name = payload.name || payload.firstName || (shortSuffix ? `Customer (${shortSuffix})` : "Client");

    const customerProfile = {
      id: payload.id || raw.id || (cleanPhone ? `kp_${cleanPhone}` : `kp_${Date.now()}`),
      firstName: name,
      lastName: payload.lastName || raw.lastName || "",
      displayName: name,
      phone: phoneStr,
      email: email,
      token: token,
      isKwikPass: true,
      authenticatedAt: new Date().toISOString()
    };

    if (token) {
      localStorage.setItem("KWIKUSERTOKEN", token);
      localStorage.setItem("inam_shopify_customer_token", token);
    }
    if (phoneStr) {
      localStorage.setItem("inam_current_user_phone", phoneStr);
    }
    localStorage.setItem("inam_kwikpass_customer", JSON.stringify(customerProfile));
    window.dispatchEvent(new Event("kwikpass_auth_success"));
    window.dispatchEvent(new Event("storage"));

    return customerProfile;
  } catch (err) {
    console.error("[KwikPass] Error saving session:", err);
    return null;
  }
};

/**
 * Retrieves the currently saved KwikPass customer session if present
 */
export const getSavedKwikPassCustomer = () => {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem("inam_kwikpass_customer");
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (err) {
    return null;
  }
};

/**
 * Checks current URL for ?gk_token= redirect from KwikPass
 */
export const checkUrlForKwikPassToken = () => {
  if (typeof window === "undefined") return null;

  try {
    const urlParams = new URLSearchParams(window.location.search);
    const gkToken = urlParams.get("gk_token");

    if (gkToken) {
      const customer = saveKwikPassSession(gkToken);
      // Clean up URL parameter without refreshing page
      urlParams.delete("gk_token");
      const newQuery = urlParams.toString();
      const newUrl = window.location.pathname + (newQuery ? `?${newQuery}` : "") + window.location.hash;
      window.history.replaceState(null, "", newUrl);
      return customer;
    }
  } catch (err) {
    console.error("[KwikPass] Error parsing URL token:", err);
  }
  return null;
};

/**
 * Clears KwikPass tokens, cookies, and local state
 */
export const handleKwikPassLogout = () => {
  if (typeof window === "undefined") return;

  // Clear LocalStorage
  const keysToRemove = [
    "inam_customer_token",
    "inam_shopify_customer_token",
    "inam_shopify_customer_profile",
    "inam_kwikpass_customer",
    "inam_current_user_email",
    "inam_current_user_id",
    "inam_current_user_phone",
    "inam_current_user_name",
    "KWIKUSERTOKEN",
    "KWIKSESSIONTOKEN",
    "KWIKPASSTOKEN",
    "ELRTOKEN",
    "kp_token",
    "kp_user_id",
    "kp_customer_id",
    "kpUnauthPhoneNumber",
    "non_authed_info",
    "_visited_network",
    "visited_network",
    "s2s_state",
    "fp_controls_data",
    "fp_request_id",
    "kp_visitor_id",
    "kp-request-id",
    "KF_ASSET_PROPERTIES"
  ];
  keysToRemove.forEach((k) => {
    try { localStorage.removeItem(k); } catch(e) {}
  });

  // Purge any remaining keys with gk, kwik, kp prefixes
  try {
    Object.keys(localStorage).forEach((key) => {
      const lower = key.toLowerCase();
      if (lower.startsWith("kp_") || lower.startsWith("kp-") || lower.startsWith("gk_") || lower.startsWith("gk-") || lower.includes("kwik")) {
        localStorage.removeItem(key);
      }
    });
  } catch (e) {}

  // Clear SessionStorage & set explicit isLogout flag for GoKwik
  try {
    sessionStorage.removeItem("kp_auth_token");
    sessionStorage.removeItem("kp_request_id");
    sessionStorage.removeItem("visitor_id_source");
    sessionStorage.setItem("isLogout", "true");
  } catch(e) {}

  // Clear Cookies across all paths and domains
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
    if (typeof window !== "undefined" && window.location.hostname) {
      document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=${window.location.hostname};`;
      document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=.${window.location.hostname};`;
    }
  });

  // Call GoKwik SDK logouts if available
  if (typeof window.loginFunctions?.handleKPLogout === "function") {
    try { window.loginFunctions.handleKPLogout(); } catch(e) {}
  }
  if (typeof window.__KP_LOGIN_SDK_INSTANCE__?.handleKPLogout === "function") {
    try { window.__KP_LOGIN_SDK_INSTANCE__.handleKPLogout(); } catch(e) {}
  }
  if (typeof window.handleLogout === "function") {
    try { window.handleLogout(window.location.origin); } catch (e) {}
  }

  window.dispatchEvent(new Event("kwikpass_logout"));
  window.dispatchEvent(new Event("storage"));
};
