"use client";

import { useId, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { afterIntro } from "@/lib/helpers/afterIntro";
import PaperGrain from "@/features/web-design/components/PaperGrain";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** The scene is drawn on the hero panel's 590 × 520 stage. */
const W = 590;
const H = 520;
const r2 = (n: number) => Math.round(n * 100) / 100;

const C = {
  wall: "#f1e4cb",
  strip: "#e6d5b5",
  floor: "#d8bd93",
  floorEdge: "#c4a477",
  cream: "#fbf6ec",
  creamDark: "#eadfca",
  navy: "#3f5b7f",
  navyDark: "#2e4766",
  ink: "#2b2f38",
  red: "#d9483b",
  mustard: "#e8b64a",
  sage: "#9fb59a",
  kraft: "#c99c6b",
  kraftDark: "#a97f52",
  sky: "#9bb7d8",
};

/** The little pictures in the film strip's frames. */
const FRAME_ART = ["#f2c14e", "#e88b6a", "#7fb4a2", "#9bb7d8", "#d9a3c0", "#c9a472", "#86b06e", "#e2a90f"];
/** The film strip runs one frame (70 units) per loop. */
const FRAME_STEP = 70;
const REELS = [
  { cx: 168, cy: 190, r: 40 },
  { cx: 252, cy: 200, r: 32 },
];
const LAMP = { x: 62, y: 140 };
const HINGE = { x: 386, y: 349 };
const SHOT_LIST = ["Wide · lobby", "Close-up · product", "Drone · skyline", "Packshot"];

/** "00:01:12:08": hours, minutes, seconds and frames at 25 fps. */
function timecode(frames: number) {
  const f = Math.floor(frames);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(Math.floor(f / 90000))}:${pad(Math.floor(f / 1500) % 60)}:${pad(Math.floor(f / 25) % 60)}:${pad(f % 25)}`;
}

/**
 * Floor 03 · now shooting, cut from paper: a film set with a cine camera on
 * its tripod (two reels on top), a spotlight on a stand, the client monitor
 * playing the shot, a clapperboard, a shot list pinned to the wall and a film
 * strip running along the top.
 *
 * Live: the set pops up like a pop-up book, then the strip runs, the reels
 * turn, the spotlight sweeps, REC blinks with a running timecode, the monitor
 * cuts between three shots (sunrise, city at night, a boat at sea), the
 * clapper snaps a new take and the shot list ticks itself off. Hover the
 * camera and it races (and cuts to the next shot); hover the clapper and it
 * snaps. Layers shift with the pointer. Reduced motion: the finished set.
 */
function ProductionScene({ alt }: { alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const id = (name: string) => `${uid}-${name}`;

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const one = <T extends Element = SVGElement>(sel: string) => root.querySelector<T>(sel) ?? undefined;
      const all = (sel: string) => Array.from(root.querySelectorAll<SVGElement>(sel));

      const strip = one("[data-strip]");
      const stripRun = one("[data-strip-run]");
      const pops = all("[data-pop]");
      const beam = one("[data-beam]");
      const lamp = one("[data-lamp]");
      const reels = all("[data-reel]");
      const rec = all("[data-rec]");
      const tc = one<SVGTextElement>("[data-tc]");
      const shots = all("[data-shot]");
      const flash = one("[data-flash]");
      const stick = one("[data-stick]");
      const take = one<SVGTextElement>("[data-take]");
      const camera = one("[data-camera]");
      const clapper = one("[data-clapper]");
      const ticks = all("[data-tick]");
      const sun = one("[data-sun]");
      const bird = one("[data-bird]");
      const windows = all("[data-window]");
      const boat = one("[data-boat]");
      const card = one("[data-card]");

      /* ---------------- hidden until the entrance ---------------- */
      gsap.set(strip ?? [], { x: -620 });
      gsap.set(pops, { scaleY: 0, autoAlpha: 0, transformOrigin: "50% 100%" });
      gsap.set(card ?? [], { autoAlpha: 0, y: -40, rotation: -12, transformOrigin: "50% 0%" });
      gsap.set(beam ?? [], { autoAlpha: 0 });
      gsap.set(shots.slice(1), { autoAlpha: 0 });
      gsap.set(stick ?? [], { rotation: -16, svgOrigin: `${HINGE.x} ${HINGE.y}` });
      gsap.set(ticks, { autoAlpha: 0 });

      /* ---------------- the idle loops (built paused; they run once the set is up and on screen) ---------------- */
      const loops: gsap.core.Animation[] = [];
      const loop = <T extends gsap.core.Animation>(a: T) => (loops.push(a.pause()), a);

      if (stripRun) loop(gsap.to(stripRun, { x: -FRAME_STEP, duration: 2.4, ease: "none", repeat: -1 }));
      const reelSpin = reels.map((reel, i) =>
        loop(gsap.to(reel, { rotation: 360, svgOrigin: `${REELS[i].cx} ${REELS[i].cy}`, duration: i ? 2.4 : 3.2, ease: "none", repeat: -1 })),
      );
      if (lamp) loop(gsap.fromTo(lamp, { rotation: -7 }, { rotation: 7, svgOrigin: `${LAMP.x} ${LAMP.y}`, duration: 3.6, ease: "sine.inOut", repeat: -1, yoyo: true }));
      loop(gsap.to(rec, { autoAlpha: 0.15, duration: 0.6, ease: "steps(1)", repeat: -1, yoyo: true }));
      if (tc) {
        const t = { f: 25 * 72 };
        loop(gsap.to(t, { f: 25 * 72 + 25 * 600, duration: 600, ease: "none", repeat: -1, onUpdate: () => void (tc.textContent = timecode(t.f)) }));
      }
      if (sun) loop(gsap.fromTo(sun, { y: 52 }, { y: 0, duration: 4.5, ease: "sine.out", repeat: -1, repeatDelay: 0.6 }));
      if (bird) loop(gsap.fromTo(bird, { x: -30, y: 8 }, { x: 200, y: -14, duration: 5, ease: "none", repeat: -1 }));
      if (windows.length) loop(gsap.to(windows, { opacity: 0.25, duration: 0.5, ease: "steps(1)", stagger: { each: 0.35, repeat: -1, yoyo: true, from: "random" } }));
      if (boat) loop(gsap.to(boat, { y: 4, rotation: 3, transformOrigin: "50% 100%", duration: 1.4, ease: "sine.inOut", repeat: -1, yoyo: true }));

      let shot = 0;
      const cut = contextSafe(() => {
        const next = (shot + 1) % shots.length;
        const tl = gsap.timeline();
        if (flash) tl.fromTo(flash, { opacity: 0.85 }, { opacity: 0, duration: 0.45, ease: "power2.out" }, 0);
        tl.set(shots[shot], { autoAlpha: 0 }, 0).set(shots[next], { autoAlpha: 1 }, 0);
        shot = next;
      });
      loop(gsap.timeline({ repeat: -1 }).call(cut, [], 4.6));

      let takeNo = 1;
      const snap = contextSafe(() => {
        if (!stick) return;
        gsap
          .timeline()
          .to(stick, { rotation: 0, svgOrigin: `${HINGE.x} ${HINGE.y}`, duration: 0.12, ease: "power4.in" })
          .add(() => {
            takeNo = takeNo >= 9 ? 1 : takeNo + 1;
            if (take) take.textContent = String(takeNo);
          })
          .to(clapper ?? [], { y: 3, duration: 0.06, yoyo: true, repeat: 1 }, ">")
          .to(stick, { rotation: -16, svgOrigin: `${HINGE.x} ${HINGE.y}`, duration: 0.7, ease: "elastic.out(1, 0.5)" }, "+=0.35");
      });
      loop(gsap.timeline({ repeat: -1 }).call(snap, [], 5.2));

      if (ticks.length) {
        const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.4 });
        ticks.forEach((tick, i) => tl.fromTo(tick, { autoAlpha: 0, scale: 0.4, transformOrigin: "50% 60%" }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: "back.out(3)" }, 1 + i * 1.6));
        tl.to(ticks, { autoAlpha: 0, duration: 0.3 }, "+=1.6");
        loop(tl);
      }

      /* ---------------- play only when entered, on screen and the tab is visible ---------------- */
      let entered = false;
      let onScreen = true;
      const sync = () => loops.forEach((a) => (entered && onScreen && !document.hidden ? a.play() : a.pause()));
      const st = ScrollTrigger.create({ trigger: root, start: "top bottom", end: "bottom top", onToggle: (self) => ((onScreen = self.isActive), sync()) });
      document.addEventListener("visibilitychange", sync);

      /* ---------------- entrance: the set pops up ---------------- */
      const stopWaiting = afterIntro(
        contextSafe(() => {
          gsap
            .timeline({ delay: 0.35, onComplete: () => ((entered = true), sync()) })
            .to(strip ?? [], { x: 0, duration: 0.9, ease: "power3.out" })
            .to(pops, { scaleY: 1, autoAlpha: 1, duration: 0.6, ease: "back.out(1.9)", stagger: 0.12 }, 0.2)
            .to(card ?? [], { autoAlpha: 1, y: 0, rotation: 0, duration: 0.8, ease: "elastic.out(1, 0.55)" }, 0.7)
            .to(beam ?? [], { keyframes: { autoAlpha: [0.7, 0.1, 0.9, 0.3, 1] }, duration: 0.6, ease: "none" }, 0.9)
            .add(snap, 1.3);
        }),
      );

      /* ---------------- hover: race the camera, snap the clapper ---------------- */
      const off: (() => void)[] = [];
      const on = (el: Element | undefined, type: string, fn: () => void) => {
        if (!el) return;
        el.addEventListener(type, fn);
        off.push(() => el.removeEventListener(type, fn));
      };
      on(
        camera,
        "pointerenter",
        contextSafe(() => {
          if (!entered) return;
          reelSpin.forEach((a) => gsap.to(a, { timeScale: 5, duration: 0.3, overwrite: true }));
          cut();
        }),
      );
      on(
        camera,
        "pointerleave",
        contextSafe(() => reelSpin.forEach((a) => gsap.to(a, { timeScale: 1, duration: 1.2, overwrite: true }))),
      );
      on(clapper, "pointerenter", () => entered && snap());

      /* ---------------- the layers follow the pointer (mouse only) ---------------- */
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        const layers = all("[data-depth]").map((el) => ({
          d: Number(el.dataset.depth),
          x: gsap.quickTo(el, "x", { duration: 0.8, ease: "power3.out" }),
          y: gsap.quickTo(el, "y", { duration: 0.8, ease: "power3.out" }),
        }));
        on(
          root,
          "pointermove",
          contextSafe(((e: PointerEvent) => {
            const b = root.getBoundingClientRect();
            const nx = (e.clientX - b.left) / b.width - 0.5;
            const ny = (e.clientY - b.top) / b.height - 0.5;
            layers.forEach((l) => (l.x(nx * 22 * l.d), l.y(ny * 14 * l.d)));
          }) as () => void),
        );
        on(
          root,
          "pointerleave",
          contextSafe(() => layers.forEach((l) => (l.x(0), l.y(0)))),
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

  return (
    <div ref={ref} role="img" aria-label={alt} className="absolute inset-0 overflow-hidden bg-[#f1e4cb]">
      <svg aria-hidden="true" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
        <defs>
          <filter id={id("lift")} x="-15%" y="-15%" width="130%" height="140%">
            <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#5b4630" floodOpacity="0.3" />
          </filter>
          <linearGradient id={id("beam")} x1="0" y1="0" x2="1" y2="0.4">
            <stop offset="0" stopColor="#fff4cf" stopOpacity="0.85" />
            <stop offset="1" stopColor="#fff4cf" stopOpacity="0" />
          </linearGradient>
          <clipPath id={id("screen")}>
            <rect x="336" y="126" width="196" height="128" rx="4" />
          </clipPath>
          <clipPath id={id("stripClip")}>
            <rect x="-20" y="20" width={W + 40} height="54" />
          </clipPath>
        </defs>

        {/* ---------------- back: wall, floor, the film strip ---------------- */}
        <g data-depth="0.25">
          <rect x="-30" y="-30" width={W + 60} height={H + 60} fill={C.wall} />
          {Array.from({ length: 12 }, (_, i) => (
            <rect key={i} x={i * 52 - 10} y="-30" width="22" height="490" fill={C.strip} opacity="0.55" />
          ))}
          <rect x="-30" y="432" width={W + 60} height="120" fill={C.floor} />
          <rect x="-30" y="432" width={W + 60} height="5" fill={C.floorEdge} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x={i * 120 - 40} y={i % 2 ? 470 : 492} width="96" height="3" rx="1.5" fill={C.floorEdge} opacity="0.6" />
          ))}

          <g data-strip>
            <g transform="rotate(-2.5 295 46)" filter={`url(#${id("lift")})`}>
              <g clipPath={`url(#${id("stripClip")})`}>
                <g data-strip-run>
                  <rect x="-20" y="22" width={W + 140} height="50" fill={C.ink} />
                  {Array.from({ length: 52 }, (_, i) => (
                    <g key={i} fill={C.cream} opacity="0.9">
                      <rect x={-16 + i * 14} y="26" width="7" height="5" rx="1" />
                      <rect x={-16 + i * 14} y="63" width="7" height="5" rx="1" />
                    </g>
                  ))}
                  {Array.from({ length: 11 }, (_, i) => {
                    const x = -12 + i * FRAME_STEP;
                    const art = FRAME_ART[i % FRAME_ART.length];
                    return (
                      <g key={i}>
                        <rect x={x} y="34" width="58" height="26" rx="2" fill={C.creamDark} />
                        <rect x={x} y="48" width="58" height="12" fill={art} opacity="0.85" />
                        <circle cx={x + (i % 3) * 14 + 14} cy="42" r="4" fill={i % 2 ? C.mustard : C.cream} />
                        <path d={`M${x} 60 l14 -9 l10 6 l14 -11 l20 14 Z`} fill={C.navy} opacity="0.55" />
                      </g>
                    );
                  })}
                </g>
              </g>
            </g>
          </g>
        </g>

        {/* ---------------- middle: the spotlight, the shot list, the monitor ---------------- */}
        <g data-depth="0.55">
          {/* spotlight: its beam (behind everything in front) sweeps across the set */}
          <g data-lamp>
            <g data-beam>
              <polygon points="96,124 96,156 330,448 452,360" fill={`url(#${id("beam")})`} />
              <ellipse cx="380" cy="440" rx="96" ry="14" fill="#fff4cf" opacity="0.35" />
            </g>
          </g>
          <g data-pop>
            <g stroke={C.navyDark} strokeWidth="6" strokeLinecap="round">
              <line x1="62" y1="330" x2="28" y2="440" />
              <line x1="62" y1="330" x2="98" y2="440" />
              <line x1="62" y1="330" x2="64" y2="446" />
            </g>
            <rect x="59" y="150" width="6" height="184" fill={C.navyDark} />
            <ellipse cx="40" cy="441" rx="20" ry="9" fill={C.kraft} />
            <ellipse cx="40" cy="438" rx="14" ry="5" fill="#d7ae80" />
          </g>
          <g data-lamp-head>
            <g data-pop>
              <g filter={`url(#${id("lift")})`}>
                <rect x="28" y="116" width="62" height="48" rx="10" fill={C.navy} />
                <rect x="34" y="122" width="10" height="36" rx="3" fill={C.navyDark} />
                <polygon points="88,114 104,104 104,176 88,166" fill={C.navyDark} />
                <ellipse cx="92" cy="140" rx="7" ry="20" fill="#fff4cf" />
                <rect x="50" y="108" width="20" height="8" rx="3" fill={C.navyDark} />
              </g>
            </g>
          </g>

          {/* the shot list, pinned up: shots tick off as they are filmed */}
          <g data-card>
            <g transform="rotate(3 280 118)" filter={`url(#${id("lift")})`}>
              <rect x="226" y="88" width="104" height="62" rx="3" fill={C.cream} />
              <rect x="226" y="88" width="104" height="13" rx="3" fill={C.mustard} />
              <text x="278" y="98" textAnchor="middle" className="font-typewriter" fontSize="7.5" fontWeight="700" fill={C.ink} letterSpacing="1">
                SHOT LIST
              </text>
              {SHOT_LIST.map((s, i) => (
                <g key={s}>
                  <rect x="233" y={106 + i * 10.5} width="6.5" height="6.5" rx="1" fill="none" stroke={C.navy} strokeWidth="1" />
                  <path data-tick d={`M233.5 ${110 + i * 10.5} l2.3 2.6 l4.8 -6.4`} fill="none" stroke={C.red} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  <text x="244" y={112 + i * 10.5} className="font-instrument" fontSize="7.5" fontWeight="700" fill={C.navyDark}>
                    {s}
                  </text>
                </g>
              ))}
            </g>
            <circle cx="278" cy="86" r="4.5" fill={C.red} />
            <circle cx="277" cy="85" r="1.5" fill="#fff" opacity="0.6" />
          </g>

          {/* the client monitor on its stand */}
          <g data-pop>
            <rect x="430" y="266" width="9" height="170" fill={C.navyDark} />
            <g stroke={C.navyDark} strokeWidth="6" strokeLinecap="round">
              <line x1="434" y1="420" x2="398" y2="444" />
              <line x1="434" y1="420" x2="472" y2="444" />
            </g>
            <g filter={`url(#${id("lift")})`}>
              <rect x="322" y="112" width="224" height="156" rx="12" fill={C.navyDark} />
            </g>
            <g clipPath={`url(#${id("screen")})`}>
              {/* shot 1: sunrise over the hills, a bird crossing */}
              <g data-shot>
                <rect x="336" y="126" width="196" height="128" fill="#ffd9a8" />
                <rect x="336" y="126" width="196" height="50" fill="#f7c49a" />
                <circle data-sun cx="450" cy="186" r="22" fill="#f2944f" />
                <path d="M336 214 q40 -38 86 -18 q44 -26 110 6 V254 H336 Z" fill={C.sage} />
                <path d="M336 232 q54 -30 112 -6 q40 -18 84 0 V254 H336 Z" fill="#7f9c7a" />
                <path d="M336 246 q70 -20 196 -4 V254 H336 Z" fill="#5e7f62" />
                <path data-bird d="M372 158 q5 -5 9 0 q4 -5 9 0" fill="none" stroke={C.navyDark} strokeWidth="2" strokeLinecap="round" />
              </g>
              {/* shot 2: the city at night */}
              <g data-shot>
                <rect x="336" y="126" width="196" height="128" fill={C.navy} />
                <circle cx="500" cy="152" r="13" fill={C.cream} />
                <circle cx="506" cy="148" r="11" fill={C.navy} />
                {[
                  [344, 196, 26, 58],
                  [372, 170, 30, 84],
                  [406, 206, 22, 48],
                  [430, 184, 34, 70],
                  [468, 214, 24, 40],
                  [494, 192, 30, 62],
                ].map(([x, y, w, h]) => (
                  <g key={x}>
                    <rect x={x} y={y} width={w} height={h} fill={C.navyDark} />
                    {Array.from({ length: Math.floor((h - 10) / 12) }, (_, k) => (
                      <rect key={k} data-window x={x + 5 + (k % 2) * (w / 2 - 2)} y={y + 6 + k * 12} width="5" height="5" fill={C.mustard} />
                    ))}
                  </g>
                ))}
              </g>
              {/* shot 3: a boat at sea */}
              <g data-shot>
                <rect x="336" y="126" width="196" height="128" fill="#cfe3ea" />
                <circle cx="372" cy="152" r="12" fill="#fff1c9" />
                <rect x="336" y="208" width="196" height="46" fill="#6f9fc0" />
                {[218, 232, 246].map((y, i) => (
                  <path key={y} d={`M${340 + i * 12} ${y} q8 -4 16 0 t16 0 t16 0`} fill="none" stroke={C.cream} strokeWidth="1.5" opacity="0.7" />
                ))}
                <g data-boat>
                  <polygon points="440,206 498,206 488,220 450,220" fill={C.red} />
                  <rect x="467" y="160" width="2.5" height="46" fill={C.ink} />
                  <polygon points="470,162 470,202 500,202" fill={C.cream} />
                  <polygon points="466,170 466,202 446,202" fill="#f2e3c6" />
                </g>
              </g>
              <rect data-flash x="336" y="126" width="196" height="128" fill="#fff" opacity="0" />
              {/* the operator's overlay: REC, the timecode, the frame guides */}
              <circle data-rec cx="348" cy="138" r="4.5" fill={C.red} />
              <text data-rec x="357" y="141.5" className="font-typewriter" fontSize="9.5" fontWeight="700" fill="#fff">
                REC
              </text>
              <text data-tc x="524" y="141.5" textAnchor="end" className="font-typewriter" fontSize="9.5" fontWeight="700" fill="#fff">
                00:01:12:00
              </text>
              <g fill="none" stroke="#fff" strokeWidth="1.5" opacity="0.7">
                <path d="M344 236 v10 h10" />
                <path d="M524 236 v10 h-10" />
              </g>
            </g>
            <rect x="388" y="272" width="92" height="15" rx="2" fill={C.cream} />
            <text x="434" y="283" textAnchor="middle" className="font-typewriter" fontSize="8" fontWeight="700" fill={C.ink} letterSpacing="1.2">
              MONITOR · CAM A
            </text>
          </g>
        </g>

        {/* ---------------- front: the camera on its tripod, the clapperboard ---------------- */}
        <g data-depth="1">
          <path d="M206 452 q60 10 110 -4 t120 2" fill="none" stroke={C.navyDark} strokeWidth="3" strokeLinecap="round" opacity="0.7" />

          <g data-camera className="cursor-pointer">
            <g data-pop>
              <g stroke={C.navyDark} strokeWidth="7" strokeLinecap="round">
                <line x1="206" y1="320" x2="140" y2="462" />
                <line x1="206" y1="320" x2="272" y2="462" />
                <line x1="206" y1="320" x2="210" y2="470" />
              </g>
              <rect x="172" y="388" width="70" height="5" rx="2.5" fill={C.navyDark} />
              <rect x="184" y="302" width="44" height="22" rx="4" fill={C.ink} />

              <g filter={`url(#${id("lift")})`}>
                {/* the magazine: two reels on top */}
                <polygon points="168,220 252,220 236,246 184,246" fill={C.navyDark} />
                {REELS.map((reel) => (
                  <circle key={reel.cx} cx={reel.cx} cy={reel.cy} r={reel.r} fill={C.cream} stroke={C.navyDark} strokeWidth="4" />
                ))}
                {REELS.map((reel) => (
                  <g key={reel.cx} data-reel>
                    {[0, 120, 240].map((a) => (
                      <circle
                        key={a}
                        cx={r2(reel.cx + Math.cos((a * Math.PI) / 180) * reel.r * 0.52)}
                        cy={r2(reel.cy + Math.sin((a * Math.PI) / 180) * reel.r * 0.52)}
                        r={r2(reel.r * 0.25)}
                        fill={C.navy}
                      />
                    ))}
                    <circle cx={reel.cx} cy={reel.cy} r={r2(reel.r * 0.14)} fill={C.red} />
                    <rect x={reel.cx - 1.5} y={reel.cy - reel.r + 3} width="3" height={r2(reel.r * 0.2)} fill={C.navyDark} />
                  </g>
                ))}

                {/* the body, the lens and its matte box, the viewfinder */}
                <rect x="104" y="248" width="30" height="22" rx="5" fill={C.navyDark} />
                <rect x="130" y="236" width="150" height="70" rx="9" fill={C.navy} />
                <rect x="140" y="246" width="60" height="50" rx="5" fill="#4f6b91" />
                <rect x="280" y="248" width="34" height="42" rx="3" fill={C.navyDark} />
                <polygon points="312,240 348,226 348,312 312,298" fill={C.ink} />
                <ellipse cx="315" cy="269" rx="5" ry="16" fill={C.sky} />
                <ellipse cx="313" cy="263" rx="1.6" ry="5" fill="#fff" opacity="0.7" />
                <circle data-rec cx="268" cy="246" r="4" fill={C.red} />
                <rect x="208" y="262" width="58" height="17" rx="2" fill={C.cream} />
                <text x="237" y="274" textAnchor="middle" className="font-typewriter" fontSize="8.5" fontWeight="700" fill={C.ink} letterSpacing="1.4">
                  CAM A
                </text>
              </g>
            </g>
          </g>

          <g data-clapper className="cursor-pointer">
            <g data-pop>
              <g transform="rotate(-5 456 396)" filter={`url(#${id("lift")})`}>
                <rect x="384" y="356" width="150" height="88" rx="4" fill={C.ink} />
                <g stroke={C.cream} strokeWidth="1" opacity="0.55">
                  <line x1="384" y1="380" x2="534" y2="380" />
                  <line x1="384" y1="414" x2="534" y2="414" />
                  <line x1="458" y1="380" x2="458" y2="414" />
                </g>
                <text x="392" y="373" className="font-instrument" fontSize="12" fontWeight="700" fill={C.cream}>
                  PROD · CTM FILMS
                </text>
                <text x="392" y="390" className="font-typewriter" fontSize="7" fontWeight="700" fill={C.cream} opacity="0.8" letterSpacing="1">
                  SCENE
                </text>
                <text x="392" y="410" className="font-instrument" fontSize="18" fontWeight="700" fill={C.mustard}>
                  03
                </text>
                <text x="466" y="390" className="font-typewriter" fontSize="7" fontWeight="700" fill={C.cream} opacity="0.8" letterSpacing="1">
                  TAKE
                </text>
                <text data-take x="466" y="410" className="font-instrument" fontSize="18" fontWeight="700" fill={C.mustard}>
                  1
                </text>
                <text x="392" y="433" className="font-typewriter" fontSize="7.5" fontWeight="700" fill={C.cream} opacity="0.8" letterSpacing="1">
                  ROLL A12 · DAY 2
                </text>
                {/* the fixed bottom bar */}
                <rect x="384" y="346" width="150" height="10" fill={C.cream} />
                {Array.from({ length: 6 }, (_, k) => (
                  <polygon key={k} points={`${392 + k * 25},346 ${404 + k * 25},346 ${398 + k * 25},356 ${386 + k * 25},356`} fill={C.ink} />
                ))}
                {/* the hinged clapper stick */}
                <g data-stick>
                  <rect x="384" y="334" width="150" height="12" fill={C.cream} />
                  {Array.from({ length: 6 }, (_, k) => (
                    <polygon key={k} points={`${392 + k * 25},334 ${404 + k * 25},334 ${398 + k * 25},346 ${386 + k * 25},346`} fill={C.ink} />
                  ))}
                  <circle cx={HINGE.x + 2} cy="346" r="3" fill={C.red} />
                </g>
              </g>
            </g>
          </g>
        </g>
      </svg>
      <PaperGrain className="opacity-30" />
    </div>
  );
}

export default ProductionScene;
