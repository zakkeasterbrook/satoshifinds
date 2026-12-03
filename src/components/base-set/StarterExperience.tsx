"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import styles from "./StarterExperience.module.css";
import "./starter-theme.css";

export type StarterId = "bulbasaur" | "charmander" | "squirtle";
export type StarterMedia = Partial<Record<StarterId, { image: string; video?: string }>>;

type Starter = {
  id: StarterId;
  name: string;
  element: string;
  world: string;
  invitation: string;
};

const STARTERS: Starter[] = [
  { id: "bulbasaur", name: "Bulbasaur", element: "Grass", world: "The forest room", invitation: "Follow your curiosity into the green." },
  { id: "charmander", name: "Charmander", element: "Fire", world: "The ember room", invitation: "Begin with a little spark." },
  { id: "squirtle", name: "Squirtle", element: "Water", world: "The tidal room", invitation: "There is a whole world beneath the surface." },
];

const STORAGE_KEY = "satoshifinds.base-set.starter.v1";
const INTRO_DURATION = 10_000;
const isStarter = (value: unknown): value is StarterId => STARTERS.some((starter) => starter.id === value);

function remember(starter: StarterId) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ starter, entered: true })); } catch { /* The selected theme still works for this visit. */ }
}

function ElementMark({ kind }: { kind: StarterId }) {
  return <svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">
    {kind === "bulbasaur" ? <><path d="M8 30C4 14 18 6 33 7c1 15-7 28-22 24" /><path d="M8 34 27 14M16 26l-1-9m8 2 8-1" /></> : null}
    {kind === "charmander" ? <path d="M23 5c2 9-6 10-4 17 3-2 5-4 7-8 4 4 7 8 7 13a13 13 0 0 1-26 0c0-7 6-10 7-17 3 3 3 7 3 9 4-4 2-10 6-14Z" /> : null}
    {kind === "squirtle" ? <><path d="M20 5C16 13 8 19 8 26a12 12 0 0 0 24 0c0-7-8-13-12-21Z" /><path d="M13 27a7 7 0 0 0 7 7" /></> : null}
  </svg>;
}

/** Original interface scenery, also used when optional atmosphere artwork is unavailable. */
function ElementScene({ kind }: { kind: StarterId }) {
  return <span className={styles.elementScene} data-element={kind} aria-hidden="true">
    <span className={styles.sceneSun} />
    <span className={styles.sceneRidgeFar} />
    <span className={styles.sceneRidgeNear} />
    <span className={styles.sceneGround} />
    <span className={styles.sceneRipples} />
    <span className={styles.scenePlinth} />
    <span className={styles.sceneOrb}><ElementMark kind={kind} /></span>
    <span className={styles.sceneGlimmer} />
  </span>;
}

/** A progressive entrance: the complete article is present and usable without JavaScript. */
export default function StarterExperience({ children, media = {} }: { children: ReactNode; media?: StarterMedia }) {
  const [starter, setStarter] = useState<StarterId>("bulbasaur");
  const [phase, setPhase] = useState<"choose" | "reveal">("choose");
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [paused, setPaused] = useState(false);
  const [failedImages, setFailedImages] = useState<StarterId[]>([]);
  const [failedVideos, setFailedVideos] = useState<StarterId[]>([]);
  const entrance = useRef<HTMLDialogElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const changeButton = useRef<HTMLButtonElement>(null);
  const enterButton = useRef<HTMLButtonElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const openedFrom = useRef<"arrival" | "change">("arrival");
  const revealElapsed = useRef(0);
  const revealEpoch = useRef(0);
  const chosen = STARTERS.find((item) => item.id === starter)!;
  const selectedMedia = media[starter];
  const image = selectedMedia?.image;
  const videoSource = selectedMedia?.video;
  const hasAtmosphereImages = STARTERS.some((item) => Boolean(media[item.id]?.image));

  const enterMuseum = useCallback((theme?: StarterId) => {
    remember(theme || starter);
    revealEpoch.current += 1;
    revealElapsed.current = 0;
    setOpen(false);
    setPhase("choose");
    setPaused(false);
  }, [starter]);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReducedMotion(preference.matches);
    syncMotion();
    preference.addEventListener("change", syncMotion);
    let hasEntered = false;
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (saved && typeof saved === "object" && "starter" in saved && isStarter(saved.starter)) {
        setStarter(saved.starter);
        hasEntered = "entered" in saved && saved.entered === true;
      }
    } catch { /* Private browsing or storage settings must not block the museum. */ }
    setReady(true);
    // A reference link, a card link, or a restored scroll position opens directly at its destination.
    if (!hasEntered && !window.location.hash && window.scrollY < 32) setOpen(true);
    const followDeepLink = () => {
      if (window.location.hash) {
        revealEpoch.current += 1;
        setOpen(false);
        setPhase("choose");
      }
    };
    window.addEventListener("hashchange", followDeepLink);
    return () => {
      preference.removeEventListener("change", syncMotion);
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

  useEffect(() => {
    if (!open || phase !== "reveal") return;
    if (reducedMotion) { enterMuseum(); return; }
    if (paused) return;
    const epoch = revealEpoch.current;
    const started = performance.now();
    const timeout = window.setTimeout(() => enterMuseum(), Math.max(0, INTRO_DURATION - revealElapsed.current));
    return () => {
      window.clearTimeout(timeout);
      if (epoch === revealEpoch.current) revealElapsed.current += performance.now() - started;
    };
  }, [open, phase, paused, reducedMotion, enterMuseum]);

  useEffect(() => {
    const player = video.current;
    if (!player || phase !== "reveal") return;
    if (paused || reducedMotion) player.pause();
    else { void player.play().catch(() => { /* The illustrated scene remains visible if playback is unavailable. */ }); }
  }, [phase, paused, reducedMotion, starter, videoSource]);

  useEffect(() => {
    if (open && phase === "reveal") enterButton.current?.focus({ preventScroll: true });
  }, [open, phase]);

  const choose = (id: StarterId) => {
    setStarter(id);
    remember(id);
    revealEpoch.current += 1;
    revealElapsed.current = 0;
    setPaused(false);
    if (reducedMotion) enterMuseum(id);
    else setPhase("reveal");
  };

  const showChoices = () => {
    openedFrom.current = "change";
    revealEpoch.current += 1;
    revealElapsed.current = 0;
    setPaused(false);
    setPhase("choose");
    setOpen(true);
  };

  const returnToChoices = () => {
    revealEpoch.current += 1;
    revealElapsed.current = 0;
    setPaused(false);
    setPhase("choose");
  };

  const imageFailed = (id: StarterId) => setFailedImages((current) => current.includes(id) ? current : [...current, id]);

  return <div className={`${styles.wrapper} base-set-starter`} data-starter={starter} data-entrance-open={open ? "true" : "false"} style={{ "--museum-scene": image && !failedImages.includes(starter) ? `url(${JSON.stringify(image)})` : "none" } as CSSProperties}>
    {ready ? <button ref={changeButton} type="button" className={styles.themeControl} onClick={showChoices} aria-haspopup="dialog" aria-expanded={open} aria-controls="base-set-starter-entrance">
      <span className={styles.themeMark}><ElementMark kind={starter} /></span>
      <span><strong>{chosen.name}</strong><span>Change starter</span></span>
    </button> : null}

    <dialog ref={entrance} id="base-set-starter-entrance" className={styles.dialog} data-phase={phase} aria-labelledby="starter-entrance-title" aria-describedby="starter-entrance-description" onCancel={(event) => { event.preventDefault(); enterMuseum(); }} onClose={() => setOpen(false)}>
      <div className={styles.dialogFrame}>
        <header className={styles.topline}>
          <span className={styles.wordmark}>satoshi finds<span>The Base Set museum</span></span>
          <button type="button" className={styles.closeButton} onClick={() => enterMuseum()} aria-label="Close the entrance and read the museum">Close</button>
        </header>

        {phase === "choose" ? <div className={styles.chooser}>
          <div className={styles.introduction}>
            <p className={styles.eyebrow}>EVERY COLLECTION HAS A BEGINNING</p>
            <h2 id="starter-entrance-title">Who will you <em>begin with?</em></h2>
            <p id="starter-entrance-description">Choose your starter. Make the museum your own.</p>
          </div>
          <div className={styles.choices} aria-label="Choose your museum theme">
            {STARTERS.map((item) => <button type="button" key={item.id} className={styles.choice} data-choice={item.id} onClick={() => choose(item.id)} aria-label={`Choose ${item.name}, ${item.element} theme`}>
              <span className={styles.choiceArt}>
                <ElementScene kind={item.id} />
                {media[item.id]?.image && !failedImages.includes(item.id) ? <img src={media[item.id]?.image} alt="" width={1536} height={1024} loading="lazy" decoding="async" onError={() => imageFailed(item.id)} /> : null}
                <span className={styles.artVignette} />
                <span className={styles.stageRing} />
              </span>
              <span className={styles.choiceCopy}><span className={styles.choiceElement}><ElementMark kind={item.id} />{item.element}</span><strong>{item.name}</strong><span className={styles.choiceInvitation}>{item.invitation}</span><span className={styles.choiceAction}>Choose {item.name}</span></span>
            </button>)}
          </div>
          <p className={styles.artCredit}>{hasAtmosphereImages ? "Original atmosphere artwork." : "An original interactive entrance."} The museum’s card and packaging photographs are credited separately.</p>
        </div> : <div className={styles.reveal} data-paused={paused ? "true" : "false"}>
          <div className={styles.revealScene} aria-hidden="true">
            <div className={styles.worldImage}>
              <ElementScene kind={starter} />
              {image && !failedImages.includes(starter) ? <img src={image} alt="" width={1536} height={1024} decoding="async" onError={() => imageFailed(starter)} /> : null}
              {videoSource && !failedVideos.includes(starter) ? <video ref={video} className={styles.worldVideo} src={videoSource} poster={image} muted playsInline autoPlay preload="metadata" onError={() => setFailedVideos((current) => [...current, starter])} /> : null}
            </div>
            <span className={styles.revealShade} />
            <span className={styles.floorPlane} />
            <span className={styles.portalOuter} />
            <span className={styles.portalInner} />
            <span className={styles.portalLight} />
            <span className={styles.driftOne} />
            <span className={styles.driftTwo} />
          </div>
          <div className={styles.revealCopy} aria-live="polite">
            <p className={styles.eyebrow}>{chosen.world}</p>
            <h2 id="starter-entrance-title"><em>{chosen.name},</em><br />let’s begin.</h2>
            <p id="starter-entrance-description">A small choice. A whole world of stories.</p>
          </div>
          <div className={styles.revealControls}>
            <button type="button" onClick={() => setPaused((current) => !current)} aria-pressed={paused}>{paused ? "Resume animation" : "Pause animation"}</button>
            <button type="button" onClick={returnToChoices}>Choose again</button>
          </div>
          <div className={styles.revealProgress} aria-hidden="true"><span /></div>
        </div>}

        <footer className={styles.entranceFooter}>
          <p>{phase === "reveal" ? "Your museum is ready. Enter whenever you like." : "The complete collection. All the stories. Your favorite colors."}<span>{phase === "reveal" ? "10-second entrance · no sound" : "You can change your starter any time."}</span></p>
          <button ref={enterButton} type="button" className={styles.enterButton} onClick={() => enterMuseum()}>{phase === "reveal" ? "Enter museum now" : "Enter museum"}</button>
        </footer>
      </div>
    </dialog>

    <div ref={content} className={styles.content} tabIndex={-1} data-museum-content>{children}</div>
  </div>;
}
