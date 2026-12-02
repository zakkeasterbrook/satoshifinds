import type { ReactNode } from "react";
import { buildAffiliateLink, AFFILIATE_REL, type ProgramKey } from "../lib/affiliates";

type Props = {
  program: ProgramKey;
  href?: string;
  className?: string;
  children: ReactNode;
};

/**
 * Renders a program link. When the program is approved and its ID env var is
 * set, the href is affiliate-wrapped and uses rel="sponsored nofollow noopener".
 * Otherwise the href is the plain destination and rel is "noopener".
 */
export default function AffiliateLink({ program, href, className, children }: Props) {
  const link = buildAffiliateLink(program, href);
  return (
    <a
      href={link.href}
      className={className}
      target="_blank"
      rel={link.affiliate ? AFFILIATE_REL : "noopener"}
    >
      {children}
    </a>
  );
}
