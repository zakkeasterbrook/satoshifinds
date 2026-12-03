"use client";

import { useId, useRef, useState } from "react";
import type { CSSProperties } from "react";
import ArrowUpRight from "./ArrowUpRight";
import styles from "./Museum.module.css";

export type PopulationRecord = {
  number: number;
  name: string;
  psa8: number;
  psa9: number;
  psa10: number;
  sourceUrl: string;
  retrieved: string;
  sources?: { grade: number; url: string; count: number; note?: string }[];
};

type Grade = 8 | 9 | 10;
type PopulationExplorerProps = { records: PopulationRecord[]; researchedAt: string; reportUrl: string };
const numberFormat = new Intl.NumberFormat("en-US");
const gradeCount = (record: PopulationRecord, grade: Grade) => record[`psa${grade}`];
const dateLabel = (date: string) => new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));
const caveats: Record<number, string> = {
  2: "The public population column showed 101 PSA 10s. A separate condition-census header showed 100. This exhibit uses the population column.",
  4: "The public CardFacts page showed 123 PSA 10s, while 2026 auction pages cited 125. These sources disagree; neither figure is presented as a verified live census.",
  8: "This row is specifically first-edition Shadowless Machamp. Its counts came from separate certificate pages; the PSA 9 certificate reported 19 cards graded higher. The generic first-edition Machamp population includes a different, shadowed printing.",
};

export default function PopulationExplorer({ records, researchedAt, reportUrl }: PopulationExplorerProps) {
  const [grade, setGrade] = useState<Grade>(10);
  const [order, setOrder] = useState("number");
  const [selectedNumber, setSelectedNumber] = useState(4);
  const id = useId();
  const detail = useRef<HTMLElement>(null);
  const selected = records.find((record) => record.number === selectedNumber) || records[0];
  const sorted = [...records].sort((a, b) => order === "ascending" ? gradeCount(a, grade) - gradeCount(b, grade) || a.number - b.number : order === "descending" ? gradeCount(b, grade) - gradeCount(a, grade) || a.number - b.number : a.number - b.number);
  const maximum = Math.max(1, ...records.map((record) => gradeCount(record, grade)));
  const selectedSource = selected?.sources?.find((source) => source.grade === grade)?.url || selected?.sourceUrl;

  const inspectRecord = (number: number) => {
    setSelectedNumber(number);
    if (window.matchMedia("(max-width: 760px)").matches) {
      requestAnimationFrame(() => detail.current?.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
    }
  };

  const downloadSources = () => {
    const cell = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;
    const rows = [
      ["Card number", "Card", "PSA 8 displayed", "PSA 9 displayed", "PSA 10 displayed", "Retrieved", "Underlying update date", "Primary source", "Additional sources", "Caveat"],
      ...records.map((record) => [record.number, record.name, record.psa8, record.psa9, record.psa10, record.retrieved, "Not supplied; not a synchronized live census", record.sourceUrl, record.sources?.map((source) => `PSA ${source.grade}: ${source.url}`).join(" | ") || "", caveats[record.number] || "Public-page observation; not a count of all surviving cards"]),
    ];
    const url = URL.createObjectURL(new Blob(["\uFEFF" + rows.map((row) => row.map(cell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8;" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `satoshifinds-base-set-psa-source-snapshot-${researchedAt}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  if (!selected) return null;

  return (
    <div className={styles.population}>
      <div className={styles.exhibitHeading}>
        <div><p className={styles.eyebrow}>THE POPULATION ROOM</p><h3>Read the count.<br /><em>Then read the context.</em></h3></div>
        <p>Explore the sixteen holos by grade. Select a card to examine the record behind its bar.</p>
      </div>

      <div className={styles.snapshotNotice} id={`${id}-caveat`}>
        <p className={styles.snapshotDate}>PUBLIC-PAGE SNAPSHOT · RETRIEVED {dateLabel(researchedAt)}</p>
        <h4>These records are not live or synchronized.</h4>
        <p>PSA’s public pages can show different cached counts. Their underlying update dates were not supplied, and the complete report required sign-in during research. Charizard’s sources disagree: 123 on CardFacts, 125 in 2026 auction records. The table preserves the observed CardFacts count.</p>
        <a href={reportUrl} target="_blank" rel="noopener noreferrer">Check the official PSA set report <ArrowUpRight /></a>
      </div>

      <div className={styles.populationControls}>
        <fieldset className={styles.gradeSwitch}><legend>Compare a grade</legend><div>{([8, 9, 10] as const).map((value) => <button type="button" key={value} aria-pressed={grade === value} onClick={() => setGrade(value)}>PSA {value}</button>)}</div></fieldset>
        <label className={styles.populationSort}>Order the records<select value={order} onChange={(event) => setOrder(event.target.value)}><option value="number">Card number</option><option value="ascending">Lowest displayed count</option><option value="descending">Highest displayed count</option></select></label>
      </div>

      <p className={styles.chartDescription} role="status" aria-live="polite">{records.length} holo records · PSA {grade} displayed counts · Bar lengths compare this grade only.</p>
      <div className={styles.populationGrid}>
        <ol className={styles.populationBars} aria-label={`Displayed PSA ${grade} populations`} aria-describedby={`${id}-caveat`}>
          {sorted.map((record) => {
            const count = gradeCount(record, grade);
            return <li key={record.number}><button type="button" className={styles.populationRow} data-selected={selected.number === record.number} aria-pressed={selected.number === record.number} aria-controls={`${id}-source`} onClick={() => inspectRecord(record.number)} aria-label={`${record.name}: ${numberFormat.format(count)} displayed at PSA ${grade}. Inspect source.`}>
              <span className={styles.populationName}><span>{String(record.number).padStart(2, "0")}</span>{record.name}{caveats[record.number] ? <sup aria-label="source caveat">*</sup> : null}</span>
              <strong>{numberFormat.format(count)}</strong>
              <span className={styles.populationBarTrack} aria-hidden="true"><span style={{ "--bar-size": `${(count / maximum) * 100}%` } as CSSProperties} /></span>
            </button></li>;
          })}
        </ol>

        <aside ref={detail} id={`${id}-source`} className={styles.populationDetail} aria-label="Selected population source">
          <p className={styles.eyebrow}>RECORD {String(selected.number).padStart(2, "0")} / 16</p>
          <h4>{selected.name}</h4>
          <p className={styles.selectedPopulation}>{numberFormat.format(gradeCount(selected, grade))}<span>PSA {grade} · displayed population</span></p>
          <dl className={styles.populationGrades}>{([8, 9, 10] as const).map((value) => <div key={value} data-selected={value === grade}><dt>PSA {value}</dt><dd>{numberFormat.format(gradeCount(selected, value))}</dd></div>)}</dl>
          {caveats[selected.number] ? <p className={styles.sourceConflict}><strong>Read this with the number.</strong> {caveats[selected.number]}</p> : <p className={styles.populationExplanation}>A grading record describes submitted cards. It does not establish the print run, the surviving supply, or how many copies are for sale.</p>}
          <a className={styles.outlineButton} href={selectedSource} target="_blank" rel="noopener noreferrer">Open this grade’s PSA source <ArrowUpRight /></a>
          <p className={styles.smallNote}>Retrieved {dateLabel(selected.retrieved)}. Underlying data date unavailable. All-grade total not verified.</p>
        </aside>
      </div>

      <div className={styles.populationFooter}><p>* Sources for Blastoise, Charizard and Machamp need additional context. Select their bars to read it. The other 86 numbered cards are outside this snapshot.</p><button type="button" onClick={downloadSources}>Download the source table ↓</button></div>
      <details className={styles.populationTable}>
        <summary>Compare all three grades and their sources</summary>
        <div className={styles.checklistTable}><table><caption>Public PSA page observations retrieved {dateLabel(researchedAt)}. Unsynchronized; underlying update dates unknown.</caption><thead><tr><th scope="col">Card</th><th scope="col">PSA 8</th><th scope="col">PSA 9</th><th scope="col">PSA 10</th><th scope="col">Source</th></tr></thead><tbody>{records.map((record) => <tr key={record.number}><th scope="row">{String(record.number).padStart(2, "0")} · {record.name}{caveats[record.number] ? " *" : ""}</th><td>{numberFormat.format(record.psa8)}</td><td>{numberFormat.format(record.psa9)}</td><td>{numberFormat.format(record.psa10)}</td><td><a href={record.sourceUrl} target="_blank" rel="noopener noreferrer">PSA <ArrowUpRight /></a>{record.number === 8 ? <> · <a href={record.sources?.find((source) => source.grade === 8)?.url} target="_blank" rel="noopener noreferrer">PSA 8 source <ArrowUpRight /></a></> : null}</td></tr>)}</tbody></table></div>
      </details>
      <div className={styles.populationMethod}><a href="https://www.psacard.com/articles/articleview/3631/market-report-population-perspective" target="_blank" rel="noopener noreferrer">PSA explains population limitations <ArrowUpRight /></a><a href="/tools/population">Read our population guide →</a></div>
    </div>
  );
}
