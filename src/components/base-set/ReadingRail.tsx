"use client";

import { useEffect, useState } from "react";
import type { MuseumChapter } from "./types";
import styles from "./Museum.module.css";

export default function ReadingRail({ chapters }: { chapters: MuseumChapter[] }) {
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState("");

  useEffect(() => {
    let queued = false;
    const update = () => {
      const article = document.getElementById("museum-story");
      if (!article) return;
      const top = article.getBoundingClientRect().top + window.scrollY;
      const end = top + article.scrollHeight - window.innerHeight;
      setProgress(Math.max(0, Math.min(100, ((window.scrollY - top) / Math.max(1, end - top)) * 100)));
      queued = false;
    };
    const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting);
      if (visible[0]) setActive(visible[0].target.id);
    }, { rootMargin: "-85px 0px -65% 0px", threshold: 0 });
    chapters.forEach(({ id }) => { const element = document.getElementById(id); if (element) observer.observe(element); });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
    return () => { observer.disconnect(); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, [chapters]);

  return <nav className={styles.readingRail} aria-label="Explore this collection">
    <div className={styles.railInner}>
      <a className={styles.railBrand} href="#museum-top">BASE SET <span>1999</span></a>
      <div className={styles.chapterLinks}>
        {chapters.map((chapter) => <a key={chapter.id} href={`#${chapter.id}`} aria-current={active === chapter.id ? "location" : undefined}>{chapter.label}</a>)}
      </div>
      <a href="#the-complete-102-card-collection" className={styles.railCollection}>Browse 102 cards</a>
    </div>
    <div className={styles.readingTrack} aria-hidden="true"><span style={{ width: `${progress}%` }} /></div>
  </nav>;
}
