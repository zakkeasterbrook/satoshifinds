export const ANALYTICS_CONSENT_KEY = "satoshifinds:analytics-consent:v1";

const deniedConsent = {
  analytics_storage: "denied",
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
};
const eventNames = {
  "Collector affiliate_click": "collector_affiliate_click",
  "Collector shop_ebay_search": "collector_shop_ebay_search",
  "Collector shop_ebay_sold_search": "collector_shop_ebay_sold_search",
  "Collector shop_ebay_photo": "collector_shop_ebay_photo",
  "Collector shop_ebay_photo_credit": "collector_shop_ebay_photo_credit",
  "Collector shop_amazon_product": "collector_shop_amazon_product",
  "Collector shop_amazon_search": "collector_shop_amazon_search",
  "Collector follow": "collector_follow",
  "Collector rss": "collector_rss",
  "Collector marketplace_active": "collector_marketplace_active",
  "Collector marketplace_sold": "collector_marketplace_sold",
  "Collector download": "collector_download",
  "Collector newsletter_submit": "collector_newsletter_submit",
  "Collector submit_cta": "collector_submit_cta",
};
const editorialId = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function validMeasurementId(value) {
  return typeof value === "string" && /^G-[A-Z0-9]{6,20}$/.test(value);
}

/** Query strings, fragments and URL credentials never enter analytics. */
export function analyticsUrl(value, base) {
  try {
    const url = new URL(value, base);
    if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) return "";
    url.search = "";
    url.hash = "";
    return url.toString();
  } catch {
    return "";
  }
}

/** Keep Vercel's established events intact and send only a bounded GA4 copy. */
export function googleEventForMeasurement(measurement) {
  const name = eventNames[measurement?.name];
  if (typeof name !== "string") return null;
  const properties = {};
  for (const [key, limit] of [["product_id", 80], ["placement", 100]]) {
    const value = measurement.properties?.[key];
    if (typeof value === "string" && value.length <= limit && editorialId.test(value)) properties[key] = value;
  }
  const merchant = measurement.properties?.merchant;
  if (typeof merchant === "string" && merchant.length <= 100 && /^(?:[a-z0-9-]+\.)+[a-z]{2,63}$/.test(merchant)) properties.merchant = merchant;
  if (name.startsWith("collector_shop_ebay_")) properties.merchant = "ebay.com";
  if (name.startsWith("collector_shop_amazon_")) properties.merchant = "amazon.com";
  return { name, properties };
}

/** Browser dependencies are injected so consent and event behavior can be tested without sending traffic. */
export function createGoogleAnalytics(measurementId, browser) {
  const enabled = validMeasurementId(measurementId);
  // A fixed, opt-in QA flag labels our connection checks without accepting arbitrary event data.
  const qa = new URLSearchParams(browser.location.search || "").get("sf_analytics_test") === "1"
    ? { debug_mode: true, traffic_type: "internal" }
    : {};
  let initialized = false;
  let lastPage = "";
  let lastReferrer = "";
  let consent = readStoredConsent();

  function isBlocked() {
    return browser.navigator.doNotTrack === "1" || browser.navigator.globalPrivacyControl === true;
  }

  function readStoredConsent() {
    try {
      const value = browser.localStorage.getItem(ANALYTICS_CONSENT_KEY);
      return value === "granted" || value === "denied" ? value : null;
    } catch {
      return null;
    }
  }

  function getConsent() {
    return isBlocked() ? "denied" : consent;
  }

  function command(...args) {
    try {
      browser.gtag(...args);
      return true;
    } catch {
      return false;
    }
  }

  function clearCookies() {
    // Only this property's GA cookies. Other services and preferences are untouched.
    const names = ["_ga", `_ga_${measurementId.slice(2)}`];
    const hostname = browser.location.hostname;
    const domains = new Set(["", hostname, `.${hostname}`]);
    if (hostname === "satoshifinds.org" || hostname.endsWith(".satoshifinds.org")) domains.add(".satoshifinds.org");
    for (const name of names) for (const domain of domains) {
      try {
        browser.document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax${domain ? `; Domain=${domain}` : ""}`;
      } catch {
        // Browser cookie restrictions must not affect the visitor's choice.
      }
    }
  }

  function applyConsent() {
    const allowed = enabled && getConsent() === "granted";
    browser[`ga-disable-${measurementId}`] = !allowed;
    if (initialized) command("consent", "update", { ...deniedConsent, analytics_storage: allowed ? "granted" : "denied" });
    if (!allowed) {
      lastPage = "";
      lastReferrer = "";
      if (enabled) clearCookies();
    }
    return allowed;
  }

  function setConsent(choice) {
    if (choice !== "granted" && choice !== "denied") return getConsent();
    consent = isBlocked() ? "denied" : choice;
    try {
      browser.localStorage.setItem(ANALYTICS_CONSENT_KEY, consent);
    } catch {
      // Honor this visit's choice even if preference storage is unavailable.
    }
    applyConsent();
    return getConsent();
  }

  function syncConsent() {
    consent = readStoredConsent();
    applyConsent();
    return getConsent();
  }

  function pageContext(pathname) {
    const page = analyticsUrl(pathname, browser.location.origin);
    if (!page || new URL(page).origin !== browser.location.origin) return null;
    return {
      page_location: page,
      page_referrer: lastPage && lastPage !== page ? lastPage : lastReferrer || analyticsUrl(browser.document.referrer),
      page_path: new URL(page).pathname,
      // Document titles may contain archive search terms. A static title keeps those local.
      page_title: "Satoshi Finds",
      ...qa,
    };
  }

  function initialize(context) {
    if (!enabled || getConsent() !== "granted") {
      if (initialized) applyConsent();
      return false;
    }
    if (initialized) return true;
    try {
      browser.dataLayer = browser.dataLayer || [];
      if (!Array.isArray(browser.dataLayer)) return false;
      browser.gtag = browser.gtag || function () { browser.dataLayer.push(arguments); };
      browser[`ga-disable-${measurementId}`] = false;
      command("consent", "default", deniedConsent);
      command("js", new Date());
      command("consent", "update", { ...deniedConsent, analytics_storage: "granted" });
      command("config", measurementId, {
        ...context,
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        cookie_flags: "SameSite=Lax;Secure",
      });
      const script = browser.document.createElement("script");
      script.id = "satoshifinds-google-tag";
      script.async = true;
      script.referrerPolicy = "origin";
      script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
      browser.document.head.appendChild(script);
      initialized = true;
      return true;
    } catch {
      return false;
    }
  }

  function pageView(pathname) {
    const context = pageContext(pathname);
    if (!context || (lastPage === context.page_location && getConsent() === "granted")) return false;
    const wasInitialized = initialized;
    if (!initialize(context)) return false;
    if (wasInitialized) command("config", measurementId, { ...context, update: true, send_page_view: false });
    if (!command("event", "page_view", { ...context, send_to: measurementId })) return false;
    lastReferrer = context.page_referrer;
    lastPage = context.page_location;
    return true;
  }

  function track(measurement, pathname) {
    const event = googleEventForMeasurement(measurement);
    const context = pageContext(pathname);
    if (!event || !context || !enabled || getConsent() !== "granted") {
      if (initialized && getConsent() !== "granted") applyConsent();
      return false;
    }
    pageView(pathname);
    if (!initialized) return false;
    return command("event", event.name, { ...context, ...event.properties, send_to: measurementId });
  }

  return { getConsent, isBlocked, setConsent, syncConsent, pageView, track };
}
