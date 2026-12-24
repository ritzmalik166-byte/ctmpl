import type { Metadata } from "next";

/** The live site answers on the bare domain (www redirects to it), so canonicals use it too. */
const ORIGIN = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") || "https://creativethinksmedia.com";

const SITE_NAME = "Creative Thinks Media";

/** The logo on white at 1200×630, the size WhatsApp, iMessage, Facebook, LinkedIn and X show as a large card. */
const SHARE_IMAGE = {
  url: `${ORIGIN}/images/website/brand/ctm-share.png`,
  width: 1200,
  height: 630,
  type: "image/png",
  alt: "Creative Thinks Media logo",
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
    twitter: { card: "summary_large_image", title, description, images: [{ url: SHARE_IMAGE.url, alt: SHARE_IMAGE.alt }] },
  };
}
