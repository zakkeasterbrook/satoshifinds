import Markdown, { defaultUrlTransform } from "react-markdown";
import remarkGfm from "remark-gfm";
import { tocHeadings } from "../lib/blog-seo.mjs";
import { projectAssetUrl } from "../lib/projects";
import { markdownHeadings } from "./MarkdownHeadings";

export default function ProjectMarkdown({ content, slug }: { content: string; slug: string }) {
  const sections = tocHeadings(content);
  return (
    <div className="article-body">
      {sections.length > 0 && (
        <nav aria-label="Sections in this report">
          <details>
            <summary>Jump to a section</summary>
            <ul>
              {sections.map((section) => <li key={section.id}><a href={`#report-${section.id}`}>{section.text}</a></li>)}
            </ul>
          </details>
        </nav>
      )}
      <Markdown
        remarkPlugins={[remarkGfm]}
        urlTransform={(url) => defaultUrlTransform(url.startsWith("#") ? url : projectAssetUrl(slug, url))}
        components={{
          ...markdownHeadings("report-"),
          a: ({ href, children }) => <a href={href} {...(href?.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{children}</a>,
          table: ({ children }) => <div className="table-scroll"><table>{children}</table></div>,
        }}
      >{content}</Markdown>
    </div>
  );
}
