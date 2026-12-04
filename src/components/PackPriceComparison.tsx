"use client";

import { useId, useState } from "react";
import styles from "./GiftGuide.module.css";

type PackOption = { id: string; name: string; packs: number };
type Props = { options: PackOption[] };

function PackOffer({ options, initial, label }: Props & { initial: string; label: string }) {
  const [selected, setSelected] = useState(initial);
  const [total, setTotal] = useState("");
  const fieldId = useId();
  const option = options.find((entry) => entry.id === selected);
  if (!option) return null;
  const dollars = total.trim().replace(/^\$\s*/, "");
  const amount = Number(dollars.replaceAll(",", ""));
  const valid = /^(?:(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{0,2})?|\.\d{1,2})$/.test(dollars) && Number.isFinite(amount) && amount >= 0;
  const result = valid ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount / option.packs) : "";
  return <fieldset className={styles.offer}>
    <legend>{label}</legend>
    <label htmlFor={fieldId + "-product"}>US 30th Celebration product</label>
    <select id={fieldId + "-product"} value={selected} onChange={(event) => setSelected(event.target.value)}>
      {options.map((item) => <option key={item.id} value={item.id}>{item.name} ({item.packs} packs)</option>)}
    </select>
    <label htmlFor={fieldId + "-price"}>Total at checkout (US dollars)</label>
    <input id={fieldId + "-price"} type="text" inputMode="decimal" placeholder="e.g. 36.00" value={total}
      onChange={(event) => setTotal(event.target.value.trim())} maxLength={12} aria-invalid={Boolean(total && !valid)} />
    <output aria-live="polite">{result ? <><strong>{result}</strong> per pack</> : total ? "Enter a dollar amount with up to two decimal places." : "Enter a total to see the cost per pack."}</output>
  </fieldset>;
}

export default function PackPriceComparison({ options }: Props) {
  return <div className={styles.comparison}>
    <PackOffer options={options} initial="30th-binder-collection" label="First offer" />
    <PackOffer options={options} initial="30th-booster-bundle" label="Second offer" />
  </div>;
}
