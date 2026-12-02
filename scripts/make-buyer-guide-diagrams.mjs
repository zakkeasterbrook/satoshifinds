#!/usr/bin/env node
// Original, reproducible teaching graphics. No card artwork or third-party imagery.
// Run from the repository root: node scripts/make-buyer-guide-diagrams.mjs
import fs from "node:fs";
import path from "node:path";
import { esc, text } from "../src/lib/svg-charts.mjs";
import { BLOG_IMAGE_ROOT, upsertOriginal, svgToPng } from "../src/lib/image-ledger.mjs";

const C = { ink: "#173b30", green: "#244c3b", muted: "#50675b", line: "#cddbd1", paper: "#f1f6f0", white: "#ffffff", accent: "#b8502d" };
const T = (x, y, value, options = {}) => text(x, y, value, { fill: C.ink, size: 25, ...options });
const rect = (x, y, w, h, fill = C.white) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${fill}" stroke="${C.line}"/>`;
function lines(x, y, values, options = {}) { return values.map((value, index) => T(x, y + index * 35, value, options)).join(""); }
function tile(x, y, w, h, label, values) {
  return rect(x, y, w, h) + T(x + 25, y + 43, label, { size: 27, weight: 700 }) + lines(x + 25, y + 83, values, { size: 23, fill: C.muted });
}
function document(title, subtitle, description, body, note = "Original explanatory framework · Satoshi Finds") {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-labelledby="title desc" font-family="Arial, Helvetica, sans-serif"><title id="title">${esc(title)}</title><desc id="desc">${esc(description)}</desc><rect width="1200" height="630" fill="${C.paper}"/><rect width="1200" height="168" fill="${C.ink}"/>${T(44, 39, "SATOSHI FINDS  /  COLLECTOR GUIDES", { size: 18, fill: "#bed3c2", weight: 700 })}${T(44, 94, title, { size: 39, fill: C.white, weight: 700 })}${T(44, 136, subtitle, { size: 24, fill: "#e1eee2" })}${body}<line x1="44" y1="579" x2="1156" y2="579" stroke="${C.line}"/>${T(44, 610, note, { size: 18, fill: C.muted })}${T(1156, 610, "satoshifinds.org", { size: 18, anchor: "end", fill: C.muted })}</svg>\n`;
}
async function write(folder, name, { title, subtitle, alt, body, sources = [], png = false, note }) {
  const svg = document(title, subtitle, alt, body, note);
  const output = path.join(BLOG_IMAGE_ROOT, folder, `${name}.svg`);
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, svg);
  const metadata = { post: folder, title, alt, caption: `Original diagram by Satoshi Finds. ${alt}`, data_sources: sources };
  upsertOriginal(output, metadata);
  if (png) {
    const pngOutput = output.replace(/\.svg$/, ".png");
    await svgToPng(svg, pngOutput);
    upsertOriginal(pngOutput, metadata);
  }
  console.log(`Created ${folder}/${name}${png ? " (SVG + PNG)" : " (SVG)"}`);
}

await write("psa-verification", "evidence-checklist", {
  title: "A cert lookup is the beginning.", subtitle: "Build a chain of evidence before buying a graded card.", png: true,
  alt: "Four checks: the official certification record, photographs of the offered card, the holder and label, and the transaction terms. No single check proves authenticity.",
  body: tile(44, 194, 544, 164, "Certification record", ["Search the grader’s own website.", "Read the complete identity and grade."]) + tile(612, 194, 544, 164, "Offered card", ["Compare front and back photographs.", "Match available certification images."]) + tile(44, 382, 544, 164, "Holder and label", ["Account for holder-generation changes.", "Investigate damage or inconsistencies."]) + tile(612, 382, 544, 164, "Transaction terms", ["Check seller, return terms and eligibility.", "Keep the listing and purchase records."]),
  sources: ["https://www.psacard.com/cert", "https://www.psacard.com/services/psasecurityabuyersguide"],
});
await write("psa-verification", "record-vs-object", {
  title: "A real number can appear on a fake.", subtitle: "PSA warns that counterfeiters can copy genuine certification numbers.",
  alt: "A valid database record confirms what PSA recorded. It does not by itself authenticate the physical card or holder offered by a seller.",
  body: tile(44, 205, 544, 230, "The database record", ["Year, issue, card number and variety", "Recorded grade and certification", "Images, where available"]) + tile(612, 205, 544, 230, "The physical offer", ["The actual card shown by the seller", "The label, holder and visible condition", "Evidence connecting it to the record"]) + T(600, 504, "Match the evidence. Investigate what does not match.", { size: 28, anchor: "middle", weight: 700 }),
  sources: ["https://www.psacard.com/cert"],
});
await write("psa-verification", "before-checkout", {
  title: "Decide what to do with the evidence.", subtitle: "A buying checklist, not a remote authentication service.",
  alt: "If details agree, review the price and transaction terms. If evidence is missing, request it. If a material mismatch remains, pause the purchase and seek qualified help.",
  body: tile(44, 215, 354, 278, "Details agree", ["Review full purchase cost.", "Read applicable terms.", "Save the evidence."]) + tile(422, 215, 354, 278, "Evidence missing", ["Request clearer photos.", "Ask a specific question.", "Leave unknowns open."]) + tile(800, 215, 356, 278, "Material mismatch", ["Pause the purchase.", "Ask the grader or seller.", "Seek qualified help."]),
});

await write("sold-comparables", "comp-workflow", {
  title: "Build a price comparison you can audit.", subtitle: "Exact identity. Actual sale evidence. Consistent costs.", png: true,
  alt: "A four-part comparison workflow: identify the exact card, filter for comparable completed sales, record price and shipping separately, and summarize the retained sample with its limits.",
  body: tile(44, 194, 544, 164, "Identify", ["Match language, edition and variety.", "Keep grader, grade and qualifiers."]) + tile(612, 194, 544, 164, "Filter", ["Separate sold results from asking prices.", "Exclude mismatches and unknown offers."]) + tile(44, 382, 544, 164, "Record", ["Save the listing, date and currency.", "Keep item price and shipping separate."]) + tile(612, 382, 544, 164, "Compare", ["State the sample size and median basis.", "Inspect repeat listings and outliers."]),
});
await write("sold-comparables", "search-vs-sale", {
  title: "Search results answer different questions.", subtitle: "A completed listing is not automatically a comparable sale.",
  alt: "Active listings show asking prices. Completed listings can include unsold items. Sold results locate reported sales; accepted Best Offer prices may require further verification.",
  body: tile(44, 215, 354, 278, "Active", ["What sellers ask now.", "Useful for availability.", "Not proof of a sale."]) + tile(422, 215, 354, 278, "Completed", ["Listings that ended.", "May include unsold items.", "Inspect the outcome."]) + tile(800, 215, 356, 278, "Sold", ["Reported sale records.", "Check the exact item.", "Verify accepted offers."]),
  sources: ["https://www.ebay.com/help/selling/selling-tools/terapeak?id=4853"],
});
await write("sold-comparables", "normalize-costs", {
  title: "Same sample. Different price definitions.", subtitle: "Five fictional sales, all in USD. This is not a real card valuation.",
  alt: "Hypothetical item prices 92, 98, 100, 105 and 110 dollars have a 100-dollar median. Adding shipping of 8, 5, 0, 5 and 0 dollars gives a 103-dollar median. Taxes and other buyer-specific costs are excluded.",
  body: rect(44, 203, 544, 303) + T(72, 247, "ITEM PRICE", { size: 23, weight: 700, fill: C.muted }) + T(72, 319, "$100", { size: 66, weight: 700 }) + T(72, 359, "median of five fictional records", { size: 24 }) + T(72, 422, "$92  ·  $98  ·  $100  ·  $105  ·  $110", { size: 24 }) + rect(612, 203, 544, 303) + T(640, 247, "ITEM + SHIPPING", { size: 23, weight: 700, fill: C.muted }) + T(640, 319, "$103", { size: 66, weight: 700, fill: C.accent }) + T(640, 359, "median of the same five records", { size: 24 }) + T(640, 422, "$100  ·  $103  ·  $100  ·  $110  ·  $110", { size: 23 }) + T(44, 550, "Exclude buyer-specific tax, import charges and currency costs from this comparison.", { size: 24 }),
  note: "Hypothetical arithmetic · No observed prices or price forecast",
});

await write("grading-cost", "grading-decision", {
  title: "A higher sale price can leave you less.", subtitle: "Compare net proceeds after grading with the raw-card alternative.", png: true,
  alt: "Hypothetical example: raw sale nets 85 dollars. A graded sale must cover a 65-dollar grading budget, 5-dollar selling postage and a fictional 10-percent selling fee. The break-even item price is 172.23 dollars, rounded up.",
  body: tile(44, 208, 354, 240, "Raw alternative", ["$100 item sale", "− $10 illustrative fee", "− $5 seller postage"]) + tile(422, 208, 354, 240, "Grading budget", ["$40 service", "+ $20 round-trip shipping", "+ $5 packing"]) + tile(800, 208, 356, 240, "Graded sale", ["10% illustrative fee", "$5 seller postage", "$65 grading budget"]) + T(221, 512, "$85 net", { size: 35, anchor: "middle", weight: 700 }) + T(599, 512, "$65 cost", { size: 35, anchor: "middle", weight: 700 }) + T(978, 512, "$172.23 break-even", { size: 31, anchor: "middle", weight: 700, fill: C.accent }),
  note: "Hypothetical USD example · Not real prices, fees or predicted grades",
});
await write("grading-cost", "true-cost", {
  title: "Write down the complete grading budget.", subtitle: "Use your own service quote, shipping terms and submission details.",
  alt: "Include the grading service, shipping and selected coverage in both directions, packing supplies, and any applicable extras or service-level adjustments. Allocate shared shipment costs explicitly.",
  body: tile(44, 194, 544, 164, "Service", ["The chosen grading tier and quantity", "Membership cost, if applicable"]) + tile(612, 194, 544, 164, "Shipping", ["Outbound and return charges", "Selected coverage and allocation"]) + tile(44, 382, 544, 164, "Preparation", ["Required holders and packing supplies", "Your own time, if you include it"]) + tile(612, 382, 544, 164, "Possible adjustments", ["Value-related service changes", "Applicable taxes and other charges"]),
  sources: ["https://www.psacard.com/services/tradingcardgrading", "https://www.psacard.com/termsandconditions/"],
});
await write("grading-cost", "break-even", {
  title: "What sale price matches the raw alternative?", subtitle: "Fictional costs and a 10% item-price fee. This is a decision model.",
  alt: "With 85 dollars raw net, a 65-dollar submission budget, 5-dollar selling postage and a fictional 10-percent selling fee, the break-even item price is 172.23 dollars, rounded up. Adding 30 dollars to the submission cost raises the threshold to 205.56 dollars.",
  body: rect(44, 203, 700, 314) + T(72, 249, "RAW NET + GRADING + SELLING POSTAGE", { size: 23, weight: 700, fill: C.muted }) + T(72, 311, "($85 + $65 + $5) ÷ 0.90", { size: 41, weight: 700 }) + T(72, 397, "$172.23", { size: 66, weight: 700, fill: C.accent }) + T(72, 450, "Item price required; rounded up to the next cent", { size: 24 }) + tile(770, 203, 386, 314, "If grading costs $30 more", ["($85 + $95 + $5) ÷ 0.90", "$205.56 threshold", "Same illustrative selling fee"]) + T(44, 552, "Replace every input with your own evidence. A break-even price is not a promised sale.", { size: 23 }),
  note: "Hypothetical USD example · Not real prices, fees or predicted grades",
});
