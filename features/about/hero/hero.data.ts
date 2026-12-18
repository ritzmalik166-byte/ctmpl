/**
 * What the About hero's laptop shows: Creative Thinks Media as it appears on
 * Google, LinkedIn, YouTube, Instagram and Facebook, and what the two men at
 * the table say about each. Facts come from creativethinksmedia.com (title,
 * tagline, address, phone, founding date, stats) and the footer's social
 * links; no follower, subscriber, like or rating numbers are invented.
 */

export type PlatformKey = "google" | "linkedin" | "youtube" | "instagram" | "facebook";

export const QUERY = "creative thinks media";

export const platforms: { key: PlatformKey; label: string; url: string; href: string }[] = [
  { key: "google", label: "Google", url: "google.com/search?q=creative+thinks+media", href: "https://www.google.com/search?q=creative+thinks+media" },
  { key: "linkedin", label: "LinkedIn", url: "linkedin.com/company/ritzmediaworld", href: "https://www.linkedin.com/company/ritzmediaworld" },
  { key: "youtube", label: "YouTube", url: "youtube.com/c/RitzMediaWorldCreativeThinksMedia", href: "https://www.youtube.com/c/RitzMediaWorldCreativeThinksMedia" },
  { key: "instagram", label: "Instagram", url: "instagram.com/ritzmediaworld", href: "https://www.instagram.com/ritzmediaworld" },
  { key: "facebook", label: "Facebook", url: "facebook.com/ritzmediaworld", href: "https://www.facebook.com/ritzmediaworld" },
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

export const instagram = {
  handle: "ritzmediaworld",
  name: "Creative Thinks Media",
  bio: ["Advertising agency · Noida, since 2008", "Print · Radio · Production · Digital", "Best or nothing."],
  highlights: [
    { label: "Print", tint: "#d9483b" },
    { label: "Radio", tint: "#3f5b7f" },
    { label: "Shoots", tint: "#8d957b" },
    { label: "Digital", tint: "#e8b64a" },
    { label: "Team", tint: "#c2603e" },
  ],
  /** The grid: paper tiles with a word or a mark on each. */
  posts: [
    { text: "Since 2008", tint: "#2e4766", ink: "#fbf6ec" },
    { text: "Best or nothing.", tint: "#e8b64a", ink: "#2a231d" },
    { mark: "play", tint: "#d9483b", ink: "#fbf6ec" },
    { mark: "radio", tint: "#f6d9cf", ink: "#2a231d" },
    { text: "2000+ clients", tint: "#dbe7d4", ink: "#2a231d" },
    { mark: "news", tint: "#fdf0b8", ink: "#2a231d" },
  ] as ({ text: string; tint: string; ink: string } | { mark: "play" | "radio" | "news"; tint: string; ink: string })[],
};

export const facebook = {
  name: "Creative Thinks Media",
  kind: "Advertising agency · Noida, Uttar Pradesh",
  tabs: ["Posts", "About", "Photos", "Videos"],
  post: "Print, radio, production, digital and creative, under one roof since 16 August 2008. Best or nothing.",
  intro: [
    ["Address", "Sector 142, Noida"],
    ["Website", "creativethinksmedia.com"],
    ["Founded", "16 August 2008"],
  ] as const,
};

/** Who talks: the man in navy shows the company, the man in rust is the client. */
export type Speaker = "host" | "guest";

/**
 * The conversation, one beat per platform: the host shows it, the guest
 * replies as the key button (top result, Follow, Subscribe, Follow, Like) is
 * clicked. Keep lines short: they sit in paper notes over the picture.
 */
export const meetingBeats: Record<PlatformKey, { host: string; guest: string }> = {
  google: { host: "Let me show you who we are. Search us on Google.", guest: "Since 2008? Impressive!" },
  linkedin: { host: "Here's our LinkedIn: one roof, every service.", guest: "Following you now." },
  youtube: { host: "Our films and jingles live on YouTube.", guest: "Hitting subscribe!" },
  instagram: { host: "Instagram is where our creatives shine.", guest: "Love that feed!" },
  facebook: { host: "And on Facebook, we talk with our community.", guest: "Liked! Let's work together." },
};
