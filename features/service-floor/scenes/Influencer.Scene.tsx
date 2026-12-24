"use client";

import { useId, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { afterIntro } from "@/lib/helpers/afterIntro";
import leftImg from "@/public/images/website/services/influncer-marketing/live/left.webp";
import rightImg from "@/public/images/website/services/influncer-marketing/live/right.webp";
import productImg from "@/public/images/website/services/influncer-marketing/live/product.webp";
import mouthImg from "@/public/images/website/services/influncer-marketing/live/mouth-open.webp";
import browALImg from "@/public/images/website/services/influncer-marketing/live/brow-a-l.webp";
import browARImg from "@/public/images/website/services/influncer-marketing/live/brow-a-r.webp";
import browBImg from "@/public/images/website/services/influncer-marketing/live/brow-b.webp";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/*
 * The creator shoot ("CTM_Influencer_Marketing_Hero_Taller_Filmmaker 1.png",
 * 3000 × 2400), cut into layers in public/images/website/services/
 * influncer-marketing/live at half size: the influencer with her chair and the
 * table (brows painted out, mouth painted closed, the product lifted off), the
 * product in her hands, her open mouth, her brows; the camerawoman with her
 * phone on its gimbal (brow painted out) and her brow. Coordinates are the
 * creative's own pixels: the SVG's viewBox crops it to the two of them, and
 * the half-size images are drawn at full size. The phone's screen shows a
 * live feed: an SVG <use> of the influencer's group, framed with a viewBox.
 */
const VIEW = { x: 240, y: 110, w: 2470, h: 2140 };
/** The stage in CSS pixels (half the creative), scaled to the box with container units. */
const STAGE = { w: VIEW.w / 2, h: VIEW.h / 2 };

type Box = { src: string; x: number; y: number; w: number; h: number };
const IMG = {
  left: { src: leftImg.src, x: 261, y: 465, w: 1782, h: 1772 },
  right: { src: rightImg.src, x: 1805, y: 123, w: 880, h: 2126 },
  product: { src: productImg.src, x: 917, y: 697, w: 235, h: 356 },
  mouth: { src: mouthImg.src, x: 787, y: 706, w: 107, h: 85 },
  browAL: { src: browALImg.src, x: 726, y: 629, w: 82, h: 42 },
  browAR: { src: browARImg.src, x: 816, y: 598, w: 49, h: 43 },
  browB: { src: browBImg.src, x: 2200, y: 298, w: 73, h: 45 },
} satisfies Record<string, Box>;

/** Pivots: her hands turn between the wrists; she breathes from the seat; the camerawoman shifts her weight over her feet. */
const HANDS = "1000 1080";
const SEAT = "700 1560";
const FEET = "2150 2240";
const MOUTH_TOP = "840 732";

/** Each eye's opening (inside the lashes) and the lid that slides down over it. */
const EYES = [
  {
    key: "al",
    open: "752,693 760,689 768,684 776,680 785,676.5 794,675 799,678 798,684 793,689 785,693.5 775,695.5 765,695.5 757,695",
    lid: "M746 650 H805 V684 L799 684 Q778 703 752 693 L746 693 Z",
    lash: "M799 684 Q778 703 752 693 L746 694",
    lift: 48,
    color: ["#b8693f", "#dc9364"],
    who: "a",
  },
  {
    key: "ar",
    open: "831,660 835,654 840,650 846,648 851,649 853,654 849,660 843,664 836,665",
    lid: "M826 630 H859 V654 L853 654 Q843 673 831 660 L826 660 Z",
    lash: "M853 654 Q843 673 831 660",
    lift: 40,
    color: ["#a8603c", "#cf8558"],
    who: "a",
  },
  {
    key: "b",
    open: "2237,346 2246,341 2255,337 2264,334 2268,333 2266,338 2259,344 2250,350 2244,352 2238,350",
    lid: "M2230 305 H2275 V333 L2268 333 Q2252 365 2237 346 L2230 346 Z",
    lash: "M2268 333 Q2252 365 2237 346",
    lift: 52,
    color: ["#b0603c", "#d98a5a"],
    who: "b",
  },
] as const;

/** The product: its body (for the sheen) and where it catches the light. */
const BOTTLE = "1002,800 1098,800 1098,985 1002,985";
const SPARKLES = [
  { x: 1098, y: 815, r: 16 },
  { x: 1012, y: 770, r: 11 },
  { x: 1060, y: 712, r: 10 },
];

/**
 * The phone's glass: a 100 × 230 layout mapped onto the screen in the picture
 * (top-left 1890,402; top-right 1979,400; bottom-left 1910,630).
 */
const GLASS = { w: 100, h: 230, matrix: "matrix(0.89 -0.02 0.08696 0.9913 1890 402)" };
const FEED = { x: 3, y: 24, w: 94, h: 162 };
const shot = (x: number, y: number, w: number) => `${x} ${y} ${w} ${Math.round(((w * FEED.h) / FEED.w) * 10) / 10}`;
const SHOT = {
  medium: shot(600, 430, 600),
  close: shot(690, 560, 420),
  product: shot(880, 640, 320),
};

/** Reactions floating off the phone into the room. */
const HEART = "M0 9 C-9 1 -10 -6 -5 -9 C-2 -11 0 -8 0 -6 C0 -8 2 -11 5 -9 C10 -6 9 1 0 9 Z";
const REACTIONS = Array.from({ length: 10 }, (_, i) => ({
  kind: i % 4 === 3 ? "comment" : "heart",
  color: ["#e0453a", "#f06b8b", "#e0453a", "#fff", "#f39c4f", "#f06b8b"][i % 6],
  dx: -140 - ((i * 47) % 160),
  dy: -150 - ((i * 61) % 110),
  s: 4.2 + (i % 3) * 1.1,
}));
const EMIT = { x: 1880, y: 430 };

const C = {
  lash: "#2a140c",
  rec: "#e0453a",
  screen: "#141317",
};

function star(cx: number, cy: number, r: number) {
  const k = r * 0.22;
  return `M${cx} ${cy - r} Q${cx + k} ${cy - k} ${cx + r} ${cy} Q${cx + k} ${cy + k} ${cx} ${cy + r} Q${cx - k} ${cy + k} ${cx - r} ${cy} Q${cx - k} ${cy - k} ${cx} ${cy - r} Z`;
}

const pad = (n: number) => String(Math.floor(n)).padStart(2, "0");

function Img({ box, ...data }: { box: Box; [k: `data-${string}`]: string | number | undefined }) {
  return <image {...data} href={box.src} x={box.x} y={box.y} width={box.w} height={box.h} />;
}

/**
 * Floor 08 · the creator shoot, live.
 *
 * The influencer talks to camera (her lips move, her brows lift on the
 * important words), then presents the product: her hands turn it toward the
 * lens, it glints and a sheen runs over it, and she gives it a little shake.
 * The camerawoman films her on a gimbal, shifting her weight, blinking, her
 * brows lifting when the product comes up. The phone shows the live feed
 * (LIVE, timer, record button) cutting between a medium shot, a close-up and
 * the product, and hearts and comments float off it into the room.
 * Hover (or tap): she shows you the product and the hearts pour in.
 * Reduced motion: the still frame, the feed still showing her.
 */
function InfluencerScene({ alt }: { alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const id = (name: string) => `${uid}-${name}`;

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const one = <T extends Element = SVGGElement>(sel: string) => root.querySelector<T>(sel) ?? undefined;
      const all = <T extends Element = SVGGElement>(sel: string) => Array.from(root.querySelectorAll<T>(sel));

      const seat = one("[data-seat]");
      const hands = one("[data-hands]");
      const handsIdle = one("[data-hands-idle]");
      const mouth = one<SVGImageElement>("[data-mouth]");
      const bAL = one<SVGImageElement>("[data-brow='al']");
      const bAR = one<SVGImageElement>("[data-brow='ar']");
      const bB = one<SVGImageElement>("[data-brow='b']");
      const lids = all("[data-lid]");
      const filmer = one("[data-filmer]");
      const feed = one<SVGSVGElement>("[data-feed]");
      const sheen = one("[data-sheen]");
      const sparkles = all("[data-sparkle]");
      const reactions = all("[data-reaction]");
      const recDot = all("[data-rec]");
      const recBtn = one("[data-rec-btn]");
      const timer = one<SVGTextElement>("[data-timer]");
      const viewers = one<SVGTextElement>("[data-viewers]");
      const glow = one("[data-glow]");
      if (!seat || !hands || !handsIdle || !mouth || !bAL || !bAR || !bB || !filmer || !feed) return;

      gsap.set([bAL, bAR, bB], { transformOrigin: "50% 70%" });

      /* ---------------- small moves ---------------- */
      const blink = (who: "a" | "b") => {
        const tl = gsap.timeline();
        lids
          .filter((l) => l.dataset.who === who)
          .forEach((lid) => {
            tl.to(lid, { y: 0, duration: 0.07, ease: "power2.in" }, 0).to(lid, { y: -Number(lid.dataset.lift), duration: 0.15, ease: "power2.out" }, 0.09);
          });
        return tl;
      };
      const browsA = (y: number, rot = 0, duration = 0.3) =>
        gsap.timeline().to(bAL, { y, rotation: -rot, duration, ease: "back.out(2)" }, 0).to(bAR, { y: y * 0.85, rotation: rot, duration, ease: "back.out(2)" }, 0);
      const browB = (y: number, duration = 0.35) => gsap.to(bB, { y, rotation: y < 0 ? -4 : 0, duration, ease: "back.out(2)" });
      const handsTo = (rotation: number, duration: number, ease = "power2.inOut") => gsap.to(hands, { rotation, svgOrigin: HANDS, duration, ease });
      const frame = (name: keyof typeof SHOT, duration = 0.9) => gsap.to(feed, { attr: { viewBox: SHOT[name] }, duration, ease: "power2.inOut" });

      /** Talking: the lips open and close in an uneven rhythm, the brows lift on a word or two. */
      let seed = 7;
      const rand = () => ((seed = (seed * 9301 + 49297) % 233280), seed / 233280);
      const talk = (duration: number) => {
        const tl = gsap.timeline();
        let t = 0;
        while (t < duration) {
          const open = rand() < 0.22 ? 0.15 : 0.45 + rand() * 0.55;
          const d = 0.08 + rand() * 0.09;
          tl.to(mouth, { opacity: open, scaleY: 0.8 + open * 0.2, svgOrigin: MOUTH_TOP, duration: d, ease: "sine.inOut" }, t);
          t += d + (rand() < 0.12 ? 0.18 : 0);
        }
        tl.to(mouth, { opacity: 1, scaleY: 1, svgOrigin: MOUTH_TOP, duration: 0.15 }, t);
        // emphasis
        tl.add(browsA(-9, 3, 0.25), duration * 0.25).add(browsA(0, 0, 0.4), duration * 0.25 + 0.5);
        if (duration > 1.8) tl.add(browsA(-6, -2, 0.25), duration * 0.7).add(browsA(0, 0, 0.4), duration * 0.7 + 0.4);
        return tl;
      };

      /** The product catches the light. */
      const glint = () =>
        gsap
          .timeline()
          .fromTo(sheen ?? [], { x: 0 }, { x: 150, duration: 0.85, ease: "power2.inOut", immediateRender: false }, 0)
          .to(glow ?? [], { opacity: 0.85, duration: 0.4 }, 0)
          .fromTo(
            sparkles,
            { scale: 0, rotation: -40, autoAlpha: 1, transformOrigin: "50% 50%" },
            { scale: 1, rotation: 0, duration: 0.3, ease: "back.out(3)", stagger: 0.15, yoyo: true, repeat: 1, repeatDelay: 0.25, immediateRender: false },
            0.2,
          )
          .to(glow ?? [], { opacity: 0, duration: 0.8 }, 1.4);

      /** Hearts and comments float off the phone. */
      let r = 0;
      const react = () => {
        const el = reactions[r++ % reactions.length];
        if (!el) return;
        const i = Number(el.dataset.i);
        const p = REACTIONS[i];
        gsap.fromTo(
          el,
          { x: 0, y: 0, scale: 0.3, opacity: 0, rotation: 0 },
          {
            keyframes: { opacity: [0, 1, 1, 0], ease: "none" },
            x: p.dx,
            y: p.dy,
            scale: p.s,
            rotation: (i % 2 ? 1 : -1) * 14,
            duration: 2.6,
            ease: "sine.out",
            svgOrigin: "0 0",
          },
        );
      };
      const burst = (n: number) => {
        const tl = gsap.timeline();
        for (let k = 0; k < n; k++) tl.add(react, k * 0.12);
        return tl;
      };

      const present = () =>
        gsap
          .timeline()
          .add(handsTo(2.6, 0.9, "back.out(1.6)"), 0)
          .add(frame("product", 0.9), 0.05)
          .add(browsA(-8, 2, 0.3), 0.2)
          .add(glint(), 0.6)
          .add(browB(-7), 0.5)
          .add(burst(5), 0.7)
          // a little shake to show it off
          .to(hands, { rotation: 1.2, svgOrigin: HANDS, duration: 0.18, ease: "sine.inOut", yoyo: true, repeat: 3 }, 1.5)
          .add(browsA(0, 0, 0.4), 1.6)
          .add(browB(0), 2.2);

      const rest = () => gsap.timeline().add(handsTo(0, 1), 0).add(frame("medium", 1.1), 0);

      const story = gsap.timeline({ repeat: -1, paused: true });
      story
        .add(talk(2.2), 0.5)
        .add(frame("close", 1), 0.6)
        .add(present(), 3)
        .add(talk(2), 5.4)
        .add(frame("close", 0.9), 5.6)
        .add(rest(), 7.6)
        .add(talk(1.7), 9)
        .add(browsA(-7, 0, 0.18), 10.8)
        .add(browsA(0, 0, 0.35), 11.15)
        .set({}, {}, 12.2);

      /* ---------------- idle ---------------- */
      const idle: gsap.core.Animation[] = [
        gsap.to(seat, { scaleY: 1.003, svgOrigin: SEAT, duration: 2.3, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true }),
        gsap.fromTo(handsIdle, { rotation: -0.4 }, { rotation: 0.5, svgOrigin: HANDS, duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true }),
        gsap.fromTo(filmer, { skewX: -0.25 }, { skewX: 0.3, svgOrigin: FEET, duration: 3.4, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true }),
        gsap.to(filmer, { scaleY: 1.003, svgOrigin: FEET, duration: 2, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true }),
        gsap.to(recDot, { opacity: 0.2, duration: 0.55, ease: "steps(1)", yoyo: true, repeat: -1, paused: true }),
        gsap.to(recBtn ?? [], { scale: 0.82, transformOrigin: "50% 50%", duration: 0.8, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true }),
      ];

      /* ---------------- clocks: blinks, a steady trickle of hearts, the timer ---------------- */
      let running = false;
      const blinkA = contextSafe(() => {
        if (running) blink("a");
        gsap.delayedCall(2.4 + Math.random() * 2.6, blinkA);
      });
      const blinkB = contextSafe(() => {
        if (running) blink("b");
        gsap.delayedCall(2.8 + Math.random() * 3, blinkB);
      });
      const trickle = contextSafe(() => {
        if (running) react();
        gsap.delayedCall(0.9 + Math.random() * 1.2, trickle);
      });
      let secs = 0;
      let count = 2400;
      const tick = (_t: number, dt: number) => {
        if (!running) return;
        const before = Math.floor(secs);
        secs += dt / 1000;
        if (Math.floor(secs) !== before) {
          if (timer) timer.textContent = `${pad(secs / 60)}:${pad(secs % 60)}`;
          count += Math.round(Math.random() * 9);
          if (viewers) viewers.textContent = `${(count / 1000).toFixed(1)}K`;
        }
      };
      gsap.ticker.add(tick);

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
      blinkA();
      blinkB();
      trickle();

      const stopWaiting = afterIntro(
        contextSafe(() => {
          gsap
            .timeline({ delay: 0.3, onComplete: () => ((entered = true), sync()) })
            .add(browsA(-7, 0, 0.25), 0)
            .add(browsA(0, 0, 0.4), 0.45)
            .add(browB(-5), 0.2)
            .add(browB(0), 0.7);
        }),
      );

      /* ---------------- hover (mouse) or tap: she shows you the product ---------------- */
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
          .add(present(), 0)
          .add(burst(6), 1.4)
          .add(talk(1.4), 2.4)
          .add(rest(), 3.4);
        moment.paused(!running);
      });
      const onEnter = (e: PointerEvent) => void (e.pointerType === "mouse" && play());
      const onDown = (e: PointerEvent) => void (e.pointerType !== "mouse" && play());
      root.addEventListener("pointerenter", onEnter);
      root.addEventListener("pointerdown", onDown);

      return () => {
        stopWaiting();
        st.kill();
        gsap.ticker.remove(tick);
        document.removeEventListener("visibilitychange", sync);
        root.removeEventListener("pointerenter", onEnter);
        root.removeEventListener("pointerdown", onDown);
      };
    },
    { scope: ref },
  );

  const lids = (who: "a" | "b") =>
    EYES.filter((e) => e.who === who).map((e) => (
      <g key={e.key} clipPath={`url(#${id(`eye-${e.key}`)})`}>
        <g data-lid data-who={who} data-lift={e.lift} transform={`translate(0 ${-e.lift})`}>
          <path d={e.lid} fill={`url(#${id(`lid-${e.key}`)})`} />
          <path d={e.lash} fill="none" stroke={C.lash} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
    ));

  return (
    <div ref={ref} role="img" aria-label={alt} title={alt} className="relative w-full touch-manipulation @container" style={{ aspectRatio: `${STAGE.w} / ${STAGE.h}` }}>
      <div aria-hidden="true" className="absolute top-0 left-0 origin-top-left" style={{ width: STAGE.w, height: STAGE.h, transform: `scale(tan(atan2(100cqw, ${STAGE.w}px)))` }}>
        <svg width={STAGE.w} height={STAGE.h} viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`} overflow="visible" className="absolute inset-0 overflow-visible">
          <defs>
            <filter id={id("ground")} x="-20%" y="-300%" width="140%" height="700%">
              <feGaussianBlur stdDeviation="14" />
            </filter>
            {EYES.map((e) => (
              <clipPath key={e.key} id={id(`eye-${e.key}`)}>
                <polygon points={e.open} />
              </clipPath>
            ))}
            {EYES.map((e) => (
              <linearGradient key={e.key} id={id(`lid-${e.key}`)} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0.55" stopColor={e.color[0]} />
                <stop offset="0.9" stopColor={e.color[1]} />
              </linearGradient>
            ))}
            <clipPath id={id("bottle")}>
              <polygon points={BOTTLE} />
            </clipPath>
            <linearGradient id={id("sheen")} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.5" stopColor="#fff" stopOpacity="0.8" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <radialGradient id={id("glow")}>
              <stop offset="0" stopColor="#fff3cf" stopOpacity="0.9" />
              <stop offset="0.5" stopColor="#f6d58a" stopOpacity="0.35" />
              <stop offset="1" stopColor="#f6d58a" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={id("backdrop")} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f3e4d0" />
              <stop offset="1" stopColor="#dcc2a2" />
            </linearGradient>
            <linearGradient id={id("shade")} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#000" stopOpacity="0.45" />
              <stop offset="0.2" stopColor="#000" stopOpacity="0" />
              <stop offset="0.8" stopColor="#000" stopOpacity="0" />
              <stop offset="1" stopColor="#000" stopOpacity="0.35" />
            </linearGradient>
            <clipPath id={id("glass")}>
              <rect x="0" y="0" width={GLASS.w} height={GLASS.h} rx="9" />
            </clipPath>
          </defs>

          {/* shadows on the floor */}
          <g fill="#4a3420" opacity="0.2" filter={`url(#${id("ground")})`}>
            <ellipse cx="700" cy="2200" rx="430" ry="20" />
            <ellipse cx="1090" cy="2190" rx="200" ry="16" />
            <ellipse cx="2160" cy="2230" rx="300" ry="18" />
          </g>

          {/* ---------------- the influencer, her chair and the table: everything the phone sees ---------------- */}
          <g id={id("creator")}>
            <g data-seat>
              <Img box={IMG.left} />
              <Img box={IMG.mouth} data-mouth />
              {lids("a")}
              <Img box={IMG.browAL} data-brow="al" />
              <Img box={IMG.browAR} data-brow="ar" />

              {/* the product in her hands */}
              <g data-hands-idle>
                <g data-hands>
                  <circle data-glow cx="1050" cy="860" r="150" fill={`url(#${id("glow")})`} opacity="0" />
                  <Img box={IMG.product} />
                  <g clipPath={`url(#${id("bottle")})`}>
                    <rect data-sheen x="940" y="760" width="40" height="260" fill={`url(#${id("sheen")})`} transform="skewX(-16)" />
                  </g>
                  {SPARKLES.map((s, i) => (
                    <path key={i} data-sparkle d={star(s.x, s.y, s.r)} fill="#fffaf0" style={{ visibility: "hidden" }} />
                  ))}
                </g>
              </g>
            </g>
          </g>

          {/* ---------------- the camerawoman, filming on her gimbal ---------------- */}
          <g data-filmer>
            <Img box={IMG.right} />
            {lids("b")}
            <Img box={IMG.browB} data-brow="b" />

            {/* the phone's screen: the live feed */}
            <g transform={GLASS.matrix}>
              <g clipPath={`url(#${id("glass")})`}>
                <rect x="0" y="0" width={GLASS.w} height={GLASS.h} fill={C.screen} />
                <svg data-feed x={FEED.x} y={FEED.y} width={FEED.w} height={FEED.h} viewBox={SHOT.medium} preserveAspectRatio="xMidYMid slice">
                  <rect x={VIEW.x} y={VIEW.y} width={VIEW.w} height={VIEW.h} fill={`url(#${id("backdrop")})`} />
                  <use href={`#${id("creator")}`} />
                </svg>
                <rect x={FEED.x} y={FEED.y} width={FEED.w} height={FEED.h} fill={`url(#${id("shade")})`} />
                {/* top: LIVE, viewers, timer */}
                <g className="font-inter" fontWeight="800">
                  <rect x="7" y="28" width="22" height="10" rx="2.5" fill={C.rec} />
                  <text x="18" y="35.6" fontSize="6.4" textAnchor="middle" fill="#fff" letterSpacing="0.4">
                    LIVE
                  </text>
                  <rect x="32" y="28" width="26" height="10" rx="2.5" fill="#000" fillOpacity="0.45" />
                  <circle cx="37" cy="33" r="2" fill="#fff" />
                  <text data-viewers x="41" y="35.6" fontSize="6" fill="#fff">
                    2.4K
                  </text>
                  <text data-timer x="92" y="35.6" fontSize="6.2" textAnchor="end" fill="#fff" style={{ fontVariantNumeric: "tabular-nums" }}>
                    00:00
                  </text>
                </g>
                {/* the notch */}
                <rect x="38" y="7" width="24" height="6" rx="3" fill="#000" />
                {/* bottom: the record button */}
                <circle cx="50" cy="207" r="12" fill="none" stroke="#fff" strokeWidth="2.4" />
                <circle data-rec-btn cx="50" cy="207" r="8.5" fill={C.rec} />
                <circle data-rec cx="16" cy="207" r="2.6" fill={C.rec} />
                <text x="21" y="209.4" fontSize="6.5" fontWeight="700" fill="#fff" className="font-inter">
                  REC
                </text>
              </g>
            </g>
          </g>

          {/* hearts and comments floating off the phone */}
          <g transform={`translate(${EMIT.x} ${EMIT.y})`}>
            {REACTIONS.map((p, i) =>
              p.kind === "heart" ? (
                <path key={i} data-reaction data-i={i} d={HEART} fill={p.color} stroke="#fff" strokeWidth="1.2" opacity="0" />
              ) : (
                <g key={i} data-reaction data-i={i} opacity="0">
                  <rect x="-10" y="-7" width="20" height="13" rx="5" fill="#fff" stroke="#e8d9c2" strokeWidth="0.8" />
                  <path d="M-5 5 L-6 10 L0 5 Z" fill="#fff" />
                  {[-4, 0, 4].map((x) => (
                    <circle key={x} cx={x} cy="-0.5" r="1.3" fill="#c9a37b" />
                  ))}
                </g>
              ),
            )}
          </g>
        </svg>
      </div>
    </div>
  );
}

export default InfluencerScene;
