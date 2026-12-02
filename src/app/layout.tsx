import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import { site, siteOrigin } from "../lib/site";

import "./globals.css";

const title = "Satoshi Finds | Rare Finds. Real History.";

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin()),

  title: {
    default: title,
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

  openGraph: {
    type: "website",
    siteName: site.name,
    title,
    description: site.description,
    locale: "en_US",

    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Satoshi Finds — Rare Finds. Real History.",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    creator: "@satoshifinds",
    site: "@satoshifinds",
    title,
    description: site.description,
    images: ["/opengraph-image"],
  },

  alternates: {
    types: {
      "application/rss+xml": "/feed.xml",
    },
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
      <body>
        <a className="skip-to-content" href="#content">
          Skip to content
        </a>

        <SiteHeader />

        {children}

        <SiteFooter />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}