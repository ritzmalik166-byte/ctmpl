"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { clientWallCopy } from "../constants/clientWall.constants";

/** Paper grain, laid over a coloured sheet. */
const GRAIN = "bg-[url(/images/website/menu/paper-45.webp)] bg-cover mix-blend-multiply";
/** A torn-edge paper cut. */
const TORN = "polygon(3% 0%,97% 4%,100% 50%,96% 100%,4% 96%,0% 48%)";

/** Cut-paper bits that burst out round the count: where they fly (px), their turn, shape and colour. */
const BITS = [
  { x: -46, y: -34, r: -40, w: 9, h: 9, c: "#e8b44c", round: true },
  { x: -20, y: -48, r: 25, w: 12, h: 5, c: "#c8714f" },
  { x: 18, y: -50, r: -15, w: 7, h: 7, c: "#8fb59a", round: true },
  { x: 52, y: -36, r: 50, w: 11, h: 5, c: "#e8b44c" },
  { x: 70, y: -6, r: -30, w: 8, h: 8, c: "#c8714f", star: true },
  { x: -64, y: 2, r: 35, w: 10, h: 5, c: "#8fb59a" },
  { x: -42, y: 38, r: -20, w: 7, h: 7, c: "#c8714f", round: true },
  { x: 40, y: 42, r: 15, w: 12, h: 5, c: "#e8b44c" },
  { x: 4, y: 52, r: 60, w: 8, h: 8, c: "#8fb59a", star: true },
];
/** Scrolled into view, the notice plays once the wall has put it up (ms), then settles back so a hover can play it again. */
const PLAY_AFTER = 600;
const PLAY_FOR = 2600;
const STAR = "polygon(50% 0%,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0% 50%,38% 38%)";

/**
 * The notice pinned up on the client wall: "200+" cut from terracotta paper,
 * "brands & counting" typed beside it. Scrolled into view, hovered or focused, it comes alive:
 * the sheet lifts and sways on its pins, a mustard sheet slides out from under
 * the count, which counts up again to its number, cut-paper bits burst out
 * round it and a hand-drawn line underlines "brands & counting". (`data-sign`
 * is the wall's: it puts the notice up as the section scrolls in.)
 */
export function ClientWallSign() {
  const count = useRef<HTMLSpanElement>(null);
  const tween = useRef<gsap.core.Tween | null>(null);
  const { count: label, text } = clientWallCopy.sign;
  const target = parseInt(label, 10);
  const suffix = label.slice(String(target).length);

  // alive while it's pointed at (or focused), and for a moment each time it scrolls into view
  const root = useRef<HTMLDivElement>(null);
  const [held, setHeld] = useState(false);
  const [seen, setSeen] = useState(false);
  const live = held || seen;

  // the number counts up again each time it comes alive
  const recount = () => {
    const el = count.current;
    if (!el || Number.isNaN(target) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    tween.current?.kill();
    const n = { v: Math.round(target * 0.6) };
    tween.current = gsap.to(n, {
      v: target,
      duration: 0.9,
      ease: "power3.out",
      onUpdate: () => void (el.textContent = `${Math.round(n.v)}${suffix}`),
    });
  };

  useEffect(() => {
    if (live) recount();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when it comes alive
  }, [live]);
  useEffect(() => () => void tween.current?.kill(), []);

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timers: number[] = [];
    const stop = () => {
      timers.forEach((t) => window.clearTimeout(t));
      timers = [];
      setSeen(false);
    };
    const watch = new IntersectionObserver(
      ([entry]) => {
        stop();
        if (entry.isIntersecting) timers = [window.setTimeout(() => setSeen(true), PLAY_AFTER), window.setTimeout(() => setSeen(false), PLAY_AFTER + PLAY_FOR)];
      },
      { rootMargin: "0px 0px -15% 0px", threshold: 0.5 }
    );
    watch.observe(el);
    return () => {
      watch.disconnect();
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  return (
    <div
      ref={root}
      data-sign
      data-live={live || undefined}
      className="group/sign relative rounded-sm xl:wide-zoom outline-none focus-visible:ring-2 focus-visible:ring-[#b96245] focus-visible:ring-offset-4"
      tabIndex={0}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={(e) => e.currentTarget.matches(":focus-visible") && setHeld(true)}
      onBlur={() => setHeld(false)}
      aria-label={`${label} ${text}`}
    >
      <div className="relative -rotate-2 cursor-default bg-[#fbf5e8] px-6 pt-6 pb-4 shadow-[1px_2px_0_rgba(60,40,20,0.15),4px_14px_18px_-8px_rgba(60,40,20,0.4)] transition-[rotate,translate,box-shadow] duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] group-data-live/sign:-translate-y-1.5 group-data-live/sign:rotate-1 group-data-live/sign:shadow-[1px_2px_0_rgba(60,40,20,0.12),8px_26px_28px_-10px_rgba(60,40,20,0.45)] md:px-7">
        <span aria-hidden="true" className={`absolute inset-0 opacity-50 ${GRAIN}`} />
        {/* the pins: pressed in a little as the sheet lifts */}
        {["left-[14px]", "right-[14px]"].map((at, i) => (
          <span
            key={at}
            aria-hidden="true"
            className={`absolute top-[7px] ${at} block size-[12px] rounded-full shadow-[1px_2px_2px_rgba(40,25,10,0.35)] transition-transform duration-300 group-data-live/sign:scale-90`}
            style={{ background: `radial-gradient(circle at 35% 30%, rgba(255,255,255,0.7) 0 1.5px, transparent 2.5px), ${i ? "#1f57a5" : "#c0392b"}` }}
          />
        ))}
        <p aria-hidden="true" className="relative flex items-center gap-3">
          <span className="relative">
            {/* the mustard sheet behind the count, slid out as it comes alive */}
            <span
              className="absolute inset-0 bg-[#e8b44c] transition-transform duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] group-data-live/sign:translate-x-[5px] group-data-live/sign:translate-y-[5px] group-data-live/sign:rotate-[5deg]"
              style={{ clipPath: TORN }}
            />
            {/* cut-paper bits bursting out */}
            {BITS.map((b, i) => (
              <span
                key={i}
                className={`absolute top-1/2 left-1/2 scale-50 opacity-0 transition-[translate,rotate,opacity,scale] duration-700 ease-[cubic-bezier(.2,.9,.3,1.2)] group-data-live/sign:translate-x-(--x) group-data-live/sign:translate-y-(--y) group-data-live/sign:rotate-(--r) group-data-live/sign:scale-100 group-data-live/sign:opacity-100 motion-reduce:hidden ${b.round ? "rounded-full" : ""}`}
                style={{
                  width: b.w,
                  height: b.h,
                  marginLeft: -b.w / 2,
                  marginTop: -b.h / 2,
                  background: b.c,
                  clipPath: b.star ? STAR : undefined,
                  boxShadow: b.star ? undefined : "0.5px 1px 0 rgba(60,40,20,0.25)",
                  transitionDelay: `${i * 25}ms`,
                  ["--x" as string]: `${b.x}px`,
                  ["--y" as string]: `${b.y}px`,
                  ["--r" as string]: `${b.r}deg`,
                }}
              />
            ))}
            {/* the count, cut from terracotta paper */}
            <span
              className="relative block bg-[#c8714f] px-[10px] py-[2px] font-instrument text-[40px] leading-none font-bold text-[#fbf5e8] tabular-nums shadow-[1px_2px_0_rgba(60,40,20,0.2)] transition-[scale,rotate] duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] group-data-live/sign:scale-110 group-data-live/sign:-rotate-3 md:text-[48px]"
              style={{ clipPath: TORN }}
            >
              <span ref={count}>{label}</span>
            </span>
          </span>
          <span className="relative max-w-[110px] font-typewriter text-[12px] leading-[1.35] font-bold tracking-[0.12em] text-ink-soft uppercase md:text-[13px]">
            {text}
            {/* the hand-drawn underline */}
            <svg viewBox="0 0 110 10" preserveAspectRatio="none" className="absolute -bottom-2 left-0 h-[9px] w-full overflow-visible">
              <path
                d="M2 6 C 22 2, 40 9, 58 5 S 92 2, 108 6"
                pathLength={100}
                fill="none"
                stroke="#e8b44c"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeDasharray="100"
                className="opacity-0 [stroke-dashoffset:100] transition-[stroke-dashoffset,opacity] delay-150 duration-700 ease-out group-data-live/sign:opacity-100 group-data-live/sign:[stroke-dashoffset:0]"
              />
            </svg>
          </span>
        </p>
      </div>
    </div>
  );
}
