import Link from "next/link";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { AFFILIATE_REL } from "../lib/affiliates";

export default function BlogMarkdown({ content, affiliateUrls }: { content: string; affiliateUrls: string[] }) {
  const sponsored = new Set(affiliateUrls);
  return (
    <div className="article-body">
      <Markdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children }) => {
            if (!href) return <a>{children}</a>;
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
