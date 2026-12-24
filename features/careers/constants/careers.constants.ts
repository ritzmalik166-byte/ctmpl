import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";
import type { PaperColor } from "@/features/about/components/Paper";

/** Careers (Figma "Careers · Desktop", 316:1732): the welcome, the open desks and the application slip. */

export const careersMetadata: Metadata = pageMetadata({
  path: "/careers",
  title: "Careers at CTM | SEO & Social Media Marketing Jobs in Noida",
  description:
    "Careers at CTM - Work with the Best SEO company in India. Check out our current SEO, marketing, Sales, SMO jobs in India.",
  keywords: [
    "careers at CTM",
    "SEO jobs in Noida",
    "social media marketing jobs in Noida",
    "marketing jobs in Noida",
    "sales jobs",
    "SMO jobs in India",
    "SEO company in India",
    "Creative Thinks Media careers",
  ],
});

export const careersHero = {
  crumb: "Careers",
  eyebrow: "Join us",
  headline: { before: "Think big. Achieve big. ", highlight: "Join us", after: "." },
  intro:
    "We are the #1 advertising agency in Delhi NCR and believe in thinking big and achieving big. Our people enjoy every moment and spread happiness all around. Join us for a bright career ahead.",
  actions: [
    { label: "See open positions", href: "#open-positions" },
    { label: "Send your CV", href: "#apply" },
  ],
  alt: "Paper-craft scene: our HR lead welcomes a new joiner on his first day and hands him his welcome kit with his ID badge, both smiling and chatting.",
} as const;

export type Speaker = "hr" | "nj";

/**
 * The welcome, line by line, in the hero's speech notes: who says it, the
 * note's lines (short: a note is as wide as its longest line), whether the brows go
 * up, and the line on which the kit is handed over.
 */
export const welcomeLines: readonly { who: Speaker; text: readonly string[]; brows?: boolean; handover?: boolean }[] = [
  { who: "hr", text: ["Welcome to", "the team!"], brows: true },
  { who: "nj", text: ["Thank you!", "Happy to be here."] },
  { who: "hr", text: ["Here's your", "welcome kit."], handover: true },
  { who: "nj", text: ["My very own", "ID card!"], brows: true },
  { who: "hr", text: ["Come, let's", "meet the team."] },
  { who: "nj", text: ["Can't wait!"], brows: true },
];

/** A block of a job card: a heading and either paragraphs or a bulleted list. */
export type JobBlock = { heading: string; paragraphs?: readonly string[]; bullets?: readonly string[] };

export type Job = {
  id: string;
  meta: string;
  title: string;
  blocks: readonly [JobBlock, JobBlock];
  facts: readonly { label: string; value: string }[];
  tape: number;
};

const LOCATION = "Corporate Park, Sector 142, Noida";

/** 02 · Open positions. */
export const openPositions = {
  eyebrow: "Open positions",
  headline: { before: "Desks open ", highlight: "right now", after: "." },
  intro: "Three roles across two teams. Pick one, read the brief and apply.",
  roles: [
    { team: "Sales", title: "Ad Sales Manager", count: "02 positions", color: "yellow", rotate: 1, href: "#job-sales" },
    { team: "Sales", title: "Ad Sales Executive", count: "08 positions", color: "pink", rotate: -0.8, href: "#job-sales" },
    { team: "Creative", title: "Creative Director", count: "01 position", color: "green", rotate: 0.6, href: "#job-creative" },
  ] satisfies { team: string; title: string; count: string; color: PaperColor; rotate: number; href: string }[],
  apply: "Apply now",
  jobs: [
    {
      id: "job-sales",
      meta: "Sales  ·  Noida  ·  Full time",
      title: "Ad Sales Manager (02)  ·  Ad Sales Executive (08)",
      blocks: [
        {
          heading: "Principal duties",
          paragraphs: [
            "We are looking for a persuasive Advertising Sales Representative to convince potential clients to buy advertising space and keep existing clients satisfied. The role covers identifying client needs, researching competitors’ advertising services, products and prices, answering enquiries and sharing costs and estimates.",
            "To succeed you need effective communication skills, the ability to build rapport, excellent customer service and a habit of meeting or exceeding sales quotas.",
          ],
        },
        {
          heading: "Responsibilities",
          bullets: [
            "Build and sustain long lasting relationships with existing and potential clients.",
            "Own conveyance is a must.",
            "Research clients’ products and where most of their target customers are.",
            "Set up meetings to present advertising proposals and address concerns.",
            "Help the marketing team prepare media kits and promotional plans.",
            "Attend sales meetings, trade shows and training workshops as required.",
            "Persuade clients by explaining the benefits of each type of advertising.",
            "Recommend suitable formats, mediums and font sizes, and prepare ads for clients.",
          ],
        },
      ],
      facts: [
        { label: "Experience", value: "Minimum 2 to 3 years" },
        { label: "Education", value: "Graduate from a recognised university" },
        { label: "Location", value: LOCATION },
      ],
      tape: 2,
    },
    {
      id: "job-creative",
      meta: "Creative  ·  Noida  ·  Full time",
      title: "Creative Director (01)",
      blocks: [
        {
          heading: "Principal duties",
          bullets: [
            "Supervise a cross functional team of graphic designers, art directors, photographers, videographers and project managers.",
            "Prioritise work and resources across engagements and set production schedules with designers, copywriters and production.",
            "Run brainstorming sessions that turn strategic and creative thinking into actionable, fiscally responsible ideas.",
            "Review and approve the team’s art so deliverables address marketing goals.",
            "Present, or oversee the presentation of, final concepts and get approvals.",
          ],
        },
        {
          heading: "Desired candidate profile",
          paragraphs: [
            "Experience in creating marketing and advertising campaigns, from developing the vision and messaging platform through to execution, with a strong portfolio to show for it.",
          ],
        },
      ],
      facts: [
        { label: "Experience", value: "8 to 10 years of related experience" },
        { label: "Education", value: "Master’s in visual arts, design or communications" },
        { label: "Location", value: LOCATION },
      ],
      tape: -2,
    },
  ] satisfies Job[],
} as const;

/** 03 · Apply: the application slip. */
export const applySlip = {
  eyebrow: "Drop your CV at reception",
  headline: { before: "Did not see your role? ", highlight: "Apply anyway", after: "." },
  intro: "Tell us who you are and what you are great at. We keep every application on file and call when a desk opens up.",
  alt: "Paper-craft hand holding out a CV: the photo pops on, the lines fill in and a SHORTLISTED stamp lands on it.",
  title: "Application slip",
  fields: {
    name: { label: "Full name", placeholder: "e.g. Vikram Sharma" },
    phone: { label: "Phone", placeholder: "e.g. 98765 43210" },
    email: { label: "Email", placeholder: "e.g. you@email.com" },
    position: { label: "Position", options: ["Ad Sales Manager", "Ad Sales Executive", "Creative Director", "Something else"] },
    cv: { label: "Upload CV", placeholder: "Attach your CV as a PDF, up to 5 MB" },
    note: { label: "A note for us", placeholder: "Tell us a little about yourself" },
  },
  submit: "Send application",
} as const;
