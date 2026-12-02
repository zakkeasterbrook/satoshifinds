import { parseBlock } from "./blog-embeds.mjs";

/** Gift cards are a closed catalogue: an unknown identifier must fail publication. */
export function giftProductIds(markdown) {
  return [...String(markdown).matchAll(/^```gift-product\s*\n([\s\S]*?)^```\s*$/gm)]
    .map((match) => parseBlock(match[1]).id || "");
}

export function giftProductProblems(markdown, products, source = "post") {
  const known = new Set(products.map((product) => product.id));
  return giftProductIds(markdown).filter((id) => !known.has(id))
    .map((id) => `${source}: unknown gift-product id "${id}".`);
}

export function giftCatalogueProblems(catalogue, images = []) {
  const failures = [];
  const known = new Set();
  const ledger = new Map(images.map((image) => [image.file, image]));
  const date = (value) => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T12:00:00Z`));
  const https = (value) => { try { return new URL(value).protocol === "https:"; } catch { return false; } };
  if (!date(catalogue.checked)) failures.push("Gift catalogue needs a checked date.");
  for (const product of catalogue.products || []) {
    const name = product.id || "unknown gift";
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name) || known.has(name)) failures.push(`${name}: invalid or duplicate product id.`);
    known.add(name);
    for (const field of ["name", "shortName", "bestFor", "summary", "ebayQuery", "watchFor", "releaseRegion"]) {
      if (typeof product[field] !== "string" || !product[field].trim()) failures.push(`${name}: missing ${field}.`);
    }
    if (!Array.isArray(product.contents) || !product.contents.length || product.contents.some((item) => typeof item !== "string" || !item.trim())) failures.push(`${name}: missing contents.`);
    if (!Number.isInteger(product.packCount) || product.packCount < 0) failures.push(`${name}: invalid pack count.`);
    if (typeof product.readyToPlay !== "boolean") failures.push(`${name}: readyToPlay must be explicit.`);
    if (!date(product.releaseDate)) failures.push(`${name}: invalid release date.`);
    if (!["starter", "packs", "character", "storage"].includes(product.kind)) failures.push(`${name}: unknown kind.`);
    if (!https(product.officialUrl) || !https(product.releaseSource) || !product.sourceUrls?.length || !product.sourceUrls.every(https)) failures.push(`${name}: HTTPS source URLs are required.`);
    if (product.image !== null) {
      const image = ledger.get(product.image);
      if (typeof product.image !== "string" || !product.image.startsWith("/images/blog/") || !image?.caption || !image?.alt) failures.push(`${name}: photo must be local and recorded in the checked image-rights ledger.`);
    }
  }
  return failures;
}
