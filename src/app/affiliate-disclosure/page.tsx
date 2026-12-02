import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "../../lib/page-metadata";

export const metadata: Metadata = pageMetadata({
  title: "Affiliate Disclosure",
  description: "How Satoshi Finds earns money from affiliate links and advertising, and how that does and does not affect the research.",
  path: "/affiliate-disclosure",
});

export default function AffiliateDisclosure() {
  return (
    <main id="content" className="wrap legal-page">
      <p className="kicker">TRANSPARENCY</p>
      <h1>Affiliate disclosure.</h1>
      <p>Satoshi Finds is an independent research project. Some links on this site are affiliate links, and the site may show ads. This page explains what that means.</p>
      <h2>Affiliate links</h2>
      <p>Some links go to retailers or marketplaces we may earn a commission from if you click and then buy something. It does not cost you anything extra, and the price you pay is the same. Affiliate links in our articles and shopping buttons are tagged as sponsored, so search engines know they are paid links. When a program is not configured, the same destination is shown as a plain, non-affiliate link.</p>
      <p>Programs we may use:</p>
      <ul>
        <li><strong>eBay Partner Network.</strong> eBay shopping buttons, some in-article searches and optional product-photo advertisements link to eBay search results or item pages. If you buy after clicking, we may earn a commission from eBay. The advertisements use eBay&rsquo;s supplied Smart Placements content and tracking.</li>
        <li><strong>BCW Supplies (ShareASale).</strong> Links to BCW card supplies (sleeves, top loaders, and similar products) may be tracked through ShareASale.</li>
        <li><strong>Ultra PRO (Refersion).</strong> Links to Ultra PRO supplies may be tracked through Refersion.</li>
        <li><strong>TCGplayer (Impact).</strong> Links to TCGplayer may be tracked through the Impact network.</li>
        <li><strong>Buyee (Indoleads).</strong> Links to Buyee, the proxy service for buying from Japanese marketplaces, may be tracked through Indoleads.</li>
        <li><strong>Amazon Associates.</strong> Links to Amazon may use our Amazon Associates tag. As an Amazon Associate I earn from qualifying purchases.</li>
      </ul>
      <p>An eBay, Amazon, or other store link is a convenience, not a recommendation to buy a specific listing. Check a seller&rsquo;s ratings, the item photos, and the return policy before you buy.</p>
      <h2>Advertising</h2>
      <p>Optional eBay photo panels are labelled &ldquo;eBay Advertisement&rdquo; and load only when you choose to show them. eBay supplies the listing photos, descriptions, displayed prices and links. Results can include related products and different editions; they are not a promise that every listing matches an editorial recommendation. Confirm the current item, condition, seller, delivery and total price on eBay before ordering.</p>
      <p>The site may display ads served by Google AdSense. Ads are labelled and kept away from the research text. See the <Link href="/privacy">privacy policy</Link> for how ads use cookies.</p>
      <h2>What this does not change</h2>
      <ul>
        <li>Reports and blog posts are written from original sources, whether or not an affiliate link appears next to them.</li>
        <li>We do not accept payment to say a card or object is rare, valuable, or authentic.</li>
        <li>Affiliate relationships do not decide what we publish or how we describe a card.</li>
      </ul>
      <h2>Questions</h2>
      <p>Questions or corrections? Reach out on <a href="https://x.com/satoshifinds" target="_blank" rel="noopener noreferrer">X (@satoshifinds)</a>.</p>
      <p className="fine-print">As an eBay Partner Network affiliate and as an Amazon Associate, we earn from qualifying purchases. Other programs on this page work the same way when they are configured.</p>
    </main>
  );
}
