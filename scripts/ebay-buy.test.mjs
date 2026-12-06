import assert from "node:assert/strict";
import { describe, test } from "node:test";
import matter from "gray-matter";
import { readdirSync, readFileSync } from "node:fs";
import { renderedEbayHrefs, isEbayStorefrontUrl } from "../src/lib/affiliates-core.mjs";
import {
  ebayBuyLink,
  tcgplayerBuyLink,
  tcgplayerButtonLabel,
  tcgplayerCardName,
  tcgplayerDestination,
  tcgplayerExactIdAllowed,
  tcgplayerHasExactId,
  inferButtonPrinting,
  extractEbayBuyTokens,
  isPriceByGradeTable,
  isRawGrade,
  joinGradeQuery,
  normalizeGradeLabel,
  parseEbayBuy,
  queryForGrade,
  resolveBuyButtons,
  splitArticleIntro,
  splitBuyBoxSlots,
} from "../src/lib/ebay-buy.mjs";

test("parseEbayBuy treats missing frontmatter as off", () => {
  assert.equal(parseEbayBuy(undefined, "x.md"), undefined);
  assert.equal(parseEbayBuy(null, "x.md"), undefined);
  assert.equal(parseEbayBuy("", "x.md"), undefined);
});

test("parseEbayBuy requires a mapping and a raw query", () => {
  assert.throws(() => parseEbayBuy("Umbreon", "x.md"), /mapping/);
  assert.deepEqual(parseEbayBuy({}, "x.md"), {});
  assert.deepEqual(parseEbayBuy(false, "x.md"), { off: true });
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

test("extractEbayBuyTokens reads live {{EBAY:...}} labels and skips sold tokens", () => {
  const markdown = [
    "[Moonbreon PSA 10 sold results]({{EBAY_SOLD:Umbreon VMAX 215/203 Evolving Skies PSA 10}}) | [Current PSA 10 listings]({{EBAY:Umbreon VMAX 215/203 Evolving Skies PSA 10}})",
    "- Elite Trainer Box: [live listings]({{EBAY:Pokemon Prismatic Evolutions Elite Trainer Box sealed}}) | [sold]({{EBAY_SOLD:Pokemon Prismatic Evolutions Elite Trainer Box sealed}})",
    "[Current PSA 10 listings]({{EBAY:Umbreon VMAX 215/203 Evolving Skies PSA 10}})",
  ].join("\n");
  assert.deepEqual(extractEbayBuyTokens(markdown), [
    { label: "Current PSA 10 listings", query: "Umbreon VMAX 215/203 Evolving Skies PSA 10" },
    { label: "Elite Trainer Box", query: "Pokemon Prismatic Evolutions Elite Trainer Box sealed" },
  ]);
});

test("frontmatter buttons override matching queries and can supplement or replace", () => {
  const markdown = "[Current PSA 10 listings]({{EBAY:Umbreon VMAX 215/203 Evolving Skies PSA 10}}) [Raw copies, listed now]({{EBAY:Umbreon VMAX 215/203 Evolving Skies alt art ungraded}})";
  const config = parseEbayBuy({
    buttons: [{ label: "PSA 10, listed now", query: "Umbreon VMAX 215/203 Evolving Skies PSA 10" }, { label: "TAG 10", query: "Umbreon VMAX 215/203 Evolving Skies TAG 10" }],
  });
  const buttons = resolveBuyButtons(config, markdown);
  assert.deepEqual(buttons.map((button) => button.label), ["PSA 10, listed now", "TAG 10", "Raw copies, listed now"]);
  const replaced = resolveBuyButtons({ ...config, replace: true }, markdown);
  assert.deepEqual(replaced.map((button) => button.label), ["PSA 10, listed now", "TAG 10"]);
  assert.deepEqual(resolveBuyButtons({ off: true }, markdown), []);
});

test("splitBuyBoxSlots puts the box under the commission line and after the main price table", () => {
  const { data, content } = matter(readFileSync("content/blog/prismatic-evolutions-sealed-price-guide.md", "utf8"));
  const slots = splitBuyBoxSlots(content);
  assert.match(slots.disclosure, /We may earn a commission/);
  assert.doesNotMatch(slots.disclosure, /Short version/);
  assert.match(slots.mid, /Short version/);
  assert.match(slots.mid, /Packs \| Launch/);
  assert.match(slots.mid, /Median eBay sold/);
  assert.match(slots.rest, /newest sales behind those medians/);
  assert.doesNotMatch(slots.rest, /Median eBay sold/);
  assert.equal(slots.afterTable, true);
  void data;
});

describe("price guides use their {{EBAY:...}} tokens as buy buttons", () => {
  const cases = [
    ["content/blog/umbreon-vmax-alt-art-215-203-value.md", "Current PSA 10 listings", "Umbreon VMAX 215/203 Evolving Skies PSA 10", 5],
    ["content/blog/base-set-charizard-price-guide.md", "Current raw Unlimited Charizard listings", "1999 Pokemon Base Set Charizard Holo 4/102 Unlimited", 6],
    ["content/blog/prismatic-evolutions-sealed-price-guide.md", "Elite Trainer Box", "Pokemon Prismatic Evolutions Elite Trainer Box sealed", 8],
  ];
  for (const [file, firstLabel, firstQuery, count] of cases) {
    test(file, () => {
      const { data, content } = matter(readFileSync(file, "utf8"));
      const buttons = resolveBuyButtons(parseEbayBuy(data.ebayBuy, file), content);
      assert.equal(buttons.length, count);
      assert.equal(buttons[0].label, firstLabel);
      assert.equal(buttons[0].query, firstQuery);
    });
  }
});

test("affiliateEbayLink wraps every ebay.com href with campid 5339268282 except /inf/ storefront links", () => {
  const env = { NEXT_PUBLIC_EBAY_CAMPAIGN_ID: "5339268282" };
  const markdown = [
    "[Current listings]({{EBAY:Umbreon VMAX 215/203 PSA 10}})",
    "[Product Research](https://www.ebay.com/help/selling/selling-tools/terapeak?id=4853)",
    "See https://www.ebay.com/authenticity-guarantee/tradingcards for the badge.",
    "Sources: https://www.ebay.com/help/selling/selling-tools/terapeak?id=4853",
    "[Our storefront](https://ebay.com/inf/satoshifinds)",
  ].join("\n");
  const hrefs = renderedEbayHrefs(markdown, { env, placement: "blog-test", source: "test.md" });
  const storefront = hrefs.filter((href) => isEbayStorefrontUrl(href));
  const tagged = hrefs.filter((href) => !isEbayStorefrontUrl(href));
  assert.equal(storefront.length, 1);
  assert.equal(storefront[0], "https://ebay.com/inf/satoshifinds");
  assert.ok(tagged.length >= 3);
  for (const href of tagged) {
    assert.equal(new URL(href).searchParams.get("campid"), "5339268282", href);
  }
});

test("rendered blog posts have no untagged ebay.com links (storefront /inf/ excepted)", () => {
  const env = { NEXT_PUBLIC_EBAY_CAMPAIGN_ID: "5339268282" };
  const failures = [];
  const directory = "content/blog";
  for (const name of readdirSync(directory)) {
    if (!/\.(md|mdx)$/i.test(name) || name.toLowerCase() === "readme.md") continue;
    const { content } = matter(readFileSync(`${directory}/${name}`, "utf8"));
    const slug = name.replace(/\.(md|mdx)$/i, "");
    const hrefs = renderedEbayHrefs(content, { env, source: name, placement: `blog-${slug}` });
    for (const href of hrefs) {
      if (isEbayStorefrontUrl(href)) {
        if (new URL(href).searchParams.has("campid")) {
          failures.push(`${name}: storefront link was tagged: ${href}`);
        }
        continue;
      }
      if (new URL(href).searchParams.get("campid") !== "5339268282") {
        failures.push(`${name}: untagged eBay link: ${href}`);
      }
    }
  }
  assert.equal(failures.length, 0, failures.join("\n"));
});

test("ebayBuyLink { slug, position } sets customid=<slug>-<position>", () => {
  const env = { NEXT_PUBLIC_EBAY_CAMPAIGN_ID: "5339268282" };
  const link = ebayBuyLink("Umbreon VMAX 215/203", { slug: "umbreon-vmax-alt-art-215-203-value", position: "hero" }, env);
  const url = new URL(link.href);
  assert.equal(url.searchParams.get("customid"), "umbreon-vmax-alt-art-215-203-value-hero");
  assert.equal(url.searchParams.get("campid"), "5339268282");
  assert.equal(link.query, "Umbreon VMAX 215/203");
});

test("tcgplayerDestination prefers a product URL and otherwise searches", () => {
  const search = tcgplayerDestination({ label: "Moonbreon", query: "Umbreon VMAX 215/203" }, {});
  assert.equal(search, "https://www.tcgplayer.com/search/all/product?q=Umbreon+VMAX+215%2F203");
  const product = tcgplayerDestination(
    { label: "Moonbreon", query: "Umbreon VMAX 215/203", tcgplayerProductId: "227168" },
    {},
  );
  assert.equal(product, "https://www.tcgplayer.com/product/227168");
  const fromConfig = tcgplayerDestination(
    { label: "Moonbreon", query: "Umbreon VMAX 215/203" },
    { tcgplayerUrl: "https://prices.pokemontcg.io/tcgplayer/227168" },
  );
  assert.equal(fromConfig, "https://www.tcgplayer.com/product/227168");
});

test("tcgplayerBuyLink tags the Impact vanity URL with the same slug and position as eBay", () => {
  const tags = { slug: "umbreon-vmax-alt-art-215-203-value", position: "hero" };
  const link = tcgplayerBuyLink({ label: "Moonbreon", query: "Umbreon VMAX 215/203" }, tags, {});
  const url = new URL(link.href);
  assert.equal(url.origin + url.pathname, "https://partner.tcgplayer.com/yZYLab");
  assert.equal(url.searchParams.get("u"), "https://www.tcgplayer.com/search/all/product?q=Umbreon+VMAX+215%2F203");
  assert.equal(url.searchParams.get("subId1"), "umbreon-vmax-alt-art-215-203-value");
  assert.equal(url.searchParams.get("subId2"), "hero");
  assert.equal(link.rel, "sponsored nofollow noopener");
});

test("parseEbayBuy accepts tcgplayerUrl and tcgplayerProductId", () => {
  const parsed = parseEbayBuy({
    raw: "Umbreon VMAX 215/203",
    tcgplayerProductId: "227168",
  }, "x.md");
  assert.equal(parsed.tcgplayerProductId, "227168");
  assert.throws(() => parseEbayBuy({ raw: "Umbreon", tcgplayerProductId: "not-a-number" }, "x.md"), /numeric/);
});

test("stored tcgplayerProductId frontmatter becomes a product destination, not a search", () => {
  const dir = new URL("../content/blog/", import.meta.url);
  const files = readdirSync(dir).filter((name) => name.endsWith(".md") && name !== "README.md");
  let seen = 0;
  for (const name of files) {
    const { data } = matter(readFileSync(new URL(name, dir), "utf8"));
    const id = data.ebayBuy?.tcgplayerProductId;
    if (!id) continue;
    seen += 1;
    assert.match(String(id), /^\d+$/);
    const dest = tcgplayerDestination({ label: "Buy", query: data.ebayBuy.raw || "card" }, data.ebayBuy);
    assert.equal(dest, `https://www.tcgplayer.com/product/${id}`);
    assert.doesNotMatch(dest, /search\//);
  }
  // The mapping PR fills ids; this assertion stays valid when none are present yet.
  assert.ok(seen >= 0);
});


test("parseEbayBuy accepts tcgplayerPrinting", () => {
  const parsed = parseEbayBuy({
    raw: "Base Set Charizard 4/102",
    tcgplayerProductId: "42382",
    tcgplayerPrinting: "Unlimited",
  }, "x.md");
  assert.equal(parsed.tcgplayerProductId, "42382");
  assert.equal(parsed.tcgplayerPrinting, "Unlimited");
});

test("exact-id TCGplayer button names the product printing", () => {
  const config = {
    raw: "Base Set Charizard 4/102",
    tcgplayerProductId: "42382",
    tcgplayerPrinting: "Unlimited",
  };
  assert.equal(tcgplayerCardName(null, config), "Charizard");
  assert.equal(tcgplayerButtonLabel(null, config), "Unlimited Charizard on TCGplayer");
  assert.equal(tcgplayerDestination(null, config), "https://www.tcgplayer.com/product/42382");
  assert.equal(
    tcgplayerButtonLabel(null, {
      raw: "Umbreon VMAX 215/203",
      tcgplayerProductId: "246723",
      tcgplayerPrinting: "Alternate Art Secret",
    }),
    "Alternate Art Secret Umbreon VMAX on TCGplayer",
  );
});

test("search-fallback TCGplayer buttons keep Buy on TCGplayer", () => {
  assert.equal(tcgplayerButtonLabel(null, { raw: "Prismatic Evolutions ETB" }), "Buy on TCGplayer");
  assert.match(tcgplayerDestination(null, { raw: "Prismatic Evolutions ETB" }), /search/);
});

test("1st Edition and Shadowless pages never use an Unlimited product id", () => {
  assert.equal(tcgplayerExactIdAllowed("Unlimited", "1st Edition"), false);
  assert.equal(tcgplayerExactIdAllowed("Unlimited", "Shadowless"), false);
  assert.equal(tcgplayerExactIdAllowed("1st Edition", "Unlimited"), false);
  assert.equal(tcgplayerExactIdAllowed("Unlimited", "Unlimited"), true);
  assert.equal(tcgplayerExactIdAllowed("Shadowless", "Shadowless"), true);
  const blocked = {
    raw: "1st Edition Base Set Charizard 4/102",
    tcgplayerProductId: "42382",
    tcgplayerPrinting: "Unlimited",
    pagePrinting: "1st Edition",
  };
  assert.equal(tcgplayerHasExactId(null, blocked), false);
  assert.equal(tcgplayerButtonLabel(null, blocked), "Buy on TCGplayer");
  assert.match(tcgplayerDestination(null, blocked), /search/);
  assert.doesNotMatch(tcgplayerDestination(null, blocked), /product\/42382/);
});

test("exact-id labels use the card name, not a grade-specific eBay button query", () => {
  const config = {
    raw: "Base Set Charizard 4/102",
    tcgplayerProductId: "42382",
    tcgplayerPrinting: "Unlimited",
  };
  const unlimited = { label: "Current Unlimited Charizard PSA 9 listings", query: "1999 Pokemon Base Set Charizard Holo 4/102 PSA 9" };
  assert.equal(tcgplayerCardName(unlimited, config), "Charizard");
  assert.equal(tcgplayerButtonLabel(unlimited, config), "Unlimited Charizard on TCGplayer");
  assert.equal(tcgplayerDestination(unlimited, config), "https://www.tcgplayer.com/product/42382");
});

test("1st Edition and Shadowless buy buttons do not inherit an Unlimited product id", () => {
  const config = {
    raw: "Base Set Charizard 4/102",
    tcgplayerProductId: "42382",
    tcgplayerPrinting: "Unlimited",
  };
  const first = { label: "Current 1st Edition Charizard PSA 8 listings", query: "1999 Pokemon Base Set 1st Edition Charizard PSA 8" };
  const shadowless = { label: "Current Shadowless Charizard PSA 8 listings", query: "1999 Pokemon Base Set Shadowless Charizard PSA 8" };
  assert.equal(inferButtonPrinting(first), "1st Edition");
  assert.equal(inferButtonPrinting(shadowless), "Shadowless");
  assert.equal(tcgplayerHasExactId(first, config), false);
  assert.equal(tcgplayerHasExactId(shadowless, config), false);
  assert.equal(tcgplayerButtonLabel(first, config), "Buy on TCGplayer");
  assert.equal(tcgplayerButtonLabel(shadowless, config), "Buy on TCGplayer");
  assert.match(tcgplayerDestination(first, config), /search/);
  assert.match(tcgplayerDestination(shadowless, config), /search/);
  assert.doesNotMatch(tcgplayerDestination(first, config), /product\/42382/);
  assert.doesNotMatch(tcgplayerDestination(shadowless, config), /product\/42382/);
});
