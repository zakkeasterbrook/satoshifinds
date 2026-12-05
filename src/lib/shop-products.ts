/** Curated navigation for the approved photo catalog, grounded in the existing guides. */
export const shopCategories = [
  { id: "playing", label: "Playing", description: "First games and ready-to-play decks." },
  { id: "gifts-packs", label: "Gifts & packs", description: "Tins, boxes and gifts for opening packs." },
  { id: "binders-storage", label: "Binders & storage", description: "Albums, loose pages and storage boxes." },
  { id: "sleeves-holders", label: "Sleeves & holders", description: "Soft sleeves, rigid holders and displays." },
  { id: "grading", label: "Grading", description: "Submission supplies and slab sleeves." },
  { id: "one-piece", label: "One Piece", description: "Illustration Boxes from the release guide." },
] as const;

export type ShopCategoryId = (typeof shopCategories)[number]["id"];
export type ShopProduct = Readonly<{
  id: string;
  name: string;
  category: ShopCategoryId;
  summary: string;
  guideHref: string;
  guideLabel: string;
  ebayQuery: string;
  shoppingPickId?: string;
  officialPhotoUrl?: string;
}>;

// Keep Amazon destinations in the reviewed shopping picks.
export const shopProducts: readonly ShopProduct[] = [
  {
    "id": "my-first-battle",
    "name": "Pokémon TCG: My First Battle",
    "category": "playing",
    "summary": "Small decks and simplified rules for learning together. Check which starter pair is included.",
    "guideHref": "/blog/pokemon-gifts-for-kids-2026",
    "guideLabel": "Compare first games",
    "ebayQuery": "Pokemon TCG My First Battle sealed",
    "shoppingPickId": "my-first-battle"
  },
  {
    "id": "battle-academy-2024",
    "name": "Pokémon Trading Card Game Battle Academy (2024)",
    "category": "playing",
    "summary": "Guided play with ready-to-play decks. Match the 2024 edition with Armarouge, Pikachu and Darkrai.",
    "guideHref": "/blog/pokemon-gifts-for-kids-2026",
    "guideLabel": "Read the beginner comparison",
    "ebayQuery": "Pokemon \"Battle Academy\" 2024 Armarouge Pikachu Darkrai English sealed",
    "shoppingPickId": "battle-academy"
  },
  {
    "id": "mega-greninja-league-deck",
    "name": "Pokémon TCG Mega Greninja ex League Battle Deck",
    "category": "playing",
    "summary": "One 60-card deck for an experienced player. Check the sealed box quantity and the expected dispatch date.",
    "guideHref": "/blog/pokemon-gifts-for-kids-2026",
    "guideLabel": "Check playable gift options",
    "ebayQuery": "Pokemon \"Mega Greninja ex\" \"League Battle Deck\" English sealed -case -lot -code -empty",
    "officialPhotoUrl": "https://www.pokemon.com/us/pokemon-tcg/product-gallery/mega-greninja-ex-league-battle-deck"
  },
  {
    "id": "30th-mini-tin",
    "name": "Pokémon TCG: 30th Celebration Mini Tin",
    "category": "gifts-packs",
    "summary": "A small tin for someone who enjoys opening packs. Compare the artwork and contents of the exact offer.",
    "guideHref": "/blog/pokemon-30th-celebration-gift-guide-2026",
    "guideLabel": "Compare the gift formats",
    "ebayQuery": "Pokemon \"30th Celebration\" \"Mini Tin\" sealed English -empty",
    "shoppingPickId": "30th-mini-tin"
  },
  {
    "id": "30th-booster-bundle",
    "name": "Pokémon TCG: 30th Celebration Booster Bundle",
    "category": "gifts-packs",
    "summary": "A six-pack format for a pack-opening gift. Compare the complete cost and the sealed contents.",
    "guideHref": "/blog/pokemon-30th-celebration-gift-guide-2026",
    "guideLabel": "Compare pack-opening gifts",
    "ebayQuery": "Pokemon \"30th Celebration\" \"Booster Bundle\" sealed English -empty",
    "shoppingPickId": "30th-booster-bundle"
  },
  {
    "id": "30th-binder-collection",
    "name": "Pokémon TCG: 30th Celebration Binder Collection",
    "category": "gifts-packs",
    "summary": "A binder and booster packs for starting an organized collection. Confirm the release and delivery status.",
    "guideHref": "/blog/pokemon-gifts-for-kids-2026",
    "guideLabel": "Read the binder gift guide",
    "ebayQuery": "Pokemon \"30th Celebration\" \"Binder Collection\" sealed English",
    "shoppingPickId": "anniversary-binder"
  },
  {
    "id": "30th-sylveon-box",
    "name": "Pokémon TCG: 30th Celebration Sylveon ex Box",
    "category": "gifts-packs",
    "summary": "A character-led box for a Sylveon fan. Compare its contents with the separate tin format.",
    "guideHref": "/blog/pokemon-30th-celebration-gift-guide-2026",
    "guideLabel": "Compare the character boxes",
    "ebayQuery": "Pokemon \"30th Celebration\" \"Sylveon ex Box\" sealed English -tin -empty"
  },
  {
    "id": "30th-greninja-box",
    "name": "Pokémon TCG: 30th Celebration Greninja ex Box",
    "category": "gifts-packs",
    "summary": "A character-led box for a Greninja fan. Check that the listing is for the ex Box and its stated contents.",
    "guideHref": "/blog/pokemon-30th-celebration-gift-guide-2026",
    "guideLabel": "Compare the character boxes",
    "ebayQuery": "Pokemon \"30th Celebration\" \"Greninja ex Box\" sealed English -tin -empty"
  },
  {
    "id": "30th-elite-trainer-box",
    "name": "Pokémon TCG: 30th Celebration Elite Trainer Box",
    "category": "gifts-packs",
    "summary": "Packs and play accessories for someone who will use the extras. Match the standard Elite Trainer Box.",
    "guideHref": "/blog/pokemon-30th-celebration-gift-guide-2026",
    "guideLabel": "Read the box comparison",
    "ebayQuery": "Pokemon \"30th Celebration\" \"Elite Trainer Box\" sealed English -\"Pokemon Center\" -empty -case"
  },
  {
    "id": "30th-sylveon-tin",
    "name": "Pokémon TCG: 30th Celebration Sylveon ex Tin",
    "category": "gifts-packs",
    "summary": "A Sylveon character tin. Check the tin format, language and included contents before choosing.",
    "guideHref": "/blog/tcg-release-news-december-2026",
    "guideLabel": "Check the release guide",
    "ebayQuery": "Pokemon TCG 30th Celebration Sylveon ex Tin"
  },
  {
    "id": "30th-greninja-tin",
    "name": "Pokémon TCG: 30th Celebration Greninja ex Tin",
    "category": "gifts-packs",
    "summary": "A Greninja character tin. Compare it with the separate ex Box and confirm the delivery estimate.",
    "guideHref": "/blog/tcg-release-news-december-2026",
    "guideLabel": "Check the release guide",
    "ebayQuery": "Pokemon TCG 30th Celebration Greninja ex Tin"
  },
  {
    "id": "delta-reign-etb",
    "name": "Pokémon TCG: Mega Evolution—Delta Reign Elite Trainer Box",
    "category": "gifts-packs",
    "summary": "An Elite Trainer Box with Rayquaza artwork. Confirm the edition, contents and release status.",
    "guideHref": "/blog/last-minute-pokemon-gifts-2026",
    "guideLabel": "Read the delivery-first gift guide",
    "ebayQuery": "Pokemon TCG Delta Reign Elite Trainer Box"
  },
  {
    "id": "eclipse-binder",
    "name": "Ultra PRO ECLIPSE 9-Pocket PRO-BINDER",
    "category": "binders-storage",
    "summary": "A complete album for organizing standard cards. Check sleeve fit, color and capacity.",
    "guideHref": "/blog/best-binders-for-vintage-pokemon-cards",
    "guideLabel": "Compare binder formats",
    "ebayQuery": "Ultra PRO ECLIPSE 9 Pocket PRO Binder",
    "shoppingPickId": "eclipse-binder"
  },
  {
    "id": "bcw-z-folio",
    "name": "BCW Z-Folio 9-Pocket LX Album",
    "category": "binders-storage",
    "summary": "A zippered album for standard cards. Match the 360-card edition shown in the photo.",
    "guideHref": "/blog/best-binders-for-vintage-pokemon-cards",
    "guideLabel": "Compare complete albums",
    "ebayQuery": "BCW Z Folio 9 Pocket LX Album standard cards",
    "shoppingPickId": "bcw-z-folio"
  },
  {
    "id": "ultra-pro-premium-binder",
    "name": "Ultra PRO Premium 9-Pocket PRO-BINDER",
    "category": "binders-storage",
    "summary": "A complete padded album with side-loading pockets and an elastic closure. Blue is pictured.",
    "guideHref": "/blog/best-binders-for-vintage-pokemon-cards",
    "guideLabel": "Read the binder comparison",
    "ebayQuery": "Ultra PRO Premium 9-Pocket PRO-BINDER"
  },
  {
    "id": "ultra-pro-zippered-premium-binder",
    "name": "Ultra PRO 9-Pocket Zippered Premium PRO-BINDER",
    "category": "binders-storage",
    "summary": "A zippered album for standard cards. Match the 180-card model and check sleeve compatibility.",
    "guideHref": "/blog/best-binders-for-vintage-pokemon-cards",
    "guideLabel": "Check album capacity and fit",
    "ebayQuery": "Ultra PRO 9-Pocket Zippered Premium PRO-BINDER"
  },
  {
    "id": "ultra-pro-platinum-pages-25",
    "name": "Ultra PRO Platinum Series 9-Pocket Pages (25 count)",
    "category": "binders-storage",
    "summary": "Loose pages for a compatible three-ring binder. Compare the 25-page Platinum Series pack.",
    "guideHref": "/blog/best-binders-for-vintage-pokemon-cards",
    "guideLabel": "Choose loose binder pages",
    "ebayQuery": "Ultra PRO Platinum 9-Pocket Pages 25ct"
  },
  {
    "id": "bcw-laserweld-pages-50",
    "name": "BCW LaserWeld 9-Pocket Pages (50 count, top-loading)",
    "category": "binders-storage",
    "summary": "Top-loading loose pages for a three-ring binder. The pictured pack contains 50 pages.",
    "guideHref": "/blog/best-binders-for-vintage-pokemon-cards",
    "guideLabel": "Compare page loading styles",
    "ebayQuery": "BCW LaserWeld 9-Pocket Pages 50ct"
  },
  {
    "id": "bcw-800-box",
    "name": "BCW 800 Count Storage Box",
    "category": "binders-storage",
    "summary": "A cardboard box for loose or sleeved cards. Match the card and sleeve dimensions to the box.",
    "guideHref": "/blog/how-to-store-vintage-pokemon-cards",
    "guideLabel": "Plan a storage setup",
    "ebayQuery": "BCW 800 Count Storage Box"
  },
  {
    "id": "ultra-pro-250-box",
    "name": "Ultra PRO 2-Piece Clear 250-Card Storage Box",
    "category": "binders-storage",
    "summary": "A clear two-piece box for standard cards. Check fit before choosing a stated card capacity.",
    "guideHref": "/blog/how-to-store-vintage-pokemon-cards",
    "guideLabel": "Compare storage boxes",
    "ebayQuery": "Ultra PRO 2-Piece Clear 250-Card Storage Box"
  },
  {
    "id": "bcw-graded-box",
    "name": "BCW Graded Trading Card Box",
    "category": "binders-storage",
    "summary": "Box storage for graded cards. Check the interior dimensions against your slab format.",
    "guideHref": "/blog/best-display-cases-for-graded-pokemon-cards",
    "guideLabel": "Store cards between displays",
    "ebayQuery": "BCW Graded Trading Card Box"
  },
  {
    "id": "ultra-pro-graded-box",
    "name": "Ultra PRO Graded Card Storage Box",
    "category": "binders-storage",
    "summary": "A clear storage box for cards in compatible rigid holders or slabs. Compare the interior dimensions.",
    "guideHref": "/blog/how-to-store-vintage-pokemon-cards",
    "guideLabel": "Check holder and box fit",
    "ebayQuery": "Ultra PRO Graded Card Box for TOPLOADERS and ONE-TOUCH"
  },
  {
    "id": "bcw-sleeves",
    "name": "BCW Standard Card Sleeves · 100 count",
    "category": "sleeves-holders",
    "summary": "Soft sleeves for everyday card handling. Match their dimensions to the next holder or storage pocket.",
    "guideHref": "/blog/best-card-sleeves-and-top-loaders-for-pokemon-cards",
    "guideLabel": "Compare soft sleeves",
    "ebayQuery": "BCW Standard Card Sleeves 100 count",
    "shoppingPickId": "bcw-sleeves"
  },
  {
    "id": "ultra-pro-penny",
    "name": "Ultra PRO Penny Sleeves · 100 count",
    "category": "sleeves-holders",
    "summary": "Soft sleeves for standard cards before adding a suitable outer holder. This format does not fit 9-pocket binder pages.",
    "guideHref": "/blog/best-card-sleeves-and-top-loaders-for-pokemon-cards",
    "guideLabel": "Check sleeve fit first",
    "ebayQuery": "Ultra PRO Penny Sleeves 81126 100 count",
    "shoppingPickId": "ultra-pro-penny"
  },
  {
    "id": "ultra-pro-toploaders",
    "name": "Ultra PRO Regular Toploaders · 25 count",
    "category": "sleeves-holders",
    "summary": "Rigid outer holders for sleeved standard cards. Match the regular 35pt, 25-count version.",
    "guideHref": "/blog/best-card-sleeves-and-top-loaders-for-pokemon-cards",
    "guideLabel": "Compare regular top loaders",
    "ebayQuery": "Ultra PRO 81222 Regular Toploaders 25 count 35pt",
    "shoppingPickId": "ultra-pro-toploaders"
  },
  {
    "id": "bcw-toploaders-standard",
    "name": "BCW Standard 3 × 4-inch Topload Card Holders · 25 per pack",
    "category": "sleeves-holders",
    "summary": "Regular rigid holders for sleeved cards up to 35pt. Check how many 25-count packs the offer includes.",
    "guideHref": "/blog/best-card-sleeves-and-top-loaders-for-pokemon-cards",
    "guideLabel": "Compare holder sizes",
    "ebayQuery": "BCW 3x4 top loader 35pt"
  },
  {
    "id": "one-touch-x",
    "name": "Ultra PRO ONE-TOUCH X for Sleeved Cards",
    "category": "sleeves-holders",
    "summary": "A magnetic holder made for a card inside a compatible sleeve. Check the sleeve and thickness limits.",
    "guideHref": "/blog/what-size-one-touch-for-pokemon-cards",
    "guideLabel": "Check the sleeved-card fit",
    "ebayQuery": "Ultra PRO ONE TOUCH X Sleeved Cards 16401",
    "shoppingPickId": "one-touch-x"
  },
  {
    "id": "ultra-pro-one-touch-23pt",
    "name": "Ultra PRO 23PT UV ONE-TOUCH",
    "category": "sleeves-holders",
    "summary": "A magnetic holder for thinner raw cards. Measure the card and choose a thickness that fits comfortably.",
    "guideHref": "/blog/what-size-one-touch-for-pokemon-cards",
    "guideLabel": "Choose the right thickness",
    "ebayQuery": "Ultra PRO 23PT UV ONE-TOUCH"
  },
  {
    "id": "ultra-pro-one-touch-35pt",
    "name": "Ultra PRO 35PT UV ONE-TOUCH Magnetic Holder",
    "category": "sleeves-holders",
    "summary": "A magnetic display holder for a standard raw card. Confirm the card thickness before choosing.",
    "guideHref": "/blog/what-size-one-touch-for-pokemon-cards",
    "guideLabel": "Check the 35pt fit",
    "ebayQuery": "Ultra Pro One Touch magnetic holder 35pt"
  },
  {
    "id": "ultra-pro-one-touch-vintage-35pt",
    "name": "Ultra PRO 35PT Vintage Card UV ONE-TOUCH Magnetic Holder",
    "category": "sleeves-holders",
    "summary": "A larger vintage-card format. Compare the interior size with your card dimensions.",
    "guideHref": "/blog/what-size-one-touch-for-pokemon-cards",
    "guideLabel": "Check vintage-card dimensions",
    "ebayQuery": "Ultra PRO 35PT Vintage Card UV ONE-TOUCH"
  },
  {
    "id": "ultra-pro-one-touch-3-card",
    "name": "Ultra PRO 35PT 3-Card Black Border UV ONE-TOUCH",
    "category": "sleeves-holders",
    "summary": "One display for three raw cards. Check the 35pt fit for each card in the arrangement.",
    "guideHref": "/blog/best-display-cases-for-graded-pokemon-cards",
    "guideLabel": "Compare display options",
    "ebayQuery": "Ultra PRO 35PT 3-Card Black Border UV ONE-TOUCH"
  },
  {
    "id": "ultra-pro-one-touch-wall-display",
    "name": "Ultra PRO ONE-TOUCH Wall Display",
    "category": "sleeves-holders",
    "summary": "A wall display for compatible ONE-TOUCH holders. Confirm the supported holder size before choosing.",
    "guideHref": "/blog/best-display-cases-for-graded-pokemon-cards",
    "guideLabel": "Plan a card display",
    "ebayQuery": "Ultra PRO ONE-TOUCH Wall Display"
  },
  {
    "id": "ultra-pro-easy-grade-sleeves",
    "name": "Ultra PRO Easy Grade Card Sleeves, 100 count",
    "category": "grading",
    "summary": "Sleeves for grading preparation. Follow your chosen grader’s current packing instructions.",
    "guideHref": "/blog/best-card-sleeves-and-top-loaders-for-pokemon-cards",
    "guideLabel": "Read about submission sleeves",
    "ebayQuery": "Ultra PRO Easy Grade Card Sleeves, 100 count"
  },
  {
    "id": "ultra-pro-psa-submission-kit",
    "name": "Ultra PRO Official PSA Grading Submission Kit",
    "category": "grading",
    "summary": "A packaged set of submission supplies. Check the contents and your grader’s packing requirements.",
    "guideHref": "/blog/psa-vs-cgc-vs-tag-grading-pokemon-cards",
    "guideLabel": "Read the submission guide",
    "ebayQuery": "Ultra PRO Official PSA Grading Submission Kit"
  },
  {
    "id": "ultra-pro-grading-combo",
    "name": "Ultra PRO Card Grading Submission Combo Pack",
    "category": "grading",
    "summary": "Semi-rigid holders and sleeves for preparing a submission. Confirm the grader accepts your packing method.",
    "guideHref": "/blog/psa-vs-cgc-vs-tag-grading-pokemon-cards",
    "guideLabel": "Compare submission supplies",
    "ebayQuery": "Ultra PRO Card Grading Submission Combo Pack"
  },
  {
    "id": "ultra-pro-graded-sleeves-100",
    "name": "Ultra PRO Graded Card Resealable Sleeves · 100 count",
    "category": "grading",
    "summary": "An outer sleeve for a graded-card slab. Check the slab dimensions and the 100-count pack.",
    "guideHref": "/blog/best-display-cases-for-graded-pokemon-cards",
    "guideLabel": "Protect the outside of a slab",
    "ebayQuery": "Ultra PRO Graded Card Resealable Sleeves 100ct"
  },
  {
    "id": "one-piece-illustration-9",
    "name": "ONE PIECE Card Game Illustration Box Vol. 9 (IB-09)",
    "category": "one-piece",
    "summary": "An Illustration Box for ONE PIECE collectors. Confirm Vol. 9, IB-09 and the English edition.",
    "guideHref": "/blog/tcg-release-news-december-2026",
    "guideLabel": "Compare the Illustration Boxes",
    "ebayQuery": "One Piece Card Game Illustration Box Vol 9 English"
  },
  {
    "id": "one-piece-illustration-10",
    "name": "ONE PIECE Card Game Illustration Box Vol. 10 (IB-10)",
    "category": "one-piece",
    "summary": "An Illustration Box for ONE PIECE collectors. Confirm Vol. 10, IB-10 and the English edition.",
    "guideHref": "/blog/tcg-release-news-december-2026",
    "guideLabel": "Compare the Illustration Boxes",
    "ebayQuery": "One Piece Card Game Illustration Box Vol 10 English"
  }
];

const byId = new Map<string, ShopProduct>(shopProducts.map((product) => [product.id, product]));
const aliases: Readonly<Record<string, string>> = {
  "battle-academy": "battle-academy-2024",
  "anniversary-binder": "30th-binder-collection",
};

export function getShopProduct(id: string): ShopProduct | undefined {
  const key = id.trim();
  return byId.get(aliases[key] || key);
}
