/**
 * Editorial recommendations, separate from Amazon's live catalog.
 * Keep destination identity and recommendation copy grounded in the sources.
 * Prices, inventory and Amazon images require an authorized current feed.
 */
export type ShoppingPick = {
  id: string;
  name: string;
  bestFor: string;
  reason: string;
  consideration: string;
  amazonUrl: string;
  amazonLinkType: "product" | "search";
  ebayQuery?: string;
  image?: {
    src: string;
    alt: string;
    fit?: "contain" | "cover";
    credit: string;
    creditUrl: string;
    license?: string;
    licenseUrl?: string;
  };
  guideHref: string;
  guideLabel?: string;
  sourceUrls: readonly string[];
};

const picks: readonly ShoppingPick[] = [
  {
    id: "my-first-battle",
    name: "Pokémon TCG: My First Battle",
    bestFor: "A first game together",
    reason: "Small decks and simplified rules give a new player a manageable introduction to Pokémon cards.",
    consideration: "Choose the Pokémon pair they like. This simplified game is different from a full-size TCG deck.",
    amazonUrl: "https://www.amazon.com/s?k=Pokemon+TCG+My+First+Battle",
    amazonLinkType: "search",
    ebayQuery: "Pokemon TCG My First Battle sealed",
    guideHref: "/blog/pokemon-gifts-for-kids-2026#buying-for-a-beginner-choose-a-game-they-can-actually-start",
    guideLabel: "Compare gifts for new players",
    sourceUrls: ["https://tcg.pokemon.com/en-us/my-first-battle/"],
  },
  {
    id: "battle-academy",
    name: "Pokémon TCG Battle Academy (2024)",
    bestFor: "Learning to play",
    reason: "Ready-to-play decks and guided lessons make this a useful starting point for a child and an adult to learn together.",
    consideration: "Match the 2024 edition with Armarouge, Pikachu and Darkrai. Check the language and age guidance on the exact package.",
    amazonUrl: "https://www.amazon.com/s?k=Pokemon+TCG+Battle+Academy+2024",
    amazonLinkType: "search",
    ebayQuery: "Pokemon TCG Battle Academy 2024 sealed",
    guideHref: "/blog/pokemon-gifts-for-kids-2026#buying-for-a-beginner-choose-a-game-they-can-actually-start",
    guideLabel: "Read the beginner comparison",
    sourceUrls: ["https://www.pokemon.com/us/pokemon-tcg/product-gallery/pokemon-trading-card-game-battle-academy-2024", "https://parents.pokemon.com/en-us/trading-card-game/"],
  },
  {
    id: "30th-mini-tin",
    name: "Pokémon TCG: 30th Celebration Mini Tin",
    bestFor: "A small gift for a pack opener",
    reason: "Two packs and a collectible tin make a compact present. Check whether you can choose the artwork or receive an assorted design.",
    consideration: "Check whether the offer lets you choose the tin artwork.",
    amazonUrl: "https://www.amazon.com/dp/B0H7F8BHC3",
    amazonLinkType: "product",
    ebayQuery: "Pokemon \"30th Celebration\" \"Mini Tin\" sealed English -empty",
    guideHref: "/blog/pokemon-30th-celebration-gift-guide-2026#mini-tin-a-compact-gift-with-collectible-packaging",
    sourceUrls: ["https://www.pokemon.com/us/pokemon-tcg/product-gallery/30th-celebration-mini-tin", "https://www.amazon.com/dp/B0H7F8BHC3"],
  },
  {
    id: "30th-booster-bundle",
    name: "Pokémon TCG: 30th Celebration Booster Bundle",
    bestFor: "Someone who mainly wants packs",
    reason: "Six packs in a compact box suit a collector who already has sleeves and storage. Compare the total delivered price per pack.",
    consideration: "Check that the offer is for one sealed six-pack bundle.",
    amazonUrl: "https://www.amazon.com/dp/B0H783FY5Z",
    amazonLinkType: "product",
    ebayQuery: "Pokemon \"30th Celebration\" \"Booster Bundle\" sealed English -empty",
    guideHref: "/blog/pokemon-30th-celebration-gift-guide-2026#booster-bundle-start-here-if-packs-are-the-priority",
    sourceUrls: ["https://www.pokemon.com/us/pokemon-tcg/product-gallery/30th-celebration-booster-bundle", "https://www.amazon.com/dp/B0H783FY5Z"],
  },
  {
    id: "anniversary-binder",
    name: "Pokémon 30th Celebration Binder Collection",
    bestFor: "Opening packs and organizing cards",
    reason: "A 9-pocket binder and five booster packs combine something to open with somewhere to start a collection.",
    consideration: "Official US launch: December 4, 2026 (pokemon.com, checked December 4). Confirm the sealed contents, preorder status and delivery estimate.",
    amazonUrl: "https://www.amazon.com/dp/B0H7818YHY",
    amazonLinkType: "product",
    ebayQuery: "Pokemon 30th Celebration Binder Collection sealed",
    guideHref: "/blog/pokemon-gifts-for-kids-2026#30th-celebration-binder-collection-check-stock-and-dispatch",
    guideLabel: "See what is in the collection",
    sourceUrls: ["https://www.pokemon.com/us/pokemon-tcg/product-gallery/30th-celebration-binder-collection", "https://www.target.com/p/-/A-1010892074", "https://us.amazon.com/Pok%C3%A9mon-TCG-Celebration-Binder-Collection/dp/B0H7818YHY"],
  },
  {
    id: "eclipse-binder",
    name: "Ultra PRO ECLIPSE 9-Pocket PRO-BINDER",
    bestFor: "Organizing a growing collection",
    reason: "A complete album keeps standard cards together without choosing a separate ring binder and loose pages.",
    consideration: "Choose compatible sleeves and check the colour and capacity. Standard card pockets do not hold graded slabs.",
    amazonUrl: "https://www.amazon.com/s?k=Ultra+PRO+ECLIPSE+9+Pocket+PRO+Binder",
    amazonLinkType: "search",
    ebayQuery: "Ultra PRO ECLIPSE 9 Pocket PRO Binder",
    guideHref: "/blog/best-binders-for-vintage-pokemon-cards#binders",
    guideLabel: "Compare binder formats",
    sourceUrls: ["https://ultrapro.com/products/eclipse-9-pocket-pro-binder-jet-black"],
  },
  {
    id: "bcw-z-folio",
    name: "BCW Z-Folio 9-Pocket LX Album",
    bestFor: "A zippered card album",
    reason: "A binder with its own pages and zipper is an option for collectors who want their cards in a closed album.",
    consideration: "Confirm the standard-card edition. Z-Folio albums for top loaders are a different format.",
    amazonUrl: "https://www.amazon.com/s?k=BCW+Z-Folio+9-Pocket+LX+Album+standard+cards",
    amazonLinkType: "search",
    ebayQuery: "BCW Z Folio 9 Pocket LX Album standard cards",
    guideHref: "/blog/best-binders-for-vintage-pokemon-cards#binders",
    guideLabel: "Read the album comparison",
    sourceUrls: ["https://www.bcwsupplies.com/trading-card/albums-pages"],
  },
  {
    id: "bcw-sleeves",
    name: "BCW Standard Card Sleeves",
    bestFor: "Everyday card protection",
    reason: "A soft sleeve protects the card's surface before it goes into a compatible rigid holder or storage box.",
    consideration: "Check the dimensions and pack count. Match the sleeve to the next holder or binder pocket.",
    amazonUrl: "https://www.amazon.com/s?k=BCW+Standard+Card+Sleeves+100ct",
    amazonLinkType: "search",
    ebayQuery: "BCW Standard Card Sleeves 100 count",
    guideHref: "/blog/best-card-sleeves-and-top-loaders-for-pokemon-cards#layer-one-soft-sleeves-penny-sleeves",
    guideLabel: "Check sleeve materials and fit",
    sourceUrls: ["https://www.bcwsupplies.com/card-sleeves"],
  },
  {
    id: "ultra-pro-penny",
    name: "Ultra PRO PENNY SLEEVES · 100 count",
    bestFor: "Sleeving standard cards",
    reason: "An inexpensive type of soft sleeve to pair with suitable top loaders or a card-storage box.",
    consideration: "Ultra PRO says this sleeve format does not fit 9-pocket binder pages. Check your storage setup first.",
    amazonUrl: "https://www.amazon.com/s?k=Ultra+PRO+PENNY+SLEEVES+100ct",
    amazonLinkType: "search",
    ebayQuery: "Ultra PRO Penny Sleeves 81126 100 count",
    guideHref: "/blog/best-card-sleeves-and-top-loaders-for-pokemon-cards#layer-one-soft-sleeves-penny-sleeves",
    guideLabel: "Choose the right sleeve",
    sourceUrls: ["https://ultrapro.com/products/100ct-penny-sleeves-2-5-x-3-5-soft-trading-card-protectors"],
  },
  {
    id: "ultra-pro-toploaders",
    name: "Ultra PRO Regular 3 × 4-inch TOPLOADERS · 25 count",
    bestFor: "Supporting a sleeved card",
    reason: "A rigid outer holder adds support around a standard card that is already inside a suitable soft sleeve.",
    consideration: "Look for the 25-count, regular 35pt version. Thicker cards need a holder with the correct capacity.",
    amazonUrl: "https://www.amazon.com/dp/B000Q5ZMM0",
    amazonLinkType: "product",
    ebayQuery: "Ultra PRO 81222 Regular Toploaders 25 count 35pt",
    guideHref: "/blog/best-card-sleeves-and-top-loaders-for-pokemon-cards#layer-two-top-loaders",
    guideLabel: "Compare top loaders and sleeves",
    sourceUrls: ["https://ultrapro.com/products/3-inch-x-4-inch-clear-regular-toploaders-25ct-for-standard-size-cards"],
  },
  {
    id: "one-touch-x",
    name: "Ultra PRO ONE-TOUCH X for Sleeved Cards",
    bestFor: "Displaying a sleeved raw card",
    reason: "The X version provides room for a compatible sleeve inside a magnetic holder for a standard card.",
    consideration: "Check the sleeve and thickness limits. This holds a raw card, not a card already in a grading slab.",
    amazonUrl: "https://www.amazon.com/s?k=Ultra+PRO+ONE-TOUCH+X+for+Sleeved+Cards",
    amazonLinkType: "search",
    ebayQuery: "Ultra PRO ONE TOUCH X Sleeved Cards 16401",
    guideHref: "/blog/what-size-one-touch-for-pokemon-cards#sleeved-card-buy-the-one-touch-x-instead",
    guideLabel: "Check holder sizing first",
    sourceUrls: ["https://ultrapro.com/products/one-touch-x-for-sleeved-cards"],
  },
];

const byId = new Map(picks.map((pick) => [pick.id, pick]));

export function getShoppingPicks(ids: readonly string[]): ShoppingPick[] {
  return [...new Set(ids)].map((id) => {
    const pick = byId.get(id);
    if (!pick) throw new Error(`Unknown shopping recommendation: ${id}`);
    return pick;
  });
}

type PostShoppingPicks = { ids: readonly string[]; title: string; description: string };

const postPicks: Record<string, PostShoppingPicks> = {
  "no-rarity-japanese-base-set-pokemon-cards": {
    ids: ["eclipse-binder", "ultra-pro-toploaders"],
    title: "Protect the cards you identify.",
    description: "After confirming the printing and condition, choose storage for the actual card dimensions. These products are for compatible standard-size raw cards, not grading slabs.",
  },
  "how-to-read-psa-population-reports": {
    ids: ["one-touch-x", "eclipse-binder"],
    title: "Keep raw cards protected while you research.",
    description: "Population results cannot guarantee a grade. These are options for compatible raw cards, not PSA slabs; compare the holder and sleeve dimensions first.",
  },
  "how-to-value-pokemon-cards-ebay-sold-listings": {
    ids: ["ultra-pro-toploaders", "eclipse-binder"],
    title: "Plan the storage cost as well as the purchase.",
    description: "Compare total delivered prices and account for compatible protection for newly purchased raw cards.",
  },
  "how-to-verify-psa-graded-pokemon-cards-before-buying": {
    ids: ["bcw-sleeves", "ultra-pro-toploaders"],
    title: "Buying raw cards as well?",
    description: "These are raw-card protection options, not slab sleeves. For graded cards, check the slab dimensions and compare dedicated graded-card storage in our shop.",
  },
  "1996-bandai-carddass-pokemon-collectors-guide": {
    ids: ["bcw-z-folio", "bcw-sleeves"],
    title: "Preserve the original collection.",
    description: "Compare albums and soft sleeves; measure the actual vintage Carddass card first rather than assuming a standard pocket fits.",
  },
  "how-to-spot-fake-vintage-pokemon-cards": {
    ids: ["ultra-pro-toploaders", "eclipse-binder"],
    title: "Protect authenticated raw cards.",
    description: "Once you have assessed authenticity and condition, store compatible cards in appropriate holders. These supplies cannot authenticate a card.",
  },
  "how-to-store-vintage-pokemon-cards": {
    ids: ["bcw-sleeves", "bcw-z-folio", "ultra-pro-toploaders"],
    title: "Build a compatible storage setup.",
    description: "Compare soft sleeves, an album and rigid holders; confirm fit and use the storage approach suited to your cards.",
  },
  "pokemon-30th-celebration-gift-guide-2026": {
    ids: ["anniversary-binder", "battle-academy", "eclipse-binder"],
    title: "Choose the right collecting gift.",
    description: "Compare the anniversary collection, a ready-to-play game and a practical album. Confirm current contents, price and delivery.",
  },

  "pokemon-gifts-for-kids-2026": {
    ids: ["battle-academy", "anniversary-binder", "eclipse-binder"],
    title: "Start with what they enjoy.",
    description: "Playing, opening packs and organizing are different kinds of fun. These starting points match the gift to the child; the full guide below explains the alternatives.",
  },
  "last-minute-pokemon-gifts-2026": {
    ids: ["eclipse-binder", "ultra-pro-penny", "ultra-pro-toploaders"],
    title: "Useful gifts to compare.",
    description: "Storage supplies can make a practical gift for someone who already collects. Check delivery for your address before choosing; pickup and gift-card options follow below.",
  },
  "best-binders-for-vintage-pokemon-cards": {
    ids: ["eclipse-binder", "bcw-z-folio"],
    title: "Two album formats to compare.",
    description: "Start with the closure and pocket format. The detailed comparison below covers capacity, sleeves and alternatives.",
  },
  "best-card-sleeves-and-top-loaders-for-pokemon-cards": {
    ids: ["bcw-sleeves", "ultra-pro-penny", "ultra-pro-toploaders"],
    title: "Match the sleeve to the holder.",
    description: "A soft sleeve and a rigid holder do different jobs. Compare the dimensions and materials before choosing a combination.",
  },
};

export function getPostShoppingPicks(slug: string): PostShoppingPicks | undefined {
  return postPicks[slug];
}
