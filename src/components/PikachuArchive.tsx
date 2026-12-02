"use client";

import Image from "next/image";
import Link from "next/link";
import PikachuCardViewer from "./PikachuCardViewer";
import PikachuHistory from "./PikachuHistory";
import SharePage from "./SharePage";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  archiveCards as cards,
  archiveCoverageLabel as coverageLabel,
  archiveMarketingCard as marketing,
  archiveYearNotes as yearNotes,
  type ArchiveCard,
} from "../lib/pikachu-archive";
import { MONTHS, timelineDate } from "../lib/pikachu-timeline";

const PAGE_SIZE = 24;
type View = "timeline" | "grid";
type Category = "all" | "tcg" | "promos" | "licensed" | "awards" | "errors";
const CATEGORIES: { value: Category; label: string }[] = [
  { value: "all", label: "All card types" },
  { value: "tcg", label: "TCG sets & decks" },
  { value: "promos", label: "Promos & distributions" },
  { value: "licensed", label: "Licensed / non-TCG" },
  { value: "awards", label: "Prizes & trophies" },
  { value: "errors", label: "Production errors" },
];

function categoryMatches(card: ArchiveCard, category: Category) {
  if (category === "all") return true;
  if (category === "tcg") return ["TCG set", "TCG deck", "TCG vending"].includes(card.kind);
  if (category === "promos") return ["TCG promo", "TCG distribution", "TCG jumbo", "Educational jumbo"].includes(card.kind);
  if (category === "licensed") return card.kind.startsWith("Non-TCG");
  if (category === "awards") return ["TCG prize", "TCG trophy"].includes(card.kind);
  return card.kind === "Production error";
}

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d={diagonal ? "M6 18 18 6M6 6h12v12" : "M4 12h16m-6-6 6 6-6 6"} /></svg>;
}

function CardImage({ card, full = false, className = "" }: { card: ArchiveCard; full?: boolean; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <div className={`image-fallback ${className}`} role="img" aria-label={`${card.title}: image unavailable`}><span>{card.id}</span><strong>{card.title}</strong><small>Image unavailable</small></div>;
  return <Image style={{ rotate: card.imageRotation ? `${card.imageRotation}deg` : undefined }} className={className} src={full ? card.image : card.thumbnail} alt={card.title} width={card.width} height={card.height} sizes={full ? "(max-width: 800px) 90vw, 480px" : "(max-width: 800px) 45vw, 220px"} loading={full || card.id === "P004" ? "eager" : "lazy"} onError={() => setFailed(true)} />;
}

function Specimen({card, onOpen}: {card: ArchiveCard; onOpen: (card: ArchiveCard) => void}) {
  const timing = timelineDate(card);
  return <article className="pa-specimen" data-card-id={card.id}>
    <div className="pa-record-scan"><span className="pa-specimen-id">{card.id}</span><PikachuCardViewer card={card} small/></div>
    <button className="pa-specimen-details" type="button" onClick={() => onOpen(card)} aria-label={`Inspect ${card.title}, ${card.date}`}>
      <span className="pa-specimen-meta"><span>{card.language === "EN in JP" ? "EN · JP DISTRIBUTION" : card.language}</span><span>{card.kind}</span></span>
      <strong className="pa-specimen-title">{card.title}</strong>
      <span className="pa-specimen-date">{card.date}</span>
      <span className="pa-date-kind">{timing.label}</span>
      {card.variants.length > 0 && <span className="pa-variant-preview">{card.variants[0]}</span>}
      <span className="pa-open-history">History &amp; details <Arrow diagonal/></span>
    </button>
    <Link className="pa-record-link" href={`/pikachu/${card.id}`} prefetch={false}>Open the individual page ↗</Link>
  </article>;
}

function LiteSpecimen({card}: {card: ArchiveCard}) {
  const timing = timelineDate(card);
  return <article className="pa-specimen pa-specimen-lite" data-card-id={card.id}>
    <Link className="pa-lite-link" href={`/pikachu/${card.id}`} prefetch={false}>
      <span className="pa-specimen-id">{card.id}</span>
      <span className="pa-specimen-meta"><span>{card.language === "EN in JP" ? "EN · JP DISTRIBUTION" : card.language}</span><span>{card.kind}</span></span>
      <strong className="pa-specimen-title">{card.title}</strong>
      <span className="pa-specimen-date">{card.date}</span>
      <span className="pa-date-kind">{timing.label}</span>
      <span className="pa-open-history">Open the record <Arrow diagonal/></span>
    </Link>
  </article>;
}

export default function PikachuArchive() {
  const [view, setView] = useState<View>("timeline");
  const [year, setYear] = useState<number | "all">("all");
  const [language, setLanguage] = useState("all");
  const [category, setCategory] = useState<Category>("all");
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [selected, setSelected] = useState<ArchiveCard | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const isOpen = selected !== null;
  const years = useMemo(() => [...new Set(cards.map(card => card.year))], [cards]);

  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return cards.filter(card =>
      (year === "all" || card.year === year) &&
      (language === "all" || (language === "EN" ? card.language.startsWith("EN") : card.language === "JP")) &&
      categoryMatches(card, category) &&
      (!query || [card.id, card.title, card.date, card.note, card.kind, ...card.variants].join(" ").toLocaleLowerCase().includes(query))
    );
  }, [cards, year, language, category, search]);
  const matchingYears = years.filter(value => filtered.some(card => card.year === value));
  const visible = view === "timeline" ? filtered : filtered.slice(0, limit);
  const scannedIds = useMemo(() => new Set(filtered.slice(0, limit).map(card => card.id)), [filtered, limit]);
  const hasFilters = year !== "all" || language !== "all" || category !== "all" || search !== "";
  const selectedIndex = selected ? filtered.findIndex(card => card.id === selected.id) : -1;

  useEffect(() => {
    const element = dialog.current;
    if (!element || !isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (!element.open) element.showModal();
    return () => {
      document.body.style.overflow = previousOverflow;
      if (element.open) element.close();
    };
  }, [isOpen]);

  function openCard(card: ArchiveCard) { setSelected(card); }
  function moveCard(direction: number) {
    if (selectedIndex < 0) return;
    const next = filtered[selectedIndex + direction];
    if (next) openCard(next);
  }
  function resetFilters() { setYear("all"); setLanguage("all"); setCategory("all"); setSearch(""); setLimit(PAGE_SIZE); }

  return (
    <div className="sf pa-app">
      <section className="shell pa-archive" id="archive" aria-labelledby="archive-title">
        <div className="pa-archive-heading">
          <div><p className="eyebrow">THE PIKACHU ARCHIVE / {coverageLabel}</p><h2 id="archive-title">Follow the years.<br/><em>Look closer.</em></h2></div>
          <div className="pa-view-switch" role="group" aria-label="Archive view">
            <button type="button" aria-pressed={view === "timeline"} aria-controls="pikachu-results" onClick={() => setView("timeline")}><span aria-hidden="true">↳</span> Timeline</button>
            <button type="button" aria-pressed={view === "grid"} aria-controls="pikachu-results" onClick={() => setView("grid")}><span aria-hidden="true">▦</span> Card grid</button>
          </div>
        </div>

        <aside className="pa-context" aria-labelledby="marketing-title">
          <button className="pa-context-image" type="button" onClick={() => openCard(marketing)} aria-label="Inspect the Ivy marketing sample"><CardImage card={marketing}/></button>
          <div>
            <p className="eyebrow">MARKETING CONTEXT / NOT A DOCUMENTED PUBLIC RELEASE</p>
            <h3 id="marketing-title">Part of the story. Outside the release sequence.</h3>
            <p>The Ivy marketing sample is a documented physical variant. Its advertising appearance does not establish its printing date or a public distribution.</p>
            <div className="pa-context-actions">
              <button type="button" className="text-link" onClick={() => openCard(marketing)}>Examine the evidence <Arrow/></button>
              <Link className="text-link" href="/pikachu/P004">Open the P004 record <Arrow diagonal/></Link>
            </div>
          </div>
          <span className="pa-context-stamp">P004<span>MARKETING<br/>SPECIMEN</span></span>
        </aside>

        <div className="pa-controls">
          <label className="pa-search"><span>Search the archive</span><input type="search" value={search} onChange={event => {setSearch(event.target.value); setLimit(PAGE_SIZE);}} placeholder="No Rarity, Demo Game, KFC, Topps…" /></label>
          <label><span>Year</span><select aria-label="Year" value={year} onChange={event => {setYear(event.target.value === "all" ? "all" : Number(event.target.value)); setLimit(PAGE_SIZE);}}><option value="all">All years</option>{years.map(value => <option key={value} value={value}>{value}</option>)}</select></label>
          <label><span>Language</span><select aria-label="Language" value={language} onChange={event => {setLanguage(event.target.value); setLimit(PAGE_SIZE);}}><option value="all">All languages</option><option value="JP">Japanese</option><option value="EN">English</option></select></label>
          <label><span>Card type</span><select aria-label="Card type" value={category} onChange={event => {setCategory(event.target.value as Category); setLimit(PAGE_SIZE);}}>{CATEGORIES.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
        </div>
        <div className="pa-results-line">
          <p role="status" aria-live="polite">{view === "timeline" ? `${filtered.length} entries · ${matchingYears.length} years · ${Math.min(limit, filtered.length)} with scans` : `Showing ${visible.length} of ${filtered.length} entries`}{hasFilters ? " · filtered" : ""}</p>
          <div>{hasFilters && <button type="button" onClick={resetFilters}>Clear filters ×</button>}{view === "grid" && visible.length < filtered.length && <button type="button" onClick={() => setLimit(filtered.length)}>Show all {filtered.length} entries <Arrow/></button>}{view === "timeline" && limit < filtered.length && <button type="button" onClick={() => setLimit(filtered.length)}>Show all scans <Arrow/></button>}</div>
        </div>

        {view === "timeline" && filtered.length > 0 && <>
          <nav className="pa-year-nav" aria-label="Jump to a timeline year"><span>JUMP TO YEAR</span>{matchingYears.map(value => <a key={value} href={`#timeline-${value}`}>{value}<small>{filtered.filter(card => card.year === value).length}</small></a>)}</nav>
          <div className="pa-reading-note"><strong>Reading the timeline</strong><p>Records with a month are grouped by the first month shown in their date label. Ranges, announcements, awards, and later printings keep their original wording. Overlapping windows and month-only dates do not establish exact release order. Entries without a month appear in a separate context section for their catalog year.</p></div>
        </>}

        <div id="pikachu-results">
          {filtered.length === 0 ? <div className="empty-state"><h3>No matching specimens.</h3><p>Try another title, variant, year, or card type.</p><button type="button" className="button button-dark" onClick={resetFilters}>Reset the archive <Arrow/></button></div> : view === "grid" ?
            <div className="pa-card-grid pa-flat-grid">{visible.map(card => <Specimen key={card.id} card={card} onOpen={openCard}/>)}</div> :
            matchingYears.map(value => {
              const yearCards = filtered.filter(card => card.year === value);
              const buckets = Array.from({length: 13}, (_, index) => ({month: index < 12 ? index + 1 : null, cards: yearCards.filter(card => timelineDate(card).month === (index < 12 ? index + 1 : null))})).filter(bucket => bucket.cards.length);
              return <section className="pa-year" id={`timeline-${value}`} key={value} aria-labelledby={`year-title-${value}`}>
                <header className="pa-year-heading"><div><span className="eyebrow">CHAPTER / {value}</span><h3 id={`year-title-${value}`}>{value}</h3></div><p>{yearNotes[String(value)] || `Documented specimens and research notes for ${value}.`}</p><span className="pa-year-count">{yearCards.length}<small>PICTURED ENTRIES</small></span></header>
                <div className="pa-months">
                  {buckets.map(bucket => <section className={`pa-month${bucket.month === null ? " pa-unresolved" : ""}`} key={bucket.month ?? "context"} aria-labelledby={`month-${value}-${bucket.month ?? "context"}`}>
                    <div className="pa-month-heading"><div><h4 id={`month-${value}-${bucket.month ?? "context"}`}>{bucket.month === null ? "Broader context & unresolved timing" : MONTHS[bucket.month - 1]}</h4><p>{bucket.month === null ? "Filed under this catalog year. Exact placement and printing dates may remain unproven; read each record." : "Recorded dates and windows; inspect each entry for its evidence."}</p></div><span>{bucket.cards.length} {bucket.cards.length === 1 ? "entry" : "entries"}</span></div>
                    <div className="pa-card-grid">{bucket.cards.map(card => scannedIds.has(card.id) ? <Specimen key={card.id} card={card} onOpen={openCard}/> : <LiteSpecimen key={card.id} card={card}/>)}</div>
                  </section>)}
                </div>
                <a className="pa-back-top" href="#archive">Back to filters ↑</a>
              </section>;
            })}
        </div>

        {view === "grid" && visible.length < filtered.length && <div className="load-more"><button type="button" className="button button-outline" onClick={() => setLimit(value => value + PAGE_SIZE)}>Show {Math.min(PAGE_SIZE, filtered.length - visible.length)} more entries <Arrow/></button><button type="button" className="text-link" onClick={() => setLimit(filtered.length)}>Show the complete grid</button></div>}
        {view === "timeline" && limit < filtered.length && <div className="load-more"><button type="button" className="button button-outline" onClick={() => setLimit(value => value + PAGE_SIZE)}>Show {Math.min(PAGE_SIZE, filtered.length - limit)} more scans <Arrow/></button><button type="button" className="text-link" onClick={() => setLimit(filtered.length)}>Show every scan in the timeline</button></div>}
        <details className="scope-note" id="archive-scope"><summary>Read the scope, dating rules, and known gaps <span aria-hidden="true">+</span></summary><div><p><strong>Scope:</strong> Current catalog: {coverageLabel}. The original research edition covers the first five calendar years, 1996–2000. The archive combines Japanese and English TCG releases, selected licensed cards, distributions, awards, and documented production distinctions. A pictured entry may represent a family of variants.</p><p><strong>Dating:</strong> A product’s launch date is not necessarily the date of every printing. Announcement dates, delivery dates, later print runs, and production errors are distinguished in the notes. A copyright year is not proof of a release year. In particular, the KFC campaign belongs to 1998, and Topsun’s printed ©1995 does not establish a 1995 sale.</p><p><strong>Known limits:</strong> This is not a verified census of every licensed item, incidental Pikachu appearance, print defect, or personalized trophy. Some Kids variants use a shared-front reference; identifying differences are on the reverse. Several World Challenge trophy scans remain unavailable. English Neo Genesis Unlimited distribution before the end of 2000 is unproven. English Birthday promo 24 was announced in 2000 but delivered in 2001; the 2000 Sydney collection is a different issue.</p><p><strong>Images:</strong> Real scans and specimen photographs, with no generated card artwork. Some originals are small or cropped from archival photographs. Source redactions are retained. Dates with unresolved precision remain labeled. The archive images preserve those limitations.</p></div></details>
      </section>
      <dialog ref={dialog} className="scan-dialog" aria-labelledby="scan-title" onCancel={() => setSelected(null)} onKeyDown={(event) => { if ((event.target as HTMLElement).matches("input, textarea, select, [contenteditable]")) return; if (event.key === "ArrowLeft" || event.key === "ArrowRight") { event.preventDefault(); moveCard(event.key === "ArrowLeft" ? -1 : 1); } }} onClick={(event) => { if (event.target === event.currentTarget) setSelected(null); }}>
        {selected && <div className="dialog-content"><button className="dialog-close" autoFocus aria-label="Close specimen" onClick={() => setSelected(null)}>×</button><div className="pa-inspector-viewer"><PikachuCardViewer key={selected.id} card={selected}/></div><div className="scan-information"><div className="pa-reader-nav"><button type="button" onClick={() => moveCard(-1)} disabled={selectedIndex <= 0} aria-label="Previous specimen">← Previous</button><span>{selectedIndex >= 0 ? `${selectedIndex + 1} / ${filtered.length}` : "MARKETING CONTEXT"}</span><button type="button" onClick={() => moveCard(1)} disabled={selectedIndex < 0 || selectedIndex >= filtered.length - 1} aria-label="Next specimen">Next →</button></div><p className="eyebrow">SPECIMEN {selected.id} / {selected.language}</p><h2 id="scan-title">{selected.title}</h2><p className="scan-date">{selected.date}</p><span className="kind-tag">{selected.kind}</span><p className="scan-note">{selected.note}</p><SharePage key={selected.id} title={selected.title} path={`/pikachu/${selected.id}`} compact/><PikachuHistory card={selected}/><a className="button button-outline" href={`/pikachu/${selected.id}/scan`} target="_blank" rel="noopener noreferrer">Open full-size image <Arrow diagonal /></a><a className="text-link" href={`/pikachu/${selected.id}`}>Open specimen page <Arrow /></a><p className="scan-caption">Tap the image to flip. Use Enlarge scan for a closer look. Source quality, shared references, and reverse-image gaps are identified in the record.</p></div></div>}
      </dialog>
    </div>
  );
}
