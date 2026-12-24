"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { floorHref, floors } from "@/features/service-floor/constants/floors";
import { dialerContent, heroContent } from "../constants/service.constants";
import { navigationServices } from "@/config/navigation";
import { MenuServiceIcon } from "@/components/website/layout/menu/MenuServices";
import baseImg from "@/public/images/website/services/dialer/base.webp";
import handImg from "@/public/images/website/services/dialer/hand.webp";
import stopImg from "@/public/images/website/services/dialer/stop.webp";
import browLImg from "@/public/images/website/services/dialer/brow-l.webp";
import browRImg from "@/public/images/website/services/dialer/brow-r.webp";
import btn1 from "@/public/images/website/services/dialer/btn-1.webp";
import btn2 from "@/public/images/website/services/dialer/btn-2.webp";
import btn3 from "@/public/images/website/services/dialer/btn-3.webp";
import btn4 from "@/public/images/website/services/dialer/btn-4.webp";
import btn5 from "@/public/images/website/services/dialer/btn-5.webp";
import btn6 from "@/public/images/website/services/dialer/btn-6.webp";
import btn7 from "@/public/images/website/services/dialer/btn-7.webp";
import btn8 from "@/public/images/website/services/dialer/btn-8.webp";
import btn9 from "@/public/images/website/services/dialer/btn-9.webp";
import btn10 from "@/public/images/website/services/dialer/btn-10.webp";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/*
 * The receptionist on the rotary phone (public/images/website/services/
 * services.png, 1127 × 1396), cut into layers in .../services/dialer: the base
 * (the dial's ten buttons painted out with its purple, both brows painted out),
 * the ten buttons (68 × 68, centred on their discs; button 7's finger hole
 * filled from button 8), the hand on the dial (feathered up the wrist), the
 * finger hole she dials from, and the brows. Coordinates are the creative's
 * own pixels.
 */
const STAGE = { w: 1127, h: 1396 };
const BUTTONS = [btn1, btn2, btn3, btn4, btn5, btn6, btn7, btn8, btn9, btn10].map((b) => b.src);
const BTN = 68;

/** The dial: the buttons' ring, the angle of button 1 (clockwise from 12 o'clock), and the slot under her finger. */
const DIAL = { cx: 820.1, cy: 490.1, r: 97.2, a0: 4.2, step: 36, slot: 6 };
/** The ring's turn that brings button `i` (0-based) under her finger. */
const turnFor = (i: number) => (DIAL.slot - i) * DIAL.step;
function at(i: number, turn: number) {
  const t = ((DIAL.a0 + i * DIAL.step + turn) * Math.PI) / 180;
  return [DIAL.cx + DIAL.r * Math.sin(t), DIAL.cy - DIAL.r * Math.cos(t)] as const;
}
const SLOT = at(DIAL.slot, 0);

const IMG = {
  hand: { x: 596, y: 515, w: 144, h: 105 },
  stop: { x: 700, y: 540, w: 36, h: 36 },
  browL: { x: 344, y: 117, w: 46, h: 25 },
  browR: { x: 398, y: 133, w: 30, h: 16 },
};

/** Her eyes: the opening, and the lid (its lower edge is the closed lash line) that drops over it by `lift`. */
const EYES = [
  {
    open: "342.5,151 346,148.6 352,147.2 359,146.9 365.5,147.8 371,150 375.5,154 375.5,158 372,161 366,163.6 359,164 352.5,162 347.5,158 344,154",
    lid: "M336 124 H381 V156 Q368 167.5 357.5 165.8 Q347 163.8 337 151 Z",
    lash: "M336 146.5 Q339.5 149 341.5 151 Q349 161.5 357.5 164.6 Q368 166.2 376.5 156",
    lift: 22,
    stops: ["#e9ad80", "#f6bd91"],
  },
  {
    open: "390.5,166.8 394.5,163.8 400,162.9 405.5,163.1 410,164.4 412.5,166.8 412,170 408.5,173.2 402,174.4 396,173 392,170.2",
    lid: "M386 148 H416 V168 Q409.5 177 401.5 175.6 Q394 174.4 388 166.5 Z",
    lash: "M390 167.2 Q396 174.2 402 175 Q409 175.4 413.2 168.6",
    lift: 17,
    stops: ["#ebb084", "#f5bb8f"],
  },
];

/** An eye opening's polygon pushed out from its centre, so the lid also covers the soft rim of the white. */
function grow(points: string, k: number) {
  const p = points.split(" ").map((xy) => xy.split(",").map(Number));
  const cx = p.reduce((s, [x]) => s + x, 0) / p.length;
  const cy = p.reduce((s, [, y]) => s + y, 0) / p.length;
  return p.map(([x, y]) => `${(cx + (x - cx) * k).toFixed(1)},${(cy + (y - cy) * k).toFixed(1)}`).join(" ");
}

/** Each floor's paper tile on the call card: the same drawing and colours as its desk in the site menu (Creative Agency has its own). */
type Tile = { icon: Parameters<typeof MenuServiceIcon>[0]["icon"]; color: string; shade: string };
const TILES: Record<string, Tile> = Object.fromEntries(
  floors.map((f) => {
    const s = navigationServices.find((n) => n.href === floorHref(f.slug));
    return [f.slug, s ? { icon: s.icon, color: s.color, shade: s.shade } : { icon: "palette", color: "#c2453a", shade: "#8c2a22" }];
  }),
);

/** Where the card above the phone sits, as % of the stage. */
const CARD = { left: (548 / STAGE.w) * 100, bottom: ((STAGE.h - 290) / STAGE.h) * 100, width: (572 / STAGE.w) * 100, tail: ((832 - 548) / 572) * 100 };

/**
 * 01 · The services hero's picture: our receptionist on a paper rotary phone
 * whose ten buttons are our ten floors. Every few seconds she presses the
 * finger hole and the dial springs round one notch, bringing the next service
 * under her finger; the card above the phone shows that service and links to
 * its page. Pick a button on the dial to dial it yourself (the dial springs
 * the short way round); hovering the scene or focusing in it holds the dial.
 * She blinks on her own clock and her brows lift each time a call connects.
 * Reduced motion: no spinning or blinking; picking a button still changes the card.
 */
function HeroScene() {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [dialing, setDialing] = useState(false);
  const dialTo = useRef<(i: number, by: "auto" | "pick") => void>(() => {});
  const pickRef = useRef<(i: number) => void>((i) => dialTo.current(i, "pick"));

  const turn0 = turnFor(0);

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe) return;
      const one = <T extends Element = SVGGElement>(sel: string) => root.querySelector<T>(sel)!;
      const btns = Array.from(root.querySelectorAll<SVGGElement>("[data-btn]"));
      const hand = one("[data-hand]");
      const stop = one("[data-stop]");
      const glow = one("[data-glow]");
      const lids = Array.from(root.querySelectorAll<SVGGElement>("[data-lid]"));
      const brows = Array.from(root.querySelectorAll<SVGGElement>("[data-brow]"));

      const dial = { turn: turn0, index: 0 };
      const place = () =>
        btns.forEach((b, i) => {
          const [x, y] = at(i, dial.turn);
          b.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
        });

      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let spin: gsap.core.Timeline | null = null;

      dialTo.current = contextSafe((i: number, by: "auto" | "pick") => {
        if (i === dial.index && by === "pick") return;
        // the auto dial always springs one notch the same way; a pick takes the short way round
        let delta = turnFor(i) - dial.turn;
        delta = by === "auto" ? -DIAL.step : ((((delta + 180) % 360) + 360) % 360) - 180;
        dial.index = i;
        if (still) {
          dial.turn += delta;
          place();
          setActive(i);
          return;
        }
        spin?.progress(1);
        const steps = Math.max(1, Math.round(Math.abs(delta) / DIAL.step));
        const back = -Math.sign(delta) * 7;
        const from = dial.turn;
        setDialing(true);
        spin = gsap
          .timeline({ onComplete: () => void (spin = null) })
          // she presses into the finger hole…
          .to(hand, { x: 1.6, y: 0.9, duration: 0.14, ease: "power2.in" }, 0)
          .to(stop, { scale: 0.93, svgOrigin: `${IMG.stop.x + 18} ${IMG.stop.y + 18}`, duration: 0.14, ease: "power2.in" }, 0)
          .to(glow, { opacity: 0, duration: 0.15 }, 0)
          // …the dial winds back against the spring…
          .to(dial, { turn: from + back, duration: 0.22, ease: "power2.out", onUpdate: place }, 0.08)
          // …and springs round to the new number
          .to(dial, { turn: from + delta, duration: 0.95 + steps * 0.12, ease: "elastic.out(1, 0.42)", onUpdate: place }, 0.3)
          .to(hand, { x: 0, y: 0, duration: 0.35, ease: "back.out(2)" }, 0.34)
          .to(stop, { scale: 1, svgOrigin: `${IMG.stop.x + 18} ${IMG.stop.y + 18}`, duration: 0.35, ease: "back.out(2)" }, 0.34)
          .add(() => setActive(i), 0.6 + steps * 0.06)
          .add(() => {
            setDialing(false);
            brows.forEach((b, k) => gsap.timeline().to(b, { y: k ? -2 : -2.6, rotation: k ? 1.5 : -1.5, svgOrigin: k ? "411 141" : "366 130", duration: 0.22, ease: "back.out(2.5)" }).to(b, { y: 0, rotation: 0, duration: 0.5, ease: "power2.inOut" }, "+=0.55"));
          }, 0.75 + steps * 0.08)
          .to(glow, { opacity: 1, duration: 0.4, ease: "power2.out" }, 0.8 + steps * 0.08);
      });

      if (still) return;

      /* ---------------- face ---------------- */
      const blink = (slow = 1) => {
        const tl = gsap.timeline();
        lids.forEach((lid, k) =>
          tl.to(lid, { y: EYES[k].lift, duration: 0.07 * slow, ease: "power2.in" }, 0).to(lid, { y: 0, duration: 0.14 * slow, ease: "power2.out" }, 0.1 * slow),
        );
        brows.forEach((b) => tl.to(b, { y: "+=0.9", duration: 0.07 * slow, ease: "power2.in" }, 0).to(b, { y: "-=0.9", duration: 0.16 * slow, ease: "power2.out" }, 0.1 * slow));
        return tl;
      };

      let running = false;
      let held = false;
      const blinkLoop = contextSafe(() => {
        if (running) {
          blink();
          if (Math.random() < 0.22) gsap.delayedCall(0.3, () => void blink());
        }
        gsap.delayedCall(2.2 + Math.random() * 2.8, blinkLoop);
      });

      /* ---------------- the auto dial ---------------- */
      let next: gsap.core.Tween | null = null;
      const queue = contextSafe((wait = 3.6) => {
        next?.kill();
        next = gsap.delayedCall(wait, () => {
          if (running && !held) dialTo.current((dial.index + 1) % floors.length, "auto");
          queue();
        });
      });
      // a pick waits a little longer before the dial moves on
      const pick = (i: number) => {
        dialTo.current(i, "pick");
        queue(6);
      };
      pickRef.current = pick;

      const hold = () => void (held = true);
      const release = () => void (held = root.matches(":hover") || root.contains(document.activeElement));
      root.addEventListener("pointerenter", hold);
      root.addEventListener("pointerleave", release);
      root.addEventListener("focusin", hold);
      const blur = () => requestAnimationFrame(release);
      root.addEventListener("focusout", blur);

      let entered = false;
      let onScreen = true;
      const breathe = gsap.to(glow, { scale: 1.06, svgOrigin: `${SLOT[0]} ${SLOT[1]}`, duration: 1.2, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true });
      const sync = () => {
        running = entered && onScreen && !document.hidden;
        if (running) breathe.play();
        else breathe.pause();
      };
      const st = ScrollTrigger.create({ trigger: root, start: "top bottom", end: "bottom top", onToggle: (self) => ((onScreen = self.isActive), sync()) });
      document.addEventListener("visibilitychange", sync);
      blinkLoop();
      const stopWaiting = afterIntro(
        contextSafe(() => {
          entered = true;
          sync();
          queue(2.4);
        }),
      );

      return () => {
        stopWaiting();
        st.kill();
        document.removeEventListener("visibilitychange", sync);
        root.removeEventListener("pointerenter", hold);
        root.removeEventListener("pointerleave", release);
        root.removeEventListener("focusin", hold);
        root.removeEventListener("focusout", blur);
      };
    },
    { scope: ref },
  );

  const pick = useCallback((i: number) => pickRef.current(i), []);
  const onKey = (i: number) => (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      pick(i);
    }
  };

  // swap the card's copy with a little flip each time a call connects
  const card = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) return void (first.current = false);
    if (!card.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(card.current, { rotationX: -55, y: 10, autoAlpha: 0.2 }, { rotationX: 0, y: 0, autoAlpha: 1, duration: 0.55, ease: "back.out(1.8)", transformPerspective: 600, transformOrigin: "50% 100%" });
  }, [active]);

  const floor = floors[active];
  const number = String(floor.number).padStart(2, "0");
  const tile = TILES[floor.slug];

  return (
    <div ref={ref} role="group" aria-label={heroContent.sceneAlt} className="relative w-full @container" style={{ aspectRatio: `${STAGE.w} / ${STAGE.h}` }}>
      <style>{`[data-btn]{cursor:pointer;outline:none}[data-btn] [data-face]{transition:scale .25s cubic-bezier(.34,1.56,.64,1);transform-box:fill-box;transform-origin:center}[data-btn]:hover [data-face]{scale:1.07}[data-btn] [data-ring]{opacity:0;transition:opacity .2s}[data-btn]:focus-visible [data-ring]{opacity:1}@keyframes dialer-dots{0%,100%{opacity:.25}50%{opacity:1}}`}</style>
      <div className="absolute top-0 left-0 origin-top-left" style={{ width: STAGE.w, height: STAGE.h, transform: `scale(tan(atan2(100cqw, ${STAGE.w}px)))` }}>
        <svg width={STAGE.w} height={STAGE.h} viewBox={`0 0 ${STAGE.w} ${STAGE.h}`} className="absolute inset-0 overflow-visible">
          <defs>
            <filter id="dialer-shadow" x="-20%" y="-20%" width="140%" height="150%">
              <feDropShadow dx="0" dy="2.2" stdDeviation="1.8" floodColor="#4a2f52" floodOpacity="0.38" />
            </filter>
            <filter id="dialer-soft" x="-10%" y="-20%" width="120%" height="140%">
              <feGaussianBlur stdDeviation="0.7" />
            </filter>
            <radialGradient id="dialer-glow">
              <stop offset="0.62" stopColor="#fff4c9" stopOpacity="0" />
              <stop offset="0.8" stopColor="#ffe08a" stopOpacity="0.9" />
              <stop offset="1" stopColor="#ffd25e" stopOpacity="0" />
            </radialGradient>
            {EYES.map((eye, k) => (
              <g key={k}>
                <mask id={`dialer-eye-${k}`} maskUnits="userSpaceOnUse" x="320" y="110" width="110" height="80">
                  <polygon points={grow(eye.open, 1.14)} fill="#fff" filter="url(#dialer-soft)" />
                </mask>
                <linearGradient id={`dialer-lid-${k}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0.55" stopColor={eye.stops[0]} />
                  <stop offset="0.9" stopColor={eye.stops[1]} />
                </linearGradient>
              </g>
            ))}
          </defs>

          <image href={baseImg.src} x={0} y={0} width={STAGE.w} height={STAGE.h} aria-hidden="true" />

          {/* the brows, lifted off so they can move */}
          <g data-brow aria-hidden="true">
            <image href={browLImg.src} x={IMG.browL.x} y={IMG.browL.y} width={IMG.browL.w} height={IMG.browL.h} />
          </g>
          <g data-brow aria-hidden="true">
            <image href={browRImg.src} x={IMG.browR.x} y={IMG.browR.y} width={IMG.browR.w} height={IMG.browR.h} />
          </g>

          {/* eyelids */}
          {EYES.map((eye, k) => (
            <g key={k} mask={`url(#dialer-eye-${k})`} aria-hidden="true">
              <g data-lid>
                <g transform={`translate(0 ${-eye.lift})`}>
                  <path d={eye.lid} fill={`url(#dialer-lid-${k})`} />
                  <path d={eye.lash} fill="none" stroke="#2f1a12" strokeWidth={1.9} strokeLinecap="round" />
                </g>
              </g>
            </g>
          ))}

          {/* the glow on the slot under her finger */}
          <circle data-glow cx={SLOT[0]} cy={SLOT[1]} r={44} fill="url(#dialer-glow)" aria-hidden="true" />

          {/* the dial's ten buttons, one per floor; they orbit the hub and stay upright */}
          {floors.map((f, i) => {
            const [x, y] = at(i, turn0);
            return (
              <g
                key={f.slug}
                data-btn={i}
                role="button"
                tabIndex={0}
                aria-label={`${dialerContent.pick} floor ${String(f.number).padStart(2, "0")} · ${f.name}`}
                aria-pressed={active === i}
                transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`}
                onClick={() => pick(i)}
                onKeyDown={onKey(i)}
              >
                <g data-face>
                  <image href={BUTTONS[i]} x={-BTN / 2} y={-BTN / 2} width={BTN} height={BTN} filter="url(#dialer-shadow)" />
                  <circle data-ring r={33} fill="none" stroke="#2f5fd0" strokeWidth={3} />
                </g>
              </g>
            );
          })}

          {/* the finger hole and her hand, over the dial */}
          <g data-stop aria-hidden="true">
            <image href={stopImg.src} x={IMG.stop.x} y={IMG.stop.y} width={IMG.stop.w} height={IMG.stop.h} />
          </g>
          <g data-hand aria-hidden="true" className="pointer-events-none">
            <image href={handImg.src} x={IMG.hand.x} y={IMG.hand.y} width={IMG.hand.w} height={IMG.hand.h} />
          </g>
        </svg>
      </div>

      {/* the call card above the phone */}
      <div className="absolute left-(--l) w-(--w) @max-sm:left-[46%] @max-sm:w-[53.5%]" style={{ "--l": `${CARD.left}%`, "--w": `${CARD.width}%`, bottom: `${CARD.bottom}%` } as CSSProperties}>
        <div ref={card}>
          <Link
            href={floorHref(floor.slug)} title={floor.name}
            aria-live="polite"
            className="group relative flex items-center gap-[3.2cqw] rounded-[2.4cqw] border-2 border-[#e8cf9f] bg-notepaper px-[3.2cqw] py-[2.6cqw] shadow-[0_10px_24px_rgb(61_41_20/0.16)] outline-offset-4 transition-[translate,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_16px_30px_rgb(61_41_20/0.22)] focus-visible:outline-3 focus-visible:outline-royal-blue"
          >
            {/* the floor's service tile, as on its desk in the site menu: a coloured paper square over its darker, tilted shadow */}
            <span aria-hidden="true" className="relative block size-[12.5cqw] shrink-0">
              <span className="absolute inset-0 translate-x-[0.9cqw] translate-y-[0.9cqw] rotate-6 rounded-[1.8cqw]" style={{ backgroundColor: tile.shade }} />
              <span className="absolute inset-0 rounded-[1.8cqw] bg-[url(/images/website/menu/paper-22.webp)] bg-cover bg-blend-multiply p-[2.6cqw] shadow-[0_2px_3px_rgb(64_41_20/0.2)]" style={{ backgroundColor: tile.color }}>
                <MenuServiceIcon icon={tile.icon} />
              </span>
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center justify-between gap-[1.2cqw] font-inter text-[max(9px,2cqw)] leading-none font-bold tracking-[0.12em] whitespace-nowrap uppercase">
                <span className="text-terracotta-deep">Floor {number}</span>
                <span className="flex items-center gap-[1cqw] text-[#7d756e]">
                  <span className={`inline-block size-[1.4cqw] min-h-1.5 min-w-1.5 rounded-full ${dialing ? "bg-[#e2b24a]" : "bg-[#3f9b62]"}`} style={dialing ? { animation: "dialer-dots .6s ease-in-out infinite" } : undefined} />
                  <span className="@max-sm:sr-only">{dialing ? `${dialerContent.dialing}…` : dialerContent.connected}</span>
                </span>
              </span>
              <span className="mt-[1.4cqw] block font-instrument text-[max(15px,4.3cqw)] leading-[1.1] font-bold text-ink">{floor.name}</span>
              <span className="mt-[1cqw] block font-inter text-[max(11px,2.5cqw)] leading-[1.4] text-stone">{dialerContent.lines[floor.slug]}</span>
              <span className="mt-[1.4cqw] inline-flex items-center gap-1 font-inter text-[max(11px,2.4cqw)] leading-none font-semibold text-marker-navy group-hover:underline">
                {dialerContent.cta}
                <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </span>
            </span>
            {/* the tail down to the phone */}
            <span
              aria-hidden="true"
              className="absolute top-full size-[3cqw] -translate-x-1/2 -translate-y-1/2 rotate-45 border-r-2 border-b-2 border-[#e8cf9f] bg-notepaper"
              style={{ left: `${CARD.tail}%` }}
            />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default HeroScene;
