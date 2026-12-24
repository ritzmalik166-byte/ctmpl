"use client";

import { useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import Image from "next/image";
import gsap from "gsap";
import { caseFileLabels, creativePlaygroundCopy, playgroundCases } from "../constants/creativePlayground.constants";
import { CreativeCaption, CreativeShot } from "./CreativePlayground.Creatives";
import stampApproved from "@/public/images/website/home/creative-playground/case-file/stamp-approved.png";
// the newspaper floor's production file (Print.File) cloths and card: the same studio's files
import linenNavy from "@/public/images/website/services/print/file/linen-navy.webp";
import cardTex from "@/public/images/website/services/print/file/card.webp";

/** A page's card: ivory, with the production file's card grain. */
const CARD = { backgroundColor: "#f7f1e5", backgroundImage: `url(${cardTex.src})`, backgroundSize: "256px 256px" } as const;

/** A docket caption ("WORK", "BRIEF"): small gold capitals. */
function Caption({ children, className = "" }: { children: string; className?: string }) {
  return <p className={`font-inter text-[8.5px] leading-none font-extrabold tracking-[1.8px] text-[#b08a55] uppercase ${className}`}>{children}</p>;
}

/** How long a page takes to turn (s). */
const TURN = 0.75;
/** A horizontal swipe this long (px) turns the page. */
const SWIPE = 40;
/** A press that moves less than this (px) is a tap: it turns to the next page. */
const TAP = 10;

/**
 * One page of the case file, a docket card as on the production file: its
 * number, the client's work clipped on (tablets only; `open`: it's the page
 * lying open), the client, campaign, work and brief between dotted rules, and
 * the APPROVED stamp. Tablets lay it landscape (the photo on the left, the
 * details beside it), so the file isn't taller than the screen; phones stack it.
 * `sizer`: drawn invisibly in the flow, to give the book its height.
 */
function CasePage({ index, open = false, sizer = false }: { index: number; open?: boolean; sizer?: boolean }) {
  const { client, creative, file } = playgroundCases[index];
  const number = String(index + 1).padStart(2, "0");
  return (
    <div
      aria-hidden={sizer || undefined}
      className={sizer ? "invisible col-start-1 row-start-1" : "absolute inset-0 overflow-hidden rounded-[5px] shadow-[0_2px_3px_rgba(31,22,12,0.22),0_8px_14px_rgba(31,22,12,0.14)]"}
      style={sizer ? undefined : CARD}
    >
      <div className="relative flex flex-col px-[7%] pt-[7%] pb-[6%] md:grid md:grid-cols-[46%_minmax(0,1fr)] md:items-start md:gap-x-[6%] md:px-[5%] md:pt-[4.5%] md:pb-[4%]">
        {/* the docket's number */}
        <div className="flex items-center justify-between md:col-span-2">
          <p className="font-inter text-[10px] leading-none font-bold tracking-[1.6px] text-[#c2603e] uppercase">
            {`${caseFileLabels.title} ${number} / ${String(playgroundCases.length).padStart(2, "0")}`}
          </p>
          <span className="rounded-full bg-[#30435c] px-2.5 py-[5px] font-inter text-[9px] leading-none font-bold tracking-[0.5px] text-white">{`No. ${number}`}</span>
        </div>
        {/* the photo, a 4:3 print held by a paper clip (tablets; phones have just the details) */}
        <div className="relative mx-auto mt-[7%] w-[86%] -rotate-2 bg-[#fffdf8] p-[3.5%] pb-[4%] shadow-[0_6px_12px_-4px_rgba(31,22,12,0.4)] max-md:hidden md:mt-[9%] md:w-full">
          <div className="relative aspect-[4/3] overflow-hidden bg-[#2a2622]">
            {!sizer && <CreativeShot client={client} creative={creative} open={open} sizes="380px" />}
          </div>
          <CreativeCaption client={client} services={file.services} className="mt-[4%]" />
          <svg aria-hidden="true" viewBox="0 0 26 64" className="absolute -top-4 left-[10%] h-16 w-[26px] overflow-visible drop-shadow-[0_1.5px_1.2px_rgba(31,22,12,0.3)]">
            <path d="M8 6 v44 a7 7 0 0 0 14 0 v-50 a11 11 0 0 0 -22 0 v46" fill="none" stroke="#9aa3ab" strokeWidth="2.6" strokeLinecap="round" />
          </svg>
        </div>
        {/* the details (tablets: the column beside the photo) */}
        <div className="flex min-w-0 flex-col md:mt-[4%]">
        {/* the client and campaign */}
        <p className="mt-5 font-instrument text-[24px] leading-[1.2] font-bold tracking-[-0.3px] break-words text-ink-soft md:mt-0">{file.client}</p>
        <p className="mt-1 font-inter text-[12.5px] leading-[1.5] break-words text-stone">
          <span className="font-bold text-ink-soft">{caseFileLabels.campaign} · </span>
          {file.campaign}
        </p>
        <span className="mt-4 block border-t border-dashed border-[#e3d9c6]" />
        {/* the work */}
        <Caption className="mt-4">{caseFileLabels.services}</Caption>
        <p className="mt-2 border-b border-dotted border-[#e3d9c6] pb-3 font-inter text-[13.5px] leading-[1.45] font-medium break-words text-ink-soft">{file.services}</p>
        {/* the brief */}
        <Caption className="mt-4">{caseFileLabels.brief}</Caption>
        <p className="mt-2 font-inter text-[13.5px] leading-[1.55] break-words text-stone">{file.brief}</p>
        {/* APPROVED, stamped at the foot of the page (clear of the text) */}
        <div data-book={sizer ? undefined : "stamp"} className="pointer-events-none relative mt-4 aspect-[214/88] w-[42%] max-w-[150px] -rotate-6 self-end">
          {!sizer && <Image src={stampApproved} alt="Approved" title="Approved" fill sizes="150px" className="pointer-events-none" />}
        </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Phones and tablets (below lg): the case files as one file you flip through like a book,
 * instead of the filing room. Each case is a page; choosing another (the client
 * buttons, the arrows, the name slider, or a swipe across the file) turns the
 * pages over to it (a tap or click on the file turns to the next one): forward,
 * the page lifts and turns over to the left; back,
 * the earlier page comes back over from the left. Its APPROVED stamp lands
 * once the page is down. `active` and `onSelect` are the filing room's own, so
 * the selection logic is the same as everywhere else.
 */
export function CaseBook({ active, onSelect }: { active: number; onSelect: (index: number) => void }) {
  const count = playgroundCases.length;
  // the page lying open, and the turn in progress (`leaf` turns over the `base` page)
  const [view, setView] = useState({ base: active, leaf: null as number | null, forward: true });
  const [prev, setPrev] = useState(active);
  const leafRef = useRef<HTMLDivElement>(null);
  const bookRef = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);

  // a new case: decide the direction and lay out the turn (forward: the old page turns away, showing the
  // new one under it; back: the new page comes back over the old one)
  if (prev !== active) {
    setPrev(active);
    const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const forward = (active - prev + count) % count <= count / 2;
    setView(reduced ? { base: active, leaf: null, forward: true } : forward ? { base: active, leaf: prev, forward } : { base: prev, leaf: active, forward });
  }

  // play the turn
  useLayoutEffect(() => {
    const leaf = leafRef.current;
    if (view.leaf === null || !leaf) return;
    // once it's down, the case it was turning to lies open
    const done = () => setView((v) => ({ base: v.forward ? v.base : (v.leaf ?? v.base), leaf: null, forward: true }));
    const shade = leaf.querySelector("[data-book='shade']");
    const tl = gsap.timeline({ onComplete: done });
    if (view.forward) {
      tl.fromTo(leaf, { rotationY: 0 }, { rotationY: -180, duration: TURN, ease: "power2.inOut" }).fromTo(shade, { opacity: 0 }, { opacity: 0.35, duration: TURN / 2, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
    } else {
      tl.fromTo(leaf, { rotationY: -180 }, { rotationY: 0, duration: TURN, ease: "power2.inOut" }).fromTo(shade, { opacity: 0 }, { opacity: 0.35, duration: TURN / 2, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
    }
    return () => void tl.kill();
  }, [view]);

  // the stamp lands on each page once it's open
  useLayoutEffect(() => {
    if (view.leaf !== null || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const stamp = bookRef.current?.querySelector("[data-book='base'] [data-book='stamp']");
    if (stamp) gsap.fromTo(stamp, { opacity: 0, scale: 1.8 }, { opacity: 1, scale: 1, duration: 0.18, delay: 0.05, ease: "power4.in" });
  }, [view]);

  const onPointerDown = (e: PointerEvent) => (swipe.current = { x: e.clientX, y: e.clientY });
  const onPointerUp = (e: PointerEvent) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) < TAP && Math.abs(dy) < TAP) return next(); // a tap or click: the next page
    if (Math.abs(dx) < SWIPE || Math.abs(dx) < Math.abs(dy)) return;
    onSelect((active + (dx < 0 ? 1 : -1) + count) % count); // swipe left: next page
  };
  const next = () => onSelect((active + 1) % count);

  return (
    <div
      ref={bookRef}
      data-case-book
      role="button"
      tabIndex={0}
      aria-label={`${creativePlaygroundCopy.caseFileTab}: ${playgroundCases[active].client}. ${creativePlaygroundCopy.next}`}
      className="relative mx-auto w-full max-w-[340px] cursor-pointer md:max-w-[680px] touch-pan-y pt-7 outline-none select-none focus-visible:ring-2 focus-visible:ring-[#b96245] focus-visible:ring-offset-4"
      onKeyDown={(e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        next();
      }}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => (swipe.current = null)}
    >
      {/* the cover: navy linen, its label foiled at the top, a foil stitch round it and the red strap down its edge */}
      <div
        className="relative overflow-hidden rounded-[12px] p-[4%] pt-[52px] pr-[calc(4%+8px)] shadow-[0_14px_26px_-8px_rgba(31,22,12,0.42),0_3px_6px_rgba(31,22,12,0.2)]"
        style={{ backgroundColor: "#24303f", backgroundImage: `linear-gradient(135deg, rgb(255 255 255 / 0.07), transparent 50%, rgb(255 255 255 / 0.06)), url(${linenNavy.src})`, backgroundSize: "auto, 256px 256px" }}
      >
        <span aria-hidden="true" className="pointer-events-none absolute inset-[6px] rounded-[8px] border-[0.8px] border-dashed border-[rgba(201,168,98,0.45)]" />
        <span aria-hidden="true" className="absolute inset-y-0 right-[8px] w-[6px] bg-[#e53926]" />
        <div className="absolute top-[16px] left-[18px] flex items-center gap-2.5">
          <span aria-hidden="true" className="grid size-[20px] place-items-center rounded-[3px] border border-[#c9a862]">
            <span className="size-2 rounded-[1px] bg-[#e53926]" />
          </span>
          <div className="flex flex-col gap-1">
            <p className="font-instrument text-[14px] leading-none font-bold text-[#ead7a6]">{creativePlaygroundCopy.caseFileTab}</p>
            <p className="font-inter text-[8px] leading-none font-bold tracking-[1.4px] text-[#c9a862] uppercase">{`No. ${String(active + 1).padStart(2, "0")} · ${playgroundCases[active].client}`}</p>
          </div>
        </div>
        {/* the pages; perspective so a turning page lifts towards us */}
        <div className="relative grid [perspective:1400px]">
          {/* every case's page, drawn invisibly on top of one another: the book is as tall as the longest, so no page's text ever runs off it */}
          {playgroundCases.map((c, i) => (
            <CasePage key={c.client} index={i} sizer />
          ))}
          {/* a hint of the pages underneath */}
          <span aria-hidden="true" className="absolute inset-0 translate-x-[3px] translate-y-[3px] rotate-[1.2deg] rounded-[5px] bg-[#f1e9da]" />
          <div data-book="base" className="absolute inset-0">
            <CasePage key={view.base} index={view.base} open={view.leaf === null} />
          </div>
          {view.leaf !== null && (
            // the turning page: its front is the page, its back plain paper; it turns about the spine (left edge)
            <div ref={leafRef} className="absolute inset-0 origin-left transform-3d" style={{ transform: `rotateY(${view.forward ? 0 : -180}deg)` }}>
              <div className="absolute inset-0 backface-hidden">
                <CasePage index={view.leaf} />
                <span data-book="shade" className="absolute inset-0 rounded-[5px] bg-black opacity-0" />
              </div>
              <div className="absolute inset-0 rotate-y-180 overflow-hidden rounded-[5px] backface-hidden" style={CARD} />
            </div>
          )}
        </div>
      </div>
      <p className="mt-3 text-center font-inter text-xs text-[#7a6650]">{creativePlaygroundCopy.swipeHint}</p>
    </div>
  );
}
