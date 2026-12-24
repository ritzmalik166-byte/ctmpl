"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Flip } from "gsap/Flip";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Container from "@/components/ui/Container";
import { HANDWRITING } from "@/components/website/shared/handwriting";
import { PaperWall } from "@/features/about/components/Paper";
import {
  Eyebrow,
  SectionHeading,
} from "@/features/about/components/SectionIntro";
import { scrollToElement } from "@/lib/scroll/smoothScroll";
import { cn } from "@/lib/utils/cn";
import {
  categoryById,
  OPEN_DRAWER_EVENT,
  workArchiveCopy,
  workCategories,
  workItems,
  type CategoryId,
  type WorkItem,
} from "../constants/work.constants";
import { FilmBadge } from "./Work.Stack";
import WorkLightbox from "./Work.Lightbox";

gsap.registerPlugin(useGSAP, Flip, ScrollTrigger, SplitText);

type Filter = "all" | CategoryId;

/** Under "All", how many pieces show at first, and how many more each "Show more" adds. */
const PAGE = 16;

/** Each piece's slight tilt on the wall, from its place (so it is the same on the server and in the browser). */
const tilt = (i: number) => [-1.6, 1.1, -0.6, 1.8, -1.2, 0.7, 1.4, -1.9][i % 8];

/** A piece pinned up in the archive: a white print with tape, its picture and a hand-written label. */
function Tile({
  item,
  index,
  onOpen,
}: {
  item: WorkItem;
  index: number;
  onOpen: () => void;
}) {
  const tiltRef = useRef<HTMLDivElement>(null);
  const category = categoryById[item.category];

  /* desktop, mouse: the print leans toward the pointer, a sheen follows it */
  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    const el = tiltRef.current;
    if (
      !el ||
      e.pointerType !== "mouse" ||
      !window.matchMedia(
        "(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
      ).matches
    )
      return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    gsap.to(el, {
      rotationY: (x - 0.5) * 14,
      rotationX: (0.5 - y) * 12,
      transformPerspective: 900,
      duration: 0.5,
      ease: "power2.out",
      overwrite: "auto",
    });
    el.style.setProperty("--gx", `${x * 100}%`);
    el.style.setProperty("--gy", `${y * 100}%`);
  };
  const onLeave = () =>
    tiltRef.current &&
    gsap.to(tiltRef.current, {
      rotationY: 0,
      rotationX: 0,
      duration: 0.7,
      ease: "elastic.out(1, 0.6)",
      overwrite: "auto",
    });

  return (
    <button
      type="button"
      onClick={onOpen}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      aria-label={`${item.title}, ${category.label}: view larger`}
      className="group/tile block w-full cursor-zoom-in text-left focus-visible:outline-none"
    >
      {/* the print's place on the wall: tilted, lifted on hover (CSS) */}
      <div
        className="[rotate:var(--r)] transition-[rotate,translate] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] group-focus-visible/tile:[rotate:0deg] lg:pointer-fine:group-hover/tile:[rotate:0deg] lg:pointer-fine:group-hover/tile:[translate:0_-10px]"
        style={{ "--r": `${tilt(index)}deg` } as CSSProperties}
      >
        {/* the print itself, which leans toward the pointer (GSAP) */}
        <div
          ref={tiltRef}
          className={cn(
            "relative rounded-[6px] bg-index-card p-2 pb-0 shadow-[0_10px_22px_-6px_rgb(61_41_20/0.22),0_2px_4px_rgb(61_41_20/0.08)] [transform-style:preserve-3d] sm:p-2.5 sm:pb-0",
            "transition-shadow duration-500",
            "lg:pointer-fine:group-hover/tile:shadow-[0_28px_44px_-12px_rgb(61_41_20/0.42),0_4px_10px_rgb(61_41_20/0.12)]",
            "group-focus-visible/tile:ring-2 group-focus-visible/tile:ring-marker-navy group-focus-visible/tile:ring-offset-4 group-focus-visible/tile:ring-offset-paper-wall",
          )}
        >
          <span
            aria-hidden="true"
            className="absolute -top-2.5 left-1/2 z-10 h-5 w-16 -translate-x-1/2 bg-tape shadow-[0_1px_3px_rgb(61_41_20/0.1)] transition-[rotate,translate] duration-500 [rotate:var(--tr)] lg:pointer-fine:group-hover/tile:[translate:-50%_-3px] lg:pointer-fine:group-hover/tile:[rotate:calc(var(--tr)_*_-1)]"
            style={{ "--tr": `${index % 2 ? 4 : -3}deg` } as CSSProperties}
          />
          <div className="relative aspect-[4/5] overflow-hidden rounded-[3px] bg-[#e9dfcf]">
            <Image
              src={item.src}
              alt={`${category.label}: ${item.title}`} title={`${category.label}: ${item.title}`}
              fill
              sizes="(min-width: 1280px) 290px, (min-width: 1024px) 23vw, (min-width: 640px) 31vw, 46vw"
              className={cn(
                "object-cover transition-[scale,opacity] duration-[900ms] ease-[cubic-bezier(.2,.8,.2,1)] lg:pointer-fine:group-hover/tile:scale-[1.07]",
                item.page && "lg:pointer-fine:group-hover/tile:opacity-0",
              )}
            />
            {/* a website: on hover its whole page scrolls past */}
            {item.page && (
            <span aria-hidden="true" className="absolute inset-0 hidden bg-white opacity-0 transition-opacity duration-500 lg:pointer-fine:block lg:pointer-fine:group-hover/tile:opacity-100">
              <Image
                src={item.page.src}
                alt={`${category.label}: ${item.title}, the whole page`} title={`${category.label}: ${item.title}, the whole page`}
                width={item.page.width}
                height={item.page.height}
                sizes="290px"
                className="absolute top-0 left-0 w-full transition-[translate] ease-[cubic-bezier(.45,0,.55,1)] [transition-duration:var(--d)] group-hover/tile:[translate:0_var(--to)]"
                style={
                  {
                    // to the page's foot: all of it but the last print-height (the print is 4:5)
                    "--to": `${-(1 - (1.25 * item.page.width) / item.page.height) * 100}%`,
                    "--d": `${((item.page.height / item.page.width) * 0.85).toFixed(1)}s`,
                  } as CSSProperties
                }
              />
            </span>
          )}
            {item.kind === "film" && (
              <FilmBadge className="transition-transform duration-500 lg:pointer-fine:group-hover/tile:scale-125" />
            )}
            {/* the sheen that follows the pointer */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-0 mix-blend-soft-light transition-opacity duration-500 [background:radial-gradient(circle_at_var(--gx,50%)_var(--gy,30%),rgb(255_255_255/0.75),transparent_55%)] lg:pointer-fine:group-hover/tile:opacity-100"
            />
            {/* "Look closer", sliding up */}
            <span
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 hidden translate-y-full items-center justify-between bg-linear-to-t from-[rgb(30_24_18/0.78)] to-transparent px-3 pt-10 pb-3 font-inter text-xs font-bold text-white transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] lg:pointer-fine:flex lg:pointer-fine:group-hover/tile:translate-y-0"
            >
              <span className="tracking-[1px] uppercase">
                {item.full
                  ? "Visit the page"
                  : item.kind === "film"
                    ? item.category === "radio" ? "Listen" : "Watch"
                    : "Look closer"}
              </span>
              <span className="grid size-7 place-items-center rounded-full bg-white text-ink">
                <svg
                  viewBox="0 0 16 16"
                  className="size-3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <path d="M6.5 3.5h-3v9h9v-3M9 3.5h3.5V7M12.5 3.5 7 9" />
                </svg>
              </span>
            </span>
          </div>
          <p className="flex items-baseline justify-between gap-2 px-0.5 pt-2 pb-2.5 sm:pt-2.5 sm:pb-3">
            <span
              className={`${HANDWRITING} truncate text-[17px] leading-5 font-bold text-marker-navy sm:text-[19px] sm:leading-6`}
            >
              {item.title}
            </span>
            <span className="hidden shrink-0 font-typewriter text-[10px] font-bold tracking-[1px] text-terracotta-deep uppercase sm:inline">
              {category.singular}
            </span>
          </p>
        </div>
      </div>
    </button>
  );
}

/**
 * 03 · The archive: a tab per category (the ink pill slides to the one you
 * pick) over every piece, pinned up as prints. Picking a tab re-sorts the wall
 * with GSAP Flip (the rest fold away, the new ones pop in); pieces fly in as
 * they scroll into view; hover one (desktop, mouse) and it lifts, leans to the
 * pointer and catches the light, and a website scrolls its whole page. Click
 * one to see it larger (Work.Lightbox). The folders above open a tab here
 * (OPEN_DRAWER_EVENT).
 */
function WorkArchiveSection() {
  const ref = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLUListElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const inkRef = useRef<HTMLSpanElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);
  /** The wall's height before a re-sort, so it can grow or shrink to the new one instead of jumping. */
  const fromHeight = useRef(0);
  const revealed = useRef(false);
  const reveal = useRef<ScrollTrigger[]>([]);

  const [filter, setFilter] = useState<Filter>("all");
  const [limit, setLimit] = useState(PAGE);
  const [open, setOpen] = useState<number | null>(null);

  const inFilter = useMemo(
    () =>
      filter === "all"
        ? workItems
        : workItems.filter((w) => w.category === filter),
    [filter],
  );
  const shown = useMemo(
    () =>
      new Set(
        (filter === "all" ? inFilter.slice(0, limit) : inFilter).map(
          (w) => w.id,
        ),
      ),
    [filter, inFilter, limit],
  );
  const left = filter === "all" ? inFilter.length - limit : 0;

  /** Note where every piece is now, so the change can be animated from here. */
  const capture = useCallback(() => {
    const grid = gridRef.current;
    if (!grid || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    if (!revealed.current) {
      // pieces still waiting to fly in show at once: the re-sort moves them instead
      reveal.current.forEach((t) => t.kill());
      gsap.set(grid.querySelectorAll("[data-tile]"), {
        clearProps: "opacity,visibility,transform",
      });
      revealed.current = true;
    }
    fromHeight.current = grid.offsetHeight;
    flipState.current = Flip.getState(grid.querySelectorAll("[data-tile]"));
  }, []);

  /**
   * Start loading the pictures a tab (or "Show more") is about to show. They sit
   * in hidden tiles with lazy loading, so without this they would only start
   * when the tile appears, and pop in blank. Called on hover, focus and touch,
   * so by the click they are usually there.
   */
  const warm = useCallback((next: Filter, upTo = PAGE) => {
    const grid = gridRef.current;
    if (!grid) return;
    const tiles = grid.querySelectorAll<HTMLElement>(
      next === "all" ? "[data-tile]" : `[data-tile][data-cat="${next}"]`,
    );
    tiles.forEach((tile, i) => {
      if (next === "all" && i >= upTo) return;
      const img = tile.querySelector("img");
      if (img && img.loading !== "eager") img.loading = "eager";
    });
  }, []);

  const pick = useCallback(
    (next: Filter) => {
      if (next === filter) return;
      warm(next);
      capture();
      setFilter(next);
      setLimit(PAGE);
    },
    [capture, filter, warm],
  );

  /* once the wall is near, load the rest of its pictures while the browser is idle (not on data saver) */
  useEffect(() => {
    const grid = gridRef.current;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (!grid || conn?.saveData) return;
    let idle = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const imgs = Array.from(grid.querySelectorAll<HTMLImageElement>("[data-tile] img")).filter((img) => img.loading !== "eager");
        const step = (deadline?: IdleDeadline) => {
          // a few at a time, so it never competes with scrolling
          for (let n = 0; n < 6 && imgs.length && (!deadline || deadline.timeRemaining() > 2); n++) imgs.shift()!.loading = "eager";
          if (imgs.length) idle = window.requestIdleCallback ? window.requestIdleCallback(step, { timeout: 1500 }) : window.setTimeout(step, 200);
        };
        step();
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(grid);
    return () => {
      io.disconnect();
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
    };
  }, []);

  /* a folder above asked for its drawer: open that tab and come down to it */
  useEffect(() => {
    const onOpen = (e: Event) => {
      const id = (e as CustomEvent<CategoryId>).detail;
      if (ref.current) scrollToElement(ref.current);
      window.setTimeout(() => pick(id), 350);
    };
    window.addEventListener(OPEN_DRAWER_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_DRAWER_EVENT, onOpen);
  }, [pick]);

  /* the re-sort: from where each piece was to where it is */
  useLayoutEffect(() => {
    const state = flipState.current;
    if (!state) return;
    flipState.current = null;
    const grid = gridRef.current;
    // the wall eases from its old height to its new one (Flip lifts the tiles out of
    // the flow while they move, so without a set height it would collapse and jump)
    if (grid) {
      const to = grid.offsetHeight;
      gsap.fromTo(
        grid,
        { height: fromHeight.current },
        { height: to, duration: 0.75, ease: "power3.inOut" },
      );
    }
    Flip.from(state, {
      duration: 0.75,
      ease: "power3.inOut",
      absolute: true,
      // (a fixed total, so the last of 100+ tiles is not left waiting)
      stagger: { amount: 0.15 },
      prune: true,
      onEnter: (els) =>
        gsap.fromTo(
          els,
          {
            autoAlpha: 0,
            scale: 0.6,
            rotation: () => gsap.utils.random(-8, 8),
          },
          {
            autoAlpha: 1,
            scale: 1,
            rotation: 0,
            duration: 0.6,
            delay: 0.25,
            stagger: 0.03,
            ease: "back.out(1.6)",
          },
        ),
      onLeave: (els) =>
        gsap.to(els, {
          autoAlpha: 0,
          scale: 0.6,
          duration: 0.35,
          ease: "power2.in",
        }),
      // (the height is let go only now: the tiles are back in the flow)
      onComplete: () => {
        if (grid) gsap.set(grid, { clearProps: "height" });
        ScrollTrigger.refresh();
      },
    });
  }, [filter, limit]);

  /* the ink pill under the picked tab */
  useLayoutEffect(() => {
    const tabs = tabsRef.current;
    const ink = inkRef.current;
    const btn = tabs?.querySelector<HTMLElement>(`[data-tab="${filter}"]`);
    if (!tabs || !ink || !btn) return;
    const place = (animate: boolean) => {
      const to = {
        x: btn.offsetLeft,
        y: btn.offsetTop,
        width: btn.offsetWidth,
        height: btn.offsetHeight,
      };
      if (
        animate &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        gsap.to(ink, { ...to, duration: 0.55, ease: "elastic.out(1, 0.75)" });
      else gsap.set(ink, to);
    };
    place(ink.dataset.placed === "1");
    ink.dataset.placed = "1";
    // keep the picked tab in view on phones, where the tabs scroll sideways
    tabs.scrollTo({
      left: btn.offsetLeft - tabs.clientWidth / 2 + btn.offsetWidth / 2,
      behavior: "smooth",
    });
    const onResize = () => place(false);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [filter]);

  /* the header, and the pieces flying in as they scroll into view */
  useGSAP(
    () => {
      const root = ref.current;
      const grid = gridRef.current;
      if (!root || !grid) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const title = root.querySelector<HTMLElement>("[data-archive-title]");
        const split = title
          ? SplitText.create(title, {
              type: "lines,words",
              mask: "lines",
              aria: "auto",
            })
          : null;
        const head = gsap.timeline({
          scrollTrigger: { trigger: root, start: "top 75%", once: true },
          onComplete: () => split?.revert(),
        });
        head.from(
          "[data-archive-eyebrow]",
          { autoAlpha: 0, y: 18, duration: 0.6, ease: "power3.out" },
          0,
        );
        if (split)
          head.from(
            split.words,
            {
              yPercent: 115,
              rotation: 3,
              duration: 0.9,
              stagger: 0.06,
              ease: "power3.out",
            },
            0.08,
          );
        head.from(
          "[data-archive-tab]",
          {
            autoAlpha: 0,
            y: 16,
            scale: 0.9,
            duration: 0.5,
            stagger: 0.04,
            ease: "back.out(2)",
            clearProps: "all",
          },
          0.3,
        );

        const tiles = gsap.utils.toArray<HTMLElement>(
          "[data-tile]:not(.hidden)",
          grid,
        );
        gsap.set(tiles, {
          autoAlpha: 0,
          y: 80,
          rotation: (i: number) => (i % 2 ? 5 : -5),
        });
        reveal.current = ScrollTrigger.batch(tiles, {
          start: "top 92%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              autoAlpha: 1,
              y: 0,
              rotation: 0,
              duration: 0.9,
              stagger: 0.09,
              ease: "back.out(1.3)",
              clearProps: "transform",
            }),
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  const counts = (id: Filter) =>
    id === "all"
      ? workItems.length
      : workItems.filter((w) => w.category === id).length;
  const tabs: { id: Filter; label: string }[] = [
    { id: "all", label: workArchiveCopy.all },
    ...workCategories.map((c) => ({ id: c.id, label: c.label })),
  ];

  return (
    <section
      ref={ref}
      id="all-work"
      className="relative scroll-mt-16 overflow-x-clip bg-paper-wall pt-20 pb-24 lg:pt-28 lg:pb-32"
    >
      <PaperWall tint="blush" />

      <Container className="relative">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Eyebrow data-archive-eyebrow="">{workArchiveCopy.eyebrow}</Eyebrow>
            <SectionHeading
              headline={workArchiveCopy.headline}
              data-archive-title=""
            />
          </div>
          <p
            className={`${HANDWRITING} text-xl leading-7 font-bold text-marker-navy lg:pb-2 lg:text-2xl`}
          >
            {workArchiveCopy.note}
          </p>
        </div>

        {/* the tabs: one row that scrolls sideways on phones, wrapping from lg */}
        <div
          ref={tabsRef}
          role="toolbar"
          aria-label="Filter the work by medium"
          className="relative -mx-4 mt-10 flex gap-2.5 overflow-x-auto px-4 pt-1 pb-3 [scrollbar-width:none] sm:-mx-6 sm:px-6 lg:mx-0 lg:mt-12 lg:flex-wrap lg:overflow-visible lg:px-0"
        >
          <span
            ref={inkRef}
            aria-hidden="true"
            className="absolute top-0 left-0 rounded-full bg-ink shadow-[0_6px_14px_rgb(61_41_20/0.28)]"
          />
          {tabs.map((t) => {
            const on = t.id === filter;
            return (
              <button
                key={t.id}
                type="button"
                data-tab={t.id}
                data-archive-tab=""
                aria-pressed={on}
                onClick={() => pick(t.id)}
                onPointerEnter={() => warm(t.id)}
                onFocus={() => warm(t.id)}
                onTouchStart={() => warm(t.id)}
                className={cn(
                  "relative z-10 flex h-11 shrink-0 items-center gap-2 rounded-full border px-5 font-inter text-sm font-bold whitespace-nowrap transition-[color,background-color,border-color,translate] duration-300",
                  on
                    ? "border-transparent text-white"
                    : "border-[#e2d6c3] bg-index-card/80 text-ink hover:-translate-y-0.5 hover:border-[#cdbb9f] hover:bg-white focus-visible:-translate-y-0.5",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marker-navy",
                )}
              >
                {t.label}
                <sup
                  className={cn(
                    "font-typewriter text-[10px] font-bold transition-colors",
                    on ? "text-white/70" : "text-terracotta-deep",
                  )}
                >
                  {counts(t.id)}
                </sup>
              </button>
            );
          })}
        </div>

        <ul
          ref={gridRef}
          className="mt-10 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-9 lg:mt-12 lg:grid-cols-4 lg:gap-x-8 lg:gap-y-11"
        >
          {workItems.map((item) => {
            const visible = shown.has(item.id);
            const at = inFilter.indexOf(item);
            return (
              <li
                key={item.id}
                data-tile=""
                data-flip-id={item.id}
                data-cat={item.category}
                className={visible ? undefined : "hidden"}
              >
                <Tile
                  item={item}
                  index={Math.max(at, 0)}
                  onOpen={() => setOpen(at)}
                />
              </li>
            );
          })}
        </ul>

        {left > 0 && (
          <div className="mt-14 flex justify-center">
            <button
              type="button"
              onPointerEnter={() => warm("all", limit + PAGE)}
              onFocus={() => warm("all", limit + PAGE)}
              onTouchStart={() => warm("all", limit + PAGE)}
              onClick={() => {
                warm("all", limit + PAGE);
                capture();
                setLimit((n) => n + PAGE);
              }}
              className="group/more relative flex items-center gap-3 rounded-full border-2 border-dashed border-[#c9b694] bg-index-card px-7 py-3.5 font-inter text-sm font-bold text-ink shadow-[0_6px_14px_rgb(61_41_20/0.1)] transition-[translate,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-terracotta hover:shadow-[0_14px_24px_rgb(61_41_20/0.18)]"
            >
              {workArchiveCopy.more}
              <span className="font-typewriter text-xs text-terracotta-deep">
                +{Math.min(left, PAGE)}
              </span>
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className="size-4 transition-transform duration-300 group-hover/more:translate-y-0.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M8 3v10M4 9l4 4 4-4" />
              </svg>
            </button>
          </div>
        )}
      </Container>

      {open !== null && (
        <WorkLightbox
          items={inFilter}
          index={open}
          onIndex={setOpen}
          onClose={() => setOpen(null)}
        />
      )}
    </section>
  );
}

export default WorkArchiveSection;
