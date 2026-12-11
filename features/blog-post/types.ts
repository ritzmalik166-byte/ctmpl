/** One published blog post, as the single blog page shows it (from the Blog schema, made plain for rendering). */
export type PublicPost = {
  slug: string;
  title: string;
  /** Editor HTML, as saved by the dashboard. */
  content: string;
  /** Cover: /blogs-images/… or an https URL. */
  image: string;
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string[];
  tags: string[];
  category: { name: string; slug: string } | null;
  totalViews: number;
  shares: number;
  isTrending: boolean;
  /** ISO dates. */
  createdAt: string;
  updatedAt: string;
  /** True for the built-in sample posts shown until real posts are published. */
  sample?: boolean;
};

/** A smaller card for "Keep reading". */
export type PostCard = Pick<PublicPost, "slug" | "title" | "image" | "metaDescription" | "category" | "createdAt"> & { readTime: number; href: string };

/** A heading in the story, for the "On this page" list. */
export type TocItem = { id: string; text: string; level: 2 | 3 };
