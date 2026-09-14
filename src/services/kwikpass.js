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
  overlay.style.backgroundColor = "rgba(0,0,0,0.7)";
  overlay.style.backdropFilter = "blur(6px)";
  overlay.style.display = "flex";
  overlay.style.alignItems = "center";
  overlay.style.justifyContent = "center";
  overlay.style.padding = "16px";

  const wrapper = document.createElement("div");
  wrapper.style.position = "relative";
  wrapper.style.width = "100%";
  wrapper.style.maxWidth = "440px";
  wrapper.style.height = "560px";
  wrapper.style.borderRadius = "24px";
  wrapper.style.overflow = "hidden";
  wrapper.style.backgroundColor = "#fff";
  wrapper.style.boxShadow = "0 25px 50px -12px rgba(0, 0, 0, 0.35)";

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
  iframe.style.width = "100%";
  iframe.style.height = "100%";
  iframe.style.border = "none";

  wrapper.appendChild(closeBtn);
  wrapper.appendChild(iframe);
  overlay.appendChild(wrapper);
  document.body.appendChild(overlay);

  overlay.onclick = (e) => {
    if (e.target === overlay) overlay.remove();
  };
};

// Global postMessage listener for KwikPass native iframe
if (typeof window !== "undefined" && !window.__kpMessageListenerAttached) {
  window.addEventListener("message", (event) => {
    if (event.data?.type === "kwikpass_login_success" || event.data?.gk_token || event.data?.token) {
      saveKwikPassSession(event.data.gk_token || event.data.token);
      const modal = document.getElementById("gokwik-native-login-iframe-container");
      if (modal) modal.remove();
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
      fbPixel: ""
    };
  }

  // 2. Direct official KwikPass SDK methods from kp-custom-merchant.js
  if (typeof window.loginFunctions?.kwikForm === "function") {
    try {
      window.loginFunctions.kwikForm();
      return;
    } catch (e) {
      console.warn("[KwikPass] loginFunctions.kwikForm error:", e);
    }
  }

  if (typeof window.__KP_LOGIN_SDK_INSTANCE__?.kwikForm === "function") {
    try {
      window.__KP_LOGIN_SDK_INSTANCE__.kwikForm();
      return;
    } catch (e) {
      console.warn("[KwikPass] SDK kwikForm error:", e);
    }
  }

  // 3. Dispatch native GoKwik KwikPass open_kf_modal event
  window.dispatchEvent(new CustomEvent("open_kf_modal", {
    detail: { show: true }
  }));

  // 4. Other SDK hooks if present
  if (typeof window.gokwikSdk?.openLoginModal === "function") {
    window.gokwikSdk.openLoginModal();
    return;
  }
  if (typeof window.open_login_modal === "function") {
    window.open_login_modal();
    return;
  }
  if (typeof window.openIframe === "function") {
    window.openIframe();
  }

  // 5. Trigger click on hidden button with GoKwik classes
  let triggerBtn = document.getElementById("kp-native-login-trigger");
  if (!triggerBtn) {
    triggerBtn = document.createElement("button");
    triggerBtn.id = "kp-native-login-trigger";
    triggerBtn.className = "kwikpass-login kp-login gokwik-login";
    triggerBtn.setAttribute("data-kwikpass-login", "true");
    triggerBtn.style.position = "fixed";
    triggerBtn.style.left = "-9999px";
    triggerBtn.style.opacity = "0";
    triggerBtn.style.pointerEvents = "none";
    document.body.appendChild(triggerBtn);
  }
  triggerBtn.click();

  // 6. Polling retry for when script is still initializing
  let tries = 0;
  const timer = setInterval(() => {
    tries++;
    if (typeof window.loginFunctions?.kwikForm === "function") {
      clearInterval(timer);
      window.loginFunctions.kwikForm();
    } else if (tries > 8) {
      clearInterval(timer);
      const kpIframe = document.querySelector('iframe[src*="gokwik"], iframe[src*="kwikpass"], iframe[id*="gokwik"], iframe[class*="iframe-kf"], div[class*="kp-modal"]');
      if (!kpIframe) {
        openKwikPassIframeModal();
      }
    }
  }, 250);
};

/**
 * Builds the URL for the GoKwik KwikPass login popup iframe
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

    const token = raw.token || raw.KWIKUSERTOKEN || raw.kp_token || "";
    const phone = raw.phone || raw.kcPhone || raw.phoneNumber || raw.mobile || "";
    const email = raw.email || "";
    const name = raw.name || raw.firstName || (phone ? `Customer (${phone.slice(-4)})` : "Client");

    const customerProfile = {
      id: raw.id || (phone ? `kp_${phone.replace(/\D/g, "")}` : `kp_${Date.now()}`),
      firstName: name,
      lastName: raw.lastName || "",
      displayName: name,
      phone: phone,
      email: email,
      token: token,
      isKwikPass: true,
      authenticatedAt: new Date().toISOString()
    };

    if (token) {
      localStorage.setItem("KWIKUSERTOKEN", token);
      localStorage.setItem("inam_shopify_customer_token", token);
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
