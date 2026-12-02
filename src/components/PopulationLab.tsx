"use client";

import { useId, useMemo, useRef, useState, type FormEvent } from "react";
import {
  analyzePopulation, emptyPopulationInput, examplePopulationInput, populationCsv, PSA_NUMERIC_GRADES,
} from "../lib/population-math.mjs";
import type { PopulationInput, PopulationChange } from "../lib/population-math";
import styles from "./PopulationLab.module.css";

const number = new Intl.NumberFormat("en-US");
const percent = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
function share(value: number | null) {
  if (value === null) return "—";
  if (value > 0 && value < 0.01) return "<0.01%";
  return `${percent.format(value)}%`;
}
function signed(value: number) { return `${value > 0 ? "+" : ""}${number.format(value)}`; }
function changeDescription(value: PopulationChange) {
  if (value.percent === null) return "Percentage change unavailable: earlier count was zero.";
  if (value.percent === 0) return "No change in the reported count.";
  return `${share(Math.abs(value.percent))} ${value.percent > 0 ? "increase" : "decrease"} from the earlier count.`;
}

export default function PopulationLab({ today }: { today: string }) {
  const [input, setInput] = useState<PopulationInput>(emptyPopulationInput);
  const [attempted, setAttempted] = useState(false);
  const [downloadMessage, setDownloadMessage] = useState("");
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const uid = useId();
  const analysis = useMemo(() => analyzePopulation(input, { today }), [input, today]);
  const errors = attempted ? analysis.errors : {};
  const fieldId = (field: keyof PopulationInput) => `${uid}-${field}`;
  const update = <K extends keyof PopulationInput>(field: K, value: PopulationInput[K]) => {
    setInput((current) => ({ ...current, [field]: value }));
    setDownloadMessage("");
  };
  const reset = () => {
    setInput(emptyPopulationInput()); setAttempted(false); setDownloadMessage("");
  };
  const loadExample = () => {
    setInput(examplePopulationInput()); setAttempted(true); setDownloadMessage("");
  };
  function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAttempted(true);
    if (!analysis.ok) {
      const first = Object.keys(analysis.errors)[0] as keyof PopulationInput;
      document.getElementById(fieldId(first))?.focus();
    } else requestAnimationFrame(() => resultHeading.current?.focus());
  }
  function download() {
    if (!analysis.ok || !attempted) return;
    const data = new Blob([populationCsv(input, analysis)], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(data);
    const link = document.createElement("a");
    link.href = url;
    link.download = `satoshi-finds-population-${input.isExample ? "example-" : ""}${input.observedAt}.csv`;
    document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setDownloadMessage("CSV prepared with your dates, sources, counting scope and calculation notes.");
  }

  function textField(field: keyof PopulationInput, label: string, options: { type?: string; hint?: string; placeholder?: string; count?: boolean; maxLength?: number } = {}) {
    return (
      <div className={styles.field} key={field}>
        <label htmlFor={fieldId(field)}>{label}</label>
        <input id={fieldId(field)} name={field} type={options.type || "text"}
          inputMode={options.count ? "numeric" : undefined}
          max={options.type === "date" ? today : undefined}
          maxLength={options.maxLength || (options.count ? 16 : 600)}
          value={String(input[field])} placeholder={options.placeholder}
          onChange={(event) => update(field, event.target.value as never)}
          aria-invalid={errors[field] ? true : undefined}
          aria-describedby={errors[field] ? `${fieldId(field)}-error` : options.hint ? `${fieldId(field)}-hint` : undefined}
          autoComplete="off" />
        {options.hint && <span className={styles.hint} id={`${fieldId(field)}-hint`}>{options.hint}</span>}
        {errors[field] && <span className={styles.error} id={`${fieldId(field)}-error`}>{errors[field]}</span>}
      </div>
    );
  }

  return (
    <section className={styles.lab} aria-label="PSA population worksheet">
      <div className={styles.toolbar}>
        <p><strong>Bring your own observations.</strong> Your entries stay in this page. No account, upload or live data feed.</p>
        <div className={styles.toolbarActions}>
          <button type="button" onClick={loadExample}>Try an example</button>
          <button type="button" onClick={reset}>{input.isExample ? "Start my worksheet" : "Reset"}</button>
        </div>
      </div>
      {input.isExample && <div className={styles.exampleNotice} role="status"><strong>Hypothetical example.</strong> These are fictional counts for an imaginary card. Editing this example keeps it labeled as an example. Choose “Start my worksheet” for your observations.</div>}

      <div className={styles.labGrid}>
        <form onSubmit={calculate} className={styles.form} noValidate>
          <fieldset className={styles.fieldset}>
            <legend>The exact row</legend>
            <p className={styles.sectionHint}>Copy the full identity from the PSA report, including language, finish or reverse variety.</p>
            {textField("identity", "Card and variety", { placeholder: "Year · set · card number · subject · exact variety" })}
            <div className={styles.twoColumns}>
              <div className={styles.field}>
                <label htmlFor={fieldId("grade")}>PSA grade being examined</label>
                <select id={fieldId("grade")} value={input.grade} onChange={(event) => {
                  const grade = event.target.value;
                  setInput((current) => ({ ...current, grade, ...(grade === "10" ? { higher: "0", previousHigher: "0" } : {}) }));
                }} aria-invalid={errors.grade ? true : undefined}>
                  {PSA_NUMERIC_GRADES.map((grade) => <option value={grade} key={grade}>PSA {grade}</option>)}
                </select>
                <span className={styles.hint}>Unqualified numeric grades only.</span>
              </div>
              {textField("observedAt", "Current observation date", { type: "date" })}
            </div>
            {textField("sourceUrl", "Current source URL", { type: "url", placeholder: "https://www.psacard.com/…", hint: "The exact report or dated evidence you checked. We do not open or verify this link." })}
            <div className={styles.field}>
              <label htmlFor={fieldId("scope")}>What your total counts</label>
              <textarea id={fieldId("scope")} rows={2} maxLength={600} value={input.scope} onChange={(event) => update("scope", event.target.value)} aria-invalid={errors.scope ? true : undefined} aria-describedby={errors.scope ? `${fieldId("scope")}-error` : `${fieldId("scope")}-hint`} />
              <span className={styles.hint} id={`${fieldId("scope")}-hint`}>Check whether half-grades, qualifiers or Authentic results are included. Keep this scope the same throughout.</span>
              {errors.scope && <span className={styles.error} id={`${fieldId("scope")}-error`}>{errors.scope}</span>}
            </div>
          </fieldset>

          <fieldset className={styles.fieldset}>
            <legend>The current counts</legend>
            <div className={styles.threeColumns}>
              {textField("total", "Total in this scope", { count: true, placeholder: "0" })}
              {textField("atGrade", `At PSA ${input.grade}`, { count: true, placeholder: "0" })}
              {textField("higher", "Pop Higher", { count: true, hint: input.grade === "10" ? "Must be 0 at PSA 10." : `All results above PSA ${input.grade}.` })}
            </div>
            <p className={styles.sectionHint}>Use counts from the same row and date. The total must include the selected grade and every higher result.</p>
          </fieldset>

          <fieldset className={styles.fieldset}>
            <legend>Compare an earlier observation</legend>
            <label className={styles.checkbox}>
              <input type="checkbox" checked={input.compare} onChange={(event) => update("compare", event.target.checked)} aria-controls={`${uid}-earlier`} />
              <span>I have an earlier snapshot of this exact row.</span>
            </label>
            {input.compare && <div className={styles.earlier} id={`${uid}-earlier`}>
              {textField("previousObservedAt", "Earlier observation date", { type: "date" })}
              {textField("previousSourceUrl", "Earlier source URL", { type: "url", placeholder: "https://…", hint: "A link to the earlier evidence, even if the report URL is unchanged." })}
              <div className={styles.threeColumns}>
                {textField("previousTotal", "Earlier total", { count: true, placeholder: "0" })}
                {textField("previousAtGrade", `Earlier PSA ${input.grade}`, { count: true, placeholder: "0" })}
                {textField("previousHigher", "Earlier Pop Higher", { count: true })}
              </div>
              <label className={styles.checkbox}>
                <input id={fieldId("sameScopeConfirmed")} type="checkbox" checked={input.sameScopeConfirmed} onChange={(event) => update("sameScopeConfirmed", event.target.checked)} aria-invalid={errors.sameScopeConfirmed ? true : undefined} aria-describedby={errors.sameScopeConfirmed ? `${fieldId("sameScopeConfirmed")}-error` : undefined} />
                <span>I checked that both observations use the same card, variety, grade and counting scope.</span>
              </label>
              {errors.sameScopeConfirmed && <p className={styles.error} id={`${fieldId("sameScopeConfirmed")}-error`}>{errors.sameScopeConfirmed}</p>}
            </div>}
          </fieldset>

          <div className={styles.field}>
            <label htmlFor={fieldId("notes")}>Research notes <span className={styles.optional}>(optional)</span></label>
            <textarea id={fieldId("notes")} rows={3} maxLength={3000} value={input.notes} onChange={(event) => update("notes", event.target.value)} placeholder="Attribution changes, missing evidence or other limitations…" />
          </div>
          {attempted && !analysis.ok && <p className={styles.errorSummary} role="alert">Check the highlighted fields. No result is shown until the observations are internally consistent.</p>}
          <button className={styles.calculateButton} type="submit">Calculate census shares</button>
        </form>

        <aside className={styles.results} aria-label="Population calculation results">
          <div className={styles.resultHeading}>
            <p className={styles.eyebrow}>{input.isExample ? "EXAMPLE RESULTS" : "YOUR OBSERVATIONS"}</p>
            <h2 ref={resultHeading} tabIndex={-1}>What the numbers say.</h2>
          </div>
          {attempted && analysis.ok ? <>
            <p className={styles.resultIdentity}>{input.identity}</p>
            <p className={styles.resultDate}>PSA {input.grade} · observed {input.observedAt}</p>
            <div className={styles.mainMetric}>
              <span>Share at PSA {input.grade}</span>
              <strong>{share(analysis.current.atGradeShare)}</strong>
              <p>{number.format(analysis.current.atGrade)} of {number.format(analysis.current.total)} results in your stated scope</p>
            </div>
            {analysis.current.total > 0 && <div className={styles.distribution}>
              <div className={styles.bar} role="img" aria-label={`${analysis.current.atGrade} results at PSA ${input.grade}, ${analysis.current.higher} higher, ${analysis.current.total - analysis.current.atGrade - analysis.current.higher} below this grade or otherwise included in your total.`}>
                <span className={styles.selectedSegment} style={{ width: `${analysis.current.atGradeShare}%` }} />
                <span className={styles.higherSegment} style={{ width: `${(analysis.current.higher / analysis.current.total) * 100}%` }} />
              </div>
              <div className={styles.barKey}><span><i className={styles.selectedKey} />At grade</span><span><i className={styles.higherKey} />Higher</span><span><i className={styles.otherKey} />Remainder</span></div>
            </div>}
            <div className={styles.secondaryMetric}><span>Share at this grade or higher</span><strong>{share(analysis.current.atOrHigherShare)}</strong></div>
            {analysis.current.total === 0 && <p className={styles.resultNote}>A zero total has no calculable share. It is not evidence that no physical copies exist.</p>}
            {analysis.comparison && <div className={styles.comparison}>
              <h3>Net change between observations</h3>
              <p>{input.previousObservedAt} to {input.observedAt}</p>
              <dl>
                <div><dt>Total in scope</dt><dd>{signed(analysis.comparison.total.count)}</dd></div>
                <div><dt>At PSA {input.grade}</dt><dd>{signed(analysis.comparison.atGrade.count)}</dd></div>
                <div><dt>Above PSA {input.grade}</dt><dd>{signed(analysis.comparison.higher.count)}</dd></div>
              </dl>
              <p>{changeDescription(analysis.comparison.total)}</p>
              <p className={styles.resultNote}>These are changes in recorded counts, not counts of newly discovered cards or cards offered for sale.</p>
            </div>}
            <p className={styles.resultNote}><strong>A census share, not a grading probability.</strong> These user-entered figures do not estimate a print run, surviving population, authenticity or price.</p>
            <button type="button" className={styles.exportButton} onClick={download}>Download research notes (CSV)</button>
            <p className={styles.downloadStatus} role="status">{downloadMessage || "Includes your sources, dates, scope, exact counts and calculation limits."}</p>
          </> : <div className={styles.emptyResult}>
            <div className={styles.emptyMark} aria-hidden="true">n / N</div>
            <h3>{attempted ? "Check your observations." : "A count needs context."}</h3>
            <p>{attempted ? "Correct the highlighted fields to see your census shares and comparison." : "Enter one dated report row, or load the hypothetical example to see how the worksheet works."}</p>
            {!attempted && <button type="button" className={styles.exportButton} onClick={loadExample}>Explore the example</button>}
            <p className={styles.resultNote}>No live population figures are supplied. We calculate only from what you enter.</p>
          </div>}
        </aside>
      </div>
    </section>
  );
}
