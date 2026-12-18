/**
 * One-off import of the old WordPress blog export (WXR XML) into the `blogs`
 * collection. Old posts keep their WordPress content and are stored without
 * category or author (both null); tags are plain names (category: null).
 *
 *   node scripts/import-wordpress-blogs.mjs <export.xml>            dry run: summary + JSON preview
 *   node scripts/import-wordpress-blogs.mjs <export.xml> --write    upsert into MongoDB (by slug)
 *
 * Reads MONGODB_URI / MONGODB_DB_NAME from .env.local. Safe to re-run: posts are
 * matched by slug and existing views/shares are never overwritten.
 */
import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";

const [, , xmlPath, flag] = process.argv;
const WRITE = flag === "--write";
if (!xmlPath) {
    console.error("Usage: node scripts/import-wordpress-blogs.mjs <export.xml> [--write]");
    process.exit(1);
}

// ---------- env ----------
const env = Object.fromEntries(
    fs.readFileSync(path.resolve(".env.local"), "utf8")
        .split(/\r?\n/)
        .filter((l) => /^\s*[A-Z0-9_]+\s*=/.test(l))
        .map((l) => {
            const i = l.indexOf("=");
            return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^["']|["']$/g, "")];
        }),
);
const MONGODB_URI = process.env.MONGODB_URI || env.MONGODB_URI;
const MONGODB_DB_NAME = process.env.MONGODB_DB_NAME || env.MONGODB_DB_NAME;

// ---------- tiny WXR parser ----------
const xml = fs.readFileSync(path.resolve(xmlPath), "utf8");

/** Text of a tag: CDATA unwrapped (WordPress splits "]]>" as "]]]]><![CDATA[>"). */
const unwrap = (s) => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
const tag = (block, name) => {
    const m = block.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`));
    return m ? unwrap(m[1]).trim() : "";
};
const decode = (s) =>
    s.replace(/&amp;/g, "&").replace(/&#0?39;|&#8217;|&rsquo;/g, "'").replace(/&quot;|&#8220;|&#8221;/g, '"')
        .replace(/&#8211;|&ndash;/g, "–").replace(/&#8212;|&mdash;/g, "—").replace(/&nbsp;/g, " ")
        .replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const plain = (html) => decode(html.replace(/<!--[\s\S]*?-->/g, " ").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
const clip = (s, n) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(" ", n) > 80 ? s.lastIndexOf(" ", n) : n).trim() + "…");

const items = xml.split("<item>").slice(1).map((s) => s.split("</item>")[0]);

const docs = [];
const warnings = [];
const stats = { items: items.length, skipped: 0, imageFromWordPress: 0, imageFromFallback: 0, noImage: 0, metaTitleFallback: 0, metaDescFallback: 0, tags: 0 };

for (const it of items) {
    const type = tag(it, "wp:post_type");
    const status = tag(it, "wp:status");
    const slug = decodeURIComponent(tag(it, "wp:post_name")).toLowerCase();
    const title = decode(tag(it, "title"));
    const content = tag(it, "content:encoded");
    if (type !== "post" || status !== "publish") { stats.skipped++; continue; }
    if (!slug || !title || !content) { stats.skipped++; warnings.push(`skipped (missing slug/title/content): ${slug || title}`); continue; }

    const meta = {};
    for (const m of it.matchAll(/<wp:postmeta>([\s\S]*?)<\/wp:postmeta>/g)) meta[tag(m[1], "wp:meta_key")] = tag(m[1], "wp:meta_value");

    const tags = [...it.matchAll(/<category domain="post_tag"[^>]*>([\s\S]*?)<\/category>/g)]
        .map((m) => decode(unwrap(m[1]).trim())).filter(Boolean);
    stats.tags += tags.length;

    // The featured image is an attachment ID (ACF field, then the WP thumbnail); resolved below.
    const featuredId = [meta.featured_image_featured_image, meta.featured_image_featured_image_webp, meta._thumbnail_id]
        .map(Number).find((n) => Number.isInteger(n) && n > 0) || null;
    // Guesses for when the ID can't be resolved: the schema image, then the first image in the story.
    const fallbackImage = meta._bsf_article_image || content.match(/<img[^>]+src=["']([^"']+)["']/i)?.[1] || "";

    const metaTitle = decode(meta._yoast_wpseo_title || "") || title;
    if (!meta._yoast_wpseo_title) stats.metaTitleFallback++;
    let metaDescription = decode(meta._yoast_wpseo_metadesc || "");
    if (!metaDescription) { metaDescription = clip(plain(content), 160); stats.metaDescFallback++; }
    const metaKeywords = (meta._yoast_wpseo_focuskw || "").split(",").map((k) => decode(k).trim()).filter(Boolean);

    const gmt = (s) => (s && !s.startsWith("0000") ? new Date(s.replace(" ", "T") + "Z") : null);
    const createdAt = gmt(tag(it, "wp:post_date_gmt")) || new Date(tag(it, "wp:post_date").replace(" ", "T") + "+05:30");
    const updatedAt = gmt(tag(it, "wp:post_modified_gmt")) || createdAt;

    docs.push({
        featuredId, fallbackImage,
        title, content, image: "", slug, metaTitle, metaDescription, metaKeywords,
        tags: tags.map((name) => ({ name, category: null })),
        isActive: true, blogStatus: "published", publishedBy: null, isTrending: false, category: null,
        source: "wordpress", wpId: Number(tag(it, "wp:post_id")) || null,
        createdAt, updatedAt,
    });
}

// ---------- featured images: attachment ID -> URL via the old site's WordPress REST API ----------
const siteUrl = (xml.match(/<channel>[\s\S]*?<link>([^<]+)<\/link>/)?.[1] || "").replace(/\/+$/, "");
const ids = [...new Set(docs.map((d) => d.featuredId).filter(Boolean))];
const mediaUrl = new Map();
for (let i = 0; siteUrl && i < ids.length; i += 100) {
    const batch = ids.slice(i, i + 100);
    try {
        const res = await fetch(`${siteUrl}/wp-json/wp/v2/media?include=${batch.join(",")}&per_page=100&_fields=id,source_url`, { signal: AbortSignal.timeout(60000) });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        for (const m of await res.json()) if (m.source_url) mediaUrl.set(m.id, m.source_url);
    } catch (error) {
        warnings.push(`media lookup failed (${batch.length} ids): ${error.message}`);
    }
}
for (const d of docs) {
    const resolved = d.featuredId && mediaUrl.get(d.featuredId);
    d.image = resolved || d.fallbackImage;
    if (resolved) stats.imageFromWordPress++;
    else if (d.image) stats.imageFromFallback++;
    else { stats.noImage++; warnings.push(`no image: ${d.slug}`); }
    delete d.featuredId; delete d.fallbackImage;
}

// duplicate slugs
const seen = new Map();
for (const d of docs) seen.set(d.slug, (seen.get(d.slug) || 0) + 1);
for (const [s, n] of seen) if (n > 1) warnings.push(`duplicate slug x${n}: ${s}`);

console.log(JSON.stringify({ mode: WRITE ? "write" : "dry-run", ...stats, toImport: docs.length }, null, 1));
if (warnings.length) console.log(`warnings (${warnings.length}):\n  ` + warnings.slice(0, 30).join("\n  "));

if (!WRITE) {
    const out = path.resolve(path.dirname(xmlPath), "wordpress-blogs.preview.json");
    fs.writeFileSync(out, JSON.stringify(docs, null, 1));
    console.log(`preview written: ${out}  (re-run with --write to import)`);
    process.exit(0);
}

// ---------- write ----------
await mongoose.connect(MONGODB_URI, { dbName: MONGODB_DB_NAME });
const col = mongoose.connection.db.collection("blogs");
const ops = docs.map((d) => ({
    updateOne: {
        filter: { slug: d.slug },
        update: { $set: d, $setOnInsert: { totalViews: 0, uniqueViews: 0, shares: 0, ipAddresses: [] } },
        upsert: true,
    },
}));
let inserted = 0, updated = 0;
for (let i = 0; i < ops.length; i += 100) {
    const r = await col.bulkWrite(ops.slice(i, i + 100), { ordered: false });
    inserted += r.upsertedCount; updated += r.modifiedCount;
}
const total = await col.countDocuments({ source: "wordpress" });
console.log(JSON.stringify({ inserted, updated, wordpressPostsInDb: total }));
await mongoose.disconnect();
