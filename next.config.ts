import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // app/global-not-found.tsx: one 404 for unmatched URLs across the three root layouts
  experimental: { globalNotFound: true },
  /**
   * Retired service URLs (301, as on the old site): print moved to
   * /services/newspaper-ad-services; production, event management and artist
   * management were removed and send visitors to the home page.
   */
  async redirects() {
    return [
      { source: "/services/print", destination: "/services/newspaper-ad-services", statusCode: 301 },
      { source: "/services/production", destination: "/", statusCode: 301 },
      { source: "/services/event-management", destination: "/", statusCode: 301 },
      { source: "/services/artist-management", destination: "/", statusCode: 301 },
    ];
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
