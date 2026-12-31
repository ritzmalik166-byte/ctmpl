"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Container from "@/components/ui/Container";
import { Note, PaperWall, Pin, Tape } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, SectionHeading } from "@/features/about/components/SectionIntro";
import { cn } from "@/lib/utils/cn";
import { buildDesk } from "../constants/webDesign.constants";
import { BuildDeskScreen } from "./BuildDesk.Screens";
import PaperGrain from "./PaperGrain";
import { FLOOR_H2_TYPE, FLOOR_LEAD_TYPE } from "@/features/service-floor/constants/type";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const { eyebrow, headline, lead, steps } = buildDesk;
/** Scroll per step on desktop, in screen heights. */
const SCREENS_PER_STEP = 0.9;

/**
 * 03 · The build desk: how a website gets made, told by scrolling. On desktop
 * the section holds still while you scroll through it: the five steps are
 * listed on the left and, on the paper browser window on the right, each
 * step's sheet is torn off to show the next (brief → wireframe → design →
 * code → launch), with its own little moments (code typing in, ticks,
 * the "Live" stamp). Phones and tablets get the steps one under another,
 * each with its sheet.
 */
function BuildDeskSection() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const q = gsap.utils.selector(root.querySelector("[data-desk]"));
        const sheets = q("[data-sheet]");
        const items = q("[data-step]");
        const blurbs = q("[data-blurb]");
        const fill = q("[data-progress]");

        const setActive = (index: number) => {
          items.forEach((item, i) => item.toggleAttribute("data-active", i === index));
          items.forEach((item, i) => item.toggleAttribute("data-done", i < index));
        };
        setActive(0);
        let active = 0;

        gsap.set(blurbs.slice(1), { autoAlpha: 0, y: 24 });
        gsap.set(q("[data-sheet] [data-line]"), { clipPath: "inset(0 100% 0 0)" });
        gsap.set(q("[data-sheet] [data-tick] path"), { strokeDasharray: 1, strokeDashoffset: 1 });
        gsap.set(q("[data-stamp]"), { autoAlpha: 0, scale: 2.4 });
        gsap.set(q("[data-robot]"), { yPercent: 40 });
        gsap.set(q("[data-sheet]:not([data-sheet='brief']) [data-pop]"), { autoAlpha: 0, scale: 0.7 });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.8,
            onUpdate: (self) => {
              const index = Math.min(steps.length - 1, Math.floor(self.progress * steps.length * 0.999 + 0.08));
              if (index !== active) {
                active = index;
                setActive(index);
              }
            },
          },
        });

        // step 1: the brief's notes are written in
        tl.to(q("[data-sheet='brief'] [data-line]"), { clipPath: "inset(0 0% 0 0)", duration: 0.25, stagger: 0.12 }, 0.05);
        tl.to(fill, { scaleY: 1, duration: steps.length, ease: "none" }, 0);

        for (let i = 1; i < steps.length; i++) {
          const at = i - 0.3;
          // tear off the sheet on top: it lifts from its corner and flies up and away
          tl.to(sheets[i - 1], { yPercent: -120, xPercent: -14, rotation: -9, duration: 0.3, ease: "power2.in" }, at);
          tl.to(sheets[i - 1], { autoAlpha: 0, duration: 0.08 }, at + 0.22);
          tl.to(blurbs[i - 1], { autoAlpha: 0, y: -24, duration: 0.15 }, at + 0.1);
          tl.to(blurbs[i], { autoAlpha: 1, y: 0, duration: 0.2 }, at + 0.22);
          tl.to(sheets[i].querySelectorAll("[data-pop]"), { autoAlpha: 1, scale: 1, duration: 0.15, stagger: 0.06, ease: "back.out(2)" }, at + 0.3);
        }

        // step 4: the code types itself in
        tl.to(q("[data-sheet='code'] [data-line]"), { clipPath: "inset(0 0% 0 0)", duration: 0.08, stagger: 0.07 }, 3.05);
        // step 5: ticks, the robot, the stamp
        tl.to(q("[data-tick] path"), { strokeDashoffset: 0, duration: 0.1, stagger: 0.1 }, 4.05);
        tl.to(q("[data-robot]"), { yPercent: -10, duration: 0.25, ease: "back.out(2)" }, 4.1);
        tl.to(q("[data-stamp]"), { autoAlpha: 1, scale: 1, duration: 0.12, ease: "power4.in" }, 4.55);
        tl.to(q("[data-window]"), { x: 3, y: 3, duration: 0.03, yoyo: true, repeat: 3 }, 4.67);
        tl.set({}, {}, steps.length);
      });

      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <section
      id="build-desk"
      ref={ref}
      className="relative bg-paper-wall lg:h-(--scroll)"
      style={{ "--scroll": `${steps.length * SCREENS_PER_STEP * 100 + 100}svh` } as CSSProperties}
    >
      {/* desktop: the held scene */}
      <div data-desk className="relative hidden overflow-hidden lg:sticky lg:top-0 lg:flex lg:h-svh lg:items-center">
        <PaperWall tint="sage" />
        <Container className="relative grid grid-cols-[minmax(0,420px)_minmax(0,1fr)] items-center gap-14 pt-[84px] pb-8 xl:gap-20 portrait:grid-cols-1 portrait:gap-12">
          <div>
            <Eyebrow>{eyebrow}</Eyebrow>
            <SectionHeading headline={headline} type={FLOOR_H2_TYPE} />

            <ol className="relative mt-8 space-y-1">
              {/* the pencil line that fills as you go */}
              <span aria-hidden="true" className="absolute top-4 bottom-4 left-[17px] w-[3px] rounded-full bg-[#d9ccb6]" />
              <span data-progress aria-hidden="true" className="absolute top-4 bottom-4 left-[17px] w-[3px] origin-top scale-y-0 rounded-full bg-terracotta-deep" />
              {steps.map((step) => (
                <li key={step.number} data-step className="group relative flex items-center gap-4 py-1.5">
                  <span className="relative z-10 flex size-[37px] shrink-0 items-center justify-center rounded-full border-2 border-[#c9b89c] bg-paper-wall font-inter text-sm font-bold text-stone transition-all duration-300 group-data-active:scale-110 group-data-active:border-terracotta-deep group-data-active:bg-terracotta-deep group-data-active:text-white group-data-done:border-terracotta-deep group-data-done:text-terracotta-deep">
                    {step.number}
                  </span>
                  <span className="text-xl font-bold text-ink-soft/45 transition-colors duration-300 group-data-active:text-ink-warm group-data-done:text-ink-soft/70">{step.title}</span>
                  <span className="ml-auto font-inter text-[11px] font-bold tracking-[1px] text-stone/60 uppercase transition-colors group-data-active:text-terracotta-deep">
                    {step.duration}
                  </span>
                </li>
              ))}
            </ol>

            {/* the active step's note */}
            <div className="relative mt-7 h-[150px] portrait:h-[100px]">
              {steps.map((step) => (
                <div key={step.number} data-blurb className="absolute inset-x-0 top-0">
                  <Note color="yellow" rotate={-1} className="px-6 pt-5 pb-6">
                    <BodyText className="text-ink-warm sm:text-base sm:leading-[25px]">{step.text}</BodyText>
                  </Note>
                  <Pin color="red" className="-top-[6px] left-[calc(50%-7px)]" />
                </div>
              ))}
            </div>
          </div>

          <BrowserWindow className="mx-auto w-full max-w-[min(720px,calc((100svh_-_170px)*1.4))] portrait:max-w-[min(100%,calc((100svh_-_760px)*1.4))]">
            {steps.map((step, i) => (
              <div key={step.screen} data-sheet={step.screen} className="absolute inset-0 origin-bottom-left" style={{ zIndex: steps.length - i }}>
                <BuildDeskScreen screen={step.screen} />
              </div>
            ))}
          </BrowserWindow>
        </Container>
      </div>

      {/* phones and tablets: the steps one under another */}
      <div className="relative overflow-hidden lg:hidden">
        <PaperWall tint="sage" />
        <Container className="relative pt-20 pb-24">
          <Eyebrow>{eyebrow}</Eyebrow>
          <SectionHeading headline={headline} type={FLOOR_H2_TYPE} />
          <BodyText type={FLOOR_LEAD_TYPE} className="mt-5 max-w-[620px]">{lead}</BodyText>

          <ol className="mt-14 space-y-16">
            {steps.map((step) => (
              <li key={step.number}>
                <div className="flex items-baseline gap-3">
                  <span className="font-inter text-sm font-bold text-terracotta-deep">{step.number}</span>
                  <h3 className="text-2xl font-bold text-ink-warm">{step.title}</h3>
                  <span className="ml-auto font-inter text-[11px] font-bold tracking-[1px] text-stone uppercase">{step.duration}</span>
                </div>
                <BodyText className="mt-2">{step.text}</BodyText>
                <BrowserWindow className="mt-6">
                  <div className="absolute inset-0">
                    <BuildDeskScreen screen={step.screen} />
                  </div>
                </BrowserWindow>
              </li>
            ))}
          </ol>
        </Container>
      </div>
    </section>
  );
}

/** A browser window cut from card: a tab bar with its three dots and address, over a 16 : 11 page, taped to the wall. */
function BrowserWindow({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("relative", className)}>
      <div aria-hidden="true" className="absolute inset-0 translate-x-3 translate-y-3.5 rounded-[18px] bg-[#d6c8ae]" />
      <div data-window className="relative overflow-hidden rounded-[18px] border-[6px] border-white bg-[#efe6d6] shadow-[0_14px_30px_rgb(61_41_20/0.2)]">
        <div className="flex h-9 items-center gap-1.5 border-b border-[#e0d3bd] bg-[#f6efe2] px-3.5">
          <span className="size-2.5 rounded-full bg-[#e05a47]" />
          <span className="size-2.5 rounded-full bg-[#e2a90f]" />
          <span className="size-2.5 rounded-full bg-[#3e805f]" />
          <span className="ml-3 flex h-5 flex-1 items-center rounded-full bg-notepaper px-3 font-inter text-[11px] text-stone">yourbrand.in</span>
        </div>
        <div className="relative @container aspect-[16/11]">
          {children}
          <PaperGrain className="z-20 opacity-25" />
        </div>
      </div>
      <Tape width={84} rotate={-2.5} className="-top-2 left-[12%] z-10" />
      <Tape width={84} rotate={3} className="-top-2 right-[12%] z-10" />
    </div>
  );
}

export default BuildDeskSection;
