"use client";

import { useLayoutEffect, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { caseFileLabels, type PlaygroundCase } from "../constants/creativePlayground.constants";

/** Seconds of pen per character written. */
const PER_CHAR = 0.016;
/** Once its sheet is laid down, how long before the pen starts (s). */
const START = 0.85;
/** Fresh ink, and the colour it dries to. */
const WET_INK = "#1b2fa8";
const DRY_INK = "#3f3a36";

/** Text split into words the pen writes one by one (spaces stay between them, so lines wrap as usual). */
function Written({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((w, i) => (
        <span key={i}>
          <span data-word className="inline-block">{w}</span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </>
  );
}

/**
 * A fountain pen, its nib's tip at the bottom-left corner of its box (so the
 * box's corner is where it writes): a gold nib with its slit and breather
 * hole, a black grip, a navy barrel with gold bands and the cap's clip.
 */
function Pen() {
  return (
    <svg viewBox="0 0 80 80" className="absolute bottom-0 left-0 h-[90px] w-[90px] overflow-visible drop-shadow-[3px_6px_3px_rgba(50,35,15,0.35)]" aria-hidden="true">
      <g transform="rotate(-40 0 80)">
        {/* nib */}
        <path d="M0 80 L13 74.2 Q15 80 13 85.8 Z" fill="#e2bb62" />
        <path d="M0 80 L13 74.2 Q14 77 13.6 78 Z" fill="#f4d98f" />
        <path d="M0.6 80 L9 80" stroke="#7a5a1e" strokeWidth="0.7" />
        <circle cx="9.6" cy="80" r="1" fill="#7a5a1e" />
        {/* grip */}
        <path d="M13 73.5 h10 v13 h-10 q-1.6 -6.5 0 -13 Z" fill="#1f1d1c" />
        <rect x="23" y="73" width="2.2" height="14" fill="#d9b25a" />
        {/* barrel */}
        <rect x="25" y="72" width="44" height="16" rx="7" fill="#22336b" />
        <rect x="25" y="72.6" width="44" height="4.4" rx="2.2" fill="#4a5f9e" opacity="0.7" />
        <rect x="49" y="71.6" width="2.6" height="16.8" fill="#d9b25a" />
        <rect x="66" y="72.4" width="3" height="15.2" rx="1.2" fill="#d9b25a" />
        {/* the clip */}
        <path d="M52 70.4 h17 a2 2 0 0 1 0 4 h-15 Z" fill="#e8c47a" />
        <circle cx="54" cy="72.4" r="1.4" fill="#b88c35" />
      </g>
    </svg>
  );
}

/** A docket caption ("THE WORK", "BRIEF"): small gold capitals, as on the production file's docket. */
function Caption({ children }: { children: string }) {
  return <p className="font-inter text-[7px] leading-none font-extrabold tracking-[1.8px] text-[#b08a55] uppercase">{children}</p>;
}

/**
 * The docket of one case, clipped on the right board of the open file (the
 * newspaper floor's production-file docket): its number, the client's name
 * (in the headings' Instrument Sans) and campaign, the work and the brief (in
 * the body's Inter), written on it in ink between dotted rules.
 * Each time its case is opened (`open`; the first one once the file scrolls
 * into view) a fountain pen writes them out: it glides along each word with
 * the little rise and fall of real strokes, lifts between words and swings
 * back to the start of each new line; the ink goes on wet and bright and dries
 * darker, and it ends by underlining the client's name before lifting away.
 */
export function CaseSheet({ index, total, file, open, initiallyShown, card, style }: {
  index: number; total: number; file: PlaygroundCase["file"]; open: boolean; initiallyShown: boolean; card: string; style: CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || !open) return;
    const words = gsap.utils.toArray<HTMLElement>("[data-word]", root);
    const pen = root.querySelector<HTMLElement>("[data-pen]");
    const nib = root.querySelector<HTMLElement>("[data-nib]");
    const page = root.querySelector<HTMLElement>("[data-writing]");
    const flourish = root.querySelector<SVGPathElement>("[data-flourish]");
    if (!pen || !nib || !page || !flourish || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const dryInk = words.map((w) => getComputedStyle(w).color); // (the colour each word dries to: its own)
    gsap.set(words, { clipPath: "inset(-30% 100% -40% -12%)", color: WET_INK }); // (the slanted hand overhangs each word a little: room for it)
    gsap.set(pen, { autoAlpha: 0, x: 0, y: 0, rotation: 0, scale: 1 });
    gsap.set(flourish, { strokeDasharray: 100, strokeDashoffset: 100 });

    // the nib's strokes: a quick rise and fall, and a slight rock, while it's on the paper
    const strokes = gsap.timeline({ repeat: -1, paused: true })
      .to(nib, { y: -1.6, rotation: -2.5, duration: 0.055, ease: "sine.inOut" })
      .to(nib, { y: 0.8, rotation: 1.5, duration: 0.06, ease: "sine.inOut" })
      .to(nib, { y: -0.8, rotation: -1, duration: 0.05, ease: "sine.inOut" })
      .to(nib, { y: 0, rotation: 0, duration: 0.05, ease: "sine.inOut" });

    const write = () => {
      const base = page.getBoundingClientRect();
      const scale = base.width / page.offsetWidth || 1; // (the room is drawn scaled)
      const tl = gsap.timeline({ delay: first.current && initiallyShown ? 0.3 : START });
      first.current = false;
      let lastY = -1;
      words.forEach((w, i) => {
        const r = w.getBoundingClientRect();
        const x0 = (r.left - base.left) / scale;
        const x1 = (r.right - base.left) / scale;
        const y = (r.bottom - base.top) / scale - (r.height / scale) * 0.24;
        const d = Math.max(0.09, (w.textContent?.length ?? 1) * PER_CHAR);
        if (i === 0) tl.fromTo(pen, { x: x0 + 24, y: y - 26, autoAlpha: 0 }, { x: x0, y, autoAlpha: 1, duration: 0.3, ease: "power2.out", immediateRender: false });
        else if (Math.abs(y - lastY) > 4) {
          // a new line: lift, swing back to its start, and put the nib down
          tl.to(pen, { y: lastY - 10, scale: 1.05, duration: 0.08, ease: "power1.out" })
            .to(pen, { x: x0, y: y - 6, duration: 0.2, ease: "power2.inOut" })
            .to(pen, { y, scale: 1, duration: 0.06, ease: "power1.in" });
        } else {
          // the next word: a small hop across the space
          tl.to(pen, { x: x0, y: y - 3, scale: 1.02, duration: 0.05, ease: "power1.out" }).to(pen, { y, scale: 1, duration: 0.03, ease: "power1.in" });
        }
        lastY = y;
        tl.call(() => void strokes.play())
          .to(w, { clipPath: "inset(-30% -18% -40% -12%)", duration: d, ease: "none" })
          .to(pen, { x: x1, duration: d, ease: "none" }, "<")
          .call(() => void strokes.pause())
          // the ink dries a moment after it goes on (on its own, so the pen doesn't wait for it)
          .call(() => void drying.push(gsap.to(w, { color: dryInk[i], duration: 0.9, ease: "power1.out", onComplete: () => void gsap.set(w, { clearProps: "color" }) })));
      });

      // last of all, the client's name gets underlined with a flourish
      const fr = flourish.getBoundingClientRect();
      const fx0 = (fr.left - base.left) / scale;
      const fx1 = (fr.right - base.left) / scale;
      const fy = (fr.top + fr.height * 0.6 - base.top) / scale;
      tl.to(pen, { x: fx0, y: fy - 12, scale: 1.05, duration: 0.35, ease: "power2.inOut" }, "+=0.1")
        .to(pen, { y: fy, scale: 1, duration: 0.07, ease: "power1.in" })
        .to(flourish, { strokeDashoffset: 0, duration: 0.42, ease: "power1.inOut" })
        .to(pen, { x: fx1, duration: 0.42, ease: "power1.inOut" }, "<")
        .to(pen, { y: fy - 4, duration: 0.21, ease: "sine.inOut", yoyo: true, repeat: 1 }, "<")
        // and the pen lifts away
        .to(pen, { x: "+=46", y: "-=34", rotation: 8, autoAlpha: 0, duration: 0.5, ease: "power2.in" }, "+=0.12");
      return tl;
    };

    const drying: gsap.core.Tween[] = [];
    let tl: gsap.core.Timeline | null = null;
    // the first file waits until it's on screen; a newly opened one starts as it's laid down
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || tl) return;
      tl = write();
      io.disconnect();
    }, { threshold: 0.4 });
    io.observe(root);
    return () => {
      io.disconnect();
      tl?.kill();
      strokes.kill();
      drying.forEach((t) => t.kill());
      gsap.set(words, { clearProps: "clipPath,color" });
      gsap.set(flourish, { clearProps: "strokeDasharray,strokeDashoffset" });
      gsap.set(pen, { autoAlpha: 0 });
    };
  }, [open, initiallyShown]);

  const number = String(index + 1).padStart(2, "0");
  return (
    <div
      ref={ref}
      data-sheet={index}
      className="absolute overflow-hidden rounded-[5px] bg-[#f7f1e5] shadow-[0_2px_3px_rgba(31,22,12,0.22),0_8px_14px_rgba(31,22,12,0.14)]"
      style={{ ...style, backgroundImage: `url(${card})`, backgroundSize: "256px 256px" }}
    >
      {/* its header band, under the binder clip */}
      <span className="absolute inset-x-0 top-[16px] h-[0.8px] bg-[#e3d9c6]" />
      <div className="absolute inset-x-[20px] top-[30px] flex items-center justify-between">
        <p className="font-inter text-[8px] leading-none font-bold tracking-[1.5px] text-[#c2603e] uppercase">{`${caseFileLabels.title} ${number} / ${String(total).padStart(2, "0")}`}</p>
        <span className="rounded-full bg-[#30435c] px-[8px] py-[4px] font-inter text-[7.4px] leading-none font-bold tracking-[0.5px] text-white">{`No. ${number}`}</span>
      </div>

      {/* the writing */}
      <div data-writing className="absolute inset-x-[20px] top-[50px]">
        {/* the client's name, underlined with a flourish at the end */}
        <p className="font-instrument text-[22px] leading-[30px] font-bold tracking-[-0.3px] text-ink-soft">
          <span className="relative inline-block">
            <Written text={file.client} />
            <svg viewBox="0 0 100 8" preserveAspectRatio="none" className="absolute -bottom-[1px] -left-[3px] h-[7px] w-[calc(100%+14px)] overflow-visible" aria-hidden="true">
              <path data-flourish d="M2 5 C 22 1.5, 48 7.5, 70 3.5 S 92 2, 98 4.5" pathLength={100} fill="none" stroke={DRY_INK} strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </span>
        </p>
        <p className="mt-[3px] font-inter text-[10px] leading-[16px] text-stone">
          <span className="font-bold text-ink-soft">{caseFileLabels.campaign} · </span>
          <Written text={file.campaign} />
        </p>
        <span className="mt-[10px] block border-t border-dashed border-[#e3d9c6]" />

        <div className="mt-[11px]">
          <Caption>{caseFileLabels.services}</Caption>
          <p className="mt-[6px] border-b border-dotted border-[#e3d9c6] pb-[7px] font-inter text-[10.6px] leading-[16px] font-medium text-ink-soft">
            <Written text={file.services} />
          </p>
        </div>

        <div className="mt-[11px]">
          <Caption>{caseFileLabels.brief}</Caption>
          <p className="mt-[6px] font-inter text-[10.6px] leading-[17px] tracking-[-0.1px] text-stone">
            <Written text={file.brief} />
          </p>
        </div>

        {/* the pen (its box's bottom-left corner is the nib) */}
        <div data-pen className="pointer-events-none invisible absolute top-0 left-0 z-10 size-0 origin-bottom-left">
          <div data-nib className="absolute bottom-0 left-0 size-0 origin-bottom-left">
            <Pen />
          </div>
        </div>
      </div>

      {/* the footer: the studio's job reference */}
      <p className="absolute right-[20px] bottom-[12px] font-inter text-[6.4px] leading-none font-bold tracking-[1.2px] text-[#b4a892] uppercase">{`CTM · ${caseFileLabels.title} · ${number}`}</p>
    </div>
  );
}
