"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { headerParts, revealHeader, settleHeader } from "../animations/header";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/**
 * The 3D rendering floor's section entrances (GSAP ScrollTrigger, once each).
 * The pictures render themselves as they scroll (Rendering.Render); these
 * bring in everything around them. Fonts and the welcome gateway are waited
 * for; splits are undone and styles cleared once played. Reduced motion:
 * everything is simply there.
 */

type Build = (root: HTMLElement, cleanups: (() => void)[]) => void;

function useReveal(build: Build) {
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const cleanups: (() => void)[] = [];
      let stopWaiting = () => {};
      const run = contextSafe(() => build(root, cleanups));
      document.fonts.ready.then(() => {
        if (ref.current) stopWaiting = afterIntro(run);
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

const all = (root: ParentNode, name: string) => gsap.utils.toArray<HTMLElement>(`[data-svc="${name}"]`, root);
const one = (root: ParentNode, name: string) => root.querySelector<HTMLElement>(`[data-svc="${name}"]`);

/** The section header (label + plane, headline wave, lead lines). */
function header(root: HTMLElement) {
  const parts = headerParts(root);
  const hidden = [parts.label, parts.heading, parts.lead].filter((el): el is HTMLElement => el !== null);
  gsap.set(hidden, { autoAlpha: 0 });
  const splits: SplitText[] = [];
  const trigger = { trigger: root, start: "top 78%", once: true };
  const tl = gsap.timeline({ scrollTrigger: trigger });
  const end = revealHeader(tl, parts, trigger, splits);
  tl.add(() => settleHeader(parts, splits));
  return end;
}

/**
 * 03 · Our services: each card swings up out of the wall in depth (row-mates
 * a beat apart, left to right); as it lands the tape is pressed on, the label
 * slides in, the title's words rise, the rule is drawn, the text rises line by
 * line and the "Ideal for" chips pop on.
 */
const buildServices: Build = (root) => {
  header(root);

  const slots = all(root, "slot");
  const cards = slots.map((slot) => one(slot, "card")).filter((el): el is HTMLElement => el !== null);
  gsap.set(cards, { autoAlpha: 0 });
  gsap.set(all(root, "tape"), { autoAlpha: 0 });
  const width = root.getBoundingClientRect().width || 1;

  slots.forEach((slot) => {
    const card = one(slot, "card");
    if (!card) return;
    const tape = one(slot, "tape");
    const label = one(card, "label");
    const title = one(card, "title");
    const rule = one(card, "rule");
    const text = one(card, "text");
    const ideal = one(card, "ideal");
    const chips = all(card, "chip");
    const delay = Math.min(0.32, ((slot.getBoundingClientRect().left - root.getBoundingClientRect().left) / width) * 0.4);

    const splits: SplitText[] = [];
    const tl = gsap.timeline({ delay, scrollTrigger: { trigger: slot, start: "top 88%", once: true } });
    tl.fromTo(
      card,
      { autoAlpha: 0, y: 130, z: -220, rotationX: 26, transformPerspective: 1200, transformOrigin: "50% 100%" },
      { autoAlpha: 1, y: 0, z: 0, rotationX: 0, duration: 1.15, ease: "power3.out" },
      0,
    );
    if (tape) tl.fromTo(tape, { autoAlpha: 0, scaleX: 0.2, y: -18 }, { autoAlpha: 1, scaleX: 1, y: 0, duration: 0.5, ease: "back.out(2.4)" }, 0.6);
    if (label) tl.from(label, { autoAlpha: 0, x: -16, duration: 0.5, ease: "power2.out" }, 0.5);
    if (title) {
      const s = SplitText.create(title, { type: "lines,words", mask: "lines", aria: "auto" });
      splits.push(s);
      tl.from(s.words, { yPercent: 110, rotation: 3, duration: 0.75, stagger: 0.05, ease: "power3.out" }, 0.55);
    }
    if (rule) tl.from(rule, { scaleX: 0, transformOrigin: "0% 50%", duration: 0.8, ease: "power2.inOut" }, 0.75);
    if (text) {
      const s = SplitText.create(text, { type: "lines", mask: "lines", aria: "auto" });
      splits.push(s);
      tl.from(s.lines, { yPercent: 105, duration: 0.7, stagger: 0.06, ease: "power3.out" }, 0.85);
    }
    if (ideal) tl.from(ideal, { autoAlpha: 0, y: 8, duration: 0.4, ease: "power2.out" }, 1.05);
    if (chips.length) tl.from(chips, { autoAlpha: 0, scale: 0.6, y: 12, duration: 0.5, stagger: 0.06, ease: "back.out(2.2)" }, 1.1);
    tl.add(() => {
      splits.forEach((s) => s.revert());
      gsap.set([card, tape, label, title, rule, text, ideal, ...chips].filter(Boolean), { clearProps: "transform,opacity,visibility" });
    });
  });
};

/**
 * 05 · Real estate marketing: header and paragraphs line by line; the
 * polaroid drops in and swings on its pin before it settles, the pin is pushed
 * in and the caption is written on; then the uses heading rises and the six
 * use cards flip open like doors, one after another.
 */
const buildMarketing: Build = (root) => {
  header(root);

  const paras = all(root, "para");
  const polaroid = one(root, "polaroid");
  const pin = one(root, "pin");
  const caption = one(root, "caption");
  const usesHeading = one(root, "uses-heading");
  const uses = all(root, "use");

  if (paras.length) {
    const splits = paras.map((p) => SplitText.create(p, { type: "lines", mask: "lines", aria: "auto" }));
    gsap
      .timeline({ scrollTrigger: { trigger: paras[0], start: "top 85%", once: true } })
      .from(
        splits.flatMap((s) => s.lines),
        { yPercent: 105, duration: 0.8, stagger: 0.07, ease: "power3.out" },
      )
      .add(() => splits.forEach((s) => s.revert()));
  }

  if (polaroid) {
    gsap.set(polaroid, { autoAlpha: 0 });
    if (pin) gsap.set(pin, { autoAlpha: 0 });
    const tl = gsap.timeline({ scrollTrigger: { trigger: polaroid.parentElement ?? polaroid, start: "top 80%", once: true } });
    tl.fromTo(
      polaroid,
      { autoAlpha: 0, y: -240, rotation: -18, transformOrigin: "50% 0%" },
      { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.in" },
      0,
    )
      .to(polaroid, { rotation: 0, duration: 1.8, ease: "elastic.out(1, 0.32)" }, 0.75)
      .to(polaroid, { scale: 0.97, duration: 0.08, yoyo: true, repeat: 1, ease: "power1.inOut" }, 0.82);
    if (pin) tl.fromTo(pin, { autoAlpha: 0, scale: 2.2, y: -14 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.35, ease: "power4.in" }, 0.62);
    if (caption)
      tl.fromTo(
        caption,
        { clipPath: "inset(-20% 100% -20% 0%)" },
        { clipPath: "inset(-20% -2% -20% 0%)", duration: 1.1, ease: "power2.inOut" },
        1.1,
      );
    tl.add(() => gsap.set([polaroid, pin, caption].filter(Boolean), { clearProps: "transform,opacity,visibility,clipPath" }));
  }

  if (usesHeading && uses.length) {
    const s = SplitText.create(usesHeading, { type: "lines,words", mask: "lines", aria: "auto" });
    gsap.set(uses, { autoAlpha: 0 });
    gsap
      .timeline({ scrollTrigger: { trigger: usesHeading, start: "top 85%", once: true } })
      .from(s.words, { yPercent: 110, duration: 0.7, stagger: 0.05, ease: "power3.out" }, 0)
      .fromTo(
        uses,
        { autoAlpha: 0, rotationY: -100, x: -30, transformPerspective: 900, transformOrigin: "0% 50%" },
        { autoAlpha: 1, rotationY: 0, x: 0, duration: 0.9, stagger: 0.09, ease: "power3.out" },
        0.3,
      )
      .add(() => {
        s.revert();
        gsap.set(uses, { clearProps: "transform,opacity,visibility" });
      });
  }
};

export function ServicesReveal({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useReveal(buildServices);
  return (
    <section ref={ref} className={className}>
      {children}
    </section>
  );
}

export function MarketingReveal({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useReveal(buildMarketing);
  return (
    <section ref={ref} className={className}>
      {children}
    </section>
  );
}
