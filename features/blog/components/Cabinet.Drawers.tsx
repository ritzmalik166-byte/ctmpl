"use client";

import { useId, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Tape } from "@/features/about/components/Paper";
import { cn } from "@/lib/utils/cn";
import { topicPaper } from "../constants/blog.constants";
import type { BlogPost } from "../types";

const formatReads = (n: number) => n.toLocaleString("en-IN");

/**
 * The filing cabinet: one drawer per most-read note.
 *
 * Desktop (lg+): hovering, focusing or clicking a drawer pulls it out (a
 * small overshoot, the cabinet rattles) and its folder slides out from
 * behind the cabinet's side into the space beside it; the other drawers ease
 * shut. Below lg the drawers are an accordion: tap one to open its folder
 * under it. The first drawer starts open. Drawer fronts are real buttons
 * (aria-expanded / aria-controls); the entrance lives in Cabinet.Reveal.
 */
function CabinetDrawers({ posts }: { posts: readonly BlogPost[] }) {
  const [open, setOpen] = useState(0);
  const baseId = useId();
  const ref = useRef<HTMLDivElement>(null);
  const previous = useRef(open);

  useGSAP(
    () => {
      const root = ref.current;
      const was = previous.current;
      previous.current = open;
      if (!root || was === open || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const desktop = window.matchMedia("(min-width: 1024px)").matches;
      const fronts = gsap.utils.toArray<HTMLElement>('[data-cab="front"]', root);
      const folders = gsap.utils.toArray<HTMLElement>('[data-cab="folder"]', root);
      const body = root.querySelector('[data-cab="body"]');

      // the drawer pulls out with a little overshoot; the old one is pushed shut
      if (fronts[open]) gsap.fromTo(fronts[open], { x: 0 }, { keyframes: { x: [22, 12] }, duration: 0.55, ease: "power2.out" });
      if (fronts[was]) gsap.to(fronts[was], { x: 0, duration: 0.4, ease: "power3.out" });
      if (body) gsap.fromTo(body, { x: 0 }, { keyframes: { x: [-3, 3, -2, 1, 0] }, duration: 0.35, ease: "none" });

      if (!desktop) return;
      // the new folder slides out from behind the cabinet; the old one slides back in
      if (folders[was]) {
        gsap.fromTo(folders[was], { autoAlpha: 1, x: 0 }, { autoAlpha: 0, x: -140, duration: 0.35, ease: "power2.in", clearProps: "transform,opacity,visibility" });
      }
      if (folders[open]) {
        gsap.fromTo(
          folders[open],
          { xPercent: -105, rotation: -2 },
          { xPercent: 0, rotation: 0, duration: 0.8, ease: "back.out(1.3)", delay: 0.08, clearProps: "transform" },
        );
      }
    },
    { dependencies: [open], scope: ref },
  );

  return (
    <div ref={ref} data-cab="cabinet" className="relative mt-14 wide-zoom lg:mt-16 lg:flex lg:h-[540px]">
      {/* the cabinet: steel body, four drawers */}
      <div
        data-cab="body"
        className="relative z-10 rounded-[14px] bg-[linear-gradient(180deg,#6d808a,#56666f)] p-3 shadow-[0_18px_30px_rgb(61_41_20/0.25)] lg:w-[300px] lg:shrink-0"
      >
        {/* the top edge catching the light */}
        <span aria-hidden="true" className="absolute inset-x-3 top-1 h-1 rounded-full bg-white/20" />
        <ul className="flex h-full flex-col gap-2.5">
          {posts.map((post, index) => {
            const isOpen = open === index;
            const frontId = `${baseId}-drawer-${index}`;
            const panelId = `${baseId}-folder-${index}`;
            return (
              <li key={post.slug} className="flex flex-col lg:flex-1">
                <button
                  id={frontId}
                  type="button"
                  data-cab="front"
                  aria-expanded={isOpen}
                  aria-controls={`${panelId} ${panelId}-m`}
                  onClick={() => setOpen(index)}
                  onFocus={() => setOpen(index)}
                  onPointerEnter={(e) => {
                    if (e.pointerType === "mouse" && window.matchMedia("(min-width: 1024px)").matches) setOpen(index);
                  }}
                  className={cn(
                    "relative flex min-h-[92px] w-full flex-1 cursor-pointer items-center gap-4 rounded-lg px-4 text-left transition-colors duration-300",
                    "bg-[linear-gradient(180deg,#9aaeb6,#86999f)] shadow-[inset_0_2px_0_rgb(255_255_255/0.25),inset_0_-3px_0_rgb(0_0_0/0.15),0_3px_5px_rgb(0_0_0/0.18)]",
                    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a472]",
                    isOpen && "bg-[linear-gradient(180deg,#a8bcc3,#93a7ad)]",
                  )}
                >
                  {/* label holder: a brass frame round a typed card */}
                  <span className="flex flex-col items-center gap-1.5">
                    <span className="rounded-[3px] border-2 border-[#c9a472] bg-[#b38f5e] p-[3px] shadow-[0_1px_2px_rgb(0_0_0/0.3)]">
                      <span
                        data-cab="label"
                        className="block min-w-[104px] rounded-[1px] bg-index-card px-2 py-1 text-center font-typewriter text-[11px] leading-[13px] font-bold tracking-[0.8px] whitespace-nowrap text-ink-warm uppercase"
                      >
                        No. {index + 1} · {post.topic}
                      </span>
                    </span>
                    {/* the brass pull */}
                    <span aria-hidden="true" className="h-2.5 w-[72px] rounded-full bg-linear-to-b from-[#e2c48f] to-[#a8844f] shadow-[0_2px_2px_rgb(0_0_0/0.3)]" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 text-[15px] leading-[19px] font-bold text-[#1f2a30]">{post.title}</span>
                    <span className="mt-1 block font-typewriter text-[11px] font-bold tracking-[0.6px] text-[#2f3d44]">
                      <span data-cab="reads" data-value={post.reads}>
                        {formatReads(post.reads)}
                      </span>{" "}
                      reads
                    </span>
                  </span>
                  {index === 0 && (
                    <span
                      data-cab="rosette"
                      aria-label="Most read"
                      className="absolute -top-3 -right-3 flex size-12 items-center justify-center rounded-full border-[3px] border-dashed border-[#fbe7a1] bg-brand-red font-instrument text-base font-bold text-white shadow-[0_3px_6px_rgb(0_0_0/0.3)] lg:-right-4"
                      style={{ rotate: "12deg" }}
                    >
                      #1
                    </span>
                  )}
                </button>

                {/* phones and tablets: the folder opens under its drawer */}
                <div
                  id={`${panelId}-m`}
                  role="region"
                  aria-labelledby={frontId}
                  className={cn("grid transition-[grid-template-rows] duration-500 ease-out lg:hidden", isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}
                >
                  <div className="overflow-hidden" inert={!isOpen}>
                    <div className="pt-3 pb-1">
                      <Folder post={post} index={index} compact />
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        {/* the cabinet's feet */}
        <span aria-hidden="true" className="absolute -bottom-2 left-6 h-2 w-8 rounded-b bg-[#3f4c53]" />
        <span aria-hidden="true" className="absolute right-6 -bottom-2 h-2 w-8 rounded-b bg-[#3f4c53]" />
      </div>

      {/* desktop: the open folder slides out from behind the cabinet's side */}
      <div className="relative hidden min-w-0 flex-1 overflow-hidden lg:block">
        {posts.map((post, index) => {
          const isOpen = open === index;
          return (
            <div
              key={post.slug}
              id={`${baseId}-folder-${index}`}
              data-cab="folder"
              role="region"
              aria-labelledby={`${baseId}-drawer-${index}`}
              inert={!isOpen}
              className={cn("absolute inset-y-6 left-0 w-full pl-6", isOpen ? "visible" : "invisible")}
            >
              <Folder post={post} index={index} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** A manila folder holding the note: its tab, a paper clip, and the note's sheet. */
function Folder({ post, index, compact = false }: { post: BlogPost; index: number; compact?: boolean }) {
  return (
    <div className={cn("relative h-full", compact ? "pt-5" : "pt-7")}>
      {/* the folder's tab */}
      <span
        className="absolute top-0 left-5 rounded-t-md px-4 pt-1.5 pb-2 font-typewriter text-[11px] font-bold tracking-[0.8px] text-ink-warm uppercase"
        style={{ backgroundColor: "#e2bd7f" }}
      >
        No. {index + 1} · {post.topic}
      </span>
      <div className="relative h-full rounded-[10px] bg-[#e9c98f] p-3 shadow-[0_10px_20px_rgb(61_41_20/0.18)] sm:p-4">
        <article
          className={cn(
            "relative flex h-full flex-col gap-5 rounded-md bg-index-card p-5 shadow-[0_2px_5px_rgb(61_41_20/0.15)] sm:p-6",
            !compact && "lg:flex-row lg:items-center lg:gap-8 lg:p-8",
          )}
          style={{ rotate: compact ? undefined : "-0.6deg" }}
        >
          {/* the paper clip */}
          <span
            aria-hidden="true"
            className="absolute -top-3 right-10 h-10 w-4 rounded-full border-[3px] border-[#9aa5ab] shadow-[1px_1px_1px_rgb(0_0_0/0.15)]"
          />
          <div className={cn("relative w-full shrink-0", !compact && "lg:w-[460px]")}>
            <div className="relative aspect-[2/1] overflow-hidden rounded-[4px] bg-index-card shadow-[0_3px_8px_rgb(61_41_20/0.2)]">
              <Image src={post.cover} alt={post.title} title={post.title} aria-hidden="true" fill sizes="(min-width: 1024px) 460px, 90vw" className="object-contain" />
            </div>
            <Tape width={70} rotate={-4} className="-top-5 left-[calc(50%-35px)]" />
          </div>
          <div className="min-w-0">
            <span
              className="inline-block rounded-[3px] px-2 py-0.5 font-typewriter text-[11px] font-bold tracking-[0.8px] text-ink-warm uppercase"
              style={{ backgroundColor: topicPaper(post.topic) }}
            >
              {post.topic}
            </span>
            <h3 className={cn("mt-3 text-[22px] leading-[28px] font-bold text-ink-warm sm:text-[26px] sm:leading-[32px]", !compact && "lg:line-clamp-3")}>{post.title}</h3>
            <p className={cn("mt-3 font-inter text-[15px] leading-6 text-stone", !compact && "lg:line-clamp-4")}>{post.excerpt}</p>
            <p className="mt-4 font-typewriter text-[11.5px] font-bold tracking-[0.6px] text-terracotta-deep uppercase">
              {post.date} · {post.readTime} min read · {formatReads(post.reads)} reads
            </p>
            <Link
              href={post.href} title="Read the note"
              className="mt-4 inline-block font-instrument text-xl font-bold text-marker-navy underline decoration-marker-red/50 decoration-2 underline-offset-4 transition-colors hover:text-marker-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marker-navy"
            >
              Read the note →
            </Link>
          </div>
        </article>
      </div>
    </div>
  );
}

export default CabinetDrawers;
