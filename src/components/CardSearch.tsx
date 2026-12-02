"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import { cardSearchCount, searchCards, type CardSearchEntry } from "../lib/card-index";
import styles from "./CardSearch.module.css";

const LIMIT = 12;

export default function CardSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const inputId = useId();
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [shortcut, setShortcut] = useState("Ctrl K");
  const total = cardSearchCount();
  const results = query.trim() ? searchCards(query, LIMIT) : [];

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    setActive(0);
  }, []);

  useEffect(() => {
    close();
  }, [pathname, close]);

  useEffect(() => {
    const mac = navigator.platform.toUpperCase().includes("MAC");
    setShortcut(mac ? "⌘K" : "Ctrl K");
    const onKey = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!open) return;
    const frame = window.requestAnimationFrame(() => inputRef.current?.focus());
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  const go = (card: CardSearchEntry) => {
    close();
    router.push(card.href);
  };

  const onInputKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((current) => Math.min(current + 1, Math.max(results.length - 1, 0)));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((current) => Math.max(current - 1, 0));
    } else if (event.key === "Enter") {
      const card = results[active];
      if (card) {
        event.preventDefault();
        go(card);
      }
    }
  };

  return (
    <>
      <button className={styles.searchButton} type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-expanded={open}>
        Search cards <kbd>{shortcut}</kbd>
      </button>
      {open && (
        <div className={styles.backdrop} onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
          <div className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby={inputId}>
            <div className={styles.header}>
              <label htmlFor={inputId} className="visually-hidden">Search cards</label>
              <input
                ref={inputRef}
                id={inputId}
                className={styles.input}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={onInputKey}
                placeholder={`Search ${total} cards`}
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                aria-autocomplete="list"
                aria-controls={listId}
                aria-activedescendant={results[active] ? `${listId}-${active}` : undefined}
              />
            </div>
            {!query.trim() && (
              <p className={styles.hint}>
                Type a name, number, or set — Carddass, the Pikachu archive, and research collections. Press Esc to close.
              </p>
            )}
            {query.trim() && (
              <p className={styles.status} role="status">
                {results.length === 0
                  ? "No matching cards."
                  : `${results.length}${results.length === LIMIT ? "+" : ""} matching ${results.length === 1 ? "card" : "cards"}.`}
              </p>
            )}
            {results.length > 0 && (
              <ul className={styles.list} id={listId} role="listbox">
                {results.map((card, index) => (
                  <li key={card.id} role="option" id={`${listId}-${index}`} aria-selected={index === active}>
                    <Link
                      href={card.href}
                      className={`${styles.hit} ${index === active ? styles.active : ""}`}
                      onMouseEnter={() => setActive(index)}
                      onClick={close}
                    >
                      <strong>{card.title}</strong>
                      <span>{card.collection}{card.subtitle ? ` · ${card.subtitle}` : ""}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </>
  );
}
