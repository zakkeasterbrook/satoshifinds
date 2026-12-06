import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  entryProblems,
  auctionCreditedCountProblems,
  auctionCreditFor,
  AUCTION_CREDITED_BASIS,
  AUCTION_CREDITED_PER_POST,
  OFFICIAL_CARD_CREDIT,
  OFFICIAL_CARD_BASIS,
  COLLECTOR_SUBMISSION_GRANT_PLATFORMS,
  OFFICIAL_PRODUCT_CREDIT,
  OFFICIAL_PRODUCT_BASIS,
  frontmatterProduct,
  officialProductPageProblems,
  officialProductUseProblems,
} from "../src/lib/image-ledger.mjs";

const common = {
  file: "/images/blog/base-set-charizard-price-guide/goldin-psa-10-charizard.jpg",
  post: "base-set-charizard-price-guide",
  title: "1999 Pokémon Base Set 1st Edition Charizard PSA 10, Goldin lot",
  author: "Goldin",
  license: "Auction-house sale photo, credited under CEO case-by-case rule",
  checked: "2026-12-06",
  sha256: "a".repeat(64),
  alt: "PSA 10 1st Edition Base Set Charizard in a Goldin auction slab photo",
};

const validAuction = {
  ...common,
  kind: "auction-credited",
  house: "Goldin",
  lot_url: "https://goldin.co/item/1999-pokemon-base-set-1st-edition-holo-4-charizard-psa-gem-mt-1078q4a",
  credit: "Photo: Goldin",
  caption: "Photo: Goldin",
  rights_log_id: "O-20261205-02",
  basis: AUCTION_CREDITED_BASIS,
};

const validOfficial = {
  file: "https://images.pokemontcg.io/base1/4_hires.png",
  kind: "official-card-image",
  post: "base-set-charizard-price-guide",
  title: "Charizard",
  author: "The Pokémon Company / Nintendo",
  license: "© The Pokémon Company / Nintendo",
  checked: "2026-12-06",
  caption: OFFICIAL_CARD_CREDIT,
  alt: "Charizard, Base Set 4/102, official card image",
  src: "https://images.pokemontcg.io/base1/4_hires.png",
  card: "Charizard · Base Set 4/102",
  credit: OFFICIAL_CARD_CREDIT,
  basis: OFFICIAL_CARD_BASIS,
};

test("valid auction-credited entry is accepted", () => {
  assert.deepEqual(entryProblems(validAuction), []);
});

test("auction-credited rejects missing required fields", () => {
  const problems = entryProblems({
    ...validAuction,
    house: "",
    lot_url: "",
    credit: "",
    rights_log_id: "",
    basis: "",
  });
  for (const field of ["house", "lot_url", "credit", "rights_log_id", "basis"]) {
    assert.ok(problems.some((p) => p.includes(`"${field}" is empty`)), `expected empty ${field}, got: ${problems.join(" | ")}`);
  }
});

test("auction-credited rejects a credit that does not match Photo: <House>", () => {
  const problems = entryProblems({ ...validAuction, credit: "Photo: Heritage" });
  assert.ok(problems.some((p) => p.includes("credit must be exactly") && p.includes("Photo: Goldin")), problems.join(" | "));
});

test("a third auction-credited photo on the same post is rejected", () => {
  const photos = [
    { ...validAuction, file: "/images/blog/sample/one.jpg" },
    { ...validAuction, file: "/images/blog/sample/two.jpg" },
    { ...validAuction, file: "/images/blog/sample/three.jpg" },
  ];
  const problems = auctionCreditedCountProblems(photos);
  assert.equal(AUCTION_CREDITED_PER_POST, 2);
  assert.ok(problems.some((p) => p.includes("base-set-charizard-price-guide") && p.includes("3") && p.includes("at most 2")), problems.join(" | "));
  assert.deepEqual(auctionCreditedCountProblems(photos.slice(0, 2)), []);
});

test("third-party Goldin source is still rejected and points to auction-credited", () => {
  const problems = entryProblems({
    ...common,
    kind: "third-party",
    source_url: "https://goldin.co/item/1999-pokemon-base-set-1st-edition-holo-4-charizard-psa-gem-mt-1078q4a",
    license_url: "https://creativecommons.org/licenses/by/4.0/",
    license: "CC BY 4.0",
    caption: "A sale photo by Goldin, CC BY 4.0.",
  });
  assert.ok(problems.some((p) => /goldin/i.test(p) && p.includes("auction-credited")), problems.join(" | "));
  assert.ok(problems.every((p) => !p.includes("unknown kind")), problems.join(" | "));
});

test("valid official-card-image entry is accepted without a local file hash", () => {
  assert.deepEqual(entryProblems(validOfficial), []);
});

test("official-card-image rejects missing required fields", () => {
  const problems = entryProblems({
    ...validOfficial,
    src: "",
    card: "",
    credit: "",
    basis: "",
  });
  for (const field of ["src", "card", "credit", "basis"]) {
    assert.ok(problems.some((p) => p.includes(`"${field}" is empty`)), `expected empty ${field}, got: ${problems.join(" | ")}`);
  }
});

test("official-card-image rejects a credit mismatch and a non-pokemontcg src", () => {
  const credit = entryProblems({ ...validOfficial, credit: "Official Pokemon card" });
  assert.ok(credit.some((p) => p.includes("credit must be exactly") && p.includes(OFFICIAL_CARD_CREDIT)), credit.join(" | "));
  const src = entryProblems({ ...validOfficial, src: "https://example.com/base1/4.png" });
  assert.ok(src.some((p) => p.includes("src must be") && p.includes("images.pokemontcg.io")), src.join(" | "));
});

test("auctionCreditFor builds the required Photo: <House> credit", () => {
  assert.equal(auctionCreditFor("Heritage"), "Photo: Heritage");
});

const validSubmission = {
  file: "/images/blog/base-set-charizard-price-guide/collector-charizard-front.jpg",
  kind: "collector-submission",
  post: "base-set-charizard-price-guide",
  title: "Collector-submitted 1st Edition Charizard, front",
  author: "Ada Collector",
  license: "Collector submission, licensed per /submit/terms",
  checked: "2026-12-06",
  sha256: "b".repeat(64),
  alt: "Front of a collector-submitted 1st Edition Base Set Charizard",
  credit: "Photo: Ada Collector",
  caption: "Photo: Ada Collector",
  webdev_ref: "collectorSubmitExampl1",
  consent_version: "2026-12-05",
  grants: { site: true, x: true, instagram: false, facebook: false },
};

test("valid collector-submission entry is accepted", () => {
  assert.equal(validSubmission.webdev_ref.length, 22);
  assert.deepEqual(COLLECTOR_SUBMISSION_GRANT_PLATFORMS, ["site", "x", "instagram", "facebook"]);
  assert.deepEqual(entryProblems(validSubmission), []);
});

test("collector-submission rejects missing webdev_ref, consent_version, and grants", () => {
  const problems = entryProblems({
    ...validSubmission,
    webdev_ref: "",
    consent_version: "",
    grants: undefined,
  });
  assert.ok(problems.some((p) => p.includes('"webdev_ref" is empty')), problems.join(" | "));
  assert.ok(problems.some((p) => p.includes('"consent_version" is empty')), problems.join(" | "));
  assert.ok(problems.some((p) => p.includes('"grants" is empty')), problems.join(" | "));
});

test("collector-submission fails a site use when grants.site is false", () => {
  const problems = entryProblems({
    ...validSubmission,
    grants: { site: false, x: true, instagram: true, facebook: true },
  });
  assert.ok(problems.some((p) => p.includes("grants.site") && p.includes("false")), problems.join(" | "));
});

const fixture = (name) => readFileSync(join(dirname(fileURLToPath(import.meta.url)), "fixtures/official-product-render", name), "utf8");

const validProductRender = {
  file: "/images/blog/prismatic-evolutions-elite-trainer-box/etb-official.png",
  kind: "official-product-render",
  post: "prismatic-evolutions-elite-trainer-box",
  title: "Prismatic Evolutions Elite Trainer Box",
  author: "The Pokémon Company",
  license: "Official product image, The Pokémon Company",
  checked: "2026-12-06",
  sha256: "c".repeat(64),
  alt: "Official render of the Prismatic Evolutions Elite Trainer Box",
  credit: OFFICIAL_PRODUCT_CREDIT,
  caption: OFFICIAL_PRODUCT_CREDIT,
  product: "Prismatic Evolutions Elite Trainer Box",
  rights_log_id: "O-20261206-01",
  basis: OFFICIAL_PRODUCT_BASIS,
  changes: "none",
};

test("valid official-product-render entry is accepted on its product page", () => {
  assert.deepEqual(entryProblems(validProductRender), []);
  const page = fixture("prismatic-evolutions-elite-trainer-box.md");
  assert.equal(frontmatterProduct(page), "Prismatic Evolutions Elite Trainer Box");
  assert.deepEqual(officialProductPageProblems(validProductRender, page), []);
  assert.deepEqual(officialProductUseProblems(validProductRender, "prismatic-evolutions-elite-trainer-box.md"), []);
});

test("official-product-render rejects missing fields, a credit mismatch, and a wrong basis", () => {
  const missing = entryProblems({
    ...validProductRender,
    product: "",
    credit: "",
    basis: "",
    rights_log_id: "",
    changes: "",
  });
  for (const field of ["product", "credit", "basis", "rights_log_id", "changes"]) {
    assert.ok(missing.some((p) => p.includes(`"${field}" is empty`)), `expected empty ${field}, got: ${missing.join(" | ")}`);
  }
  const credit = entryProblems({ ...validProductRender, credit: "Photo: The Pokémon Company" });
  assert.ok(credit.some((p) => p.includes("credit must be exactly") && p.includes(OFFICIAL_PRODUCT_CREDIT)), credit.join(" | "));
  const basis = entryProblems({ ...validProductRender, basis: "CEO case-by-case 2026-12-05" });
  assert.ok(basis.some((p) => p.includes("basis must be exactly") && p.includes(OFFICIAL_PRODUCT_BASIS)), basis.join(" | "));
  const changes = entryProblems({ ...validProductRender, changes: "cropped" });
  assert.ok(changes.some((p) => p.includes("used unmodified") && p.includes("none")), changes.join(" | "));
});

test("official-product-render is rejected when the post is not that product's page", () => {
  const missingPost = officialProductPageProblems(validProductRender, null);
  assert.ok(missingPost.some((p) => p.includes("was not found") && p.includes("prismatic-evolutions-elite-trainer-box")), missingPost.join(" | "));
  const other = officialProductPageProblems(validProductRender, fixture("other-post.md"));
  assert.ok(other.some((p) => p.includes("does not match") && p.includes("Scarlet & Violet Booster Bundle")), other.join(" | "));
  const wrongUse = officialProductUseProblems(validProductRender, "base-set-charizard-price-guide.md");
  assert.ok(wrongUse.some((p) => p.includes("may only appear on post") && p.includes("base-set-charizard-price-guide")), wrongUse.join(" | "));
});
