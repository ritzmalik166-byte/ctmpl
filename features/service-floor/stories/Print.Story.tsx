"use client";

import { useId, useRef, type CSSProperties, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SplitText } from "gsap/SplitText";
import Container from "@/components/ui/Container";
import { Note, PaperWall, Pin, Tape } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, SectionHeading, type Headline } from "@/features/about/components/SectionIntro";
import { headerParts, revealHeader, settleHeader } from "@/features/service-floor/animations/header";
import PaperGrain from "@/features/web-design/components/PaperGrain";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { cn } from "@/lib/utils/cn";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/* ------------------------------------------------------------------ content */

type StageKey = "proof" | "plate" | "reel" | "press" | "folder" | "dispatch";

export const printStory = {
  eyebrow: "From brief to breakfast table",
  headline: { before: "How your ad gets ", highlight: "printed", after: "." } satisfies Headline,
  lead: "This is the night your ad goes to press. Scroll through the press hall and follow it from the signed proof to the morning paper.",
  steps: [
    { stage: "proof", number: "01", short: "Proof", title: "Proof signed off", time: "Day 1–3", text: "Your ad is checked under daylight lamps, exactly as it will print. You sign the proof and we send the final file to the paper." },
    { stage: "plate", number: "02", short: "Plates", title: "Plates made", time: "Evening", text: "A laser images the page onto four printing plates: one for each ink, black, cyan, magenta and yellow." },
    { stage: "reel", number: "03", short: "Reel", title: "Reel loaded", time: "10 p.m.", text: "A reel of newsprint, kilometres long, is loaded and threaded through the press as one continuous ribbon of paper." },
    { stage: "press", number: "04", short: "Press", title: "Four inks, one ad", time: "Midnight", text: "The paper runs through four printing units. Each lays down one ink, and by the last one your ad is in full colour." },
    { stage: "folder", number: "05", short: "Folder", title: "Folded and cut", time: "2 a.m.", text: "The paper is folded into a newspaper, cut into copies, and every copy is counted on its way out." },
    { stage: "dispatch", number: "06", short: "Dispatch", title: "On the doorstep", time: "6 a.m.", text: "Bundles are strapped and loaded into vans before dawn, and your ad reaches breakfast tables across the city." },
  ] satisfies { stage: StageKey; number: string; short: string; title: string; time: string; text: string }[],
} as const;

const { eyebrow, headline, lead, steps } = printStory;
const N = steps.length;
const LAST = N - 1;
/** Scroll per step on desktop, in screen heights. */
const SCREENS_PER_STEP = 0.7;

/* ------------------------------------------------------------------ the press hall, in drawing units */

/** The hall is one long paper cut-out; the desktop window pans along it, phones see one crop per stage. */
const W = 3400;
const VIEW_Y = 130;
const VIEW_H = 720;
const STAGES: Record<StageKey, { focus: number; crop: string }> = {
  proof: { focus: 230, crop: "10 220 440 590" },
  plate: { focus: 680, crop: "440 220 470 590" },
  reel: { focus: 1140, crop: "900 220 470 590" },
  press: { focus: 1845, crop: "1370 150 950 660" },
  folder: { focus: 2640, crop: "2390 190 620 620" },
  dispatch: { focus: 3160, crop: "2930 220 470 590" },
};
/** Press order on a newspaper tower: black first, then cyan, magenta, yellow. */
const INKS = [
  { key: "k", name: "Black", color: "#2a2a2a" },
  { key: "c", name: "Cyan", color: "#2f9fd0" },
  { key: "m", name: "Magenta", color: "#d6337f" },
  { key: "y", name: "Yellow", color: "#f2c230" },
] as const;
/** Cut-paper colours, from the site's palette. */
const P_ = {
  wall: "#f4ead9",
  seam: "#ebdcc4",
  frame: "#dcc7a5",
  glass: "#dfe9ea",
  dado: "#ece0ca",
  floor: "#dcc5a1",
  floorEdge: "#c9ae85",
  mustard: "#e8b64a",
  navy: "#3f5b7f",
  navyDark: "#314a69",
  ink: "#2b2f38",
  cream: "#fbf6ec",
  creamDark: "#eee3cf",
  kraft: "#c99c6b",
  kraftDark: "#a97f52",
  red: "#d9483b",
  grey: "#c4bcae",
  greyDark: "#9b9284",
  sage: "#9fb59a",
  blue: "#7d97bf",
  rubber: "#5b6577",
};
const UNIT_X = [1500, 1730, 1960, 2190];
const WEB_Y = 432;
const WEB_H = 36;
const WEB_END = 2450;
const PAGE_W = 110;
const COPY_GAP = 26;
const COPIES = 44;
/** Rounds drawing coordinates so the server and the browser write the same markup. */
const ad = (n: number) => Math.round(n * 100) / 100;

/* ------------------------------------------------------------------ section */

/**
 * The press hall: how a print ad gets printed, told by scrolling, in the
 * site's cut-paper style.
 *
 * Desktop (and motion allowed): the section holds still while you scroll.
 * Left, the six steps and a pinned note; right, a taped paper window onto a
 * press hall cut from card, which pans station by station: proof booth (the
 * APPROVED stamp comes down), platesetter (the laser images four plates),
 * reel stand (a newsprint reel rolls in and the paper is threaded), four
 * printing units (black, cyan, magenta, yellow: the printed pages appear on
 * the paper unit by unit), folder (copies stream out) and dispatch (bundles,
 * dawn, the van leaves). From the reel on the rollers turn and the paper runs
 * with your scroll; a small "Your ad" card builds the ad ink by ink.
 *
 * Phones and tablets: the six stages one under another, each a close-up of
 * the same hall that runs while it is on screen. Reduced motion: the same
 * close-ups, still and finished.
 */
function PrintStory() {
  const ref = useRef<HTMLElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const mm = gsap.matchMedia();

      /* ---------------- desktop: the held press hall ---------------- */
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const desk = root.querySelector<HTMLElement>("[data-press-desk]");
        const viewport = desk?.querySelector<HTMLElement>("[data-viewport]");
        const world = desk?.querySelector<SVGSVGElement>("svg[data-world]");
        if (!desk || !viewport || !world) return;
        const P = hallParts(world);
        const A = adParts(desk.querySelector("[data-ad]"));
        const blurbs = gsap.utils.toArray<HTMLElement>("[data-blurb]", desk);
        const items = gsap.utils.toArray<HTMLElement>("[data-step]", desk);
        const counter = desk.querySelector<HTMLElement>("[data-counter]");
        P.cyl.forEach((c) => gsap.set(c, { svgOrigin: c.dataset.o }));
        gsap.set(P.lamps.slice(1), { opacity: 0.25 });
        gsap.set(blurbs.slice(1), { autoAlpha: 0 });
        if (A) gsap.set([A.plate, A.stamp, A.fold, ...A.caps.slice(1)].filter(Boolean), { autoAlpha: 0 });

        const setActive = (index: number) =>
          items.forEach((item, i) => {
            item.toggleAttribute("data-active", i === index);
            item.toggleAttribute("data-done", i < index);
          });
        setActive(0);

        /** Where the hall sits so a stage's focus point is mid-window (kept within the drawing). */
        const camX = (focus: number) => () => {
          const scale = viewport.clientHeight / VIEW_H;
          const vw = viewport.clientWidth;
          return gsap.utils.clamp(vw - W * scale, 0, vw / 2 - focus * scale);
        };

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.8,
            invalidateOnRefresh: true,
            onUpdate: (st) => setActive(Math.min(LAST, Math.floor(st.progress * N + 0.3))),
          },
        });

        // the camera: one stage per step
        tl.set(world, { x: camX(STAGES[steps[0].stage].focus) }, 0);
        steps.forEach((step, i) => {
          if (i > 0) tl.to(world, { x: camX(STAGES[step.stage].focus), duration: 0.45, ease: "power2.inOut" }, i - 0.3);
          // the stage's lamp comes up as you arrive, and dims as you leave
          if (i > 0) tl.fromTo(P.lamps[i], { opacity: 0.25 }, { opacity: 1, duration: 0.3 }, i - 0.2);
          if (i < LAST) tl.to(P.lamps[i], { opacity: 0.25, duration: 0.3 }, i + 0.75);
          // the note and the ad card's caption change over
          if (i > 0) {
            tl.to(blurbs[i - 1], { autoAlpha: 0, y: -12, rotation: -2, duration: 0.18 }, i - 0.12);
            tl.fromTo(blurbs[i], { autoAlpha: 0, y: 14, rotation: 2 }, { autoAlpha: 1, y: 0, rotation: 0, duration: 0.22 }, i + 0.04);
            if (A) {
              tl.to(A.caps[i - 1], { autoAlpha: 0, duration: 0.12 }, i - 0.08);
              tl.fromTo(A.caps[i], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15 }, i + 0.04);
            }
          }
          playStage(tl, P, step.stage, i === 0 ? 0.02 : i + 0.12, step.stage === "folder" ? 1.85 : 0.8, i === 3 ? A?.inks : undefined);
        });

        // from the reel on, the press runs: every roller turns and the paper carries its pages along
        tl.to(P.cyl, { rotation: (_: number, el: SVGElement) => Number(el.dataset.dir) * 360 * 14 * Number(el.dataset.speed ?? 1), duration: N - 2.15 }, 2.15);
        tl.fromTo(P.flows, { attr: { x: 0 } }, { attr: { x: PAGE_W * 46 }, duration: N - 2.15 }, 2.15);
        if (counter) {
          const count = { n: 0 };
          tl.to(count, { n: 84000, duration: N - 2.5, onUpdate: () => void (counter.textContent = Math.round(count.n).toLocaleString("en-IN")) }, 2.5);
        }

        // the ad card: the proof is stamped, becomes a plate, then blank newsprint printed ink by ink, then folded
        if (A) {
          if (A.stamp) tl.fromTo(A.stamp, { autoAlpha: 0, scale: 1.35, transformOrigin: "50% 50%" }, { autoAlpha: 1, scale: 1, duration: 0.05 }, 0.02 + 0.56 * 0.8);
          if (A.plate) tl.fromTo(A.plate, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15, immediateRender: false }, 1.6);
          tl.to([A.plate, A.stamp, ...A.inks].filter(Boolean), { autoAlpha: 0, duration: 0.15 }, 2.1);
          if (A.page) tl.to(A.page, { scaleX: 0.52, transformOrigin: "0% 50%", duration: 0.3, ease: "power2.inOut" }, 4.2);
          if (A.fold) tl.to(A.fold, { autoAlpha: 1, duration: 0.3 }, 4.2);
        }
        tl.set({}, {}, N);
        return () => setActive(0);
      });

      /* ---------------- phones and tablets: each close-up runs while it is on screen ---------------- */
      mm.add("(max-width: 1023.98px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-press-card]", root).forEach((card) => {
          const svg = card.querySelector<SVGSVGElement>("svg[data-world]");
          if (!svg) return;
          const stage = card.dataset.stage as StageKey;
          const P = hallParts(svg);
          const A = adParts(card.querySelector("[data-ad]"));
          P.cyl.forEach((c) => gsap.set(c, { svgOrigin: c.dataset.o }));
          if (A) gsap.set(A.inks, { autoAlpha: 0 });

          const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: card, start: "top 80%", end: "bottom 40%", scrub: 0.6 } });
          tl.to(P.cyl, { rotation: (_: number, el: SVGElement) => Number(el.dataset.dir) * 360 * 3 * Number(el.dataset.speed ?? 1), duration: 1 }, 0);
          tl.fromTo(P.flows, { attr: { x: 0 } }, { attr: { x: PAGE_W * 9 }, duration: 1 }, 0);
          playStage(tl, P, stage, 0, 1, A?.inks);

          gsap.fromTo(
            card.querySelectorAll("[data-card-in]"),
            { autoAlpha: 0, y: 24 },
            { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.08, scrollTrigger: { trigger: card, start: "top 85%", once: true } },
          );
        });
      });

      /* ---------------- the header, on every size ---------------- */
      mm.add("(prefers-reduced-motion: no-preference)", (self) => {
        const stops: (() => void)[] = [];
        gsap.utils
          .toArray<HTMLElement>("[data-head-group]", root)
          .filter((group) => group.getClientRects().length)
          .forEach((group) => {
            const parts = headerParts(group);
            gsap.set([parts.label, parts.heading, parts.lead].filter(Boolean), { autoAlpha: 0 });
            document.fonts.ready.then(() => {
              if (!ref.current) return;
              stops.push(
                afterIntro(() =>
                  self.add(() => {
                    const splits: SplitText[] = [];
                    const trigger = { trigger: group, start: "top 80%", once: true };
                    const tl = gsap.timeline({ scrollTrigger: trigger });
                    revealHeader(tl, parts, trigger, splits);
                    tl.add(() => settleHeader(parts, splits));
                  }),
                ),
              );
            });
          });
        return () => stops.forEach((stop) => stop());
      });
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      id="press-hall"
      aria-label="How your ad gets printed"
      className="relative bg-paper-wall lg:motion-safe:h-(--scroll)"
      style={{ "--scroll": `${N * SCREENS_PER_STEP * 100 + 100}svh` } as CSSProperties}
    >
      {/* ---------------- desktop: the held press hall ---------------- */}
      <div data-press-desk className="relative hidden overflow-hidden lg:motion-safe:sticky lg:motion-safe:top-0 lg:motion-safe:flex lg:motion-safe:h-svh lg:motion-safe:items-center">
        <PaperWall tint="peach" />
        <Container className="relative grid grid-cols-[minmax(0,370px)_minmax(0,1fr)] items-center gap-12 pt-[84px] pb-6 xl:gap-16">
          <div>
            <div data-head-group>
              <Eyebrow data-head="label">{eyebrow}</Eyebrow>
              <SectionHeading data-head="heading" headline={headline} className="xl:text-[42px] xl:leading-[48px]" />
            </div>

            <ol className="mt-6 space-y-0.5 [@media(min-height:820px)]:mt-8">
              {steps.map((step) => (
                <li key={step.number} data-step className="group flex items-center gap-3 py-1 [@media(min-height:820px)]:py-1.5">
                  <span className="flex h-7 w-11 shrink-0 items-center justify-center rounded-[4px] border-2 border-[#c9b89c] font-inter text-xs font-bold text-stone transition-all duration-300 group-data-active:border-brand-red group-data-active:bg-brand-red group-data-active:text-white group-data-done:border-ink-warm/40 group-data-done:text-ink-warm">
                    {step.number}
                  </span>
                  <span className="text-lg font-bold text-ink-soft/40 transition-colors duration-300 group-data-active:text-ink-warm group-data-done:text-ink-soft/70">{step.title}</span>
                  <span className="ml-auto font-inter text-[10.5px] font-bold tracking-[1px] text-stone/55 uppercase transition-colors group-data-active:text-brand-red">{step.time}</span>
                </li>
              ))}
            </ol>

            <div aria-live="polite" className="relative mt-6 h-[124px]">
              {steps.map((step) => (
                <div key={step.number} data-blurb className="absolute inset-x-0 top-0">
                  <Note color="yellow" rotate={-1} className="px-5 pt-4 pb-5">
                    <BodyText className="text-[15px] leading-[23px] text-ink-warm sm:text-[15px] sm:leading-[23px]">{step.text}</BodyText>
                  </Note>
                  <Pin color="red" className="-top-[6px] left-[calc(50%-7px)]" />
                </div>
              ))}
            </div>
          </div>

          {/* the taped paper window onto the press hall */}
          <div className="relative mx-auto w-full max-w-[min(780px,calc((100svh_-_250px)*1.5))]">
            <div aria-hidden="true" className="absolute inset-0 translate-x-3 translate-y-3.5 rounded-[18px] bg-[#d6c3a3]" />
            <div className="relative rounded-[18px] bg-[#fffaf1] p-2.5 shadow-[0_16px_32px_rgb(61_41_20/0.22)]">
              <div data-viewport className="relative aspect-[3/2] overflow-hidden rounded-[12px] bg-[#f4ead9]">
                <PressHall uid={`${uid}d`} viewBox={`0 ${VIEW_Y} ${W} ${VIEW_H}`} className="absolute inset-y-0 left-0 h-full w-auto max-w-none will-change-transform" style={{ aspectRatio: `${W} / ${VIEW_H}` }} />
                <PaperGrain className="opacity-30" />
                <AdCard uid={`${uid}a`} className="absolute bottom-3 left-3 z-10 w-[92px] -rotate-2 xl:w-[108px]" />
                <div className="absolute top-3 right-3 z-10 rotate-2 rounded-[3px] bg-index-card px-3 py-1.5 text-right shadow-[0_4px_10px_rgb(61_41_20/0.18)]">
                  <p className="font-inter text-[9.5px] font-bold tracking-[1.2px] text-stone uppercase">Copies printed</p>
                  <p data-counter className="font-inter text-lg leading-6 font-bold text-ink-warm tabular-nums">
                    0
                  </p>
                </div>
              </div>
            </div>
            <Tape width={84} rotate={-2.5} className="-top-2 left-[12%] z-10" />
            <Tape width={84} rotate={3} className="-top-2 right-[12%] z-10" />
          </div>
        </Container>
      </div>

      {/* ---------------- phones, tablets, reduced motion: one close-up per stage ---------------- */}
      <div className="relative overflow-hidden lg:motion-safe:hidden">
        <PaperWall tint="peach" />
        <Container data-head-group className="relative pt-20 pb-24">
          <Eyebrow data-head="label">{eyebrow}</Eyebrow>
          <SectionHeading data-head="heading" headline={headline} />
          <BodyText data-head="lead" className="mt-5 max-w-[640px]">
            {lead}
          </BodyText>
          <ol className="mt-12 grid gap-8 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-3">
            {steps.map((step, i) => (
              <li key={step.number} data-press-card data-stage={step.stage} className={cn("relative", step.stage === "press" && "sm:col-span-2 lg:col-span-3")}>
                <div className={cn("relative rounded-[14px] bg-[#fffaf1] p-2 shadow-[0_10px_24px_rgb(61_41_20/0.16)]", i % 2 ? "rotate-[0.6deg]" : "-rotate-[0.6deg]")}>
                  <div className="relative overflow-hidden rounded-[9px] bg-[#f4ead9]">
                    <PressHall uid={`${uid}m${i}`} viewBox={STAGES[step.stage].crop} className="block h-auto w-full" />
                    <PaperGrain className="opacity-30" />
                    {step.stage === "press" && <AdCard uid={`${uid}ma`} compact className="absolute top-2.5 right-2.5 z-10 w-[84px] rotate-2 sm:w-[110px]" />}
                  </div>
                  <div className="px-3 pt-4 pb-3">
                    <p data-card-in className="font-inter text-xs font-bold tracking-[1.3px] text-brand-red uppercase">
                      {step.number} · {step.time}
                    </p>
                    <h3 data-card-in className="mt-1.5 text-[22px] leading-7 font-bold text-ink-warm">
                      {step.title}
                    </h3>
                    <p data-card-in className="mt-2 font-inter text-[15px] leading-6 text-stone">
                      {step.text}
                    </p>
                  </div>
                </div>
                <Tape width={70} rotate={i % 2 ? 3 : -3} className="-top-2 left-[calc(50%-35px)] z-10" />
              </li>
            ))}
          </ol>
        </Container>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ animation */

type Hall = ReturnType<typeof hallParts>;

function hallParts(scope: Element) {
  const one = (sel: string) => scope.querySelector<SVGElement>(sel);
  const all = (sel: string) => gsap.utils.toArray<SVGElement>(sel, scope);
  return {
    cyl: all("[data-cyl]"),
    flows: all("[data-flow]"),
    lamps: all("[data-lamp]"),
    proof: one("[data-proof]"),
    hand: one("[data-stamp-hand]"),
    mark: one("[data-stamp-mark]"),
    laser: one("[data-laser]"),
    bar: one("[data-ctp-bar]"),
    busy: one("[data-ctp-busy]"),
    ready: one("[data-ctp-ready]"),
    plateOut: one("[data-plate-out]"),
    plates: all("[data-plate]"),
    reelIn: one("[data-reel-in]"),
    webClip: one("[data-web-clip]"),
    segs: all("[data-seg]"),
    leds: all("[data-led]"),
    former: one("[data-former-paper]"),
    copies: one("[data-copies]"),
    bundles: all("[data-bundle]"),
    van: one("[data-van]"),
    dawn: all("[data-dawn]"),
  };
}

function adParts(card: Element | null) {
  if (!card) return null;
  const one = (sel: string) => card.querySelector<SVGElement>(sel);
  return {
    page: one("[data-ad-page]"),
    inks: INKS.map((ink) => one(`[data-ad-ink="${ink.key}"]`)).filter((el): el is SVGElement => el !== null),
    plate: one("[data-ad-plate]"),
    stamp: one("[data-ad-stamp]"),
    fold: one("[data-ad-fold]"),
    caps: gsap.utils.toArray<HTMLElement>("[data-ad-cap]", card),
  };
}

/** One stage's moment, placed on `tl` from `at`, lasting about `d`. `inks`: the ad card's ink layers to print in step with the units. */
function playStage(tl: gsap.core.Timeline, P: Hall, stage: StageKey, at: number, d: number, inks?: SVGElement[]) {
  const T = (f: number) => at + f * d;
  switch (stage) {
    case "proof":
      if (P.proof) tl.fromTo(P.proof, { autoAlpha: 0, y: -40, rotation: -4, transformOrigin: "50% 0%" }, { autoAlpha: 1, y: 0, rotation: 0, duration: 0.25 * d, ease: "back.out(1.4)" }, T(0));
      if (P.hand) {
        tl.fromTo(P.hand, { autoAlpha: 0, y: -150 }, { autoAlpha: 1, y: -40, duration: 0.2 * d, ease: "power2.out" }, T(0.28));
        tl.to(P.hand, { y: 0, duration: 0.07 * d, ease: "power3.in" }, T(0.5));
        tl.to(P.hand, { y: -160, autoAlpha: 0, duration: 0.22 * d, ease: "power2.in" }, T(0.64));
      }
      if (P.mark) tl.fromTo(P.mark, { autoAlpha: 0, scale: 1.35, transformOrigin: "50% 50%" }, { autoAlpha: 1, scale: 1, duration: 0.06 * d }, T(0.56));
      break;
    case "plate":
      if (P.laser) {
        tl.fromTo(P.laser, { x: 0, autoAlpha: 1 }, { x: 234, duration: 0.45 * d }, T(0.08));
        tl.to(P.laser, { autoAlpha: 0, duration: 0.04 * d }, T(0.53));
      }
      if (P.bar) tl.fromTo(P.bar, { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: 0.45 * d }, T(0.08));
      if (P.busy) tl.fromTo(P.busy, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.04 * d }, T(0.53));
      if (P.ready) tl.fromTo(P.ready, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05 * d }, T(0.55));
      if (P.plateOut) tl.fromTo(P.plateOut, { x: -110, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.2 * d, ease: "power2.out" }, T(0.56));
      if (P.plates.length) tl.fromTo(P.plates, { autoAlpha: 0, y: -24, rotation: -6 }, { autoAlpha: 1, y: 0, rotation: 0, duration: 0.12 * d, stagger: 0.07 * d, ease: "back.out(1.6)" }, T(0.68));
      break;
    case "reel":
      if (P.reelIn) tl.fromTo(P.reelIn, { x: -300, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.32 * d, ease: "power2.out" }, T(0.04));
      if (P.webClip) tl.fromTo(P.webClip, { attr: { width: 0 } }, { attr: { width: 1420 }, duration: 0.5 * d }, T(0.42));
      break;
    case "press":
      P.segs.forEach((seg, i) => tl.fromTo(seg, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.06 * d }, T(0.12 + 0.2 * i)));
      P.leds.forEach((led, i) => tl.fromTo(led, { attr: { fill: P_.grey } }, { attr: { fill: "#5cbf72" }, duration: 0.04 * d }, T(0.1 + 0.2 * i)));
      inks?.forEach((ink, i) => tl.fromTo(ink, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.08 * d, immediateRender: false }, T(0.14 + 0.2 * i)));
      break;
    case "folder":
      if (P.former) tl.fromTo(P.former, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12 * d }, T(0));
      if (P.copies) tl.fromTo(P.copies, { x: 0 }, { x: COPY_GAP * 17 * d, duration: 0.95 * d }, T(0.02));
      break;
    case "dispatch":
      if (P.bundles.length) tl.fromTo(P.bundles, { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, duration: 0.14 * d, stagger: 0.08 * d, ease: "back.out(1.6)" }, T(0.04));
      if (P.dawn.length) tl.fromTo(P.dawn, { opacity: 0.15 }, { opacity: 1, duration: 0.5 * d }, T(0.2));
      if (P.van) tl.fromTo(P.van, { x: 0 }, { x: 330, duration: 0.35 * d, ease: "power2.in" }, T(0.6));
      break;
  }
}

/* ------------------------------------------------------------------ drawing */

const TYPE = "font-inter";

/** The whole press hall, cut from card. `viewBox` picks the part shown (the hall on desktop, one stage on phones). */
function PressHall({ uid, viewBox, className, style }: { uid: string; viewBox: string; className?: string; style?: CSSProperties }) {
  const u = (name: string) => `${uid}-${name}`;
  const url = (name: string) => `url(#${u(name)})`;
  const lift = url("lift");

  return (
    <svg data-world viewBox={viewBox} preserveAspectRatio="xMidYMid meet" aria-hidden="true" className={className} style={style}>
      <defs>
        <filter id={u("lift")} x="-10%" y="-10%" width="120%" height="130%">
          <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#5b4630" floodOpacity="0.28" />
        </filter>
        <linearGradient id={u("lamp")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff7e2" stopOpacity="0.85" />
          <stop offset="1" stopColor="#fff7e2" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={u("night")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4b5a80" />
          <stop offset="1" stopColor="#7d86a6" />
        </linearGradient>
        <linearGradient id={u("dawn")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a9bde0" />
          <stop offset="0.55" stopColor="#ffc896" />
          <stop offset="1" stopColor="#fff1c9" />
        </linearGradient>
        {/* the paper's pages after 0–4 inks (black, cyan, magenta, yellow); their x runs with the press */}
        {[0, 1, 2, 3, 4].map((k) => (
          <pattern key={k} id={u(`flow${k}`)} data-flow patternUnits="userSpaceOnUse" x="0" y={WEB_Y} width={PAGE_W} height={WEB_H}>
            <rect width={PAGE_W} height={WEB_H} fill={P_.cream} />
            <rect width="1.5" height={WEB_H} fill={P_.creamDark} />
            {k >= 1 && (
              <g fill={INKS[0].color}>
                <rect x="9" y="5" width="44" height="3" />
                {[11, 15, 19, 23].map((y) => (
                  <rect key={y} x="9" y={y} width="40" height="1.5" opacity="0.6" />
                ))}
                <rect x="58" y="5" width="42" height="1.2" />
              </g>
            )}
            {k >= 2 && <rect x="58" y="9" width="42" height="15" fill={INKS[1].color} opacity="0.8" style={{ mixBlendMode: "multiply" }} />}
            {k >= 3 && (
              <g fill={INKS[2].color} style={{ mixBlendMode: "multiply" }}>
                <rect x="9" y="28" width="46" height="3.4" />
                <rect x="62" y="17" width="22" height="6" />
              </g>
            )}
            {k >= 4 && (
              <g fill={INKS[3].color} style={{ mixBlendMode: "multiply" }}>
                <rect x="9" y="28" width="46" height="3.4" />
                <rect x="62" y="17" width="22" height="6" />
                <circle cx="92" cy="13" r="3.5" />
                <rect x="58" y="26" width="42" height="4" opacity="0.7" />
              </g>
            )}
          </pattern>
        ))}
        <clipPath id={u("webClip")}>
          <rect data-web-clip x="1110" y="400" width="1420" height="100" />
        </clipPath>
        <clipPath id={u("copiesClip")}>
          <rect x="2704" y="540" width="256" height="110" />
        </clipPath>
        <symbol id={u("ad")} viewBox="0 0 200 270">
          <AdArt />
        </symbol>
      </defs>

      {/* ---------------- the hall: a paper wall, cut-out windows, a kraft floor ---------------- */}
      <rect x="0" y="0" width={W} height="700" fill={P_.wall} />
      {Array.from({ length: 17 }, (_, i) => (
        <rect key={i} x={i * 200} y="0" width="2" height="700" fill={P_.seam} />
      ))}
      {Array.from({ length: 15 }, (_, i) => (
        <g key={i}>
          <rect x={60 + i * 210} y="196" width="130" height="70" rx="3" fill={P_.frame} />
          <rect x={65 + i * 210} y="201" width="120" height="60" rx="2" fill={P_.glass} />
          <rect x={124 + i * 210} y="201" width="2.5" height="60" fill={P_.frame} />
          <rect x={65 + i * 210} y="229" width="120" height="2.5" fill={P_.frame} />
        </g>
      ))}
      <rect x="0" y="560" width={W} height="140" fill={P_.dado} />
      <rect x="0" y="558" width={W} height="3" fill={P_.seam} />
      <rect x="0" y="700" width={W} height="200" fill={P_.floor} />
      <rect x="0" y="700" width={W} height="4" fill={P_.floorEdge} />
      <rect x="0" y="794" width={W} height="7" fill={P_.mustard} />

      {/* overhead lamps: each stage's light comes up as you reach it */}
      {steps.map((step) => {
        const f = STAGES[step.stage].focus;
        return (
          <g key={step.stage}>
            <polygon data-lamp points={`${f - 34},180 ${f + 34},180 ${f + 280},800 ${f - 280},800`} fill={url("lamp")} opacity="0.6" />
            <rect x={f - 1} y="140" width="2" height="30" fill={P_.ink} />
            <path d={`M${f - 40} 182 L${f - 24} 166 H${f + 24} L${f + 40} 182 Z`} fill={P_.ink} />
            <rect x={f - 30} y="180" width="60" height="4" rx="2" fill="#fff4cf" />
          </g>
        );
      })}

      {/* ---------------- 01 proof booth ---------------- */}
      <Card lift={lift}>
        <rect x="84" y="578" width="12" height="204" fill={P_.navyDark} />
        <rect x="364" y="578" width="12" height="204" fill={P_.navyDark} />
        <rect x="250" y="580" width="116" height="122" rx="4" fill={P_.sage} />
        <rect x="258" y="618" width="100" height="2.5" fill="#86a081" />
        <rect x="258" y="660" width="100" height="2.5" fill="#86a081" />
        <rect x="296" y="598" width="24" height="6" rx="3" fill={P_.cream} />
        <rect x="296" y="640" width="24" height="6" rx="3" fill={P_.cream} />
        <rect x="60" y="560" width="340" height="20" rx="4" fill={P_.kraft} />
        <rect x="60" y="560" width="340" height="5" rx="2" fill="#d7ae80" />
      </Card>
      <Card lift={lift}>
        <rect x="80" y="250" width="300" height="310" rx="6" fill={P_.navy} />
        <rect x="94" y="280" width="272" height="280" rx="3" fill="#d9d1c3" />
        <rect x="96" y="278" width="268" height="6" rx="3" fill="#fff6d8" />
        <polygon points="96,284 364,284 366,560 94,560" fill="#fff8e1" opacity="0.4" />
      </Card>
      <g data-proof>
        <g filter={url("lift")}>
          <use href={`#${u("ad")}`} x="148" y="300" width="164" height="221" />
        </g>
      </g>
      <g transform="rotate(-11 262 470)">
        <g data-stamp-mark>
          <rect x="200" y="451" width="124" height="38" rx="4" fill="none" stroke={P_.red} strokeWidth="4" opacity="0.85" />
          <text x="262" y="477" textAnchor="middle" className={TYPE} fontSize="19" fontWeight="700" fill={P_.red} opacity="0.85" letterSpacing="2">
            APPROVED
          </text>
        </g>
      </g>
      <g data-stamp-hand style={{ opacity: 0 }}>
        <rect x="232" y="420" width="60" height="22" rx="4" fill={P_.ink} />
        <rect x="232" y="440" width="60" height="4" fill={P_.red} />
        <rect x="252" y="372" width="20" height="50" rx="3" fill={P_.kraftDark} />
        <ellipse cx="262" cy="370" rx="20" ry="13" fill={P_.kraft} />
      </g>
      <Card lift={lift}>
        <rect x="106" y="530" width="26" height="30" rx="4" fill={P_.cream} />
        <path d="M132 538 q10 0 10 9 q0 9 -10 9" fill="none" stroke={P_.cream} strokeWidth="4" />
      </Card>
      <rect x="300" y="550" width="70" height="5" rx="2.5" fill={P_.navy} transform="rotate(-6 335 552)" />
      <Label x={160} y={598} w={150} text="PREPRESS · PROOF" />

      {/* ---------------- 02 platesetter ---------------- */}
      <Card lift={lift}>
        <rect x="470" y="430" width="330" height="330" rx="12" fill={P_.cream} />
        <rect x="470" y="730" width="330" height="50" rx="6" fill={P_.navy} />
        <rect x="500" y="468" width="270" height="110" rx="8" fill={P_.ink} />
        <rect x="516" y="500" width="238" height="46" rx="23" fill={P_.grey} />
        <rect x="516" y="507" width="238" height="32" rx="8" fill={P_.blue} />
        <circle cx="520" cy="606" r="7" fill="#5cbf72" />
        <circle cx="542" cy="606" r="7" fill={P_.red} />
        <rect x="500" y="636" width="270" height="3" rx="1.5" fill={P_.creamDark} />
        {[0, 1, 2, 3].map((k) => (
          <rect key={k} x="600" y={664 + k * 14} width="170" height="5" rx="2.5" fill={P_.creamDark} />
        ))}
      </Card>
      <g data-laser style={{ opacity: 0 }}>
        <rect x="510" y="486" width="15" height="76" fill={P_.red} opacity="0.2" />
        <rect x="516" y="486" width="3" height="76" fill={P_.red} />
      </g>
      <rect x="796" y="596" width="10" height="22" fill={P_.ink} />
      <rect x="806" y="614" width="94" height="8" rx="3" fill={P_.navyDark} />
      <rect x="890" y="622" width="6" height="158" fill={P_.navyDark} />
      <g data-plate-out>
        <rect x="806" y="606" width="90" height="8" rx="2" fill={P_.grey} />
        <rect x="806" y="606" width="90" height="3" fill={P_.blue} />
      </g>
      <Card lift={lift}>
        <rect x="738" y="330" width="6" height="100" fill={P_.navyDark} />
        <rect x="680" y="300" width="130" height="86" rx="8" fill={P_.ink} />
        <rect x="687" y="307" width="116" height="72" rx="5" fill="#3a4150" />
      </Card>
      <text x="697" y="327" className={TYPE} fontSize="10" fill="#bcd6ee" letterSpacing="1">
        PLATESETTER
      </text>
      <text data-ctp-busy x="697" y="348" className={TYPE} fontSize="12" fontWeight="700" fill={P_.mustard} style={{ opacity: 0 }}>
        IMAGING…
      </text>
      <text data-ctp-ready x="697" y="348" className={TYPE} fontSize="12" fontWeight="700" fill="#8fd6a0">
        4/4 READY
      </text>
      <rect x="697" y="360" width="96" height="6" rx="3" fill="#535b6b" />
      <rect data-ctp-bar x="697" y="360" width="96" height="6" rx="3" fill="#8fd6a0" />
      <rect x="822" y="640" width="76" height="8" rx="3" fill={P_.kraftDark} />
      {INKS.map((ink, i) => (
        <g key={ink.key} data-plate filter={url("lift")}>
          <rect x={826 + i * 10} y={478 + i * 6} width="52" height="150" rx="3" fill="#e9e4da" />
          <rect x={831 + i * 10} y={492 + i * 6} width="42" height="118" rx="2" fill={P_.blue} opacity="0.55" />
          <rect x={826 + i * 10} y={478 + i * 6} width="52" height="9" rx="2" fill={ink.color} />
        </g>
      ))}
      <Label x={600} y={700} w={170} text="PLATESETTER · CTP" />

      {/* ---------------- 03 reel stand ---------------- */}
      <polygon points="1020,780 1058,780 1150,600 1128,590" fill={P_.navyDark} opacity="0.6" />
      <polygon points="1262,780 1224,780 1132,600 1152,590" fill={P_.navyDark} opacity="0.6" />
      <g data-reel-in>
        <g filter={url("lift")}>
          <circle cx="1140" cy="590" r="150" fill="#f3e7d0" />
          {[136, 118, 100, 82, 64].map((r) => (
            <circle key={r} cx="1140" cy="590" r={r} fill="none" stroke="#e2d1b0" strokeWidth="2" />
          ))}
          <circle cx="1140" cy="590" r="36" fill={P_.kraft} />
        </g>
        <g data-cyl data-o="1140 590" data-dir="1" data-speed="0.3">
          <circle cx="1140" cy="590" r="22" fill={P_.cream} />
          {[0, 120, 240].map((a) => (
            <circle key={a} cx={ad(1140 + Math.cos((a * Math.PI) / 180) * 13)} cy={ad(590 + Math.sin((a * Math.PI) / 180) * 13)} r="3.5" fill={P_.kraftDark} />
          ))}
          <g transform="rotate(-20 1140 590)">
            <rect x="1198" y="578" width="74" height="24" rx="3" fill={P_.cream} />
            <text x="1235" y="594" textAnchor="middle" className={TYPE} fontSize="8.5" fontWeight="700" fill={P_.kraftDark}>
              NEWSPRINT
            </text>
          </g>
        </g>
      </g>
      <Card lift={lift}>
        <polygon points="1036,780 1076,780 1152,596 1128,584" fill={P_.navy} />
        <polygon points="1244,780 1204,780 1128,596 1152,584" fill={P_.navy} />
        <circle cx="1140" cy="590" r="14" fill={P_.mustard} />
      </Card>
      <Cyl cx={1300} cy={486} r={18} dir={1} kind="steel" />
      <Label x={1140} y={720} w={120} text="REEL STAND" />

      {/* ---------------- 04 printing units (bodies, behind the paper) ---------------- */}
      <rect x="1385" y="176" width="920" height="9" rx="3" fill={P_.navyDark} />
      <rect x="1385" y="138" width="920" height="4" rx="2" fill={P_.mustard} />
      <rect x="1385" y="157" width="920" height="3" fill={P_.mustard} opacity="0.8" />
      {Array.from({ length: 14 }, (_, k) => (
        <rect key={k} x={1388 + k * 70} y="138" width="4" height="40" fill={P_.mustard} />
      ))}
      {UNIT_X.map((x, i) => (
        <g key={x}>
          <Card lift={lift}>
            <rect x={x - 105} y="740" width="210" height="40" rx="6" fill={P_.navyDark} />
            <rect x={x - 95} y="200" width="190" height="230" rx="12" fill={P_.navy} />
            <rect x={x - 95} y="470" width="190" height="270" rx="12" fill={P_.navy} />
          </Card>
          <rect x={x - 75} y="250" width="150" height="182" rx="8" fill={P_.ink} />
          <rect x={x - 75} y="468" width="150" height="182" rx="8" fill={P_.ink} />
          <rect x={x - 72} y="208" width="144" height="30" rx="6" fill={P_.cream} />
          <rect x={x - 62} y="216" width="124" height="13" rx="4" fill={INKS[i].color} />
          <Label x={x - 8} y={690} w={132} text={`UNIT ${i + 1} · ${INKS[i].name.toUpperCase()}`} />
          <circle data-led cx={x + 70} cy="699" r="5.5" fill="#5cbf72" />
        </g>
      ))}

      {/* ---------------- the paper: blank from the reel, printed unit by unit ---------------- */}
      <g clipPath={url("webClip")}>
        <rect x="1130" y={WEB_Y} width={WEB_END - 1130} height={WEB_H} fill={url("flow0")} />
        {UNIT_X.map((x, i) => (
          <rect key={x} data-seg x={x} y={WEB_Y} width={WEB_END - x} height={WEB_H} fill={url(`flow${i + 1}`)} />
        ))}
        <rect x="1130" y={WEB_Y + WEB_H - 3} width={WEB_END - 1130} height="3" fill="#000" opacity="0.08" />
      </g>

      {/* ---------------- 04 printing units (rollers, pressing on the paper) ---------------- */}
      {UNIT_X.map((x, i) => (
        <g key={x}>
          <Cyl cx={x} cy={312} r={40} dir={1} kind="plate" ink={INKS[i].color} />
          <Cyl cx={x} cy={392} r={40} dir={-1} kind="blanket" />
          <Cyl cx={x} cy={508} r={40} dir={1} kind="blanket" />
          <Cyl cx={x} cy={588} r={40} dir={-1} kind="plate" ink={INKS[i].color} />
          <Cyl cx={x - 54} cy={300} r={12} dir={-1} kind="roller" ink={INKS[i].color} speed={3.3} />
          <Cyl cx={x + 54} cy={300} r={12} dir={-1} kind="roller" ink={INKS[i].color} speed={3.3} />
          <Cyl cx={x - 54} cy={600} r={12} dir={1} kind="roller" ink={INKS[i].color} speed={3.3} />
          <Cyl cx={x + 54} cy={600} r={12} dir={1} kind="roller" ink={INKS[i].color} speed={3.3} />
        </g>
      ))}

      {/* ---------------- 05 folder and conveyor ---------------- */}
      <Card lift={lift}>
        <rect x="2440" y="740" width="260" height="40" rx="6" fill={P_.navyDark} />
        <rect x="2440" y="300" width="260" height="130" rx="12" fill={P_.navy} />
        <rect x="2440" y="470" width="260" height="270" rx="12" fill={P_.navy} />
        <polygon points="2460,300 2680,300 2570,196" fill={P_.grey} />
      </Card>
      <g data-former-paper>
        <polygon points="2484,298 2656,298 2570,216" fill={P_.cream} />
        <polygon points="2530,280 2610,280 2570,244" fill={INKS[1].color} opacity="0.3" />
      </g>
      <rect x="2462" y="490" width="216" height="196" rx="8" fill={P_.ink} />
      <rect x="2563" y="490" width="14" height="74" fill={P_.cream} />
      <Cyl cx={2532} cy={600} r={38} dir={1} kind="steel" knife />
      <Cyl cx={2608} cy={600} r={38} dir={-1} kind="blanket" />
      <rect x="2563" y="638" width="14" height="48" fill={P_.cream} />
      <rect x="2694" y="616" width="10" height="34" fill={P_.ink} />
      <Label x={2570} y={702} w={140} text="FOLDER · CUTTER" />

      <rect x="2700" y="646" width="270" height="10" rx="5" fill={P_.ink} />
      {Array.from({ length: 9 }, (_, k) => (
        <circle key={k} cx={2714 + k * 30} cy="651" r="3.5" fill={P_.grey} />
      ))}
      <rect x="2722" y="656" width="6" height="124" fill={P_.navyDark} />
      <rect x="2930" y="656" width="6" height="124" fill={P_.navyDark} />
      <g clipPath={url("copiesClip")}>
        <g data-copies>
          {Array.from({ length: COPIES }, (_, k) => {
            const cx = 2700 - (k + 1) * COPY_GAP + COPY_GAP * 10;
            return (
              <g key={k} transform={`translate(${cx} 0)`}>
                <polygon points="0,646 66,646 78,618 14,612" fill={P_.cream} stroke={P_.creamDark} strokeWidth="1.5" />
                <polygon points="14,612 78,618 77,622 13,616" fill={INKS[0].color} opacity="0.85" />
                <polygon points="12,622 46,625 44,629 10,626" fill={INKS[1].color} opacity="0.6" />
                <polygon points="9,630 60,634 59,636 8,632" fill={INKS[0].color} opacity="0.3" />
                <polygon points="6,636 56,640 55,642 5,638" fill={INKS[0].color} opacity="0.3" />
              </g>
            );
          })}
        </g>
      </g>
      <Card lift={lift}>
        <rect x="2960" y="560" width="80" height="220" rx="8" fill={P_.cream} />
        <rect x="2968" y="598" width="64" height="44" rx="4" fill={P_.ink} />
      </Card>
      <Label x={3000} y={662} w={72} text="STACKER" />

      {/* ---------------- 06 dispatch ---------------- */}
      <rect x="3180" y="380" width="210" height="400" fill={url("night")} />
      <g data-dawn>
        <rect x="3180" y="380" width="210" height="400" fill={url("dawn")} />
      </g>
      <path d="M3180 700 V640 h30 v-30 h24 v40 h20 v-60 h28 v50 h22 v-24 h30 v44 h26 v-36 h30 V700 Z" fill="#6a6f8f" opacity="0.7" />
      <rect x="3180" y="700" width="210" height="80" fill={P_.floorEdge} />
      <g data-dawn>
        <polygon points="3180,780 3390,780 3320,900 3040,900" fill="#ffd79a" opacity="0.4" />
      </g>
      <g data-van filter={url("lift")}>
        <path d="M3196 752 V650 q0 -10 10 -10 H3326 l40 44 q8 8 8 18 V752 Z" fill={P_.cream} />
        <path d="M3330 650 l32 36 h-32 Z" fill="#b7cbe0" />
        <rect x="3206" y="690" width="112" height="18" rx="2" fill={P_.red} />
        <text x="3262" y="703" textAnchor="middle" className={TYPE} fontSize="9.5" fontWeight="700" fill="#fff" letterSpacing="0.8">
          MORNING EDITION
        </text>
        <rect x="3366" y="716" width="8" height="8" rx="2" fill={P_.mustard} />
        <circle cx="3236" cy="752" r="18" fill={P_.ink} />
        <circle cx="3236" cy="752" r="8" fill={P_.grey} />
        <circle cx="3342" cy="752" r="18" fill={P_.ink} />
        <circle cx="3342" cy="752" r="8" fill={P_.grey} />
      </g>
      <Card lift={lift}>
        <rect x="3172" y="372" width="10" height="408" fill={P_.kraftDark} />
        <rect x="3390" y="372" width="10" height="408" fill={P_.kraftDark} />
        <rect x="3176" y="352" width="220" height="24" rx="12" fill={P_.grey} />
        <rect x="3046" y="766" width="130" height="14" rx="2" fill={P_.kraft} />
      </Card>
      {[
        [3050, 706],
        [3112, 706],
        [3081, 646],
      ].map(([bx, by]) => (
        <g key={`${bx}-${by}`} data-bundle filter={url("lift")}>
          <rect x={bx} y={by} width="58" height="60" rx="2" fill={P_.cream} />
          {Array.from({ length: 14 }, (_, k) => (
            <rect key={k} x={bx} y={by + 3 + k * 4} width="58" height="1.2" fill={P_.creamDark} />
          ))}
          <rect x={bx + 16} y={by} width="3.5" height="60" fill={P_.blue} />
          <rect x={bx + 39} y={by} width="3.5" height="60" fill={P_.blue} />
        </g>
      ))}
      <Label x={3108} y={600} w={92} text="DISPATCH" />
    </svg>
  );
}

/** A piece of card lifted off the wall: a soft paper shadow under it. */
function Card({ lift, children }: { lift: string; children: ReactNode }) {
  return <g filter={lift}>{children}</g>;
}

/** A roller cut from card: its disc stays still (with a little paper shadow), its seam, hub and bolts turn. */
function Cyl({
  cx,
  cy,
  r,
  dir,
  kind,
  ink,
  speed = 1,
  knife = false,
}: {
  cx: number;
  cy: number;
  r: number;
  dir: 1 | -1;
  kind: "plate" | "blanket" | "roller" | "steel";
  ink?: string;
  speed?: number;
  knife?: boolean;
}) {
  const body = kind === "blanket" ? P_.rubber : kind === "roller" ? P_.cream : kind === "steel" ? P_.grey : P_.creamDark;
  return (
    <g>
      <circle cx={cx} cy={cy + 3} r={r} fill="#1d1a16" opacity="0.22" />
      <circle cx={cx} cy={cy} r={r} fill={body} />
      {kind === "plate" && ink && <circle cx={cx} cy={cy} r={r - 4} fill="none" stroke={ink} strokeWidth="6" />}
      {kind === "roller" && ink && <circle cx={cx} cy={cy} r={r - 3} fill={ink} opacity="0.7" />}
      <circle cx={ad(cx - r * 0.3)} cy={ad(cy - r * 0.32)} r={ad(r * 0.22)} fill="#fff" opacity={kind === "blanket" ? 0.08 : 0.35} />
      <g data-cyl data-o={`${cx} ${cy}`} data-dir={dir} data-speed={speed}>
        <rect x={cx - 2} y={cy - r} width="4" height={ad(r * 0.55)} rx="2" fill={P_.ink} opacity="0.55" />
        {knife && <rect x={cx - 2} y={cy} width="4" height={r + 5} rx="1" fill={P_.cream} />}
        <circle cx={cx} cy={cy} r={ad(Math.max(4, r * 0.24))} fill={kind === "blanket" ? "#46505f" : P_.greyDark} />
        <circle cx={cx} cy={cy} r={ad(Math.max(2, r * 0.1))} fill={P_.cream} />
        {r > 20 &&
          [30, 150, 270].map((a) => (
            <circle key={a} cx={ad(cx + Math.cos((a * Math.PI) / 180) * r * 0.5)} cy={ad(cy + Math.sin((a * Math.PI) / 180) * r * 0.5)} r="2.6" fill={kind === "blanket" ? "#3a4250" : P_.greyDark} />
          ))}
      </g>
    </g>
  );
}

/** A typed paper label stuck on a machine. */
function Label({ x, y, w, text }: { x: number; y: number; w: number; text: string }) {
  return (
    <g>
      <rect x={x - w / 2} y={y} width={w} height="18" rx="2" fill={P_.cream} />
      <text x={x} y={y + 12.5} textAnchor="middle" className={TYPE} fontSize="9.5" fontWeight="700" fill={P_.ink} letterSpacing="1.3">
        {text}
      </text>
    </g>
  );
}

/* ------------------------------------------------------------------ the ad */

/** The ad page, as four ink layers (black, cyan, magenta, yellow) multiplied over newsprint. */
function AdArt() {
  const multiply = { mixBlendMode: "multiply" } as const;
  return (
    <>
      <rect width="200" height="270" fill="#f8f3e8" />
      <g data-ad-ink="k" fill={INKS[0].color}>
        <text x="100" y="24" textAnchor="middle" style={{ fontFamily: "var(--font-instrument)" }} fontSize="19" fontWeight="700">
          The Morning Paper
        </text>
        <rect x="12" y="31" width="176" height="1.6" />
        <rect x="12" y="34" width="176" height="0.6" />
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x="12" y={44 + i * 6.2} width={i % 4 === 3 ? 52 : 84} height="2.2" opacity="0.55" />
        ))}
        <rect x="104" y="44" width="84" height="66" fill="none" stroke={INKS[0].color} strokeWidth="0.8" />
        <rect x="104" y="114" width="70" height="2" opacity="0.5" />
        <rect x="12" y="130" width="176" height="128" fill="none" stroke={INKS[0].color} strokeWidth="1.2" />
        <text x="160" y="165" textAnchor="middle" style={{ fontFamily: "var(--font-inter)" }} fontSize="11" fontWeight="800">
          40%
        </text>
        <text x="160" y="174" textAnchor="middle" style={{ fontFamily: "var(--font-inter)" }} fontSize="6.5" fontWeight="700">
          OFF
        </text>
        <text x="100" y="246" textAnchor="middle" style={{ fontFamily: "var(--font-inter)" }} fontSize="8">
          MG Road showroom · Open 10 am – 9 pm
        </text>
      </g>
      <g data-ad-ink="c" fill={INKS[1].color} style={multiply}>
        <rect x="105" y="45" width="82" height="64" opacity="0.35" />
        <path d="M105 95 l20 -18 l16 12 l22 -20 l24 22 v18 h-82 z" opacity="0.6" />
        <rect x="18" y="136" width="164" height="62" opacity="0.55" />
        <circle cx="160" cy="166" r="18" />
      </g>
      <g data-ad-ink="m" fill={INKS[2].color} style={multiply}>
        <text x="100" y="226" textAnchor="middle" style={{ fontFamily: "var(--font-instrument)" }} fontSize="20" fontWeight="900">
          FESTIVE SALE
        </text>
        <path d="M34 196 v-18 q0 -6 6 -6 h70 q6 0 6 6 v18 z" />
        <rect x="28" y="182" width="12" height="16" rx="3" />
        <rect x="110" y="182" width="12" height="16" rx="3" />
      </g>
      <g data-ad-ink="y" fill={INKS[3].color} style={multiply}>
        <text x="100" y="226" textAnchor="middle" style={{ fontFamily: "var(--font-instrument)" }} fontSize="20" fontWeight="900">
          FESTIVE SALE
        </text>
        <path d="M34 196 v-18 q0 -6 6 -6 h70 q6 0 6 6 v18 z" />
        <rect x="28" y="182" width="12" height="16" rx="3" />
        <rect x="110" y="182" width="12" height="16" rx="3" />
        <circle cx="58" cy="152" r="11" />
        <rect x="18" y="196" width="164" height="8" opacity="0.8" />
        <rect x="105" y="45" width="82" height="64" opacity="0.3" />
      </g>
    </>
  );
}

const CAPTIONS = ["Proof · approved", "Plates · imaged", "Paper · threaded", "Printing · K C M Y", "Folded · cut", "Delivered · 6 a.m."];

/** "Your ad": the ad as it is at this point of the night, on a little index card. `compact`: no captions (the phone press card). */
function AdCard({ uid, className, compact = false }: { uid: string; className?: string; compact?: boolean }) {
  return (
    <div data-ad aria-hidden="true" className={cn("pointer-events-none rounded-[4px] bg-index-card p-1.5 shadow-[0_8px_18px_rgb(61_41_20/0.22)]", className)}>
      <p className="font-inter text-[8.5px] font-bold tracking-[1.1px] text-ink-warm uppercase sm:text-[9.5px]">Your ad</p>
      <svg viewBox="0 0 200 270" className="mt-1 block w-full">
        <defs>
          <linearGradient id={`${uid}-fold`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#5b4630" stopOpacity="0" />
            <stop offset="1" stopColor="#5b4630" stopOpacity="0.25" />
          </linearGradient>
        </defs>
        <g data-ad-page>
          <AdArt />
          <g data-ad-plate style={{ opacity: 0 }}>
            <rect width="200" height="270" fill="#e9e4da" />
            <rect x="10" y="10" width="180" height="250" rx="3" fill={P_.blue} opacity="0.7" />
            <rect x="26" y="16" width="148" height="12" fill="#e4ebf5" opacity="0.7" />
            {Array.from({ length: 8 }, (_, i) => (
              <rect key={i} x="18" y={44 + i * 9} width="76" height="3" fill="#e4ebf5" opacity="0.6" />
            ))}
            <rect x="104" y="44" width="78" height="66" fill="#e4ebf5" opacity="0.4" />
            <rect x="18" y="134" width="164" height="114" fill="#e4ebf5" opacity="0.35" />
            <text x="100" y="262" textAnchor="middle" className={TYPE} fontSize="10" fill="#fff" letterSpacing="1">
              PLATES · K C M Y
            </text>
          </g>
          <g transform="rotate(-11 100 200)">
            <g data-ad-stamp style={{ opacity: 0 }}>
              <rect x="40" y="184" width="120" height="34" rx="4" fill="none" stroke={P_.red} strokeWidth="4" />
              <text x="100" y="208" textAnchor="middle" className={TYPE} fontSize="17" fontWeight="700" fill={P_.red} letterSpacing="2">
                APPROVED
              </text>
            </g>
          </g>
          <rect data-ad-fold width="200" height="270" fill={`url(#${uid}-fold)`} style={{ opacity: 0 }} />
        </g>
      </svg>
      {!compact && (
        <div className="relative mt-1 h-3.5">
          {CAPTIONS.map((cap) => (
            <p key={cap} data-ad-cap className="absolute inset-0 font-inter text-[8px] font-bold tracking-[0.6px] whitespace-nowrap text-stone uppercase xl:text-[8.5px]">
              {cap}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

export default PrintStory;
