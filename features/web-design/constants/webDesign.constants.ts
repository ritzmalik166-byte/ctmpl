import type { Metadata } from "next";
import { links } from "@/features/service-floor/constants/floors";
import { headline } from "@/features/service-floor/constants/paper";
import type { FaqProps, FinalCtaProps, IntroProps, OfferProps, ReasonsProps } from "@/features/service-floor/types";

/**
 * Floor 04 · Web design & development (/services/web-designing-and-development).
 * The floor's own sections (hero desk, build desk, devices, toolbox) read their
 * copy from here; the shared service-floor sections take the props below.
 */

export const webDesignMetadata: Metadata = {
  title: "Website Design & Development Company in India | CTM",
  description:
    "Looking for a website design and development company in India? We build responsive, SEO-friendly business websites, e-commerce stores and custom web solutions.",
};

/** 01 · Hero: the copy beside the web desk. */
export const webDesignHero = {
  headline: headline("[Website design and development] company in India."),
  intro: [
    "Your website should do more than look good. It should help people understand your business, build trust and take the next step.",
    "At Creative Thinks Media, we design and develop websites that bring your brand to life. From business websites and e-commerce stores to custom web applications, we combine thoughtful design, reliable development and user-friendly experiences to create websites that work across devices and support your business goals.",
  ],
  actions: {
    primary: { label: "Discuss your project", href: links.contact },
    secondary: { label: "View our work", href: links.portfolio },
  },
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
  eyebrow: "Website development company in India",
  headline: headline("Website design services that [put your business first]."),
  paragraphs: [
    "Your website is often the first place people go to learn about your business. What they see, how easily they find information and how smoothly the website works can influence whether they choose to contact you.",
    "As a website development company in India, we bring design, content and technology together to create websites that make a strong first impression and offer a smooth experience to visitors.",
    "Our team works closely with you to understand your business, audience and objectives before planning the website. Whether you need a new business website, an online store or a custom-built platform, we focus on creating a solution that fits your requirements.",
    "From the first design concept to development and launch, we keep the process practical, collaborative and focused on the result.",
  ],
  tags: [
    { label: "Custom website design" },
    { label: "Mobile-friendly development" },
    { label: "SEO-friendly website structure" },
    { label: "Fast-loading pages" },
    { label: "User-friendly navigation" },
    { label: "Easy content management" },
  ],
};

/**
 * 03 · The build desk: the five steps a site goes through on this floor. On
 * desktop the screen beside them changes as each step scrolls into place;
 * `screen` picks which paper mock-up it shows.
 */
export const buildDesk = {
  eyebrow: "Our website development process",
  headline: headline("From the first idea to [a website that works]."),
  lead: "A good website takes more than attractive visuals and clean code. It needs proper planning, thoughtful design and careful development. We follow a step-by-step process to make sure every part of your website serves a purpose.",
  steps: [
    {
      number: "01",
      title: "Understanding your requirements",
      duration: "Week 1",
      text: "We start by understanding your business, target audience and expectations. We discuss your website goals, required features, pages and overall direction before moving ahead.",
      screen: "brief",
    },
    {
      number: "02",
      title: "Planning and wireframing",
      duration: "Week 1–2",
      text: "Before designing the actual website, we plan its structure. We map out important pages, content sections and navigation so visitors can find what they need without confusion.",
      screen: "wireframe",
    },
    {
      number: "03",
      title: "UI/UX design",
      duration: "Week 2–3",
      text: "Our designers create layouts that reflect your brand identity and make browsing easy. We focus on clear visual elements, readable content, consistent design and convenient navigation.",
      screen: "design",
    },
    {
      number: "04",
      title: "Website development",
      duration: "Week 3–5",
      text: "Once the design is approved, our developers bring it to life using suitable technologies. We focus on clean development, responsive layouts, functional features and a website your team can manage.",
      screen: "code",
    },
    {
      number: "05",
      title: "Testing and launch",
      duration: "Week 6",
      text: "Before the website goes live, we check its functionality, mobile responsiveness, page speed, forms, navigation and basic SEO elements. After final approval, we launch the website and assist with the handover.",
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
  eyebrow: "Our website design and development services",
  headline: headline("Website solutions built around [your business needs]."),
  lead: "Every business has different requirements. Some need a professional online presence, while others need a complete online store or a website with custom functionality. We offer website design and development services for different business needs.",
  markers: "numbers",
  columns: 4,
  items: [
    {
      title: "Corporate website development",
      text: "Give your business a professional online presence with a website that communicates your services, experience and brand values. We create structured, easy-to-navigate corporate websites that help visitors understand your business and get in touch.",
    },
    {
      title: "E-commerce website development",
      text: "Take your products online with an e-commerce website designed to make shopping simple. We develop online stores with product catalogues, shopping carts, secure payment integrations and easy order management.",
    },
    {
      title: "Landing page design services",
      text: "Have a campaign, product or special offer to promote? We create focused landing pages with clear messaging, engaging layouts and visible enquiry or action buttons to help turn visitors into potential customers.",
    },
    {
      title: "Custom website development",
      text: "When ready-made templates cannot meet your requirements, custom development offers more flexibility. We build websites with features, functionality and layouts planned around your specific business needs.",
    },
    {
      title: "WordPress website development",
      text: "Need a website that is easy to manage? Our WordPress website development services help businesses create flexible websites with manageable content, custom layouts and useful integrations.",
    },
    {
      title: "Real estate website development",
      text: "We create websites for real estate businesses, developers and property consultants. From project listings and property details to floor plans, galleries and enquiry forms, we organise information to make property discovery easier.",
    },
    {
      title: "Website redesign and revamp",
      text: "An outdated website can make your business look less professional than it really is. We redesign existing websites with improved layouts, modern visuals, better navigation and responsive functionality while preserving important URLs and SEO value.",
    },
    {
      title: "Website maintenance and support",
      text: "A website needs attention even after launch. We help with updates, backups, security checks, content changes and ongoing technical support to keep your website working properly.",
    },
  ],
};

/** 05 · Every screen: the same site on a laptop, a tablet and a phone. */
export const devicesContent = {
  eyebrow: "Responsive website design",
  headline: headline("A better website experience on [every screen]."),
  lead: "People visit websites from different devices, and your website should work comfortably on all of them. Our responsive approach adjusts your content, images, navigation and features to every screen size, with readable text, accessible buttons, well-organised sections and smooth navigation, so your site stays consistent with your brand wherever your customers find you.",
  notes: [
    { text: "mobile-first design", device: "phone" },
    { text: "tablet & desktop ready", device: "tablet" },
    { text: "one brand, every screen", device: "laptop" },
  ],
} as const;

/** 06 · The toolbox: the tools on our desk, on two rows of paper tags. */
export const toolbox = {
  eyebrow: "Technology stack",
  headline: headline("The right technology for [the right website]."),
  lead: "Every website has different technical requirements. We choose technologies based on your website's purpose, expected functionality, scalability and ease of management, using modern tools and platforms to create websites that are reliable, flexible and ready to grow with your business.",
  rows: [
    ["React", "Next.js", "HTML5", "CSS3", "JavaScript", "Node.js", "PHP", "Laravel", "WordPress"],
    ["Shopify", "WooCommerce", "Figma", "MySQL", "MongoDB", "Payment gateways", "Google Analytics", "Search Console"],
  ],
  note: "Not sure which platform is right for your project? We can help you choose a suitable technology based on your requirements.",
} as const;

/** 07 · Why us. */
export const webDesignReasons: ReasonsProps = {
  eyebrow: "Why choose us",
  headline: headline("A website development partner who [understands your business]."),
  lead: "Choosing a website development company is about more than finding someone who can write code. You need a team that understands your business, listens to your ideas and turns them into a website that serves a clear purpose. At Creative Thinks Media, our approach brings creative thinking and technical development together.",
  items: [
    {
      title: "Design and development under one roof",
      text: "Our creative and technical teams work together, making it easier to maintain consistency between your website's appearance, content and functionality.",
    },
    {
      title: "Built around your requirements",
      text: "We don't believe every business needs the same website. We plan the design, features and structure according to your audience and business objectives.",
    },
    {
      title: "SEO-friendly development",
      text: "We consider website structure, page hierarchy, metadata, mobile usability and loading performance during development to give search engines a clearer understanding of your website.",
    },
    {
      title: "Responsive across devices",
      text: "We design websites to provide a comfortable browsing experience across mobile phones, tablets and desktops.",
    },
    {
      title: "Easy to manage",
      text: "We consider future updates while building your website, so your team can manage everyday content changes without depending on a developer for every small task.",
    },
    {
      title: "Support beyond launch",
      text: "Our association doesn't have to end when your website goes live. We can assist with maintenance, updates and improvements as your business needs evolve.",
    },
  ],
};

/** 08 · FAQ. */
export const webDesignFaq: FaqProps = {
  headline: headline("Things to know before starting your [website project]."),
  items: [
    {
      question: "What does a website design and development company do?",
      answer:
        "A website design and development company plans, designs and builds websites for businesses. This includes website layouts, UI/UX design, coding, CMS integration, responsive development, functionality testing and website launch.",
    },
    {
      question: "How much does website development cost in India?",
      answer:
        "Website development costs depend on the number of pages, design requirements, functionality, platform and integrations. A simple business website will generally cost less than a custom website or a full-featured e-commerce store. We discuss your requirements before sharing a project estimate.",
    },
    {
      question: "How long does it take to develop a website?",
      answer:
        "A standard business website may take around four to six weeks, depending on the scope, content and design approvals. E-commerce websites and custom development projects may require additional time.",
    },
    {
      question: "Do you provide WordPress website development services?",
      answer:
        "Yes. We develop WordPress websites for businesses that want flexible designs and easy content management. We can create custom layouts, integrate suitable plugins and configure the website according to your requirements.",
    },
    {
      question: "Do you offer e-commerce website designing services in Noida?",
      answer:
        "Yes. We offer e-commerce website design and development services for businesses in Noida and other locations. Our solutions can include product pages, shopping carts, payment gateway integration and order management features.",
    },
    {
      question: "Will my website be mobile-friendly?",
      answer:
        "Yes. We follow a responsive design approach to make websites work across mobile phones, tablets, laptops and desktop screens. We also test important pages and features on different screen sizes before launch.",
    },
    {
      question: "Do you provide SEO-friendly website development?",
      answer:
        "Yes. We consider important technical and on-page SEO elements during development, including website structure, page titles, meta descriptions, heading hierarchy, mobile responsiveness, loading performance and sitemap setup. However, rankings depend on several factors and are not guaranteed through development alone.",
    },
    {
      question: "Can you redesign my existing website?",
      answer:
        "Yes. We can redesign your existing website with an improved visual identity, better navigation, updated layouts and improved functionality. We also consider existing URLs, redirects and SEO elements during the redesign process.",
    },
    {
      question: "Do you provide website development services outside Noida?",
      answer:
        "Yes. We work with businesses across India, including clients looking for a website development agency in Delhi NCR. Project discussions, planning and coordination can be handled remotely.",
    },
  ],
};

/** 09 · Final CTA (the meeting room). */
export const webDesignCta: FinalCtaProps = {
  headline: headline("Have a website idea? [Let's make it happen.]"),
  intro: [
    "Whether you are starting a new business, upgrading an existing website or planning an online store, the right website can make it easier for people to discover your brand and connect with your business.",
    "Tell us what you have in mind. Our team will understand your requirements and help you plan the next step.",
  ],
  action: { label: "Let's discuss your website", href: links.contact },
  secondaryAction: { label: "Get in touch", href: links.contactPage },
};
