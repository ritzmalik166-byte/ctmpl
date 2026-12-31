import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";
import type { PageHeroProps } from "@/components/website/shared/PageHero";
import type { PaperColor, PinColor } from "@/features/about/components/Paper";
import heroScene from "@/public/images/website/podcasts/hero-scene.webp";

/** Podcasts (Figma "Podcasts · Desktop", 316:2536): the recording room, the episodes and what the show covers. */

export const podcastsMetadata: Metadata = pageMetadata({
  path: "/podcasts",
  title: "Download Free Podcast For Radio Advertising - CTM",
  description:
    "Download Free Podcast For Radio - Learn everything you need to get started with podcast advertising, including, radio Jingle - CTM",
  keywords: [
    "free podcast download",
    "radio advertising podcast",
    "podcast for radio",
    "podcast advertising",
    "radio jingle",
    "CTM podcasts",
  ],
});

export const podcastsHero: PageHeroProps = {
  crumb: "Podcasts",
  eyebrow: "CTM podcasts",
  headline: { before: "Branding and advertising, ", highlight: "on air", after: "." },
  intro:
    "A podcast is a digital audio file that subscribers receive automatically on their computer or phone. Ours is a CTM initiative to engage and educate people about branding and advertising, anywhere and anytime.",
  actions: [
    { label: "Play the latest", href: "#episodes", width: 185 },
    { label: "Read the blog", href: "/blog", width: 167.8 },
  ],
  tint: "blush",
  scene: {
    image: heroScene,
    alt: "Paper-craft illustration of the CTM recording room: two hosts at microphones under an On Air sign.",
    x: 720,
    y: 140,
    width: 620,
    height: 480,
  },
  caption: { text: "Room 06 · Recording now", width: 240 },
};

/** 02 · About the podcast. */
export const aboutPodcast = {
  eyebrow: "Why a podcast",
  headline: { before: "", highlight: "A first", after: " for advertising agencies." },
  paragraphs: [
    "For the first time in the history of advertising agencies, a podcast for anyone interested in branding, marketing, advertising and brand building. It will be useful for students and professionals alike.",
    "Across a series of episodes we discuss media vehicles such as newspapers and FM radio, the importance of creatives and design in brand building, and the innovations happening in the digital marketplace. We look at how every medium works with the others, its individual importance, its history, its present and its future.",
    "With this podcast we share the knowledge gained over 25 years in branding and advertising, in the hope that it helps people who want to enter the field or excel further in their media careers.",
  ],
  note: "Podcast = iPod + Broadcast.\nNow you know.",
} as const;

type Episode = { number: string; title: string; summary: string; length: string; watch: string; audio: string; rotate: number; tape: number };

/** 03 · Episodes. Play opens the episode on YouTube (`watch`, the old site's links); the audio files aren't here yet: give an episode its file's address in `audio` (e.g. "/audio/episode-01.mp3") and its Download button shows. */
export const episodes = {
  eyebrow: "Episodes",
  headline: { before: "Press ", highlight: "play", after: "." },
  player: "Listen · CTM podcast",
  play: "Play",
  download: "Download",
  items: [
    {
      number: "Episode 01",
      title: "Benefits of radio advertising",
      summary:
        "People often believe radio advertising is moving towards obsolescence because of digital media and the internet. Reports suggest it is still one of the best forms of advertising, effective in any media plan, and its advantages keep it popular with advertisers.",
      length: "12:40",
      watch: "https://youtu.be/-cfDmTtNJPk",
      audio: "",
      rotate: 0.5,
      tape: 2,
    },
    {
      number: "Episode 02",
      title: "Why it is important to hire an advertising agency for your business",
      summary:
        "An advertising agency takes over your company’s marketing process and runs it for you. You approve the work they send and they take care of the rest. Here are the main reasons to hand your branding to an agency.",
      length: "09:15",
      watch: "https://youtu.be/F1t40ODePsw",
      audio: "",
      rotate: -0.5,
      tape: -2,
    },
  ] as Episode[],
} as const;

/** 04 · What we talk about: a sticky note per topic. */
export const topics = {
  eyebrow: "On the show",
  headline: { before: "Every medium, and how they ", highlight: "work together", after: "." },
  notes: [
    { title: "Newspapers", text: "How print still earns its place in a media plan.", color: "yellow", pin: "red", rotate: 1.5 },
    { title: "FM radio", text: "Why the oldest broadcast medium keeps working for brands.", color: "pink", pin: "navy", rotate: -1.2 },
    { title: "Creatives & design", text: "The role of design in building a brand people remember.", color: "green", pin: "tan", rotate: 0.8 },
    { title: "Digital innovations", text: "What is changing in the digital marketplace, and what it means for you.", color: "blue", pin: "green", rotate: -1.6 },
  ] satisfies { title: string; text: string; color: PaperColor; pin: PinColor; rotate: number }[],
} as const;

/** CTA · Meeting room. */
export const podcastsCta = {
  eyebrow: "Be a guest",
  headline: { before: "Have a story worth telling? ", highlight: "Come on the show", after: "." },
  tint: "blue",
  action: { label: "Pitch an episode", href: "/contact-us" },
} as const;
