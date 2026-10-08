import type { Metadata } from "next";
import { getPagePreview, pagePreviewUrl } from "./page-preview";

export function pageShareMetadata(path: string, existing: Metadata = {}): Metadata {
  const preview = getPagePreview(path);
  if (!preview) return {};
  const image = pagePreviewUrl(preview);
  const title = typeof existing.title === "string" ? existing.title : existing.title && "absolute" in existing.title ? existing.title.absolute || preview.title : preview.title;
  const description = existing.description || preview.description;
  return {
    openGraph: { ...existing.openGraph, type: path.startsWith("/pikachu/") || path.startsWith("/carddass/") || path.startsWith("/stories/") || path.startsWith("/research/") ? "article" : "website", title, description, url: preview.path, siteName: "Satoshi Finds", images: [{ url: image, width: 1200, height: 630, alt: preview.title }] },
    twitter: { ...existing.twitter, card: "summary_large_image", creator: "@satoshifinds", site: "@satoshifinds", title, description, images: [{ url: image, alt: preview.title }] },
  };
}
