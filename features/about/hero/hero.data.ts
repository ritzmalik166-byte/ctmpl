import type { StaticImageData } from "next/image";
import facebookShot from "@/public/images/website/about/screens/facebook.webp";
import googleShot from "@/public/images/website/about/screens/google.webp";
import instagramShot from "@/public/images/website/about/screens/instagram.webp";
import linkedinShot from "@/public/images/website/about/screens/linkedin.webp";
import xShot from "@/public/images/website/about/screens/x.webp";
import youtubeShot from "@/public/images/website/about/screens/youtube.webp";

/**
 * What the About hero's laptop shows: screenshots of the agency's real pages
 * on Google, LinkedIn, YouTube, Instagram, Facebook and X (taken 2026-12-28 as
 * a visitor sees them; anything only the account's owner sees is left out),
 * and what the two men at the table say about each. To refresh one, replace
 * its file in public/images/website/about/screens and check its `target`.
 */

export type PlatformKey = "google" | "linkedin" | "youtube" | "instagram" | "facebook" | "x";

export const platforms: { key: PlatformKey; label: string; url: string; href: string }[] = [
  { key: "google", label: "Google", url: "google.com/search?q=creative+thinks+media", href: "https://www.google.com/search?q=creative+thinks+media" },
  { key: "linkedin", label: "LinkedIn", url: "linkedin.com/company/ritzmediaworld", href: "https://www.linkedin.com/company/ritzmediaworld" },
  { key: "youtube", label: "YouTube", url: "youtube.com/c/RitzMediaWorldCreativeThinksMedia", href: "https://www.youtube.com/c/RitzMediaWorldCreativeThinksMedia" },
  { key: "instagram", label: "Instagram", url: "instagram.com/ritzmediaworld", href: "https://www.instagram.com/ritzmediaworld" },
  { key: "facebook", label: "Facebook", url: "facebook.com/ritzmediaworld", href: "https://www.facebook.com/ritzmediaworld" },
  { key: "x", label: "X", url: "x.com/ritzmediaworld", href: "https://x.com/ritzmediaworld" },
];

/**
 * Each platform's screenshot, shown at the browser's width (600px). `target`
 * is what the cursor clicks, in px on the page at that width: x, y, w, h.
 */
export const screens: Record<PlatformKey, { shot: StaticImageData; target: [number, number, number, number] }> = {
  google: { shot: googleShot, target: [92, 91, 106, 21] }, // the top result
  linkedin: { shot: linkedinShot, target: [18, 347, 79, 41] }, // Follow
  youtube: { shot: youtubeShot, target: [86, 210, 52, 23] }, // Subscribe
  instagram: { shot: instagramShot, target: [45, 312, 170, 226] }, // the first post
  facebook: { shot: facebookShot, target: [486, 362, 40, 15] }, // the latest post's "See more"
  x: { shot: xShot, target: [138, 437, 141, 19] }, // the website link
};

/** Who talks: the man in navy shows the company, the man in rust is the client. */
export type Speaker = "host" | "guest";

/**
 * The conversation, one beat per platform: the host shows it, the guest
 * replies as the cursor clicks that page's `target`. Keep lines short: they sit in paper notes over the picture.
 */
export const meetingBeats: Record<PlatformKey, { host: string; guest: string }> = {
  google: { host: "Let me show you who we are. Search us on Google.", guest: "Since 2008? Impressive!" },
  linkedin: { host: "Here's our LinkedIn: one roof, every service.", guest: "Following you now." },
  youtube: { host: "Our films and jingles live on YouTube.", guest: "Hitting subscribe!" },
  instagram: { host: "Instagram is where our creatives shine.", guest: "Love that feed!" },
  facebook: { host: "On Facebook, we talk with our community.", guest: "Let me read that one." },
  x: { host: "And our latest news goes out on X.", guest: "Great, let's work together!" },
};
