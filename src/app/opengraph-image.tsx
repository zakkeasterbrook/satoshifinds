import { loadLedger, pageShareSpec, SHARE_SIZE } from "../lib/share-card.mjs";
import { renderShareCard } from "../lib/share-card-render";

// Site-wide fallback share card (any page without its own). Same dark template as the /share routes.
export const alt = "Satoshi Finds: Rare finds. Real history.";
export const size = SHARE_SIZE;
export const contentType = "image/jpeg";

export default async function Image() {
  return renderShareCard(pageShareSpec("home", { ledger: loadLedger() }) as never);
}
