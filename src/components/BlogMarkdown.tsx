import type React from "react";
import { cache } from "react";
import Link from "next/link";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { AFFILIATE_REL } from "../lib/affiliates";
import { getAllBlogPosts } from "../lib/blog";
import { internalBlogLinkState } from "../lib/blog-links.mjs";
import { siteOrigin } from "../lib/site";
import { headingIdFactory } from "../lib/blog-seo.mjs";
import imageRights from "../../data/image-rights.json";
import styles from "./Blog.module.css";
import { embedFromPre } from "./BlogEmbeds";

type HastNode = { type?: string; value?: string; children?: HastNode[] };
const nodeText = (node?: HastNode): string =>
  !node ? "" : node.type === "text" ? node.value || "" : (node.children || []).map(nodeText).join("");

type LedgerImage = { file: string; alt?: string; caption: string; width?: number; height?: number; source_url?: string; license_url?: string; kind: string };
const ledger = new Map((imageRights.images as LedgerImage[]).map((entry) => [entry.file, entry]));
// An illustrated long read can render many prose segments in one request.
const getMarkdownCatalog = cache(getAllBlogPosts);

export default function BlogMarkdown({ content, affiliateUrls, placement = "blog", showAffiliateDisclosure = true }: { content: string; affiliateUrls: string[]; placement?: string; showAffiliateDisclosure?: boolean }) {
  const sponsored = new Set(affiliateUrls);
  const hasAmazonLinks = affiliateUrls.some((href) => {
    const hostname = new URL(href).hostname;
    return hostname === "amazon.com" || hostname.endsWith(".amazon.com");
  });
  const catalog = getMarkdownCatalog();
  const origin = siteOrigin();

  let disclosed = false;
  // Same ids, in the same order, as extractHeadings() in src/lib/blog-seo.mjs (used for the table of contents).
  const nextId = headingIdFactory();
  const heading = (Tag: "h2" | "h3" | "h4" | "h5" | "h6") =>
    function Heading({ node, children }: { node?: unknown; children?: React.ReactNode }) {
      const id = nextId(nodeText(node as HastNode));
      return <Tag id={id}>{children}</Tag>;
    };

  return (
    <div className="article-body">
      <Markdown
        remarkPlugins={[remarkGfm]}
        components={{
          h2: heading("h2"),
          h3: heading("h3"),
          h4: heading("h4"),
          h5: heading("h5"),
          h6: heading("h6"),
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

            if (sponsored.has(href)) {
              const link = (
                <a href={href} target="_blank" rel={AFFILIATE_REL}>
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
                <a href={href} target="_blank" rel="noopener noreferrer">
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
            return (
              <span className={styles.figure}>
                <a className={styles.figureLink} href={entry.file} target="_blank" rel="noopener noreferrer" aria-label={`Open full-size image: ${alt || entry.alt || "article illustration"}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={entry.file} alt={alt || entry.alt || ""} width={entry.width} height={entry.height} loading="lazy" decoding="async" />
                </a>
                <span className={styles.credit}>{entry.caption}</span>
                <span className={styles.imageActions}>
                  <a href={entry.file} target="_blank" rel="noopener noreferrer">View full-size image</a>
                  {entry.kind === "third-party" && entry.source_url && <a href={entry.source_url} target="_blank" rel="noopener noreferrer">Photo source</a>}
                  {entry.kind === "third-party" && entry.license_url && <a href={entry.license_url} target="_blank" rel="noopener noreferrer">Image license</a>}
                </span>
              </span>
            );
          },
          // ```youtube and ```x-post fences become embeds (see src/lib/blog-embeds.mjs).
          pre: ({ node, children }) => embedFromPre(node as never, placement) ?? <pre>{children}</pre>,
          table: ({ children }) => <div className="table-scroll"><table>{children}</table></div>,
        }}
      >
        {content}
      </Markdown>
    </div>
  );
}
