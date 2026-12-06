"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { ANALYTICS_CONSENT_KEY, type AnalyticsConsent } from "../lib/google-analytics-core.mjs";
import { getGoogleAnalytics } from "../lib/google-analytics";
import styles from "./GoogleAnalytics.module.css";

export default function GoogleAnalytics() {
  const pathname = usePathname() || "/";
  const [ready, setReady] = useState(false);
  const [consent, setConsent] = useState<AnalyticsConsent>(null);
  const [blocked, setBlocked] = useState(false);
  const [open, setOpen] = useState(false);
  const settingsButton = useRef<HTMLButtonElement>(null);
  const panelHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const analytics = getGoogleAnalytics();
    if (!analytics) return;
    setConsent(analytics.getConsent());
    setBlocked(analytics.isBlocked());
    setOpen(analytics.getConsent() === null && !analytics.isBlocked());
    setReady(true);
    const sync = (event: StorageEvent) => {
      if (event.key !== ANALYTICS_CONSENT_KEY && event.key !== null) return;
      const choice = analytics.syncConsent();
      setConsent(choice);
      setBlocked(analytics.isBlocked());
      setOpen(choice === null && !analytics.isBlocked());
      analytics.pageView(window.location.pathname);
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  useEffect(() => {
    getGoogleAnalytics()?.pageView(pathname);
  }, [pathname]);

  function choose(choice: "granted" | "denied") {
    const analytics = getGoogleAnalytics();
    if (!analytics) return;
    setConsent(analytics.setConsent(choice));
    setBlocked(analytics.isBlocked());
    analytics.pageView(pathname);
    setOpen(false);
    settingsButton.current?.focus({ preventScroll: true });
  }

  if (!ready) return null;
  return <>
    <div className={styles.settings}>
      <button ref={settingsButton} type="button" aria-expanded={open} aria-controls="analytics-choices" onClick={() => {
        setOpen(!open);
        if (!open) requestAnimationFrame(() => panelHeading.current?.focus({ preventScroll: true }));
      }}>Analytics choices</button>
    </div>
    {open && <section id="analytics-choices" className={styles.panel} aria-labelledby="analytics-choices-title">
      <h2 id="analytics-choices-title" ref={panelHeading} tabIndex={-1}>Optional analytics</h2>
      {blocked ? <p>Your browser&rsquo;s privacy preference keeps Google Analytics off.</p> : <p>Allow Google Analytics cookies to help us understand which guides and shopping links readers use? We keep search terms and form entries out of analytics. You can change this choice anytime.</p>}
      <p className={styles.detail}><Link href="/privacy#google-analytics">How analytics works</Link>{consent !== null && <> · Currently {consent === "granted" ? "allowed" : "off"}</>}</p>
      <div className={styles.actions}>
        {blocked ? <button type="button" onClick={() => choose("denied")}>Done</button> : <>
          <button type="button" onClick={() => choose("denied")}>Decline analytics</button>
          <button type="button" onClick={() => choose("granted")}>Allow analytics</button>
        </>}
      </div>
    </section>}
  </>;
}
