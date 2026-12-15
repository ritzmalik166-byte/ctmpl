"use client";

import { useId, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { HANDWRITING } from "@/components/website/shared/handwriting";
import { webDesignHero } from "../constants/webDesign.constants";
import PaperGrain from "./PaperGrain";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** The scene is drawn on a 620 × 500 stage. */
const STAGE = { w: 620, h: 500 };

/** Cut-paper colours from the site's palette. */
const C = {
  wall: "#ebe2cf",
  stripe: "#e2d6bf",
  cream: "#fbf6ec",
  creamDark: "#eee3cf",
  wire: "#b9ad98",
  navy: "#3f5b7f",
  navyDark: "#2e4766",
  ink: "#2b2f38",
  red: "#d9483b",
  mustard: "#e8b64a",
  sage: "#9fb59a",
  sageDark: "#7f9a7a",
  kraft: "#c99c6b",
  pink: "#f2b8b0",
  green: "#3e805f",
};

/** The sitemap on the wall: sticky notes, Home on top. */
const SITEMAP = [
  { label: "Home", x: 160, y: 26, fill: "#fbe7a1", rot: -2 },
  { label: "About", x: 82, y: 82, fill: "#f7cfc0", rot: 2.5 },
  { label: "Work", x: 160, y: 86, fill: "#cfe3c6", rot: -1.5 },
  { label: "Contact", x: 238, y: 82, fill: "#cfdff0", rot: 2 },
];
/** Code lines on the code card: [indent, widths, colours]. */
const CODE = [
  { indent: 0, parts: [[34, C.pink], [52, C.cream]] },
  { indent: 12, parts: [[28, C.mustard], [64, C.sage]] },
  { indent: 12, parts: [[40, C.pink], [30, C.cream], [24, C.mustard]] },
  { indent: 24, parts: [[58, C.sage], [36, C.cream]] },
  { indent: 12, parts: [[30, C.mustard], [46, C.pink]] },
  { indent: 0, parts: [[38, C.pink]] },
] as const;

/** The page's blocks on the big screen and on the phone: a wireframe outline under each, colour on top. */
const DESK_BLOCKS = [
  { x: 162, y: 196, w: 170, h: 96 }, // hero
  { x: 340, y: 196, w: 98, h: 96 }, // picture
  { x: 162, y: 302, w: 86, h: 86 },
  { x: 257, y: 302, w: 86, h: 86 },
  { x: 352, y: 302, w: 86, h: 86 },
];
const PHONE_BLOCKS = [
  { x: 478, y: 218, w: 84, h: 66 },
  { x: 478, y: 290, w: 84, h: 44 },
  { x: 478, y: 340, w: 84, h: 22 },
  { x: 478, y: 366, w: 84, h: 22 },
];
/** Where the cursor clicks: the hero's button. */
const CTA = { x: 206, y: 276 };

/**
 * The hero's web desk, cut from paper (no people): a sitemap of sticky notes
 * on the wall, a code card typing its markup, a speed gauge, and in the
 * middle a browser window and a phone showing the same website. The site
 * builds itself from wireframe to colour, block by block on both screens at
 * once, a cursor clicks its button, then it goes back to the wireframe and
 * builds again; the code types, the gauge swings to 100.
 *
 * Hover the browser to build it again, the phone to give it a nudge, the
 * gauge to test the speed again, the code card to type it again. The layers
 * shift with the pointer (mouse only). The loops pause off screen and in a
 * hidden tab; with reduced motion the scene is simply there, finished.
 */
function HeroDesk() {
  const ref = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const lift = `url(#${uid}-lift)`;
  const { stickyNote, screen, alt } = webDesignHero;

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const q = (sel: string) => Array.from(root.querySelectorAll<SVGElement>(sel));
      const one = <T extends Element = SVGElement>(sel: string) => (root.querySelector(sel) as T | null) ?? undefined;
      const pops = q("[data-pop]");
      const fills = q("[data-fill]");
      const mfills = q("[data-mfill]");
      const code = q("[data-code]");
      const caret = one("[data-caret]");
      const needle = one("[data-needle]");
      const arc = one("[data-arc]");
      const score = one<SVGTextElement>("[data-score]");
      const cursor = one("[data-cursor]");
      const cta = one("[data-cta]");
      const ripple = one("[data-ripple]");
      const browser = one("[data-browser]");
      const phone = one("[data-phone]");
      const gauge = one("[data-gauge]");
      const codeCard = one("[data-code-card]");
      const notes = q("[data-note]");
      const steam = q("[data-steam]");
      const sticky = one("[data-sticky]");

      /* ---------------- hidden until the entrance ---------------- */
      gsap.set(pops, { autoAlpha: 0, y: 26, scale: 0.86, transformOrigin: "50% 100%" });
      gsap.set([...fills, ...mfills], { autoAlpha: 0, scale: 0.9, transformOrigin: "50% 50%" });
      gsap.set(code, { scaleX: 0, transformOrigin: "0% 50%" });
      gsap.set(needle ?? [], { rotation: -166, svgOrigin: "82 252" });
      gsap.set(arc ?? [], { strokeDashoffset: 1 });
      gsap.set([cursor, ripple].filter(Boolean), { autoAlpha: 0 });
      gsap.set(sticky ?? [], { autoAlpha: 0, y: -20, rotation: -14 });

      const loops: gsap.core.Animation[] = [];
      const offs: (() => void)[] = [];

      /** The site builds: wireframe → colour, block by block, on both screens. */
      const build = () =>
        gsap
          .timeline()
          .to(fills, { autoAlpha: 1, scale: 1, duration: 0.45, ease: "back.out(2)", stagger: 0.22 })
          .to(mfills, { autoAlpha: 1, scale: 1, duration: 0.45, ease: "back.out(2)", stagger: 0.27 }, 0.12);
      /** The site goes back to its wireframe. */
      const unbuild = () => gsap.to([...fills, ...mfills], { autoAlpha: 0, scale: 0.94, duration: 0.35, stagger: 0.04, ease: "power1.in" });
      /** The code card types its lines. */
      const type = () =>
        gsap
          .timeline()
          .set(code, { scaleX: 0 })
          .to(code, { scaleX: 1, duration: 0.22, ease: "steps(6)", stagger: 0.14 });
      /** The gauge swings to 100. */
      const test = () => {
        const n = { v: 0 };
        return gsap
          .timeline()
          .fromTo(needle ?? [], { rotation: -166 }, { rotation: 6, duration: 1.1, ease: "power3.inOut", svgOrigin: "82 252" })
          .fromTo(arc ?? [], { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.1, ease: "power3.inOut" }, 0)
          .fromTo(n, { v: 0 }, { v: 100, duration: 1.1, ease: "power3.inOut", onUpdate: () => void (score && (score.textContent = String(Math.round(n.v)))) }, 0)
          .to(needle ?? [], { rotation: 0, duration: 0.5, ease: "elastic.out(1.4, 0.3)" });
      };
      /** The cursor glides to the button and clicks it. */
      const click = () =>
        gsap
          .timeline()
          .fromTo(cursor ?? [], { autoAlpha: 0, x: 120, y: 60 }, { autoAlpha: 1, x: 0, y: 0, duration: 0.9, ease: "power2.inOut" })
          .to(cta ?? [], { scale: 0.9, duration: 0.1, yoyo: true, repeat: 1, transformOrigin: "50% 50%" })
          .fromTo(ripple ?? [], { autoAlpha: 0.9, scale: 0.3, transformOrigin: "50% 50%" }, { autoAlpha: 0, scale: 2.2, duration: 0.6, ease: "power2.out" }, "<")
          .to(cursor ?? [], { autoAlpha: 0, x: 40, y: 40, duration: 0.5, ease: "power1.in" }, "+=0.5");

      const start = contextSafe(() => {
        /* ---------------- entrance: pieces pop up like a pop-up book ---------------- */
        gsap
          .timeline({ delay: 0.15 })
          .to(pops, { autoAlpha: 1, y: 0, scale: 1, duration: 0.75, ease: "back.out(1.7)", stagger: 0.09, clearProps: "transform" })
          .to(sticky ?? [], { autoAlpha: 1, y: 0, rotation: -6, duration: 0.6, ease: "back.out(2)" }, ">-0.3")
          .add(type(), 0.7)
          .add(test(), 0.9)
          .add(build(), 1.1)
          .call(() => startLoops(), [], ">");
      });

      const startLoops = contextSafe(() => {
        /* the site: click, back to wireframe, build again */
        const site = gsap.timeline({ repeat: -1, repeatDelay: 0.6 });
        site.add(click(), 0.4).add(unbuild(), "+=1.6").add(build(), "+=0.5");
        loops.push(site);

        /* the code retypes and the gauge re-tests now and then */
        const checks = gsap.timeline({ repeat: -1, repeatDelay: 3.5, delay: 2 });
        checks.add(type()).add(test(), "-=0.4");
        loops.push(checks);
        if (caret) loops.push(gsap.to(caret, { autoAlpha: 0, duration: 0.5, repeat: -1, yoyo: true, ease: "steps(1)" }));

        /* coffee steam, the sitemap sways, the sticky note flutters */
        steam.forEach((s, i) => loops.push(gsap.fromTo(s, { y: 0, autoAlpha: 0.8 }, { y: -16, autoAlpha: 0, duration: 2.2, ease: "sine.out", repeat: -1, delay: i * 0.7 })));
        notes.forEach((note, i) => loops.push(gsap.to(note, { rotation: i % 2 ? 1.4 : -1.4, duration: 2 + i * 0.3, ease: "sine.inOut", yoyo: true, repeat: -1, transformOrigin: "50% 0%" })));
        if (sticky) loops.push(gsap.to(sticky, { rotation: -3, duration: 1.8, ease: "sine.inOut", yoyo: true, repeat: -1 }));

        /* pause off screen and in a hidden tab */
        let onScreen = true;
        const sync = () => loops.forEach((l) => (onScreen && !document.hidden ? l.resume() : l.pause()));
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
        let busy = false;
        on(browser, "pointerenter", () => {
          if (busy) return;
          busy = true;
          site.pause();
          gsap
            .timeline({ onComplete: () => ((busy = false), onScreen && !document.hidden && site.resume()) })
            .add(unbuild())
            .add(build(), "+=0.15");
        });
        on(phone, "pointerenter", () => {
          if (phone) gsap.fromTo(phone, { rotation: 0 }, { keyframes: { rotation: [0, -5, 4, -2, 0] }, duration: 0.7, ease: "power1.inOut", svgOrigin: "520 300" });
        });
        on(gauge, "pointerenter", () => {
          if (!gsap.isTweening(needle ?? {})) test();
        });
        on(codeCard, "pointerenter", () => {
          if (!gsap.isTweening(code[code.length - 1] ?? {})) type();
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

  const wire = (b: { x: number; y: number; w: number; h: number }, key: string | number) => (
    <rect key={key} x={b.x} y={b.y} width={b.w} height={b.h} rx="5" fill="none" stroke={C.wire} strokeWidth="1.5" strokeDasharray="5 4" />
  );

  return (
    <div ref={ref} role="img" aria-label={alt} className="relative w-full overflow-hidden" style={{ aspectRatio: `${STAGE.w} / ${STAGE.h}` }}>
      <svg aria-hidden="true" className="absolute inset-0 size-full" viewBox={`0 0 ${STAGE.w} ${STAGE.h}`}>
        <defs>
          <filter id={`${uid}-lift`} x="-15%" y="-15%" width="130%" height="140%">
            <feDropShadow dx="0" dy="4" stdDeviation="3.2" floodColor="#3d2914" floodOpacity="0.24" />
          </filter>
        </defs>

        {/* ---------------- the wall, its paper stripes and the desk ---------------- */}
        <g data-depth="0.12">
          <rect x="-20" y="-20" width="660" height="540" fill={C.wall} />
          {Array.from({ length: 11 }, (_, i) => (
            <rect key={i} x={i * 62 - 20} y="-20" width="31" height="460" fill={C.stripe} opacity="0.55" />
          ))}
          <circle cx="560" cy="470" r="150" fill="#e4d4b8" opacity="0.6" />
        </g>
        <g data-depth="0.22">
          <rect x="-20" y="418" width="660" height="100" fill="#cfb089" />
          <rect x="-20" y="414" width="660" height="7" fill="#b8956a" />
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={i * 140 - 30} y="438" width="120" height="4" fill="#c2a079" opacity="0.7" />
          ))}
        </g>

        {/* ---------------- the sitemap ---------------- */}
        <g data-depth="0.35">
          <path d="M193 66 L115 84 M193 66 L193 88 M193 66 L271 84" stroke="#8a6b4b" strokeWidth="1.4" strokeDasharray="3 3" fill="none" />
          {SITEMAP.map((n) => (
            <g key={n.label} data-pop>
              <g data-note>
                <g transform={`rotate(${n.rot} ${n.x + 33} ${n.y + 20})`}>
                  <g filter={lift}>
                    <rect x={n.x} y={n.y} width="66" height="40" rx="2" fill={n.fill} />
                  </g>
                  <text x={n.x + 33} y={n.y + 26} textAnchor="middle" style={{ fontFamily: "var(--font-instrument)" }} fontSize="16" fontWeight="700" fill={C.navyDark}>
                    {n.label}
                  </text>
                </g>
                <circle cx={n.x + 33} cy={n.y + 3} r="4" fill={C.red} />
              </g>
            </g>
          ))}
        </g>

        {/* ---------------- the code card ---------------- */}
        <g data-depth="0.5">
          <g data-pop>
            <g data-code-card>
              <g filter={lift}>
                <rect x="384" y="30" width="206" height="132" rx="10" fill={C.navyDark} />
              </g>
              <path d="M384 40 Q384 30 394 30 H470 V50 H384 Z" fill={C.navy} />
              <text x="394" y="44" className="font-inter" fontSize="9" fontWeight="700" fill={C.cream} letterSpacing="0.5">
                index.html
              </text>
              <rect x="546" y="38" width="34" height="18" rx="4" fill={C.mustard} />
              <text x="563" y="51" textAnchor="middle" className="font-inter" fontSize="10" fontWeight="700" fill={C.ink}>
                {"</>"}
              </text>
              {CODE.map((line, i) => {
                let x = 400 + line.indent;
                return (
                  <g key={i} data-code>
                    <text x="392" y={72 + i * 14} className="font-inter" fontSize="7" fill="#7f93b3">
                      {i + 1}
                    </text>
                    {line.parts.map(([w, color], k) => {
                      const el = <rect key={k} x={x + 4} y={66 + i * 14} width={w} height="6" rx="3" fill={color} opacity={color === C.cream ? 0.6 : 0.95} />;
                      x += w + 5;
                      return el;
                    })}
                  </g>
                );
              })}
              <rect data-caret x="450" y="135" width="2" height="9" fill={C.mustard} />
            </g>
          </g>
        </g>

        {/* ---------------- the speed gauge and the design tools ---------------- */}
        <g data-depth="0.6">
          <g data-pop>
            <g data-gauge className="cursor-pointer">
              <g filter={lift}>
                <rect x="30" y="182" width="104" height="112" rx="10" fill={C.cream} />
              </g>
              <text x="82" y="202" textAnchor="middle" className="font-inter" fontSize="8.5" fontWeight="700" letterSpacing="1.2" fill="#7a6e5e">
                SPEED
              </text>
              <path d="M48 252 A34 34 0 0 1 116 252" fill="none" stroke={C.creamDark} strokeWidth="9" strokeLinecap="round" />
              <path data-arc d="M48 252 A34 34 0 0 1 116 252" pathLength={1} strokeDasharray="1" fill="none" stroke={C.green} strokeWidth="9" strokeLinecap="round" />
              <g data-needle>
                <rect x="80.5" y="222" width="3" height="31" rx="1.5" fill={C.ink} transform="rotate(76 82 252)" />
              </g>
              <circle cx="82" cy="252" r="5" fill={C.red} />
              <text data-score x="82" y="280" textAnchor="middle" fontSize="17" fontWeight="800" fill={C.green} style={{ fontFamily: "var(--font-inter)" }}>
                100
              </text>
            </g>
          </g>
          <g data-pop>
            <g transform="rotate(-14 86 350)">
              <g filter={lift}>
                <rect x="36" y="336" width="110" height="24" rx="3" fill={C.mustard} />
              </g>
              {Array.from({ length: 13 }, (_, i) => (
                <rect key={i} x={42 + i * 8} y="336" width="1.5" height={i % 2 ? 6 : 10} fill="#a9782a" />
              ))}
            </g>
            <g filter={lift}>
              <path d="M44 404 L44 360 L96 404 Z" fill={C.sage} />
            </g>
            <path d="M54 396 L54 382 L70 396 Z" fill={C.wall} />
          </g>
        </g>

        {/* ---------------- the browser ---------------- */}
        <g data-depth="0.8">
          <g data-pop>
            <g data-browser className="cursor-pointer">
              <g filter={lift}>
                <rect x="150" y="138" width="300" height="262" rx="12" fill={C.cream} />
              </g>
              <path d="M150 150 Q150 138 162 138 H438 Q450 138 450 150 V166 H150 Z" fill={C.navy} />
              <circle cx="164" cy="152" r="4" fill={C.red} />
              <circle cx="177" cy="152" r="4" fill={C.mustard} />
              <circle cx="190" cy="152" r="4" fill={C.sage} />
              <rect x="210" y="144" width="150" height="16" rx="8" fill={C.cream} opacity="0.95" />
              <rect x="219" y="149" width="5" height="6" rx="1" fill={C.green} />
              <text x="230" y="155.5" className="font-inter" fontSize="8.5" fontWeight="700" fill={C.ink}>
                {screen.url}
              </text>
              {/* nav */}
              <circle cx="168" cy="181" r="6" fill={C.red} />
              <rect x="180" y="178" width="34" height="5" rx="2.5" fill={C.ink} />
              {[0, 1, 2].map((i) => (
                <rect key={i} x={360 + i * 26} y="179" width="20" height="4" rx="2" fill="#a8b4c7" />
              ))}
              {DESK_BLOCKS.map((b, i) => wire(b, i))}

              {/* the colour layer, block by block */}
              <g data-fill>
                <rect x="162" y="196" width="170" height="96" rx="6" fill="#fff4d6" />
                <text x="172" y="224" style={{ fontFamily: "var(--font-instrument)" }} fontSize="19" fontWeight="700" fill={C.navyDark}>
                  {screen.title.split(",")[0]},
                </text>
                <text x="172" y="246" style={{ fontFamily: "var(--font-instrument)" }} fontSize="19" fontWeight="700" fill={C.red}>
                  {screen.title.split(",")[1]?.trim() ?? ""}
                </text>
                <rect x="172" y="254" width="96" height="3.5" rx="1.7" fill="#cfc5b4" />
                <g data-cta>
                  <rect x="172" y="266" width="68" height="18" rx="9" fill={C.red} />
                  <text x="206" y="278" textAnchor="middle" fontSize="8" fontWeight="700" fill="#fff" style={{ fontFamily: "var(--font-inter)" }}>
                    Get started
                  </text>
                </g>
              </g>
              <g data-fill>
                <rect x="340" y="196" width="98" height="96" rx="6" fill={C.sage} />
                <circle cx="414" cy="218" r="11" fill={C.mustard} />
                <path d="M340 272 Q 364 244 388 262 T 438 254 V286 Q438 292 432 292 H346 Q340 292 340 286 Z" fill={C.sageDark} />
              </g>
              {[C.navy, C.mustard, C.red].map((color, i) => (
                <g key={color} data-fill>
                  <rect x={162 + i * 95} y="302" width="86" height="86" rx="6" fill="#ffffff" />
                  <circle cx={180 + i * 95} cy="322" r="9" fill={color} />
                  <rect x={172 + i * 95} y="340" width="60" height="5" rx="2.5" fill={C.ink} opacity="0.8" />
                  <rect x={172 + i * 95} y="351" width="66" height="3.5" rx="1.7" fill="#cfc5b4" />
                  <rect x={172 + i * 95} y="359" width="48" height="3.5" rx="1.7" fill="#cfc5b4" />
                </g>
              ))}
              <circle data-ripple cx={CTA.x} cy={CTA.y} r="12" opacity="0" fill="none" stroke={C.mustard} strokeWidth="3" />
            </g>
          </g>
          {/* the sticky note on the browser */}
          <g data-sticky>
            <g transform="rotate(-6 420 130)">
              <g filter={lift}>
                <rect x="380" y="108" width="84" height="42" rx="2" fill="#fbe7a1" />
              </g>
              <text x="422" y="134" textAnchor="middle" style={{ fontFamily: "var(--font-instrument)" }} fontSize="13" fontWeight="700" fill={C.navyDark}>
                {stickyNote}
              </text>
            </g>
          </g>
          {/* coffee */}
          <g data-pop>
            <path data-steam d="M108 382 q -5 -7 0 -14 q 5 -7 0 -14" fill="none" stroke="#bfae94" strokeWidth="2" strokeLinecap="round" />
            <path data-steam d="M118 382 q -5 -7 0 -14 q 5 -7 0 -14" fill="none" stroke="#bfae94" strokeWidth="2" strokeLinecap="round" />
            <g filter={lift}>
              <path d="M98 386 H132 L128 416 Q127 420 122 420 H108 Q103 420 102 416 Z" fill={C.red} />
            </g>
            <path d="M132 392 q 10 0 10 8 q 0 8 -11 8" fill="none" stroke={C.red} strokeWidth="4" />
            <rect x="98" y="384" width="34" height="5" rx="2" fill="#b83a2f" />
          </g>
        </g>

        {/* ---------------- the phone: the same site, stacked ---------------- */}
        <g data-depth="1">
          <g data-pop>
            <g data-phone className="cursor-pointer">
              <g filter={lift}>
                <rect x="466" y="190" width="108" height="214" rx="18" fill={C.navyDark} />
              </g>
              <rect x="472" y="200" width="96" height="196" rx="12" fill={C.cream} />
              <rect x="505" y="204" width="30" height="5" rx="2.5" fill={C.navyDark} />
              <circle cx="482" cy="213" r="3.5" fill={C.red} />
              <rect x="546" y="211" width="14" height="4" rx="2" fill="#a8b4c7" />
              {PHONE_BLOCKS.map((b, i) => wire(b, `m${i}`))}
              <g data-mfill>
                <rect x="478" y="218" width="84" height="66" rx="5" fill="#fff4d6" />
                <text x="484" y="238" style={{ fontFamily: "var(--font-instrument)" }} fontSize="11" fontWeight="700" fill={C.navyDark}>
                  {screen.title.split(",")[0]},
                </text>
                <text x="484" y="252" style={{ fontFamily: "var(--font-instrument)" }} fontSize="11" fontWeight="700" fill={C.red}>
                  {screen.title.split(",")[1]?.trim() ?? ""}
                </text>
                <rect x="484" y="264" width="44" height="12" rx="6" fill={C.red} />
              </g>
              <g data-mfill>
                <rect x="478" y="290" width="84" height="44" rx="5" fill={C.sage} />
                <circle cx="546" cy="302" r="7" fill={C.mustard} />
                <path d="M478 324 Q 498 308 518 320 T 562 316 V330 Q562 334 558 334 H482 Q478 334 478 330 Z" fill={C.sageDark} />
              </g>
              {[C.navy, C.mustard].map((color, i) => (
                <g key={color} data-mfill>
                  <rect x="478" y={340 + i * 26} width="84" height="22" rx="5" fill="#ffffff" />
                  <circle cx="490" cy={351 + i * 26} r="5" fill={color} />
                  <rect x="500" y={347 + i * 26} width="50" height="4" rx="2" fill={C.ink} opacity="0.8" />
                  <rect x="500" y={354 + i * 26} width="36" height="3" rx="1.5" fill="#cfc5b4" />
                </g>
              ))}
            </g>
          </g>
        </g>

        {/* the cursor */}
        <g data-cursor>
          <g transform={`translate(${CTA.x - 2} ${CTA.y - 2})`} filter={lift}>
            <path d="M0 0 L0 22 L6 16 L10 26 L14 24 L10 14 L18 14 Z" fill="#ffffff" stroke={C.ink} strokeWidth="1.8" strokeLinejoin="round" />
          </g>
        </g>
      </svg>
      <PaperGrain className="opacity-30" />
    </div>
  );
}

export default HeroDesk;
