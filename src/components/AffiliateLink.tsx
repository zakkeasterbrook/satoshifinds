import type { ReactNode } from "react";
import { buildAffiliateLink, buildTcgplayerLink, buildAmazonLink, normalizeAmazonAsin, AFFILIATE_REL, affiliateLinkAttrs, withAffiliateTags, type ProgramKey } from "../lib/affiliates";

type Props = {
  program: ProgramKey;
  href?: string;
  className?: string;
  children: ReactNode;
  slug?: string;
  position?: string;
  item?: string;
};

/**
 * Renders a program link. When the program is approved and its ID env var is
 * set, the href is affiliate-wrapped and uses rel="sponsored nofollow noopener".
 * Otherwise the href is the plain destination and rel is "noopener".
 */
export default function AffiliateLink({ program, href, className, children, slug, position, item }: Props) {
  const amazonAsin = program === "amazon" ? normalizeAmazonAsin(href) : "";
  const built = program === "tcgplayer"
    ? buildTcgplayerLink(href, { slug, position })
    : amazonAsin
      ? buildAmazonLink(amazonAsin)
      : buildAffiliateLink(program, href);
  const link = slug && position ? withAffiliateTags(built, { slug, position }) : built;
  const retailer = program === "ebay" || program === "tcgplayer" || program === "amazon" ? program : null;
  const attrs = retailer
    ? affiliateLinkAttrs({ retailer, item: item || href || program, position, slug })
    : {};
  return (
    <a
      href={link.href}
      className={className}
      target="_blank"
      rel={link.affiliate ? AFFILIATE_REL : "noopener"}
      {...attrs}
    >
      {children}
    </a>
  );
}
