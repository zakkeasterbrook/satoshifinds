import type { NextConfig } from "next";

const config: NextConfig = {
  ...(process.env.SF_BUILD_CPUS ? { experimental: { cpus: Number(process.env.SF_BUILD_CPUS) } } : {}),
  staticPageGenerationTimeout: Number(process.env.SF_BUILD_TIMEOUT || 60),
  devIndicators: false,
  outputFileTracingIncludes: {
    "/luffy-files/browse": ["./data/luffy/*.json"],
    "/luffy-files/cards/*": ["./data/luffy/*.json"],
    "/sitemap.xml": ["./data/luffy/*.json"],
    "/sitemap-index": ["./data/luffy/*.json"],
    "/sitemap/*": ["./data/luffy/*.json"],
  },
  images: {
    // Local files under public/ (including /archive and /_projects) are eligible.
    // Official pokemontcg.io card scans are allowed for ledger kind official-card-image.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.pokemontcg.io",
        pathname: "/**",
      },
    ],
    formats: ["image/avif", "image/webp"],
  },
  // Per-page opengraph-image.ts routes each become a Hobby-plan serverless
  // function and pushed the project over the 12-function limit. Serve those
  // URLs through the existing /share-image function instead.
  async redirects() {
    return [
      { source: "/before-the-booster", destination: "/carddass", permanent: true },
      // Slashless /archive/pikachu resolves relative links against /archive/.
      { source: "/archive/downloads/:path*", destination: "/archive/pikachu/downloads/:path*", permanent: true },
      { source: "/archive/timelines/:path*", destination: "/archive/pikachu/timelines/:path*", permanent: true },
      { source: "/archive/records.json", destination: "/archive/pikachu/records.json", permanent: true },
    ];
  },
  async rewrites() {
    return [
      // The sitemap is split (src/app/sitemap.ts); /sitemap.xml is the index.
      { source: "/sitemap.xml", destination: "/sitemap-index" },
      // Keep the legacy fallback URL without importing the image renderer
      // into every page through Next's root metadata file convention.
      { source: "/opengraph-image", destination: "/share/page/home/card.jpg" },
      { source: "/carddass/:id/opengraph-image", destination: "/share-image?page=/carddass/:id" },
      { source: "/pikachu/:id/opengraph-image", destination: "/share-image?page=/pikachu/:id" },
      { source: "/research/:slug/cards/:id/opengraph-image", destination: "/share-image?page=/research/:slug/cards/:id" },
      { source: "/research/:slug/opengraph-image", destination: "/share-image?page=/research/:slug" },
      { source: "/stories/:slug/opengraph-image", destination: "/share-image?page=/stories/:slug" },
    ];
  },
};

export default config;
