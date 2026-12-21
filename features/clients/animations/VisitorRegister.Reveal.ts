"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { FLIGHT_FROM_TOP_RIGHT, flyLabelPlane } from "@/lib/animations/labelPlaneFlight";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const UNWRITTEN = "inset(-40% 100% -40% -4%)";
const WRITTEN = "inset(-40% -4% -40% -4%)";

/**
 * "A few names from the register." The reception's register, being signed.
 *
 * Entrance, as the section scrolls into view:
 *  1. the label rises and its paper plane flies in; the headline's words drop
 *     in on a slant, like letters pressed onto the page, "register" last with a bounce;
 *  2. the sector tags are hung on the wall one by one: each drops on its
 *     string and swings to rest on its hole;
 *  3. the register is brought over closed and opened: its cover (the right
 *     page) swings open from the spine (from 640px, where the pages sit side by side);
 *  4. then, with the scroll, the visitors sign in: line by line a fountain-pen
 *     nib runs along the rule, writing each name in ink as its number is
 *     stamped beside it. Scroll back and the ink lifts again, until the
 *     last name is in;
 *  5. the "…and 200+ more" note is slapped on and its pin is pushed in.
 *
 * Hover (mouse): a tag swings on its hole; a register line is struck through
 * with a highlighter; the sticky note lifts its corner towards you.
 * (The highlighter and the note's lift are CSS, in the section.)
 *
 * Waits for fonts and the welcome gateway. With reduced motion everything is simply there.
 */
export function useVisitorRegisterReveal<T extends HTMLElement = HTMLElement>() {
  const ref = useRef<T>(null);

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const one = (name: string) => root.querySelector<HTMLElement>(`[data-reg="${name}"]`);
      const all = (name: string) => gsap.utils.toArray<HTMLElement>(`[data-reg="${name}"]`, root);

      const label = one("label");
      const heading = one("heading");
      const intro = one("intro");
      const tags = all("tag");
      const book = one("book");
      const cover = one("cover");
      const heads = all("page-head");
      const rows = all("row");
      const note = one("note");
      const pin = one("pin");
      const nib = one("nib");

      gsap.set([label, heading, intro, ...tags, book, note, pin].filter(Boolean), { autoAlpha: 0 });
      gsap.set(heads, { autoAlpha: 0 });
      const names = rows.map((r) => r.querySelector<HTMLElement>("[data-reg='name']")!);
      const numbers = rows.map((r) => r.querySelector<HTMLElement>("[data-reg='no']")!);
      gsap.set(names, { clipPath: UNWRITTEN });
      gsap.set(numbers, { autoAlpha: 0 });

      const cleanups: (() => void)[] = [];
      let stopWaiting = () => {};

      const build = contextSafe(() => {
        /* ---------------- the copy ---------------- */
        const splits: SplitText[] = [];
        const copyTl = gsap.timeline({ scrollTrigger: { trigger: label ?? root, start: "top 82%", once: true }, defaults: { ease: "power3.out" } });
        if (label) {
          copyTl.fromTo(label, { autoAlpha: 0, x: -24 }, { autoAlpha: 1, x: 0, duration: 0.7 }, 0);
          const plane = label.querySelector("img");
          if (plane) flyLabelPlane(plane, FLIGHT_FROM_TOP_RIGHT, { trigger: label, start: "top 82%", once: true });
        }
        if (heading) {
          const s = SplitText.create(heading, { type: "words", aria: "auto" });
          splits.push(s);
          gsap.set(heading, { autoAlpha: 1 });
          // pressed on like rubber letters: each word drops on a slant, squashes, and settles
          copyTl.fromTo(
            s.words,
            { autoAlpha: 0, y: -46, rotation: (i) => (i % 2 ? 9 : -9), scaleY: 1.25, transformOrigin: "50% 100%" },
            { autoAlpha: 1, y: 0, rotation: 0, scaleY: 1, duration: 0.55, ease: "back.out(2.4)", stagger: 0.08 },
            0.15,
          );
          const highlight = s.words.filter((w) => (w as HTMLElement).closest(".text-brand-red"));
          if (highlight.length) {
            copyTl.to(
              highlight,
              { keyframes: { scaleY: [1, 0.78, 1.12, 1], y: [0, 4, -6, 0] }, duration: 0.6, ease: "sine.inOut" },
              0.2 + s.words.length * 0.08 + 0.3,
            );
          }
        }
        if (intro) {
          const s = SplitText.create(intro, { type: "lines", mask: "lines", aria: "auto" });
          splits.push(s);
          gsap.set(intro, { autoAlpha: 1 });
          copyTl.from(s.lines, { yPercent: 105, duration: 0.8, stagger: 0.09 }, 0.5);
        }
        // the tags are hung up: dropped on a string from their hole, swinging to rest
        // (their resting tilt is the CSS `rotate`; GSAP's rotation swings on top of it)
        tags.forEach((tag, i) => {
          copyTl
            .fromTo(
              tag,
              { autoAlpha: 0, y: -70, rotation: i % 2 ? 38 : -38, transformOrigin: "16px 50%" },
              { autoAlpha: 1, y: 0, duration: 0.42, ease: "power2.in" },
              0.75 + i * 0.13,
            )
            .to(tag, { rotation: 0, duration: 1.6, ease: "elastic.out(1.1, 0.28)" }, 1.1 + i * 0.13);
        });
        copyTl.add(() => {
          splits.forEach((x) => x.revert());
          gsap.set([label, heading, intro].filter(Boolean), { clearProps: "transform,opacity,visibility" });
          gsap.set(tags, { clearProps: "transform,opacity,visibility,y" });
        });

        /* ---------------- the register opens ---------------- */
        if (book) {
          const tl = gsap.timeline({ scrollTrigger: { trigger: book, start: "top 78%", once: true } });
          tl.fromTo(
            book,
            { autoAlpha: 0, y: 90, rotation: -7, xPercent: 8 },
            { autoAlpha: 1, y: 0, rotation: 0, xPercent: 0, duration: 1, ease: "power3.out" },
            0,
          );
          if (cover && cover.getClientRects().length && window.matchMedia("(min-width: 640px)").matches) {
            // the right page is the cover, still shut over the left: it swings open from the spine
            tl.fromTo(
              cover,
              // (its back is hidden: it comes into sight as it rises off the left page, past upright)
              { rotationY: -120, transformPerspective: 1800, transformOrigin: "0% 50%", backfaceVisibility: "hidden", filter: "brightness(0.6)" },
              { rotationY: 0, filter: "brightness(1)", duration: 1.25, ease: "power2.inOut" },
              0.55,
            ).set(cover, { clearProps: "transform,filter,backfaceVisibility" });
          }
          tl.to(heads, { autoAlpha: 1, duration: 0.3, stagger: 0.15 }, 1.5);
          tl.add(() => gsap.set(book, { clearProps: "transform" }));
        }

        /* ---------------- the visitors sign in, with the scroll ---------------- */
        if (rows.length && book) {
          const sign = gsap.timeline({ paused: true });
          rows.forEach((row, i) => {
            const name = names[i];
            const at = i * 0.5;
            sign.to(numbers[i], { autoAlpha: 1, duration: 0.08, ease: "none" }, at);
            sign.fromTo(numbers[i], { scale: 1.6 }, { scale: 1, duration: 0.2, ease: "back.out(3)" }, at);
            sign.to(name, { clipPath: WRITTEN, duration: 0.45, ease: "none" }, at + 0.05);
            if (nib) {
              // the nib runs along the line as the name is written
              sign.fromTo(
                nib,
                { autoAlpha: 1, x: () => offset(name).x - 4, y: () => offset(name).y + name.offsetHeight * 0.15 },
                {
                  x: () => offset(name).x + name.offsetWidth,
                  y: () => offset(name).y + name.offsetHeight * 0.15,
                  duration: 0.45,
                  ease: "none",
                  immediateRender: false,
                },
                at + 0.05,
              );
            }
          });
          if (nib) sign.to(nib, { autoAlpha: 0, duration: 0.2 }, ">");

          /** Where an element sits inside the book (the nib is placed in the book's px). */
          const offset = (el: HTMLElement) => {
            const b = book.getBoundingClientRect();
            const r = el.getBoundingClientRect();
            const zoom = book.offsetWidth ? b.width / book.offsetWidth : 1;
            return { x: (r.left - b.left) / zoom, y: (r.top - b.top) / zoom };
          };

          // scrubbed, until every name is in: from then on the register stays signed
          let done = false;
          const st = ScrollTrigger.create({
            trigger: book,
            start: "top 62%",
            end: "bottom 78%",
            scrub: 0.6,
            invalidateOnRefresh: true,
            animation: sign,
            onUpdate: (self) => {
              if (!done && self.progress > 0.995) {
                done = true;
                gsap.delayedCall(0.8, () => {
                  st.kill();
                  sign.progress(1).kill();
                  gsap.set(names, { clearProps: "clipPath" });
                  gsap.set(numbers, { clearProps: "opacity,visibility,transform" });
                  if (nib) gsap.set(nib, { autoAlpha: 0 });
                });
              }
            },
          });
          cleanups.push(() => st.kill());
        }

        /* ---------------- the note is slapped on, then pinned ---------------- */
        if (note) {
          const tl = gsap.timeline({ scrollTrigger: { trigger: note, start: "top 90%", once: true } });
          tl.fromTo(
            note,
            { autoAlpha: 0, scale: 1.45, rotation: 14, y: -30 },
            { autoAlpha: 1, scale: 1, rotation: 0, y: 0, duration: 0.45, ease: "power4.in" },
            0.3,
          )
            .to(note, { keyframes: { scaleX: [1, 1.06, 0.98, 1], scaleY: [1, 0.92, 1.03, 1] }, duration: 0.4, ease: "sine.out" })
            .add(() => gsap.set(note, { clearProps: "transform,opacity,visibility" }));
          if (pin)
            tl.fromTo(pin, { autoAlpha: 0, y: -40, scale: 1.8 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.3, ease: "power3.in" }, 0.95).add(() =>
              gsap.set(pin, { clearProps: "transform" }),
            );
        }
      });

      /* ---------------- hover: the tags swing on their holes ---------------- */
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        tags.forEach((tag) => {
          const enter = contextSafe((e: PointerEvent) => {
            const r = tag.getBoundingClientRect();
            const push = e.clientX < r.left + r.width / 2 ? -1 : 1; // swings away from where you came in
            gsap.fromTo(
              tag,
              { rotation: push * 14, transformOrigin: "16px 50%" },
              { rotation: 0, duration: 1.4, ease: "elastic.out(1.2, 0.22)", overwrite: "auto", clearProps: "transform" },
            );
          });
          tag.addEventListener("pointerenter", enter);
          cleanups.push(() => tag.removeEventListener("pointerenter", enter));
        });
      }

      document.fonts.ready.then(() => {
        if (ref.current) stopWaiting = afterIntro(build);
      });
      return () => {
        stopWaiting();
        cleanups.forEach((fn) => fn());
      };
    },
    { scope: ref },
  );

  return ref;
}
