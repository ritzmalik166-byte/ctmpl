"use client";

import { useId, useRef, type CSSProperties, type ReactNode } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { afterIntro } from "@/lib/helpers/afterIntro";
import base from "@/public/images/website/services/web-design-development/dev/base.webp";
import head from "@/public/images/website/services/web-design-development/dev/head.webp";
import browL from "@/public/images/website/services/web-design-development/dev/brow-l.webp";
import browR from "@/public/images/website/services/web-design-development/dev/brow-r.webp";
import eyeLBall from "@/public/images/website/services/web-design-development/dev/eye-l-ball.webp";
import eyeLIris from "@/public/images/website/services/web-design-development/dev/eye-l-iris.webp";
import eyeRBall from "@/public/images/website/services/web-design-development/dev/eye-r-ball.webp";
import eyeRIris from "@/public/images/website/services/web-design-development/dev/eye-r-iris.webp";
import fingerF1 from "@/public/images/website/services/web-design-development/dev/finger-f1.webp";
import fingerF2 from "@/public/images/website/services/web-design-development/dev/finger-f2.webp";
import fingerF3 from "@/public/images/website/services/web-design-development/dev/finger-f3.webp";
import fingerB1 from "@/public/images/website/services/web-design-development/dev/finger-b1.webp";
import fingerB2 from "@/public/images/website/services/web-design-development/dev/finger-b2.webp";
import rmwDesktop from "@/public/images/website/services/web-design-development/dev/rmw-desktop.webp";
import rmwMobile from "@/public/images/website/services/web-design-development/dev/rmw-mobile.webp";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/*
 * The developer at his desk ("Website design and development.png", 1402 × 1122),
 * cut into layers in public/images/website/services/web-design-development/dev:
 * the desk with the head lifted off and the monitor's canvas, code panel and
 * phone screen wiped blank; the head; feathered patches of the eyebrows and the
 * five fingertips on the keys; each eye's ball and iris. Everything sits on a
 * 1402 × 1122 stage in the picture's own pixels, scaled to the box with
 * container units, so the layers and the screens line up at every width.
 * The screens are HTML laid out flat and projected onto the picture's
 * screens with a perspective matrix (they lean, the phone a lot).
 */
const STAGE = { w: 1402, h: 1122 };
type Pt = readonly [number, number];
type Box = { x: number; y: number; w: number; h: number };

/** A layer image placed at its spot on the stage. */
const IMG = {
  head: { x: 201, y: 51, w: 327, h: 360 },
  browL: { x: 318, y: 196, w: 110, h: 80 },
  browR: { x: 426, y: 194, w: 68, h: 50 },
} satisfies Record<string, Box>;

/** The head tips on the neck, just above the collar. */
const NECK = "390 410";

/**
 * The fingertips: each patch slides along its finger (dx, dy) to press a key.
 * f = his right hand (in front), b = his left hand (behind).
 */
const FINGERS = [
  { key: "f1", src: fingerF1.src, x: 734, y: 826, w: 55, h: 53, dx: 0.743, dy: 0.669 },
  { key: "f2", src: fingerF2.src, x: 716, y: 839, w: 59, h: 49, dx: 0.814, dy: 0.581 },
  { key: "f3", src: fingerF3.src, x: 688, y: 850, w: 63, h: 41, dx: 0.9, dy: 0.437 },
  { key: "b1", src: fingerB1.src, x: 771, y: 805, w: 47, h: 59, dx: 0.57, dy: 0.821 },
  { key: "b2", src: fingerB2.src, x: 800, y: 796, w: 39, h: 65, dx: 0.354, dy: 0.935 },
] as const;

/** Each eye: its opening (inside the lashes), ball and iris images, and the lower lid line. */
const EYES = {
  l: {
    open: [
      [357, 271], [360, 268], [365, 265], [370, 262], [375, 260], [380, 258], [385, 256.5], [390, 255.5], [395, 255.5], [400, 257],
      [403, 260], [404.5, 265], [403, 268], [400, 273], [396, 275], [390, 276.5], [380, 277], [370, 276], [365, 274.5], [360, 273],
    ],
    ball: { src: eyeLBall.src, x: 354, y: 253, w: 55, h: 28 },
    iris: { src: eyeLIris.src, x: 380, y: 252, w: 24, h: 28 },
    lid: "M350 228 L410 228 L405 265 L403 268 L400 273 L396 275 L390 276.5 L380 277 L370 276 L365 274.5 L360 273 L355 271 Z",
    lash: "M405 265 L403 268 L400 273 L396 275 L390 276.5 L380 277 L370 276 L365 274.5 L360 273 L355 271",
    lift: 24,
  },
  r: {
    open: [
      [444.5, 255], [447, 250], [450, 247], [455, 244.5], [460, 243.5], [465, 243.5], [470, 245], [473, 248], [474.5, 251], [472, 256],
      [468, 260], [463, 262], [456, 262], [450, 260], [446, 257],
    ],
    ball: { src: eyeRBall.src, x: 442, y: 241, w: 37, h: 25 },
    iris: { src: eyeRIris.src, x: 452, y: 239, w: 22, h: 27 },
    lid: "M440 220 L480 220 L476 251 L472 256 L468 260 L463 262 L456 262 L450 260 L446 257 L442 255 Z",
    lash: "M476 251 L472 256 L468 260 L463 262 L456 262 L450 260 L446 257 L442 255",
    lift: 22,
  },
} as const;

/* ------------------------------------------------------------------ */
/* the screens: flat layouts projected onto the picture's screens      */
/* ------------------------------------------------------------------ */

/**
 * CSS matrix3d taking a flat w × h box onto a quad [top-left, top-right,
 * bottom-right, bottom-left] (Heckbert's square-to-quad, scaled to the box).
 */
function quadMatrix(w: number, h: number, q: readonly [Pt, Pt, Pt, Pt]) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  const det = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / det;
  const k = (dx1 * dy3 - dx3 * dy1) / det;
  const a = x1 - x0 + g * x1, b = x3 - x0 + k * x3;
  const d = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
  const n = (v: number) => Math.round(v * 1e7) / 1e7;
  return `matrix3d(${[a / w, d / w, 0, g / w, b / h, e / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].map(n).join(",")})`;
}

const CANVAS = { w: 560, h: 780, quad: [[871, 300], [1152, 300], [1117, 696], [831, 670]] as const };
const CODE = { w: 300, h: 520, quad: [[1158, 346], [1305, 333], [1293, 593], [1138, 586]] as const };
const PHONE = { w: 226, h: 540, quad: [[1188, 640], [1301, 642], [1245, 919], [1131, 902]] as const };

/** Colours for the drawn parts (sampled from the creative). */
const C = {
  bubble: "#fffaf1",
  navy: "#30435c",
  lid: "#e3905a",
  crease: "#c9763f",
  lash: "#2a140b",
};

/* the real site (ritzmediaworld.com, captured at 1280 and 390 px wide) */
const SITE = {
  /** desktop capture: 1280 × 6000 page px, saved at half size */
  desk: { src: rmwDesktop.src, pageW: 1280, pageH: 6000 },
  /** mobile capture: 390 × 5600 page px */
  mobile: { src: rmwMobile.src, pageW: 390, pageH: 5600, header: 70 },
  bg: "#fef1e1",
};
const K = CANVAS.w / SITE.desk.pageW;
const DESK_H = SITE.desk.pageH * K;

/**
 * The page builds in these blocks (page px of the desktop capture). r0 is the
 * site header, which stays put while the preview scrolls.
 */
const BLOCKS = [
  { id: "r0", x: 0, y: 0, w: 1280, h: 100 },
  { id: "r1", x: 0, y: 100, w: 700, h: 620 },
  { id: "r2", x: 700, y: 100, w: 580, h: 620 },
  { id: "r3", x: 0, y: 720, w: 1280, h: 160 },
  { id: "r4", x: 0, y: 880, w: 720, h: 580 },
  { id: "r5", x: 720, y: 880, w: 560, h: 580 },
  { id: "r6", x: 0, y: 1460, w: 1280, h: 4540 },
] as const;

function Block({ b }: { b: (typeof BLOCKS)[number] }) {
  return (
    <div
      data-piece={b.id}
      style={{
        position: "absolute",
        left: b.x * K,
        top: b.y * K,
        width: b.w * K,
        height: b.h * K,
        backgroundImage: `url(${SITE.desk.src})`,
        backgroundSize: `${CANVAS.w}px ${DESK_H}px`,
        backgroundPosition: `${-b.x * K}px ${-b.y * K}px`,
        backgroundRepeat: "no-repeat",
      }}
    >
      {/* the dev-tools outline that flashes round a block as it lands */}
      <div data-flash style={{ position: "absolute", inset: 0, border: "2px solid #3d8bfd", background: "rgb(61 139 253 / 0.08)", opacity: 0 }} />
    </div>
  );
}

/** The desktop canvas: a live preview of the site, block by block, scrolling under its header. */
function CanvasPage() {
  const [header, ...rest] = BLOCKS;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: 6, background: SITE.bg, boxShadow: "inset 0 0 0 1px rgb(74 52 32 / 0.12)" }}>
      <div data-canvas-scroll style={{ position: "absolute", left: 0, top: 0, width: CANVAS.w, height: DESK_H }}>
        {rest.map((b) => (
          <Block key={b.id} b={b} />
        ))}
      </div>
      <Block b={header} />
    </div>
  );
}

/**
 * The code panel: the page's real source, typed a character at a time, with
 * syntax colours, line numbers and the current line lit. `piece` is the block
 * of the page a line builds when it is finished.
 */
const SOURCE: { code: string; piece?: string }[] = [
  { code: 'import { Header, Truck } from "@/ui";' },
  { code: 'import { brands, services } from "@/data";' },
  { code: "" },
  { code: "export default function Home() {" },
  { code: "  return (" },
  { code: '    <main className="bg-cream">' },
  { code: '      <Header cta="Contact us" />', piece: "r0" },
  { code: '      <section className="hero">' },
  { code: "        <Tag>On the road since 2008</Tag>" },
  { code: '        <h1 className="display">' },
  { code: "          Creative <Hindi>{oke}</Hindi>" },
  { code: "          <em>Please.</em>" },
  { code: "        </h1>" },
  { code: '        <Button href="/contact" />', piece: "r1" },
  { code: "        <Truck cargo={services} />", piece: "r2" },
  { code: "      </section>" },
  { code: "      <Ticker items={promises} />", piece: "r3" },
  { code: "      <About since={2008} city=\"Noida\">" },
  { code: "        Creative Agency." },
  { code: "      </About>", piece: "r4" },
  { code: "      <TripLog years={18} crew={100} />", piece: "r5" },
  { code: "      <Clients logos={brands} />", piece: "r6" },
  { code: "    </main>" },
  { code: "  );" },
  { code: "}" },
];
const ED = { top: 30, row: 17.4, gutter: 30, font: 11 };
const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
const SYN = { text: "#e6dccb", tag: "#ef8a62", attr: "#f2c46d", str: "#a9c47b", key: "#d39ad8", expr: "#f0a868", punct: "#9ea0ad" };

/** A small JSX highlighter: strings, {expressions}, tags, keywords, attributes, punctuation. */
function tokens(line: string): [string, string][] {
  const out: [string, string][] = [];
  const re = /("[^"]*")|(\{[^}]*\})|(<\/?)([A-Za-z][\w.]*)|(\/?>)|\b(import|from|export|default|function|return)\b|([A-Za-z]+)(?==)|([=();,])/g;
  let last = 0;
  for (let m = re.exec(line); m; m = re.exec(line)) {
    if (m.index > last) out.push([SYN.text, line.slice(last, m.index)]);
    if (m[1]) out.push([SYN.str, m[1]]);
    else if (m[2]) out.push([SYN.expr, m[2]]);
    else if (m[3]) out.push([SYN.punct, m[3]], [SYN.tag, m[4]]);
    else if (m[5]) out.push([SYN.punct, m[5]]);
    else if (m[6]) out.push([SYN.key, m[6]]);
    else if (m[7]) out.push([SYN.attr, m[7]]);
    else if (m[8]) out.push([SYN.punct, m[8]]);
    last = re.lastIndex;
  }
  if (last < line.length) out.push([SYN.text, line.slice(last)]);
  return out;
}

function CodePanel() {
  const mono = { fontFamily: MONO, fontSize: ED.font, lineHeight: `${ED.row}px` };
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: 8 }}>
      {/* the file tab */}
      <div style={{ position: "absolute", left: 8, top: 6, height: 18, padding: "0 10px", borderRadius: 4, background: "rgb(255 255 255 / 0.07)", color: "#cfc6b6", ...mono, fontSize: 10, lineHeight: "18px" }}>
        page.tsx
      </div>
      <div data-curline style={{ position: "absolute", left: 0, right: 0, top: ED.top, height: ED.row, background: "rgb(255 255 255 / 0.06)", opacity: 0 }} />
      {SOURCE.map((l, i) => {
        const indent = l.code.length - l.code.trimStart().length;
        return (
          <div key={i} data-row={i} style={{ position: "absolute", left: 0, top: ED.top + i * ED.row, height: ED.row, whiteSpace: "pre", ...mono }}>
            <span data-num style={{ position: "absolute", left: 0, width: ED.gutter - 8, textAlign: "right", color: "#6c6e7a", fontSize: ED.font - 1.5 }}>
              {i + 1}
            </span>
            <span data-code data-len={l.code.length} data-indent={indent} style={{ position: "absolute", left: ED.gutter, display: "inline-block" }}>
              {tokens(l.code).map(([color, text], j) => (
                <span key={j} style={{ color }}>
                  {text}
                </span>
              ))}
            </span>
          </div>
        );
      })}
      <div data-caret style={{ position: "absolute", left: 0, top: 0, width: 1.6, height: ED.row - 3, background: "#f4ead9", opacity: 0 }} />
    </div>
  );
}

/** The phone: the real mobile site under an iPhone status bar and the site's sticky header. */
const MK = PHONE.w / SITE.mobile.pageW;
const STATUS = 30;
const M_HEAD = SITE.mobile.header * MK;
const M_H = SITE.mobile.pageH * MK;
const PHONE_VIEW = PHONE.h - STATUS - M_HEAD;
const PHONE_MAX = M_H - M_HEAD - PHONE_VIEW;
function PhonePage() {
  const shot = (y: number): CSSProperties => ({
    backgroundImage: `url(${SITE.mobile.src})`,
    backgroundSize: `${PHONE.w}px ${M_H}px`,
    backgroundPosition: `0 ${-y}px`,
    backgroundRepeat: "no-repeat",
  });
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: 24, background: SITE.bg }}>
      {/* status bar */}
      <div style={{ position: "absolute", left: 0, top: 0, width: PHONE.w, height: STATUS, background: SITE.bg }}>
        <span style={{ position: "absolute", left: 24, top: 9, fontFamily: "var(--font-inter), system-ui, sans-serif", fontSize: 11, fontWeight: 700, color: "#1d1b22", lineHeight: "12px" }}>9:41</span>
        <div style={{ position: "absolute", right: 22, top: 10, display: "flex", alignItems: "flex-end", gap: 1.5 }}>
          {[4, 6, 8, 10].map((h) => (
            <span key={h} style={{ width: 2.5, height: h, borderRadius: 1, background: "#1d1b22" }} />
          ))}
          <span style={{ marginLeft: 4, width: 18, height: 9, borderRadius: 2.5, border: "1.2px solid #1d1b22", padding: 1, display: "flex" }}>
            <span style={{ width: "75%", background: "#1d1b22", borderRadius: 1 }} />
          </span>
        </div>
      </div>
      {/* the page, scrolling under the header */}
      <div style={{ position: "absolute", left: 0, right: 0, top: STATUS + M_HEAD, bottom: 0, overflow: "hidden" }}>
        <div data-refresh style={{ position: "absolute", left: PHONE.w / 2 - 9, top: 10, width: 18, height: 18, borderRadius: "50%", border: "2.5px solid rgb(29 27 34 / 0.18)", borderTopColor: "#1d1b22", opacity: 0 }} />
        <div data-phone-scroll style={{ position: "absolute", left: 0, top: 0, width: PHONE.w, height: M_H - M_HEAD, ...shot(M_HEAD) }} />
        <div data-phone-bar style={{ position: "absolute", right: 3, top: 4, width: 3, height: 46, borderRadius: 2, background: "rgb(29 27 34 / 0.4)", opacity: 0 }} />
      </div>
      {/* the site's sticky header */}
      <div style={{ position: "absolute", left: 0, top: STATUS, width: PHONE.w, height: M_HEAD, ...shot(0) }} />
      {/* the notch, over everything */}
      <div style={{ position: "absolute", left: 68, top: -2, width: 92, height: 22, borderRadius: "0 0 14px 14px", background: "#2b2a30" }} />
    </div>
  );
}

function Screen({ spec, children, ...data }: { spec: { w: number; h: number; quad: readonly [Pt, Pt, Pt, Pt] }; children: ReactNode; [k: `data-${string}`]: string }) {
  return (
    <div
      {...data}
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: spec.w,
        height: spec.h,
        transformOrigin: "0 0",
        transform: quadMatrix(spec.w, spec.h, spec.quad),
      }}
    >
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* thought bubbles                                                     */
/* ------------------------------------------------------------------ */

/** What he thinks while he works; the last one is the hover greeting. */
const THOUGHTS: [string, string][] = [
  ["Mobile first…", "then desktop."],
  ["Same site, every", "screen. Nice."],
  ["Need a site", "like this one?"],
];
const BUBBLE = { cx: 128, cy: 40, trail: [[232, 132, 13], [250, 160, 9], [262, 182, 6]] as const };

function Bubble({ lines, index, shadow }: { lines: [string, string]; index: number; shadow: string }) {
  const { cx, cy } = BUBBLE;
  const puffs = [
    [-118, -24, 36],
    [-60, -40, 42],
    [10, -44, 44],
    [80, -38, 40],
    [124, -18, 34],
    [-124, 20, 34],
    [-66, 42, 38],
    [4, 48, 42],
    [72, 44, 38],
    [122, 20, 34],
  ];
  return (
    <g data-bubble={index} filter={shadow} style={{ visibility: "hidden" }}>
      {BUBBLE.trail.map(([x, y, r], i) => (
        <circle key={i} data-dot cx={x} cy={y} r={r} fill={C.bubble} />
      ))}
      <g data-cloud>
        <rect x={cx - 150} y={cy - 50} width={300} height={100} rx={50} fill={C.bubble} />
        {puffs.map(([x, y, r], i) => (
          <circle key={i} cx={cx + x} cy={cy + y} r={r} fill={C.bubble} />
        ))}
        <text textAnchor="middle" fontSize={30} fontWeight={700} fill={C.navy} style={{ fontFamily: "var(--font-instrument)" }}>
          <tspan x={cx} y={cy - 5}>
            {lines[0]}
          </tspan>
          <tspan x={cx} y={cy + 30}>
            {lines[1]}
          </tspan>
        </text>
      </g>
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* coffee steam                                                        */
/* ------------------------------------------------------------------ */

/** Three wisps off the coffee's surface (the mug's mouth is about x 213–338, y 845–872). */
const STEAM = [
  { x: 252, w: 11, d: "M0 0 C -12 -26, 12 -52, 0 -80 S -14 -130, 2 -160" },
  { x: 276, w: 14, d: "M0 0 C 12 -28, -12 -56, 2 -86 S 16 -140, -2 -176" },
  { x: 300, w: 10, d: "M0 0 C -10 -22, 10 -48, -2 -74 S -12 -118, 4 -146" },
];

/* ------------------------------------------------------------------ */

/**
 * Floor 04 · the developer at his desk, live.
 *
 * He types (fingertips tap the keys) while the page's real source fills the
 * editor a character at a time, and the live preview beside it builds the
 * real site (ritzmediaworld.com) block by block as each line lands: header,
 * hero, truck, ticker, about, trip log, clients. He stops to think (head tips
 * back, eyes up, brows lift, a thought bubble) and glances at the phone, where
 * the mobile site scrolls and reloads when the desktop build lands; then he
 * scrolls the preview through the finished page, and the full file streams up
 * out of the editor to the top of the section. He blinks, his eyes flick
 * between code and page, and the coffee steams.
 * Hover (mouse): he looks at you and offers to build yours.
 * Reduced motion: the finished page on both screens, nothing moving.
 */
function HeroDeveloper({ alt }: { alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const id = (name: string) => `${uid}-${name}`;

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const one = <T extends Element = HTMLElement>(sel: string) => root.querySelector<T>(sel) ?? undefined;
      const all = <T extends Element = HTMLElement>(sel: string) => Array.from(root.querySelectorAll<T>(sel));

      const headIdle = one<SVGGElement>("[data-head-idle]");
      const headEl = one<SVGGElement>("[data-head]");
      const brL = one<SVGImageElement>("[data-brow='l']");
      const brR = one<SVGImageElement>("[data-brow='r']");
      const irises = all<SVGGElement>("[data-iris]");
      const lids = all<SVGGElement>("[data-lid]");
      const fingers = all<SVGImageElement>("[data-finger]");
      const wisps = all<SVGGElement>("[data-wisp]");
      const bubbles = all<SVGGElement>("[data-bubble]");
      const caret = one("[data-caret]");
      const scroller = one("[data-phone-scroll]");
      const scrollBar = one("[data-phone-bar]");
      const refresh = one("[data-refresh]");
      if (!headIdle || !headEl || !brL || !brR || !caret || !scroller) return;

      /* ---------------- eyes, brows, head: small moves ---------------- */
      gsap.set([brL, brR], { transformOrigin: "50% 60%" });

      const blink = () => {
        const tl = gsap.timeline();
        lids.forEach((lid) => {
          const up = -Number(lid.dataset.lift);
          tl.to(lid, { y: 0, duration: 0.075, ease: "power2.in" }, 0).to(lid, { y: up, duration: 0.14, ease: "power2.out" }, 0.1);
        });
        return tl;
      };
      const look = (x: number, y: number, duration = 0.22) => gsap.to(irises, { x, y, duration, ease: "power2.out" });
      const brows = (l: gsap.TweenVars, r: gsap.TweenVars, duration = 0.35) =>
        gsap
          .timeline()
          .to(brL, { ...l, duration, ease: "back.out(2)" }, 0)
          .to(brR, { ...r, duration, ease: "back.out(2)" }, 0);
      const browsRest = () => brows({ rotation: 0, y: 0 }, { rotation: 0, y: 0 }, 0.45);
      const tilt = (rotation: number, y = 0, duration = 0.8) => gsap.to(headEl, { rotation, y, svgOrigin: NECK, duration, ease: "sine.inOut" });

      /* ---------------- bubbles ---------------- */
      const bubbleIn = (i: number) => {
        const el = bubbles[i];
        const tl = gsap.timeline();
        if (!el) return tl;
        const dots = Array.from(el.querySelectorAll("[data-dot]"));
        const cloud = el.querySelector("[data-cloud]");
        return tl
          .set(el, { autoAlpha: 1, y: 0 })
          .fromTo(dots, { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: 0.22, ease: "back.out(3)", stagger: { each: 0.1, from: "end" } })
          .fromTo(cloud, { scale: 0.4, autoAlpha: 0, svgOrigin: `${BUBBLE.cx + 60} ${BUBBLE.cy + 40}` }, { scale: 1, autoAlpha: 1, duration: 0.5, ease: "back.out(2.2)" }, "-=0.05");
      };
      const bubbleOut = (i: number) =>
        bubbles[i] ? gsap.to(bubbles[i], { autoAlpha: 0, y: -12, duration: 0.35, ease: "power1.in" }) : gsap.timeline();

      /* ---------------- typing: the fingertips tap while `typing` ---------------- */
      let typing = false;
      let running = false;
      let lastFinger = -1;
      const tap = contextSafe(() => {
        if (running && typing) {
          let i = Math.floor(Math.random() * fingers.length);
          if (i === lastFinger) i = (i + 1 + Math.floor(Math.random() * (fingers.length - 1))) % fingers.length;
          lastFinger = i;
          const f = fingers[i];
          const depth = 3 + Math.random() * 1.6;
          gsap
            .timeline()
            .to(f, { x: Number(f.dataset.dx) * depth, y: Number(f.dataset.dy) * depth, duration: 0.055, ease: "power2.in", overwrite: true })
            .to(f, { x: 0, y: 0, duration: 0.13, ease: "power2.out" });
        }
        gsap.delayedCall(0.08 + Math.random() * 0.12 + (Math.random() < 0.12 ? 0.22 : 0), tap);
      });

      /* ---------------- blinking and glancing, on their own clocks ---------------- */
      const blinkLoop = contextSafe(() => {
        if (running) {
          blink();
          if (Math.random() < 0.18) gsap.delayedCall(0.28, () => void blink());
        }
        gsap.delayedCall(2.4 + Math.random() * 3, blinkLoop);
      });
      let gazeFree = true;
      const glanceLoop = contextSafe(() => {
        if (running && gazeFree) {
          // between the code panel, the page and the phone
          const spots: [number, number][] = [[0, 0], [1.6, 0.4], [-0.8, 0.6], [0.4, -0.6], [2, 2.6]];
          const [x, y] = spots[Math.floor(Math.random() * spots.length)];
          look(x, y, 0.16);
        }
        gsap.delayedCall(1 + Math.random() * 1.6, glanceLoop);
      });

      /* ---------------- coffee steam ---------------- */
      const steam = wisps.map((w, i) =>
        gsap
          .timeline({ repeat: -1, delay: i * 1.1, paused: true })
          .fromTo(w, { y: 18, opacity: 0, scaleX: 0.8, skewX: 0 }, { y: -34, opacity: 0.85, scaleX: 1.15, skewX: i % 2 ? 7 : -7, duration: 1.7, ease: "sine.out", svgOrigin: `${STEAM[i].x} 856` })
          .to(w, { y: -80, opacity: 0, scaleX: 1.5, skewX: i % 2 ? -5 : 5, duration: 1.9, ease: "sine.in", svgOrigin: `${STEAM[i].x} 856` }),
      );
      const steamSway = gsap.to(one("[data-steam]") ?? [], { x: 5, duration: 2.3, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true });

      /* ---------------- the head breathes ---------------- */
      const breathe = gsap.to(headIdle, { rotation: 0.45, y: -1.4, svgOrigin: NECK, duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true });

      /* ---------------- the phone scrolls (and reloads when asked) ---------------- */
      const flick = (to: number, duration = 1.1) =>
        gsap
          .timeline()
          .to(scrollBar ?? [], { opacity: 1, duration: 0.15 }, 0)
          .to(scroller, { y: -to, duration, ease: "power3.out" }, 0)
          .to(scrollBar ?? [], { y: (to / PHONE_MAX) * (PHONE_VIEW - 54), duration, ease: "power3.out" }, 0)
          .to(scrollBar ?? [], { opacity: 0, duration: 0.4 }, duration + 0.4);
      const phone = gsap
        .timeline({ repeat: -1, paused: true })
        .add(flick(260), 1.4)
        .add(flick(620), 3.4)
        .add(flick(1080, 1.3), 5.4)
        .add(flick(1500, 1.2), 7.6)
        .add(flick(1900, 1.2), 9.6)
        .add(flick(0, 1.6), 12)
        .to({}, { duration: 1.8 });
      const reload = () =>
        gsap
          .timeline()
          .add(() => void phone.pause())
          .add(flick(0, 0.6))
          .to(scroller, { y: 34, duration: 0.35, ease: "power2.out" })
          .to(refresh ?? [], { opacity: 1, duration: 0.15 }, "<")
          .fromTo(refresh ?? [], { rotation: 0 }, { rotation: 540, duration: 0.8, ease: "none", transformOrigin: "50% 50%" }, "<")
          .to(scroller, { y: 0, duration: 0.45, ease: "power2.out" })
          .to(refresh ?? [], { opacity: 0, duration: 0.2 }, "<")
          .add(() => void (running && phone.restart()));

      /* ---------------- the build: source lines type, blocks land in the preview ---------------- */
      const pieceIn = (name: string) => {
        const el = one(`[data-piece='${name}']`);
        const tl = gsap.timeline();
        if (!el) return tl;
        const flash = el.querySelector("[data-flash]");
        return tl
          .fromTo(el, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: "power2.out" })
          .fromTo(flash, { opacity: 0 }, { opacity: 1, duration: 0.12 }, 0.05)
          .to(flash, { opacity: 0, duration: 0.5, ease: "power1.out" }, 0.55);
      };

      const rows = all("[data-row]");
      const codes = rows.map((r) => r.querySelector<HTMLElement>("[data-code]")!);
      const nums = rows.map((r) => r.querySelector<HTMLElement>("[data-num]")!);
      const curline = one("[data-curline]");
      /** the code's clip at `done` of `len` characters typed */
      const clip = (done: number, len: number) => `inset(-2px ${len ? ((len - done) / len) * 100 : 0}% -2px 0)`;

      const typeLines = (from: number, to: number) => {
        // `t` is the typing clock; blocks land while he types on
        const tl = gsap.timeline();
        tl.add(() => void (typing = true), 0).set(caret, { opacity: 1 }, 0);
        let t = 0;
        for (let i = from; i <= to; i++) {
          const code = codes[i];
          const len = Number(code.dataset.len);
          const indent = Number(code.dataset.indent);
          const ch = len ? code.offsetWidth / len : 6.6;
          const y = ED.top + i * ED.row + 1.5;
          t += 0.06;
          tl.set(nums[i], { opacity: 1 }, t)
            .set(curline ?? [], { y: i * ED.row, opacity: 1 }, t)
            .set(caret, { x: ED.gutter + indent * ch, y }, t);
          const n = len - indent;
          if (n > 0) {
            const duration = n * 0.011;
            tl.fromTo(code, { clipPath: clip(indent, len) }, { clipPath: clip(len, len), duration, ease: `steps(${n})` }, t).to(
              caret,
              { x: ED.gutter + len * ch, duration, ease: `steps(${n})` },
              t,
            );
            t += duration;
          }
          const piece = SOURCE[i].piece;
          if (piece) {
            tl.add(pieceIn(piece), t + 0.05);
            t += 0.1;
          }
        }
        return tl.add(() => void (typing = false), t + 0.1).to({}, { duration: 0.25 }, t);
      };
      const caretBlink = gsap.to(caret, { opacity: 0, duration: 0.45, ease: "steps(1)", repeat: -1, yoyo: true, paused: true });

      /** the preview scrolls through the finished page, as he checks it */
      const preview = one("[data-canvas-scroll]");
      const review = (to: number, duration: number) => gsap.to(preview ?? [], { y: -to, duration, ease: "power2.inOut" });
      const blank = () => {
        gsap.set(pieces, { autoAlpha: 0 });
        codes.forEach((c) => gsap.set(c, { clipPath: clip(0, Number(c.dataset.len)) }));
        gsap.set(nums, { opacity: 0 });
        gsap.set([caret, curline ?? caret], { opacity: 0 });
        gsap.set(preview ?? [], { y: 0 });
      };

      const pieces = all("[data-piece]");

      /** each line of code lifts out of the editor and rises to the top of the section */
      const flowLayer = one("[data-flow]");
      const section = root.closest("section") ?? root;
      const flowOut = contextSafe(() => {
        if (!flowLayer) return;
        const base = flowLayer.getBoundingClientRect();
        const top = section.getBoundingClientRect().top;
        let n = 0;
        codes.forEach((code) => {
          if (!Number(code.dataset.len)) return;
          const r = code.getBoundingClientRect();
          const k = r.height / ED.row;
          const el = document.createElement("span");
          el.innerHTML = code.innerHTML;
          Object.assign(el.style, {
            position: "absolute",
            left: `${r.left - base.left}px`,
            top: `${r.top - base.top}px`,
            whiteSpace: "pre",
            fontFamily: MONO,
            fontSize: `${ED.font * k}px`,
            lineHeight: `${r.height}px`,
            padding: `0 ${4 * k}px`,
            borderRadius: `${3 * k}px`,
            background: "rgb(37 31 46 / 0.94)",
            boxShadow: "0 4px 14px rgb(40 26 14 / 0.22)",
            transformOrigin: "50% 50%",
            willChange: "transform, opacity",
          });
          flowLayer.appendChild(el);
          const rise = r.top - top + 80;
          gsap
            .timeline({ delay: n++ * 0.085, onComplete: () => el.remove() })
            .set(code, { clipPath: "inset(-2px 100% -2px 0)" }, 0)
            .fromTo(
              el,
              { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 },
              { x: gsap.utils.random(-260, -40), y: -rise, scale: gsap.utils.random(2.4, 3.4), rotation: gsap.utils.random(-6, 4), duration: gsap.utils.random(2.6, 3.2), ease: "power2.in" },
              0,
            )
            .to(el, { opacity: 0, duration: 0.9, ease: "power1.in" }, 1.9);
        });
      });

      const story = gsap.timeline({ repeat: -1, repeatDelay: 0.4, paused: true });
      story
        // a fresh file
        .add(blank, 0)
        .add(() => void caretBlink.pause(), 0)
        .add(typeLines(0, 14), 0.3)
        // thinking: head back, eyes up, one brow, a thought
        .add(() => void ((gazeFree = false), caretBlink.restart()))
        .add(tilt(-1.3, -1, 0.5), "+=0.1")
        .add(look(-2.2, -3.2, 0.25), "<")
        .add(brows({ rotation: -6, y: -6 }, { rotation: 4, y: -3 }, 0.28), "<0.05")
        .add(bubbleIn(0), "<0.1")
        .add(blink(), "+=0.45")
        .add(look(2.2, 2.8, 0.22), "+=0.2") // a look at the phone
        .add(bubbleOut(0), "+=0.6")
        .add(browsRest(), "<")
        .add(tilt(0, 0, 0.4), "<")
        .add(look(0, 0, 0.18), "<0.1")
        .add(() => void ((gazeFree = true), caretBlink.pause()))
        // the rest of the page
        .add(typeLines(15, SOURCE.length - 1), "+=0.1")
        .add(() => void reload(), "<")
        // he checks the finished page: the preview scrolls down and back
        .add(() => void ((gazeFree = false), caretBlink.restart()), "+=0.1")
        .add(look(-0.6, 0.8, 0.22))
        .add(review(560, 1.1), "<")
        .add(brows({ rotation: 4, y: -6 }, { rotation: -4, y: -6 }, 0.25), "<0.35")
        .add(tilt(0.9, 0, 0.35), "<")
        .add(bubbleIn(1), "+=0.15")
        .add(review(1180, 1.1), "<0.1")
        .add(blink(), "+=0.25")
        .add(look(2.2, 2.8, 0.22), "+=0.2")
        .add(bubbleOut(1), "+=0.5")
        .add(browsRest(), "<")
        .add(tilt(0, 0, 0.4), "<")
        .add(look(0, 0, 0.18), "<0.1")
        .add(review(0, 1), "<")
        .add(() => void ((gazeFree = true), caretBlink.pause()))
        // the editor is full: the code streams up out of the screen and off the top of the section
        .add(() => void flowOut(), "+=0.2")
        .to([...nums, caret, curline ?? caret], { opacity: 0, duration: 0.3 }, "<0.3")
        .to(pieces, { autoAlpha: 0, duration: 0.35, stagger: { each: 0.04, from: "end" } }, "+=1.8")
        .to({}, { duration: 0.8 });

      /* ---------------- run only once entered, on screen and the tab is visible ---------------- */
      let entered = false;
      let onScreen = true;
      let hovering = false;
      const loops = [breathe, phone, steamSway, ...steam];
      const sync = () => {
        running = entered && onScreen && !document.hidden;
        if (running && !hovering) story.play();
        else story.pause();
        loops.forEach((tl) => (running ? tl.play() : tl.pause()));
      };
      const st = ScrollTrigger.create({ trigger: root, start: "top bottom", end: "bottom top", onToggle: (self) => ((onScreen = self.isActive), sync()) });
      document.addEventListener("visibilitychange", sync);
      tap();
      blinkLoop();
      glanceLoop();

      const stopWaiting = afterIntro(
        contextSafe(() => {
          // clear the finished page off both screens, then start building
          gsap
            .timeline({ delay: 0.3, onComplete: () => ((entered = true), sync()) })
            .to(pieces, { autoAlpha: 0, duration: 0.35, stagger: { each: 0.04, from: "end" } })
            .to(codes, { clipPath: "inset(-2px 100% -2px 0)", duration: 0.3, stagger: { each: 0.01, from: "end" } }, "<")
            .to(nums, { opacity: 0, duration: 0.3 }, "<");
        }),
      );

      /* ---------------- hover (mouse): he looks at you ---------------- */
      const off: (() => void)[] = [];
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        const HELLO = THOUGHTS.length - 1;
        let hello: gsap.core.Timeline | undefined;
        let typedBefore = false;
        const enter = contextSafe(() => {
          if (!entered || hovering) return;
          hovering = true;
          typedBefore = typing;
          typing = false;
          gazeFree = false;
          story.pause();
          hello?.kill();
          hello = gsap
            .timeline()
            .to(bubbles.slice(0, HELLO), { autoAlpha: 0, duration: 0.2 }, 0)
            .add(tilt(-0.8, -1, 0.5), 0)
            .add(look(-4.2, 0.4, 0.3), 0.1)
            .add(brows({ rotation: -4, y: -8 }, { rotation: 4, y: -8 }), 0.25)
            .add(bubbleIn(HELLO), 0.4)
            .add(blink(), 1.2);
        });
        const leave = contextSafe(() => {
          if (!hovering) return;
          hello?.kill();
          hello = gsap
            .timeline({
              onComplete: () => {
                hovering = false;
                gazeFree = true;
                typing = typedBefore;
                sync();
              },
            })
            .add(bubbleOut(HELLO), 0)
            .add(browsRest(), 0)
            .add(tilt(0, 0, 0.5), 0)
            .add(look(0, 0, 0.3), 0.1);
        });
        root.addEventListener("pointerenter", enter);
        root.addEventListener("pointerleave", leave);
        off.push(
          () => root.removeEventListener("pointerenter", enter),
          () => root.removeEventListener("pointerleave", leave),
        );
      }

      return () => {
        stopWaiting();
        st.kill();
        document.removeEventListener("visibilitychange", sync);
        off.forEach((fn) => fn());
      };
    },
    { scope: ref },
  );

  const shadow = `url(#${id("lift")})`;

  return (
    <div ref={ref} role="img" aria-label={alt} title={alt} className="relative w-full @container" style={{ aspectRatio: `${STAGE.w} / ${STAGE.h}` }}>
      <div aria-hidden="true" className="absolute top-0 left-0 origin-top-left" style={{ width: STAGE.w, height: STAGE.h, transform: `scale(tan(atan2(100cqw, ${STAGE.w}px)))` }}>
        {/* the desk, with the head lifted off and the screens wiped */}
        <Image src={base} alt="Web developer at the desk" title="Web developer at the desk" width={STAGE.w} height={STAGE.h} sizes="(min-width: 1024px) 680px, 100vw" loading="eager" fetchPriority="high" className="absolute inset-0 size-full max-w-none" />

        <svg width={STAGE.w} height={STAGE.h} viewBox={`0 0 ${STAGE.w} ${STAGE.h}`} overflow="visible" className="absolute inset-0 overflow-visible">
          <defs>
            <filter id={id("lift")} x="-10%" y="-20%" width="120%" height="150%">
              <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#4a3420" floodOpacity="0.22" />
            </filter>
            <filter id={id("blur")} x="-100%" y="-20%" width="300%" height="140%">
              <feGaussianBlur stdDeviation="4.5" />
            </filter>
            <linearGradient id={id("fade")} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.45" stopColor="#fff" stopOpacity="0.9" />
              <stop offset="0.9" stopColor="#fff" stopOpacity="0.9" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <mask id={id("steam")} maskUnits="userSpaceOnUse" x="150" y="600" width="260" height="270">
              <rect x="150" y="600" width="260" height="262" fill={`url(#${id("fade")})`} />
            </mask>
            {(["l", "r"] as const).map((k) => (
              <clipPath key={k} id={id(`eye-${k}`)}>
                <polygon points={EYES[k].open.map((p) => p.join(",")).join(" ")} />
              </clipPath>
            ))}
            <linearGradient id={id("lid")} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={C.crease} />
              <stop offset="0.7" stopColor={C.lid} />
            </linearGradient>
          </defs>

          {/* steam off the coffee */}
          <g data-steam mask={`url(#${id("steam")})`} filter={`url(#${id("blur")})`}>
            {STEAM.map((s, i) => (
              <g key={i} data-wisp style={{ opacity: 0 }}>
                <path d={s.d} transform={`translate(${s.x} 856)`} fill="none" stroke="#fffaf3" strokeWidth={s.w} strokeLinecap="round" />
              </g>
            ))}
          </g>

          {/* the fingertips on the keys */}
          {FINGERS.map((f) => (
            <image key={f.key} data-finger={f.key} data-dx={f.dx} data-dy={f.dy} href={f.src} x={f.x} y={f.y} width={f.w} height={f.h} />
          ))}

          {/* the head: breathing outside, story moves inside */}
          <g data-head-idle>
            <g data-head>
              <image href={head.src} x={IMG.head.x} y={IMG.head.y} width={IMG.head.w} height={IMG.head.h} />
              {(["l", "r"] as const).map((k) => {
                const e = EYES[k];
                return (
                  <g key={k} clipPath={`url(#${id(`eye-${k}`)})`}>
                    <image href={e.ball.src} x={e.ball.x} y={e.ball.y} width={e.ball.w} height={e.ball.h} />
                    <g data-iris>
                      <image href={e.iris.src} x={e.iris.x} y={e.iris.y} width={e.iris.w} height={e.iris.h} />
                    </g>
                    <g data-lid data-lift={e.lift} transform={`translate(0 ${-e.lift})`}>
                      <path d={e.lid} fill={`url(#${id("lid")})`} />
                      <path d={e.lash} fill="none" stroke={C.lash} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
                    </g>
                  </g>
                );
              })}
              <image data-brow="l" href={browL.src} x={IMG.browL.x} y={IMG.browL.y} width={IMG.browL.w} height={IMG.browL.h} />
              <image data-brow="r" href={browR.src} x={IMG.browR.x} y={IMG.browR.y} width={IMG.browR.w} height={IMG.browR.h} />
            </g>
          </g>

          {THOUGHTS.map((lines, i) => (
            <Bubble key={i} index={i} lines={lines} shadow={shadow} />
          ))}
        </svg>

        {/* the screens */}
        <Screen spec={CANVAS} data-screen="canvas">
          <CanvasPage />
        </Screen>
        <Screen spec={CODE} data-screen="code">
          <CodePanel />
        </Screen>
        <Screen spec={PHONE} data-screen="phone">
          <PhonePage />
        </Screen>
      </div>
      {/* code that streams up out of the editor when the file is full */}
      <div data-flow aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-visible" />
    </div>
  );
}

export default HeroDeveloper;
