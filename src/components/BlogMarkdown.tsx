import Link from "next/link";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { AFFILIATE_REL } from "../lib/affiliates";
import { getAllBlogPosts } from "../lib/blog";
import { internalBlogLinkState } from "../lib/blog-links.mjs";
import { siteOrigin } from "../lib/site";
import styles from "./Blog.module.css";

export default function BlogMarkdown({ content, affiliateUrls }: { content: string; affiliateUrls: string[] }) {
  const sponsored = new Set(affiliateUrls);
  const catalog = getAllBlogPosts();
  const origin = siteOrigin();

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
              return (
                <a href={href} target="_blank" rel={AFFILIATE_REL}>
                  {children}
                </a>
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
          table: ({ children }) => <div className="table-scroll"><table>{children}</table></div>,
        }}
      >
        {content}
      </Markdown>
    </div>
  );
}
