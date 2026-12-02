import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "../../lib/page-metadata";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description: "What Satoshi Finds collects, which third parties are involved (eBay, Google AdSense, an email provider), and your choices.",
  path: "/privacy",
});

export default function Privacy() {
  return (
    <main id="content" className="wrap legal-page">
      <p className="kicker">PRIVACY</p>
      <h1>Privacy policy.</h1>
      <p>Satoshi Finds is a research website. We collect as little as we can. This page lists what is collected and which outside services are involved.</p>
      <h2>What we collect</h2>
      <p>We do not run accounts or logins. The website host (Vercel) keeps standard server logs such as IP address, browser, and pages requested, for security and reliability.</p>
      <h2>Email signup</h2>
      <p>If you subscribe to the mailing list, the address you enter is sent to our email provider (Buttondown, Kit, or Mailchimp, whichever is in use) and used only to send you Satoshi Finds updates. You can unsubscribe from any email. We do not sell your address.</p>
      <h2>Affiliate links</h2>
      <p>Links to eBay may carry an affiliate tracking code. When you click one, eBay may set cookies to record that the visit came from us, so a commission can be credited if you buy. See the <Link href="/affiliate-disclosure">affiliate disclosure</Link>.</p>
      <h2>Advertising</h2>
      <p>If ads are enabled, Google AdSense may use cookies or similar technology to show ads and measure them, including ads based on your earlier visits to this and other websites. You can manage ad personalization at <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">Google Ads Settings</a> or opt out of personalized advertising at <a href="https://www.aboutads.info" target="_blank" rel="noopener noreferrer">aboutads.info</a>. Google&rsquo;s own explanation is at <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">How Google uses information from sites that use its services</a>.</p>
      <h2>Donations</h2>
      <p>Bitcoin and Solana donations go directly to the public wallet addresses on the <Link href="/support">support page</Link>. We do not collect any payment details on this site.</p>
      <h2>Your choices</h2>
      <ul>
        <li>Block or clear cookies in your browser settings.</li>
        <li>Use a browser extension or setting that blocks ads or tracking.</li>
        <li>Unsubscribe from the mailing list with the link in any email.</li>
      </ul>
      <h2>Contact</h2>
      <p>Questions about privacy? Reach out on <a href="https://x.com/satoshifinds" target="_blank" rel="noopener noreferrer">X (@satoshifinds)</a>.</p>
      <p className="fine-print">Last updated December 2026.</p>
    </main>
  );
}
