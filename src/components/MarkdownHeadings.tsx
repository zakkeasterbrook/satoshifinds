import type { ReactNode } from "react";
import { headingIdFactory } from "../lib/blog-seo.mjs";

type HastNode = { type?: string; value?: string; children?: HastNode[] };
const nodeText = (node?: HastNode): string =>
  !node ? "" : node.type === "text" ? node.value || "" : (node.children || []).map(nodeText).join("");

export function markdownHeadings(prefix = "") {
  // Same ids, in the same order, as extractHeadings() in src/lib/blog-seo.mjs (used for the table of contents).
  const nextId = headingIdFactory();
  const heading = (Tag: "h2" | "h3" | "h4" | "h5" | "h6") =>
    function Heading({ node, children }: { node?: unknown; children?: ReactNode }) {
      const id = prefix + nextId(nodeText(node as HastNode));
      return <Tag id={id}>{children}</Tag>;
    };

  return { h2: heading("h2"), h3: heading("h3"), h4: heading("h4"), h5: heading("h5"), h6: heading("h6") };
}
