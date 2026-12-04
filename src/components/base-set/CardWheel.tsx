"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import type { MuseumCard } from "./types";
import AmbientElements from "./AmbientElements";
import styles from "./CardWheel.module.css";

type CardWheelProps = {
  cards: MuseumCard[];
  onInspect: (card: MuseumCard) => void;
  initialNumber?: number;
  selectedNumber?: number;
};

type Gesture = { id: number; x: number; y: number; horizontal: boolean };
const pad = (number: number) => String(number).padStart(3, "0");

function WheelPhoto({ card, preview = false }: { card: MuseumCard; preview?: boolean }) {
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const photo = card.photo;
  if (!photo || failedSource === photo.src) return <div className={styles.photoUnavailable}>
    <span>{pad(card.number)} / 102</span>
    <strong>{card.name}</strong>
    <p>{photo ? "The source photo is temporarily unavailable." : "Card information is available in the reading desk."}</p>
  </div>;

  return <a
    className={`${styles.photoLink} ${preview ? styles.previewPhoto : ""}`}
    style={{ "--photo-native-width": `${photo.width}px`, "--photo-native-height": `${photo.height}px` } as CSSProperties}
    href={photo.link.href}
    target="_blank"
    rel={photo.link.rel}
    data-growth="product_photo"
    data-product-id={`base1-first-${pad(card.number)}`}
    data-placement="base-set-card-wheel"
    aria-label={`${photo.search ? "Compare matching listings for" : "View the pictured offer for"} ${card.name} ${card.number}/102 on eBay (opens in a new tab)`}
    draggable={false}
  >
    <span className={styles.photoSurface}>
      {/* Source photographs stay face-on, uncropped and within their supplied dimensions. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" decoding="async" draggable={false} onError={() => setFailedSource(photo.src)} />
    </span>
    <span className={styles.sourceLabel}>{photo.search ? "Compare matching listings on eBay" : "View pictured offer on eBay"}</span>
  </a>;
}

export default function CardWheel({ cards, onInspect, initialNumber = 4, selectedNumber }: CardWheelProps) {
  const [activeNumber, setActiveNumber] = useState(selectedNumber ?? initialNumber);
  const [dragDirection, setDragDirection] = useState(0);
  const gesture = useRef<Gesture | null>(null);
  const suppressDragClickUntil = useRef(0);

  useEffect(() => {
    if (selectedNumber !== undefined) setActiveNumber(selectedNumber);
  }, [selectedNumber]);

  const foundIndex = cards.findIndex((card) => card.number === activeNumber);
  const index = foundIndex >= 0 ? foundIndex : 0;
  const card = cards[index];
  const previous = cards.length > 1 ? cards[(index + cards.length - 1) % cards.length] : null;
  const next = cards.length > 2 ? cards[(index + 1) % cards.length] : null;
  const move = (direction: number) => {
    if (cards.length > 1) setActiveNumber(cards[(index + direction + cards.length) % cards.length].number);
  };

  const startGesture = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) return;
    suppressDragClickUntil.current = 0;
    gesture.current = null;
    // Native action controls must not start a competing swipe gesture.
    if ((event.target as HTMLElement).closest("button, input, select, textarea")) return;
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, horizontal: false };
  };
  const updateGesture = (event: PointerEvent<HTMLDivElement>) => {
    const current = gesture.current;
    if (!current || current.id !== event.pointerId) return;
    const x = event.clientX - current.x;
    const y = event.clientY - current.y;
    if (!current.horizontal && Math.abs(y) > 12 && Math.abs(y) > Math.abs(x)) {
      gesture.current = null;
      setDragDirection(0);
      return;
    }
    if (!current.horizontal && Math.abs(x) > 12 && Math.abs(x) > Math.abs(y) * 1.2) {
      current.horizontal = true;
      // Capture only an established horizontal drag. A normal photo tap keeps its source link.
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (current.horizontal) {
      suppressDragClickUntil.current = Date.now() + 500;
      setDragDirection(x < 0 ? -1 : 1);
    }
  };
  const finishGesture = (event: PointerEvent<HTMLDivElement>) => {
    const current = gesture.current;
    gesture.current = null;
    setDragDirection(0);
    if (!current || current.id !== event.pointerId) return;
    const x = event.clientX - current.x;
    const y = event.clientY - current.y;
    if (current.horizontal) suppressDragClickUntil.current = Date.now() + 500;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    if (current.horizontal && Math.abs(x) >= 42 && Math.abs(x) > Math.abs(y) * 1.2) move(x < 0 ? 1 : -1);
  };
  const cancelGesture = () => { gesture.current = null; setDragDirection(0); };
  const keyboard = (event: KeyboardEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("input, select, textarea, a")) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      move(event.key === "ArrowLeft" ? -1 : 1);
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      const destination = event.key === "Home" ? cards[0] : cards[cards.length - 1];
      if (destination) setActiveNumber(destination.number);
    }
  };

  if (!card) return null;

  return <div className={styles.wheel} data-card-wheel>
    <div className={styles.introduction}>
      <div><p className={styles.eyebrow}>THE CARD WHEEL</p><h4>Your collection, in a new light.</h4></div>
      <p id="card-wheel-instructions">Swipe left or right to browse. Choose <strong>Read card</strong> for the story and every printed field. Photographs open their own eBay offers.</p>
    </div>
    <div
      className={styles.scene}
      role="region"
      aria-roledescription="carousel"
      aria-label="English first-edition Base Set card wheel"
      aria-describedby="card-wheel-instructions"
      aria-keyshortcuts="ArrowLeft ArrowRight Home End"
      tabIndex={0}
      onKeyDown={keyboard}
      onPointerDown={startGesture}
      onPointerMove={updateGesture}
      onPointerUp={finishGesture}
      onPointerCancel={() => { cancelGesture(); suppressDragClickUntil.current = 0; }}
      onLostPointerCapture={(event) => {
        // Touch transfers implicit capture from the image to this scene. Its bubbled loss is expected.
        if (event.target === event.currentTarget && gesture.current?.id === event.pointerId) cancelGesture();
      }}
      onClickCapture={(event) => {
        // Suppress only the synthetic click after a horizontal drag; ordinary source taps stay native.
        if (event.detail === 0) { suppressDragClickUntil.current = 0; return; }
        if (suppressDragClickUntil.current <= Date.now()) return;
        suppressDragClickUntil.current = 0;
        event.preventDefault();
        event.stopPropagation();
      }}
      data-drag-direction={dragDirection}
    >
      <div className={styles.atmosphere} aria-hidden="true"><AmbientElements variant="hero" /></div>
      <div className={styles.orbit} aria-hidden="true"><span /><span /><span /></div>
      <div className={styles.sceneTopline}><span>1999 · ENGLISH · 1ST EDITION</span><span>{pad(card.number)} / 102</span></div>
      <div className={styles.objects}>
        {previous ? <div className={styles.neighbor}>
          <span className={styles.neighborLabel}>PREVIOUS</span>
          <WheelPhoto key={previous.number} card={previous} preview />
          <button type="button" onClick={() => move(-1)} aria-label={`Select previous card, ${previous.name}`}>{previous.name}</button>
        </div> : <div className={styles.emptyNeighbor} />}
        <article className={styles.selectedCard} aria-label={`${card.name}, selected card`} data-wheel-selected-card={card.number}>
          <div className={styles.specimenFrame} key={card.number}>
            <WheelPhoto card={card} />
            <span className={styles.frameCorner} aria-hidden="true" />
          </div>
          <div className={styles.nameplate}>
            <p>{card.rarity === "Rare Holo" ? "HOLOGRAPHIC POKÉMON" : card.category.toUpperCase()}</p>
            <h5>{card.name}</h5>
            <span>{card.type} · {card.rarity}{card.hp !== undefined ? ` · ${card.hp} HP` : ""}</span>
          </div>
          <button type="button" className={styles.readCard} onClick={() => onInspect(card)} aria-label={`Read ${card.name} ${card.number}/102 card details`}>Read card</button>
        </article>
        {next ? <div className={styles.neighbor}>
          <span className={styles.neighborLabel}>NEXT</span>
          <WheelPhoto key={next.number} card={next} preview />
          <button type="button" onClick={() => move(1)} aria-label={`Select next card, ${next.name}`}>{next.name}</button>
        </div> : <div className={styles.emptyNeighbor} />}
      </div>
      <div className={styles.floor} aria-hidden="true" />
    </div>
    <div className={styles.navigation}>
      <button type="button" onClick={() => move(-1)} disabled={cards.length < 2} aria-label="Previous card in wheel">Previous</button>
      <p role="status" aria-live="polite" aria-atomic="true"><strong>{index + 1} / {cards.length}</strong><span>{card.name}</span></p>
      <button type="button" onClick={() => move(1)} disabled={cards.length < 2} aria-label="Next card in wheel">Next</button>
    </div>
    {cards.length > 1 && <label className={styles.scrubber}>Move through {cards.length} {cards.length === 102 ? "cards" : "matching cards"}
      <input type="range" min={1} max={cards.length} step={1} value={index + 1} onChange={(event) => setActiveNumber(cards[Number(event.target.value) - 1].number)} aria-valuetext={`${card.name}, ${index + 1} of ${cards.length}, number ${card.number} of 102`} />
    </label>}
    <p className={styles.evidenceNote}>Original elemental scenery surrounds real, unmodified partner photographs. Images retain their supplied proportions and resolution. The reference photograph and linked offers do not independently authenticate a card. {card.photo?.caption} Affiliate links: we may earn a commission from qualifying purchases. <a href="/affiliate-disclosure">Affiliate details</a>.</p>
  </div>;
}
