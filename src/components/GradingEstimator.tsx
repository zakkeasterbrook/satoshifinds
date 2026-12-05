"use client";

import { useState } from "react";
import { graders, money, quoteGrader } from "../lib/grading-rates";
import styles from "./GradingComparison.module.css";

export default function GradingEstimator() {
  const [quantity, setQuantity] = useState("1");
  const [estimate, setEstimate] = useState("100");
  const [psaClub, setPsaClub] = useState(false);
  const [cgcDiscount, setCgcDiscount] = useState(0);
  const [maxDays, setMaxDays] = useState(0);
  const count = Number(quantity);
  const value = Number(estimate);
  const valid = Number.isSafeInteger(count) && count > 0 && count <= 10000 && estimate.trim() !== "" && Number.isFinite(value) && value >= 0.01 && value <= 100000000 && Math.abs(value * 100 - Math.round(value * 100)) < 0.00001;

  return <section className={styles.estimator} aria-label="Grading fee estimator">
    <div className={styles.controls}>
      <label>Number of cards<input type="number" min="1" max="10000" step="1" value={quantity} onChange={e => setQuantity(e.target.value)} /></label>
      <label>Value per card (USD)<input type="number" min="0.01" max="100000000" step="0.01" value={estimate} onChange={e => setEstimate(e.target.value)} /></label>
      <label>Target turnaround<select value={maxDays} onChange={e => setMaxDays(Number(e.target.value))}>
        <option value={0}>Any published estimate</option>
        {[5, 10, 15, 30, 60, 90].map(days => <option key={days} value={days}>Up to {days} business days</option>)}
      </select></label>
      <label>CGC membership<select value={cgcDiscount} onChange={e => setCgcDiscount(Number(e.target.value))}>
        <option value={0}>Free / no discount</option><option value={10}>Associate or Premium (10%)</option><option value={20}>Elite (20%)</option>
      </select></label>
    </div>
    <label className={styles.checkbox}><input type="checkbox" checked={psaClub} onChange={e => setPsaClub(e.target.checked)} /> I already have PSA Collectors Club access</label>
    <div aria-live="polite" aria-atomic="true">
      {!valid ? <p role="status">Enter 1–10,000 whole cards and a value of $0.01–$100 million per card, using up to two decimal places.</p> :
        <div className={styles.results}>{graders.map(grader => {
          const offer = quoteGrader(grader, { count, value, psaClub, cgcDiscount, maxDays });
          return <div className={styles.result} key={grader}>
            <span className={styles.grader}>{grader}</span>
            {offer ? <><strong>{money(offer.total)}</strong><span>{offer.tier.name} · {money(offer.perCard)} per card</span><small>{offer.tier.days} {grader === "CGC" ? "working" : "business"} days</small></> :
              <><b>No matching tier</b><small>See the rate table and coverage terms below.</small></>}
          </div>;
        })}</div>}
    </div>
    <p className={styles.note}>Estimates show the lowest listed fee meeting your inputs for one order of similarly valued cards. Only tiers available at our check are included. TAG results match your value to protection. Beckett lists no tier value caps. Confirm insurance separately. Membership purchases, credits, postage, tax and optional services are extra.</p>
  </section>;
}
