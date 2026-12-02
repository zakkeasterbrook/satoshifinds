import { ogImageResponse } from "../../lib/og-image";
import { getPagePreview } from "../../lib/page-preview";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const route = url.searchParams.get("page");
  const preview = route ? getPagePreview(route) : undefined;
  if (!preview) return new Response("Page not found", { status: 404 });
  return ogImageResponse({
    title: preview.title,
    label: preview.label,
    description: preview.description,
    image: preview.image,
    rotation: preview.rotation,
    date: preview.date,
  });
}
