"use client";

import { useEffect } from "react";
import { Analytics } from "@vercel/analytics/next";
import { track } from "@vercel/analytics";
import { SpeedInsights } from "@vercel/speed-insights/next";
import GoogleAnalytics from "./GoogleAnalytics";
import { getGoogleAnalytics, trackGoogleInteraction } from "../lib/google-analytics";

const eventsEnabled = process.env.NEXT_PUBLIC_GROWTH_EVENTS_ENABLED === "true";
const knownEvents = new Set([
  "follow", "rss", "marketplace_active", "marketplace_sold", "download", "newsletter_submit", "submit_cta",
]);
const productActions = new Set(["product_photo", "product_photo_credit", "product_view", "product_search", "product_sold_search"]);
const productEvents: Record<string, string> = {
  "ebay:product_photo": "Collector shop_ebay_photo",
  "ebay:product_photo_credit": "Collector shop_ebay_photo_credit",
  "ebay:product_sold_search": "Collector shop_ebay_sold_search",
  "ebay:product_search": "Collector shop_ebay_search",
  "amazon:product_view": "Collector shop_amazon_product",
  "amazon:product_search": "Collector shop_amazon_search",
};
const editorialId = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function redactEvent<T extends { url: string }>(event: T): T | null {
  if (typeof navigator !== "undefined" && navigator.doNotTrack === "1") return null;
  try {
    const url = new URL(event.url);
    url.search = "";
    url.hash = "";
    return { ...event, url: url.toString() };
  } catch {
    return null;
  }
}

type GrowthInteraction = {
  action?: string;
  eventType: string;
  href?: string;
  sponsored: boolean;
  productId?: string;
  placement?: string;
  pagePath: string;
};

/** Only server-authored editorial labels become product properties, never URL parameters. */
export function growthEventForInteraction(input: GrowthInteraction): { name: string; properties: Record<string, string> } | null {
  const action = input.action || (input.sponsored ? "affiliate_click" : "");
  if (!["click", "auxclick", "submit"].includes(input.eventType)) return null;
  if (action === "newsletter_submit" ? input.eventType !== "submit" : input.eventType === "submit") return null;

  let destination: URL | undefined;
  if (input.href) {
    try {
      destination = new URL(input.href);
      if (destination.protocol !== "https:" || destination.username || destination.password) return null;
    } catch {
      return null;
    }
  }

  if (productActions.has(action)) {
    if (!destination || !input.productId || !input.placement) return null;
    if (input.productId.length > 80 || input.placement.length > 160) return null;
    if (!editorialId.test(input.productId) || !editorialId.test(input.placement)) return null;
    const host = destination.hostname;
    const merchant = host === "ebay.com" || host === "www.ebay.com"
      ? "ebay"
      : host === "amazon.com" || host.endsWith(".amazon.com")
        ? "amazon"
        : "";
    const name = productEvents[`${merchant}:${action}`];
    if (!name) return null;
    return { name, properties: { product_id: input.productId, placement: input.placement } };
  }

  if (!knownEvents.has(action) && action !== "affiliate_click") return null;
  const properties: Record<string, string> = { page: input.pagePath.split(/[?#]/, 1)[0] };
  if (input.sponsored && destination) properties.merchant = destination.hostname;
  if (action === "submit_cta" && input.placement && input.placement.length <= 100 && editorialId.test(input.placement)) properties.placement = input.placement;
  return { name: `Collector ${action}`, properties };
}

/** Curated events never contain email addresses, tool inputs or search terms. */
export default function GrowthAnalytics() {
  useEffect(() => {
    if ((!eventsEnabled && !getGoogleAnalytics()) || navigator.doNotTrack === "1") return;
    const send = (event: Event) => {
      if (navigator.doNotTrack === "1") return;
      if (event.type === "auxclick" && (!(event instanceof MouseEvent) || event.button !== 1)) return;
      if (event.type === "click" && event instanceof MouseEvent && event.button !== 0) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const marked = target.closest<HTMLElement>("[data-growth]");
      const link = target.closest<HTMLAnchorElement>("a[href]");
      const measurement = growthEventForInteraction({
        action: marked?.dataset.growth,
        eventType: event.type,
        href: link?.href,
        sponsored: link?.relList.contains("sponsored") || false,
        productId: link?.dataset.productId,
        placement: link?.dataset.placement,
        pagePath: window.location.pathname,
      });
      if (!measurement) return;
      if (eventsEnabled) {
        try {
          track(measurement.name, measurement.properties);
        } catch {
          // Measurement must never block navigation.
        }
      }
      trackGoogleInteraction(measurement, window.location.pathname);
    };
    document.addEventListener("click", send);
    document.addEventListener("auxclick", send);
    document.addEventListener("submit", send);
    return () => {
      document.removeEventListener("click", send);
      document.removeEventListener("auxclick", send);
      document.removeEventListener("submit", send);
    };
  }, []);

  return <><Analytics beforeSend={redactEvent} /><SpeedInsights beforeSend={redactEvent} /><GoogleAnalytics /></>;
}
