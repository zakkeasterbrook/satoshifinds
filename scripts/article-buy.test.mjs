import assert from "node:assert/strict";
import { test } from "node:test";
import matter from "gray-matter";
import { readdirSync, readFileSync } from "node:fs";
import {
  addInlineSoldLinks,
  itemLinks,
  parseEbayItems,
  queryFromTitle,
  resolveArticleItems,
  splitArticleForBuyBoxes,
  storefrontLink,
  BOX_POSITIONS,
  PAID_LINK_LINE,
} from "../src/lib/article-buy.mjs";
import { parseEbayBuy } from "../src/lib/ebay-buy.mjs";
import { isEbayStorefrontUrl, renderedEbayHrefs } from "../src/lib/affiliates-core.mjs";

const env = { NEXT_PUBLIC_EBAY_CAMPAIGN_ID: "5339268282" };

test("buy links use campid 5339268282 with customid <page-slug>-<position>; sold links add LH_Sold/LH_Complete and <position>-sold", () => {
  const slug = "umbreon-vmax-alt-art-215-203-value";
  const { buy, sold, tcgplayer } = itemLinks({ label: "PSA 10", query: "Umbreon VMAX 215/203 PSA 10" }, slug, "top", 0, undefined, env);
  const b = new URL(buy.href);
  assert.equal(b.origin + b.pathname, "https://www.ebay.com/sch/i.html");
  assert.equal(b.searchParams.get("_nkw"), "Umbreon VMAX 215/203 PSA 10");
  assert.equal(b.searchParams.get("campid"), "5339268282");
  assert.equal(b.searchParams.get("customid"), `${slug}-hero`);
  assert.equal(b.searchParams.has("LH_Sold"), false);
  const s = new URL(sold.href);
  assert.equal(s.searchParams.get("LH_Sold"), "1");
  assert.equal(s.searchParams.get("LH_Complete"), "1");
  assert.equal(s.searchParams.get("campid"), "5339268282");
  assert.equal(s.searchParams.get("customid"), `${slug}-hero-sold`);
  assert.equal(buy.rel, "sponsored nofollow noopener");
  assert.equal(sold.rel, "sponsored nofollow noopener");
  const t = new URL(tcgplayer.href);
  assert.equal(t.origin + t.pathname, "https://partner.tcgplayer.com/yZYLab");
  assert.equal(t.searchParams.get("subId1"), slug);
  assert.equal(t.searchParams.get("subId2"), "hero");
  assert.match(t.searchParams.get("u"), /^https:\/\/www\.tcgplayer\.com\/search\/all\/product\?q=/);
  assert.equal(PAID_LINK_LINE, "Paid link. We may earn a commission.");
});

test("every box position maps to the agreed position name, numbered per item", () => {
  const item = { label: "x", query: "Charizard" };
  const pos = (variant, index = 0) => itemLinks(item, "guide", variant, index, undefined, env).position;
  assert.equal(BOX_POSITIONS.top, "hero");
  assert.deepEqual(["top", "intro", "mid", "end", "sticky"].map((v) => pos(v)), ["hero", "intro", "mid", "end", "sticky"]);
  assert.equal(pos("intro", 1), "intro-2");
  assert.equal(new URL(itemLinks(item, "guide", "end", 2, undefined, env).sold.href).searchParams.get("customid"), "guide-end-sold-3");
});

test("storefront link matches the owner's URL plus customid <page-slug>-<position>", () => {
  const link = storefrontLink({ slug: "home", position: "header-storefront" }, env);
  assert.equal(link.href, "https://ebay.com/inf/satoshifinds?mkcid=1&mkrid=711-53200-19255-0&siteid=0&campid=5339268282&toolid=80008&mkevt=1&customid=home-header-storefront");
  assert.equal(new URL(storefrontLink({ slug: "charizard", position: "end-storefront" }, env).href).searchParams.get("customid"), "charizard-end-storefront");
  assert.equal(new URL(storefrontLink({ slug: "shop", position: "banner-storefront" }, env).href).searchParams.get("customid"), "shop-banner-storefront");
  assert.equal(storefrontLink({ slug: "x", position: "footer" }, {}).href, "https://ebay.com/inf/satoshifinds");
  assert.equal(link.rel, "sponsored nofollow noopener");
});

test("storefront URLs that already carry campid pass the EPN tagging check unchanged", () => {
  const url = storefrontLink({ slug: "test", position: "end-storefront" }, env).href;
  const hrefs = renderedEbayHrefs(`[Shop Satoshi's eBay picks](${url})`, { env, placement: "blog-test", source: "t.md" });
  assert.equal(hrefs.length, 1);
  assert.equal(hrefs[0], url);
  assert.ok(isEbayStorefrontUrl(hrefs[0]));
  assert.equal(new URL(hrefs[0]).searchParams.get("campid"), "5339268282");
});

test("ebayItems frontmatter is validated", () => {
  assert.deepEqual(parseEbayItems(undefined), []);
  assert.deepEqual(parseEbayItems([{ label: "ETB", query: "Prismatic Evolutions ETB", image: "/images/x.jpg" }]), [{ label: "ETB", query: "Prismatic Evolutions ETB", image: "/images/x.jpg" }]);
  assert.throws(() => parseEbayItems({ label: "x" }), /must be a list/);
  assert.throws(() => parseEbayItems([{ label: "x" }]), /query/);
  assert.throws(() => parseEbayItems([{ label: "x", query: "y", image: "https://example.com/a.jpg" }]), /local path/);
  assert.throws(() => parseEbayItems([{ label: "x", query: "y", price: 3 }]), /unknown key/);
});

test("items come from tokens first, then ebayItems, then the title; ebayBuy: false opts out", () => {
  const markdown = "- Elite Trainer Box: [live listings]({{EBAY:Prismatic ETB sealed}}) | [sold]({{EBAY_SOLD:Prismatic ETB sealed}})";
  const items = resolveArticleItems({ markdown, ebayItems: [{ label: "ETB", query: "Prismatic ETB sealed", image: "/a.jpg" }, { label: "Bundle", query: "Prismatic bundle" }], title: "X" });
  assert.deepEqual(items, [
    { label: "Elite Trainer Box", query: "Prismatic ETB sealed", image: "/a.jpg" },
    { label: "Bundle", query: "Prismatic bundle" },
  ]);
  assert.deepEqual(resolveArticleItems({ markdown: "No links.", title: "Base Set Charizard 4/102 value guide: prices by grade" }), [
    { label: "Base Set Charizard 4/102", query: "Base Set Charizard 4/102" },
  ]);
  assert.deepEqual(resolveArticleItems({ ebayBuy: parseEbayBuy(false), markdown, title: "X" }), []);
  assert.equal(queryFromTitle("The Umbreon VMAX 215/203 price guide"), "Umbreon VMAX 215/203");
});

test("every published post gets buy-box items unless it opts out", () => {
  const missing = [];
  for (const name of readdirSync("content/blog")) {
    if (!/\.(md|mdx)$/i.test(name) || name.toLowerCase() === "readme.md") continue;
    const { data, content } = matter(readFileSync(`content/blog/${name}`, "utf8"));
    const ebayBuy = parseEbayBuy(data.ebayBuy, name);
    if (ebayBuy?.off) continue;
    const items = resolveArticleItems({ ebayBuy, ebayItems: parseEbayItems(data.ebayItems, name), markdown: content, title: data.title });
    if (!items.length) missing.push(name);
    for (const item of items) assert.ok(item.query.length > 2, `${name}: empty query`);
  }
  assert.deepEqual(missing, []);
});

test("slots: intro ends at the first H2 or after paragraph 2, middle and end split the rest", () => {
  const body = ["*We may earn a commission.*", "", "Para one.", "", "Para two.", "", "Para three.", "", "## A", "", "x".repeat(200), "", "## B", "", "y".repeat(200), "", "## C", "", "z".repeat(200)].join("\n");
  const s = splitArticleForBuyBoxes(body);
  assert.match(s.intro, /Para two\.$/);
  assert.doesNotMatch(s.intro, /Para three/);
  assert.match(s.middle, /^Para three/);
  assert.match(s.end, /^## (B|C)/);
  const h2First = splitArticleForBuyBoxes(["Intro.", "", "## One", "", "a".repeat(300), "", "## Two", "", "b".repeat(300)].join("\n"));
  assert.equal(h2First.intro, "Intro.");
  assert.match(h2First.end, /^## Two/);
  const fenced = splitArticleForBuyBoxes(["Intro.", "", "## One", "", "```x-post", "## not a heading", "```", "", "c".repeat(400)].join("\n"));
  for (const part of [fenced.intro, fenced.middle, fenced.end]) {
    const ticks = (part.match(/^```/gm) || []).length;
    assert.equal(ticks % 2, 0, "a fence was cut in half");
  }
});

test("price guides put the mid box right after the main price table", () => {
  const { content } = matter(readFileSync("content/blog/prismatic-evolutions-sealed-price-guide.md", "utf8"));
  const s = splitArticleForBuyBoxes(content);
  assert.match(s.intro, /Short version/);
  assert.match(s.middle, /Median eBay sold/);
  assert.match(s.end, /newest sales behind those medians/);
});

test("inline 'Check price on eBay' sold links are added next to live tokens without a sold sibling", () => {
  const md = [
    "[Raw copies]({{EBAY:Umbreon raw}}) and [PSA 10 sold]({{EBAY_SOLD:Umbreon PSA 10}}) | [PSA 10 now]({{EBAY:Umbreon PSA 10}})",
    "```",
    "[In code]({{EBAY:ignored}})",
    "```",
    "| Grade | Link |",
    "| PSA 9 | [now]({{EBAY:Umbreon PSA 9}}) |",
  ].join("\n");
  const out = addInlineSoldLinks(md).split("\n");
  assert.equal(out[0], "[Raw copies]({{EBAY:Umbreon raw}}) [Check price on eBay]({{EBAY_SOLD:Umbreon raw}}) and [PSA 10 sold]({{EBAY_SOLD:Umbreon PSA 10}}) | [PSA 10 now]({{EBAY:Umbreon PSA 10}})");
  assert.equal(out[2], "[In code]({{EBAY:ignored}})");
  assert.equal(out[5], "| PSA 9 | [now]({{EBAY:Umbreon PSA 9}}) |");
});
