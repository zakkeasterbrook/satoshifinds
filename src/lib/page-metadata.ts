import type { Metadata } from "next";

import { alreadyHasTitleSuffix, fitSiteTitle, TITLE_SUFFIX } from "./record-seo.mjs";
import { site } from "./site";
import { loadLedger, pageKeyForPath, pageShareSpec, pageShareUrl } from "./share-card.mjs";
import { getAllBlogPosts } from "./blog";

export const defaultTitle = "Satoshi Finds | Rare Finds. Real History.";
/** Absolute homepage title. Do not run this through the "| Satoshi Finds" suffix. */
export const homeTitle = "Satoshi Finds: Rare Card Research & Price Guides";
export const homeDescription = "Satoshi Finds publishes rare card research and price guides for Pokémon, One Piece, sports and more. See sold prices by grade, with sources and dates.";
const titleSuffix = TITLE_SUFFIX;

/** Document titles include the site name once. The root layout no longer uses a "%s | Satoshi Finds" template, which doubled the suffix on titles that already had it. */
export function siteTitle(title: string): string {
  const trimmed = title.trim();
  if (!trimmed || trimmed === site.name || trimmed === defaultTitle || trimmed === homeTitle || alreadyHasTitleSuffix(trimmed)) {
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
  /**
   * When set, the document <title> is shortened to this many characters
   * (including the site suffix). Open Graph and Twitter titles keep the
   * unsuffixed page title.
   */
  maxDocumentTitle?: number;
  /** Merged into alternates; `path` still sets the canonical unless one is provided here. */
  alternates?: Metadata["alternates"];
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
  maxDocumentTitle,
  alternates,
}: PageMetadataInput): Metadata {
  const documentTitle =
    maxDocumentTitle != null ? fitSiteTitle(title, maxDocumentTitle) : siteTitle(title);
  const cardKey = path ? pageKeyForPath(path) : undefined;
  const card = cardKey ? pageShareSpec(cardKey, { posts: getAllBlogPosts().filter((p) => !p.draft && !p.scheduled).length, ledger: loadLedger() }) : undefined;
  const socialImage =
    image === "route" && path
      ? { url: `${path}/opengraph-image`, width: 1200, height: 630, alt: title }
      : image === "default"
        ? cardKey && card
          ? { url: pageShareUrl(cardKey, card), width: 1200, height: 630, alt: card.alt, type: "image/jpeg" }
          : fallbackImage
        : undefined;
  const canonical = alternates && "canonical" in alternates && alternates.canonical != null
    ? alternates.canonical
    : path;
  return {
    title: { absolute: documentTitle },
    description,
    // An undefined key would replace the inherited root robots metadata.
    // Keep explicit indexing rules, including noindex routes, unchanged.
    ...(robots !== undefined ? { robots } : {}),
    alternates: path || alternates
      ? {
          ...(canonical ? { canonical } : {}),
          ...alternates,
        }
      : undefined,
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
      ...(socialImage ? { images: [{ url: socialImage.url, alt: socialImage.alt }] } : {}),
    },
  };
}
