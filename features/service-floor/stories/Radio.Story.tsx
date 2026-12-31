"use client";

import { useRef, type CSSProperties } from "react";
import Image, { type StaticImageData } from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SplitText } from "gsap/SplitText";
import Container from "@/components/ui/Container";
import { Note, PaperWall, Tape } from "@/features/about/components/Paper";
import {
  BodyText,
  Eyebrow,
  SectionHeading,
  type Headline,
} from "@/features/about/components/SectionIntro";
import {
  headerParts,
  revealHeader,
  settleHeader,
} from "@/features/service-floor/animations/header";
import { cn } from "@/lib/utils/cn";
// the six scenes: paper-cut office dioramas generated in Figma for this story (2026-12-17)
import scriptImg from "@/public/images/website/services/radio/story/script.webp";
import voiceImg from "@/public/images/website/services/radio/story/voice.webp";
import recordingImg from "@/public/images/website/services/radio/story/recording.webp";
import soundImg from "@/public/images/website/services/radio/story/sound-design.webp";
import approvalImg from "@/public/images/website/services/radio/story/approval.webp";
import onAirImg from "@/public/images/website/services/radio/story/on-air.webp";
import { FLOOR_H2_TYPE, FLOOR_LEAD_TYPE, TABLET_LONE_CARD } from "../constants/type";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/* ------------------------------------------------------------------ content */

export const radioStory = {
  eyebrow: "Radio ad production",
  headline: {
    before: "From the first script to the ",
    highlight: "final broadcast",
    after: ".",
  } satisfies Headline,
  lead: "A good radio commercial starts with a strong idea. Our radio ad production process brings together creative thinking, professional voices and quality audio production to create advertisements that connect with listeners.",
  steps: [
    {
      number: "01",
      freq: "88.4",
      title: "Concept and scriptwriting",
      time: "Step 1",
      text: "We understand your brand, campaign objective and target audience before developing a radio commercial script. Every line is written to communicate your message clearly and hold the listener's attention.",
    },
    {
      number: "02",
      freq: "91.1",
      title: "Voice selection",
      time: "Step 2",
      text: "The right voice makes a difference. We help you select professional voice-over artists and radio voices that match your brand personality, preferred language and campaign requirements.",
    },
    {
      number: "03",
      freq: "93.5",
      title: "Studio recording",
      time: "Step 3",
      text: "Our production team coordinates professional voice recordings to bring the approved script to life with the right tone, delivery and expression.",
    },
    {
      number: "04",
      freq: "98.3",
      title: "Music and sound design",
      time: "Step 4",
      text: "We add suitable background music, sound effects and audio elements to make your commercial engaging and give it a polished finish.",
    },
    {
      number: "05",
      freq: "102.7",
      title: "Final production and approval",
      time: "Step 5",
      text: "The recorded advertisement goes through editing, mixing and quality checks. We share the final audio with you for approval before the campaign is scheduled.",
    },
    {
      number: "06",
      freq: "104.8",
      title: "Radio media booking",
      time: "On air",
      text: "Once the commercial is approved, we coordinate with the selected radio stations, finalise the campaign schedule and arrange airtime bookings.",
    },
  ],
} as const;

/** Each step's picture and the producer's note stuck beside it. */
const scenes: readonly { img: StaticImageData; alt: string; note: string }[] = [
  {
    img: scriptImg,
    alt: "A copywriter at the 88.4 FM studio desk drafting a radio script beside an on-air microphone",
    note: "Hook them in 3 seconds. Say the brand twice.",
  },
  {
    img: voiceImg,
    alt: "A producer in headphones choosing a warm female voice from three voice artists for the ad",
    note: "Match the voice to the brand, the language to the city.",
  },
  {
    img: recordingImg,
    alt: "A voice artist reading the script at a studio microphone while an engineer records behind the glass",
    note: "Take 4 is the one: warm, clear, right on time.",
  },
  {
    img: soundImg,
    alt: "Two sound designers adding background music and effects to the ad on a mixing desk",
    note: "Music sits under the voice, never over it.",
  },
  {
    img: approvalImg,
    alt: "A client giving a thumbs up as the producer plays the final version of the radio ad",
    note: "Heard it, loved it, signed it off.",
  },
  {
    img: onAirImg,
    alt: "A media planner on the phone booking airtime slots with radio stations on a campaign schedule",
    note: "Morning drive and evening commute: booked.",
  },
];

const { eyebrow, headline, lead, steps } = radioStory;
const LAST = steps.length - 1;
const SCREENS_PER_STEP = 0.85;
/** The held heading: FLOOR_H2_TYPE, a size or two down on short screens (laptops at 100% zoom) so the step's note under the list always fits. */
const HELD_H2_TYPE = `${FLOOR_H2_TYPE} [@media(max-height:760px)]:lg:text-[40px] [@media(max-height:760px)]:max-xl:text-[30px]`;
/** How each print lies on the pile. */
const TILT = [-2.4, 1.8, -1.4, 2.2, -1.8, 1.3];
/** Where each station sits on the tuner strip, in % of its width. */
const stationAt = (i: number) => 7 + (i / LAST) * 86;

/* ------------------------------------------------------------------ section */

/**
 * The production prints: how a radio spot is made, told by scrolling.
 *
 * Desktop (and motion allowed): the section holds still. On the right, a pile
 * of paper-craft prints taped to the wall, one per step: the script being
 * written, the voices cast, the booth, the mixing desk, the client's sign-off
 * and the spot playing across the city. Your scroll drops each new print onto
 * the pile, the older ones slide under, the producer's sticky note changes,
 * and a red needle moves along the paper tuner strip below.
 *
 * Phones, tablets and reduced motion: the six prints one under another, each
 * settling in once as it scrolls up.
 */
function RadioStory() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const mm = gsap.matchMedia();

      /* ---------------- desktop: the pile of prints ---------------- */
      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          const stage = root.querySelector<HTMLElement>("[data-dial-stage]");
          if (!stage) return;
          const q = gsap.utils.selector(stage);
          const prints = q("[data-print]") as HTMLElement[];
          const photos = q("[data-photo]") as HTMLElement[];
          const items = q("[data-station-item]");
          const blurbs = q("[data-blurb]");
          const notes = q("[data-note-text]");

          const header = headerParts(stage);
          const splits: SplitText[] = [];
          const headTrigger = { trigger: root, start: "top 75%", once: true };
          const headTl = gsap.timeline({ scrollTrigger: headTrigger });
          revealHeader(headTl, header, headTrigger, splits);
          headTl.add(() => settleHeader(header, splits));

          let active = 0;
          const setActive = (index: number) => {
            items.forEach((el, i) => {
              el.toggleAttribute("data-active", i === index);
              el.toggleAttribute("data-done", i < index);
            });
            blurbs.forEach((el, i) =>
              el.toggleAttribute("data-active", i === index),
            );
            notes.forEach((el, i) =>
              el.toggleAttribute("data-active", i === index),
            );
          };
          setActive(0);

          // the first print is on the wall; the others wait above, tilted, to be dropped on
          gsap.set(prints, {
            rotation: (i) => TILT[i],
            transformOrigin: "50% 50%",
          });
          gsap.set(prints.slice(1), {
            autoAlpha: 0,
            yPercent: -22,
            xPercent: 6,
            rotation: (i) => TILT[i + 1] + 9,
            scale: 1.04,
          });
          gsap.set(photos, { scale: 1.02, transformOrigin: "50% 60%" });
          gsap.set(q("[data-needle]"), { left: `${stationAt(0)}%` });

          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: root,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.8,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                const index = Math.min(
                  LAST,
                  Math.round(self.progress * (LAST + 0.6)),
                );
                if (index !== active) {
                  active = index;
                  setActive(index);
                }
              },
            },
          });

          // each picture drifts in slowly while it's on top, like a camera moving over the diorama
          photos.forEach((photo, i) =>
            tl.to(photo, { scale: 1.1, duration: 1.1 }, Math.max(0, i - 0.3)),
          );

          for (let i = 1; i <= LAST; i++) {
            const at = i - 0.45;
            // the needle slides to the next station
            tl.to(
              q("[data-needle]"),
              { left: `${stationAt(i)}%`, duration: 0.4, ease: "power2.inOut" },
              at,
            );
            // the print on top is pushed down the pile, the one under it fades away
            tl.to(
              prints[i - 1],
              {
                xPercent: -9,
                yPercent: -1,
                rotation: TILT[i - 1] - 4,
                scale: 0.93,
                duration: 0.35,
                ease: "power2.inOut",
              },
              at + 0.05,
            );
            tl.to(
              photos[i - 1],
              { filter: "brightness(0.82) saturate(0.85)", duration: 0.35 },
              at + 0.05,
            );
            if (i >= 2)
              tl.to(
                prints[i - 2],
                { autoAlpha: 0, xPercent: -14, yPercent: 0, duration: 0.3 },
                at + 0.05,
              );
            // the new print is dropped on and settles
            tl.to(prints[i], { autoAlpha: 1, duration: 0.08 }, at + 0.12);
            tl.to(
              prints[i],
              {
                yPercent: 0,
                xPercent: 0,
                rotation: TILT[i],
                scale: 1,
                duration: 0.38,
                ease: "back.out(1.3)",
              },
              at + 0.12,
            );
          }
          tl.set({}, {}, LAST + 0.6);
        },
      );

      /* ---------------- stacked: each print settles in once ---------------- */
      mm.add(
        "(max-width: 1023.98px) and (prefers-reduced-motion: no-preference)",
        () => {
          const list = root.querySelector<HTMLElement>("[data-stack]");
          if (!list) return;
          const header = headerParts(list);
          const splits: SplitText[] = [];
          const headTrigger = { trigger: list, start: "top 80%", once: true };
          const headTl = gsap.timeline({ scrollTrigger: headTrigger });
          revealHeader(headTl, header, headTrigger, splits);
          headTl.add(() => settleHeader(header, splits));

          gsap.utils
            .toArray<HTMLElement>("[data-stack-step]", list)
            .forEach((step, i) => {
              const card = step.querySelector("[data-stack-card]");
              const copy = step.querySelector("[data-stack-copy]");
              const freq = step.querySelector("[data-stack-freq]");
              gsap.set(copy, { autoAlpha: 0, y: 30 });
              gsap.set(card, { autoAlpha: 0, y: 50, rotation: TILT[i] * 3 });
              gsap.set(freq, { autoAlpha: 0, x: -24 });
              gsap
                .timeline({
                  scrollTrigger: {
                    trigger: step,
                    start: "top 82%",
                    once: true,
                  },
                })
                .to(freq, {
                  autoAlpha: 1,
                  x: 0,
                  duration: 0.45,
                  ease: "power3.out",
                })
                .to(
                  copy,
                  { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out" },
                  0.05,
                )
                .to(
                  card,
                  {
                    autoAlpha: 1,
                    y: 0,
                    rotation: TILT[i] * 0.6,
                    duration: 0.8,
                    ease: "back.out(1.4)",
                  },
                  0.15,
                )
                .set([copy, freq], {
                  clearProps: "transform,opacity,visibility",
                });
            });
        },
      );

      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      id="tuning-dial"
      aria-label="From script to on air"
      className="relative bg-paper-wall lg:motion-safe:h-(--scroll)"
      style={
        {
          "--scroll": `${steps.length * SCREENS_PER_STEP * 100 + 100}svh`,
        } as CSSProperties
      }
    >
      {/* ---------------- desktop: the held pile of prints ---------------- */}
      <div
        data-dial-stage
        className="relative hidden overflow-hidden lg:motion-safe:sticky lg:motion-safe:top-0 lg:motion-safe:flex lg:motion-safe:h-svh lg:motion-safe:items-center"
      >
        <PaperWall tint="blue" />
        <Container className="relative grid grid-cols-[minmax(0,430px)_minmax(0,1fr)] items-center gap-12 pt-[84px] pb-6 xl:flex xl:justify-between xl:gap-16 portrait:grid portrait:grid-cols-1 portrait:gap-12">
          <div className="xl:w-[540px] xl:shrink-0 portrait:w-auto">
            <Eyebrow data-head="label">{eyebrow}</Eyebrow>
            <SectionHeading
              data-head="heading"
              headline={headline} type={HELD_H2_TYPE}
            />

            {/* the station list */}
            <ol className="mt-[clamp(16px,3svh,32px)] space-y-0.5">
              {steps.map((step) => (
                <li
                  key={step.number}
                  data-station-item
                  className="group flex items-center gap-3 py-[clamp(2px,0.6svh,6px)]"
                >
                  <span className="w-[52px] font-inter text-sm font-bold text-stone/60 transition-colors duration-300 group-data-active:text-brand-red group-data-done:text-ink-soft/70">
                    {step.freq}
                  </span>
                  <span className="h-[2px] w-5 rounded-full bg-[#c9b89c] transition-[width,background-color] duration-300 group-data-active:w-10 group-data-active:bg-brand-red" />
                  <span className="text-lg font-bold text-ink-soft/45 transition-colors duration-300 group-data-active:text-ink-warm group-data-done:text-ink-soft/70">
                    {step.title}
                  </span>
                </li>
              ))}
            </ol>

            {/* the current step's note */}
            <div
              className="relative mt-[clamp(10px,2.6svh,28px)] grid"
              aria-live="polite"
            >
              {steps.map((step) => (
                <div
                  key={step.number}
                  data-blurb
                  className="col-start-1 row-start-1 translate-y-3 opacity-0 transition-[opacity,translate] duration-500 data-active:translate-y-0 data-active:opacity-100"
                >
                  <p className="font-inter text-xs font-bold tracking-[1.3px] text-brand-red uppercase">
                    {step.freq} FM · {step.time}
                  </p>
                  <h3 className="mt-1 text-2xl font-bold text-ink-warm">
                    {step.title}
                  </h3>
                  <BodyText type="text-[15.5px] leading-6 [@media(min-height:800px)]:text-[17px] [@media(min-height:800px)]:leading-7" className="mt-1.5">
                    {step.text}
                  </BodyText>
                </div>
              ))}
            </div>
          </div>

          {/* the prints, the producer's note and the tuner strip; sized to the screen's height */}
          <div className="relative mx-auto w-full xl:mx-0 max-w-[min(620px,calc((100svh_-_250px)*1.32))] portrait:mx-auto portrait:max-w-[min(calc(100%_-_48px),calc((100svh_-_850px)*1.15))]">
            <div className="relative aspect-[3/2.37]">
              {steps.map((step, i) => (
                <Print
                  key={step.number}
                  index={i}
                  className="absolute inset-0"
                  data-print=""
                />
              ))}
            </div>

            {/* the producer's sticky note, its words change with the step */}
            <div className="absolute -right-6 -bottom-4 z-20 w-[224px] xl:-right-3">
              <Note data-sticky color="yellow" rotate={2} className="px-4 pt-5 pb-4">
                <Tape
                  width={64}
                  rotate={-4}
                  className="-top-2.5 left-[calc(50%-32px)]"
                />
                <p className="font-inter text-[10.5px] font-bold tracking-[1.2px] text-terracotta-deep uppercase">
                  Producer&apos;s note
                </p>
                <div className="mt-1.5 grid">
                  {scenes.map((scene, i) => (
                    <p
                      key={i}
                      data-note-text
                      className="col-start-1 row-start-1 translate-y-1 text-[15px] leading-[21px] font-semibold antialiased text-ink-warm opacity-0 transition-[opacity,translate] duration-500 data-active:translate-y-0 data-active:opacity-100"
                    >
                      {scene.note}
                    </p>
                  ))}
                </div>
              </Note>
            </div>

            <TunerStrip />
          </div>
        </Container>
      </div>

      {/* ---------------- phones, tablets and reduced motion: one print under another ---------------- */}
      <div
        data-stack
        className="relative overflow-hidden lg:motion-safe:hidden"
      >
        <PaperWall tint="blue" />
        <Container className="relative pt-20 pb-24">
          <Eyebrow data-head="label">{eyebrow}</Eyebrow>
          <SectionHeading data-head="heading" headline={headline} type={FLOOR_H2_TYPE} />
          <BodyText data-head="lead" type={FLOOR_LEAD_TYPE} className="mt-5 max-w-[640px]">
            {lead}
          </BodyText>

          <ol className="mt-14 grid grid-cols-1 gap-16 md:grid-cols-2 md:gap-x-10">
            {steps.map((step, i) => (
              <li key={step.number} data-stack-step className={TABLET_LONE_CARD}>
                {/* a strip of paper tuning scale with this station marked */}
                <div
                  data-stack-freq
                  aria-hidden="true"
                  className="mb-4 flex h-8 items-center gap-2 rounded-[4px] bg-index-card pr-2.5 pl-3 drop-shadow-tag"
                >
                  <div className="relative h-full flex-1">
                    <div className="absolute inset-x-0 top-1.5 h-3 bg-[repeating-linear-gradient(90deg,rgb(42_35_29/0.35)_0_1px,transparent_1px_8px)]" />
                    <span
                      className="absolute top-0 bottom-0 w-[3px] bg-brand-red"
                      style={{ left: `${stationAt(i)}%` }}
                    />
                  </div>
                  <span className="w-[58px] shrink-0 text-right font-inter text-[11px] font-bold whitespace-nowrap text-ink-warm tabular-nums">
                    {step.freq} FM
                  </span>
                </div>
                <div data-stack-copy>
                  <div className="flex items-baseline gap-3">
                    <span className="font-inter text-sm font-bold text-brand-red">
                      {step.number}
                    </span>
                    <h3 className="text-2xl font-bold text-ink-warm">
                      {step.title}
                    </h3>
                    <span className="ml-auto shrink-0 font-inter text-[11px] font-bold tracking-[1px] text-stone uppercase">
                      {step.time}
                    </span>
                  </div>
                  <BodyText className="mt-2">{step.text}</BodyText>
                </div>
                <Print
                  index={i}
                  className="mt-7"
                  data-stack-card=""
                  style={{ rotate: `${TILT[i] * 0.6}deg` }}
                />
              </li>
            ))}
          </ol>
        </Container>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ the pieces */

/** One print: the scene on white photo paper with a caption strip, taped at the top corners. */
function Print({
  index,
  className,
  style,
  ...data
}: { index: number; className?: string; style?: CSSProperties } & {
  [key: `data-${string}`]: string;
}) {
  const step = steps[index];
  const scene = scenes[index];
  return (
    <figure
      {...data}
      className={cn(
        "rounded-[3px] bg-notepaper p-[2.6%] pb-0 drop-shadow-note",
        className,
      )}
      style={style}
    >
      <Tape width={86} rotate={-38} className="-top-1 -left-5" />
      <Tape width={86} rotate={38} className="-top-1 -right-5" />
      <div className="relative aspect-[1508/1043] overflow-hidden rounded-[2px] bg-[#e9dcc4]">
        <div data-photo className="absolute inset-0">
          <Image
            src={scene.img}
            alt={scene.alt} title={scene.alt}
            fill
            sizes="(min-width: 1024px) 620px, (min-width: 768px) 46vw, 92vw"
            placeholder="blur"
            className="object-cover"
          />
        </div>
      </div>
      <figcaption className="flex items-center gap-3 py-[3.2%]">
        <span className="w-[78px] shrink-0 rounded-full bg-brand-red py-1 text-center font-inter text-[11px] font-bold tracking-[0.8px] whitespace-nowrap text-white tabular-nums">
          {step.freq} FM
        </span>
        <span className="min-w-0 text-[15px] leading-tight text-balance sm:text-[17px] font-bold text-ink-warm">
          {step.title}
        </span>
        <span className="ml-auto shrink-0 font-inter text-[11px] font-bold tracking-[1px] text-stone uppercase">
          {step.number} / 06
        </span>
      </figcaption>
    </figure>
  );
}

/** The tuner, cut from card: an inked scale with the six stations and a red needle your scroll moves. */
function TunerStrip() {
  return (
    <div
      aria-hidden="true"
      className="relative mt-9 mr-[210px] h-14 rounded-[4px] bg-index-card px-4 drop-shadow-note xl:mr-[232px]"
    >
      <Tape width={54} rotate={-6} className="-top-2.5 left-6" />
      <div className="absolute inset-x-4 top-3 h-3 bg-[repeating-linear-gradient(90deg,rgb(42_35_29/0.3)_0_1px,transparent_1px_7px)]" />
      <div className="absolute inset-x-4 top-3 h-5 bg-[repeating-linear-gradient(90deg,rgb(42_35_29/0.55)_0_1.5px,transparent_1.5px_35px)]" />
      <div className="absolute inset-x-4 top-0 bottom-0">
        {steps.map((step, i) => (
          <span
            key={step.number}
            className="absolute bottom-2 -translate-x-1/2 font-inter text-[10.5px] font-bold text-ink-warm/70"
            style={{ left: `${stationAt(i)}%` }}
          >
            {step.freq}
          </span>
        ))}
        <span
          data-needle
          className="absolute top-1.5 h-[30px] w-[3px] -translate-x-1/2 rounded-full bg-brand-red"
          style={{ left: `${stationAt(0)}%` }}
        >
          <span className="absolute -top-1.5 left-1/2 size-3 -translate-x-1/2 rounded-full bg-brand-red shadow-[0_2px_3px_rgb(61_41_20/0.3)]" />
        </span>
      </div>
    </div>
  );
}

export default RadioStory;
