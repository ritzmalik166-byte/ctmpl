"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { FLIGHT_FROM_TOP_RIGHT, flyLabelPlane } from "@/lib/animations/labelPlaneFlight";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/** Rows on each page of the register (see VisitorRegister.Section). */
const ROWS = 14;

/**
 * "A few names from the register." The reception's register, being signed.
 *
 * Entrance, as the section scrolls into view:
 *  1. the label rises and its paper plane flies in; the headline's words drop
 *     in on a slant, like letters pressed onto the page, "register" last with a bounce;
 *  2. the sector tags are hung on the wall one by one: each drops on its
 *     string and swings to rest on its hole;
 *  3. the register is laid on the desk, its names only faint pencil impressions;
 *  4. a brass loupe is set on it and glides down each page, line by line: under
 *     the glass the page is magnified, and every name it passes comes into
 *     focus in full ink, its visit number with it; then the loupe is lifted off;
 *  5. the "…and 200+ more" note is slapped on and its pin is pushed in.
 *
 * Hover (mouse): a tag swings on its hole; the loupe follows the pointer over the register; a register line is struck through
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
      const heads = all("page-head");
      const rows = all("row");
      const note = one("note");
      const pin = one("pin");
      const leather = one("leather");
      const paper = one("paper");
      const loupe = one("loupe");
      const zoom = one("zoom");

      gsap.set([label, heading, intro, ...tags, book, note, pin].filter(Boolean), { autoAlpha: 0 });
      gsap.set(heads, { autoAlpha: 0 });
      const names = rows.map((r) => r.querySelector<HTMLElement>("[data-reg='name']")!);
      const numbers = rows.map((r) => r.querySelector<HTMLElement>("[data-reg='no']")!);
      gsap.set(names, { autoAlpha: 0 });
      gsap.set(numbers, { autoAlpha: 0 });
      if (book) gsap.set(book, { autoAlpha: 0 });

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

        /* ---------------- the register is laid on the desk ---------------- */
        const read = gsap.timeline({ scrollTrigger: { trigger: book ?? root, start: "top 72%", once: true } });
        if (book)
          read.fromTo(
            book,
            { autoAlpha: 0, y: 50, rotation: -3 },
            { autoAlpha: 1, y: 0, rotation: 0, duration: 0.8, ease: "power3.out", clearProps: "transform" },
            0,
          );
        read.to(heads, { autoAlpha: 1, duration: 0.4, stagger: 0.15 }, 0.5);

        /* ---------------- the loupe reads the register ---------------- */
        if (leather && paper && loupe && zoom && rows.length) {
          // the magnified page: a copy of the paper, every name in full ink
          const copy = paper.cloneNode(true) as HTMLElement;
          copy.removeAttribute("data-reg");
          copy.querySelectorAll<HTMLElement>("[data-reg]").forEach((el) => {
            el.removeAttribute("data-reg");
            el.style.cssText = "";
          });
          zoom.appendChild(copy);

          const R = loupe.offsetWidth / 2;
          const S = 1.6;
          const at = { x: 0, y: 0 };
          /** Where an element sits inside the register's cover, in its own px. */
          const local = (el: HTMLElement) => {
            let x = 0;
            let y = 0;
            for (let n: HTMLElement | null = el; n && n !== leather; n = n.offsetParent as HTMLElement | null) {
              x += n.offsetLeft;
              y += n.offsetTop;
            }
            return { x, y };
          };
          const place = () => {
            gsap.set(loupe, { x: at.x - R, y: at.y - R });
            const p = local(paper);
            gsap.set(zoom, { x: R - (at.x - p.x) * S, y: R - (at.y - p.y) * S, scale: S });
          };
          const sizeCopy = () => gsap.set(copy, { width: paper.offsetWidth, height: paper.offsetHeight, margin: 0 });
          sizeCopy();

          // the names wait as faint pencil impressions until the glass passes over them
          gsap.set(names, { autoAlpha: 0.16, filter: "blur(1.6px)" });
          const target = (i: number) => {
            const n = local(names[i]);
            return { x: n.x + Math.min(names[i].offsetWidth, 190) * 0.5, y: n.y + names[i].offsetHeight * 0.55 };
          };

          const glide = gsap.timeline();
          read.add(glide, 0.9);
          glide.call(() => {
            sizeCopy();
            Object.assign(at, target(0), { y: target(0).y - 90 });
            place();
          });
          glide.fromTo(loupe, { autoAlpha: 0, scale: 1.25 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: "power2.out" });
          let page = 0;
          let t = 0.3;
          names.forEach((name, i) => {
            const p = Math.floor(i / ROWS);
            const hop = p !== page;
            page = p;
            const d = hop ? 0.5 : i === 0 ? 0.35 : 0.15;
            glide.to(at, { x: () => target(i).x, y: () => target(i).y, duration: d, ease: hop ? "power2.inOut" : "sine.inOut", onUpdate: place }, t);
            // in focus as the glass reaches it, its number with it
            glide
              .to(name, { autoAlpha: 1, filter: "blur(0px)", duration: 0.4, ease: "power2.out" }, t + d * 0.5)
              .fromTo(numbers[i], { autoAlpha: 0, x: -6 }, { autoAlpha: 1, x: 0, duration: 0.3, ease: "power2.out" }, t + d * 0.5);
            t += d;
          });
          // the loupe is lifted off the page
          glide.to(loupe, { autoAlpha: 0, scale: 1.18, y: "-=24", duration: 0.45, ease: "power2.in" }, t + 0.5).add(() => {
            gsap.set(names, { clearProps: "opacity,visibility,filter" });
            gsap.set(numbers, { clearProps: "opacity,visibility,transform" });
            gsap.set(loupe, { scale: 1 });
            following = true;
          });

          // from then on (mouse), it follows the pointer over the register
          let following = false;
          if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
            const move = contextSafe((e: PointerEvent) => {
              if (!following) return;
              const r = leather.getBoundingClientRect();
              const zoomOut = leather.offsetWidth ? r.width / leather.offsetWidth : 1;
              gsap.to(at, { x: (e.clientX - r.left) / zoomOut, y: (e.clientY - r.top) / zoomOut, duration: 0.3, ease: "power3.out", overwrite: true, onUpdate: place });
            });
            const enter = contextSafe((e: PointerEvent) => {
              if (!following) return;
              const r = leather.getBoundingClientRect();
              const zoomOut = leather.offsetWidth ? r.width / leather.offsetWidth : 1;
              Object.assign(at, { x: (e.clientX - r.left) / zoomOut, y: (e.clientY - r.top) / zoomOut });
              sizeCopy();
              place();
              gsap.to(loupe, { autoAlpha: 1, scale: 1, duration: 0.3, ease: "back.out(2)", overwrite: "auto" });
            });
            const leave = contextSafe(() => following && gsap.to(loupe, { autoAlpha: 0, scale: 0.85, duration: 0.25, ease: "power2.in", overwrite: "auto" }));
            leather.addEventListener("pointerenter", enter);
            leather.addEventListener("pointermove", move);
            leather.addEventListener("pointerleave", leave);
            cleanups.push(() => {
              leather.removeEventListener("pointerenter", enter);
              leather.removeEventListener("pointermove", move);
              leather.removeEventListener("pointerleave", leave);
            });
          }
          cleanups.push(() => copy.remove());
        } else {
          read.to(names, { autoAlpha: 1, duration: 0.4, stagger: 0.04 }, 0.6).to(numbers, { autoAlpha: 1, duration: 0.3, stagger: 0.04 }, 0.6);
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
