"use client";

import { type CSSProperties, type KeyboardEvent, type PointerEvent, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Container from "@/components/ui/Container";
import { PaperWall, Pin, type PinColor } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, SectionHeading } from "@/features/about/components/SectionIntro";
import { headerParts, revealHeader, settleHeader } from "@/features/service-floor/animations/header";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { cn } from "@/lib/utils/cn";
import corkBoard from "@/public/images/website/about/cork-board.png";
import { board, topicPaper } from "../constants/blog.constants";
import { BLOG_BODY, BLOG_H2 } from "../constants/blog.type";
import type { BlogPost, Topic } from "../types";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/** Each slot's hand-pinned look: tilt and pin colour. */
const TILTS = [-2.2, 1.6, -1, 2.4, -1.8, 1.1];
const PINS: PinColor[] = ["red", "navy", "green", "tan", "terracotta", "red"];
/** Tilts of the sheet-number tags. */
const TAG_TILTS = [2, -1.5, 1, -2, 1.5, -1, 2];

type TopicTab = "All" | Topic;

const matches = (post: BlogPost, topic: TopicTab, query: string) => {
  if (topic !== "All" && post.topic !== topic) return false;
  const q = query.trim().toLowerCase();
  return !q || `${post.title} ${post.excerpt} ${post.topic}`.toLowerCase().includes(q);
};

/* ---------------- notes per sheet: 3 × 2 on desktop, 2 × 2 on tablets, 3 × 1 on phones ---------------- */
const SHEET_QUERIES = [
  { query: "(min-width: 1024px)", size: 6 },
  { query: "(min-width: 640px)", size: 4 },
] as const;
const subscribeSheet = (onChange: () => void) => {
  const lists = SHEET_QUERIES.map(({ query }) => window.matchMedia(query));
  lists.forEach((l) => l.addEventListener("change", onChange));
  return () => lists.forEach((l) => l.removeEventListener("change", onChange));
};
const sheetSize = () => SHEET_QUERIES.find(({ query }) => window.matchMedia(query).matches)?.size ?? 3;
const useSheetSize = () => useSyncExternalStore(subscribeSheet, sheetSize, () => 6);

/** Sheet numbers to show: the first, the last, and two either side of the current one ("…" between). */
function sheetWindow(current: number, count: number): (number | "gap")[] {
  const keep = new Set([0, count - 1, current - 2, current - 1, current, current + 1, current + 2].filter((n) => n >= 0 && n < count));
  const out: (number | "gap")[] = [];
  [...keep].sort((a, b) => a - b).forEach((n, i, all) => {
    if (i > 0 && n - all[i - 1] > 1) out.push("gap");
    out.push(n);
  });
  return out;
}

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * 04 · The notice board: every note pinned up, a sheet at a time.
 *
 * The board never changes size, however many notes there are: it holds one
 * sheet (6 notes on desktop, 4 on tablets, 3 on phones), and every note is the
 * same height (two-line title, two-line excerpt). Empty slots show a dashed
 * "space for a note" outline, so a short sheet keeps the board's shape.
 *
 * Moving between sheets (← →, the tilted sheet-number tags, arrow keys on the
 * board, or a swipe on touch screens): the notes on the board are swept off
 * the cork in the direction of travel, the next sheet's notes fly in from the
 * other side and are pinned up (their pins drop in), and the sheet counter
 * rolls over. Folder tabs and search sweep the same way, back to sheet 1.
 * Nothing found: a crumpled note says so over the empty slots.
 *
 * Entrance (once, on scroll): the header; the folder tabs rise from behind
 * the board's edge; the search strip unrolls; the notes are pinned up in a
 * wave. Hover: a note lifts and straightens, its pin tips, its photo zooms.
 * With reduced motion everything simply changes in place.
 */
function BoardSection({ posts }: { posts: readonly BlogPost[] }) {
  const ref = useRef<HTMLElement>(null);
  const [topic, setTopic] = useState<TopicTab>("All");
  const [query, setQuery] = useState("");
  /** What's typed in the search strip; the board filters a moment after typing stops. */
  const [typed, setTyped] = useState("");
  const [page, setPage] = useState(0);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const outTween = useRef<gsap.core.Tween | null>(null);
  /** Set just before the sheet changes: the direction to bring the new notes in from. */
  const pending = useRef<number | null>(null);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const reduced = useRef(false);

  const size = useSheetSize();
  /** Folder tabs: "All", then each topic the posts are filed under, biggest first. */
  const topics = useMemo<TopicTab[]>(() => {
    const tally = new Map<Topic, number>();
    for (const p of posts) tally.set(p.topic, (tally.get(p.topic) ?? 0) + 1);
    return ["All", ...[...tally].sort((a, b) => b[1] - a[1]).map(([t]) => t)];
  }, [posts]);
  const filtered = useMemo(() => posts.filter((p) => matches(p, topic, query)), [posts, topic, query]);
  const sheets = Math.max(1, Math.ceil(filtered.length / size));
  const current = Math.min(page, sheets - 1);
  const slots = Array.from({ length: size }, (_, i) => filtered[current * size + i] ?? null);
  const first = filtered.length ? current * size + 1 : 0;
  const last = Math.min(filtered.length, (current + 1) * size);
  const counts = useMemo(
    () => Object.fromEntries(topics.map((t) => [t, posts.filter((p) => t === "All" || p.topic === t).length])) as Record<TopicTab, number>,
    [posts, topics],
  );

  const slotEls = () => gsap.utils.toArray<HTMLElement>("[data-slot]", ref.current ?? undefined);

  /**
   * Changes the sheet: the notes on the board are swept off towards `-dir`,
   * then the content changes while nothing is showing, and the effect below
   * brings the new sheet in from `dir`. The board's size never changes.
   */
  const turn = (apply: () => void, dir: number) => {
    if (reduced.current) return apply();
    outTween.current?.progress(1);
    const commit = () => {
      outTween.current = null;
      pending.current = dir;
      apply();
    };
    const notes = slotEls().filter((el) => el.dataset.slot === "note");
    if (!notes.length) return commit();
    outTween.current = gsap.to(notes, {
      autoAlpha: 0,
      x: -dir * 90,
      y: 18,
      rotation: -dir * 9,
      duration: 0.32,
      ease: "power2.in",
      stagger: { each: 0.035, from: dir > 0 ? "start" : "end" },
      overwrite: true,
      onComplete: commit,
    });
  };

  const goTo = (target: number) => {
    const next = Math.max(0, Math.min(sheets - 1, target));
    if (next === current) return;
    turn(() => setPage(next), next > current ? 1 : -1);
  };
  const pickTopic = (t: TopicTab) => {
    if (t === topic) return;
    turn(() => {
      setTopic(t);
      setPage(0);
    }, 1);
  };
  const search = (value: string) => {
    setTyped(value);
    if (typingTimer.current) clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => {
      turn(() => {
        setQuery(value);
        setPage(0);
      }, 1);
    }, 250);
  };
  const reset = () => {
    setTyped("");
    turn(() => {
      setTopic("All");
      setQuery("");
      setPage(0);
    }, -1);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("input")) return;
    if (e.key === "ArrowRight") goTo(current + 1);
    else if (e.key === "ArrowLeft") goTo(current - 1);
    else return;
    e.preventDefault();
  };
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") swipeStart.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - start.y) * 1.5) goTo(current + (dx < 0 ? 1 : -1));
  };

  /* ---------------- entrance (once) ---------------- */
  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!root || !contextSafe || reduced.current) return;

      const header = headerParts(root);
      const tabs = gsap.utils.toArray<HTMLElement>("[data-tab]", root);
      const strip = root.querySelector<HTMLElement>("[data-search]");
      const notes = slotEls();
      const pins = notes.map((n) => n.querySelector<HTMLElement>("[data-pin]"));
      const pager = root.querySelector<HTMLElement>("[data-pager]");

      gsap.set([header.label, header.heading, header.lead, strip, pager, ...notes].filter(Boolean), { autoAlpha: 0 });
      gsap.set(tabs, { yPercent: 110 });

      let stop = () => {};
      const build = contextSafe(() => {
        const splits: SplitText[] = [];
        const trigger = { trigger: root, start: "top 75%", once: true };
        const tl = gsap.timeline({ scrollTrigger: trigger });
        revealHeader(tl, header, trigger, splits);
        tl.add(() => settleHeader(header, splits));

        const boardTl = gsap.timeline({ scrollTrigger: { trigger: root.querySelector("[data-board]") ?? root, start: "top 80%", once: true } });
        boardTl.to(tabs, { yPercent: 0, duration: 0.6, ease: "back.out(1.8)", stagger: 0.06, clearProps: "transform" }, 0);
        if (strip) boardTl.fromTo(strip, { autoAlpha: 1, clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.8, ease: "power3.inOut", clearProps: "clipPath" }, 0.2);
        notes.forEach((note, i) => {
          const at = 0.45 + i * 0.13;
          const pin = pins[i];
          if (pin) boardTl.fromTo(pin, { autoAlpha: 0, y: -70, scale: 2.2 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.35, ease: "power3.in", clearProps: "transform" }, at);
          boardTl.fromTo(
            note,
            { autoAlpha: 0, y: -30, rotation: i % 2 ? 14 : -14, transformOrigin: "50% 0%" },
            { autoAlpha: 1, y: 0, rotation: 0, duration: 1.3, ease: "elastic.out(1, 0.4)", clearProps: "transform,opacity,visibility" },
            at + 0.3,
          );
        });
        if (pager) boardTl.fromTo(pager, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "back.out(2)", clearProps: "transform,opacity,visibility" }, 0.9);
      });

      document.fonts.ready.then(() => {
        if (ref.current) stop = afterIntro(build);
      });
      return () => {
        stop();
        if (typingTimer.current) clearTimeout(typingTimer.current);
      };
    },
    { scope: ref },
  );

  /* ---------------- a new sheet: its notes fly in from the direction of travel and are pinned up ---------------- */
  useGSAP(
    () => {
      const dir = pending.current;
      const root = ref.current;
      if (dir === null || !root) return;
      pending.current = null;

      const slotsNow = slotEls();
      const notes = slotsNow.filter((el) => el.dataset.slot === "note");
      const ghosts = slotsNow.filter((el) => el.dataset.slot === "ghost");
      const order = dir > 0 ? notes : [...notes].reverse();
      gsap.fromTo(
        order,
        { autoAlpha: 0, x: dir * 110, y: -26, rotation: dir * 10, transformOrigin: "50% 0%" },
        { autoAlpha: 1, x: 0, y: 0, rotation: 0, duration: 0.9, ease: "elastic.out(1, 0.65)", stagger: 0.07, delay: 0.05, overwrite: true, clearProps: "transform,opacity,visibility" },
      );
      order.forEach((note, i) => {
        const pin = note.querySelector("[data-pin]");
        if (pin) gsap.fromTo(pin, { autoAlpha: 0, y: -40, scale: 2 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.3, ease: "power3.in", delay: 0.35 + i * 0.07, clearProps: "transform,opacity,visibility" });
      });
      gsap.fromTo(ghosts, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, delay: 0.2, overwrite: true, clearProps: "opacity,visibility" });

      // the sheet counter rolls over, in the direction of travel
      const counter = root.querySelector<HTMLElement>("[data-counter]");
      if (counter) gsap.fromTo(counter, { yPercent: dir * 100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.45, ease: "back.out(2)" });
      const empty = root.querySelector<HTMLElement>("[data-empty]");
      if (empty) gsap.fromTo(empty, { autoAlpha: 0, scale: 0.4, rotation: -30 }, { autoAlpha: 1, scale: 1, rotation: -2, duration: 0.9, ease: "elastic.out(1, 0.5)" });
    },
    { scope: ref, dependencies: [topic, query, current, size] },
  );

  return (
    <section ref={ref} id="all-notes" className="relative scroll-mt-24 overflow-hidden bg-paper-wall">
      <PaperWall tint="peach" />
      <Container className="relative py-20 lg:py-28">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between lg:gap-12">
          <div className="lg:max-w-[calc(640px*var(--hs))]">
            <Eyebrow data-head="label">{board.eyebrow}</Eyebrow>
            <SectionHeading data-head="heading" type={BLOG_H2} headline={board.headline} />
          </div>
          <BodyText data-head="lead" type={BLOG_BODY} className="lg:mt-11 lg:w-[calc(460px*var(--hs))] lg:shrink-0">
            {board.lead}
          </BodyText>
        </div>

        {/* folder tabs and the search strip */}
        <div className="mt-12 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div role="toolbar" aria-label="Filter notes by topic" className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-0 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0">
            {topics.map((t) => {
              const active = t === topic;
              return (
                <button
                  key={t}
                  type="button"
                  data-tab
                  aria-pressed={active}
                  onClick={() => pickTopic(t)}
                  className={cn(
                    "relative shrink-0 cursor-pointer rounded-t-lg px-4 pt-2.5 pb-3 font-typewriter text-xs font-bold tracking-[1.1px] text-ink-warm uppercase transition-[translate,box-shadow] duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-blue",
                    active ? "-translate-y-1.5 shadow-[0_-3px_8px_rgb(61_41_20/0.15)]" : "translate-y-1 hover:translate-y-0",
                  )}
                  style={{ backgroundColor: t === "All" ? "#fffdf7" : topicPaper(t) }}
                >
                  {t}
                  <span className="ml-1.5 text-[10px] text-stone">{counts[t]}</span>
                </button>
              );
            })}
          </div>

          <label data-search className="relative flex items-center gap-2 rounded-md bg-index-card px-4 py-2.5 shadow-[0_3px_8px_rgb(61_41_20/0.14)] lg:w-[320px]">
            <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4 shrink-0 text-terracotta-deep">
              <circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="2" />
              <path d="M13 13 L18 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
            <span className="sr-only">Search the notes</span>
            <input
              type="search"
              value={typed}
              onChange={(e) => search(e.target.value)}
              placeholder={board.searchPlaceholder}
              className="w-full bg-transparent font-inter text-[15px] text-ink-warm placeholder:text-stone/70 focus:outline-none"
            />
          </label>
        </div>

        {/* the cork board: always one sheet, always the same size */}
        <div
          data-board
          role="region"
          aria-roledescription="notice board"
          aria-label={`Notes, sheet ${current + 1} of ${sheets}`}
          tabIndex={0}
          onKeyDown={onKey}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          className="relative touch-pan-y overflow-clip rounded-b-2xl rounded-tr-2xl border-[10px] border-[#a7774d] bg-[#c79b67] shadow-[0_18px_36px_rgb(61_41_20/0.22)] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-royal-blue lg:rounded-tl-none"
        >
          <div aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-lg">
            <Image src={corkBoard} alt="Cork notice board of blog articles" title="Cork notice board of blog articles" fill sizes="100vw" className="object-cover opacity-90" />
          </div>

          <p aria-live="polite" className="relative px-5 pt-5 font-typewriter text-xs font-bold tracking-[1.2px] text-ink-warm uppercase sm:px-8">
            <span className="inline-block rounded-sm bg-notepaper/90 px-2.5 py-1 align-middle">
              {filtered.length ? `Notes ${first}–${last} of ${filtered.length}` : "No notes"}
            </span>
          </p>

          <ul className="relative grid gap-x-7 gap-y-10 px-5 pt-9 pb-8 sm:grid-cols-2 sm:px-8 lg:grid-cols-3 lg:gap-x-9 lg:gap-y-12">
            {slots.map((post, i) =>
              post ? (
                <li key={post.slug} data-slot="note" className="relative">
                  <NoteCard post={post} index={i} />
                </li>
              ) : (
                <li key={`ghost-${i}`} data-slot="ghost" aria-hidden="true" className="relative">
                  <GhostCard />
                </li>
              ),
            )}
          </ul>

          {/* nothing found: over the empty slots, so the board keeps its size */}
          {filtered.length === 0 && (
            <div data-empty className="absolute top-1/2 left-1/2 z-30 w-[290px] -translate-x-1/2 -translate-y-1/2">
              <div className="-rotate-2 rounded-sm bg-notepaper p-6 text-center shadow-[0_10px_24px_rgb(61_41_20/0.3)]">
                <p className="font-instrument text-2xl leading-8 font-bold text-marker-navy">No notes on that yet.</p>
                <p className="mt-2 font-inter text-sm text-stone">Try another folder or a shorter word.</p>
                <button
                  type="button"
                  onClick={reset}
                  className="mt-4 cursor-pointer font-typewriter text-xs font-bold tracking-[1.2px] text-brand-red uppercase underline-offset-4 hover:underline"
                >
                  Clear the board
                </button>
              </div>
            </div>
          )}

          {/* the sheet controls along the board's bottom rail */}
          <nav data-pager aria-label="Sheets of notes" className="relative flex items-center justify-between gap-3 border-t-2 border-dashed border-[#8a6b4b]/30 px-5 py-5 sm:px-8">
            <SheetArrow dir={-1} disabled={current === 0} onClick={() => goTo(current - 1)} />

            <ol className="flex items-center gap-1.5 sm:gap-2">
              {sheetWindow(current, sheets).map((n, i) =>
                n === "gap" ? (
                  <li key={`gap-${i}`} aria-hidden="true" className="px-0.5 font-typewriter text-sm font-bold text-notepaper">
                    …
                  </li>
                ) : (
                  <li key={n}>
                    <button
                      type="button"
                      aria-label={`Sheet ${n + 1}`}
                      aria-current={n === current ? "page" : undefined}
                      onClick={() => goTo(n)}
                      className={cn(
                        "flex size-9 cursor-pointer items-center justify-center rounded-[4px] font-typewriter text-sm font-bold shadow-[0_2px_5px_rgb(61_41_20/0.25)] transition-[translate,scale,background-color] duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] [rotate:var(--t)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-blue sm:size-10",
                        n === current ? "scale-110 bg-brand-red text-white" : "bg-notepaper text-ink-warm hover:-translate-y-1 hover:bg-note-yellow",
                        // phones: only the current sheet's neighbours fit
                        Math.abs(n - current) > 1 && n !== 0 && n !== sheets - 1 && "max-sm:hidden",
                      )}
                      style={{ "--t": `${TAG_TILTS[n % TAG_TILTS.length]}deg` } as CSSProperties}
                    >
                      {n + 1}
                    </button>
                  </li>
                ),
              )}
            </ol>

            <SheetArrow dir={1} disabled={current >= sheets - 1} onClick={() => goTo(current + 1)} />

            {/* the sheet counter, rolling over */}
            <p className="pointer-events-none absolute -top-4 right-5 hidden overflow-hidden rounded-sm bg-[#2a231c] px-2.5 py-1 font-typewriter text-[11px] font-bold tracking-[1.3px] text-[#ffcf7a] shadow-[0_3px_8px_rgb(0_0_0/0.3)] sm:right-8 lg:block">
              SHEET{" "}
              <span data-counter className="inline-block">
                {pad(current + 1)}
              </span>{" "}
              / {pad(sheets)}
            </p>
          </nav>
        </div>
      </Container>
    </section>
  );
}

/** ← / → on the board's rail: a round brass button. */
function SheetArrow({ dir, disabled, onClick }: { dir: -1 | 1; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={dir < 0 ? "Previous sheet" : "Next sheet"}
      disabled={disabled}
      onClick={onClick}
      className="group flex shrink-0 cursor-pointer items-center gap-2 rounded-full bg-[#2a231c] px-4 py-2.5 font-typewriter text-xs font-bold tracking-[1.2px] text-[#ffcf7a] uppercase shadow-[0_4px_10px_rgb(0_0_0/0.25)] transition-[translate,opacity] duration-300 enabled:hover:-translate-y-0.5 disabled:cursor-default disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-blue"
    >
      {dir < 0 && (
        <span aria-hidden="true" className="inline-block transition-transform duration-300 group-enabled:group-hover:-translate-x-1">
          ←
        </span>
      )}
      <span className="max-sm:sr-only">{dir < 0 ? "Prev" : "Next"}</span>
      {dir > 0 && (
        <span aria-hidden="true" className="inline-block transition-transform duration-300 group-enabled:group-hover:translate-x-1">
          →
        </span>
      )}
    </button>
  );
}

/** One note pinned to the board: photo, topic stamp, title, excerpt and meta. Every note is the same height. */
function NoteCard({ post, index }: { post: BlogPost; index: number }) {
  const tilt = TILTS[index % TILTS.length];
  return (
    <article
      className="group/note relative h-full [rotate:var(--tilt)] transition-[rotate,translate,scale] duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] hover:-translate-y-2 hover:scale-[1.02] hover:[rotate:0deg] focus-within:-translate-y-2 focus-within:[rotate:0deg]"
      style={{ "--tilt": `${tilt}deg` } as CSSProperties}
    >
      <Pin
        data-pin=""
        color={PINS[index % PINS.length]}
        className="-top-2 left-[calc(50%-7px)] z-20 transition-[rotate] duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] group-hover/note:-rotate-[24deg]"
      />
      <Link
        href={post.href} title={post.title}
        className="flex h-full flex-col rounded-[3px] bg-index-card p-3 pb-5 shadow-[0_8px_16px_rgb(61_41_20/0.22)] transition-shadow duration-500 group-hover/note:shadow-[0_20px_32px_rgb(61_41_20/0.3)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-royal-blue"
      >
        <div className="relative aspect-[2/1] overflow-hidden rounded-[2px] bg-index-card">
          <Image
            src={post.cover}
            alt={post.title} title={post.title} aria-hidden="true"
            fill
            sizes="(min-width: 1024px) 360px, (min-width: 640px) 45vw, 90vw"
            className="object-contain"
          />
        </div>
        {/* the topic sits under the cover, never on it */}
        <span
          className="mx-1 mt-3 self-start rounded-[3px] px-2 py-0.5 font-typewriter text-[10px] font-bold tracking-[1.1px] text-ink-warm uppercase"
          style={{ backgroundColor: topicPaper(post.topic) }}
        >
          {post.topic}
        </span>
        <h3 className="mt-2 line-clamp-2 min-h-[52px] px-1 text-[20px] leading-[26px] font-bold text-ink-warm decoration-brand-red decoration-2 underline-offset-4 group-hover/note:underline">
          {post.title}
        </h3>
        <p className="mt-2 line-clamp-2 min-h-[44px] px-1 font-inter text-[14.5px] leading-[22px] text-stone">{post.excerpt}</p>
        <p className="mt-auto flex items-center justify-between px-1 pt-4 font-typewriter text-[10.5px] leading-4 font-bold tracking-[1px] text-terracotta-deep uppercase">
          <span>{post.date}</span>
          <span>{post.readTime} min read</span>
        </p>
      </Link>
    </article>
  );
}

/** An empty slot: a dashed outline of a note, the same size, with the pin hole where a note would go. */
function GhostCard() {
  return (
    <div className="relative flex h-full flex-col rounded-[3px] outline-2 -outline-offset-2 outline-dashed outline-notepaper/45 p-3 pb-5">
      <span className="absolute -top-1 left-[calc(50%-3px)] size-1.5 rounded-full bg-[#5a4330]/50" />
      <div className="flex aspect-[16/10] items-center justify-center">
        <span className={cn("font-instrument text-lg font-bold text-notepaper/70")}>Space for the next note</span>
      </div>
      <div className="mt-4 min-h-[52px]" />
      <div className="mt-2 min-h-[44px]" />
      <div className="pt-4 text-[10.5px] leading-4">&nbsp;</div>
    </div>
  );
}

export default BoardSection;
