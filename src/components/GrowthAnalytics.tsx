"use client";

import { useEffect } from "react";
import { Analytics } from "@vercel/analytics/next";
import { track } from "@vercel/analytics";
import { SpeedInsights } from "@vercel/speed-insights/next";

const eventsEnabled = process.env.NEXT_PUBLIC_GROWTH_EVENTS_ENABLED === "true";
const knownEvents = new Set([
  "follow", "rss", "marketplace_active", "marketplace_sold", "download", "newsletter_submit",
]);

function redactEvent<T extends { url: string }>(event: T): T | null {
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

/** Optional paid-plan events never contain email addresses, tool inputs or search terms. */
export default function GrowthAnalytics() {
  useEffect(() => {
    if (!eventsEnabled || navigator.doNotTrack === "1") return;
    const send = (event: Event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const marked = target.closest<HTMLElement>("[data-growth]");
      let action = marked?.dataset.growth;
      const link = target.closest<HTMLAnchorElement>("a[rel~=sponsored]");
      if (!action && link) action = "affiliate_click";
      if (!action || (!knownEvents.has(action) && action !== "affiliate_click")) return;
      if (action === "newsletter_submit" && event.type !== "submit") return;
      const data: Record<string, string> = { page: window.location.pathname };
      if (link) {
        try {
          data.merchant = new URL(link.href).hostname;
        } catch {
          return;
        }
      }
      try {
        track(`Collector ${action}`, data);
      } catch {
        // Measurement must never block navigation.
      }
    };
    document.addEventListener("click", send);
    document.addEventListener("submit", send);
    return () => {
      document.removeEventListener("click", send);
      document.removeEventListener("submit", send);
    };
  }, []);

  return <><Analytics beforeSend={redactEvent} /><SpeedInsights beforeSend={redactEvent} /></>;
}
