import type { NextConfig } from "next";

const config: NextConfig = {
  devIndicators: false,
  images: {
    // Local files under public/ (including /archive and /_projects) are eligible.
    // remotePatterns is omitted because no next/image src is a remote URL.
    formats: ["image/avif", "image/webp"],
  },
};

export default config;
