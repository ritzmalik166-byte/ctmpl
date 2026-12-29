"use client";

import { useId, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SplitText } from "gsap/SplitText";
import Container from "@/components/ui/Container";
import { Note, PaperWall, Pin, Tape } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, SectionHeading, type Headline } from "@/features/about/components/SectionIntro";
import { headerParts, revealHeader, settleHeader } from "@/features/service-floor/animations/header";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { cn } from "@/lib/utils/cn";
import { ARTIFACT_VIEW, FILE_H, FILE_W, PrintFile, fileParts, playScene, type FileStep } from "./Print.File";
import { FLOOR_H2_TYPE, FLOOR_LEAD_TYPE } from "../constants/type";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/* ------------------------------------------------------------------ content */

export const printStory = {
  eyebrow: "From brief to breakfast table",
  headline: { before: "How newspaper advertising ", highlight: "works", after: "." } satisfies Headline,
  lead: "This is the night your ad goes to press. Scroll through our production file and follow it from the signed proof to the morning paper.",
  steps: [
    {
      stage: "proof",
      number: "01",
      short: "Proof",
      title: "Proof signed off",
      time: "Day 1–3",
      text: "Your ad is checked under daylight lamps, exactly as it will print. You sign the proof and we send the final file to the paper.",
      output: "a signed proof and a print-ready file",
      specs: [
        ["Artwork", "Print-ready PDF, in CMYK"],
        ["Images", "300 dpi, fonts embedded"],
        ["Size", "Booked to the paper's column grid"],
        ["Proof", "Colour proof, checked in daylight"],
      ],
      checks: ["Words, prices and dates read twice", "Colours matched on the proof", "Signed off by you"],
      crew: ["Studio", "Account lead", "You"],
    },
    {
      stage: "plate",
      number: "02",
      short: "Plates",
      title: "Plates made",
      time: "Evening",
      text: "A laser images the page onto four printing plates: one for each ink, black, cyan, magenta and yellow.",
      output: "four printing plates, one per ink",
      specs: [
        ["Plates", "4: black, cyan, magenta, yellow"],
        ["Imaging", "Laser, straight from the file"],
        ["Screen", "Halftone dots, about 100 lpi"],
        ["Per plate", "A couple of minutes"],
      ],
      checks: ["Separations checked", "Plates bent and punched", "Sent up to the press"],
      crew: ["Prepress", "Plate room"],
    },
    {
      stage: "reel",
      number: "03",
      short: "Reel",
      title: "Reel loaded",
      time: "10 p.m.",
      text: "A reel of newsprint, kilometres long, is loaded and threaded through the press as one continuous ribbon of paper.",
      output: "a web of paper, threaded and ready",
      specs: [
        ["Paper", "Newsprint, about 45 gsm"],
        ["One reel", "About a tonne, kilometres long"],
        ["The web", "One unbroken ribbon of paper"],
        ["Change-over", "Next reel spliced on the run"],
      ],
      checks: ["Reel loaded on the stand", "Web threaded through every unit", "Tension set"],
      crew: ["Reel hand", "Press crew"],
    },
    {
      stage: "press",
      number: "04",
      short: "Press",
      title: "Four inks, one ad",
      time: "Midnight",
      text: "The paper runs through four printing units. Each lays down one ink, and by the last one your ad is in full colour.",
      output: "your ad, in full colour",
      specs: [
        ["Ink order", "Black, cyan, magenta, yellow"],
        ["Register", "Inks aligned to a fraction of a mm"],
        ["Speed", "Tens of thousands of copies an hour"],
        ["Colour", "Matched against your signed proof"],
      ],
      checks: ["Register marks lined up", "Colour checked on the first copies", "Press up to speed"],
      crew: ["Press minder", "Quality check"],
    },
    {
      stage: "folder",
      number: "05",
      short: "Folder",
      title: "Folded and cut",
      time: "2 a.m.",
      text: "The paper is folded into a newspaper, cut into copies, and every copy is counted on its way out.",
      output: "finished, counted copies of the paper",
      specs: [
        ["Fold", "Folded into pages, then in half"],
        ["Cut", "Cut into single copies"],
        ["Count", "Every copy counted out"],
        ["Your page", "Pulled and checked on the run"],
      ],
      checks: ["Pages folded and cut", "Copies counted", "Your ad checked in the paper"],
      crew: ["Folder crew", "Mailroom"],
    },
    {
      stage: "dispatch",
      number: "06",
      short: "Dispatch",
      title: "On the doorstep",
      time: "6 a.m.",
      text: "Bundles are strapped and loaded into vans before dawn, and your ad reaches breakfast tables across the city.",
      output: "your ad at the breakfast table",
      specs: [
        ["Bundles", "Strapped and labelled by route"],
        ["Vans out", "Before dawn, route by route"],
        ["Doorstep", "By breakfast, around 6 a.m."],
        ["Your copy", "A tear sheet, as proof it ran"],
      ],
      checks: ["Bundles strapped and labelled", "Vans loaded route by route", "Tear sheet on its way to you"],
      crew: ["Dispatch", "Delivery agents"],
    },
  ] satisfies (FileStep & { text: string })[],
} as const;

const { eyebrow, headline, lead, steps } = printStory;
const N = steps.length;
const LAST = N - 1;
/** Scroll per step on desktop, in screen heights. */
const SCREENS_PER_STEP = 0.7;

/* ------------------------------------------------------------------ section */

/**
 * How a print ad gets printed, told by scrolling, as the agency's production
 * file for the job (see Print.File): cut paper and card on a studio mat.
 *
 * Desktop (and motion allowed): the section holds still while you scroll.
 * Left, the six steps and a pinned note; right, the open job folder. Its left
 * page is the ad as it is at each stage: the proof is signed and stamped, the
 * four plates fan out, a newsprint reel rolls in, the sheet is printed ink by
 * ink under a loupe, the paper folds, and the bundle is strapped for its van.
 * Its right page is the stage's docket: specs, a checklist that ticks itself
 * off, the people on it. The index tabs (click one to jump to its stage) and
 * the taped timeline below follow along, and the copy counter runs from the
 * press on.
 *
 * Upright large tablets (iPad Pro 13): the same, with the file full width under
 * the steps, so the tall screen is filled.
 *
 * Phones and tablets: the six stages one under another, each with its ad and
 * its docket, the ad playing as it comes on screen. Reduced motion: the same,
 * still and finished.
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
        const file = desk?.querySelector<SVGSVGElement>("svg[data-file]");
        if (!desk || !file) return;
        const F = fileParts(file);
        const blurbs = gsap.utils.toArray<HTMLElement>("[data-blurb]", desk);
        const marked = [gsap.utils.toArray<Element>("[data-step]", desk), F.tabs, F.stops];
        gsap.set(blurbs.slice(1), { autoAlpha: 0 });
        gsap.set([...F.scenes.slice(1), ...F.dockets.slice(1)], { autoAlpha: 0 });

        const setActive = (index: number) =>
          marked.forEach((list) =>
            list.forEach((item, i) => {
              item.toggleAttribute("data-active", i === index);
              item.toggleAttribute("data-done", i < index);
            }),
          );
        setActive(0);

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

        steps.forEach((step, i) => {
          if (i > 0) {
            // the ad and the docket change over, like turning to the next page of the file
            tl.to(F.scenes[i - 1], { autoAlpha: 0, y: -14, duration: 0.16 }, i - 0.14);
            tl.fromTo(F.scenes[i], { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.2 }, i - 0.04);
            tl.to(F.dockets[i - 1], { autoAlpha: 0, y: -12, duration: 0.14 }, i - 0.14);
            tl.fromTo(F.dockets[i], { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.2 }, i - 0.02);
            // the note changes over
            tl.to(blurbs[i - 1], { autoAlpha: 0, y: -12, rotation: -2, duration: 0.18 }, i - 0.12);
            tl.fromTo(blurbs[i], { autoAlpha: 0, y: 14, rotation: 2 }, { autoAlpha: 1, y: 0, rotation: 0, duration: 0.22 }, i + 0.04);
          }
          playScene(tl, F.scenes[i], step.stage, i === 0 ? 0.02 : i + 0.12, 0.75);
          // the checklist ticks itself off
          F.ticks(i).forEach((tick, k) => tl.fromTo(tick, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.08 }, (i === 0 ? 0.1 : i + 0.2) + k * 0.16));
        });

        // the timeline fills, and from the press on the copies are counted
        if (F.progress) tl.fromTo(F.progress, { scaleX: 0, svgOrigin: `${F.progress.getAttribute("x")} 520` }, { scaleX: 1, duration: LAST }, 0);
        const counter = F.counter;
        if (counter) {
          const count = { n: 0 };
          tl.to(count, { n: 84000, duration: N - 3.1, onUpdate: () => void (counter.textContent = Math.round(count.n).toLocaleString("en-IN")) }, 3.1);
        }
        tl.set({}, {}, N);

        // an index tab takes you to its stage
        const jump = (event: MouseEvent) => {
          const tab = (event.target as Element).closest("[data-tab]");
          const st = tl.scrollTrigger;
          if (!tab || !st) return;
          const i = Number(tab.getAttribute("data-tab"));
          window.scrollTo({ top: st.start + ((st.end - st.start) * (i + 0.35)) / N, behavior: "smooth" });
        };
        file.addEventListener("click", jump);
        return () => {
          file.removeEventListener("click", jump);
          setActive(0);
        };
      });

      /* ---------------- phones and tablets: each close-up runs while it is on screen ---------------- */
      mm.add("(max-width: 1023.98px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-press-card]", root).forEach((card) => {
          const scene = card.querySelector<SVGElement>("[data-scene]");
          if (!scene) return;
          const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: card, start: "top 85%", end: "center 45%", scrub: 0.6 } });
          playScene(tl, scene, card.dataset.stage as FileStep["stage"], 0, 1);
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
        <Container className="relative grid grid-cols-[minmax(0,370px)_minmax(0,1fr)] items-center gap-12 pt-[84px] pb-6 xl:gap-16 portrait:grid-cols-1 portrait:gap-10">
          <div>
            <div data-head-group>
              <Eyebrow data-head="label">{eyebrow}</Eyebrow>
              <SectionHeading data-head="heading" headline={headline} type={FLOOR_H2_TYPE} />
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

            <div aria-live="polite" className="relative mt-6 h-[124px] portrait:h-[76px]">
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

          {/* the production file on its cutting mat */}
          <div className="relative mx-auto w-full max-w-[min(820px,calc((100svh_-_170px)*800/560))] portrait:max-w-[min(100%,calc((100svh_-_720px)*800/560))]">
            <PrintFile uid={`${uid}d`} steps={steps} className="block h-auto w-full drop-shadow-[0_18px_30px_rgb(61_41_20/0.28)]" style={{ aspectRatio: `${FILE_W} / ${FILE_H}` }} />
          </div>
        </Container>
      </div>

      {/* ---------------- phones, tablets, reduced motion: one close-up per stage ---------------- */}
      <div className="relative overflow-hidden lg:motion-safe:hidden">
        <PaperWall tint="peach" />
        <Container data-head-group className="relative pt-0 pb-24 lg:pt-20">
          <Eyebrow data-head="label">{eyebrow}</Eyebrow>
          <SectionHeading data-head="heading" headline={headline} type={FLOOR_H2_TYPE} />
          <BodyText data-head="lead" type={FLOOR_LEAD_TYPE} className="mt-5 max-w-[640px]">
            {lead}
          </BodyText>
          <ol className="mt-12 grid gap-8 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-3">
            {steps.map((step, i) => (
              <li key={step.number} data-press-card data-stage={step.stage} className="relative sm:max-lg:odd:last:col-span-2">
                <div className={cn("relative rounded-[14px] bg-[#24303f] p-2.5 shadow-[0_14px_28px_rgb(90_53_24/0.28)] ring-1 ring-[#c9a862]/40 ring-inset", i % 2 ? "rotate-[0.5deg]" : "-rotate-[0.5deg]")}>
                  <div className="relative overflow-hidden rounded-[9px] bg-[#f6efe2]">
                    <PrintFile uid={`${uid}m${i}`} steps={steps} only={step.stage} viewBox={ARTIFACT_VIEW} className="block h-auto w-full" />
                  </div>
                  <div className="mt-2.5 rounded-[8px] bg-index-card px-4 pt-4 pb-4">
                    <div data-card-in className="flex items-center justify-between gap-3">
                      <p className="font-inter text-xs font-bold tracking-[1.3px] text-terracotta-deep uppercase">Stage {step.number} / 0{N}</p>
                      <p className="rounded-full bg-marker-navy px-2.5 py-0.5 font-inter text-[11px] font-bold text-white">{step.time}</p>
                    </div>
                    <h3 data-card-in className="mt-2 text-[22px] leading-7 font-bold text-ink-warm">
                      {step.title}
                    </h3>
                    <p data-card-in className="mt-2 font-inter text-[15px] leading-6 text-stone">
                      {step.text}
                    </p>
                    <dl data-card-in className="mt-4 divide-y divide-dotted divide-[#e3d9c6] border-y border-dotted border-[#e3d9c6] font-inter text-[13px] leading-5">
                      {step.specs.map(([label, value]) => (
                        <div key={label} className="flex gap-3 py-1.5">
                          <dt className="w-[92px] shrink-0 font-bold text-stone">{label}</dt>
                          <dd className="text-ink-warm">{value}</dd>
                        </div>
                      ))}
                    </dl>
                    <ul data-card-in className="mt-3 space-y-1.5 font-inter text-[13.5px] leading-5 text-ink-warm">
                      {step.checks.map((check) => (
                        <li key={check} className="flex items-start gap-2">
                          <svg viewBox="0 0 14 14" aria-hidden="true" className="mt-[3px] size-3.5 shrink-0 text-marker-green">
                            <rect x="0.6" y="0.6" width="12.8" height="12.8" rx="2.5" fill="none" stroke="#bfb3a0" strokeWidth="1.2" />
                            <path d="M3 7 l3 3 l5.5 -6.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                          {check}
                        </li>
                      ))}
                    </ul>
                    <p data-card-in className="mt-3 font-inter text-xs text-stone">
                      <span className="font-bold tracking-[1.2px] text-[#b08a55] uppercase">On it · </span>
                      {step.crew.join(" · ")}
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

export default PrintStory;
