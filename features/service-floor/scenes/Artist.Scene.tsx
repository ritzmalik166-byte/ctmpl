"use client";

import { useId, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { afterIntro } from "@/lib/helpers/afterIntro";
import PaperGrain from "@/features/web-design/components/PaperGrain";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** The scene is drawn on the hero panel's 620 × 500 stage. */
const W = 620;
const H = 500;
const r2 = (n: number) => Math.round(n * 100) / 100;

const C = {
  wall: "#f3e6d1",
  wallStripe: "#ead9bd",
  cream: "#fbf6ec",
  creamDark: "#eadfca",
  navy: "#3f5b7f",
  navyDark: "#2e4766",
  night: "#26395a",
  ink: "#2b2f38",
  red: "#d9483b",
  redDark: "#b83a30",
  mustard: "#e8b64a",
  gold: "#f2c64f",
  sage: "#9fb59a",
  pink: "#e9a6b5",
  kraft: "#c99c6b",
  kraftDark: "#a97f52",
  grey: "#c4bcae",
};

/** The stage's centre line, where the mic stands and the star rises. */
const MID = 230;
const STAR = { x: MID, y: 164, outer: 76, inner: 32 };
/** The two spot lamps on the valance; at rotation 0 their beams meet on the mic. */
const LAMPS = [
  { x: 92, y: 92, sway: 9 },
  { x: 368, y: 92, sway: -9 },
];
const MIC = { x: MID, y: 380 };
/** Where each brand's string starts (the star's right tip) and its tag. */
const STRING_FROM = { x: r2(STAR.x + STAR.outer * Math.cos((-18 * Math.PI) / 180)), y: r2(STAR.y + STAR.outer * Math.sin((-18 * Math.PI) / 180)) };
const TAGS = [
  { y: 64, label: "Sportswear", rotate: -3 },
  { y: 168, label: "Soft drinks", rotate: 2.5 },
  { y: 272, label: "Fragrance", rotate: -2 },
];
const TAG_X = 470;
const CONFETTI = ["#e8b64a", "#d9483b", "#9fb59a", "#fbf6ec", "#e9a6b5", "#7d97bf"];

function starPoints(cx: number, cy: number, outer: number, inner: number) {
  return Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 ? inner : outer;
    const a = ((-90 + i * 36) * Math.PI) / 180;
    return `${r2(cx + r * Math.cos(a))},${r2(cy + r * Math.sin(a))}`;
  }).join(" ");
}

/** A brand's string from the star to its tag: sagging (`slack` 1) or pulled tight (0). */
function stringPath(tagY: number, slack: number) {
  const tx = TAG_X;
  const ty = tagY + 40;
  const mx = r2((STRING_FROM.x + tx) / 2);
  const my = r2((STRING_FROM.y + ty) / 2 + 46 * slack);
  return `M${STRING_FROM.x} ${STRING_FROM.y} Q${mx} ${my} ${tx} ${ty}`;
}

/** Fixed confetti positions (no randomness, so the server and the browser draw the same thing). */
const PIECES = Array.from({ length: 22 }, (_, i) => ({
  x: 44 + ((i * 53) % 372),
  y: 70 + ((i * 97) % 280),
  w: 5 + (i % 3) * 2,
  h: 9 - (i % 3),
  rot: (i * 47) % 180,
  color: CONFETTI[i % CONFETTI.length],
}));

/**
 * Floor 05 · the talent desk, cut from paper: a pop-up theatre whose curtains
 * part on a vintage mic under two spotlights, a gold star rising behind it,
 * three brand tags tied to the star by dotted strings (the artist ↔ brand
 * bridge), a talent agreement being signed and sealed, and an all-access
 * backstage pass on its lanyard.
 *
 * Live: the curtains open, the star rises, the spotlights sway, confetti
 * drifts down, the strings pull tight one brand at a time with a "Deal!"
 * stamp, and the contract signs and seals itself. Hover the mic: the spots
 * converge and confetti bursts. Hover a brand: its string pulls gold and the
 * stamp lands. Layers follow the pointer. Reduced motion: the finished scene.
 */
function ArtistScene({ alt }: { alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const id = (name: string) => `${uid}-${name}`;

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const one = <T extends Element = SVGElement>(sel: string) => root.querySelector<T>(sel) ?? undefined;
      const all = (sel: string) => Array.from(root.querySelectorAll<SVGElement>(sel));

      const curtainL = one("[data-curtain='l']");
      const curtainR = one("[data-curtain='r']");
      const star = one("[data-star]");
      const rays = one("[data-rays]");
      const mic = one("[data-mic]");
      const lamps = all("[data-lamp]");
      const beams = all("[data-beam]");
      const pieces = all("[data-piece]");
      const burst = all("[data-burst]");
      const tags = all("[data-tag]");
      const strings = all("[data-string]");
      const stamps = all("[data-stamp]");
      const contract = one("[data-contract]");
      const sign = one("[data-sign]");
      const seal = one("[data-seal]");
      const pass = one("[data-pass]");

      /* ---------------- hidden until the entrance ---------------- */
      gsap.set(curtainL ?? [], { scaleX: 3.4, transformOrigin: "0% 50%" });
      gsap.set(curtainR ?? [], { scaleX: 3.4, transformOrigin: "100% 50%" });
      gsap.set(star ?? [], { y: 150, autoAlpha: 0 });
      gsap.set(mic ?? [], { scaleY: 0, autoAlpha: 0, transformOrigin: "50% 100%" });
      gsap.set(beams, { autoAlpha: 0 });
      gsap.set(pieces, { autoAlpha: 0 });
      gsap.set(burst, { autoAlpha: 0 });
      gsap.set(tags, { autoAlpha: 0, x: 60, rotation: 12, transformOrigin: "50% 0%" });
      gsap.set(strings, { autoAlpha: 0 });
      gsap.set(stamps, { autoAlpha: 0, scale: 1.8, transformOrigin: "50% 50%" });
      gsap.set(contract ?? [], { autoAlpha: 0, y: 70, rotation: -14 });
      gsap.set(sign ?? [], { strokeDashoffset: 1 });
      gsap.set(seal ?? [], { autoAlpha: 0, scale: 0, transformOrigin: "50% 50%" });
      gsap.set(pass ?? [], { autoAlpha: 0, y: -90 });
      lamps.forEach((lamp, i) => gsap.set(lamp, { rotation: LAMPS[i].sway, svgOrigin: `${LAMPS[i].x} ${LAMPS[i].y}` }));

      /* ---------------- idle loops (built paused) ---------------- */
      const loops: gsap.core.Animation[] = [];
      const loop = <T extends gsap.core.Animation>(a: T) => (loops.push(a.pause()), a);

      const sway = lamps.map((lamp, i) =>
        loop(
          gsap.fromTo(
            lamp,
            { rotation: LAMPS[i].sway },
            { rotation: -LAMPS[i].sway * 0.6, svgOrigin: `${LAMPS[i].x} ${LAMPS[i].y}`, duration: 3.2 + i * 0.6, ease: "sine.inOut", repeat: -1, yoyo: true },
          ),
        ),
      );
      if (rays) loop(gsap.to(rays, { rotation: 360, svgOrigin: `${STAR.x} ${STAR.y}`, duration: 60, ease: "none", repeat: -1 }));
      if (star) loop(gsap.to(star, { rotation: 6, scale: 1.04, svgOrigin: `${STAR.x} ${STAR.y}`, duration: 2.4, ease: "sine.inOut", repeat: -1, yoyo: true }));
      pieces.forEach((p, i) =>
        loop(
          gsap.fromTo(
            p,
            { y: -PIECES[i].y - 20, rotation: PIECES[i].rot },
            { y: 380 - PIECES[i].y, rotation: PIECES[i].rot + 540, x: i % 2 ? 18 : -18, transformOrigin: "50% 50%", duration: 7 + (i % 5), ease: "none", repeat: -1 },
          ),
        ).progress((i * 0.137) % 1),
      );
      if (pass) loop(gsap.fromTo(pass, { rotation: -3 }, { rotation: 3, svgOrigin: "540 352", duration: 2.2, ease: "sine.inOut", repeat: -1, yoyo: true }));

      /** One brand signs: its string pulls tight and turns gold, the tag bobs and the stamp lands; then it all relaxes. */
      const deal = (i: number) => {
        const tl = gsap.timeline();
        tl.to(strings[i], { attr: { d: stringPath(TAGS[i].y, 0) }, stroke: C.mustard, strokeWidth: 3, duration: 0.45, ease: "power3.out" }, 0)
          .to(tags[i], { x: -10, duration: 0.25, ease: "power2.out", yoyo: true, repeat: 1 }, 0.1)
          .fromTo(stamps[i], { autoAlpha: 0, scale: 1.8 }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: "back.out(2.6)" }, 0.35)
          .to(strings[i], { attr: { d: stringPath(TAGS[i].y, 1) }, stroke: C.navyDark, strokeWidth: 2, duration: 1, ease: "elastic.out(1, 0.5)" }, 1.8)
          .to(stamps[i], { autoAlpha: 0, duration: 0.4 }, 2.2);
        return tl;
      };
      if (tags.length) {
        const tl = gsap.timeline({ repeat: -1 });
        TAGS.forEach((_t, i) => tl.add(deal(i), 0.6 + i * 2.6));
        tl.set({}, {}, 0.6 + TAGS.length * 2.6 + 0.4);
        loop(tl);
      }
      if (sign && seal) {
        loop(
          gsap
            .timeline({ repeat: -1, repeatDelay: 0.6 })
            .to(sign, { strokeDashoffset: 0, duration: 1.5, ease: "power1.inOut" }, 0.4)
            .to(seal, { autoAlpha: 1, scale: 1, rotation: -12, duration: 0.45, ease: "back.out(2.4)" }, 2)
            .to(contract ?? [], { y: 3, duration: 0.08, yoyo: true, repeat: 1 }, 2.1)
            .to([sign, seal], { autoAlpha: 0, duration: 0.4 }, 5)
            .set(sign, { strokeDashoffset: 1, autoAlpha: 1 })
            .set(seal, { scale: 0, rotation: 0 }),
        );
      }

      /* ---------------- play only when entered, on screen and the tab is visible ---------------- */
      let entered = false;
      let onScreen = true;
      const sync = () => loops.forEach((a) => (entered && onScreen && !document.hidden ? a.play() : a.pause()));
      const st = ScrollTrigger.create({ trigger: root, start: "top bottom", end: "bottom top", onToggle: (self) => ((onScreen = self.isActive), sync()) });
      document.addEventListener("visibilitychange", sync);

      /* ---------------- entrance: curtain up ---------------- */
      const stopWaiting = afterIntro(
        contextSafe(() => {
          gsap
            .timeline({ delay: 0.35, onComplete: () => ((entered = true), sync()) })
            .to([curtainL, curtainR].filter(Boolean), { scaleX: 1, duration: 1.3, ease: "power3.inOut" })
            .to(beams, { keyframes: { autoAlpha: [0.8, 0.1, 1, 0.4, 1] }, duration: 0.6, ease: "none", stagger: 0.15 }, 0.5)
            .to(mic ?? [], { scaleY: 1, autoAlpha: 1, duration: 0.7, ease: "back.out(2)" }, 0.75)
            .to(star ?? [], { y: 0, autoAlpha: 1, duration: 1, ease: "back.out(1.5)" }, 0.95)
            .to(pieces, { autoAlpha: 1, duration: 0.6, stagger: 0.03 }, 1.2)
            .to(tags, { autoAlpha: 1, x: 0, rotation: 0, duration: 0.8, ease: "elastic.out(1, 0.6)", stagger: 0.14 }, 1.1)
            .to(strings, { autoAlpha: 1, duration: 0.5, stagger: 0.14 }, 1.6)
            .to(contract ?? [], { autoAlpha: 1, y: 0, rotation: 0, duration: 0.8, ease: "back.out(1.6)" }, 1.3)
            .to(pass ?? [], { autoAlpha: 1, y: 0, duration: 1, ease: "elastic.out(1, 0.45)" }, 1.5);
        }),
      );

      /* ---------------- hover ---------------- */
      const off: (() => void)[] = [];
      const on = (el: Element | undefined, type: string, fn: (e: Event) => void) => {
        if (!el) return;
        el.addEventListener(type, fn);
        off.push(() => el.removeEventListener(type, fn));
      };
      on(
        mic,
        "pointerenter",
        contextSafe(() => {
          if (!entered) return;
          sway.forEach((a) => a.pause());
          lamps.forEach((lamp, i) => gsap.to(lamp, { rotation: 0, svgOrigin: `${LAMPS[i].x} ${LAMPS[i].y}`, duration: 0.5, ease: "power3.out" }));
          if (star) gsap.fromTo(star, { scale: 1.15 }, { scale: 1, svgOrigin: `${STAR.x} ${STAR.y}`, duration: 0.8, ease: "elastic.out(1, 0.4)" });
          burst.forEach((p, i) => {
            const a = ((-170 + (i * 160) / (burst.length - 1)) * Math.PI) / 180;
            const dist = 90 + (i % 4) * 30;
            gsap.fromTo(
              p,
              { autoAlpha: 1, x: 0, y: 0, rotation: 0 },
              { x: Math.cos(a) * dist, y: Math.sin(a) * dist + 60, rotation: 360 + i * 40, autoAlpha: 0, duration: 1.3, ease: "power2.out" },
            );
          });
        }),
      );
      on(
        mic,
        "pointerleave",
        contextSafe(() => {
          if (!entered) return;
          lamps.forEach((lamp, i) =>
            gsap.to(lamp, {
              rotation: LAMPS[i].sway,
              svgOrigin: `${LAMPS[i].x} ${LAMPS[i].y}`,
              duration: 0.8,
              ease: "power2.inOut",
              onComplete: () => void (onScreen && !document.hidden && sway[i].restart()),
            }),
          );
        }),
      );
      tags.forEach((tag, i) => on(tag, "pointerenter", contextSafe(() => void (entered && deal(i)))));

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
          contextSafe((e: Event) => {
            const pe = e as PointerEvent;
            const b = root.getBoundingClientRect();
            const nx = (pe.clientX - b.left) / b.width - 0.5;
            const ny = (pe.clientY - b.top) / b.height - 0.5;
            layers.forEach((l) => (l.x(nx * 20 * l.d), l.y(ny * 12 * l.d)));
          }),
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

  const lift = `url(#${id("lift")})`;

  return (
    <div ref={ref} role="img" aria-label={alt} className="absolute inset-0 overflow-hidden bg-[#f3e6d1]">
      <svg aria-hidden="true" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
        <defs>
          <filter id={id("lift")} x="-15%" y="-15%" width="130%" height="140%">
            <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#4a3420" floodOpacity="0.3" />
          </filter>
          <linearGradient id={id("beam")} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff4cf" stopOpacity="0.75" />
            <stop offset="1" stopColor="#fff4cf" stopOpacity="0.15" />
          </linearGradient>
          <clipPath id={id("stage")}>
            <rect x="26" y="34" width="408" height="390" />
          </clipPath>
        </defs>

        {/* ---------------- back: the wall and the theatre box ---------------- */}
        <g data-depth="0.25">
          <rect x="-30" y="-30" width={W + 60} height={H + 60} fill={C.wall} />
          {Array.from({ length: 13 }, (_, i) => (
            <rect key={i} x={i * 52 - 6} y="-30" width="22" height={H + 60} fill={C.wallStripe} opacity="0.5" />
          ))}
          <g filter={lift}>
            <rect x="12" y="22" width="436" height="414" rx="8" fill={C.mustard} />
          </g>
          <rect x="26" y="34" width="408" height="390" fill={C.night} />
          <g clipPath={`url(#${id("stage")})`}>
            <g data-rays>
              {Array.from({ length: 16 }, (_, i) => {
                const a1 = ((i * 22.5 - 4) * Math.PI) / 180;
                const a2 = ((i * 22.5 + 4) * Math.PI) / 180;
                return (
                  <polygon
                    key={i}
                    points={`${STAR.x},${STAR.y} ${r2(STAR.x + 420 * Math.cos(a1))},${r2(STAR.y + 420 * Math.sin(a1))} ${r2(STAR.x + 420 * Math.cos(a2))},${r2(STAR.y + 420 * Math.sin(a2))}`}
                    fill={C.navy}
                    opacity="0.55"
                  />
                );
              })}
            </g>
            {[
              [70, 120],
              [380, 150],
              [110, 260],
              [350, 280],
              [300, 70],
            ].map(([x, y]) => (
              <polygon key={x} points={starPoints(x, y, 6, 2.6)} fill={C.cream} opacity="0.7" />
            ))}
            {/* the stage floor */}
            <polygon points="26,376 434,376 434,424 26,424" fill={C.kraft} />
            <rect x="26" y="374" width="408" height="5" fill={C.kraftDark} />
            {[60, 130, 200, 270, 340, 410].map((x) => (
              <rect key={x} x={x} y="379" width="2" height="45" fill={C.kraftDark} opacity="0.5" />
            ))}
          </g>
          <rect x="12" y="424" width="436" height="12" rx="3" fill={C.redDark} />
        </g>

        {/* ---------------- middle: star, spots, mic, curtains, the brand strings and tags ---------------- */}
        <g data-depth="0.55">
          <g clipPath={`url(#${id("stage")})`}>
            <g data-star>
              <circle cx={STAR.x} cy={STAR.y} r="96" fill={C.gold} opacity="0.18" />
              <g filter={lift}>
                <polygon points={starPoints(STAR.x, STAR.y, STAR.outer, STAR.inner)} fill={C.mustard} />
                <polygon points={starPoints(STAR.x, STAR.y + 2, STAR.outer * 0.7, STAR.inner * 0.7)} fill={C.gold} />
              </g>
            </g>

            {LAMPS.map((lamp, i) => (
              <g key={i} data-lamp>
                <polygon data-beam points={`${lamp.x - 12},${lamp.y + 14} ${lamp.x + 12},${lamp.y + 14} ${MIC.x + (i ? -70 : 70)},${MIC.y + 8} ${MIC.x + (i ? 40 : -40)},${MIC.y + 8}`} fill={`url(#${id("beam")})`} />
                <g filter={lift}>
                  <rect x={lamp.x - 15} y={lamp.y - 14} width="30" height="30" rx="6" fill={C.ink} transform={`rotate(${i ? 35 : -35} ${lamp.x} ${lamp.y})`} />
                </g>
                <circle cx={lamp.x + (i ? -8 : 8)} cy={lamp.y + 10} r="7" fill="#fff4cf" />
              </g>
            ))}
            <ellipse cx={MIC.x} cy={MIC.y + 6} rx="70" ry="10" fill="#fff4cf" opacity="0.35" />

            {/* the vintage mic on its stand */}
            <g data-mic className="cursor-pointer">
              <rect x={MIC.x - 70} y="180" width="140" height="210" fill="transparent" />
              <ellipse cx={MIC.x} cy={MIC.y + 4} rx="34" ry="8" fill={C.ink} />
              <rect x={MIC.x - 2.5} y="262" width="5" height="120" fill={C.ink} />
              <path d={`M${MIC.x - 20} 236 q0 30 20 30 q20 0 20 -30`} fill="none" stroke={C.ink} strokeWidth="4" />
              <g filter={lift}>
                <rect x={MIC.x - 17} y="190" width="34" height="60" rx="17" fill={C.grey} />
                {[204, 212, 220, 228, 236].map((y) => (
                  <rect key={y} x={MIC.x - 15} y={y} width="30" height="2" fill="#8e8678" />
                ))}
                <rect x={MIC.x - 18} y="217" width="36" height="6" rx="2" fill={C.mustard} />
              </g>
              <ellipse cx={MIC.x - 7} cy="204" rx="3" ry="8" fill="#fff" opacity="0.55" />
            </g>

            {/* confetti bursting from the mic (on hover) */}
            {Array.from({ length: 14 }, (_, i) => (
              <rect key={i} data-burst x={MIC.x - 3} y="210" width="6" height="9" fill={CONFETTI[i % CONFETTI.length]} />
            ))}

            {/* the curtains: drawn open, pulled closed for the entrance */}
            <g data-curtain="l">
              <path d="M26 34 H86 V424 H26 Z" fill={C.red} />
              {[38, 52, 66, 78].map((x) => (
                <rect key={x} x={x} y="34" width="4" height="390" fill={C.redDark} opacity="0.75" />
              ))}
            </g>
            <g data-curtain="r">
              <path d="M374 34 H434 V424 H374 Z" fill={C.red} />
              {[380, 392, 406, 420].map((x) => (
                <rect key={x} x={x} y="34" width="4" height="390" fill={C.redDark} opacity="0.75" />
              ))}
            </g>
          </g>
          <circle cx="86" cy="230" r="5" fill={C.mustard} />
          <circle cx="374" cy="230" r="5" fill={C.mustard} />

          {/* the scalloped valance */}
          <g filter={lift}>
            <path
              d={`M20 30 H440 V70 ${Array.from({ length: 10 }, () => "q-21 22 -42 0").join(" ")} Z`}
              fill={C.redDark}
            />
          </g>
          <path d={`M20 70 ${Array.from({ length: 10 }, () => "q21 22 42 0").join(" ")}`} fill="none" stroke={C.mustard} strokeWidth="3" />
          <text x={MID} y="56" textAnchor="middle" className="font-instrument" fontSize="17" fontWeight="700" fill={C.cream} letterSpacing="3">
            TONIGHT · LIVE
          </text>

          {/* the brands: each tied to the star by a dotted paper string */}
          {TAGS.map((tag) => (
            <path key={tag.y} data-string d={stringPath(tag.y, 1)} fill="none" stroke={C.navyDark} strokeWidth="2" strokeDasharray="1 6" strokeLinecap="round" />
          ))}
          {TAGS.map((tag, i) => (
            <g key={tag.label} data-tag className="cursor-pointer">
              <g transform={`rotate(${tag.rotate} ${TAG_X + 64} ${tag.y})`}>
                <g filter={lift}>
                  <rect x={TAG_X} y={tag.y} width="130" height="86" rx="6" fill={C.cream} />
                </g>
                <circle cx={TAG_X + 10} cy={tag.y + 40} r="4" fill={C.wall} stroke={C.kraft} strokeWidth="1.5" />
                <BrandArt kind={i} x={TAG_X + 22} y={tag.y + 10} />
                <text x={TAG_X + 76} y={tag.y + 76} textAnchor="middle" className="font-typewriter" fontSize="9.5" fontWeight="700" fill={C.ink} letterSpacing="0.8">
                  {tag.label.toUpperCase()}
                </text>
                <g data-stamp style={i < TAGS.length - 1 ? { opacity: 0 } : undefined}>
                  <g transform={`rotate(-14 ${TAG_X + 82} ${tag.y + 36})`}>
                    <rect x={TAG_X + 46} y={tag.y + 22} width="72" height="28" rx="4" fill="#fff8ee" fillOpacity="0.85" stroke={C.red} strokeWidth="3" />
                    <text x={TAG_X + 82} y={tag.y + 42} textAnchor="middle" className="font-instrument" fontSize="17" fontWeight="800" fill={C.red} letterSpacing="1">
                      DEAL!
                    </text>
                  </g>
                </g>
              </g>
              <circle cx={TAG_X + 64} cy={tag.y - 1} r="5" fill={C.red} />
              <circle cx={TAG_X + 63} cy={tag.y - 2} r="1.6" fill="#fff" opacity="0.6" />
            </g>
          ))}
        </g>

        {/* ---------------- front: the contract, the backstage pass, drifting confetti ---------------- */}
        <g data-depth="1">
          <g clipPath={`url(#${id("stage")})`}>
            {PIECES.map((p, i) => (
              <rect key={i} data-piece x={p.x} y={p.y} width={p.w} height={p.h} fill={p.color} transform={`rotate(${p.rot} ${p.x + p.w / 2} ${p.y + p.h / 2})`} />
            ))}
          </g>

          <g data-contract>
            <g transform="rotate(-6 112 306)" filter={lift}>
              <rect x="40" y="248" width="150" height="112" rx="3" fill={C.cream} />
              <rect x="40" y="248" width="150" height="18" rx="3" fill={C.navy} />
              <text x="115" y="261" textAnchor="middle" className="font-typewriter" fontSize="8.5" fontWeight="700" fill={C.cream} letterSpacing="1.2">
                TALENT AGREEMENT
              </text>
              {[0, 1, 2, 3].map((k) => (
                <rect key={k} x="50" y={276 + k * 9} width={k === 3 ? 74 : 128} height="3" rx="1.5" fill={C.creamDark} />
              ))}
              <rect x="50" y="340" width="90" height="1.5" fill={C.navyDark} opacity="0.6" />
              <text x="50" y="352" className="font-typewriter" fontSize="7" fill={C.navyDark} opacity="0.7">
                ARTIST · BRAND
              </text>
              <path
                data-sign
                d="M54 336 c6 -14 12 -16 10 -4 c-2 10 4 8 9 -2 c4 -8 7 -6 6 2 c4 -8 9 -10 11 -2 c3 -6 8 -6 12 -2 q8 4 18 -6"
                fill="none"
                stroke={C.navyDark}
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={1}
                strokeDasharray="1"
              />
              <g data-seal>
                <circle cx="164" cy="338" r="15" fill={C.red} />
                <circle cx="164" cy="338" r="11" fill="none" stroke={C.redDark} strokeWidth="1.5" />
                <polygon points={starPoints(164, 338, 7, 3)} fill={C.cream} />
              </g>
            </g>
          </g>

          {/* the backstage pass on its lanyard */}
          <g data-pass>
            <path d="M520 352 L540 386 L560 352" fill="none" stroke={C.red} strokeWidth="5" strokeLinejoin="round" />
            <g filter={lift}>
              <rect x="500" y="384" width="80" height="100" rx="6" fill={C.cream} />
            </g>
            <rect x="500" y="384" width="80" height="26" rx="6" fill={C.ink} />
            <rect x="500" y="402" width="80" height="8" fill={C.ink} />
            <rect x="530" y="380" width="20" height="8" rx="2" fill={C.grey} />
            <text x="540" y="401" textAnchor="middle" className="font-typewriter" fontSize="9" fontWeight="700" fill={C.mustard} letterSpacing="1.5">
              BACKSTAGE
            </text>
            <polygon points={starPoints(540, 436, 16, 7)} fill={C.mustard} />
            <text x="540" y="470" textAnchor="middle" className="font-instrument" fontSize="11" fontWeight="800" fill={C.red} letterSpacing="1">
              ALL ACCESS
            </text>
          </g>
          <circle cx="540" cy="350" r="5" fill={C.navy} />
        </g>
      </svg>
      <PaperGrain className="opacity-30" />
    </div>
  );
}

/** The little product on a brand tag: a shoebox, a can or a perfume bottle (no real brands). */
function BrandArt({ kind, x, y }: { kind: number; x: number; y: number }) {
  if (kind === 0)
    return (
      <g>
        <polygon points={`${x + 14},${y + 20} ${x + 92},${y + 20} ${x + 98},${y + 52} ${x + 8},${y + 52}`} fill={C.kraft} />
        <rect x={x + 10} y={y + 12} width="86" height="12" rx="2" fill={C.kraftDark} />
        <path d={`M${x + 28} ${y + 42} q20 -14 50 -6`} fill="none" stroke={C.cream} strokeWidth="4" strokeLinecap="round" />
      </g>
    );
  if (kind === 1)
    return (
      <g>
        {[0, 1].map((k) => (
          <g key={k}>
            <rect x={x + 30 + k * 30} y={y + 4} width="26" height="50" rx="5" fill={k ? C.sage : C.red} />
            <ellipse cx={x + 43 + k * 30} cy={y + 6} rx="11" ry="3" fill={C.grey} />
            <path d={`M${x + 30 + k * 30} ${y + 30} q6 -6 13 0 t13 0`} fill="none" stroke={C.cream} strokeWidth="3" />
          </g>
        ))}
      </g>
    );
  return (
    <g>
      <rect x={x + 42} y={y + 2} width="16" height="12" rx="2" fill={C.mustard} />
      <rect x={x + 46} y={y + 12} width="8" height="6" fill={C.grey} />
      <rect x={x + 30} y={y + 18} width="40" height="38" rx="8" fill={C.pink} />
      <rect x={x + 36} y={y + 26} width="12" height="22" rx="4" fill="#fff" opacity="0.45" />
      <rect x={x + 40} y={y + 34} width="20" height="8" rx="1" fill={C.cream} />
    </g>
  );
}

export default ArtistScene;
