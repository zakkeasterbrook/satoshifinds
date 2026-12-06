import assert from "node:assert/strict";
import test from "node:test";
import {
  ANALYTICS_CONSENT_KEY,
  analyticsUrl,
  createGoogleAnalytics,
  googleEventForMeasurement,
  validMeasurementId,
} from "../src/lib/google-analytics-core.mjs";

const ID = "G-TEST123456";

function browserMock({ consent, url = "https://www.satoshifinds.org/gifts", referrer = "https://www.google.com/search?q=private+search#private", dnt, gpc, storageError = false } = {}) {
  const values = new Map(consent ? [[ANALYTICS_CONSENT_KEY, consent]] : []);
  const scripts = [];
  const cookies = [];
  const document = {
    referrer,
    title: "Private archive search: person@example.com",
    createElement(tag) { assert.equal(tag, "script"); return {}; },
    head: { appendChild(script) { scripts.push(script); } },
    set cookie(value) { cookies.push(value); },
  };
  const browser = {
    location: new URL(url),
    navigator: { doNotTrack: dnt, globalPrivacyControl: gpc },
    document,
    localStorage: {
      getItem(key) { if (storageError) throw Error("Storage denied"); return values.get(key) ?? null; },
      setItem(key, value) { if (storageError) throw Error("Storage denied"); values.set(key, value); },
    },
  };
  const commands = () => (browser.dataLayer || []).map((args) => Array.from(args));
  const events = (name) => commands().filter((args) => args[0] === "event" && (!name || args[1] === name));
  return { browser, values, scripts, cookies, commands, events };
}

test("only a valid public GA4 ID can initialize tracking", () => {
  assert.equal(validMeasurementId(ID), true);
  for (const id of ["", "GTM-123456", "G-123<script>", "G-TEST123456?x=1", " G-TEST123456", null]) {
    assert.equal(validMeasurementId(id), false);
    const mock = browserMock({ consent: "granted" });
    const client = createGoogleAnalytics(id || "", mock.browser);
    assert.equal(client.pageView("/gifts"), false);
    assert.equal(mock.scripts.length, 0);
    assert.equal(mock.events().length, 0);
  }
});

test("no Google tag, commands or events before consent or after an initial decline", () => {
  for (const stored of [undefined, "denied", "invalid"]) {
    const mock = browserMock({ consent: stored });
    const client = createGoogleAnalytics(ID, mock.browser);
    assert.equal(client.pageView("/gifts"), false);
    assert.equal(client.track({ name: "Collector affiliate_click", properties: { merchant: "www.ebay.com" } }, "/gifts"), false);
    client.setConsent("denied");
    assert.equal(client.pageView("/gifts"), false);
    assert.equal(mock.scripts.length, 0);
    assert.deepEqual(mock.commands(), []);
  }
});

test("grant loads one tag with denied advertising permissions and no automatic pageview", () => {
  const mock = browserMock();
  const client = createGoogleAnalytics(ID, mock.browser);
  client.setConsent("granted");
  assert.equal(client.pageView("/gifts?email=person@example.com#secret"), true);
  assert.equal(mock.values.get(ANALYTICS_CONSENT_KEY), "granted");
  assert.equal(mock.scripts.length, 1);
  assert.deepEqual(mock.scripts[0], {
    id: "satoshifinds-google-tag",
    async: true,
    referrerPolicy: "origin",
    src: `https://www.googletagmanager.com/gtag/js?id=${ID}`,
  });
  const defaults = mock.commands().find((args) => args[0] === "consent" && args[1] === "default")[2];
  assert.deepEqual(defaults, { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
  const granted = mock.commands().find((args) => args[0] === "consent" && args[1] === "update")[2];
  assert.deepEqual(granted, { ...defaults, analytics_storage: "granted" });
  const config = mock.commands().find((args) => args[0] === "config")[2];
  assert.equal(config.send_page_view, false);
  assert.equal(config.allow_google_signals, false);
  assert.equal(config.allow_ad_personalization_signals, false);
  assert.equal(mock.events("page_view").length, 1);
  assert.equal(mock.events("page_view")[0][2].page_title, "Satoshi Finds");
  assert.equal(mock.events("page_view")[0][2].page_location, "https://www.satoshifinds.org/gifts");
  assert.equal(mock.events("page_view")[0][2].page_referrer, "https://www.google.com/search");
  assert.doesNotMatch(JSON.stringify(mock.commands()), /person@|private\+search|#secret|email=/);
});

test("effect remounts and query-only changes do not duplicate pageviews; navigation and back do", () => {
  const mock = browserMock({ consent: "granted" });
  const client = createGoogleAnalytics(ID, mock.browser);
  assert.equal(client.pageView("/gifts"), true);
  assert.equal(client.pageView("/gifts"), false);
  assert.equal(client.pageView("/gifts?sort=anything#section"), false);
  assert.equal(client.pageView("/blog/vintage-pokemon-christmas-gifts"), true);
  assert.equal(client.pageView("/gifts"), true);
  assert.equal(mock.scripts.length, 1);
  assert.equal(mock.events("page_view").length, 3);
  const configs = mock.commands().filter((args) => args[0] === "config");
  assert.equal(configs.length, 3);
  assert.equal(configs[1][2].update, true);
  assert.equal(configs[2][2].send_page_view, false);
  assert.equal(mock.events("page_view")[1][2].page_referrer, "https://www.satoshifinds.org/gifts");
  assert.equal(mock.events("page_view")[2][2].page_referrer, "https://www.satoshifinds.org/blog/vintage-pokemon-christmas-gifts");
});

test("withdrawal disables collection, clears own cookies and survives another visit", () => {
  const mock = browserMock({ consent: "granted" });
  const client = createGoogleAnalytics(ID, mock.browser);
  client.pageView("/gifts");
  client.setConsent("denied");
  assert.equal(mock.browser[`ga-disable-${ID}`], true);
  assert.equal(client.pageView("/blog"), false);
  assert.equal(client.track({ name: "Collector follow", properties: {} }, "/blog"), false);
  assert.equal(mock.events().length, 1);
  assert.equal(mock.values.get(ANALYTICS_CONSENT_KEY), "denied");
  assert.ok(mock.cookies.some((cookie) => cookie.startsWith("_ga=;") && cookie.includes("Domain=.satoshifinds.org")));
  assert.ok(mock.cookies.every((cookie) => cookie.startsWith("_ga=;") || cookie.startsWith("_ga_TEST123456=;")));
  const nextVisit = browserMock({ consent: mock.values.get(ANALYTICS_CONSENT_KEY) });
  assert.equal(createGoogleAnalytics(ID, nextVisit.browser).pageView("/gifts"), false);
  assert.equal(nextVisit.scripts.length, 0);
  client.setConsent("granted");
  assert.equal(client.pageView("/blog"), true);
  assert.equal(mock.scripts.length, 1);
});

test("cross-tab consent changes take effect and an explicit choice survives blocked storage for this visit", () => {
  const mock = browserMock({ consent: "granted" });
  const client = createGoogleAnalytics(ID, mock.browser);
  client.pageView("/gifts");
  mock.values.set(ANALYTICS_CONSENT_KEY, "denied");
  assert.equal(client.syncConsent(), "denied");
  assert.equal(client.pageView("/blog"), false);
  const restricted = browserMock({ storageError: true });
  const restrictedClient = createGoogleAnalytics(ID, restricted.browser);
  assert.equal(restrictedClient.getConsent(), null);
  assert.equal(restrictedClient.setConsent("granted"), "granted");
  assert.equal(restrictedClient.pageView("/gifts"), true);
  restrictedClient.setConsent("denied");
  assert.equal(restrictedClient.pageView("/blog"), false);
});

test("Do Not Track and Global Privacy Control override a saved or requested grant", () => {
  for (const privacy of [{ dnt: "1" }, { gpc: true }]) {
    const mock = browserMock({ consent: "granted", ...privacy });
    const client = createGoogleAnalytics(ID, mock.browser);
    assert.equal(client.isBlocked(), true);
    assert.equal(client.getConsent(), "denied");
    assert.equal(client.setConsent("granted"), "denied");
    assert.equal(client.pageView("/gifts"), false);
    assert.equal(mock.scripts.length, 0);
  }
  const mock = browserMock({ consent: "granted" });
  const client = createGoogleAnalytics(ID, mock.browser);
  client.pageView("/gifts");
  mock.browser.navigator.doNotTrack = "1";
  assert.equal(client.pageView("/gifts"), false);
  assert.equal(mock.browser[`ga-disable-${ID}`], true);
  assert.equal(mock.events().length, 1);
});

test("URL redaction rejects credentials and non-web protocols and does not accept another site's path", () => {
  assert.equal(analyticsUrl("https://www.bing.com/search?q=private#secret"), "https://www.bing.com/search");
  for (const url of ["javascript:alert(1)", "mailto:person@example.com", "https://user:password@example.com/", "not a url"]) assert.equal(analyticsUrl(url), "");
  const mock = browserMock({ consent: "granted" });
  assert.equal(createGoogleAnalytics(ID, mock.browser).pageView("https://other.example/gifts"), false);
  assert.equal(mock.scripts.length, 0);
});

test("curated shopping mappings preserve exact product and placement labels without raw inputs or revenue", () => {
  const original = {
    name: "Collector shop_ebay_search",
    properties: {
      product_id: "base1-charizard-unlimited",
      placement: "vintage-gifts-psa8-active",
      href: "https://www.ebay.com/sch/i.html?_nkw=private",
      email: "person@example.com",
      revenue: "1000",
      page: "/gifts?q=private",
    },
  };
  const before = structuredClone(original);
  assert.deepEqual(googleEventForMeasurement(original), {
    name: "collector_shop_ebay_search",
    properties: { product_id: "base1-charizard-unlimited", placement: "vintage-gifts-psa8-active", merchant: "ebay.com" },
  });
  assert.deepEqual(original, before, "The Vercel measurement object must remain untouched");
  for (const [old, next] of [
    ["Collector affiliate_click", "collector_affiliate_click"],
    ["Collector shop_ebay_sold_search", "collector_shop_ebay_sold_search"],
    ["Collector shop_ebay_photo", "collector_shop_ebay_photo"],
    ["Collector shop_ebay_photo_credit", "collector_shop_ebay_photo_credit"],
    ["Collector shop_amazon_product", "collector_shop_amazon_product"],
    ["Collector shop_amazon_search", "collector_shop_amazon_search"],
  ]) assert.equal(googleEventForMeasurement({ name: old, properties: {} }).name, next);
  assert.equal(googleEventForMeasurement({ name: "purchase", properties: { value: "100" } }), null);
  assert.equal(googleEventForMeasurement({ name: "Collector unreviewed_event", properties: {} }), null);
  assert.equal(googleEventForMeasurement({ name: "toString", properties: {} }), null);
  assert.deepEqual(googleEventForMeasurement({ name: "Collector affiliate_click", properties: { merchant: "person@example.com", placement: "a".repeat(101), product_id: "private input" } }).properties, {});
});

test("an internal follow event tests collection without visiting an affiliate merchant", () => {
  const mock = browserMock({ consent: "granted" });
  const client = createGoogleAnalytics(ID, mock.browser);
  client.pageView("/gifts");
  assert.equal(client.track({ name: "Collector follow", properties: { page: "/gifts?private=1" } }, "/gifts?private=1"), true);
  assert.equal(mock.events("page_view").length, 1);
  assert.equal(mock.events("collector_follow").length, 1);
  assert.equal(mock.events("collector_follow")[0][2].page_location, "https://www.satoshifinds.org/gifts");
  assert.doesNotMatch(JSON.stringify(mock.events()), /private=|purchase|revenue/);
});

test("only the exact fixed QA flag labels test traffic and it never appears in page URLs", () => {
  for (const [query, expected] of [["?sf_analytics_test=1", true], ["?sf_analytics_test=anything", false], ["?sf_analytics_test=01", false], ["", false]]) {
    const mock = browserMock({ consent: "granted", url: `https://www.satoshifinds.org/privacy${query}` });
    const client = createGoogleAnalytics(ID, mock.browser);
    client.pageView(`/privacy${query}`);
    const props = mock.events("page_view")[0][2];
    assert.equal(props.debug_mode === true, expected);
    assert.equal(props.traffic_type === "internal", expected);
    assert.equal(props.page_location, "https://www.satoshifinds.org/privacy");
    assert.equal(props.page_path, "/privacy");
    assert.doesNotMatch(JSON.stringify(mock.commands()), /sf_analytics_test/);
  }
});

test("tag or measurement failures are contained", () => {
  const mock = browserMock({ consent: "granted" });
  mock.browser.document.head.appendChild = () => { throw Error("Blocked by browser"); };
  const client = createGoogleAnalytics(ID, mock.browser);
  assert.doesNotThrow(() => client.pageView("/gifts"));
  assert.equal(client.track({ name: "Collector follow", properties: {} }, "/gifts"), false);
  const gtagFailure = browserMock({ consent: "granted" });
  gtagFailure.browser.gtag = () => { throw Error("Tracking unavailable"); };
  const failedClient = createGoogleAnalytics(ID, gtagFailure.browser);
  assert.equal(failedClient.pageView("/gifts"), false);
  assert.doesNotThrow(() => failedClient.setConsent("denied"));
});

test("affiliate clicks keep editorial placement and slug labels for buy boxes", () => {
  assert.deepEqual(
    googleEventForMeasurement({ name: "Collector affiliate_click", properties: { merchant: "www.ebay.com", placement: "buybox-intro-buy", slug: "umbreon-vmax-alt-art-215-203-value", page: "/blog/x" } }).properties,
    { placement: "buybox-intro-buy", slug: "umbreon-vmax-alt-art-215-203-value", merchant: "www.ebay.com" },
  );
  assert.deepEqual(googleEventForMeasurement({ name: "Collector affiliate_click", properties: { slug: "Not A Slug?" } }).properties, {});
});
