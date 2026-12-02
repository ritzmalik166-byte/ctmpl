import type { Metadata } from "next";
import { BlogManagement } from "@/features/dashboard/components/blogs/BlogManagement";

export const metadata: Metadata = { title: "Blogs | CTM Dashboard" };

export default function BlogsPage() {
    return <BlogManagement />;
}
