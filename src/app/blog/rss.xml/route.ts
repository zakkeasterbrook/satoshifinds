import { getVisibleBlogPosts, publishAtNewYork } from "../../../lib/blog";
import { site, siteOrigin } from "../../../lib/site";

export const revalidate = 3600;
export const dynamic = "force-static";

function escape(value: string) {
  return value.replace(/[<>&"']/g, (char) => ({
    "<": "&lt;",
    ">": "&gt;",
    "&": "&amp;",
    '"': "&quot;",
    "'": "&apos;",
  })[char]!);
}

export function GET() {
  const origin = siteOrigin();
  const items = getVisibleBlogPosts()
    .map((post) => {
      const url = new URL(`/blog/${post.slug}`, origin).href;
      return `<item><title>${escape(post.title)}</title><link>${escape(url)}</link><guid>${escape(url)}</guid><pubDate>${publishAtNewYork(post.date).toUTCString()}</pubDate><description>${escape(post.description)}</description></item>`;
    })
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${escape(site.name)} Blog</title><link>${escape(new URL("/blog", origin).href)}</link><description>${escape("Guides, price notes, and collecting advice from Satoshi Finds.")}</description>${items}</channel></rss>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
