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
      <p>Links marked &ldquo;Find this on eBay&rdquo; (and some links inside reports) go to eBay search results. We take part in the eBay Partner Network. If you click one of these links and then buy something, we may earn a commission from eBay. It does not cost you anything extra, and the price you pay is the same.</p>
      <p>These links are tagged as sponsored, so search engines know they are paid links.</p>
      <h2>Advertising</h2>
      <p>The site may display ads served by Google AdSense. Ads are labelled and kept away from the research text. See the <Link href="/privacy">privacy policy</Link> for how ads use cookies.</p>
      <h2>What this does not change</h2>
      <ul>
        <li>Reports are written from original sources, whether or not an affiliate link appears next to them.</li>
        <li>We do not accept payment to say a card or object is rare, valuable, or authentic.</li>
        <li>An eBay link is a convenience, not a recommendation to buy a specific listing. Check a seller&rsquo;s ratings and the item photos before you buy.</li>
      </ul>
      <h2>Questions</h2>
      <p>Questions or corrections? Reach out on <a href="https://x.com/satoshifinds" target="_blank" rel="noopener noreferrer">X (@satoshifinds)</a>.</p>
      <p className="fine-print">As an eBay Partner Network affiliate, we earn from qualifying purchases.</p>
    </main>
  );
}
