"use client";

import { useId, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { afterIntro } from "@/lib/helpers/afterIntro";
import headImg from "@/public/images/website/services/ai-service/lab/head.webp";
import baseImg from "@/public/images/website/services/ai-service/lab/base.webp";
import armWImg from "@/public/images/website/services/ai-service/lab/arm-w.webp";
import armRImg from "@/public/images/website/services/ai-service/lab/arm-r.webp";
import eyeLImg from "@/public/images/website/services/ai-service/lab/eye-l.webp";
import eyeRImg from "@/public/images/website/services/ai-service/lab/eye-r.webp";
import browImg from "@/public/images/website/services/ai-service/lab/brow.webp";
import mouthImg from "@/public/images/website/services/ai-service/lab/mouth-open.webp";
import chipImg from "@/public/images/website/services/ai-service/lab/chip.webp";
import bulbImg from "@/public/images/website/services/ai-service/lab/bulb.webp";
import raysImg from "@/public/images/website/services/ai-service/lab/rays.webp";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/*
 * The AI lab ("Woman and robot with a clean forehead 1.png", 2804 × 2244), cut
 * into layers in public/images/website/services/ai-service/lab at half size:
 * the base (both characters, the panels and the desk, with her brow and the
 * robot's eye arcs painted out, her mouth painted closed and both pointing
 * forearms lifted off), her forearm, the robot's forearm, the robot's two eye
 * arcs, her brow, her open mouth, the AI chip, the bulb and its rays.
 * Coordinates are the creative's own pixels: the SVG's viewBox crops it, and
 * the half-size images are drawn at full size.
 */
const VIEW = { x: 60, y: 80, w: 2720, h: 2120 };
/** The stage in CSS pixels (half the creative), scaled to the box with container units. */
const STAGE = { w: VIEW.w / 2, h: VIEW.h / 2 };

type Box = { src: string; x: number; y: number; w: number; h: number };
const IMG = {
  base: { src: baseImg.src, x: 76, y: 98, w: 2682, h: 2082 },
  head: { src: headImg.src, x: 984, y: 362, w: 594, h: 546 },
  armW: { src: armWImg.src, x: 1208, y: 1120, w: 458, h: 454 },
  armR: { src: armRImg.src, x: 1646, y: 960, w: 374, h: 630 },
  eyeL: { src: eyeLImg.src, x: 1288, y: 650, w: 110, h: 70 },
  eyeR: { src: eyeRImg.src, x: 1466, y: 610, w: 78, h: 68 },
  brow: { src: browImg.src, x: 766, y: 736, w: 100, h: 54 },
  mouth: { src: mouthImg.src, x: 816, y: 906, w: 106, h: 78 },
  chip: { src: chipImg.src, x: 1570, y: 172, w: 622, h: 484 },
  bulb: { src: bulbImg.src, x: 2304, y: 206, w: 252, h: 394 },
  rays: { src: raysImg.src, x: 2224, y: 98, w: 430, h: 242 },
} satisfies Record<string, Box>;

/** Pivots: her forearm turns at the cuff, the robot's at its elbow; the eye arcs squash onto their base. */
const ELBOW_W = "1196 1500";
/** The robot's head turns on its neck. */
const HEAD = "1297 880";
const ELBOW_R = "1682 1545";
const EYE_L = "1342 708";
const EYE_R = "1505 668";
const MOUTH_TOP = "872 934";
const BULB = { x: 2430, y: 330 };
const CHIP = { x: 1862, y: 410 };

/** Her eye: the opening (inside the lashes) and the lid that slides down over it. */
const EYE = {
  open: "779,811 788,807 798,802 808,798 818,796 828,795 838,796 845,800 847,812 845,822 840,830 830,831 820,829 810,826 800,822 790,818 783,814",
  lid: "M770 760 H856 V832 Q838 838 818 831 Q798 825 776 814 L770 814 Z",
  lash: "M778 813 Q798 825 818 831 Q836 837 849 829",
  lift: 44,
};

/** The chip's twelve terminals and the trace from each into the chip, for the data pulses. */
const TRACES: [number, number][][] = [
  [[1607, 361], [1650, 395], [1712, 395]],
  [[1599, 451], [1712, 451]],
  [[1612, 542], [1652, 505], [1712, 505]],
  [[2138, 304], [2090, 350], [2012, 350]],
  [[2160, 406], [2012, 406]],
  [[2138, 509], [2090, 468], [2012, 468]],
  [[1771, 221], [1771, 280]],
  [[1843, 212], [1843, 280]],
  [[1922, 202], [1914, 280]],
  [[1796, 625], [1796, 556]],
  [[1864, 620], [1864, 556]],
  [[1933, 614], [1933, 556]],
];

/** The picture on the creative board, and where the robot's finger touches it. */
const FRAME = { x: 1826, y: 728, w: 366, h: 312 };
const TOUCH = { x: 1978, y: 982 };

/** The robot's voice: a little equaliser low in its visor. */
const VOICE = Array.from({ length: 7 }, (_, i) => ({ x: 1382 + i * 11, h: [10, 18, 26, 32, 26, 18, 10][i] }));
const VOICE_Y = 740;

/** Where the robot's eyes sit (centre and size: the right one is further away), for its other expressions. */
const EYES = { l: { x: 1343, y: 684, s: 1 }, r: { x: 1505, y: 644, s: 0.74 } } as const;
/** The robot's ear disc, which rings when it listens. */
const EAR = { x: 1069, y: 704, rx: 44, ry: 60 };
/** Blushes: on her cheek, and under the robot's eyes on its visor. */
const BLUSH_HER = { x: 806, y: 884, rx: 36, ry: 20 };
const BLUSH_BOT = [
  { x: 1318, y: 742, rx: 34, ry: 14 },
  { x: 1530, y: 700, rx: 24, ry: 11 },
];

/** Speech bubbles: hers float above her head, the robot's above its own. */
type Bubble = { key: string; who: "her" | "bot"; x: number; y: number; w: number; text?: string };
const BUBBLE_H = 116;
const TAIL = { her: { x: 850, y: 548 }, bot: { x: 1240, y: 352 } };
const BUBBLES: Bubble[] = [
  { key: "what", who: "her", x: 470, y: 380, w: 340, text: "What if…?" },
  { key: "love", who: "her", x: 470, y: 380, w: 360, text: "Love it!" },
  { key: "dots", who: "bot", x: 1130, y: 170, w: 220 },
  { key: "onit", who: "bot", x: 1080, y: 170, w: 320, text: "On it!" },
  { key: "ship", who: "bot", x: 1020, y: 170, w: 440, text: "Let’s ship it" },
];

/** The data stream from the chip to the bulb, when the idea lands. */
const STREAM = "M2150 330 Q2250 250 2340 300";

/** Paper confetti thrown off by the bulb (seeded, so server and client agree). */
const CONFETTI = (() => {
  let s = 7;
  const r = () => ((s = (s * 9301 + 49297) % 233280), s / 233280);
  const colors = ["#e8794a", "#f2c14e", "#5b7bb0", "#f6dcc0", "#ff9fb0"];
  return Array.from({ length: 22 }, (_, i) => {
    const a = (i / 22) * Math.PI * 2 + r() * 0.3;
    const d = 220 + r() * 220;
    return { dx: Math.cos(a) * d, dy: Math.sin(a) * d * 0.8 - 60, rot: (r() - 0.5) * 720, w: 14 + r() * 12, h: 8 + r() * 6, fill: colors[i % colors.length] };
  });
})();

const SPARKLES = [
  { x: 1872, y: 760, r: 16 },
  { x: 2160, y: 790, r: 12 },
  { x: 2110, y: 1000, r: 14 },
  { x: 2560, y: 300, r: 15 },
  { x: 2300, y: 420, r: 11 },
];

const C = { lash: "#24140c", data: "#bfe3ff", warm: "#ffd56a", visor: "#f8e6cc", paper: "#fffaf0", navy: "#3d5580", ink: "#24140c" };

function star(cx: number, cy: number, r: number) {
  const k = r * 0.22;
  return `M${cx} ${cy - r} Q${cx + k} ${cy - k} ${cx + r} ${cy} Q${cx + k} ${cy + k} ${cx} ${cy + r} Q${cx - k} ${cy + k} ${cx - r} ${cy} Q${cx - k} ${cy - k} ${cx} ${cy - r} Z`;
}

function heart(cx: number, cy: number, s: number) {
  return `M${cx} ${cy + s * 0.85} C${cx - s * 1.35} ${cy} ${cx - s * 0.85} ${cy - s * 1.05} ${cx} ${cy - s * 0.35} C${cx + s * 0.85} ${cy - s * 1.05} ${cx + s * 1.35} ${cy} ${cx} ${cy + s * 0.85} Z`;
}

function Img({ box, ...rest }: { box: Box; [k: `data-${string}`]: string | number | undefined; style?: React.CSSProperties; filter?: string; opacity?: number }) {
  return <image {...rest} href={box.src} x={box.x} y={box.y} width={box.w} height={box.h} />;
}

/**
 * Floor 10 · the AI lab, live.
 *
 * The strategist and the robot work on a creative together. She talks (her
 * lips move, her brow lifts) and points at the board; the robot listens,
 * nodding with its eyes, then thinks: data pulses run down the chip's traces
 * and the chip lights up. It answers (an equaliser glows in its visor) and
 * taps the picture on the board, which a scan line sweeps over. The idea
 * lands: the bulb switches on, its rays flare, and she lifts her hand toward
 * it, delighted. Both of them blink on their own clocks.
 * Hover (or tap): the idea lands now.
 * Reduced motion: the still frame, the bulb softly lit.
 */
function AiScene({ alt }: { alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const id = (name: string) => `${uid}-${name}`;

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const one = <T extends Element = SVGGElement>(sel: string) => root.querySelector<T>(sel) ?? undefined;
      const all = <T extends Element = SVGGElement>(sel: string) => Array.from(root.querySelectorAll<T>(sel));

      const armW = one("[data-arm-w]");
      const armWIdle = one("[data-arm-w-idle]");
      const armR = one("[data-arm-r]");
      const armRIdle = one("[data-arm-r-idle]");
      const eyeL = one("[data-eye='l']");
      const eyeR = one("[data-eye='r']");
      const eyeGlow = one("[data-eye-glow]");
      const lid = one("[data-lid]");
      const brow = one<SVGImageElement>("[data-brow]");
      const mouth = one<SVGImageElement>("[data-mouth]");
      const voice = all("[data-voice]");
      const voiceGroup = one("[data-voice-group]");
      const chipLit = one("[data-chip-lit]");
      const chipGlow = one("[data-chip-glow]");
      const pulses = all("[data-pulse]");
      const nodes = all("[data-node]");
      const bulbLit = one("[data-bulb-lit]");
      const bulbGlow = one("[data-bulb-glow]");
      const rays = one("[data-rays]");
      const raysLit = one("[data-rays-lit]");
      const scan = one("[data-scan]");
      const frameGlow = one("[data-frame-glow]");
      const ripple = all("[data-ripple]");
      const sparkles = all("[data-sparkle]");
      const head = one("[data-head]");
      const headIdle = one("[data-head-idle]");
      const earLit = one("[data-ear-lit]");
      const earRings = all("[data-ear-ring]");
      const blushBot = one("[data-blush-bot]");
      const blushHer = one("[data-blush-her]");
      const stream = one<SVGPathElement>("[data-stream]");
      const confetti = all("[data-confetti]");
      const bubble = (key: string) => one(`[data-bubble='${key}']`);
      if (!head || !headIdle || !armW || !armWIdle || !armR || !armRIdle || !eyeL || !eyeR || !lid || !brow || !mouth || !chipLit || !bulbLit || !rays) return;

      gsap.set(brow, { transformOrigin: "60% 80%" });

      /* ---------------- small moves ---------------- */
      const blinkHer = () => gsap.timeline().to(lid, { y: 0, duration: 0.07, ease: "power2.in" }).to(lid, { y: -EYE.lift, duration: 0.15, ease: "power2.out" }, 0.09);
      const blinkBot = () =>
        gsap
          .timeline()
          .to(eyeL, { scaleY: 0.12, svgOrigin: EYE_L, duration: 0.08, ease: "power2.in" }, 0)
          .to(eyeR, { scaleY: 0.12, svgOrigin: EYE_R, duration: 0.08, ease: "power2.in" }, 0)
          .to(eyeL, { scaleY: 1, svgOrigin: EYE_L, duration: 0.16, ease: "power2.out" }, 0.11)
          .to(eyeR, { scaleY: 1, svgOrigin: EYE_R, duration: 0.16, ease: "power2.out" }, 0.11);
      /** The robot's head turns on its neck; `tilt` is where it rests, as each beat is built in story order. */
      const headTo = (rotation: number, y = 0, duration = 0.5, ease = "power2.inOut") => gsap.to(head, { rotation, y, svgOrigin: HEAD, duration, ease });
      let tilt = 0;
      /** The robot nods: its head dips on its neck and its eyes squint, like a smile. */
      const nod = (times = 2) => {
        const tl = gsap.timeline();
        for (let k = 0; k < times; k++) {
          tl.to(head, { rotation: tilt + 2.4, y: 12, svgOrigin: HEAD, duration: 0.18, ease: "sine.out" }, k * 0.42).to(
            head,
            { rotation: tilt, y: 0, svgOrigin: HEAD, duration: 0.24, ease: "sine.inOut" },
            k * 0.42 + 0.18,
          );
          tl.to([eyeL, eyeR], { y: 7, duration: 0.18, ease: "sine.inOut" }, k * 0.42)
            .to(eyeL, { scaleY: 0.82, svgOrigin: EYE_L, duration: 0.18 }, k * 0.42)
            .to(eyeR, { scaleY: 0.82, svgOrigin: EYE_R, duration: 0.18 }, k * 0.42)
            .to([eyeL, eyeR], { y: 0, duration: 0.22, ease: "sine.inOut" }, k * 0.42 + 0.2)
            .to(eyeL, { scaleY: 1, svgOrigin: EYE_L, duration: 0.22 }, k * 0.42 + 0.2)
            .to(eyeR, { scaleY: 1, svgOrigin: EYE_R, duration: 0.22 }, k * 0.42 + 0.2);
        }
        return tl;
      };
      /** The robot's face: happy arcs, wide "wow" rings, stars, hearts, or a dot glancing up at the chip. */
      type Mode = "happy" | "wow" | "stars" | "hearts" | "think";
      const eyes = (mode: Mode) => {
        const on = all(`[data-mode='${mode}']`);
        const off = all(`[data-mode]:not([data-mode='${mode}'])`);
        return gsap
          .timeline()
          .to(off, { opacity: 0, scale: 0.5, transformOrigin: "50% 50%", duration: 0.12, ease: "power2.in" }, 0)
          .fromTo(on, { opacity: 0, scale: 0.4, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.34, ease: "back.out(3)" }, 0.1);
      };
      /** A blush: on, held, off. */
      const blush = (el: Element | undefined, hold: number, peak = 0.75) =>
        gsap
          .timeline()
          .to(el ?? [], { opacity: peak, duration: 0.35, ease: "sine.out" })
          .to(el ?? [], { opacity: 0, duration: 0.6, ease: "sine.in" }, 0.35 + hold);
      /** It listens: its ear disc lights and rings. */
      const listen = (duration: number) => {
        const tl = gsap.timeline();
        tl.to(earLit ?? [], { opacity: 0.9, duration: 0.25 }, 0).to(earLit ?? [], { opacity: 0, duration: 0.4 }, duration);
        for (let t = 0; t < duration; t += 0.7)
          tl.fromTo(
            earRings,
            { scale: 1, opacity: 0.85, svgOrigin: `${EAR.x} ${EAR.y}` },
            { scale: 1.9, opacity: 0, svgOrigin: `${EAR.x} ${EAR.y}`, duration: 0.9, stagger: 0.22, ease: "power1.out", immediateRender: false },
            t,
          );
        return tl;
      };
      /** A speech bubble pops up from its tail, stays, and pops away. */
      const say = (key: string, hold: number, fromBot = false) => {
        const el = bubble(key);
        const t = TAIL[fromBot ? "bot" : "her"];
        return gsap
          .timeline()
          .to(el ?? [], { autoAlpha: 1, scale: 1, svgOrigin: `${t.x} ${t.y}`, duration: 0.42, ease: "back.out(2.2)" })
          .to(el ?? [], { autoAlpha: 0, scale: 0.2, svgOrigin: `${t.x} ${t.y}`, duration: 0.22, ease: "power2.in" }, 0.42 + hold);
      };
      BUBBLES.forEach((b) => gsap.set(bubble(b.key) ?? [], { autoAlpha: 0, scale: 0.2, svgOrigin: `${TAIL[b.who].x} ${TAIL[b.who].y}` }));
      /** The robot types: three dots bounce in its bubble. */
      const typing = (hold: number) => {
        const dots = all("[data-bubble='dots'] [data-dot]");
        return gsap
          .timeline()
          .add(say("dots", hold, true), 0)
          .to(dots, { y: -14, duration: 0.2, ease: "sine.out", yoyo: true, repeat: Math.max(1, Math.floor(hold / 0.4)) * 2 - 1, stagger: 0.1 }, 0.3);
      };
      /** She laughs: the cheek warms and the mouth opens wide; her eye stays open and bright. */
      const laugh = (duration: number) =>
        gsap
          .timeline()
          .to(mouth, { opacity: 1, scaleY: 1.18, svgOrigin: MOUTH_TOP, duration: 0.18, ease: "back.out(2)" }, 0)
          .to(mouth, { scaleY: 1.02, svgOrigin: MOUTH_TOP, duration: 0.14, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0.2)
          .add(blush(blushHer, duration, 0.55), 0)
          .to(mouth, { opacity: 1, scaleY: 1, svgOrigin: MOUTH_TOP, duration: 0.25 }, duration);
      /** The robot is thrilled: its head bobs and wiggles. */
      const bounce = () =>
        gsap
          .timeline()
          .to(head, { y: -16, rotation: tilt - 2.5, svgOrigin: HEAD, duration: 0.18, ease: "power2.out" })
          .to(head, { y: 0, rotation: tilt + 2.5, svgOrigin: HEAD, duration: 0.2, ease: "power2.in" })
          .to(head, { y: -10, rotation: tilt - 1.5, svgOrigin: HEAD, duration: 0.16, ease: "power2.out" })
          .to(head, { y: 0, rotation: tilt, svgOrigin: HEAD, duration: 0.3, ease: "bounce.out" });
      const lean = (r: number, y = 0, duration = 0.6) => {
        tilt = r;
        return headTo(r, y, duration, "power2.inOut");
      };

      const browTo = (y: number, duration = 0.3) => gsap.to(brow, { y, rotation: y < 0 ? -3 : 0, duration, ease: "back.out(2)" });
      const herArm = (rotation: number, duration: number, ease = "power2.inOut") => gsap.to(armW, { rotation, svgOrigin: ELBOW_W, duration, ease });
      const botArm = (rotation: number, duration: number, ease = "power2.inOut") => gsap.to(armR, { rotation, svgOrigin: ELBOW_R, duration, ease });

      /** She talks: lips open and close unevenly, her brow lifts, her pointing hand beats with the words. */
      let seed = 11;
      const rand = () => ((seed = (seed * 9301 + 49297) % 233280), seed / 233280);
      const talk = (duration: number) => {
        const tl = gsap.timeline();
        let t = 0;
        while (t < duration) {
          const open = rand() < 0.22 ? 0.1 : 0.45 + rand() * 0.55;
          const d = 0.08 + rand() * 0.09;
          tl.to(mouth, { opacity: open, scaleY: 0.75 + open * 0.25, svgOrigin: MOUTH_TOP, duration: d, ease: "sine.inOut" }, t);
          t += d + (rand() < 0.12 ? 0.18 : 0);
        }
        tl.to(mouth, { opacity: 1, scaleY: 1, svgOrigin: MOUTH_TOP, duration: 0.15 }, t);
        tl.add(browTo(-7, 0.25), duration * 0.2).add(browTo(0, 0.4), duration * 0.2 + 0.55);
        // the hand beats: two little jabs toward the board
        tl.to(armW, { rotation: -1.6, svgOrigin: ELBOW_W, duration: 0.22, ease: "sine.out", yoyo: true, repeat: 1 }, duration * 0.3);
        tl.to(armW, { rotation: -1.1, svgOrigin: ELBOW_W, duration: 0.2, ease: "sine.out", yoyo: true, repeat: 1 }, duration * 0.62);
        return tl;
      };

      /** The robot answers: its visor equaliser dances. */
      const speak = (duration: number) => {
        tilt = -2;
        const tl = gsap.timeline();
        tl.add(eyes("happy"), 0).add(headTo(-2, 0, 0.5), 0);
        tl.to(voiceGroup ?? [], { opacity: 1, duration: 0.2 }, 0);
        let t = 0.1;
        while (t < duration) {
          const d = 0.1 + rand() * 0.08;
          voice.forEach((bar, i) => tl.to(bar, { scaleY: 0.2 + rand() * (i === 3 ? 1 : 0.85), svgOrigin: `${VOICE[i].x} ${VOICE_Y}`, duration: d, ease: "sine.inOut" }, t));
          t += d;
        }
        tl.to(voice, { scaleY: 0.15, svgOrigin: `1415 ${VOICE_Y}`, duration: 0.2 }, t).to(voiceGroup ?? [], { opacity: 0, duration: 0.35 }, t + 0.05);
        return tl;
      };

      /** It thinks: pulses run down the traces into the chip, and the chip lights up. */
      const think = () => {
        tilt = 3.2;
        const tl = gsap.timeline();
        tl.add(headTo(3.2, -6, 0.5), 0)
          .add(eyes("think"), 0)
          .to("[data-mode='think'] circle", { x: 6, y: -4, duration: 0.25, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0.4)
          .add(typing(1), 0.1);
        pulses.forEach((p, i) => {
          const pts = TRACES[i];
          const delay = (i % 6) * 0.09 + (i > 5 ? 0.05 : 0);
          tl.set(p, { x: pts[0][0], y: pts[0][1], opacity: 0 }, delay)
            .to(p, { opacity: 1, duration: 0.1 }, delay)
            .to(p, { keyframes: pts.slice(1).map(([x, y]) => ({ x, y })), duration: 0.55, ease: "none" }, delay)
            .to(p, { opacity: 0, duration: 0.12 }, delay + 0.5);
        });
        tl.fromTo(nodes, { opacity: 0 }, { opacity: 1, duration: 0.15, stagger: { each: 0.05, from: "random" }, yoyo: true, repeat: 1, immediateRender: false }, 0)
          .to(chipLit, { opacity: 0.85, duration: 0.3, ease: "power2.out" }, 0.55)
          .to(chipGlow ?? [], { opacity: 1, scale: 1.08, svgOrigin: `${CHIP.x} ${CHIP.y}`, duration: 0.35, ease: "power2.out" }, 0.55)
          .to(chipLit, { opacity: 0.25, duration: 0.18, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0.9)
          .to(chipLit, { opacity: 0.15, duration: 0.9 }, 1.7)
          .to(chipGlow ?? [], { opacity: 0.35, scale: 1, svgOrigin: `${CHIP.x} ${CHIP.y}`, duration: 0.9 }, 1.7);
        return tl;
      };

      /** It taps the picture on the board: a ripple, then a scan line sweeps it and it sparkles. */
      const tap = () =>
        gsap
          .timeline()
          .add(botArm(-2.2, 0.35, "power2.out"), 0)
          .add(botArm(0.9, 0.16, "power2.in"), 0.4)
          .fromTo(
            ripple,
            { scale: 0.2, opacity: 0.9, svgOrigin: `${TOUCH.x} ${TOUCH.y}` },
            { scale: 1.6, opacity: 0, svgOrigin: `${TOUCH.x} ${TOUCH.y}`, duration: 0.7, stagger: 0.15, ease: "power2.out", immediateRender: false },
            0.55,
          )
          .add(botArm(0, 0.5, "back.out(2)"), 0.58)
          .fromTo(scan ?? [], { y: 0, opacity: 0 }, { keyframes: { opacity: [0, 1, 1, 0] }, y: FRAME.h, duration: 1.1, ease: "power1.inOut", immediateRender: false }, 0.7)
          .to(frameGlow ?? [], { opacity: 0.28, duration: 0.3, yoyo: true, repeat: 1 }, 1.4)
          .fromTo(
            sparkles.slice(0, 3),
            { scale: 0, rotation: -40, autoAlpha: 1, transformOrigin: "50% 50%" },
            { scale: 1, rotation: 0, duration: 0.3, ease: "back.out(3)", stagger: 0.12, yoyo: true, repeat: 1, repeatDelay: 0.2, immediateRender: false },
            1.5,
          );

      /** The idea lands: the bulb switches on with a flicker, the rays flare, she reaches toward it. */
      const idea = () =>
        ((tilt = 0), gsap.timeline())
          .fromTo(stream ?? [], { strokeDashoffset: 0 }, { strokeDashoffset: -210, duration: 0.8, ease: "none", immediateRender: false }, -0.5)
          .fromTo(stream ?? [], { opacity: 0 }, { opacity: 1, duration: 0.15, yoyo: true, repeat: 1, repeatDelay: 0.45, immediateRender: false }, -0.5)
          .fromTo(
            confetti,
            { x: 0, y: 0, rotation: 0, autoAlpha: 1, transformOrigin: "50% 50%" },
            { x: (i) => CONFETTI[i].dx, rotation: (i) => CONFETTI[i].rot, duration: 1.7, ease: "power2.out", immediateRender: false },
            0.25,
          )
          .to(confetti, { y: (i) => CONFETTI[i].dy, duration: 0.55, ease: "power2.out" }, 0.25)
          .to(confetti, { y: (i) => CONFETTI[i].dy + 300, duration: 1.15, ease: "power1.in" }, 0.8)
          .to(confetti, { autoAlpha: 0, duration: 0.4 }, 1.55)
          .add(eyes("stars"), 0.25)
          .add(bounce(), 0.3)
          .add(blush(blushBot, 1.6), 0.45)
          .add(laugh(1.4), 0.5)
          .add(say("love", 1.5), 0.55)
          .add(eyes("happy"), 2.6)
          .to(bulbLit, { keyframes: { opacity: [0, 0.6, 0.15, 0.9, 0.5, 1] }, duration: 0.5, ease: "none" }, 0)
          .to(bulbGlow ?? [], { opacity: 1, scale: 1.12, svgOrigin: `${BULB.x} ${BULB.y}`, duration: 0.5, ease: "power2.out" }, 0.25)
          .to(rays, { scale: 1.14, svgOrigin: `${BULB.x} ${BULB.y}`, duration: 0.35, ease: "back.out(3)", yoyo: true, repeat: 1 }, 0.3)
          .to(raysLit ?? [], { opacity: 1, duration: 0.3, yoyo: true, repeat: 1, repeatDelay: 0.6 }, 0.3)
          .fromTo(
            sparkles.slice(3),
            { scale: 0, rotation: -40, autoAlpha: 1, transformOrigin: "50% 50%" },
            { scale: 1, rotation: 0, duration: 0.3, ease: "back.out(3)", stagger: 0.12, yoyo: true, repeat: 1, repeatDelay: 0.25, immediateRender: false },
            0.4,
          )
          .add(browTo(-9, 0.3), 0.35)
          .add(herArm(-3.2, 0.7, "back.out(1.5)"), 0.4)
          .to(eyeGlow ?? [], { opacity: 1, duration: 0.3, yoyo: true, repeat: 1, repeatDelay: 0.5 }, 0.35)
          .add(nod(1), 0.6)
          .add(browTo(0, 0.5), 1.6)
          .add(herArm(0, 1, "power2.inOut"), 1.9)
          .to(bulbLit, { opacity: 0.35, duration: 1.2 }, 2.4)
          .to(bulbGlow ?? [], { opacity: 0.45, scale: 1, svgOrigin: `${BULB.x} ${BULB.y}`, duration: 1.2 }, 2.4);

      const story = gsap.timeline({ repeat: -1, paused: true });
      story
        // she pitches; the robot leans in to her, ear ringing, then goes wide-eyed and nods
        .add(say("what", 2.1), 0.3)
        .add(talk(2.4), 0.4)
        .add(lean(-4.5, 2, 0.7), 0.3)
        .add(listen(2.2), 0.5)
        .add(eyes("wow"), 1.1)
        .add(eyes("happy"), 1.7)
        .add(nod(2), 1.9)
        // it thinks (looks up at its chip, types), then answers and taps the board
        .add(think(), 3)
        .add(speak(2.2), 4.4)
        .add(say("onit", 1.4, true), 4.5)
        .add(tap(), 4.8)
        // the idea lands: bulb, confetti, starry eyes, blushes, her laugh
        .add(idea(), 7)
        // she talks again, the robot listens with hearts in its eyes, and they agree to ship
        .add(talk(1.8), 9.9)
        .add(lean(-3.5, 0, 0.6), 9.8)
        .add(listen(1.6), 10)
        .add(eyes("hearts"), 10.1)
        .add(blush(blushBot, 1.2, 0.6), 10.2)
        .add(nod(1), 11.2)
        .add(say("ship", 1.5, true), 11.7)
        .add(eyes("happy"), 12.9)
        .add(lean(0, 0, 0.8), 13)
        .set({}, {}, 14.2);

      /* ---------------- idle ---------------- */
      const idle: gsap.core.Animation[] = [
        gsap.fromTo(headIdle, { rotation: -0.7 }, { rotation: 0.7, svgOrigin: HEAD, duration: 3.6, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true }),
        gsap.fromTo(armWIdle, { rotation: -0.35 }, { rotation: 0.35, svgOrigin: ELBOW_W, duration: 2.7, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true }),
        gsap.fromTo(armRIdle, { rotation: 0.4 }, { rotation: -0.4, svgOrigin: ELBOW_R, duration: 3.1, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true }),
        gsap.to(bulbGlow ?? [], { scale: 1.05, svgOrigin: `${BULB.x} ${BULB.y}`, duration: 1.6, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true }),
        gsap.fromTo(rays, { rotation: -1.2 }, { rotation: 1.2, svgOrigin: `${BULB.x} ${BULB.y}`, duration: 3.4, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true }),
        gsap.to(chipGlow ?? [], { scale: 1.04, svgOrigin: `${CHIP.x} ${CHIP.y}`, duration: 2.2, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true }),
        gsap.to("[data-float='chip']", { y: -8, duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true }),
        gsap.to("[data-float='bulb']", { y: -10, duration: 3, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true, delay: 0.6 }),
      ];

      /* ---------------- clocks: blinks ---------------- */
      let running = false;
      const herBlink = contextSafe(() => {
        if (running) blinkHer();
        gsap.delayedCall(2.4 + Math.random() * 2.8, herBlink);
      });
      const botBlink = contextSafe(() => {
        if (running) blinkBot();
        gsap.delayedCall(3 + Math.random() * 3, botBlink);
      });

      /* ---------------- run only once entered, on screen and the tab is visible ---------------- */
      let entered = false;
      let onScreen = true;
      let moment: gsap.core.Timeline | undefined;
      const sync = () => {
        running = entered && onScreen && !document.hidden;
        if (running && !moment) story.play();
        else story.pause();
        moment?.paused(!running);
        idle.forEach((a) => (running ? a.play() : a.pause()));
      };
      const st = ScrollTrigger.create({ trigger: root, start: "top bottom", end: "bottom top", onToggle: (self) => ((onScreen = self.isActive), sync()) });
      document.addEventListener("visibilitychange", sync);
      herBlink();
      botBlink();

      const stopWaiting = afterIntro(
        contextSafe(() => {
          gsap
            .timeline({ delay: 0.3, onComplete: () => ((entered = true), sync()) })
            .add(browTo(-6, 0.25), 0)
            .add(browTo(0, 0.4), 0.45)
            .add(blinkBot(), 0.2)
            .add(eyes("wow"), 0.1)
            .add(eyes("happy"), 0.6)
            .add(bounce(), 0.15);
        }),
      );

      /* ---------------- hover (mouse) or tap: the idea lands now ---------------- */
      const play = contextSafe(() => {
        if (!entered || moment) return;
        story.pause();
        moment = gsap
          .timeline({
            onComplete: () => {
              moment = undefined;
              story.restart();
              sync();
            },
          })
          .add(gsap.to(mouth, { opacity: 1, scaleY: 1, svgOrigin: MOUTH_TOP, duration: 0.15 }), 0)
          .add(gsap.to(all("[data-bubble]"), { autoAlpha: 0, duration: 0.15 }), 0)
          .add(think(), 0)
          .add(tap(), 0.5)
          .add(idea(), 1.2)
          .add(speak(1.2), 1.4);
        moment.paused(!running);
      });
      const onEnter = (e: PointerEvent) => void (e.pointerType === "mouse" && play());
      const onDown = (e: PointerEvent) => void (e.pointerType !== "mouse" && play());
      root.addEventListener("pointerenter", onEnter);
      root.addEventListener("pointerdown", onDown);

      return () => {
        stopWaiting();
        st.kill();
        document.removeEventListener("visibilitychange", sync);
        root.removeEventListener("pointerenter", onEnter);
        root.removeEventListener("pointerdown", onDown);
      };
    },
    { scope: ref },
  );

  return (
    <div ref={ref} role="img" aria-label={alt} title={alt} className="relative w-full touch-manipulation @container" style={{ aspectRatio: `${STAGE.w} / ${STAGE.h}` }}>
      <div aria-hidden="true" className="absolute top-0 left-0 origin-top-left" style={{ width: STAGE.w, height: STAGE.h, transform: `scale(tan(atan2(100cqw, ${STAGE.w}px)))` }}>
        <svg width={STAGE.w} height={STAGE.h} viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`} overflow="visible" className="absolute inset-0 overflow-visible">
          <defs>
            <filter id={id("soft")} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="10" />
            </filter>
            <filter id={id("halo")} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="5" />
            </filter>
            <filter id={id("glow")} x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation="6" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id={id("shadow")} x="-20%" y="-30%" width="140%" height="180%">
              <feDropShadow dx="0" dy="10" stdDeviation="8" floodColor="#2a1a10" floodOpacity="0.28" />
            </filter>
            <radialGradient id={id("bulb-glow")}>
              <stop offset="0" stopColor="#fff4c2" stopOpacity="0.95" />
              <stop offset="0.35" stopColor={C.warm} stopOpacity="0.5" />
              <stop offset="1" stopColor={C.warm} stopOpacity="0" />
            </radialGradient>
            <radialGradient id={id("chip-glow")}>
              <stop offset="0" stopColor="#cfe9ff" stopOpacity="0.9" />
              <stop offset="0.45" stopColor="#7fb6ff" stopOpacity="0.35" />
              <stop offset="1" stopColor="#7fb6ff" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={id("lid")} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0.5" stopColor="#d6946c" />
              <stop offset="0.92" stopColor="#e7a47b" />
            </linearGradient>
            <linearGradient id={id("scan")} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#bfe3ff" stopOpacity="0" />
              <stop offset="0.8" stopColor="#e8f5ff" stopOpacity="0.75" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0.95" />
            </linearGradient>
            <clipPath id={id("eye")}>
              <polygon points={EYE.open} />
            </clipPath>
            <clipPath id={id("frame")}>
              <rect x={FRAME.x} y={FRAME.y} width={FRAME.w} height={FRAME.h} rx="6" />
            </clipPath>
          </defs>

          {/* the bulb's and the chip's light, behind everything */}
          <g data-float="bulb">
            <circle data-bulb-glow cx={BULB.x} cy={BULB.y} r="250" fill={`url(#${id("bulb-glow")})`} opacity="0.45" />
          </g>
          <g data-float="chip">
            <ellipse data-chip-glow cx={CHIP.x} cy={CHIP.y} rx="330" ry="270" fill={`url(#${id("chip-glow")})`} opacity="0.35" />
          </g>

          <Img box={IMG.base} />

          {/* the picture on the board: scan line and glow when the robot taps it */}
          <g clipPath={`url(#${id("frame")})`}>
            <rect data-frame-glow x={FRAME.x} y={FRAME.y} width={FRAME.w} height={FRAME.h} fill="#fff6dc" opacity="0" style={{ mixBlendMode: "screen" }} />
            <rect data-scan x={FRAME.x} y={FRAME.y - 60} width={FRAME.w} height="60" fill={`url(#${id("scan")})`} opacity="0" />
          </g>
          {[0, 1].map((k) => (
            <circle key={k} data-ripple cx={TOUCH.x} cy={TOUCH.y} r="40" fill="none" stroke="#fff" strokeWidth="5" opacity="0" />
          ))}

          {/* the robot's forearm */}
          <g data-arm-r-idle>
            <g data-arm-r>
              <Img box={IMG.armR} />
            </g>
          </g>

          {/* the robot's head: it turns on its neck, carrying its eyes, voice, blush and ear */}
          <g data-head-idle>
            <g data-head>
              <Img box={IMG.head} />
              <ellipse data-ear-lit cx={EAR.x} cy={EAR.y} rx={EAR.rx} ry={EAR.ry} fill="none" stroke="#9cc7ff" strokeWidth="12" opacity="0" filter={`url(#${id("halo")})`} />
              {[0, 1, 2].map((k) => (
                <ellipse key={k} data-ear-ring cx={EAR.x} cy={EAR.y} rx={EAR.rx} ry={EAR.ry} fill="none" stroke="#bfe3ff" strokeWidth="6" opacity="0" />
              ))}
              <g data-eye-glow opacity="0" filter={`url(#${id("halo")})`}>
                <Img box={IMG.eyeL} />
                <Img box={IMG.eyeR} />
              </g>
              <g data-blush-bot opacity="0" filter={`url(#${id("halo")})`}>
                {BLUSH_BOT.map((b) => (
                  <ellipse key={b.x} cx={b.x} cy={b.y} rx={b.rx} ry={b.ry} fill="#ff8fa8" />
                ))}
              </g>
              {(["l", "r"] as const).map((side) => {
                const e = EYES[side];
                return (
                  <g key={side} data-eye={side}>
                    <g data-mode="happy">
                      <Img box={side === "l" ? IMG.eyeL : IMG.eyeR} />
                    </g>
                    <g transform={`translate(${e.x} ${e.y}) scale(${e.s})`} fill={C.visor} stroke={C.visor} filter={`url(#${id("glow")})`}>
                      <circle data-mode="wow" r="24" fill="none" strokeWidth="11" opacity="0" />
                      <path data-mode="stars" d={star(0, 0, 40)} stroke="none" fill="#ffe7a3" opacity="0" />
                      <path data-mode="hearts" d={heart(0, 0, 30)} stroke="none" fill="#ffaabd" opacity="0" />
                      <g data-mode="think" opacity="0" stroke="none">
                        <circle cx="12" cy="-12" r="14" />
                      </g>
                    </g>
                  </g>
                );
              })}
              <g data-voice-group opacity="0">
                <g filter={`url(#${id("halo")})`} opacity="0.7">
                  {VOICE.map((b) => (
                    <rect key={b.x} x={b.x - 3} y={VOICE_Y - b.h / 2} width="6" height={b.h} rx="3" fill="#ffe2bd" />
                  ))}
                </g>
                {VOICE.map((b) => (
                  <rect key={b.x} data-voice x={b.x - 3} y={VOICE_Y - b.h / 2} width="6" height={b.h} rx="3" fill="#f6dcc0" />
                ))}
              </g>
            </g>
          </g>

          {/* her face: open mouth, blink, brow */}
          <ellipse data-blush-her cx={BLUSH_HER.x} cy={BLUSH_HER.y} rx={BLUSH_HER.rx} ry={BLUSH_HER.ry} fill="#ef7b7b" opacity="0" filter={`url(#${id("halo")})`} />
          <Img box={IMG.mouth} data-mouth />
          <g clipPath={`url(#${id("eye")})`}>
            <g data-lid transform={`translate(0 ${-EYE.lift})`}>
              <path d={EYE.lid} fill={`url(#${id("lid")})`} />
              <path d={EYE.lash} fill="none" stroke={C.lash} strokeWidth={3.4} strokeLinecap="round" />
            </g>
          </g>
          <Img box={IMG.brow} data-brow />

          {/* her pointing forearm */}
          <g data-arm-w-idle>
            <g data-arm-w>
              <Img box={IMG.armW} />
            </g>
          </g>

          {/* the AI chip: data pulses on its traces, lit from inside */}
          <g data-float="chip">
            <Img box={IMG.chip} />
            <Img box={IMG.chip} data-chip-lit opacity={0.15} style={{ mixBlendMode: "screen" }} />
            {TRACES.map(([[x, y]], i) => (
              <circle key={i} data-node cx={x} cy={y} r="26" fill={C.data} opacity="0" filter={`url(#${id("halo")})`} />
            ))}
            {TRACES.map((_, i) => (
              <circle key={i} data-pulse cx="0" cy="0" r="9" fill="#fff" stroke={C.data} strokeWidth="5" opacity="0" />
            ))}
          </g>

          {/* the idea bulb and its rays */}
          <g data-float="bulb">
            <g data-rays>
              <Img box={IMG.rays} />
              <g data-rays-lit opacity="0" filter={`url(#${id("soft")})`}>
                <Img box={IMG.rays} />
              </g>
            </g>
            <Img box={IMG.bulb} />
            <Img box={IMG.bulb} data-bulb-lit opacity={0.35} style={{ mixBlendMode: "screen" }} />
          </g>

          {/* the idea travels from the chip to the bulb */}
          <path data-stream d={STREAM} fill="none" stroke={C.data} strokeWidth="12" strokeLinecap="round" strokeDasharray="1 34" opacity="0" filter={`url(#${id("glow")})`} />

          {/* paper confetti off the bulb */}
          <g data-float="bulb">
            {CONFETTI.map((c, i) => (
              <rect key={i} data-confetti x={BULB.x - c.w / 2} y={BULB.y - c.h / 2} width={c.w} height={c.h} rx="2" fill={c.fill} style={{ visibility: "hidden" }} />
            ))}
          </g>

          {/* speech bubbles */}
          {BUBBLES.map((b) => {
            const t = TAIL[b.who];
            const her = b.who === "her";
            const bx = her ? b.x + b.w * 0.72 : t.x;
            const bottom = b.y + BUBBLE_H;
            return (
              <g key={b.key} data-bubble={b.key} style={{ visibility: "hidden" }} filter={`url(#${id("shadow")})`}>
                <path d={`M${bx - 26} ${bottom - 4} L${t.x} ${t.y} L${bx + 26} ${bottom - 4} Z`} fill={her ? C.paper : C.navy} strokeLinejoin="round" />
                <rect x={b.x} y={b.y} width={b.w} height={BUBBLE_H} rx={BUBBLE_H / 2} fill={her ? C.paper : C.navy} />
                {b.text ? (
                  <text
                    x={b.x + b.w / 2 + (b.key === "love" ? -26 : 0)}
                    y={b.y + BUBBLE_H / 2 + 22}
                    textAnchor="middle"
                    fontSize="62"
                    fontWeight="600"
                    fill={her ? C.ink : C.visor}
                    className="font-instrument"
                  >
                    {b.text}
                  </text>
                ) : (
                  [0, 1, 2].map((k) => <circle key={k} data-dot cx={b.x + b.w / 2 + (k - 1) * 50} cy={b.y + BUBBLE_H / 2} r="14" fill={C.visor} />)
                )}
                {b.key === "love" && <path d={heart(b.x + b.w - 62, b.y + BUBBLE_H / 2 + 4, 22)} fill="#e8566c" />}
              </g>
            );
          })}

          {SPARKLES.map((s, i) => (
            <path key={i} data-sparkle d={star(s.x, s.y, s.r)} fill="#fffaf0" style={{ visibility: "hidden" }} />
          ))}
        </svg>
      </div>
    </div>
  );
}

export default AiScene;
