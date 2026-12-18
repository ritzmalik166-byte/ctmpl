import type { StaticImageData } from "next/image";
import { heroSearches } from "../constants/blog.constants";
import type { BlogPost } from "../types";

/** One result card under the hero's search bar. */
export type SearchHit = {
  title: string;
  topic: string;
  readTime: number;
  cover: StaticImageData | string;
  href: string;
};
export type HeroSearch = { query: string; hits: SearchHit[] };

const HITS = 3;

/**
 * Pairs each hero search with the three posts that suit it best: a term in the
 * title counts double, in the topic or summary once. Ties and empty slots go to
 * the newer post; a post shown for the previous search is passed over when
 * another will do, so the results visibly change.
 */
export function heroSearchResults(posts: readonly BlogPost[]): HeroSearch[] {
  let previous = new Set<string>();
  return heroSearches.map(({ query, terms }) => {
    const ranked = posts
      .map((post, order) => {
        const title = post.title.toLowerCase();
        const rest = `${post.topic} ${post.excerpt}`.toLowerCase();
        const score = terms.reduce((n, t) => n + (title.includes(t) ? 2 : 0) + (rest.includes(t) ? 1 : 0), 0);
        return { post, order, score, seen: previous.has(post.slug) };
      })
      .sort((a, b) => b.score - a.score || Number(a.seen) - Number(b.seen) || a.order - b.order);
    const picked = ranked.slice(0, HITS).map((r) => r.post);
    previous = new Set(picked.map((p) => p.slug));
    return {
      query,
      hits: picked.map(({ title, topic, readTime, cover, href }) => ({ title, topic, readTime, cover, href })),
    };
  });
}
