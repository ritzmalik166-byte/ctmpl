"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Container from "@/components/ui/Container";
import ButtonLink from "@/components/ui/ButtonLink";
import { PaperWall, Tape } from "@/features/about/components/Paper";
import { Eyebrow } from "@/features/about/components/SectionIntro";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { FLIGHT_FROM_TOP_RIGHT, flyLabelPlane } from "@/lib/animations/labelPlaneFlight";
import { posts, topicPaper } from "../constants/blog.constants";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/**
 * 03 · The latest note, clipped to a clipboard on the desk.
 *
 * Entrance, once, as it scrolls into view:
 *  - the clipboard slides across the desk and the clip snaps down on the
 *    page; the cover photo is slipped under the clip; a red "NEW" stamp
 *    thumps onto its corner;
 *  - beside it the topic tag is typed, the title's words rise in a wave and
 *    are underlined with a marker stroke, the excerpt rises line by line, the
 *    meta and the button pop on.
 * While there: the photo drifts inside its frame as you scroll; with a mouse,
 * the photo leans towards the pointer and the clip lifts as if to let go.
 */
function FeaturedSection() {
  const ref = useRef<HTMLElement>(null);
  const post = posts[0];

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const q = (name: string) => root.querySelector<HTMLElement>(`[data-ft="${name}"]`);
      const [label, board, clip, photo, img, stamp, tag, title, underline, excerpt, meta, action] = [
        "label", "board", "clip", "photo", "img", "stamp", "tag", "title", "underline", "excerpt", "meta", "action",
      ].map(q);

      const hidden = [label, board, photo, stamp, tag, title, excerpt, meta, action].filter((el): el is HTMLElement => el !== null);
      gsap.set(hidden, { autoAlpha: 0 });
      if (underline) gsap.set(underline, { strokeDashoffset: 1 });

      // the photo drifts inside its frame as you scroll
      if (img) gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: 0.6 } });

      let stop = () => {};
      const build = contextSafe(() => {
        const splits: SplitText[] = [];
        const tl = gsap.timeline({ scrollTrigger: { trigger: root, start: "top 72%", once: true }, defaults: { ease: "power3.out" } });

        if (label) {
          tl.fromTo(label, { autoAlpha: 0, yPercent: 60 }, { autoAlpha: 1, yPercent: 0, duration: 0.8 }, 0);
          const plane = label.querySelector("img");
          if (plane) flyLabelPlane(plane, FLIGHT_FROM_TOP_RIGHT, { trigger: root, start: "top 72%", once: true });
        }
        if (board) tl.fromTo(board, { autoAlpha: 0, x: -160, rotation: -9 }, { autoAlpha: 1, x: 0, rotation: 0, duration: 1.1, ease: "expo.out" }, 0.1);
        if (photo) tl.fromTo(photo, { autoAlpha: 0, y: -90, rotation: 6 }, { autoAlpha: 1, y: 0, rotation: 0, duration: 0.7, ease: "power3.out" }, 0.75);
        if (clip) tl.fromTo(clip, { rotation: -32, transformOrigin: "50% 100%" }, { rotation: 0, duration: 0.18, ease: "power4.in" }, 1.35).to(board, { y: 3, duration: 0.06, yoyo: true, repeat: 1 }, 1.53);
        if (stamp) tl.fromTo(stamp, { autoAlpha: 0, scale: 2.4, rotation: -30 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.32, ease: "power4.in" }, 1.7);

        if (tag) {
          const s = SplitText.create(tag, { type: "chars", aria: "auto" });
          splits.push(s);
          gsap.set(tag, { autoAlpha: 1 });
          tl.from(s.chars, { autoAlpha: 0, duration: 0.01, stagger: 0.04, ease: "none" }, 0.5);
        }
        if (title) {
          const s = SplitText.create(title, { type: "lines,words", mask: "lines", aria: "auto" });
          splits.push(s);
          gsap.set(title, { autoAlpha: 1 });
          tl.from(s.words, { yPercent: 115, rotation: 4, duration: 0.9, stagger: 0.04 }, 0.6);
          if (underline) tl.to(underline, { strokeDashoffset: 0, duration: 0.8, ease: "power2.inOut" }, 0.6 + s.words.length * 0.04 + 0.3);
        }
        if (excerpt) {
          const s = SplitText.create(excerpt, { type: "lines", mask: "lines", aria: "auto" });
          splits.push(s);
          gsap.set(excerpt, { autoAlpha: 1 });
          tl.from(s.lines, { yPercent: 105, duration: 0.8, stagger: 0.08 }, 1.1);
        }
        const pops = [meta, action].filter((el): el is HTMLElement => el !== null);
        if (pops.length) tl.fromTo(pops, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "back.out(2)", stagger: 0.12 }, 1.4);

        tl.add(() => {
          splits.forEach((s) => s.revert());
          gsap.set(hidden, { clearProps: "transform,opacity,visibility" });
          if (clip) gsap.set(clip, { clearProps: "transform" });
        });
      });

      // with a mouse: the photo leans towards the pointer and the clip lifts
      const cleanups: (() => void)[] = [];
      if (board && photo && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        const px = gsap.quickTo(photo, "x", { duration: 0.6, ease: "power3.out" });
        const py = gsap.quickTo(photo, "y", { duration: 0.6, ease: "power3.out" });
        const pr = gsap.quickTo(photo, "rotation", { duration: 0.6, ease: "power3.out" });
        const move = contextSafe((e: PointerEvent) => {
          const r = board.getBoundingClientRect();
          const nx = (e.clientX - r.left) / r.width - 0.5;
          const ny = (e.clientY - r.top) / r.height - 0.5;
          px(nx * 14);
          py(ny * 10);
          pr(nx * 2);
        });
        const enter = contextSafe(() => {
          if (clip) gsap.to(clip, { rotation: -14, transformOrigin: "50% 100%", duration: 0.35, ease: "back.out(2)", overwrite: "auto" });
        });
        const leave = contextSafe(() => {
          px(0);
          py(0);
          pr(0);
          if (clip) gsap.to(clip, { rotation: 0, duration: 0.25, ease: "power4.in", overwrite: "auto", clearProps: "transform" });
        });
        board.addEventListener("pointermove", move);
        board.addEventListener("pointerenter", enter);
        board.addEventListener("pointerleave", leave);
        cleanups.push(() => {
          board.removeEventListener("pointermove", move);
          board.removeEventListener("pointerenter", enter);
          board.removeEventListener("pointerleave", leave);
        });
      }

      document.fonts.ready.then(() => {
        if (ref.current) stop = afterIntro(build);
      });
      return () => {
        stop();
        cleanups.forEach((fn) => fn());
      };
    },
    { scope: ref },
  );

  return (
    <section ref={ref} id="latest-note" className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="cream" />
      <Container className="relative grid items-center gap-14 py-20 lg:grid-cols-[minmax(0,560px)_minmax(0,1fr)] lg:gap-16 lg:py-28">
        {/* the clipboard */}
        <div data-ft="board" className="relative mx-auto w-full max-w-[560px] rounded-[18px] bg-[#b98a5c] p-4 pt-10 shadow-[0_18px_34px_rgb(61_41_20/0.25)] sm:p-6 sm:pt-12">
          <span aria-hidden="true" className="absolute inset-0 rounded-[18px] bg-[repeating-linear-gradient(100deg,rgb(255_255_255/0.05)_0_2px,transparent_2px_9px)]" />
          {/* the clip */}
          <span
            data-ft="clip"
            aria-hidden="true"
            className="absolute -top-4 left-[calc(50%-60px)] z-20 h-12 w-[120px] rounded-t-xl rounded-b-md bg-[linear-gradient(180deg,#d9c39a,#b09066)] shadow-[0_4px_8px_rgb(0_0_0/0.25)]"
          >
            <span className="absolute top-2.5 left-[calc(50%-14px)] h-3 w-7 rounded-full bg-[#8a6b4b]/60" />
          </span>
          <div className="relative rounded-md bg-index-card p-3 shadow-[0_2px_6px_rgb(61_41_20/0.15)]">
            <div data-ft="photo" className="relative aspect-[4/3] overflow-hidden rounded-sm">
              <Image data-ft="img" src={post.cover} alt="" fill sizes="(min-width: 1024px) 520px, 90vw" className="scale-[1.14] object-cover" />
            </div>
            <p className="mt-3 flex items-center justify-between font-typewriter text-[11px] font-bold tracking-[1.2px] text-stone uppercase">
              <span>{post.date}</span>
              <span>{post.readTime} min read</span>
            </p>
            <span
              data-ft="stamp"
              aria-hidden="true"
              className="absolute -top-3 -right-3 z-10 flex size-[72px] -rotate-12 items-center justify-center rounded-full border-[3px] border-brand-red bg-notepaper/90 font-typewriter text-sm font-bold tracking-[1.5px] text-brand-red shadow-[0_3px_8px_rgb(61_41_20/0.2)]"
            >
              NEW
            </span>
          </div>
          <Tape width={70} rotate={-4} className="-bottom-2 left-6" />
        </div>

        {/* the note */}
        <div>
          <Eyebrow data-ft="label">Latest note</Eyebrow>
          <p
            data-ft="tag"
            className="mt-6 inline-block rounded-[4px] px-3 py-1 font-typewriter text-xs font-bold tracking-[1.3px] text-ink-warm uppercase"
            style={{ backgroundColor: topicPaper[post.topic] }}
          >
            {post.topic}
          </p>
          <h2 className="relative mt-4">
            <span data-ft="title" className="block text-[32px] leading-[38px] font-bold tracking-[-0.5px] text-ink-soft sm:text-[40px] sm:leading-[46px]">
              {post.title}
            </span>
            <svg aria-hidden="true" viewBox="0 0 300 12" preserveAspectRatio="none" className="mt-2 h-3 w-[60%] overflow-visible">
              <path data-ft="underline" d="M2 8 C 60 2, 140 12, 298 5" pathLength={1} strokeDasharray="1" fill="none" stroke="var(--color-brand-red)" strokeWidth="4" strokeLinecap="round" />
            </svg>
          </h2>
          <p data-ft="excerpt" className="mt-5 max-w-[560px] font-inter text-base leading-[26px] text-stone sm:text-lg sm:leading-[28.5px]">
            {post.excerpt}
          </p>
          <p data-ft="meta" className="mt-6 font-typewriter text-xs font-bold tracking-[1.2px] text-terracotta-deep uppercase">
            {post.author}
          </p>
          <div data-ft="action" className="mt-7">
            <ButtonLink href={post.href} variant="gradient" className="max-sm:w-full sm:w-[200px]">
              Read the note →
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}

export default FeaturedSection;
