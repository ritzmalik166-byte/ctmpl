import instagram from "@/public/icons/social/instagram.svg";
import linkedin from "@/public/icons/social/linkedin.svg";
import youtube from "@/public/icons/social/youtube.svg";
import facebook from "@/public/icons/social/facebook.svg";
import x from "@/public/icons/social/x.svg";

/** Who says a line in the footer's scene: her, him, or the caller on her phone. */
export type SceneSpeaker = "lead" | "producer" | "caller";
export type SceneLine = { who: SceneSpeaker; line: string };
type FooterScene = {
  greeting: SceneLine[];
  welcomeBack: SceneLine[];
  caller: string;
  calling: string;
  stories: { service: string; talk: SceneLine[]; call: SceneLine[] }[];
};

/** Footer content (Figma 75:1251). Column links without a page yet point to "#" (see `linkHrefs`). */
export const footerContent = {
  about: "A full-service creative and advertising agency in Noida, working across Delhi NCR since 2008. The lights on the seventh floor are usually ours.",
  social: [
    { label: "Instagram", icon: instagram, href: "https://www.instagram.com/ritzmediaworld" },
    { label: "LinkedIn", icon: linkedin, href: "https://www.linkedin.com/company/ritzmediaworld" },
    { label: "YouTube", icon: youtube, href: "https://www.youtube.com/c/RitzMediaWorldCreativeThinksMedia" },
    { label: "Facebook", icon: facebook, href: "https://www.facebook.com/ritzmediaworld" },
    { label: "X (Twitter)", icon: x, href: "https://x.com/ritzmediaworld" },
  ],
  columns: [
    {
      heading: "Company",
      links: ["About us", "Clients", "Portfolio", "Blog", "Careers", "Contact us"],
    },
    {
      heading: "Services",
      href: "/services",
      links: [
        "Newspaper advertising",
        "Radio advertising",
        "Content marketing",
        "Web design & development",
        "Celebrity endorsements",
        "Digital marketing",
        "Creative agency",
        "Influencer marketing",
        "3D rendering",
        "AI services",
      ],
    },
    {
      heading: "Read and listen",
      links: ["Blog", "E-books", "Podcasts", "Company video", "Company profile"],
    },
  ],
  /** Where a column link goes, by its label; labels not listed stay "#" until their pages exist. */
  linkHrefs: {
    "About us": "/about-us",
    Clients: "/clients",
    Portfolio: "/portfolio",
    Blog: "/blog",
    Careers: "/careers",
    "Contact us": "/contact-us",
    Podcasts: "/podcasts",
    "Newspaper advertising": "/services/newspaper-ad-services",
    "Radio advertising": "/services/radio",
    "Content marketing": "/services/content-marketing",
    "Web design & development": "/services/web-designing-and-development",
    "Celebrity endorsements": "/services/celebrity-endorsements",
    "Digital marketing": "/services/digital-marketing",
    "Creative agency": "/services/creative-agency",
    "Influencer marketing": "/services/influencer-marketing-agency",
    "3D rendering": "/services/3d-rendering-services",
    "AI services": "/services/ai-services",
  } as Record<string, string>,
  /**
   * Desktop (lg+): the note that's written out beside a link as it's hovered, a
   * line on what's behind it. By column ("social" for "Find us online"), then link.
   */
  hoverNotes: {
    social: {
      Instagram: "Creative reels, inspiring campaigns, fresh ideas and exclusive behind-the-scenes moments from our ever-evolving creative studio.",
      LinkedIn: "Industry insights, creative strategies, agency updates and fresh perspectives on the ideas shaping brands and businesses.",
      YouTube: "Explore brand films, campaigns and studio stories bringing creative ideas to life through powerful visuals.",
      Facebook: "Follow our latest campaigns, event highlights and behind-the-scenes moments from the Creative Thinks Media team.",
      "X (Twitter)": "Fresh takes on brands, bold ideas and trending conversations. Stay inspired, stay curious and stay ahead.",
    },
    Company: {
      "About us": "A creative agency in Noida, shaping brands through thoughtful ideas and impactful campaigns across Delhi NCR since 2008.",
      Clients: "Meet the brands that have trusted us with their stories, campaigns and creative journeys over the years.",
      Portfolio: "Explore the campaigns, films and brand experiences we've created to help businesses stand out and connect.",
      Blog: "Ideas, insights and inspiration from the world of advertising, branding and marketing. Straight from our creative studio.",
      Careers: "Big ideas, creative minds and room to grow. Join our team and help create work that makes brands stand out.",
      "Contact us": "Have a project in mind or an idea taking shape? Let's talk, explore possibilities and create something memorable together.",
    },
    Services: {
      "Newspaper advertising": "Make your brand impossible to miss with creative newspaper ads, planned, designed and booked in India's leading dailies.",
      "Radio advertising": "From catchy jingles to impactful radio campaigns, we create memorable audio ads that connect brands with listeners.",
      "Content marketing": "Blogs, videos, newsletters and social posts your customers want to read, planned around what they search for.",
      "Web design & development": "Fast, good-looking websites and web apps, from the first wireframe to launch day and every update after.",
      "Celebrity endorsements": "The right famous face for your brand, from the shortlist and the contract to the shoot and the launch.",
      "Digital marketing": "From search to social, we create digital campaigns that reach the right people and turn engagement into business growth.",
      "Creative agency": "Brand identities, campaign ideas and design, all made in-house in Noida to help your brand stand out.",
      "Influencer marketing": "Creators your audience already follows, matched to your brand, briefed with care and measured post by post.",
      "3D rendering": "Photoreal renders, walkthroughs and product visuals that let people see it before it is built.",
      "AI services": "Ideas powered by AI, refined by human creativity: AI creatives, videos, chatbots and smarter workflows.",
    },
    map: {
      visit: "Corporate Park, Sector 142, Noida: take the lift to the 7th floor of Tower A2 and follow the buzz.",
    },
    "Read and listen": {
      Blog: "Ideas, insights and fresh perspectives on advertising, marketing and brand building, shared by our creative team.",
      "E-books": "Practical ideas, fresh perspectives and expert insights to help you build stronger brands and smarter marketing campaigns. Read, learn and put great ideas into action.",
      Podcasts: "Ideas worth hearing, stories worth sharing. Tune in to conversations on creativity, marketing and the people shaping brands.",
      "Company video": "Meet the minds behind the magic. A glimpse into our people, creative process and the work that makes us who we are.",
      "Company profile": "Curious about what makes us tick? Discover our story, creative capabilities and the thinking behind the brands we help build. Take a look inside.",
    },
  } as Record<string, Record<string, string>>,
  /** The pinboard footer (Figma 211:1226): the "Find us online" note and the contact note. */
  findUs: "Find us online",
  followUs: "follow us",
  contact: {
    call: {
      label: "Call us on",
      /** Desktop: the "While you were out" message slip shown as a number is hovered (FooterHoverNote). */
      note: {
        heading: "While you were out",
        sub: "an important message",
        for: "You (yes, you!)",
        from: "Creative Thinks Media",
        boxes: ["Telephoned", "Please call", "Wants a brief", "Will call again"],
        ticked: [1, 2],
        message: "Got an idea brewing? Ring us: a real person from the studio picks up.",
        takenBy: "taken by: the studio",
      },
      numbers: [{ text: "+91 72900 02168", href: "tel:+917290002168" }, { text: "+91 98119 65550", href: "tel:+919811965550" }] },
    mail: {
      label: "Mail us on",
      email: "ritz@creativethinksmedia.com",
      /** Desktop: the letter rising out of an airmail envelope as the email is hovered (FooterHoverNote). */
      note: { title: "Write to us", message: "Briefs, ideas or a quick hello: every letter lands on a real desk.", sign: "the CTM team", airmail: "Par avion · Air mail" },
    },
    visit: {
      label: "Visit",
      lines: ["7th Floor, Tower A2, Corporate Park,", "Sector 142, Noida, Uttar Pradesh, India"],
      mapUrl: "https://www.google.com/maps/search/?api=1&query=Creative%20Thinks%20Media%2C%20Tower%20A2%2C%20Corporate%20Park%2C%20Sector%20142%2C%20Noida",
      /** Desktop: the note shown as the address is hovered (FooterHoverNote): the office photo and this map. */
      noteTitle: "Come say hi!",
      photoCaption: "the 7th floor, on a busy day",
      mapTitle: "Creative Thinks Media on Google Maps",
      mapEmbed:
        "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3506.22059770138!2d77.411435!3d28.50301!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390ce45f27594419%3A0x77b8ce8d435dfbd1!2sCreative%20Thinks%20Media!5e0!3m2!1sen!2sin!4v1795676220933!5m2!1sen!2sin",
    },
  },
  /**
   * The little scene by the board (useFooterScene). Round and round, one
   * story per service: he walks in from the right and waves hello, she waves
   * back (`greeting` the first time in a session, `welcomeBack` after), they talk
   * the service through; then her phone rings (the CTM team), and as she takes
   * the call he walks back off; she stands quietly till he comes back with the next.
   * Lines are short: they're written in bubbles.
   */
  scene: {
    /** Played once a session, as he first arrives. */
    greeting: [
      { who: "producer", line: "Hey! Good morning!" },
      { who: "lead", line: "Morning! Good to see you!" },
    ],
    /** Each time he comes back. */
    welcomeBack: [
      { who: "producer", line: "Hi, I'm back!" },
      { who: "lead", line: "Hello! Welcome back!" },
    ],
    /** Her phone ringing: who's calling. */
    caller: "CTM Team",
    calling: "calling…",
    /** One per service, in turn: what the two of them say (`talk`), then her call (`call`: hers and the caller's lines). */
    stories: [
      {
        service: "Digital marketing",
        talk: [
          { who: "producer", line: "Our new digital campaign is live!" },
          { who: "lead", line: "Search and social, all of it?" },
          { who: "producer", line: "Yes, and the leads are already coming in." },
          { who: "lead", line: "That's good digital marketing!" },
        ],
        call: [
          { who: "lead", line: "Hello! Hi team!" },
          { who: "caller", line: "The client loved the digital campaign!" },
          { who: "lead", line: "Wonderful! Send me the report." },
          { who: "caller", line: "Sending it now. Bye!" },
        ],
      },
      {
        service: "Celebrity endorsements",
        talk: [
          { who: "lead", line: "Sorry! So, the star for the launch?" },
          { who: "producer", line: "Signed! The endorsement deal is done." },
          { who: "lead", line: "Contracts, shoots, schedules too?" },
          { who: "producer", line: "Every detail. The star just shines!" },
        ],
        call: [
          { who: "lead", line: "Hello, CTM!" },
          { who: "caller", line: "The celebrity has landed in Delhi!" },
          { who: "lead", line: "Great, send the car to the hotel." },
          { who: "caller", line: "On it. Bye!" },
        ],
      },
      {
        service: "Web design & development",
        talk: [
          { who: "lead", line: "Right! How's the new website coming?" },
          { who: "producer", line: "Design's approved, the devs are coding." },
          { who: "lead", line: "Will it work on phones too?" },
          { who: "producer", line: "Every screen, and it loads in a blink!" },
        ],
        call: [
          { who: "lead", line: "Hi! Tell me." },
          { who: "caller", line: "The site's live! Check the link." },
          { who: "lead", line: "Opening it right now." },
          { who: "caller", line: "Perfect, thanks!" },
        ],
      },
      {
        service: "Radio advertising",
        talk: [
          { who: "lead", line: "Okay! Heard our new jingle?" },
          { who: "producer", line: "It's on air on six radio stations!" },
          { who: "lead", line: "Catchy enough to hum all day." },
          { who: "producer", line: "That's the idea with radio ads!" },
        ],
        call: [
          { who: "lead", line: "Hello!" },
          { who: "caller", line: "The RJ wants to mention the brand live!" },
          { who: "lead", line: "Brilliant, let's do it." },
          { who: "caller", line: "Booking the slot. Bye!" },
        ],
      },
      {
        service: "Newspaper advertising",
        talk: [
          { who: "lead", line: "Back! Is the newspaper ad ready?" },
          { who: "producer", line: "A full page in tomorrow's paper." },
          { who: "lead", line: "And the magazines and hoardings?" },
          { who: "producer", line: "All going live this week!" },
        ],
        call: [
          { who: "lead", line: "Hi team!" },
          { who: "caller", line: "The newspaper needs the final artwork." },
          { who: "lead", line: "It's approved. Send it today." },
          { who: "caller", line: "Done. Bye!" },
        ],
      },
      {
        service: "AI creatives",
        talk: [
          { who: "lead", line: "So, the AI creatives for the campaign?" },
          { who: "producer", line: "Fifty visuals, made in a day!" },
          { who: "lead", line: "And our designers polished each one?" },
          { who: "producer", line: "Of course. AI ideas, human touch." },
        ],
        call: [
          { who: "lead", line: "Hello?" },
          { who: "caller", line: "The client wants more AI visuals!" },
          { who: "lead", line: "Tell them they're on the way." },
          { who: "caller", line: "Will do. Bye!" },
        ],
      },
      {
        service: "Reels",
        talk: [
          { who: "lead", line: "Now, how did the new reel do?" },
          { who: "producer", line: "A million views in two days!" },
          { who: "lead", line: "Short, sharp and on brand." },
          { who: "producer", line: "That's how reels keep people watching!" },
        ],
        call: [
          { who: "lead", line: "Hey team!" },
          { who: "caller", line: "The reel is trending on Instagram!" },
          { who: "lead", line: "Yay! Plan two more like it." },
          { who: "caller", line: "On it. Bye!" },
        ],
      },
      {
        service: "Brand films",
        talk: [
          { who: "lead", line: "Sorry! Where's the brand film at?" },
          { who: "producer", line: "Script's locked, the shoot starts Monday." },
          { who: "lead", line: "Concept to final cut, all ours." },
          { who: "producer", line: "It's going to look cinematic!" },
        ],
        call: [
          { who: "lead", line: "Hello!" },
          { who: "caller", line: "The director confirmed Monday's shoot." },
          { who: "lead", line: "Great, see everyone on set!" },
          { who: "caller", line: "See you there. Bye!" },
        ],
      },
    ],
  } satisfies FooterScene,
  copyright: "© 2008–2026 Creative Thinks Media. All rights reserved.",
  privacy: "Privacy policy",
};
