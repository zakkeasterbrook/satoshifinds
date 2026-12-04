"use client";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import book from "../data/carddass/book.json";

export default function BookReader() {
  const router = useRouter();
  const params = useSearchParams();
  const requested = Number(params.get("page") || 1);
  const page = Math.min(book.pageCount, Math.max(1, Number.isFinite(requested) ? Math.trunc(requested) : 1));
  const [query, setQuery] = useState("");
  const [zoom, setZoom] = useState(false);
  const current = book.pages[page - 1];
  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return [];
    return book.pages.filter((p) => p.text.toLowerCase().includes(needle));
  }, [query]);
  function go(value: number) {
    setZoom(false);
    router.replace(`/carddass/read?page=${Math.max(1, Math.min(book.pageCount, value))}`, { scroll: false });
  }
  return <div className="reader-layout">
    <aside className="reader-sidebar">
      <label className="kicker" htmlFor="book-search">SEARCH THE BOOK</label>
      <input id="book-search" className="research-input" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Pikachu, Itoh, machine…" />
      {query.trim() ? <div className="reader-results"><p role="status">{results.length} matching pages</p>{results.map((p) => <button key={p.number} onClick={() => go(p.number)} className={p.number === page ? "chosen" : ""}><b>Page {p.number}</b><span>{p.text.replace(/\s+/g, " ").slice(0, 145)}…</span></button>)}</div> : <nav aria-label="Book chapters" className="reader-chapters">{book.chapters.filter((c) => c.level === 1).map((chapter, i) => <button key={`${chapter.page}-${i}`} onClick={() => go(chapter.page)} className={chapter.page === page ? "chosen" : ""}><span>{chapter.title}</span><small>{chapter.page}</small></button>)}</nav>}
    </aside>
    <div className="reader-main">
      <div className="reader-toolbar">
        <button onClick={() => go(page - 1)} disabled={page === 1} aria-label="Previous page">← Previous</button>
        <label>Page <select aria-label="Book page" value={page} onChange={(e) => go(Number(e.target.value))}>{book.pages.map((p) => <option key={p.number} value={p.number}>{p.number}</option>)}</select> / {book.pageCount}</label>
        <button onClick={() => go(page + 1)} disabled={page === book.pageCount} aria-label="Next page">Next →</button>
      </div>
      <div className="reader-options"><button onClick={() => setZoom(!zoom)} aria-pressed={zoom}>{zoom ? "Fit page" : "Enlarge page"}</button><a href={`/before-the-booster/Before_the_Booster_satoshi.pdf#page=${page}`} target="_blank" rel="noopener noreferrer">Open original PDF ↗</a>{page === 7 && <Link href="/carddass/pages/7">Cite page 7</Link>}</div>
      <div className={`reader-canvas ${zoom ? "reader-zoomed" : ""}`}><Image src={`/archive/carddass/pages/${String(page).padStart(3, "0")}.webp`} alt={`Before the Booster, page ${page}. A text version follows the page image.`} width={current.width} height={current.height} priority sizes={zoom ? "2000px" : "(max-width: 900px) 100vw, 900px"} /></div>
      <details className="reader-transcript"><summary>Read the extracted page text</summary><p>Text follows the PDF extraction order; the original page preserves the layout.</p><pre>{current.text}</pre></details>
      <p className="fine-print">Page images are reading previews. Use the original PDF for its selectable text, bookmarks, fillable checklist, and best available detail.</p>
    </div>
  </div>;
}
