"use client";

import { useState } from "react";
import type { ShopListingView } from "../lib/shop";
import ShopListingGrid from "./ShopListingGrid";
import styles from "./Shop.module.css";

type Option = { slug: string; label: string };

/**
 * Search box. Without JavaScript, or before the eBay keys are set, the form
 * opens the eBay affiliate search through /api/shop-search. With the keys set,
 * results that pass the shop's quality filters render inline.
 */
export default function ShopSearch({ options, live, defaultCategory = "pokemon" }: { options: Option[]; live: boolean; defaultCategory?: string }) {
  const [results, setResults] = useState<ShopListingView[] | null>(null);
  const [status, setStatus] = useState("");
  const [fallback, setFallback] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    if (!live) return; // plain GET to the redirecting route
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const q = String(data.get("q") || "").trim();
    if (q.length < 2) {
      setStatus("Enter at least two characters.");
      return;
    }
    setStatus("Searching eBay…");
    try {
      const response = await fetch(`/api/shop-search?format=json&in=${encodeURIComponent(String(data.get("in") || ""))}&q=${encodeURIComponent(q)}`);
      const body = (await response.json()) as { listings?: ShopListingView[]; href?: string; error?: string };
      setFallback(body.href || "");
      setResults(body.listings || []);
      setStatus(body.error || `${(body.listings || []).length} listings`);
    } catch {
      setStatus("eBay search is unavailable right now.");
    }
  }

  return (
    <div className={styles.search}>
      <form action="/api/shop-search" method="get" target={live ? undefined : "_blank"} rel={live ? undefined : "nofollow noopener"} onSubmit={onSubmit} role="search" aria-label="Search eBay listings">
        <label className="visually-hidden" htmlFor="shop-q">Search for a card or sealed product</label>
        <input id="shop-q" name="q" type="search" minLength={2} maxLength={80} required placeholder="Search a card, set or grade, e.g. Umbreon VMAX 215/203" autoComplete="off" />
        <label className="visually-hidden" htmlFor="shop-in">Category</label>
        <select id="shop-in" name="in" defaultValue={defaultCategory}>
          {options.map((option) => <option key={option.slug} value={option.slug}>{option.label}</option>)}
        </select>
        <button type="submit">Search eBay</button>
      </form>
      <p className={styles.searchNote} aria-live="polite">{status || (live ? "Cards and sealed product only. Supplies are filtered out." : "Opens an eBay search in a new tab. Paid link.")}</p>
      {results && (
        <div className={styles.searchResults}>
          <ShopListingGrid listings={results} fallback={<p className={styles.noMatch}>No listings passed our filters. {fallback && <a href={fallback} target="_blank" rel="sponsored nofollow noopener">See all results on eBay</a>}</p>} />
        </div>
      )}
    </div>
  );
}
