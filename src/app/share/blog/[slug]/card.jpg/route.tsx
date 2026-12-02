import { notFound } from "next/navigation";

import { getAllBlogPosts, getBlogPostBySlug } from "../../../../../lib/blog";
import { loadLedger, postShareSpec } from "../../../../../lib/share-card.mjs";
import { renderShareCard } from "../../../../../lib/share-card-render";

// Pre-rendered at build: one static JPEG per post (drafts excluded; scheduled posts included so the card exists the day they go live).
export const dynamic = "force-static";
export const dynamicParams = false;
export const runtime = "nodejs";

export function generateStaticParams() {
  return getAllBlogPosts().filter((p) => !p.draft).map((p) => ({ slug: p.slug }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const post = getBlogPostBySlug((await params).slug);
  if (!post) notFound();
  const spec = postShareSpec(post, loadLedger());
  if ("problem" in spec) throw new Error(`${post.slug}: ${spec.problem}`);
  return renderShareCard(spec as never);
}
