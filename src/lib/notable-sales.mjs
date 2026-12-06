/**
 * Notable sourced sales (data/notable-sales.json). Every entry is a sale that
 * a Satoshi Finds article already cites, with that article's source link.
 * Used by /sales (weekly feed) and as sourced comps on live eBay lots.
 */
export const SOURCE_TYPES = ["venue", "report"];
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Problems with one entry; an empty list means it is valid. */
export function saleProblems(sale) {
  const problems = [];
  const need = (key) => { if (typeof sale?.[key] !== "string" || !sale[key].trim()) problems.push(`${key} is required`); };
  ["id", "item", "grade", "venue", "date", "sourceUrl", "sourceLabel", "sourceType", "article", "category"].forEach(need);
  if (!(typeof sale?.price === "number" && Number.isFinite(sale.price) && sale.price > 0)) problems.push("price must be a positive number");
  if (sale?.currency !== "USD") problems.push("currency must be USD");
  if (sale?.date && !DATE.test(sale.date)) problems.push("date must be YYYY-MM-DD");
  if (sale?.sourceUrl && !/^https:\/\//.test(sale.sourceUrl)) problems.push("sourceUrl must be https");
  if (sale?.sourceType && !SOURCE_TYPES.includes(sale.sourceType)) problems.push("sourceType must be venue or report");
  if (sale?.article && !/^[a-z0-9-]+$/.test(sale.article)) problems.push("article must be a blog slug");
  if (!Array.isArray(sale?.match)) problems.push("match must be an array (empty for no comps)");
  return problems;
}

/** "$2,440,000" or "$82,852.80", as written in the articles. */
export function formatSalePrice(price, currency = "USD") {
  const cents = Math.round(price * 100) % 100 !== 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  }).format(price);
}

const toUtc = (date) => {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};
const iso = (date) => date.toISOString().slice(0, 10);

/** Monday of the sale's calendar week (YYYY-MM-DD). */
export function weekStart(date) {
  const day = toUtc(date);
  const offset = (day.getUTCDay() + 6) % 7; // Monday = 0
  day.setUTCDate(day.getUTCDate() - offset);
  return iso(day);
}

export function displaySaleDate(date) {
  return new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short", day: "numeric", year: "numeric" }).format(toUtc(date));
}

export function weekLabel(start) {
  const end = toUtc(start);
  end.setUTCDate(end.getUTCDate() + 6);
  const fmt = (d, withYear) => new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short", day: "numeric", ...(withYear ? { year: "numeric" } : {}) }).format(d);
  return `${fmt(toUtc(start), false)} – ${fmt(end, true)}`;
}

/**
 * Newest week first; inside a week, highest price first.
 * `isVisible(slug)` drops sales whose article is not published yet.
 */
export function groupSalesByWeek(sales, isVisible = () => true) {
  const weeks = new Map();
  for (const sale of sales) {
    if (!isVisible(sale.article)) continue;
    const start = weekStart(sale.date);
    if (!weeks.has(start)) weeks.set(start, []);
    weeks.get(start).push(sale);
  }
  return [...weeks.entries()]
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .map(([start, items]) => ({
      start,
      label: weekLabel(start),
      sales: [...items].sort((a, b) => b.price - a.price || (a.date < b.date ? 1 : -1)),
    }));
}
