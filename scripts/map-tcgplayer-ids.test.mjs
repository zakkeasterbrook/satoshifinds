import assert from "node:assert/strict";
import { test } from "node:test";
import {
  classifyBuyBoxQuery,
  classifyPikachuRecord,
  extractProductIdFromLocation,
  extractProductIdFromTcgplayerUrl,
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
