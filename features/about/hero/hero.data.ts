/**
 * What the hero's "search" screen shows: Creative Thinks Media as it appears
 * on Google, LinkedIn and YouTube. Facts come from creativethinksmedia.com
 * (title, tagline, address, phone, founding date, stats); no follower,
 * subscriber or rating numbers are invented.
 */

export type PlatformKey = "google" | "linkedin" | "youtube";

export const QUERY = "creative thinks media";

export const platforms: { key: PlatformKey; label: string; url: string }[] = [
  { key: "google", label: "Google", url: "google.com/search?q=creative+thinks+media" },
  { key: "linkedin", label: "LinkedIn", url: "linkedin.com/company/ritzmediaworld" },
  { key: "youtube", label: "YouTube", url: "youtube.com/c/RitzMediaWorldCreativeThinksMedia" },
];

export const google = {
  site: "creativethinksmedia.com",
  title: "Best Advertising Company in Delhi NCR | Creative Ad Agency | CTM Noida",
  snippet: "The Most Trusted Advertising Agency in the NCR. Print, radio, production, digital and creative work under one roof since 2008.",
  sitelinks: ["Services", "About us", "Portfolio", "Contact us"],
  second: { url: "creativethinksmedia.com › about-us", title: "About - CTM Ad Production House, Company Profile" },
  panel: {
    name: "Creative Thinks Media",
    kind: "Advertising agency in Noida, Uttar Pradesh",
    rows: [
      ["Address", "7th Floor, Tower A2, Corporate Park, Sector 142, Noida"],
      ["Phone", "+91 72900 02168"],
      ["Founded", "16 August 2008"],
    ] as const,
    stats: [
      ["2000+", "clients"],
      ["1800+", "projects"],
      ["1000+", "events"],
    ] as const,
  },
};

export const linkedin = {
  name: "Creative Thinks Media",
  line: "Advertising Services · Noida, Uttar Pradesh",
  handle: "linkedin.com/company/ritzmediaworld",
  about: "An integrated creative and media agency since 2008: newspaper ads, radio, production, web, artist management, digital and creative, under one roof. Best or nothing.",
  chips: ["Newspaper ads", "Radio", "Production", "Digital", "Branding"],
  tabs: ["Home", "About", "Posts", "Jobs"],
};

export const youtube = {
  title: "Creative Thinks Media | Company film",
  channel: "RitzMediaWorldCreativeThinksMedia",
  next: [
    { title: "Print that sells: our newspaper desk", tag: "Newspaper ads", tint: "#d9483b" },
    { title: "On air: making a jingle stick", tag: "Radio", tint: "#3f5b7f" },
    { title: "Behind the shoot: a TVC in a day", tag: "Production", tint: "#8d957b" },
    { title: "From clicks to leads: digital growth", tag: "Digital", tint: "#c99c6b" },
  ],
};

/** The paper notes floating around the screen. */
export const facts = [
  { key: "since", big: "Since 2008", small: "Est. 16.08.2008" },
  { key: "clients", big: "2000+", small: "happy clients" },
  { key: "floors", big: "7 floors", small: "one roof" },
  { key: "where", big: "Sector 142", small: "Noida, UP" },
] as const;
