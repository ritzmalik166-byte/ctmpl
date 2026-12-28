import type { Metadata } from "next";

/** The live site answers on the bare domain (www redirects to it), so canonicals use it too. */
export const ORIGIN = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") || "https://creativethinksmedia.com";

const SITE_NAME = "Creative Thinks Media";

/** The logo on white at 1200×630, the size WhatsApp, iMessage, Facebook, LinkedIn and X show as a large card. */
export const SHARE_IMAGE = {
  url: `${ORIGIN}/images/website/brand/ctm-share.png`,
  width: 1200,
  height: 630,
  type: "image/png",
  alt: "Creative Thinks Media logo",
};

const TWITTER_IMAGE = { url: SHARE_IMAGE.url, alt: SHARE_IMAGE.alt };

/** Author, creator and publisher tags, plus the logo card for any page that sets no Open Graph of its own. Used by the root layouts, so every page inherits it. */
export const siteMetadata: Metadata = {
  authors: [{ name: SITE_NAME, url: ORIGIN }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  openGraph: { type: "website", locale: "en_IN", siteName: SITE_NAME, images: [SHARE_IMAGE] },
  twitter: { card: "summary_large_image", images: [TWITTER_IMAGE] },
};

type PageSeo = { path: `/${string}`; title: string; description: string; keywords: string[] };

/** Title, description, keywords, canonical, Open Graph and Twitter card for one page. */
export function pageMetadata({ path, title, description, keywords }: PageSeo): Metadata {
  const url = path === "/" ? ORIGIN : `${ORIGIN}${path}`;
  return {
    title,
    description,
    keywords,
    alternates: { canonical: url },
    openGraph: { type: "website", locale: "en_IN", siteName: SITE_NAME, url, title, description, images: [SHARE_IMAGE] },
    twitter: { card: "summary_large_image", title, description, images: [TWITTER_IMAGE] },
  };
}
