import type { NextConfig } from "next";

type Redirect = Awaited<ReturnType<NonNullable<NextConfig["redirects"]>>>[number];

/**
 * Old creativethinksmedia.com (WordPress) addresses → this site, all 301.
 * Keys are paths without a trailing slash, in path-to-regexp syntax.
 * Pages that kept their address (/about-us, /services/radio, the blog posts…) aren't listed.
 */
const moved: Record<string, string> = {
  // services with a new name
  "/services/print": "/services/newspaper-ad-services",
  "/services/creative-agency": "/services/creative-services",
  "/services/creative-agency-2": "/services/creative-services",

  // services and pages that were removed
  "/services/production": "/",
  "/services/event-management": "/",
  "/services/artist-management": "/",
  "/e-books/:path*": "/",

  // WordPress blog archives: the blog page lists every post now
  "/blog/page/:path*": "/blog",
  "/category/:path*": "/blog",
  "/tag/:path*": "/blog",
  "/author/:path*": "/blog",
  "/feed": "/blog",

  // files
  "/assets/media/CTMCorporateProfile.pdf": "/documents/ctm-corporate-profile.pdf",
  "/sitemap_index.xml": "/sitemap.xml",
  "/wp-sitemap.xml": "/sitemap.xml",
  "/post_tag-sitemap.xml": "/sitemap.xml",
  "/author-sitemap.xml": "/sitemap.xml",
};

/**
 * WordPress addresses all end in "/". Next's own slash redirect runs first and is a 308, so an old link would
 * hop twice (308, then 301). It is switched off in next.config.ts (skipTrailingSlashRedirect): `{/}?` takes the
 * slash along in the same hop, and the last two rules strip it everywhere else (308 on /api keeps a POST a POST).
 */
export const redirects: Redirect[] = [
  ...Object.entries(moved).map(([source, destination]) => ({ source: `${source}{/}?`, destination, statusCode: 301 as const })),
  { source: "/api/:path+/", destination: "/api/:path+", permanent: true },
  { source: "/:path+/", destination: "/:path+", statusCode: 301 },
];
