"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { fetchBlog, timeAgo, type DashboardBlog } from "../../lib/blogsApi";
import { Button, Icon, Tape, buttonClasses } from "../ui";
import { BLOGS_HOME, BlogStamps, editHref } from "./BlogManagement";
import { BlogPreviewFrame } from "./BlogPreview";

/** /admin-dashboard/blogs/:id/preview: a saved blog exactly as readers will see it. */
export function BlogPreviewPage() {
  const { id } = useParams<{ id: string }>();
  const [blog, setBlog] = useState<DashboardBlog | null>(null);
  const [error, setError] = useState<{ missing: boolean; message: string } | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchBlog(id).then((result) => {
      if (cancelled) return;
      if (result.ok) {
        setBlog(result.blog);
        setError(null);
      } else setError({ missing: result.status === 404, message: result.message });
    });
    return () => {
      cancelled = true;
    };
  }, [id, reloadKey]);

  if (error) {
    return (
      <div className="relative mx-auto mt-10 max-w-[520px] rotate-[-0.8deg] bg-[#f9d6cc] px-6 pt-7 pb-6 text-[#8f2a1c] shadow-[0_10px_18px_-8px_rgba(64,41,20,0.45)]">
        <Tape />
        <p className="font-caveat text-[26px] leading-tight font-bold">{error.missing ? "This story isn't on file." : error.message}</p>
        <div className="mt-4 flex gap-2">
          <Link href={BLOGS_HOME} className={buttonClasses("secondary", "sm")}>
            All blogs
          </Link>
          {!error.missing && (
            <Button size="sm" onClick={() => setReloadKey((k) => k + 1)}>
              Try again
            </Button>
          )}
        </div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="space-y-4">
        <span className="block h-5 w-40 animate-pulse rounded bg-(color:--d-chip)" />
        <span className="block h-[70svh] animate-pulse rounded bg-(color:--d-paper)" />
      </div>
    );
  }

  const live = blog.blogStatus === "published" && blog.isActive;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href={BLOGS_HOME} className="group flex items-center gap-1.5 font-typewriter text-[11px] font-bold tracking-[1.6px] text-(--d-ink-2) uppercase hover:text-(--d-accent)">
          <Icon name="chevronLeft" className="size-4 transition-transform group-hover:-translate-x-0.5" />
          All blogs
        </Link>
        <Link href={editHref(blog)} className={buttonClasses("primary")}>
          <Icon name="pen" className="size-4" />
          Edit this blog
        </Link>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="font-typewriter text-[11px] font-bold tracking-[1.6px] text-(--d-ink-3) uppercase">Preview · saved {timeAgo(blog.updatedAt)}</p>
          <h1 className="mt-1 line-clamp-2 font-instrument text-[26px] leading-[1.1] font-bold tracking-[-0.5px] text-(--d-ink) sm:text-[32px]">{blog.title}</h1>
        </div>
        <BlogStamps blog={blog} />
      </div>

      {!live && (
        <p className="flex items-start gap-2 rounded-[3px] border-2 border-dashed border-[#b98b29]/50 bg-(color:--d-paper) px-4 py-2.5 text-[13.5px] text-(--d-ink-2)">
          <Icon name="eyeOff" className="mt-0.5 size-4 shrink-0 text-[#b98b29]" />
          {blog.blogStatus === "draft" ? "This is a draft. Readers can't see it until it's published." : "This blog is hidden. Switch “Show on website” on to make it visible."}
        </p>
      )}

      <BlogPreviewFrame
        className="h-[calc(100svh-150px)] min-h-[560px]"
        data={{
          title: blog.title,
          image: blog.image,
          content: blog.content ?? "",
          metaDescription: blog.metaDescription,
          categoryName: blog.category?.name,
          tags: blog.tags.map((t) => t.name),
          author: blog.publishedBy?.name,
          date: blog.createdAt,
        }}
      />
    </div>
  );
}
