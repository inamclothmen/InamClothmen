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

  // 2. If SDK native function exists, call it directly
  if (typeof window.gokwikSdk?.openLoginModal === "function") {
    window.gokwikSdk.openLoginModal();
    return;
  }
  if (typeof window.open_login_modal === "function") {
    window.open_login_modal();
    return;
  }
  if (typeof window.triggerKwikPassLogin === "function") {
    window.triggerKwikPassLogin();
    return;
  }

  // 3. Dispatch native GoKwik KwikPass events
  window.dispatchEvent(new CustomEvent("openLoginModal"));
  window.dispatchEvent(new CustomEvent("kp_open_login_modal"));
  window.dispatchEvent(new CustomEvent("open_login_modal"));

  // 4. Trigger click on hidden button with GoKwik classes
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
