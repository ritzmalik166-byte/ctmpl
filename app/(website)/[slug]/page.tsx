import type { Metadata } from "next";
import { Suspense } from "react";
import { BlogPostPage } from "@/features/blog-post/page/BlogPostPage";
import { PostSkeleton } from "@/features/blog-post/components/PostSkeleton";
import { getPost } from "@/features/blog-post/lib/posts";
import { DUMMY_SLUG } from "@/features/blog-post/lib/samples";
import { siteOrigin } from "@/features/blog-post/lib/content";
import { SHARE_IMAGE } from "@/lib/seo/pageMetadata";

/** A single blog post at /<slug>. Other top-level pages (/about-us, /services…) are matched first. */
export async function generateStaticParams() {
  return [{ slug: DUMMY_SLUG }];
}

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug.toLowerCase());
  if (!post) return { title: "Post not found | Creative Thinks Media", robots: { index: false } };

  const url = `${siteOrigin()}/${post.slug}`;
  return {
    title: post.metaTitle,
    description: post.metaDescription,
    keywords: post.metaKeywords,
    alternates: { canonical: url },
    robots: post.sample ? { index: false, follow: true } : undefined,
    openGraph: {
      type: "article",
      url,
      title: post.metaTitle,
      description: post.metaDescription,
      siteName: "Creative Thinks Media",
      images: [SHARE_IMAGE],
      authors: ["Creative Thinks Media"],
      publishedTime: post.createdAt,
      modifiedTime: post.updatedAt,
      section: post.category?.name,
      tags: post.tags,
    },
    twitter: { card: "summary_large_image", title: post.metaTitle, description: post.metaDescription, images: [{ url: SHARE_IMAGE.url, alt: SHARE_IMAGE.alt }] },
  };
}

async function Post({ params }: { params: PageProps<"/[slug]">["params"] }) {
  const { slug } = await params;
  return <BlogPostPage slug={slug.toLowerCase()} />;
}

export default function Page({ params }: PageProps<"/[slug]">) {
  return (
    <Suspense fallback={<PostSkeleton />}>
      <Post params={params} />
    </Suspense>
  );
}
