import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import GrowthAnalytics from "../components/GrowthAnalytics";

import SiteHeader from "../components/SiteHeader";
import { isLiveAuctionSourceConfigured } from "../lib/live-auctions";
import SiteFooter from "../components/SiteFooter";
import { hiddenHubNavHrefs } from "../lib/categories";
import { isDecemberInNewYork } from "../lib/gifts.mjs";
import { defaultTitle } from "../lib/page-metadata";
import JsonLd from "../components/JsonLd";
import { site, siteOrigin } from "../lib/site";
import { siteJsonLd } from "../lib/structured-data";

import "./globals.css";

// Hourly ISR so the December Gift guide nav appears and hides without a deploy.
export const revalidate = 3600;

// An ordinary image URL keeps renderer dependencies out of page functions.
// /opengraph-image rewrites to the existing pre-rendered homepage share card.
const fallbackShareImage = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Satoshi Finds: Rare finds. Real history.",
  type: "image/jpeg",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin()),

  title: {
    default: defaultTitle,
    // Page titles should not include this suffix themselves. pageMetadata uses
    // an absolute title so the suffix is applied once.
    template: "%s | Satoshi Finds",
  },

  description: site.description,

  applicationName: site.name,

  authors: [
    {
      name: site.author,
    },
  ],

  creator: site.author,
  publisher: site.name,

  // Allow large editorial image previews without setting indexing rules.
  // Explicit page-level robots metadata still overrides this default.
  robots: {
    "max-image-preview": "large",
  },

  // Pages with their own previews override these site-wide defaults.
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_US",
    images: [fallbackShareImage],
  },

  twitter: {
    card: "summary_large_image",
    creator: "@satoshifinds",
    site: "@satoshifinds",
    images: [fallbackShareImage],
  },

  alternates: {
    types: {
      "application/rss+xml": "/feed.xml",
    },
  },

  // Search Console / Bing Webmaster verification tokens are set as Vercel env
  // vars (see docs/SEO-PLAYBOOK.md). Unset values render nothing.
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
  },

  other: {
    "impact-site-verification": "eb2daa02-752a-4c67-9310-927495f41433",
    ...(process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
      ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION }
      : {}),
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f5f2e9",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <JsonLd data={siteJsonLd()} />
        <a className="skip-to-content" href="#content">
          Skip to content
        </a>

        <SiteHeader hiddenHrefs={[...hiddenHubNavHrefs(), ...(isLiveAuctionSourceConfigured() ? [] : ["/ending-soon"])]} showGiftGuide={isDecemberInNewYork()} />

        {children}

        <SiteFooter />
        <GrowthAnalytics />
      </body>
    </html>
  );
}
