"use client";
import { useEffect } from "react";
import { monetization } from "../lib/monetization";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

// Google AdSense slot. Renders nothing, and loads no ad script, until
// NEXT_PUBLIC_ADSENSE_CLIENT_ID is set. NEXT_PUBLIC_ADSENSE_SLOT is optional;
// without it AdSense auto-places the unit.
export default function AdSlot({ label = "Advertisement" }: { label?: string }) {
  const client = monetization.adsenseClient;
  const slot = monetization.adsenseSlot;

  useEffect(() => {
    if (!client) return;
    const src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`;
    if (!document.querySelector(`script[src="${src}"]`)) {
      const script = document.createElement("script");
      script.async = true;
      script.crossOrigin = "anonymous";
      script.src = src;
      document.head.appendChild(script);
    }
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      /* ad blockers and duplicate pushes are harmless */
    }
  }, [client]);

  if (!client) return null;
  return (
    <aside className="ad-slot" aria-label={label}>
      <small>{label}</small>
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={client}
        {...(slot ? { "data-ad-slot": slot } : {})}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
