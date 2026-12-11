import type { Metadata } from "next";
import { headline } from "@/features/service-floor/constants/paper";
import type { FaqProps, IntroProps, OfferProps, ReasonsProps } from "@/features/service-floor/types";

/**
 * Floor 04 · Web design & development (/services/web-designing-and-development).
 * The floor's own sections (hero desk, build desk, devices, toolbox) read their
 * copy from here; the shared service-floor sections take the props below.
 */

export const webDesignMetadata: Metadata = {
  title: "Web Designing and Development Company in Noida, Delhi | Creative Thinks Media",
  description:
    "Websites, e-commerce stores, landing pages and web apps, sketched on paper and built for speed by the in-house web team at Creative Thinks Media, Noida.",
};

/** 01 · Hero: the copy beside the web desk. */
export const webDesignHero = {
  headline: headline("Websites, [cut, folded and coded] in Noida."),
  intro:
    "We sketch it on paper, design it in colour and build it to load in a blink: websites and web apps that look like your brand and work on every screen your customers own.",
  caption: "Floor 04 · The web desk",
  /** The handwritten note stuck on the monitor. */
  stickyNote: "ship it Friday!",
  /** What the screen shows: the address bar and the page's headline. */
  screen: { url: "yourbrand.in", title: "Your brand, online." },
  /** Read out for the scene (it is drawn, not a photo). */
  alt: "Paper-cut web desk: a sitemap of sticky notes on the wall, a code card typing its markup, a speed gauge swinging to 100, and a browser window and a phone showing the same website building itself from wireframe to colour while a cursor clicks its button.",
} as const;

/** 02 · Introduction. */
export const webDesignIntro: IntroProps = {
  eyebrow: "Web designing company in Noida, Delhi",
  headline: headline("Your website is your [front desk]. It never closes."),
  paragraphs: [
    "Before anyone calls you, visits you or buys from you, they look you up. In those first few seconds your website has to say who you are, what you do and why you are worth the call.",
    "Our web team sits on the same floor as our writers, designers and marketers, so your site is planned, written, designed and built under one roof. You get one team, one timeline and a website that works as hard as your sales team.",
  ],
  tags: [
    { label: "Designed in-house", width: 176 },
    { label: "Responsive", width: 118 },
    { label: "SEO-ready", width: 110 },
    { label: "Fast loading", width: 128 },
    { label: "Easy to update", width: 146 },
  ],
};

/**
 * 03 · The build desk: the five steps a site goes through on this floor. On
 * desktop the screen beside them changes as each step scrolls into place;
 * `screen` picks which paper mock-up it shows.
 */
export const buildDesk = {
  eyebrow: "How a website gets made",
  headline: headline("From a [napkin sketch] to a live link, in five desks."),
  lead: "Scroll through the floor. Every website we build passes the same five desks, and you sign off at each one before it moves on.",
  steps: [
    {
      number: "01",
      title: "The brief",
      duration: "Week 1",
      text: "We sit with you, ask the awkward questions and map every page on sticky notes: who visits, what they need and what you want them to do.",
      screen: "brief",
    },
    {
      number: "02",
      title: "Wireframes",
      duration: "Week 1–2",
      text: "Grey boxes before colour. We fix the layout, the order of every section and the path to your enquiry button before anything gets pretty.",
      screen: "wireframe",
    },
    {
      number: "03",
      title: "Design",
      duration: "Week 2–3",
      text: "Your colours, type and photography come in. You see real pages, on desktop and phone, and we revise until they feel like you.",
      screen: "design",
    },
    {
      number: "04",
      title: "Development",
      duration: "Week 3–5",
      text: "Our developers hand-build it: clean code, a content system your team can use, forms that reach your inbox and pages that load fast.",
      screen: "code",
    },
    {
      number: "05",
      title: "Test and launch",
      duration: "Week 6",
      text: "Every page checked on every screen, speed and SEO tuned, then we flip the switch and stay on call while your site settles in.",
      screen: "launch",
    },
  ],
  /** Lines on the brief's notepaper. */
  brief: {
    title: "Brief: new website",
    notes: ["Who visits? Buyers + dealers", "Goal: more enquiries", "Tone: warm, sure, local"],
    sitemap: { root: "Home", pages: ["About", "Work", "Contact"] },
  },
  /** The code on the developer's screen, one line per entry: [indent, ...tokens]. */
  code: [
    [0, ["k", "export default"], ["p", " function "], ["f", "Home"], ["p", "() {"]],
    [1, ["k", "return"], ["p", " ("]],
    [2, ["t", "<Hero"], ["a", " title"], ["p", "="], ["s", '"Your brand, online."'], ["t", " />"]],
    [2, ["t", "<Services"], ["a", " items"], ["p", "={"], ["f", "services"], ["p", "}"], ["t", " />"]],
    [2, ["t", "<Work"], ["a", " featured"], ["t", " />"]],
    [2, ["t", "<EnquiryForm"], ["a", " to"], ["p", "="], ["s", '"sales@yourbrand.in"'], ["t", " />"]],
    [1, ["p", ");"]],
    [0, ["p", "}"]],
  ] as const,
  /** The launch checklist and the speed scores on the final sheet. */
  launch: {
    checklist: ["Every page on every phone", "Forms reach the inbox", "SEO titles + sitemap", "Speed under 2 seconds"],
    scores: [
      { label: "Speed", value: 98 },
      { label: "Access", value: 100 },
      { label: "SEO", value: 100 },
    ],
    stamp: "Live",
  },
} as const;

export type BuildScreen = (typeof buildDesk.steps)[number]["screen"];

/** 04 · What we build. */
export const webDesignOffer: OfferProps = {
  headline: headline("[Eight kinds] of websites we build."),
  lead: "Whatever you sell and whoever you sell to, there is a website shape that fits. These are the ones that cross our desk most often.",
  markers: "numbers",
  columns: 4,
  items: [
    { title: "Corporate websites", text: "Who you are, what you do and why you, told clearly enough to win the call." },
    { title: "E-commerce stores", text: "Catalogues, carts and payments on Shopify, WooCommerce or built to order." },
    { title: "Landing pages", text: "One page, one offer, one button: built to turn ad clicks into leads." },
    { title: "Real estate microsites", text: "Project pages with floor plans, price lists, walkthroughs and enquiry forms." },
    { title: "Web applications", text: "Portals, dashboards and booking tools that do real work for your team." },
    { title: "WordPress websites", text: "Sites your own team can update, without calling a developer for every change." },
    { title: "Website redesigns", text: "An old site rebuilt: new look, faster pages, the same Google rankings kept safe." },
    { title: "Care and maintenance", text: "Updates, backups, security and small changes, looked after every month." },
  ],
};

/** 05 · Every screen: the same site on a laptop, a tablet and a phone. */
export const devicesContent = {
  eyebrow: "Responsive by default",
  headline: headline("One website, [every screen] your customers own."),
  lead: "Most of your visitors will meet you on a phone. We design for the thumb first, then let the page stretch out for tablets and big screens.",
  notes: [
    { text: "big buttons for thumbs", device: "phone" },
    { text: "same content, new layout", device: "tablet" },
    { text: "room to show the work", device: "laptop" },
  ],
} as const;

/** 06 · The toolbox: the tools on our desk, on two rows of paper tags. */
export const toolbox = {
  eyebrow: "The toolbox",
  headline: headline("The [right tools] for the job, not the trendiest."),
  rows: [
    ["Next.js", "React", "WordPress", "Shopify", "WooCommerce", "Laravel", "Node.js", "Tailwind CSS", "PHP"],
    ["Figma", "MongoDB", "MySQL", "Razorpay", "Google Analytics", "Search Console", "Cloudflare", "AWS", "Vercel"],
  ],
  note: "Not sure which one you need? That is our job. Tell us what the site must do and we will pick the stack.",
} as const;

/** 07 · Why us. */
export const webDesignReasons: ReasonsProps = {
  eyebrow: "Why build it with us",
  headline: headline("Why brands bring their websites to [floor 04]."),
  columns: 4,
  items: [
    {
      title: "Words and pictures in-house",
      text: "Copywriters, designers and photographers sit one desk away, so your site never waits on content.",
    },
    { title: "Built for Google", text: "Clean code, fast pages and proper SEO from day one, not bolted on after launch." },
    { title: "You can edit it", text: "A simple content system and a short training, so small changes never need a ticket." },
    { title: "We stay after launch", text: "Hosting, backups, security and updates handled by the people who built it." },
  ],
};

/** 08 · FAQ. */
export const webDesignFaq: FaqProps = {
  headline: headline("Questions people ask [before they start]."),
  intro: "Still wondering about something? Ask us on WhatsApp and a real person from the web team will answer.",
  items: [
    {
      question: "How long does a website take?",
      answer:
        "A business website usually takes four to six weeks from the brief to launch. Landing pages can be live in a week; stores and web apps take longer, and we give you a dated plan before we start.",
    },
    {
      question: "How much does a website cost?",
      answer:
        "It depends on the number of pages, the features and whether we write the content. After a short call we send a fixed quote, page by page, so there are no surprises later.",
    },
    {
      question: "Will I be able to update the website myself?",
      answer:
        "Yes. We build on a content system your team can use, show you how it works and hand over a short guide. Bigger changes can stay with us on a care plan.",
    },
    {
      question: "Do you handle hosting, domain and email?",
      answer:
        "We can set up and manage all three, or work with the ones you already have. Either way, the domain and the website stay in your name.",
    },
    {
      question: "Will my new website rank on Google?",
      answer:
        "Every site goes out with clean code, fast pages, titles, descriptions and a sitemap in place. Ranking for competitive searches takes ongoing SEO, which our digital marketing floor can run for you.",
    },
  ],
};
