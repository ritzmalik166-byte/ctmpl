import { siteConfig } from "@/config/site";
import { footerContent } from "@/config/footer";
import { ORGANIZATION_ID } from "@/components/website/seo/OrganizationSchema";
import type { PublicPost } from "../types";
import { absolute, htmlToText, siteOrigin } from "../lib/content";

/** Structured data for search engines: the post as a BlogPosting, plus its breadcrumb trail. */
export function PostSchema({ post, url }: { post: PublicPost; url: string }) {
  const origin = siteOrigin();
  const words = htmlToText(post.content).split(/\s+/).filter(Boolean).length;
  const org = {
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: siteConfig.name,
    url: origin,
    logo: { "@type": "ImageObject", url: `${origin}/images/website/brand/ctm-logo.png`, width: 2090, height: 733 },
    sameAs: footerContent.social.map((s) => s.href),
    contactPoint: { "@type": "ContactPoint", telephone: siteConfig.contact.phone, contactType: "customer service", areaServed: "IN" },
  };
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${url}#article`,
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        headline: post.title.slice(0, 110),
        description: post.metaDescription,
        image: [absolute(post.image)],
        datePublished: post.createdAt,
        dateModified: post.updatedAt,
        author: { "@type": "Organization", "@id": ORGANIZATION_ID, name: siteConfig.name, url: origin },
        publisher: org,
        keywords: post.metaKeywords.join(", "),
        articleSection: post.category?.name,
        wordCount: words,
        inLanguage: "en-IN",
        interactionStatistic: [
          { "@type": "InteractionCounter", interactionType: "https://schema.org/ReadAction", userInteractionCount: post.totalViews },
          { "@type": "InteractionCounter", interactionType: "https://schema.org/ShareAction", userInteractionCount: post.shares },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: origin },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${origin}/blog` },
          { "@type": "ListItem", position: 3, name: post.title, item: url },
        ],
      },
    ],
  };
  // "<" escaped so the post's own text can never close the script tag
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, "\\u003c") }} />;
}
