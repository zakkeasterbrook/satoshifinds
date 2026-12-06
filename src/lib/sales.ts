import salesData from "../../data/notable-sales.json";
import type { NotableSale } from "./notable-sales.mjs";

/** Notable sales already cited in our articles (data/notable-sales.json). */
export function getNotableSales(): NotableSale[] {
  return salesData.sales as NotableSale[];
}
