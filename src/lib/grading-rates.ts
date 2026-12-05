export const gradingRatesChecked = "2026-12-04";

export type Grader = "PSA" | "TAG" | "CGC" | "Beckett";
export type Tier = {
  name: string;
  fee: number;
  days: string;
  limit?: number;
  minimum?: number;
  monthlyMaximum?: number;
  club?: boolean;
  soldOut?: boolean;
  pricing?: "psa-premium" | "cgc-unlimited";
};

export const graders: Grader[] = ["PSA", "TAG", "CGC", "Beckett"];

export const rateSheets: Record<Grader, { url: string; valueHeading: string; tiers: Tier[] }> = {
  PSA: {
    url: "https://www.psacard.com/services/tradingcardgrading",
    valueHeading: "Max insured value",
    tiers: [
      { name: "Bulk", fee: 31.99, days: "90–110", limit: 500, minimum: 15, monthlyMaximum: 50, club: true },
      { name: "Value", fee: 39.99, days: "75–85", limit: 500 },
      { name: "Standard", fee: 59.99, days: "60–70", limit: 1000 },
      { name: "Priority", fee: 79.99, days: "40–50", limit: 1500 },
      { name: "Express", fee: 199, days: "20–30", limit: 2500 },
      { name: "Super Express", fee: 349, days: "10–15", limit: 5000 },
      { name: "Premier", fee: 599, days: "7–10", limit: 10000 },
      { name: "Premium 1", fee: 999, days: "7–10", limit: 25000 },
      { name: "Premium 2", fee: 1999, days: "7–10", limit: 50000 },
      { name: "Premium 3", fee: 2999, days: "7–10", limit: 100000 },
      { name: "Premium 5", fee: 4999, days: "7–10", limit: 250000 },
      { name: "Premium 10", fee: 9999, days: "7–10", pricing: "psa-premium" },
    ],
  },
  TAG: {
    url: "https://taggrading.com/pages/pricing",
    valueHeading: "Protection per card",
    tiers: [
      { name: "Value", fee: 29.95, days: "90", limit: 250, minimum: 10 },
      { name: "Base", fee: 39.95, days: "60", limit: 500, minimum: 5 },
      { name: "Standard", fee: 59.95, days: "45", limit: 1000 },
      { name: "Priority", fee: 79.95, days: "30", limit: 1500 },
      { name: "Express", fee: 149.95, days: "10", limit: 2500 },
      { name: "Premier", fee: 299.95, days: "3–5", limit: 5000 },
      { name: "Premier with $10,000 protection", fee: 449.90, days: "3–5", limit: 10000 },
    ],
  },
  CGC: {
    url: "https://www.cgccards.com/submit/services-fees/cgc-grading/",
    valueHeading: "Max value per card",
    tiers: [
      { name: "Bulk", fee: 17, days: "150", limit: 500, minimum: 25 },
      { name: "Economy", fee: 20, days: "90", limit: 1000 },
      { name: "Standard", fee: 55, days: "10", limit: 3000 },
      { name: "Express", fee: 100, days: "5", limit: 10000 },
      { name: "WalkThrough", fee: 300, days: "2", limit: 100000 },
      { name: "Unlimited Value", fee: 300, days: "2", pricing: "cgc-unlimited" },
    ],
  },
  Beckett: {
    url: "https://beckett.com/grading",
    valueHeading: "Value / protection",
    tiers: [
      { name: "Base without subgrades", fee: 14.95, days: "120+", soldOut: true },
      { name: "Base with subgrades", fee: 17.95, days: "120+", soldOut: true },
      { name: "Standard", fee: 34.95, days: "45", soldOut: true },
      { name: "Express", fee: 79.95, days: "15" },
      { name: "Priority", fee: 124.95, days: "5", soldOut: true },
    ],
  },
};

export const money = (value: number) => value.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: Number.isInteger(value) ? 0 : 2 });

export type GradingInputs = {
  count: number;
  value: number;
  psaClub: boolean;
  cgcDiscount: number;
  maxDays: number;
};

export function quoteGrader(grader: Grader, inputs: GradingInputs) {
  const { count, value, psaClub, cgcDiscount, maxDays } = inputs;
  const offers = [];
  for (const tier of rateSheets[grader].tiers) {
    if (tier.soldOut || count < (tier.minimum ?? 1) || (tier.club && !psaClub)) continue;
    if (tier.monthlyMaximum && count > tier.monthlyMaximum) continue;
    if (tier.limit !== undefined && value > tier.limit) continue;
    if (tier.pricing === "psa-premium" && value <= 250000) continue;
    const upperDays = Number(tier.days.split("–").at(-1));
    if (maxDays && (!Number.isFinite(upperDays) || upperDays > maxDays)) continue;
    let price = tier.fee;
    if (tier.pricing === "psa-premium") price += 399 * Math.max(0, Math.ceil((value - 350000) / 10000));
    if (tier.pricing === "cgc-unlimited") price += value * 0.01;
    if (grader === "CGC") price *= 1 - cgcDiscount / 100;
    const centsPerCard = Math.round((price + Number.EPSILON) * 100);
    offers.push({ tier, perCard: centsPerCard / 100, total: centsPerCard * count / 100 });
  }
  return offers.sort((a, b) => a.total - b.total)[0];
}
