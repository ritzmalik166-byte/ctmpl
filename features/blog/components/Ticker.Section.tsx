"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { topicPaper } from "../constants/blog.constants";
import type { BlogPost } from "../types";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Base speed (px per second) of the tape. */
const SPEED = 60;

/**
 * 02 · "Fresh off the desk": a strip of ticker tape across the room with the
 * newest titles on it, running right to left.
 *  - it runs faster as you scroll, and backwards while you scroll up, then
 *    eases back to its own pace;
 *  - hovering slows it to a crawl so a title can be caught;
 *  - on arrival the tape is fed in from the left and the stamp thumps on.
 * With reduced motion the tape stands still (and scrolls sideways by hand).
 */
function TickerSection({ posts }: { posts: readonly BlogPost[] }) {
  const ref = useRef<HTMLElement>(null);
  const items = posts;

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const track = root.querySelector<HTMLElement>("[data-track]");
      const tape = root.querySelector<HTMLElement>("[data-tape]");
      const stamp = root.querySelector<HTMLElement>("[data-stamp]");
      if (!track || !tape) return;

      // the track holds the titles twice: moving it by half its width loops seamlessly
      const loop = gsap.to(track, { xPercent: -50, ease: "none", duration: track.scrollWidth / 2 / SPEED, repeat: -1, paused: true });
      const pace = { v: 1 };
      const setPace = (v: number, duration = 0.8) => gsap.to(pace, { v, duration, ease: "power2.out", overwrite: true, onUpdate: () => void loop.timeScale(pace.v) });

      let calm: gsap.core.Tween | null = null;
      let hovering = false;
      ScrollTrigger.create({
        trigger: root,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => (self.isActive ? loop.play() : loop.pause()),
        onUpdate: contextSafe((self: ScrollTrigger) => {
          if (hovering) return;
          const v = gsap.utils.clamp(-6, 6, self.getVelocity() / 250);
          setPace(Math.abs(v) < 1 ? 1 : v, 0.3);
          calm?.kill();
          calm = gsap.delayedCall(0.2, () => void (hovering || setPace(1, 1.2)));
        }),
      });

      const enter = contextSafe(() => {
        hovering = true;
        setPace(0.12, 0.5);
      });
      const leave = contextSafe(() => {
        hovering = false;
        setPace(1, 0.8);
      });
      tape.addEventListener("pointerenter", enter);
      tape.addEventListener("pointerleave", leave);

      gsap.set(tape, { clipPath: "inset(0% 100% 0% 0%)" });
      if (stamp) gsap.set(stamp, { autoAlpha: 0 });
      const stop = afterIntro(
        contextSafe(() => {
          const tl = gsap.timeline({ scrollTrigger: { trigger: root, start: "top 90%", once: true } });
          tl.to(tape, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "power3.inOut" });
          if (stamp) tl.fromTo(stamp, { autoAlpha: 0, scale: 2.2, rotation: -20 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.35, ease: "power4.in" }, 0.5).to(stamp, { scale: 1.08, duration: 0.08, yoyo: true, repeat: 1, clearProps: "transform" });
          tl.set(tape, { clearProps: "clipPath" });
          if (ScrollTrigger.isInViewport(root)) loop.play();
        }),
      );

      return () => {
        stop();
        tape.removeEventListener("pointerenter", enter);
        tape.removeEventListener("pointerleave", leave);
      };
    },
    { scope: ref },
  );

  return (
    <section ref={ref} aria-label="Fresh off the desk" className="relative overflow-hidden bg-paper-wall py-10 sm:py-12">
      <div className="relative -mx-4 -rotate-1">
        <div data-tape className="relative flex items-center overflow-hidden border-y-2 border-dashed border-[#d8c7a6] bg-notepaper py-3.5 shadow-[0_6px_14px_rgb(61_41_20/0.12)] motion-reduce:overflow-x-auto">
          <div data-track className="flex w-max shrink-0 items-center gap-10 pr-10 pl-[180px] will-change-transform sm:pl-[220px]">
            {[0, 1].map((copy) => (
              <ul key={copy} aria-hidden={copy === 1 || undefined} className="flex shrink-0 items-center gap-10">
                {items.map((post) => (
                  <li key={post.slug} className="flex shrink-0 items-center gap-3">
                    <span className="size-2.5 shrink-0 rounded-full shadow-[inset_0_0_0_1.5px_rgb(42_35_29/0.25)]" style={{ backgroundColor: topicPaper(post.topic) }} />
                    <span className="font-typewriter text-[11px] font-bold tracking-[1.2px] text-terracotta-deep uppercase">{post.topic}</span>
                    <Link
                      href={post.href} title={post.title}
                      tabIndex={copy === 1 ? -1 : undefined}
                      className="font-instrument text-lg leading-6 font-bold whitespace-nowrap text-ink-warm decoration-brand-red decoration-2 underline-offset-4 hover:underline"
                    >
                      {post.title}
                    </Link>
                    <span aria-hidden="true" className="text-[#c9a472]">
                      ✦
                    </span>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
        {/* the stamp at the start of the tape */}
        <span
          data-stamp
          aria-hidden="true"
          className="absolute top-1/2 left-6 z-10 -translate-y-1/2 -rotate-6 rounded-md border-2 border-brand-red bg-notepaper px-3 py-1.5 font-typewriter text-[11px] leading-tight font-bold tracking-[1.4px] text-brand-red uppercase shadow-[0_2px_6px_rgb(61_41_20/0.15)] sm:left-10 sm:text-xs"
        >
          Fresh off
          <br />
          the desk
        </span>
      </div>
    </section>
  );
}

export default TickerSection;
