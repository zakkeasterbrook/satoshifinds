"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import styles from "./MuseumExperience.module.css";

export type MuseumObject = {
  id: string;
  name: string;
  label: string;
  kind: "box" | "card" | "pack";
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  sourceLabel: string;
  search?: boolean;
  link: { href: string; rel: string };
};

type View = "collection" | "cards" | "products";
const views: Array<{ id: View; label: string }> = [
  { id: "products", label: "Box + all 3 packs" },
  { id: "cards", label: "The three holos" },
  { id: "collection", label: "Show everything" },
];

function Specimen({ object }: { object: MuseumObject }) {
  const name = object.kind === "pack" ? object.name.replace(/\s+pack$/i, "") : object.name;
  return <figure className={styles.object} data-kind={object.kind} data-object={object.id} data-product-photo={object.id}>
    <a className={styles.objectLink} href={object.link.href} rel={object.link.rel} target="_blank" aria-label={`${object.search ? "Compare listings for" : "Inspect source:"} ${object.name} on eBay (opens in a new tab)`} data-product-id={object.id} data-placement={`base-set-display-${object.id}`} data-growth="product_photo" style={{ "--source-width": `${object.width}px`, "--source-height": `${object.height}px` } as CSSProperties}>
      <span className={styles.photoFrame}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={object.src} width={object.width} height={object.height} alt={object.alt} loading={object.kind === "card" ? "lazy" : "eager"} fetchPriority={object.kind === "box" ? "high" : undefined} decoding="async" />
      </span>
      <span className={styles.objectCaption}><strong>{name}</strong>{object.kind === "card" ? <span className={styles.objectNumber}>{object.label}</span> : null}<span className={styles.inspect}>{object.search ? "Compare eBay listings" : "eBay source"}</span></span>
    </a>
  </figure>;
}

/** Gently floating display frames keep each complete source photograph intact. */
export default function MuseumExperience({ objects }: { objects: MuseumObject[] }) {
  const [view, setView] = useState<View>("products");
  const [light, setLight] = useState(true);
  const display = useRef<HTMLDivElement>(null);
  const frame = useRef<number | null>(null);
  const reducedMotion = useRef(true);
  const boxes = objects.filter((object) => object.kind === "box");
  const packs = objects.filter((object) => object.kind === "pack");
  const cards = objects.filter((object) => object.kind === "card");

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => { reducedMotion.current = preference.matches; };
    update();
    preference.addEventListener("change", update);
    return () => {
      preference.removeEventListener("change", update);
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    };
  }, []);

  const resetLight = () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    if (!display.current) return;
    display.current.style.setProperty("--light-x", "50%");
    display.current.style.setProperty("--light-y", "25%");
  };
  const moveLight = (event: PointerEvent<HTMLDivElement>) => {
    if (!light || reducedMotion.current || event.pointerType !== "mouse" || !display.current) return;
    if (display.current.closest('[data-effects-paused="true"]')) return;
    const bounds = display.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
    const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      display.current?.style.setProperty("--light-x", `${x * 100}%`);
      display.current?.style.setProperty("--light-y", `${y * 100}%`);
    });
  };

  return <div className={styles.experience}>
    <div className={styles.display} ref={display} data-view={view} data-light={light} onPointerMove={moveLight} onPointerLeave={resetLight}>
      <div className={styles.caseLight} aria-hidden="true" />
      <div className={styles.caseTopline}><span>THE RELEASE AT A GLANCE</span><span>1999</span></div>
      <p className={styles.sourceNote}>Photos link to eBay. We may earn a commission. <a href="/affiliate-disclosure">Details</a>.</p>
      <div className={styles.objects} id="museum-display-objects">
        <div className={styles.retailRow} hidden={view === "cards"}>
          {boxes.map((object) => <Specimen key={object.id} object={object} />)}
          <div className={styles.formatFacts}>
            <p className={styles.factKicker}>THE RETAIL FORMAT</p>
            <dl><div><dt>Packs per box</dt><dd>36</dd></div><div><dt>Cards per pack</dt><dd>11</dd></div></dl>
            <p className={styles.totalCards}><strong>396</strong> cards in a full display.</p>
            <a href="#product-anatomy">Explore the box</a>
          </div>
        </div>
        <section className={styles.packRow} hidden={view === "cards"} aria-labelledby="opening-pack-artworks-title">
          <div className={styles.rowHeading}><h2 id="opening-pack-artworks-title">All three pack artworks</h2><a href="#pack-art">Look closer</a></div>
          <div className={styles.packGrid}>{packs.map((object) => <Specimen key={object.id} object={object} />)}</div>
          <p className={styles.artworkNote}>Three wrappers for the same set. The artwork does not predict the cards inside.</p>
        </section>
        <section className={styles.cardRow} hidden={view === "products"} aria-labelledby="opening-holo-title">
          <div className={styles.rowHeading}><h2 id="opening-holo-title">Meet the cover stars</h2><a href="#the-complete-102-card-collection">All 102 cards</a></div>
          <div className={styles.cardGrid}>{cards.map((object) => <Specimen key={object.id} object={object} />)}</div>
        </section>
      </div>
      <div className={styles.displayControls} role="group" aria-label="Choose objects to view">
        {views.map((item) => <button key={item.id} type="button" aria-pressed={view === item.id} aria-controls="museum-display-objects" onClick={() => setView(item.id)}>{item.label}</button>)}
      </div>
      <div className={styles.caseBottomline}><span>REAL SOURCE PHOTOGRAPHS</span><button type="button" className={styles.lightControl} aria-pressed={light} onClick={() => { resetLight(); setLight(!light); }}>Gallery light {light ? "on" : "off"}</button></div>
    </div>
    <details className={styles.credits}>
      <summary>Photograph credits &amp; specimen details</summary>
      <p>Separate marketplace specimens, not the contents of one documented box. The sealed-box claim belongs to its seller. Read each source offer for its contents and condition.</p>
      <ul>{objects.map((object) => <li key={object.id}><strong>{object.name}.</strong> {object.caption} <a href={object.link.href} rel={object.link.rel} target="_blank">{object.sourceLabel}</a></li>)}</ul>
    </details>
  </div>;
}
