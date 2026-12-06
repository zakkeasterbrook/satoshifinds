import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { formatSalePrice, groupSalesByWeek, saleProblems, weekLabel, weekStart } from "../src/lib/notable-sales.mjs";

const { sales } = JSON.parse(fs.readFileSync(new URL("../data/notable-sales.json", import.meta.url), "utf8"));
const article = (slug) => {
  const file = new URL(`../content/blog/${slug}.md`, import.meta.url);
  return fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
};

test("every notable sale is complete and uniquely identified", () => {
  const ids = new Set();
  for (const sale of sales) {
    assert.deepEqual(saleProblems(sale), [], sale.id);
    assert.ok(!ids.has(sale.id), `duplicate id ${sale.id}`);
    ids.add(sale.id);
  }
  assert.ok(sales.length >= 3);
});

test("every sale is cited in its article: the article exists, links the source and states the price", () => {
  for (const sale of sales) {
    const text = article(sale.article);
    assert.ok(text, `${sale.id}: article ${sale.article} not found`);
    assert.ok(text.includes(sale.sourceUrl), `${sale.id}: source ${sale.sourceUrl} is not cited in ${sale.article}`);
    assert.ok(text.includes(formatSalePrice(sale.price)), `${sale.id}: ${formatSalePrice(sale.price)} does not appear in ${sale.article}`);
  }
});

test("invalid entries are reported", () => {
  assert.ok(saleProblems({}).length > 5);
  assert.ok(saleProblems({ ...sales[0], sourceUrl: "http://example.com" }).includes("sourceUrl must be https"));
  assert.ok(saleProblems({ ...sales[0], date: "Nov 29" }).includes("date must be YYYY-MM-DD"));
});

test("prices are formatted as the articles write them", () => {
  assert.equal(formatSalePrice(2440000), "$2,440,000");
  assert.equal(formatSalePrice(82852.8), "$82,852.80");
});

test("weeks start on Monday and the feed runs newest week first, highest price first", () => {
  assert.equal(weekStart("2026-11-29"), "2026-11-23"); // Sunday
  assert.equal(weekStart("2026-11-30"), "2026-11-30"); // Monday
  assert.equal(weekLabel("2026-11-23"), "Nov 23 – Nov 29, 2026");
  const rows = [
    { id: "a", price: 10, date: "2026-11-24", article: "x" },
    { id: "b", price: 30, date: "2026-11-29", article: "x" },
    { id: "c", price: 20, date: "2026-12-01", article: "x" },
    { id: "d", price: 99, date: "2026-12-02", article: "hidden" },
  ];
  const weeks = groupSalesByWeek(rows, (slug) => slug !== "hidden");
  assert.deepEqual(weeks.map((w) => w.start), ["2026-11-30", "2026-11-23"]);
  assert.deepEqual(weeks[1].sales.map((s) => s.id), ["b", "a"]);
  assert.ok(!weeks.flatMap((w) => w.sales).some((s) => s.id === "d"));
});
