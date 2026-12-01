"use client";

import { useLayoutEffect, useRef, type CSSProperties } from "react";
import Image from "next/image";
import gsap from "gsap";
import { caseFileLabels, type PlaygroundCase } from "../constants/creativePlayground.constants";
import paperBlank from "@/public/images/website/home/creative-playground/case-file/paper-blank.png";

/** Seconds of pen per character written. */
const PER_CHAR = 0.012;
/** Once its sheet is laid down, how long before the pen starts (s). */
const START = 0.85;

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

/** A fountain pen, its nib's tip at the bottom-left corner of its box (so the box's corner is where it writes). */
function Pen() {
  return (
    <svg viewBox="0 0 64 64" className="absolute bottom-0 left-0 h-[58px] w-[58px] drop-shadow-[2px_4px_3px_rgba(60,44,20,0.35)]" aria-hidden="true">
      <g transform="rotate(-42 0 64)">
        {/* nib */}
        <path d="M0 64 L12 58.5 L12 69.5 Z" fill="#d9b25a" />
        <path d="M0 64 L12 64" stroke="#7a5a1e" strokeWidth="0.8" />
        {/* grip, barrel and cap end */}
        <rect x="12" y="58" width="9" height="12" rx="1.5" fill="#2f2b28" />
        <rect x="21" y="57" width="40" height="14" rx="6" fill="#b96245" />
        <rect x="21" y="57" width="40" height="4" rx="2" fill="#d8876a" opacity="0.6" />
        <rect x="30" y="56" width="3" height="16" rx="1" fill="#e8c47a" />
        <rect x="44" y="55.5" width="14" height="2.6" rx="1.3" fill="#e8c47a" />
      </g>
    </svg>
  );
}

/**
 * The typed sheet of one case, on the right of the open folder: the printed
 * labels, and the client's details and brief handwritten in. Each time its case
 * is opened (`open`; the first one once the file scrolls into view) a pen writes
 * them out, word by word, and lifts away.
 */
export function CaseSheet({ index, file, open, initiallyShown, style }: {
  index: number; file: PlaygroundCase["file"]; open: boolean; initiallyShown: boolean; style: CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || !open) return;
    const words = gsap.utils.toArray<HTMLElement>("[data-word]", root);
    const pen = root.querySelector<HTMLElement>("[data-pen]");
    const page = root.querySelector<HTMLElement>("[data-writing]");
    if (!pen || !page || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.set(words, { clipPath: "inset(-30% 100% -40% -12%)" }); // (the slanted hand overhangs each word a little: room for it)
    gsap.set(pen, { autoAlpha: 0 });

    const write = () => {
      const base = page.getBoundingClientRect();
      const scale = base.width / page.offsetWidth || 1; // (the room is drawn scaled)
      const tl = gsap.timeline({ delay: first.current && initiallyShown ? 0.3 : START });
      first.current = false;
      words.forEach((w, i) => {
        const r = w.getBoundingClientRect();
        const x0 = (r.left - base.left) / scale;
        const x1 = (r.right - base.left) / scale;
        const y = (r.bottom - base.top) / scale - r.height / scale * 0.22;
        const d = Math.max(0.08, (w.textContent?.length ?? 1) * PER_CHAR);
        if (i === 0) tl.set(pen, { x: x0, y, autoAlpha: 1 });
        else tl.to(pen, { x: x0, y, duration: 0.045, ease: "power1.inOut" });
        tl.to(w, { clipPath: "inset(-30% -18% -40% -12%)", duration: d, ease: "none" }).to(pen, { x: x1, duration: d, ease: "none" }, "<");
        // a little wobble as the nib moves
        tl.to(pen, { rotation: i % 2 ? 2 : -2, duration: d / 2, ease: "sine.inOut", yoyo: true, repeat: 1 }, "<");
      });
      tl.to(pen, { x: "+=40", y: "-=30", autoAlpha: 0, duration: 0.45, ease: "power2.in" }, "+=0.15");
      return tl;
    };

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
      gsap.set(words, { clearProps: "clipPath" });
      gsap.set(pen, { autoAlpha: 0 });
    };
  }, [open, initiallyShown]);

  const fields = [
    [caseFileLabels.client, file.client],
    [caseFileLabels.campaign, file.campaign],
    [caseFileLabels.services, file.services],
  ];
  return (
    <div ref={ref} data-sheet={index} className="absolute" style={style}>
      <Image src={paperBlank} alt="" fill sizes="22.3vw" className="pointer-events-none" />
      <div data-writing className="absolute inset-x-[20px] top-[20px]">
        <p className="font-typewriter text-[10px] leading-none font-bold tracking-[1.9px] whitespace-nowrap text-[#a17351] uppercase">{caseFileLabels.title}</p>
        <dl className="mt-[16px] grid grid-cols-[72px_1fr] items-baseline gap-y-[6px]">
          {fields.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="font-typewriter text-[10px] leading-none font-bold tracking-[1.1px] text-[#625d58] uppercase">{label}</dt>
              <dd className="font-caveat text-[24px] leading-[1.0] font-semibold text-[#33302d]"><Written text={value} /></dd>
            </div>
          ))}
        </dl>
        {/* the brief, written out underneath */}
        <p className="mt-[12px] font-typewriter text-[10px] leading-none font-bold tracking-[1.1px] text-[#625d58] uppercase">{caseFileLabels.brief}</p>
        <p className="mt-[5px] font-caveat text-[21.5px] leading-[1.08] text-[#33302d]"><Written text={file.brief} /></p>
        {/* the pen (its box's bottom-left corner is the nib) */}
        <div data-pen className="pointer-events-none invisible absolute top-0 left-0 z-10 size-0 origin-bottom-left">
          <Pen />
        </div>
      </div>
    </div>
  );
}
