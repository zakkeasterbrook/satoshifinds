import cards from "../../../../../data/base-set/cards.json";
import fieldGuide from "../../../../../data/base-set/collector-field-guide.json";
import { ebayLink, ebaySoldLink, withEbayPlacement } from "../../../../lib/affiliates";
import { buildBuyingDeskQuery } from "../../../../lib/base-set-buying-desk.mjs";
import { siteOrigin } from "../../../../lib/site";

/** Public search destinations, generated at build time; this route never retrieves inventory. */
export const dynamic = "force-static";

function marketplaceSearches(query: string, placement: string) {
  const buy = withEbayPlacement(ebayLink(query), `${placement}-active`);
  const sold = withEbayPlacement(ebaySoldLink(query), `${placement}-sold`);
  return {
    query,
    notOffer: true,
    sellerMarketplace: "eBay",
    purchaseOnMarketplace: true,
    liveInventoryChecked: false,
    buy: { href: buy.href, rel: buy.rel, affiliate: buy.affiliate },
    sold: { href: sold.href, rel: sold.rel, affiliate: sold.affiliate },
  };
}

export function GET() {
  const origin = siteOrigin();
  const canonical = new URL("/blog/english-1st-edition-base-set", origin).href;
  return Response.json({
    schemaVersion: "1.0.0",
    title: "English first-edition Base Set — marketplace search directory",
    canonicalUrl: canonical,
    sourceDate: fieldGuide.reviewedAt,
    sourceDateMeaning: "Review date of the underlying catalog and collecting guidance, not a date on which marketplace inventory was checked.",
    referenceDataUrl: new URL("/data/base-set/english-first-edition.json", origin).href,
    buyingGuideUrl: `${canonical}#base-set-buying-desk`,
    notOffer: true,
    sellerMarketplace: "eBay",
    purchaseOnMarketplace: true,
    liveInventoryChecked: false,
    interpretation: "These are marketplace keyword searches, not verified individual offers. Results may contain other printings, replicas or mismatched objects. The seller's current listing determines the item, availability and transaction terms. Public sold searches may conceal an accepted Best Offer amount.",
    affiliateDisclosure: {
      text: "Satoshi Finds may earn a commission from qualifying purchases through affiliate links. Each link states whether affiliate tracking is enabled. Purchases are completed on eBay under the seller's and marketplace's terms.",
      url: new URL("/affiliate-disclosure", origin).href,
    },
    cards: cards.map((card) => {
      const number = String(card.number).padStart(3, "0");
      // Identical identity and Machamp qualification to the museum card catalog.
      const query = `Pokemon 1999 Base Set 1st Edition ${card.name} ${card.number}/102 English${card.number === 8 ? " Shadowless" : ""}`;
      return {
        id: `pokemon-base1-en-first-${number}`,
        number: card.number,
        name: card.name,
        printedNumber: `${card.number}/102`,
        printing: `English 1999 Base Set 1st Edition${card.number === 8 ? " — shadowless Machamp" : ""}`,
        recordUrl: `${canonical}#base-set-card-${number}`,
        marketplaceSearches: marketplaceSearches(query, `base-set-reference-card-${number}`),
      };
    }),
    buyingPaths: fieldGuide.buyingPaths.map((path) => ({
      id: path.id,
      title: path.title,
      recordUrl: `${canonical}#base-set-buying-desk`,
      sourceUrls: path.sourceUrls,
      marketplaceSearches: marketplaceSearches(buildBuyingDeskQuery(path), `base-set-reference-${path.id}`),
    })),
  }, {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}
