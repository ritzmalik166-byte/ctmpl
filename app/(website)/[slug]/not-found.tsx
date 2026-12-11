import type { Metadata } from "next";
import { NotFoundSection } from "@/features/not-found/NotFound.Section";

export const metadata: Metadata = { title: "Page not found | Creative Thinks Media", robots: { index: false } };

/** A blog post (or any /<slug>) that doesn't exist: the office 404, inside the navbar and footer. */
export default function PostNotFound() {
  return <NotFoundSection />;
}
