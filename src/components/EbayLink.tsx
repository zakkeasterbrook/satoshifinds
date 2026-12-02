import Link from "next/link";
import { ebayLink } from "../lib/monetization";

// "Find this on eBay" search link. With NEXT_PUBLIC_EBAY_CAMPAIGN_ID set it
// becomes an eBay Partner Network affiliate link (rel="sponsored nofollow")
// and shows a short commission note. Without it, it is a plain eBay search.
export default function EbayLink({ query }: { query: string }) {
  const { href, affiliate } = ebayLink(query);
  return (
    <p className="ebay-link">
      <a
        className="button outline"
        href={href}
        target="_blank"
        rel={affiliate ? "sponsored nofollow noopener" : "noopener"}
      >
        Find this on eBay ↗
      </a>
      {affiliate && (
        <small>
          Affiliate link: we may earn a commission if you buy.{" "}
          <Link href="/affiliate-disclosure">Details</Link>
        </small>
      )}
    </p>
  );
}
