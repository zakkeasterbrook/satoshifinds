/** Client-safe /shop helpers (filters, countdown). No affiliate or env imports. */
export const PRICE_BANDS = [
  { id: "all", label: "Any price" },
  { id: "u100", label: "Under $100", max: 100 },
  { id: "100-250", label: "$100–$250", min: 100, max: 250 },
  { id: "250-500", label: "$250–$500", min: 250, max: 500 },
  { id: "500+", label: "$500+", min: 500 },
];

export const GRADE_BANDS = [
  { id: "all", label: "Any grade" },
  { id: "10", label: "10", min: 10 },
  { id: "9", label: "9 to 9.5", min: 9, max: 9.5 },
  { id: "8", label: "8 to 8.5", min: 8, max: 8.5 },
  { id: "low", label: "7.5 and under", max: 7.5 },
];

/** Apply the shop's filter bar to listings. `state`: { price, grade, kind, sort }. */
export function applyShopFilters(listings, state, now = Date.now()) {
  const price = PRICE_BANDS.find((b) => b.id === state.price) || PRICE_BANDS[0];
  const grade = GRADE_BANDS.find((b) => b.id === state.grade) || GRADE_BANDS[0];
  const out = (listings || []).filter((item) => {
    if (price.min != null && item.price < price.min) return false;
    if (price.max != null && item.price >= price.max) return false;
    if (state.kind && state.kind !== "all" && item.kind !== state.kind) return false;
    if (grade.id !== "all") {
      if (item.gradeValue == null) return false;
      if (grade.min != null && item.gradeValue < grade.min) return false;
      if (grade.max != null && item.gradeValue > grade.max) return false;
    }
    return true;
  });
  const endOf = (item) => (item.endTime ? Date.parse(item.endTime) - now : Infinity);
  if (state.sort === "ending") out.sort((a, b) => endOf(a) - endOf(b));
  else if (state.sort === "price-asc") out.sort((a, b) => a.price - b.price);
  else if (state.sort === "price-desc") out.sort((a, b) => b.price - a.price);
  return out;
}


/** "2d 4h", "3h 12m", "4m 09s" or "Ended". */
export function formatCountdownShort(ms) {
  if (!Number.isFinite(ms) || ms <= 0) return "Ended";
  const s = Math.floor(ms / 1000);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${String(m).padStart(2, "0")}m`;
  return `${m}m ${String(s % 60).padStart(2, "0")}s`;
}
