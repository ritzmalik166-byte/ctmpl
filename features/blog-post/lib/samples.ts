import { DUMMY_POST_HREF, DUMMY_POST_SLUG, samplePosts } from "@/features/blog/constants/blog.constants";
import agency from "@/public/images/website/home/pinboard/blogs/blog-agency.webp";
import print from "@/public/images/website/home/pinboard/blogs/blog-print.webp";
import type { PostCard, PublicPost } from "../types";

/**
 * The dummy post: one full blog post that every card on the blog page opens,
 * so the single post page can be seen before real posts are published from
 * the dashboard. A real post with the same slug always wins. Remove (and point
 * the blog page at real slugs) once the blog has real posts.
 */
export const DUMMY_SLUG = DUMMY_POST_SLUG;
export const DUMMY_HREF = DUMMY_POST_HREF;

const content = `
<p>Most brands don&rsquo;t fail for lack of ideas. They fail because the newspaper ad says one thing, the reels say another and the website says a third. An <strong>integrated marketing campaign</strong> fixes that: one idea, planned once, carried across every channel your customer actually uses.</p>
<p>Here is the process we follow on our seven floors, from the first conversation to the report on your desk.</p>

<h2>1. Start with one clear business goal</h2>
<p>&ldquo;More awareness&rdquo; is not a goal. &ldquo;Sixty site visits for the new tower by month end&rdquo; is. Before we talk about creative, we agree on the number that matters and how we will measure it.</p>
<ul>
  <li><strong>Sales goals:</strong> enquiries, bookings, store visits, orders.</li>
  <li><strong>Brand goals:</strong> recall, reach in the right city, share of conversation.</li>
  <li><strong>Hiring or event goals:</strong> registrations, attendance, applications.</li>
</ul>

<h2>2. Know exactly who you are talking to</h2>
<p>We build a simple picture of the buyer: where they live, what they read in the morning, which station is on in their car, what they search for at night. That picture decides the media mix far better than habit does.</p>
<blockquote><p>Pick the person first. The channels will pick themselves.</p></blockquote>

<h2>3. One big idea, many sizes</h2>
<p>The idea has to survive a half-page newspaper ad, a thirty-second jingle, a six-second reel and a search headline. If it only works in one format, it is a format, not an idea.</p>
<figure>
  <img src="${print.src}" alt="A paper-craft newspaper ad layout pinned on a desk" width="1200" height="750" />
  <figcaption>The same idea, cut down for print, radio and social.</figcaption>
</figure>
<h3>How the idea travels</h3>
<table>
  <thead><tr><th>Channel</th><th>Job it does</th><th>What we measure</th></tr></thead>
  <tbody>
    <tr><td>Print</td><td>Trust and detail for big decisions</td><td>Coupon codes, call tracking</td></tr>
    <tr><td>Radio</td><td>Frequency and recall in the city</td><td>Search lift, call spikes</td></tr>
    <tr><td>Video and reels</td><td>Emotion and story</td><td>Views, saves, site visits</td></tr>
    <tr><td>Search and social ads</td><td>Catching intent at the right moment</td><td>Cost per lead</td></tr>
    <tr><td>Website</td><td>Turning interest into an enquiry</td><td>Form fills, WhatsApp chats</td></tr>
  </tbody>
</table>

<h2>4. Plan the calendar, not just the creative</h2>
<p>Teasers, launch, sustain, reminder. Each phase gets its own message and budget share, and every channel knows its date. Nothing goes live on its own.</p>
<ol>
  <li>Week 1: teaser posts and a radio countdown.</li>
  <li>Week 2: launch day newspaper jacket, video premiere and search ads.</li>
  <li>Weeks 3 to 6: retargeting, testimonials and offers.</li>
  <li>Week 7: reminder burst and the final push.</li>
</ol>

<h2>5. Make it easy to say yes</h2>
<p>Every piece ends with one clear action: a number people can tap, a short form, a WhatsApp chat or a location pin. Then someone replies within the hour. The fastest follow-up wins more leads than the biggest budget.</p>

<h2>6. Read the numbers every week</h2>
<p>We share a simple weekly sheet: what we spent, what came in, what we are changing. Budgets move towards what works. Nothing waits for the post-campaign report.</p>
<hr />
<p>Planning a launch, a festive push or a full rebrand? <a href="/services">Walk through our floors</a> or use the form on this page, and we will come back with a plan and a clear quote within one working day.</p>
`;

const created = new Date(Date.UTC(2026, 11, 8, 4, 30)).toISOString();

export const dummyPost: PublicPost = {
  slug: DUMMY_SLUG,
  title: "How to plan an integrated marketing campaign that actually works",
  content,
  image: agency.src,
  metaTitle: "How to Plan an Integrated Marketing Campaign | Creative Thinks Media",
  metaDescription: "One idea, planned once and carried across print, radio, video, search and social. The six-step process our Noida agency uses for campaigns that bring in leads.",
  metaKeywords: ["integrated marketing campaign", "advertising agency Noida", "360 degree marketing", "campaign planning", "Creative Thinks Media"],
  tags: ["Campaign planning", "Integrated marketing", "Newspaper ads", "Digital", "Agency notes"],
  category: { name: "Agency", slug: "agency" },
  totalViews: 4280,
  shares: 162,
  isTrending: true,
  createdAt: created,
  updatedAt: created,
  sample: true,
};

export const findSample = (slug: string) => (slug === DUMMY_SLUG ? dummyPost : null);

/** "Keep reading" under the dummy post: the blog page's notes, each opening the dummy post too. */
export const sampleRelated: PostCard[] = samplePosts.slice(1, 4).map((p) => ({
  slug: p.slug,
  href: DUMMY_HREF,
  title: p.title,
  image: typeof p.cover === "string" ? p.cover : p.cover.src,
  metaDescription: p.excerpt,
  category: { name: p.topic, slug: p.topic.toLowerCase().replace(/\s+/g, "-") },
  createdAt: created,
  readTime: p.readTime,
}));

