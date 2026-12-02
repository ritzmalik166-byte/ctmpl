import type { Metadata } from "next";
import { BlogPreviewPage } from "@/features/dashboard/components/blogs/BlogPreviewPage";

export const metadata: Metadata = { title: "Preview blog | CTM Dashboard" };

// The preview reads the blog id from the URL on the client and loads it from /api/admin/blogs/:id
export default function PreviewBlogPage() {
    return <BlogPreviewPage />;
}
