"use client";

import { useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Container from "@/components/ui/Container";
import { HANDWRITING } from "@/components/website/shared/handwriting";
import { PaperWall, Pin, Tape, type PinColor } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, SectionHeading } from "@/features/about/components/SectionIntro";
import { cn } from "@/lib/utils/cn";
import { countOf, coverItems, OPEN_DRAWER_EVENT, workCategories, workItems, workStackCopy, type CategoryId, type WorkCategory, type WorkItem } from "../constants/work.constants";
import WorkLightbox from "./Work.Lightbox";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/** How far each folder sits below the one before it once they stack (px), on phones and from lg. */
const STEP = { sm: 10, lg: 14 } as const;

/** The three pieces a folder fans out: across from the middle (in print widths), down, tilt; and how far apart they spread on hover. */
const FAN = [
  { dx: "-64%", dy: "9%", r: -7, spread: "-16%", pin: "red" },
  { dx: "0%", dy: "0%", r: 1.5, spread: "0%", pin: "navy" },
  { dx: "64%", dy: "11%", r: 7.5, spread: "16%", pin: "green" },
] as const satisfies readonly { dx: string; dy: string; r: number; spread: string; pin: PinColor }[];

/** Where each folder's tab sits along its top edge, so the stacked tabs peek out side by side. */
const tabLeft = (i: number) => `${6 + ((i * 10.5) % 68)}%`;

function openDrawer(id: CategoryId) {
  window.dispatchEvent(new CustomEvent<CategoryId>(OPEN_DRAWER_EVENT, { detail: id }));
}

/** One folder: its tab, number, name and count, a line on it, the open button, and three of its pieces fanned out. */
function Folder({ category, index, onView }: { category: WorkCategory; index: number; onView: (item: WorkItem) => void }) {
  const covers = coverItems(category);
  const film = category.kind === "film";
  return (
    <article
      data-stack-card
      className="group/folder relative flex h-full flex-col rounded-[16px] rounded-tl-[6px] px-5 pt-6 pb-5 shadow-[0_-2px_0_rgb(255_255_255/0.5)_inset,0_18px_40px_-12px_rgb(61_41_20/0.35),0_2px_6px_rgb(61_41_20/0.12)] will-change-transform sm:px-8 sm:pt-8 lg:grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-10 lg:px-12 lg:py-11"
      style={{ background: category.paper }}
    >
      {/* the folder's tab */}
      <span
        aria-hidden="true"
        className="absolute -top-[26px] flex h-[27px] items-center gap-2 rounded-t-[10px] px-4 font-typewriter text-[11px] font-bold tracking-[1.4px] text-ink-warm/80 uppercase shadow-[0_-3px_6px_-2px_rgb(61_41_20/0.12)]"
        style={{ left: tabLeft(index), background: category.tab }}
      >
        File {String(index + 1).padStart(2, "0")}
        <span className="hidden sm:inline">· {category.label}</span>
      </span>
      {/* the paper's grain */}
      <PaperWall tint="none" className="overflow-hidden rounded-[inherit] opacity-35 mix-blend-multiply" />
      {/* the shade that falls on it as the next folder slides over */}
      <span data-stack-shade aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] bg-[#2a231d] opacity-0" />

      <div className="relative z-10 flex min-h-0 flex-col">
        <p className="flex items-baseline gap-3">
          <span className="font-typewriter text-[44px] leading-none font-bold text-ink-warm/15 sm:text-[64px] lg:text-[88px]">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className={`${HANDWRITING} text-xl leading-6 font-bold text-marker-red sm:text-2xl`}>
            {countOf(category.id)} {category.unit ?? (film ? "films" : "pieces")}
          </span>
        </p>
        <h3 className="mt-1 text-[30px] leading-[34px] font-bold tracking-[-0.5px] text-ink-soft sm:text-[40px] sm:leading-[44px] lg:mt-4 lg:text-[50px] lg:leading-[54px]">
          {category.label}
        </h3>
        <p className="mt-3 line-clamp-3 max-w-[440px] font-inter text-[15px] leading-6 text-stone sm:text-base sm:leading-[26px] lg:mt-5 lg:text-[17px] lg:leading-7">
          {category.blurb}
        </p>
        <button
          type="button"
          onClick={() => openDrawer(category.id)}
          className="group/open mt-9 hidden w-fit items-center gap-3 rounded-full bg-ink py-3 pr-3 pl-6 font-inter text-sm font-bold text-white shadow-[0_6px_14px_rgb(61_41_20/0.25)] transition-[background-color,translate] duration-300 hover:-translate-y-0.5 hover:bg-[#1f1b18] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-marker-navy lg:flex"
        >
          {workStackCopy.open}
          <span className="grid size-8 place-items-center rounded-full bg-white/15 transition-transform duration-300 group-hover/open:translate-x-1 group-hover/open:-rotate-45">
            <Arrow />
          </span>
        </button>
      </div>

      {/* three of its pieces, pinned up in a fan */}
      <div data-stack-fan className="@container relative z-10 mt-4 min-h-[150px] flex-1 lg:mt-0 lg:h-full">
        {covers.map((item, k) => {
          const f = FAN[k];
          return (
            <figure
              key={item.id}
              className={cn(
                // as tall as the folder allows, but never wider than its own column (cqw = the fan's
                // width): the three prints, fanned (and spread on hover), take ~1.8 / 2 / 2.6 print widths
                // (phones: smaller and closer together, so the fan stays on the folder)
                "absolute top-[10%] left-1/2 aspect-[4/5] h-[min(84%,68cqw)] transition-[translate,rotate,scale] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] [--fan:0.62] sm:top-[6%] sm:h-[min(84%,60cqw)] sm:[--fan:0.8] lg:h-[min(88%,46cqw)] lg:[--fan:1]",
                "[translate:calc(-50%_+_var(--dx)_*_var(--fan))_var(--dy)] [rotate:var(--r)]",
                "lg:pointer-fine:group-hover/folder:[translate:calc(-50%_+_var(--dx)_+_var(--spread))_calc(var(--dy)_-_4%)] lg:pointer-fine:group-hover/folder:[rotate:calc(var(--r)_*_1.45)]",
                k === 1 ? "z-[2] lg:pointer-fine:group-hover/folder:scale-[1.05]" : "z-[1]",
              )}
              style={{ "--dx": f.dx, "--dy": f.dy, "--r": `${f.r}deg`, "--spread": f.spread } as CSSProperties}
            >
              {/* (GSAP moves this inner print as the folder arrives; the figure keeps the CSS placing and hover) */}
              <button
                type="button"
                data-stack-print
                onClick={() => onView(item)}
                aria-label={`View ${item.title} full size`}
                className="relative block size-full cursor-zoom-in rounded-[5px] bg-index-card p-1.5 text-left shadow-[0_12px_24px_-6px_rgb(61_41_20/0.35)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marker-navy sm:p-2"
              >
                {k === 1 ? <Tape width={64} rotate={-3} className="-top-2.5 left-1/2 -translate-x-1/2" /> : <Pin color={f.pin} className="-top-1.5 left-1/2 -translate-x-1/2" />}
                <span className="relative block size-full overflow-hidden rounded-[3px] bg-[#e9dfcf]">
                  <Image src={item.src} alt={`${category.label}: ${item.title}`} title={`${category.label}: ${item.title}`} fill sizes="(min-width: 1024px) 300px, 40vw" className="object-cover" />
                  {film && <FilmBadge />}
                </span>
              </button>
            </figure>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => openDrawer(category.id)}
        className="relative z-10 mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-ink py-3 font-inter text-sm font-bold text-white shadow-[0_6px_14px_rgb(61_41_20/0.25)] lg:hidden"
      >
        {workStackCopy.open}
        <Arrow />
      </button>
    </article>
  );
}

function Arrow() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  );
}

/** The play mark on a film's still. */
export function FilmBadge({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn("absolute right-2 bottom-2 grid size-8 place-items-center rounded-full bg-white/90 pl-0.5 text-terracotta-deep shadow-md", className)}>
      <svg viewBox="0 0 12 12" className="size-3" fill="currentColor">
        <path d="M2.5 1.5v9l8-4.5z" />
      </svg>
    </span>
  );
}

/**
 * 02 · The work, by medium: a folder per category, each sliding up over the one
 * before as you scroll, so they stack like a filing drawer (CSS sticky; GSAP
 * pushes the covered folder back, shades and tilts it, and fans each folder's
 * pieces out as it arrives). Hover a folder (desktop, mouse) and its fan
 * spreads; click a piece to see it full size (Work.Lightbox, through its
 * drawer); "Open the drawer" shows that category in the archive below.
 */
function WorkStackSection() {
  const ref = useRef<HTMLElement>(null);
  /* a fanned piece clicked: its drawer's pieces in the viewer, starting at that one */
  const [view, setView] = useState<{ items: readonly WorkItem[]; index: number } | null>(null);
  const onView = (item: WorkItem) => {
    const items = workItems.filter((w) => w.category === item.category);
    setView({ items, index: Math.max(items.indexOf(item), 0) });
  };

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const mm = gsap.matchMedia();
      mm.add({ motion: "(prefers-reduced-motion: no-preference)", desktop: "(min-width: 1024px)" }, (ctx) => {
        const { motion, desktop } = ctx.conditions as { motion: boolean; desktop: boolean };
        if (!motion) return;
        const items = gsap.utils.toArray<HTMLElement>("[data-stack-item]", root);
        const step = desktop ? STEP.lg : STEP.sm;
        const top = () => parseFloat(getComputedStyle(root).getPropertyValue("--stack-top")) || 96;

        /* the header */
        const title = root.querySelector<HTMLElement>("[data-stack-title]");
        const split = title ? SplitText.create(title, { type: "lines,words", mask: "lines", aria: "auto" }) : null;
        const head = gsap.timeline({ scrollTrigger: { trigger: root, start: "top 75%", once: true }, onComplete: () => split?.revert() });
        head.from("[data-stack-eyebrow]", { autoAlpha: 0, y: 18, duration: 0.6, ease: "power3.out" }, 0);
        if (split) head.from(split.words, { yPercent: 115, rotation: 3, duration: 0.9, stagger: 0.06, ease: "power3.out" }, 0.08);
        head.from("[data-stack-intro]", { autoAlpha: 0, y: 18, duration: 0.7, ease: "power3.out" }, 0.3);

        items.forEach((item, i) => {
          const card = item.querySelector<HTMLElement>("[data-stack-card]");
          const shade = item.querySelector<HTMLElement>("[data-stack-shade]");
          const prints = item.querySelectorAll<HTMLElement>("[data-stack-print]");
          if (!card) return;

          /* arriving: the folder rises in, its pieces fan out from a pile */
          gsap
            .timeline({ scrollTrigger: { trigger: item, start: "top bottom", end: () => `top ${top() + i * step + 40}px`, scrub: 0.6 } })
            .fromTo(card, { rotation: i % 2 ? 2.2 : -2.2, y: 60 }, { rotation: 0, y: 0, ease: "power2.out" }, 0)
            .fromTo(
              prints,
              { xPercent: (k: number) => [62, 0, -62][k], yPercent: 18, rotation: (k: number) => -FAN[k].r, scale: 0.9 },
              { xPercent: 0, yPercent: 0, rotation: 0, scale: 1, ease: "power2.out", stagger: 0.04 },
              0.15,
            );

          /* covered: as the next folder slides over, this one sinks back */
          const next = items[i + 1];
          if (!next) return;
          gsap
            .timeline({
              scrollTrigger: {
                trigger: next,
                start: "top bottom",
                end: () => `top ${top() + (i + 1) * step}px`,
                scrub: 0.6,
              },
            })
            .to(card, { scale: 0.94, rotation: i % 2 ? 1.2 : -1.2, transformOrigin: "50% 0%", ease: "none" }, 0)
            .to(shade, { opacity: 0.16, ease: "none" }, 0);
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  const { eyebrow, headline, intro } = workStackCopy;

  return (
    <section
      ref={ref}
      id="work"
      className="relative scroll-mt-20 overflow-x-clip bg-paper-wall pt-20 [--stack-top:84px] lg:pt-28 lg:pb-4 lg:[--stack-top:112px]"
    >
      <PaperWall tint="cream" />

      <Container className="relative">
        <div className="max-w-[720px]">
          <Eyebrow data-stack-eyebrow="">{eyebrow}</Eyebrow>
          <SectionHeading headline={headline} data-stack-title="" />
          <BodyText data-stack-intro="" className="mt-4 max-w-[560px]">
            {intro}
          </BodyText>
        </div>

        {/* every folder keeps the same room under it, the last one too (flow-root holds it inside the list): a stuck
            folder lets go when its margin meets the list's end, so without it the pile slid away before the last covered it */}
        <ol aria-label="Our work, by medium" className="mt-16 flow-root lg:mt-24">
          {workCategories.map((category, i) => (
            <li
              key={category.id}
              data-stack-item
              className={cn(
                "sticky mb-[14vh] [--step:10px] lg:[--step:14px]",
                // fits the screen even when it is the last of the pile (9 steps down)
                "h-[min(560px,calc(100svh-var(--stack-top)-90px-20px))] lg:h-[min(520px,calc(100svh-var(--stack-top)-126px-24px))]",
              )}
              style={{ top: `calc(var(--stack-top) + ${i} * var(--step))` }}
            >
              <Folder category={category} index={i} onView={onView} />
            </li>
          ))}
        </ol>
      </Container>

      {view && (
        <WorkLightbox items={view.items} index={view.index} onIndex={(index) => setView((v) => v && { ...v, index })} onClose={() => setView(null)} />
      )}
    </section>
  );
}

export default WorkStackSection;
