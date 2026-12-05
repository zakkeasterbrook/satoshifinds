"use client";

import { useId, useState } from "react";
import type { PsaGiftGrade, VintageGradeOption } from "../lib/vintage-gifts";
import styles from "./VintageGiftShelf.module.css";

type Props = {
  productId: string;
  productName: string;
  placement: string;
  referenceGrade: PsaGiftGrade;
  options: VintageGradeOption[];
};

/** Only the selected grade changes; the dated source prices remain labeled separately. */
export default function VintageGradeOptions({ productId, productName, placement, referenceGrade, options }: Props) {
  const selectId = useId();
  const [grade, setGrade] = useState<PsaGiftGrade>(referenceGrade);
  const selected = options.find((option) => option.grade === grade);
  if (!selected) return null;

  return <div className={styles.gradeOptions}>
    <div className={styles.gradeControl}>
      <label htmlFor={selectId}>Choose a grade to compare</label>
      <select
        id={selectId}
        value={grade}
        aria-describedby={`${selectId}-note`}
        onChange={(event) => {
          const next = options.find((option) => option.grade === Number(event.target.value));
          if (next) setGrade(next.grade);
        }}
      >
        {options.map((option) => <option key={option.grade} value={option.grade}>{option.label}</option>)}
      </select>
    </div>
    <p className={styles.gradeNote} id={`${selectId}-note`} aria-live="polite" aria-atomic="true">
      {grade === referenceGrade
        ? `Comparing PSA ${grade}. Check recent sold prices and the delivered total for the actual copy.`
        : `PSA ${grade} selected. The historical prices above are for PSA ${referenceGrade}; compare recent PSA ${grade} sales below.`}
    </p>
    <div className={styles.gradeActions}>
      <a
        href={selected.listings.href}
        rel={selected.listings.rel}
        target="_blank"
        data-growth="product_search"
        data-product-id={productId}
        data-placement={`${placement}-psa${grade}-active`}
        aria-label={`Compare ${productName} PSA ${grade} listings on eBay (opens in a new tab)`}
      >Compare PSA {grade} listings</a>
      <a
        href={selected.sold.href}
        rel={selected.sold.rel}
        target="_blank"
        data-growth="product_sold_search"
        data-product-id={productId}
        data-placement={`${placement}-psa${grade}-sold`}
        aria-label={`Compare ${productName} PSA ${grade} sold results on eBay (opens in a new tab)`}
      >Review PSA {grade} sold prices</a>
    </div>
  </div>;
}
