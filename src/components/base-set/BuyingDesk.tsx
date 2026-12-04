"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { buildBuyingDeskQuery, withEbaySearchQuery } from "../../lib/base-set-buying-desk.mjs";
import EbayListingsConsent from "../EbayListingsConsent";
import ebayStyles from "../EbayListings.module.css";
import styles from "./BuyingDesk.module.css";

export type BuyingDeskPath = {
  id: string;
  title: string;
  body: string;
  questions: string[];
  checklist: string[];
  searchQuery: string;
  sourceUrls: string[];
  buy: { href: string; rel: string };
  sold: { href: string; rel: string };
  embed: string;
};

type BuyingDeskProps = {
  paths: BuyingDeskPath[];
  cards: Array<{ number: number; name: string; catalogSearchQuery?: string }>;
};

type GradeChoice = "any" | "PSA 8" | "PSA 9" | "PSA 10" | "CGC";

const pathLabels: Record<string, string> = {
  "raw-card": "Raw card",
  "graded-card": "Graded card",
  "sealed-pack": "Sealed pack",
  "sealed-box": "Sealed box",
  "complete-set": "Complete set",
};

const feedLabels: Record<string, string> = {
  "raw-card": "Raw Base Set cards · all card names",
  "graded-card": "Graded Base Set cards · all card names and grades",
  "sealed-pack": "Base Set sealed booster packs",
  "sealed-box": "Base Set sealed booster boxes",
  "complete-set": "Base Set complete collections · all collection sizes",
};

function sourceLabel(href: string) {
  if (href.includes("pokemon-first-editions")) return "CGC: identify the printing";
  if (href.includes("gradingstandards")) return "PSA: grading standards";
  if (href.includes("psasecurity")) return "PSA: holder security";
  if (href.includes("psacard.com/cert")) return "PSA: verify a certificate";
  if (href.includes("authenticity-guarantee")) return "eBay: authentication eligibility";
  if (href.includes("tcg-pack-guide")) return "PSA: wrapper varieties";
  if (href.includes("unopenedpackgrading")) return "PSA: unopened-pack grading";
  if (href.includes("7459-36071")) return "Heritage: documented 36-pack box";
  if (href.includes("7457-36070")) return "Heritage: documented 103-card set";
  return new URL(href).hostname.replace(/^www\./, "");
}

function externalRel(rel: string) {
  return [...new Set(`${rel} noopener noreferrer`.trim().split(/\s+/))].join(" ");
}

export default function BuyingDesk({ paths, cards }: BuyingDeskProps) {
  const controlId = useId();
  const [pathId, setPathId] = useState(paths[0]?.id ?? "raw-card");
  const [cardNumber, setCardNumber] = useState<number | "all">("all");
  const [grade, setGrade] = useState<GradeChoice>("any");
  const [setSize, setSetSize] = useState<"102" | "103">("103");

  const active = paths.find((path) => path.id === pathId) ?? paths[0];
  if (!active) return null;

  const isCard = active.id === "raw-card" || active.id === "graded-card";
  const selectedCard = cards.find((card) => card.number === cardNumber);
  const query = buildBuyingDeskQuery(active, { card: selectedCard, grade, setSize });
  const buyHref = withEbaySearchQuery(active.buy.href, query);
  const soldHref = withEbaySearchQuery(active.sold.href, query);
  const selection = isCard
    ? `${selectedCard ? `${selectedCard.name} · ${selectedCard.number}/102` : "All 102 card names"}${selectedCard?.number === 8 ? " · Shadowless" : ""}${active.id === "graded-card" ? ` · ${grade === "any" ? "any grade or grader" : grade === "CGC" ? "CGC, any grade" : grade}` : " · raw"}`
    : active.id === "complete-set" ? `${setSize}-card collecting target` : active.title;
  const productId = isCard && selectedCard ? `base1-first-${String(selectedCard.number).padStart(3, "0")}` : `base-set-${active.id}`;
  const placement = `base-set-desk-${active.id}`;
  const showCategoryOffers = !(isCard && (selectedCard || (active.id === "graded-card" && grade !== "any")));
  const noticeId = `${controlId}-offers-notice`;
  const panelId = `${controlId}-path`;

  return <section className={styles.desk} id="base-set-buying-desk" aria-labelledby={`${controlId}-title`} data-buying-desk>
    <header className={styles.header}>
      <div>
        <p className={styles.eyebrow}>The buying desk</p>
        <h3 id={`${controlId}-title`}>Choose the object. Check the evidence.</h3>
      </div>
      <p className={styles.intro}>A card, a pack and a complete collection need different questions. Choose your route, then compare the actual offers.</p>
    </header>

    <div className={styles.paths} role="group" aria-label="Choose what you are collecting">
      {paths.map((path) => <button
        key={path.id}
        type="button"
        className={styles.pathButton}
        aria-pressed={active.id === path.id}
        aria-controls={panelId}
        onClick={() => setPathId(path.id)}
      >{pathLabels[path.id] ?? path.title}</button>)}
    </div>

    <div className={styles.pathPanel} id={panelId}>
      <div className={styles.pathLead}>
        <h4>{active.title}</h4>
        <p>{active.body}</p>
      </div>

      {(isCard || active.id === "complete-set") && <div className={styles.filters}>
        {isCard && <label className={styles.filter} htmlFor={`${controlId}-card`}>
          <span>Choose a card</span>
          <select id={`${controlId}-card`} value={cardNumber} onChange={(event) => setCardNumber(event.target.value === "all" ? "all" : Number(event.target.value))}>
            <option value="all">All 102 card names</option>
            {cards.map((card) => <option key={card.number} value={card.number}>{String(card.number).padStart(3, "0")} · {card.name}{card.number === 8 ? " · Shadowless" : ""}</option>)}
          </select>
        </label>}
        {active.id === "graded-card" && <label className={styles.filter} htmlFor={`${controlId}-grade`}>
          <span>Grader and grade</span>
          <select id={`${controlId}-grade`} value={grade} onChange={(event) => setGrade(event.target.value as GradeChoice)}>
            <option value="any">Any grade or grader</option>
            <option value="PSA 8">PSA 8</option>
            <option value="PSA 9">PSA 9</option>
            <option value="PSA 10">PSA 10</option>
            <option value="CGC">CGC · any grade</option>
          </select>
        </label>}
        {active.id === "complete-set" && <label className={styles.filter} htmlFor={`${controlId}-size`}>
          <span>Define complete</span>
          <select id={`${controlId}-size`} value={setSize} onChange={(event) => setSetSize(event.target.value as "102" | "103")}>
            <option value="102">102 cards · one of every number</option>
            <option value="103">103 cards · both Pikachu cheeks</option>
          </select>
        </label>}
      </div>}

      <div className={styles.searchArea}>
        <p className={styles.selection} aria-live="polite" aria-atomic="true"><span>Search target</span>{selection}</p>
        <div className={styles.actions}>
          <a className={styles.primary} href={buyHref} data-growth="product_search" data-product-id={productId} data-placement={placement} rel={externalRel(active.buy.rel)} target="_blank" aria-label={`Browse current eBay listings: ${selection} (opens in a new tab)`}>{isCard && selectedCard ? `Compare ${selectedCard.name} ${selectedCard.number}/102 on eBay` : "Browse current listings"}</a>
          <a className={styles.secondary} href={soldHref} data-growth="product_sold_search" data-product-id={productId} data-placement={placement} rel={externalRel(active.sold.rel)} target="_blank" aria-label={`Review sold eBay listings: ${selection} (opens in a new tab)`}>Review sold listings</a>
          <Link className={styles.costLink} href="/tools/buying-cost">Calculate the full buying cost</Link>
        </div>
        <p className={styles.searchNote}>You complete any purchase on eBay, under the listing’s terms. Search results can include other printings, replicas and mismatched items. Compare the actual card or packaging before treating a result as a match. Accepted Best Offer prices may be hidden in public sold results.</p>
        <p className={styles.disclosure}>Affiliate links: Satoshi Finds may earn a commission from qualifying purchases. <Link href="/affiliate-disclosure">How our links work</Link>.</p>
      </div>

      <div className={styles.evidenceGrid}>
        <div className={styles.questions}>
          <h5>Ask before you buy</h5>
          <ul>{active.questions.map((question) => <li key={question}>{question}</li>)}</ul>
        </div>
        <div className={styles.checklist}>
          <h5>Your inspection checklist</h5>
          <ol>{active.checklist.map((item) => <li key={item}>{item}</li>)}</ol>
        </div>
      </div>

      <nav className={styles.sources} aria-label={`Sources for buying ${active.title.toLowerCase()}`}>
        <p>Follow the evidence</p>
        <ul>{active.sourceUrls.map((href) => <li key={href}><a href={href} target="_blank" rel="noopener noreferrer">{sourceLabel(href)}</a></li>)}</ul>
      </nav>
    </div>

    {showCategoryOffers && <div className={`${ebayStyles.section} ${styles.liveFeed}`}>
      <header className={styles.feedHeader}>
        <p className={styles.eyebrow}>Current offers supplied by eBay</p>
        <h4>{feedLabels[active.id] ?? active.title}</h4>
        <p>{isCard
          ? "This feed covers the whole card category. The card and grade choices above refine the search buttons, not the advertisements below."
          : active.id === "complete-set"
            ? "This feed covers complete-collection offers of different sizes. The 102/103 choice above refines the search buttons, not these advertisements."
            : "These advertisements cover the selected product category. Inspect each listing's description, contents and photographs."}</p>
      </header>
      <EbayListingsConsent
        key={active.id}
        id={`${controlId}-${active.id}-offers`}
        src={active.embed}
        title={`Current eBay offers: ${feedLabels[active.id] ?? active.title}`}
        noticeId={noticeId}
      />
      <p className={styles.feedNotice} id={noticeId}>eBay supplies current offers when these ads load. Availability can change; use the search above if a listing has ended.</p>
    </div>}

    <details className={styles.routeDirectory}>
      <summary>All five buying routes</summary>
      <p>Direct eBay searches for every collecting route. Current and sold results open in a new tab.</p>
      <ul>{paths.map((path) => {
        const routeQuery = buildBuyingDeskQuery(path);
        return <li key={path.id}>
          <strong>{path.title}</strong>
          <span><a href={withEbaySearchQuery(path.buy.href, routeQuery)} rel={externalRel(path.buy.rel)} target="_blank" aria-label={`Current eBay listings: ${path.title}`}>Current listings</a>{" · "}<a href={withEbaySearchQuery(path.sold.href, routeQuery)} rel={externalRel(path.sold.rel)} target="_blank" aria-label={`Sold eBay listings: ${path.title}`}>Sold listings</a></span>
        </li>;
      })}</ul>
    </details>
    <noscript><p className={styles.noScript}>Open “All five buying routes” above to browse every category. Those links work without JavaScript.</p></noscript>
  </section>;
}
