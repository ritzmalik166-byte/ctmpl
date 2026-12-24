"use client";

import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ScaledStage from "@/features/about/components/ScaledStage";
import { HANDWRITING } from "@/components/website/shared/handwriting";
import { findUs } from "../constants/contact.constants";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/*
 * The map is the live Google map (satellite, centred on the studio) laid on a
 * paper sheet tilted back like a map on a table: the iframe is drawn at a fixed
 * 1180 × 860 (so the studio and the roads always land on the same pixels) and
 * scaled onto the sheet. Everything on it is placed in those iframe px: the
 * route we drive, the car, the pin and the sign, and paper trees that stand up
 * off the sheet (each "standee" is turned back up by the sheet's own tilt).
 */
const MAP = { w: 1180, h: 860 };
/** The stage, in px; the sheet sits in it at K × the map's size. */
const STAGE = { w: 698, h: 560 };
const K = 0.56;
const SHEET = { x: (STAGE.w - MAP.w * K) / 2, y: 72, w: MAP.w * K, h: MAP.h * K };
/** The sheet's tilt back and its turn. */
const TILT = 52;
const TURN = -6;

/**
 * The drive in, traced along the roads of the map (scripts: a shortest path over
 * the road pixels of the same embed as a road map): down the main road from the
 * right edge, a right turn onto Corporate Park's loop road and up it to Tower A2.
 */
const ROUTE =
  "M1205 551 L1167.5 590.7 L1159.9 599.2 L1151.8 607.7 L1143.6 616.3 L1135.4 625 L1127.3 633.6 L1119.2 642.2 L1111 650.8 L1102.7 659.4 L1094.4 668 L1086.3 676.6 L1078.3 685.3 L1070.1 693.9 L1062 702.5 L1053.7 711 L1045 718.8 L1035.7 724 L1025.8 724.2 L1016.5 719.2 L1008.1 711.3 L1000.3 702.6 L992.9 693.7 L986.3 684.4 L980.3 674.9 L974.8 665.2 L969.5 655.4 L964.4 645.5 L958.9 635.8 L952.6 626.4 L945.7 617.2 L938.5 608.3 L930.8 599.4 L923.2 590.6 L915.5 581.8 L907.5 573.2 L899.3 564.8 L891.3 556.3 L883.3 547.7 L875 539.2 L866.6 530.9 L858.2 522.6 L849.8 514.5 L841.2 506.5 L832.5 498.4 L823.9 490.2 L815.2 482.3 L806.4 474.7 L797.5 467.1 L788.6 459.5 L779.8 451.8 L771.2 443.7 L762.8 435.4 L755.3 426.6 L749.3 417.2 L743.5 408.2 L735.9 401.3 L726.4 396.3 L716.6 391.1 L707.4 384.5 L699.6 376.9 L694.4 369.9 L693.4 368";
/** Where you start (on the main road) and the walk from the parked car to the door. */
const START = { x: 1167.5, y: 590.7 };
const WALK = "M688 372 Q 664 376 646 388 T 602 410";
const STUDIO = { x: 590, y: 418 };
/** Paper trees in the woods beside the road (never on it). */
const TREES = [
  { x: 885, y: 465, s: 1.05 },
  { x: 720, y: 565, s: 0.9 },
  { x: 1105, y: 470, s: 0.95 },
  { x: 440, y: 650, s: 1.1 },
  { x: 300, y: 560, s: 0.85 },
];
/** The car's top speed and how hard it slows for a bend (px of route per second at full speed). */
const CRUISE = 190;
const BRAKE = 35;

/** Something that stands up off the sheet at (x, y) in map px. */
function Standee({ x, y, w, h, children, className, ...data }: { x: number; y: number; w: number; h: number; children: ReactNode; className?: string; [k: `data-${string}`]: string | undefined }) {
  return (
    <div {...data} className="absolute size-0 transform-3d" style={{ left: x * K, top: y * K }}>
      <div className={`absolute bottom-0 origin-bottom ${className ?? ""}`} style={{ left: -w / 2, width: w, height: h, transform: `rotateX(${-TILT}deg)` }}>
        {children}
      </div>
    </div>
  );
}

function Tree({ s }: { s: number }) {
  return (
    <svg viewBox="0 0 40 60" className="size-full overflow-visible drop-shadow-[0_2px_1px_rgb(0_0_0/0.25)]" style={{ scale: s, transformOrigin: "50% 100%" }}>
      <rect x="17.5" y="40" width="5" height="20" rx="1.5" fill="#8a5a36" stroke="#fff" strokeWidth="1.5" />
      <circle cx="20" cy="24" r="17" fill="#5f9a55" stroke="#fff" strokeWidth="2.2" />
      <circle cx="13" cy="20" r="6" fill="#79b36c" />
    </svg>
  );
}

/** The car, from above, in paper (it faces right, along +x): drawn on the map, so the sheet's tilt gives it its depth. */
function Car() {
  return (
    <g>
      {/* its shadow, the headlights' glow ahead of it */}
      <rect x={-21} y={-9} width={44} height={22} rx={8} fill="rgb(0 0 0 / 0.38)" transform="translate(3 4)" />
      <path d="M22 -8 L58 -20 L58 20 L22 8Z" fill="url(#beam)" />
      {/* the body: white paper edge, red top, the roof a shade lighter, glass front and back */}
      <rect x={-22} y={-11} width={44} height={22} rx={8} fill="#fff" />
      <rect x={-20} y={-9} width={40} height={18} rx={6.5} fill="#d9483b" />
      <rect x={-8} y={-7.5} width={17} height={15} rx={4} fill="#ec6a5b" />
      <path d="M9 -7 Q14 -6 14 0 Q14 6 9 7Z" fill="#cfe3f0" />
      <path d="M-8 -6.5 Q-12 -5 -12 0 Q-12 5 -8 6.5Z" fill="#a9c6da" />
      <rect x={17} y={-7} width={3} height={4} rx={1} fill="#ffe08a" />
      <rect x={17} y={3} width={3} height={4} rx={1} fill="#ffe08a" />
      <rect x={-21} y={-7} width={2.5} height={4} rx={1} fill="#8b1d14" data-brake />
      <rect x={-21} y={3} width={2.5} height={4} rx={1} fill="#8b1d14" data-brake />
    </g>
  );
}

/**
 * 04 · Find us: the map. The paper sheet tilts back like a map on a table and
 * leans with the pointer. Scrolled into view, the studio's pin drops onto
 * Tower A2; then, again and again, a paper car drives in from Shahdara Rd,
 * drawing the route behind it, and stops at the door ("You've arrived!").
 * "Explore the live map" lays the sheet flat and hands the real Google map to
 * the visitor (pan, zoom, directions); "Back to the paper map" tilts it back.
 * Runs only on screen with the tab visible. Reduced motion: the sheet tilted,
 * the route drawn and the car at the door, still.
 */
function FindUsMap() {
  const { map } = findUs;
  const ref = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  const toggle = useRef<((on: boolean) => void) | null>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const one = <T extends Element = HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
      const sheet = one("[data-sheet]");
      const props = one("[data-props]");
      const overlay = one("[data-overlay]");
      const cover = one("[data-cover]");
      const route = gsap.utils.toArray<SVGPathElement>("[data-route]", root);
      const walk = one<SVGPathElement>("[data-walk]");
      const car = one<SVGGElement>("[data-car]");
      const brakes = gsap.utils.toArray<SVGElement>("[data-brake]", root);
      const pin = one("[data-pin]");
      const pinShadow = one<SVGEllipseElement>("[data-pin-shadow]");
      const sign = one("[data-sign]");
      const bubble = one("[data-bubble]");
      const trees = gsap.utils.toArray<HTMLElement>("[data-tree]", root);
      const guide = route[1];
      const len = guide.getTotalLength();
      const walkLen = walk.getTotalLength();

      /*
       * Drive it like a car: sample the route, find how sharply it bends along the way, and give
       * every stretch a speed: full on the straights, slower into and through the bends (looking a
       * little ahead, so it brakes before a turn and speeds up out of it), pulling away and pulling
       * up gently. The car always points along a heading smoothed over its own length, so it
       * steers through a turn instead of snapping round.
       */
      const STEP = 2;
      const n = Math.ceil(len / STEP);
      const pts = Array.from({ length: n + 1 }, (_, i) => guide.getPointAtLength(Math.min(len, i * STEP)));
      const heading = pts.map((_, i) => {
        const a = pts[Math.max(0, i - 6)];
        const b = pts[Math.min(n, i + 6)];
        return Math.atan2(b.y - a.y, b.x - a.x);
      });
      const unwrap = heading.slice();
      for (let i = 1; i <= n; i++) {
        let d = unwrap[i] - unwrap[i - 1];
        while (d > Math.PI) d -= 2 * Math.PI;
        while (d < -Math.PI) d += 2 * Math.PI;
        unwrap[i] = unwrap[i - 1] + d;
      }
      const bend = unwrap.map((_, i) => Math.abs(unwrap[Math.min(n, i + 4)] - unwrap[Math.max(0, i - 4)]) / (8 * STEP));
      const speed = bend.map((_, i) => {
        let k = 0;
        for (let j = i; j <= Math.min(n, i + 30); j++) k = Math.max(k, bend[j] * (1 - (j - i) / 40));
        const d = i * STEP;
        const pullAway = Math.min(1, 0.25 + d / 90);
        const pullUp = Math.min(1, 0.12 + (len - d) / 110);
        return Math.max(30, (CRUISE / (1 + k * BRAKE)) * Math.min(pullAway, pullUp));
      });
      const clock = [0];
      for (let i = 1; i <= n; i++) clock[i] = clock[i - 1] + (2 * STEP) / (speed[i] + speed[i - 1]);
      const tripTime = clock[n];
      let lastAngle = unwrap[0];
      const place = (t: number) => {
        let lo = 0;
        let hi = n;
        while (hi - lo > 1) {
          const mid = (lo + hi) >> 1;
          if (clock[mid] <= t) lo = mid;
          else hi = mid;
        }
        const f = clock[hi] > clock[lo] ? Math.min(1, Math.max(0, (t - clock[lo]) / (clock[hi] - clock[lo]))) : 0;
        const x = pts[lo].x + (pts[hi].x - pts[lo].x) * f;
        const y = pts[lo].y + (pts[hi].y - pts[lo].y) * f;
        const target = unwrap[lo] + (unwrap[hi] - unwrap[lo]) * f;
        lastAngle += (target - lastAngle) * 0.35;
        car.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${((lastAngle * 180) / Math.PI).toFixed(2)})`);
        // the route draws in right behind the car
        const done = (lo + f) * STEP;
        route.forEach((r) => r.setAttribute("stroke-dashoffset", String(len - done)));
        // brake lights while it slows
        const slowing = hi < n && speed[Math.min(n, hi + 8)] < speed[lo] * 0.92;
        brakes.forEach((b) => b.setAttribute("fill", slowing ? "#ff3b2f" : "#8b1d14"));
      };
      const settle = () => {
        lastAngle = unwrap[0];
      };

      const walkMask = one<SVGPathElement>("[data-walk-mask]");
      const walker = one<SVGCircleElement>("[data-walker]");
      route.forEach((r) => r.setAttribute("stroke-dasharray", `${len} ${len}`));
      walkMask.setAttribute("stroke-dasharray", `${walkLen} ${walkLen}`);
      const walkTo = (p: number) => {
        walkMask.setAttribute("stroke-dashoffset", String(walkLen * (1 - p)));
        const at = walk.getPointAtLength(walkLen * p);
        walker.setAttribute("cx", at.x.toFixed(1));
        walker.setAttribute("cy", at.y.toFixed(1));
      };

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: reduce)", () => {
        place(tripTime);
        walkTo(1);
        toggle.current = (on) => {
          setLive(on);
          gsap.set(sheet, { rotationX: on ? 0 : TILT, rotationZ: on ? 0 : TURN });
          gsap.set([props, overlay, cover], { autoAlpha: on ? 0 : 1 });
        };
        return () => (toggle.current = null);
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set(sheet, { rotationX: TILT, rotationZ: TURN });
        gsap.set(pin, { y: -170, autoAlpha: 0 });
        gsap.set(pinShadow, { scale: 0.3, opacity: 0, transformOrigin: "50% 50%" });
        gsap.set([sign, ...trees], { scaleY: 0, transformOrigin: "50% 100%" });
        gsap.set(bubble, { autoAlpha: 0, scale: 0.5, transformOrigin: "50% 100%" });
        gsap.set([car, walker], { autoAlpha: 0 });
        settle();
        place(0);
        walkTo(0);

        // the pin drops, the sign and the trees pop up
        const intro = gsap
          .timeline({ paused: true })
          .to(trees, { scaleY: 1, duration: 0.5, ease: "back.out(2.4)", stagger: 0.08 }, 0)
          .to(pin, { y: 0, autoAlpha: 1, duration: 0.9, ease: "bounce.out" }, 0.25)
          .to(pinShadow, { scale: 1, opacity: 1, duration: 0.9, ease: "bounce.out" }, 0.25)
          .to(sign, { scaleY: 1, duration: 0.55, ease: "back.out(2.2)" }, 0.9);

        // the drive (in real time along the route's speeds), the walk in, again and again
        const drive = { t: 0 };
        const stroll = { p: 0 };
        const arrive = tripTime + 0.2;
        const trip = gsap
          .timeline({ paused: true, repeat: -1, repeatDelay: 1, delay: 1.4 })
          .set(route, { opacity: 1 }, 0)
          .add(() => {
            settle();
            drive.t = 0;
            place(0);
            walkTo(0);
          }, 0)
          .to(car, { autoAlpha: 1, duration: 0.25 }, 0)
          .fromTo(drive, { t: 0 }, { t: tripTime, duration: tripTime, ease: "none", onUpdate: () => place(drive.t), immediateRender: false }, 0.05)
          // parked: out you get and walk to the door
          .to(walker, { autoAlpha: 1, duration: 0.2 }, arrive + 0.2)
          .fromTo(stroll, { p: 0 }, { p: 1, duration: 1.3, ease: "sine.inOut", onUpdate: () => walkTo(stroll.p), immediateRender: false }, arrive + 0.25)
          .to(walker, { autoAlpha: 0, duration: 0.2 }, arrive + 1.5)
          .fromTo(pin, { scaleY: 1 }, { scaleY: 0.85, duration: 0.14, yoyo: true, repeat: 3, transformOrigin: "50% 100%", immediateRender: false }, arrive + 1.45)
          .to(bubble, { autoAlpha: 1, scale: 1, duration: 0.45, ease: "back.out(2)" }, arrive + 1.5)
          .to(bubble, { autoAlpha: 0, scale: 0.8, duration: 0.3 }, arrive + 4.2)
          .to([car, route, walkMask], { autoAlpha: 0, duration: 0.4 }, arrive + 4.3)
          .set(walkMask, { autoAlpha: 1 }, arrive + 4.75);

        // the sheet leans with the pointer
        const leanX = gsap.quickTo(sheet, "rotationX", { duration: 0.8, ease: "power3.out" });
        const leanZ = gsap.quickTo(sheet, "rotationZ", { duration: 0.8, ease: "power3.out" });
        let flat = false;
        const onMove = (e: PointerEvent) => {
          if (flat || e.pointerType !== "mouse") return;
          const r = root.getBoundingClientRect();
          const dx = (e.clientX - r.left) / r.width - 0.5;
          const dy = (e.clientY - r.top) / r.height - 0.5;
          leanX(TILT - dy * 8);
          leanZ(TURN + dx * 7);
        };
        const onLeave = () => {
          if (flat) return;
          leanX(TILT);
          leanZ(TURN);
        };
        root.addEventListener("pointermove", onMove);
        root.addEventListener("pointerleave", onLeave);

        let introPlayed = false;
        let onScreen = false;
        const sync = () => {
          const run = onScreen && !document.hidden && !flat;
          if (run && !introPlayed) {
            introPlayed = true;
            intro.play();
          }
          trip.paused(!run);
        };
        const st = ScrollTrigger.create({ trigger: root, start: "top 80%", end: "bottom top", onToggle: (self) => ((onScreen = self.isActive), sync()) });
        document.addEventListener("visibilitychange", sync);

        toggle.current = (on) => {
          flat = on;
          setLive(on);
          sync();
          gsap.to(sheet, { rotationX: on ? 0 : TILT, rotationZ: on ? 0 : TURN, duration: 1, ease: "power3.inOut", overwrite: true });
          gsap.to([props, overlay], { autoAlpha: on ? 0 : 1, duration: on ? 0.35 : 0.5, delay: on ? 0 : 0.6 });
          gsap.to(cover, { autoAlpha: on ? 0 : 1, x: on ? -60 : 0, rotation: on ? -8 : -2, duration: 0.5, ease: "power2.inOut" });
        };

        return () => {
          st.kill();
          intro.kill();
          trip.kill();
          document.removeEventListener("visibilitychange", sync);
          root.removeEventListener("pointermove", onMove);
          root.removeEventListener("pointerleave", onLeave);
          toggle.current = null;
        };
      });
    },
    { scope: ref },
  );

  const pinW = 58;
  const pinH = 82;

  return (
    <div>
      <div ref={ref} className="relative">
        <ScaledStage width={STAGE.w} height={STAGE.h}>
          <div className="relative size-full" style={{ perspective: 1500, perspectiveOrigin: "50% 0%" }}>
            {/* the table's shadow under the sheet */}
            <div
              aria-hidden="true"
              className="absolute rounded-[50%] bg-[rgb(61_41_20/0.18)] blur-[22px]"
              style={{ left: SHEET.x + 30, top: SHEET.y + SHEET.h * 0.42, width: SHEET.w - 60, height: SHEET.h * 0.55 }}
            />

            <div
              data-sheet
              className="absolute transform-3d"
              style={{ left: SHEET.x, top: SHEET.y, width: SHEET.w, height: SHEET.h, transformOrigin: "50% 60%", transform: `rotateX(${TILT}deg) rotateZ(${TURN}deg)` } as CSSProperties}
            >
              {/* the paper's thickness along its near edge */}
              <div aria-hidden="true" className="absolute inset-x-0 top-full h-[12px] origin-top bg-linear-to-b from-[#e9dcc4] to-[#cdbd9f]" style={{ transform: "rotateX(-90deg)" }} />

              {/* the face: the live map, the route and the paper's folds */}
              <div className="absolute inset-0 overflow-hidden rounded-[6px] bg-[#cfc6b4] shadow-[0_18px_40px_rgb(61_41_20/0.25)]">
                <div className="absolute top-0 left-0 origin-top-left" style={{ width: MAP.w, height: MAP.h, scale: K }}>
                  <iframe
                    src={map.embed}
                    title="Google map: Creative Thinks Media, Tower A2, Corporate Park, Sector 142, Noida"
                    width={MAP.w}
                    height={MAP.h}
                    loading="lazy"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                    tabIndex={live ? 0 : -1}
                    className={`block border-0 ${live ? "" : "pointer-events-none"}`}
                  />
                  <svg data-overlay aria-hidden="true" viewBox={`0 0 ${MAP.w} ${MAP.h}`} className="pointer-events-none absolute inset-0 size-full">
                    {/* the route: a white casing and the red line, drawn as the car drives */}
                    <path data-route d={ROUTE} fill="none" stroke="#fffaf1" strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" />
                    <path data-route d={ROUTE} fill="none" stroke="#2f6fd6" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
                    <circle cx={START.x} cy={START.y} r={15} fill="#2f6fd6" stroke="#fff" strokeWidth={5} />
                    <defs>
                      <linearGradient id="beam" x1="0" x2="1">
                        <stop offset="0" stopColor="#fff3b0" stopOpacity="0.75" />
                        <stop offset="1" stopColor="#fff3b0" stopOpacity="0" />
                      </linearGradient>
                      <mask id="walk-mask" maskUnits="userSpaceOnUse" x="0" y="0" width={MAP.w} height={MAP.h}>
                        <path data-walk-mask d={WALK} fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" />
                      </mask>
                    </defs>
                    {/* the walk from the car to the door, dotted */}
                    <path data-walk d={WALK} fill="none" stroke="#fffaf1" strokeWidth={6} strokeLinecap="round" strokeDasharray="0.1 13" mask="url(#walk-mask)" />
                    <circle data-walker cx={688} cy={372} r={7} fill="#1b2150" stroke="#fff" strokeWidth={3} />
                    <g data-car>
                      <g transform="scale(1.45)">
                        <Car />
                      </g>
                    </g>
                    <ellipse data-pin-shadow cx={STUDIO.x} cy={STUDIO.y + 2} rx={26} ry={10} fill="rgb(0 0 0 / 0.4)" />
                  </svg>
                </div>
                {/* the folds of a paper map, and its white border */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-opacity duration-500"
                  style={{
                    opacity: live ? 0 : 1,
                    background:
                      "linear-gradient(90deg, transparent 32.8%, rgb(255 255 255 / 0.22) 33.3%, rgb(0 0 0 / 0.14) 33.8%, transparent 35%, transparent 65.8%, rgb(0 0 0 / 0.12) 66.3%, rgb(255 255 255 / 0.2) 66.8%, transparent 68%), linear-gradient(180deg, transparent 48.6%, rgb(255 255 255 / 0.22) 49.4%, rgb(0 0 0 / 0.14) 50.2%, transparent 52%)",
                  }}
                />
                <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[6px] border-[7px] border-[#fffaf1]" />
              </div>

              {/* a paper note pinned over the map's corner card */}
              <div
                data-cover
                aria-hidden="true"
                className="absolute top-[3px] left-[3px] w-[152px] -rotate-2 rounded-[3px] bg-index-card px-3 pt-2.5 pb-2 shadow-[0_6px_14px_rgb(61_41_20/0.22)]"
              >
                <p className="font-inter text-[12.5px] leading-[15px] font-bold text-ink-warm">{map.name}</p>
                <p className={`${HANDWRITING} mt-1 text-[15px] leading-[17px] font-bold text-marker-navy`}>{map.floor}</p>
                <span className="absolute -top-1.5 left-[calc(50%-24px)] h-3 w-12 rotate-3 bg-[#f3e3b5]/85" />
              </div>

              {/* what stands up off the sheet */}
              <div data-props aria-hidden="true" className="pointer-events-none absolute inset-0 transform-3d">
                {TREES.map((t, i) => (
                  <Standee key={i} data-tree="" x={t.x} y={t.y} w={40} h={60}>
                    <Tree s={t.s} />
                  </Standee>
                ))}
                <Standee x={STUDIO.x + 92} y={STUDIO.y + 22} w={118} h={84}>
                  <div data-sign className="relative size-full">
                    <span className="absolute bottom-0 left-[14px] h-[64px] w-[4px] rounded-full bg-[#8a5a36]" />
                    <div className="absolute top-0 left-[6px] rotate-[-3deg] rounded-[4px] border-2 border-white bg-[#1b2150] px-2 py-1 shadow-[0_3px_6px_rgb(0_0_0/0.3)]">
                      <p className="font-inter text-[9px] leading-[11px] font-black tracking-[0.6px] text-white uppercase">Tower A2</p>
                      <p className={`${HANDWRITING} text-[12px] leading-[13px] font-bold text-[#f3e3b5]`}>7th floor</p>
                    </div>
                  </div>
                </Standee>
                <Standee x={STUDIO.x} y={STUDIO.y} w={pinW} h={pinH}>
                  <div data-pin className="relative size-full">
                    <svg viewBox="0 0 58 82" className="size-full overflow-visible drop-shadow-[0_5px_4px_rgb(0_0_0/0.35)]">
                      <path d="M29 80 C 24 64 4 50 4 28 a25 25 0 0 1 50 0 c 0 22 -20 36 -25 52z" fill="#d9483b" stroke="#fff" strokeWidth="3" />
                      <circle cx="29" cy="28" r="15" fill="#fff" />
                      <text x="29" y="32.5" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1b2150" fontFamily="var(--font-inter), sans-serif">
                        CTM
                      </text>
                    </svg>
                    {/* the arrival note over it */}
                    <div
                      data-bubble
                      className="absolute bottom-[calc(100%+8px)] left-1/2 w-max -translate-x-1/2 rounded-[10px] border-2 border-[#ead9bf] bg-[#fffaf1] px-2.5 py-1.5 text-center shadow-[0_6px_12px_rgb(61_41_20/0.25)]"
                    >
                      <p className="font-inter text-[11px] leading-[13px] font-black text-[#3c9a5f]">{map.arrived[0]}</p>
                      <p className={`${HANDWRITING} text-[13px] leading-[15px] font-bold text-[#1b2150]`}>{map.arrived[1]}</p>
                      <span className="absolute -bottom-[6px] left-[calc(50%-5px)] size-[10px] rotate-45 border-r-2 border-b-2 border-[#ead9bf] bg-[#fffaf1]" />
                    </div>
                  </div>
                </Standee>
              </div>
            </div>
          </div>
        </ScaledStage>
      </div>

      {/* hand the real map over, or open it in Google Maps */}
      <div className="mt-4 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
        <button
          type="button"
          aria-pressed={live}
          onClick={() => (toggle.current ? toggle.current(!live) : setLive(!live))}
          className="flex h-11 cursor-pointer items-center gap-2 rounded-full bg-index-card px-5 font-inter text-[14px] font-bold text-ink shadow-[0_3px_8px_rgb(61_41_20/0.12)] ring-1 ring-[#e2d6c3] transition-[transform,background-color] duration-300 outline-none hover:-translate-y-0.5 hover:bg-white focus-visible:ring-2 focus-visible:ring-brand-red"
        >
          <span aria-hidden="true">{live ? "🗺️" : "🧭"}</span>
          {live ? "Back to the paper map" : "Explore the live map"}
        </button>
        <a
          href={map.action.href} title={map.action.label}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-11 items-center rounded-full bg-linear-to-r from-[#d9483b] to-[#c2603e] px-6 font-inter text-[14px] font-bold text-white shadow-[0_6px_14px_rgb(194_96_62/0.35)] transition-transform duration-300 hover:-translate-y-0.5"
        >
          {map.action.label} <span aria-hidden="true">↗</span>
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>
    </div>
  );
}

export default FindUsMap;
