"use client";

import { useId, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { afterIntro } from "@/lib/helpers/afterIntro";
import PaperGrain from "@/features/web-design/components/PaperGrain";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Cut-paper colours, from the site's palette. */
const C = {
  wall: "#f2e1c9",
  wallStripe: "#ead5b8",
  desk: "#d9b88d",
  deskEdge: "#c49d6d",
  cream: "#fbf6ec",
  creamDark: "#ece0cb",
  ink: "#2b2f38",
  navy: "#3f5b7f",
  navyDark: "#2e4766",
  red: "#d9483b",
  mustard: "#e8b64a",
  sage: "#9fb59a",
  kraft: "#c99c6b",
  kraftDark: "#a97f52",
  rose: "#e9a99a",
};
/** Process inks, in press order. */
const INKS = [
  { key: "k", color: "#2a2a2a", off: { x: -7, y: 4 } },
  { key: "c", color: "#2f9fd0", off: { x: 8, y: -5 } },
  { key: "m", color: "#d6337f", off: { x: -6, y: -6 } },
  { key: "y", color: "#f2c230", off: { x: 7, y: 6 } },
] as const;

/** A column of body copy: deterministic line widths so server and browser draw the same page. */
const lines = (x: number, y: number, w: number, count: number, gap = 8.5) =>
  Array.from({ length: count }, (_, i) => ({ x, y: y + i * gap, w: i % 7 === 6 ? w * 0.45 : w - ((i * 37) % 5) * 5 }));

/** Paper planes that launch from the paper: where each starts, and where it glides to. */
const PLANES = [
  { x: 506, y: 236, to: { x: 150, y: -260 }, rot: -24 },
  { x: 500, y: 60, to: { x: 140, y: -120 }, rot: -14 },
  { x: 118, y: 250, to: { x: -170, y: -230 }, rot: -12, flip: true },
];

/**
 * Floor 01 · The print desk, cut from paper and drawn in code (no people):
 * a broadsheet pops open on the desk, its centre ad prints itself ink by ink
 * (black, cyan, magenta, yellow, each sliding in off-register and snapping
 * true), and an APPROVED stamp thumps down on it. Around it: a fanned
 * magazine, a pinned flyer and a little billboard whose poster changes.
 * Copies fold into paper planes and glide off.
 *
 * Hover the ad to run it through the press again, hover the stamp to stamp it
 * again. Layers drift with the pointer. Reduced motion: the finished page.
 */
function PrintScene({ alt }: { alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const lift = `url(#${uid}-lift)`;
  const liftSm = `url(#${uid}-liftsm)`;

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const mm = gsap.matchMedia();
      mm.add({ motion: "(prefers-reduced-motion: no-preference)", fine: "(hover: hover) and (pointer: fine)" }, (self) => {
        const { motion, fine } = self.conditions as { motion: boolean; fine: boolean };
        if (!motion) return;
        const q = (sel: string) => Array.from(root.querySelectorAll<SVGGElement>(sel));
        const one = (sel: string) => q(sel)[0] as SVGGElement | undefined;
        const paper = one("[data-paper]");
        const textLines = q("[data-line]") as SVGElement[];
        const masthead = one("[data-masthead]");
        const inks = INKS.map((ink) => one(`[data-ink="${ink.key}"]`)).filter((el): el is SVGGElement => !!el);
        const sweep = one("[data-sweep]");
        const ad = one("[data-ad]");
        const stamp = one("[data-stamp]");
        const mark = one("[data-mark]");
        const props = q("[data-prop]") as SVGGElement[];
        const flyer = one("[data-flyer]");
        const posters = q("[data-poster]") as SVGGElement[];
        const swatches = q("[data-swatch]") as SVGElement[];
        const planes = q("[data-plane]") as SVGGElement[];
        const layers = q("[data-depth]") as SVGGElement[];
        const REST = { x: 104, y: 6, rotation: 10 };

        /* ---------------- hidden until the entrance ---------------- */
        gsap.set(paper ?? [], { scaleX: 0.04, scaleY: 0.9, svgOrigin: "310 245", autoAlpha: 0 });
        gsap.set(textLines, { scaleX: 0, transformOrigin: "0% 50%" });
        gsap.set(masthead ?? [], { autoAlpha: 0, y: -8 });
        gsap.set(inks, { autoAlpha: 0 });
        gsap.set(mark ?? [], { autoAlpha: 0 });
        gsap.set(stamp ?? [], { ...REST, autoAlpha: 0, y: -60 });
        gsap.set(props, { autoAlpha: 0, y: 26, scale: 0.85, transformOrigin: "50% 100%" });
        gsap.set(planes, { autoAlpha: 0 });
        gsap.set(posters.slice(1), { autoAlpha: 0 });

        /** Runs the ad through the press: the inks lift off, then land one by one, off-register, and snap true. */
        const printAd = () => {
          const tl = gsap.timeline({ defaults: { immediateRender: false } });
          tl.to(inks, { autoAlpha: 0, duration: 0.2 });
          if (sweep) tl.fromTo(sweep, { x: -40, autoAlpha: 0.9 }, { x: 190, duration: 1.3, ease: "power1.inOut" }, 0.1).to(sweep, { autoAlpha: 0, duration: 0.2 });
          inks.forEach((ink, i) => {
            const at = 0.25 + i * 0.3;
            tl.fromTo(ink, { autoAlpha: 0, x: INKS[i].off.x * 2, y: INKS[i].off.y * 2 }, { autoAlpha: 1, x: INKS[i].off.x, y: INKS[i].off.y, duration: 0.22, ease: "power2.out" }, at);
            if (swatches[i]) tl.fromTo(swatches[i], { scale: 1.6, transformOrigin: "50% 50%" }, { scale: 1, duration: 0.3, ease: "back.out(3)" }, at);
          });
          tl.to(inks, { x: 0, y: 0, duration: 0.28, ease: "back.out(3)", stagger: 0.05 }, 0.25 + inks.length * 0.3);
          return tl;
        };

        /** The stamp swings over the ad, thumps down, leaves APPROVED and goes back to its spot. */
        const stampIt = () => {
          const tl = gsap.timeline({ defaults: { immediateRender: false } });
          if (!stamp) return tl;
          tl.to(stamp, { x: 0, y: -46, rotation: -4, duration: 0.42, ease: "power2.inOut" });
          tl.to(stamp, { y: 0, rotation: 0, duration: 0.12, ease: "power4.in" });
          tl.to(stamp, { scaleY: 0.9, svgOrigin: "330 312", duration: 0.06, yoyo: true, repeat: 1 });
          if (mark) tl.fromTo(mark, { autoAlpha: 0, scale: 1.3, svgOrigin: "330 305" }, { autoAlpha: 0.9, scale: 1, duration: 0.12 }, "<");
          if (ad) tl.fromTo(ad, { y: 0 }, { y: 2, duration: 0.06, yoyo: true, repeat: 1 }, "<");
          tl.to(stamp, { ...REST, duration: 0.5, ease: "power2.out" }, "+=0.12");
          return tl;
        };

        /** A copy lifts off the page, folds into a plane and glides away. */
        const fly = (plane: SVGGElement, i: number) => {
          const p = PLANES[i];
          const tl = gsap.timeline({ defaults: { immediateRender: false } });
          tl.set(plane, { autoAlpha: 1, x: 0, y: 0, rotation: 0, scale: 0.2, svgOrigin: `${p.x} ${p.y}` });
          tl.to(plane, { scale: 1, duration: 0.35, ease: "back.out(2.2)" });
          tl.to(plane, { x: p.to.x * 0.45, y: p.to.y * 0.35, rotation: p.rot * 0.4, duration: 1.2, ease: "sine.in" });
          tl.to(plane, { x: p.to.x, y: p.to.y, rotation: p.rot, autoAlpha: 0, duration: 1.3, ease: "sine.out" });
          return tl;
        };

        /* ---------------- the idle loop, and what pauses it ---------------- */
        const loops: gsap.core.Animation[] = [];
        let inView = true;
        const setRunning = () => loops.forEach((loop) => (inView && !document.hidden ? loop.resume() : loop.pause()));
        const onVisibility = () => setRunning();
        document.addEventListener("visibilitychange", onVisibility);
        ScrollTrigger.create({ trigger: root, start: "top bottom", end: "bottom top", onToggle: (st) => ((inView = st.isActive), setRunning()) });

        const startIdle = () => {
          const idle = gsap.timeline({ repeat: -1, repeatDelay: 1 });
          planes.forEach((plane, i) => idle.add(fly(plane, i), 0.6 + i * 2.4));
          idle.add(printAd(), 3.4);
          idle.add(stampIt(), 5.6);
          if (posters.length > 1) {
            idle.to(posters[0], { autoAlpha: 0, duration: 0.4 }, 4.2).to(posters[1], { autoAlpha: 1, duration: 0.4 }, 4.3);
            idle.to(posters[1], { autoAlpha: 0, duration: 0.4 }, 8.4).to(posters[0], { autoAlpha: 1, duration: 0.4 }, 8.5);
          }
          idle.set({}, {}, 9.5);
          loops.push(idle);
          if (flyer) loops.push(gsap.to(flyer, { rotation: 2.5, svgOrigin: "555 40", duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: -1 }));
          setRunning();
        };

        /* ---------------- the entrance, after the welcome screen ---------------- */
        const stopIntro = afterIntro(() =>
          self.add(() => {
            const tl = gsap.timeline({ delay: 0.2, onComplete: startIdle });
            tl.to(props, { autoAlpha: 1, y: 0, scale: 1, duration: 0.6, ease: "back.out(1.8)", stagger: 0.12 }, 0);
            if (paper) tl.to(paper, { autoAlpha: 1, scaleX: 1, scaleY: 1, duration: 0.8, ease: "back.out(1.3)" }, 0.15);
            if (masthead) tl.to(masthead, { autoAlpha: 1, y: 0, duration: 0.4 }, 0.7);
            tl.to(textLines, { scaleX: 1, duration: 0.3, ease: "power2.out", stagger: { each: 0.006, from: "start" } }, 0.75);
            tl.add(printAd(), 1.1);
            if (stamp) tl.to(stamp, { autoAlpha: 1, y: REST.y, duration: 0.5, ease: "bounce.out" }, 1.4);
            tl.add(stampIt(), 2.9);
          }),
        );

        /* ---------------- hover, and the pointer's parallax ---------------- */
        let busy = false;
        const once = (run: () => gsap.core.Timeline) => () => {
          if (busy) return;
          busy = true;
          run().eventCallback("onComplete", () => void (busy = false));
        };
        const onAd = once(printAd);
        const onStamp = once(stampIt);
        ad?.addEventListener("pointerenter", onAd);
        stamp?.addEventListener("pointerenter", onStamp);

        const movers = layers.map((layer) => ({
          depth: Number(layer.dataset.depth),
          x: gsap.quickTo(layer, "x", { duration: 0.8, ease: "power3.out" }),
          y: gsap.quickTo(layer, "y", { duration: 0.8, ease: "power3.out" }),
        }));
        const onMove = (e: PointerEvent) => {
          const r = root.getBoundingClientRect();
          const nx = (e.clientX - r.left) / r.width - 0.5;
          const ny = (e.clientY - r.top) / r.height - 0.5;
          movers.forEach((m) => (m.x(nx * m.depth * 14), m.y(ny * m.depth * 10)));
        };
        const onLeave = () => movers.forEach((m) => (m.x(0), m.y(0)));
        if (fine) {
          root.addEventListener("pointermove", onMove);
          root.addEventListener("pointerleave", onLeave);
        }

        return () => {
          stopIntro();
          document.removeEventListener("visibilitychange", onVisibility);
          ad?.removeEventListener("pointerenter", onAd);
          stamp?.removeEventListener("pointerenter", onStamp);
          root.removeEventListener("pointermove", onMove);
          root.removeEventListener("pointerleave", onLeave);
          gsap.killTweensOf([...inks, sweep, stamp, mark, ad, ...swatches].filter(Boolean));
        };
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref} role="img" aria-label={alt} className="absolute inset-0 overflow-hidden bg-[#f2e1c9]">
      <svg viewBox="0 0 620 500" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
        <defs>
          <filter id={`${uid}-lift`} x="-10%" y="-10%" width="125%" height="130%">
            <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#5b4630" floodOpacity="0.28" />
          </filter>
          <filter id={`${uid}-liftsm`} x="-20%" y="-20%" width="140%" height="150%">
            <feDropShadow dx="0" dy="2.5" stdDeviation="2" floodColor="#5b4630" floodOpacity="0.3" />
          </filter>
          <linearGradient id={`${uid}-fold`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#000" stopOpacity="0" />
            <stop offset="0.5" stopColor="#5b4630" stopOpacity="0.16" />
            <stop offset="1" stopColor="#000" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${uid}-sweep`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0.85" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <clipPath id={`${uid}-adclip`}>
            <rect x="226" y="140" width="168" height="190" />
          </clipPath>
        </defs>

        {/* ---------------- the wall and the desk ---------------- */}
        <g data-depth="0.3">
          <rect x="-20" y="-20" width="660" height="540" fill={C.wall} />
          {Array.from({ length: 9 }, (_, i) => (
            <rect key={i} x={-10 + i * 80} y="-20" width="2" height="420" fill={C.wallStripe} />
          ))}
          <rect x="-20" y="392" width="660" height="140" fill={C.desk} />
          <rect x="-20" y="392" width="660" height="5" fill={C.deskEdge} />
          {/* a CMYK cutting-mat corner and crop marks on the desk */}
          <g stroke={C.kraftDark} strokeWidth="1" opacity="0.5">
            {Array.from({ length: 8 }, (_, i) => (
              <line key={i} x1={300 + i * 40} y1="400" x2={300 + i * 40} y2="520" />
            ))}
          </g>
        </g>

        {/* ---------------- behind the paper: the fanned magazine ---------------- */}
        <g data-depth="0.7">
          <g data-prop>
            {[
              { r: -16, fill: C.sage, title: "LIVING" },
              { r: -7, fill: C.rose, title: "TRENDS" },
              { r: 2, fill: C.navy, title: "GLOSS" },
            ].map((cover, i) => (
              <g key={cover.title} transform={`rotate(${cover.r} 40 215)`} filter={liftSm}>
                <rect x="26" y="40" width="112" height="160" rx="3" fill={cover.fill} />
                <text x="82" y="68" textAnchor="middle" className="font-typewriter" fontSize="15" fontWeight="700" fill={C.cream} letterSpacing="2">
                  {cover.title}
                </text>
                {i === 2 && (
                  <>
                    <circle cx="82" cy="122" r="30" fill={C.mustard} />
                    <rect x="52" y="160" width="60" height="4" rx="2" fill={C.cream} opacity="0.85" />
                    <rect x="60" y="170" width="44" height="3" rx="1.5" fill={C.cream} opacity="0.6" />
                    <text x="124" y="190" textAnchor="end" className="font-typewriter" fontSize="8" fill={C.cream}>
                      №07
                    </text>
                  </>
                )}
              </g>
            ))}
          </g>
        </g>

        {/* ---------------- the broadsheet ---------------- */}
        <g data-depth="1">
          <g transform="rotate(-1.5 310 245)">
            <g data-paper>
              <g filter={lift}>
                <rect x="118" y="52" width="384" height="380" rx="2" fill={C.cream} />
              </g>
              <rect x="296" y="52" width="28" height="380" fill={`url(#${uid}-fold)`} />

              {/* crop marks */}
              <g stroke={C.ink} strokeWidth="1" opacity="0.55">
                <path d="M110 52 H100 M118 44 V34" />
                <path d="M510 52 H520 M502 44 V34" />
                <path d="M110 432 H100 M118 440 V450" />
                <path d="M510 432 H520 M502 440 V450" />
              </g>

              {/* masthead */}
              <g data-masthead>
                <text x="310" y="92" textAnchor="middle" fontFamily="Georgia, 'Times New Roman', serif" fontSize="31" fontWeight="700" fill={C.ink}>
                  The Morning Paper
                </text>
                <rect x="134" y="102" width="352" height="2" fill={C.ink} />
                <rect x="134" y="106" width="352" height="0.8" fill={C.ink} />
                <text x="134" y="118" className="font-typewriter" fontSize="7.5" fontWeight="700" fill={C.ink} letterSpacing="1">
                  NOIDA · EARLY EDITION
                </text>
                <text x="486" y="118" textAnchor="end" className="font-typewriter" fontSize="7.5" fontWeight="700" fill={C.red} letterSpacing="1">
                  FLOOR 01 · PRINT
                </text>
              </g>

              {/* left column: a headline, a photo and copy */}
              <rect data-line x="134" y="130" width="80" height="6" fill={C.ink} />
              <rect data-line x="134" y="140" width="62" height="6" fill={C.ink} />
              <rect data-line x="134" y="152" width="80" height="46" fill={C.sage} opacity="0.8" />
              {lines(134, 206, 80, 22).map((l, i) => (
                <rect key={`l${i}`} data-line x={l.x} y={l.y} width={l.w} height="3" rx="1" fill={C.ink} opacity="0.42" />
              ))}

              {/* right column */}
              <rect data-line x="406" y="130" width="80" height="6" fill={C.ink} />
              <rect data-line x="406" y="140" width="56" height="6" fill={C.ink} />
              {lines(406, 154, 80, 13).map((l, i) => (
                <rect key={`r${i}`} data-line x={l.x} y={l.y} width={l.w} height="3" rx="1" fill={C.ink} opacity="0.42" />
              ))}
              <rect data-line x="406" y="268" width="80" height="2" fill={C.ink} />
              {lines(406, 278, 80, 16).map((l, i) => (
                <rect key={`s${i}`} data-line x={l.x} y={l.y} width={l.w} height="3" rx="1" fill={C.ink} opacity="0.42" />
              ))}

              {/* under the ad */}
              {lines(226, 346, 168, 7).map((l, i) => (
                <rect key={`b${i}`} data-line x={l.x} y={l.y} width={l.w} height="3" rx="1" fill={C.ink} opacity="0.42" />
              ))}

              {/* the CMYK colour bar */}
              <g>
                {INKS.map((ink, i) => (
                  <rect key={ink.key} data-swatch x={134 + i * 14} y="414" width="11" height="9" fill={ink.color} />
                ))}
                {[0.75, 0.5, 0.25].map((o, i) => (
                  <rect key={o} x={192 + i * 14} y="414" width="11" height="9" fill={C.ink} opacity={o} />
                ))}
                <text x="486" y="422" textAnchor="end" className="font-typewriter" fontSize="7" fill={C.ink} opacity="0.6" letterSpacing="1">
                  K · C · M · Y
                </text>
              </g>

              {/* the ad, printed ink by ink */}
              <g data-ad style={{ cursor: "pointer" }}>
                <rect x="222" y="136" width="176" height="198" fill="#f8f3e8" stroke={C.ink} strokeWidth="1.2" />
                <g clipPath={`url(#${uid}-adclip)`}>
                  <g data-ink="c" style={{ mixBlendMode: "multiply" }} fill={INKS[1].color}>
                    <rect x="226" y="140" width="168" height="112" opacity="0.55" />
                    <circle cx="362" cy="174" r="22" />
                    <path d="M226 236 l34 -30 l26 20 l34 -32 l40 34 v24 h-134 z" opacity="0.6" />
                  </g>
                  <g data-ink="m" style={{ mixBlendMode: "multiply" }} fill={INKS[2].color}>
                    <path d="M250 248 v-22 q0 -8 8 -8 h82 q8 0 8 8 v22 z" />
                    <rect x="242" y="230" width="14" height="20" rx="4" />
                    <rect x="342" y="230" width="14" height="20" rx="4" />
                    <text x="310" y="288" textAnchor="middle" fontFamily="'Arial Black', Arial, sans-serif" fontSize="20" fontWeight="900" textLength="150" lengthAdjust="spacingAndGlyphs">
                      FESTIVE SALE
                    </text>
                  </g>
                  <g data-ink="y" style={{ mixBlendMode: "multiply" }} fill={INKS[3].color}>
                    <circle cx="258" cy="168" r="14" />
                    <circle cx="362" cy="174" r="22" />
                    <text x="310" y="288" textAnchor="middle" fontFamily="'Arial Black', Arial, sans-serif" fontSize="20" fontWeight="900" textLength="150" lengthAdjust="spacingAndGlyphs">
                      FESTIVE SALE
                    </text>
                    <rect x="226" y="300" width="168" height="10" opacity="0.8" />
                  </g>
                  <g data-ink="k" fill={INKS[0].color}>
                    <text x="362" y="174" textAnchor="middle" fontFamily="Arial, sans-serif" fontSize="13" fontWeight="800">
                      40%
                    </text>
                    <text x="362" y="185" textAnchor="middle" fontFamily="Arial, sans-serif" fontSize="7" fontWeight="700">
                      OFF
                    </text>
                    <text x="310" y="324" textAnchor="middle" fontFamily="Arial, sans-serif" fontSize="8">
                      MG Road showroom · 10 am – 9 pm
                    </text>
                  </g>
                </g>
                <rect data-sweep x="190" y="136" width="40" height="198" fill={`url(#${uid}-sweep)`} opacity="0" />
                {/* APPROVED */}
                <g transform="rotate(-12 330 305)">
                  <g data-mark>
                    <rect x="282" y="291" width="96" height="28" rx="4" fill="none" stroke={C.red} strokeWidth="3" />
                    <text x="330" y="310" textAnchor="middle" className="font-typewriter" fontSize="14" fontWeight="700" fill={C.red} letterSpacing="1.5">
                      APPROVED
                    </text>
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>

        {/* ---------------- in front: the stamp, the flyer, the billboard ---------------- */}
        <g data-depth="1.6">
          <g data-prop>
            <g data-flyer>
              <g transform="rotate(6 555 110)" filter={liftSm}>
                <rect x="508" y="40" width="96" height="138" rx="2" fill={C.mustard} />
                <circle cx="556" cy="96" r="30" fill={C.cream} />
                <text x="556" y="92" textAnchor="middle" className="font-typewriter" fontSize="10" fontWeight="700" fill={C.red}>
                  GRAND
                </text>
                <text x="556" y="105" textAnchor="middle" className="font-typewriter" fontSize="10" fontWeight="700" fill={C.red}>
                  OPENING
                </text>
                <rect x="522" y="140" width="68" height="4" rx="2" fill={C.ink} opacity="0.7" />
                <rect x="530" y="150" width="52" height="3" rx="1.5" fill={C.ink} opacity="0.45" />
                <rect x="536" y="160" width="40" height="3" rx="1.5" fill={C.ink} opacity="0.45" />
              </g>
              <circle cx="555" cy="45" r="5.5" fill={C.red} />
              <circle cx="553.5" cy="43.5" r="1.8" fill="#fff" opacity="0.6" />
            </g>
          </g>

          <g data-prop>
            <g filter={liftSm}>
              <rect x="526" y="366" width="5" height="52" fill={C.kraftDark} />
              <rect x="580" y="366" width="5" height="52" fill={C.kraftDark} />
              <rect x="500" y="290" width="112" height="80" rx="3" fill={C.navyDark} />
            </g>
            <g data-poster>
              <rect x="505" y="295" width="102" height="70" fill={C.red} />
              <text x="556" y="324" textAnchor="middle" fontFamily="'Arial Black', Arial, sans-serif" fontSize="14" fontWeight="900" fill={C.cream}>
                SALE
              </text>
              <rect x="520" y="334" width="72" height="4" rx="2" fill={C.cream} opacity="0.8" />
              <rect x="530" y="344" width="52" height="3" rx="1.5" fill={C.cream} opacity="0.6" />
            </g>
            <g data-poster>
              <rect x="505" y="295" width="102" height="70" fill={C.sage} />
              <circle cx="530" cy="330" r="15" fill={C.mustard} />
              <text x="580" y="326" textAnchor="middle" className="font-typewriter" fontSize="10" fontWeight="700" fill={C.ink}>
                NEW
              </text>
              <text x="580" y="339" textAnchor="middle" className="font-typewriter" fontSize="10" fontWeight="700" fill={C.ink}>
                LAUNCH
              </text>
            </g>
            <rect x="500" y="285" width="112" height="6" rx="2" fill={C.mustard} />
          </g>

          {/* the rubber stamp, parked on the page (no hand: it stamps by itself) */}
          <g transform="rotate(-1.5 310 245)">
            <g data-stamp style={{ cursor: "pointer" }} filter={lift}>
              <rect x="300" y="291" width="60" height="18" rx="3" fill={C.kraftDark} />
              <rect x="302" y="307" width="56" height="5" rx="1.5" fill={C.red} />
              <rect x="320" y="257" width="20" height="36" rx="4" fill={C.kraft} />
              <ellipse cx="330" cy="253" rx="18" ry="12" fill={C.red} />
              <ellipse cx="325" cy="249" rx="6" ry="3.5" fill="#fff" opacity="0.35" />
            </g>
          </g>
        </g>

        {/* ---------------- copies that fold into planes ---------------- */}
        <g data-depth="2.2">
          {PLANES.map((p, i) => (
            <g key={i} data-plane>
              <g filter={liftSm} transform={p.flip ? `scale(-1 1) translate(${-2 * p.x} 0)` : undefined}>
                <path d={`M${p.x - 18} ${p.y + 4} L${p.x + 20} ${p.y - 6} L${p.x - 6} ${p.y + 12} Z`} fill={C.cream} />
                <path d={`M${p.x - 6} ${p.y + 12} L${p.x + 20} ${p.y - 6} L${p.x - 2} ${p.y + 6} Z`} fill={C.creamDark} />
              </g>
            </g>
          ))}
        </g>
      </svg>
      <PaperGrain className="opacity-30" />
    </div>
  );
}

export default PrintScene;
