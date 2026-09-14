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
          fbPixel: "",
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
      const modal = document.getElementById("gokwik-native-login-iframe-container");
      if (modal) modal.remove();
      return;
    }

    // 2. Auth success from GoKwik: strictly filter for GoKwik origin or explicit KwikPass event types
    const origin = String(event.origin || "");
    const isGkOrigin = origin.includes("gokwik.co") || origin.includes("pdp.gokwik.co");
    const eventType = String(event.data?.type || "");
    const isExplicitType =
      eventType === "kwikpass_login_success" ||
      eventType === "kp_login_success" ||
      eventType === "login_success" ||
      eventType === "otp_verified" ||
      eventType === "kf_token" ||
      Boolean(event.data?.gk_token);

    if (isGkOrigin || isExplicitType) {
      if (event.data?.token || event.data?.gk_token || event.data?.data?.token || event.data?.phoneNumber) {
        saveKwikPassSession(event.data);
        const modal = document.getElementById("gokwik-native-login-iframe-container");
        if (modal) modal.remove();
      }
    }
  });
  window.__kpMessageListenerAttached = true;
}

/**
 * Triggers GoKwik KwikPass Native Login Modal directly (zero custom UI)
 */
export const triggerKwikPassLogin = () => {
  if (typeof window === "undefined") return;

  // 1. Ensure merchantInfo is defined
  if (!window.merchantInfo) {
    window.merchantInfo = {
      mid: KWIKPASS_CONFIG.mid,
      environment: KWIKPASS_CONFIG.environment,
      type: "merchantInfo",
      storeId: KWIKPASS_CONFIG.storeId,
      fbPixel: "",
      gkPlatform: "shopify",
      integrationType: "custom_headless"
    };
  }

  // 2. Ensure KF_ASSET_PROPERTIES is set in localStorage so kp-custom-merchant doesn't ignore open_kf_modal
  try {
    if (!localStorage.getItem("KF_ASSET_PROPERTIES")) {
      localStorage.setItem("KF_ASSET_PROPERTIES", JSON.stringify({
        id: "lead_gene_popup",
        name: "Login Popup",
        type: "LOGIN_POPUP",
        status: true,
        properties: {}
      }));
    }
  } catch (e) {}

  // 3. Helper to unhide SDK iframe if rendered by kp-custom-merchant
  const unhideSdkIframe = () => {
    const iframes = document.querySelectorAll('iframe[title="Kwik Form"], iframe.iframe-kf, iframe[id*="kp-iframe"]');
    let shown = false;
    iframes.forEach((ifr) => {
      ifr.classList.remove("hidden");
      ifr.style.setProperty("display", "block", "important");
      ifr.style.setProperty("visibility", "visible", "important");
      ifr.style.setProperty("opacity", "1", "important");
      ifr.style.setProperty("width", "100%", "important");
      ifr.style.setProperty("height", "100%", "important");
      ifr.style.setProperty("z-index", "100000000", "important");
      shown = true;
    });
    return shown;
  };

  // 4. Try official SDK kwikForm method
  if (typeof window.loginFunctions?.kwikForm === "function") {
    try {
      window.loginFunctions.kwikForm();
    } catch (e) {
      console.warn("[KwikPass] loginFunctions.kwikForm error:", e);
    }
  } else if (typeof window.__KP_LOGIN_SDK_INSTANCE__?.kwikForm === "function") {
    try {
      window.__KP_LOGIN_SDK_INSTANCE__.kwikForm();
    } catch (e) {
      console.warn("[KwikPass] SDK kwikForm error:", e);
    }
  }

  // 5. Dispatch native GoKwik KwikPass open_kf_modal event
  window.dispatchEvent(new CustomEvent("open_kf_modal", {
    detail: { show: true, pageUrl: window.location.href }
  }));

  unhideSdkIframe();

  // 6. Verification: Check if GoKwik popup is actually rendered and visible. If not, open guaranteed iframe modal!
  setTimeout(() => {
    const isVisible = unhideSdkIframe();
    const existingFallback = document.getElementById("gokwik-native-login-iframe-container");
    if (!isVisible && !existingFallback) {
      openKwikPassIframeModal();
    }
  }, 250);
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
    "KWIKUSERTOKEN",
    "KWIKSESSIONTOKEN",
    "KWIKPASSTOKEN",
    "ELRTOKEN",
    "inam_kwikpass_customer",
    "kp_token",
    "kp_user_id",
    "kp_customer_id",
    "kpUnauthPhoneNumber"
  ];
  keysToRemove.forEach((k) => localStorage.removeItem(k));

  // Clear Cookies
  const cookiesToClear = [
    "KWIKUSERTOKEN",
    "KWIKSESSIONTOKEN",
    "KWIKPASSTOKEN",
    "kp_token",
    "kp_user_id",
    "kp-request-id"
  ];
  cookiesToClear.forEach((cookieName) => {
    document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
    document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=.gokwik.co;`;
  });

  // Call GoKwik handleLogout if script loaded
  if (typeof window.handleLogout === "function") {
    try {
      window.handleLogout(window.location.origin);
    } catch (e) {}
  }

  window.dispatchEvent(new Event("kwikpass_logout"));
  window.dispatchEvent(new Event("storage"));
};
