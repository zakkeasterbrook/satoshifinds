export const site = {
  name: "Satoshi Finds",
  logo: "/images/logo.png",
  handle: "satoshifinds",
  author: "Satoshi",
  description: "Independent research into collectibles, rare finds, and the history worth preserving. Cards, games, toys, pop culture, and whatever the next discovery brings.",
  x: "https://x.com/satoshifinds",
  facebook: "https://www.facebook.com/satoshifinds/",
  instagram: "https://www.instagram.com/satoshifinds/",
  youtube: "https://www.youtube.com/channel/UCsBpHWBUIUHppGXOFcKsnlQ",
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
  // Canonical URLs always resolve to the public site, including on previews.
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  return configured ? new URL(configured).origin : "https://www.satoshifinds.org";
}
