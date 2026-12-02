import { notFound } from "next/navigation";

import { getAllBlogPosts } from "../../../../../lib/blog";
import { PAGE_CARDS, loadLedger, pageShareSpec } from "../../../../../lib/share-card.mjs";
import { renderShareCard } from "../../../../../lib/share-card-render";

// Home, /blog, /gifts, /pikachu and the category hubs. Pre-rendered at build.
export const dynamic = "force-static";
export const dynamicParams = false;
export const runtime = "nodejs";

export function generateStaticParams() {
  return Object.keys(PAGE_CARDS).map((key) => ({ key }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ key: string }> }) {
  const spec = pageShareSpec((await params).key, { posts: getAllBlogPosts().filter((p) => !p.draft && !p.scheduled).length, ledger: loadLedger() });
  if (!spec) notFound();
  return renderShareCard(spec as never);
}
