import type { Metadata } from "next";
import Link from "next/link";
import { emailForm } from "../../lib/monetization";
import { pageMetadata } from "../../lib/page-metadata";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description: "What Satoshi Finds collects, which third parties are involved (Vercel, Google Analytics, eBay, and Google AdSense), and your choices.",
  path: "/privacy",
});

export default function Privacy() {
  const email = emailForm();
  return (
    <main id="content" className="wrap legal-page">
      <p className="kicker">PRIVACY</p>
      <h1>Privacy policy.</h1>
      <p>Satoshi Finds is a research website. We collect as little as we can. This page lists what is collected and which outside services are involved.</p>
      <h2>What we collect</h2>
      <p>We do not run accounts or logins. The website host (Vercel) keeps standard server logs such as IP address, browser, and pages requested, for security and reliability.</p>
      <h2 id="newsletter">Email signup</h2>
      <p>{email?.native ? "When you subscribe, Satoshi Finds saves your email address, the signup date, the section you signed up from, and a record of your request in private storage on Vercel. We use your address to deliver the free books you request and for occasional collector updates. For welcome-email delivery, we use Resend, which processes the recipient address and message. We keep delivery status with your signup so we can retry a failed send. You can use your private removal link on the signup screen or in your email, or contact us to request removal. We do not sell your address." : email ? `If you subscribe, your email address is submitted directly to ${email.providerName || "the configured email provider"} to complete registration and receive Satoshi Finds updates. The form also includes the page and topic where you subscribed. You can unsubscribe from the emails. We do not sell your address.` : "Email signup is not currently enabled. The site links to X and RSS so you can follow updates without submitting an email address here."}</p>
      <h2 id="submissions">Photo submissions</h2>
      <p>If you use the <Link href="/submit">submission form</Link>, we store your photos and the details you enter (item, category, grade, optional cert number, story, public display name and email) in private storage on Vercel, visible only to the Satoshi Finds review team. Your browser removes location (GPS) and other embedded metadata from photos before upload; we keep a private note of camera make, model and capture date (never location) to help check authenticity. Your email and cert number are stored in a separate private record. We use your email only to follow up about that submission; it is never published or added to a mailing list. Your cert number is never published unless you opt in. To protect the form from abuse, we keep a short-lived hourly counter keyed to a one-way hash of your IP address. See the <Link href="/submit/terms">submission terms</Link> to ask for removal.</p>
      <h2>Collector tools and site measurement</h2>
      <p>Population and purchase-cost calculations run in your browser. Their inputs are not uploaded to us, saved to an account, or included in analytics. A CSV download or copied estimate is created on your device.</p>
      <p>We use Vercel Web Analytics and Speed Insights to understand page use and performance. When custom-event measurement is enabled, shopping clicks record the merchant and action type, an editorial product identifier and a static placement label. Other actions record page paths and, for sponsored links, merchant domains. These labels do not identify you. We do not record calculator inputs, search terms or email addresses. Our analytics integration removes query strings and fragments and respects the browser’s Do Not Track setting.</p>
      <h2 id="google-analytics">Optional Google Analytics</h2>
      <p>If you choose &ldquo;Allow analytics&rdquo;, we also load Google Analytics 4 to measure page visits, referral sources and the same limited shopping and site actions described above. Google receives browser and device information and uses first-party analytics cookies to distinguish visits. We keep advertising consent off and disable Google Signals and personalized advertising in this integration. Shopping clicks measure interest; they do not confirm a purchase or commission.</p>
      <p>Google Analytics stays off until you allow it. Select &ldquo;Analytics choices&rdquo; below the site footer to allow or decline it later. We save your analytics choice in your browser&rsquo;s local storage. Declining stops further Google Analytics collection and removes this integration&rsquo;s analytics cookies where the browser allows; it does not erase data already received by Google. Do Not Track and Global Privacy Control keep Google Analytics off. Vercel&rsquo;s separate page and performance measurement continues with the limits described above.</p>
      <p>We remove URL query strings and fragments from the page and referral addresses sent to Google and do not send form entries, email addresses, calculator inputs or archive search terms. Read <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">how Google uses information from sites that use its services</a>.</p>
      <h2>Affiliate links</h2>
      <p>Links to retailers and marketplaces may carry affiliate tracking codes. eBay links can include a static page or placement label so we can see which research helps readers shop; this label does not identify a visitor. When you click one, eBay may set cookies to record that the visit came from us, so a commission can be credited if you buy. See the <Link href="/affiliate-disclosure">affiliate disclosure</Link>.</p>
      <h2>eBay product photographs</h2>
      <p>Some shopping cards display product photographs hosted by eBay. These images load as they approach your screen, without selecting &ldquo;Show eBay product photos&rdquo;. The image request sends your IP address and browser information to eBay&rsquo;s image host and may include our site&rsquo;s address, depending on your browser settings. These photo cards do not load eBay advertising scripts. Clicking a photograph opens its associated eBay product or listing page and may use the affiliate tracking described above.</p>
      <h2>Advertising</h2>
      <p>Some guides offer optional eBay product-photo advertisements. They stay off until you select &ldquo;Show eBay product photos&rdquo; in that panel. Selecting it allows that panel to load eBay content and advertising technology, which may receive your IP address, browser and device information, referring site and interactions with the advertisement. eBay may use cookies or similar technology for advertising, personalization, measurement and affiliate attribution, subject to your browser and eBay settings.</p>
      <p>Each panel makes this choice separately. We do not save your choice in a cookie or browser storage. Select &ldquo;Hide eBay product photos&rdquo; to remove that panel and stop further loading from it, or leave the page. This does not erase data already sent or cookies already set. You can read every article and use the ordinary retailer links without loading these panels. See <a href="https://www.ebay.com/help/policies/member-behavior-policies/user-privacy-notice?id=4260" target="_blank" rel="noopener noreferrer">eBay&rsquo;s User Privacy Notice</a> and <a href="https://www.ebay.com/help/policies/member-behavior-policies/cookies-web-beacons-similar-technology-cookie-notice?id=4267" target="_blank" rel="noopener noreferrer">Cookie Notice and advertising choices</a>.</p>
      <p>If ads are enabled, Google AdSense may use cookies or similar technology to show ads and measure them, including ads based on your earlier visits to this and other websites. You can manage ad personalization at <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">Google Ads Settings</a> or opt out of personalized advertising at <a href="https://www.aboutads.info" target="_blank" rel="noopener noreferrer">aboutads.info</a>. Google&rsquo;s own explanation is at <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">How Google uses information from sites that use its services</a>.</p>
      <h2>Donations</h2>
      <p>Bitcoin and Solana donations go directly to the public wallet addresses on the <Link href="/support">support page</Link>. We do not collect any payment details on this site.</p>
      <h2>Your choices</h2>
      <ul>
        <li>Use &ldquo;Analytics choices&rdquo; below the footer to allow or decline Google Analytics.</li>
        <li>Leave optional eBay photo advertisements off, or hide a panel after loading it.</li>
        <li>Block or clear cookies in your browser settings.</li>
        <li>Use a browser extension or setting that blocks ads or tracking.</li>
        <li>Use your private removal link or contact Satoshi Finds to leave the mailing list.</li>
      </ul>
      <h2>Contact</h2>
      <p>Questions about privacy? Reach out on <a href="https://x.com/satoshifinds" target="_blank" rel="noopener noreferrer">X (@satoshifinds)</a>.</p>
      <p className="fine-print">Last updated December 2026.</p>
    </main>
  );
}
