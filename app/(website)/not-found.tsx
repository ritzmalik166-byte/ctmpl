import type { Metadata } from "next";
import { NotFoundSection } from "@/features/not-found/NotFound.Section";

export const metadata: Metadata = { title: "Page not found | Creative Thinks Media", robots: { index: false } };

/** Shown when a website page calls notFound() (e.g. a blog post that doesn't exist), inside the site's navbar and footer. */
export default function NotFound() {
  return <NotFoundSection />;
}
