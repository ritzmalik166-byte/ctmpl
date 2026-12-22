"use client";

// Generated from the Figma menu frame ("Mega Menu · Paper Art (Desktop 1440)"): every layer at its Figma place and size, styled as drawn.
// Since edited by hand: the compact and tablet desks (LAYOUTS) and the blog cards, drawn from the live posts (BLOG_SLOTS).

import Link from "next/link";
import { Fragment, type CSSProperties, type Ref } from "react";
import { menuBlogTitle, type MenuBlog } from "@/config/navigation";
import { LetterPad, PadField, PadSubmit } from "./MenuLetterPad";
import { MenuTab } from "./MenuTab";
import { MenuBlogPreview } from "./MenuBlogPreview";
import { MenuServiceGrid } from "./MenuServices";

export const MENU_DESK_SIZE = { width: 1440, height: 1060 } as const;

export type MenuDeskVariant = "wide" | "compact" | "tablet";

/** A smaller desk: its frame, where each paper and prop goes on it, and how its masthead is set. */
type DeskLayout = { size: { width: number; height: number }; at: Record<string, CSSProperties>; frame: CSSProperties };

/**
 * The masthead's pieces sit off the frame's centre (`--mid`) and right edge (`--end`), plus the bleed (so the
 * masthead always spans the whole screen, the logo at its left edge and the Close tag at its right); a smaller
 * frame moves them in by half and all of its lost width, and leaves the double rules out.
 */
const mastheadFor = (width: number, extra: Record<string, string> = {}) =>
  ({
    "--frame": `${width}px`,
    "--mid": `calc(var(--bleed, 0px) - ${(1440 - width) / 2}px)`,
    "--end": `calc(var(--bleed, 0px) - ${1440 - width}px)`,
    "--rules": "none",
    ...extra,
  }) as CSSProperties;

/** The ticket is 1080 wide: the compact desk draws it smaller (its left and top are zoomed too, hence the division). */
const TICKET_ZOOM = 0.8;

/**
 * Hand-placed (not from Figma) smaller desks, so the text is drawn at its design size or larger where the 1440
 * desk would have to shrink (see SiteMenu):
 *  - compact (880 wide; small desktops and landscape tablets): the pages and services on top, the blog and
 *    the letter pad under them, the props beside those and the ticket along the foot;
 *  - tablet (640 wide; portrait tablets): the pages beside the blog, the services under them, then the letter
 *    pad with the props; its dateline drops under the logo, and its ticket is cut short after "WhatsApp us"
 *    (the imprint repeats the masthead).
 */
const LAYOUTS: Record<Exclude<MenuDeskVariant, "wide">, DeskLayout> = {
  compact: {
    size: { width: 880, height: 1720 },
    frame: mastheadFor(880),
    at: {
      pages: { left: 30, top: 150 },
      services: { left: 324, top: 146 },
      blogs: { left: 84, top: 962 },
      letters: { left: 420, top: 956 },
      ticket: { left: 10 / TICKET_ZOOM, top: 1636 / TICKET_ZOOM, zoom: TICKET_ZOOM },
      mug: { left: 716, top: 1430 },
      glasses: { left: 694, top: 1070 },
      pencil: { left: 640, top: 1270 },
    },
  },
  tablet: {
    size: { width: 640, height: 2450 },
    frame: mastheadFor(640, { "--date-top": "94px" }),
    at: {
      pages: { left: 24, top: 150 },
      blogs: { left: 328, top: 150 },
      services: { left: 60, top: 870 },
      letters: { left: 48, top: 1700 },
      ticket: { left: 55, top: 2350, width: 530, overflow: "hidden", "--ticket-end": "530px" } as CSSProperties,
      glasses: { left: 400, top: 1790 },
      pencil: { left: 370, top: 2000 },
      mug: { left: 440, top: 2150 },
    },
  },
};
export const MENU_COMPACT_SIZE = LAYOUTS.compact.size;
export const MENU_TABLET_SIZE = LAYOUTS.tablet.size;

/** Where the five blog cards lie in the blog column (their pins sit over each one's middle). */
const BLOG_SLOTS = [
  { left: 4, top: 62, transform: "matrix(0.9997, 0.02443, -0.02443, 0.9997, 0, 0)" },
  { left: 10, top: 180, transform: "matrix(0.99982, -0.0192, 0.0192, 0.99982, 0, 0)" },
  { left: 4, top: 292, transform: "matrix(0.99993, 0.01222, -0.01222, 0.99993, 0, 0)" },
  { left: 10, top: 404, transform: "matrix(0.99974, -0.02269, 0.02269, 0.99974, 0, 0)" },
  { left: 4, top: 516, transform: "matrix(0.99985, 0.01745, -0.01745, 0.99985, 0, 0)" },
];

export function MenuDesk({ onClose, onNavigate, closeRef, dateline, blogs, variant = "wide" }: { onClose: () => void; onNavigate: () => void; closeRef: Ref<HTMLButtonElement>; dateline: string; blogs: MenuBlog[]; variant?: MenuDeskVariant }) {
  const layout = variant === "wide" ? null : LAYOUTS[variant];
  const size = layout?.size ?? MENU_DESK_SIZE;
  const at = (key: string) => layout?.at[key];
  return (
    <div className="relative" style={{ width: size.width, height: size.height, ...layout?.frame }}>
      <div data-menu="masthead" className="absolute" style={{ left: "calc(var(--bleed, 0px) * -1)", top: 0, width: "calc(var(--frame, 1440px) + var(--bleed, 0px) * 2)", height: 118, backgroundImage: "url(/images/website/menu/paper-55.webp)", backgroundSize: "cover", backgroundPosition: "center", backgroundBlendMode: "multiply", backgroundColor: "#fbf3e6", boxShadow: "0px 6px 14px 0px rgba(64,41,20,0.2)" }}>
        <Link href="/" onClick={onNavigate} aria-label="Creative Thinks Media: home" className="absolute" style={{ left: 40, top: 30, width: 150, height: 53, backgroundImage: "url(/images/website/menu/ctm-logo.webp)", backgroundSize: "contain", backgroundPosition: "center", backgroundRepeat: "no-repeat" }} />
        <p className="absolute" style={{ left: "calc(720px + var(--mid, var(--bleed, 0px)))", top: "var(--date-top, 49px)", transform: "translateX(-50%)", height: 13, fontFamily: "var(--font-typewriter)", fontWeight: 700, fontSize: 12, lineHeight: "13.48px", color: "#4a433d", whiteSpace: "pre", letterSpacing: 2.4 }}>{dateline}</p>
        <div className="absolute" style={{ display: "var(--rules, block)", left: "calc(210px + var(--mid, var(--bleed, 0px)))", top: 53, width: 193, height: 1.5, backgroundColor: "#2b2825" }} />
        <div className="absolute" style={{ display: "var(--rules, block)", left: "calc(210px + var(--mid, var(--bleed, 0px)))", top: 57, width: 193, height: 0.75, backgroundColor: "#2b2825" }} />
        <div className="absolute" style={{ display: "var(--rules, block)", left: "calc(1037px + var(--mid, var(--bleed, 0px)))", top: 53, width: 193, height: 1.5, backgroundColor: "#2b2825" }} />
        <div className="absolute" style={{ display: "var(--rules, block)", left: "calc(1037px + var(--mid, var(--bleed, 0px)))", top: 57, width: 193, height: 0.75, backgroundColor: "#2b2825" }} />
      </div>
      <div data-menu="masthead" className="absolute" style={{ left: "calc(var(--bleed, 0px) * -1)", top: 117, width: "calc(var(--frame, 1440px) + var(--bleed, 0px) * 2)", height: 16, overflow: "hidden", filter: "drop-shadow(0px 4px 3px rgba(64,41,20,0.18))" }}>
        <svg aria-hidden="true" className="absolute" viewBox="0 0 1440 15.7" preserveAspectRatio="none" style={{ left: 0, top: 0, width: "100%", height: 15.7, overflow: "visible" }}><path d="M0 0L1440 0L1440 6.4L1440 9.9L1428.4 5.4L1420 9.3L1408.9 4.9L1394.1 11.1L1384 7.4L1370.2 11.9L1363.4 10L1355.1 12.1L1347.5 10.7L1336.6 6.1L1330.1 15.3L1314.4 5.4L1304 15.5L1296.1 9L1284.6 12.1L1275.8 6L1259.9 9.3L1251.6 10.6L1242.3 5.8L1228.6 8.2L1219.1 5L1203.8 6.9L1188.9 9.6L1180.6 11.2L1170.6 13.1L1158 5.6L1149.8 9.4L1142.9 4.6L1132.8 12.2L1120.3 15.5L1111.1 9.3L1100.1 9.3L1085.7 9.4L1075.3 7.2L1067 12.9L1059.6 7.2L1046 14.3L1030.3 15.1L1015.7 13L1003.3 10.7L997 7.9L987.5 6.6L977.5 12.2L964.2 7.2L948.6 4.1L939 11L928.6 5.1L912.7 9.5L898 11L887.3 5.5L873.3 14.8L864.7 4.3L857.1 12.5L844.2 11.9L829.5 6.8L815.2 6L808.8 5L802.6 10.4L788.3 14.1L780.8 9.9L774.3 7.4L763.4 4.8L753.9 6.8L744.9 13.5L737.5 6L731.5 11.5L724.7 8.8L717.6 9.7L707.4 4.1L693.9 9.4L680.5 8.1L665.2 12.6L652.8 7.2L643.2 4.9L628.4 5L621.7 6.2L612.6 4.4L600.6 9.3L590.9 10.5L575.8 10.3L565.6 5.4L550.6 11.9L539.6 14.9L526.8 9.5L511.2 14.6L501 10L488 13.4L472.8 10.5L456.9 11.6L442.6 9.3L435.9 15.7L424.3 11.8L414.4 13L400.6 10L390.2 14.6L376.9 4.6L367.2 9.6L351.3 11.9L343.8 12.1L336.1 6.4L324.8 7.8L318.6 15.5L307.5 4.4L297.6 6.2L285 6.8L271.6 7.7L256.5 11.2L246.6 14L238.8 8.1L228.6 14.7L216.9 5L209.3 9.8L200.8 8.8L189.7 8L183.4 4.7L170 9.5L158.5 14.8L151.4 8.9L143.2 8.7L136.9 5.5L123.6 14.2L117.3 10.4L108.5 8.1L100.2 12.8L89.3 6.8L77 14.6L61.5 8.6L46.1 13.6L35.9 5L27.8 5.6L14.6 11.1L0 8L0 0Z" fill="#fbf3e6" fillRule="nonzero" /></svg>
      </div>
      <button ref={closeRef} type="button" onClick={onClose} aria-label="Close menu" data-menu="masthead" className="absolute cursor-pointer transition-[translate,rotate] duration-300 hover:-translate-y-0.5 hover:-rotate-2" style={{ left: "calc(1286px + var(--end, var(--bleed, 0px)))", top: 30, width: 116, height: 46, transformOrigin: "0 0", transform: "matrix(0.99756, 0.06976, -0.06976, 0.99756, 0, 0)", backgroundColor: "#e8c98e", borderRadius: 6, boxShadow: "0px 4px 8px 0px rgba(64,41,20,0.25)" }}>
        <div className="absolute" style={{ left: 10, top: 17, width: 12, height: 12, backgroundColor: "#fbf3e6", borderRadius: "50%", boxSizing: "border-box", border: "1.5px solid #b38f5c" }} />
        <p className="absolute" style={{ left: 34, top: 12, width: 44, height: 20, fontFamily: "var(--font-instrument)", fontWeight: 700, fontSize: 16, lineHeight: "19.52px", color: "#2b2825", whiteSpace: "pre" }}>Close</p>
        <div className="absolute" style={{ left: 88, top: 16, width: 14, height: 14, overflow: "hidden" }}>
          <svg aria-hidden="true" className="absolute" viewBox="0 0 10 10" style={{ left: 2, top: 2, width: 10, height: 10, overflow: "visible" }}><path d="M0 0L10 10ZM10 0L0 10Z" fill="#000000" fillRule="nonzero" /><path d="M0.777817 -0.777817C0.348241 -1.20739 -0.348241 -1.20739 -0.777817 -0.777817C-1.20739 -0.348241 -1.20739 0.348241 -0.777817 0.777817L0 0L0.777817 -0.777817ZM9.22218 10.7778C9.65176 11.2074 10.3482 11.2074 10.7778 10.7778C11.2074 10.3482 11.2074 9.65176 10.7778 9.22218L10 10L9.22218 10.7778ZM10.7778 0.777817C11.2074 0.348241 11.2074 -0.348241 10.7778 -0.777817C10.3482 -1.20739 9.65176 -1.20739 9.22218 -0.777817L10 0L10.7778 0.777817ZM-0.777817 9.22218C-1.20739 9.65176 -1.20739 10.3482 -0.777817 10.7778C-0.348241 11.2074 0.348241 11.2074 0.777817 10.7778L0 10L-0.777817 9.22218ZM0 0L-0.777817 0.777817L9.22218 10.7778L10 10L10.7778 9.22218L0.777817 -0.777817L0 0ZM10 0L9.22218 -0.777817L-0.777817 9.22218L0 10L0.777817 10.7778L10.7778 0.777817L10 0Z" fill="#2b2825" /></svg>
        </div>
      </button>
      <div data-menu="masthead" className="absolute" style={{ left: "calc(1250px + var(--end, var(--bleed, 0px)))", top: 8, width: 60, height: 40, overflow: "hidden" }}>
        <svg aria-hidden="true" className="absolute" viewBox="0 0 30 34" style={{ left: 4, top: 2, width: 30, height: 34, overflow: "visible" }}><path d="M0.315135 -0.735316C-0.0909684 -0.909361 -0.561272 -0.721239 -0.735316 -0.315135C-0.909361 0.0909684 -0.721239 0.561272 -0.315135 0.735316L0 0L0.315135 -0.735316ZM29.2411 34.253C29.3808 34.6721 29.8338 34.8987 30.253 34.7589C30.6721 34.6192 30.8987 34.1662 30.7589 33.747L30 34L29.2411 34.253ZM0 0L-0.315135 0.735316C13.4684 6.64255 23.3111 16.4631 29.2411 34.253L30 34L30.7589 33.747C24.6889 15.5369 14.5316 5.35745 0.315135 -0.735316L0 0Z" fill="#7a5a34" /></svg>
      </div>
      <div data-menu="part" className="absolute" style={{ left: 36, top: 150, width: 262, height: 760, ...at("pages") }}>
        <div className="absolute" style={{ left: 10, top: 34, width: 248, height: 650, transformOrigin: "0 0", transform: "matrix(0.99978, 0.02094, -0.02094, 0.99978, 0, 0)", backgroundColor: "#d7b377", borderRadius: 8, boxShadow: "0px 6px 12px 0px rgba(64,41,20,0.22)" }} />
        <div className="absolute" style={{ left: 0, top: 30, width: 252, height: 650, backgroundImage: "url(/images/website/menu/kraft-35.webp)", backgroundSize: "cover", backgroundPosition: "center", backgroundBlendMode: "multiply", backgroundColor: "#e8c98e", borderRadius: 8, boxShadow: "0px 4px 10px 0px rgba(64,41,20,0.2)" }} />
        <div className="absolute" style={{ left: 0, top: 0, width: 196, height: 40, backgroundColor: "#e8c98e", borderRadius: "8px 14px 0px 0px" }}>
          <p className="absolute" style={{ left: 14, top: 13, width: 183, height: 14, fontFamily: "var(--font-typewriter)", fontWeight: 700, fontSize: 12.5, lineHeight: "14.04px", color: "#3d3026", whiteSpace: "pre", letterSpacing: 2.2 }}>INSIDE THIS EDITION</p>
        </div>
        <MenuTab index={0} color="#d16a42" mobile={false} onNavigate={onNavigate} style={{ left: 11.5, top: 62, width: 228.6, height: 56 }} />
        <MenuTab index={1} color="#1d5bb5" mobile={false} onNavigate={onNavigate} style={{ left: 12, top: 128, width: 228, height: 54, transformOrigin: "0 0", transform: "matrix(0.9999, 0.01396, -0.01396, 0.9999, 0, 0)" }} />
        <MenuTab index={2} color="#f26b1d" mobile={false} onNavigate={onNavigate} style={{ left: 12, top: 194, width: 228, height: 54, transformOrigin: "0 0", transform: "matrix(0.99995, -0.01047, 0.01047, 0.99995, 0, 0)" }} />
        <MenuTab index={3} color="#e2a90f" mobile={false} onNavigate={onNavigate} style={{ left: 12, top: 260, width: 228, height: 54, transformOrigin: "0 0", transform: "matrix(0.99996, 0.00873, -0.00873, 0.99996, 0, 0)" }} />
        <MenuTab index={4} color="#1f7a3d" mobile={false} onNavigate={onNavigate} style={{ left: 12, top: 326, width: 228, height: 54, transformOrigin: "0 0", transform: "matrix(0.99988, -0.01571, 0.01571, 0.99988, 0, 0)" }} />
        <MenuTab index={5} color="#7b5ea7" mobile={false} onNavigate={onNavigate} style={{ left: 12, top: 392, width: 228, height: 54, transformOrigin: "0 0", transform: "matrix(0.99995, 0.01047, -0.01047, 0.99995, 0, 0)" }} />
        <MenuTab index={6} color="#b95534" mobile={false} onNavigate={onNavigate} style={{ left: 12, top: 458, width: 228, height: 54, transformOrigin: "0 0", transform: "matrix(0.99996, -0.00873, 0.00873, 0.99996, 0, 0)" }} />
        <svg aria-hidden="true" className="absolute" viewBox="0 0 26 26" style={{ left: 226, top: 4, width: 26, height: 26, transformOrigin: "0 0", transform: "matrix(0.98481, 0.17365, -0.17365, 0.98481, 0, 0)", overflow: "visible" }}><defs><radialGradient id="mg1" gradientUnits="userSpaceOnUse" cx="32.74" cy="-3.37" r="40.93"><stop offset="0" stopColor="#e35f5f" /><stop offset="1" stopColor="#e7855e" /></radialGradient></defs><path d="M0 0L26 0L26 26L0 0Z" fill="url(#mg1)" fillRule="nonzero" /></svg>
        <div className="absolute" style={{ left: 160, top: 14, width: 70, height: 30, overflow: "hidden" }}>
          <svg aria-hidden="true" className="absolute" viewBox="0 0 64 20.14" style={{ left: 2, top: 5.86, width: 64, height: 20.14, overflow: "visible" }}><path d="M-0.0773021 19.4447C-0.461537 19.4873 -0.738411 19.8334 -0.695719 20.2177C-0.653026 20.6019 -0.306933 20.8788 0.0773021 20.8361L0 20.1404L-0.0773021 19.4447ZM63.9589 0.839166C64.3448 0.861868 64.6761 0.567412 64.6988 0.18148C64.7215 -0.204452 64.427 -0.535716 64.0411 -0.558418L64 0.140374L63.9589 0.839166ZM1.56133 20.6301C1.94269 20.5667 2.20042 20.2061 2.13698 19.8248C2.07355 19.4434 1.71297 19.1857 1.33161 19.2491L1.44647 19.9396L1.56133 20.6301ZM5.02654 18.3761C4.65664 18.4885 4.44788 18.8794 4.56027 19.2493C4.67266 19.6192 5.06364 19.828 5.43354 19.7156L5.23004 19.0458L5.02654 18.3761ZM8.24069 18.7359C8.60062 18.5948 8.77801 18.1887 8.63691 17.8287C8.49581 17.4688 8.08964 17.2914 7.72971 17.4325L7.9852 18.0842L8.24069 18.7359ZM11.241 15.8878C10.8928 16.0559 10.7468 16.4744 10.9149 16.8226C11.083 17.1707 11.5015 17.3167 11.8496 17.1486L11.5453 16.5182L11.241 15.8878ZM14.4754 15.8166C14.8172 15.6358 14.9477 15.2123 14.767 14.8705C14.5863 14.5288 14.1627 14.3982 13.8209 14.579L14.1482 15.1978L14.4754 15.8166ZM17.2199 12.7172C16.8828 12.9064 16.763 13.3331 16.9522 13.6702C17.1415 14.0073 17.5682 14.1272 17.9053 13.9379L17.5626 13.3275L17.2199 12.7172ZM20.4451 12.5026C20.7815 12.3121 20.8998 11.885 20.7093 11.5485C20.5188 11.2121 20.0917 11.0938 19.7552 11.2843L20.1002 11.8935L20.4451 12.5026ZM23.1572 9.37812C22.8185 9.56459 22.6952 9.9903 22.8816 10.3289C23.0681 10.6676 23.4938 10.791 23.8325 10.6045L23.4948 9.9913L23.1572 9.37812ZM26.3928 9.2247C26.735 9.04485 26.8666 8.62163 26.6868 8.27941C26.5069 7.93719 26.0837 7.80557 25.7415 7.98542L26.0672 8.60506L26.3928 9.2247ZM29.2404 6.22477C28.8917 6.39175 28.7444 6.80977 28.9114 7.15845C29.0784 7.50713 29.4964 7.65443 29.8451 7.48745L29.5427 6.85611L29.2404 6.22477ZM32.4729 6.28325C32.8272 6.12847 32.9889 5.71581 32.8341 5.36155C32.6793 5.00729 32.2667 4.84557 31.9124 5.00035L32.1927 5.6418L32.4729 6.28325ZM35.5542 3.52079C35.1922 3.65656 35.0088 4.06006 35.1446 4.42203C35.2803 4.78401 35.6838 4.96739 36.0458 4.83163L35.8 4.17621L35.5542 3.52079ZM38.7669 3.87701C39.1344 3.75702 39.3351 3.36182 39.2151 2.99432C39.0951 2.62681 38.6999 2.42616 38.3324 2.54616L38.5496 3.21159L38.7669 3.87701ZM42.1117 1.43664C41.7376 1.53423 41.5134 1.9166 41.611 2.29067C41.7086 2.66475 42.091 2.88889 42.4651 2.79131L42.2884 2.11397L42.1117 1.43664ZM45.2687 2.12812C45.6468 2.04778 45.8882 1.67608 45.8079 1.29793C45.7275 0.919768 45.3559 0.678345 44.9777 0.758693L45.1232 1.44341L45.2687 2.12812ZM48.8475 0.0586501C48.4652 0.115964 48.2017 0.472364 48.2591 0.854691C48.3164 1.23702 48.6728 1.50049 49.0551 1.44318L48.9513 0.750915L48.8475 0.0586501ZM51.9217 1.07829C52.3062 1.03791 52.5852 0.693481 52.5448 0.308997C52.5044 -0.0754869 52.16 -0.354433 51.7755 -0.314047L51.8486 0.382123L51.9217 1.07829ZM55.6897 -0.613342C55.3035 -0.59459 55.0057 -0.266358 55.0245 0.119786C55.0432 0.505931 55.3714 0.803762 55.7576 0.785011L55.7236 0.0858346L55.6897 -0.613342ZM58.6462 0.702843C59.0328 0.699475 59.3434 0.383357 59.3401 -0.00322793C59.3367 -0.389813 59.0206 -0.700472 58.634 -0.697104L58.6401 0.00286916L58.6462 0.702843ZM62.5548 -0.63264C62.1685 -0.648463 61.8425 -0.348152 61.8267 0.0381231C61.8109 0.424398 62.1112 0.750364 62.4975 0.766187L62.5261 0.0667733L62.5548 -0.63264ZM0 20.1404L0.0773021 20.8361C0.576505 20.7806 1.071 20.7117 1.56133 20.6301L1.44647 19.9396L1.33161 19.2491C0.865649 19.3266 0.3962 19.392 -0.0773021 19.4447L0 20.1404ZM5.23004 19.0458L5.43354 19.7156C6.37931 19.4282 7.3136 19.0994 8.24069 18.7359L7.9852 18.0842L7.72971 17.4325C6.83295 17.7841 5.93345 18.1005 5.02654 18.3761L5.23004 19.0458ZM11.5453 16.5182L11.8496 17.1486C12.7244 16.7263 13.5985 16.2803 14.4754 15.8166L14.1482 15.1978L13.8209 14.579C12.9558 15.0365 12.0973 15.4745 11.241 15.8878L11.5453 16.5182ZM17.5626 13.3275L17.9053 13.9379C18.743 13.4676 19.5894 12.9871 20.4451 12.5026L20.1002 11.8935L19.7552 11.2843C18.8977 11.7699 18.0547 12.2485 17.2199 12.7172L17.5626 13.3275ZM23.4948 9.9913L23.8325 10.6045C24.6717 10.1423 25.5242 9.6812 26.3928 9.2247L26.0672 8.60506L25.7415 7.98542C24.8632 8.44703 24.0025 8.91262 23.1572 9.37812L23.4948 9.9913ZM29.5427 6.85611L29.8451 7.48745C30.703 7.0766 31.5782 6.67417 32.4729 6.28325L32.1927 5.6418L31.9124 5.00035C31.0016 5.39831 30.1116 5.80755 29.2404 6.22477L29.5427 6.85611ZM35.8 4.17621L36.0458 4.83163C36.9325 4.49905 37.8389 4.18 38.7669 3.87701L38.5496 3.21159L38.3324 2.54616C37.3844 2.85567 36.459 3.18144 35.5542 3.52079L35.8 4.17621ZM42.2884 2.11397L42.4651 2.79131C43.3785 2.55301 44.3125 2.33127 45.2687 2.12812L45.1232 1.44341L44.9777 0.758693C44.0003 0.966368 43.0454 1.19305 42.1117 1.43664L42.2884 2.11397ZM48.9513 0.750915L49.0551 1.44318C49.9898 1.30305 50.945 1.18089 51.9217 1.07829L51.8486 0.382123L51.7755 -0.314047C50.7782 -0.209294 49.8026 -0.0845216 48.8475 0.0586501L48.9513 0.750915ZM55.7236 0.0858346L55.7576 0.785011C56.7009 0.739203 57.6635 0.711402 58.6462 0.702843L58.6401 0.00286916L58.634 -0.697104C57.6328 -0.688384 56.6517 -0.660056 55.6897 -0.613342L55.7236 0.0858346ZM62.5261 0.0667733L62.4975 0.766187C62.98 0.785951 63.4671 0.810236 63.9589 0.839166L64 0.140374L64.0411 -0.558418C63.541 -0.587834 63.0456 -0.612533 62.5548 -0.63264L62.5261 0.0667733Z" fill="#7a5a34" /></svg>
        </div>
        <div className="absolute" style={{ left: 30, top: 548, width: 180, height: 118, transformOrigin: "0 0", transform: "matrix(0.99863, -0.05234, 0.05234, 0.99863, 0, 0)", backgroundColor: "#f7e08a", boxShadow: "0px 6px 10px 0px rgba(64,41,20,0.22)" }}>
          <div className="absolute" style={{ left: 0, top: 0, width: 180, height: 14, backgroundImage: "linear-gradient(180deg, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0) 100%)" }} />
          <p className="absolute" style={{ left: 15, top: 22, width: 150, height: 72, fontFamily: "var(--font-inter)", fontWeight: 600, fontSize: 16, lineHeight: "22px", color: "#3b3a6b", whiteSpace: "pre-wrap", textAlign: "center" }}>Not sure which page? Ask at reception.</p>
        </div>
        <div className="absolute" style={{ left: 88, top: 536, width: 70, height: 20, transformOrigin: "0 0", transform: "matrix(0.99452, 0.10453, -0.10453, 0.99452, 0, 0)", backgroundColor: "rgba(233,184,166,0.85)" }} />
      </div>
      <div data-menu="part" className="absolute" style={{ left: 326, top: 146, width: 520, height: 830, ...at("services") }}>
        <div className="absolute" style={{ left: 16, top: 14, width: 496, height: 768, transformOrigin: "0 0", transform: "matrix(0.99961, -0.02792, 0.02792, 0.99961, 0, 0)", backgroundColor: "#efe2c6", boxShadow: "0px 4px 10px 0px rgba(64,41,20,0.18)" }} />
        <div className="absolute" style={{ left: 6, top: 6, width: 500, height: 768, transformOrigin: "0 0", transform: "matrix(0.99982, 0.0192, -0.0192, 0.99982, 0, 0)", backgroundColor: "#f6efdc", boxShadow: "0px 3px 8px 0px rgba(64,41,20,0.16)" }} />
        <div className="absolute" style={{ left: 4, top: 8, width: 500, height: 768, backgroundImage: "url(/images/website/menu/paper-50.webp)", backgroundSize: "cover", backgroundPosition: "center", backgroundBlendMode: "multiply", backgroundColor: "#fbf3e6", boxShadow: "0px 8px 16px 0px rgba(64,41,20,0.22)" }}>
          <p className="absolute" style={{ left: 26, top: 26, width: 85, height: 15, fontFamily: "var(--font-typewriter)", fontWeight: 700, fontSize: 13, lineHeight: "14.6px", color: "#2b2825", whiteSpace: "pre", letterSpacing: 3.2 }}>SERVICES</p>
          <p className="absolute" style={{ left: 321, top: 20, width: 153, height: 29, fontFamily: "var(--font-serif-roman)", fontWeight: 400, fontSize: 22, lineHeight: "28.6px", color: "#b95534", whiteSpace: "pre", fontStyle: "italic" }}>Ten desks, one roof.</p>
          <div className="absolute" style={{ left: 26, top: 52, width: 448, height: 2, backgroundColor: "#2b2825" }} />
          <div className="absolute" style={{ left: 26, top: 57, width: 448, height: 0.75, backgroundColor: "#2b2825" }} />
          <MenuServiceGrid variant="desk" onNavigate={onNavigate} />
          <div className="absolute" style={{ left: 470, top: 223, width: 18, height: 18, overflow: "hidden" }}>
            <svg aria-hidden="true" className="absolute" viewBox="0 0 4.5 4.5" style={{ left: 2.25, top: 2.25, width: 4.5, height: 4.5, overflow: "visible" }}><path d="M4.5 2.25L3.825 2.25C3.825 3.11985 3.11985 3.825 2.25 3.825L2.25 4.5L2.25 5.175C3.86543 5.175 5.175 3.86543 5.175 2.25L4.5 2.25ZM2.25 4.5L2.25 3.825C1.38015 3.825 0.675 3.11985 0.675 2.25L0 2.25L-0.675 2.25C-0.675 3.86543 0.634567 5.175 2.25 5.175L2.25 4.5ZM0 2.25L0.675 2.25C0.675 1.38015 1.38015 0.675 2.25 0.675L2.25 0L2.25 -0.675C0.634567 -0.675 -0.675 0.634567 -0.675 2.25L0 2.25ZM2.25 0L2.25 0.675C3.11985 0.675 3.825 1.38015 3.825 2.25L4.5 2.25L5.175 2.25C5.175 0.634567 3.86543 -0.675 2.25 -0.675L2.25 0Z" fill="#8a6a43" /></svg>
            <svg aria-hidden="true" className="absolute" viewBox="0 0 4.5 4.5" style={{ left: 2.25, top: 11.25, width: 4.5, height: 4.5, overflow: "visible" }}><path d="M4.5 2.25L3.825 2.25C3.825 3.11985 3.11985 3.825 2.25 3.825L2.25 4.5L2.25 5.175C3.86543 5.175 5.175 3.86543 5.175 2.25L4.5 2.25ZM2.25 4.5L2.25 3.825C1.38015 3.825 0.675 3.11985 0.675 2.25L0 2.25L-0.675 2.25C-0.675 3.86543 0.634567 5.175 2.25 5.175L2.25 4.5ZM0 2.25L0.675 2.25C0.675 1.38015 1.38015 0.675 2.25 0.675L2.25 0L2.25 -0.675C0.634567 -0.675 -0.675 0.634567 -0.675 2.25L0 2.25ZM2.25 0L2.25 0.675C3.11985 0.675 3.825 1.38015 3.825 2.25L4.5 2.25L5.175 2.25C5.175 0.634567 3.86543 -0.675 2.25 -0.675L2.25 0Z" fill="#8a6a43" /></svg>
            <svg aria-hidden="true" className="absolute" viewBox="0 0 8.92 12" style={{ left: 6.08, top: 3, width: 8.92, height: 12, overflow: "visible" }}><path d="M0.477297 2.5977C0.213693 2.3341 -0.213693 2.3341 -0.477297 2.5977C-0.740901 2.86131 -0.740901 3.28869 -0.477297 3.5523L0 3.075L0.477297 2.5977ZM8.4477 12.4773C8.71131 12.7409 9.13869 12.7409 9.4023 12.4773C9.6659 12.2137 9.6659 11.7863 9.4023 11.5227L8.925 12L8.4477 12.4773ZM-0.477297 8.4477C-0.740901 8.71131 -0.740901 9.13869 -0.477297 9.4023C-0.213693 9.6659 0.213693 9.6659 0.477297 9.4023L0 8.925L-0.477297 8.4477ZM9.4023 0.477297C9.6659 0.213693 9.6659 -0.213693 9.4023 -0.477297C9.13869 -0.740901 8.71131 -0.740901 8.4477 -0.477297L8.925 0L9.4023 0.477297ZM0 3.075L-0.477297 3.5523L8.4477 12.4773L8.925 12L9.4023 11.5227L0.477297 2.5977L0 3.075ZM0 8.925L0.477297 9.4023L9.4023 0.477297L8.925 0L8.4477 -0.477297L-0.477297 8.4477L0 8.925Z" fill="#8a6a43" /></svg>
          </div>
          <div className="absolute" style={{ left: 30, top: 594, width: 444, height: 150, transformOrigin: "0 0", transform: "matrix(0.99978, 0.02094, -0.02094, 0.99978, 0, 0)", backgroundColor: "#b95534", borderRadius: 6 }} />
          <Link href="/services/creative-agency" onClick={onNavigate} aria-label="Creative Agency: learn more" data-service="feature" className="absolute group transition-[translate] duration-300 hover:-translate-y-0.5" style={{ left: 26, top: 588, width: 448, height: 150, backgroundImage: "url(/images/website/menu/paper-22.webp)", backgroundSize: "cover", backgroundPosition: "center", backgroundBlendMode: "multiply", backgroundColor: "#d16a42", borderRadius: 6, boxShadow: "0px 6px 12px 0px rgba(64,41,20,0.25)" }}>
            <div className="absolute" style={{ left: 22, top: 24, width: 52, height: 52, backgroundColor: "#fbf3e6", borderRadius: 10 }}>
              <div className="absolute" style={{ left: 11, top: 11, width: 30, height: 30, overflow: "hidden" }}>
                <svg aria-hidden="true" className="absolute" viewBox="0 0 7.5 3.75" style={{ left: 11.25, top: 22.5, width: 7.5, height: 3.75, overflow: "visible" }}><path d="M0 -1.125C-0.62132 -1.125 -1.125 -0.62132 -1.125 0C-1.125 0.62132 -0.62132 1.125 0 1.125L0 0L0 -1.125ZM7.5 1.125C8.12132 1.125 8.625 0.62132 8.625 0C8.625 -0.62132 8.12132 -1.125 7.5 -1.125L7.5 0L7.5 1.125ZM1.25 2.625C0.62868 2.625 0.125 3.12868 0.125 3.75C0.125 4.37132 0.62868 4.875 1.25 4.875L1.25 3.75L1.25 2.625ZM6.25 4.875C6.87132 4.875 7.375 4.37132 7.375 3.75C7.375 3.12868 6.87132 2.625 6.25 2.625L6.25 3.75L6.25 4.875ZM0 0L0 1.125L7.5 1.125L7.5 0L7.5 -1.125L0 -1.125L0 0ZM1.25 3.75L1.25 4.875L6.25 4.875L6.25 3.75L6.25 2.625L1.25 2.625L1.25 3.75Z" fill="#d16a42" /></svg>
                <svg aria-hidden="true" className="absolute" viewBox="0 0 15.09 16.25" style={{ left: 7.45, top: 3.75, width: 15.09, height: 16.25, overflow: "visible" }}><path d="M7.54689 0.000146634L7.53985 1.12521L7.55392 1.12512L7.54689 0.000146634ZM3.17189 13.6251L3.89209 12.7609C3.86916 12.7418 3.84548 12.7236 3.8211 12.7064L3.17189 13.6251ZM4.42189 16.2501L3.29689 16.2501C3.29689 16.8715 3.80056 17.3751 4.42189 17.3751L4.42189 16.2501ZM10.6719 16.2501L10.6719 17.3751C11.2932 17.3751 11.7969 16.8715 11.7969 16.2501L10.6719 16.2501ZM11.9219 13.6251L11.2727 12.7064C11.2483 12.7236 11.2246 12.7418 11.2017 12.7609L11.9219 13.6251ZM7.54689 0.000146634L7.55392 -1.12483C5.71822 -1.13631 3.92675 -0.561786 2.4401 0.515154L3.10009 1.42622L3.76008 2.33729C4.8589 1.54129 6.18303 1.11664 7.53985 1.12512L7.54689 0.000146634ZM3.10009 1.42622L2.4401 0.515154C0.95346 1.59209 -0.150798 3.11527 -0.71203 4.86311L0.359104 5.20705L1.43024 5.55099C1.84506 4.25912 2.66125 3.13329 3.76008 2.33729L3.10009 1.42622ZM0.359104 5.20705L-0.71203 4.86311C-1.27326 6.61095 -1.26219 8.49226 -0.680424 10.2334L0.386588 9.87684L1.4536 9.52031C1.0236 8.23341 1.01542 6.84287 1.43024 5.55099L0.359104 5.20705ZM0.386588 9.87684L-0.680424 10.2334C-0.0986584 11.9745 1.02345 13.4846 2.52267 14.5439L3.17189 13.6251L3.8211 12.7064C2.71299 11.9234 1.8836 10.8072 1.4536 9.52031L0.386588 9.87684ZM3.17189 13.6251L2.45168 14.4894C2.99869 14.9452 3.29689 15.5229 3.29689 16.1251L4.42189 16.1251L5.54689 16.1251C5.54689 14.7274 4.84508 13.5551 3.89209 12.7609L3.17189 13.6251ZM4.42189 16.1251L3.29689 16.1251L3.29689 16.2501L4.42189 16.2501L5.54689 16.2501L5.54689 16.1251L4.42189 16.1251ZM4.42189 16.2501L4.42189 17.3751L10.6719 17.3751L10.6719 16.2501L10.6719 15.1251L4.42189 15.1251L4.42189 16.2501ZM10.6719 16.2501L11.7969 16.2501L11.7969 16.1251L10.6719 16.1251L9.54688 16.1251L9.54688 16.2501L10.6719 16.2501ZM10.6719 16.1251L11.7969 16.1251C11.7969 15.5229 12.0951 14.9452 12.6421 14.4894L11.9219 13.6251L11.2017 12.7609C10.2487 13.5551 9.54688 14.7274 9.54688 16.1251L10.6719 16.1251ZM11.9219 13.6251L12.5711 14.5439C14.0703 13.4846 15.1924 11.9745 15.7742 10.2334L14.7072 9.87684L13.6402 9.52031C13.2102 10.8072 12.3808 11.9234 11.2727 12.7064L11.9219 13.6251ZM14.7072 9.87684L15.7742 10.2334C16.356 8.49226 16.367 6.61095 15.8058 4.86311L14.7347 5.20705L13.6635 5.55099C14.0784 6.84287 14.0702 8.23341 13.6402 9.52031L14.7072 9.87684ZM14.7347 5.20705L15.8058 4.86311C15.2446 3.11527 14.1403 1.59209 12.6537 0.515154L11.9937 1.42622L11.3337 2.33729C12.4325 3.13329 13.2487 4.25912 13.6635 5.55099L14.7347 5.20705ZM11.9937 1.42622L12.6537 0.515154C11.167 -0.561786 9.37555 -1.13631 7.53985 -1.12483L7.54689 0.000146634L7.55392 1.12512C8.91074 1.11664 10.2349 1.54129 11.3337 2.33729L11.9937 1.42622Z" fill="#d16a42" /></svg>
              </div>
            </div>
            <p className="absolute" style={{ left: 92, top: 22, width: 204, height: 32, fontFamily: "var(--font-instrument)", fontWeight: 700, fontSize: 26, lineHeight: "31.72px", color: "#ffffff", whiteSpace: "pre" }}>Creative Agency</p>
            <p className="absolute" style={{ left: 92, top: 58, width: 236, height: 54, fontFamily: "var(--font-inter)", fontWeight: 400, fontSize: 13, lineHeight: "18px", color: "#fff4ec", whiteSpace: "pre-wrap" }}>We craft brand identities and advertising campaigns in-house in Noida to help businesses stand out.</p>
            <p className="absolute" style={{ left: 92, top: 118, width: 94, height: 17, fontFamily: "var(--font-inter)", fontWeight: 700, fontSize: 14, lineHeight: "16.94px", color: "#ffffff", whiteSpace: "pre" }}>Learn more →</p>
            <div className="absolute" style={{ left: 92, top: 138, width: 94, height: 1.5, backgroundColor: "#fbf3e6" }} />
            <div className="absolute" style={{ left: 338, top: 30, width: 92, height: 84, transformOrigin: "0 0", transform: "matrix(0.99619, -0.08716, 0.08716, 0.99619, 0, 0)", backgroundColor: "#f7e08a", boxShadow: "0px 4px 6px 0px rgba(64,41,20,0.25)" }}>
              <p className="absolute" style={{ left: 8, top: 12, width: 76, height: 57, fontFamily: "var(--font-inter)", fontWeight: 700, fontSize: 12.5, lineHeight: "16px", color: "#3b3a6b", whiteSpace: "pre-wrap", textAlign: "center" }}>Made in Noida since 2008</p>
            </div>
          </Link>
        </div>
      </div>
      <div data-menu="part" className="absolute" style={{ left: 872, top: 146, width: 268, height: 800, ...at("blogs") }}>
        <div className="absolute" style={{ left: 6, top: 8, width: 236, height: 34, transformOrigin: "0 0", transform: "matrix(0.99966, 0.02618, -0.02618, 0.99966, 0, 0)", backgroundColor: "#2b2825", boxShadow: "0px 3px 6px 0px rgba(64,41,20,0.25)" }}>
          <p className="absolute" style={{ left: 16, top: 9, width: 206, height: 15, fontFamily: "var(--font-typewriter)", fontWeight: 700, fontSize: 13, lineHeight: "14.6px", color: "#fbf3e6", whiteSpace: "pre", letterSpacing: 2.6 }}>LATEST FROM THE BLOG</p>
        </div>
        {blogs.slice(0, BLOG_SLOTS.length).map((blog, i) => {
          const slot = BLOG_SLOTS[i];
          const big = i === 0;
          return (
            <Fragment key={blog.href + i}>
              <Link href={blog.href} onClick={onNavigate} data-blog={i} className="absolute transition-[translate,box-shadow] duration-300 hover:-translate-y-1" style={{ left: slot.left, top: slot.top, width: 252, height: big ? 100 : 94, transformOrigin: "0 0", transform: slot.transform, backgroundImage: "url(/images/website/menu/paper-45.webp)", backgroundSize: "cover", backgroundPosition: "center", backgroundBlendMode: "multiply", backgroundColor: big ? "#fffdf7" : "#f8f0df", boxShadow: "0px 4px 8px 0px rgba(64,41,20,0.2)" }}>
                <p className="absolute overflow-hidden text-ellipsis" style={{ left: 16, top: 18, width: 220, height: 13, fontFamily: "var(--font-typewriter)", fontWeight: 700, fontSize: 11, lineHeight: "12.35px", color: "#c23b22", whiteSpace: "pre", letterSpacing: 1.2, textTransform: "uppercase" }}>{blog.tag}</p>
                <p className="absolute line-clamp-2" style={{ left: 16, top: 36, width: 220, fontFamily: "var(--font-instrument)", fontWeight: 700, fontSize: big ? 19 : 16, lineHeight: big ? "24px" : "21px", color: "#2b2825" }}>{menuBlogTitle(blog.title)}</p>
              </Link>
              <div className="absolute" style={{ left: slot.left + 118, top: slot.top - 7, width: 16, height: 16 }}>
                <div className="absolute" style={{ left: 0, top: 0, width: 16, height: 16, backgroundColor: blog.pin, borderRadius: "50%", boxShadow: "0px 3px 3px 0px rgba(64,41,20,0.35)" }} />
                <div className="absolute" style={{ left: 4, top: 3, width: 5, height: 5, backgroundColor: "rgba(255,255,255,0.55)", borderRadius: "50%" }} />
              </div>
            </Fragment>
          );
        })}
      </div>
      <div data-menu="part" className="absolute" style={{ left: 1162, top: 140, width: 256, height: 800, ...at("letters") }}>
        <div className="absolute" style={{ left: 12, top: 6, width: 236, height: 160, transformOrigin: "0 0", transform: "matrix(0.99452, -0.10453, 0.10453, 0.99452, 0, 0)", backgroundColor: "#f3ead6", overflow: "hidden", boxShadow: "0px 5px 10px 0px rgba(64,41,20,0.22)" }}>
          <div className="absolute" style={{ left: -72, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: -54, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: -36, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: -18, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 0, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 18, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 36, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 54, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 72, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 90, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 108, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 126, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 144, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 162, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 180, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 198, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 216, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 234, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 252, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 270, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 288, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 306, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 324, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 342, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 360, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 378, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 396, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 414, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 432, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 450, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 468, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 486, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 504, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 522, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: -72, top: 156, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: -54, top: 156, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: -36, top: 156, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: -18, top: 156, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 0, top: 156, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 18, top: 156, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 36, top: 156, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 54, top: 156, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 72, top: 156, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 90, top: 156, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 108, top: 156, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 126, top: 156, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 144, top: 156, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 162, top: 156, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 180, top: 156, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 198, top: 156, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 216, top: 156, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 234, top: 156, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 252, top: 156, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 270, top: 156, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 288, top: 156, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 306, top: 156, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 324, top: 156, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 342, top: 156, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 360, top: 156, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 378, top: 156, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 396, top: 156, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 414, top: 156, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 432, top: 156, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 450, top: 156, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 468, top: 156, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 486, top: 156, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 504, top: 156, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 522, top: 156, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 0, top: 4, width: 236, height: 80, overflow: "hidden" }}>
            <svg aria-hidden="true" className="absolute" viewBox="0 0 232 70" style={{ left: 2, top: 2, width: 232, height: 70, overflow: "visible" }}><path d="M116 70L115.483 70.8562L116 71.168L116.517 70.8562L116 70ZM0 0L-0.516665 0.856188L115.483 70.8562L116 70L116.517 69.1438L0.516665 -0.856188L0 0ZM116 70L116.517 70.8562L232.517 0.856188L232 0L231.483 -0.856188L115.483 69.1438L116 70Z" fill="#d8c7a4" /></svg>
          </div>
        </div>
        <LetterPad className="absolute" style={{ left: 0, top: 60, width: 248, height: 546, backgroundColor: "#fffdf6", boxShadow: "0px 8px 16px 0px rgba(64,41,20,0.25)" }}>
          <div className="absolute" style={{ left: 30, top: 40, width: 198, height: 104 }}>
            <p className="absolute" style={{ left: 0, top: 0, width: 185, height: 13, fontFamily: "var(--font-typewriter)", fontWeight: 700, fontSize: 11.5, lineHeight: "12.92px", color: "#2b2825", whiteSpace: "pre", letterSpacing: 2 }}>LETTERS TO THE EDITOR</p>
            <p className="absolute" style={{ left: 0, top: 21, width: 198, height: 69, fontFamily: "var(--font-serif-roman)", fontWeight: 400, fontSize: 19, lineHeight: "23px", color: "#3d3026", whiteSpace: "pre-wrap", fontStyle: "italic" }}>{"Tell us what you're making. We write back within a working day."}</p>
          </div>
          <div className="absolute" style={{ left: 30, top: 144, width: 198, height: 64 }}>
            <p className="absolute" style={{ left: 0, top: 10, width: 30, height: 12, fontFamily: "var(--font-typewriter)", fontWeight: 700, fontSize: 10.5, lineHeight: "11.79px", color: "#67625e", whiteSpace: "pre", letterSpacing: 1.6 }}>NAME</p>
            <div className="absolute" style={{ left: 0, top: 24, width: 198, height: 40 }}>
              <div className="absolute" style={{ left: 0, top: 34, width: 198, height: 1.2, backgroundColor: "#8fb3d9" }} />
              <PadField name="name" placeholder="Your name" multiline={false} style={{ fontFamily: "var(--font-inter)", fontWeight: 500, fontSize: 14, color: "#a39a90" }} />
            </div>
          </div>
          <div className="absolute" style={{ left: 30, top: 208, width: 198, height: 64 }}>
            <p className="absolute" style={{ left: 0, top: 10, width: 38, height: 12, fontFamily: "var(--font-typewriter)", fontWeight: 700, fontSize: 10.5, lineHeight: "11.79px", color: "#67625e", whiteSpace: "pre", letterSpacing: 1.6 }}>PHONE</p>
            <div className="absolute" style={{ left: 0, top: 24, width: 198, height: 40 }}>
              <div className="absolute" style={{ left: 0, top: 34, width: 198, height: 1.2, backgroundColor: "#8fb3d9" }} />
              <PadField name="phone" placeholder="+91" multiline={false} style={{ fontFamily: "var(--font-inter)", fontWeight: 500, fontSize: 14, color: "#a39a90" }} />
            </div>
          </div>
          <div className="absolute" style={{ left: 30, top: 272, width: 198, height: 64 }}>
            <p className="absolute" style={{ left: 0, top: 10, width: 38, height: 12, fontFamily: "var(--font-typewriter)", fontWeight: 700, fontSize: 10.5, lineHeight: "11.79px", color: "#67625e", whiteSpace: "pre", letterSpacing: 1.6 }}>EMAIL</p>
            <div className="absolute" style={{ left: 0, top: 24, width: 198, height: 40 }}>
              <div className="absolute" style={{ left: 0, top: 34, width: 198, height: 1.2, backgroundColor: "#8fb3d9" }} />
              <PadField name="email" placeholder="you@company.com" multiline={false} style={{ fontFamily: "var(--font-inter)", fontWeight: 500, fontSize: 14, color: "#a39a90" }} />
            </div>
          </div>
          <div className="absolute" style={{ left: 30, top: 336, width: 198, height: 120 }}>
            <p className="absolute" style={{ left: 0, top: 10, width: 54, height: 12, fontFamily: "var(--font-typewriter)", fontWeight: 700, fontSize: 10.5, lineHeight: "11.79px", color: "#67625e", whiteSpace: "pre", letterSpacing: 1.6 }}>MESSAGE</p>
            <div className="absolute" style={{ left: 0, top: 24, width: 198, height: 96 }}>
              <div className="absolute" style={{ left: 0, top: 34, width: 198, height: 1.2, backgroundColor: "#8fb3d9" }} />
              <div className="absolute" style={{ left: 0, top: 64, width: 198, height: 1.2, backgroundColor: "#8fb3d9" }} />
              <div className="absolute" style={{ left: 0, top: 94, width: 198, height: 1.2, backgroundColor: "#8fb3d9" }} />
              <PadField name="message" placeholder="A few lines about your idea" multiline={true} style={{ fontFamily: "var(--font-inter)", fontWeight: 500, fontSize: 14, color: "#a39a90" }} />
            </div>
          </div>
          <div className="absolute" style={{ left: 30, top: 456, width: 10, height: 18 }} />
          <PadSubmit className="absolute" style={{ left: 30, top: 474, width: 198, height: 48, backgroundImage: "linear-gradient(92.78deg, #d16a42 -8.95%, #d16a42 38.68%, #b95534 38.97%, #b95534 86.32%)", borderRadius: 24, boxShadow: "0px 6px 10px 0px rgba(64,41,20,0.25)" }}>
            <p className="absolute" style={{ left: 55, top: 15, width: 68, height: 18, fontFamily: "var(--font-inter)", fontWeight: 700, fontSize: 15, lineHeight: "18.15px", color: "#ffffff", whiteSpace: "pre" }}>Send it in</p>
            <div className="absolute" style={{ left: 131, top: 15, width: 18, height: 18, overflow: "hidden" }}>
              <svg aria-hidden="true" className="absolute" viewBox="0 0 15 15" style={{ left: 1.5, top: 1.5, width: 15, height: 15, overflow: "visible" }}><path d="M15 0L15.7079 0.247763C15.8031 -0.0241774 15.7341 -0.326602 15.5303 -0.53033C15.3266 -0.734058 15.0242 -0.803073 14.7522 -0.707894L15 0ZM9.75 15L9.06464 15.3046C9.18954 15.5856 9.47331 15.7619 9.78057 15.7494C10.0878 15.7368 10.3563 15.538 10.4579 15.2478L9.75 15ZM0 5.25L-0.247763 4.54211C-0.538013 4.64369 -0.736841 4.91217 -0.749377 5.21943C-0.761912 5.52669 -0.585614 5.81047 -0.304604 5.93536L0 5.25ZM15 0L14.4697 -0.53033L6.21967 7.71967L6.75 8.25L7.28033 8.78033L15.5303 0.53033L15 0ZM15 0L14.2921 -0.247763L9.04211 14.7522L9.75 15L10.4579 15.2478L15.7079 0.247763L15 0ZM9.75 15L10.4354 14.6954L7.43536 7.9454L6.75 8.25L6.06464 8.5546L9.06464 15.3046L9.75 15ZM6.75 8.25L7.0546 7.56464L0.304604 4.56464L0 5.25L-0.304604 5.93536L6.4454 8.93536L6.75 8.25ZM0 5.25L0.247763 5.95789L15.2478 0.707894L15 0L14.7522 -0.707894L-0.247763 4.54211L0 5.25Z" fill="#ffffff" /></svg>
            </div>
          </PadSubmit>
          <div className="absolute" style={{ left: 20, top: 0, width: 1.5, height: 546, backgroundColor: "#e58a80" }} />
          <div className="absolute" style={{ left: 24, top: -12, width: 12, height: 26 }}>
            <div className="absolute" style={{ left: 2, top: 16, width: 8, height: 8, backgroundColor: "#c9a472", borderRadius: "50%" }} />
            <div className="absolute" style={{ left: 3, top: 0, width: 6, height: 20, borderRadius: 3, boxSizing: "border-box", border: "2px solid #6b6b6b" }} />
          </div>
          <div className="absolute" style={{ left: 48, top: -12, width: 12, height: 26 }}>
            <div className="absolute" style={{ left: 2, top: 16, width: 8, height: 8, backgroundColor: "#c9a472", borderRadius: "50%" }} />
            <div className="absolute" style={{ left: 3, top: 0, width: 6, height: 20, borderRadius: 3, boxSizing: "border-box", border: "2px solid #6b6b6b" }} />
          </div>
          <div className="absolute" style={{ left: 72, top: -12, width: 12, height: 26 }}>
            <div className="absolute" style={{ left: 2, top: 16, width: 8, height: 8, backgroundColor: "#c9a472", borderRadius: "50%" }} />
            <div className="absolute" style={{ left: 3, top: 0, width: 6, height: 20, borderRadius: 3, boxSizing: "border-box", border: "2px solid #6b6b6b" }} />
          </div>
          <div className="absolute" style={{ left: 96, top: -12, width: 12, height: 26 }}>
            <div className="absolute" style={{ left: 2, top: 16, width: 8, height: 8, backgroundColor: "#c9a472", borderRadius: "50%" }} />
            <div className="absolute" style={{ left: 3, top: 0, width: 6, height: 20, borderRadius: 3, boxSizing: "border-box", border: "2px solid #6b6b6b" }} />
          </div>
          <div className="absolute" style={{ left: 120, top: -12, width: 12, height: 26 }}>
            <div className="absolute" style={{ left: 2, top: 16, width: 8, height: 8, backgroundColor: "#c9a472", borderRadius: "50%" }} />
            <div className="absolute" style={{ left: 3, top: 0, width: 6, height: 20, borderRadius: 3, boxSizing: "border-box", border: "2px solid #6b6b6b" }} />
          </div>
          <div className="absolute" style={{ left: 144, top: -12, width: 12, height: 26 }}>
            <div className="absolute" style={{ left: 2, top: 16, width: 8, height: 8, backgroundColor: "#c9a472", borderRadius: "50%" }} />
            <div className="absolute" style={{ left: 3, top: 0, width: 6, height: 20, borderRadius: 3, boxSizing: "border-box", border: "2px solid #6b6b6b" }} />
          </div>
          <div className="absolute" style={{ left: 168, top: -12, width: 12, height: 26 }}>
            <div className="absolute" style={{ left: 2, top: 16, width: 8, height: 8, backgroundColor: "#c9a472", borderRadius: "50%" }} />
            <div className="absolute" style={{ left: 3, top: 0, width: 6, height: 20, borderRadius: 3, boxSizing: "border-box", border: "2px solid #6b6b6b" }} />
          </div>
          <div className="absolute" style={{ left: 192, top: -12, width: 12, height: 26 }}>
            <div className="absolute" style={{ left: 2, top: 16, width: 8, height: 8, backgroundColor: "#c9a472", borderRadius: "50%" }} />
            <div className="absolute" style={{ left: 3, top: 0, width: 6, height: 20, borderRadius: 3, boxSizing: "border-box", border: "2px solid #6b6b6b" }} />
          </div>
          <div className="absolute" style={{ left: 216, top: -12, width: 12, height: 26 }}>
            <div className="absolute" style={{ left: 2, top: 16, width: 8, height: 8, backgroundColor: "#c9a472", borderRadius: "50%" }} />
            <div className="absolute" style={{ left: 3, top: 0, width: 6, height: 20, borderRadius: 3, boxSizing: "border-box", border: "2px solid #6b6b6b" }} />
          </div>
        </LetterPad>
        <div className="absolute" style={{ left: 196, top: -6, width: 58, height: 68, transformOrigin: "0 0", transform: "matrix(0.99027, 0.13917, -0.13917, 0.99027, 0, 0)", backgroundColor: "#fbf3e6", boxSizing: "border-box", border: "3px dashed #c9a472", boxShadow: "0px 3px 5px 0px rgba(64,41,20,0.25)" }}>
          <div className="absolute" style={{ left: 6, top: 6, width: 46, height: 56, backgroundColor: "#1f7a3d" }}>
            <p className="absolute" style={{ left: 6, top: 8, width: 35, height: 18, fontFamily: "var(--font-instrument)", fontWeight: 700, fontSize: 15, lineHeight: "18.3px", color: "#fbf3e6", whiteSpace: "pre" }}>CTM</p>
            <p className="absolute" style={{ left: 10, top: 28, width: 27, height: 10, fontFamily: "var(--font-typewriter)", fontWeight: 700, fontSize: 9, lineHeight: "10.11px", color: "#f7e08a", whiteSpace: "pre", letterSpacing: 1.5 }}>POST</p>
            <p className="absolute" style={{ left: 9, top: 41, width: 28, height: 9, fontFamily: "var(--font-typewriter)", fontWeight: 400, fontSize: 8, lineHeight: "8.98px", color: "#fbf3e6", whiteSpace: "pre", letterSpacing: 1 }}>NOIDA</p>
          </div>
        </div>
      </div>
      <div data-menu="part" data-ticket className="absolute" style={{ left: 168, top: 962, width: 1080, height: 66, transformOrigin: "0 0", transform: "matrix(0.99996, -0.00873, 0.00873, 0.99996, 0, 0)", backgroundImage: "url(/images/website/menu/paper-50.webp)", backgroundSize: "cover", backgroundPosition: "center", backgroundBlendMode: "multiply", backgroundColor: "#fbf3e6", borderRadius: 4, boxShadow: "0px 6px 12px 0px rgba(64,41,20,0.22)", ...at("ticket") }}>
        <div className="absolute" style={{ left: -12, top: 21, width: 24, height: 24, backgroundColor: "#d5b68a", borderRadius: "50%" }} />
        <div className="absolute" style={{ left: "calc(var(--ticket-end, 1080px) - 12px)", top: 21, width: 24, height: 24, backgroundColor: "#d5b68a", borderRadius: "50%" }} />
        <p className="absolute" style={{ left: 44, top: 25, width: 36, height: 13, fontFamily: "var(--font-typewriter)", fontWeight: 700, fontSize: 12, lineHeight: "13.48px", color: "#c23b22", whiteSpace: "pre", letterSpacing: 2.4 }}>CALL</p>
        <a href="tel:+917290002168" className="absolute transition-colors hover:text-[#d16a42]" style={{ left: 94, top: 21, width: 144, height: 22, fontFamily: "var(--font-instrument)", fontWeight: 700, fontSize: 18, lineHeight: "21.96px", color: "#2b2825", whiteSpace: "pre" }}>+91 72900 02168</a>
        <span aria-hidden="true" className="absolute" style={{ left: 299.25, top: 8, width: 1.5, height: 50, backgroundImage: "repeating-linear-gradient(180deg, #b38f5c 0 2px, transparent 2px 6px)" }} />
        <p className="absolute" style={{ left: 330, top: 25, width: 36, height: 13, fontFamily: "var(--font-typewriter)", fontWeight: 700, fontSize: 12, lineHeight: "13.48px", color: "#c23b22", whiteSpace: "pre", letterSpacing: 2.4 }}>CHAT</p>
        <a href="https://wa.me/917290002168" target="_blank" rel="noopener noreferrer" className="absolute transition-colors hover:text-[#d16a42]" style={{ left: 380, top: 21, width: 116, height: 22, fontFamily: "var(--font-instrument)", fontWeight: 700, fontSize: 18, lineHeight: "21.96px", color: "#2b2825", whiteSpace: "pre" }}>WhatsApp us</a>
        <span aria-hidden="true" className="absolute" style={{ left: 559.25, top: 8, width: 1.5, height: 50, backgroundImage: "repeating-linear-gradient(180deg, #b38f5c 0 2px, transparent 2px 6px)" }} />
        <p className="absolute" style={{ left: 591, top: 26, width: 458, height: 13, fontFamily: "var(--font-typewriter)", fontWeight: 700, fontSize: 11.5, lineHeight: "12.92px", color: "#4a433d", whiteSpace: "pre", letterSpacing: 1.6 }}>CREATIVE THINKS MEDIA · SECTOR 142, NOIDA · SINCE 2008</p>
      </div>
      <div data-menu="prop" className="absolute" style={{ left: 24, top: 900, width: 130, height: 117, transformOrigin: "0 0", transform: "matrix(0.99027, 0.13917, -0.13917, 0.99027, 0, 0)", backgroundImage: "url(/images/website/menu/prop-mug.webp)", backgroundSize: "contain", backgroundPosition: "center", backgroundRepeat: "no-repeat", ...at("mug") }} />
      <div data-menu="prop" className="absolute" style={{ left: 930, top: 800, width: 170, height: 72, transformOrigin: "0 0", transform: "matrix(0.98481, -0.17365, 0.17365, 0.98481, 0, 0)", backgroundImage: "url(/images/website/menu/prop-glasses.webp)", backgroundSize: "contain", backgroundPosition: "center", backgroundRepeat: "no-repeat", ...at("glasses") }} />
      <div data-menu="prop" className="absolute" style={{ left: 1190, top: 790, width: 230, height: 44, transformOrigin: "0 0", transform: "matrix(0.91355, 0.40674, -0.40674, 0.91355, 0, 0)", backgroundImage: "url(/images/website/menu/prop-pencil.webp)", backgroundSize: "contain", backgroundPosition: "center", backgroundRepeat: "no-repeat", ...at("pencil") }} />
      {/* hovering a blog card opens its preview paper */}
      <MenuBlogPreview onNavigate={onNavigate} blogs={blogs} frame={size} />
    </div>
  );
}
