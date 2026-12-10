import type { Metadata } from "next";
import BlogPage from "@/features/blog/page/BlogPage";
import { blogMetadata } from "@/features/blog/constants/blog.constants";

export const metadata: Metadata = blogMetadata;

export default function Blog() {
  return <BlogPage />;
}
