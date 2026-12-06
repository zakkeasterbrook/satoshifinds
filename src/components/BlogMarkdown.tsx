import { cache } from "react";
import Image from "next/image";
import Link from "next/link";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { AFFILIATE_REL, affiliateEbayLink, isEbayComUrl } from "../lib/affiliates";
import { getAllBlogPosts } from "../lib/blog";
import { findEmbeds } from "../lib/blog-embeds.mjs";
import { internalBlogLinkState } from "../lib/blog-links.mjs";
import { siteOrigin } from "../lib/site";
import { markdownHeadings } from "./MarkdownHeadings";
import imageRights from "../../data/image-rights.json";
import styles from "./Blog.module.css";
import LedgerCaption from "./LedgerCaption";
import { embedFromPre } from "./BlogEmbeds";
import XWidgets from "./XWidgets";
import GradeShopTable from "./GradeShopTable";
import type { EbayBuyConfig } from "../lib/ebay-buy.mjs";

type LedgerImage = { file: string; alt?: string; caption: string; credit?: string; house?: string; lot_url?: string; src?: string; width?: number; height?: number; source_url?: string; license_url?: string; kind: string };
const ledger = new Map((imageRights.images as LedgerImage[]).flatMap((entry) => {
  const rows: [string, LedgerImage][] = [[entry.file, entry]];
  if (entry.src && entry.src !== entry.file) rows.push([entry.src, entry]);
  return rows;
}));
// An illustrated long read can render many prose segments in one request.
const getMarkdownCatalog = cache(getAllBlogPosts);

export default function BlogMarkdown({ content, affiliateUrls, placement = "blog", showAffiliateDisclosure = true, ebayBuy, intro = false }: { content: string; affiliateUrls: string[]; placement?: string; showAffiliateDisclosure?: boolean; ebayBuy?: EbayBuyConfig; intro?: boolean }) {
  const sponsored = new Set(affiliateUrls);
  const hasAmazonLinks = affiliateUrls.some((href) => {
    const hostname = new URL(href).hostname;
    return hostname === "amazon.com" || hostname.endsWith(".amazon.com");
  });
  const catalog = getMarkdownCatalog();
  const origin = siteOrigin();

  let disclosed = false;
  const hasXPosts = findEmbeds(content).some((embed) => embed.kind === "x-post");
  return (
    <div className={intro ? "article-body article-body-intro" : "article-body"}>
      <Markdown
        remarkPlugins={[remarkGfm]}
        components={{
          ...markdownHeadings(),
          a: ({ href, children }) => {
            if (!href) return <a>{children}</a>;

            const state = internalBlogLinkState(href, catalog, { origin }) as {
              kind: string;
              linked?: boolean;
              hint?: string | null;
            };
            if (state.kind !== "not-internal") {
              const hint = state.hint ? <span className={styles.soon}>{state.hint}</span> : null;
              if (!state.linked) {
                return (
                  <span>
                    {children}
                    {hint ? <> {hint}</> : null}
                  </span>
                );
              }
              return (
                <>
                  <Link href={href}>{children}</Link>
                  {hint ? <> {hint}</> : null}
                </>
              );
            }

            let outbound = href;
            let rel = "noopener noreferrer";
            if (isEbayComUrl(href)) {
              const ebay = affiliateEbayLink(href, placement);
              outbound = ebay.href;
              if (ebay.affiliate) rel = AFFILIATE_REL;
            } else if (sponsored.has(href)) {
              rel = AFFILIATE_REL;
            }
            if (rel === AFFILIATE_REL || sponsored.has(href) || sponsored.has(outbound)) {
              const link = (
                <a href={outbound} target="_blank" rel={AFFILIATE_REL}>
                  {children}
                </a>
              );
              if (disclosed || !showAffiliateDisclosure) return link;
              disclosed = true;
              return (
                <>
                  <span className={styles.disclosure}>
                    We may earn a commission from qualifying purchases through these links.{" "}
                    {hasAmazonLinks && <>As an Amazon Associate I earn from qualifying purchases.{" "}</>}
                    <Link href="/affiliate-disclosure">Affiliate disclosure</Link>.{" "}
                  </span>
                  {link}
                </>
              );
            }
            if (href.startsWith("http")) {
              return (
                <a href={outbound} target="_blank" rel={rel}>
                  {children}
                </a>
              );
            }
            return <Link href={href}>{children}</Link>;
          },
          // Images come only from data/image-rights.json (enforced at build by scripts/check-image-rights.mjs).
          // The credit/caption text is rendered from the ledger so attribution can never be left out.
          img: ({ src, alt }) => {
            const entry = typeof src === "string" ? ledger.get(src) : undefined;
            if (!entry) return null;
            const officialSrc = entry.kind === "official-card-image" ? entry.src || entry.file : undefined;
            const label = alt || entry.alt || "article illustration";
            return (
              <span className={styles.figure}>
                {officialSrc ? (
                  <a className={styles.figureLink} href={officialSrc} target="_blank" rel="nofollow noopener" aria-label={`Open official card image: ${label}`}>
                    <Image src={officialSrc} alt={alt || entry.alt || ""} width={entry.width || 734} height={entry.height || 1024} />
                  </a>
                ) : (
                  <a className={styles.figureLink} href={entry.file} target="_blank" rel="noopener noreferrer" aria-label={`Open full-size image: ${label}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={entry.file} alt={alt || entry.alt || ""} width={entry.width} height={entry.height} loading="lazy" decoding="async" />
                  </a>
                )}
                <span className={styles.credit}><LedgerCaption entry={entry} /></span>
                <span className={styles.imageActions}>
                  {officialSrc ? (
                    <a href={officialSrc} target="_blank" rel="nofollow noopener">Official card image</a>
                  ) : (
                    <a href={entry.file} target="_blank" rel="noopener noreferrer">View full-size image</a>
                  )}
                  {entry.kind === "third-party" && entry.source_url && <a href={entry.source_url} target="_blank" rel="noopener noreferrer">Photo source</a>}
                  {entry.kind === "third-party" && entry.license_url && <a href={entry.license_url} target="_blank" rel="noopener noreferrer">Image license</a>}
                  {entry.kind === "auction-credited" && entry.lot_url && <a href={entry.lot_url} target="_blank" rel="nofollow noopener">Auction lot</a>}
                </span>
              </span>
            );
          },
          // ```youtube and ```x-post fences become embeds (see src/lib/blog-embeds.mjs).
          pre: ({ node, children }) => embedFromPre(node as never, placement) ?? <pre>{children}</pre>,
          table: ({ children }) => ebayBuy
            ? <GradeShopTable config={ebayBuy} placement={placement}>{children}</GradeShopTable>
            : <div className="table-scroll"><table>{children}</table></div>,
        }}
      >
        {content}
      </Markdown>
      {hasXPosts ? <XWidgets /> : null}
    </div>
  );
}
