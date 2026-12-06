"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatCountdown, formatEndTimeET } from "../lib/live-auctions-core.mjs";
import { affiliateLinkAttrs } from "../lib/affiliates";
import type { LotView } from "../lib/live-auctions";
import styles from "./LiveLots.module.css";

type LiveLotsProps = {
  lots: LotView[];
  /** Heading level for each lot title. */
  titleTag?: "h2" | "h3";
  /** Shown when every lot has ended; omit to render nothing. */
  empty?: React.ReactNode;
  /** Prioritise the first photos (they are the page's largest element on /ending-soon). */
  priority?: boolean;
  /** Report the deep-linked lot (#<itemId>) as ended when it is missing. */
  watchHash?: boolean;
  /** Wraps the list (e.g. a section with its heading); skipped entirely once no lot is left. */
  frame?: (list: React.ReactNode) => React.ReactNode;
};

const money = (value: number, currency: string) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: value >= 1000 ? 0 : 2 }).format(value);

/**
 * eBay reuses an ended auction's URL for another listing, so a lot is removed
 * from the page the moment its end time (less a one-minute margin) passes.
 * The server has already dropped lots that ended before the request.
 */
export default function LiveLots({ lots, titleTag: Title = "h2", empty = null, priority = false, watchHash = false, frame }: LiveLotsProps) {
  const [now, setNow] = useState<number | null>(null);
  const [hash, setHash] = useState("");

  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!watchHash) return;
    const read = () => setHash(decodeURIComponent(window.location.hash.slice(1)));
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [watchHash]);

  const visible = now === null ? lots : lots.filter((lot) => Date.parse(lot.endTime) - 60_000 > now);
  const missingHash = /^\d{9,15}$/.test(hash) && !visible.some((lot) => lot.itemId === hash);

  const list = (
    <ol className={styles.lots}>
      {visible.map((lot, index) => {
        const left = now === null ? null : Date.parse(lot.endTime) - 60_000 - now;
        const urgent = left !== null && left < 3_600_000;
        const affiliate = affiliateLinkAttrs({ retailer: "ebay", item: lot.title, position: lot.position, slug: lot.slug });
        return (
          <li key={lot.itemId} id={lot.itemId} className={styles.lot} data-ends={lot.endTime}>
            <a className={styles.photo} href={lot.href} target="_blank" rel={lot.rel} data-growth="marketplace_active" tabIndex={-1} aria-hidden="true" {...affiliate}>
              {/* eBay-hosted listing photo; next/image would proxy a third-party image through our own function. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={lot.image}
                alt=""
                width={500}
                height={500}
                loading={priority && index < 2 ? "eager" : "lazy"}
                fetchPriority={priority && index === 0 ? "high" : "auto"}
                decoding="async"
                referrerPolicy="no-referrer"
              />
            </a>
            <div className={styles.body}>
              <Title className={styles.title}>
                <a href={lot.href} target="_blank" rel={lot.rel} data-growth="marketplace_active" {...affiliate}>
                  {lot.title}<span className="sr-only"> (opens eBay in a new tab)</span>
                </a>
              </Title>
              <dl className={styles.facts}>
                <div>
                  <dt>Current bid</dt>
                  <dd className={styles.bid}>
                    {money(lot.currentBid, lot.currency)}
                    {lot.bidCount !== null && <span> · {lot.bidCount} {lot.bidCount === 1 ? "bid" : "bids"}</span>}
                  </dd>
                </div>
                <div>
                  <dt>Ends</dt>
                  <dd>
                    <time dateTime={lot.endTime}>{formatEndTimeET(lot.endTime)}</time>
                    <span className={`${styles.countdown} ${urgent ? styles.urgent : ""}`} aria-hidden={left === null}>
                      {left === null ? "" : `${formatCountdown(left)} left`}
                    </span>
                  </dd>
                </div>
              </dl>
              {lot.comps.length > 0 && (
                <div className={styles.comps}>
                  <p className={styles.compsHeading}>Sourced sales of this card and grade</p>
                  <ul>
                    {lot.comps.map((comp) => (
                      <li key={comp.id}>
                        <b>{comp.price}</b> · {comp.grade} · {comp.venue}, {comp.date} ·{" "}
                        <a href={comp.sourceUrl} target="_blank" rel="noopener noreferrer">{comp.sourceLabel}</a> ·{" "}
                        <Link href={`/blog/${comp.article}`}>Our write-up</Link>
                      </li>
                    ))}
                  </ul>
                  <p className={styles.compsNote}>Earlier sales of other copies, from our research. Not a valuation of this lot.</p>
                </div>
              )}
              <p className={styles.actions}>
                <a className={styles.view} href={lot.href} target="_blank" rel={lot.rel} data-growth="marketplace_active" {...affiliate}>View on eBay</a>
                <a className={styles.anchor} href={`#${lot.itemId}`}>Link to this lot</a>
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );

  return (
    <>
      {missingHash && (
        <p className={styles.ended} role="status">
          That auction has ended, so we have taken it down. eBay can reuse an ended listing&rsquo;s link for a different item. Here is what ends next.
        </p>
      )}
      {visible.length === 0 ? empty : frame ? frame(list) : list}
    </>
  );
}
