"use client";

import { useId, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { afterIntro } from "@/lib/helpers/afterIntro";
import baseImg from "@/public/images/website/services/radio/live/base.webp";
import headMImg from "@/public/images/website/services/radio/live/head-m.webp";
import handMImg from "@/public/images/website/services/radio/live/hand-m.webp";
import watchMImg from "@/public/images/website/services/radio/live/watch-m.webp";
import armWImg from "@/public/images/website/services/radio/live/arm-w.webp";
import mRest from "@/public/images/website/services/radio/live/mouth-m-rest.webp";
import mClosed from "@/public/images/website/services/radio/live/mouth-m-closed.webp";
import mEe from "@/public/images/website/services/radio/live/mouth-m-ee.webp";
import mSmall from "@/public/images/website/services/radio/live/mouth-m-small.webp";
import mMid from "@/public/images/website/services/radio/live/mouth-m-mid.webp";
import mWide from "@/public/images/website/services/radio/live/mouth-m-wide.webp";
import mOo from "@/public/images/website/services/radio/live/mouth-m-oo.webp";
import wRest from "@/public/images/website/services/radio/live/mouth-w-rest.webp";
import wClosed from "@/public/images/website/services/radio/live/mouth-w-closed.webp";
import wEe from "@/public/images/website/services/radio/live/mouth-w-ee.webp";
import wSmall from "@/public/images/website/services/radio/live/mouth-w-small.webp";
import wMid from "@/public/images/website/services/radio/live/mouth-w-mid.webp";
import wWide from "@/public/images/website/services/radio/live/mouth-w-wide.webp";
import wOo from "@/public/images/website/services/radio/live/mouth-w-oo.webp";
import browM1Img from "@/public/images/website/services/radio/live/brow-m1.webp";
import browM2Img from "@/public/images/website/services/radio/live/brow-m2.webp";
import browW1Img from "@/public/images/website/services/radio/live/brow-w1.webp";
import browW2Img from "@/public/images/website/services/radio/live/brow-w2.webp";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/*
 * The podcast hosts ("17_Podcast_Hosts.png", 1536 × 1024), cut into layers in
 * public/images/website/services/radio/live at full size: the base (the table,
 * mics, mugs, both bodies and her face, brows painted out, mouths painted
 * closed, his head and hand and her chin-rest forearm lifted off), his head
 * (brows out, mouth closed), his open hand (skin only; the pocket square stays in his pocket) and his
 * watch, which sits over the wrist joint, her forearm
 * with the watch and the four brows. Coordinates are the creative's own pixels.
 *
 * The mouths are lip-sync shapes (visemes) warped from the painted smiles
 * themselves, so they always match the face: rest (the creative as painted),
 * closed (m b p), ee (teeth half covered), small, mid, wide and oo. One shows
 * at a time; they switch frame by frame like drawn lip-sync, never crossfade.
 */
const VIEW = { x: 0, y: 0, w: 1536, h: 1024 };
/** The stage in CSS pixels (half the creative), scaled to the box with container units. */
const STAGE = { w: VIEW.w / 2, h: VIEW.h / 2 };

type Box = { src: string; x: number; y: number; w: number; h: number };
const IMG = {
  base: { src: baseImg.src, x: 3, y: 71, w: 1531, h: 945 },
  headM: { src: headMImg.src, x: 257, y: 10, w: 317, h: 331 },
  handM: { src: handMImg.src, x: 345, y: 445, w: 255, h: 195 },
  watchM: { src: watchMImg.src, x: 325, y: 540, w: 85, h: 120 },
  armW: { src: armWImg.src, x: 1109, y: 333, w: 180, h: 266 },
  browM1: { src: browM1Img.src, x: 433, y: 152, w: 69, h: 28 },
  browM2: { src: browM2Img.src, x: 515, y: 145, w: 33, h: 34 },
  browW1: { src: browW1Img.src, x: 1173, y: 192, w: 67, h: 35 },
  browW2: { src: browW2Img.src, x: 1112, y: 177, w: 42, h: 35 },
} satisfies Record<string, Box>;

/** Pivots: his head nods from the neck, his hand turns at the wrist, her forearm at the cuff. */
const NECK = "440 330";
const WRIST = "352 597";
const CUFF = "1258 598";

/** Mouth shapes, from closed to wide open; each is a patch over the painted mouth. */
const VISEMES = ["closed", "ee", "rest", "small", "oo", "mid", "wide"] as const;
type Viseme = (typeof VISEMES)[number];
const OPEN: Record<Viseme, number> = {
  closed: 0,
  ee: 1,
  rest: 2,
  small: 3,
  oo: 3.5,
  mid: 4,
  wide: 5,
};
const MOUTHS: Record<
  "m" | "w",
  { x: number; y: number; w: number; h: number; src: Record<Viseme, string> }
> = {
  m: {
    x: 452,
    y: 240,
    w: 100,
    h: 66,
    src: {
      rest: mRest.src,
      closed: mClosed.src,
      ee: mEe.src,
      small: mSmall.src,
      mid: mMid.src,
      wide: mWide.src,
      oo: mOo.src,
    },
  },
  w: {
    x: 1120,
    y: 264,
    w: 92,
    h: 62,
    src: {
      rest: wRest.src,
      closed: wClosed.src,
      ee: wEe.src,
      small: wSmall.src,
      mid: wMid.src,
      wide: wWide.src,
      oo: wOo.src,
    },
  },
};

/** Each eye's opening (inside the lashes) and the lid that slides down over it. */
const EYES = [
  {
    key: "m1",
    who: "m",
    open: "455,194 462,189 472,186 482,186 490,189 496,194 492,197 482,200 470,200 460,197",
    lid: "M448 160 H502 V195 Q484 204 470 202 Q459 200 450 195 Z",
    lash: "M452 195 Q462 201 472 202 Q486 203 498 194",
    lift: 34,
    color: ["#c27a4b", "#e39866"],
    width: 2.6,
  },
  {
    key: "m2",
    who: "m",
    open: "523,184 529,180 536,181 538,185 536,190 529,191 524,188",
    lid: "M518 160 H539 V188 Q530 195 521 189 Z",
    lash: "M521 188 Q529 194 538 188",
    lift: 30,
    color: ["#c27a4b", "#e39866"],
    width: 2.2,
  },
  {
    key: "w1",
    who: "w",
    open: "1179,231 1185,225 1195,221 1207,221 1217,226 1225,232 1220,237 1205,239 1190,236 1182,234",
    lid: "M1172 192 H1232 V233 Q1212 243 1192 238 Q1182 236 1175 233 Z",
    lash: "M1178 234 Q1192 240 1206 240 Q1220 239 1232 231",
    lift: 42,
    color: ["#d9895a", "#ee9e6d"],
    width: 3.2,
  },
  {
    key: "w2",
    who: "w",
    open: "1127,212 1135,209 1142,210 1147,217 1149,225 1142,226 1135,224 1130,219",
    lid: "M1120 186 H1153 V224 Q1142 230 1132 224 L1120 214 Z",
    lash: "M1126 216 Q1134 226 1150 224",
    lift: 40,
    color: ["#d9895a", "#ee9e6d"],
    width: 2.6,
  },
] as const;

/** The mics' grilles (for the on-air sound rings) and the mugs' rims (for the steam). */
const MIC = { m: { x: 640, y: 372, dir: -1 }, w: { x: 980, y: 400, dir: 1 } };
const STEAM = [
  { x: 355, y: 712 },
  { x: 1352, y: 702 },
];
const WISP = "M0 0 C-7 -10 7 -18 0 -28 C-7 -37 6 -45 0 -54";

const C = { lash: "#2a160c", ring: "#e9b53f" };

function Img({
  box,
  ...rest
}: {
  box: Box;
  [k: `data-${string}`]: string | number | undefined;
}) {
  return (
    <image
      {...rest}
      href={box.src}
      x={box.x}
      y={box.y}
      width={box.w}
      height={box.h}
    />
  );
}

/**
 * Floor 02 · on air, live.
 *
 * The two hosts take turns. He talks: his lips move, his head nods with the
 * words, his brows lift and his open hand turns and beats as he makes his
 * point, while she listens, chin on her hand, smiling, lifting a brow. Then
 * she answers: her lips move, her brows rise, her hand comes off her chin a
 * little as she talks, and he listens, nodding. Sound rings pulse off the mic
 * of whoever is speaking; steam curls off the mugs; both blink on their own
 * clocks. Hover (or tap): he turns to you and makes his point.
 * Reduced motion: the still frame.
 */
function PodcastScene({ alt }: { alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const id = (name: string) => `${uid}-${name}`;

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (
        !root ||
        !contextSafe ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        return;
      const one = <T extends Element = SVGGElement>(sel: string) =>
        root.querySelector<T>(sel) ?? undefined;
      const all = <T extends Element = SVGGElement>(sel: string) =>
        Array.from(root.querySelectorAll<T>(sel));

      const head = one("[data-head]");
      const headIdle = one("[data-head-idle]");
      const hand = one("[data-hand]");
      const handIdle = one("[data-hand-idle]");
      const arm = one("[data-arm]");
      const armIdle = one("[data-arm-idle]");
      const mouths = {
        m: all<SVGImageElement>("[data-mouth='m']"),
        w: all<SVGImageElement>("[data-mouth='w']"),
      };
      const browsM = all<SVGImageElement>("[data-brow='m']");
      const browsW = all<SVGImageElement>("[data-brow='w']");
      const lids = all("[data-lid]");
      const ringsM = all("[data-ring='m']");
      const ringsW = all("[data-ring='w']");
      const wisps = all("[data-wisp]");
      if (
        !head ||
        !headIdle ||
        !hand ||
        !handIdle ||
        !arm ||
        !armIdle ||
        !mouths.m.length ||
        !mouths.w.length
      )
        return;

      gsap.set([...browsM, ...browsW], { transformOrigin: "50% 80%" });

      /* ---------------- small moves ---------------- */
      const blink = (who: "m" | "w") => {
        const tl = gsap.timeline();
        lids
          .filter((l) => l.dataset.who === who)
          .forEach((lid) => {
            tl.to(lid, { y: 0, duration: 0.07, ease: "power2.in" }, 0).to(
              lid,
              {
                y: -Number(lid.dataset.lift),
                duration: 0.15,
                ease: "power2.out",
              },
              0.09,
            );
          });
        return tl;
      };
      const brows = (who: "m" | "w", y: number, duration = 0.3) => {
        const [near, far] = who === "m" ? browsM : browsW;
        return gsap
          .timeline()
          .to(
            near ?? [],
            { y, rotation: y < 0 ? -2 : 0, duration, ease: "back.out(2)" },
            0,
          )
          .to(
            far ?? [],
            {
              y: y * 0.85,
              rotation: y < 0 ? 2 : 0,
              duration,
              ease: "back.out(2)",
            },
            0,
          );
      };
      const nod = (depth: number, duration = 0.35) =>
        gsap
          .timeline()
          .to(head, {
            rotation: depth,
            svgOrigin: NECK,
            duration,
            ease: "sine.inOut",
          })
          .to(head, {
            rotation: 0,
            svgOrigin: NECK,
            duration: duration * 1.2,
            ease: "sine.inOut",
          });
      const handTo = (
        rotation: number,
        duration: number,
        ease = "power2.inOut",
      ) => gsap.to(hand, { rotation, svgOrigin: WRIST, duration, ease });
      const armTo = (
        rotation: number,
        duration: number,
        ease = "power2.inOut",
      ) => gsap.to(arm, { rotation, svgOrigin: CUFF, duration, ease });

      /** Rings of sound off the speaker's mic. */
      const rings = (who: "m" | "w", duration: number) => {
        const set = who === "m" ? ringsM : ringsW;
        const tl = gsap.timeline();
        for (let t = 0; t < duration; t += 0.55) {
          tl.fromTo(
            set,
            { scale: 0.6, opacity: 0, transformOrigin: "50% 50%" },
            {
              keyframes: { opacity: [0, 0.75, 0] },
              scale: 1.35,
              duration: 0.9,
              stagger: 0.18,
              ease: "sine.out",
              immediateRender: false,
            },
            t,
          );
        }
        return tl;
      };

      /**
       * Talking: syllables. Each is a consonant (lips together, teeth, or just
       * easing) then a vowel held a little longer; words are 1–3 syllables with
       * short breaths between them. Shapes switch on whole frames, and a jump of
       * more than two steps (closed → wide) passes through a middle shape, as the
       * jaw would.
       */
      let seed = 5;
      const rand = () => (
        (seed = (seed * 9301 + 49297) % 233280),
        seed / 233280
      );
      const pick = <T,>(xs: readonly T[]) =>
        xs[Math.floor(rand() * xs.length)]!;
      const mouthTo = (
        tl: gsap.core.Timeline,
        who: "m" | "w",
        v: Viseme,
        t: number,
      ) => {
        const set = mouths[who];
        tl.set(set, { opacity: 0 }, t).set(
          set.filter((m) => m.dataset.viseme === v),
          { opacity: 1 },
          t,
        );
      };
      const lips = (who: "m" | "w", duration: number) => {
        const tl = gsap.timeline();
        const vowels: Viseme[] = [
          "small",
          "mid",
          "mid",
          "wide",
          "oo",
          "small",
          "ee",
        ];
        const consonants: Viseme[] = [
          "closed",
          "ee",
          "ee",
          "rest",
          "small",
          "closed",
        ];
        let t = 0;
        let last: Viseme = "rest";
        const to = (v: Viseme, hold: number) => {
          if (Math.abs(OPEN[v] - OPEN[last]) > 2.5) {
            mouthTo(tl, who, OPEN[v] > OPEN[last] ? "small" : "ee", t);
            t += 0.04;
          }
          mouthTo(tl, who, v, t);
          last = v;
          t += hold;
        };
        while (t < duration - 0.3) {
          const syllables = 1 + Math.floor(rand() * 3);
          for (let k = 0; k < syllables && t < duration - 0.2; k++) {
            to(pick(consonants), 0.05 + rand() * 0.04);
            to(pick(vowels), 0.09 + rand() * 0.09);
          }
          // between words: a breath, or run straight on
          if (rand() < 0.35)
            to(rand() < 0.5 ? "rest" : "ee", 0.08 + rand() * 0.14);
        }
        to("closed", 0.07);
        to("rest", 0);
        return tl;
      };

      /** He talks: lips, head nods with the words, the hand turns and beats. */
      const heTalks = (duration: number) => {
        const tl = gsap.timeline();
        tl.add(lips("m", duration), 0).add(rings("m", duration), 0);
        tl.add(brows("m", -6, 0.25), 0.2).add(brows("m", 0, 0.4), 0.75);
        for (let t = 0.1; t < duration - 0.4; t += 0.9 + rand() * 0.5)
          tl.add(nod(rand() < 0.5 ? 1.4 : -1, 0.3), t);
        // the hand: opens out toward her, then beats with the words
        tl.add(handTo(-5, 0.5, "back.out(1.6)"), 0.15);
        for (let t = 0.8; t < duration - 0.6; t += 0.7)
          tl.to(
            hand,
            {
              rotation: -5 + (rand() < 0.5 ? 2.5 : 1.5),
              svgOrigin: WRIST,
              duration: 0.18,
              ease: "sine.out",
              yoyo: true,
              repeat: 1,
            },
            t,
          );
        if (duration > 2)
          tl.add(brows("m", -7, 0.25), duration * 0.6).add(
            brows("m", 0, 0.45),
            duration * 0.6 + 0.5,
          );
        tl.add(handTo(0, 0.7), duration - 0.3);
        return tl;
      };
      /** She listens: smiles, a brow lifts, she settles her chin on her hand. */
      const sheListens = (duration: number) =>
        gsap
          .timeline()
          .add(brows("w", -5, 0.3), duration * 0.3)
          .add(brows("w", 0, 0.5), duration * 0.3 + 0.7)
          .add(armTo(-0.8, 0.9, "sine.inOut"), 0.2)
          .add(armTo(0, 1, "sine.inOut"), duration * 0.6);
      /** She answers: lips, brows, her hand lifts a little off her chin. */
      const sheTalks = (duration: number) => {
        const tl = gsap.timeline();
        tl.add(lips("w", duration), 0).add(rings("w", duration), 0);
        tl.add(armTo(2.2, 0.45, "power2.out"), 0.05);
        tl.add(brows("w", -7, 0.25), 0.25).add(brows("w", 0, 0.4), 0.8);
        if (duration > 1.8)
          tl.add(brows("w", -6, 0.25), duration * 0.6).add(
            brows("w", 0, 0.4),
            duration * 0.6 + 0.45,
          );
        for (let t = 0.9; t < duration - 0.5; t += 0.85)
          tl.to(
            arm,
            {
              rotation: 1.2,
              svgOrigin: CUFF,
              duration: 0.22,
              ease: "sine.inOut",
              yoyo: true,
              repeat: 1,
            },
            t,
          );
        tl.add(armTo(0, 0.6), duration - 0.2);
        return tl;
      };
      /** He listens: nods along, a brow up. */
      const heListens = (duration: number) => {
        const tl = gsap.timeline();
        tl.add(nod(2, 0.35), 0.4).add(nod(1.6, 0.3), 1.3);
        if (duration > 2.4) tl.add(nod(1.8, 0.35), duration - 0.9);
        tl.add(brows("m", -5, 0.3), 0.9).add(brows("m", 0, 0.5), 1.6);
        return tl;
      };

      const story = gsap.timeline({ repeat: -1, paused: true });
      story
        .add(heTalks(3.4), 0.3)
        .add(sheListens(3.4), 0.3)
        .add(sheTalks(2.8), 4.1)
        .add(heListens(2.8), 4.1)
        .add(heTalks(2.2), 7.4)
        .add(sheListens(2.2), 7.4)
        .add(sheTalks(1.6), 10)
        .add(heListens(1.6), 10)
        .set({}, {}, 12.2);

      /* ---------------- idle: breathing, a slight sway, steam ---------------- */
      const idle: gsap.core.Animation[] = [
        gsap.fromTo(
          headIdle,
          { rotation: -0.5 },
          {
            rotation: 0.6,
            svgOrigin: NECK,
            duration: 3.1,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
            paused: true,
          },
        ),
        gsap.fromTo(
          handIdle,
          { rotation: -0.6 },
          {
            rotation: 0.6,
            svgOrigin: WRIST,
            duration: 2.4,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
            paused: true,
          },
        ),
        gsap.fromTo(
          armIdle,
          { rotation: -0.35 },
          {
            rotation: 0.35,
            svgOrigin: CUFF,
            duration: 2.8,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
            paused: true,
          },
        ),
        ...wisps.map((w, i) =>
          gsap.fromTo(
            w,
            { y: 0, opacity: 0, scaleX: 1 },
            {
              keyframes: { opacity: [0, 0.5, 0] },
              y: -14,
              scaleX: 1.4,
              duration: 3.2,
              ease: "sine.out",
              repeat: -1,
              delay: i * 0.8,
              paused: true,
            },
          ),
        ),
      ];

      /* ---------------- clocks: blinks ---------------- */
      let running = false;
      const blinkM = contextSafe(() => {
        if (running) blink("m");
        gsap.delayedCall(2.6 + Math.random() * 2.8, blinkM);
      });
      const blinkW = contextSafe(() => {
        if (running) blink("w");
        gsap.delayedCall(2.2 + Math.random() * 2.6, blinkW);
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
      const st = ScrollTrigger.create({
        trigger: root,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => ((onScreen = self.isActive), sync()),
      });
      document.addEventListener("visibilitychange", sync);
      blinkM();
      blinkW();

      const stopWaiting = afterIntro(
        contextSafe(() => {
          gsap
            .timeline({
              delay: 0.3,
              onComplete: () => ((entered = true), sync()),
            })
            .add(brows("w", -5, 0.25), 0)
            .add(brows("w", 0, 0.4), 0.45)
            .add(brows("m", -5, 0.25), 0.2)
            .add(brows("m", 0, 0.4), 0.65);
        }),
      );

      /* ---------------- hover (mouse) or tap: he makes his point ---------------- */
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
          .add(() => {
            (["m", "w"] as const).forEach((who) =>
              mouths[who].forEach((m) =>
                gsap.set(m, { opacity: m.dataset.viseme === "rest" ? 1 : 0 }),
              ),
            );
          }, 0)
          .add(gsap.to([hand, arm, head], { rotation: 0, duration: 0.2 }), 0)
          .add(heTalks(2.2), 0.2)
          .add(sheListens(2.2), 0.2);
        moment.paused(!running);
      });
      const onEnter = (e: PointerEvent) =>
        void (e.pointerType === "mouse" && play());
      const onDown = (e: PointerEvent) =>
        void (e.pointerType !== "mouse" && play());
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

  const lids = (who: "m" | "w") =>
    EYES.filter((e) => e.who === who).map((e) => (
      <g key={e.key} clipPath={`url(#${id(`eye-${e.key}`)})`}>
        <g
          data-lid
          data-who={who}
          data-lift={e.lift}
          transform={`translate(0 ${-e.lift})`}
        >
          <path d={e.lid} fill={`url(#${id(`lid-${e.key}`)})`} />
          <path
            d={e.lash}
            fill="none"
            stroke={C.lash}
            strokeWidth={e.width}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>
    ));

  const mouthFrames = (who: "m" | "w") => {
    const m = MOUTHS[who];
    return VISEMES.map((v) => (
      <image
        key={v}
        data-mouth={who}
        data-viseme={v}
        href={m.src[v]}
        x={m.x}
        y={m.y}
        width={m.w}
        height={m.h}
        opacity={v === "rest" ? 1 : 0}
      />
    ));
  };

  const ringSet = (who: "m" | "w") => {
    const { x, y, dir } = MIC[who];
    return [0, 1, 2].map((k) => (
      <path
        key={k}
        data-ring={who}
        d={`M${x + dir * (28 + k * 16)} ${y - 26 - k * 8} Q${x + dir * (44 + k * 18)} ${y} ${x + dir * (28 + k * 16)} ${y + 26 + k * 8}`}
        fill="none"
        stroke={C.ring}
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0"
      />
    ));
  };

  return (
    <div
      ref={ref}
      role="img"
      aria-label={alt} title={alt}
      className="relative w-full touch-manipulation @container"
      style={{ aspectRatio: `${STAGE.w} / ${STAGE.h}` }}
    >
      <div
        aria-hidden="true"
        className="absolute top-0 left-0 origin-top-left"
        style={{
          width: STAGE.w,
          height: STAGE.h,
          transform: `scale(tan(atan2(100cqw, ${STAGE.w}px)))`,
        }}
      >
        <svg
          width={STAGE.w}
          height={STAGE.h}
          viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`}
          overflow="visible"
          className="absolute inset-0 overflow-visible"
        >
          <defs>
            {EYES.map((e) => (
              <clipPath key={e.key} id={id(`eye-${e.key}`)}>
                <polygon points={e.open} />
              </clipPath>
            ))}
            {EYES.map((e) => (
              <linearGradient
                key={e.key}
                id={id(`lid-${e.key}`)}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0.55" stopColor={e.color[0]} />
                <stop offset="0.92" stopColor={e.color[1]} />
              </linearGradient>
            ))}
          </defs>

          <Img box={IMG.base} />

          {/* her face over the base: open mouth, blinks, brows */}
          {mouthFrames("w")}
          {lids("w")}
          <Img box={IMG.browW1} data-brow="w" />
          <Img box={IMG.browW2} data-brow="w" />

          {/* her chin-rest hand and forearm */}
          <g data-arm-idle>
            <g data-arm>
              <Img box={IMG.armW} />
            </g>
          </g>

          {/* his head: nods with the words */}
          <g data-head-idle>
            <g data-head>
              <Img box={IMG.headM} />
              {mouthFrames("m")}
              {lids("m")}
              <Img box={IMG.browM1} data-brow="m" />
              <Img box={IMG.browM2} data-brow="m" />
            </g>
          </g>

          {/* his open hand */}
          <g data-hand-idle>
            <g data-hand>
              <Img box={IMG.handM} />
            </g>
          </g>
          {/* the watch sits over the wrist and hides the joint as the hand turns */}
          <Img box={IMG.watchM} />

          {/* on air: sound rings off the speaker's mic */}
          {ringSet("m")}
          {ringSet("w")}

          {/* steam off the mugs */}
          {STEAM.map((s, i) => (
            <g key={i} transform={`translate(${s.x} ${s.y})`}>
              {[-14, 10].map((dx, k) => (
                <path
                  key={k}
                  data-wisp
                  d={WISP}
                  transform={`translate(${dx} 0)`}
                  fill="none"
                  stroke="#fff"
                  strokeWidth="5"
                  strokeLinecap="round"
                  opacity="0"
                />
              ))}
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

export default PodcastScene;
