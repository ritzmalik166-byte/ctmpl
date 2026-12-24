"use client";

import { useId, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { afterIntro } from "@/lib/helpers/afterIntro";
import baseImg from "@/public/images/website/careers/welcome/base.webp";
import tableImg from "@/public/images/website/careers/welcome/table.webp";
import kitImg from "@/public/images/website/careers/welcome/kit.webp";
import palmImg from "@/public/images/website/careers/welcome/hr-palm.webp";
import hrHeadImg from "@/public/images/website/careers/welcome/hr-head.webp";
import hrBrowsImg from "@/public/images/website/careers/welcome/hr-brows.webp";
import hrMouthRest from "@/public/images/website/careers/welcome/hr-mouth-rest.webp";
import hrMouthSmall from "@/public/images/website/careers/welcome/hr-mouth-small.webp";
import hrMouthMid from "@/public/images/website/careers/welcome/hr-mouth-mid.webp";
import hrMouthOpen from "@/public/images/website/careers/welcome/hr-mouth-open.webp";
import hrMouthWide from "@/public/images/website/careers/welcome/hr-mouth-wide.webp";
import hrEyeLHalf from "@/public/images/website/careers/welcome/hr-eye-l-half.webp";
import hrEyeLClosed from "@/public/images/website/careers/welcome/hr-eye-l-closed.webp";
import hrEyeRHalf from "@/public/images/website/careers/welcome/hr-eye-r-half.webp";
import hrEyeRClosed from "@/public/images/website/careers/welcome/hr-eye-r-closed.webp";
import njHeadImg from "@/public/images/website/careers/welcome/nj-head.webp";
import njBrowsImg from "@/public/images/website/careers/welcome/nj-brows.webp";
import njMouthRest from "@/public/images/website/careers/welcome/nj-mouth-rest.webp";
import njMouthSmall from "@/public/images/website/careers/welcome/nj-mouth-small.webp";
import njMouthMid from "@/public/images/website/careers/welcome/nj-mouth-mid.webp";
import njMouthOpen from "@/public/images/website/careers/welcome/nj-mouth-open.webp";
import njMouthWide from "@/public/images/website/careers/welcome/nj-mouth-wide.webp";
import njEyeLHalf from "@/public/images/website/careers/welcome/nj-eye-l-half.webp";
import njEyeLClosed from "@/public/images/website/careers/welcome/nj-eye-l-closed.webp";
import njEyeRHalf from "@/public/images/website/careers/welcome/nj-eye-r-half.webp";
import njEyeRClosed from "@/public/images/website/careers/welcome/nj-eye-r-closed.webp";
import { welcomeLines, type Speaker } from "../constants/careers.constants";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/*
 * The welcome ("career page (1).png", 1683 × 2103), cut into layers in
 * public/images/website/careers/welcome: the room (the table and gift, both
 * bodies, heads / kit / her open hand lifted off and filled in behind), each
 * head (brows and the open smile painted out), the brows, the open smiles,
 * a half-shut and a shut lid per eye, her open hand, and the welcome kit with
 * both hands that hold it. The big layers are saved at half size, the face
 * pieces at full size; all are drawn in the creative's own pixels, which the
 * SVG's viewBox crops to the two of them.
 */
const VIEW = { x: 100, y: -190, w: 1470, h: 2230 };

type Box = { src: string; x: number; y: number; w: number; h: number };
const box = (src: { src: string }, x: number, y: number, w: number, h: number): Box => ({ src: src.src, x, y, w, h });
const IMG = {
  base: box(baseImg, 0, 0, 1683, 2103),
  table: box(tableImg, 112, 985, 320, 821),
  kit: box(kitImg, 704, 561, 355, 396),
  palm: box(palmImg, 580, 836, 155, 112),
  hrHead: box(hrHeadImg, 275, 120, 376, 323),
  hrBrows: box(hrBrowsImg, 532, 236, 104, 67),
  njHead: box(njHeadImg, 1060, 71, 309, 340),
  njBrows: box(njBrowsImg, 1077, 217, 114, 64),
};
const LIDS: Record<Speaker, { half: Box[]; closed: Box[] }> = {
  hr: {
    half: [box(hrEyeLHalf, 535, 283, 67, 28), box(hrEyeRHalf, 605, 265, 35, 25)],
    closed: [box(hrEyeLClosed, 535, 283, 67, 38), box(hrEyeRClosed, 604, 265, 36, 35)],
  },
  nj: {
    half: [box(njEyeLHalf, 1076, 241, 38, 23), box(njEyeRHalf, 1123, 258, 53, 25)],
    closed: [box(njEyeLClosed, 1076, 241, 39, 33), box(njEyeRClosed, 1123, 258, 55, 35)],
  },
};

/**
 * Lip-sync: mouth shapes warped from each painted smile by
 * scripts/careers/welcome-visemes.py (drawn at 4x): lips together in a soft
 * smile, lips parted, and three openings where the jaw drops (the chin moves
 * with it, the dark of the mouth and, wider, the lower teeth show). "smile" is
 * the smile as painted (no patch on top). Exactly one shows at a time; the
 * patches fade out at their edges into the painting.
 */
type Shape = "rest" | "small" | "smile" | "mid" | "open" | "wide";
/** Shapes from shut to widest: talking steps through the in-between when it jumps more than one. */
const LADDER: Shape[] = ["rest", "small", "smile", "mid", "open", "wide"];
const HR_MOUTH = (src: { src: string }) => box(src, 548, 328, 122, 106);
const NJ_MOUTH = (src: { src: string }) => box(src, 1058, 316, 116, 108);
const MOUTHS: Record<Speaker, { shape: Exclude<Shape, "smile">; b: Box }[]> = {
  hr: [
    { shape: "rest", b: HR_MOUTH(hrMouthRest) },
    { shape: "small", b: HR_MOUTH(hrMouthSmall) },
    { shape: "mid", b: HR_MOUTH(hrMouthMid) },
    { shape: "open", b: HR_MOUTH(hrMouthOpen) },
    { shape: "wide", b: HR_MOUTH(hrMouthWide) },
  ],
  nj: [
    { shape: "rest", b: NJ_MOUTH(njMouthRest) },
    { shape: "small", b: NJ_MOUTH(njMouthSmall) },
    { shape: "mid", b: NJ_MOUTH(njMouthMid) },
    { shape: "open", b: NJ_MOUTH(njMouthOpen) },
    { shape: "wide", b: NJ_MOUTH(njMouthWide) },
  ],
};
/** A syllable opens to a vowel (mostly half or a little more, now and then the painted smile, rarely wide)… */
const VOWELS: [Shape, number][] = [
  ["mid", 0.42],
  ["open", 0.32],
  ["smile", 0.13],
  ["small", 0.07],
  ["wide", 0.06],
];
/** …and closes on a consonant (lips parted or together). */
const CONSONANTS: [Shape, number][] = [
  ["small", 0.55],
  ["rest", 0.3],
  ["smile", 0.15],
];
/** The side table stands on the floor: it is drawn this much lower than painted, behind her legs. */
const TABLE_DY = 170;

/** Pivots: each head turns on its neck, her hand on the wrist, the kit between the two hands. */
const PIVOT = {
  hrHead: "590 425",
  njHead: "1190 398",
  palm: "590 885",
  kit: "880 770",
};
/** Nodding: her chin dips clockwise (she faces right), his anticlockwise. */
const NOD: Record<Speaker, number> = { hr: 1, nj: -1 };

/**
 * The speech notes over their heads: hers ends at `right`, his starts at
 * `left`, both sit on `bottom`; the tail runs from the note's underside down
 * the gap between their faces to `tip`, by the speaker's face.
 */
const FONT = 50;
const LINE_H = 58;
const PAD = { x: 34, y: 28 };
type NoteSpot = { right?: number; left?: number; bottom: number; tail: [number, number]; tip: [number, number]; tilt: number };
const NOTE: Record<Speaker, NoteSpot> = {
  hr: { right: 985, bottom: 40, tail: [-160, -100], tip: [722, 262], tilt: -1.6 },
  nj: { left: 790, bottom: 10, tail: [120, 178], tip: [1060, 250], tilt: 1.4 },
};
function noteBox(who: Speaker, text: readonly string[]) {
  const spot = NOTE[who];
  const w = Math.round(Math.max(...text.map((t) => t.length)) * FONT * 0.54 + PAD.x * 2);
  const h = text.length * LINE_H + PAD.y * 2 - 8;
  const x = spot.right !== undefined ? spot.right - w : spot.left!;
  const y = spot.bottom - h;
  // tail offsets count from the note's right edge (hers) or left edge (his)
  const edge = spot.right !== undefined ? x + w : x;
  const [a, b] = spot.tail;
  const tail = `M${edge + a} ${spot.bottom - 2} L${spot.tip[0]} ${spot.tip[1]} L${edge + b} ${spot.bottom - 2} Z`;
  const seam = `M${edge + a + 3} ${spot.bottom - 1.5} L${edge + b - 3} ${spot.bottom - 1.5}`;
  return { x, y, w, h, tail, seam, origin: `${spot.tip[0]} ${spot.tip[1]}` };
}

/** The badge on the kit, where it glints. */
const BADGE = [
  { x: 952, y: 694, r: 22 },
  { x: 868, y: 772, r: 15 },
  { x: 992, y: 598, r: 16 },
];

const INK = "var(--font-instrument), system-ui, sans-serif";
const C = { navy: "#1b2150", paper: "#fffaf1", edge: "#ead9bf", shadow: "rgb(61 41 20 / 0.22)" };

function star(cx: number, cy: number, r: number) {
  const k = r * 0.22;
  return `M${cx} ${cy - r} Q${cx + k} ${cy - k} ${cx + r} ${cy} Q${cx + k} ${cy + k} ${cx} ${cy + r} Q${cx - k} ${cy + k} ${cx - r} ${cy} Q${cx - k} ${cy - k} ${cx} ${cy - r} Z`;
}

function Img({ b, ...data }: { b: Box; [k: `data-${string}`]: string | number | undefined }) {
  return <image {...data} href={b.src} x={b.x} y={b.y} width={b.w} height={b.h} preserveAspectRatio="none" />;
}

function Head({ who }: { who: Speaker }) {
  const head = who === "hr" ? IMG.hrHead : IMG.njHead;
  const brows = who === "hr" ? IMG.hrBrows : IMG.njBrows;
  return (
    <g data-head={who}>
      <Img b={head} />
      <Img b={brows} data-brows={who} />
      {MOUTHS[who].map((m) => (
        <g key={m.shape} data-mouth={who} data-shape={m.shape} opacity={0}>
          <Img b={m.b} />
        </g>
      ))}
      <g data-lids={who} data-state="half" opacity={0}>
        {LIDS[who].half.map((b) => (
          <Img key={b.src} b={b} />
        ))}
      </g>
      <g data-lids={who} data-state="closed" opacity={0}>
        {LIDS[who].closed.map((b) => (
          <Img key={b.src} b={b} />
        ))}
      </g>
    </g>
  );
}

/**
 * 01 · Careers hero scene: the welcome.
 *
 * The HR lead hands the new joiner his welcome kit and they talk it through,
 * line by line in paper speech notes between them. Whoever speaks moves their
 * lips, nods along and lifts their brows on the happy words; the other listens
 * and nods. "Here's your welcome kit": her open hand gestures, the kit is
 * pushed across to him and his brows go up as the ID badge
 * glints. Both blink on their own clocks, the heads sway a touch, and the kit
 * bobs between their hands. Hover (or tap): the handover again.
 * Runs only on screen with the tab visible. Reduced motion: the still frame
 * with her first line.
 */
function HeroWelcome({ alt }: { alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const id = (name: string) => `${uid}-${name}`;

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const one = <T extends Element = SVGGElement>(sel: string) => root.querySelector<T>(sel)!;
      const all = <T extends Element = SVGGElement>(sel: string) => Array.from(root.querySelectorAll<T>(sel));

      const head = { hr: one("[data-head='hr']"), nj: one("[data-head='nj']") };
      const sway = { hr: one("[data-sway='hr']"), nj: one("[data-sway='nj']") };
      const brows = { hr: one("[data-brows='hr']"), nj: one("[data-brows='nj']") };
      const mouths = { hr: all("[data-mouth='hr']"), nj: all("[data-mouth='nj']") };
      const half = { hr: one("[data-lids='hr'][data-state='half']"), nj: one("[data-lids='nj'][data-state='half']") };
      const shut = { hr: one("[data-lids='hr'][data-state='closed']"), nj: one("[data-lids='nj'][data-state='closed']") };
      const kit = one("[data-kit]");
      const kitIdle = one("[data-kit-idle]");
      const palm = one("[data-palm]");
      const notes = all("[data-note]");
      const sparks = all("[data-spark]");
      const pivot = { hr: PIVOT.hrHead, nj: PIVOT.njHead };

      gsap.set(notes, { autoAlpha: 0 });
      // each note pops from its tail's tip (set up front: changing an SVG origin mid-scale shifts the element)
      notes.forEach((note, i) => gsap.set(note, { svgOrigin: noteBox(welcomeLines[i].who, welcomeLines[i].text).origin }));

      /* ---------------- small moves ---------------- */
      const blink = (who: Speaker) =>
        gsap
          .timeline()
          .set(half[who], { opacity: 1 }, 0)
          .set(half[who], { opacity: 0 }, 0.045)
          .set(shut[who], { opacity: 1 }, 0.045)
          .set(shut[who], { opacity: 0 }, 0.14)
          .set(half[who], { opacity: 1 }, 0.14)
          .set(half[who], { opacity: 0 }, 0.2);

      const browsUp = (who: Speaker, y = -5, hold = 0.5) =>
        gsap
          .timeline()
          .to(brows[who], { y, duration: 0.22, ease: "back.out(2)" })
          .to(brows[who], { y: 0, duration: 0.4, ease: "power2.inOut" }, `+=${hold}`);

      const nod = (who: Speaker, times = 1, deg = 1.4) => {
        const tl = gsap.timeline();
        for (let k = 0; k < times; k++) {
          tl.to(head[who], { rotation: NOD[who] * deg, svgOrigin: pivot[who], duration: 0.26, ease: "sine.inOut" }).to(head[who], {
            rotation: 0,
            svgOrigin: pivot[who],
            duration: 0.34,
            ease: "sine.inOut",
          });
        }
        return tl;
      };

      /**
       * Talking, syllable by syllable: open to a vowel, hold it, close on a
       * consonant; words of one to three syllables, sometimes a short pause
       * with the lips together. Whole shapes switch (never blended), with the
       * in-between shape for a frame when the mouth jumps more than one step.
       * The brows lift a touch on some stressed words and the head moves with
       * the phrase.
       */
      let seed = 11;
      const rand = () => ((seed = (seed * 9301 + 49297) % 233280), seed / 233280);
      const pick = (table: [Shape, number][]) => {
        let r = rand();
        for (const [shape, p] of table) if ((r -= p) <= 0) return shape;
        return table[0][0];
      };
      const shapeAt = (tl: gsap.core.Timeline, who: Speaker, shape: Shape, t: number) =>
        mouths[who].forEach((m) => tl.set(m, { opacity: m.dataset.shape === shape ? 1 : 0 }, t));
      /** Move the mouth from one shape to another at t; returns when the target shape is up. */
      const moveTo = (tl: gsap.core.Timeline, who: Speaker, from: Shape, to: Shape, t: number) => {
        const a = LADDER.indexOf(from);
        const b = LADDER.indexOf(to);
        if (Math.abs(b - a) > 1) {
          shapeAt(tl, who, LADDER[a + Math.sign(b - a) * Math.ceil(Math.abs(b - a) / 2)], t);
          t += 0.045;
        }
        shapeAt(tl, who, to, t);
        return t;
      };
      const talk = (who: Speaker, duration: number, browsBusy = false) => {
        const tl = gsap.timeline();
        let t = 0;
        let cur: Shape = "smile";
        while (t < duration) {
          const syllables = 1 + Math.floor(rand() * 3);
          if (!browsBusy && rand() < 0.3) tl.add(browsUp(who, -2.5, 0.12), t);
          for (let s = 0; s < syllables && t < duration; s++) {
            let vowel = pick(VOWELS);
            if (vowel === cur) vowel = vowel === "mid" ? "open" : "mid";
            t = moveTo(tl, who, cur, vowel, t) + 0.09 + rand() * 0.07;
            const consonant = pick(CONSONANTS);
            t = moveTo(tl, who, vowel, consonant, t) + 0.055 + rand() * 0.045;
            cur = consonant;
          }
          // between words: now and then the lips rest together a moment
          if (rand() < 0.3) {
            t = moveTo(tl, who, cur, "rest", t) + 0.1 + rand() * 0.08;
            cur = "rest";
          }
        }
        moveTo(tl, who, cur, "smile", t);
        // the head goes with the phrase
        tl.to(head[who], { rotation: -NOD[who] * 0.7, svgOrigin: pivot[who], duration: duration * 0.35, ease: "sine.inOut" }, 0)
          .to(head[who], { rotation: NOD[who] * 0.6, svgOrigin: pivot[who], duration: duration * 0.4, ease: "sine.inOut" }, duration * 0.35)
          .to(head[who], { rotation: 0, svgOrigin: pivot[who], duration: duration * 0.3, ease: "sine.inOut" }, duration * 0.75);
        return tl;
      };

      /** Listening: the grin softens to a closed-lip smile, and comes back as the line lands. */
      const listen = (who: Speaker, duration: number) => {
        const tl = gsap.timeline();
        moveTo(tl, who, "smile", "rest", 0.35);
        moveTo(tl, who, "rest", "smile", Math.max(0.9, duration - 0.1));
        return tl;
      };

      const say = (i: number) => {
        const note = notes[i];
        const line = welcomeLines[i];
        const listener: Speaker = line.who === "hr" ? "nj" : "hr";
        const speak = 0.5 + line.text.join(" ").length * 0.06;
        const tl = gsap
          .timeline()
          .fromTo(
            note,
            { autoAlpha: 0, scale: 0.5, y: 0 },
            { autoAlpha: 1, scale: 1, duration: 0.45, ease: "back.out(1.7)" },
            0,
          )
          .add(talk(line.who, speak, !!line.brows), 0.12);
        if (line.brows) tl.add(browsUp(line.who, -6), 0.2);
        // the one handed the kit keeps grinning; otherwise the listener's smile softens while they listen
        if (!line.handover) tl.add(listen(listener, speak), 0.12);
        tl.add(nod(listener, 1, 1.2), speak * 0.55 + 0.1)
          // and blinks as the line ends
          .add(blink(listener), speak + 0.25).to(note, { autoAlpha: 0, y: -14, duration: 0.3, ease: "power1.in" }, speak + 0.75);
        return { tl, length: speak + 1.15 };
      };

      /** The handover: her hand offers, the kit slides across to him, his brows lift and the badge glints. */
      const handover = () =>
        gsap
          .timeline()
          .to(palm, { rotation: -6, svgOrigin: PIVOT.palm, duration: 0.45, ease: "back.out(2)" }, 0)
          .to(kit, { x: 6, y: -5, rotation: -1.4, svgOrigin: PIVOT.kit, duration: 0.7, ease: "back.out(1.6)" }, 0.1)
          .add(browsUp("nj", -7, 0.8), 0.5)
          .fromTo(
            sparks,
            { scale: 0, rotation: -45, opacity: 1, transformOrigin: "50% 50%" },
            { scale: 1, rotation: 0, duration: 0.3, ease: "back.out(3)", stagger: 0.14, yoyo: true, repeat: 1, repeatDelay: 0.2, immediateRender: false },
            0.7,
          )
          .to(palm, { rotation: 0, svgOrigin: PIVOT.palm, duration: 0.7, ease: "sine.inOut" }, 1.4)
          .to(kit, { x: 0, y: 0, rotation: 0, svgOrigin: PIVOT.kit, duration: 1, ease: "sine.inOut" }, 1.9);

      const story = gsap.timeline({ repeat: -1, paused: true });
      let t = 0.4;
      welcomeLines.forEach((line, i) => {
        const { tl, length } = say(i);
        story.add(tl, t);
        if (line.handover) story.add(handover(), t + 0.35);
        t += length + (line.handover ? 0.6 : 0.15);
      });
      story.set({}, {}, t + 0.8);

      /* ---------------- idle: heads sway a touch, the kit bobs between their hands ---------------- */
      const idle: gsap.core.Animation[] = [
        gsap.fromTo(sway.hr, { rotation: -0.35 }, { rotation: 0.4, svgOrigin: PIVOT.hrHead, duration: 2.8, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true }),
        gsap.fromTo(sway.nj, { rotation: 0.35 }, { rotation: -0.45, svgOrigin: PIVOT.njHead, duration: 3.3, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true }),
        gsap.fromTo(kitIdle, { y: 0 }, { y: -3, rotation: 0.35, svgOrigin: PIVOT.kit, duration: 2.2, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true }),
      ];

      /* ---------------- blink clocks ---------------- */
      let running = false;
      const blinker = (who: Speaker, min: number, spread: number) => {
        const next = contextSafe(() => {
          if (running) {
            blink(who);
            // now and then a double blink
            if (Math.random() < 0.18) gsap.delayedCall(0.28, () => void blink(who));
          }
          gsap.delayedCall(min + Math.random() * spread, next);
        });
        return next;
      };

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
      blinker("hr", 2.6, 2.4)();
      gsap.delayedCall(1.1, blinker("nj", 2.9, 2.8));

      const stopWaiting = afterIntro(
        contextSafe(() => {
          gsap.delayedCall(0.5, () => ((entered = true), sync()));
        }),
      );

      /* ---------------- hover (mouse) or tap: the handover again ---------------- */
      const handoverLine = welcomeLines.findIndex((l) => l.handover);
      const play = contextSafe(() => {
        if (!entered || moment || handoverLine < 0) return;
        story.pause();
        gsap.set(notes, { autoAlpha: 0 });
        gsap.set([...mouths.hr, ...mouths.nj], { opacity: 0 });
        const { tl, length } = say(handoverLine);
        moment = gsap
          .timeline({
            onComplete: () => {
              moment = undefined;
              sync();
            },
          })
          .add(tl, 0)
          .add(handover(), 0.35)
          .set({}, {}, length + 0.6);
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
    <div ref={ref} role="img" aria-label={alt} title={alt} className="relative w-full touch-manipulation" style={{ aspectRatio: `${VIEW.w} / ${VIEW.h}` }}>
      <svg aria-hidden="true" viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`} className="absolute inset-0 size-full overflow-visible">
        <defs>
          <filter id={id("ground")} x="-20%" y="-300%" width="140%" height="700%">
            <feGaussianBlur stdDeviation="16" />
          </filter>
          <filter id={id("contact")} x="-50%" y="-300%" width="200%" height="700%">
            <feGaussianBlur stdDeviation="7" />
          </filter>
          <filter id={id("note")} x="-20%" y="-20%" width="140%" height="160%">
            <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor={C.shadow} />
          </filter>
        </defs>

        {/* the floor under their feet */}
        <ellipse cx={820} cy={2020} rx={740} ry={26} fill="rgb(61 41 20 / 0.16)" filter={`url(#${id("ground")})`} />
        {/* the side table, on the floor behind her, its legs' shadow under it */}
        <ellipse cx={190} cy={TABLE_DY + 1792} rx={95} ry={12} fill="rgb(61 41 20 / 0.24)" filter={`url(#${id("contact")})`} />
        <g transform={`translate(0 ${TABLE_DY})`}>
          <Img b={IMG.table} />
        </g>

        <Img b={IMG.base} />
        <g data-sway="hr">
          <Head who="hr" />
        </g>
        <g data-sway="nj">
          <Head who="nj" />
        </g>
        <g data-palm>
          <Img b={IMG.palm} />
        </g>
        <g data-kit-idle>
          <g data-kit>
            <Img b={IMG.kit} />
            {BADGE.map((s) => (
              <path key={`${s.x}`} data-spark d={star(s.x, s.y, s.r)} fill="#fff8e0" opacity={0} />
            ))}
          </g>
        </g>

        {/* the speech notes (the first one shows as the still frame) */}
        {welcomeLines.map((line, i) => {
          const n = noteBox(line.who, line.text);
          return (
            <g key={i} data-note opacity={i === 0 ? 1 : 0}>
              <g transform={`rotate(${NOTE[line.who].tilt} ${n.origin})`} filter={`url(#${id("note")})`}>
                <path d={n.tail} fill={C.paper} stroke={C.edge} strokeWidth={3} strokeLinejoin="round" />
                <rect x={n.x} y={n.y} width={n.w} height={n.h} rx={34} fill={C.paper} stroke={C.edge} strokeWidth={3} />
                <path d={n.seam} stroke={C.paper} strokeWidth={6} />
                <text x={n.x + n.w / 2} y={n.y + PAD.y + FONT * 0.8} textAnchor="middle" fontFamily={INK} fontSize={FONT} fontWeight={700} fill={C.navy}>
                  {line.text.map((t, k) => (
                    <tspan key={k} x={n.x + n.w / 2} dy={k === 0 ? 0 : LINE_H}>
                      {t}
                    </tspan>
                  ))}
                </text>
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default HeroWelcome;
