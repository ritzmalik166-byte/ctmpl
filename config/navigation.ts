/**
 * The site menu (the newspaper-style menu edition, see SiteMenu): pages, services,
 * latest blogs and the quick contact form.
 */
import type { StaticImageData } from "next/image";
// the blogs' pictures: the same placeholder photos as "Fresh from our minds" (see pinboard.constants), until the real ones exist
import blogRealEstate from "@/public/images/website/home/pinboard/blogs/dummy-1.jpg";
import blogAgency from "@/public/images/website/home/pinboard/blogs/dummy-2.jpg";
import blogRadio from "@/public/images/website/home/pinboard/blogs/dummy-3.jpg";
import blogEvents from "@/public/images/website/home/pinboard/blogs/dummy-4.jpg";
import blogReels from "@/public/images/website/home/pinboard/blogs/dummy-5.jpg";

export const navigationLinks = [
  { label: "Services", href: "/services" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "Clients", href: "/clients" },
  { label: "Blog", href: "/blog" },
  { label: "About", href: "/about-us" },
  { label: "Careers", href: "/careers" },
  { label: "Contact", href: "/contact-us" },
];

/**
 * The menu's service desks (MenuServiceGrid), all ten in lift order.
 * `icon` picks the drawing in MenuServiceIcon; `color` / `shade` paint its tile and the tile's shadow.
 */
export const navigationServices = [
  { title: "Newspaper Ads", text: "Press ads that get read over morning tea.", href: "/services/newspaper-ad-services", icon: "newspaper", color: "#1d5bb5", shade: "#123f82" },
  { title: "Radio", text: "Jingles and spots people hum all day.", href: "/services/radio", icon: "radio", color: "#d16a42", shade: "#9c4527" },
  { title: "Content Marketing", text: "Stories worth reading.", href: "/services/content-marketing", icon: "content", color: "#1f7a3d", shade: "#14552a" },
  { title: "Web Design & Development", text: "Fast sites, built in-house.", href: "/services/web-designing-and-development", icon: "web", color: "#f26b1d", shade: "#b84c0e" },
  { title: "Celebrity Endorsements", text: "The right famous face.", href: "/services/celebrity-endorsements", icon: "star", color: "#e2a90f", shade: "#a87c05" },
  { title: "Digital Marketing", text: "Search and social leads.", href: "/services/digital-marketing", icon: "digital", color: "#7b5ea7", shade: "#55407a" },
  { title: "Creative Services", text: "Brand identities and campaigns.", href: "/services/creative-services", icon: "palette", color: "#c2453a", shade: "#8c2a22" },
  { title: "Influencer Marketing", text: "Creators people trust.", href: "/services/influencer-marketing-agency", icon: "influencer", color: "#c2185b", shade: "#8a0f3f" },
  { title: "3D Rendering", text: "See it before it is built.", href: "/services/3d-rendering-services", icon: "cube", color: "#00838f", shade: "#005a62" },
  { title: "AI Services", text: "AI speed with a human touch.", href: "/services/ai-services", icon: "ai", color: "#3d3026", shade: "#1e1712" },
] as const;

export type NavigationService = (typeof navigationServices)[number];

/**
 * The menu's latest blogs. Desktop: hovering one opens its preview paper (MenuBlogPreview): its picture, topic
 * and date, title and a link to read it, on paper in its pin's colour (`paper`, `pin`).
 */
export type MenuBlog = {
  /** "Topic · 4 Dec 2026" */
  tag: string;
  title: string;
  href: string;
  image: StaticImageData | string;
  /** The preview paper's colour, and its pin's. */
  paper: string;
  pin: string;
};

/** The menu prints its blog titles with the first word in capitals ("CREATIVE marketing for real estate"). */
export const menuBlogTitle = (title: string) => title.trim().replace(/^\S+/, (word) => word.toUpperCase());

/** The menu's five blog slots: shown until (or when) the blog has no live posts; their paper and pin colours colour the live posts too. */
export const navigationBlogs: MenuBlog[] = [
  { tag: "Real estate · 01 Nov 2026", title: "Creative marketing for real estate", href: "/blog", image: blogRealEstate, paper: "#fbe1d9", pin: "#d9472b" },
  { tag: "Agency · 24 Oct 2026", title: "How to find the right creative digital marketing agency", href: "/blog", image: blogAgency, paper: "#dde8f7", pin: "#1d5bb5" },
  { tag: "Radio · 17 Oct 2026", title: "Why a good jingle still beats a big budget", href: "/blog", image: blogRadio, paper: "#faedc2", pin: "#e2a90f" },
  { tag: "Events · 09 Oct 2026", title: "What makes a product launch worth showing up for", href: "/blog", image: blogEvents, paper: "#dcefdc", pin: "#1f7a3d" },
  { tag: "Digital · 02 Oct 2026", title: "Reels that sell: short videos for local brands", href: "/blog", image: blogReels, paper: "#fbe2cc", pin: "#f26b1d" },
];
/** The preview paper's link. */
export const blogPreviewCta = "Read the story";

/** Ways to reach the studio, printed at the foot of the menu. */
export const navigationContacts = [
  { label: "Call", links: [{ text: "+91 72900 02168", href: "tel:+917290002168" }] },
  { label: "Chat", links: [{ text: "WhatsApp us", href: "https://wa.me/917290002168", external: true }] },
];

export const navigationCopy = {
  edition: "Menu edition",
  place: "Noida",
  openMenu: "Open menu",
  closeMenu: "Close menu",
  close: "Close",
  pages: "Inside this edition",
  services: "Services",
  learnMore: "Learn more",
  blogs: "Latest from the blog",
  formTitle: "Letters to the editor",
  formIntro: "Tell us what you're making. We write back within a working day.",
  fields: [
    { name: "name", label: "Name", type: "text", autoComplete: "name", placeholder: "Your name" },
    { name: "phone", label: "Phone", type: "tel", autoComplete: "tel", placeholder: "+91" },
    { name: "email", label: "Email", type: "email", autoComplete: "email", placeholder: "you@company.com" },
  ],
  messageLabel: "Message",
  messagePlaceholder: "A few lines about your idea",
  send: "Send it in",
  sending: "Sending…",
  sent: { title: "Letter Sent!", text: "Thank you. Our team will contact you shortly." },
  imprint: "Creative Thinks Media · Sector 142, Noida · Since 2008",
};
