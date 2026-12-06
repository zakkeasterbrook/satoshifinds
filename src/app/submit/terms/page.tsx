import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "../../../lib/page-metadata";
import { contactLink } from "../../../lib/submit-contact";
import { CONSENT_TEXT, CONSENT_VERSION } from "../../../lib/submit-consent.mjs";

export const metadata: Metadata = pageMetadata({
  title: "Photo Submission Terms",
  description: "The license and terms for photos submitted to Satoshi Finds: non-exclusive, perpetual, royalty-free, with credit. You keep ownership.",
  path: "/submit/terms",
});

export default function SubmitTermsPage() {
  const contact = contactLink();
  return (
    <main id="content" className="wrap legal-page">
      <p className="kicker">SUBMISSIONS</p>
      <h1>Photo submission terms.</h1>
      <p>These terms apply when you send photos and details of a collectible to Satoshi Finds through the <Link href="/submit">submission form</Link>. “We” and “us” mean Satoshi Finds, the operator of satoshifinds.org. “You” means the person submitting. Last updated December 6, 2026 (consent version <code>{CONSENT_VERSION}</code>).</p>

      <h2>The short version</h2>
      <ul>
        <li>You keep ownership of your photos.</li>
        <li>You let us publish them on satoshifinds.org with credit, without paying a fee. Sharing on our X, Instagram or Facebook accounts happens only for the platforms you tick.</li>
        <li>You confirm the photos are yours to share.</li>
        <li>We review every submission. There are no paid promotions and no guarantee we&apos;ll feature yours.</li>
        <li>Your email and cert number stay private unless you say otherwise.</li>
      </ul>

      <h2>1. The license you give us</h2>
      <p>By submitting, you grant Satoshi Finds a <strong>non-exclusive, perpetual, worldwide, royalty-free</strong> license to use, reproduce, display and publish the photos and the details you send (such as the item name and your story) on satoshifinds.org, including in articles, guides, archive records and newsletters, and on pages that carry ads and affiliate links.</p>
      <p>The same license covers the Satoshi Finds accounts on X, Instagram and Facebook <strong>only for each platform you tick</strong> on the form. Permission for the website does not carry over to social media.</p>
      <p>The checkbox you accept on the form reads: “{CONSENT_TEXT.site}”</p>
      <ul>
        <li><strong>Non-exclusive</strong> means you can keep using, selling, licensing or posting your photos anywhere else.</li>
        <li><strong>Perpetual and worldwide</strong> means published material can stay up and be seen anywhere, so articles and archive records don&apos;t break later.</li>
        <li><strong>Royalty-free</strong> means neither side pays the other for this use.</li>
      </ul>
      <p>We may crop, resize, compress, rotate, color-correct for accuracy, or add a small Satoshi Finds mark or caption. We won&apos;t alter a photo in a way that misrepresents the item or its condition.</p>

      <h2>2. Credit</h2>
      <p>When we publish your photo, we credit you with the public display name you gave us. Platform limits sometimes mean the credit appears in a caption, reply or linked article rather than on the image itself.</p>

      <h2>3. You keep ownership</h2>
      <p>Submitting does not transfer copyright or ownership of your photos or your item. You can ask us to stop future use at any time (see section 6).</p>

      <h2>4. What you promise</h2>
      <p>By submitting, you confirm that:</p>
      <ul>
        <li>you took the photos, or you own them or have permission to license them on these terms;</li>
        <li>the photos and details don&apos;t infringe anyone else&apos;s copyright, trademark, privacy or other rights, and nobody else&apos;s permission is needed for us to use them as described;</li>
        <li>the photos don&apos;t show other people&apos;s faces, home addresses or private information without their permission; and</li>
        <li>the details you give are accurate to the best of your knowledge.</li>
      </ul>
      <p>Trademarks, artwork and designs shown on collectibles belong to their respective owners. Showing a collectible in a photo is fine; this promise is about the photo itself.</p>

      <h2>5. Review, and no guarantees</h2>
      <p>Every submission goes into a private review queue. Satoshi reviews each one and writes up the ones that stand out. We may decline any submission without giving a reason. There are no paid promotions, and submitting does not guarantee a feature, a valuation, an authentication or a reply. We never ask for payment to review or feature an item.</p>

      <h2>6. Removal and stopping future use</h2>
      <ul>
        <li><strong>Not yet published:</strong> ask us and we&apos;ll delete the submission and its photos from our review queue.</li>
        <li><strong>Already published:</strong> ask us and we&apos;ll stop any new use, and remove or replace the photo on satoshifinds.org where we reasonably can. Posts already shared on social media or copied by others may not be fully removable.</li>
      </ul>
      <p>To ask, <a href={contact.href} {...(contact.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{contact.label.toLowerCase()}</a> with the item name and the email you used, so we can find your submission. We may email you to confirm the request came from you.</p>

      <h2>7. Your private details</h2>
      <ul>
        <li><strong>Email:</strong> used only to follow up about your submission. It is never published, shared or sold, and it is not added to any mailing list.</li>
        <li><strong>Cert number:</strong> kept private and used only to help verify the item, unless you tick “{CONSENT_TEXT.showCertNumber}”. Otherwise we blur it in published photos.</li>
        <li><strong>Display name:</strong> the public display name you choose is the only name we use in credits.</li>
        <li><strong>Photo metadata:</strong> your browser removes location (GPS) and other embedded metadata from photos before upload, and our server rejects files that still carry it. We keep a private note of the camera make, model and capture date (never the location) to help check that photos are genuine.</li>
        <li><strong>Storage:</strong> submissions are kept in private storage on our host, Vercel, and are visible only to the Satoshi Finds review team.</li>
      </ul>
      <p>See the <Link href="/privacy#submissions">privacy policy</Link> for more on how the site handles data.</p>

      <h2>8. Sending items</h2>
      <p>The form is for photos only. If you&apos;d like to lend or donate a piece to the archive, get in touch first. Shipping details are arranged privately, and nothing should be sent before we reply. We aren&apos;t responsible for items sent without an agreement.</p>

      <h2>9. Changes</h2>
      <p>We may update these terms. The version in effect when you submitted applies to that submission.</p>
    </main>
  );
}
