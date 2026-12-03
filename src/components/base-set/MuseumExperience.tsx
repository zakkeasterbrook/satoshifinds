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
  link: { href: string; rel: string };
};

type View = "collection" | "cards" | "products";
const views: Array<{ id: View; label: string }> = [
  { id: "collection", label: "The collection" },
  { id: "cards", label: "The cards" },
  { id: "products", label: "Box + packs" },
];

/** Native source photographs in an original display; no image editing or animation library. */
export default function MuseumExperience({ objects }: { objects: MuseumObject[] }) {
  const [view, setView] = useState<View>("collection");
  const [activeId, setActiveId] = useState(objects[0]?.id ?? "");
  const [light, setLight] = useState(true);
  const display = useRef<HTMLDivElement>(null);
  const frame = useRef<number | null>(null);
  const reducedMotion = useRef(true);
  const visibleObjects = objects.filter((object) => view === "cards" ? object.kind === "card" : view === "products" ? object.kind !== "card" : true);
  const activeIndex = Math.max(0, visibleObjects.findIndex((object) => object.id === activeId));
  const activeObject = visibleObjects[activeIndex];
  const chooseView = (nextView: View) => {
    setView(nextView);
    const nextObjects = objects.filter((object) => nextView === "cards" ? object.kind === "card" : nextView === "products" ? object.kind !== "card" : true);
    setActiveId(nextObjects[0]?.id ?? "");
  };
  const changeObject = (direction: number) => {
    if (visibleObjects.length) setActiveId(visibleObjects[(activeIndex + direction + visibleObjects.length) % visibleObjects.length].id);
  };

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
    display.current.style.setProperty("--shift-x", "0px");
    display.current.style.setProperty("--shift-y", "0px");
  };
  const moveLight = (event: PointerEvent<HTMLDivElement>) => {
    if (!light || reducedMotion.current || event.pointerType !== "mouse" || !display.current) return;
    const bounds = display.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
    const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      display.current?.style.setProperty("--light-x", `${x * 100}%`);
      display.current?.style.setProperty("--light-y", `${y * 100}%`);
      display.current?.style.setProperty("--shift-x", `${(x - .5) * 5}px`);
      display.current?.style.setProperty("--shift-y", `${(y - .5) * 4}px`);
    });
  };

  return <div className={styles.experience}>
    <div className={styles.display} ref={display} data-view={view} data-light={light} onPointerMove={moveLight} onPointerLeave={resetLight}>
      <div className={styles.caseLight} aria-hidden="true" />
      <div className={styles.caseTopline}><span>ENGLISH FIRST EDITION</span><span>EST. 1999</span></div>
      <div className={styles.objects} id="museum-display-objects">
        {objects.map((object) => <figure key={object.id} className={styles.object} data-kind={object.kind} data-object={object.id} data-product-photo={object.id} data-active={object.id === activeObject?.id} hidden={view === "cards" ? object.kind !== "card" : view === "products" ? object.kind === "card" : false}>
          <a className={styles.objectLink} href={object.link.href} rel={object.link.rel} target="_blank" aria-label={`Inspect source: ${object.name} on eBay (opens in a new tab)`} data-product-id={object.id} data-placement={`base-set-display-${object.id}`} data-growth="product_photo" style={{ "--source-width": `${object.width}px`, "--source-height": `${object.height}px` } as CSSProperties}>
            <span className={styles.photoFrame}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={object.src} width={object.width} height={object.height} alt={object.alt} loading={object.id === objects[0]?.id || object.id === "base1-first-004" ? "eager" : "lazy"} fetchPriority={object.id === objects[0]?.id ? "high" : undefined} decoding="async" />
            </span>
            <span className={styles.objectCaption}><span>{object.label}</span><strong>{object.name}</strong><span className={styles.inspect}>Inspect source</span></span>
          </a>
        </figure>)}
      </div>
      <div className={styles.galleryNavigation} role="group" aria-label="Browse complete photographs">
        <button type="button" onClick={() => changeObject(-1)} aria-controls="museum-display-objects" aria-label="Previous object" disabled={visibleObjects.length < 2}>Previous</button>
        <p className={styles.objectStatus} role="status" aria-live="polite" aria-atomic="true"><span aria-hidden="true">{visibleObjects.length ? activeIndex + 1 : 0} / {visibleObjects.length}</span><span className={styles.srOnly}>Object {visibleObjects.length ? activeIndex + 1 : 0} of {visibleObjects.length}: {activeObject?.name ?? "No objects"}</span></p>
        <button type="button" onClick={() => changeObject(1)} aria-controls="museum-display-objects" aria-label="Next object" disabled={visibleObjects.length < 2}>Next</button>
      </div>
      <div className={styles.caseBottomline}><span>SOURCE PHOTOGRAPHS</span><button type="button" className={styles.lightControl} aria-pressed={light} onClick={() => { resetLight(); setLight(!light); }}><span aria-hidden="true" />Gallery light {light ? "on" : "off"}</button></div>
    </div>
    <div className={styles.displayControls} role="group" aria-label="Choose objects to view">
      {views.map((item) => <button key={item.id} type="button" aria-pressed={view === item.id} aria-controls="museum-display-objects" onClick={() => chooseView(item.id)}>{item.label}</button>)}
    </div>
    <p className={styles.sourceNote}>Source photographs. Select an object to inspect its eBay source. The box is offered as sealed; a photograph does not authenticate its contents. <a href="/affiliate-disclosure">Affiliate disclosure</a>.</p>
    <details className={styles.credits}>
      <summary>Photograph credits &amp; source details</summary>
      <ul>{objects.map((object) => <li key={object.id}><strong>{object.name}.</strong> {object.caption} <a href={object.link.href} rel={object.link.rel} target="_blank">{object.sourceLabel}</a></li>)}</ul>
    </details>
  </div>;
}
