"use client";

import { createContext, useContext, useState } from "react";
import { GRADE_BANDS, PRICE_BANDS, type FilterState } from "../lib/shop-format.mjs";
import styles from "./Shop.module.css";

const DEFAULT: FilterState = { price: "all", grade: "all", kind: "all", sort: "default" };
const FilterContext = createContext<FilterState>(DEFAULT);

export function useShopFilters() {
  return useContext(FilterContext);
}

/** Filter bar plus the state every listing grid under it reads. Only shown when live listings exist. */
export default function ShopFilters({ children, enabled }: { children: React.ReactNode; enabled: boolean }) {
  const [state, setState] = useState<FilterState>(DEFAULT);
  const set = (key: keyof FilterState) => (event: React.ChangeEvent<HTMLSelectElement>) => {
    const value = event.target.value;
    setState((current) => ({ ...current, [key]: value }));
  };

  return (
    <FilterContext.Provider value={state}>
      {enabled && (
        <form className={styles.filters} aria-label="Filter listings" onSubmit={(event) => event.preventDefault()}>
          <label>
            <span>Price</span>
            <select value={state.price} onChange={set("price")}>
              {PRICE_BANDS.map((band) => <option key={band.id} value={band.id}>{band.label}</option>)}
            </select>
          </label>
          <label>
            <span>Type</span>
            <select value={state.kind} onChange={set("kind")}>
              <option value="all">Raw, graded or sealed</option>
              <option value="graded">Graded only</option>
              <option value="raw">Raw only</option>
              <option value="sealed">Sealed only</option>
            </select>
          </label>
          <label>
            <span>Grade</span>
            <select value={state.grade} onChange={set("grade")}>
              {GRADE_BANDS.map((band) => <option key={band.id} value={band.id}>{band.label}</option>)}
            </select>
          </label>
          <label>
            <span>Sort</span>
            <select value={state.sort} onChange={set("sort")}>
              <option value="default">Recommended</option>
              <option value="ending">Ending soonest</option>
              <option value="price-asc">Price, low to high</option>
              <option value="price-desc">Price, high to low</option>
            </select>
          </label>
          {(state.price !== "all" || state.grade !== "all" || state.kind !== "all" || state.sort !== "default") && (
            <button type="button" className={styles.reset} onClick={() => setState(DEFAULT)}>Reset</button>
          )}
        </form>
      )}
      {children}
    </FilterContext.Provider>
  );
}
