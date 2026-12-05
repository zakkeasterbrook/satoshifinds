import { ebayLink, ebaySoldLink, withEbayPlacement, type AffiliateLinkResult } from "./affiliates";

export type PsaGiftGrade = 7 | 8 | 9 | 10;

export type VintageGradeOption = {
  grade: PsaGiftGrade;
  label: string;
  listings: AffiliateLinkResult;
  sold: AffiliateLinkResult;
};

export type VintageGiftCard = {
  id: string;
  name: string;
  identity: string;
  reason: string;
  query: string;
  referenceGrade: PsaGiftGrade;
  referencePrices: string;
  referenceDates: string;
  referenceSource: string;
};

// Selected reported sales reproduced from /blog/vintage-pokemon-christmas-gifts.
// These observations belong only to referenceGrade and are never recalculated
// when a visitor chooses a different grade. They are not active listing prices.
export const vintageGiftCards: readonly VintageGiftCard[] = [
  {
    id: "vintage-base-pikachu-58-unlimited",
    name: "Original Base Set Pikachu",
    identity: "1999 English · #58/102 · Yellow Cheeks · Unlimited · nonholo",
    reason: "For a Pikachu fan who would love the original English Base Set artwork.",
    query: "1999 Pokemon Base Set Pikachu 58/102 Yellow Cheeks Unlimited Non Holo English",
    referenceGrade: 8,
    referencePrices: "$38.74–$55",
    referenceDates: "Nov. 16–19, 2026",
    referenceSource: "https://www.psacard.com/cert/62669502/psa",
  },
  {
    id: "vintage-jungle-pikachu-60-first",
    name: "First Edition Jungle Pikachu",
    identity: "1999 English · #60/64 · Jungle · 1st Edition · nonholo",
    reason: "A vintage First Edition for someone who collects Pikachu and its history.",
    query: "1999 Pokemon Jungle Pikachu 60/64 1st Edition Non Holo English",
    referenceGrade: 8,
    referencePrices: "$63.55–$78",
    referenceDates: "Nov. 30, 2026",
    referenceSource: "https://www.psacard.com/cert/95419008",
  },
  {
    id: "vintage-fossil-lapras-10-unlimited",
    name: "Fossil holo Lapras",
    identity: "1999 English · #10/62 · Fossil · Unlimited · holo",
    reason: "A familiar favorite with the shine of an original-era holographic card.",
    query: "1999 Pokemon Fossil Lapras 10/62 Unlimited Holo English",
    referenceGrade: 8,
    referencePrices: "$82–$111.25",
    referenceDates: "Nov. 19–21, 2026",
    referenceSource: "https://www.psacard.com/cert/113976998",
  },
  {
    id: "vintage-base-charizard-4-unlimited",
    name: "Base Set holo Charizard",
    identity: "1999 English · #4/102 · Base Set · Unlimited · holo",
    reason: "A substantial gift for the collector who specifically wants this artwork and printing.",
    query: "1999 Pokemon Base Set Charizard 4/102 Unlimited Holo English",
    referenceGrade: 7,
    referencePrices: "$650–$725",
    referenceDates: "Nov. 20–21, 2026",
    referenceSource: "https://www.psacard.com/cert/24010471",
  },
];

const gradeLabels: Record<PsaGiftGrade, string> = {
  7: "PSA 7 · Near Mint",
  8: "PSA 8 · Near Mint–Mint",
  9: "PSA 9 · Mint",
  10: "PSA 10 · Gem Mint",
};

export function vintageGiftGradeOptions(card: VintageGiftCard, placement: string): VintageGradeOption[] {
  return ([7, 8, 9, 10] as const).map((grade) => {
    const query = `${card.query} PSA ${grade} -proxy -reprint -custom`;
    return {
      grade,
      label: gradeLabels[grade],
      listings: withEbayPlacement(ebayLink(query), `${placement}-${card.id}-psa${grade}-active`),
      sold: withEbayPlacement(ebaySoldLink(query), `${placement}-${card.id}-psa${grade}-sold`),
    };
  });
}

export const vintagePackGift = {
  id: "base1-package-unlimited-charizard-catalog",
  name: "Base Set Unlimited booster pack",
  query: "1999 Pokemon Base Set Unlimited English Charizard artwork sealed booster pack -empty -repack -proxy -reprint",
  guideHref: "/blog/vintage-pokemon-booster-pack-buying-guide",
} as const;
