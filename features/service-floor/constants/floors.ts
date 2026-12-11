/**
 * The building's seven service floors, in lift order. Each has its own page
 * under /services (app/(website)/services/<slug>).
 */
export const floors = [
  { slug: "print", number: 1, name: "Print" },
  { slug: "radio", number: 2, name: "Radio" },
  { slug: "production", number: 3, name: "Production" },
  { slug: "web-designing-and-development", number: 4, name: "Web design & development" },
  { slug: "artist-management", number: 5, name: "Artist management" },
  { slug: "digital-marketing", number: 6, name: "Digital marketing" },
  { slug: "creative-agency", number: 7, name: "Creative agency" },
] as const;

export type Floor = (typeof floors)[number];
export type FloorSlug = Floor["slug"];

export const floorHref = (slug: FloorSlug) => `/services/${slug}`;

export function getFloor(slug: FloorSlug): Floor {
  return floors.find((floor) => floor.slug === slug)!;
}

/** "Floor 01 · Print" */
export function floorLabel(slug: FloorSlug) {
  const floor = getFloor(slug);
  return `Floor ${String(floor.number).padStart(2, "0")} · ${floor.name}`;
}

/** Shared links: "Start a project" and the services overview. */
export const links = {
  contact: "/#start-a-conversation",
  services: "/services",
} as const;
