import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, test } from "node:test";
import matter from "gray-matter";
import {
  ebayBuyLink,
  isPriceByGradeTable,
  isRawGrade,
  joinGradeQuery,
  normalizeGradeLabel,
  parseEbayBuy,
  queryForGrade,
  splitArticleIntro,
} from "../src/lib/ebay-buy.mjs";

test("parseEbayBuy treats missing frontmatter as off", () => {
  assert.equal(parseEbayBuy(undefined, "x.md"), undefined);
  assert.equal(parseEbayBuy(null, "x.md"), undefined);
  assert.equal(parseEbayBuy("", "x.md"), undefined);
});

test("parseEbayBuy requires a mapping and a raw query", () => {
  assert.throws(() => parseEbayBuy("Umbreon", "x.md"), /mapping/);
  assert.throws(() => parseEbayBuy({}, "x.md"), /raw is required/);
  assert.throws(() => parseEbayBuy({ graded: "PSA" }, "x.md"), /raw is required/);
  assert.throws(() => parseEbayBuy({ raw: "  " }, "x.md"), /nonempty string/);
  assert.throws(() => parseEbayBuy({ raw: "Charizard", extra: "nope" }, "x.md"), /unknown key/);
});

test("parseEbayBuy accepts raw, optional graded, and a grades map", () => {
  const parsed = parseEbayBuy({
    raw: "  Umbreon VMAX 215/203  ",
    graded: "Umbreon VMAX 215/203 PSA",
    grades: { "BGS 10 Black Label": "Umbreon VMAX 215/203 BGS 10 Black Label" },
  }, "x.md");
  assert.deepEqual(parsed, {
    raw: "Umbreon VMAX 215/203",
    graded: "Umbreon VMAX 215/203 PSA",
    grades: { "BGS 10 Black Label": "Umbreon VMAX 215/203 BGS 10 Black Label" },
  });
  const rawOnly = parseEbayBuy({ raw: "Prismatic Evolutions Elite Trainer Box" }, "y.md");
  assert.deepEqual(rawOnly, { raw: "Prismatic Evolutions Elite Trainer Box" });
});

test("joinGradeQuery does not double a trailing grader and swaps companies", () => {
  assert.equal(joinGradeQuery("Base Set Charizard 4/102 PSA", "PSA 9"), "Base Set Charizard 4/102 PSA 9");
  assert.equal(joinGradeQuery("Umbreon VMAX 215/203 PSA", "CGC 10 (Gem Mint)"), "Umbreon VMAX 215/203 CGC 10");
  assert.equal(joinGradeQuery("Umbreon VMAX 215/203 PSA", "BGS 10 Pristine (gold label)"), "Umbreon VMAX 215/203 BGS 10 Pristine");
  assert.equal(joinGradeQuery("Moonbreon", "TAG 10"), "Moonbreon TAG 10");
});

test("queryForGrade uses raw for ungraded rows, the map when set, and a default otherwise", () => {
  const config = parseEbayBuy({
    raw: "Umbreon VMAX 215/203",
    graded: "Umbreon VMAX 215/203 PSA",
    grades: { "BGS 10 Black Label": "Umbreon VMAX 215/203 BGS Black Label" },
  });
  assert.equal(isRawGrade("Raw, near mint"), true);
  assert.equal(isRawGrade("Raw (ungraded), titled 1st Edition"), true);
  assert.equal(isRawGrade("**PSA 10**"), false);
  assert.equal(queryForGrade(config, "Raw, near mint"), "Umbreon VMAX 215/203");
  assert.equal(queryForGrade(config, "**PSA 10**"), "Umbreon VMAX 215/203 PSA 10");
  assert.equal(queryForGrade(config, "BGS 10 Black Label"), "Umbreon VMAX 215/203 BGS Black Label");
  assert.equal(normalizeGradeLabel("**PSA 10**"), "PSA 10");
});

test("isPriceByGradeTable accepts sold-price ladders and skips source and population tables", () => {
  assert.equal(isPriceByGradeTable(["Grade", "Median of the five most recent sales", "Range", "Dates", "Source"]), true);
  assert.equal(isPriceByGradeTable(["Grade", "Unlimited", "Shadowless", "1st Edition"]), true);
  assert.equal(isPriceByGradeTable(["Grade", "Median of five", "Range of the five", "Sale dates"]), true);
  assert.equal(isPriceByGradeTable(["Grade", "eBay item numbers (price, sale date)"]), false);
  assert.equal(isPriceByGradeTable(["Sold", "Price", "eBay item no.", "Listing title"]), false);
  assert.equal(isPriceByGradeTable(["PSA grade", "Unlimited", "Shadowless", "1st Edition"]), false);
  assert.equal(isPriceByGradeTable(["Product", "Median eBay sold", "Sample", "Range"]), false);
});

test("splitArticleIntro cuts after the Short version block and leaves embeds in the rest", () => {
  const markdown = [
    "*We may earn a commission if you buy through our guide.*",
    "",
    "**Short version.** A PSA 10 sold for a median of **$3,200**.",
    "",
    "Goldin posted this PSA 10 copy:",
    "",
    "```x-post",
    "url: https://x.com/GoldinCo/status/1",
    "```",
    "",
    "## What it sells for, by grade",
    "",
    "| Grade | Median |",
  ].join("\n");
  const { intro, rest } = splitArticleIntro(markdown);
  assert.match(intro, /Short version/);
  assert.doesNotMatch(intro, /Goldin posted/);
  assert.doesNotMatch(intro, /```x-post/);
  assert.match(rest, /Goldin posted/);
  assert.match(rest, /## What it sells for/);
  assert.doesNotMatch(rest, /Short version/);
});

test("splitArticleIntro uses the preface before the first heading when there is no Short version", () => {
  const { intro, rest } = splitArticleIntro("A lead sentence about the card.\n\n## Later\n\nBody.");
  assert.equal(intro, "A lead sentence about the card.");
  assert.match(rest, /## Later/);
});

test("ebayBuyLink builds an eBay search and wraps it with the campaign ID when set", () => {
  const plain = ebayBuyLink("Umbreon VMAX 215/203", "blog-umbreon-buy-raw", {});
  assert.equal(plain.href, "https://www.ebay.com/sch/i.html?_nkw=Umbreon+VMAX+215%2F203");
  assert.equal(plain.rel, "sponsored nofollow noopener");
  assert.equal(plain.affiliate, false);

  const wrapped = ebayBuyLink("Base Set Charizard 4/102", "blog-charizard-buy-raw", {
    NEXT_PUBLIC_EBAY_CAMPAIGN_ID: "5339268282",
  });
  const url = new URL(wrapped.href);
  assert.equal(url.origin + url.pathname, "https://www.ebay.com/sch/i.html");
  assert.equal(url.searchParams.get("_nkw"), "Base Set Charizard 4/102");
  assert.equal(url.searchParams.get("campid"), "5339268282");
  assert.equal(url.searchParams.get("customid"), "blog-charizard-buy-raw");
  assert.equal(wrapped.rel, "sponsored nofollow noopener");
  assert.equal(wrapped.affiliate, true);
});

describe("published price guides carry tight exact-card queries", () => {
  const cases = [
    ["content/blog/umbreon-vmax-alt-art-215-203-value.md", "Umbreon VMAX 215/203", "Umbreon VMAX 215/203 PSA"],
    ["content/blog/base-set-charizard-price-guide.md", "Base Set Charizard 4/102", "Base Set Charizard 4/102 PSA"],
    ["content/blog/prismatic-evolutions-sealed-price-guide.md", "Prismatic Evolutions Elite Trainer Box", undefined],
  ];
  for (const [file, raw, graded] of cases) {
    test(file, () => {
      const { data, content } = matter(readFileSync(file, "utf8"));
      const parsed = parseEbayBuy(data.ebayBuy, file);
      assert.ok(parsed, `${file} should set ebayBuy`);
      assert.equal(parsed.raw, raw);
      assert.equal(parsed.graded, graded);
      const { intro } = splitArticleIntro(content);
      assert.match(intro, /Short version/);
    });
  }
});
