"use client";

import { useId, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { afterIntro } from "@/lib/helpers/afterIntro";
import PaperGrain from "@/features/web-design/components/PaperGrain";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Cut-paper colours from the site's palette. */
const C = {
  wall: "#f3e7d4",
  blob: "#efd9bf",
  blob2: "#ead3b5",
  cream: "#fbf6ec",
  creamDark: "#eee3cf",
  navy: "#3f5b7f",
  navyDark: "#2e4766",
  ink: "#2b2f38",
  red: "#d9483b",
  mustard: "#e8b64a",
  sage: "#9fb59a",
  sageDark: "#7f9a7a",
  kraft: "#c99c6b",
  kraftLight: "#d7ae80",
  green: "#3e805f",
  grey: "#c4bcae",
};

/** The chart's bars (x in the chart card, height) and the line that climbs over them, breaking out of the card. */
const BARS = [
  { x: 22, h: 34 },
  { x: 56, h: 46 },
  { x: 90, h: 40 },
  { x: 124, h: 62 },
  { x: 158, h: 80 },
  { x: 192, h: 100 },
];
const LINE = "M32 112 L66 98 L100 104 L134 82 L168 62 L202 40 L236 10";

/** Where the clicks leave the #1 search result and where they drop into the funnel (stage px). */
const CLICK_FROM = { x: 196, y: 136 };
const FUNNEL_MOUTH = { x: 125, y: 268 };
const CLICKS = 6;
const LEADS = 3;
const FLY = 10;

/**
 * Floor 06 · the growth room, cut from paper (no people): a search card types
 * a query and lands on the #1 result, its clicks drop into a paper funnel and
 * come out as leads in the tray; a phone in the middle shows a post whose
 * likes keep ticking up as hearts, comments and shares float out; a "leads
 * this month" chart grows with a line that breaks out of the card; and a
 * dart flies into the bullseye.
 *
 * Hover the phone for a burst of hearts, the chart to grow it again, the
 * target to throw again. The layers shift with the pointer (mouse only). The
 * loops pause off screen and in a hidden tab; with reduced motion the scene
 * is simply there, finished.
 */
function DigitalScene({ alt }: { alt: string }) {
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
      const typeClip = one("[data-type-clip]");
      const caret = one("[data-caret]");
      const top = one("[data-top]");
      const badge1 = one("[data-rank]");
      const clicks = q("[data-click]");
      const leads = q("[data-lead]");
      const leadCount = one<SVGTextElement>("[data-lead-count]");
      const funnel = one("[data-funnel]");
      const bars = q("[data-bar]");
      const line = one("[data-line]");
      const arrow = one("[data-arrow]");
      const phone = one("[data-phone]");
      const heartBtn = one("[data-heart-btn]");
      const count = one<SVGTextElement>("[data-count]");
      const notify = one("[data-notify]");
      const fly = q("[data-fly]");
      const dart = one("[data-dart]");
      const hit = one("[data-hit]");
      const target = one("[data-target]");
      const chart = one("[data-chart]");

      /* ---------------- hidden until the entrance ---------------- */
      gsap.set(pops, { autoAlpha: 0, y: 26, scale: 0.86, transformOrigin: "50% 100%" });
      gsap.set(bars, { scaleY: 0, transformOrigin: "50% 100%" });
      gsap.set(line ?? [], { strokeDashoffset: 1 });
      gsap.set(arrow ?? [], { autoAlpha: 0 });
      gsap.set(dart ?? [], { autoAlpha: 0 });
      gsap.set(typeClip ?? [], { attr: { width: 0 } });
      gsap.set([...clicks, ...leads, ...fly], { autoAlpha: 0 });

      let likes = 2480;
      let leadTotal = 126;
      const showLikes = () => count && (count.textContent = likes.toLocaleString("en-IN"));
      const loops: gsap.core.Animation[] = [];
      const offs: (() => void)[] = [];

      /** The chart grows: bars rise, the line climbs and the arrow breaks out of the card. */
      const growChart = () =>
        gsap
          .timeline()
          .fromTo(bars, { scaleY: 0 }, { scaleY: 1, duration: 0.6, ease: "back.out(1.6)", stagger: 0.08 })
          .fromTo(line ?? [], { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.9, ease: "power2.inOut" }, 0.2)
          .fromTo(arrow ?? [], { autoAlpha: 0, x: -14, y: 12 }, { autoAlpha: 1, x: 0, y: 0, duration: 0.35, ease: "back.out(2.4)" }, 1);

      /** One heart, comment or share floats out of the post. */
      let next = 0;
      const spawn = (spread = 1) => {
        const el = fly[next++ % fly.length];
        gsap.killTweensOf(el);
        gsap.fromTo(
          el,
          { x: 0, y: 0, scale: 0.4, rotation: 0, autoAlpha: 1 },
          {
            x: gsap.utils.random(-70, 70) * spread,
            y: gsap.utils.random(-150, -95) * (0.8 + spread * 0.2),
            scale: gsap.utils.random(0.9, 1.25),
            rotation: gsap.utils.random(-25, 25),
            autoAlpha: 0,
            duration: gsap.utils.random(1.5, 2.1),
            ease: "power1.out",
          },
        );
      };
      const like = (n: number) => {
        likes += n;
        showLikes();
        if (heartBtn) gsap.fromTo(heartBtn, { scale: 1.35 }, { scale: 1, duration: 0.4, ease: "back.out(3)", transformOrigin: "50% 50%" });
      };

      /** The dart flies in and bites the bullseye. */
      const throwDart = () =>
        gsap
          .timeline()
          .fromTo(dart ?? [], { autoAlpha: 1, x: 150, y: -130, rotation: -14, svgOrigin: "520 352" }, { x: 0, y: 0, rotation: 0, duration: 0.42, ease: "power3.in", immediateRender: false })
          .fromTo(hit ?? [], { autoAlpha: 0.9, scale: 0.3, transformOrigin: "50% 50%" }, { autoAlpha: 0, scale: 1.8, duration: 0.6, ease: "power2.out", immediateRender: false })
          .fromTo(target ?? [], { x: 3 }, { x: 0, duration: 0.5, ease: "elastic.out(1.2, 0.3)", immediateRender: false }, "<")
          .fromTo(dart ?? [], { rotation: 5 }, { rotation: 0, duration: 0.7, ease: "elastic.out(1.4, 0.25)", immediateRender: false }, "<");

      const start = contextSafe(() => {
        /* ---------------- entrance: the cards pop up like a pop-up book ---------------- */
        const intro = gsap.timeline({ delay: 0.15 });
        intro.to(pops, { autoAlpha: 1, y: 0, scale: 1, duration: 0.75, ease: "back.out(1.7)", stagger: 0.1, clearProps: "transform" });
        intro.add(growChart(), 0.6);
        intro.add(throwDart(), 1.1);
        intro.call(() => startLoops(), [], ">");
      });

      const startLoops = contextSafe(() => {
        /* search → #1 result → clicks into the funnel → leads in the tray */
        const story = gsap.timeline({ repeat: -1, repeatDelay: 0.8 });
        story
          .set(typeClip ?? [], { attr: { width: 0 } })
          .set(caret ?? [], { x: -168 })
          .to(typeClip ?? [], { attr: { width: 168 }, duration: 1.5, ease: "steps(21)" })
          .to(caret ?? [], { x: 0, duration: 1.5, ease: "steps(21)" }, "<")
          .fromTo(top ?? [], { scale: 1 }, { scale: 1.05, duration: 0.18, yoyo: true, repeat: 1, transformOrigin: "50% 50%" }, "+=0.2")
          .fromTo(badge1 ?? [], { scale: 0.4, rotation: -30 }, { scale: 1, rotation: 0, duration: 0.5, ease: "back.out(3)", transformOrigin: "50% 50%" }, "<");
        story.addLabel("clicks", "+=0.1");
        const dx = CLICK_FROM.x - FUNNEL_MOUTH.x;
        const dy = CLICK_FROM.y - FUNNEL_MOUTH.y;
        clicks.forEach((dot, i) => {
          const at = `clicks+=${i * 0.2}`;
          story.set(dot, { autoAlpha: 1, x: dx, y: dy, scale: 1 }, at);
          story.to(dot, { keyframes: { x: [dx, dx * 0.4, 0, 0], y: [dy, dy - 40, 0, 46], scale: [1, 1.1, 1, 0.4], autoAlpha: [1, 1, 1, 0] }, duration: 1.1, ease: "power1.inOut" }, at);
        });
        story.fromTo(funnel ?? [], { scaleX: 1 }, { scaleX: 1.06, duration: 0.12, yoyo: true, repeat: 3, transformOrigin: "50% 0%" }, "<-0.6");
        leads.forEach((star, i) => {
          story.fromTo(
            star,
            { autoAlpha: 1, y: -30, x: 0, scale: 0.3, rotation: -90 },
            {
              y: 22,
              x: (i - 1) * 30,
              scale: 1,
              rotation: 0,
              duration: 0.7,
              ease: "bounce.out",
              onComplete: () => {
                leadTotal += 1;
                if (leadCount) leadCount.textContent = String(leadTotal);
              },
            },
            i ? "<0.25" : ">-0.2",
          );
        });
        story.to(leads, { autoAlpha: 0, duration: 0.4, stagger: 0.05 }, "+=1.4");
        loops.push(story);

        /* the post keeps getting liked */
        const feed = gsap.timeline({ repeat: -1 });
        feed.call(() => {
          spawn();
          like(gsap.utils.random(2, 9, 1));
        }).to({}, { duration: 1.3 });
        loops.push(feed);
        if (notify) {
          const ping = gsap.timeline({ repeat: -1, repeatDelay: 2.6 });
          ping.fromTo(notify, { scale: 0.3, transformOrigin: "50% 50%" }, { scale: 1, duration: 0.5, ease: "back.out(3.5)" }).to(notify, { rotation: 12, duration: 0.08, yoyo: true, repeat: 3, svgOrigin: "382 118" });
          loops.push(ping);
        }

        /* the chart breathes and its arrow bobs */
        loops.push(gsap.to(bars, { scaleY: 0.9, duration: 1.4, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: { each: 0.18, yoyo: true, repeat: -1 } }));
        if (arrow) loops.push(gsap.to(arrow, { x: 3, y: -4, duration: 0.9, ease: "sine.inOut", yoyo: true, repeat: -1 }));

        /* every so often the dart is thrown again */
        const darts = gsap.timeline({ repeat: -1, repeatDelay: 4.5, delay: 4 });
        darts.to(dart ?? [], { autoAlpha: 0, x: 20, y: -16, duration: 0.3, ease: "power1.in" }).add(throwDart(), "+=0.4");
        loops.push(darts);

        /* pause off screen and in a hidden tab */
        let onScreen = true;
        const sync = () => loops.forEach((l) => (onScreen && !document.hidden ? l.resume() : l.pause()));
        ScrollTrigger.create({ trigger: root, start: "top bottom", end: "bottom top", onToggle: (self) => ((onScreen = self.isActive), sync()) });
        document.addEventListener("visibilitychange", sync);
        offs.push(() => document.removeEventListener("visibilitychange", sync));

        /* hover: hearts burst, the chart grows again, the dart is thrown again */
        const on = (el: Element | undefined, type: string, fn: () => void) => {
          if (!el) return;
          const handler = contextSafe(fn);
          el.addEventListener(type, handler);
          offs.push(() => el.removeEventListener(type, handler));
        };
        on(phone, "pointerenter", () => {
          for (let i = 0; i < 6; i++) gsap.delayedCall(i * 0.06, () => spawn(1.4));
          like(48);
          if (phone) gsap.fromTo(phone, { y: 0 }, { y: -8, duration: 0.25, yoyo: true, repeat: 1, ease: "power2.out" });
        });
        on(chart, "pointerenter", () => {
          if (!gsap.isTweening(line ?? {})) growChart();
        });
        on(target, "pointerenter", () => {
          if (gsap.isTweening(dart ?? {})) return;
          gsap.timeline().to(dart ?? [], { autoAlpha: 0, duration: 0.15 }).add(throwDart());
        });

        /* the layers shift with the mouse */
        if (window.matchMedia("(pointer: fine)").matches) {
          const layers = (q("[data-depth]")).map((el) => ({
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
    <div ref={ref} role="img" aria-label={alt} className="relative size-full overflow-hidden bg-[#f3e7d4]">
      <svg viewBox="0 0 620 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="absolute inset-0 size-full">
        <defs>
          <filter id={`${uid}-lift`} x="-15%" y="-15%" width="130%" height="140%">
            <feDropShadow dx="0" dy="4" stdDeviation="3.5" floodColor="#5b4630" floodOpacity="0.26" />
          </filter>
          <pattern id={`${uid}-dots`} width="18" height="18" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.3" fill="#d9c3a3" />
          </pattern>
          <clipPath id={`${uid}-type`}>
            <rect data-type-clip x="44" y="40" width="168" height="26" />
          </clipPath>
        </defs>

        {/* ---------------- the wall: cut-paper blobs, a dotted grid, the desk ---------------- */}
        <g data-depth="0.15">
          <rect x="-20" y="-20" width="660" height="540" fill={C.wall} />
          <rect x="-20" y="-20" width="660" height="540" fill={`url(#${uid}-dots)`} opacity="0.7" />
          <circle cx="540" cy="80" r="160" fill={C.blob} />
          <circle cx="60" cy="480" r="190" fill={C.blob2} />
          <path d="M-20 300 Q 90 250 170 300 T 330 310 L 330 520 L -20 520 Z" fill="#f0dcc2" opacity="0.7" />
        </g>
        <g data-depth="0.25">
          <rect x="-20" y="438" width="660" height="80" fill={C.kraft} />
          <rect x="-20" y="434" width="660" height="9" fill={C.kraftLight} />
          <rect x="-20" y="443" width="660" height="3" fill="#a97f52" opacity="0.5" />
        </g>

        {/* ---------------- the search card ---------------- */}
        <g data-depth="0.4">
          <g data-pop>
            <g transform="translate(34 40)">
              <g filter={lift}>
                <rect width="262" height="176" rx="12" fill={C.cream} />
              </g>
              <path d="M0 12 Q0 0 12 0 H250 Q262 0 262 12 V28 H0 Z" fill={C.navy} />
              <circle cx="16" cy="14" r="4" fill={C.red} />
              <circle cx="29" cy="14" r="4" fill={C.mustard} />
              <circle cx="42" cy="14" r="4" fill={C.sage} />
              <rect x="62" y="8" width="120" height="12" rx="6" fill="#ffffff" opacity="0.18" />
              <rect x="14" y="40" width="234" height="26" rx="13" fill="#ffffff" stroke="#e3d5bd" strokeWidth="1.5" />
              <circle cx="29" cy="52" r="5.5" fill="none" stroke={C.navy} strokeWidth="2" />
              <path d="M33 56 L37 60" stroke={C.navy} strokeWidth="2.2" strokeLinecap="round" />
              <g clipPath={`url(#${uid}-type)`}>
                <text x="44" y="57" className="font-inter" fontSize="11" fontWeight="700" fill={C.ink}>
                  best ad agency near me
                </text>
              </g>
              <rect data-caret x="212" y="45" width="1.6" height="15" fill={C.red} />

              <g data-top>
                <rect x="10" y="76" width="242" height="42" rx="7" fill="#fff4d2" stroke={C.mustard} strokeWidth="1.8" />
                <g data-rank>
                  <circle cx="30" cy="97" r="12" fill={C.red} />
                  <text x="30" y="101" textAnchor="middle" fontSize="11" fontWeight="800" fill="#fff" style={{ fontFamily: "var(--font-inter)" }}>
                    #1
                  </text>
                </g>
                <rect x="50" y="85" width="128" height="7" rx="3.5" fill={C.navy} />
                <rect x="50" y="97" width="78" height="4.5" rx="2" fill={C.green} />
                <rect x="50" y="106" width="150" height="4" rx="2" fill={C.grey} />
              </g>
              {[128, 152].map((y) => (
                <g key={y}>
                  <rect x="18" y={y} width="104" height="6" rx="3" fill="#a8b4c7" />
                  <rect x="18" y={y + 10} width="180" height="4" rx="2" fill={C.creamDark} />
                </g>
              ))}
            </g>
          </g>
          <rect x="140" y="30" width="58" height="16" rx="2" fill="#f6edd9" opacity="0.85" transform="rotate(-4 169 38)" />
        </g>

        {/* ---------------- the chart card ---------------- */}
        <g data-depth="0.5">
          <g data-pop data-chart className="cursor-pointer">
            <g transform="translate(352 40)">
              <g filter={lift}>
                <rect width="236" height="166" rx="12" fill={C.cream} />
              </g>
              <text x="14" y="24" className="font-inter" fontSize="9.5" fontWeight="700" letterSpacing="1" fill="#7a6e5e">
                LEADS THIS MONTH
              </text>
              <text x="222" y="26" textAnchor="end" fontSize="15" fontWeight="800" fill={C.green} style={{ fontFamily: "var(--font-inter)" }}>
                ▲ 248%
              </text>
              {[60, 90, 120].map((y) => (
                <rect key={y} x="14" y={y} width="208" height="1" fill={C.creamDark} />
              ))}
              {BARS.map((bar, i) => (
                <rect key={bar.x} data-bar x={bar.x} y={150 - bar.h} width="20" height={bar.h} rx="3" fill={i === BARS.length - 1 ? C.red : i % 2 ? C.mustard : C.navy} />
              ))}
              <rect x="14" y="150" width="208" height="2.5" rx="1" fill={C.ink} />
              <path data-line d={LINE} pathLength={1} strokeDasharray="1" fill="none" stroke={C.red} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
              <g data-arrow>
                <polygon points="244,1 229,6 239,17" fill={C.red} />
              </g>
            </g>
          </g>
          <circle cx="470" cy="44" r="6" fill={C.navy} />
          <circle cx="468" cy="42" r="2" fill="#fff" opacity="0.6" />
        </g>

        {/* ---------------- the funnel: clicks in, leads out ---------------- */}
        <g data-depth="0.6">
          <g data-pop>
            <text x="125" y="250" textAnchor="middle" className="font-inter" fontSize="9.5" fontWeight="700" letterSpacing="1.2" fill="#7a6e5e">
              CLICKS
            </text>
            <g data-funnel filter={lift}>
              <path d="M60 266 L190 266 L142 340 L142 372 L108 372 L108 340 Z" fill={C.mustard} />
              <path d="M78 286 L172 286" stroke="#d9a53a" strokeWidth="3" />
              <path d="M92 308 L158 308" stroke="#d9a53a" strokeWidth="3" />
              <rect x="54" y="259" width="142" height="14" rx="7" fill={C.kraft} />
            </g>
            {/* the leads tray */}
            <g filter={lift}>
              <path d="M70 402 H180 L172 428 H78 Z" fill={C.navy} />
              <rect x="66" y="398" width="118" height="8" rx="3" fill={C.navyDark} />
            </g>
            <text x="125" y="421" textAnchor="middle" className="font-inter" fontSize="9" fontWeight="700" letterSpacing="0.8" fill="#fff">
              LEADS ·{" "}
              <tspan data-lead-count fontSize="10.5">
                126
              </tspan>
            </text>
          </g>
          {Array.from({ length: CLICKS }, (_, i) => (
            <circle key={i} data-click cx={FUNNEL_MOUTH.x} cy={FUNNEL_MOUTH.y} r="5" fill={i % 2 ? C.navy : C.red} />
          ))}
          {Array.from({ length: LEADS }, (_, i) => (
            <g key={i} data-lead>
            <path
              transform="translate(125 380)"
              d="M0 -10 L2.9 -3.1 L10 -3.1 L4.3 1.4 L6.4 8.6 L0 4.4 L-6.4 8.6 L-4.3 1.4 L-10 -3.1 L-2.9 -3.1 Z"
              fill={C.mustard}
              stroke="#c9922c"
              strokeWidth="1"
            />
            </g>
          ))}
        </g>

        {/* ---------------- the target and its dart ---------------- */}
        <g data-depth="0.75">
          <g data-pop>
            <g data-target className="cursor-pointer">
              <rect x="494" y="398" width="8" height="44" rx="2" fill="#a97f52" transform="rotate(12 498 398)" />
              <rect x="538" y="398" width="8" height="44" rx="2" fill="#a97f52" transform="rotate(-12 542 398)" />
              <g filter={lift}>
                <circle cx="520" cy="352" r="60" fill={C.cream} />
              </g>
              <circle cx="520" cy="352" r="48" fill={C.red} />
              <circle cx="520" cy="352" r="35" fill={C.cream} />
              <circle cx="520" cy="352" r="22" fill={C.red} />
              <circle cx="520" cy="352" r="9" fill={C.mustard} />
            </g>
            <circle data-hit cx="520" cy="352" r="16" fill="none" stroke={C.mustard} strokeWidth="4" opacity="0" />
            <g data-dart>
              <g transform="translate(520 352) rotate(-40)">
                <polygon points="0,0 10,-3.5 10,3.5" fill={C.ink} />
                <rect x="9" y="-2.5" width="50" height="5" rx="2" fill={C.navyDark} />
                <polygon points="46,-2 62,-14 66,-2" fill={C.mustard} />
                <polygon points="46,2 62,14 66,2" fill="#d9a53a" />
              </g>
            </g>
          </g>
        </g>

        {/* ---------------- the phone ---------------- */}
        <g data-depth="1">
          <g data-pop>
            <g data-phone className="cursor-pointer">
              <g transform="translate(232 108)">
                <g filter={lift}>
                  <rect width="156" height="300" rx="24" fill={C.navyDark} />
                </g>
                <rect x="8" y="12" width="140" height="276" rx="17" fill={C.cream} />
                <rect x="58" y="18" width="40" height="6" rx="3" fill={C.navyDark} />
                <circle cx="26" cy="44" r="9" fill={C.red} />
                <path d="M26 38 L27.8 42.2 L32 42.4 L28.7 45.2 L29.8 49.4 L26 47 L22.2 49.4 L23.3 45.2 L20 42.4 L24.2 42.2 Z" fill="#fff" />
                <rect x="40" y="38" width="58" height="5.5" rx="2.7" fill={C.ink} />
                <rect x="40" y="48" width="36" height="4" rx="2" fill={C.grey} />
                <circle cx="132" cy="44" r="1.8" fill={C.grey} />
                <circle cx="125" cy="44" r="1.8" fill={C.grey} />
                <circle cx="139" cy="44" r="1.8" fill={C.grey} />

                <rect x="14" y="60" width="128" height="122" rx="8" fill={C.sage} />
                <circle cx="110" cy="88" r="14" fill={C.mustard} />
                <path d="M14 150 Q 44 118 74 140 T 142 132 V174 Q142 182 134 182 H22 Q14 182 14 174 Z" fill={C.sageDark} />
                <path d="M14 166 Q 60 146 100 162 T 142 158 V174 Q142 182 134 182 H22 Q14 182 14 174 Z" fill="#6c8768" />
                <rect x="22" y="70" width="58" height="18" rx="3" fill={C.red} />
                <text x="51" y="82.5" textAnchor="middle" className="font-inter" fontSize="8.5" fontWeight="700" letterSpacing="0.6" fill="#fff">
                  LIVE NOW
                </text>

                <g data-heart-btn>
                  <path d="M26 202 C 18 196 17 190 21 188 C 24 186.5 26 189 26 190.5 C 26 189 28 186.5 31 188 C 35 190 34 196 26 202 Z" fill={C.red} />
                </g>
                <text data-count x="40" y="199" fontSize="11" fontWeight="800" fill={C.ink} style={{ fontFamily: "var(--font-inter)" }}>
                  2,480
                </text>
                <path d="M92 189 h16 a4 4 0 0 1 4 4 v6 a4 4 0 0 1 -4 4 h-9 l-5 4 v-4 h-2 a4 4 0 0 1 -4 -4 v-6 a4 4 0 0 1 4 -4 Z" fill="none" stroke={C.navy} strokeWidth="2" />
                <path d="M122 200 L136 192 L134 206 Z" fill="none" stroke={C.navy} strokeWidth="2" strokeLinejoin="round" />
                <rect x="16" y="214" width="118" height="4.5" rx="2" fill="#bfb6a6" />
                <rect x="16" y="224" width="82" height="4.5" rx="2" fill="#bfb6a6" />

                <rect x="14" y="240" width="128" height="40" rx="8" fill={C.creamDark} />
                <circle cx="30" cy="256" r="7" fill={C.navy} />
                <rect x="42" y="250" width="60" height="5" rx="2.5" fill="#b3aa99" />
                <rect x="42" y="260" width="40" height="4" rx="2" fill="#cfc5b4" />
              </g>
            </g>
            {/* a notification badge */}
            <g data-notify>
              <circle cx="382" cy="118" r="14" fill={C.red} stroke={C.cream} strokeWidth="2.5" />
              <text x="382" y="122" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff" style={{ fontFamily: "var(--font-inter)" }}>
                +24
              </text>
            </g>
          </g>
          {/* hearts, comments and shares that float out of the post */}
          {Array.from({ length: FLY }, (_, i) => (
            <g key={i} data-fly>
              <g transform="translate(258 306)">
                <circle r="13" fill={i % 3 === 0 ? C.red : i % 3 === 1 ? C.navy : C.mustard} />
                {i % 3 === 0 && <path d="M0 6 C -7 1 -7 -4 -4 -5.4 C -2 -6.4 0 -4.6 0 -3.2 C 0 -4.6 2 -6.4 4 -5.4 C 7 -4 7 1 0 6 Z" fill="#fff" />}
                {i % 3 === 1 && <path d="M-6 -5 h12 a2 2 0 0 1 2 2 v5 a2 2 0 0 1 -2 2 h-6 l-4 3 v-3 h-2 a2 2 0 0 1 -2 -2 v-5 a2 2 0 0 1 2 -2 Z" fill="#fff" />}
                {i % 3 === 2 && <path d="M-6 1 L-6 5 L6 5 L6 1 M0 -6 L0 2 M-4 -2 L0 -6 L4 -2" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />}
              </g>
            </g>
          ))}
        </g>
      </svg>
      <PaperGrain className="opacity-30" />
    </div>
  );
}

export default DigitalScene;
