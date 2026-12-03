"use client";

import { useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import type { ShopCategoryId } from "../lib/shop-products";
import styles from "./ShopExplorer.module.css";

type Category = { id: ShopCategoryId; label: string; description: string };
type ShopItem = { id: string; category: ShopCategoryId; searchText: string; card: ReactNode };
type Props = { categories: readonly Category[]; items: readonly ShopItem[] };

const categoryEvent = "satoshifinds-shop-category";
const serverCategory = () => "all";
const browserCategory = () => new URLSearchParams(window.location.search).get("category") || "all";

function subscribeToCategory(update: () => void) {
  window.addEventListener("popstate", update);
  window.addEventListener(categoryEvent, update);
  return () => {
    window.removeEventListener("popstate", update);
    window.removeEventListener(categoryEvent, update);
  };
}

function selectCategory(category: string) {
  const url = new URL(window.location.href);
  if (category === "all") url.searchParams.delete("category");
  else url.searchParams.set("category", category);
  window.history.replaceState(window.history.state, "", url);
  window.dispatchEvent(new Event(categoryEvent));
}

function normalize(value: string) {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[’'–—-]/g, " ");
}

/** The server supplies the complete cards. This wrapper only searches and filters them. */
export default function ShopExplorer({ categories, items }: Props) {
  const categoryFromUrl = useSyncExternalStore(subscribeToCategory, browserCategory, serverCategory);
  const category = categories.some((item) => item.id === categoryFromUrl) ? categoryFromUrl : "all";
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const words = normalize(query).trim().split(/\s+/).filter(Boolean);
  const visible = new Set(items.filter((item) => {
    if (category !== "all" && item.category !== category) return false;
    const text = normalize(item.searchText);
    return words.every((word) => text.includes(word));
  }).map((item) => item.id));
  const categoryLabel = categories.find((item) => item.id === category)?.label;
  const filtered = category !== "all" || query.length > 0;

  function reset() {
    setQuery("");
    selectCategory("all");
    input.current?.focus();
  }

  return (
    <section className={styles.explorer} aria-labelledby="shop-products-title">
      <div className={styles.controls}>
        <div className={styles.controlHeading}>
          <h2 id="shop-products-title">What are you looking for?</h2>
          <p>Choose a purpose, or search by product, brand or model.</p>
        </div>
        <form role="search" className={styles.search} onSubmit={(event) => event.preventDefault()}>
          <label htmlFor="shop-search">Find a product</label>
          <input
            ref={input}
            id="shop-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Try binder, sleeves or Battle Academy"
            autoComplete="off"
            spellCheck={false}
            aria-controls="shop-product-grid"
          />
        </form>
        <fieldset className={styles.filters}>
          <legend>Browse by purpose</legend>
          <div className={styles.filterButtons}>
            <button type="button" aria-pressed={category === "all"} onClick={() => selectCategory("all")} aria-controls="shop-product-grid">
              All picks <span>{items.length}</span>
            </button>
            {categories.map((item) => (
              <button key={item.id} type="button" aria-pressed={category === item.id} onClick={() => selectCategory(item.id)} aria-controls="shop-product-grid">
                {item.label} <span>{items.filter((product) => product.category === item.id).length}</span>
              </button>
            ))}
          </div>
        </fieldset>
      </div>
      <div className={styles.resultRow}>
        <p role="status" aria-live="polite" aria-atomic="true">
          <strong>{visible.size}</strong> {visible.size === 1 ? "product" : "products"}
          {categoryLabel ? <span> · {categoryLabel}</span> : null}
        </p>
        <button type="button" className={styles.reset} onClick={reset} disabled={!filtered}>Reset filters</button>
      </div>
      <noscript><p className={styles.noScript}>All products are listed below. Use your browser’s Find command to jump to a product.</p></noscript>
      {visible.size === 0 ? (
        <div className={styles.empty}>
          <h3>No products match this search.</h3>
          <p>Try a shorter product name, choose another purpose, or reset the filters.</p>
          <button type="button" onClick={reset}>Show all picks</button>
        </div>
      ) : null}
      <div className={styles.grid} id="shop-product-grid">
        {items.map((item) => (
          <div key={item.id} id={`shop-${item.id}`} className={styles.item} hidden={!visible.has(item.id)} data-shop-product={item.id}>
            {item.card}
          </div>
        ))}
      </div>
    </section>
  );
}
