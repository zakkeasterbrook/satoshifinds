import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

import SiteHeader from "../components/SiteHeader";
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

  // Keep only site-wide OG/Twitter defaults here. Page title, description, and
  // images come from generateMetadata / opengraph-image so inner pages do not
  // inherit the homepage social preview.
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_US",
  },

  twitter: {
    card: "summary_large_image",
    creator: "@satoshifinds",
    site: "@satoshifinds",
  },

  alternates: {
    types: {
      "application/rss+xml": "/feed.xml",
    },
  },

  other: {
    "impact-site-verification": "eb2daa02-752a-4c67-9310-927495f41433",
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
    <html lang="en">
      <head>
        <meta name="impact-site-verification" {...{value: "eb2daa02-752a-4c67-9310-927495f41433"}} />
      </head>
      <body>
        <JsonLd data={siteJsonLd()} />
        <a className="skip-to-content" href="#content">
          Skip to content
        </a>

        <SiteHeader hiddenHrefs={hiddenHubNavHrefs()} showGiftGuide={isDecemberInNewYork()} />

        {children}

        <SiteFooter />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}