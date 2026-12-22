"use client";

import { useRef, type CSSProperties } from "react";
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

export const digitalStory = {
  eyebrow: "How a lead finds you",
  headline: { before: "From a search to a ", highlight: "signed lead", after: "." } satisfies Headline,
  lead: "Every month runs through the same paper machine: we find what people search for, meet them with the right content and ads, and turn the clicks into leads you can call.",
  steps: [
    { number: "01", title: "Research & keywords", tag: "Week 1", text: "We listen first: what your buyers type into Google, ask on Instagram and compare before they call. The words that matter go into the sieve." },
    { number: "02", title: "Content & ads", tag: "Week 1–2", text: "Posts, reels and search ads written for those exact words, and a landing page that answers the question before it's asked." },
    { number: "03", title: "Launch", tag: "Day 10", text: "Campaigns go live and the machine starts to hum: searches, clicks, likes and shares pour in at the top." },
    { number: "04", title: "Leads flow in", tag: "Every day", text: "The noise falls away through each layer; what comes out of the spout are real people with real questions, landing in your tray." },
    { number: "05", title: "Optimise", tag: "Every week", text: "We turn the dials: pause what costs too much, double what converts, test a new headline. The flow gets stronger every week." },
    { number: "06", title: "The monthly report", tag: "Month end", text: "One clear page: what we spent, what came in, what we're changing next month. Clipped, stamped and sent." },
  ],
  /** Leads at the end of "Leads flow in", and at the end of the month. */
  leads: [96, 148],
  growth: "+62%",
} as const;

const { eyebrow, headline, lead, steps } = digitalStory;
const STEPS = steps.length;
/** Scroll per step on desktop, in screen heights. */
const SCREENS_PER_STEP = 0.85;

/* ------------------------------------------------------------------ stage geometry (620 × 540) */

const STAGE = { w: 620, h: 540 };
const box = (x: number, y: number, w: number, h: number): CSSProperties => ({
  left: `${(x / STAGE.w) * 100}%`,
  top: `${(y / STAGE.h) * 100}%`,
  width: `${(w / STAGE.w) * 100}%`,
  height: `${(h / STAGE.h) * 100}%`,
});

/** Paper tokens poured in at the top: what people do before they become leads. */
const TOKENS = [
  { label: "⌕ flats in noida", x: 96, y: 34, paper: "#cfdff0", r: -6 },
  { label: "click", x: 232, y: 18, paper: "#fbe7a1", r: 4 },
  { label: "♥ 24", x: 318, y: 52, paper: "#f7cfc0", r: -3 },
  { label: "▶ reel", x: 392, y: 22, paper: "#cfe3c6", r: 7 },
  { label: "@ mention", x: 150, y: 86, paper: "#e6d6ef", r: 5 },
  { label: "⌕ seo agency", x: 268, y: 92, paper: "#cfdff0", r: -5 },
  { label: "★ review", x: 380, y: 96, paper: "#fbe7a1", r: 3 },
  { label: "share", x: 80, y: 110, paper: "#f7cfc0", r: -8 },
] as const;
/** The second wave, poured while we optimise. */
const TOKENS_B = [
  { label: "click", x: 120, y: 40, paper: "#fbe7a1", r: 6 },
  { label: "⌕ 2bhk price", x: 220, y: 70, paper: "#cfdff0", r: -4 },
  { label: "♥ 51", x: 340, y: 30, paper: "#f7cfc0", r: 5 },
  { label: "▶ watch", x: 400, y: 84, paper: "#cfe3c6", r: -6 },
  { label: "save", x: 170, y: 104, paper: "#e6d6ef", r: 3 },
] as const;
const LEADS = ["Priya · 2BHK enquiry", "Rahul · wants a quote", "Neha · site visit Sat", "Aman · call back", "Sara · price list", "Vikram · demo please"];

/* ------------------------------------------------------------------ section */

/**
 * Digital marketing · "How a lead finds you", told by scrolling (desktop):
 * the section holds still while a paper funnel machine runs. Tokens (searches,
 * clicks, likes) wait at the top; a keyword sieve, ad cards and a landing page
 * slide into the funnel one layer at a time; at launch the tokens pour in and
 * fall through; leads drop from the spout into the IN tray while the counter
 * ticks and the growth line draws itself; a dial is turned to optimise and a
 * second wave pours through; finally the month's report slides up, is clipped
 * and stamped "▲ +62%". The steps are listed on the left with the active
 * step's note. Phones, tablets and reduced motion: the steps one under
 * another, each with its own small machine part that plays as it scrolls in.
 */
function DigitalStory() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe) return;
      const mm = gsap.matchMedia();

      /* ---------------- desktop: the held machine, scrubbed by scroll ---------------- */
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const desk = root.querySelector<HTMLElement>("[data-desk]");
        if (!desk) return;
        const q = gsap.utils.selector(desk);
        const items = q("[data-step]");
        const blurbs = q("[data-blurb]");
        const counter = q("[data-counter]")[0] as HTMLElement | undefined;

        const setActive = (index: number) =>
          items.forEach((item, i) => {
            item.toggleAttribute("data-active", i === index);
            item.toggleAttribute("data-done", i < index);
          });
        setActive(0);
        let active = 0;

        // starting states (the markup is the finished look)
        gsap.set(blurbs.slice(1), { autoAlpha: 0, y: 22 });
        gsap.set(q("[data-token]"), { autoAlpha: 0, y: -40, scale: 0.6 });
        gsap.set(q("[data-token-b]"), { autoAlpha: 0, y: -60 });
        gsap.set(q("[data-layer]"), { xPercent: 160 });
        gsap.set(q("[data-lead]"), { autoAlpha: 0, y: -70, rotation: -8 });
        gsap.set(q("[data-bar]"), { scaleY: 0.08, transformOrigin: "50% 100%" });
        gsap.set(q("[data-line]"), { strokeDashoffset: 1 });
        gsap.set(q("[data-report]"), { yPercent: 130 });
        gsap.set(q("[data-report-clip]"), { rotation: -40, transformOrigin: "50% 100%" });
        gsap.set(q("[data-stamp]"), { autoAlpha: 0, scale: 2.4, rotation: -30 });
        gsap.set(q("[data-live]"), { autoAlpha: 0.25 });
        gsap.set(q("[data-dial]"), { rotation: -60, transformOrigin: "50% 50%" });
        if (counter) counter.textContent = "0";

        const count = { v: 0 };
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

        // the active step's note changes as each step begins
        for (let i = 1; i < STEPS; i++) {
          tl.to(blurbs[i - 1], { autoAlpha: 0, y: -22, duration: 0.15 }, i - 0.2);
          tl.to(blurbs[i], { autoAlpha: 1, y: 0, duration: 0.2 }, i - 0.05);
        }

        // 01 · research: the tokens appear over the hopper, then the keyword sieve slides in
        tl.to(q("[data-token]"), { autoAlpha: 1, y: 0, scale: 1, duration: 0.25, stagger: 0.05, ease: "back.out(2)" }, 0.05);
        tl.to(q("[data-layer='keywords']"), { xPercent: 0, duration: 0.35, ease: "power3.out" }, 0.55);

        // 02 · content & ads: the ad cards, then the landing page
        tl.to(q("[data-layer='ads']"), { xPercent: 0, duration: 0.35, ease: "power3.out" }, 1.15);
        tl.to(q("[data-layer='landing']"), { xPercent: 0, duration: 0.35, ease: "power3.out" }, 1.55);

        // 03 · launch: the light comes on, the tokens pour in and fall through the layers
        tl.to(q("[data-live]"), { autoAlpha: 1, duration: 0.08 }, 2.05);
        tl.to(q("[data-machine]"), { x: 2, duration: 0.03, yoyo: true, repeat: 5 }, 2.1);
        q("[data-token]").forEach((token, i) => {
          const at = 2.2 + i * 0.07;
          tl.to(token, { x: () => -(token.offsetLeft - token.parentElement!.offsetWidth * 0.43), y: "+=150", rotation: 0, duration: 0.25, ease: "power1.in" }, at)
            .to(token, { y: "+=150", scale: 0.35, duration: 0.2, ease: "power1.in" }, at + 0.25)
            .to(token, { autoAlpha: 0, duration: 0.06 }, at + 0.4);
        });

        // 04 · leads flow in: leads drop into the tray, the counter ticks, the chart grows and the line draws
        tl.to(q("[data-lead]"), { autoAlpha: 1, y: 0, rotation: (i) => [-3, 2, -1, 3, -2, 1][i % 6], duration: 0.18, stagger: 0.1, ease: "bounce.out" }, 3.05);
        tl.to(count, { v: digitalStory.leads[0], duration: 0.85, onUpdate: () => counter && (counter.textContent = String(Math.round(count.v))) }, 3.05);
        tl.to(q("[data-bar]"), { scaleY: (i) => [0.35, 0.5, 0.45, 0.62, 0.7, 0.66][i % 6], duration: 0.6, stagger: 0.05, ease: "power2.out" }, 3.1);
        tl.to(q("[data-line]"), { strokeDashoffset: 0.45, duration: 0.8 }, 3.1);

        // 05 · optimise: the dial is turned, a second, stronger wave pours through
        tl.to(q("[data-dial]"), { rotation: 75, duration: 0.3, ease: "back.out(1.6)" }, 4.05);
        tl.to(q("[data-token-b]"), { autoAlpha: 1, y: 0, duration: 0.15, stagger: 0.04, ease: "back.out(2)" }, 4.1);
        q("[data-token-b]").forEach((token, i) => {
          const at = 4.35 + i * 0.06;
          tl.to(token, { x: () => -(token.offsetLeft - token.parentElement!.offsetWidth * 0.43), y: "+=300", scale: 0.35, duration: 0.35, ease: "power1.in" }, at).to(token, { autoAlpha: 0, duration: 0.05 }, at + 0.32);
        });
        tl.to(count, { v: digitalStory.leads[1], duration: 0.8, onUpdate: () => counter && (counter.textContent = String(Math.round(count.v))) }, 4.2);
        tl.to(q("[data-bar]"), { scaleY: (i) => [0.42, 0.58, 0.6, 0.78, 0.9, 1][i % 6], duration: 0.6, stagger: 0.05, ease: "power2.out" }, 4.25);
        tl.to(q("[data-line]"), { strokeDashoffset: 0, duration: 0.7 }, 4.2);

        // 06 · the report slides up, is clipped and stamped
        tl.to(q("[data-report]"), { yPercent: 0, duration: 0.4, ease: "power3.out" }, 5.05);
        tl.to(q("[data-report-clip]"), { rotation: 0, duration: 0.1, ease: "power4.in" }, 5.45);
        tl.to(q("[data-stamp]"), { autoAlpha: 1, scale: 1, rotation: -8, duration: 0.12, ease: "power4.in" }, 5.6);
        tl.to(q("[data-report]"), { x: 3, y: 2, duration: 0.03, yoyo: true, repeat: 3 }, 5.72);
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

      /* ---------------- phones, tablets: each step's machine part plays as it scrolls in ---------------- */
      mm.add("(max-width: 1023.98px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-m-step]", root).forEach((step) => {
          const q = gsap.utils.selector(step);
          /** Each step has only some kinds of parts: a kind it lacks is skipped (no empty tweens). */
          const parts: [string, gsap.TweenVars, gsap.TweenVars, number][] = [
            ["[data-m-text]", { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.1, ease: "power3.out" }, 0],
            ["[data-m-pop]", { autoAlpha: 0, scale: 0.5 }, { autoAlpha: 1, scale: 1, duration: 0.5, stagger: 0.07, ease: "back.out(2.2)" }, 0.2],
            ["[data-m-slide]", { autoAlpha: 0, xPercent: 60 }, { autoAlpha: 1, xPercent: 0, duration: 0.6, stagger: 0.12, ease: "power3.out" }, 0.25],
            ["[data-m-drop]", { autoAlpha: 0, y: -50, rotation: -10 }, { autoAlpha: 1, y: 0, rotation: 0, duration: 0.6, stagger: 0.09, ease: "bounce.out" }, 0.3],
            ["[data-m-bar]", { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, duration: 0.6, stagger: 0.06, ease: "power2.out" }, 0.3],
            ["[data-m-draw]", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1, ease: "power1.inOut" }, 0.35],
            ["[data-m-stamp]", { autoAlpha: 0, scale: 2.2, rotation: -25 }, { autoAlpha: 1, scale: 1, rotation: -8, duration: 0.3, ease: "power4.in" }, 0.9],
          ];
          const tl = gsap.timeline({ scrollTrigger: { trigger: step, start: "top 78%", once: true } });
          parts.forEach(([sel, from, to, at]) => {
            const els = q(sel);
            if (!els.length) return;
            gsap.set(els, from);
            tl.to(els, to, at);
          });
        });
      });

      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      id="how-a-lead-finds-you"
      className="relative bg-paper-wall lg:motion-safe:h-(--scroll)"
      style={{ "--scroll": `${STEPS * SCREENS_PER_STEP * 100 + 100}svh` } as CSSProperties}
    >
      {/* desktop: the held machine */}
      <div data-desk className="relative hidden overflow-hidden lg:motion-safe:sticky lg:motion-safe:top-0 lg:motion-safe:flex lg:motion-safe:h-svh lg:motion-safe:items-center">
        <PaperWall tint="blue" />
        <Container className="relative grid grid-cols-[minmax(0,400px)_minmax(0,1fr)] items-center gap-12 pt-[84px] pb-8 xl:gap-16">
          <div>
            <Eyebrow data-head="label">{eyebrow}</Eyebrow>
            <SectionHeading data-head="heading" headline={headline} type={FLOOR_H2_TYPE} />

            <ol className="relative mt-7 space-y-0.5">
              <span aria-hidden="true" className="absolute top-3.5 bottom-3.5 left-[15px] w-[3px] rounded-full bg-[#c9d4dc]" />
              <span data-progress aria-hidden="true" className="absolute top-3.5 bottom-3.5 left-[15px] w-[3px] origin-top scale-y-0 rounded-full bg-marker-green" />
              {steps.map((step) => (
                <li key={step.number} data-step className="group relative flex items-center gap-3.5 py-1">
                  <span className="relative z-10 flex size-[33px] shrink-0 items-center justify-center rounded-md border-2 border-[#b9c6cf] bg-paper-wall font-inter text-xs font-bold text-stone transition-all duration-300 group-data-active:scale-110 group-data-active:rotate-[-4deg] group-data-active:border-marker-green group-data-active:bg-marker-green group-data-active:text-white group-data-done:border-marker-green group-data-done:text-marker-green">
                    {step.number}
                  </span>
                  <span className="text-lg font-bold text-ink-soft/45 transition-colors duration-300 group-data-active:text-ink-warm group-data-done:text-ink-soft/70">{step.title}</span>
                  <span className="ml-auto font-inter text-[10.5px] font-bold tracking-[1px] text-stone/60 uppercase transition-colors group-data-active:text-marker-green">
                    {step.tag}
                  </span>
                </li>
              ))}
            </ol>

            <div className="relative mt-6 h-[150px]">
              {steps.map((step) => (
                <div key={step.number} data-blurb className="absolute inset-x-0 top-0">
                  <Note color="green" rotate={1} className="px-6 pt-5 pb-6">
                    <BodyText className="text-ink-warm sm:text-base sm:leading-[25px]">{step.text}</BodyText>
                  </Note>
                  <Pin color="navy" className="-top-[6px] left-[calc(50%-7px)]" />
                </div>
              ))}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[min(700px,calc((100svh_-_170px)*1.148))]">
            <FunnelMachine />
          </div>
        </Container>
      </div>

      {/* phones, tablets and reduced motion: the steps one under another */}
      <div className="relative overflow-hidden lg:motion-safe:hidden">
        <PaperWall tint="blue" />
        <Container className="relative pt-20 pb-24">
          <Eyebrow>{eyebrow}</Eyebrow>
          <SectionHeading headline={headline} type={FLOOR_H2_TYPE} />
          <BodyText type={FLOOR_LEAD_TYPE} className="mt-5 max-w-[640px]">{lead}</BodyText>

          <ol className="mt-14 grid gap-14 md:grid-cols-2 md:gap-x-10 lg:grid-cols-3">
            {steps.map((step, i) => (
              <li key={step.number} data-m-step className={TABLET_LONE_CARD}>
                <MiniPart index={i} />
                <div data-m-text className="mt-5 flex items-baseline gap-3">
                  <span className="font-inter text-sm font-bold text-marker-green">{step.number}</span>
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

/* ------------------------------------------------------------------ the machine (desktop) */

/** The paper funnel machine on its 620 × 540 stage: hopper, funnel, filter layers, spout, tray, counter, chart and report. */
function FunnelMachine() {
  return (
    <div className="relative">
      <div aria-hidden="true" className="absolute inset-0 translate-x-3 translate-y-3.5 rounded-[22px] bg-[#c8d3da]" />
      <div
        data-machine
        aria-hidden="true"
        className="relative overflow-hidden rounded-[22px] border-[6px] border-white bg-[#e9eef0] shadow-[0_14px_30px_rgb(61_41_20/0.18)] @container"
        style={{ aspectRatio: `${STAGE.w} / ${STAGE.h}` }}
      >
        {/* wall grid */}
        <div className="absolute inset-0 bg-[linear-gradient(rgb(43_99_145/0.06)_1px,transparent_1px),linear-gradient(90deg,rgb(43_99_145/0.06)_1px,transparent_1px)] bg-size-[22px_22px]" />

        {/* the funnel */}
        <svg viewBox={`0 0 ${STAGE.w} ${STAGE.h}`} className="absolute inset-0 size-full">
          <defs>
            <filter id="dg-story-shadow" x="-10%" y="-10%" width="120%" height="130%">
              <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#3d2914" floodOpacity="0.2" />
            </filter>
            <pattern id="dg-story-stripes" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
              <rect width="7" height="14" fill="#f6e2c8" />
            </pattern>
          </defs>
          <g filter="url(#dg-story-shadow)">
            <path d="M70 150 H470 L300 372 V420 H240 V372 Z" fill="#f3dcc2" />
            <path d="M70 150 H470 L300 372 V420 H240 V372 Z" fill="url(#dg-story-stripes)" opacity="0.6" />
            <path d="M70 150 H470 L300 372 V420 H240 V372 Z" fill="none" stroke="#b98a5c" strokeWidth="4" strokeLinejoin="round" />
            <rect x="60" y="140" width="420" height="16" rx="4" fill="#c56a47" />
          </g>
          {/* machine legs */}
          <path d="M120 156 L96 470 M420 156 L444 470" stroke="#8a6b4b" strokeWidth="6" strokeLinecap="round" />
          {/* the tray */}
          <g filter="url(#dg-story-shadow)">
            <path d="M160 452 H380 L366 520 H174 Z" fill="#30435c" />
            <rect x="150" y="444" width="240" height="12" rx="3" fill="#3f5675" />
          </g>
        </svg>

        {/* the LIVE light */}
        <span data-live className="absolute flex items-center justify-center rounded-full bg-brand-red font-inter text-[2cqw] font-bold tracking-[0.2cqw] text-white shadow-[0_0_14px_3px_rgb(229_57_38/0.55)]" style={box(400, 110, 64, 24)}>
          LIVE
        </span>

        {/* the dial */}
        <div className="absolute" style={box(24, 300, 64, 64)}>
          <span className="absolute inset-0 rounded-full border-4 border-[#3a3128] bg-clock-face" />
          <span data-dial className="absolute inset-0">
            <span className="absolute top-[10%] left-[calc(50%-2px)] h-[42%] w-1 rounded-full bg-brand-red" />
          </span>
          <span className="absolute -bottom-[34%] w-full text-center font-inter text-[1.6cqw] font-bold text-stone">BID</span>
        </div>

        {/* the filter layers inside the funnel */}
        <div data-layer="keywords" className="absolute flex items-center justify-center rounded-md bg-[repeating-linear-gradient(90deg,#fffdf7_0_10px,#e7dcc6_10px_12px)] shadow-[0_3px_6px_rgb(61_41_20/0.2)]" style={box(98, 184, 344, 30)}>
          <span className="rounded-sm bg-[#30435c] px-[1cqw] font-inter text-[1.8cqw] font-bold tracking-[0.15cqw] text-white">KEYWORD SIEVE</span>
        </div>
        <div data-layer="ads" className="absolute flex items-center justify-center gap-[1.2cqw]" style={box(150, 240, 240, 36)}>
          {["Search ad", "Reel", "Post"].map((ad, i) => (
            <span key={ad} className="flex h-full flex-1 items-center justify-center rounded-[4px] bg-note-yellow font-inter text-[1.6cqw] font-bold text-ink-warm shadow-[0_2px_5px_rgb(61_41_20/0.2)]" style={{ rotate: `${[-3, 2, -2][i]}deg` }}>
              {ad}
            </span>
          ))}
        </div>
        <div data-layer="landing" className="absolute overflow-hidden rounded-[4px] bg-notepaper shadow-[0_3px_6px_rgb(61_41_20/0.22)]" style={box(196, 300, 148, 46)}>
          <div className="flex h-[26%] items-center gap-[0.5cqw] bg-[#efe6d6] px-[0.8cqw]">
            {["#e05a47", "#e2a90f", "#3e805f"].map((c) => (
              <span key={c} className="size-[0.9cqw] rounded-full" style={{ backgroundColor: c }} />
            ))}
          </div>
          <div className="flex items-center justify-between px-[1.2cqw] pt-[0.8cqw]">
            <span className="font-inter text-[1.5cqw] font-bold text-ink-warm">Landing page</span>
            <span className="rounded-full bg-terracotta px-[0.9cqw] text-[1.3cqw] font-bold text-white">Enquire</span>
          </div>
        </div>

        {/* the tokens waiting in the hopper (their own layer, so falling is measured from the stage) */}
        <div className="absolute inset-0">
          {TOKENS.map((t) => (
            <span
              key={t.label + t.x}
              data-token
              className="absolute rounded-[4px] px-[1cqw] py-[0.4cqw] font-inter text-[1.7cqw] font-bold whitespace-nowrap text-ink-warm shadow-[0_2px_4px_rgb(61_41_20/0.22)]"
              style={{ left: `${(t.x / STAGE.w) * 100}%`, top: `${(t.y / STAGE.h) * 100}%`, backgroundColor: t.paper, rotate: `${t.r}deg` }}
            >
              {t.label}
            </span>
          ))}
          {TOKENS_B.map((t) => (
            <span
              key={t.label + t.x}
              data-token-b
              className="absolute rounded-[4px] px-[1cqw] py-[0.4cqw] font-inter text-[1.7cqw] font-bold whitespace-nowrap text-ink-warm shadow-[0_2px_4px_rgb(61_41_20/0.22)]"
              style={{ left: `${(t.x / STAGE.w) * 100}%`, top: `${(t.y / STAGE.h) * 100}%`, backgroundColor: t.paper, rotate: `${t.r}deg` }}
            >
              {t.label}
            </span>
          ))}
        </div>

        {/* leads landing in the tray */}
        <span className="absolute font-inter text-[2.2cqw] font-bold tracking-[0.3cqw] text-white/80" style={box(250, 486, 60, 24)}>
          IN
        </span>
        <div className="absolute" style={box(178, 400, 184, 60)}>
          {LEADS.map((l, i) => (
            <span
              key={l}
              data-lead
              className="absolute left-[6%] w-[88%] rounded-[3px] bg-index-card px-[1cqw] py-[0.5cqw] font-inter text-[1.5cqw] font-bold whitespace-nowrap text-ink-warm shadow-[0_2px_4px_rgb(0_0_0/0.25)]"
              style={{ top: `${36 - i * 9}%` }}
            >
              <span className="text-marker-green">●</span> {l}
            </span>
          ))}
        </div>

        {/* the counter */}
        <div className="absolute rounded-lg bg-[#2a231c] p-[1.4cqw] shadow-[0_6px_14px_rgb(0_0_0/0.25)]" style={box(476, 170, 128, 84)}>
          <p className="font-inter text-[1.5cqw] font-bold tracking-[0.15cqw] text-[#d8b98a] uppercase">Leads this month</p>
          <p data-counter className="mt-[0.6cqw] font-inter text-[5.6cqw] leading-none font-bold text-[#ffcf7a] [text-shadow:0_0_8px_rgb(255_207_122/0.6)]">
            {digitalStory.leads[1]}
          </p>
        </div>

        {/* the growth chart */}
        <div className="absolute rounded-lg bg-index-card p-[1.4cqw] shadow-[0_6px_14px_rgb(61_41_20/0.18)]" style={box(476, 270, 128, 150)}>
          <p className="font-inter text-[1.5cqw] font-bold tracking-[0.15cqw] text-stone uppercase">Growth</p>
          <div className="absolute inset-x-[10%] bottom-[10%] flex h-[62%] items-end gap-[6%]">
            {[0, 1, 2, 3, 4, 5].map((b) => (
              <span key={b} data-bar className="flex-1 rounded-t-[2px] bg-note-green" style={{ height: `${[42, 58, 60, 78, 90, 100][b]}%` }} />
            ))}
          </div>
          <svg viewBox="0 0 100 60" preserveAspectRatio="none" className="absolute inset-x-[10%] bottom-[10%] h-[62%] w-[80%] overflow-visible">
            <path data-line d="M2 52 L20 42 L38 40 L56 26 L74 16 L98 4" pathLength={1} strokeDasharray="1" fill="none" stroke="var(--color-brand-red)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>

        {/* the month's report: slides up, clipped and stamped */}
        <div data-report className="absolute" style={box(430, 118, 176, 330)}>
          <div className="absolute inset-0 rounded-lg bg-[#b98a5c] p-[1.6cqw] pt-[4cqw] shadow-[0_12px_24px_rgb(61_41_20/0.3)]">
            <div className="h-full rounded-[3px] bg-index-card p-[1.6cqw]">
              <p className="font-inter text-[1.6cqw] font-bold tracking-[0.15cqw] text-terracotta-deep uppercase">Monthly report</p>
              <p className="mt-[0.6cqw] text-[2.4cqw] leading-tight font-bold text-ink-warm">November</p>
              {[
                ["Spend", "₹1.2L"],
                ["Leads", String(digitalStory.leads[1])],
                ["Cost / lead", "₹811"],
                ["Site visits", "37"],
              ].map(([k, v]) => (
                <p key={k} className="mt-[1.2cqw] flex justify-between border-b border-dashed border-[#d9ccb6] pb-[0.5cqw] font-inter text-[1.6cqw] text-stone">
                  <span>{k}</span>
                  <span className="font-bold text-ink-warm">{v}</span>
                </p>
              ))}
              <p className={cn("mt-[1.6cqw] text-[1.9cqw] leading-snug font-bold text-marker-navy", HANDWRITING)}>Next: double the reels budget.</p>
            </div>
          </div>
          <span data-report-clip className="absolute top-[-2%] left-[calc(50%-14%)] h-[8%] w-[28%] rounded-t-lg rounded-b-sm bg-[linear-gradient(180deg,#d9c39a,#b09066)] shadow-[0_3px_6px_rgb(0_0_0/0.25)]" />
          <span
            data-stamp
            className="absolute right-[-6%] bottom-[16%] rounded-md border-[0.5cqw] border-marker-green bg-notepaper/90 px-[1.4cqw] py-[0.6cqw] font-inter text-[2.8cqw] font-bold text-marker-green shadow-[0_3px_8px_rgb(61_41_20/0.2)]"
          >
            ▲ {digitalStory.growth}
          </span>
        </div>

        <PaperGrain className="z-20 opacity-25" />
      </div>
      <Tape width={84} rotate={-2.5} className="-top-2 left-[12%] z-10" />
      <Tape width={84} rotate={3} className="-top-2 right-[12%] z-10" />
    </div>
  );
}

/* ------------------------------------------------------------------ small parts (phones, tablets, reduced motion) */

/** Each step's own small part of the machine, played once as it scrolls in. */
function MiniPart({ index }: { index: number }) {
  return (
    <div aria-hidden="true" className="relative aspect-[16/10] overflow-hidden rounded-[18px] border-[5px] border-white bg-[#e9eef0] shadow-[0_10px_22px_rgb(61_41_20/0.15)] @container">
      <div className="absolute inset-0 bg-[linear-gradient(rgb(43_99_145/0.06)_1px,transparent_1px),linear-gradient(90deg,rgb(43_99_145/0.06)_1px,transparent_1px)] bg-size-[18px_18px]" />
      {index === 0 && (
        <div className="absolute inset-0 flex flex-wrap content-center items-center justify-center gap-[2cqw] p-[6cqw]">
          {["⌕ flats in noida", "⌕ seo agency", "⌕ 2bhk price", "⌕ near me", "⌕ best reels"].map((k, i) => (
            <span key={k} data-m-pop className="rounded-[4px] bg-note-blue px-[2.4cqw] py-[1cqw] font-inter text-[3.6cqw] font-bold text-ink-warm shadow-[0_2px_4px_rgb(61_41_20/0.2)]" style={{ rotate: `${[-4, 3, -2, 5, -3][i]}deg` }}>
              {k}
            </span>
          ))}
        </div>
      )}
      {index === 1 && (
        <div className="absolute inset-0 flex items-center justify-center gap-[3cqw] p-[6cqw]">
          {["Search ad", "Reel", "Landing page"].map((ad, i) => (
            <span key={ad} data-m-slide className="flex aspect-[3/4] flex-1 items-end rounded-md bg-notepaper p-[2cqw] font-inter text-[3.4cqw] font-bold text-ink-warm shadow-[0_3px_6px_rgb(61_41_20/0.2)]" style={{ rotate: `${[-3, 2, -2][i]}deg`, backgroundColor: ["#fbe7a1", "#f7cfc0", "#fffaf0"][i] }}>
              {ad}
            </span>
          ))}
        </div>
      )}
      {index === 2 && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span data-m-pop className="rounded-full bg-brand-red px-[6cqw] py-[3cqw] font-inter text-[6cqw] font-bold tracking-[0.6cqw] text-white shadow-[0_0_24px_6px_rgb(229_57_38/0.45)]">
            LIVE
          </span>
          {["click", "♥", "▶", "share", "★"].map((t, i) => (
            <span key={t} data-m-drop className="absolute rounded-[4px] bg-note-yellow px-[2cqw] py-[0.8cqw] font-inter text-[3.4cqw] font-bold text-ink-warm shadow-[0_2px_4px_rgb(61_41_20/0.2)]" style={{ left: `${[10, 26, 70, 80, 46][i]}%`, top: `${[16, 70, 14, 66, 8][i]}%` }}>
              {t}
            </span>
          ))}
        </div>
      )}
      {index === 3 && (
        <div className="absolute inset-0 flex flex-col items-center justify-end gap-[1.4cqw] px-[14cqw] pb-[8cqw]">
          {LEADS.slice(0, 4).map((l) => (
            <span key={l} data-m-drop className="w-full rounded-[3px] bg-index-card px-[2.4cqw] py-[1.2cqw] font-inter text-[3.4cqw] font-bold text-ink-warm shadow-[0_2px_4px_rgb(0_0_0/0.2)]">
              <span className="text-marker-green">●</span> {l}
            </span>
          ))}
          <span className="h-[3cqw] w-[110%] rounded-sm bg-[#30435c]" />
        </div>
      )}
      {index === 4 && (
        <div className="absolute inset-0 flex items-end justify-center gap-[3cqw] px-[12cqw] pb-[10cqw]">
          {[40, 55, 52, 70, 86, 100].map((h, i) => (
            <span key={i} data-m-bar className="flex-1 rounded-t-[3px] bg-note-green" style={{ height: `${h * 0.6}%` }} />
          ))}
          <svg viewBox="0 0 100 60" preserveAspectRatio="none" className="absolute inset-x-[12%] bottom-[10cqw] h-[60%] w-[76%] overflow-visible">
            <path data-m-draw d="M2 50 L20 40 L38 42 L56 26 L74 14 L98 2" pathLength={1} strokeDasharray="1" fill="none" stroke="var(--color-brand-red)" strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
          </svg>
        </div>
      )}
      {index === 5 && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div data-m-pop className="relative w-[54%] rounded-md bg-index-card p-[3cqw] shadow-[0_6px_14px_rgb(61_41_20/0.25)]">
            <p className="font-inter text-[3cqw] font-bold text-terracotta-deep uppercase">Monthly report</p>
            {["Spend ₹1.2L", `Leads ${digitalStory.leads[1]}`, "Cost / lead ₹811"].map((r) => (
              <p key={r} className="mt-[1.6cqw] border-b border-dashed border-[#d9ccb6] pb-[0.8cqw] font-inter text-[3.2cqw] text-stone">
                {r}
              </p>
            ))}
            <span data-m-stamp className="absolute -right-[18%] bottom-[8%] rounded-md border-[0.8cqw] border-marker-green bg-notepaper/90 px-[2cqw] py-[1cqw] font-inter text-[5cqw] font-bold text-marker-green">
              ▲ {digitalStory.growth}
            </span>
          </div>
        </div>
      )}
      <PaperGrain className="opacity-25" />
    </div>
  );
}

export default DigitalStory;
