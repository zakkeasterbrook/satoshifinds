"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { LotView } from "../lib/live-auctions";
import LiveLots from "./LiveLots";
import styles from "./EbayListings.module.css";

/**
 * "Live on eBay" for article pages: card and sealed auctions matching the
 * article's subject. Article HTML is cached for an hour, so lots are fetched
 * after the module nears the viewport and are never part of the cached page.
 * Renders nothing when there are no matching lots.
 */
export default function LiveOnEbay({ slug }: { slug: string }) {
  const sentinel = useRef<HTMLDivElement>(null);
  const [lots, setLots] = useState<LotView[]>([]);

  useEffect(() => {
    const node = sentinel.current;
    if (!node) return;
    const controller = new AbortController();
    const load = () => {
      fetch(`/api/live-lots?slug=${encodeURIComponent(slug)}`, { signal: controller.signal })
        .then((response) => (response.ok ? response.json() : { lots: [] }))
        .then((body: { lots?: LotView[] }) => setLots(Array.isArray(body.lots) ? body.lots : []))
        .catch(() => undefined);
    };
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        load();
      }
    }, { rootMargin: "800px 0px" });
    observer.observe(node);
    return () => {
      observer.disconnect();
      controller.abort();
    };
  }, [slug]);

  const headingId = `live-ebay-${slug}`;
  return (
    <div ref={sentinel}>
      {lots.length > 0 && (
        <LiveLots
          lots={lots}
          titleTag="h3"
          frame={(list) => (
            <section className={styles.section} aria-labelledby={headingId}>
              <header className={styles.header}>
                <p className={styles.eyebrow}>LIVE ON EBAY</p>
                <h2 className={styles.heading} id={headingId}>Auctions ending soon</h2>
                <p className={styles.disclosure}>
                  Paid link. We may earn a commission if you buy. <Link href="/affiliate-disclosure">Affiliate disclosure</Link>.
                </p>
                <p className={styles.description}>
                  Card and sealed auctions that match this article, ending soonest first. Each one comes down when it ends. More on <Link href="/ending-soon">Ending soon</Link>.
                </p>
              </header>
              {list}
            </section>
          )}
        />
      )}
    </div>
  );
}
