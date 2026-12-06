import assert from "node:assert/strict";
import { test } from "node:test";
import {
  classifyBuyBoxQuery,
  classifyPikachuRecord,
  extractProductIdFromLocation,
  extractProductIdFromTcgplayerUrl,
  catalogPrinting,
  detectJsonIndent,
  insertEbayBuyProductId,
  namesMatch,
  numbersMatch,
  pokemontcgCardId,
  productIsClearMatch,
  setMatches,
} from "./map-tcgplayer-ids.mjs";

test("extractProductIdFromLocation reads the first prices.pokemontcg.io hop", () => {
  assert.equal(
    extractProductIdFromLocation("https://tcgplayer.pxf.io/scrydex?u=https://tcgplayer.com/product/42382"),
    "42382",
  );
  assert.equal(extractProductIdFromLocation("https://www.tcgplayer.com/product/246723/pokemon-swsh07-evolving-skies-umbreon-vmax-alternate-art-secret"), "246723");
  assert.equal(extractProductIdFromTcgplayerUrl("https://prices.pokemontcg.io/tcgplayer/227168"), "227168");
  assert.equal(extractProductIdFromTcgplayerUrl("42382"), "42382");
  assert.equal(extractProductIdFromLocation("https://prices.pokemontcg.io/tcgplayer/base1-4"), null);
});

test("pokemontcgCardId uses official set ids (Jungle is base2)", () => {
  assert.equal(pokemontcgCardId("base1", "4/102"), "base1-4");
  assert.equal(pokemontcgCardId("base1", "004"), "base1-4");
  assert.equal(pokemontcgCardId("base2", "60/64"), "base2-60");
  assert.equal(pokemontcgCardId("base5", "83"), "base5-83");
});

test("name, number and set matching reject near-misses", () => {
  assert.equal(namesMatch("Umbreon VMAX", "Umbreon VMAX (Alternate Art Secret)"), true);
  assert.equal(namesMatch("Umbreon VMAX", "Umbreon V"), false);
  assert.equal(numbersMatch("4/102", "004/102"), true);
  assert.equal(numbersMatch("215/203", "214/203"), false);
  assert.equal(setMatches("base1", "Base Set"), true);
  assert.equal(setMatches("base1", "Base Set 2"), false);
  assert.equal(setMatches("base1", "Base Set (Shadowless)"), false);
  assert.equal(setMatches("swsh7", "SWSH07: Evolving Skies"), true);
});

test("productIsClearMatch accepts the primary product and rejects errors and wrong printings", () => {
  const charizard = { name: "Charizard", number: "4/102", setId: "base1", variant: "unlimited" };
  const ok = {
    name: "Charizard",
    groupName: "Base Set",
    extendedData: [{ name: "Number", value: "004/102" }],
  };
  const shadowless = { ...ok, name: "Charizard", groupName: "Base Set (Shadowless)" };
  const typo = { ...ok, name: "Charizard (Black Dot Error)" };
  assert.equal(productIsClearMatch(charizard, ok), true);
  assert.equal(productIsClearMatch(charizard, shadowless), false);
  assert.equal(productIsClearMatch(charizard, typo), false);
  assert.equal(productIsClearMatch({ ...charizard, variant: "1st-edition" }, ok), false);
});

test("classifyBuyBoxQuery maps clean Pokémon cards and leaves the rest on search", () => {
  const moonbreon = classifyBuyBoxQuery("Umbreon VMAX 215/203");
  assert.equal(moonbreon.action, "map");
  assert.equal(moonbreon.pokemontcgId, "swsh7-215");
  const charizard = classifyBuyBoxQuery("Base Set Charizard 4/102");
  assert.equal(charizard.action, "map");
  assert.equal(charizard.pokemontcgId, "base1-4");
  assert.equal(classifyBuyBoxQuery("Prismatic Evolutions Elite Trainer Box").action, "search");
  assert.equal(classifyBuyBoxQuery("1977 Topps Star Wars Luke Skywalker 1").action, "search");
  assert.equal(classifyBuyBoxQuery("Fortnite 2017 sealed PS4 disc").action, "search");
  assert.equal(classifyBuyBoxQuery("One Piece Luffy Official Event Top Prize 119").action, "search");
});

test("classifyPikachuRecord only maps clearly unlimited English set cards", () => {
  const unlimited = classifyPikachuRecord({
    id: "P067",
    title: "Jungle · Unlimited 60/64",
    language: "EN",
    kind: "TCG set",
    note: "Later stock",
    variants: ["Unlimited"],
  });
  assert.equal(unlimited.action, "map");
  assert.equal(unlimited.pokemontcgId, "base2-60");
  const first = classifyPikachuRecord({
    id: "P066",
    title: "Jungle · 1st Edition 60/64",
    language: "EN",
    kind: "TCG set",
    note: "1st Edition",
    variants: ["1st Edition"],
  });
  assert.equal(first.action, "search");
  const japanese = classifyPikachuRecord({
    id: "P001",
    title: "Bandai Chip Shooter #25",
    language: "JP",
    kind: "Non-TCG",
    note: "",
    variants: [],
  });
  assert.equal(japanese.action, "search");
});

test("insertEbayBuyProductId adds a quoted numeric id under ebayBuy", () => {
  const input = `---\ntitle: Test\nebayBuy:\n  raw: "Umbreon VMAX 215/203"\n  graded: "Umbreon VMAX 215/203 PSA"\nauthor: Satoshi\n---\n\nHello.\n`;
  const once = insertEbayBuyProductId(input, "246723");
  assert.match(once, /ebayBuy:\n  raw: "Umbreon VMAX 215\/203"\n  graded: "Umbreon VMAX 215\/203 PSA"\n  tcgplayerProductId: "246723"\n/);
  const twice = insertEbayBuyProductId(once, "246723");
  assert.equal((twice.match(/tcgplayerProductId/g) || []).length, 1);
});

test("namesMatch accepts Impostor/Imposter and trainer-prefixed names", () => {
  assert.equal(namesMatch("Impostor Professor Oak", "Imposter Professor Oak"), true);
  assert.equal(namesMatch("Pikachu", "Lt. Surge's Pikachu"), true);
  assert.equal(namesMatch("Charizard", "Dark Charizard"), false);
});

test("classifyPikachuRecord ignores 1st and years when reading a printed number", () => {
  const siblings = [
    { id: "P056", title: "Base · 1st / RED cheeks", language: "EN", kind: "TCG set", note: "", variants: ["1st Edition red cheeks"] },
    { id: "P061", title: "Base · UNLIMITED / yellow", language: "EN", kind: "TCG set", note: "Stocks: semi-glossy, matte, and matte with glossier borders.", variants: ["Unlimited yellow cheeks"] },
    { id: "P099", title: "Base · 1999–2000 copyright", language: "EN", kind: "TCG set", note: "", variants: ["Unlimited"] },
    { id: "P108", title: "Neo Genesis · 1st 70/111", language: "EN", kind: "TCG set", note: "1st Edition", variants: ["1st Edition"] },
    { id: "P109", title: "Neo Genesis · Unlimited", language: "EN", kind: "TCG set", note: "Unlimited print start may extend into 2001; in-2000 issue unproven.", variants: ["Unlimited"] },
  ];
  const unlimitedBase = classifyPikachuRecord(siblings[1], siblings);
  assert.equal(unlimitedBase.action, "map");
  assert.equal(unlimitedBase.pokemontcgId, "base1-58");
  const unlimitedNeo = classifyPikachuRecord(siblings[4], siblings);
  assert.equal(unlimitedNeo.action, "map");
  assert.equal(unlimitedNeo.pokemontcgId, "neo1-70");
});


test("catalogPrinting reads the TCGplayer product variant or vintage Unlimited default", () => {
  assert.equal(catalogPrinting({ name: "Charizard", groupName: "Base Set" }, "base1"), "Unlimited");
  assert.equal(catalogPrinting({ name: "Charizard", groupName: "Base Set (Shadowless)" }, "base1"), "Shadowless");
  assert.equal(catalogPrinting({ name: "Charizard (1st Edition)", groupName: "Base Set" }, "base1"), "1st Edition");
  assert.equal(
    catalogPrinting({ name: "Umbreon VMAX (Alternate Art Secret)", groupName: "Evolving Skies" }, "swsh7"),
    "Alternate Art Secret",
  );
  assert.equal(catalogPrinting({ name: "Pikachu", groupName: "Scarlet & Violet" }, "sv1"), null);
  assert.equal(
    catalogPrinting({ name: "Digger (Rocket's Secret Machine)", groupName: "Team Rocket" }, "base5"),
    "Unlimited",
  );
  assert.equal(
    catalogPrinting({ name: "Nightly Garbage Run (Rocket's Secret Machine)", groupName: "Team Rocket" }, "base5"),
    "Unlimited",
  );
});

test("insertEbayBuyProductId writes tcgplayerPrinting next to the product id", () => {
  const input = `---\ntitle: x\nebayBuy:\n  raw: "Base Set Charizard 4/102"\n  graded: "Base Set Charizard PSA"\n---\nbody\n`;
  const once = insertEbayBuyProductId(input, "42382", "Unlimited");
  assert.match(once, /tcgplayerProductId: "42382"\n  tcgplayerPrinting: "Unlimited"\n/);
  const twice = insertEbayBuyProductId(once, "42382", "Unlimited");
  assert.equal((twice.match(/tcgplayerPrinting/g) || []).length, 1);
});

test("detectJsonIndent uses the JSON.stringify step, not the first key's absolute spaces", () => {
  const arrayFile = `[\n  {\n    "number": 1,\n    "name": "Alakazam"\n  }\n]\n`;
  const objectFile = `{\n "schemaVersion": 1,\n "cards": [\n  {\n   "id": "x"\n  }\n ]\n}\n`;
  assert.equal(detectJsonIndent(arrayFile), 2);
  assert.equal(detectJsonIndent(objectFile), 1);
});
