import type { Metadata } from "next";
import { BlogEditor } from "@/features/dashboard/components/blogs/BlogEditor";

export const metadata: Metadata = { title: "Edit blog | CTM Dashboard" };

// The editor reads the blog id from the URL on the client and loads it from /api/admin/blogs/:id
export default function EditBlogPage() {
    return <BlogEditor />;
}
