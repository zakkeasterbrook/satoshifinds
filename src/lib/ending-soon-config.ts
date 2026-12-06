/** What /ending-soon and the article "Live on eBay" blocks select. Change the mix here. */
export const ENDING_SOON_CONFIG = {
  /** Price band (USD current bid) for the main list. */
  minPrice: 30,
  maxPrice: 500,
  /** How many lots /ending-soon shows. */
  limit: 15,
  /** Auctions ending within this many hours. */
  endWithinHours: 48,
  /** Pokémon searches: graded WOTC holos, sealed boxes and ETBs, modern chase cards, Japanese promos. */
  queries: [
    "WOTC Pokemon holo PSA",
    "Pokemon booster box sealed",
    "Pokemon elite trainer box sealed",
    "Pokemon alt art PSA 10",
    "Pokemon special illustration rare PSA 10",
    "Japanese Pokemon promo PSA",
  ],
  /** Article blocks: 3 to 6 lots. */
  articleMin: 3,
  articleLimit: 6,
};

/** Our eBay storefront. Kept exactly as given; no EPN parameters are added. */
export const EBAY_STOREFRONT_URL = "https://ebay.com/inf/satoshifinds";
