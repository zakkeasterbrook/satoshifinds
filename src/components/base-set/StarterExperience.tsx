"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import AmbientElements from "./AmbientElements";
import styles from "./StarterExperience.module.css";
import "./starter-theme.css";

export type StarterId = "bulbasaur" | "charmander" | "squirtle";
export type StarterMedia = Partial<Record<StarterId, { image: string; video?: string }>>;
export type StarterSpecimen = { src: string; width: number; height: number; href: string; alt: string; caption?: string };
export type StarterSpecimens = Partial<Record<StarterId, StarterSpecimen>>;

const STARTERS = [
  { id: "bulbasaur", name: "Bulbasaur", element: "Grass", invitation: "Fresh greens. Leaves on the breeze.", evolution: "Bulbasaur → Ivysaur → Venusaur" },
  { id: "charmander", name: "Charmander", element: "Fire", invitation: "Bright orange. A little wildfire.", evolution: "Charmander → Charmeleon → Charizard" },
  { id: "squirtle", name: "Squirtle", element: "Water", invitation: "Deep blues. Ripples all around.", evolution: "Squirtle → Wartortle → Blastoise" },
] as const;
const STORAGE_KEY = "satoshifinds.base-set.starter.v1";
const EMPTY_MEDIA: StarterMedia = {};
const EMPTY_SPECIMENS: StarterSpecimens = {};
const isStarter = (value: unknown): value is StarterId => STARTERS.some((starter) => starter.id === value);

function remember(starter: StarterId, ambientPaused: boolean) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ starter, entered: true, ambientPaused })); } catch { /* The theme works even when the browser does not allow storage. */ }
}

function ElementMark({ kind }: { kind: StarterId }) {
  return <svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">
    {kind === "bulbasaur" ? <><path d="M8 30C4 14 18 6 33 7c1 15-7 28-22 24" /><path d="M8 34 27 14M16 26l-1-9m8 2 8-1" /></> : null}
    {kind === "charmander" ? <path d="M23 5c2 9-6 10-4 17 3-2 5-4 7-8 4 4 7 8 7 13a13 13 0 0 1-26 0c0-7 6-10 7-17 3 3 3 7 3 9 4-4 2-10 6-14Z" /> : null}
    {kind === "squirtle" ? <><path d="M20 5C16 13 8 19 8 26a12 12 0 0 0 24 0c0-7-8-13-12-21Z" /><path d="M13 27a7 7 0 0 0 7 7" /></> : null}
  </svg>;
}

function MotionMark({ paused }: { paused: boolean }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    {paused ? <path d="m8 5 11 7-11 7Z" /> : <><path d="M7 5h3v14H7Z" /><path d="M14 5h3v14h-3Z" /></>}
  </svg>;
}

/** Theme selection is immediate; the complete museum remains server rendered and readable without JS. */
export default function StarterExperience({ children, media = EMPTY_MEDIA, starters = EMPTY_SPECIMENS }: { children: ReactNode; media?: StarterMedia; starters?: StarterSpecimens }) {
  const [starter, setStarter] = useState<StarterId>("bulbasaur");
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [paused, setPaused] = useState(false);
  const [pageHidden, setPageHidden] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const entrance = useRef<HTMLDialogElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const changeButton = useRef<HTMLButtonElement>(null);
  const openedFrom = useRef<"arrival" | "change">("arrival");
  const chosen = STARTERS.find((item) => item.id === starter)!;
  const effectsPaused = paused || reducedMotion || pageHidden || !ready;
  const image = media[starter]?.image;
  const hasStarterPhotos = STARTERS.some((item) => Boolean(starters[item.id]));

  const enterMuseum = (theme: StarterId = starter) => {
    setStarter(theme);
    remember(theme, paused);
    setOpen(false);
  };

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReducedMotion(preference.matches);
    const syncVisibility = () => setPageHidden(document.hidden);
    syncMotion();
    syncVisibility();
    preference.addEventListener("change", syncMotion);
    document.addEventListener("visibilitychange", syncVisibility);
    let hasEntered = false;
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (saved && typeof saved === "object" && "starter" in saved && isStarter(saved.starter)) {
        setStarter(saved.starter);
        hasEntered = "entered" in saved && saved.entered === true;
        if ("ambientPaused" in saved && typeof saved.ambientPaused === "boolean") setPaused(saved.ambientPaused);
      }
    } catch { /* Storage settings must never block the museum. */ }
    setReady(true);
    // Reference links, individual cards and restored scroll positions go straight to their destination.
    if (!hasEntered && !window.location.hash && window.scrollY < 32) setOpen(true);
    const followDeepLink = () => { if (window.location.hash) setOpen(false); };
    window.addEventListener("hashchange", followDeepLink);
    return () => {
      preference.removeEventListener("change", syncMotion);
      document.removeEventListener("visibilitychange", syncVisibility);
      window.removeEventListener("hashchange", followDeepLink);
    };
  }, []);

  useEffect(() => {
    const dialog = entrance.current;
    if (!dialog) return;
    let frame = 0;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) {
      dialog.close();
      frame = window.requestAnimationFrame(() => {
        if (openedFrom.current === "change") changeButton.current?.focus({ preventScroll: true });
        else content.current?.focus({ preventScroll: true });
      });
    }
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const previousRootOverflow = document.documentElement.style.overflow;
    const previousBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = previousRootOverflow;
      document.body.style.overflow = previousBodyOverflow;
    };
  }, [open]);

  const choose = (id: StarterId) => {
    const selected = STARTERS.find((item) => item.id === id)!;
    enterMuseum(id);
    setAnnouncement(`${selected.name} chosen. ${selected.element} theme is on.`);
  };

  const showChoices = () => {
    openedFrom.current = "change";
    setOpen(true);
  };

  const toggleEffects = () => {
    const next = !paused;
    setPaused(next);
    remember(starter, next);
    setAnnouncement(next ? "Ambient effects paused." : "Ambient effects playing.");
  };

  return <div
    className={`${styles.wrapper} base-set-starter`}
    data-starter={starter}
    data-entrance-open={open ? "true" : "false"}
    data-effects-paused={effectsPaused ? "true" : "false"}
    style={{ "--museum-scene": image ? `url(${JSON.stringify(image)})` : "none", "--museum-effects-play-state": effectsPaused ? "paused" : "running" } as CSSProperties}
  >
    <AmbientElements variant="edges" />
    <p className={styles.srOnly} role="status" aria-live="polite">{announcement}</p>

    {ready ? <div className={styles.themeDock} role="group" aria-label="Starter and ambient effects">
      <button ref={changeButton} type="button" className={styles.themeControl} onClick={showChoices} aria-haspopup="dialog" aria-expanded={open} aria-controls="base-set-starter-entrance">
        <span className={styles.themeMark}><ElementMark kind={starter} /></span>
        <span><strong>{chosen.name}</strong><span>Change starter</span></span>
        <span className={styles.changeChevron} aria-hidden="true">⌃</span>
      </button>
      <button type="button" className={styles.pauseControl} onClick={toggleEffects} disabled={reducedMotion} aria-label={reducedMotion ? "Ambient effects are still because reduced motion is enabled" : paused ? "Resume ambient effects" : "Pause ambient effects"}>
        <MotionMark paused={paused || reducedMotion} />
        <span>{reducedMotion ? "Still" : paused ? "Play" : "Pause"}<small>effects</small></span>
      </button>
    </div> : null}

    <dialog ref={entrance} id="base-set-starter-entrance" className={styles.dialog} aria-labelledby="starter-entrance-title" aria-describedby="starter-entrance-description" onCancel={(event) => { event.preventDefault(); enterMuseum(); }} onClose={() => setOpen(false)}>
      <div className={styles.dialogFrame}>
        <header className={styles.topline}>
          <span className={styles.wordmark}>satoshi finds<span>The Base Set collection</span></span>
          <button type="button" className={styles.closeButton} onClick={() => enterMuseum()} aria-label="Close starter selection and enter the museum">Close <span aria-hidden="true">×</span></button>
        </header>
        <div className={styles.chooser}>
          <div className={styles.introduction}>
            <p className={styles.eyebrow}>THREE STARTERS. YOUR ADVENTURE.</p>
            <h2 id="starter-entrance-title">Choose your <span>first partner.</span></h2>
            <p id="starter-entrance-description">One choice, and you’re in. Make the whole collection feel like you.</p>
          </div>
          <div className={styles.choices} aria-label="Choose your museum theme">
            {STARTERS.map((item) => {
              const specimen = starters[item.id];
              return <article key={item.id} className={styles.choice} data-choice={item.id} aria-labelledby={`starter-choice-${item.id}`}>
                <div className={styles.choiceArt}>
                  <AmbientElements variant="choice" theme={item.id} />
                  {specimen ? <img className={styles.specimenImage} src={specimen.src} width={specimen.width} height={specimen.height} alt={specimen.alt} loading="lazy" decoding="async" style={{ "--specimen-width": `${Math.min(130, specimen.width)}px`, "--specimen-height": `${Math.min(205, specimen.height)}px` } as CSSProperties} /> : <>
                    <span className={styles.elementSphere}><ElementMark kind={item.id} /></span>
                    <span className={styles.orbit} />
                  </>}
                </div>
                <div className={styles.choiceCopy}>
                  <span className={styles.choiceElement}><ElementMark kind={item.id} />{item.element} partner</span>
                  <h3 id={`starter-choice-${item.id}`}>{item.name}</h3>
                  <p className={styles.choiceInvitation}>{item.invitation}</p>
                  <p className={styles.choiceEvolution}>{item.evolution}</p>
                  {specimen ? <div className={styles.specimenSource}>
                    {specimen.caption ? <p>{specimen.caption}</p> : null}
                    <a href={specimen.href} target="_blank" rel="sponsored nofollow noopener">View pictured card on eBay <span aria-hidden="true">↗</span></a>
                  </div> : null}
                  <button type="button" className={styles.choiceAction} onClick={() => choose(item.id)} aria-label={`Choose ${item.name}. Apply the ${item.element} theme and enter the museum.`}>Choose {item.name} <span aria-hidden="true">→</span></button>
                </div>
              </article>;
            })}
          </div>
          {hasStarterPhotos ? <p className={styles.affiliateNote}>We may earn a commission from qualifying eBay purchases. Pictured cards link to their exact listings; choosing a starter changes your theme.</p> : null}
          <p className={styles.artCredit}>Original elemental scenery. Every card and packaging photograph stays true to its source.</p>
        </div>
        <footer className={styles.entranceFooter}>
          <p>All 102 cards. One unforgettable beginning.<span>Change your starter or pause the effects any time.</span></p>
          <button type="button" className={styles.enterButton} onClick={() => enterMuseum()}>Explore the collection <span aria-hidden="true">→</span></button>
        </footer>
      </div>
    </dialog>

    <div ref={content} className={styles.content} tabIndex={-1} data-museum-content>{children}</div>
  </div>;
}
