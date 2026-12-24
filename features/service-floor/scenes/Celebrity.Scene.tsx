"use client";

import { useId, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { afterIntro } from "@/lib/helpers/afterIntro";
import rig from "@/public/images/website/services/celebrity-endorsement/star/rig.webp";
import body from "@/public/images/website/services/celebrity-endorsement/star/body.webp";
import forearm from "@/public/images/website/services/celebrity-endorsement/star/forearm.webp";
import camera from "@/public/images/website/services/celebrity-endorsement/star/camera.webp";
import browL from "@/public/images/website/services/celebrity-endorsement/star/brow-l.webp";
import browR from "@/public/images/website/services/celebrity-endorsement/star/brow-r.webp";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/*
 * The star on set ("Celebrity endorsement.png", 1402 × 1122), cut into layers
 * in public/images/website/services/celebrity-endorsement/star: the softbox and
 * tripod (rig), the camera body, the woman with her brows painted out and the
 * forearm lifted off (body), the forearm with the hand and the perfume, and
 * the two brows. Everything sits on a 1402 × 1122 stage in the picture's own
 * pixels, scaled to the box with container units, so the layers line up at
 * every width. The camera's screen and the field monitor on top of it show a
 * live feed: an SVG <use> of the woman's group, framed with a viewBox.
 */
const STAGE = { w: 1402, h: 1122 };

/** A layer image placed at its spot on the stage. */
const IMG = {
  body: { src: body.src, x: 288, y: 1, w: 652, h: 1121 },
  forearm: { src: forearm.src, x: 796, y: 103, w: 99, h: 317 },
  camera: { src: camera.src, x: 1035, y: 328, w: 260, h: 147 },
  browL: { src: browL.src, x: 631, y: 76, w: 44, h: 28 },
  browR: { src: browR.src, x: 683, y: 61, w: 30, h: 22 },
};

/** Pivots: her weight shifts over her feet, the forearm turns at the elbow, the camera on the tripod head. */
const FEET = "560 1110";
const ELBOW = "812 396";
const TRIPOD = "1203 478";

/** Each eye's opening (inside the lashes) and the lid that slides down over it to blink. */
const EYES = {
  l: {
    open: "643,107 646,104.5 650,102.5 655,101.3 660,101 665,101.3 669,102 672,103 674.5,104.5 672,106.5 668,108 663,109 657,109.3 651,109 647,108.3",
    lid: "M638 80 H679 V104.5 H674.5 Q659 111.5 643 107 L638 107 Z",
    lash: "M674.5 104.5 Q659 111.5 643 107 L639 106",
    lift: 28,
  },
  r: {
    open: "692.5,92 694,89 697,87 700,86.2 704,86.5 707,87.5 709.5,89 711,91 709,93.5 706,95.3 702,96.3 698,96.5 695,95.8 693,94",
    lid: "M689 66 H714 V91 H711 Q701.5 98 692.5 92 L689 92 Z",
    lash: "M711 91 Q701.5 98 692.5 92",
    lift: 26,
  },
} as const;

/** The perfume (at rest): its body for the sheen, and where the sparkles catch. */
const BOTTLE = "811,155 820,144 872,144 878,155 878,199 870,212 820,212 811,199";
const SPARKLES = [
  { x: 870, y: 150, r: 11 },
  { x: 832, y: 116, r: 8 },
  { x: 875, y: 198, r: 7 },
];

/** The softbox's lit face, and the light it throws: wide on her, or narrowed onto the perfume or her face. */
const SOFTBOX_FACE = "312,96 386,104 368,300 352,440 252,478 236,370 257,210";
const BEAM = {
  wide: "386,104 940,-30 940,760 352,445",
  bottle: "386,104 905,92 905,238 352,445",
  face: "386,104 760,34 760,200 352,445",
};

/** The field monitor on its arm above the camera, and its screen. */
const MONITOR = { x: 1096, y: 108, w: 296, h: 190 };
const SCREEN = { x: 1108, y: 120, w: 272, h: 166 };
/** The camera's own screen on its back. */
const LCD = { x: 1169, y: 391, w: 77, h: 70 };

/** Shots for the feed (stage coordinates, at the monitor's aspect). */
const shot = (x: number, y: number, w: number) => `${x} ${y} ${w} ${Math.round(((w * SCREEN.h) / SCREEN.w) * 10) / 10}`;
const SHOT = {
  medium: shot(500, 18, 420),
  admire: shot(585, 34, 280),
  bottle: shot(780, 80, 176),
  face: shot(596, 40, 186),
};

/** The scent: gold motes drifting up off the perfume. */
const SCENT = Array.from({ length: 9 }, (_, i) => ({
  x: 838 + ((i * 13) % 34),
  y: 112 - (i % 3) * 4,
  r: 1.8 + (i % 3) * 0.9,
  dx: (i % 2 ? 1 : -1) * (10 + ((i * 7) % 18)),
}));
/** Dust in the light. */
const MOTES = Array.from({ length: 14 }, (_, i) => ({
  x: 420 + ((i * 89) % 330),
  y: 130 + ((i * 131) % 380),
  r: 1.4 + (i % 3) * 0.6,
}));

const C = {
  lidTop: "#c47546",
  lid: "#d88b58",
  lash: "#2a1209",
  light: "#fff3d6",
  beam: "#ffdc8f",
  gold: "#d9a646",
  goldHi: "#f6d58a",
  metal: "#47444d",
  metalDark: "#2f2d34",
  rec: "#e0453a",
};

function star(cx: number, cy: number, r: number) {
  const k = r * 0.22;
  return `M${cx} ${cy - r} Q${cx + k} ${cy - k} ${cx + r} ${cy} Q${cx + k} ${cy + k} ${cx} ${cy + r} Q${cx - k} ${cy + k} ${cx - r} ${cy} Q${cx - k} ${cy - k} ${cx} ${cy - r} Z`;
}

const pad = (n: number) => String(Math.floor(n)).padStart(2, "0");

/**
 * Floor 05 · the star on set, live.
 *
 * She holds the perfume up and admires it (brows lift), then presents it to
 * the camera: the softbox's light narrows onto the bottle, it glints, a sheen
 * runs over the glass, scent motes rise, and she shows it off with a little
 * turn of the wrist. The camera tilts to follow her and cuts to a close-up for
 * a wink (one brow up, the other down), then a photo flash goes off and she
 * gives a quick brow flash. She breathes, shifts her weight and blinks. The
 * camera's screen and the field monitor show the live feed with REC,
 * timecode and focus lock, cutting between medium, perfume and face shots.
 * Hover (or tap): she presents the perfume straight away and winks.
 * Reduced motion: the still frame, the feed still showing her.
 */
function CelebrityScene({ alt }: { alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const id = (name: string) => `${uid}-${name}`;

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const one = <T extends Element = SVGGElement>(sel: string) => root.querySelector<T>(sel) ?? undefined;
      const all = <T extends Element = SVGGElement>(sel: string) => Array.from(root.querySelectorAll<T>(sel));

      const sway = one("[data-sway]");
      const armIdle = one("[data-arm-idle]");
      const arm = one("[data-arm]");
      const brL = one<SVGImageElement>("[data-brow='l']");
      const brR = one<SVGImageElement>("[data-brow='r']");
      const lids = all("[data-lid]");
      const camIdle = one("[data-cam-idle]");
      const cam = one("[data-cam]");
      const feeds = all<SVGSVGElement>("[data-feed]");
      const beamWrap = one("[data-beam]");
      const beam = one<SVGPolygonElement>("[data-beam] polygon");
      const face = one("[data-softbox-face]");
      const glow = one("[data-bottle-glow]");
      const sheen = one("[data-sheen]");
      const sparkles = all("[data-sparkle]");
      const scent = one("[data-scent]");
      const puffs = all("[data-puff]");
      const motes = all("[data-mote]");
      const keys = all("[data-key]");
      const flashes = all("[data-flash]");
      const feedFlash = all("[data-feed-flash]");
      const stageFlash = one("[data-stage-flash]");
      const tallies = all("[data-tally]");
      const focus = one("[data-focus]");
      const focusMarks = all("[data-focus] path");
      const tc = one<SVGTextElement>("[data-tc]");
      if (!sway || !armIdle || !arm || !brL || !brR || !cam || !camIdle || !beam) return;

      gsap.set([brL, brR], { transformOrigin: "50% 70%" });

      /* ---------------- small moves ---------------- */
      let winking = false;
      const blink = (eyes: ("l" | "r")[] = ["l", "r"], hold = 0) => {
        const tl = gsap.timeline();
        lids
          .filter((lid) => eyes.includes(lid.dataset.eye as "l" | "r"))
          .forEach((lid) => {
            const up = -Number(lid.dataset.lift);
            tl.to(lid, { y: 0, duration: 0.07, ease: "power2.in" }, 0).to(lid, { y: up, duration: 0.15, ease: "power2.out" }, 0.09 + hold);
          });
        return tl;
      };
      const brows = (l: gsap.TweenVars, r: gsap.TweenVars, duration = 0.35) =>
        gsap
          .timeline()
          .to(brL, { ...l, duration, ease: "back.out(2)" }, 0)
          .to(brR, { ...r, duration, ease: "back.out(2)" }, 0);
      const browsRest = (duration = 0.45) => brows({ rotation: 0, y: 0 }, { rotation: 0, y: 0 }, duration);
      const armTo = (rotation: number, duration: number, ease = "power2.inOut") => gsap.to(arm, { rotation, svgOrigin: ELBOW, duration, ease });
      const tilt = (rotation: number, duration = 1) => gsap.to(cam, { rotation, svgOrigin: TRIPOD, duration, ease: "sine.inOut" });
      const frame = (name: keyof typeof SHOT, duration = 0.9) => gsap.to(feeds, { attr: { viewBox: SHOT[name] }, duration, ease: "power2.inOut" });
      const light = (name: keyof typeof BEAM, duration = 1) => gsap.to(beam, { attr: { points: BEAM[name] }, opacity: name === "wide" ? 0.6 : 0.95, duration, ease: "power2.inOut" });

      /** Autofocus: the brackets snap in and turn gold, then relax. */
      const focusLock = () =>
        gsap
          .timeline()
          .fromTo(focus ?? [], { scale: 1.45, svgOrigin: `${SCREEN.x + SCREEN.w / 2} ${SCREEN.y + SCREEN.h / 2}` }, { scale: 1, duration: 0.35, ease: "power3.out", immediateRender: false })
          .to(focusMarks, { stroke: C.goldHi, duration: 0.12 }, 0.25)
          .to(focusMarks, { stroke: "#ffffff", duration: 0.4 }, 1.6);

      const glint = () =>
        gsap
          .timeline()
          .fromTo(sheen ?? [], { x: 0 }, { x: 140, duration: 0.85, ease: "power2.inOut", immediateRender: false }, 0)
          .fromTo(
            sparkles,
            { scale: 0, rotation: -40, autoAlpha: 1, transformOrigin: "50% 50%" },
            { scale: 1, rotation: 0, duration: 0.3, ease: "back.out(3)", stagger: 0.16, yoyo: true, repeat: 1, repeatDelay: 0.25, immediateRender: false },
            0.25,
          );

      /** The photo flash: the softbox fires, the light washes over her and the feed whites out. */
      const flash = () =>
        gsap
          .timeline()
          .to(face ?? [], { opacity: 1, duration: 0.05 }, 0)
          .fromTo(stageFlash ?? [], { opacity: 0.6 }, { opacity: 0, duration: 0.7, ease: "power2.out", immediateRender: false }, 0.02)
          .fromTo(flashes, { opacity: 0.55 }, { opacity: 0, duration: 0.6, ease: "power2.out", immediateRender: false }, 0.02)
          .fromTo(feedFlash, { opacity: 0.95 }, { opacity: 0, duration: 0.55, ease: "power2.out", immediateRender: false }, 0.04)
          .to(face ?? [], { opacity: 0.55, duration: 0.6, ease: "power2.out" }, 0.1);

      /* ---------------- the moves she makes ---------------- */
      const admire = () =>
        gsap
          .timeline()
          .add(armTo(-3.5, 1.3, "sine.inOut"), 0)
          .add(frame("admire", 1.3), 0)
          .add(light("face", 1.3), 0)
          .add(tilt(0.5, 1.3), 0)
          .add(brows({ rotation: -2, y: -3.5 }, { rotation: 2, y: -3 }, 0.6), 0.35);

      const present = () =>
        gsap
          .timeline()
          .add(browsRest(0.4), 0)
          .add(armTo(5, 1, "back.out(1.5)"), 0.05)
          .add(frame("bottle", 1), 0.05)
          .add(light("bottle", 1.1), 0.1)
          .add(tilt(1.1, 1), 0.05)
          .to(glow ?? [], { opacity: 0.9, duration: 0.8 }, 0.25)
          .to(scent ?? [], { opacity: 1, duration: 0.6 }, 0.3)
          .to(keys, { opacity: 0.75, duration: 0.8 }, 0.2)
          .add(brows({ rotation: -3, y: -5 }, { rotation: 3, y: -5 }, 0.35), 0.45)
          .add(focusLock(), 0.95)
          .add(glint(), 0.9)
          // showing it off: a little turn of the wrist, twice
          .to(arm, { rotation: 3.4, svgOrigin: ELBOW, duration: 0.32, ease: "sine.inOut", yoyo: true, repeat: 3 }, 1.8)
          .add(browsRest(0.5), 2.4);

      const wink = () =>
        gsap
          .timeline()
          .add(() => void (winking = true), 0)
          .add(frame("face", 0.6), 0)
          .add(light("face", 0.8), 0)
          .add(tilt(0.4, 0.7), 0)
          .add(focusLock(), 0.45)
          .add(brows({ rotation: -6, y: -7 }, { rotation: 4, y: 2 }, 0.3), 0.55)
          .add(blink(["r"], 0.32), 0.7)
          .add(browsRest(0.5), 1.45)
          .add(() => void (winking = false), 1.5);

      const release = () =>
        gsap
          .timeline()
          .add(armTo(0, 1.1), 0)
          .add(frame("medium", 1.1), 0)
          .add(light("wide", 1.2), 0)
          .add(tilt(0, 1.1), 0)
          .to(glow ?? [], { opacity: 0.25, duration: 0.9 }, 0)
          .to(scent ?? [], { opacity: 0.35, duration: 0.9 }, 0)
          .to(keys, { opacity: 0.5, duration: 0.9 }, 0);

      /** The friendly brow flash: up and down in a beat. */
      const browFlash = () => gsap.timeline().add(brows({ rotation: 0, y: -6 }, { rotation: 0, y: -6 }, 0.16)).add(browsRest(0.35), "+=0.32");

      const story = gsap.timeline({ repeat: -1, paused: true });
      story
        .add(admire(), 0.8)
        .add(present(), 3.4)
        .add(wink(), 6.8)
        .add(release(), 8.6)
        .add(flash(), 10.2)
        .add(browFlash(), 11.1)
        .set({}, {}, 13.4);

      /* ---------------- idle: breathing, weight shift, the arm and the camera never quite still ---------------- */
      const idle = [
        gsap.fromTo(sway, { skewX: -0.25 }, { skewX: 0.3, svgOrigin: FEET, duration: 3.6, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true }),
        gsap.to(sway, { scaleY: 1.004, svgOrigin: FEET, duration: 2.1, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true }),
        gsap.fromTo(armIdle, { rotation: -0.6 }, { rotation: 0.7, svgOrigin: ELBOW, duration: 2.7, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true }),
        gsap.fromTo(camIdle, { rotation: -0.25 }, { rotation: 0.25, svgOrigin: TRIPOD, duration: 4.2, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true }),
        gsap.to(face ?? [], { opacity: 0.75, duration: 1.9, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true }),
        gsap.to(tallies, { opacity: 0.15, duration: 0.55, ease: "steps(1)", yoyo: true, repeat: -1, paused: true }),
        ...puffs.map((p, i) =>
          gsap
            .fromTo(
              p,
              { x: 0, y: 0, opacity: 0, scale: 0.6 },
              {
                keyframes: { opacity: [0, 1, 1, 0], ease: "none" },
                x: SCENT[i].dx,
                y: -110 - (i % 3) * 25,
                scale: 1.2,
                duration: 3.2 + (i % 4) * 0.5,
                ease: "sine.out",
                repeat: -1,
                transformOrigin: "50% 50%",
                paused: true,
              },
            )
            .progress((i * 0.31) % 1),
        ),
        ...motes.map((m, i) =>
          gsap
            .fromTo(
              m,
              { x: -8, y: 6, opacity: 0 },
              { keyframes: { opacity: [0, 0.8, 0.8, 0], ease: "none" }, x: 30 + (i % 3) * 10, y: -26 - (i % 4) * 8, duration: 6 + (i % 5), ease: "sine.inOut", repeat: -1, paused: true },
            )
            .progress((i * 0.23) % 1),
        ),
      ];

      /* ---------------- blinks on their own clock ---------------- */
      let running = false;
      const blinkLoop = contextSafe(() => {
        if (running && !winking) {
          blink();
          if (Math.random() < 0.15) gsap.delayedCall(0.3, () => void (!winking && blink()));
        }
        gsap.delayedCall(2.2 + Math.random() * 2.8, blinkLoop);
      });

      /* ---------------- the timecode ---------------- */
      let frames = 0;
      const tick = (_t: number, dt: number) => {
        if (!running || !tc) return;
        frames += (dt / 1000) * 24;
        const s = frames / 24;
        tc.textContent = `${pad(s / 3600)}:${pad((s / 60) % 60)}:${pad(s % 60)}:${pad(frames % 24)}`;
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
      blinkLoop();

      /* ---------------- entrance: the light powers up, the camera starts rolling ---------------- */
      gsap.set(beamWrap ?? [], { opacity: 0 });
      gsap.set(face ?? [], { opacity: 0 });
      gsap.set(tallies, { opacity: 0 });
      gsap.set(feedFlash, { opacity: 1 });
      const stopWaiting = afterIntro(
        contextSafe(() => {
          gsap
            .timeline({ delay: 0.3, onComplete: () => ((entered = true), sync()) })
            .to(face ?? [], { keyframes: { opacity: [0.9, 0.1, 1, 0.3, 0.55] }, duration: 0.7, ease: "none" })
            .to(beamWrap ?? [], { keyframes: { opacity: [0.8, 0.2, 1] }, duration: 0.7, ease: "none" }, 0.05)
            .to(feedFlash, { opacity: 0, duration: 0.5, ease: "power1.out" }, 0.5)
            .to(tallies, { opacity: 1, duration: 0.1 }, 0.7)
            .add(brows({ rotation: 0, y: -5 }, { rotation: 0, y: -5 }, 0.25), 0.6)
            .add(browsRest(0.4), 1.1);
        }),
      );

      /* ---------------- hover (mouse) or tap: she presents the perfume to you and winks ---------------- */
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
          .add(present(), 0)
          .add(wink(), 3.2)
          .add(release(), 5)
          .add(flash(), 6.2);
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

  const shadow = `url(#${id("lift")})`;
  const feed = (box: { x: number; y: number; w: number; h: number }, r: number) => (
    <>
      <svg data-feed x={box.x} y={box.y} width={box.w} height={box.h} viewBox={SHOT.medium} preserveAspectRatio="xMidYMid slice">
        <rect x="0" y="0" width={STAGE.w} height={STAGE.h} fill={`url(#${id("backdrop")})`} />
        <use href={`#${id("star")}`} />
      </svg>
      <rect data-feed-flash x={box.x} y={box.y} width={box.w} height={box.h} rx={r} fill="#fffaf0" opacity="0" />
    </>
  );

  return (
    <div ref={ref} role="img" aria-label={alt} title={alt} className="relative w-full touch-manipulation @container" style={{ aspectRatio: `${STAGE.w} / ${STAGE.h}` }}>
      <div aria-hidden="true" className="absolute top-0 left-0 origin-top-left" style={{ width: STAGE.w, height: STAGE.h, transform: `scale(tan(atan2(100cqw, ${STAGE.w}px)))` }}>
        <svg width={STAGE.w} height={STAGE.h} viewBox={`0 0 ${STAGE.w} ${STAGE.h}`} overflow="visible" className="absolute inset-0 overflow-visible">
          <defs>
            <filter id={id("lift")} x="-10%" y="-15%" width="120%" height="140%">
              <feDropShadow dx="0" dy="5" stdDeviation="5" floodColor="#4a3420" floodOpacity="0.28" />
            </filter>
            <filter id={id("soft")} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="16" />
            </filter>
            <filter id={id("ground")} x="-20%" y="-200%" width="140%" height="500%">
              <feGaussianBlur stdDeviation="9" />
            </filter>
            <linearGradient id={id("beam")} gradientUnits="userSpaceOnUse" x1="360" y1="0" x2="900" y2="0">
              <stop offset="0" stopColor={C.beam} stopOpacity="0.95" />
              <stop offset="0.6" stopColor={C.beam} stopOpacity="0.5" />
              <stop offset="1" stopColor={C.beam} stopOpacity="0.05" />
            </linearGradient>
            <radialGradient id={id("key")} gradientUnits="userSpaceOnUse" cx="430" cy="330" r="620">
              <stop offset="0" stopColor="#fff6dc" />
              <stop offset="0.55" stopColor="#fff6dc" stopOpacity="0.35" />
              <stop offset="1" stopColor="#fff6dc" stopOpacity="0" />
            </radialGradient>
            <radialGradient id={id("glow")}>
              <stop offset="0" stopColor={C.goldHi} stopOpacity="0.9" />
              <stop offset="0.5" stopColor={C.gold} stopOpacity="0.35" />
              <stop offset="1" stopColor={C.gold} stopOpacity="0" />
            </radialGradient>
            <linearGradient id={id("backdrop")} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#5a3b3c" />
              <stop offset="0.45" stopColor="#8a5a4c" />
              <stop offset="1" stopColor="#c99a72" />
            </linearGradient>
            <radialGradient id={id("vignette")} cx="0.5" cy="0.5" r="0.75">
              <stop offset="0.55" stopColor="#000" stopOpacity="0" />
              <stop offset="1" stopColor="#000" stopOpacity="0.45" />
            </radialGradient>
            <linearGradient id={id("lid")} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0.6" stopColor={C.lidTop} />
              <stop offset="0.9" stopColor={C.lid} />
            </linearGradient>
            <linearGradient id={id("sheen")} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.5" stopColor="#fff" stopOpacity="0.75" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            {(["l", "r"] as const).map((k) => (
              <clipPath key={k} id={id(`eye-${k}`)}>
                <polygon points={EYES[k].open} />
              </clipPath>
            ))}
            <clipPath id={id("bottle")}>
              <polygon points={BOTTLE} />
            </clipPath>
            <clipPath id={id("screen")}>
              <rect x={SCREEN.x} y={SCREEN.y} width={SCREEN.w} height={SCREEN.h} rx="4" />
            </clipPath>
            <mask id={id("body-mask")} maskUnits="userSpaceOnUse" x="0" y="0" width={STAGE.w} height={STAGE.h} style={{ maskType: "alpha" }}>
              <image href={IMG.body.src} x={IMG.body.x} y={IMG.body.y} width={IMG.body.w} height={IMG.body.h} />
            </mask>
            <mask id={id("arm-mask")} maskUnits="userSpaceOnUse" x="0" y="0" width={STAGE.w} height={STAGE.h} style={{ maskType: "alpha" }}>
              <image href={IMG.forearm.src} x={IMG.forearm.x} y={IMG.forearm.y} width={IMG.forearm.w} height={IMG.forearm.h} />
            </mask>
          </defs>

          {/* shadows on the studio floor */}
          <g fill="#4a3420" opacity="0.2" filter={`url(#${id("ground")})`}>
            <ellipse cx="600" cy="1108" rx="300" ry="13" />
            <ellipse cx="150" cy="976" rx="135" ry="10" />
            <ellipse cx="1190" cy="1046" rx="175" ry="12" />
          </g>

          {/* the softbox and the tripod */}
          <image href={rig.src} x="0" y="0" width={STAGE.w} height={STAGE.h} />

          {/* the softbox's light: the beam (wide, or focused on the perfume or her face) and the dust in it */}
          <g data-beam>
            <polygon points={BEAM.wide} fill={`url(#${id("beam")})`} filter={`url(#${id("soft")})`} opacity="0.6" />
            {MOTES.map((m, i) => (
              <circle key={i} data-mote cx={m.x} cy={m.y} r={m.r} fill="#fffaf0" opacity="0" />
            ))}
          </g>
          <polygon data-softbox-face points={SOFTBOX_FACE} fill="#fffbef" opacity="0.55" style={{ mixBlendMode: "screen" }} />

          {/* ---------------- the star: everything the camera sees ---------------- */}
          <g id={id("star")}>
            <g data-sway>
              <image href={IMG.body.src} x={IMG.body.x} y={IMG.body.y} width={IMG.body.w} height={IMG.body.h} />
              {/* the key light on her, and the flash */}
              {/* (mask and blend on the same element: a masked group would isolate the blend) */}
              <rect data-key x={IMG.body.x} y={IMG.body.y} width={IMG.body.w} height={IMG.body.h} fill={`url(#${id("key")})`} opacity="0.5" mask={`url(#${id("body-mask")})`} style={{ mixBlendMode: "soft-light" }} />
              <rect data-flash x={IMG.body.x} y={IMG.body.y} width={IMG.body.w} height={IMG.body.h} fill="#fffdf6" opacity="0" mask={`url(#${id("body-mask")})`} />

              {/* eyes: the lids slide down inside each opening */}
              {(["l", "r"] as const).map((k) => (
                <g key={k} clipPath={`url(#${id(`eye-${k}`)})`}>
                  <g data-lid data-eye={k} data-lift={EYES[k].lift} transform={`translate(0 ${-EYES[k].lift})`}>
                    <path d={EYES[k].lid} fill={`url(#${id("lid")})`} />
                    <path d={EYES[k].lash} fill="none" stroke={C.lash} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
                  </g>
                </g>
              ))}
              <image data-brow="l" href={IMG.browL.src} x={IMG.browL.x} y={IMG.browL.y} width={IMG.browL.w} height={IMG.browL.h} />
              <image data-brow="r" href={IMG.browR.src} x={IMG.browR.x} y={IMG.browR.y} width={IMG.browR.w} height={IMG.browR.h} />

              {/* the forearm with the perfume: a resting sway outside, the gestures inside */}
              <g data-arm-idle>
                <g data-arm>
                  <circle data-bottle-glow cx="845" cy="160" r="95" fill={`url(#${id("glow")})`} opacity="0.25" />
                  <image href={IMG.forearm.src} x={IMG.forearm.x} y={IMG.forearm.y} width={IMG.forearm.w} height={IMG.forearm.h} />
                  <rect data-key x={IMG.forearm.x} y={IMG.forearm.y} width={IMG.forearm.w} height={IMG.forearm.h} fill={`url(#${id("key")})`} opacity="0.5" mask={`url(#${id("arm-mask")})`} style={{ mixBlendMode: "soft-light" }} />
                  <rect data-flash x={IMG.forearm.x} y={IMG.forearm.y} width={IMG.forearm.w} height={IMG.forearm.h} fill="#fffdf6" opacity="0" mask={`url(#${id("arm-mask")})`} />
                  <g clipPath={`url(#${id("bottle")})`}>
                    <rect data-sheen x="760" y="100" width="26" height="140" fill={`url(#${id("sheen")})`} transform="skewX(-18)" />
                  </g>
                  {SPARKLES.map((s, i) => (
                    <path key={i} data-sparkle d={star(s.x, s.y, s.r)} fill="#fffaf0" style={{ visibility: "hidden" }} />
                  ))}
                </g>
              </g>
            </g>

            {/* the scent, rising off the perfume */}
            <g data-scent opacity="0.35">
              {SCENT.map((p, i) => (
                <circle key={i} data-puff cx={p.x} cy={p.y} r={p.r} fill={C.goldHi} opacity="0" />
              ))}
            </g>
          </g>

          {/* ---------------- the camera: tilts to follow her, the field monitor riding on top ---------------- */}
          <g data-cam-idle>
            <g data-cam>
              {/* the monitor's arm, from the hot shoe */}
              <rect x="1190" y="324" width="28" height="9" rx="2" fill={C.metalDark} />
              <path d="M1204 326 L1222 306 L1244 296" fill="none" stroke={C.metal} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="1222" cy="306" r="7" fill={C.gold} />
              <circle cx="1222" cy="306" r="2.6" fill={C.metalDark} />

              <image href={IMG.camera.src} x={IMG.camera.x} y={IMG.camera.y} width={IMG.camera.w} height={IMG.camera.h} />
              {/* the camera's own screen */}
              {feed(LCD, 4)}
              <circle data-tally cx={LCD.x + 8} cy={LCD.y + 8} r="3.2" fill={C.rec} />
              <rect x={LCD.x} y={LCD.y} width={LCD.w} height={LCD.h} rx="4" fill="none" stroke="#1b1a1f" strokeWidth="2.5" />
              {/* the tally lamp: recording */}
              <circle data-tally cx="1160" cy="383" r="4.5" fill={C.rec} />
              <circle data-tally cx="1160" cy="383" r="9" fill={C.rec} opacity="0.25" />

              {/* the field monitor */}
              <g filter={shadow}>
                <rect x={MONITOR.x} y={MONITOR.y} width={MONITOR.w} height={MONITOR.h} rx="12" fill={C.metal} />
              </g>
              <rect x={MONITOR.x + 4} y={MONITOR.y + 4} width={MONITOR.w - 8} height={MONITOR.h - 8} rx="9" fill={C.metalDark} />
              <rect x={MONITOR.x + 18} y={MONITOR.y + MONITOR.h - 3} width={MONITOR.w - 36} height="3" fill={C.gold} />
              <g clipPath={`url(#${id("screen")})`}>
                {feed(SCREEN, 4)}
                <rect x={SCREEN.x} y={SCREEN.y} width={SCREEN.w} height={SCREEN.h} fill={`url(#${id("vignette")})`} />
                {/* thirds */}
                <g stroke="#fff" strokeOpacity="0.16" strokeWidth="1">
                  {[1, 2].map((k) => (
                    <line key={`v${k}`} x1={SCREEN.x + (SCREEN.w * k) / 3} y1={SCREEN.y} x2={SCREEN.x + (SCREEN.w * k) / 3} y2={SCREEN.y + SCREEN.h} />
                  ))}
                  {[1, 2].map((k) => (
                    <line key={`h${k}`} x1={SCREEN.x} y1={SCREEN.y + (SCREEN.h * k) / 3} x2={SCREEN.x + SCREEN.w} y2={SCREEN.y + (SCREEN.h * k) / 3} />
                  ))}
                </g>
              </g>
              {/* the HUD */}
              <g className="font-inter" fontWeight="700" fill="#fff">
                <circle data-tally cx={SCREEN.x + 15} cy={SCREEN.y + 15} r="5.5" fill={C.rec} />
                <text x={SCREEN.x + 25} y={SCREEN.y + 19.5} fontSize="13" letterSpacing="1">
                  REC
                </text>
                <text data-tc x={SCREEN.x + SCREEN.w - 10} y={SCREEN.y + 19.5} fontSize="12.5" textAnchor="end" letterSpacing="0.5" style={{ fontVariantNumeric: "tabular-nums" }}>
                  00:00:00:00
                </text>
                <text x={SCREEN.x + 10} y={SCREEN.y + SCREEN.h - 10} fontSize="10.5" letterSpacing="1" opacity="0.85">
                  4K · 24P
                </text>
                <rect x={SCREEN.x + SCREEN.w - 40} y={SCREEN.y + SCREEN.h - 21} width="26" height="11" rx="2" fill="none" stroke="#fff" strokeWidth="1.5" opacity="0.85" />
                <rect x={SCREEN.x + SCREEN.w - 14} y={SCREEN.y + SCREEN.h - 18} width="3" height="5" fill="#fff" opacity="0.85" />
                <rect x={SCREEN.x + SCREEN.w - 38} y={SCREEN.y + SCREEN.h - 19} width="16" height="7" fill="#fff" opacity="0.85" />
              </g>
              <g data-focus fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round">
                {[
                  [-1, -1],
                  [1, -1],
                  [1, 1],
                  [-1, 1],
                ].map(([sx, sy], i) => {
                  const cx = SCREEN.x + SCREEN.w / 2 + sx * 44;
                  const cy = SCREEN.y + SCREEN.h / 2 + sy * 32;
                  return <path key={i} d={`M${cx} ${cy - sy * 11} V${cy} H${cx - sx * 11}`} />;
                })}
              </g>
              <rect x={SCREEN.x} y={SCREEN.y} width={SCREEN.w} height={SCREEN.h} rx="4" fill="none" stroke="#141317" strokeWidth="3" />
              {/* the monitor's knobs */}
              <circle cx={MONITOR.x + MONITOR.w - 22} cy={MONITOR.y - 1} r="5" fill={C.metalDark} />
              <rect x={MONITOR.x + 26} y={MONITOR.y - 6} width="34" height="7" rx="2" fill={C.metalDark} />
            </g>
          </g>

          {/* the photo flash over the whole set */}
          <rect data-stage-flash x="-40" y="-40" width={STAGE.w + 80} height={STAGE.h + 80} fill={`url(#${id("key")})`} opacity="0" pointerEvents="none" />
        </svg>
      </div>
    </div>
  );
}

export default CelebrityScene;
