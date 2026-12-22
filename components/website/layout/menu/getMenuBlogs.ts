import "server-only";
import { getLatestPosts } from "@/features/blog/lib/posts";
import { navigationBlogs, type MenuBlog } from "@/config/navigation";

/**
 * The menu's "Latest from the blog": the five newest live posts from the blog
 * API (cached and tagged `blogs`, see getLatestPosts), each on its slot's paper
 * and pin colours. Falls back to the placeholder posts when there are none or
 * the database can't be reached.
 */
export async function getMenuBlogs(): Promise<MenuBlog[]> {
  const posts = await getLatestPosts(navigationBlogs.length);
  if (!posts.length) return navigationBlogs;
  return posts.map((post, i) => ({
    tag: `${post.topic} · ${post.date}`,
    title: post.title,
    href: post.href,
    image: post.cover,
    paper: navigationBlogs[i].paper,
    pin: navigationBlogs[i].pin,
  }));
}
