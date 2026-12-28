import type { NextConfig } from "next";
import { redirects } from "./config/redirects";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // app/global-not-found.tsx: one 404 for unmatched URLs across the three root layouts
  experimental: { globalNotFound: true },
  /**
   * Remote blog covers next/image may load: the old WordPress posts keep their
   * covers on creativethinksmedia.com (/assets/media).
   */
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "creativethinksmedia.com", pathname: "/**" },
      { protocol: "https", hostname: "www.creativethinksmedia.com", pathname: "/**" },
    ],
  },
  /** Old WordPress URLs → their new pages, 301 in one hop (config/redirects.ts also strips trailing slashes). */
  skipTrailingSlashRedirect: true,
  async redirects() {
    return redirects;
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
