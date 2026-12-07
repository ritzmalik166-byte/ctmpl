/**
 * About page content (Figma "About Us · Desktop", 286:2), section by section.
 *
 * Positions marked "lg" are the Figma desktop layout (1440 frame, content
 * column from x 102). Each is a full Tailwind class string so Tailwind sees it.
 * Button `width`s are the Figma pills' widths (from sm up; full width on phones).
 */
import type { Headline } from "../components/SectionIntro";
import type { PaperColor, PinColor } from "../components/Paper";
import { siteConfig } from "@/config/site";

/* -------------------------------------------------------------------------- */
/*  01 · Page hero                                                            */
/* -------------------------------------------------------------------------- */
export const heroContent = {
  breadcrumb: [
    { label: "Home", href: "/" },
    { label: "About us", href: "/about-us" },
  ],
  eyebrow: "About Creative Thinks Media",
  headline: { before: "A decade of excellence, started over ", highlight: "coffee", after: "." } satisfies Headline,
  intro:
    "Two friends, one cup of coffee and a conversation about how ordinary people grow into entrepreneurs. On 16 August 2008 that conversation became Creative Thinks Media, a full service advertising agency in Noida.",
  actions: [
    { label: "Explore services", href: "/#what-we-make", variant: "gradient", width: 193.6 },
    { label: "Start a project", href: "/#start-a-conversation", variant: "paper", width: 185 },
  ],
  board: { motto: "Best or nothing.", est: ["est. 16.08.2008", "Noida"] },
  caption: "Room 02 · The whiteboard",
  sceneAlt:
    "Paper-craft illustration of the CTM whiteboard room: a woman in a red blazer points at a whiteboard reading “Best or nothing. est. 16.08.2008, Noida” while a colleague in a tan suit cheers.",
} as const;

/* -------------------------------------------------------------------------- */
/*  02 · Our story                                                            */
/* -------------------------------------------------------------------------- */
export const ourStoryContent = {
  eyebrow: "Our story",
  headline: { before: "It is amazing how much can happen over a ", highlight: "cup of coffee", after: "." } satisfies Headline,
  paragraphs: [
    "It is indeed amazing how a lot can happen over a cup of coffee. And how exactly can we be so sure of this? Because we built one of the best advertising agencies in Noida out of a discussion that happened over a cup of coffee. And we mean no mockery!",
    "In 2008, two friends and colleagues got together to discuss how an ordinary person grows to become an acknowledged entrepreneur like Steve Jobs, Dhirubhai Ambani or Bharti Mittal. The casual conversation turned into a full throttle brainstorming session, and a mere idea of helping fellow industrialists took the shape of a full service advertising agency on 16 August 2008.",
  ],
  quote: {
    label: "Words we agree with · Dhirubhai Ambani",
    hindi: "बड़ा सोचो, तेजी से सोचो, आगे की सोचो। विचारों पर किसी का आधिपत्य नहीं है।",
    english: "Think big, think fast, think ahead. Ideas are no one’s monopoly.",
  },
  stamp: { top: "EST.", date: "16.08", bottom: "2008 · NOIDA" },
  note: ["Two friends.", "One coffee.", "One very big idea."],
} as const;

/* -------------------------------------------------------------------------- */
/*  03 · By the numbers                                                       */
/* -------------------------------------------------------------------------- */
export type StatNote = {
  value: string;
  label: string;
  color: PaperColor;
  pin: PinColor;
  rotate: number;
  /** The note's place on the cork (inside its frame), from lg up. */
  position: string;
  /** Its pin, in px from the note's (untilted) top-left. */
  pinAt: { left: number; top: number };
};

export const numbersContent = {
  eyebrow: "By the numbers",
  headline: { before: "Since 2008, counted on ", highlight: "sticky notes", after: "." } satisfies Headline,
  intro: "Pinned up on the studio wall, a few numbers we are proud of.",
  stats: [
    { value: "1800+", label: "Projects done", color: "yellow", pin: "red", rotate: 3, position: "lg:left-[32.76px] lg:top-[76.36px]", pinAt: { left: 125.24, top: -7.36 } },
    { value: "1000+", label: "Events organised", color: "pink", pin: "navy", rotate: -2, position: "lg:left-[346.64px] lg:top-[65.56px]", pinAt: { left: 113.36, top: 3.44 } },
    { value: "10000+", label: "Brainstorming sessions", color: "green", pin: "tan", rotate: 1.5, position: "lg:left-[640.42px] lg:top-[73.23px]", pinAt: { left: 121.58, top: -4.23 } },
    { value: "2008", label: "The year it all began", color: "blue", pin: "green", rotate: -3, position: "lg:left-[952.9px] lg:top-[63.28px]", pinAt: { left: 111.11, top: 5.72 } },
  ] satisfies readonly StatNote[],
} as const;

/* -------------------------------------------------------------------------- */
/*  04 · How we grew                                                          */
/* -------------------------------------------------------------------------- */
export const howWeGrewContent = {
  eyebrow: "How we grew",
  headline: { before: "The best of ", highlight: "conventional and digital", after: ", in one plan." } satisfies Headline,
  paragraphs: [
    "Our growth over the years has been closely encouraged by the thoughts of great Indian entrepreneurs. Over twelve years we have consistently astounded the advertising industry with unconventional methods and out of the box campaign strategies, combining the very best aspects of conventional and digital marketing to outperform the estimated results every time.",
    "We have worked relentlessly to perfect our wide roster of marketing and advertising services through out of the box ideas, state of the art tech and creative implementation techniques. We combine conventional and new age marketing strategies into tactically superior plans that work every single time, and we implement them flawlessly.",
  ],
  quote: {
    label: "Words that shaped us · Azim Premji",
    hindi: "जीत उन्हीं के भाग्य में होती है जिन्हें अपने जीतने का विश्वास हो, आज नहीं तो कल, लोग अपनी सफलता की कुंजी खुद ही होते है।",
    english: "Victory belongs to those who believe they will win. If not today then tomorrow, people hold the key to their own success.",
  },
  note: "Explore the world of integrated marketing and advertising with us!",
  action: { label: "Explore services", href: "/#what-we-make", width: 193.6 },
} as const;

/* -------------------------------------------------------------------------- */
/*  05 · Tactical expertise                                                   */
/* -------------------------------------------------------------------------- */
export const tacticalContent = {
  eyebrow: "Tactical expertise",
  headline: { before: "Nobody is perfect. That is why we ", highlight: "keep upgrading", after: "." } satisfies Headline,
  paragraphs: [
    "Our team consists of proactive professionals driven by the urge to design, develop and strategise diversified marketing and advertising campaigns with higher than usual market penetration. As a creative advertising agency, we always strive to deliver aesthetically pleasing media outreach that meets the needs and demands of our clients.",
    "We methodically reiterate and improve every aspect of our services until we are satisfied, and we base those changes on hard facts drawn from numbers and data. An in-house team of tech heads keeps brainstorming on every campaign we run and monitor, which lets us make real time changes that keep making our work better.",
  ],
  fable: {
    label: "Our take on the rabbit and the tortoise",
    moral: "The rabbit did not lose only because of arrogance. It lost because it believed it was perfect.",
    text: "Accepting that nothing is perfect pushes us past our limits and keeps us close to reality: a top agency needs regular upgrades.",
  },
  steps: [
    { number: "01", title: "Reiterate", text: "Every aspect of a service is reworked until we are satisfied.", color: "yellow", pin: "red", rotate: 2, offset: "lg:mt-[5.5px] lg:-ml-[4.05px]", pinAt: { left: 87.55, top: -4.1 } },
    { number: "02", title: "Read the data", text: "Changes come from hard facts, numbers and data.", color: "green", pin: "navy", rotate: -1.5, offset: "lg:ml-[20.1px]", pinAt: { left: 81.4, top: 1.4 } },
    { number: "03", title: "Adjust live", text: "Tech heads tweak running campaigns in real time.", color: "blue", pin: "tan", rotate: 1, offset: "lg:mt-[4px] lg:ml-[9.6px]", pinAt: { left: 85.76, top: -2.57 } },
  ] satisfies readonly { number: string; title: string; text: string; color: PaperColor; pin: PinColor; rotate: number; offset: string; pinAt: { left: number; top: number } }[],
  lines: {
    label: "The lines that keep us going",
    hindi: "हारता जो नहीं मुश्किलों से कभी, जिसका मकसद है मंज़िल को पाना, धूप में देखकर थोड़ी सी छाया, जिसने सीखा नहीं बैठ जाना, आग जिसमें लगन की जलती है, कामयाबी उसी को मिलती है।",
  },
} as const;

/* -------------------------------------------------------------------------- */
/*  06 · Four pillars                                                         */
/* -------------------------------------------------------------------------- */
export const pillarsContent = {
  eyebrow: "Why clients stay",
  headline: { before: "Four things we ", highlight: "never compromise", after: " on." } satisfies Headline,
  pillars: [
    {
      number: "01",
      title: "Best services",
      text: "Our services are backed by science, technology and data analysis. These logic based techniques, refined over many years, help us give our clients the best.",
      rotate: 1,
      offset: "lg:translate-x-[-2.4px] lg:translate-y-[2.5px]",
      tape: { left: 113.83, top: -10.74, rotate: 3 },
    },
    {
      number: "02",
      title: "Professional",
      text: "Our very foundation is the notion of serving the best or nothing, and we have worked to live up to it for more than twelve years.",
      rotate: -0.8,
      offset: "lg:translate-x-[2.55px] lg:translate-y-[-2px]",
      tape: { left: 109.54, top: -9.15, rotate: -2 },
    },
    {
      number: "03",
      title: "Creative thinking",
      text: "Creative is quite literally our first name. We create, develop and produce creative and target oriented solutions for all your marketing and advertising needs.",
      rotate: 0.6,
      offset: "lg:translate-x-[-1.7px] lg:translate-y-[1.5px]",
      tape: { left: 112.87, top: -10.33, rotate: 2 },
    },
    {
      number: "04",
      title: "Dedicated support",
      text: "Our managerial team exists to make sure every client gets what they came for, even when that takes additional effort from us.",
      rotate: -1.1,
      offset: "lg:translate-x-[2.85px] lg:translate-y-[-2.8px]",
      tape: { left: 108.84, top: -8.96, rotate: -3 },
    },
  ],
} as const;

/* -------------------------------------------------------------------------- */
/*  07 · Creative versatility                                                 */
/* -------------------------------------------------------------------------- */
export type WorkTag = { label: string; width: number; color: PaperColor; rotate: number; position: string };

export const versatilityContent = {
  eyebrow: "Creative versatility & flexibility",
  headline: { before: "One stop for ", highlight: "every", after: " corporate communication need." } satisfies Headline,
  quote: {
    label: "A great philosopher once said",
    hindi: "यह मत सोचो की तुम्हें रोका नहीं जा सकता या तुम गलती नहीं कर सकते। यह मत सोचो की तुम्हारा बिज़नेस केवल परफेक्ट तरीके से काम करेगा। परफेक्शन को लक्ष्य मत बनाओ। सफलता को लक्ष्य बनाओ।",
  },
  intro:
    "This thought made us flexible and open minded in our approach. Over the years Creative Thinks Media has become a one stop solution for the diverse needs of corporate communication, and the bridge between conventional and new age digital marketing.",
  tagsLabel: "Our integrated work includes",
  tags: [
    { label: "Commercial production", width: 210, color: "card", rotate: 1.5, position: "lg:left-[-0.6px] lg:top-[6.7px]" },
    { label: "Political campaigns", width: 194, color: "yellow", rotate: -1, position: "lg:left-[222.35px] lg:top-[2.3px]" },
    { label: "Documentaries", width: 145, color: "pink", rotate: 0.5, position: "lg:left-[427.8px] lg:top-[4.6px]" },
    { label: "Music videos", width: 137, color: "green", rotate: -1.5, position: "lg:left-[0.5px] lg:top-[60.2px]" },
    { label: "Video brochures", width: 162, color: "card", rotate: 1.5, position: "lg:left-[148.4px] lg:top-[64.1px]" },
    { label: "Infomercials", width: 137, color: "yellow", rotate: -1, position: "lg:left-[323.4px] lg:top-[60.8px]" },
    { label: "Short & feature films", width: 210, color: "pink", rotate: 0.5, position: "lg:left-[-0.2px] lg:top-[120.9px]" },
    { label: "Celebrity management", width: 202, color: "green", rotate: -1.5, position: "lg:left-[222.5px] lg:top-[117.4px]" },
    { label: "Location scouting & recce", width: 243, color: "card", rotate: 1.5, position: "lg:left-[-0.6px] lg:top-[181.2px]" },
    { label: "Studio & property hiring", width: 234, color: "yellow", rotate: -1, position: "lg:left-[255.4px] lg:top-[176px]" },
    { label: "Talent casting", width: 153, color: "pink", rotate: 0.5, position: "lg:left-[-0.2px] lg:top-[236.7px]" },
    { label: "Radio advertisements", width: 202, color: "green", rotate: -1.5, position: "lg:left-[165.5px] lg:top-[233.4px]" },
  ] satisfies readonly WorkTag[],
  closing: "In short, we support any and all media marketing and management requirements.",
} as const;

/* -------------------------------------------------------------------------- */
/*  08 · Best or nothing                                                      */
/* -------------------------------------------------------------------------- */
export const bestOrNothingContent = {
  eyebrow: "From the case files",
  headline: { before: "The TVC we remade at ", highlight: "our own cost", after: "." } satisfies Headline,
  paragraphs: [
    "In our early days we made a TVC for a client. The shoot wrapped within a few days and the client was happy with the rough cut. But when the final edit was done, our team did not find it appealing enough.",
    "Driven by our motto of best or nothing, we asked the client for a little more time and remade the entire TVC without expecting anything in return. The second film left us and the client spellbound, and the client insisted on paying for the extra hours.",
  ],
  closing: "Experiences like this keep strengthening our resolve to be the best advertising agency in Delhi NCR.",
  motto: { label: "MOTTO", lines: ["Best", "or nothing."] },
  /** The case sheet's rows (label, handwritten entry, its top on the sheet). */
  caseFile: [
    { label: "CASE FILE", value: "TVC remake", top: 47 },
    { label: "BRIEF", value: "TV commercial for an early client", top: 92 },
    { label: "FIRST CUT", value: "Client approved the rough edit", top: 159 },
    { label: "OUR CALL", value: "Not good enough. Remake it.", top: 204 },
    { label: "COST TO CLIENT", value: "Nothing extra", top: 249 },
    { label: "RESULT", value: "Client paid for the extra hours", top: 294 },
  ],
} as const;

/* -------------------------------------------------------------------------- */
/*  09 · Testimonials                                                         */
/* -------------------------------------------------------------------------- */
export type Testimonial = {
  quote: string;
  name: string;
  role: string;
  /** Card height on desktop (Figma) and its tilt. */
  height: number;
  rotate: number;
  /** Nudge from its grid cell to its Figma place (lg). */
  offset: string;
  /** Its pin, in px from the card's (untilted) top-left. */
  pinAt: { left: number; top: number };
};

export const testimonialsContent = {
  eyebrow: "Testimonials",
  headline: { before: "Some talk of our ", highlight: "honorable clients", after: "." } satisfies Headline,
  intro: "They not only deliver on their promises but also tell you exactly what your brand needs, so you never under spend or over spend.",
  testimonials: [
    {
      quote:
        "They not only make sure that they deliver on their promises, but also educate you on what exactly is needed to be done for your brand, thereby preventing you from under or over spending your precious money.",
      name: "Bullmen Realty",
      role: "Managing Director",
      height: 285,
      rotate: 1,
      offset: "lg:col-start-1 lg:row-start-1 lg:translate-x-[-2px] lg:translate-y-[6.2px]",
      pinAt: { left: 193.5, top: -4.4 },
    },
    {
      quote:
        "To me, advertising my brand was merely a means to ensure my elongated presence in the market. Thanks to Creative Thinks Media, my advertisements not only ensured my brand’s sustenance but have also got me a great number of quality leads.",
      name: "Madhusudan Ghee",
      role: "Managing Director",
      height: 309,
      rotate: -0.8,
      offset: "lg:col-start-2 lg:row-start-1 lg:translate-x-[2.1px]",
      pinAt: { left: 188.9, top: 1.8 },
    },
    {
      quote:
        "If there is one thing serving as a full service digital agency for more than a decade taught us, it has to be the value of relationships. Our relationship with our clients is both a priority and a point of pride to us.",
      name: "Jaypee Group",
      role: "Marketing Head",
      height: 285,
      rotate: 0.6,
      offset: "lg:col-start-3 lg:row-start-1 lg:translate-x-[-2px] lg:translate-y-[4.9px]",
      pinAt: { left: 192.5, top: -3.1 },
    },
    {
      quote:
        "The team at Creative Thinks Media literally cannot do any more justice to the name of their company. I have been nothing other than astound with their out of the box ideas and superb creative thinking.",
      name: "Mahagun, India",
      role: "Marketing Head",
      height: 285,
      rotate: -1,
      offset: "lg:col-start-1 lg:row-start-2 lg:translate-x-[3px] lg:translate-y-[-9px]",
      pinAt: { left: 188.5, top: 2.5 },
    },
    {
      quote:
        "I must admit that CTM and its team of professionals are always on my favourite list. They have always delivered the best services to me even if they had to put in extra efforts, and their team has always been available for extensive support.",
      name: "Escorts Tractor",
      role: "Chief Communication Officer",
      height: 309,
      rotate: 0.8,
      offset: "lg:col-start-2 lg:row-start-2 lg:translate-x-[-2.2px] lg:translate-y-[21.25px]",
      pinAt: { left: 193.2, top: -3.75 },
    },
  ] satisfies readonly Testimonial[],
  bubble: "Got a story like these? Tell us yours.",
} as const;

/* -------------------------------------------------------------------------- */
/*  10 · Brand market penetration                                             */
/* -------------------------------------------------------------------------- */
export const marketContent = {
  eyebrow: "Enhanced brand market penetration",
  headline: { before: "Relationships first. Then research. Then ", highlight: "reach", after: "." } satisfies Headline,
  paragraphs: [
    "More than a decade as a full service agency taught us the value of relationships. That is why we build well researched, custom strategies that move into the target market with ease.",
    "Our multifaceted approach to every campaign, and our habit of building several user personas from real time data and in depth market research, further improves our ability to help brands penetrate their market.",
  ],
  cta: {
    label: "THE MEETING ROOM IS FREE",
    title: ["Got a brief?", "Let’s talk it over coffee."],
    phones: [
      { text: "+91 7290002168", href: "tel:+917290002168" },
      { text: "+91 9811965550", href: "tel:+919811965550" },
    ],
    email: { text: "ritz@creativethinksmedia.com", href: "mailto:ritz@creativethinksmedia.com" },
    actions: [
      { label: "Book the meeting room", href: "/#start-a-conversation", variant: "gradient", width: 230 },
      { label: "WhatsApp us", href: siteConfig.contact.whatsappUrl, variant: "paper", width: 170, external: true },
    ],
    address: "7th Floor, Tower A2, Corporate Park, Sector 142, Noida",
  },
} as const;
