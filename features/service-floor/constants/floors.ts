/**
 * The building's ten service floors, in lift order. Each has its own page
 * under /services (app/(website)/services/<slug>). Retired pages (print, creative-agency,
 * production, artist management, event management) are 301-redirected in
 * config/redirects.ts.
 */
export const floors = [
  { slug: "newspaper-ad-services", number: 1, name: "Newspaper ads" },
  { slug: "radio", number: 2, name: "Radio" },
  { slug: "content-marketing", number: 3, name: "Content marketing" },
  { slug: "web-designing-and-development", number: 4, name: "Web design & development" },
  { slug: "celebrity-endorsements", number: 5, name: "Celebrity endorsements" },
  { slug: "digital-marketing", number: 6, name: "Digital marketing" },
  { slug: "creative-services", number: 7, name: "Creative services" },
  { slug: "influencer-marketing-agency", number: 8, name: "Influencer marketing" },
  { slug: "3d-rendering-services", number: 9, name: "3D rendering" },
  { slug: "ai-services", number: 10, name: "AI services" },
] as const;

export type Floor = (typeof floors)[number];
export type FloorSlug = Floor["slug"];

export const floorHref = (slug: FloorSlug) => `/services/${slug}`;

export function getFloor(slug: FloorSlug): Floor {
  return floors.find((floor) => floor.slug === slug)!;
}

/** "Floor 01 · Newspaper ads" */
export function floorLabel(slug: FloorSlug) {
  const floor = getFloor(slug);
  return `Floor ${String(floor.number).padStart(2, "0")} · ${floor.name}`;
}

/** Shared links: "Start a project" and the services overview. */
export const links = {
  contact: "/#start-a-conversation",
  services: "/services",
  portfolio: "/portfolio",
  contactPage: "/contact-us",
} as const;

/** Every service page's two hero buttons: the same labels on all ten floors (SEO team). */
export const heroActions = {
  primary: { label: "Start a project", href: links.contact },
  secondary: { label: "View our work", href: links.portfolio },
} as const;
