import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";
import type { PaperColor, PinColor } from "@/features/about/components/Paper";

/** /privacy-policy: the privacy file. The policy text is the company's, as supplied (2026-12-22). */

export const privacyMetadata: Metadata = pageMetadata({
  path: "/privacy-policy",
  title: "Privacy Policy - Creative Thinks Media",
  description:
    "How Creative Thinks Media collects, uses, shares and protects your personal data when you use creativethinksmedia.com, the cookies we use, and your rights over your information.",
  keywords: [
    "Creative Thinks Media privacy policy",
    "CTM privacy policy",
    "personal data protection",
    "cookies policy",
    "data rights",
  ],
});

/** Shown in the hero and on the file's tab. Update it whenever the policy changes. */
export const LAST_UPDATED = { label: "22 December 2026", iso: "2026-12-22" } as const;

export const privacyHero = {
  crumb: "Privacy policy",
  eyebrow: "Your data, handled with care",
  headline: { before: "", highlight: "Privacy Policy", after: " for Creative Thinks Media" },
  intro:
    "This Privacy Policy describes our policies and procedures on the collection, use and disclosure of your information when you use the Service and tells you about your privacy rights and how the law protects you.",
  actions: [
    { label: "Read the policy", href: "#policy" },
    { label: "Ask about your data", href: "#policy-contact" },
  ],
} as const;

/** A labelled paragraph: "Term: what it means". */
export type Term = { term: string; text: string };

export type Block =
  | { kind: "p"; text: string }
  | { kind: "sub"; text: string }
  /** a plain bulleted list */
  | { kind: "list"; items: readonly string[] }
  /** labelled paragraphs, one per row */
  | { kind: "terms"; items: readonly Term[] }
  /** the same, as a checklist with a ticked box per row */
  | { kind: "checks"; items: readonly Term[] }
  /** the same, as a routing slip: who it may go to */
  | { kind: "route"; items: readonly Term[] }
  /** the definitions, as index cards */
  | { kind: "defs"; items: readonly Term[] }
  /** the cookie types, as tags */
  | { kind: "cookies"; items: readonly { name: string; type: string; by: string; purpose: string }[] }
  /** the contact cards */
  | { kind: "contact" };

export type PolicySection = { id: string; title: string; /** the short name in the contents */ short: string; blocks: readonly Block[] };

export const policySections: readonly PolicySection[] = [
  {
    id: "overview",
    title: "Privacy Policy",
    short: "Overview",
    blocks: [
      {
        kind: "p",
        text: "This Privacy Policy describes our policies and procedures on the collection, use and disclosure of your information when you use the Service and tells you about your privacy rights and how the law protects you.",
      },
      {
        kind: "p",
        text: "We use Your Personal data to provide and improve the Service. By using the Service, You agree to the collection and use of information in accordance with this Privacy Policy. This Privacy Policy has been created with the help of the Privacy Policy Generator.",
      },
    ],
  },
  {
    id: "interpretation-and-definitions",
    title: "Interpretation and Definitions",
    short: "Interpretation & definitions",
    blocks: [
      { kind: "sub", text: "Interpretation" },
      {
        kind: "p",
        text: "The words of which the initial letter is capitalized have meanings defined under the following conditions. The following definitions shall have the same meaning regardless of whether they appear in singular or in plural.",
      },
      { kind: "sub", text: "Definitions" },
      { kind: "p", text: "For the purposes of this Privacy Policy:" },
      {
        kind: "defs",
        items: [
          { term: "Account", text: "means a unique account created for you to access our Service or parts of our Service." },
          {
            term: "Affiliate",
            text: "means an entity that controls, is controlled by or is under common control with a party, where \"control\" means ownership of 50% or more of the shares, equity interest or other securities entitled to vote for election of directors or other managing authority.",
          },
          {
            term: "Company",
            text: "(referred to as either \"the Company\", \"We\", \"Us\" or \"Our\" in this Agreement) refers to Creative Thinks Media Private Limited, 402-404, 4th Floor, Tower - A1, Corporate Park, Sector 142, Greater Noida, Uttar Pradesh 201305.",
          },
          {
            term: "Cookies",
            text: "are small files that are placed on your computer, mobile device or any other device by a website, containing the details of your browsing history on that website among its many uses.",
          },
          { term: "Country", text: "refers to: Uttar Pradesh, India" },
          { term: "Device", text: "means any device that can access the Service such as a computer, a cellphone or a digital tablet." },
          { term: "Personal Data", text: "is any information that relates to an identified or identifiable individual." },
          { term: "Service", text: "refers to the Website." },
          {
            term: "Service Provider",
            text: "means any natural or legal person who processes the data on behalf of the Company. It refers to third-party companies or individuals employed by the Company to facilitate the Service, to provide the Service on behalf of the Company, to perform services related to the Service or to assist the Company in analyzing how the Service is used.",
          },
          {
            term: "Usage Data",
            text: "refers to data collected automatically, either generated by the use of the Service or from the Service infrastructure itself (for example, the duration of a page visit).",
          },
          { term: "Website", text: "refers to Creative Thinks Media, accessible from https://creativethinksmedia.com/" },
          {
            term: "You",
            text: "means the individual accessing or using the Service, or the company, or other legal entity on behalf of which such individual is accessing or using the Service, as applicable.",
          },
        ],
      },
    ],
  },
  {
    id: "collecting-your-data",
    title: "Collecting and Using Your Personal Data",
    short: "Data we collect",
    blocks: [
      { kind: "sub", text: "Types of Data Collected: Personal Data" },
      {
        kind: "p",
        text: "While using Our Service, We may ask You to provide Us with certain personally identifiable information that can be used to contact or identify You. Personally identifiable information may include, but is not limited to:",
      },
      { kind: "list", items: ["Email address", "First name and last name", "Phone number", "Address, State, Province, ZIP/Postal code, City"] },
      { kind: "sub", text: "Usage Data" },
      { kind: "p", text: "Usage Data is collected automatically when using the Service." },
      {
        kind: "p",
        text: "Usage Data may include information such as Your Device's Internet Protocol address (e.g. IP address), browser type, browser version, the pages of our Service that You visit, the time and date of Your visit, the time spent on those pages, unique device identifiers and other diagnostic data.",
      },
      {
        kind: "p",
        text: "When You access the Service by or through a mobile device, We may collect certain information automatically, including, but not limited to, the type of mobile device You use, Your mobile device unique ID, the IP address of Your mobile device, Your mobile operating system, the type of mobile Internet browser You use, unique device identifiers and other diagnostic data.",
      },
      { kind: "p", text: "We may also collect information that Your browser sends whenever You visit our Service or when You access the Service by or through a mobile device." },
    ],
  },
  {
    id: "tracking-and-cookies",
    title: "Tracking Technologies and Cookies",
    short: "Tracking & cookies",
    blocks: [
      {
        kind: "p",
        text: "We use Cookies and similar tracking technologies to track the activity on Our Service and store certain information. Tracking technologies used are beacons, tags, and scripts to collect and track information and to improve and analyze the Service. The technologies We use may include:",
      },
      {
        kind: "terms",
        items: [
          {
            term: "Cookies or Browser Cookies",
            text: "A cookie is a small file placed on Your Device. You can instruct Your browser to refuse all Cookies or to indicate when a Cookie is being sent. However, if you do not accept Cookies, you may not be able to use some parts of our Service. Unless you have adjusted Your browser setting so that it will refuse Cookies, our Service may use Cookies.",
          },
          {
            term: "Web Beacons",
            text: "Certain sections of our Service and our emails may contain small electronic files known as web beacons (also referred to as clear gifs, pixel tags, and single-pixel gifs) that permit the Company, for example, to count users who have visited those pages or opened an email and for other related website statistics (for example, recording the popularity of a certain section and verifying system and server integrity).",
          },
        ],
      },
      {
        kind: "p",
        text: "Cookies can be \"Persistent\" or \"Session\" Cookies. Persistent Cookies remain on your personal computer or mobile device when you go offline, while Session Cookies are deleted as soon as You close Your web browser. You can learn more about cookies on Terms Feed website article.",
      },
      { kind: "p", text: "We use both Session and Persistent Cookies for the purposes set out below:" },
      {
        kind: "cookies",
        items: [
          {
            name: "Necessary / Essential Cookies",
            type: "Session Cookies",
            by: "Us",
            purpose:
              "These Cookies are essential to provide You with services available through the Website and to enable You to use some of its features. They help to authenticate users and prevent fraudulent use of user accounts. Without these Cookies, the services that You have asked for cannot be provided, and We only use these Cookies to provide You with those services.",
          },
          {
            name: "Cookies Policy / Notice Acceptance Cookies",
            type: "Persistent Cookies",
            by: "Us",
            purpose: "These Cookies identify if users have accepted the use of cookies on the Website.",
          },
          {
            name: "Functionality Cookies",
            type: "Persistent Cookies",
            by: "Us",
            purpose:
              "These Cookies allow us to remember choices You make when You use the Website, such as remembering your login details or language preference. The purpose of these Cookies is to provide You with a more personal experience and to avoid You having to re-enter your preferences every time You use the Website.",
          },
        ],
      },
      {
        kind: "p",
        text: "For more information about the cookies we use and your choices regarding cookies, please visit our Cookies Policy or the Cookies section of our Privacy Policy.",
      },
    ],
  },
  {
    id: "use-of-your-data",
    title: "Use of Your Personal Data",
    short: "How we use it",
    blocks: [
      { kind: "p", text: "The Company may use Personal Data for the following purposes:" },
      {
        kind: "checks",
        items: [
          { term: "To provide and maintain our Service", text: "To provide and maintain our Service, including to monitor the usage of our Service." },
          {
            term: "To manage Your Account",
            text: "To manage Your registration as a user of the Service. The Personal Data You provide can give You access to different functionalities of the Service that are available to You as a registered user.",
          },
          {
            term: "For the performance of a contract",
            text: "The development, compliance and undertaking of the purchase contract for the products, items or services You have purchased or of any other contract with Us through the Service.",
          },
          {
            term: "To contact You",
            text: "To contact You by email, telephone calls, SMS, or other equivalent forms of electronic communication, such as a mobile application's push notifications regarding updates or informative communications related to the functionalities, products or contracted services, including the security updates, when necessary or reasonable for their implementation.",
          },
          {
            term: "To provide You with news, special offers and general information",
            text: "About other goods, services and events which we offer that are similar to those that you have already purchased or enquired about unless You have opted not to receive such information.",
          },
          { term: "To manage Your requests", text: "To attend and manage Your requests to Us." },
          {
            term: "For business transfers",
            text: "We may use Your information to evaluate or conduct a merger, divestiture, restructuring, reorganization, dissolution, or other sale or transfer of some or all of Our assets, whether as a going concern or part of bankruptcy, liquidation, or similar proceeding.",
          },
          {
            term: "For other purposes",
            text: "We may use Your information for other purposes, such as data analysis, identifying usage trends, determining the effectiveness of our promotional campaigns and to evaluate and improve our Service, products, services, marketing and your experience.",
          },
        ],
      },
    ],
  },
  {
    id: "sharing-your-data",
    title: "We May Share Your Personal Information in the Following Situations",
    short: "Who we share with",
    blocks: [
      {
        kind: "route",
        items: [
          { term: "With Service Providers", text: "We may share Your personal information with Service Providers to monitor and analyze the use of our Service, to contact You." },
          {
            term: "For business transfers",
            text: "We may share or transfer your personal information in connection with, or during negotiations of, any merger, sale of Company assets, financing, or acquisition of all or a portion of Our business to another company.",
          },
          {
            term: "With Affiliates",
            text: "We may share Your information with Our affiliates, in which case we will require those affiliates to honor this Privacy Policy. Affiliates include Our parent company and any other subsidiaries, joint venture partners or other companies that We control or are under common control with Us.",
          },
          { term: "With business partners", text: "We may share Your information with Our business partners to offer You certain products, services or promotions." },
          {
            term: "With other users",
            text: "When You share personal information or otherwise interact in the public areas with other users, such information may be viewed by all users and may be publicly distributed outside.",
          },
          { term: "With Your consent", text: "We may disclose Your personal information for any other purpose with Your consent." },
        ],
      },
    ],
  },
  {
    id: "retention",
    title: "Retention of Your Personal Data",
    short: "How long we keep it",
    blocks: [
      {
        kind: "p",
        text: "The Company will retain Your Personal Data only for as long as is necessary for the purposes set out in this Privacy Policy. We will retain and use Your Personal Data to the extent necessary to comply with our legal obligations (for example, if we are required to retain your data to comply with applicable laws), resolve disputes, and enforce our legal agreements and policies.",
      },
      {
        kind: "p",
        text: "The Company will also retain Usage Data for internal analysis purposes. Usage Data is generally retained for a shorter period of time, except when this data is used to strengthen the security or to improve the functionality of Our Service, or We are legally obligated to retain this data for longer time periods.",
      },
    ],
  },
  {
    id: "transfer",
    title: "Transfer of Your Personal Data",
    short: "Transfers",
    blocks: [
      {
        kind: "p",
        text: "Your information, including Personal Data, is processed at the Company's operating offices and in any other places where the parties involved in the processing are located. It means that this information may be transferred to — and maintained on — computers located outside of Your state, province, country or other governmental jurisdiction where the data protection laws may differ than those from Your jurisdiction.",
      },
      { kind: "p", text: "Your consent to this Privacy Policy followed by Your submission of such information represents Your agreement to that transfer." },
      {
        kind: "p",
        text: "The Company will take all steps reasonably necessary to ensure that Your data is treated securely and in accordance with this Privacy Policy and no transfer of Your Personal Data will take place to an organization or a country unless there are adequate controls in place including the security of Your data and other personal information.",
      },
    ],
  },
  {
    id: "delete-your-data",
    title: "Delete Your Personal Data",
    short: "Deleting your data",
    blocks: [
      { kind: "p", text: "You have the right to delete or request that we assist in deleting the Personal Data that we have collected about you." },
      { kind: "p", text: "Our Service may give you the ability to delete certain information about you from within the Service." },
      {
        kind: "p",
        text: "You may update, amend, or delete your information at any time by signing in to Your Account, if you have one, and visiting the account settings section that allows you to manage your personal information. You may also contact us to request access to, correct, or delete any personal information that you have provided to Us.",
      },
      { kind: "p", text: "Please note, however, that we may need to retain certain information when we have a legal obligation or lawful basis to do so." },
    ],
  },
  {
    id: "disclosure",
    title: "Disclosure of Your Personal Data",
    short: "Disclosure",
    blocks: [
      {
        kind: "terms",
        items: [
          {
            term: "Business Transactions",
            text: "If the Company is involved in a merger, acquisition or asset sale, Your Personal Data may be transferred. We will provide notice before Your Personal Data is transferred and becomes subject to a different Privacy Policy.",
          },
          {
            term: "Law enforcement",
            text: "Under certain circumstances, the Company may be required to disclose Your Personal Data if required to do so by law or in response to valid requests by public authorities (e.g. a court or a government agency).",
          },
        ],
      },
      { kind: "sub", text: "Other legal requirements" },
      { kind: "p", text: "The Company may disclose Your Personal Data in the good faith belief that such action is necessary to:" },
      {
        kind: "list",
        items: [
          "Comply with a legal obligation",
          "Protect and defend the rights or property of the Company",
          "Prevent or investigate possible wrongdoing in connection with the Service",
          "Protect the personal safety of Users of the Service or the public",
          "Protect against legal liability",
        ],
      },
    ],
  },
  {
    id: "security",
    title: "Security of Your Personal Data",
    short: "Security",
    blocks: [
      {
        kind: "p",
        text: "The security of Your Personal Data is important to Us, but remember that no method of transmission over the Internet or method of electronic storage is 100% secure. While We strive to use commercially acceptable means to protect Your Personal Data, We cannot guarantee its absolute security.",
      },
    ],
  },
  {
    id: "childrens-privacy",
    title: "Children's Privacy",
    short: "Children's privacy",
    blocks: [
      {
        kind: "p",
        text: "Our Service does not address anyone under the age of 13. We do not knowingly collect personally identifiable information from anyone under the age of 13. If you are a parent or guardian and you are aware that your child has provided us with Personal Data, please contact Us. If we become aware that we have collected Personal Data from anyone under the age of 13 without verification of parental consent, we take steps to remove that information from our servers.",
      },
      {
        kind: "p",
        text: "If we need to rely on consent as a legal basis for processing your information and your country requires consent from a parent, we may require your parent's consent before We collect and use that information.",
      },
    ],
  },
  {
    id: "other-websites",
    title: "Links to Other Websites",
    short: "Other websites",
    blocks: [
      {
        kind: "p",
        text: "Our Service may contain links to other websites that are not operated by us. If you click on a third party link, you will be directed to that third party's site. We strongly advise you to review the Privacy Policy of every site you visit.",
      },
      { kind: "p", text: "We have no control over and assume no responsibility for the content, privacy policies or practices of any third party sites or services." },
    ],
  },
  {
    id: "changes",
    title: "Changes to this Privacy Policy",
    short: "Changes",
    blocks: [
      { kind: "p", text: "We may update Our Privacy Policy from time to time. We will notify You of any changes by posting the new Privacy Policy on this page." },
      {
        kind: "p",
        text: "We will let you know via email and/or a prominent notice on our Service, prior to the change becoming effective and update the \"Last updated\" date at the top of this Privacy Policy.",
      },
      {
        kind: "p",
        text: "You are advised to review this Privacy Policy periodically for any changes. Changes to this Privacy Policy are effective when they are posted on this page.",
      },
    ],
  },
  {
    id: "policy-contact",
    title: "Contact Us",
    short: "Contact us",
    blocks: [{ kind: "p", text: "If you have any questions about this Privacy Policy, You can contact us:" }, { kind: "contact" }],
  },
];

/** The three ways to reach us about the policy, as pinned cards. */
export const policyContacts: readonly { label: string; value: string; href: string; external?: boolean; color: PaperColor; pin: PinColor; icon: "mail" | "page" | "phone" }[] = [
  { label: "By email", value: "ritz@creativethinksmedia.com", href: "mailto:ritz@creativethinksmedia.com?subject=Privacy%20policy", color: "yellow", pin: "red", icon: "mail" },
  { label: "By visiting this page on our website", value: "creativethinksmedia.com/contact-us", href: "/contact-us", color: "pink", pin: "navy", icon: "page" },
  { label: "By phone number", value: "+91 7290002168", href: "tel:+917290002168", color: "green", pin: "terracotta", icon: "phone" },
];

/** Paper and pin of each definition card, in turn. */
export const DEF_PAPERS: readonly PaperColor[] = ["yellow", "card", "blue", "pink", "card", "green"];
export const DEF_PINS: readonly PinColor[] = ["red", "navy", "green", "terracotta", "tan"];

/** Words in the policy and the minutes it takes to read (≈ 200 words a minute). */
function blockWords(block: Block): string[] {
  switch (block.kind) {
    case "p":
    case "sub":
      return [block.text];
    case "list":
      return [...block.items];
    case "cookies":
      return block.items.flatMap((c) => [c.name, c.type, c.by, c.purpose]);
    case "contact":
      return policyContacts.map((c) => `${c.label} ${c.value}`);
    default:
      return block.items.flatMap((t) => [t.term, t.text]);
  }
}
const WORDS = policySections.flatMap((s) => [s.title, ...s.blocks.flatMap(blockWords)]).join(" ").split(/\s+/).length;
export const READ_MINUTES = Math.max(1, Math.round(WORDS / 200));
