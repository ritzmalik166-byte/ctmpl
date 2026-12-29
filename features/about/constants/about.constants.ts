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
  headline: {
    before: "18 Years of Creative Thinking. Still Driven by ",
    highlight: "Curiosity",
    after: ".",
  } satisfies Headline,
  intro: [
    "Born from two friends and a shared passion for advertising, Creative Thinks Media has evolved into an integrated creative and media agency.",
    "Since 16 August 2008, we've combined creativity, strategy and media to help brands communicate, connect and grow.",
  ],
  belief: "We believe great ideas deserve more than attention. They deserve the right strategy, execution and reach.",
  actions: [
    { label: "Explore Our Services", href: "/services", variant: "gradient", width: 228 },
    { label: "Let’s Discuss Your Brand", href: "#market-penetration", variant: "paper", width: 258 },
  ],
  board: { motto: "Best or nothing.", est: ["est. 16.08.2008", "Noida"] },
  sceneAlt:
    "Paper-craft illustration of two men at a table, seen from behind: the one in a navy suit gestures at a laptop showing Creative Thinks Media on Google, LinkedIn, YouTube, Instagram, Facebook and X, while a client in a rust suit watches and replies. A “Since 2008” sign hangs above a vintage radio.",
} as const;

/* -------------------------------------------------------------------------- */
/*  02 · Our story                                                            */
/* -------------------------------------------------------------------------- */
export const ourStoryContent = {
  eyebrow: "Our journey",
  headline: { before: "Every Great Idea Has a Beginning. Ours Started Over ", highlight: "Coffee", after: "." } satisfies Headline,
  paragraphs: [
    "In 2008, two friends and colleagues sat down over a cup of coffee with a simple thought: how can creative communication help businesses grow?",
    "That conversation turned into brainstorming, ideas and eventually the foundation of Creative Thinks Media.",
    "On 16 August 2008, we began our journey in Noida with print and radio advertising. What started as a small initiative gradually developed into a broader advertising and brand communication company.",
    "As the media landscape evolved, so did we. We expanded our capabilities across creative development, branding, outdoor advertising, digital marketing, video production, events and integrated media campaigns.",
    "Over the years, one thing has remained unchanged: our curiosity to explore new ideas and find better ways to communicate.",
    "Today, we bring creative thinking, industry experience and multiple communication capabilities together to help brands move forward.",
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
  text: string;
  color: PaperColor;
  pin: PinColor;
  rotate: number;
  /** The note's place on the cork (inside its frame), from lg up. */
  position: string;
  /** Its pin, in px from the note's (untilted) top-left. */
  pinAt: { left: number; top: number };
};

export const numbersContent = {
  eyebrow: "The journey so far",
  headline: { before: "Eighteen Years of Ideas, Experiences and ", highlight: "Brand Stories", after: "." } satisfies Headline,
  intro:
    "Our journey is best reflected in the brands we have worked with, the campaigns we have delivered and the relationships we have built along the way.",
  stats: [
    { value: "18+", label: "Years of Experience", text: "Growing with the changing world of advertising.", color: "yellow", pin: "red", rotate: 3, position: "lg:left-[44.76px] lg:top-[76.36px]", pinAt: { left: 125.24, top: -7.36 } },
    { value: "1000+", label: "Events Organised", text: "Experiences planned and brought to life.", color: "pink", pin: "navy", rotate: -2, position: "lg:left-[358.64px] lg:top-[65.56px]", pinAt: { left: 113.36, top: 3.44 } },
    { value: "2000+", label: "Happy Clients", text: "Relationships built through collaboration.", color: "green", pin: "tan", rotate: 1.5, position: "lg:left-[652.42px] lg:top-[73.23px]", pinAt: { left: 121.58, top: -4.23 } },
    { value: "2008", label: "Year Established", text: "Our journey began in Noida, India.", color: "blue", pin: "green", rotate: -3, position: "lg:left-[964.9px] lg:top-[63.28px]", pinAt: { left: 111.11, top: 5.72 } },
  ] satisfies readonly StatNote[],
} as const;

/* -------------------------------------------------------------------------- */
/*  04 · How we grew                                                          */
/* -------------------------------------------------------------------------- */
export const howWeGrewContent = {
  eyebrow: "How we grew",
  headline: { before: "From Traditional Advertising to ", highlight: "Integrated Brand Communication", after: "." } satisfies Headline,
  paragraphs: [
    "Creative Thinks Media began its journey in Noida in 2008 with print and radio advertising. What started with a passion for creative ideas has gradually grown into an integrated advertising, media and marketing agency.",
    "As the world of communication evolved, we evolved with it. We expanded our capabilities across branding, outdoor advertising, digital marketing, film production, events and creative communication to meet the changing needs of businesses and brands.",
    "Over the years, we have learned that effective advertising is not about choosing between traditional and digital media. It is about understanding the audience, finding the right message and selecting the right platforms to make that message count.",
    "Today, we bring together traditional media experience, modern marketing strategies and creative execution to help brands communicate consistently and connect with the people who matter.",
  ],
  quote: {
    label: "Words that shaped us · Azim Premji",
    hindi: "जीत उन्हीं के भाग्य में होती है जिन्हें अपने जीतने का विश्वास हो, आज नहीं तो कल, लोग अपनी सफलता की कुंजी खुद ही होते है।",
    english: "Victory belongs to those who believe they will win. If not today then tomorrow, people hold the key to their own success.",
  },
  note: "Explore the world of integrated marketing and advertising with us!",
  action: { label: "Explore Our Journey", href: "#our-story", width: 218 },
} as const;

/* -------------------------------------------------------------------------- */
/*  05 · Tactical expertise                                                   */
/* -------------------------------------------------------------------------- */
export const tacticalContent = {
  eyebrow: "Tactical expertise",
  headline: { before: "Good Work Never Stands Still. We Keep Thinking, Learning and ", highlight: "Improving", after: "." } satisfies Headline,
  paragraphs: [
    "Creative Thinks Media brings together creative thinkers, marketing professionals and advertising specialists who understand that every brand has different goals and challenges. Our team works across creative development, advertising, media planning and digital marketing to develop campaigns that connect with the right audiences.",
    "We believe effective advertising requires more than a good idea. It needs thoughtful planning, consistent execution and the ability to adapt. That’s why we continuously review our work, understand campaign performance and look for opportunities to make every activity more effective.",
    "By combining creative thinking, industry experience and performance insights, we aim to deliver communication solutions that remain relevant to changing markets and audience expectations.",
  ],
  belief: {
    label: "Our belief in continuous improvement",
    quote: "“Great work is never finished. There is always a better idea, a smarter approach and another opportunity to improve.”",
    text: "We believe that staying relevant means staying curious. We continuously explore new ideas, learn from experience and refine our approach to deliver better work for every brand.",
  },
  stepsLabel: "Our working principles",
  steps: [
    { number: "01", title: "Think Creatively", text: "Every project begins with fresh thinking. We explore ideas and approaches that align with the brand’s identity and objectives.", color: "yellow", pin: "red", rotate: 2, offset: "lg:mt-[5.5px] lg:-ml-[4.05px]", pinAt: { left: 87.55, top: -4.1 } },
    { number: "02", title: "Learn from Insights", text: "We use research, audience understanding and available campaign data to evaluate our work and identify opportunities.", color: "green", pin: "navy", rotate: -1.5, offset: "lg:ml-[20.1px]", pinAt: { left: 81.4, top: 1.4 } },
    { number: "03", title: "Improve Continuously", text: "We review, refine and adapt our strategies to keep campaigns relevant and improve the quality of execution.", color: "blue", pin: "tan", rotate: 1, offset: "lg:mt-[4px] lg:ml-[9.6px]", pinAt: { left: 85.76, top: -2.57 } },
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
  headline: { before: "Four Things We ", highlight: "Never Compromise", after: " On." } satisfies Headline,
  pillars: [
    {
      number: "01",
      title: "Quality That Matters",
      text: "Every project deserves our best effort. From the first idea to the final execution, we focus on quality, attention to detail and solutions that meet our clients’ objectives.",
      rotate: 1,
      offset: "lg:translate-x-[-2.4px] lg:translate-y-[2.5px]",
      tape: { left: 113.83, top: -10.74, rotate: 3 },
    },
    {
      number: "02",
      title: "Professional Commitment",
      text: "We value our clients’ time, trust and expectations. Our team believes in clear communication, responsible execution and maintaining professional relationships at every stage of a project.",
      rotate: -0.8,
      offset: "lg:translate-x-[2.55px] lg:translate-y-[-2px]",
      tape: { left: 109.54, top: -9.15, rotate: -2 },
    },
    {
      number: "03",
      title: "Creative Thinking",
      text: "Creativity is at the heart of everything we do. We explore fresh ideas, understand different perspectives and develop thoughtful advertising and marketing solutions that help brands stand out.",
      rotate: 0.6,
      offset: "lg:translate-x-[-1.7px] lg:translate-y-[1.5px]",
      tape: { left: 112.87, top: -10.33, rotate: 2 },
    },
    {
      number: "04",
      title: "Dedicated Support",
      text: "Our relationship with clients doesn’t end when a project is delivered. We believe in staying connected, understanding changing requirements and providing continued support whenever it matters.",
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
  headline: { before: "One Creative Partner for ", highlight: "Every", after: " Brand Communication Need." } satisfies Headline,
  quote: {
    label: "Our way of thinking",
    quote: "“Different brands have different stories. Our job is to find the right way to bring each story to life.”",
    text: "We believe every communication challenge deserves a thoughtful approach. The right idea, the right medium and the right execution can turn a simple message into a meaningful brand experience.",
  },
  paragraphs: [
    "Creative Thinks Media brings together diverse advertising, media, production and creative capabilities to support the changing communication needs of businesses and brands.",
    "From commercial production and documentaries to advertising campaigns, celebrity management and radio advertisements, we work across different formats and platforms to help brands communicate effectively.",
    "Our experience across traditional media and modern marketing allows us to approach every project with flexibility. Rather than following the same formula for every client, we understand the requirements and identify the right combination of creative ideas, production resources and communication channels.",
  ],
  tagsLabel: "Our integrated capabilities include",
  tags: [
    { label: "Commercial Production", width: 212, color: "card", rotate: 1.5, position: "lg:left-[-0.6px] lg:top-[6.7px]" },
    { label: "Political Campaigns", width: 196, color: "yellow", rotate: -1, position: "lg:left-[222.35px] lg:top-[2.3px]" },
    { label: "Documentaries", width: 145, color: "pink", rotate: 0.5, position: "lg:left-[427.8px] lg:top-[4.6px]" },
    { label: "Music Videos", width: 139, color: "green", rotate: -1.5, position: "lg:left-[0.5px] lg:top-[60.2px]" },
    { label: "Video Brochures", width: 164, color: "card", rotate: 1.5, position: "lg:left-[148.4px] lg:top-[64.1px]" },
    { label: "Infomercials", width: 137, color: "yellow", rotate: -1, position: "lg:left-[323.4px] lg:top-[60.8px]" },
    { label: "Short & Feature Films", width: 214, color: "pink", rotate: 0.5, position: "lg:left-[-0.2px] lg:top-[120.9px]" },
    { label: "Celebrity Management", width: 204, color: "green", rotate: -1.5, position: "lg:left-[222.5px] lg:top-[117.4px]" },
    { label: "Location Scouting & Recce", width: 247, color: "card", rotate: 1.5, position: "lg:left-[-0.6px] lg:top-[181.2px]" },
    { label: "Studio & Property Hiring", width: 238, color: "yellow", rotate: -1, position: "lg:left-[255.4px] lg:top-[176px]" },
    { label: "Talent Casting", width: 155, color: "pink", rotate: 0.5, position: "lg:left-[-0.2px] lg:top-[236.7px]" },
    { label: "Radio Advertisements", width: 204, color: "green", rotate: -1.5, position: "lg:left-[165.5px] lg:top-[233.4px]" },
  ] satisfies readonly WorkTag[],
  closing: "In short, we bring creative ideas, production capabilities and media solutions together to support diverse brand communication requirements.",
} as const;

/* -------------------------------------------------------------------------- */
/*  08 · Best or nothing                                                      */
/* -------------------------------------------------------------------------- */
export const bestOrNothingContent = {
  eyebrow: "From the case files",
  headline: { before: "The TVC We Remade at ", highlight: "Our Own Cost", after: "." } satisfies Headline,
  paragraphs: [
    "In our early days, we worked on a television commercial for a client. The shoot was completed within a few days, and the client was happy with the initial rough cut. However, when our team reviewed the final edit, we felt something was missing. The film could have been better, and we knew it.",
    "Guided by our belief in delivering the best, we approached the client and requested a little more time. We decided to remake the entire commercial without asking for any additional payment.",
    "The second version made all the difference. The client was impressed with the final film and appreciated the extra effort our team had put into the project. In fact, the client insisted on paying us for the additional hours.",
    "For us, this was more than just another project. It reinforced a belief we have carried throughout our journey: good work should never be limited by the original brief.",
  ],
  closing: "That commitment to quality and creative thinking continues to shape the way we work today.",
  motto: { label: "MOTTO", lines: ["Best", "or nothing."] },
  /** The case sheet's rows (typed label, handwritten entry), stacked down the sheet. */
  caseFile: [
    { label: "CASE FILE", value: "TVC Remake" },
    { label: "BRIEF", value: "Television commercial for a client" },
    { label: "FIRST CUT", value: "Client approved the rough edit" },
    { label: "OUR DECISION", value: "Not good enough. Let’s remake it." },
    { label: "ADDITIONAL COST TO CLIENT", value: "Nothing extra" },
    { label: "RESULT", value: "Client appreciated the final film and insisted on paying for the extra hours." },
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
        "Creative Thinks Media truly understands what a brand needs to grow. Their team not only delivers on its promises but also provides the right guidance and explains which marketing strategies are best for your business. They help you make informed decisions, avoid unnecessary expenses, and get the most value from your marketing budget. Their honest approach, knowledge, and commitment make them a reliable partner for any business.",
      name: "Bullmen Realty",
      role: "Managing Director",
      height: 285,
      rotate: 1,
      offset: "lg:col-start-1 lg:row-start-1 lg:translate-x-[-2px] lg:translate-y-[6.2px]",
      pinAt: { left: 193.5, top: -4.4 },
    },
    {
      quote:
        "I initially thought advertising was simply a way to keep my brand visible in the market. But working with Creative Thinks Media completely changed my perspective. Their team understood my business goals and created marketing campaigns that delivered real results. Not only did they help strengthen my brand presence, but they also generated quality leads that brought valuable opportunities to my business. I’m truly happy with their dedication, creativity, and marketing expertise.",
      name: "Madhusudan Ghee",
      role: "Managing Director",
      height: 309,
      rotate: -0.8,
      offset: "lg:col-start-2 lg:row-start-1 lg:translate-x-[2.1px]",
      pinAt: { left: 188.9, top: 1.8 },
    },
    {
      quote:
        "What I appreciate most about Creative Thinks Media is the importance they place on building genuine client relationships. Their team is professional, supportive, and always ready to understand our business needs. They don’t just focus on delivering services; they take the time to understand our goals and work alongside us to achieve them. Their commitment, transparency, and personal attention make them a digital marketing partner we can truly trust.",
      name: "Jaypee Group",
      role: "Marketing Head",
      height: 285,
      rotate: 0.6,
      offset: "lg:col-start-3 lg:row-start-1 lg:translate-x-[-2px] lg:translate-y-[4.9px]",
      pinAt: { left: 192.5, top: -3.1 },
    },
    {
      quote:
        "The team at Creative Thinks Media truly lives up to its name! I am genuinely impressed by their creativity, fresh ideas, and out-of-the-box approach to every project. They always come up with innovative solutions that help my brand stand out from the competition. Their dedication, creative thinking, and passion for delivering quality work make them a fantastic team to work with. I highly recommend Creative Thinks Media to anyone looking for something unique and impactful.",
      name: "Mahagun, India",
      role: "Marketing Head",
      height: 285,
      rotate: -1,
      offset: "lg:col-start-1 lg:row-start-2 lg:translate-x-[3px] lg:translate-y-[-9px]",
      pinAt: { left: 188.5, top: 2.5 },
    },
    {
      quote:
        "Creative Thinks Media has always been one of my preferred digital marketing partners. Their team is highly professional, dedicated, and always willing to go the extra mile to deliver the best results. What I appreciate most is their prompt support and willingness to help whenever needed. They never hesitate to put in extra effort to ensure everything is handled smoothly. It’s been a wonderful experience working with a team that truly values its clients and their satisfaction. Highly recommended!",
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
  headline: { before: "Strong Relationships. Smart Research. Meaningful ", highlight: "Reach", after: "." } satisfies Headline,
  paragraphs: [
    "Since 2008, our journey has taught us that successful brand communication begins with understanding people. We believe in building strong client relationships, understanding market dynamics and developing strategies that connect brands with the right audiences.",
    "Every brand has different goals, challenges and opportunities. That’s why we take the time to understand the business, study its audience and identify the communication channels that can make the greatest impact.",
    "By combining market insights, creative thinking and experience across traditional and digital media, we help brands strengthen their presence, reach relevant audiences and create meaningful connections.",
  ],
  cta: {
    label: "THE MEETING ROOM IS OPEN",
    title: ["Got a Brief?", "Let’s Talk It Over Coffee."],
    intro: [
      "Have a campaign in mind, a brand to build or a new idea you’d like to explore?",
      "We’d love to hear about it. Let’s start with a conversation and see what we can create together.",
    ],
    phonesLabel: "Call us",
    phones: [
      { text: "+91 72900 02168", href: "tel:+917290002168" },
      { text: "+91 98119 65550", href: "tel:+919811965550" },
    ],
    emailLabel: "Email",
    email: { text: "ritz@creativethinksmedia.com", href: "mailto:ritz@creativethinksmedia.com" },
    actions: [
      { label: "Book a Meeting", href: "/#start-a-conversation", variant: "gradient", width: 180 },
      { label: "WhatsApp Us", href: siteConfig.contact.whatsappUrl, variant: "paper", width: 170, external: true },
    ],
    address: "7th Floor, Tower A2, Corporate Park, Sector 142, Noida, Uttar Pradesh, India.",
  },
} as const;
