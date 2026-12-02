/** Transparent single-rate estimate. Every money input uses one currency. */
export function purchaseCost(input) {
  const keys = ["price", "premiumRate", "shipping", "taxRate", "other", "budget"];
  for (const key of keys) {
    if (!Number.isFinite(input[key]) || input[key] < 0 || input[key] > (key.endsWith("Rate") ? 100 : 100000000)) {
      return { error: key.endsWith("Rate") ? "Enter percentages from 0 to 100." : "Enter nonnegative amounts up to 100,000,000." };
    }
  }
  const premium = input.price * input.premiumRate / 100;
  const taxable = input.price + (input.taxPremium ? premium : 0) + (input.taxShipping ? input.shipping : 0);
  const tax = taxable * input.taxRate / 100;
  const total = input.price + premium + input.shipping + tax + input.other;
  const fixed = input.shipping * (1 + (input.taxShipping ? input.taxRate / 100 : 0)) + input.other;
  const multiplier = 1 + input.premiumRate / 100 + input.taxRate / 100 * (1 + (input.taxPremium ? input.premiumRate / 100 : 0));
  const affordable = input.budget >= fixed;
  const maxPrice = affordable ? Math.floor(((input.budget - fixed) / multiplier + 1e-9) * 100) / 100 : null;
  return { premium, taxable, tax, total, overhead: total - input.price, remaining: input.budget - total, maxPrice, affordable };
}
