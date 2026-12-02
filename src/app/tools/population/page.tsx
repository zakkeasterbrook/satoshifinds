import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "../../../components/JsonLd";
import PopulationLab from "../../../components/PopulationLab";
import styles from "../../../components/PopulationLab.module.css";
import { pageMetadata } from "../../../lib/page-metadata";
import { newYorkToday } from "../../../lib/population-math.mjs";
import { breadcrumbJsonLd } from "../../../lib/structured-data";

export const revalidate = 3600;
export const metadata: Metadata = pageMetadata({
  title: "PSA Population Report Calculator & Worksheet",
  description: "Calculate PSA census shares, compare dated population snapshots and export research notes. A free worksheet with transparent formulas and no invented live data.",
  path: "/tools/population",
  maxDocumentTitle: 60,
});

const sources = [
  { title: "PSA: what its population report counts", url: "https://www.psacard.com/Pop" },
  { title: "PSA: separate rows and variety attribution", url: "https://www.psacard.com/Pop/Search" },
  { title: "PSA: population figures in context", url: "https://www.psacard.com/articles/articleview/3631/market-report-population-perspective" },
  { title: "PSA: certification verification limitations", url: "https://www.psacard.com/cert" },
];

export default function PopulationPage() {
  return (
    <main id="content" className={`wrap ${styles.page}`}>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", url: "/" }, { name: "Collector tools", url: "/tools" }, { name: "Population Lab", url: "/tools/population" }])} />
      <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
        <Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/tools">Collector tools</Link><span aria-hidden="true">/</span><span aria-current="page">Population Lab</span>
      </nav>
      <header className={styles.intro}>
        <p className={styles.eyebrow}>SATOSHI FINDS / COLLECTOR TOOLS</p>
        <h1>Put a population<br />number <em>in context.</em></h1>
        <p>Record an exact PSA report row, calculate its grade shares, and compare two dated observations. Keep the evidence with the arithmetic.</p>
        <div className={styles.introLinks}>
          <Link href="/blog/how-to-read-psa-population-reports">Read the population research guide</Link>
          <a href="https://www.psacard.com/Pop/Search" target="_blank" rel="noopener noreferrer">Open PSA’s population search</a>
        </div>
      </header>

      <PopulationLab today={newYorkToday()} />

      <section className={styles.method} aria-labelledby="population-method-title">
        <div>
          <p className={styles.eyebrow}>THE METHOD</p>
          <h2 id="population-method-title">Every result has<br />a denominator.</h2>
          <p><strong>Share at grade</strong> = count at the selected grade ÷ the total you entered × 100.</p>
          <p><strong>Share at grade or higher</strong> = (count at grade + Pop Higher) ÷ your total × 100.</p>
          <p><strong>Net change</strong> = later count − earlier count. Percentage change divides that difference by the earlier count. A zero earlier count has no calculable percentage change.</p>
          <p>For a hypothetical row with 24 results at PSA 9 and 120 in the chosen total, the share at PSA 9 is 20%. This is an arithmetic example, not a real card’s population.</p>
        </div>
        <div>
          <h3>What a census cannot tell you</h3>
          <p>PSA explains that its population figures cover cards it graded, not every card in existence. Submission choices affect the observed distribution, so a census share is not your card’s chance of receiving a grade. <a href={sources[2].url}>Read PSA’s explanation.</a></p>
          <p>PSA also warns that varieties recognized later can have incomplete separate counts. Its whole-grade, half-grade and qualified results occupy separate lines. Check the scope before adding numbers. <a href={sources[1].url}>Read the report notes.</a></p>
          <p>A matching certification number does not independently authenticate an online listing: PSA warns that counterfeit inserts may copy genuine numbers. <a href={sources[3].url}>Check the certification guidance.</a></p>
          <p>Save your sources and investigate changes in attribution. Neither a low count nor a change in the count establishes a print run, a price or how many owners will sell.</p>
        </div>
      </section>

      <section className={styles.sourceList} aria-labelledby="population-sources">
        <h2 id="population-sources">Sources &amp; provenance</h2>
        <p>Methodology checked December 2, 2026. Report figures must be supplied and dated by you; this page does not provide a live PSA feed.</p>
        <ul>{sources.map((source) => <li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.title}</a></li>)}</ul>
      </section>

      <section className={styles.related}>
        <div><h2>Know the full purchase cost.</h2><p>Once you understand the card, compare the complete cost: bid or asking price, premium, shipping and other fees you enter.</p></div>
        <Link href="/tools/buying-cost">Open the buying cost calculator</Link>
      </section>
    </main>
  );
}
