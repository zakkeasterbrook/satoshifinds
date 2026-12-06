"use client";

import { useEffect, useState } from "react";
import { applyShopFilters, formatCountdownShort } from "../lib/shop-format.mjs";
import type { ShopListingView } from "../lib/shop";
import { useShopFilters } from "./ShopFilters";
import styles from "./Shop.module.css";

const money = (value: number, currency: string) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: value >= 1000 ? 0 : 2 }).format(value);

/**
 * Live eBay listings for one shop row. eBay reuses an ended auction's URL for
 * another item, so each auction is removed at its end time (less one minute);
 * the server has already dropped auctions within five minutes of ending.
 * `fallback` (the curated search tiles) shows when nothing is left.
 */
export default function ShopListingGrid({ listings, fallback, priority = false, compact = false }: {
  listings: ShopListingView[];
  fallback: React.ReactNode;
  priority?: boolean;
  compact?: boolean;
}) {
  const filters = useShopFilters();
  const [now, setNow] = useState<number | null>(null);
  const hasAuctions = listings.some((item) => item.endTime);

  useEffect(() => {
    if (!hasAuctions) return;
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [hasAuctions]);

  const live = now === null ? listings : listings.filter((item) => !item.endTime || Date.parse(item.endTime) - 60_000 > now);
  const visible = applyShopFilters(live, filters, now ?? 0);

  if (!live.length) return <>{fallback}</>;
  if (!visible.length) return <p className={styles.noMatch}>No listings in this row match those filters.</p>;

  return (
    <ul className={`${styles.grid} ${compact ? styles.gridCompact : ""}`}>
      {visible.map((item, index) => {
        const left = item.endTime && now !== null ? Date.parse(item.endTime) - 60_000 - now : null;
        const urgent = left !== null && left < 3_600_000;
        return (
          <li key={item.itemId} id={item.itemId} className={styles.card}>
            <a className={styles.photo} href={item.href} target="_blank" rel={item.rel} tabIndex={-1} aria-hidden="true" data-growth="marketplace_active">
              {/* eBay-hosted listing photo; next/image would proxy a third-party photo through our own function. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.image} alt="" width={500} height={500} loading={priority && index < 2 ? "eager" : "lazy"} fetchPriority={priority && index === 0 ? "high" : "auto"} decoding="async" referrerPolicy="no-referrer" />
              <span className={styles.badges}>
                {item.grade && <b className={styles.gradeBadge}>{item.grade}</b>}
                {item.kind === "sealed" && <b>Sealed</b>}
                <b>{item.auction ? "Auction" : "Buy It Now"}</b>
              </span>
            </a>
            <div className={styles.cardBody}>
              <h3 className={styles.cardTitle}>
                <a href={item.href} target="_blank" rel={item.rel} data-growth="marketplace_active">{item.title}<span className="visually-hidden"> (opens eBay in a new tab)</span></a>
              </h3>
              <p className={styles.price}>
                <span className={styles.priceLabel}>{item.auction ? "Current bid" : "Price"}</span>
                <strong>{money(item.price, item.currency)}</strong>
                {item.bidCount !== null && <small>{item.bidCount} {item.bidCount === 1 ? "bid" : "bids"}</small>}
              </p>
              {item.endTime && (
                <p className={`${styles.timeLeft} ${urgent ? styles.urgent : ""}`}>
                  <time dateTime={item.endTime}>{left === null ? "Auction" : `${formatCountdownShort(left)} left`}</time>
                </p>
              )}
              <a className={styles.buy} href={item.href} target="_blank" rel={item.rel} data-growth="marketplace_active">Buy on eBay</a>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
