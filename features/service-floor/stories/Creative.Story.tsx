"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Container from "@/components/ui/Container";
import { Note, PaperWall, Pin, Tape } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, SectionHeading, type Headline } from "@/features/about/components/SectionIntro";
import { HANDWRITING } from "@/components/website/shared/handwriting";
import PaperGrain from "@/features/web-design/components/PaperGrain";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { cn } from "@/lib/utils/cn";
import { headerParts, revealHeader, settleHeader } from "../animations/header";
import { FLOOR_H2_TYPE, FLOOR_LEAD_TYPE, TABLET_LONE_CARD } from "../constants/type";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/* ------------------------------------------------------------------ content */

export const creativeStory = {
  eyebrow: "How an idea gets made",
  headline: { before: "From a one-page brief to a ", highlight: "brand on the street", after: "." } satisfies Headline,
  lead: "Every campaign is the same journey, zoomed in one step at a time: we read the brief, fill a wall with ideas, find the one that lights up, give it a face and send it out into the world.",
  steps: [
    { number: "01", title: "The brief", tag: "Day 1", text: "One page: who you are, who you want to reach and what has to change. We read it twice and circle the words that matter." },
    { number: "02", title: "Brainstorm", tag: "Day 2–4", text: "The whole team, a wall and a stack of sticky notes. Nothing is a bad idea until Friday." },
    { number: "03", title: "The big idea", tag: "Day 5", text: "One note keeps getting picked up. We test it against the brief; if it still glows, it's the one." },
    { number: "04", title: "Identity", tag: "Week 2–3", text: "The idea gets a face: a mark, colours, type and a voice, drawn until it feels like it was always yours." },
    { number: "05", title: "Campaign", tag: "Week 3–5", text: "Billboards, posts, packaging, merch: every place your customer looks, all speaking the same language." },
    { number: "06", title: "Launch", tag: "Go day", text: "Out it goes. We watch it land, read the room and keep the confetti coming." },
  ],
} as const;

const { eyebrow, headline, lead, steps } = creativeStory;
const STEPS = steps.length;
/** Scroll per step on desktop, in screen heights. */
const SCREENS_PER_STEP = 0.85;

/**
 * Where each scene is zoomed into as it hands over to the next (its
 * transform origin, as a % of the stage): the brief's circled word, the
 * chosen sticky note, the bulb's filament, the logo's centre, the billboard.
 */
const ZOOM_INTO = ["68% 58%", "61% 44%", "50% 40%", "50% 46%", "30% 34%", "50% 50%"] as const;

/* ------------------------------------------------------------------ section */

/**
 * Creative agency · "How an idea gets made", told by zooming (desktop): the
 * section holds still while you dive into one picture after another. The
 * brief's circled word grows into a wall of sticky notes; one note grows into
 * a glowing lightbulb; the bulb's light becomes a logo being drawn; the logo
 * flies out onto a billboard, a phone post and a tote bag; and the launch
 * ends in a burst of confetti. Each scene only scales and fades, so at rest it
 * sits at scale 1 and its text is crisp. The steps are listed on the left
 * with the active step's note. Phones, tablets and reduced motion: the steps
 * one under another, each picture playing its own small moment as it
 * scrolls in.
 */
function CreativeStory() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe) return;
      const mm = gsap.matchMedia();

      /* ---------------- desktop: the zoom-through, scrubbed by scroll ---------------- */
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const desk = root.querySelector<HTMLElement>("[data-desk]");
        if (!desk) return;
        const q = gsap.utils.selector(desk);
        const items = q("[data-step]");
        const blurbs = q("[data-blurb]");
        const scenes = q("[data-scene]");
        const sceneQ = (i: number, sel: string) => scenes[i]?.querySelectorAll(sel) ?? [];

        const setActive = (index: number) =>
          items.forEach((item, i) => {
            item.toggleAttribute("data-active", i === index);
            item.toggleAttribute("data-done", i < index);
          });
        setActive(0);
        let active = 0;

        // starting states: the first scene is in place, the rest wait small and hidden
        gsap.set(blurbs.slice(1), { autoAlpha: 0, y: 22 });
        scenes.forEach((scene, i) => gsap.set(scene, { transformOrigin: ZOOM_INTO[i], ...(i ? { autoAlpha: 0, scale: 0.3 } : {}) }));
        gsap.set(q("[data-z='circle']"), { strokeDashoffset: 1 });
        gsap.set(q("[data-z='brief-line']"), { scaleX: 0, transformOrigin: "0% 50%" });
        gsap.set(q("[data-z='sticky']"), { autoAlpha: 0, scale: 0.4, y: -30 });
        gsap.set(q("[data-z='chosen']"), { scale: 1 });
        gsap.set(q("[data-z='bulb']"), { strokeDashoffset: 1 });
        gsap.set(q("[data-z='ray']"), { scaleY: 0, transformOrigin: "50% 100%" });
        gsap.set(q("[data-z='glow']"), { autoAlpha: 0, scale: 0.5 });
        gsap.set(q("[data-z='logo']"), { strokeDashoffset: 1 });
        gsap.set(q("[data-z='logo-fill']"), { autoAlpha: 0 });
        gsap.set(q("[data-z='swatch']"), { autoAlpha: 0, y: 24 });
        gsap.set(q("[data-z='type']"), { clipPath: "inset(0 100% 0 0)" });
        gsap.set(q("[data-z='mock']"), { autoAlpha: 0, y: 60, rotation: (i) => [-8, 6, -5][i % 3] });
        gsap.set(q("[data-z='confetti']"), { autoAlpha: 0, x: 0, y: 0, rotation: 0, scale: 0.4 });
        gsap.set(q("[data-z='ribbon']"), { scaleX: 0, transformOrigin: "50% 50%" });
        gsap.set(q("[data-z='launch-word']"), { autoAlpha: 0, yPercent: 60 });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.8,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const index = Math.min(STEPS - 1, Math.floor(self.progress * STEPS * 0.999 + 0.06));
              if (index !== active) {
                active = index;
                setActive(index);
              }
            },
          },
        });

        tl.to(q("[data-progress]"), { scaleY: 1, duration: STEPS }, 0);

        // the handover: the scene dives in (scales past the viewer and fades) while the next grows into place
        for (let i = 1; i < STEPS; i++) {
          const at = i - 0.32;
          tl.to(scenes[i - 1], { scale: 5, autoAlpha: 0, duration: 0.4, ease: "power2.in" }, at);
          tl.to(scenes[i], { scale: 1, autoAlpha: 1, duration: 0.42, ease: "power2.out" }, at + 0.16);
          tl.to(blurbs[i - 1], { autoAlpha: 0, y: -22, duration: 0.15 }, at + 0.1);
          tl.to(blurbs[i], { autoAlpha: 1, y: 0, duration: 0.2 }, at + 0.3);
        }

        // 01 · the brief is written, the key words circled
        tl.to(sceneQ(0, "[data-z='brief-line']"), { scaleX: 1, duration: 0.12, stagger: 0.05 }, 0.04);
        tl.to(sceneQ(0, "[data-z='circle']"), { strokeDashoffset: 0, duration: 0.2, ease: "power1.inOut" }, 0.45);

        // 02 · sticky notes slap onto the wall, then the chosen one lifts
        tl.to(sceneQ(1, "[data-z='sticky']"), { autoAlpha: 1, scale: 1, y: 0, duration: 0.12, stagger: 0.035, ease: "back.out(2.2)" }, 0.95);
        tl.to(sceneQ(1, "[data-z='chosen']"), { scale: 1.12, duration: 0.15, ease: "back.out(2)" }, 1.42);

        // 03 · the bulb draws itself, its rays shine and it glows
        tl.to(sceneQ(2, "[data-z='bulb']"), { strokeDashoffset: 0, duration: 0.3, stagger: 0.05, ease: "power1.inOut" }, 1.95);
        tl.to(sceneQ(2, "[data-z='glow']"), { autoAlpha: 1, scale: 1, duration: 0.18, ease: "power2.out" }, 2.3);
        tl.to(sceneQ(2, "[data-z='ray']"), { scaleY: 1, duration: 0.1, stagger: 0.025, ease: "back.out(2)" }, 2.32);

        // 04 · the mark is drawn, filled, its colours and type laid out
        tl.to(sceneQ(3, "[data-z='logo']"), { strokeDashoffset: 0, duration: 0.3, stagger: 0.06, ease: "power1.inOut" }, 2.95);
        tl.to(sceneQ(3, "[data-z='logo-fill']"), { autoAlpha: 1, duration: 0.1 }, 3.3);
        tl.to(sceneQ(3, "[data-z='type']"), { clipPath: "inset(0 0% 0 0)", duration: 0.15, ease: "power2.inOut" }, 3.33);
        tl.to(sceneQ(3, "[data-z='swatch']"), { autoAlpha: 1, y: 0, duration: 0.1, stagger: 0.04, ease: "back.out(2)" }, 3.4);

        // 05 · the logo lands on a billboard, a phone and a tote
        tl.to(sceneQ(4, "[data-z='mock']"), { autoAlpha: 1, y: 0, rotation: (i) => [-2, 3, -1.5][i % 3], duration: 0.2, stagger: 0.09, ease: "back.out(1.7)" }, 3.95);

        // 06 · launch: the ribbon is cut, the word rises, confetti bursts out
        tl.to(sceneQ(5, "[data-z='ribbon']"), { scaleX: 1, duration: 0.15, ease: "power3.out" }, 4.95);
        tl.to(sceneQ(5, "[data-z='launch-word']"), { autoAlpha: 1, yPercent: 0, duration: 0.15, ease: "back.out(2)" }, 5.05);
        const confetti = sceneQ(5, "[data-z='confetti']");
        tl.to(
          confetti,
          {
            autoAlpha: 1,
            scale: 1,
            x: (i) => Math.cos((i / confetti.length) * Math.PI * 2) * (180 + (i % 3) * 70),
            y: (i) => Math.sin((i / confetti.length) * Math.PI * 2) * (120 + (i % 4) * 40),
            rotation: (i) => (i % 2 ? 1 : -1) * (180 + i * 25),
            duration: 0.4,
            ease: "power3.out",
          },
          5.15,
        );
        tl.to(confetti, { y: "+=60", autoAlpha: 0.85, duration: 0.3, ease: "power1.in" }, 5.55);
        tl.set({}, {}, STEPS);

        // header entrance
        const header = headerParts(desk);
        const splits: SplitText[] = [];
        gsap.set([header.label, header.heading].filter(Boolean), { autoAlpha: 0 });
        let stop = () => {};
        document.fonts.ready.then(
          contextSafe(() => {
            stop = afterIntro(
              contextSafe(() => {
                const trigger = { trigger: root, start: "top 70%", once: true };
                const htl = gsap.timeline({ scrollTrigger: trigger });
                revealHeader(htl, header, trigger, splits);
                htl.add(() => settleHeader(header, splits));
              }),
            );
          }),
        );
        return () => stop();
      });

      /* ---------------- phones, tablets: each picture plays once as it scrolls in ---------------- */
      mm.add("(max-width: 1023.98px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-m-step]", root).forEach((step) => {
          const q = gsap.utils.selector(step);
          // each stage has only some of these parts: skip the ones it lacks (no empty tweens)
          const set = (els: Element[], vars: gsap.TweenVars) => void (els.length && gsap.set(els, vars));
          const tl = gsap.timeline({ scrollTrigger: { trigger: step, start: "top 78%", once: true } });
          const steps = {
            to(els: Element[], vars: gsap.TweenVars, at: number) {
              if (els.length) tl.to(els, vars, at);
              return steps;
            },
          };
          set(q("[data-m-text]"), { autoAlpha: 0, y: 22 });
          set(q("[data-m-frame]"), { autoAlpha: 0, scale: 0.82 });
          set(q("[data-z='brief-line']"), { scaleX: 0, transformOrigin: "0% 50%" });
          set(q("[data-z='circle'], [data-z='bulb'], [data-z='logo']"), { strokeDashoffset: 1 });
          set(q("[data-z='sticky']"), { autoAlpha: 0, scale: 0.4, y: -24 });
          set(q("[data-z='ray']"), { scaleY: 0, transformOrigin: "50% 100%" });
          set(q("[data-z='glow'], [data-z='logo-fill']"), { autoAlpha: 0 });
          set(q("[data-z='swatch']"), { autoAlpha: 0, y: 20 });
          set(q("[data-z='type']"), { clipPath: "inset(0 100% 0 0)" });
          set(q("[data-z='mock']"), { autoAlpha: 0, y: 40 });
          set(q("[data-z='ribbon']"), { scaleX: 0 });
          set(q("[data-z='launch-word']"), { autoAlpha: 0, yPercent: 60 });
          const confetti = q("[data-z='confetti']");
          set(confetti, { autoAlpha: 0, scale: 0.4 });

          steps
            .to(q("[data-m-frame]"), { autoAlpha: 1, scale: 1, duration: 0.6, ease: "back.out(1.6)" }, 0)
            .to(q("[data-m-text]"), { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.1, ease: "power3.out" }, 0.1)
            .to(q("[data-z='brief-line']"), { scaleX: 1, duration: 0.3, stagger: 0.06 }, 0.3)
            .to(q("[data-z='circle'], [data-z='bulb'], [data-z='logo']"), { strokeDashoffset: 0, duration: 0.9, stagger: 0.08, ease: "power1.inOut" }, 0.35)
            .to(q("[data-z='sticky']"), { autoAlpha: 1, scale: 1, y: 0, duration: 0.4, stagger: 0.05, ease: "back.out(2.2)" }, 0.3)
            .to(q("[data-z='glow'], [data-z='logo-fill']"), { autoAlpha: 1, duration: 0.4 }, 1)
            .to(q("[data-z='ray']"), { scaleY: 1, duration: 0.3, stagger: 0.04, ease: "back.out(2)" }, 1)
            .to(q("[data-z='type']"), { clipPath: "inset(0 0% 0 0)", duration: 0.5 }, 1)
            .to(q("[data-z='swatch']"), { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.06, ease: "back.out(2)" }, 1.05)
            .to(q("[data-z='mock']"), { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.12, ease: "back.out(1.6)" }, 0.35)
            .to(q("[data-z='ribbon']"), { scaleX: 1, duration: 0.4, ease: "power3.out" }, 0.35)
            .to(q("[data-z='launch-word']"), { autoAlpha: 1, yPercent: 0, duration: 0.4, ease: "back.out(2)" }, 0.55)
            .to(
              confetti,
              {
                autoAlpha: 1,
                scale: 1,
                x: (i) => Math.cos((i / confetti.length) * Math.PI * 2) * (70 + (i % 3) * 30),
                y: (i) => Math.sin((i / confetti.length) * Math.PI * 2) * (50 + (i % 4) * 16),
                rotation: (i) => (i % 2 ? 1 : -1) * (160 + i * 20),
                duration: 1,
                ease: "power3.out",
              },
              0.65,
            );
        });
      });

      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      id="how-an-idea-gets-made"
      className="relative bg-paper-wall lg:motion-safe:h-(--scroll)"
      style={{ "--scroll": `${STEPS * SCREENS_PER_STEP * 100 + 100}svh` } as CSSProperties}
    >
      {/* desktop: the held zoom-through */}
      <div data-desk className="relative hidden overflow-hidden lg:motion-safe:sticky lg:motion-safe:top-0 lg:motion-safe:flex lg:motion-safe:h-svh lg:motion-safe:items-center">
        <PaperWall tint="peach" />
        <Container className="relative grid grid-cols-[minmax(0,400px)_minmax(0,1fr)] items-center gap-12 pt-[84px] pb-8 xl:gap-16 portrait:grid-cols-1 portrait:gap-12">
          <div>
            <Eyebrow data-head="label">{eyebrow}</Eyebrow>
            <SectionHeading data-head="heading" headline={headline} type={FLOOR_H2_TYPE} />

            <ol className="relative mt-7 space-y-0.5">
              <span aria-hidden="true" className="absolute top-3.5 bottom-3.5 left-[15px] w-[3px] rounded-full bg-[#e2c9ae]" />
              <span data-progress aria-hidden="true" className="absolute top-3.5 bottom-3.5 left-[15px] w-[3px] origin-top scale-y-0 rounded-full bg-brand-red" />
              {steps.map((step) => (
                <li key={step.number} data-step className="group relative flex items-center gap-3.5 py-1">
                  <span className="relative z-10 flex size-[33px] shrink-0 items-center justify-center rounded-full border-2 border-[#d8bb9b] bg-paper-wall font-inter text-xs font-bold text-stone transition-all duration-300 group-data-active:scale-115 group-data-active:border-brand-red group-data-active:bg-brand-red group-data-active:text-white group-data-done:border-brand-red group-data-done:text-brand-red">
                    {step.number}
                  </span>
                  <span className="text-lg font-bold text-ink-soft/45 transition-colors duration-300 group-data-active:text-ink-warm group-data-done:text-ink-soft/70">{step.title}</span>
                  <span className="ml-auto font-inter text-[10.5px] font-bold tracking-[1px] text-stone/60 uppercase transition-colors group-data-active:text-brand-red">{step.tag}</span>
                </li>
              ))}
            </ol>

            <div className="relative mt-6 h-[150px] portrait:h-[100px]">
              {steps.map((step) => (
                <div key={step.number} data-blurb className="absolute inset-x-0 top-0">
                  <Note color="pink" rotate={-1} className="px-6 pt-5 pb-6">
                    <BodyText className="text-ink-warm sm:text-base sm:leading-[25px]">{step.text}</BodyText>
                  </Note>
                  <Pin color="red" className="-top-[6px] left-[calc(50%-7px)]" />
                </div>
              ))}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[min(720px,calc((100svh_-_170px)*1.4))] portrait:max-w-[min(100%,calc((100svh_-_720px)*1.6))]">
            <Frame>
              {steps.map((step, i) => (
                <div key={step.number} data-scene className="absolute inset-0" style={{ zIndex: i + 1 }}>
                  <Scene index={i} />
                </div>
              ))}
            </Frame>
          </div>
        </Container>
      </div>

      {/* phones, tablets and reduced motion: the steps one under another */}
      <div className="relative overflow-hidden lg:motion-safe:hidden">
        <PaperWall tint="peach" />
        <Container className="relative pt-20 pb-24">
          <Eyebrow>{eyebrow}</Eyebrow>
          <SectionHeading headline={headline} type={FLOOR_H2_TYPE} />
          <BodyText type={FLOOR_LEAD_TYPE} className="mt-5 max-w-[640px]">{lead}</BodyText>

          <ol className="mt-14 grid gap-14 md:grid-cols-2 md:gap-x-10 lg:grid-cols-3">
            {steps.map((step, i) => (
              <li key={step.number} data-m-step className={TABLET_LONE_CARD}>
                <div data-m-frame>
                  <Frame small>
                    <div className="absolute inset-0">
                      <Scene index={i} />
                    </div>
                  </Frame>
                </div>
                <div data-m-text className="mt-6 flex items-baseline gap-3">
                  <span className="font-inter text-sm font-bold text-brand-red">{step.number}</span>
                  <h3 className="text-[22px] leading-7 font-bold text-ink-warm">{step.title}</h3>
                  <span className="ml-auto font-inter text-[10.5px] font-bold tracking-[1px] whitespace-nowrap text-stone uppercase">{step.tag}</span>
                </div>
                <BodyText data-m-text className="mt-2">
                  {step.text}
                </BodyText>
              </li>
            ))}
          </ol>
        </Container>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ the frame */

/** A 16 : 10 sheet of card taped to the wall that every scene is drawn inside (sized in cqw, so it scales with the frame). */
function Frame({ children, small = false }: { children: ReactNode; small?: boolean }) {
  return (
    <div className="relative">
      <div aria-hidden="true" className="absolute inset-0 translate-x-3 translate-y-3.5 rounded-[20px] bg-[#dcc2a4]" />
      <div aria-hidden="true" className={cn("relative @container aspect-[16/10] overflow-hidden rounded-[20px] border-white bg-[#f7efe3] shadow-[0_14px_30px_rgb(61_41_20/0.18)]", small ? "border-[5px]" : "border-[6px]")}>
        <div className="absolute inset-0 bg-[radial-gradient(rgb(197_106_71/0.12)_1px,transparent_1px)] bg-size-[18px_18px]" />
        {children}
        <PaperGrain className="z-30 opacity-25" />
      </div>
      <Tape width={small ? 64 : 84} rotate={-2.5} className="-top-2 left-[12%] z-10" />
      <Tape width={small ? 64 : 84} rotate={3} className="-top-2 right-[12%] z-10" />
    </div>
  );
}

/* ------------------------------------------------------------------ the scenes */

const STICKIES = [
  { x: 8, y: 10, c: "#fbe7a1", r: -5, t: "Mascot?" },
  { x: 27, y: 6, c: "#f7cfc0", r: 4, t: "Street art" },
  { x: 46, y: 12, c: "#cfe3c6", r: -3, t: "Jingle" },
  { x: 70, y: 8, c: "#cfdff0", r: 6, t: "Pop-up" },
  { x: 10, y: 50, c: "#e6d6ef", r: 3, t: "Retro" },
  { x: 29, y: 54, c: "#fbe7a1", r: -6, t: "Contest" },
  { x: 72, y: 52, c: "#f7cfc0", r: -4, t: "Collab" },
] as const;

const CONFETTI = ["#e53926", "#e2a90f", "#3e805f", "#2b6391", "#c56a47", "#e6d6ef", "#e53926", "#e2a90f", "#3e805f", "#2b6391", "#c56a47", "#fbe7a1", "#e53926", "#3e805f", "#2b6391", "#e2a90f", "#c56a47", "#f7cfc0"];

/** The mark drawn in the Identity scene and printed on the mockups. */
function Mark({ className, drawn = false }: { className?: string; drawn?: boolean }) {
  const stroke = drawn ? { "data-z": "logo", pathLength: 1, strokeDasharray: "1" } : {};
  return (
    <svg viewBox="0 0 100 100" className={className}>
      <circle data-z={drawn ? "logo-fill" : undefined} cx="50" cy="50" r="40" fill="#fbe7a1" />
      <circle cx="50" cy="50" r="40" fill="none" stroke="#e53926" strokeWidth="6" {...stroke} />
      <path d="M30 62 Q50 20 70 62" fill="none" stroke="#2a231c" strokeWidth="7" strokeLinecap="round" {...stroke} />
      <circle data-z={drawn ? "logo-fill" : undefined} cx="50" cy="68" r="6" fill="#e53926" />
    </svg>
  );
}

function Scene({ index }: { index: number }) {
  switch (index) {
    /* 01 · the brief, its key words circled */
    case 0:
      return (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative h-[82%] w-[50%] rotate-[-2deg] rounded-[4px] bg-notepaper p-[3cqw] shadow-[0_8px_18px_rgb(61_41_20/0.2)]">
            <p className="font-inter text-[1.8cqw] font-bold tracking-[0.2cqw] text-terracotta-deep uppercase">Creative brief</p>
            <p className="mt-[0.8cqw] text-[2.6cqw] leading-tight font-bold text-ink-warm">Make the city notice us</p>
            <div className="mt-[2cqw] space-y-[1.4cqw]">
              {[92, 78, 86, 60, 84, 70].map((w, i) => (
                <span key={i} data-z="brief-line" className="block h-[0.7cqw] rounded-full bg-[#d9ccb6]" style={{ width: `${w}%` }} />
              ))}
            </div>
            <p className={cn("absolute right-[10%] bottom-[18%] text-[2.6cqw] font-bold text-brand-red", HANDWRITING)}>be bold!</p>
            <svg viewBox="0 0 100 40" className="absolute right-[3%] bottom-[10%] w-[44%] overflow-visible">
              <path data-z="circle" d="M8 22 C10 6 88 2 92 18 C96 34 18 40 6 26" pathLength={1} strokeDasharray="1" fill="none" stroke="#e53926" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </div>
        </div>
      );
    /* 02 · the brainstorm wall; one note is the one */
    case 1:
      return (
        <div className="absolute inset-0">
          {STICKIES.map((s) => (
            <span
              key={s.t}
              data-z="sticky"
              className="absolute flex h-[34%] w-[19%] items-center justify-center rounded-[3px] p-[1cqw] text-center text-[2.1cqw] leading-tight font-bold text-ink-warm shadow-[0_4px_8px_rgb(61_41_20/0.18)]"
              style={{ left: `${s.x}%`, top: `${s.y}%`, backgroundColor: s.c, rotate: `${s.r}deg` }}
            >
              <span className={HANDWRITING}>{s.t}</span>
            </span>
          ))}
          <span
            data-z="sticky"
            className="absolute top-[30%] left-[51%] z-10 h-[30%] w-[20%]"
          >
            <span data-z="chosen" className="flex size-full rotate-[2deg] flex-col items-center justify-center rounded-[3px] bg-note-yellow p-[1cqw] text-center shadow-[0_8px_16px_rgb(61_41_20/0.3)] ring-[0.4cqw] ring-brand-red">
              <span className="text-[3.4cqw] leading-none">💡</span>
              <span className={cn("mt-[0.6cqw] text-[2.2cqw] leading-tight font-bold text-ink-warm", HANDWRITING)}>Light up the city</span>
            </span>
          </span>
        </div>
      );
    /* 03 · the big idea: a lightbulb draws itself and glows */
    case 2:
      return (
        <div className="absolute inset-0 flex items-center justify-center">
          <span data-z="glow" className="absolute top-[12%] left-[calc(50%-17%)] size-[34%] rounded-full bg-[radial-gradient(circle,rgb(255_207_122/0.95),rgb(255_207_122/0)_70%)]" />
          {Array.from({ length: 10 }, (_, i) => (
            <span key={i} className="absolute top-[40%] left-1/2 h-0 w-0" style={{ rotate: `${i * 36}deg` }}>
              <span data-z="ray" className="absolute bottom-[14cqw] left-[-0.4cqw] h-[4.5cqw] w-[0.8cqw] rounded-full bg-[#e2a90f]" />
            </span>
          ))}
          <svg viewBox="0 0 100 130" className="relative h-[66%]">
            <path data-z="bulb" pathLength={1} strokeDasharray="1" d="M50 8 C22 8 10 30 14 50 C18 68 34 74 34 92 H66 C66 74 82 68 86 50 C90 30 78 8 50 8 Z" fill="#fff8e6" stroke="#2a231c" strokeWidth="4" strokeLinejoin="round" />
            <path data-z="bulb" pathLength={1} strokeDasharray="1" d="M40 74 L44 52 L50 62 L56 52 L60 74" fill="none" stroke="#e53926" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            <path data-z="bulb" pathLength={1} strokeDasharray="1" d="M36 100 H64 M38 110 H62 M43 120 H57" fill="none" stroke="#8a6b4b" strokeWidth="5" strokeLinecap="round" />
          </svg>
          <p className={cn("absolute bottom-[8%] text-[2.6cqw] font-bold text-ink-warm", HANDWRITING)}>“Light up the city”</p>
        </div>
      );
    /* 04 · identity: the mark is drawn, its colours and type set out */
    case 3:
      return (
        <div className="absolute inset-0 flex items-center justify-center gap-[5cqw]">
          <Mark drawn className="h-[52%] overflow-visible" />
          <div className="flex flex-col gap-[1.6cqw]">
            <p data-z="type" className="font-inter text-[5.4cqw] leading-none font-extrabold tracking-tight text-ink-warm">LUMA</p>
            <p data-z="type" className="font-inter text-[1.7cqw] font-bold tracking-[0.3cqw] text-stone uppercase">Aa · Plus Jakarta</p>
            <div className="mt-[1cqw] flex gap-[1.2cqw]">
              {["#e53926", "#fbe7a1", "#2a231c", "#2b6391"].map((c) => (
                <span key={c} data-z="swatch" className="flex size-[6cqw] items-end justify-center rounded-[4px] pb-[0.4cqw] font-inter text-[1cqw] text-white/90 shadow-[0_3px_6px_rgb(61_41_20/0.2)] mix-blend-normal" style={{ backgroundColor: c }}>
                  <span className={c === "#fbe7a1" ? "text-ink-warm" : undefined}>{c.slice(1)}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      );
    /* 05 · the campaign: billboard, phone post, tote */
    case 4:
      return (
        <div className="absolute inset-0">
          {/* billboard */}
          <div data-z="mock" className="absolute top-[9%] left-[5%] w-[52%]">
            <div className="flex aspect-[16/8] items-center gap-[2cqw] rounded-[4px] border-[0.6cqw] border-[#3a3128] bg-brand-red px-[2.4cqw] shadow-[0_8px_16px_rgb(61_41_20/0.25)]">
              <Mark className="h-[70%]" />
              <p className="font-inter text-[3.2cqw] leading-[1.05] font-extrabold text-white">Light up<br />the city.</p>
            </div>
            <div className="mx-auto flex w-[60%] justify-between">
              <span className="h-[6cqw] w-[0.9cqw] bg-[#3a3128]" />
              <span className="h-[6cqw] w-[0.9cqw] bg-[#3a3128]" />
            </div>
          </div>
          {/* phone post */}
          <div data-z="mock" className="absolute top-[8%] right-[7%] w-[22%]">
            <div className="aspect-[9/17] rounded-[2.2cqw] border-[0.6cqw] border-[#2a231c] bg-notepaper p-[0.8cqw] shadow-[0_8px_16px_rgb(61_41_20/0.25)]">
              <div className="flex items-center gap-[0.6cqw]">
                <span className="size-[2.2cqw] rounded-full bg-note-yellow" />
                <span className="font-inter text-[1.2cqw] font-bold text-ink-warm">@luma</span>
              </div>
              <div className="mt-[0.8cqw] flex aspect-square items-center justify-center rounded-[1cqw] bg-note-yellow">
                <Mark className="h-[64%]" />
              </div>
              <p className="mt-[0.8cqw] font-inter text-[1.3cqw] font-bold text-brand-red">♥ 12.4k</p>
              <span className="mt-[0.6cqw] block h-[0.6cqw] w-[80%] rounded-full bg-[#d9ccb6]" />
              <span className="mt-[0.5cqw] block h-[0.6cqw] w-[55%] rounded-full bg-[#d9ccb6]" />
            </div>
          </div>
          {/* tote */}
          <div data-z="mock" className="absolute bottom-[6%] left-[40%] w-[22%]">
            <svg viewBox="0 0 100 40" className="w-full">
              <path d="M30 40 C30 8 70 8 70 40" fill="none" stroke="#b98a5c" strokeWidth="5" />
            </svg>
            <div className="-mt-[0.4cqw] flex aspect-[1/0.95] items-center justify-center rounded-b-[1cqw] bg-[#efe1c6] shadow-[0_8px_16px_rgb(61_41_20/0.22)]">
              <Mark className="h-[56%]" />
            </div>
          </div>
        </div>
      );
    /* 06 · launch: ribbon, word, confetti */
    default:
      return (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="absolute top-1/2 left-1/2">
            {CONFETTI.map((c, i) => (
              <span
                key={i}
                data-z="confetti"
                className={cn("absolute -top-[0.8cqw] -left-[0.6cqw]", i % 3 === 0 ? "h-[1.6cqw] w-[1.2cqw] rounded-full" : "h-[2cqw] w-[0.9cqw] rounded-[2px]")}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
          <div className="relative flex flex-col items-center">
            <Mark className="h-[16cqw]" />
            <span data-z="ribbon" className="relative mt-[2cqw] flex items-center justify-center bg-brand-red px-[5cqw] py-[1.2cqw] shadow-[0_6px_14px_rgb(61_41_20/0.25)] [clip-path:polygon(0_0,100%_0,96%_50%,100%_100%,0_100%,4%_50%)]">
              <span data-z="launch-word" className="font-inter text-[4.6cqw] leading-none font-extrabold tracking-[0.4cqw] text-white">LAUNCHED</span>
            </span>
            <p className={cn("mt-[1.6cqw] text-[2.4cqw] font-bold text-ink-warm", HANDWRITING)}>and the city noticed.</p>
          </div>
        </div>
      );
  }
}

export default CreativeStory;
