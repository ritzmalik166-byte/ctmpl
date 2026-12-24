"use client";

import { useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { cn } from "@/lib/utils/cn";
import { awards } from "@/features/home/constants/awards.constants";
import baseImg from "@/public/images/website/portfolio/cabinet/base.webp";
import headImg from "@/public/images/website/portfolio/cabinet/emp-head.webp";
import browsImg from "@/public/images/website/portfolio/cabinet/emp-brows.webp";
import lidHalf from "@/public/images/website/portfolio/cabinet/emp-lid-half.webp";
import lidClosed from "@/public/images/website/portfolio/cabinet/emp-lid-closed.webp";
import handUpImg from "@/public/images/website/portfolio/cabinet/emp-hand-up.webp";
import handLowImg from "@/public/images/website/portfolio/cabinet/emp-hand-low.webp";
import empClosed from "@/public/images/website/portfolio/cabinet/emp-mouth-closed.webp";
import empSmall from "@/public/images/website/portfolio/cabinet/emp-mouth-small.webp";
import empMid from "@/public/images/website/portfolio/cabinet/emp-mouth-mid.webp";
import empOpen from "@/public/images/website/portfolio/cabinet/emp-mouth-open.webp";
import empWide from "@/public/images/website/portfolio/cabinet/emp-mouth-wide.webp";
import empOo from "@/public/images/website/portfolio/cabinet/emp-mouth-oo.webp";
import cliSmall from "@/public/images/website/portfolio/cabinet/cli-mouth-small.webp";
import cliMid from "@/public/images/website/portfolio/cabinet/cli-mouth-mid.webp";
import cliOpen from "@/public/images/website/portfolio/cabinet/cli-mouth-open.webp";
import cliWide from "@/public/images/website/portfolio/cabinet/cli-mouth-wide.webp";
import cliOo from "@/public/images/website/portfolio/cabinet/cli-mouth-oo.webp";
import a1 from "@/public/images/website/portfolio/cabinet/awards/a1.webp";
import a2 from "@/public/images/website/portfolio/cabinet/awards/a2.webp";
import a3 from "@/public/images/website/portfolio/cabinet/awards/a3.webp";
import a4 from "@/public/images/website/portfolio/cabinet/awards/a4.webp";
import a5 from "@/public/images/website/portfolio/cabinet/awards/a5.webp";
import a6 from "@/public/images/website/portfolio/cabinet/awards/a6.webp";
import a7 from "@/public/images/website/portfolio/cabinet/awards/a7.webp";
import a8 from "@/public/images/website/portfolio/cabinet/awards/a8.webp";
import a9 from "@/public/images/website/portfolio/cabinet/awards/a9.webp";
import a10 from "@/public/images/website/portfolio/cabinet/awards/a10.webp";
import a11 from "@/public/images/website/portfolio/cabinet/awards/a11.webp";
import { cabinetShelves, cabinetTalk } from "../constants/portfolio.constants";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/*
 * The awards cabinet ("Presenting the Stylish Awards Cabinet.png", 1536 × 1024),
 * cut into layers in public/images/website/portfolio/cabinet by
 * scripts/portfolio/cut.py: the scene off its backdrop (the CTM mark on his ID
 * card), our man's head (brows painted out, fading into the neck), his brow,
 * a half-shut and a shut lid, six mouth shapes warped from his smile, his two
 * hands; and five mouth shapes for the client, whose lips are painted shut.
 * The awards are cut out of their photos by scripts/portfolio/awards.py. All
 * drawn in the creative's own pixels; the view adds room above for the talk.
 */
const VIEW = { x: 70, y: -40, w: 1460, h: 1074 };
const px = (x: number) => `${((x - VIEW.x) / VIEW.w) * 100}%`;
const py = (y: number) => `${((y - VIEW.y) / VIEW.h) * 100}%`;

type Box = { src: string; x: number; y: number; w: number; h: number };
const box = (src: { src: string }, x: number, y: number, w: number, h: number): Box => ({ src: src.src, x, y, w, h });
const IMG = {
  base: box(baseImg, 0, 0, 1536, 1024),
  head: box(headImg, 150, 165, 180, 169),
  brows: box(browsImg, 254, 230, 35, 25),
  half: box(lidHalf, 260, 245, 25, 16),
  closed: box(lidClosed, 260, 245, 25, 16),
  handUp: box(handUpImg, 470, 322, 96, 70),
  handLow: box(handLowImg, 282, 484, 110, 58),
};

/** Mouths from shut to wide open ("rest" = as painted, no frame on top). */
const LEVELS = ["closed", "small", "mid", "rest", "open", "wide"] as const;
type Shape = (typeof LEVELS)[number] | "oo";
const EMP_MB = [266, 268, 38, 50] as const;
const CLI_MB = [1308, 300, 38, 28] as const;
const MOUTHS = {
  us: [
    { shape: "closed", b: box(empClosed, ...EMP_MB) },
    { shape: "small", b: box(empSmall, ...EMP_MB) },
    { shape: "mid", b: box(empMid, ...EMP_MB) },
    { shape: "open", b: box(empOpen, ...EMP_MB) },
    { shape: "wide", b: box(empWide, ...EMP_MB) },
    { shape: "oo", b: box(empOo, ...EMP_MB) },
  ],
  // his lips are painted shut: "rest" is shut, and he has no "closed" of his own
  client: [
    { shape: "small", b: box(cliSmall, ...CLI_MB) },
    { shape: "mid", b: box(cliMid, ...CLI_MB) },
    { shape: "open", b: box(cliOpen, ...CLI_MB) },
    { shape: "wide", b: box(cliWide, ...CLI_MB) },
    { shape: "oo", b: box(cliOo, ...CLI_MB) },
  ],
} satisfies Record<"us" | "client", { shape: Exclude<Shape, "rest">; b: Box }[]>;
const VOWELS: [Shape, number][] = [
  ["wide", 0.22],
  ["open", 0.3],
  ["mid", 0.18],
  ["oo", 0.14],
  ["rest", 0.16],
];
const CONSONANTS: [Shape, number][] = [
  ["closed", 0.3],
  ["small", 0.4],
  ["mid", 0.3],
];

/** Pivots: his neck, his wrists. */
const NECK = "256 318";
const WRIST_UP = "476 372";
const WRIST_LOW = "292 514";
/** Which way his held-out hand turns to point at each shelf (deg). */
const POINT = [-8, 0, 7, 12];

/** The client's eye, behind his glasses (the creative leaves the lens empty). */
const CLIENT_EYE = { cx: 1335.5, cy: 287, rx: 2.3, ry: 2.9 };

/** The cabinet's four shelves (inside, in the creative's px) and the downlights over each. */
const SHELVES = [
  { top: 180, bottom: 297 },
  { top: 307, bottom: 444 },
  { top: 454, bottom: 591 },
  { top: 601, bottom: 735 },
];
const SHELF_X = [578, 1056];
const LIGHT_X = [668, 970];

const CUTOUTS = [a1, a2, a3, a4, a5, a6, a7, a8, a9, a10, a11];
/** Each award where it stands: its box in the creative's px. */
const PLACED = cabinetShelves.map((p) => {
  const img = CUTOUTS[p.award];
  const h = p.height;
  const w = (img.width / img.height) * h;
  const cx = SHELF_X[0] + (SHELF_X[1] - SHELF_X[0]) * p.at;
  const bottom = SHELVES[p.shelf].bottom;
  return { ...p, img, x: cx - w / 2, y: bottom - h, w, h, cx };
});
const placedOf = (award: number) => PLACED.find((p) => p.award === award)!;

function Img({ b }: { b: Box }) {
  return <image href={b.src} x={b.x} y={b.y} width={b.w} height={b.h} preserveAspectRatio="none" />;
}

/**
 * 01 · Portfolio hero scene: the awards cabinet.
 *
 * Our man shows a client round the cabinet, and they talk it through in turn
 * (a speech bubble over whoever is speaking): he points out an award, the
 * client asks about the next. The award being talked about lights up on its
 * shelf (its downlights brighten, it lifts in a warm glow) and its label card
 * pops out above it with the award close up; at the welcome and the goodbye
 * the shelves light up one after another.
 *
 * Each talks with his lips in time (whole mouth shapes, switched like
 * syllables, never blended); our man's head goes with his words, his brows
 * lift as he greets, his held-out hand turns to the shelf he's on about and
 * his other palm offers it; the client nods at the end of what he hears. Both
 * blink on their own clocks (our man now and then twice).
 *
 * Point at an award (or tab to it, or tap it) to light it and read its card.
 * Runs only on screen with the tab visible. Reduced motion: the still scene;
 * awards still light and show their cards when pointed at.
 */
function HeroCabinet({ alt }: { alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [talked, setTalked] = useState<number[]>([]);
  const showing = picked !== null ? [picked] : talked;
  const card = showing.length === 1 ? placedOf(showing[0]) : null;

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const q = gsap.utils.selector(root);
      const one = <T extends Element = HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const head = one<SVGGElement>("[data-head]");
        const brows = one<SVGGElement>("[data-brows]");
        const half = one<SVGGElement>("[data-lids='half']");
        const shut = one<SVGGElement>("[data-lids='closed']");
        const handUp = one<SVGGElement>("[data-hand='up']");
        const handLow = one<SVGGElement>("[data-hand='low']");
        const eye = one<SVGEllipseElement>("[data-client-eye]");
        const bubbles = { us: one("[data-bubble='us']"), client: one("[data-bubble='client']") };
        const texts = { us: one("[data-bubble-text='us']"), client: one("[data-bubble-text='client']") };
        const mouths = {
          us: q("[data-mouth='us']") as unknown as SVGGElement[],
          client: q("[data-mouth='client']") as unknown as SVGGElement[],
        };
        const lights = q("[data-light]") as unknown as SVGGElement[];

        gsap.set(head, { svgOrigin: NECK });
        gsap.set(handUp, { svgOrigin: WRIST_UP });
        gsap.set(handLow, { svgOrigin: WRIST_LOW });
        gsap.set([bubbles.us, bubbles.client], { autoAlpha: 0, scale: 0.6 });
        gsap.set(bubbles.us, { transformOrigin: "12% 100%" });
        gsap.set(bubbles.client, { transformOrigin: "88% 100%" });

        let seed = 11;
        const rand = () => ((seed = (seed * 9301 + 49297) % 233280), seed / 233280);
        const pick = (table: [Shape, number][]) => {
          let r = rand();
          for (const [shape, w] of table) if ((r -= w) <= 0) return shape;
          return table[0][0];
        };
        const level = (shape: Shape) => (shape === "oo" ? 3 : LEVELS.indexOf(shape));

        /* --- faces --- */
        const blinkUs = () =>
          gsap
            .timeline()
            .set(half, { opacity: 1 }, 0)
            .set(half, { opacity: 0 }, 0.05)
            .set(shut, { opacity: 1 }, 0.05)
            .set(shut, { opacity: 0 }, 0.15)
            .set(half, { opacity: 1 }, 0.15)
            .set(half, { opacity: 0 }, 0.22);
        const blinkClient = () =>
          gsap
            .timeline()
            .to(eye, { attr: { ry: 0.45 }, duration: 0.06, ease: "power1.in" })
            .to(eye, { attr: { ry: CLIENT_EYE.ry }, duration: 0.1, ease: "power1.out" }, 0.13);

        /** Lips in time: each syllable opens to its vowel (through one in-between when the jump is big), then its consonant. */
        const talk = (tl: gsap.core.Timeline, who: "us" | "client", at: number, duration: number) => {
          const ms = mouths[who];
          const shapeAt = (shape: Shape, t: number) => {
            // the client's "closed" is his painted, shut mouth
            const s = who === "client" && shape === "closed" ? "rest" : shape;
            ms.forEach((m) => tl.set(m, { opacity: m.dataset.shape === s ? 1 : 0 }, t));
          };
          let t = 0;
          let now: Shape = "rest";
          const show = (shape: Shape, hold: number) => {
            if (shape !== now) shapeAt(shape, at + t);
            now = shape;
            t += hold;
          };
          const go = (target: Shape, hold: number) => {
            if (Math.abs(level(target) - level(now)) >= 3) show(LEVELS[Math.round((level(target) + level(now)) / 2)], 0.05);
            show(target, hold);
          };
          while (t < duration) {
            go(pick(VOWELS), 0.1 + rand() * 0.06);
            if (rand() < 0.65) go(pick(CONSONANTS), 0.07 + rand() * 0.04);
            if (rand() < 0.1) go("closed", 0.14 + rand() * 0.08);
          }
          go("rest", 0);
        };

        /** The shelves light up one after another, every award lifting in turn. */
        const sweep = (tl: gsap.core.Timeline, at: number) => {
          SHELVES.forEach((_, s) => {
            const on = PLACED.filter((p) => p.shelf === s).map((p) => p.award);
            tl.call(() => setTalked(on), [], at + s * 0.55);
            tl.to(lights[s], { opacity: 1, duration: 0.3, ease: "power2.out" }, at + s * 0.55);
            tl.to(lights[s], { opacity: 0.35, duration: 0.6, ease: "power2.inOut" }, at + s * 0.55 + 0.6);
          });
          tl.call(() => setTalked([]), [], at + SHELVES.length * 0.55 + 0.4);
          tl.to(lights, { opacity: 0, duration: 0.6 }, at + SHELVES.length * 0.55 + 0.4);
        };

        /* --- one turn of the conversation --- */
        const turnFor = (i: number) => {
          const turn = cabinetTalk[i];
          const who = turn.who;
          const other = who === "us" ? "client" : "us";
          const say = Math.max(1.6, turn.text.length * 0.052);
          const tl = gsap.timeline();
          tl.call(() => void (texts[who].textContent = turn.text), [], 0)
            .to(bubbles[other], { autoAlpha: 0, scale: 0.8, duration: 0.25, ease: "power2.in" }, 0)
            .fromTo(bubbles[who], { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: "back.out(2.2)" }, 0.15);
          talk(tl, who, 0.35, say);

          if (who === "us") {
            // his head goes with the words, and a small nod to finish
            let h = 0;
            while (h < say - 0.3) {
              const d = 0.36 + rand() * 0.3;
              tl.to(head, { rotation: (rand() - 0.45) * 2.2, y: rand() * 1.6, duration: d, ease: "sine.inOut" }, 0.35 + h);
              h += d;
            }
            tl.to(head, { rotation: 1.4, y: 1.5, duration: 0.24, ease: "sine.inOut" }, 0.35 + say).to(head, { rotation: 0, y: 0, duration: 0.45, ease: "sine.inOut" }, 0.59 + say);
            // his palm offers it, rising a little as he speaks
            tl.to(handLow, { rotation: -6, duration: 0.5, ease: "sine.inOut" }, 0.4).to(handLow, { rotation: 0, duration: 0.7, ease: "sine.inOut" }, 0.4 + say * 0.8);
          } else {
            // the client finishes his question; our man listens, then nods
            tl.to(head, { rotation: 2, y: 2, duration: 0.3, ease: "sine.inOut" }, 0.35 + say).to(head, { rotation: 0, y: 0, duration: 0.5, ease: "sine.inOut" }, 0.65 + say);
          }
          if (i === 0) tl.to(brows, { y: -2.5, duration: 0.22, ease: "back.out(2)" }, 0.4).to(brows, { y: 0, duration: 0.45, ease: "power2.inOut" }, 1.4);

          // what's being talked about lights up, and his hand turns to it
          if (turn.show === "all") {
            sweep(tl, 0.5);
            tl.to(handUp, { rotation: POINT[0], duration: 0.5, ease: "sine.inOut" }, 0.5);
            tl.to(handUp, { rotation: POINT[3], duration: 1.6, ease: "sine.inOut" }, 1.0);
            tl.to(handUp, { rotation: 0, duration: 0.6, ease: "sine.inOut" }, 2.8);
          } else if (turn.show) {
            const shown = turn.show;
            const shelf = placedOf(shown[0]).shelf;
            tl.call(() => setTalked(shown), [], 0.4);
            tl.to(lights[shelf], { opacity: 1, duration: 0.4 }, 0.4);
            tl.to(handUp, { rotation: POINT[shelf], duration: 0.55, ease: "back.out(1.6)" }, 0.35);
            tl.to(handUp, { rotation: POINT[shelf] - 2.5, duration: 0.18, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0.95);
            tl.call(() => setTalked([]), [], say + 2.2);
            tl.to(lights[shelf], { opacity: 0, duration: 0.5 }, say + 2.2);
            tl.to(handUp, { rotation: 0, duration: 0.7, ease: "sine.inOut" }, say + 2.2);
          }
          tl.add(who === "us" ? blinkUs() : blinkClient(), 0.6 + say);
          tl.to({}, { duration: 0.01 }, say + 2.6); // the pause before the reply
          return tl;
        };

        let running = false;
        let turn: gsap.core.Timeline | undefined;
        const play = (i: number) => {
          turn = turnFor(i);
          turn.eventCallback("onComplete", () => play((i + 1) % cabinetTalk.length));
          if (!running) turn.pause();
        };

        /* --- idle: breathing, and blinks on their own clocks --- */
        const idle = gsap.fromTo(handLow, { y: 0 }, { y: -1.2, duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true });
        const clocks: gsap.core.Tween[] = [];
        const blinkClock = (blink: () => gsap.core.Timeline, min: number, span: number, double: number) => {
          const next = () => {
            clocks.push(
              gsap.delayedCall(min + Math.random() * span, () => {
                if (running) {
                  blink();
                  if (Math.random() < double) gsap.delayedCall(0.3, blink);
                }
                next();
              }),
            );
          };
          next();
        };

        /* --- run only once entered, on screen and with the tab visible --- */
        let entered = false;
        let onScreen = true;
        const sync = () => {
          running = entered && onScreen && !document.hidden;
          [turn, idle].forEach((a) => a && (running ? a.resume() : a.pause()));
        };
        const st = ScrollTrigger.create({ trigger: root, start: "top bottom", end: "bottom top", onToggle: (self) => ((onScreen = self.isActive), sync()) });
        document.addEventListener("visibilitychange", sync);

        let start: gsap.core.Tween | undefined;
        const stopWaiting = afterIntro(() => {
          start = gsap.delayedCall(0.8, () => {
            entered = true;
            play(0);
            sync();
            blinkClock(blinkUs, 2, 3.5, 0.16);
            blinkClock(blinkClient, 2.6, 3.8, 0);
          });
        });

        return () => {
          stopWaiting();
          st.kill();
          start?.kill();
          clocks.forEach((c) => c.kill());
          turn?.kill();
          idle.kill();
          gsap.killTweensOf([head, brows, half, shut, handUp, handLow, eye, bubbles.us, bubbles.client, ...lights, ...mouths.us, ...mouths.client]);
          gsap.set([head, brows, handUp, handLow], { clearProps: "transform" });
          document.removeEventListener("visibilitychange", sync);
          setTalked([]);
        };
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className="@container relative w-full" style={{ aspectRatio: `${VIEW.w} / ${VIEW.h}` }}>
      <div role="img" aria-label={alt} title={alt} className="absolute inset-0">
        <svg aria-hidden="true" viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`} className="absolute inset-0 size-full overflow-visible">
          <defs>
            <radialGradient id="cab-glow">
              <stop offset="0" stopColor="#ffd88a" stopOpacity="0.95" />
              <stop offset="0.55" stopColor="#ffc864" stopOpacity="0.35" />
              <stop offset="1" stopColor="#ffc864" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="cab-beam" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff1c9" stopOpacity="0.75" />
              <stop offset="1" stopColor="#fff1c9" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* the floor under them */}
          <ellipse cx={800} cy={1006} rx={720} ry={22} fill="rgb(61 41 20 / 0.18)" style={{ filter: "blur(12px)" }} />
          <Img b={IMG.base} />

          {/* each shelf's downlights, brightening when its awards are on */}
          {SHELVES.map((s, i) => (
            <g key={i} data-light opacity={0} style={{ mixBlendMode: "screen" }}>
              {LIGHT_X.map((x) => (
                <polygon key={x} points={`${x - 16},${s.top - 8} ${x + 16},${s.top - 8} ${x + 120},${s.bottom} ${x - 120},${s.bottom}`} fill="url(#cab-beam)" />
              ))}
            </g>
          ))}

          {/* the awards on the shelves */}
          {PLACED.map((p) => {
            const on = showing.includes(p.award);
            return (
              <g key={p.award}>
                <ellipse
                  cx={p.cx}
                  cy={p.y + p.h * 0.55}
                  rx={p.w * 0.95 + 26}
                  ry={p.h * 0.75}
                  fill="url(#cab-glow)"
                  className="transition-opacity duration-500"
                  opacity={on ? 1 : 0}
                />
                <ellipse cx={p.cx} cy={p.y + p.h - 1} rx={p.w * 0.52} ry={4} fill="rgb(61 41 20 / 0.35)" style={{ filter: "blur(2px)" }} />
                <g
                  className="transition-[scale,translate] duration-500 ease-[cubic-bezier(.3,1.6,.5,1)]"
                  style={{ transformOrigin: `${p.cx}px ${p.y + p.h}px`, scale: on ? "1.1" : "1", translate: on ? "0 -4px" : "0 0" } as CSSProperties}
                >
                  <image href={p.img.src} x={p.x} y={p.y} width={p.w} height={p.h} preserveAspectRatio="none" style={{ filter: "drop-shadow(0 3px 3px rgb(40 26 10 / 0.35))" }} />
                </g>
              </g>
            );
          })}

          {/* our man's hands */}
          <g data-hand="low">
            <Img b={IMG.handLow} />
          </g>
          <g data-hand="up">
            <Img b={IMG.handUp} />
          </g>

          {/* our man's head */}
          <g data-head>
            <Img b={IMG.head} />
            <g data-brows>
              <Img b={IMG.brows} />
            </g>
            {MOUTHS.us.map((m) => (
              <g key={m.shape} data-mouth="us" data-shape={m.shape} opacity={0}>
                <Img b={m.b} />
              </g>
            ))}
            <g data-lids="half" opacity={0}>
              <Img b={IMG.half} />
            </g>
            <g data-lids="closed" opacity={0}>
              <Img b={IMG.closed} />
            </g>
          </g>

          {/* the client's mouth and eye */}
          {MOUTHS.client.map((m) => (
            <g key={m.shape} data-mouth="client" data-shape={m.shape} opacity={0}>
              <Img b={m.b} />
            </g>
          ))}
          <ellipse data-client-eye cx={CLIENT_EYE.cx} cy={CLIENT_EYE.cy} rx={CLIENT_EYE.rx} ry={CLIENT_EYE.ry} fill="#2a1c17" />
        </svg>
      </div>

      {/* point at an award (or tab to it, or tap it) to light it and read its card */}
      {PLACED.map((p) => (
        <button
          key={p.award}
          type="button"
          aria-label={awards[p.award].title}
          aria-pressed={picked === p.award}
          onPointerEnter={(e) => e.pointerType === "mouse" && setPicked(p.award)}
          onPointerLeave={(e) => e.pointerType === "mouse" && setPicked(null)}
          onFocus={() => setPicked(p.award)}
          onBlur={() => setPicked(null)}
          onClick={() => setPicked((v) => (v === p.award ? null : p.award))}
          className="absolute cursor-pointer rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-brand-red"
          style={{ left: px(p.x - 6), top: py(p.y - 6), width: `${((p.w + 12) / VIEW.w) * 100}%`, height: `${((p.h + 10) / VIEW.h) * 100}%` }}
        />
      ))}

      {/* the award's label card, popping out above it */}
      <div
        aria-hidden={card ? undefined : true}
        aria-live="polite"
        className={cn(
          "pointer-events-none absolute z-10 w-[25cqw] -translate-x-1/2 -translate-y-full transition-[opacity,scale] duration-300 ease-[cubic-bezier(.3,1.6,.5,1)]",
          card ? "scale-100 opacity-100" : "scale-75 opacity-0",
        )}
        style={card ? { left: px(Math.min(Math.max(card.cx, 700), 940)), top: py(card.y - 10), transformOrigin: "50% 100%" } : { left: px(820), top: py(200) }}
      >
        {card && (
          <div className="rounded-[1.2cqw] border-2 border-[#ead9bf] bg-[#fffaf1] p-[1.1cqw] shadow-[0_10px_22px_rgb(61_41_20/0.25)]">
            <div className="relative flex h-[13cqw] items-end justify-center rounded-[0.7cqw] bg-[radial-gradient(circle_at_50%_70%,#fff3d6,#f3e2c4)]">
              <Image src={card.img} alt={awards[card.award].title} title={awards[card.award].title} aria-hidden="true" sizes="160px" className="h-[92%] w-auto max-w-[94%] object-contain drop-shadow-[0_4px_4px_rgb(40_26_10/0.3)]" />
            </div>
            <p className="mt-[0.8cqw] font-typewriter text-[clamp(7px,1.25cqw,10px)] leading-tight font-bold tracking-[0.12em] text-terracotta-deep uppercase">
              On our shelf
            </p>
            <p className="mt-[0.3cqw] font-instrument text-[clamp(9px,1.7cqw,13px)] leading-[1.2] font-bold text-[#1b2150]">{awards[card.award].title}</p>
          </div>
        )}
      </div>

      {/* the speech bubbles: ours over his head, the client's over his */}
      {(["us", "client"] as const).map((who) => (
        <div
          key={who}
          aria-hidden="true"
          className="pointer-events-none absolute w-[36%] -translate-y-full @[520px]:w-[27%]"
          style={who === "us" ? { left: px(100), top: py(170) } : { right: `${((VIEW.x + VIEW.w - 1525) / VIEW.w) * 100}%`, top: py(196) }}
        >
          <div
            data-bubble={who}
            className={cn(
              "relative rounded-[1.1em] border-2 px-[0.95em] py-[0.6em] font-inter text-[clamp(9px,1.95cqw,15px)] leading-[1.3] font-semibold tracking-[-0.2px] shadow-[0_8px_18px_rgb(61_41_20/0.2)]",
              who === "us" ? "border-[#ead9bf] bg-[#fffaf1] text-[#1b2150]" : "border-[#d9cbb2] bg-white text-ink-warm",
            )}
          >
            <span className="mb-[0.25em] block font-inter text-[0.62em] font-bold tracking-[0.12em] text-terracotta-deep uppercase">{who === "us" ? "CTM team" : "Client"}</span>
            <span data-bubble-text={who}>{(cabinetTalk.find((t) => t.who === who) ?? cabinetTalk[0]).text}</span>
            <span
              className={cn(
                "absolute -bottom-[0.45em] size-[0.85em] rotate-45 border-r-2 border-b-2",
                who === "us" ? "left-[1.6em] border-[#ead9bf] bg-[#fffaf1]" : "right-[1.6em] border-[#d9cbb2] bg-white",
              )}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export default HeroCabinet;
