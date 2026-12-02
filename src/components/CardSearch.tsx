"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import { groupSearchResults, searchEntries, type SearchEntry, type SearchIndexResponse } from "../lib/search-query";
import styles from "./CardSearch.module.css";

const LIMIT_PER_TYPE = 8;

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
  const [index, setIndex] = useState<SearchEntry[] | null>(null);
  const [loadError, setLoadError] = useState(false);

  const total = index?.length ?? 0;
  const results = index && query.trim() ? searchEntries(index, query, LIMIT_PER_TYPE) : [];
  const groups = groupSearchResults(results);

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
    if (index || loadError) return;
    let cancelled = false;
    fetch("/search-index.json")
      .then((response) => {
        if (!response.ok) throw new Error(`search index ${response.status}`);
        return response.json() as Promise<SearchIndexResponse>;
      })
      .then((data) => {
        if (!cancelled) setIndex(data.entries ?? []);
      })
      .catch(() => {
        if (!cancelled) setLoadError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [index, loadError]);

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

  const go = (entry: SearchEntry) => {
    close();
    router.push(entry.href);
  };

  const onInputKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((current) => Math.min(current + 1, Math.max(results.length - 1, 0)));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((current) => Math.max(current - 1, 0));
    } else if (event.key === "Enter") {
      const entry = results[active];
      if (entry) {
        event.preventDefault();
        go(entry);
      }
    }
  };

  let offset = 0;

  return (
    <>
      <button
        className={styles.searchButton}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Search cards, posts, checklists, and tools"
      >
        Search <kbd>{shortcut}</kbd>
      </button>
      {open && (
        <div className={styles.backdrop} onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
          <div className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby={inputId}>
            <div className={styles.header}>
              <label htmlFor={inputId} className="visually-hidden">Search cards, posts, checklists, and tools</label>
              <input
                ref={inputRef}
                id={inputId}
                className={styles.input}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={onInputKey}
                placeholder={index ? `Search ${total} records` : "Search cards, posts, checklists, and tools"}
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
                Type a card name, post title, set, or tool. Results are grouped as Tools & data, Cards, Posts, and Checklists. Press Esc to close.
              </p>
            )}
            {loadError && <p className={styles.status} role="status">The search index could not be loaded. Try again in a moment.</p>}
            {!loadError && !index && query.trim() && <p className={styles.status} role="status">Loading the catalog…</p>}
            {query.trim() && index && (
              <p className={styles.status} role="status">
                {results.length === 0
                  ? "No matching cards, posts, or checklists."
                  : `${results.length} matching ${results.length === 1 ? "result" : "results"}.`}
              </p>
            )}
            {groups.length > 0 && (
              <div className={styles.results} id={listId} role="listbox">
                {groups.map((group) => {
                  const start = offset;
                  offset += group.items.length;
                  return (
                    <section key={group.type} className={styles.group} aria-label={group.label}>
                      <h2 className={styles.groupTitle}>{group.label}</h2>
                      <ul className={styles.list}>
                        {group.items.map((entry, indexInGroup) => {
                          const position = start + indexInGroup;
                          return (
                            <li key={entry.id} role="option" id={`${listId}-${position}`} aria-selected={position === active}>
                              <Link
                                href={entry.href}
                                className={`${styles.hit} ${position === active ? styles.active : ""}`}
                                onMouseEnter={() => setActive(position)}
                                onClick={close}
                              >
                                <strong>{entry.title}</strong>
                                <span>{entry.subtitle}</span>
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </section>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
