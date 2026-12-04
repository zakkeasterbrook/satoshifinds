"use client";

import { useState } from "react";
import Image from "next/image";
import styles from "./Luffy.module.css";

type View = { tab: string; image: string; alt: string; credit: string };
type Specimen = { number: string; label: string; title: string; text: string; source: string; views: View[] };
const root = "/_projects/1999-bandai-one-piece/assets/scans/";
const report = "/research/1999-bandai-one-piece/cards/";
const specimens: Specimen[] = [
  { number: "C01", label: "First Stage · Japan, November 1999", title: "The 500-power prism", text: "Read 未来の海賊王, “Future Pirate King,” and find 500 in the lower-right circle. The related C02 gives Luffy 250 power. These paired photographs document both sides of one C01 specimen, PSA 148671360.", source: "c01", views: [
    { tab: "Front", image: "c01_psa_front.webp", alt: "Graded C01 Luffy card, front with certification label", credit: "PSA certificate 148671360, front photograph." },
    { tab: "Reverse", image: "c01_psa_back.webp", alt: "Reverse of the same PSA 148671360 C01 specimen", credit: "PSA certificate 148671360, reverse photograph." },
    { tab: "Card face", image: "c01_0.webp", alt: "Enlarged C01 prism face showing Luffy and the 500-power circle", credit: "Grand Line Wiki, separate reference scan." },
  ] },
  { number: "C02", label: "First Stage · Japan, November 1999", title: "The 250-power Pistol", text: "C02 carries ゴムゴムの銃 and a printed power of 250. Compare its normal finish and attack title with C01. A matched reverse photograph is still missing from this specimen record.", source: "c02", views: [
    { tab: "Front", image: "c02_0.webp", alt: "1999 C02 Luffy Gomu Gomu no Pistol card face", credit: "Grand Line Wiki, First Stage C02 reference scan." },
  ] },
  { number: "C-J1", label: "Jump Festa 2000 · December 18–19, 1999", title: "The booth giveaway", text: "Luffy, Zoro, Nami, Usopp and Sanji appear on one crew card. The front identifies the Bandai booth. The surviving giveaway presentation pictured four franchises together, which explains the other three cards on the backing.", source: "c-j1", views: [
    { tab: "Front", image: "cj1_front.webp", alt: "C-J1 Luffy Pirates crew card from the Jump Festa giveaway", credit: "Seller jacksond20, eBay 257751474805." },
    { tab: "Reverse", image: "cj1_back.webp", alt: "Reverse of the photographed Jump Festa C-J1 card", credit: "Seller jacksond20, eBay 257751474805." },
    { tab: "Presentation", image: "cj1_sealed_2.webp", alt: "Original multi-franchise Jump Festa giveaway presentation", credit: "Yahoo! Auctions g1223279938, photographed presentation." },
  ] },
  { number: "S-T1", label: "Toei Anime Fair · Advance-ticket benefit", title: "The cinema date puzzle", text: "The front bears a 1999 Bandai imprint. The film programme opened on March 4, 2000. Either date is easy to find. The date a buyer could first receive this card with an advance ticket is still open.", source: "s-t1", views: [
    { tab: "Front", image: "st1_yahoo_0.webp", alt: "S-T1 Luffy Pirates cinema bonus card with its 1999 imprint", credit: "Yahoo! Flea Market z551066956, paired specimen photographs." },
    { tab: "Reverse", image: "st1_yahoo_1.webp", alt: "Sepia map on the reverse of the photographed S-T1 cinema card", credit: "Yahoo! Flea Market z551066956, paired specimen photographs." },
  ] },
];

export default function SpecimenDesk() {
  const [active, setActive] = useState(0);
  const [side, setSide] = useState(0);
  const specimen = specimens[active];
  const view = specimen.views[side];
  return (
    <section className={styles.desk} id="scan-desk" aria-labelledby="scan-heading">
      <header className={styles.sectionHeader}><div><p className={styles.label}>Japan · Original specimens</p><h2 id="scan-heading">The scan desk</h2></div><p>Choose a card, inspect its markings, and open the full-resolution image.</p></header>
      <div className={styles.deskGrid}>
        <div className={styles.selector} aria-label="Choose a specimen">{specimens.map((s, index) => <button key={s.number} type="button" aria-pressed={index === active} onClick={() => {setActive(index); setSide(0);}}><span>{s.number}</span><strong>{s.title}</strong></button>)}</div>
        <figure className={styles.viewer}>
          <a href={root + view.image} target="_blank" rel="noopener noreferrer" aria-label={`Open full-size ${specimen.number} ${view.tab.toLowerCase()}`}><Image key={view.image} src={root + view.image} width={460} height={602} sizes="(max-width: 710px) 85vw, 360px" alt={view.alt} /></a>
          <figcaption>{view.credit}</figcaption>
        </figure>
        <div className={styles.deskNotes} aria-live="polite"><p className={styles.label}>{specimen.label}</p><h3>{specimen.number} · {specimen.title}</h3><p>{specimen.text}</p>
          {specimen.views.length > 1 && <div className={styles.tabs} aria-label="Photograph">{specimen.views.map((v, i) => <button type="button" key={v.tab} aria-pressed={side === i} onClick={() => setSide(i)}>{v.tab}</button>)}</div>}
          <a href={report + specimen.source}>Read the specimen record ↗</a>
        </div>
      </div>
      <noscript><ul>{specimens.map(s => <li key={s.number}><a href={report + s.source}>{s.number} · {s.title} · photographs and record</a></li>)}</ul></noscript>
    </section>
  );
}
