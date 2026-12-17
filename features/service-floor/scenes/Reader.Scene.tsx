"use client";

import { useId, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { afterIntro } from "@/lib/helpers/afterIntro";
import base from "@/public/images/website/services/print/reader/base.webp";
import paper from "@/public/images/website/services/print/reader/paper.webp";
import hands from "@/public/images/website/services/print/reader/hands.webp";
import front from "@/public/images/website/services/print/reader/front.webp";
import photoSplendor from "@/public/images/website/services/print/reader/photo-splendor.webp";
import photoEldeco from "@/public/images/website/services/print/reader/photo-eldeco.webp";
import photoVedvan from "@/public/images/website/services/print/reader/photo-vedvan.webp";
import photoSikka from "@/public/images/website/services/print/reader/photo-sikka.webp";
import masthead from "@/public/images/website/home/newspaper/masthead-title.png";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/*
 * Everything is drawn in the source picture's own pixels (1199 × 1312). The
 * picture is cut into layers (public/images/website/services/print/reader):
 * the body with the paper and fingers removed, the newspaper, the hands and
 * the crossed legs that sit in front of the paper's bottom edge. The hero
 * shows it bare (no frame) on the 460 × 504 stage, 20 px in from its edges,
 * matching the static fallback's `padding: 10` (+10). The SVG does not clip, so
 * the thought bubbles can float above the stage.
 */
const IMG = { w: 1199, h: 1312 };
const PANEL = { w: 460, h: 504, inset: 20 };
const S = (PANEL.w - PANEL.inset * 2) / IMG.w;
const TOP = PANEL.inset + (PANEL.h - PANEL.inset * 2 - IMG.h * S) / 2;
const r2 = (n: number) => Math.round(n * 100) / 100;
const VIEW = `${r2(-PANEL.inset / S)} ${r2(-TOP / S)} ${r2(PANEL.w / S)} ${r2(PANEL.h / S)}`;

/** Where each layer sits in the picture (the files are saved at 75 %). */
const L = {
  paper: { x: 264, y: 110, w: 670, h: 533 },
  hands: { x: 223, y: 331, w: 762, h: 229 },
  front: { x: 377, y: 542, w: 486, h: 121 },
};
/** The paper pivots on the middle of its bottom edge (behind the knee). */
const PIVOT = "600 632";

/** The front sheet's two pages, for clipping what is printed on them. */
const PAGE_CLIP = {
  left: "281,143 590,172 588,600 312,621",
  right: "592,172 928,141 886,626 590,600",
};
/** Page grids: each page's content is laid out flat and sheared onto the paper's top edge. */
const LEFT_PAGE = "matrix(1 0.094 0 1 318 166)";
/** The fold between the pages: a turning page hinges here. */
const SPINE = "590 386";
const RIGHT_PAGE = "matrix(1 -0.092 0 1 604 190)";

const C = {
  ink: "#2b2723",
  grey: "#b4ab9d",
  rule: "#4a423a",
  navy: "#30435c",
  red: "#c75f3c",
  cream: "#f4ead9",
  brow: "#3b2519",
  bubble: "#fffaf1",
};

/** Body copy as grey bars (fixed widths, so server and browser draw the same page). */
function Bars({ x, y, w, rows, gap = 9 }: { x: number; y: number; w: number; rows: number; gap?: number }) {
  return (
    <g fill={C.grey}>
      {Array.from({ length: rows }, (_, i) => (
        <rect key={i} x={x} y={y + i * gap} width={i % 5 === 4 ? w * 0.55 : w * (0.9 + ((i * 7) % 3) * 0.05)} height={4.2} rx={1} />
      ))}
    </g>
  );
}

function Columns({ x, y, w, cols, rows }: { x: number; y: number; w: number; cols: number; rows: number }) {
  const gutter = 10;
  const cw = (w - gutter * (cols - 1)) / cols;
  return (
    <>
      {Array.from({ length: cols }, (_, i) => (
        <Bars key={i} x={r2(x + i * (cw + gutter))} y={y} w={r2(cw)} rows={rows} />
      ))}
    </>
  );
}

const serif = { fontFamily: "var(--font-serif-roman)" };
const sans = { fontFamily: "var(--font-inter)" };
const mono = { fontFamily: "var(--font-typewriter)" };

/** Left page, shared by both editions: the masthead and the dateline. */
function LeftHead() {
  return (
    <g>
      <image href={masthead.src} x={7} y={0} width={250} height={33} />
      <rect x={0} y={40} width={264} height={2.4} fill={C.rule} />
      <rect x={0} y={45} width={264} height={0.9} fill={C.rule} />
      <text x={132} y={58} textAnchor="middle" fontSize={10} fill={C.ink} style={mono} letterSpacing={1.4}>
        FLOOR 01 · THE PRINT DESK EDITION
      </text>
      <rect x={0} y={63} width={264} height={0.9} fill={C.rule} />
    </g>
  );
}

function LeftPage({ title, photo }: { title: [string, string]; photo: string }) {
  return (
    <g>
      <text x={0} y={100} fontSize={37} fill={C.ink} style={serif}>
        {title[0]}
      </text>
      <text x={0} y={138} fontSize={37} fill={C.ink} style={serif}>
        {title[1]}
      </text>
      <image href={photo} x={0} y={152} width={264} height={120} preserveAspectRatio="xMidYMid slice" />
      <text x={0} y={285} fontSize={8.5} fill={C.ink} style={mono}>
        A campaign by Creative Thinks Media
      </text>
      <Columns x={0} y={298} w={264} cols={3} rows={11} />
    </g>
  );
}

/** Right page, edition A: a front-page ad for the print desk itself. */
function RightAdPage() {
  return (
    <g>
      <text x={140} y={12} textAnchor="middle" fontSize={9} fill={C.ink} style={mono} letterSpacing={2}>
        ADVERTISEMENT
      </text>
      <rect x={0} y={20} width={280} height={290} fill={C.cream} stroke={C.ink} strokeWidth={2.2} />
      <image href={photoEldeco.src} x={12} y={32} width={256} height={137} preserveAspectRatio="xMidYMid slice" />
      <text x={14} y={210} fontSize={36} fill={C.ink} style={serif}>
        Book the
      </text>
      <text x={14} y={246} fontSize={36} fill={C.red} style={serif}>
        front page.
      </text>
      <text x={14} y={268} fontSize={10.5} fontWeight={700} fill={C.ink} style={sans} letterSpacing={0.6}>
        TIMES OF INDIA · HINDUSTAN TIMES
      </text>
      <rect x={14} y={279} width={150} height={20} rx={10} fill={C.navy} />
      <text x={89} y={293} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#fff" style={sans} letterSpacing={0.8}>
        CREATIVE THINKS MEDIA
      </text>
      <Columns x={0} y={324} w={280} cols={3} rows={8} />
    </g>
  );
}

/** Right page, edition B: the ad sizes as classifieds, one of them stamped. */
function RightClassifiedsPage({ live = true }: { live?: boolean }) {
  const boxes = ["Full page", "Half page", "Front jacket", "Classifieds"];
  return (
    <g>
      <text x={0} y={22} fontSize={22} fontWeight={800} fill={C.ink} style={sans} letterSpacing={1}>
        CLASSIFIEDS
      </text>
      <rect x={0} y={30} width={280} height={2.4} fill={C.rule} />
      {boxes.map((label, i) => {
        const bx = (i % 2) * 146;
        const by = 42 + Math.floor(i / 2) * 84;
        return (
          <g key={label}>
            <rect x={bx} y={by} width={134} height={76} fill="none" stroke={C.ink} strokeWidth={1.4} />
            <text x={bx + 9} y={by + 25} fontSize={21} fill={C.ink} style={serif}>
              {label}
            </text>
            <Bars x={bx + 9} y={by + 38} w={112} rows={4} gap={8} />
          </g>
        );
      })}
      <g data-stamp={live ? "" : undefined}>
        <g transform="rotate(-12 140 120)">
          <rect x={78} y={100} width={124} height={40} rx={4} fill="none" stroke={C.red} strokeWidth={3.2} />
          <text x={140} y={129} textAnchor="middle" fontSize={24} fontWeight={800} fill={C.red} style={sans} letterSpacing={3}>
            BOOKED
          </text>
        </g>
      </g>
      <image href={photoSikka.src} x={0} y={218} width={280} height={120} preserveAspectRatio="xMidYMid slice" />
      <Columns x={0} y={350} w={280} cols={3} rows={5} />
    </g>
  );
}

/** Thought bubbles: [side, line 1, line 2]. The last one is the hover greeting. */
const THOUGHTS: { side: "l" | "r"; lines: [string, string] }[] = [
  { side: "l", lines: ["Front page…", "or the full jacket?"] },
  { side: "r", lines: ["TOI and HT,", "the same morning?"] },
  { side: "l", lines: ["Wait, who wrote", "this ad?"] },
  { side: "r", lines: ["Ah, CTM did.", "Booking it!"] },
  { side: "r", lines: ["Oh! Need an ad", "like this one?"] },
];
const BUBBLE = {
  l: {
    cx: 215,
    cy: -40,
    trail: [
      [420, 70, 15],
      [452, 100, 10],
      [478, 126, 6],
    ],
  },
  r: {
    cx: 990,
    cy: -40,
    trail: [
      [790, 70, 15],
      [758, 100, 10],
      [732, 126, 6],
    ],
  },
} as const;

/** One page of the paper, printed: the paper's own grain under the page's print. */
function PrintedPage({ side, id, children }: { side: "left" | "right"; id: (n: string) => string; children: ReactNode }) {
  return (
    <g clipPath={`url(#${id(side)})`}>
      <image href={paper.src} x={L.paper.x} y={L.paper.y} width={L.paper.w} height={L.paper.h} />
      <g style={{ mixBlendMode: "multiply" }} opacity={0.92}>
        <g transform={side === "left" ? LEFT_PAGE : RIGHT_PAGE}>{children}</g>
      </g>
      <polygon data-shade points={PAGE_CLIP[side]} fill="#2a2018" opacity={0} />
    </g>
  );
}

/**
 * The page being turned (hidden until a turn). `to` is the spread it turns to:
 * its front is the other spread's right-hand page, its back this spread's
 * left-hand page. The shadows it casts on the pages under it go with it.
 */
function Leaf({ to, id }: { to: "a" | "b"; id: (n: string) => string }) {
  return (
    <g data-leaf={to} style={{ visibility: "hidden", isolation: "isolate" }}>
      <polygon data-cast="r" points={PAGE_CLIP.right} fill={`url(#${id("castR")})`} opacity={0} />
      <polygon data-cast="l" points={PAGE_CLIP.left} fill={`url(#${id("castL")})`} opacity={0} />
      <g data-leaf-front>
        <PrintedPage side="right" id={id}>
          {to === "b" ? <RightAdPage /> : <RightClassifiedsPage live={false} />}
        </PrintedPage>
      </g>
      <g data-leaf-back>
        <PrintedPage side="left" id={id}>
          <LeftHead />
          {to === "b" ? (
            <LeftPage title={["Ads people", "read twice."]} photo={photoVedvan.src} />
          ) : (
            <LeftPage title={["Brands that", "make headlines"]} photo={photoSplendor.src} />
          )}
        </PrintedPage>
      </g>
    </g>
  );
}

function Bubble({ side, lines, index, shadow }: { side: "l" | "r"; lines: [string, string]; index: number; shadow: string }) {
  const b = BUBBLE[side];
  const puffs = [
    [-150, -30, 44],
    [-80, -48, 50],
    [10, -52, 52],
    [100, -46, 48],
    [160, -24, 42],
    [-160, 22, 42],
    [-90, 52, 46],
    [0, 60, 50],
    [90, 54, 46],
    [158, 24, 42],
  ];
  return (
    <g data-bubble={index} data-side={side} filter={shadow} style={{ visibility: "hidden" }}>
      {b.trail.map(([x, y, r], i) => (
        <circle key={i} data-dot cx={x} cy={y} r={r} fill={C.bubble} />
      ))}
      <g data-cloud>
        <rect x={b.cx - 190} y={b.cy - 62} width={380} height={124} rx={62} fill={C.bubble} />
        {puffs.map(([x, y, r], i) => (
          <circle key={i} cx={b.cx + x} cy={b.cy + y} r={r} fill={C.bubble} />
        ))}
        <text textAnchor="middle" fontSize={38} fontWeight={700} fill={C.navy} style={{ fontFamily: "var(--font-instrument)" }}>
          <tspan x={b.cx} y={b.cy - 6}>
            {lines[0]}
          </tspan>
          <tspan x={b.cx} y={b.cy + 38}>
            {lines[1]}
          </tspan>
        </text>
      </g>
    </g>
  );
}

/**
 * Floor 01 · the print desk, as a reader in his armchair behind a broadsheet
 * of The CTM Times (Creative Thinks Media's own paper, campaign photos and a
 * front-page ad for the print desk).
 *
 * Live: the paper breathes in his hands; his eyebrows furrow and lift as
 * thought bubbles pop up (front page or jacket? TOI and HT?); he rustles the
 * paper to turn to the classifieds (where a BOOKED stamp thumps down), then
 * tips the paper's top edge down to peek over it, blinks and glances around.
 * Hover (mouse): he peeks at you and asks if you need an ad like this one.
 * Reduced motion: the still front page.
 */
function ReaderScene({ alt }: { alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const id = (name: string) => `${uid}-${name}`;

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const one = (sel: string) => root.querySelector<SVGElement>(sel) ?? undefined;
      const all = (sel: string) => Array.from(root.querySelectorAll<SVGElement>(sel));

      const held = one("[data-held]");
      const shake = one("[data-shake]");
      const sheet = one("[data-sheet]");
      const handsEl = one("[data-hands]");
      const browL = one("[data-brow='l']");
      const browR = one("[data-brow='r']");
      const eyes = one("[data-eyes]");
      const lids = all("[data-eye]");
      const edA = all("[data-edition='a']");
      const edB = all("[data-edition='b']");
      const page = (side: "l" | "r", ed: "a" | "b") => all(`[data-page='${side}'] [data-edition='${ed}']`);
      const leaves = { b: one("[data-leaf='b']"), a: one("[data-leaf='a']") };
      gsap.set([leaves.a, leaves.b].filter(Boolean), { autoAlpha: 0 });
      const stamp = one("[data-stamp]");
      const bubbles = all("[data-bubble]");
      if (!held || !shake || !sheet || !handsEl || !browL || !browR || !eyes) return;

      gsap.set([browL, browR], { transformOrigin: "50% 50%" });
      gsap.set(lids, { transformOrigin: "50% 50%" });
      gsap.set(edB, { autoAlpha: 0 });
      gsap.set(stamp ?? [], {
        autoAlpha: 0,
        scale: 1.8,
        transformOrigin: "50% 50%",
      });

      /* ---------------- small moves, reused by the story and the hover ---------------- */
      const bubbleIn = (i: number) => {
        const el = bubbles[i];
        const tl = gsap.timeline();
        if (!el) return tl;
        const dots = Array.from(el.querySelectorAll("[data-dot]"));
        const cloud = el.querySelector("[data-cloud]");
        const b = BUBBLE[el.dataset.side as "l" | "r"];
        return tl
          .set(el, { autoAlpha: 1 })
          .fromTo([...dots].reverse(), { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: 0.22, ease: "back.out(3)", stagger: 0.1 })
          .fromTo(
            cloud,
            { scale: 0.4, autoAlpha: 0, svgOrigin: `${b.cx} ${b.cy + 40}` },
            { scale: 1, autoAlpha: 1, duration: 0.5, ease: "back.out(2.2)" },
            "-=0.05",
          );
      };
      const bubbleOut = (i: number) =>
        bubbles[i]
          ? gsap.to(bubbles[i], {
              autoAlpha: 0,
              y: -14,
              duration: 0.35,
              ease: "power1.in",
              onComplete: () => void gsap.set(bubbles[i], { y: 0 }),
            })
          : gsap.timeline();

      const brows = (l: gsap.TweenVars, r: gsap.TweenVars, duration = 0.35) =>
        gsap
          .timeline()
          .to(browL, { ...l, duration, ease: "back.out(2)" }, 0)
          .to(browR, { ...r, duration, ease: "back.out(2)" }, 0);
      const browsRest = () => brows({ rotation: 0, y: 0 }, { rotation: 0, y: 0 }, 0.4);
      const blink = () =>
        gsap.timeline().to(lids, { scaleY: 0.1, duration: 0.07, ease: "power1.in" }).to(lids, { scaleY: 1, duration: 0.12, ease: "power1.out" });

      /** Tip the paper's top edge down to look over it; the hands drop with it. */
      const peek = (down: boolean) =>
        gsap
          .timeline()
          .to(
            sheet,
            {
              scaleY: down ? 0.925 : 1,
              svgOrigin: PIVOT,
              duration: down ? 0.7 : 0.6,
              ease: down ? "back.out(1.4)" : "power2.inOut",
            },
            0,
          )
          .to(
            handsEl,
            {
              y: down ? 15 : 0,
              duration: down ? 0.7 : 0.6,
              ease: down ? "back.out(1.4)" : "power2.inOut",
            },
            0,
          );

      /**
       * He turns the page: the right-hand page lifts off the spine, curls over
       * (darkening as it stands on edge, its shadow sweeping across the page
       * under it) and lands on the left, showing the next spread. The paper
       * itself only sways a little with the turn, on its own layer, so it adds
       * to the breathing rather than fighting it.
       */
      const rustle = (toB: boolean) => {
        const to = toB ? "b" : "a";
        const from = toB ? "a" : "b";
        const leaf = leaves[to];
        const tl = gsap.timeline();
        tl.to(shake, { x: -3, rotation: -0.5, svgOrigin: PIVOT, duration: 0.7, ease: "sine.inOut" }, 0).to(
          shake,
          { x: 0, rotation: 0, duration: 0.9, ease: "sine.inOut" },
          0.7,
        );
        if (!leaf) {
          return tl.set(edA, { autoAlpha: toB ? 0 : 1 }, 0.6).set(edB, { autoAlpha: toB ? 1 : 0 }, 0.6);
        }
        const front = leaf.querySelector("[data-leaf-front]");
        const back = leaf.querySelector("[data-leaf-back]");
        const frontShade = leaf.querySelector("[data-leaf-front] [data-shade]");
        const backShade = leaf.querySelector("[data-leaf-back] [data-shade]");
        const castR = leaf.querySelector("[data-cast='r']");
        const castL = leaf.querySelector("[data-cast='l']");
        const T = 0.62; // the page stands on edge
        tl.set(leaf, { autoAlpha: 1 }, 0)
          // under the lifting page, the next right-hand page is already there
          .set(page("r", from), { autoAlpha: 0 }, 0)
          .set(page("r", to), { autoAlpha: 1 }, 0)
          .fromTo(front, { scaleX: 1, skewY: 0, svgOrigin: SPINE }, { scaleX: 0, skewY: -5, duration: T, ease: "power2.in" }, 0)
          .fromTo(frontShade, { opacity: 0 }, { opacity: 0.4, duration: T, ease: "power1.in" }, 0)
          .fromTo(castR, { opacity: 0 }, { keyframes: { opacity: [0, 0.32, 0.1] }, duration: T, ease: "none" }, 0)
          .fromTo(back, { scaleX: 0, skewY: 5, svgOrigin: SPINE }, { scaleX: 1, skewY: 0, duration: 0.72, ease: "power2.out" }, T)
          .fromTo(backShade, { opacity: 0.4 }, { opacity: 0, duration: 0.72, ease: "power1.out" }, T)
          .fromTo(castL, { opacity: 0 }, { keyframes: { opacity: [0.28, 0.12, 0] }, duration: 0.72, ease: "none" }, T)
          // the turned page has landed: it is the left-hand page now
          .set(page("l", from), { autoAlpha: 0 }, T + 0.72)
          .set(page("l", to), { autoAlpha: 1 }, T + 0.72)
          .set(leaf, { autoAlpha: 0 }, T + 0.72);
        if (toB && stamp) tl.fromTo(stamp, { autoAlpha: 0, scale: 1.8 }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: "back.out(3)" }, T + 0.95);
        if (!toB && stamp) tl.set(stamp, { autoAlpha: 0 }, 0);
        return tl;
      };

      /* ---------------- the story (built paused) ---------------- */
      const story = gsap.timeline({
        repeat: -1,
        repeatDelay: 0.8,
        paused: true,
      });
      story
        .add(brows({ rotation: 9, y: 3 }, { rotation: -9, y: 3 }), 0.6)
        .add(bubbleIn(0), 0.7)
        .add(bubbleOut(0), 3.6)
        .add(browsRest(), 3.6)
        .add(rustle(true), 4.1)
        .add(brows({ rotation: 0, y: 0 }, { rotation: -6, y: -9 }), 5.6)
        .add(bubbleIn(1), 5.7)
        .add(bubbleOut(1), 8.4)
        .add(browsRest(), 8.4)
        .add(peek(true), 8.8)
        .add(brows({ rotation: 0, y: -9 }, { rotation: 0, y: -9 }), 9)
        .add(blink(), 9.6)
        .to(eyes, { x: -7, duration: 0.3, ease: "power2.inOut" }, 9.9)
        .add(bubbleIn(2), 10)
        .to(eyes, { x: 7, duration: 0.4, ease: "power2.inOut" }, 11)
        .add(bubbleOut(2), 12.4)
        .add(brows({ rotation: -4, y: -14 }, { rotation: 4, y: -14 }, 0.3), 12.6)
        .to(eyes, { x: 0, duration: 0.3 }, 12.6)
        .add(bubbleIn(3), 12.7)
        .add(blink(), 13.6)
        .add(bubbleOut(3), 15.4)
        .add(browsRest(), 15.4)
        .add(peek(false), 15.5)
        .add(rustle(false), 16.8);

      /* the paper breathes in his hands */
      const breathe = gsap.to(held, {
        rotation: 0.7,
        y: -3,
        svgOrigin: PIVOT,
        duration: 2.4,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        paused: true,
      });

      /* ---------------- play only when entered, on screen and the tab is visible ---------------- */
      let entered = false;
      let onScreen = true;
      let hovering = false;
      const sync = () => {
        const run = entered && onScreen && !document.hidden;
        if (run && !hovering) story.play();
        else story.pause();
        if (run) breathe.play();
        else breathe.pause();
      };
      const st = ScrollTrigger.create({
        trigger: root,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => ((onScreen = self.isActive), sync()),
      });
      document.addEventListener("visibilitychange", sync);

      /* ---------------- entrance: he lifts the paper ---------------- */
      gsap.set(sheet, { scaleY: 0.9, svgOrigin: PIVOT });
      gsap.set(handsEl, { y: 22 });
      const stopWaiting = afterIntro(
        contextSafe(() => {
          gsap
            .timeline({
              delay: 0.6,
              onComplete: () => ((entered = true), sync()),
            })
            .to(sheet, {
              scaleY: 1,
              svgOrigin: PIVOT,
              duration: 0.9,
              ease: "back.out(1.6)",
            })
            .to(handsEl, { y: 0, duration: 0.9, ease: "back.out(1.6)" }, 0);
        }),
      );

      /* ---------------- hover (mouse): he peeks at you ---------------- */
      const off: (() => void)[] = [];
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        const HELLO = THOUGHTS.length - 1;
        let hello: gsap.core.Timeline | undefined;
        const enter = contextSafe(() => {
          if (!entered || hovering) return;
          hovering = true;
          story.pause();
          hello?.kill();
          hello = gsap
            .timeline()
            .to(bubbles.slice(0, HELLO), { autoAlpha: 0, duration: 0.2 }, 0)
            .add(peek(true), 0)
            .to(eyes, { x: 0, duration: 0.3 }, 0)
            .add(brows({ rotation: -5, y: -15 }, { rotation: 5, y: -15 }), 0.25)
            .add(bubbleIn(HELLO), 0.4)
            .add(blink(), 1.1);
        });
        const leave = contextSafe(() => {
          if (!hovering) return;
          hello?.kill();
          const onA = edA.length > 0 && Number(gsap.getProperty(edA[0], "autoAlpha")) > 0.5;
          hello = gsap
            .timeline({
              onComplete: () => {
                hovering = false;
                story.restart();
                sync();
              },
            })
            .add(bubbleOut(HELLO), 0)
            .add(browsRest(), 0)
            .to(eyes, { x: 0, duration: 0.3 }, 0)
            .add(peek(false), 0.1);
          if (!onA) hello.add(rustle(false), 0.8);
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
    <div ref={ref} role="img" aria-label={alt} className="absolute inset-0">
      <svg aria-hidden="true" viewBox={VIEW} preserveAspectRatio="xMidYMid meet" overflow="visible" className="absolute inset-0 size-full overflow-visible">
        <defs>
          <filter id={id("lift")} x="-10%" y="-20%" width="120%" height="150%">
            <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#4a3420" floodOpacity="0.22" />
          </filter>
          <linearGradient id={id("castR")} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#2a2018" stopOpacity="1" />
            <stop offset="0.55" stopColor="#2a2018" stopOpacity="0.25" />
            <stop offset="1" stopColor="#2a2018" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={id("castL")} x1="1" y1="0" x2="0" y2="0">
            <stop offset="0" stopColor="#2a2018" stopOpacity="1" />
            <stop offset="0.55" stopColor="#2a2018" stopOpacity="0.25" />
            <stop offset="1" stopColor="#2a2018" stopOpacity="0" />
          </linearGradient>
          <clipPath id={id("left")}>
            <polygon points={PAGE_CLIP.left} />
          </clipPath>
          <clipPath id={id("right")}>
            <polygon points={PAGE_CLIP.right} />
          </clipPath>
        </defs>

        {/* the reader, with no paper in his hands */}
        <image href={base.src} x={0} y={0} width={IMG.w} height={IMG.h} />

        {/* the face behind the paper: eyes (seen when he peeks) and the eyebrows above the edge */}
        <g data-eyes>
          {[
            [569, 195],
            [642, 194],
          ].map(([x, y]) => (
            <g key={x} data-eye>
              <ellipse cx={x} cy={y} rx={7.5} ry={9.5} fill="#2b1d16" />
              <circle cx={x + 2.4} cy={y - 3.2} r={2.4} fill="#fff" />
            </g>
          ))}
        </g>
        <path data-brow="l" d="M546 169 Q568 153 592 163" fill="none" stroke={C.brow} strokeWidth={10} strokeLinecap="round" />
        <path data-brow="r" d="M620 162 Q644 152 667 167" fill="none" stroke={C.brow} strokeWidth={10} strokeLinecap="round" />

        {/* the paper and the hands that hold it */}
        <g data-held>
          <g data-shake>
            <g data-sheet>
              <image href={paper.src} x={L.paper.x} y={L.paper.y} width={L.paper.w} height={L.paper.h} />
              <g style={{ mixBlendMode: "multiply" }} opacity={0.92}>
                <g data-page="l" clipPath={`url(#${id("left")})`}>
                  <g transform={LEFT_PAGE}>
                    <LeftHead />
                    <g data-edition="a">
                      <LeftPage title={["Brands that", "make headlines"]} photo={photoSplendor.src} />
                    </g>
                    <g data-edition="b" style={{ visibility: "hidden" }}>
                      <LeftPage title={["Ads people", "read twice."]} photo={photoVedvan.src} />
                    </g>
                  </g>
                </g>
                <g data-page="r" clipPath={`url(#${id("right")})`}>
                  <g transform={RIGHT_PAGE}>
                    <g data-edition="a">
                      <RightAdPage />
                    </g>
                    <g data-edition="b" style={{ visibility: "hidden" }}>
                      <RightClassifiedsPage />
                    </g>
                  </g>
                </g>
              </g>

              {/* the turning page, one for each way: its front is the right-hand page it leaves, its back the next left-hand page */}
              <Leaf to="b" id={id} />
              <Leaf to="a" id={id} />
            </g>
            <image data-hands href={hands.src} x={L.hands.x} y={L.hands.y} width={L.hands.w} height={L.hands.h} />
          </g>
        </g>

        {/* the crossed legs, in front of the paper's bottom edge */}
        <image href={front.src} x={L.front.x} y={L.front.y} width={L.front.w} height={L.front.h} />

        {THOUGHTS.map((t, i) => (
          <Bubble key={i} index={i} side={t.side} lines={t.lines} shadow={shadow} />
        ))}
      </svg>
    </div>
  );
}

export default ReaderScene;
