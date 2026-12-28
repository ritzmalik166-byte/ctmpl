/**
 * Writes the sitemaps, robots.txt and llms.txt into /public. Runs before every
 * `npm run build`; on its own: `npm run sitemap`.
 *
 *   sitemap.xml            index of the four files below
 *   sitemap-0.xml          every URL: pages, services and blog posts
 *   page-sitemap.xml       pages only
 *   category-sitemap.xml   service pages only (/services/<slug>)
 *   post-sitemap.xml       live blog posts only (from MongoDB)
 *
 * Pages are found from app/(website)/**\/page.tsx, so a new page is listed by itself.
 * If MongoDB can't be reached, the posts of the last generated post-sitemap.xml are kept.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import nextEnv from "@next/env";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const PUBLIC = path.join(ROOT, "public");
const WEBSITE = path.join(ROOT, "app", "(website)");
const LLMS_POSTS = 30;

// the same .env files, in the same order, as `next build`
nextEnv.loadEnvConfig(ROOT, false);

/** Same address as the canonicals (lib/seo/pageMetadata.ts); a local address never gets into a sitemap. */
const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") ?? "";
const ORIGIN = /^https:\/\/(?!localhost|127\.)/.test(configured) ? configured : "https://creativethinksmedia.com";

/** Names and one-line summaries for llms.txt. A page missing here is still listed, named after its URL. */
const ABOUT = {
  "/": ["Home", "Overview of the agency, its services, clients and work"],
  "/about-us": ["About Us", "Agency background, team and company profile"],
  "/services": ["Services Overview", "All advertising, marketing and creative services"],
  "/portfolio": ["Portfolio", "Work samples across print, digital, radio and more"],
  "/clients": ["Clients", "Brands the agency has worked with"],
  "/blog": ["Blog", "Articles on advertising, SEO, digital marketing and media"],
  "/podcasts": ["Podcasts", "Podcasts on radio advertising"],
  "/careers": ["Careers", "Job openings and applications"],
  "/contact-us": ["Contact Us", "Phone, email, office address and enquiry form"],
  "/privacy-policy": ["Privacy Policy", "How personal data and cookies are handled"],
  "/services/3d-rendering-services": ["3D Rendering", "Architectural visualisation, exterior and interior renders, 3D floor plans"],
  "/services/ai-services": ["AI Services", "AI automation, AI marketing, content, creatives and video production"],
  "/services/celebrity-endorsements": ["Celebrity Endorsements", "Matching brands with celebrities for advertising and promotions"],
  "/services/content-marketing": ["Content Marketing", "SEO content, blogs, website copy and social media content"],
  "/services/creative-services": ["Creative Agency", "Branding, advertising and creative services, including for real estate"],
  "/services/digital-marketing": ["Digital Marketing", "SEO, PPC, social media and complete online branding"],
  "/services/influencer-marketing-agency": ["Influencer Marketing", "Influencer discovery, Instagram and YouTube campaigns, campaign management"],
  "/services/newspaper-ad-services": ["Newspaper Advertising", "Classified, display and insert ads: planned, written, designed and booked"],
  "/services/radio": ["Radio Advertising", "FM radio ads and jingles, media planning and rates"],
  "/services/web-designing-and-development": ["Website Design and Development", "Business websites, e-commerce stores and custom web solutions"],
};

// ---------- pages ----------
/** Public routes under app/(website); dynamic, private and parallel folders are left out. */
function findPages(dir = WEBSITE, route = "") {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isFile()) return /^page\.(tsx|ts|jsx|js|mdx)$/.test(entry.name) ? [route || "/"] : [];
    if (!entry.isDirectory() || /^[[_@]/.test(entry.name)) return [];
    const isGroup = entry.name.startsWith("(");
    return findPages(path.join(dir, entry.name), isGroup ? route : `${route}/${entry.name}`);
  });
}

// ---------- blog posts ----------
async function fetchPosts() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not set");
  try {
    await mongoose.connect(process.env.MONGODB_URI, { dbName: process.env.MONGODB_DB_NAME || undefined, serverSelectionTimeoutMS: 15_000 });
    // the website's own rule for a live post: PUBLIC_FILTER in lib/blog/blogs.ts
    const docs = await mongoose.connection.db
      .collection("blogs")
      .find({ isActive: true, blogStatus: "published" }, { projection: { slug: 1, title: 1, image: 1, createdAt: 1, updatedAt: 1 } })
      .sort({ createdAt: -1, _id: -1 })
      .toArray();
    return docs.map((d) => ({
      loc: toUrl(`/${encodeURIComponent(d.slug)}`),
      title: plainText(d.title),
      lastmod: toIso(d.updatedAt ?? d.createdAt),
      image: d.image ? toUrl(d.image) : undefined,
    }));
  } finally {
    await mongoose.disconnect();
  }
}

/** The posts in the last generated post-sitemap.xml (no titles there). */
function previousPosts() {
  const file = path.join(PUBLIC, "post-sitemap.xml");
  if (!fs.existsSync(file)) return [];
  const read = (block, tag) => unescapeXml(block.match(new RegExp(`<${tag}>([^<]*)</${tag}>`))?.[1] ?? "") || undefined;
  return [...fs.readFileSync(file, "utf8").matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, block]) => ({
    loc: read(block, "loc"),
    lastmod: read(block, "lastmod"),
    image: read(block, "image:loc"),
  }));
}

// ---------- XML ----------
const toUrl = (href) => (href === "/" ? `${ORIGIN}/` : href.startsWith("/") ? `${ORIGIN}${href}` : href);
/** Some imported WordPress titles carry <strong> tags. */
const plainText = (s) => (s ?? "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const toIso = (date) => (date && !Number.isNaN(+new Date(date)) ? new Date(date).toISOString() : undefined);
const escapeXml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
const unescapeXml = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");
const newest = (entries) => entries.map((e) => e.lastmod).filter(Boolean).sort().at(-1);

const node = (tag, { loc, lastmod, image }) =>
  [
    `  <${tag}>`,
    `    <loc>${escapeXml(loc)}</loc>`,
    lastmod && `    <lastmod>${lastmod}</lastmod>`,
    image && `    <image:image><image:loc>${escapeXml(image)}</image:loc></image:image>`,
    `  </${tag}>`,
  ]
    .filter(Boolean)
    .join("\n");

const HEAD = `<?xml version="1.0" encoding="UTF-8"?>`;
const NS = `xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"`;
const urlset = (entries) =>
  `${HEAD}\n<urlset ${NS} xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${entries.map((e) => node("url", e)).join("\n")}\n</urlset>\n`;
const sitemapIndex = (entries) => `${HEAD}\n<sitemapindex ${NS}>\n${entries.map((e) => node("sitemap", e)).join("\n")}\n</sitemapindex>\n`;

// ---------- robots.txt and llms.txt ----------
const robots = () => `User-agent: *
Allow: /
Allow: /api/blogs
Disallow: /api/
Disallow: /admin-dashboard

Sitemap: ${ORIGIN}/sitemap.xml
`;

const humanise = (route) =>
  route
    .split("/")
    .at(-1)
    .replace(/-/g, " ")
    .replace(/\b[a-z]/g, (c) => c.toUpperCase());

const llmsLine = (route) => {
  const [name, summary] = ABOUT[route] ?? [humanise(route)];
  return `- [${name}](${toUrl(route)})${summary ? `: ${summary}` : ""}`;
};

function llms({ pages, services, posts }) {
  const titled = posts.filter((p) => p.title).slice(0, LLMS_POSTS);
  const blog = titled.map((p) => `- [${p.title.replace(/[[\]]/g, "\\$&")}](${p.loc})`);
  return `# Creative Thinks Media

> Creative Thinks Media (CTM) is a full-service creative and advertising agency in Noida, Delhi NCR, India, working since 2008. It offers newspaper and radio advertising, digital marketing, creative and content work, web design and development, 3D rendering, AI services, influencer marketing and celebrity endorsements.

- Phone: +91 72900 02168
- Email: info@creativethinksmedia.com

## Services

${services.map(llmsLine).join("\n")}

## Pages

${pages.map(llmsLine).join("\n")}
${blog.length ? `\n## Latest articles\n\n${blog.join("\n")}\n` : ""}
## Optional

- [All blog posts](${ORIGIN}/post-sitemap.xml): Sitemap of every article
- [Sitemap](${ORIGIN}/sitemap.xml): Index of all sitemaps
`;
}

// ---------- write ----------
const routes = findPages();
const known = Object.keys(ABOUT);
const rank = (route) => (known.includes(route) ? known.indexOf(route) : known.length);
routes.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
const isService = (route) => route.startsWith("/services/");
const pages = routes.filter((r) => !isService(r));
const services = routes.filter(isService);

let posts;
try {
  posts = await fetchPosts();
} catch (error) {
  posts = previousPosts();
  console.warn(`[sitemap] WARNING: could not read blog posts (${error.message}). Kept ${posts.length} from the last post-sitemap.xml.`);
}
// a page wins over a post with the same address, as in the router
const taken = new Set(routes.map(toUrl));
posts = posts.filter((p) => !taken.has(p.loc));

// Only dates we really know are written: the posts' own, and the blog page's newest post.
const pageEntries = pages.map((route) => ({ loc: toUrl(route), lastmod: route === "/blog" ? newest(posts) : undefined }));
const serviceEntries = services.map((route) => ({ loc: toUrl(route) }));

const sitemaps = {
  "sitemap-0.xml": [...pageEntries, ...serviceEntries, ...posts],
  "post-sitemap.xml": posts,
  "page-sitemap.xml": pageEntries,
  "category-sitemap.xml": serviceEntries,
};
const files = {
  ...Object.fromEntries(Object.entries(sitemaps).map(([name, entries]) => [name, urlset(entries)])),
  "sitemap.xml": sitemapIndex(Object.entries(sitemaps).map(([name, entries]) => ({ loc: `${ORIGIN}/${name}`, lastmod: newest(entries) }))),
  "robots.txt": robots(),
  "llms.txt": llms({ pages, services, posts }),
};
for (const [name, body] of Object.entries(files)) fs.writeFileSync(path.join(PUBLIC, name), body);

console.log(`[sitemap] ${ORIGIN}: ${pages.length} pages, ${services.length} services, ${posts.length} posts -> public/{${Object.keys(files).join(", ")}}`);
