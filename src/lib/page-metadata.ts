import type { Metadata } from "next";

import { site } from "./site";

export const defaultTitle = "Satoshi Finds | Rare Finds. Real History.";
const titleSuffix = " | Satoshi Finds";

/** Document titles include the site name once. The root layout no longer uses a "%s | Satoshi Finds" template, which doubled the suffix on titles that already had it. */
export function siteTitle(title: string): string {
  const trimmed = title.trim();
  if (!trimmed || trimmed === site.name || trimmed === defaultTitle || trimmed.endsWith(titleSuffix)) {
    return trimmed || defaultTitle;
  }
  return `${trimmed}${titleSuffix}`;
}

const fallbackImage = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Satoshi Finds — Rare Finds. Real History.",
};

type PageMetadataInput = {
  title: string;
  description?: string;
  path?: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  robots?: Metadata["robots"];
  /** Use "route" on detail pages so social previews use /path/opengraph-image (rewritten to /share-image). */
  image?: "default" | "route";
};

export function pageMetadata({
  title,
  description,
  path,
  type = "website",
  publishedTime,
  modifiedTime,
  robots,
  image = "default",
}: PageMetadataInput): Metadata {
  const documentTitle = siteTitle(title);
  const socialImage =
    image === "route" && path
      ? { url: `${path}/opengraph-image`, width: 1200, height: 630, alt: title }
      : image === "default"
        ? fallbackImage
        : undefined;
  return {
    title: { absolute: documentTitle },
    description,
    robots,
    alternates: path ? { canonical: path } : undefined,
    openGraph: {
      type,
      siteName: site.name,
      title,
      description,
      url: path,
      locale: "en_US",
      ...(publishedTime ? { publishedTime } : {}),
      ...(modifiedTime ? { modifiedTime } : {}),
      ...(socialImage ? { images: [socialImage] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      creator: "@satoshifinds",
      site: "@satoshifinds",
      title,
      description,
      ...(socialImage ? { images: [socialImage.url] } : {}),
    },
  };
}
