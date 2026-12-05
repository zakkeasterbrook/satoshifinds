"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

type XWidgetsApi = { widgets: { load: (element?: HTMLElement) => void } };

declare global {
  interface Window {
    twttr?: XWidgetsApi;
  }
}

export const X_WIDGETS_SCRIPT_ID = "x-widgets";
export const X_WIDGETS_SRC = "https://platform.twitter.com/widgets.js";

export function loadXWidgets(element?: HTMLElement) {
  window.twttr?.widgets.load(element);
}

type Strategy = "lazyOnload" | "afterInteractive";

// Loads widgets.js once (shared Script id with XFeed) and upgrades any
// blockquote.twitter-tweet on the page. Re-runs after client navigations
// because onReady does not fire again when the script is already present.
export default function XWidgets({
  strategy = "lazyOnload",
  onReady,
  onError,
}: {
  strategy?: Strategy;
  onReady?: () => void;
  onError?: () => void;
} = {}) {
  const pathname = usePathname();

  useEffect(() => {
    loadXWidgets();
    const frame = window.requestAnimationFrame(() => loadXWidgets());
    return () => window.cancelAnimationFrame(frame);
  }, [pathname]);

  return (
    <Script
      id={X_WIDGETS_SCRIPT_ID}
      src={X_WIDGETS_SRC}
      strategy={strategy}
      onReady={() => {
        loadXWidgets();
        onReady?.();
      }}
      onError={onError}
    />
  );
}
