"use client";

import { useId, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { HANDWRITING } from "@/components/website/shared/handwriting";
import PaperGrain from "@/features/web-design/components/PaperGrain";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Cut-paper colours from the site's palette. */
const C = {
  wall: "#f4e9d8",
  cork: "#dcbf94",
  corkDark: "#c9a676",
  frame: "#a97f52",
  cream: "#fbf6ec",
  creamDark: "#eee3cf",
  navy: "#3f5b7f",
  navyDark: "#2e4766",
  ink: "#2b2f38",
  red: "#d9483b",
  mustard: "#e8b64a",
  sage: "#9fb59a",
  kraft: "#c99c6b",
  pink: "#f2b8b0",
  yellow: "#f7dc7a",
  green: "#3e805f",
  grey: "#c4bcae",
  thread: "#c8372d",
};
const r2 = (n: number) => Math.round(n * 100) / 100;

/** The bulb (centre of its glass) and the rays that fan out when the idea switches on. */
const BULB = { x: 320, y: 140 };
const RAYS = Array.from({ length: 9 }, (_, i) => {
  const a = -180 + 22.5 * i; // from the left, over the top, to the right
  const rad = (a * Math.PI) / 180;
  return { x: r2(BULB.x + Math.cos(rad) * 104), y: r2(BULB.y + Math.sin(rad) * 104), rot: r2(a + 90) };
});
/** Sparks that fly off the bulb on hover (their directions, in degrees). */
const SPARKS = Array.from({ length: 10 }, (_, i) => ({ a: (i / 10) * 360 - 90, color: i % 2 ? C.mustard : C.red }));

/** The swatch fan: strips around a pivot, each turned to its place. */
const FAN = { x: 512, y: 408 };
const SWATCHES = [
  { color: C.red, rot: -44 },
  { color: C.mustard, rot: -22 },
  { color: C.sage, rot: 0 },
  { color: C.navy, rot: 22 },
  { color: C.pink, rot: 44 },
];
/** Colours the logo can be inked in (the fan re-inks it on hover). */
const INKS = [C.red, C.navy, C.green, C.mustard];

/** The logo sketch: a ring and a spark inside it. */
const SKETCH_RING = "M266 352 A34 34 0 1 1 334 352 A34 34 0 1 1 266 352";
const SKETCH_STAR = "M300 330 L306 346 L322 352 L306 358 L300 374 L294 358 L278 352 L294 346 Z";

/** Sticky notes on the left, tied to the bulb with red thread. */
const NOTES = [
  { x: 60, y: 54, w: 116, h: 96, rot: -4, fill: C.yellow, text: ["Big idea!"], pin: { x: 118, y: 62 } },
  { x: 74, y: 176, w: 110, h: 92, rot: 3.5, fill: C.pink, text: ["Brand", "voice"], pin: { x: 129, y: 184 } },
];
const PIN = { x: 320, y: 58 };

/**
 * Floor 07 · the idea wall, cut from paper (no people): a cork board with a
 * big paper light bulb in the middle whose filament glows and rays fan out
 * as the idea switches on; sticky notes tied to it with red thread; a type
 * specimen card; a mood board of photo cards and a palette strip; paper
 * scissors snipping a star; a pencil that sketches a logo which then gets
 * inked and approved; and a swatch fan that breathes open.
 *
 * Hover the bulb for a flicker and sparks, the swatch fan to fan it wider and
 * re-ink the logo, a note to lift it. The layers shift with the pointer
 * (mouse only). The loops pause off screen and in a hidden tab; with reduced
 * motion the scene is simply there, finished.
 */
function CreativeScene({ alt }: { alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const lift = `url(#${uid}-lift)`;

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const q = (sel: string) => Array.from(root.querySelectorAll<SVGElement>(sel));
      const one = <T extends Element = SVGElement>(sel: string) => (root.querySelector(sel) as T | null) ?? undefined;
      const pops = q("[data-pop]");
      const glass = one("[data-glass]");
      const glow = one("[data-glow]");
      const filament = one("[data-filament]");
      const rays = q("[data-ray]");
      const threads = q("[data-thread]");
      const sparks = q("[data-spark]");
      const bulb = one("[data-bulb]");
      const notes = q("[data-note]");
      const ring = one<SVGPathElement>("[data-sketch-ring]");
      const star = one<SVGPathElement>("[data-sketch-star]");
      const pencil = one("[data-pencil]");
      const ink = one("[data-ink]");
      const inkRing = one("[data-ink-ring]");
      const fan = one("[data-fan]");
      const strips = q("[data-strip]");
      const blades = q("[data-blade]");
      const snip = one("[data-snip]");
      const approved = one("[data-approved]");
      const lines = [ring, star].filter((el): el is SVGPathElement => !!el);

      /* ---------------- hidden until the entrance ---------------- */
      gsap.set(pops, { autoAlpha: 0, y: 24, scale: 0.85, transformOrigin: "50% 100%" });
      gsap.set(bulb ?? [], { autoAlpha: 0, y: -40, rotation: -6, svgOrigin: `${PIN.x} ${PIN.y}` });
      gsap.set(glass ?? [], { attr: { fill: C.creamDark } });
      gsap.set([glow, ...rays].filter(Boolean), { autoAlpha: 0 });
      gsap.set(rays, { scale: 0, transformOrigin: "50% 100%" });
      gsap.set([filament, ...threads, ...lines].filter(Boolean), { strokeDashoffset: 1 });
      gsap.set(strips, { rotation: 0, svgOrigin: `${FAN.x} ${FAN.y}` });
      gsap.set([ink, approved, pencil].filter(Boolean), { autoAlpha: 0 });

      const loops: gsap.core.Animation[] = [];
      const offs: (() => void)[] = [];
      let inkIndex = 0;
      let breathe: gsap.core.Tween | null = null;

      /** Puts the pencil's tip on `path` at `progress` (0–1). */
      const tipOn = (path: SVGPathElement | undefined, progress: number) => {
        if (!path || !pencil) return;
        const p = path.getPointAtLength(path.getTotalLength() * progress);
        gsap.set(pencil, { x: p.x, y: p.y });
      };
      /** The pencil draws the ring, then the spark; the logo is inked and approved. */
      const sketch = () => {
        const tl = gsap.timeline();
        const pr = { v: 0 };
        const ps = { v: 0 };
        tl.set(lines, { strokeDashoffset: 1, autoAlpha: 1 })
          .set([ink, approved].filter(Boolean), { autoAlpha: 0 })
          .call(() => tipOn(ring, 0))
          .to(pencil ?? [], { autoAlpha: 1, duration: 0.25 })
          .to(ring ?? [], { strokeDashoffset: 0, duration: 1.4, ease: "none" })
          .to(pr, { v: 1, duration: 1.4, ease: "none", onUpdate: () => tipOn(ring, pr.v) }, "<")
          .call(() => tipOn(star, 0))
          .to(star ?? [], { strokeDashoffset: 0, duration: 1.1, ease: "none" })
          .to(ps, { v: 1, duration: 1.1, ease: "none", onUpdate: () => tipOn(star, ps.v) }, "<")
          .to(pencil ?? [], { autoAlpha: 0, x: "+=40", y: "-=30", duration: 0.4, ease: "power2.in" })
          .fromTo(ink ?? [], { autoAlpha: 0, scale: 0.6, transformOrigin: "50% 50%" }, { autoAlpha: 1, scale: 1, duration: 0.55, ease: "back.out(2.2)", immediateRender: false })
          .to(glow ?? [], { autoAlpha: 1, duration: 0.15, yoyo: true, repeat: 1 }, "<")
          .fromTo(approved ?? [], { autoAlpha: 0, scale: 1.6, transformOrigin: "50% 50%" }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: "power3.in", immediateRender: false }, ">-0.1");
        return tl;
      };

      /** Sparks fly off the bulb. */
      const burst = () =>
        sparks.forEach((spark, i) => {
          const a = (SPARKS[i].a * Math.PI) / 180;
          const d = gsap.utils.random(70, 110);
          gsap.fromTo(spark, { x: 0, y: 0, autoAlpha: 1, scale: 1 }, { x: Math.cos(a) * d, y: Math.sin(a) * d, autoAlpha: 0, scale: 0.3, duration: gsap.utils.random(0.6, 0.9), ease: "power2.out" });
        });

      const fanBreathe = () => {
        breathe?.kill();
        breathe = gsap.to(strips, { rotation: (i: number) => SWATCHES[i].rot * 0.82, duration: 1.8, ease: "sine.inOut", yoyo: true, repeat: -1 });
        return breathe;
      };

      const start = contextSafe(() => {
        /* ---------------- entrance: pieces pin up, then the idea switches on ---------------- */
        gsap
          .timeline({ delay: 0.15 })
          .to(pops, { autoAlpha: 1, y: 0, scale: 1, duration: 0.7, ease: "back.out(1.7)", stagger: 0.08, clearProps: "transform" })
          .to(bulb ?? [], { autoAlpha: 1, y: 0, rotation: 0, duration: 0.9, ease: "elastic.out(1, 0.45)" }, 0.3)
          .to(threads, { strokeDashoffset: 0, duration: 0.7, ease: "power2.out", stagger: 0.12 }, 0.8)
          .to(filament ?? [], { strokeDashoffset: 0, duration: 0.6, ease: "power1.inOut" }, 1.1)
          // flick, flick, on
          .to(glass ?? [], { attr: { fill: "#fff3c4" }, duration: 0.06, yoyo: true, repeat: 3 }, 1.6)
          .to(glass ?? [], { attr: { fill: "#fff3c4" }, duration: 0.2 }, ">")
          .to(glow ?? [], { autoAlpha: 0.85, duration: 0.4 }, "<")
          .to(rays, { autoAlpha: 1, scale: 1, duration: 0.5, ease: "back.out(2.6)", stagger: { each: 0.04, from: "center" } }, "<")
          .to(strips, { rotation: (i: number) => SWATCHES[i].rot, duration: 0.8, ease: "back.out(1.6)", stagger: 0.05 }, 1.3)
          .call(() => startLoops(), [], ">");
      });

      const startLoops = contextSafe(() => {
        /* the logo is sketched and inked, over and over */
        const logo = gsap.timeline({ repeat: -1, repeatDelay: 1.2 });
        logo.add(sketch()).to([ink, approved, ...lines].filter(Boolean), { autoAlpha: 0, duration: 0.4 }, "+=2.4");
        loops.push(logo);

        /* the bulb hums, its rays breathe */
        if (glow) loops.push(gsap.to(glow, { autoAlpha: 0.55, duration: 1.6, ease: "sine.inOut", yoyo: true, repeat: -1 }));
        loops.push(gsap.to(rays, { scale: 0.8, duration: 1.2, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: { each: 0.12, yoyo: true, repeat: -1 } }));
        if (bulb) loops.push(gsap.to(bulb, { rotation: 1.6, duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: -1 }));

        /* the notes sway on their pins, the fan breathes */
        notes.forEach((note, i) => loops.push(gsap.to(note, { rotation: i ? -1.5 : 1.5, duration: 2.2 + i * 0.5, ease: "sine.inOut", yoyo: true, repeat: -1, svgOrigin: `${NOTES[i].pin.x} ${NOTES[i].pin.y}` })));
        loops.push(fanBreathe());

        /* the scissors snip at the star */
        if (blades.length === 2) {
          const cut = gsap.timeline({ repeat: -1, repeatDelay: 1.4 });
          cut
            .to(blades[0], { rotation: -14, duration: 0.16, yoyo: true, repeat: 3, svgOrigin: "540 248", ease: "power2.inOut" })
            .to(blades[1], { rotation: 14, duration: 0.16, yoyo: true, repeat: 3, svgOrigin: "540 248", ease: "power2.inOut" }, "<")
            .fromTo(snip ?? [], { autoAlpha: 1, x: 0, y: 0, rotation: 0 }, { y: 40, x: -6, rotation: 120, autoAlpha: 0, duration: 0.9, ease: "power1.in", svgOrigin: "478 250" }, "<0.3")
            .to(snip ?? [], { autoAlpha: 1, y: 0, x: 0, rotation: 0, duration: 0.4 }, "+=0.6");
          loops.push(cut);
        }

        /* pause off screen and in a hidden tab */
        let onScreen = true;
        const sync = () => loops.concat(breathe ? [breathe] : []).forEach((l) => (onScreen && !document.hidden ? l.resume() : l.pause()));
        ScrollTrigger.create({ trigger: root, start: "top bottom", end: "bottom top", onToggle: (self) => ((onScreen = self.isActive), sync()) });
        document.addEventListener("visibilitychange", sync);
        offs.push(() => document.removeEventListener("visibilitychange", sync));

        /* hover */
        const on = (el: Element | undefined, type: string, fn: () => void) => {
          if (!el) return;
          const handler = contextSafe(fn);
          el.addEventListener(type, handler);
          offs.push(() => el.removeEventListener(type, handler));
        };
        on(bulb, "pointerenter", () => {
          if (glass) gsap.timeline().to(glass, { attr: { fill: C.creamDark }, duration: 0.05, yoyo: true, repeat: 3 }).set(glass, { attr: { fill: "#fff3c4" } });
          if (glow) gsap.fromTo(glow, { autoAlpha: 1, scale: 1.15, transformOrigin: "50% 50%" }, { scale: 1, duration: 0.6, ease: "power2.out" });
          burst();
        });
        on(fan, "pointerenter", () => {
          breathe?.kill();
          gsap.to(strips, { rotation: (i: number) => SWATCHES[i].rot * 1.5, duration: 0.5, ease: "back.out(2)", overwrite: "auto" });
          inkIndex = (inkIndex + 1) % INKS.length;
          if (inkRing) gsap.to(inkRing, { attr: { fill: INKS[inkIndex] }, duration: 0.4 });
        });
        on(fan, "pointerleave", () => {
          gsap.to(strips, { rotation: (i: number) => SWATCHES[i].rot, duration: 0.6, ease: "power2.out", overwrite: "auto", onComplete: fanBreathe });
        });
        notes.forEach((note) => {
          const card = note.querySelector("[data-note-card]") ?? note;
          on(note, "pointerenter", () => gsap.to(card, { y: -8, scale: 1.04, duration: 0.3, ease: "back.out(2)", transformOrigin: "50% 0%" }));
          on(note, "pointerleave", () => gsap.to(card, { y: 0, scale: 1, duration: 0.5, ease: "elastic.out(1, 0.4)" }));
        });

        /* the layers shift with the mouse */
        if (window.matchMedia("(pointer: fine)").matches) {
          const layers = q("[data-depth]").map((el) => ({
            d: Number(el.dataset.depth),
            x: gsap.quickTo(el, "x", { duration: 0.8, ease: "power3.out" }),
            y: gsap.quickTo(el, "y", { duration: 0.8, ease: "power3.out" }),
          }));
          const move = contextSafe((e: PointerEvent) => {
            const r = root.getBoundingClientRect();
            const nx = (e.clientX - r.left) / r.width - 0.5;
            const ny = (e.clientY - r.top) / r.height - 0.5;
            layers.forEach((l) => (l.x(-nx * 16 * l.d), l.y(-ny * 10 * l.d)));
          });
          const leave = contextSafe(() => layers.forEach((l) => (l.x(0), l.y(0))));
          root.addEventListener("pointermove", move);
          root.addEventListener("pointerleave", leave);
          offs.push(() => {
            root.removeEventListener("pointermove", move);
            root.removeEventListener("pointerleave", leave);
          });
        }
      });

      const stopWaiting = afterIntro(start);
      return () => {
        stopWaiting();
        offs.forEach((off) => off());
      };
    },
    { scope: ref },
  );

  return (
    <div ref={ref} role="img" aria-label={alt} className="relative size-full overflow-hidden bg-[#f4e9d8]">
      <svg viewBox="0 0 640 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="absolute inset-0 size-full">
        <defs>
          <filter id={`${uid}-lift`} x="-15%" y="-15%" width="130%" height="140%">
            <feDropShadow dx="0" dy="4" stdDeviation="3.2" floodColor="#5b4630" floodOpacity="0.27" />
          </filter>
          <pattern id={`${uid}-cork`} width="22" height="22" patternUnits="userSpaceOnUse">
            <circle cx="4" cy="5" r="1.2" fill={C.corkDark} />
            <circle cx="15" cy="12" r="1" fill="#c39d6c" />
            <circle cx="9" cy="18" r="0.9" fill="#e6cfa8" />
          </pattern>
          <radialGradient id={`${uid}-glow`}>
            <stop offset="0" stopColor="#fff3c4" stopOpacity="0.95" />
            <stop offset="0.55" stopColor="#ffe08a" stopOpacity="0.45" />
            <stop offset="1" stopColor="#ffe08a" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* ---------------- the wall and the cork board ---------------- */}
        <g data-depth="0.12">
          <rect x="-20" y="-20" width="680" height="520" fill={C.wall} />
          <g filter={lift}>
            <rect x="26" y="24" width="588" height="406" rx="14" fill={C.frame} />
          </g>
          <rect x="36" y="34" width="568" height="386" rx="8" fill={C.cork} />
          <rect x="36" y="34" width="568" height="386" rx="8" fill={`url(#${uid}-cork)`} />
          <rect x="-20" y="440" width="680" height="60" fill="#e8d7bd" />
          <rect x="20" y="428" width="600" height="14" rx="4" fill={C.frame} />
        </g>

        {/* ---------------- red thread from the notes and the mood board to the bulb ---------------- */}
        <g data-depth="0.35">
          {NOTES.map((n) => (
            <path
              key={n.text[0]}
              data-thread
              d={`M${n.pin.x} ${n.pin.y} Q ${(n.pin.x + PIN.x) / 2} ${Math.max(n.pin.y, PIN.y) + 40} ${PIN.x} ${PIN.y}`}
              pathLength={1}
              strokeDasharray="1"
              fill="none"
              stroke={C.thread}
              strokeWidth="1.8"
            />
          ))}
          <path data-thread d={`M488 60 Q 404 96 ${PIN.x} ${PIN.y}`} pathLength={1} strokeDasharray="1" fill="none" stroke={C.thread} strokeWidth="1.8" />
        </g>

        {/* ---------------- left: sticky notes and the type specimen ---------------- */}
        <g data-depth="0.5">
          {NOTES.map((n) => (
            <g key={n.text[0]} data-pop>
              <g data-note className="cursor-pointer">
                <g data-note-card>
                  <g transform={`rotate(${n.rot} ${n.x + n.w / 2} ${n.y + n.h / 2})`}>
                    <g filter={lift}>
                      <rect x={n.x} y={n.y} width={n.w} height={n.h} rx="2" fill={n.fill} />
                    </g>
                    <path d={`M${n.x} ${n.y + n.h - 14} L${n.x + 14} ${n.y + n.h} L${n.x} ${n.y + n.h} Z`} fill="#000" opacity="0.06" />
                    {n.text.map((line, i) => (
                      <text key={line} x={n.x + n.w / 2} y={n.y + 56 + i * 28 - (n.text.length - 1) * 12} textAnchor="middle" style={{ fontFamily: "var(--font-instrument)" }} fontSize="26" fontWeight="700" fill={C.navyDark}>
                        {line}
                      </text>
                    ))}
                  </g>
                </g>
                <circle cx={n.pin.x} cy={n.pin.y} r="6" fill={C.red} />
                <circle cx={n.pin.x - 1.8} cy={n.pin.y - 1.8} r="1.8" fill="#fff" opacity="0.6" />
              </g>
            </g>
          ))}
          <g data-pop>
            <g transform="rotate(-2.5 118 344)">
              <g filter={lift}>
                <rect x="52" y="290" width="134" height="110" rx="6" fill={C.cream} />
              </g>
              <text x="64" y="350" style={{ fontFamily: "var(--font-instrument)" }} fontSize="54" fontWeight="700" fill={C.navy}>
                Aa
              </text>
              <circle cx="166" cy="312" r="7" fill={C.red} />
              <circle cx="166" cy="330" r="7" fill={C.mustard} />
              <circle cx="166" cy="348" r="7" fill={C.sage} />
              <rect x="66" y="364" width="86" height="1.5" fill={C.creamDark} />
              <text x="66" y="383" className="font-inter" fontSize="8.5" fontWeight="700" letterSpacing="1" fill="#7a6e5e">
                TYPE · BOLD 54
              </text>
            </g>
            <rect x="96" y="282" width="48" height="14" rx="2" fill="#f6edd9" opacity="0.85" transform="rotate(4 120 289)" />
          </g>
        </g>

        {/* ---------------- right: the mood board, the scissors, the swatch fan ---------------- */}
        <g data-depth="0.6">
          <g data-pop>
            <g transform="rotate(5 488 100)">
              <g filter={lift}>
                <rect x="446" y="52" width="86" height="100" rx="3" fill="#ffffff" />
              </g>
              <rect x="453" y="59" width="72" height="68" fill={C.sage} />
              <circle cx="508" cy="76" r="9" fill={C.mustard} />
              <path d="M453 127 L478 96 L494 112 L506 100 L525 122 V127 Z" fill={C.navy} />
            </g>
            <circle cx="488" cy="60" r="5.5" fill={C.navy} />
          </g>
          <g data-pop>
            <g transform="rotate(-6 556 116)">
              <g filter={lift}>
                <rect x="516" y="68" width="80" height="94" rx="3" fill="#ffffff" />
              </g>
              <rect x="523" y="75" width="66" height="62" fill={C.red} />
              <circle cx="546" cy="98" r="12" fill={C.cream} />
              <polygon points="560,128 576,96 588,128" fill={C.mustard} />
            </g>
            <rect x="534" y="62" width="44" height="13" rx="2" fill="#f6edd9" opacity="0.85" transform="rotate(-8 556 68)" />
          </g>
          <g data-pop>
            <g transform="rotate(-2 515 192)">
              <g filter={lift}>
                <rect x="440" y="174" width="156" height="36" rx="4" fill={C.cream} />
              </g>
              {[C.red, C.mustard, C.sage, C.navy, C.pink].map((color, i) => (
                <rect key={color} x={446 + i * 29.5} y="180" width="26" height="24" rx="2" fill={color} />
              ))}
            </g>
          </g>

          {/* paper scissors snipping a star */}
          <g data-pop>
            <g data-snip>
              <path d="M478 232 L483 244 L496 245 L486 253 L489 266 L478 259 L467 266 L470 253 L460 245 L473 244 Z" fill={C.mustard} stroke="#c9922c" strokeWidth="1" />
            </g>
            <g data-blade>
              <path d="M540 248 L500 240 L502 246 Z" fill="#9aa3b2" />
              <circle cx="560" cy="236" r="10" fill="none" stroke={C.red} strokeWidth="5" />
              <path d="M540 248 L552 240" stroke={C.red} strokeWidth="5" strokeLinecap="round" />
            </g>
            <g data-blade>
              <path d="M540 248 L500 256 L502 250 Z" fill="#b5bdca" />
              <circle cx="560" cy="262" r="10" fill="none" stroke={C.red} strokeWidth="5" />
              <path d="M540 248 L552 256" stroke={C.red} strokeWidth="5" strokeLinecap="round" />
            </g>
            <circle cx="540" cy="248" r="3" fill={C.ink} />
          </g>

          <g data-pop>
            <g data-fan className="cursor-pointer">
              <rect x={FAN.x - 80} y={FAN.y - 140} width="160" height="150" fill="transparent" />
              {SWATCHES.map((s) => (
                <g key={s.color} data-strip>
                  <g filter={lift}>
                    <rect x={FAN.x - 15} y={FAN.y - 124} width="30" height="132" rx="6" fill={C.cream} />
                  </g>
                  <rect x={FAN.x - 11} y={FAN.y - 120} width="22" height="62" rx="3" fill={s.color} />
                  <rect x={FAN.x - 9} y={FAN.y - 50} width="18" height="3" rx="1.5" fill={C.creamDark} />
                  <rect x={FAN.x - 9} y={FAN.y - 43} width="12" height="3" rx="1.5" fill={C.creamDark} />
                </g>
              ))}
              <circle cx={FAN.x} cy={FAN.y - 4} r="6" fill={C.ink} />
              <circle cx={FAN.x} cy={FAN.y - 4} r="2.4" fill={C.grey} />
            </g>
          </g>
        </g>

        {/* ---------------- the logo sketch, with its pencil ---------------- */}
        <g data-depth="0.7">
          <g data-pop>
            <g filter={lift}>
              <rect x="218" y="292" width="166" height="124" rx="6" fill={C.cream} />
            </g>
            {Array.from({ length: 6 }, (_, i) => (
              <rect key={i} x="218" y={306 + i * 18} width="166" height="1" fill="#e7dcc8" />
            ))}
            <rect x="268" y="286" width="62" height="14" rx="2" fill="#f6edd9" opacity="0.85" transform="rotate(-3 299 293)" />
            <g data-ink>
              <circle data-ink-ring cx="300" cy="352" r="34" fill={C.red} />
              <path d={SKETCH_STAR} fill={C.mustard} />
            </g>
            <path data-sketch-ring d={SKETCH_RING} pathLength={1} strokeDasharray="1" fill="none" stroke="#6b6458" strokeWidth="2" strokeLinecap="round" />
            <path data-sketch-star d={SKETCH_STAR} pathLength={1} strokeDasharray="1" fill="none" stroke="#6b6458" strokeWidth="2" strokeLinejoin="round" />
            <text x="372" y="408" textAnchor="end" className="font-inter" fontSize="8" fontWeight="700" letterSpacing="1" fill="#7a6e5e">
              LOGO · V3
            </text>
            <g data-approved>
              <g transform="rotate(-8 352 309)">
                <rect x="326" y="300" width="52" height="18" rx="3" fill="none" stroke={C.green} strokeWidth="2" />
                <text x="352" y="313" textAnchor="middle" className="font-inter" fontSize="8.5" fontWeight="700" letterSpacing="1" fill={C.green}>
                  YES!
                </text>
              </g>
            </g>
          </g>
          <g data-pencil opacity="0">
            <g transform="rotate(-38)">
              <polygon points="0,0 12,-5 12,5" fill={C.kraft} />
              <polygon points="0,0 4,-1.7 4,1.7" fill={C.ink} />
              <rect x="12" y="-5" width="62" height="10" fill={C.mustard} />
              <rect x="12" y="-1.2" width="62" height="2.4" fill="#d9a53a" />
              <rect x="74" y="-5" width="7" height="10" fill="#b5bdca" />
              <rect x="81" y="-5" width="10" height="10" rx="3" fill={C.pink} />
            </g>
          </g>
        </g>

        {/* ---------------- the bulb ---------------- */}
        <g data-depth="0.9">
          <circle data-glow cx={BULB.x} cy={BULB.y} r="150" fill={`url(#${uid}-glow)`} />
          {RAYS.map((ray) => (
            <g key={`${ray.x}-${ray.y}`} transform={`translate(${ray.x} ${ray.y}) rotate(${ray.rot})`}>
              <rect data-ray x="-5" y="-16" width="10" height="26" rx="5" fill={C.mustard} />
            </g>
          ))}
          {SPARKS.map((s, i) => (
            <circle key={i} data-spark cx={BULB.x} cy={BULB.y} r="4.5" fill={s.color} opacity="0" />
          ))}
          <g data-bulb className="cursor-pointer">
            <path d={`M${PIN.x} ${PIN.y} V70`} stroke={C.ink} strokeWidth="2" />
            <g filter={lift}>
              <path data-glass d="M278 196 C 252 176 248 152 248 140 A 72 72 0 1 1 392 140 C 392 152 388 176 362 196 L 356 224 L 284 224 Z" fill="#fff3c4" />
            </g>
            <path d="M270 120 A 52 52 0 0 1 300 84" fill="none" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" opacity="0.75" />
            <path data-filament d="M302 224 L302 178 L308 166 L314 180 L320 166 L326 180 L332 166 L338 178 L338 224" pathLength={1} strokeDasharray="1" fill="none" stroke={C.red} strokeWidth="3" strokeLinejoin="round" />
            {[0, 1, 2].map((i) => (
              <rect key={i} x={282 + i * 3} y={226 + i * 12} width={76 - i * 6} height="10" rx="4" fill={i % 2 ? C.navyDark : C.navy} />
            ))}
            <rect x="305" y="262" width="30" height="9" rx="4" fill={C.ink} />
          </g>
          <circle cx={PIN.x} cy={PIN.y} r="6.5" fill={C.navy} />
          <circle cx={PIN.x - 2} cy={PIN.y - 2} r="2" fill="#fff" opacity="0.6" />
        </g>
      </svg>
      <PaperGrain className="opacity-30" />
    </div>
  );
}

export default CreativeScene;
