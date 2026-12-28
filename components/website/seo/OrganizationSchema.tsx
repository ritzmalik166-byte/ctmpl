import { footerContent } from "@/config/footer";
import { navigationServices } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { foundersContent, type Leader } from "@/features/about/founders/founders.data";
import { ORIGIN } from "@/lib/seo/pageMetadata";

/** The one id for the agency: other structured data (blog posts, the About page) points at it, so search engines and AI read them as the same company. */
export const ORGANIZATION_ID = `${ORIGIN}/#organization`;

const ABOUT_URL = `${ORIGIN}/about-us`;
const [ritesh, satvinder] = foundersContent.founders;
const nishi = foundersContent.leadershipDesk;

/** A leader from the About page, with their photo at its plain /public address: the imported one is renamed when the file changes. */
function person(leader: Leader, photoPath: `/founders/${string}`, extra: Record<string, unknown> = {}) {
  return {
    "@type": "Person",
    "@id": `${ABOUT_URL}#${leader.name.toLowerCase().replace(/\s+/g, "-")}`,
    name: leader.name,
    jobTitle: leader.role,
    description: leader.paragraphs.join(" "),
    url: `${ABOUT_URL}#founder-${leader.number}`,
    image: {
      "@type": "ImageObject",
      url: `${ORIGIN}${photoPath}`,
      contentUrl: `${ORIGIN}${photoPath}`,
      width: leader.photo.width,
      height: leader.photo.height,
      caption: leader.alt,
    },
    worksFor: { "@id": ORGANIZATION_ID },
    ...extra,
  };
}

const organization = {
  "@type": "Organization",
  "@id": ORGANIZATION_ID,
  name: siteConfig.name,
  legalName: "Creative Thinks Media Private Limited",
  alternateName: siteConfig.shortName,
  url: ORIGIN,
  description: siteConfig.description,
  slogan: "Best or nothing.",
  logo: { "@type": "ImageObject", url: `${ORIGIN}/images/website/brand/ctm-logo.png`, width: 2090, height: 733 },
  foundingDate: "2008-08-16",
  foundingLocation: { "@type": "Place", name: "Noida, Uttar Pradesh, India" },
  founder: [
    person(ritesh, "/founders/ritesh-malik.jpg", { alternateName: "Ritz Malik" }),
    person(satvinder, "/founders/satvinder-kaur.jpg"),
  ],
  employee: [person(nishi, "/founders/nishi-malik.jpg")],
  address: {
    "@type": "PostalAddress",
    streetAddress: "7th Floor, Tower A2, Corporate Park, Sector 142",
    addressLocality: "Noida",
    addressRegion: "Uttar Pradesh",
    addressCountry: "IN",
  },
  telephone: siteConfig.contact.phone,
  email: footerContent.contact.mail.email,
  contactPoint: footerContent.contact.call.numbers.map((n) => ({
    "@type": "ContactPoint",
    telephone: n.text,
    contactType: "customer service",
    areaServed: "IN",
  })),
  sameAs: footerContent.social.map((s) => s.href),
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Advertising and marketing services",
    itemListElement: navigationServices.map((s) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: s.title, description: s.text, url: `${ORIGIN}${s.href}` },
    })),
  },
};

const website = {
  "@type": "WebSite",
  "@id": `${ORIGIN}/#website`,
  name: siteConfig.name,
  url: ORIGIN,
  inLanguage: "en-IN",
  publisher: { "@id": ORGANIZATION_ID },
};

const aboutPage = {
  "@type": "AboutPage",
  "@id": ABOUT_URL,
  url: ABOUT_URL,
  name: `About ${siteConfig.name}`,
  isPartOf: { "@id": website["@id"] },
  mainEntity: { "@id": ORGANIZATION_ID },
};

function JsonLd({ graph }: { graph: object[] }) {
  // "<" escaped so no text can ever close the script tag
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

/** Structured data on every public page: the agency, its founders and COO with their photos, and the website. */
export function OrganizationSchema() {
  return <JsonLd graph={[organization, website]} />;
}

/** Marks /about-us as the page about the agency. */
export function AboutPageSchema() {
  return <JsonLd graph={[aboutPage]} />;
}
