"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { affiliateLinkAttrs, pageSlugFromPath } from "../lib/affiliates";
import { storefrontLink } from "../lib/article-buy.mjs";

/**
 * Owner storefront link tagged for the page it is on: EPN customid=<page-slug>-<position>
 * and data-affiliate attributes for the GA4 affiliate_click event.
 * Used in the footer (position "footer") and the header ("header-storefront").
 */
export default function StorefrontAffiliateLink({
  children,
  className,
  position = "footer",
  title,
  ariaLabel,
}: {
  children: ReactNode;
  className?: string;
  position?: string;
  title?: string;
  ariaLabel?: string;
}) {
  const pathname = usePathname() || "/";
  const slug = pageSlugFromPath(pathname);
  // Client bundles only inline literal process.env.NEXT_PUBLIC_* reads, so pass it explicitly.
  const link = storefrontLink({ slug, position }, { NEXT_PUBLIC_EBAY_CAMPAIGN_ID: process.env.NEXT_PUBLIC_EBAY_CAMPAIGN_ID });
  return (
    <a
      href={link.href}
      className={className}
      target="_blank"
      rel={link.rel}
      title={title}
      aria-label={ariaLabel}
      {...affiliateLinkAttrs({ retailer: "ebay", item: "storefront", position, slug })}
    >
      {children}
    </a>
  );
}
