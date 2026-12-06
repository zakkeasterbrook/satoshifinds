"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { MuseumCard } from "./types";
import { affiliateLinkAttrs } from "../../lib/affiliates";
import dynamic from "next/dynamic";
import CardWheel from "./CardWheel";
import styles from "./Museum.module.css";

const CardLearning = dynamic(() => import("./CardLearning"), {
  loading: () => <p role="status">Loading the card reading guide…</p>,
});

const STORAGE_KEY = "satoshifinds.base-set-1st-edition.collection.v1";
const pad = (n: number) => String(n).padStart(3, "0");
const csvCell = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;
const energyCost = (cost: string[]) => {
  if (!cost.length) return "Free";
  const counts = new Map<string, number>();
  cost.forEach((type) => counts.set(type, (counts.get(type) || 0) + 1));
  return [...counts].map(([type, count]) => `${count} ${type}`).join(" + ");
};
const modifiers = (entries: { type: string; value: string }[]) => entries.length ? entries.map((entry) => `${entry.type} ${entry.value}`).join(", ") : "None";

function CardPhoto({ card, large = false }: { card: MuseumCard; large?: boolean }) {
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const photo = card.photo;
  const failed = photo?.src === failedSource;
  if (!photo || failed) return <div className={styles.scanUnavailable}>
    <span>{pad(card.number)} / 102</span><strong>{card.name}</strong>
    <p>{failed ? "The source image is temporarily unavailable." : "The linked record contains the full card metadata."}</p>
    <a href={card.referenceUrl} target="_blank" rel="noopener noreferrer">Full card metadata (TCGdex)</a>
  </div>;
  return <a className={`${styles.catalogPhoto} ${large ? styles.largePhoto : ""}`} style={{ "--photo-native-width": `${photo.width}px`, "--photo-native-height": `${photo.height}px` } as CSSProperties} href={photo.link.href} target="_blank" rel={photo.link.rel} data-growth="product_photo" data-product-id={`base1-first-${pad(card.number)}`} data-placement="base-set-museum" aria-label={`${photo.search ? "Compare listings for" : "View the pictured offer for"} ${card.name} ${card.number}/102 on eBay (opens in a new tab)`}>
    {/* The unmodified partner photo always links to its own pictured offer. */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" decoding="async" onError={() => setFailedSource(photo.src)} />
    <span>{photo.search ? "Compare matching cards on eBay" : "View this card on eBay"}</span>
  </a>;
}

export default function CardCatalog({ cards }: { cards: MuseumCard[] }) {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("all");
  const [energy, setEnergy] = useState("all");
  const [collectionFilter, setCollectionFilter] = useState("all");
  const [owned, setOwned] = useState<number[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [limit, setLimit] = useState(24);
  const [view, setView] = useState<"wheel" | "grid">("wheel");
  const [selected, setSelected] = useState<MuseumCard | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (Array.isArray(saved)) setOwned([...new Set(saved.filter((n): n is number => Number.isInteger(n) && n >= 1 && n <= 102))]);
    } catch { setStorageAvailable(false); }
    setLoaded(true);
    const followHash = () => {
      const match = window.location.hash.match(/^#card-(\d{3})$/);
      const card = match ? cards.find((item) => item.number === Number(match[1])) : null;
      setSelected(card ?? null);
    };
    followHash();
    window.addEventListener("hashchange", followHash);
    return () => window.removeEventListener("hashchange", followHash);
  }, [cards]);

  useEffect(() => {
    if (!loaded || !storageAvailable) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(owned)); } catch { setStorageAvailable(false); }
  }, [owned, loaded, storageAvailable]);

  useEffect(() => {
    if (selected && dialog.current && !dialog.current.open) dialog.current.showModal();
    if (!selected && dialog.current?.open) dialog.current.close();
  }, [selected]);

  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase().replace(/^#/, "");
    return cards.filter((card) => {
      const numberMatch = /^\d+(?:\/102)?$/.test(term) && card.number === Number(term.split("/")[0]);
      const textMatch = `${card.name} ${card.illustrator || ""} ${card.type}`.toLocaleLowerCase().includes(term);
      const groupMatch = group === "all" || (group === "holos" ? card.rarity === "Rare Holo" : group === "rare" ? card.rarity === "Rare" : group === "uncommon" ? card.rarity === "Uncommon" : group === "common" ? card.rarity === "Common" : card.category === group);
      return (!term || numberMatch || textMatch) && groupMatch && (energy === "all" || card.type === energy) && (collectionFilter === "all" || (collectionFilter === "owned" ? owned.includes(card.number) : !owned.includes(card.number)));
    });
  }, [cards, query, group, energy, collectionFilter, owned]);
  const types = [...new Set(cards.map((card) => card.type))].sort();
  const toggleOwned = (number: number) => setOwned((current) => current.includes(number) ? current.filter((n) => n !== number) : [...current, number]);
  const inspect = (card: MuseumCard) => {
    setSelected(card);
    window.history.replaceState(null, "", `#card-${pad(card.number)}`);
  };
  const close = () => {
    // Restore focus before a native in-page link scrolls to its destination.
    if (dialog.current?.open) dialog.current.close();
    setSelected(null);
    if (/^#card-\d{3}$/.test(window.location.hash)) window.history.replaceState(null, "", "#the-complete-102-card-collection");
  };
  const exportChecklist = () => {
    const rows = [["Number", "Card", "Rarity", "Type", "Illustrator", "Owned"], ...cards.map((card) => [`${card.number}/102`, card.name, card.rarity, card.type, card.illustrator || "", owned.includes(card.number) ? "Yes" : "No"])];
    const csv = "\uFEFF" + rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = "satoshifinds-english-first-edition-base-set-checklist.csv"; anchor.click(); URL.revokeObjectURL(url);
  };
  const resetFilters = () => { setQuery(""); setGroup("all"); setEnergy("all"); setCollectionFilter("all"); setLimit(24); };

  return <div className={styles.catalog}>
    <div className={styles.catalogTop}>
      <div><p className={styles.eyebrow}>THE COLLECTION ROOM</p><h3>Find your next favorite.</h3></div>
      <div className={styles.collectionMeter}><strong>{owned.length}<span> / 102</span></strong><span>in your checklist</span><progress max={102} value={owned.length} aria-label={`${owned.length} of 102 cards marked owned`} /></div>
    </div>
    <p className={styles.catalogNotice}>Partner photos link to their exact eBay listing or catalog page, or to a clearly labeled matching search when the catalog is unreliable. We may earn a commission from qualifying purchases. A photograph does not authenticate an individual seller’s card. <a href="/affiliate-disclosure">Affiliate details</a>.</p>
    <div className={styles.filters}>
      <label className={styles.searchField}>Search the collection<input type="search" value={query} onChange={(event) => { setQuery(event.target.value); setLimit(24); }} placeholder="Card name, number, artist…" /></label>
      <label>Card group<select value={group} onChange={(event) => { setGroup(event.target.value); setLimit(24); }}><option value="all">All 102 cards</option><option value="holos">16 holo Pokémon</option><option value="rare">Non-holo rares</option><option value="uncommon">Uncommon</option><option value="common">Common</option><option value="pokemon">All Pokémon</option><option value="trainer">Trainers</option><option value="energy">Energy</option></select></label>
      <label>Type<select value={energy} onChange={(event) => { setEnergy(event.target.value); setLimit(24); }}><option value="all">All types</option>{types.map((type) => <option key={type}>{type}</option>)}</select></label>
      <label>My checklist<select value={collectionFilter} onChange={(event) => { setCollectionFilter(event.target.value); setLimit(24); }}><option value="all">Everything</option><option value="owned">I have it</option><option value="missing">Still looking</option></select></label>
    </div>
    <div className={styles.resultBar}><p role="status" aria-live="polite">{filtered.length} {filtered.length === 1 ? "card" : "cards"} found · {view === "grid" ? `showing ${Math.min(limit, filtered.length)}` : "card wheel"}</p><div><button onClick={resetFilters}>Reset filters</button><button onClick={exportChecklist}>Download my checklist</button></div></div>
    <p className={styles.storageNote}>{storageAvailable ? "Your checklist stays in this browser. Export a copy to keep it or move it to another device." : "Browser storage is unavailable. Your selections work for this visit; download a copy to keep them."}</p>
    <div className={styles.catalogViews} role="group" aria-label="Collection view"><button type="button" aria-pressed={view === "wheel"} onClick={() => setView("wheel")}>Card wheel</button><button type="button" aria-pressed={view === "grid"} onClick={() => setView("grid")}>Grid</button></div>
    {view === "wheel" && <CardWheel cards={filtered} onInspect={inspect} selectedNumber={selected?.number} />}
    {view === "grid" && <div className={styles.cardGrid}>
      {filtered.slice(0, limit).map((card) => <article className={styles.catalogCard} key={card.number} id={`catalog-card-${pad(card.number)}`}>
        <div className={styles.cardTopline}><span>{pad(card.number)} / 102</span><span>{card.rarity === "Rare Holo" ? "HOLO" : card.category.toUpperCase()}</span></div>
        <CardPhoto card={card} />
        <div className={styles.cardText}><h4>{card.name}</h4><p>{card.type} · {card.rarity}</p></div>
        <div className={styles.cardActions}><button onClick={() => inspect(card)} aria-label={`Inspect ${card.name} ${card.number}/102`}>Inspect card</button><label><input type="checkbox" checked={owned.includes(card.number)} onChange={() => toggleOwned(card.number)} aria-label={`Mark ${card.name} as owned`} /> Have it</label></div>
      </article>)}
    </div>}
    {filtered.length === 0 && <div className={styles.noResults}><h4>No cards match those filters.</h4><p>Try a name such as Charizard, a number such as 58, or clear your filters.</p><button onClick={resetFilters}>Show the whole set</button></div>}
    {view === "grid" && filtered.length > limit && <div className={styles.loadMore}><button className={styles.primaryButton} onClick={() => setLimit((current) => current + 24)}>Show 24 more cards</button><button className={styles.textButton} onClick={() => setLimit(102)}>Show all {filtered.length} matching cards</button></div>}
    <details className={styles.fullChecklist} open><summary>The complete numbered checklist</summary><div className={styles.checklistTable}><table><caption>English Base Set: all 102 numbered positions. Pikachu cheek colors are variants of #58.</caption><thead><tr><th scope="col">No.</th><th scope="col">Card</th><th scope="col">Rarity</th><th scope="col">Type</th><th scope="col">Artist</th></tr></thead><tbody>{cards.map((card) => <tr key={card.number} id={`base-set-card-${String(card.number).padStart(3, "0")}`}><td>{card.number}/102</td><th scope="row"><button onClick={() => inspect(card)}>{card.name}</button></th><td>{card.rarity}</td><td>{card.type}</td><td>{card.illustrator || "See card reference"}</td></tr>)}</tbody></table></div></details>
    <dialog ref={dialog} className={styles.cardDialog} onCancel={close} onClose={() => { if (selected) close(); }} aria-labelledby="inspector-title">
      {selected && <><header className={styles.dialogHeader}><span>THE SPECIMEN DESK · {pad(selected.number)} / 102</span><button onClick={close} aria-label="Close card inspector">Close ×</button></header><div className={styles.inspector}>
        <div className={styles.inspectorPhoto}><CardPhoto card={selected} large /><p>{selected.photo?.caption || "Reference image available at the linked source."}</p><p>Affiliate image link. We may earn a commission.</p></div>
        <div className={styles.inspectorCopy}><p className={styles.eyebrow}>1999 · ENGLISH · 1ST EDITION</p><h3 id="inspector-title">{selected.name}</h3><dl className={styles.specifications}><div><dt>Card number</dt><dd>{selected.number}/102</dd></div><div><dt>Rarity</dt><dd>{selected.rarity}</dd></div><div><dt>Type</dt><dd>{selected.type}</dd></div>{selected.hp !== undefined ? <div><dt>Hit points</dt><dd>{selected.hp} HP</dd></div> : null}{selected.category === "pokemon" && selected.stage ? <div><dt>Stage</dt><dd>{selected.stage}</dd></div> : null}{selected.level ? <div><dt>Printed level</dt><dd>LV. {selected.level}</dd></div> : null}{selected.nationalPokedexNumbers?.length ? <div><dt>Pokédex number</dt><dd>{selected.nationalPokedexNumbers.map((number) => `#${number}`).join(", ")}</dd></div> : null}{selected.evolvesFrom ? <div><dt>Evolves from</dt><dd>{selected.evolvesFrom}</dd></div> : null}{selected.illustrator && <div><dt>Illustrator</dt><dd>{selected.illustrator}</dd></div>}</dl>
        <h4>Look closer</h4><p>{selected.note}</p>
        {selected.category === "pokemon" ? <dl className={styles.battleSpecifications}>{selected.weaknesses ? <div><dt>Weakness</dt><dd>{modifiers(selected.weaknesses)}</dd></div> : null}{selected.resistances ? <div><dt>Resistance</dt><dd>{modifiers(selected.resistances)}</dd></div> : null}{selected.retreatCost ? <div><dt>Retreat cost</dt><dd>{energyCost(selected.retreatCost)}</dd></div> : null}</dl> : null}
        <CardLearning key={selected.number} card={selected} />
        <a className={`${styles.referenceLink} ${styles.cardBackLink}`} href="#card-back" onClick={close}>Learn to read the card back</a><p className={styles.smallNote}>A separate reference specimen illustrates the shared English back design.</p>
        <div className={styles.inspectorLinks}><a className={styles.primaryButton} href={selected.buy.href} rel={selected.buy.rel} target="_blank" data-growth="product_search" data-product-id={`base1-first-${pad(selected.number)}`} data-placement="base-set-catalog" {...affiliateLinkAttrs({ retailer: "ebay", item: selected.searchQuery, position: "record", slug: selected.affiliateSlug })}>Compare listings on eBay</a><a className={styles.outlineButton} href={selected.sold.href} rel={selected.sold.rel} target="_blank" data-growth="product_sold_search" data-product-id={`base1-first-${pad(selected.number)}`} data-placement="base-set-catalog" {...affiliateLinkAttrs({ retailer: "ebay", item: selected.searchQuery, position: "record-sold", slug: selected.affiliateSlug })}>Check sold listings</a><a className={styles.outlineButton} href={selected.tcgplayer.href} rel={selected.tcgplayer.rel} target="_blank" {...affiliateLinkAttrs({ retailer: "tcgplayer", item: selected.searchQuery, position: "record", slug: selected.affiliateSlug })}>Buy on TCGplayer</a></div><p className={styles.smallNote}>Paid link. We may earn a commission. These searches can contain mismatched editions, grades, replicas and misleading titles. Verify the actual photos and accepted sale details. First-edition copies use a TCGplayer search, not the unlimited catalog product id.</p><a className={styles.referenceLink} href={selected.referenceUrl} target="_blank" rel="noopener noreferrer">Full card metadata (TCGdex)</a>
        <label className={styles.dialogOwned}><input type="checkbox" checked={owned.includes(selected.number)} onChange={() => toggleOwned(selected.number)} /> I have this card in my collection</label>
        <div className={styles.inspectorNav}><button disabled={selected.number === 1} onClick={() => inspect(cards[selected.number - 2])}>Previous card</button><button disabled={selected.number === 102} onClick={() => inspect(cards[selected.number])}>Next card</button></div></div>
      </div></>}
    </dialog>
  </div>;
}
