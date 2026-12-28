"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { cn } from "@/lib/utils/cn";
import { clientCases } from "@/features/home/constants/creativePlayground.constants";
import baseImg from "@/public/images/website/clients/presentation/base.webp";
import empHeadImg from "@/public/images/website/clients/presentation/emp-head.webp";
import empBrowsImg from "@/public/images/website/clients/presentation/emp-brows.webp";
import lidHalf from "@/public/images/website/clients/presentation/emp-lid-half.webp";
import lidClosed from "@/public/images/website/clients/presentation/emp-lid-closed.webp";
import empHandImg from "@/public/images/website/clients/presentation/emp-hand.webp";
import empSmall from "@/public/images/website/clients/presentation/emp-mouth-small.webp";
import empMid from "@/public/images/website/clients/presentation/emp-mouth-mid.webp";
import empOpen from "@/public/images/website/clients/presentation/emp-mouth-open.webp";
import empWide from "@/public/images/website/clients/presentation/emp-mouth-wide.webp";
import empOo from "@/public/images/website/clients/presentation/emp-mouth-oo.webp";
import cliHeadImg from "@/public/images/website/clients/presentation/cli-head.webp";
import cliBrowsImg from "@/public/images/website/clients/presentation/cli-brows.webp";
import cliHandImg from "@/public/images/website/clients/presentation/cli-hand.webp";
import cliSmall from "@/public/images/website/clients/presentation/cli-mouth-small.webp";
import cliMid from "@/public/images/website/clients/presentation/cli-mouth-mid.webp";
import cliOpen from "@/public/images/website/clients/presentation/cli-mouth-open.webp";
import cliWide from "@/public/images/website/clients/presentation/cli-mouth-wide.webp";
import cliOo from "@/public/images/website/clients/presentation/cli-mouth-oo.webp";
import { clientsHero, presentationBuildings, presentationTalk } from "../constants/clients.constants";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/*
 * The property presentation ("Paper-Craft Property Presentation.png", 1671 × 941),
 * cut into layers in public/images/website/clients/presentation by
 * scripts/clients/cut.py: the scene (her presenting hand lifted off), our
 * colleague's head (brows painted out), her brow, a half-shut and a shut lid,
 * five mouth shapes (her lips are painted shut; drawn with teeth) and her open palm; the client's
 * head, brow, five mouth shapes and the hand on his chin. The client's eye is
 * drawn here: the creative leaves his lens empty. The view adds room above the
 * two of them for the talk.
 */
const VIEW = { x: 60, y: -150, w: 1600, h: 1091 };
const px = (x: number) => `${((x - VIEW.x) / VIEW.w) * 100}%`;
const py = (y: number) => `${((y - VIEW.y) / VIEW.h) * 100}%`;

type Box = { src: string; x: number; y: number; w: number; h: number };
const box = (src: { src: string }, x: number, y: number, w: number, h: number): Box => ({ src: src.src, x, y, w, h });
const IMG = {
  base: box(baseImg, 0, 0, 1671, 941),
  empHead: box(empHeadImg, 286, 34, 110, 118),
  empBrows: box(empBrowsImg, 336, 72, 30, 17),
  half: box(lidHalf, 333, 83, 45, 16),
  closed: box(lidClosed, 333, 83, 45, 16),
  empHand: box(empHandImg, 516, 158, 124, 80),
  cliHead: box(cliHeadImg, 1404, 14, 144, 158),
  cliBrows: box(cliBrowsImg, 1427, 78, 33, 19),
  cliHand: box(cliHandImg, 1393, 133, 69, 67),
};

/** Mouths from shut to wide open. Both have their lips painted shut: "rest" is shut, no frame on top. */
const LEVELS = ["rest", "small", "mid", "open", "wide"] as const;
type Shape = (typeof LEVELS)[number] | "oo";
const EMP_MB = [338, 112, 40, 38] as const;
const CLI_MB = [1424, 117, 32, 29] as const;
const MOUTHS = {
  us: [
    { shape: "small", b: box(empSmall, ...EMP_MB) },
    { shape: "mid", b: box(empMid, ...EMP_MB) },
    { shape: "open", b: box(empOpen, ...EMP_MB) },
    { shape: "wide", b: box(empWide, ...EMP_MB) },
    { shape: "oo", b: box(empOo, ...EMP_MB) },
  ],
  client: [
    { shape: "small", b: box(cliSmall, ...CLI_MB) },
    { shape: "mid", b: box(cliMid, ...CLI_MB) },
    { shape: "open", b: box(cliOpen, ...CLI_MB) },
    { shape: "wide", b: box(cliWide, ...CLI_MB) },
    { shape: "oo", b: box(cliOo, ...CLI_MB) },
  ],
} satisfies Record<"us" | "client", { shape: Exclude<Shape, "rest">; b: Box }[]>;
/** Conversational speech: mostly half-open vowels, a wide one now and then, lips meeting on m/b/p. */
const VOWELS: [Shape, number][] = [
  ["mid", 0.34],
  ["open", 0.22],
  ["small", 0.2],
  ["oo", 0.12],
  ["wide", 0.12],
];
const CONSONANTS: [Shape, number][] = [
  ["rest", 0.5],
  ["small", 0.5],
];

/** Pivots: her neck and wrist; his neck and wrist. */
const EMP_NECK = "345 148";
const EMP_WRIST = "526 213";
const CLI_NECK = "1478 168";
const CLI_WRIST = "1412 197";
/** His brow turns about its outer end, so the front of it settles down (focused, not worried). */
const CLI_BROW_OUTER = "1455 91";

/** The client's eye, drawn in his empty lens: the lash line and the iris, looking down at the table. */
const CLI_EYE = { cx: 1436.9, cy: 98.6, rx: 1.75, ry: 2.15 };

/**
 * The eight buildings: the middle of each roof (cx, roof = its top) and its
 * plot (the green base under it), in the creative's px. 0-3 back row, 4-7 front.
 */
const BUILDINGS = [
  { cx: 555, roof: 354, plot: [430, 380, 660, 505] },
  { cx: 732, roof: 324, plot: [620, 340, 860, 475] },
  { cx: 935, roof: 301, plot: [820, 315, 1060, 445] },
  { cx: 1105, roof: 277, plot: [995, 295, 1230, 420] },
  { cx: 708, roof: 482, plot: [565, 500, 840, 610] },
  { cx: 894, roof: 463, plot: [790, 480, 1010, 600] },
  { cx: 1060, roof: 452, plot: [960, 465, 1200, 585] },
  { cx: 1250, roof: 407, plot: [1130, 420, 1390, 545] },
] as const;
/** The rooftop signboards: size and the posts they stand on (creative px). */
const BOARD = { w: 120, h: 56, post: 13 };
const boardTop = (b: number) => BUILDINGS[b].roof + 4 - BOARD.post - BOARD.h;
/** Where each building's case is in `clientCases`. */
const CASES = presentationBuildings.map((i) => clientCases[i]);
const ALL = BUILDINGS.map((_, i) => i);

/** How far her open palm turns down to offer each building (deg): the nearer and lower, the further. */
const OFFER = BUILDINGS.map((b) => Math.max(-3, Math.min(14, (b.roof - 260) * 0.055 + (1100 - b.cx) * 0.006)));

function Img({ b }: { b: Box }) {
  return <image href={b.src} x={b.x} y={b.y} width={b.w} height={b.h} preserveAspectRatio="none" />;
}

/** How long a tapped building holds the talk (s). */
const HOLD_SECONDS = 9;

/** Her line introducing a building, by its turn in the talk (every building has one). */
const introOf = (b: number) => presentationTalk.findIndex((t) => t.who === "us" && Array.isArray(t.show) && t.show[0] === b);

/**
 * 01 · Clients hero scene: the property presentation.
 *
 * Our colleague walks a client round a table of eight model buildings, each one
 * of our premium clients with its logo on a rooftop signboard. They talk it
 * through in turn (a speech bubble over whoever is speaking): she introduces a
 * client, he thinks it over and asks about the next. The building being talked
 * about lights up (a warm spotlight, its signboard pops up) and its card pops
 * out above it with the campaign; at the welcome and the close the signboards
 * pop one after another.
 *
 * Both talk with their lips in time (whole mouth shapes, switched like
 * syllables). Her head goes with her words, her brows lift as she welcomes
 * him, and her open palm turns to offer the building she's on about. He
 * listens with his hand on his chin: before he speaks a thought cloud rises,
 * his brow lifts, his fingers rub his chin and his head tilts. Both blink on
 * their own clocks.
 *
 * Point at a building (or tab to it) to light it and read its card. Tap it (or
 * press Enter) and she turns to it and introduces that client; the talk waits
 * there until it's tapped again or HOLD_SECONDS pass, then goes on.
 * Below 560px of scene the talk and the card drop under the scene, as a chat.
 * Runs only on screen with the tab visible. Reduced motion: the still scene;
 * buildings still light and show their cards when pointed at.
 */
function HeroPresentation({ alt }: { alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState<number | null>(null);
  /* the picked building was tapped: she introduces it, and the talk waits */
  const [tapped, setTapped] = useState(false);
  const introduce = useRef<((building: number | null) => void) | null>(null);
  const [talked, setTalked] = useState<number[]>([]);
  const [lines, setLines] = useState({ us: presentationTalk[0].text, client: presentationTalk.find((t) => t.who === "client")?.text ?? "" });
  const showing = picked !== null ? [picked] : talked;
  const card = showing.length === 1 ? showing[0] : null;
  const cardCase = card !== null ? CASES[card] : null;

  const release = () => {
    setPicked(null);
    setTapped(false);
  };
  const tap = (i: number) => {
    const again = tapped && picked === i;
    setPicked(again ? null : i);
    setTapped(!again);
    if (!again) setLines((l) => ({ ...l, us: presentationTalk[introOf(i)].text }));
  };

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const q = gsap.utils.selector(root);
      const one = <T extends Element = HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const empHead = one<SVGGElement>("[data-head='us']");
        const cliHead = one<SVGGElement>("[data-head='client']");
        const empBrows = one<SVGGElement>("[data-brows='us']");
        const cliBrows = one<SVGGElement>("[data-brows='client']");
        const half = one<SVGGElement>("[data-lids='half']");
        const shut = one<SVGGElement>("[data-lids='closed']");
        const palm = one<SVGGElement>("[data-hand='us']");
        const chinHand = one<SVGGElement>("[data-hand='client']");
        const eye = one<SVGGElement>("[data-client-eye]");
        const iris = one<SVGEllipseElement>("[data-client-iris]");
        const cloud = one<SVGGElement>("[data-cloud]");
        const cloudDots = q("[data-cloud-dot]");
        const bubbles = { us: q("[data-bubble='us']"), client: q("[data-bubble='client']") };
        const mouths = { us: q("[data-mouth='us']") as unknown as SVGGElement[], client: q("[data-mouth='client']") as unknown as SVGGElement[] };

        gsap.set(empHead, { svgOrigin: EMP_NECK });
        gsap.set(cliHead, { svgOrigin: CLI_NECK });
        gsap.set(palm, { svgOrigin: EMP_WRIST });
        gsap.set(chinHand, { svgOrigin: CLI_WRIST });
        gsap.set(cliBrows, { svgOrigin: CLI_BROW_OUTER });
        gsap.set(eye, { svgOrigin: `${CLI_EYE.cx} ${CLI_EYE.cy - 1}` });
        gsap.set(cloud, { svgOrigin: "1405 40", scale: 0.4, autoAlpha: 0 });
        gsap.set([...bubbles.us, ...bubbles.client], { autoAlpha: 0, scale: 0.6 });
        gsap.set(bubbles.us, { transformOrigin: "30% 100%" });
        gsap.set(bubbles.client, { transformOrigin: "75% 100%" });

        let seed = 17;
        const rand = () => ((seed = (seed * 9301 + 49297) % 233280), seed / 233280);
        const pick = (table: [Shape, number][]) => {
          let r = rand();
          for (const [shape, w] of table) if ((r -= w) <= 0) return shape;
          return table[0][0];
        };
        const level = (shape: Shape) => (shape === "oo" ? 2 : LEVELS.indexOf(shape));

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
          gsap.timeline().to(eye, { scaleY: 0.12, duration: 0.06, ease: "power1.in" }).to(eye, { scaleY: 1, duration: 0.1, ease: "power1.out" }, 0.13);

        /** Lips in time: each syllable opens to its vowel (through one in-between when the jump is big), then its consonant. */
        const talk = (tl: gsap.core.Timeline, who: "us" | "client", at: number, duration: number) => {
          const ms = mouths[who];
          const shapeAt = (shape: Shape, t: number) => ms.forEach((m) => tl.set(m, { opacity: m.dataset.shape === shape ? 1 : 0 }, t));
          let t = 0;
          let now: Shape = "rest";
          const show = (shape: Shape, hold: number) => {
            if (shape !== now) shapeAt(shape, at + t);
            now = shape;
            t += hold;
          };
          const go = (target: Shape, hold: number) => {
            if (Math.abs(level(target) - level(now)) >= 2) show(LEVELS[Math.round((level(target) + level(now)) / 2)], 0.05);
            show(target, hold);
          };
          while (t < duration) {
            go(pick(VOWELS), 0.11 + rand() * 0.07);
            if (rand() < 0.6) go(pick(CONSONANTS), 0.07 + rand() * 0.04);
            if (rand() < 0.12) go("rest", 0.16 + rand() * 0.1); // a breath between words
          }
          go("rest", 0);
        };

        /** He thinks it over: a thought cloud, his brow up, his fingers rubbing his chin, his head tilting. */
        const think = (tl: gsap.core.Timeline, at: number, length: number) => {
          tl.to(cloud, { autoAlpha: 1, scale: 1, duration: 0.45, ease: "back.out(2)" }, at)
            .fromTo(
              cloudDots,
              { y: 0 },
              { y: -6, duration: 0.25, ease: "sine.inOut", stagger: { each: 0.12, yoyo: true, repeat: Math.max(1, Math.round(length / 0.5)) } },
              at + 0.3,
            )
            .to(cliBrows, { y: 0.8, rotation: -3, duration: 0.35, ease: "sine.out" }, at + 0.1)
            .to(cliHead, { rotation: -2.2, y: 1, duration: 0.6, ease: "sine.inOut" }, at)
            .to(chinHand, { rotation: -2.5, duration: 0.6, ease: "sine.inOut" }, at)
            .to(chinHand, { rotation: 1.5, duration: 0.32, ease: "sine.inOut", yoyo: true, repeat: 3 }, at + 0.6)
            .to(chinHand, { rotation: 0, duration: 0.4, ease: "sine.inOut" }, at + 0.6 + 0.32 * 4);
        };

        /** The signboards pop one after another, back row first. */
        const sweep = (tl: gsap.core.Timeline, at: number) => {
          ALL.forEach((b, k) => tl.call(() => setTalked([b]), [], at + k * 0.32));
          tl.call(() => setTalked(ALL), [], at + ALL.length * 0.32);
          tl.call(() => setTalked([]), [], at + ALL.length * 0.32 + 1.2);
        };

        /* --- one turn of the conversation --- */
        const turnFor = (i: number) => {
          const turn = presentationTalk[i];
          const who = turn.who;
          const other = who === "us" ? "client" : "us";
          const say = Math.max(1.6, turn.text.length * 0.052);
          const nextIsClient = presentationTalk[(i + 1) % presentationTalk.length].who === "client";
          const tl = gsap.timeline();
          tl.call(() => setLines((l) => ({ ...l, [who]: turn.text })), [], 0)
            .to(bubbles[other], { autoAlpha: 0, scale: 0.8, duration: 0.25, ease: "power2.in" }, 0)
            .fromTo(bubbles[who], { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: "back.out(2.2)" }, 0.15);
          talk(tl, who, 0.35, say);

          if (who === "us") {
            // the client stops thinking out loud and listens
            tl.to(cloud, { autoAlpha: 0, scale: 0.5, duration: 0.25 }, 0)
              .to(cliBrows, { y: 0, rotation: 0, duration: 0.4, ease: "power2.inOut" }, 0.1)
              .to(cliHead, { rotation: 0, y: 0, duration: 0.6, ease: "sine.inOut" }, 0.1);
            // her head goes with the words, and a small nod to finish
            let h = 0;
            while (h < say - 0.3) {
              const d = 0.36 + rand() * 0.3;
              tl.to(empHead, { rotation: (rand() - 0.5) * 2.6, y: rand() * 1.4, duration: d, ease: "sine.inOut" }, 0.35 + h);
              h += d;
            }
            tl.to(empHead, { rotation: 1.6, y: 1.4, duration: 0.24, ease: "sine.inOut" }, 0.35 + say).to(
              empHead,
              { rotation: 0, y: 0, duration: 0.45, ease: "sine.inOut" },
              0.59 + say,
            );
            // her brows lift as she makes her point
            tl.to(empBrows, { y: -2.2, duration: 0.22, ease: "back.out(2)" }, 0.45).to(empBrows, { y: 0, duration: 0.45, ease: "power2.inOut" }, 1.5);
            // he thinks it over before he answers
            if (nextIsClient) think(tl, say + 0.6, 1.8);
          } else {
            // he lowers his hand a touch to speak; she listens, then nods
            tl.to(chinHand, { rotation: -1.2, duration: 0.3, ease: "sine.inOut" }, 0.2)
              .to(cloud, { autoAlpha: 0, scale: 0.5, duration: 0.25 }, 0)
              .to(cliHead, { rotation: 0.8, y: 0, duration: 0.5, ease: "sine.inOut" }, 0.2)
              .to(chinHand, { rotation: 0, duration: 0.5, ease: "sine.inOut" }, say + 0.4)
              // his brow stays level and settled as he talks (it already slopes up at the front: lifting it reads as worry)
              .to(cliBrows, { y: turn.text.startsWith("Hmm") ? 0.6 : -0.6, rotation: turn.text.startsWith("Hmm") ? -2.5 : -1, duration: 0.3, ease: "sine.out" }, 0.3)
              .to(cliBrows, { y: 0, rotation: 0, duration: 0.4 }, say + 0.4)
              .to(empHead, { rotation: 2, y: 2, duration: 0.3, ease: "sine.inOut" }, 0.35 + say)
              .to(empHead, { rotation: 0, y: 0, duration: 0.5, ease: "sine.inOut" }, 0.65 + say);
          }

          // what's being talked about lights up; her palm offers it, his eye goes to it
          if (turn.show === "all") {
            sweep(tl, 0.5);
            tl.to(palm, { rotation: -3, duration: 0.5, ease: "sine.inOut" }, 0.4)
              .to(palm, { rotation: 10, duration: 2.2, ease: "sine.inOut" }, 0.9)
              .to(palm, { rotation: 0, duration: 0.6, ease: "sine.inOut" }, 3.2)
              .to(iris, { x: -0.6, duration: 1.6, ease: "sine.inOut" }, 0.6)
              .to(iris, { x: 0, duration: 0.8, ease: "sine.inOut" }, 3);
          } else if (turn.show) {
            const shown = turn.show;
            const b = shown[0];
            tl.call(() => setTalked(shown), [], 0.4)
              .to(palm, { rotation: OFFER[b], duration: 0.55, ease: "back.out(1.6)" }, 0.35)
              .to(palm, { rotation: OFFER[b] - 2.5, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0.95)
              .to(
                iris,
                { x: Math.max(-0.9, Math.min(0.4, (BUILDINGS[b].cx - 1150) / 500)), y: BUILDINGS[b].roof > 400 ? 0.4 : 0, duration: 0.35, ease: "power2.out" },
                0.5,
              )
              .call(() => setTalked([]), [], say + 2.2)
              .to(palm, { rotation: 0, duration: 0.7, ease: "sine.inOut" }, say + 2.2);
          }
          tl.add(who === "us" ? blinkUs() : blinkClient(), 0.6 + say);
          tl.to({}, { duration: 0.01 }, say + 2.6); // the pause before the reply
          return tl;
        };

        let running = false;
        let turn: gsap.core.Timeline | undefined;
        let held = false; // a tapped building holds the talk after its introduction
        let next = 0;
        const play = (i: number) => {
          next = (i + 1) % presentationTalk.length;
          turn = turnFor(i);
          turn.eventCallback("onComplete", () => {
            turn = undefined;
            if (!held) play(next);
          });
          if (!running) turn.pause();
        };
        introduce.current = (building) => {
          held = building !== null;
          if (building === null) {
            if (entered && !turn) play(next);
            return;
          }
          // drop whatever was being said: lips shut, the thought gone, heads level
          turn?.kill();
          [...mouths.us, ...mouths.client].forEach((m) => gsap.set(m, { opacity: m.dataset.shape === "rest" ? 1 : 0 }));
          gsap.set(cloud, { autoAlpha: 0, scale: 0.4 });
          gsap.to([empHead, cliHead, empBrows, cliBrows, chinHand], { rotation: 0, y: 0, duration: 0.25 });
          gsap.to(iris, { x: 0, y: 0, duration: 0.25 });
          setTalked([]);
          entered = true;
          sync();
          play(introOf(building));
        };

        /* --- idle: her palm breathing, and blinks on their own clocks --- */
        const idle = gsap.fromTo(palm, { y: 0 }, { y: -1.4, duration: 2.2, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true });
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
            if (!held && !turn) play(0);
            sync();
            blinkClock(blinkUs, 2, 3.5, 0.18);
            blinkClock(blinkClient, 2.4, 3.6, 0.1);
          });
        });

        return () => {
          introduce.current = null;
          stopWaiting();
          st.kill();
          start?.kill();
          clocks.forEach((c) => c.kill());
          turn?.kill();
          idle.kill();
          gsap.killTweensOf([
            empHead,
            cliHead,
            empBrows,
            cliBrows,
            half,
            shut,
            palm,
            chinHand,
            eye,
            iris,
            cloud,
            ...cloudDots,
            ...bubbles.us,
            ...bubbles.client,
            ...mouths.us,
            ...mouths.client,
          ]);
          gsap.set([empHead, cliHead, empBrows, cliBrows, palm, chinHand, eye, iris, cloud, ...cloudDots], { clearProps: "transform" });
          document.removeEventListener("visibilitychange", sync);
          setTalked([]);
        };
      });
    },
    { scope: ref },
  );

  useEffect(() => {
    if (!tapped || picked === null) return;
    introduce.current?.(picked);
    const wait = window.setTimeout(release, HOLD_SECONDS * 1000);
    return () => {
      window.clearTimeout(wait);
      introduce.current?.(null);
    };
  }, [tapped, picked]);

  const bubbleClass = (who: "us" | "client") =>
    cn(
      "relative rounded-[1.1em] border-2 px-[0.95em] py-[0.6em] font-inter leading-[1.3] font-semibold tracking-[-0.2px] shadow-[0_8px_18px_rgb(61_41_20/0.2)]",
      who === "us" ? "border-[#ead9bf] bg-[#fffaf1] text-[#1b2150]" : "border-[#d9cbb2] bg-white text-ink-warm",
    );
  const speaker = (who: "us" | "client") => (
    <span className="mb-[0.25em] block font-inter text-[0.62em] font-bold tracking-[0.12em] text-terracotta-deep uppercase">
      {who === "us" ? "CTM team" : "Client"}
    </span>
  );

  return (
    <div ref={ref} className="@container relative w-full">
      <div className="relative w-full" style={{ aspectRatio: `${VIEW.w} / ${VIEW.h}` }}>
        <div role="img" aria-label={alt} title={alt} className="absolute inset-0">
          <svg aria-hidden="true" viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`} className="absolute inset-0 size-full overflow-visible">
            <defs>
              <radialGradient id="pres-glow">
                <stop offset="0" stopColor="#ffe09a" stopOpacity="0.9" />
                <stop offset="0.55" stopColor="#ffcf73" stopOpacity="0.35" />
                <stop offset="1" stopColor="#ffcf73" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="pres-beam" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#fff1c9" stopOpacity="0" />
                <stop offset="0.35" stopColor="#fff1c9" stopOpacity="0.5" />
                <stop offset="1" stopColor="#fff1c9" stopOpacity="0.15" />
              </linearGradient>
            </defs>

            {/* the floor under them */}
            <ellipse cx={850} cy={925} rx={800} ry={20} fill="rgb(61 41 20 / 0.16)" style={{ filter: "blur(12px)" }} />
            <Img b={IMG.base} />

            {/* the lit building: a warm pool on its plot and a spotlight from above */}
            {BUILDINGS.map((b, i) => {
              const on = showing.includes(i);
              const [x0, y0, x1, y1] = b.plot;
              return (
                <g key={i} className="pointer-events-none transition-opacity duration-500" opacity={on ? 1 : 0} style={{ mixBlendMode: "screen" }}>
                  <ellipse cx={(x0 + x1) / 2} cy={(y0 + y1) / 2 + 10} rx={(x1 - x0) / 2 + 20} ry={(y1 - y0) / 2 + 10} fill="url(#pres-glow)" />
                  <polygon points={`${b.cx - 18},${b.roof - 230} ${b.cx + 18},${b.roof - 230} ${b.cx + 95},${y1} ${b.cx - 95},${y1}`} fill="url(#pres-beam)" />
                </g>
              );
            })}

            {/* the rooftop signboards, one client's logo on each */}
            {BUILDINGS.map((b, i) => {
              const on = showing.includes(i);
              const c = CASES[i];
              const x = b.cx - BOARD.w / 2;
              const y = boardTop(i);
              return (
                <g
                  key={i}
                  className="transition-[scale,translate] duration-500 ease-[cubic-bezier(.3,1.6,.5,1)]"
                  style={{ transformOrigin: `${b.cx}px ${b.roof + 4}px`, scale: on ? "1.28" : "1", translate: on ? "0 -8px" : "0 0" } as CSSProperties}
                >
                  <ellipse cx={b.cx} cy={b.roof + 4} rx={BOARD.w * 0.36} ry={3.5} fill="rgb(61 41 20 / 0.3)" style={{ filter: "blur(2px)" }} />
                  <rect x={b.cx - BOARD.w * 0.3 - 2} y={y + BOARD.h - 2} width={4} height={BOARD.post + 2} rx={1} fill="#8a6a4a" />
                  <rect x={b.cx + BOARD.w * 0.3 - 2} y={y + BOARD.h - 2} width={4} height={BOARD.post + 2} rx={1} fill="#8a6a4a" />
                  <rect
                    x={x}
                    y={y}
                    width={BOARD.w}
                    height={BOARD.h}
                    rx={5}
                    fill="#fffaf1"
                    stroke={on ? "#c9a24f" : "#dcc7a6"}
                    strokeWidth={on ? 3 : 2}
                    style={{ filter: "drop-shadow(0 3px 3px rgb(40 26 10 / 0.3))" }}
                  />
                  <image href={c.logo.src} x={x + 7} y={y + 6} width={BOARD.w - 14} height={BOARD.h - 12} preserveAspectRatio="xMidYMid meet" />
                </g>
              );
            })}

            {/* our colleague's open palm */}
            <g data-hand="us">
              <Img b={IMG.empHand} />
            </g>

            {/* our colleague's head */}
            <g data-head="us">
              <Img b={IMG.empHead} />
              <g data-brows="us">
                <Img b={IMG.empBrows} />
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

            {/* the client's head, his eye drawn in the empty lens, and the hand on his chin over it */}
            <g data-head="client">
              <Img b={IMG.cliHead} />
              <g data-brows="client">
                <Img b={IMG.cliBrows} />
              </g>
              {MOUTHS.client.map((m) => (
                <g key={m.shape} data-mouth="client" data-shape={m.shape} opacity={0}>
                  <Img b={m.b} />
                </g>
              ))}
              <g data-client-eye>
                <path d="M1433.9 97.6 Q1437 95.2 1440.4 96.9" fill="none" stroke="#2a1c17" strokeWidth={1.05} strokeLinecap="round" />
                <ellipse data-client-iris cx={CLI_EYE.cx} cy={CLI_EYE.cy} rx={CLI_EYE.rx} ry={CLI_EYE.ry} fill="#2a1c17" />
              </g>
            </g>
            <g data-hand="client">
              <Img b={IMG.cliHand} />
            </g>

            {/* his thought cloud, as he thinks it over */}
            <g data-cloud opacity={0}>
              <circle cx={1407} cy={46} r={5} fill="#fffaf1" stroke="#d9cbb2" strokeWidth={2} />
              <circle cx={1392} cy={26} r={8} fill="#fffaf1" stroke="#d9cbb2" strokeWidth={2} />
              <path
                d="M1310 -6 q-6 -26 22 -30 q10 -22 38 -12 q22 -16 40 6 q28 2 22 28 q8 24 -22 26 q-14 18 -40 6 q-26 14 -40 -6 q-28 -2 -20 -18z"
                fill="#fffaf1"
                stroke="#d9cbb2"
                strokeWidth={2.5}
                style={{ filter: "drop-shadow(0 6px 8px rgb(61 41 20 / 0.18))" }}
              />
              {[1338, 1361, 1384].map((x) => (
                <circle key={x} data-cloud-dot cx={x} cy={-12} r={5.5} fill="#a2502a" />
              ))}
            </g>
          </svg>
        </div>

        {/* point at a building (or tab to it, or tap it) to light it and read its card */}
        {BUILDINGS.map((b, i) => {
          const x0 = b.cx - BOARD.w / 2 - 6;
          const y0 = boardTop(i) - 6;
          const [, , , y1] = b.plot;
          return (
            <button
              key={i}
              type="button"
              aria-label={`${CASES[i].client}: ${CASES[i].file.campaign}`}
              aria-pressed={picked === i}
              onPointerEnter={(e) => e.pointerType === "mouse" && setPicked(i)}
              onPointerLeave={(e) => e.pointerType === "mouse" && release()}
              // (keyboard only: a tap focuses the button too, and picking here made the tap's click un-pick it)
              onFocus={(e) => e.currentTarget.matches(":focus-visible") && setPicked(i)}
              onBlur={release}
              onClick={() => tap(i)}
              className="absolute cursor-pointer rounded-md outline-none focus-visible:ring-2 focus-visible:ring-brand-red"
              style={{ left: px(x0), top: py(y0), width: `${((BOARD.w + 12) / VIEW.w) * 100}%`, height: `${((y1 - 30 - y0) / VIEW.h) * 100}%` }}
            />
          );
        })}

        {/* the building's card, popping out above it (from 560px of scene) */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute z-10 hidden w-[31cqw] -translate-x-1/2 -translate-y-full transition-[opacity,scale] duration-300 ease-[cubic-bezier(.3,1.6,.5,1)] @[560px]:block",
            cardCase ? "scale-100 opacity-100" : "scale-75 opacity-0",
          )}
          style={
            card !== null
              ? { left: px(Math.min(Math.max(BUILDINGS[card].cx, 860), 1170)), top: py(boardTop(card) - 12), transformOrigin: "50% 100%" }
              : { left: px(900), top: py(260) }
          }
        >
          {cardCase && <CaseCard c={cardCase} />}
        </div>

        {/* the speech bubbles over their heads (from 560px of scene) */}
        {(["us", "client"] as const).map((who) => (
          <div
            key={who}
            aria-hidden="true"
            className="pointer-events-none absolute hidden w-[29%] -translate-y-full @[560px]:block @[820px]:w-[26%]"
            style={who === "us" ? { left: px(150), top: py(22) } : { right: `${((VIEW.x + VIEW.w - 1640) / VIEW.w) * 100}%`, top: py(6) }}
          >
            <div data-bubble={who} className={cn(bubbleClass(who), "text-[clamp(10px,1.85cqw,15px)]")}>
              {speaker(who)}
              <span>{lines[who]}</span>
              <span
                className={cn(
                  "absolute -bottom-[0.45em] size-[0.85em] rotate-45 border-r-2 border-b-2",
                  who === "us" ? "left-[38%] border-[#ead9bf] bg-[#fffaf1]" : "right-[30%] border-[#d9cbb2] bg-white",
                )}
              />
            </div>
          </div>
        ))}
      </div>

      {/* under 560px of scene: the talk as a chat, and the card, under the scene */}
      <div aria-hidden="true" className="mt-3 @[560px]:hidden">
        <div className="grid">
          {(["us", "client"] as const).map((who) => (
            <div key={who} className={cn("col-start-1 row-start-1 flex", who === "us" ? "justify-start" : "justify-end")}>
              <div
                data-bubble={who}
                className={cn(bubbleClass(who), "max-w-[82%] self-start text-[13px]")}
                style={{ transformOrigin: who === "us" ? "15% 0%" : "85% 0%" }}
              >
                {speaker(who)}
                <span>{lines[who]}</span>
                <span
                  className={cn(
                    "absolute -top-[0.45em] size-[0.85em] rotate-45 border-t-2 border-l-2",
                    who === "us" ? "left-[1.6em] border-[#ead9bf] bg-[#fffaf1]" : "right-[1.6em] border-[#d9cbb2] bg-white",
                  )}
                />
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 min-h-[92px]">
          {cardCase ? (
            <CaseCard c={cardCase} compact />
          ) : (
            <p className="pt-2 text-center font-inter text-[11px] font-bold tracking-[0.12em] text-terracotta-deep uppercase">Tap a building to meet the client</p>
          )}
        </div>
      </div>
    </div>
  );
}

/** A premium client's card: the campaign picture, the logo, the campaign and what we did. */
function CaseCard({ c, compact = false }: { c: (typeof CASES)[number]; compact?: boolean }) {
  return (
    <div
      className={cn(
        "flex items-stretch gap-[0.7em] rounded-[1em] border-2 border-[#ead9bf] bg-[#fffaf1] p-[0.6em] shadow-[0_10px_22px_rgb(61_41_20/0.25)]",
        compact ? "text-[13px]" : "text-[clamp(8px,1.45cqw,13px)]",
      )}
    >
      <div className="relative aspect-4/3 w-[42%] shrink-0 overflow-hidden rounded-[0.6em] bg-[#f3e2c4]">
        <Image src={c.cover} alt={`${c.file.campaign} campaign`} title={`${c.file.campaign} campaign`} aria-hidden="true" fill sizes="(min-width: 1024px) 180px, 40vw" className="object-cover" />
      </div>
      <div className="flex min-w-0 flex-col justify-center">
        <p className="font-inter text-[0.72em] leading-tight font-bold tracking-[0.12em] text-terracotta-deep uppercase">{clientsHero.cardLabel}</p>
        <div className="relative mt-[0.4em] h-[2.1em] w-full">
          <Image src={c.logo} alt={`${c.file.campaign} client logo`} title={`${c.file.campaign} client logo`} aria-hidden="true" fill sizes="140px" className="object-contain object-left" />
        </div>
        <p className="mt-[0.45em] font-instrument text-[1.05em] leading-[1.15] font-bold text-[#1b2150]">{c.file.campaign}</p>
        <p className="mt-[0.2em] text-[0.8em] leading-[1.25] text-ink-warm">{c.file.services}</p>
      </div>
    </div>
  );
}

export default HeroPresentation;
