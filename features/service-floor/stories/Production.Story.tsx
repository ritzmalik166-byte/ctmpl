"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Container from "@/components/ui/Container";
import { Note, PaperWall, Pin, Tape } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, SectionHeading } from "@/features/about/components/SectionIntro";
import PaperGrain from "@/features/web-design/components/PaperGrain";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { cn } from "@/lib/utils/cn";
import { headerParts, revealHeader, settleHeader } from "../animations/header";
import { headline } from "../constants/paper";
import { hideFx, playFx } from "./fx";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/* ---------------- content ---------------- */

type StageKey = "storyboard" | "pre" | "shoot" | "edit" | "grade" | "premiere";

export const productionStory = {
  eyebrow: "From storyboard to screen",
  headline: headline("How a film gets [made] on floor 03."),
  lead: "Every ad film, commercial and corporate video runs down the same timeline. Scroll the playhead along it and watch the cut come together.",
  stages: [
    {
      key: "storyboard",
      number: "01",
      title: "Storyboard",
      when: "Week 1",
      text: "The idea is drawn shot by shot: who's in frame, where the camera sits, what the viewer feels. You sign off the board before a single light is hired.",
    },
    {
      key: "pre",
      number: "02",
      title: "Pre-production",
      when: "Week 2",
      text: "Crew booked, locations scouted, props and wardrobe sourced, and a call sheet that tells every person where to be and when.",
    },
    {
      key: "shoot",
      number: "03",
      title: "The shoot",
      when: "Days 1–3",
      text: "Lights, camera, clapper. We shoot every scene on the board, plus the extra takes that save an edit later.",
    },
    {
      key: "edit",
      number: "04",
      title: "The edit",
      when: "Week 3",
      text: "Hours of footage become thirty tight seconds. Cuts, pace and story, reviewed with you on a private link.",
    },
    {
      key: "grade",
      number: "05",
      title: "Colour & sound",
      when: "Week 4",
      text: "A colour grade that matches your brand, a mix that sounds right on a phone speaker and in a cinema, and the music licensed properly.",
    },
    {
      key: "premiere",
      number: "06",
      title: "Premiere",
      when: "Launch day",
      text: "Delivered in every size each channel needs: TV, YouTube, reels and the big screen. Curtain up.",
    },
  ] satisfies { key: StageKey; number: string; title: string; when: string; text: string }[],
};

const { stages } = productionStory;
const N = stages.length;
/** Scroll per stage on desktop, in screen heights. */
const SCREENS_PER_STAGE = 0.85;
/** The finished film's length, for the timecode (seconds). */
const FILM_SECONDS = 150;

/** Clip colours per track. */
const TRACKS = [
  { name: "V2", label: "Titles", color: "#f7cfc0" },
  { name: "V1", label: "Picture", color: "#cfdff0" },
  { name: "A1", label: "Sound", color: "#cfe3c6" },
] as const;
/** Which tracks each stage drops a clip on (V1 always), and how much of its slot it fills. */
const CLIPS: Record<StageKey, { track: 0 | 1 | 2; from: number; to: number }[]> = {
  storyboard: [{ track: 1, from: 0.05, to: 0.95 }],
  pre: [
    { track: 1, from: 0.05, to: 0.7 },
    { track: 2, from: 0.3, to: 0.95 },
  ],
  shoot: [
    { track: 1, from: 0.05, to: 0.95 },
    { track: 2, from: 0.05, to: 0.6 },
  ],
  edit: [
    { track: 1, from: 0.05, to: 0.45 },
    { track: 1, from: 0.5, to: 0.95 },
    { track: 0, from: 0.2, to: 0.8 },
  ],
  grade: [
    { track: 1, from: 0.05, to: 0.95 },
    { track: 2, from: 0.05, to: 0.95 },
  ],
  premiere: [
    { track: 0, from: 0.05, to: 0.6 },
    { track: 1, from: 0.05, to: 0.95 },
    { track: 2, from: 0.05, to: 0.95 },
  ],
};

/** Each shot's paper colour (the wrapper's fill matches the drawing, so no light seam shows at the viewer's corners). */
const SCENE_BG: Record<StageKey, string> = {
  storyboard: "#fffaf0",
  pre: "#efe6d6",
  shoot: "#2f2a26",
  edit: "#efe6d6",
  grade: "#2f2a26",
  premiere: "#2a231c",
};

const timecode = (progress: number) => {
  const total = progress * FILM_SECONDS;
  const m = Math.floor(total / 60);
  const s = Math.floor(total % 60);
  const f = Math.floor((total % 1) * 25);
  return `00:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}:${String(f).padStart(2, "0")}`;
};

/**
 * Production · "From storyboard to screen", told on an editing timeline.
 *
 * Desktop: the section holds still while you scroll through it. Above, a
 * paper viewer shows the stage you're on; below, a three-track timeline
 * (titles, picture, sound) whose red playhead you push along by scrolling.
 * As it reaches each stage, that stage's clips snap onto the tracks, the
 * viewer cuts to it and its moment plays: storyboard sketches drawn in, the
 * call sheet filled out, the clapper snapping shut, the cut, the colour
 * wheels and levels, and the curtains opening on the premiere. The steps
 * list and its note follow along; the timecode runs with the playhead.
 * Phones, tablets and reduced motion: the stages one under another, each with
 * its viewer and its slot on a mini timeline, played as it scrolls into view
 * (reduced motion: simply shown).
 */
function ProductionStory() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const mm = gsap.matchMedia();

      /* ---------------- desktop: the held editing suite ---------------- */
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const desk = root.querySelector<HTMLElement>("[data-suite]");
        if (!desk) return;
        const q = gsap.utils.selector(desk);
        const scenes = q("[data-scene]") as HTMLElement[];
        const items = q("[data-step]") as HTMLElement[];
        const blurbs = q("[data-blurb]") as HTMLElement[];
        const clips = q("[data-clip]") as HTMLElement[];
        const head = q("[data-playhead]")[0] as HTMLElement;
        const code = q("[data-timecode]")[0] as HTMLElement;
        const edge = q("[data-wipe-edge]")[0] as HTMLElement | undefined;
        const drift = q("[data-drift]") as HTMLElement[];
        const clapArm = desk.querySelector<SVGGElement>("[data-clap]");

        const setActive = (index: number) => {
          items.forEach((item, i) => {
            item.toggleAttribute("data-active", i === index);
            item.toggleAttribute("data-done", i < index);
          });
        };
        setActive(0);
        let active = 0;

        // later shots sit above earlier ones in the viewer and are wiped on over them, like a paper slide
        scenes.forEach((scene) => hideFx(scene));
        gsap.set(scenes.slice(1), { clipPath: "inset(0% 0% 0% 100%)" });
        gsap.set(blurbs.slice(1), { autoAlpha: 0, y: 16 });
        gsap.set(clips, { scaleX: 0, autoAlpha: 0, transformOrigin: "0% 50%" });
        if (edge) gsap.set(edge, { autoAlpha: 0, xPercent: 100 });
        if (clapArm) gsap.set(clapArm, { rotation: -28, svgOrigin: "122 170" });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.9,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              code.textContent = timecode(self.progress);
              const index = Math.min(N - 1, Math.floor(self.progress * N * 0.999 + 0.1));
              if (index !== active) {
                active = index;
                setActive(index);
              }
            },
          },
        });

        // the playhead travels the whole timeline
        tl.fromTo(head, { xPercent: 0 }, { xPercent: 100, duration: N }, 0);

        /** How long a change of shot takes, in stages (the rest of each stage is a hold). */
        const WIPE = 0.34;
        const wipe = { duration: WIPE, ease: "power2.inOut", immediateRender: false } as const;

        stages.forEach((stage, i) => {
          const at = i === 0 ? 0 : i - 0.22;
          if (i > 0) {
            // the change of shot: the new one slides across from the right, its paper edge casting a soft
            // shadow; the old one eases back a little under it, so the frame is never empty or doubled
            tl.fromTo(scenes[i], { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", ...wipe }, at);
            tl.fromTo(scenes[i - 1], { xPercent: 0, autoAlpha: 1 }, { xPercent: -7, autoAlpha: 0.55, ...wipe }, at);
            tl.set(scenes[i - 1], { autoAlpha: 0 }, at + WIPE);
            if (edge) {
              tl.set(edge, { autoAlpha: 1 }, at);
              tl.fromTo(edge, { xPercent: 100 }, { xPercent: 0, ...wipe }, at);
              tl.set(edge, { autoAlpha: 0 }, at + WIPE);
            }
            // the note changes over the same moment
            // (one after the other, never both at once, so the two texts don't show through each other)
            tl.fromTo(blurbs[i - 1], { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -12, duration: 0.12, ease: "power2.in", immediateRender: false }, at);
            tl.fromTo(blurbs[i], { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.2, ease: "power3.out", immediateRender: false }, at + 0.12);
          }
          // a slow push-in while the shot is held
          if (drift[i]) tl.fromTo(drift[i], { scale: 1 }, { scale: 1.035, duration: i === N - 1 ? 1.22 : 1.22 + WIPE, immediateRender: false }, at);
          // this stage's clips slide onto the tracks as the playhead reaches them
          const own = clips.filter((c) => c.dataset.stage === stage.key);
          tl.to(own, { scaleX: 1, autoAlpha: 1, duration: 0.26, ease: "power3.out", stagger: 0.08 }, i + 0.02);
          // the shot's pieces settle in while it's still arriving, so it is never shown bare
          playFx(tl, scenes[i], i === 0 ? 0.04 : at + WIPE * 0.45, 0.5);
        });
        // the shoot: the clapper snaps shut
        // (the pivot is given on both ends: a refresh re-reads the arm's start, and without it GSAP guesses a new pivot)
        if (clapArm) tl.fromTo(clapArm, { rotation: -28, svgOrigin: "122 170" }, { rotation: 0, svgOrigin: "122 170", duration: 0.1, ease: "power4.in", immediateRender: false }, 2.55);
        tl.set({}, {}, N);

        return () => setActive(-1);
      });

      /* ---------------- phones, tablets: each stage plays as it arrives ---------------- */
      mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", (self) => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-stage-card]", root);
        cards.forEach((card) => {
          hideFx(card);
          gsap.set(card.querySelectorAll("[data-card-in]"), { autoAlpha: 0, y: 30 });
          gsap.set(card.querySelectorAll("[data-mini-clip]"), { scaleX: 0, transformOrigin: "0% 50%" });
        });
        // recorded in this media query's own context (calling the outer contextSafe from inside matchMedia loops GSAP's contexts)
        const stop = afterIntro(() =>
          self.add(() => {
            cards.forEach((card) => {
              const tl = gsap.timeline({ scrollTrigger: { trigger: card, start: "top 80%", once: true } });
              tl.to(card.querySelectorAll("[data-card-in]"), { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.1 }, 0);
              tl.to(card.querySelectorAll("[data-mini-clip]"), { scaleX: 1, duration: 0.5, ease: "back.out(1.6)" }, 0.3);
              const arm = card.querySelector("[data-clap]");
              if (arm) tl.fromTo(arm, { rotation: -28, svgOrigin: "122 170" }, { rotation: 0, duration: 0.2, ease: "power4.in" }, 1.1);
              playFx(tl, card, 0.4, 1.4);
            });
          }),
        );
        return () => stop();
      });

      /* ---------------- the header, on every size ---------------- */
      mm.add("(prefers-reduced-motion: no-preference)", (self) => {
        const heads = gsap.utils.toArray<HTMLElement>("[data-head-group]", root).filter((h) => h.getClientRects().length);
        const stops: (() => void)[] = [];
        heads.forEach((group) => {
          const parts = headerParts(group);
          gsap.set([parts.label, parts.heading, parts.lead].filter(Boolean), { autoAlpha: 0 });
          const run = () =>
            self.add(() => {
              const splits: SplitText[] = [];
              const trigger = { trigger: group, start: "top 80%", once: true };
              const tl = gsap.timeline({ scrollTrigger: trigger });
              revealHeader(tl, parts, trigger, splits);
              tl.add(() => settleHeader(parts, splits));
            });
          document.fonts.ready.then(() => {
            if (ref.current) stops.push(afterIntro(run));
          });
        });
        return () => stops.forEach((stop) => stop());
      });

      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      id="production-story"
      className="relative bg-paper-wall lg:h-(--scroll)"
      style={{ "--scroll": `${N * SCREENS_PER_STAGE * 100 + 100}svh` } as CSSProperties}
    >
      {/* desktop: the held editing suite */}
      <div data-suite className="relative hidden overflow-hidden lg:sticky lg:top-0 lg:flex lg:h-svh lg:items-center">
        <PaperWall tint="blush" />
        <Container className="relative grid grid-cols-[minmax(0,370px)_minmax(0,1fr)] items-center gap-12 pt-[84px] pb-6 xl:gap-16">
          <div>
            <div data-head-group>
              <Eyebrow data-head="label">{productionStory.eyebrow}</Eyebrow>
              <SectionHeading titleCase data-head="heading" headline={productionStory.headline} className="xl:text-[42px] xl:leading-[48px]" />
            </div>

            <ol className="mt-6 space-y-0.5 [@media(min-height:820px)]:mt-8">
              {stages.map((stage) => (
                <li key={stage.key} data-step className="group flex items-center gap-3 py-1 [@media(min-height:820px)]:py-1.5">
                  <span className="flex h-7 w-11 shrink-0 items-center justify-center rounded-[4px] border-2 border-[#c9b89c] font-inter text-xs font-bold text-stone transition-all duration-300 group-data-active:border-brand-red group-data-active:bg-brand-red group-data-active:text-white group-data-done:border-ink-warm/40 group-data-done:text-ink-warm">
                    {stage.number}
                  </span>
                  <span className="text-lg font-bold text-ink-soft/40 transition-colors duration-300 group-data-active:text-ink-warm group-data-done:text-ink-soft/70">
                    {stage.title}
                  </span>
                  <span className="ml-auto font-inter text-[10.5px] font-bold tracking-[1px] text-stone/55 uppercase transition-colors group-data-active:text-brand-red">
                    {stage.when}
                  </span>
                </li>
              ))}
            </ol>

            <div className="relative mt-6 h-[132px]">
              {stages.map((stage) => (
                <div key={stage.key} data-blurb className="absolute inset-x-0 top-0">
                  <Note color="yellow" rotate={-1} className="px-5 pt-4 pb-5">
                    <BodyText className="text-[15px] leading-[23px] text-ink-warm sm:text-[15px] sm:leading-[23px]">{stage.text}</BodyText>
                  </Note>
                  <Pin color="red" className="-top-[6px] left-[calc(50%-7px)]" />
                </div>
              ))}
            </div>
          </div>

          {/* the editing suite */}
          <div className="relative mx-auto w-full max-w-[min(780px,calc((100svh_-_280px)*1.6))]">
            <div aria-hidden="true" className="absolute inset-0 translate-x-3 translate-y-3.5 rounded-[20px] bg-[#d6c8ae]" />
            <div className="relative rounded-[20px] bg-[#2a231c] p-3.5 shadow-[0_18px_36px_rgb(61_41_20/0.3)]">
              {/* the viewer */}
              <div className="mb-2 flex items-center justify-between px-1 font-inter text-[11px] font-bold tracking-[1.2px] text-[#d8b98a] uppercase">
                <span className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-brand-red" /> Program · CTM_floor03_final
                </span>
                <span data-timecode className="text-[#ffcf7a] tabular-nums">
                  00:00:00:00
                </span>
              </div>
              <Viewer>
                {stages.map((stage) => (
                  <div key={stage.key} data-scene className="absolute inset-0 overflow-hidden will-change-[clip-path,transform]" style={{ backgroundColor: SCENE_BG[stage.key] }}>
                    <div data-drift className="absolute inset-0">
                      <Scene id={stage.key} />
                    </div>
                  </div>
                ))}
                {/* the leading edge of the incoming shot: a paper edge with a soft shadow, moved with the wipe */}
                <div data-wipe-edge aria-hidden="true" className="pointer-events-none invisible absolute inset-0 z-10">
                  <span className="absolute inset-y-0 left-0 w-10 -translate-x-full bg-linear-to-l from-[rgb(42_35_28/0.22)] to-transparent" />
                  <span className="absolute inset-y-0 left-0 w-[3px] bg-[#fffaf1] shadow-[0_0_6px_rgb(42_35_28/0.25)]" />
                </div>
              </Viewer>

              {/* the timeline */}
              <div aria-hidden="true" className="mt-3 rounded-lg bg-[#3a3128] p-2.5">
                <div className="flex">
                  <div className="w-16 shrink-0" />
                  <div className="grid flex-1 grid-cols-6 font-inter text-[9px] font-bold tracking-[1px] text-[#d8b98a]/70 uppercase">
                    {stages.map((stage) => (
                      <span key={stage.key} className="truncate border-l border-[#d8b98a]/25 pl-1">
                        {stage.number} {stage.title}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="relative mt-1.5 space-y-1.5">
                  {TRACKS.map((track, t) => (
                    <div key={track.name} className="flex items-center">
                      <span className="w-16 shrink-0 font-inter text-[10px] font-bold text-[#d8b98a]">
                        {track.name} <span className="text-[#d8b98a]/55">{track.label}</span>
                      </span>
                      <div className="relative h-6 flex-1 rounded-[3px] bg-[#2a231c]">
                        {stages.flatMap((stage, i) =>
                          CLIPS[stage.key]
                            .filter((c) => c.track === t)
                            .map((c, k) => (
                              <span
                                key={`${stage.key}-${k}`}
                                data-clip
                                data-stage={stage.key}
                                className="absolute inset-y-0.5 rounded-[3px] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.12)]"
                                style={{
                                  left: `${((i + c.from) / N) * 100}%`,
                                  width: `${((c.to - c.from) / N) * 100}%`,
                                  backgroundColor: track.color,
                                  backgroundImage:
                                    t === 1
                                      ? "repeating-linear-gradient(90deg, transparent 0 9px, rgb(42 35 29 / 0.18) 9px 11px)"
                                      : t === 2
                                        ? "repeating-linear-gradient(90deg, rgb(62 128 95 / 0.35) 0 2px, transparent 2px 5px)"
                                        : undefined,
                                }}
                              />
                            )),
                        )}
                      </div>
                    </div>
                  ))}
                  {/* the playhead, pushed along by scrolling */}
                  <div className="pointer-events-none absolute inset-y-[-6px] right-0 left-16">
                    <div data-playhead className="absolute inset-0">
                      <span className="absolute inset-y-0 left-0 w-0.5 -translate-x-1/2 bg-brand-red shadow-[0_0_6px_rgb(229_57_38/0.7)]" />
                      <span className="absolute -top-1.5 left-0 size-3 -translate-x-1/2 rotate-45 rounded-[2px] bg-brand-red" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <Tape width={84} rotate={-2.5} className="-top-2 left-[12%] z-10" />
            <Tape width={84} rotate={3} className="-top-2 right-[12%] z-10" />
          </div>
        </Container>
      </div>

      {/* phones and tablets (and reduced motion): the stages one under another */}
      <div className="relative overflow-hidden lg:hidden">
        <PaperWall tint="blush" />
        <Container className="relative pt-20 pb-24">
          <div data-head-group>
            <Eyebrow data-head="label">{productionStory.eyebrow}</Eyebrow>
            <SectionHeading titleCase data-head="heading" headline={productionStory.headline} />
            <BodyText data-head="lead" className="mt-5 max-w-[620px]">
              {productionStory.lead}
            </BodyText>
          </div>

          <ol className="mt-14 space-y-16">
            {stages.map((stage, i) => (
              <li key={stage.key} data-stage-card>
                <div data-card-in className="flex items-baseline gap-3">
                  <span className="font-inter text-sm font-bold text-brand-red">{stage.number}</span>
                  <h3 className="text-2xl font-bold text-ink-warm">{stage.title}</h3>
                  <span className="ml-auto font-inter text-[11px] font-bold tracking-[1px] text-stone uppercase">{stage.when}</span>
                </div>
                <BodyText className="mt-2">
                  <span data-card-in className="block">
                    {stage.text}
                  </span>
                </BodyText>
                <div data-card-in className="mt-6 rounded-2xl bg-[#2a231c] p-2.5 shadow-[0_12px_26px_rgb(61_41_20/0.25)]">
                  <Viewer>
                    <Scene id={stage.key} />
                  </Viewer>
                  {/* its slot on the timeline */}
                  <div aria-hidden="true" className="mt-2.5 grid grid-cols-6 gap-1 rounded-md bg-[#3a3128] p-1.5">
                    {stages.map((s, k) => (
                      <span key={s.key} className="relative h-3 overflow-hidden rounded-[2px] bg-[#2a231c]">
                        {k <= i && <span data-mini-clip={k === i ? "" : undefined} className={cn("absolute inset-0", k === i ? "bg-brand-red" : "bg-[#cfdff0]/60")} />}
                      </span>
                    ))}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </Container>
      </div>
    </section>
  );
}

/** The viewer: a 16 : 9 paper screen with its grain. */
function Viewer({ children }: { children: ReactNode }) {
  return (
    <div className="relative aspect-video overflow-hidden rounded-[10px] bg-[#2a231c]">
      {children}
      <PaperGrain className="z-10 opacity-25" />
    </div>
  );
}

const ink = "#30435c";
const sketch = { fill: "none", stroke: ink, strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round", pathLength: 1, strokeDasharray: "1" } as const;

/** What the viewer shows at each stage, drawn on a 640 × 360 stage. */
function Scene({ id }: { id: StageKey }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
      {id === "storyboard" && (
        <g>
          <rect width="640" height="360" fill="#fffaf0" />
          {[0, 1, 2].map((c) =>
            [0, 1].map((r) => <rect key={`${c}-${r}`} x={40 + c * 195} y={34 + r * 160} width="170" height="120" rx="4" fill="#fff" stroke="#c9b89c" strokeWidth="2" />),
          )}
          {/* the sketches */}
          <path data-fx="draw" {...sketch} d="M70 130 L110 90 L150 130 M95 130 V112 H125 V130 M75 60 a10 10 0 1 0 0.1 0" />
          <path data-fx="draw" {...sketch} d="M285 70 a12 12 0 1 0 0.1 0 M297 82 V115 M297 92 L280 104 M297 92 L318 100 M297 115 L284 138 M297 115 L310 138" />
          <path data-fx="draw" {...sketch} d="M455 120 H585 M470 120 V100 H530 L550 82 H570 V120 M482 128 a8 8 0 1 0 0.1 0 M560 128 a8 8 0 1 0 0.1 0" />
          <path data-fx="draw" {...sketch} d="M70 290 C100 230, 150 230, 180 280 M160 250 L182 282 L150 284" />
          <path data-fx="draw" {...sketch} d="M262 300 H350 M276 300 V250 H336 V300 M286 262 H326 M286 274 H326 M286 286 H316" />
          <path data-fx="draw" {...sketch} stroke="#c75f3c" d="M470 225 L560 225 L560 285 L470 285 Z M505 240 L535 255 L505 270 Z" />
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <text key={k} x={48 + (k % 3) * 195} y={k < 3 ? 172 : 332} fontSize="12" style={{ fontFamily: "var(--font-inter)" }} fontWeight="700" fill="#c2603e">
              SHOT {k + 1}
            </text>
          ))}
        </g>
      )}

      {id === "pre" && (
        <g>
          <rect width="640" height="360" fill="#efe6d6" />
          {/* the clipboard and its call sheet */}
          <rect x="60" y="30" width="250" height="310" rx="12" fill="#b98a5c" />
          <rect x="78" y="58" width="214" height="268" rx="3" fill="#fffdf7" />
          <rect x="140" y="20" width="90" height="28" rx="8" fill="#c9a472" />
          <text x="96" y="90" fontSize="16" style={{ fontFamily: "var(--font-inter)" }} fontWeight="700" fill="#c2603e">
            CALL SHEET · DAY 1
          </text>
          {[0, 1, 2, 3, 4, 5, 6].map((k) => (
            <path key={k} data-fx="draw" {...sketch} strokeWidth={4} stroke={k % 3 === 0 ? "#2a231d" : "#9a8f84"} d={`M96 ${116 + k * 28} H${k % 2 ? 250 : 272}`} />
          ))}
          {/* the location map */}
          <rect x="350" y="40" width="240" height="170" rx="10" fill="#cfe3c6" stroke="#9ab98f" strokeWidth="2" />
          <path d="M350 130 C420 100, 470 160, 590 120" stroke="#fffaf0" strokeWidth="10" fill="none" />
          <path d="M440 40 V210" stroke="#fffaf0" strokeWidth="7" />
          <g data-fx="pop">
            <path d="M505 72 c-16 0 -26 12 -26 26 c0 20 26 44 26 44 s26 -24 26 -44 c0 -14 -10 -26 -26 -26 z" fill="#e53926" />
            <circle cx="505" cy="98" r="9" fill="#fffaf0" />
          </g>
          {/* the crew */}
          {["DOP", "GAFFER", "SOUND", "MAKEUP"].map((role, k) => (
            <g key={role} data-fx="pop">
              <circle cx={380 + k * 62} cy="268" r="24" fill={["#fbe7a1", "#f7cfc0", "#cfdff0", "#e6d6ef"][k]} stroke="#2a231d" strokeWidth="2" />
              <circle cx={380 + k * 62} cy="262" r="8" fill="#2a231d" />
              <path d={`M${366 + k * 62} 284 q14 -14 28 0`} fill="#2a231d" />
              <text x={380 + k * 62} y="312" fontSize="10" style={{ fontFamily: "var(--font-inter)" }} fontWeight="700" textAnchor="middle" fill="#2a231d">
                {role}
              </text>
            </g>
          ))}
        </g>
      )}

      {id === "shoot" && (
        <g>
          <rect width="640" height="360" fill="#2f2a26" />
          <path d="M470 0 L380 360 H640 V0 Z" fill="#fbe7a1" opacity="0.18" />
          {/* the clapper */}
          <g>
            <rect x="120" y="170" width="190" height="120" rx="6" fill="#2a231d" stroke="#fffaf0" strokeWidth="3" />
            <text x="136" y="210" fontSize="15" style={{ fontFamily: "var(--font-inter)" }} fontWeight="700" fill="#fffaf0">
              SCENE 03
            </text>
            <text x="136" y="236" fontSize="15" style={{ fontFamily: "var(--font-inter)" }} fontWeight="700" fill="#fffaf0">
              TAKE 1
            </text>
            <text x="136" y="270" fontSize="12" style={{ fontFamily: "var(--font-inter)" }} fill="#d8b98a">
              CTM · FLOOR 03
            </text>
            <g data-clap>
              <rect x="120" y="148" width="190" height="22" fill="#fffaf0" />
              {[0, 1, 2, 3, 4].map((k) => (
                <path key={k} d={`M${128 + k * 38} 148 l18 0 l-12 22 l-18 0 z`} fill="#2a231d" />
              ))}
            </g>
          </g>
          {/* the camera */}
          <g data-fx="rise">
            <rect x="390" y="150" width="150" height="90" rx="10" fill="#30435c" />
            <circle cx="420" cy="132" r="26" fill="#3a3128" stroke="#c9a472" strokeWidth="4" />
            <circle cx="486" cy="132" r="26" fill="#3a3128" stroke="#c9a472" strokeWidth="4" />
            <rect x="350" y="172" width="44" height="46" rx="6" fill="#2a231d" />
            <circle cx="350" cy="195" r="18" fill="#7a9bb8" stroke="#2a231d" strokeWidth="5" />
            <path d="M465 240 L430 330 M465 240 L500 330 M465 240 V330" stroke="#c9a472" strokeWidth="5" />
          </g>
          <circle data-fx="pop" cx="525" cy="166" r="7" fill="#e53926" />
          <text data-fx="pop" x="560" y="40" fontSize="16" style={{ fontFamily: "var(--font-inter)" }} fontWeight="700" fill="#e53926">
            ● REC
          </text>
          {/* frame guides */}
          <path d="M28 28 h40 M28 28 v40 M612 28 h-40 M612 28 v40 M28 332 h40 M28 332 v-40 M612 332 h-40 M612 332 v-40" stroke="#fffaf0" strokeWidth="3" opacity="0.6" />
        </g>
      )}

      {id === "edit" && (
        <g>
          <rect width="640" height="360" fill="#efe6d6" />
          {/* the film strip, frames dropped in */}
          <rect x="20" y="96" width="600" height="150" fill="#2a231c" />
          {Array.from({ length: 24 }, (_, k) => (
            <rect key={k} x={28 + k * 25} y="104" width="14" height="10" rx="2" fill="#efe6d6" />
          ))}
          {Array.from({ length: 24 }, (_, k) => (
            <rect key={`b${k}`} x={28 + k * 25} y="228" width="14" height="10" rx="2" fill="#efe6d6" />
          ))}
          {[0, 1, 2, 3, 4].map((k) => (
            <g key={k} data-fx="rise">
              <rect x={36 + k * 118} y="122" width="102" height="98" rx="3" fill={["#cfdff0", "#f7cfc0", "#fbe7a1", "#cfe3c6", "#e6d6ef"][k]} />
              <circle cx={87 + k * 118} cy="160" r="14" fill="#fffaf0" opacity="0.8" />
              <path d={`M${50 + k * 118} 210 l25 -24 l18 14 l22 -20 l24 30 z`} fill="#30435c" opacity="0.45" />
            </g>
          ))}
          {/* the cuts */}
          {[1, 2, 3, 4].map((k) => (
            <path key={k} data-fx="draw" {...sketch} stroke="#e53926" strokeWidth={4} strokeDasharray="1" d={`M${32 + k * 118} 84 V258`} />
          ))}
          <g data-fx="pop">
            <circle cx="300" cy="306" r="14" fill="none" stroke="#2a231d" strokeWidth="5" />
            <circle cx="340" cy="306" r="14" fill="none" stroke="#2a231d" strokeWidth="5" />
            <path d="M310 296 L360 262 M330 296 L280 262" stroke="#2a231d" strokeWidth="5" strokeLinecap="round" />
          </g>
          <text x="20" y="50" fontSize="16" style={{ fontFamily: "var(--font-inter)" }} fontWeight="700" fill="#c2603e">
            CUT 4 · 00:30
          </text>
        </g>
      )}

      {id === "grade" && (
        <g>
          <defs>
            <radialGradient id="ps-wheel">
              <stop offset="0" stopColor="#fffaf0" />
              <stop offset="1" stopColor="#c9a472" />
            </radialGradient>
          </defs>
          <rect width="640" height="360" fill="#2f2a26" />
          {["Lift", "Gamma", "Gain"].map((label, k) => (
            <g key={label}>
              <circle cx={130 + k * 190} cy="120" r="66" fill="url(#ps-wheel)" />
              <circle cx={130 + k * 190} cy="120" r="66" fill="none" stroke={["#e05a47", "#3e805f", "#2b6391"][k]} strokeWidth="6" opacity="0.7" />
              <circle data-fx="pop" cx={130 + k * 190 + [14, -10, 8][k]} cy={120 + [-12, 10, -6][k]} r="8" fill="#2a231d" stroke="#fffaf0" strokeWidth="3" />
              <text x={130 + k * 190} y="214" fontSize="13" style={{ fontFamily: "var(--font-inter)" }} fontWeight="700" textAnchor="middle" fill="#d8b98a">
                {label.toUpperCase()}
              </text>
            </g>
          ))}
          {/* the sound levels */}
          {Array.from({ length: 30 }, (_, k) => {
            const h = Math.round(20 + Math.abs(Math.sin(k * 1.7)) * 70);
            return <rect key={k} data-fx="bar" x={40 + k * 19} y={340 - h} width="12" height={h} rx="2" fill={k % 7 === 6 ? "#e2a90f" : "#3e805f"} />;
          })}
        </g>
      )}

      {id === "premiere" && (
        <g>
          <rect width="640" height="360" fill="#2a231c" />
          {/* the screen */}
          <rect x="110" y="40" width="420" height="220" rx="6" fill="#fffaf0" />
          <g data-fx="pop">
            <circle cx="320" cy="150" r="46" fill="#e53926" />
            <path d="M306 126 L346 150 L306 174 Z" fill="#fffaf0" />
          </g>
          <text x="320" y="30" fontSize="16" style={{ fontFamily: "var(--font-inter)" }} fontWeight="700" textAnchor="middle" fill="#ffcf7a">
            ★ PREMIERE TONIGHT ★
          </text>
          {/* the seats */}
          <g data-fx="rise">
            {Array.from({ length: 12 }, (_, k) => (
              <path key={k} d={`M${44 + k * 48} 340 v-34 a18 18 0 0 1 36 0 v34 z`} fill="#4a3f33" />
            ))}
          </g>
          {/* the curtains, opening */}
          <rect data-fx="away-l" x="0" y="0" width="320" height="300" fill="#b3372a" className="invisible" />
          <rect data-fx="away-r" x="320" y="0" width="320" height="300" fill="#a1301f" className="invisible" />
          <path d="M0 0 H640 V26 C560 40, 480 20, 400 34 C320 48, 240 20, 160 34 C90 46, 40 30, 0 40 Z" fill="#8e2a1c" />
        </g>
      )}
    </svg>
  );
}

export default ProductionStory;
