"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import gsap from "gsap";
import { HANDWRITING } from "@/components/website/shared/handwriting";
import { holdPage } from "@/lib/scroll/smoothScroll";
import { cn } from "@/lib/utils/cn";
import { categoryById, type WorkItem } from "../constants/work.constants";

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function NavButton({ dir, onClick, className }: { dir: -1 | 1; onClick: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={dir < 0 ? "Previous piece" : "Next piece"}
      className={cn(
        "grid size-12 shrink-0 place-items-center rounded-full bg-index-card text-ink shadow-[0_8px_18px_rgb(0_0_0/0.3)] transition-[translate,background-color] duration-300 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
        dir < 0 ? "hover:-translate-x-1" : "hover:translate-x-1",
        className,
      )}
    >
      <svg aria-hidden="true" viewBox="0 0 16 16" className={cn("size-4", dir < 0 && "rotate-180")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 8h10M9 4l4 4-4 4" />
      </svg>
    </button>
  );
}

/**
 * A piece seen up close: the print laid on a dimmed desk, its name and place
 * in the drawer below. Arrows (or ←/→, or a swipe) go through the drawer; Esc,
 * the close button or a click on the desk put it back. A website's whole page
 * scrolls inside the print; a film (when it has a file or a YouTube id, see
 * FILMS) plays as its card is clicked, in its own shape, and one reached with
 * the arrows shows its still with a play button. Rendered only in the browser (once a piece is clicked).
 */
function WorkLightbox({ items, index, onIndex, onClose }: { items: readonly WorkItem[]; index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dirRef = useRef<-1 | 1 | 0>(0);
  const swipe = useRef<number | null>(null);
  const item = items[index];
  const category = categoryById[item.category];
  const playable = Boolean(item.video || item.youtube);
  /* the film whose card was clicked plays straight away; one reached with the arrows waits on its still for its play button */
  const [playing, setPlaying] = useState(playable);
  const [shown, setShown] = useState(index);
  if (shown !== index) {
    setShown(index);
    setPlaying(false);
  }
  /* while it plays the frame takes the film's shape, wide or tall */
  const ratio = playing ? (item.aspect ?? 16 / 9) : 4 / 5;

  const close = useCallback(() => {
    const root = rootRef.current;
    if (!root || reduced()) return onClose();
    gsap.to(cardRef.current, { y: 30, scale: 0.94, rotation: 2, autoAlpha: 0, duration: 0.28, ease: "power2.in" });
    gsap.to(root, { autoAlpha: 0, duration: 0.3, delay: 0.05, onComplete: onClose });
  }, [onClose]);

  const go = useCallback(
    (dir: -1 | 1) => {
      dirRef.current = dir;
      onIndex((index + dir + items.length) % items.length);
    },
    [index, items.length, onIndex],
  );

  /* hold the page, take focus (and give it back after), and come in */
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    holdPage(true);
    closeRef.current?.focus({ preventScroll: true });
    const root = rootRef.current;
    if (root && !reduced()) {
      gsap.fromTo(root, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 });
      gsap.fromTo(cardRef.current, { y: 50, scale: 0.9, rotation: -3, autoAlpha: 0 }, { y: 0, scale: 1, rotation: 0, autoAlpha: 1, duration: 0.6, ease: "back.out(1.4)" });
    }
    return () => {
      holdPage(false);
      back?.focus({ preventScroll: true });
    };
  }, []);

  /* a new piece slides in from the side it came from */
  useLayoutEffect(() => {
    const dir = dirRef.current;
    if (!dir || !cardRef.current || reduced()) return;
    gsap.fromTo(cardRef.current, { x: dir * 80, rotation: dir * 3, autoAlpha: 0 }, { x: 0, rotation: 0, autoAlpha: 1, duration: 0.5, ease: "power3.out" });
  }, [index]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if ((e.target as HTMLElement | null)?.tagName === "VIDEO") return;
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "Tab") {
        // keep focus inside the viewer
        const focusables = rootRef.current?.querySelectorAll<HTMLElement>("button, [href], video, [tabindex]:not([tabindex='-1'])");
        if (!focusables?.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close, go]);

  const onDown = (e: PointerEvent) => {
    // (not on a playing film's controls, where a drag is a seek)
    if (e.pointerType !== "mouse" && !(e.target as HTMLElement).closest("video, iframe")) swipe.current = e.clientX;
  };
  const onUp = (e: PointerEvent) => {
    if (swipe.current === null) return;
    const dx = e.clientX - swipe.current;
    swipe.current = null;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
  };

  return createPortal(
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${item.title}, ${category.label}`}
      data-lenis-prevent=""
      className="fixed inset-0 z-[200] flex overflow-y-auto overscroll-contain bg-[rgb(28_22_17/0.86)] px-4 py-6 backdrop-blur-[6px] sm:px-8 [@media(max-height:520px)]:py-3"
      onClick={(e) => e.target === e.currentTarget && close()}
      onPointerDown={onDown}
      onPointerUp={onUp}
    >
      <button
        ref={closeRef}
        type="button"
        onClick={close}
        aria-label="Close"
        className="fixed top-3 right-3 z-10 grid size-10 sm:size-11 place-items-center rounded-full bg-index-card text-ink shadow-[0_8px_18px_rgb(0_0_0/0.3)] transition-transform duration-300 hover:rotate-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:top-6 sm:right-6 [@media(max-height:520px)]:top-3 [@media(max-height:520px)]:right-3"
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <path d="M4 4l8 8M12 4l-8 8" />
        </svg>
      </button>

      {/* (m-auto centres it, and lets the desk scroll rather than clip if a screen is too short) */}
      <div className="m-auto flex items-center gap-6 lg:gap-10" onClick={(e) => e.target === e.currentTarget && close()}>
        <NavButton dir={-1} onClick={() => go(-1)} className="hidden sm:grid" />

        <div ref={cardRef} className="flex min-w-0 flex-col items-center">
          {/* the print */}
          <div className="relative rounded-[6px] bg-index-card p-2.5 shadow-[0_30px_60px_rgb(0_0_0/0.45)] sm:p-3.5">
            <span aria-hidden="true" className="absolute -top-3 left-1/2 z-10 h-6 w-24 -translate-x-1/2 -rotate-2 bg-tape" />
            <div
              style={{ "--ar": ratio, aspectRatio: ratio } as CSSProperties}
              className="relative h-[min(calc(100svh-15rem),calc((100vw-2rem-20px)/var(--ar)))] min-h-[180px] overflow-hidden rounded-[3px] bg-[#e9dfcf] sm:h-[min(calc(100svh-11rem),calc((100vw-15.5rem)/var(--ar)),880px)] lg:h-[min(calc(100svh-11rem),calc((100vw-18rem)/var(--ar)),880px)] [@media(max-height:520px)]:h-[min(calc(100svh-6.5rem),calc((100vw-15.5rem)/var(--ar)))] [@media(max-height:520px)]:min-h-0"
            >
              {item.full ? (
                <div data-lenis-prevent="" tabIndex={0} aria-label={`${item.title}: the whole page, scroll to read`} className="absolute inset-0 overflow-y-auto overscroll-contain [scrollbar-width:thin]">
                  <Image src={item.full} alt={`${category.label}: ${item.title}, the whole page`} title={`${category.label}: ${item.title}, the whole page`} width={650} height={1699} sizes="600px" className="block h-auto w-full" />
                </div>
              ) : playing && item.youtube ? (
                <iframe
                  key={item.youtube}
                  src={`https://www.youtube-nocookie.com/embed/${item.youtube}?autoplay=1&rel=0&playsinline=1&modestbranding=1`}
                  title={`${item.title}, ${category.label}`}
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                  className="absolute inset-0 size-full bg-black"
                />
              ) : playing && item.video ? (
                <video key={item.video} src={item.video} poster={item.src} controls autoPlay playsInline className="absolute inset-0 size-full bg-black object-contain" />
              ) : (
                <>
                  <Image key={item.src} src={item.src} alt={`${category.label}: ${item.title}`} title={`${category.label}: ${item.title}`} fill sizes="(min-width: 640px) 720px, 92vw" className="object-contain" priority />
                  {playable && (
                    <button
                      type="button"
                      onClick={() => setPlaying(true)}
                      aria-label={`Play ${item.title}`}
                      className="group/play absolute inset-0 grid place-items-center bg-black/10 transition-colors duration-300 hover:bg-black/25 focus-visible:outline-none"
                    >
                      <span className="grid size-16 place-items-center rounded-full bg-white/95 pl-1 text-terracotta-deep shadow-[0_10px_30px_rgb(0_0_0/0.35)] transition-transform duration-300 group-hover/play:scale-110 group-focus-visible/play:outline-2 group-focus-visible/play:outline-offset-4 group-focus-visible/play:outline-white sm:size-20">
                        <svg aria-hidden="true" viewBox="0 0 12 12" className="size-6 sm:size-7" fill="currentColor">
                          <path d="M2.5 1.5v9l8-4.5z" />
                        </svg>
                      </span>
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          {/* its label */}
          <div className="mt-4 flex w-full items-end justify-between gap-4 px-1 text-white sm:mt-5 [@media(max-height:520px)]:mt-2">
            <div className="min-w-0">
              <p className="font-typewriter text-[11px] font-bold tracking-[1.6px] text-[#f0c9a8] uppercase">
                {category.label}
                {item.full ? " · scroll the page" : playable && !playing ? " · press play" : ""}
              </p>
              <p className={`${HANDWRITING} mt-1 truncate text-xl leading-6 font-bold sm:text-[28px] sm:leading-8 [@media(max-height:520px)]:text-lg [@media(max-height:520px)]:leading-6`}>{item.title}</p>
            </div>
            <p className="shrink-0 font-typewriter text-sm font-bold text-white/70" aria-live="polite">
              {String(index + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
            </p>
          </div>

          {/* phones: the arrows go below */}
          <div className="mt-4 flex gap-4 sm:hidden">
            <NavButton dir={-1} onClick={() => go(-1)} />
            <NavButton dir={1} onClick={() => go(1)} />
          </div>
        </div>

        <NavButton dir={1} onClick={() => go(1)} className="hidden sm:grid" />
      </div>
    </div>,
    document.body,
  );
}

export default WorkLightbox;
