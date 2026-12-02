import { getVisibleBlogPosts, publishAtNewYork } from "../../lib/blog";
import { reportMetas } from "../../lib/reports";
import { site, siteOrigin } from "../../lib/site";

// Sitewide feed: blog posts and research stories, newest first. Linked from every page <head>.
export const revalidate = 3600;
export const dynamic = "force-static";

function escape(value: string) {
  return value.replace(/[<>&"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" })[c]!);
}

export function GET() {
  const origin = siteOrigin();
  const items = [
    ...getVisibleBlogPosts().map((post) => ({
      title: post.title,
      url: new URL(`/blog/${post.slug}`, origin).href,
      date: publishAtNewYork(post.date),
      description: post.description,
      categories: post.tags,
    })),
    ...reportMetas().map((report) => ({
      title: report.title,
      url: origin + (report.href || `/stories/${report.slug}`),
      date: new Date(`${report.date}T12:00:00Z`),
      description: report.excerpt,
      categories: [] as string[],
    })),
  ].sort((a, b) => b.date.getTime() - a.date.getTime());

  const body = items
    .map((item) => `<item><title>${escape(item.title)}</title><link>${escape(item.url)}</link><guid isPermaLink="true">${escape(item.url)}</guid><pubDate>${item.date.toUTCString()}</pubDate><description>${escape(item.description)}</description>${item.categories.map((c) => `<category>${escape(c)}</category>`).join("")}</item>`)
    .join("");
  const self = `${origin}/feed.xml`;
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${escape(site.name)}</title><link>${origin}</link><atom:link href="${self}" rel="self" type="application/rss+xml"/><description>${escape(site.description)}</description><language>en-us</language>${items[0] ? `<lastBuildDate>${items[0].date.toUTCString()}</lastBuildDate>` : ""}${body}</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
