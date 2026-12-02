import type { Metadata } from "next";
import { BlogEditor } from "@/features/dashboard/components/blogs/BlogEditor";

export const metadata: Metadata = { title: "New blog | CTM Dashboard" };

export default function NewBlogPage() {
    return <BlogEditor />;
}
