export const site = {
  name: "Satoshi Finds",
  handle: "satoshifinds",
  author: "satoshi",
  description: "Independent research into collectibles, rare finds, and the history worth preserving. Cards, games, toys, pop culture, and whatever the next discovery brings.",
  x: "https://x.com/satoshifinds",
  // Leave optional destinations empty until you have real accounts/URLs.
  newsletter: process.env.NEXT_PUBLIC_NEWSLETTER_URL || "",
  shop: process.env.NEXT_PUBLIC_SHOP_URL || "",
  contact: process.env.NEXT_PUBLIC_CONTACT_URL || "https://x.com/satoshifinds",
  bitcoin: process.env.NEXT_PUBLIC_BTC_ADDRESS || "",
  solana: process.env.NEXT_PUBLIC_SOL_ADDRESS || "",
  pikachuPdf: process.env.NEXT_PUBLIC_PIKACHU_PDF_URL || "",
  boosterPdf: process.env.NEXT_PUBLIC_BOOSTER_PDF_URL || "/before-the-booster/Before_the_Booster_satoshi.pdf",
  boosterSite: "https://beforethebooster.vercel.app",
};

export function siteOrigin() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return configured ? new URL(configured).origin : vercel ? `https://${vercel}` : "http://localhost:3000";
}
