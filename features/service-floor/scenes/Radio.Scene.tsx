"use client";

import { useId, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { afterIntro } from "@/lib/helpers/afterIntro";
import PaperGrain from "@/features/web-design/components/PaperGrain";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Cut-paper colours, from the site's palette (an evening sky so the lit windows and the dial glow). */
const C = {
  sky: "#2e4766",
  skyHigh: "#263c58",
  skyline: "#3f5b7f",
  skylineDark: "#36506f",
  cream: "#fbf6ec",
  creamDark: "#ece0cb",
  ink: "#2b2f38",
  red: "#d9483b",
  body: "#c45a3b",
  bodyDark: "#a74a30",
  mustard: "#e8b64a",
  glow: "#ffd77a",
  sage: "#9fb59a",
  kraft: "#c99c6b",
  kraftDark: "#a97f52",
  rose: "#e9a99a",
  windowOff: "#2b3550",
};
const r2 = (n: number) => Math.round(n * 100) / 100;

/** The antenna's tip: the signal goes out from here. */
const TIP = { x: 382, y: 96 };
/** The signal's paper arcs (radius) and the angle they sweep (degrees, 0 = right, down is positive). */
const ARCS = [52, 100, 148, 196, 244, 292];
const ARC_FROM = 22;
const ARC_TO = 84;
const arc = (r: number) => {
  const a = (ARC_FROM * Math.PI) / 180;
  const b = (ARC_TO * Math.PI) / 180;
  const p = (t: number) => `${r2(TIP.x + Math.cos(t) * r)} ${r2(TIP.y + Math.sin(t) * r)}`;
  return `M${p(a)} A${r} ${r} 0 0 1 ${p(b)}`;
};

/** The little town the signal reaches: each house's box and its windows. */
const HOUSES = [
  { x: 404, y: 268, w: 58, h: 104, roof: C.kraft, body: C.cream },
  { x: 468, y: 238, w: 50, h: 134, roof: C.red, body: C.rose },
  { x: 526, y: 280, w: 62, h: 92, roof: C.sage, body: C.creamDark },
  { x: 594, y: 256, w: 54, h: 116, roof: C.mustard, body: C.cream },
].map((h) => ({
  ...h,
  windows: Array.from({ length: Math.floor((h.h - 30) / 30) * 2 }, (_, i) => ({
    x: h.x + (i % 2 ? h.w - 22 : 9),
    y: h.y + 18 + Math.floor(i / 2) * 30,
  })),
  /** When the signal reaches it, as a share of one ripple. */
  reach: Math.hypot(h.x + h.w / 2 - TIP.x, h.y + 30 - TIP.y) / ARCS[ARCS.length - 1],
}));

/** The tuning scale: 88 to 108 MHz across the dial window. */
const DIAL = { x0: 214, x1: 306 };
const needleX = (f: number) => r2(DIAL.x0 + ((f - 88) / 20) * (DIAL.x1 - DIAL.x0));
const NEEDLE_REST = needleX(98.3);

/** Music notes rising out of the speaker. */
const NOTES = [
  { x: 120, y: 226, kind: 0 },
  { x: 150, y: 214, kind: 1 },
  { x: 176, y: 230, kind: 0 },
  { x: 104, y: 246, kind: 1 },
  { x: 160, y: 244, kind: 0 },
];

/**
 * Floor 02 · On air, cut from paper and drawn in code (no people): a vintage
 * cathedral radio on the table, its dial glowing and tuned to 98.3 FM, an ON
 * AIR sign hanging above, a mic on a stand beside it. Paper arcs of signal
 * ripple out of the aerial across an evening town, and each house's windows
 * light up as the signal reaches it. Notes float out of the speaker.
 *
 * Hover the tuning knob: it turns, the needle sweeps across the band with a
 * crackle of static and comes back to 98.3, and a flurry of notes pours out.
 * Hover a house: it lights up and a note pops out of its roof. Layers drift
 * with the pointer. Reduced motion: the finished scene, lit.
 */
function RadioScene({ alt }: { alt: string }) {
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
        const all = (sel: string) => q(sel) as SVGGElement[];
        const skyline = one("[data-skyline]");
        const houses = all("[data-house]");
        const table = one("[data-table]");
        const radio = one("[data-radio]");
        const sign = one("[data-sign]");
        const signLit = one("[data-sign-lit]");
        const antenna = one("[data-antenna]");
        const mic = one("[data-mic]");
        const dialGlow = one("[data-dial-glow]");
        const needle = one("[data-needle]");
        const readout = root.querySelector<SVGTextElement>("[data-readout]") ?? undefined;
        const knob = one("[data-knob]");
        const staticBurst = one("[data-static]");
        const arcs = all("[data-arc]");
        const notes = all("[data-note]");
        const stars = all("[data-star]");
        const layers = all("[data-depth]");
        const freq = { f: 98.3 };
        const showFreq = () => {
          if (readout) readout.textContent = `${freq.f.toFixed(1)} FM`;
        };
        const windowsOf = (house: SVGGElement) => Array.from(house.querySelectorAll<SVGRectElement>("[data-window]"));
        const allWindows = houses.flatMap(windowsOf);

        /* ---------------- hidden until the entrance ---------------- */
        gsap.set(skyline ?? [], { autoAlpha: 0, y: 40 });
        gsap.set(houses, { scaleY: 0, transformOrigin: "50% 100%" });
        gsap.set(table ?? [], { y: 90 });
        gsap.set(radio ?? [], { autoAlpha: 0, scale: 0.7, y: 30, svgOrigin: "200 368" });
        gsap.set(sign ?? [], { y: -140 });
        gsap.set(signLit ?? [], { autoAlpha: 0 });
        gsap.set(antenna ?? [], { scale: 0, svgOrigin: "306 196" });
        gsap.set(mic ?? [], { autoAlpha: 0, y: 40 });
        gsap.set(dialGlow ?? [], { autoAlpha: 0 });
        gsap.set(needle ?? [], { x: DIAL.x0 - NEEDLE_REST });
        gsap.set(arcs, { autoAlpha: 0 });
        gsap.set(notes, { autoAlpha: 0 });
        gsap.set(staticBurst ?? [], { autoAlpha: 0 });
        gsap.set(stars, { autoAlpha: 0.2, transformOrigin: "50% 50%" });
        freq.f = 88;
        showFreq();

        /** Tunes to `to` MHz: the needle slides and the readout counts with it. */
        const tune = (to: number, duration: number, ease = "power2.inOut") => {
          const tl = gsap.timeline({ defaults: { immediateRender: false } });
          if (needle) tl.to(needle, { x: needleX(to) - NEEDLE_REST, duration, ease }, 0);
          tl.to(freq, { f: to, duration, ease, onUpdate: showFreq }, 0);
          return tl;
        };

        /** Notes rise out of the speaker and fade. */
        const playNotes = (count = notes.length, spread = 0.35) => {
          const tl = gsap.timeline({ defaults: { immediateRender: false } });
          notes.slice(0, count).forEach((note, i) => {
            tl.fromTo(
              note,
              { autoAlpha: 0, x: 0, y: 0, rotation: -10, scale: 0.6, transformOrigin: "50% 50%" },
              { autoAlpha: 1, y: -34, x: i % 2 ? 10 : -8, rotation: 8, scale: 1, duration: 0.7, ease: "power1.out" },
              i * spread,
            ).to(note, { autoAlpha: 0, y: -80, x: i % 2 ? 22 : -18, duration: 0.9, ease: "power1.in" }, ">-0.1");
          });
          return tl;
        };

        /** One ripple of signal: the arcs flash outwards and the town lights up as it arrives. */
        const ripple = () => {
          const tl = gsap.timeline({ defaults: { immediateRender: false } });
          arcs.forEach((a, i) => {
            const at = (i / arcs.length) * 1.4;
            tl.fromTo(a, { autoAlpha: 0.12 }, { autoAlpha: 0.95, duration: 0.22, ease: "power1.out" }, at).to(a, { autoAlpha: 0.12, duration: 0.6 }, at + 0.22);
          });
          houses.forEach((house, i) => {
            const at = Math.min(1.5, HOUSES[i].reach * 1.4);
            const wins = windowsOf(house);
            tl.to(wins, { attr: { fill: C.glow }, duration: 0.12, stagger: 0.05 }, at);
            tl.fromTo(house, { y: 0 }, { y: -3, duration: 0.12, yoyo: true, repeat: 1, ease: "power1.out" }, at);
          });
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
          const idle = gsap.timeline({ repeat: -1 });
          idle.add(ripple(), 0);
          idle.add(playNotes(3, 0.5), 0.4);
          // half the town goes back to sleep, so the next ripple lights it again
          idle.to(allWindows.filter((_, i) => i % 3 !== 0), { attr: { fill: C.windowOff }, duration: 0.5, stagger: 0.04 }, 3.2);
          idle.set({}, {}, 4.6);
          loops.push(idle);
          if (signLit) loops.push(gsap.to(signLit, { autoAlpha: 0.55, duration: 0.9, ease: "sine.inOut", yoyo: true, repeat: -1 }));
          if (dialGlow) loops.push(gsap.to(dialGlow, { autoAlpha: 0.7, duration: 1.6, ease: "sine.inOut", yoyo: true, repeat: -1 }));
          if (needle) loops.push(gsap.to(needle, { x: "+=2.5", duration: 2.2, ease: "sine.inOut", yoyo: true, repeat: -1 }));
          if (sign) loops.push(gsap.to(sign, { rotation: 1.6, svgOrigin: "200 0", duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1 }));
          stars.forEach((star, i) => loops.push(gsap.to(star, { autoAlpha: 1, scale: 1.3, duration: 1.2 + (i % 3) * 0.4, delay: i * 0.3, ease: "sine.inOut", yoyo: true, repeat: -1 })));
          setRunning();
        };

        /* ---------------- the entrance, after the welcome screen ---------------- */
        const stopIntro = afterIntro(() =>
          self.add(() => {
            const tl = gsap.timeline({ delay: 0.2, onComplete: startIdle });
            if (skyline) tl.to(skyline, { autoAlpha: 1, y: 0, duration: 0.7, ease: "power3.out" }, 0);
            tl.to(houses, { scaleY: 1, duration: 0.55, ease: "back.out(1.8)", stagger: 0.1 }, 0.2);
            if (table) tl.to(table, { y: 0, duration: 0.6, ease: "power3.out" }, 0.25);
            if (radio) tl.to(radio, { autoAlpha: 1, scale: 1, y: 0, duration: 0.75, ease: "back.out(1.7)" }, 0.5);
            if (sign) tl.to(sign, { y: 0, duration: 0.9, ease: "bounce.out" }, 0.7);
            if (mic) tl.to(mic, { autoAlpha: 1, y: 0, duration: 0.5, ease: "back.out(2)" }, 0.9);
            if (antenna) tl.to(antenna, { scale: 1, duration: 0.5, ease: "back.out(2)" }, 1.1);
            if (dialGlow) tl.to(dialGlow, { autoAlpha: 1, duration: 0.3 }, 1.3);
            tl.add(tune(98.3, 1.1, "power3.out"), 1.3);
            if (signLit) tl.to(signLit, { autoAlpha: 1, duration: 0.08, repeat: 3, yoyo: true }, 2.3).set(signLit, { autoAlpha: 1 });
          }),
        );

        /* ---------------- hover: the tuning knob, the houses ---------------- */
        let tuning = false;
        const onKnob = () => {
          if (tuning) return;
          tuning = true;
          const tl = gsap.timeline({ onComplete: () => void (tuning = false) });
          if (knob) tl.to(knob, { rotation: "+=220", svgOrigin: "288 332", duration: 1.4, ease: "power2.inOut" }, 0);
          tl.add(tune(105.6, 0.6), 0);
          if (staticBurst) tl.fromTo(staticBurst, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.06, repeat: 7, yoyo: true }, 0.15).set(staticBurst, { autoAlpha: 0 });
          tl.add(tune(98.3, 0.8, "back.out(1.6)"), 0.75);
          if (radio) tl.fromTo(radio, { rotation: 0 }, { rotation: 1.2, svgOrigin: "200 368", duration: 0.07, repeat: 5, yoyo: true }, 0.2);
          tl.add(playNotes(notes.length, 0.12), 1.2);
        };
        const houseHandlers = houses.map((house, i) => {
          const pop = house.querySelector<SVGGElement>("[data-pop]");
          return () => {
            if (gsap.isTweening(pop)) return;
            gsap.to(windowsOf(house), { attr: { fill: C.glow }, duration: 0.1, stagger: 0.04 });
            gsap.fromTo(house, { y: 0 }, { y: -6, duration: 0.18, yoyo: true, repeat: 1, ease: "power2.out" });
            if (pop)
              gsap
                .timeline()
                .fromTo(pop, { autoAlpha: 0, y: 0, scale: 0.4, svgOrigin: `${HOUSES[i].x + HOUSES[i].w / 2} ${HOUSES[i].y}` }, { autoAlpha: 1, y: -26, scale: 1, duration: 0.4, ease: "back.out(2.2)" })
                .to(pop, { autoAlpha: 0, y: -48, duration: 0.5, ease: "power1.in" }, "+=0.25");
          };
        });
        knob?.addEventListener("pointerenter", onKnob);
        houses.forEach((house, i) => house.addEventListener("pointerenter", houseHandlers[i]));

        /* ---------------- the pointer's parallax ---------------- */
        const movers = layers.map((layer) => ({
          depth: Number(layer.dataset.depth),
          x: gsap.quickTo(layer, "x", { duration: 0.8, ease: "power3.out" }),
          y: gsap.quickTo(layer, "y", { duration: 0.8, ease: "power3.out" }),
        }));
        const onMove = (e: PointerEvent) => {
          const r = root.getBoundingClientRect();
          const nx = (e.clientX - r.left) / r.width - 0.5;
          const ny = (e.clientY - r.top) / r.height - 0.5;
          movers.forEach((m) => (m.x(nx * m.depth * 14), m.y(ny * m.depth * 9)));
        };
        const onLeave = () => movers.forEach((m) => (m.x(0), m.y(0)));
        if (fine) {
          root.addEventListener("pointermove", onMove);
          root.addEventListener("pointerleave", onLeave);
        }

        return () => {
          stopIntro();
          document.removeEventListener("visibilitychange", onVisibility);
          knob?.removeEventListener("pointerenter", onKnob);
          houses.forEach((house, i) => house.removeEventListener("pointerenter", houseHandlers[i]));
          root.removeEventListener("pointermove", onMove);
          root.removeEventListener("pointerleave", onLeave);
          gsap.killTweensOf([...houses, ...allWindows, ...notes, knob, needle, freq, staticBurst, radio].filter(Boolean));
          freq.f = 98.3;
          showFreq();
        };
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref} role="img" aria-label={alt} className="absolute inset-0 overflow-hidden bg-[#2e4766]">
      <svg viewBox="0 0 650 450" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
        <defs>
          <filter id={`${uid}-lift`} x="-15%" y="-15%" width="130%" height="135%">
            <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#101826" floodOpacity="0.35" />
          </filter>
          <filter id={`${uid}-liftsm`} x="-20%" y="-20%" width="140%" height="150%">
            <feDropShadow dx="0" dy="2.5" stdDeviation="2" floodColor="#101826" floodOpacity="0.35" />
          </filter>
          <radialGradient id={`${uid}-glow`}>
            <stop offset="0" stopColor={C.glow} stopOpacity="0.75" />
            <stop offset="1" stopColor={C.glow} stopOpacity="0" />
          </radialGradient>
          <clipPath id={`${uid}-dial`}>
            <rect x="206" y="216" width="108" height="50" rx="8" />
          </clipPath>
        </defs>

        {/* ---------------- the evening sky ---------------- */}
        <g data-depth="0.2">
          <rect x="-20" y="-20" width="690" height="490" fill={C.sky} />
          <rect x="-20" y="-20" width="690" height="120" fill={C.skyHigh} />
          <circle cx="590" cy="66" r="26" fill={C.cream} />
          <circle cx="602" cy="58" r="23" fill={C.skyHigh} />
          {[
            [470, 40],
            [520, 110],
            [628, 140],
            [440, 150],
            [560, 24],
            [60, 30],
            [26, 120],
          ].map(([x, y], i) => (
            <path key={i} data-star d={`M${x} ${y - 4} L${x + 1.2} ${y - 1.2} L${x + 4} ${y} L${x + 1.2} ${y + 1.2} L${x} ${y + 4} L${x - 1.2} ${y + 1.2} L${x - 4} ${y} L${x - 1.2} ${y - 1.2} Z`} fill={C.glow} />
          ))}
        </g>

        {/* ---------------- the far skyline and a mast ---------------- */}
        <g data-depth="0.5">
          <g data-skyline>
            <path d="M380 372 V300 h24 v-40 h30 v20 h22 v-56 h26 v36 h30 v-24 h28 v44 h24 v-30 h26 v20 h20 V372 Z" fill={C.skylineDark} />
            <g stroke={C.skyline} strokeWidth="3" fill="none">
              <path d="M560 220 L572 150 L584 220 M564 198 H580 M567 176 H577" />
            </g>
            <circle cx="572" cy="148" r="3.5" fill={C.red} />
          </g>
        </g>

        {/* ---------------- the signal: paper arcs out of the aerial ---------------- */}
        <g data-depth="0.7">
          {ARCS.map((r) => (
            <path key={r} data-arc d={arc(r)} fill="none" stroke={C.cream} strokeWidth="4" strokeLinecap="round" opacity="0.12" />
          ))}
        </g>

        {/* ---------------- the town ---------------- */}
        <g data-depth="0.9">
          {HOUSES.map((h, i) => (
            <g key={i} data-house style={{ cursor: "pointer" }}>
              <g filter={liftSm}>
                <rect x={h.x} y={h.y} width={h.w} height={h.h} fill={h.body} />
                <path d={`M${h.x - 5} ${h.y + 2} L${h.x + h.w / 2} ${h.y - 24} L${h.x + h.w + 5} ${h.y + 2} Z`} fill={h.roof} />
              </g>
              {h.windows.map((w, k) => (
                <rect key={k} data-window x={w.x} y={w.y} width="13" height="16" rx="1.5" fill={k % 3 === 0 ? C.glow : C.windowOff} />
              ))}
              <g data-pop opacity="0">
                <MusicNote x={h.x + h.w / 2 - 6} y={h.y - 30} color={C.glow} />
              </g>
            </g>
          ))}
        </g>

        {/* ---------------- the table ---------------- */}
        <g data-depth="1.1">
          <g data-table>
            <rect x="-20" y="368" width="690" height="14" fill={C.kraft} />
            <rect x="-20" y="380" width="690" height="90" fill={C.kraftDark} />
            <rect x="-20" y="368" width="690" height="3" fill="#d9b48a" />
          </g>
        </g>

        {/* ---------------- ON AIR, hanging from the ceiling ---------------- */}
        <g data-depth="1.2">
          <g data-sign>
            <path d="M150 -10 L150 44 M250 -10 L250 44" stroke={C.creamDark} strokeWidth="1.5" />
            <g filter={lift}>
              <rect x="122" y="42" width="156" height="52" rx="10" fill={C.ink} />
            </g>
            <rect x="130" y="50" width="140" height="36" rx="6" fill="#3a3f4b" />
            <g data-sign-lit>
              <rect x="130" y="50" width="140" height="36" rx="6" fill={C.red} />
              <ellipse cx="200" cy="68" rx="110" ry="40" fill={`url(#${uid}-glow)`} opacity="0.5" />
            </g>
            <text x="200" y="77" textAnchor="middle" className="font-typewriter" fontSize="24" fontWeight="700" fill={C.cream} letterSpacing="5">
              ON AIR
            </text>
            <circle cx="150" cy="44" r="3" fill={C.mustard} />
            <circle cx="250" cy="44" r="3" fill={C.mustard} />
          </g>
        </g>

        {/* ---------------- the radio ---------------- */}
        <g data-depth="1.4">
          <g data-radio>
            {/* the aerial */}
            <g data-antenna>
              <line x1="306" y1="196" x2={TIP.x} y2={TIP.y} stroke={C.creamDark} strokeWidth="4" strokeLinecap="round" />
              <line x1="306" y1="196" x2="342" y2="149" stroke="#c9bda8" strokeWidth="6" strokeLinecap="round" />
              <circle cx={TIP.x} cy={TIP.y} r="6" fill={C.red} />
            </g>
            <g filter={lift}>
              <path d="M70 366 V236 Q70 176 200 172 Q330 176 330 236 V366 Z" fill={C.body} />
            </g>
            <path d="M82 356 V240 Q82 188 200 184 Q318 188 318 240 V356 Z" fill={C.bodyDark} />
            <path d="M90 350 V242 Q90 196 200 192 Q310 196 310 242 V350 Z" fill={C.cream} />
            {/* the speaker: slits cut into the card */}
            <path d="M100 344 V246 Q100 206 150 204 Q196 206 196 246 V344 Z" fill={C.kraft} />
            {Array.from({ length: 8 }, (_, i) => {
              const x = 110 + i * 10.6;
              return <rect key={i} x={r2(x)} y="222" width="5" height="114" rx="2.5" fill={C.bodyDark} opacity="0.75" />;
            })}
            {/* the dial, glowing */}
            <rect x="204" y="214" width="112" height="54" rx="9" fill={C.ink} />
            <g clipPath={`url(#${uid}-dial)`}>
              <rect x="206" y="216" width="108" height="50" fill="#f3cf7a" />
              <rect data-dial-glow x="206" y="216" width="108" height="50" fill={C.glow} />
              {Array.from({ length: 21 }, (_, i) => (
                <rect key={i} x={r2(needleX(88 + i) - 0.6)} y={i % 5 === 0 ? 240 : 246} width="1.2" height={i % 5 === 0 ? 16 : 10} fill={C.ink} opacity="0.7" />
              ))}
              {[88, 93, 98, 103, 108].map((f) => (
                <text key={f} x={needleX(f)} y="234" textAnchor="middle" className="font-typewriter" fontSize="8.5" fontWeight="700" fill={C.ink}>
                  {f}
                </text>
              ))}
              <rect data-needle x={NEEDLE_REST - 1.3} y="237" width="2.6" height="28" fill={C.red} />
            </g>
            {/* the frequency readout */}
            <rect x="214" y="276" width="92" height="26" rx="4" fill={C.ink} />
            <text data-readout x="260" y="294" textAnchor="middle" className="font-typewriter" fontSize="13" fontWeight="700" fill={C.glow} letterSpacing="1">
              98.3 FM
            </text>
            {/* the static that crackles when you retune */}
            <g data-static stroke={C.cream} strokeWidth="1.6" fill="none" strokeLinecap="round" opacity="0">
              <path d="M210 206 l6 -8 l6 8 l6 -8 l6 8 l6 -8 l6 8" />
              <path d="M262 206 l6 -8 l6 8 l6 -8 l6 8 l6 -8 l6 8" />
            </g>
            {/* the knobs: volume, and tuning (hover it) */}
            <g filter={liftSm}>
              <circle cx="232" cy="332" r="16" fill={C.ink} />
            </g>
            <rect x="231" y="318" width="2.5" height="10" rx="1.2" fill={C.cream} />
            <g filter={liftSm}>
              <circle cx="288" cy="332" r="18" fill={C.ink} />
            </g>
            <g data-knob style={{ cursor: "pointer" }}>
              <circle cx="288" cy="332" r="18" fill={C.ink} />
              <circle cx="288" cy="332" r="12" fill="#3a3f4b" />
              <rect x="286.8" y="316" width="2.6" height="11" rx="1.2" fill={C.mustard} />
            </g>
            <text x="232" y="362" textAnchor="middle" className="font-typewriter" fontSize="6.5" fontWeight="700" fill={C.ink} opacity="0.6" letterSpacing="1">
              VOL
            </text>
            <text x="288" y="362" textAnchor="middle" className="font-typewriter" fontSize="6.5" fontWeight="700" fill={C.ink} opacity="0.6" letterSpacing="1">
              TUNE
            </text>
            {/* feet */}
            <rect x="92" y="364" width="22" height="7" rx="2" fill={C.ink} />
            <rect x="286" y="364" width="22" height="7" rx="2" fill={C.ink} />
            {/* the notes it plays */}
            {NOTES.map((n, i) => (
              <g key={i} data-note opacity="0">
                <MusicNote x={n.x} y={n.y} color={i % 2 ? C.mustard : C.cream} double={n.kind === 1} />
              </g>
            ))}
          </g>
        </g>

        {/* ---------------- the mic on its stand ---------------- */}
        <g data-depth="1.8">
          <g data-mic>
            <g filter={lift}>
              <ellipse cx="364" cy="368" rx="26" ry="6" fill={C.ink} />
              <rect x="361" y="292" width="6" height="76" fill="#5b6577" />
              <rect x="348" y="226" width="32" height="64" rx="16" fill="#3f5b7f" />
            </g>
            {Array.from({ length: 5 }, (_, i) => (
              <rect key={i} x="352" y={238 + i * 8} width="24" height="2.5" rx="1.2" fill="#7d97bf" opacity="0.8" />
            ))}
            <rect x="344" y="276" width="40" height="8" rx="3" fill={C.red} />
          </g>
        </g>
      </svg>
      <PaperGrain className="opacity-25" />
    </div>
  );
}

/** A cut-paper music note (single or double). */
function MusicNote({ x, y, color, double = false }: { x: number; y: number; color: string; double?: boolean }) {
  return (
    <g fill={color}>
      <ellipse cx={x} cy={y + 16} rx="5.5" ry="4.2" transform={`rotate(-20 ${x} ${y + 16})`} />
      <rect x={x + 3.6} y={y} width="2" height="16" />
      {double ? (
        <>
          <ellipse cx={x + 14} cy={y + 13} rx="5.5" ry="4.2" transform={`rotate(-20 ${x + 14} ${y + 13})`} />
          <rect x={x + 17.6} y={y - 3} width="2" height="16" />
          <path d={`M${x + 3.6} ${y} L${x + 19.6} ${y - 3} L${x + 19.6} ${y + 2} L${x + 3.6} ${y + 5} Z`} />
        </>
      ) : (
        <path d={`M${x + 5.6} ${y} q8 4 6 12 q-1 -6 -6 -7 Z`} />
      )}
    </g>
  );
}

export default RadioScene;
