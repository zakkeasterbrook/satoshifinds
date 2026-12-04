import type { CSSProperties } from "react";
import type { StarterId } from "./StarterExperience";
import styles from "./AmbientElements.module.css";

const FLAMES = [
  { x: 0, size: 76, speed: 2.4, delay: -1.6, lean: -9 },
  { x: 17, size: 115, speed: 3.1, delay: -2.2, lean: 6 },
  { x: 41, size: 68, speed: 2.8, delay: -2.1, lean: -5 },
  { x: 63, size: 94, speed: 2.7, delay: -.8, lean: 12 },
  { x: 89, size: 52, speed: 3.1, delay: -2.7, lean: -8 },
  { x: 115, size: 72, speed: 3.4, delay: -1.4, lean: 6 },
];
const PARTICLES = Array.from({ length: 10 }, (_, index) => ({
  x: 4 + ((index * 29) % 91),
  y: 7 + ((index * 31) % 80),
  size: 8 + ((index * 7) % 22),
  delay: -(index * 1.9),
  speed: 8 + ((index * 3) % 7),
  drift: index % 2 ? -24 : 29,
}));

function particleStyle(particle: (typeof PARTICLES)[number]): CSSProperties {
  return { "--x": `${particle.x}%`, "--y": `${particle.y}%`, "--size": `${particle.size}px`, "--delay": `${particle.delay}s`, "--duration": `${particle.speed}s`, "--drift": `${particle.drift}px` } as CSSProperties;
}

function FlameBank({ side }: { side: "left" | "right" }) {
  return <span className={styles.flameBank} data-side={side}>
    {FLAMES.map((flame, index) => <span key={index} className={styles.flame} style={{ "--x": `${flame.x}px`, "--size": `${flame.size}px`, "--duration": `${flame.speed}s`, "--delay": `${flame.delay}s`, "--lean": `${flame.lean}deg` } as CSSProperties}>
      <svg viewBox="0 0 90 180" preserveAspectRatio="none" focusable="false">
        <path className={styles.flameOuter} d="M44 2C60 37 29 53 35 81c10-6 17-20 18-34 27 32 45 69 29 104-9 20-27 28-44 25C14 173 1 155 3 133c2-27 22-41 19-65 11 11 13 23 14 33C52 70 27 46 44 2Z" />
        <path className={styles.flameCore} d="M43 87c5 23 25 27 25 49 0 22-12 36-26 36-18 0-28-13-26-29 2-15 13-24 16-36 2 10 3 17 8 22 5-14-2-24 3-42Z" />
      </svg>
    </span>)}
  </span>;
}

function Leaf() {
  return <svg viewBox="0 0 40 60" focusable="false"><path className={styles.leafFill} d="M34 3C4 7-4 25 9 44c5 7 12 10 15 10 19-17 15-37 10-51Z" /><path className={styles.leafVein} d="M9 59 29 14M17 38 8 26m14 0 12-2" /></svg>;
}

/** CSS-only scenery: the fixed scene remains visible while the collection scrolls beneath it. */
export default function AmbientElements({ variant = "edges", theme }: { variant?: "edges" | "hero" | "choice"; theme?: StarterId }) {
  return <span className={styles.ambient} data-variant={variant} data-theme={theme} aria-hidden="true">
    {!theme || theme === "charmander" ? <span className={`${styles.world} ${styles.fire}`}>
      <span className={styles.fireGlow} />
      <FlameBank side="left" /><FlameBank side="right" />
      {PARTICLES.map((particle, index) => <span key={index} className={styles.ember} data-particle={index} style={particleStyle(particle)} />)}
    </span> : null}
    {!theme || theme === "squirtle" ? <span className={`${styles.world} ${styles.water}`}>
      <span className={styles.waterGlow} />
      {[0, 1, 2].map((index) => <span key={index} className={styles.wave} data-layer={index}>
        <svg viewBox="0 0 1440 220" preserveAspectRatio="none" focusable="false"><path d="M0 105C120 35 240 35 360 105s240 70 360 0 240-70 360 0 240 70 360 0V220H0Z" /></svg>
      </span>)}
      {[0, 1, 2].map((index) => <span key={index} className={styles.ripple} data-ring={index} />)}
      {PARTICLES.map((particle, index) => <span key={index} className={styles.bubble} data-particle={index} style={particleStyle(particle)} />)}
    </span> : null}
    {!theme || theme === "bulbasaur" ? <span className={`${styles.world} ${styles.grass}`}>
      <span className={styles.grassGlow} />
      {["left", "right"].map((side) => <span key={side} className={styles.grassBed} data-side={side}>{[0, 1, 2, 3, 4, 5].map((index) => <span key={index} className={styles.blade} style={{ "--blade": index } as CSSProperties} />)}</span>)}
      {PARTICLES.map((particle, index) => <span key={index} className={styles.leaf} data-particle={index} style={particleStyle(particle)}><Leaf /></span>)}
      {PARTICLES.slice(0, 6).map((particle, index) => <span key={index} className={styles.pollen} data-particle={index} style={particleStyle(particle)} />)}
    </span> : null}
  </span>;
}
