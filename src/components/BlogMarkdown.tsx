import Link from "next/link";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { AFFILIATE_REL } from "../lib/affiliates";
import { getAllBlogPosts } from "../lib/blog";
import { internalBlogLinkState } from "../lib/blog-links.mjs";
import { siteOrigin } from "../lib/site";
import imageRights from "../../data/image-rights.json";
import styles from "./Blog.module.css";
import { embedFromPre } from "./BlogEmbeds";

type LedgerImage = { file: string; alt?: string; caption: string };
const ledger = new Map((imageRights.images as LedgerImage[]).map((entry) => [entry.file, entry]));

export default function BlogMarkdown({ content, affiliateUrls }: { content: string; affiliateUrls: string[] }) {
  const sponsored = new Set(affiliateUrls);
  const catalog = getAllBlogPosts();
  const origin = siteOrigin();

  let disclosed = false;

  return (
    <div className="article-body">
      <Markdown
        remarkPlugins={[remarkGfm]}
        components={{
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
              if (disclosed) return link;
              disclosed = true;
              return (
                <>
                  <span className={styles.disclosure}>
                    We may earn a commission from this link.{" "}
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
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={entry.file} alt={alt || entry.alt || ""} loading="lazy" decoding="async" />
                <span className={styles.credit}>{entry.caption}</span>
              </span>
            );
          },
          // ```youtube and ```x-post fences become embeds (see src/lib/blog-embeds.mjs).
          pre: ({ node, children }) => embedFromPre(node as never) ?? <pre>{children}</pre>,
          table: ({ children }) => <div className="table-scroll"><table>{children}</table></div>,
        }}
      >
        {content}
      </Markdown>
    </div>
  );
}
