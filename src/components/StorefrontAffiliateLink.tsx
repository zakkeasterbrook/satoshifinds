"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { affiliateLinkAttrs, ebayStorefrontLink, pageSlugFromPath } from "../lib/affiliates";

export default function StorefrontAffiliateLink({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const pathname = usePathname() || "/";
  const slug = pageSlugFromPath(pathname);
  const position = "footer";
  const link = ebayStorefrontLink({ slug, position });
  return (
    <a
      href={link.href}
      className={className}
      target="_blank"
      rel={link.rel}
      {...affiliateLinkAttrs({ retailer: "ebay", item: "storefront", position, slug })}
    >
      {children}
    </a>
  );
}
