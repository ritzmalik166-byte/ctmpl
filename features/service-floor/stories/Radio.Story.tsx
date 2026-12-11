"use client";

import { useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SplitText } from "gsap/SplitText";
import Container from "@/components/ui/Container";
import { PaperWall } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, SectionHeading, type Headline } from "@/features/about/components/SectionIntro";
import { headerParts, revealHeader, settleHeader } from "@/features/service-floor/animations/header";
import PaperGrain from "@/features/web-design/components/PaperGrain";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/* ------------------------------------------------------------------ content */

export const radioStory = {
  eyebrow: "Tune in to how it's done",
  headline: { before: "From script to ", highlight: "on air", after: "." } satisfies Headline,
  lead: "Six stations on the dial. Scroll to turn the knob and hear how a radio spot is made, from the first line of script to the moment it plays across the city.",
  steps: [
    { number: "01", freq: "88.4", title: "The script", time: "Day 1", text: "We write a 20 or 30-second script that's built for the ear: one idea, said simply, with your name said twice." },
    { number: "02", freq: "91.1", title: "Voice casting", time: "Day 2", text: "We shortlist voices that fit your brand, warm, punchy or playful, and send you samples to pick from." },
    { number: "03", freq: "93.5", title: "Studio recording", time: "Day 3", text: "The voice artist records in our booth while we direct every line until the timing and tone are just right." },
    { number: "04", freq: "98.3", title: "Mixing", time: "Day 4", text: "Music, sound effects and voice are balanced and mastered so the spot sounds clean on any car stereo or phone." },
    { number: "05", freq: "102.7", title: "Scheduling", time: "Day 5", text: "We book the stations and time slots your listeners actually tune into: morning drive, lunch, the commute home." },
    { number: "06", freq: "104.8", title: "On air", time: "Go live", text: "Your spot goes out across the city, and we send you the play reports so you can see every time it ran." },
  ],
} as const;

/** Rounds SVG coordinates so the server and browser write the same markup. */
const r2 = (n: number) => Math.round(n * 100) / 100;

const { eyebrow, headline, lead, steps } = radioStory;
const LAST = steps.length - 1;
const SCREENS_PER_STEP = 0.85;
/** The needle's swing across the dial, in degrees either side of upright. */
const SWEEP = 60;
const needleAngle = (i: number) => -SWEEP + (i / LAST) * SWEEP * 2;

/* ------------------------------------------------------------------ section */

/**
 * The tuning dial: how a radio spot is made, told by scrolling.
 *
 * Desktop (and motion allowed): the section holds still. A big vintage radio
 * set sits on the right; your scroll turns its tuning knob, and the needle
 * sweeps across the frequency scale, stopping on one station per step. As
 * it locks on, the radio's speaker grille glows and the panel above shows
 * that step happening: the script typed onto paper, voice headshots
 * shuffling, a waveform drawn as you scroll, faders moving with the
 * scroll, a day clock with its spot slots filling, and a transmitter tower
 * sending rings to paper houses that light up. The current step's note and
 * the station list follow along on the left.
 *
 * Phones, tablets and reduced motion: the six stations one under another,
 * each with its panel complete; each tunes in once as it scrolls up.
 */
function RadioStory() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const mm = gsap.matchMedia();

      /* ---------------- desktop: the dial ---------------- */
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const stage = root.querySelector<HTMLElement>("[data-dial-stage]");
        if (!stage) return;
        const q = gsap.utils.selector(stage);
        const panels = q("[data-panel]") as HTMLElement[];
        const items = q("[data-station-item]");
        const blurbs = q("[data-blurb]");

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
          blurbs.forEach((el, i) => el.toggleAttribute("data-active", i === index));
        };
        setActive(0);

        // starting states: every panel but the first is off air; each panel's pieces hidden
        gsap.set(panels.slice(1), { autoAlpha: 0, scale: 0.94 });
        const p = (i: number, sel: string) => panels[i].querySelectorAll(sel);
        gsap.set(p(0, "[data-type-line]"), { clipPath: "inset(0% 100% 0% 0%)" });
        gsap.set(p(1, "[data-headshot]"), { autoAlpha: 0, y: 40, rotation: 0, transformOrigin: "50% 100%" });
        gsap.set(p(1, "[data-pick]"), { autoAlpha: 0, scale: 2, transformOrigin: "50% 50%" });
        gsap.set(p(2, "[data-wave]"), { strokeDashoffset: 1 });
        gsap.set(p(2, "[data-onair-lamp]"), { autoAlpha: 0.25 });
        gsap.set(p(3, "[data-fader]"), { y: (i) => [30, -24, 40, -10, 18][i % 5] });
        gsap.set(p(3, "[data-meter]"), { scaleY: 0.15, transformOrigin: "50% 100%" });
        gsap.set(p(4, "[data-slot]"), { autoAlpha: 0, scale: 0.4, transformOrigin: "50% 50%" });
        gsap.set(p(4, "[data-clock-hand]"), { rotation: -90, svgOrigin: "220 214" });
        gsap.set(p(5, "[data-ring]"), { autoAlpha: 0, scale: 0.3, svgOrigin: "320 96" });
        gsap.set(p(5, "[data-window-lit]"), { autoAlpha: 0 });
        gsap.set(q("[data-needle]"), { rotation: needleAngle(0), svgOrigin: "320 150" });
        gsap.set(q("[data-knob], [data-volume]"), { transformOrigin: "50% 50%" });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.8,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const index = Math.min(LAST, Math.round(self.progress * (LAST + 0.6)));
              if (index !== active) {
                active = index;
                setActive(index);
              }
            },
          },
        });

        // the knob turns the whole way; the needle steps from station to station
        tl.to(q("[data-knob]"), { rotation: 300, duration: LAST }, 0);
        tl.to(q("[data-volume]"), { rotation: -120, duration: LAST }, 0);
        for (let i = 1; i <= LAST; i++) {
          const at = i - 0.45;
          tl.to(q("[data-needle]"), { rotation: needleAngle(i), duration: 0.4, ease: "power2.inOut" }, at);
          // static between stations, then the new panel tunes in
          tl.to(q("[data-static]"), { autoAlpha: 0.85, duration: 0.12 }, at).to(q("[data-static]"), { autoAlpha: 0, duration: 0.15 }, at + 0.28);
          tl.to(panels[i - 1], { autoAlpha: 0, scale: 1.04, duration: 0.18 }, at + 0.08);
          tl.to(panels[i], { autoAlpha: 1, scale: 1, duration: 0.25, ease: "back.out(1.6)" }, at + 0.25);
          tl.fromTo(q("[data-grille-glow]"), { autoAlpha: 0.2 }, { autoAlpha: 1, duration: 0.12, yoyo: true, repeat: 1 }, at + 0.35);
        }

        // 01 the script types itself in
        tl.to(p(0, "[data-type-line]"), { clipPath: "inset(0% 0% 0% 0%)", duration: 0.12, stagger: 0.08, ease: "steps(12)" }, 0.02);
        // 02 voice headshots are dealt, shuffled, one picked
        tl.to(p(1, "[data-headshot]"), { autoAlpha: 1, y: 0, rotation: (i) => [-8, 3, 9][i % 3], duration: 0.2, stagger: 0.08, ease: "back.out(1.8)" }, 0.85);
        tl.to(p(1, "[data-headshot]"), { x: (i) => [40, -40, 0][i % 3], duration: 0.12, yoyo: true, repeat: 1, ease: "power1.inOut" }, 1.2);
        tl.to(p(1, "[data-pick]"), { autoAlpha: 1, scale: 1, duration: 0.12, ease: "power4.in" }, 1.48);
        // 03 the waveform is drawn as you scroll, the on-air lamp lights
        tl.to(p(2, "[data-onair-lamp]"), { autoAlpha: 1, duration: 0.05 }, 1.8);
        tl.to(p(2, "[data-wave]"), { strokeDashoffset: 0, duration: 0.65, stagger: 0.06 }, 1.8);
        // 04 faders slide to their mix, meters bounce
        tl.to(p(3, "[data-fader]"), { y: 0, duration: 0.45, ease: "power2.inOut", stagger: 0.03 }, 2.75);
        tl.to(p(3, "[data-meter]"), { scaleY: (i) => [0.9, 0.6, 0.8, 0.5, 0.95][i % 5], duration: 0.08, stagger: { each: 0.04, repeat: 5, yoyo: true } }, 2.75);
        tl.to(p(3, "[data-meter]"), { scaleY: (i) => [0.7, 0.55, 0.75, 0.5, 0.8][i % 5], duration: 0.1 }, 3.3);
        // 05 the clock's hand sweeps and the spot slots fill
        tl.to(p(4, "[data-clock-hand]"), { rotation: 270, duration: 0.6 }, 3.75);
        tl.to(p(4, "[data-slot]"), { autoAlpha: 1, scale: 1, duration: 0.1, stagger: 0.09, ease: "back.out(2.6)" }, 3.8);
        // 06 the tower broadcasts: rings go out, windows light up
        tl.to(p(5, "[data-ring]"), { autoAlpha: 1, scale: 1, duration: 0.18, stagger: 0.08, ease: "power2.out" }, 4.75);
        tl.to(p(5, "[data-ring]"), { autoAlpha: 0.35, duration: 0.2, stagger: 0.08 }, 4.95);
        tl.to(p(5, "[data-window-lit]"), { autoAlpha: 1, duration: 0.06, stagger: 0.05 }, 4.95);
        tl.set({}, {}, LAST + 0.6);

        // the on-air dot on the set blinks while you're on the section (paused off screen)
        const blink = gsap.to(q("[data-live-dot]"), { autoAlpha: 0.25, duration: 0.6, repeat: -1, yoyo: true, ease: "sine.inOut", paused: true });
        ScrollTrigger.create({ trigger: root, start: "top bottom", end: "bottom top", onToggle: (self) => (self.isActive ? blink.play() : blink.pause()) });
      });

      /* ---------------- stacked: each station tunes in once ---------------- */
      mm.add("(max-width: 1023.98px) and (prefers-reduced-motion: no-preference)", () => {
        const list = root.querySelector<HTMLElement>("[data-stack]");
        if (!list) return;
        const header = headerParts(list);
        const splits: SplitText[] = [];
        const headTrigger = { trigger: list, start: "top 80%", once: true };
        const headTl = gsap.timeline({ scrollTrigger: headTrigger });
        revealHeader(headTl, header, headTrigger, splits);
        headTl.add(() => settleHeader(header, splits));

        gsap.utils.toArray<HTMLElement>("[data-stack-step]", list).forEach((step) => {
          const card = step.querySelector("[data-stack-card]");
          const copy = step.querySelector("[data-stack-copy]");
          const freq = step.querySelector("[data-stack-freq]");
          gsap.set([card, copy], { autoAlpha: 0, y: 36 });
          gsap.set(freq, { autoAlpha: 0, x: -24 });
          gsap
            .timeline({ scrollTrigger: { trigger: step, start: "top 82%", once: true } })
            .to(freq, { autoAlpha: 1, x: 0, duration: 0.45, ease: "power3.out" })
            .to(copy, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out" }, 0.05)
            .to(card, { autoAlpha: 1, y: 0, duration: 0.7, ease: "back.out(1.4)" }, 0.15)
            .set([card, copy, freq], { clearProps: "transform,opacity,visibility" });
        });
      });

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
      style={{ "--scroll": `${steps.length * SCREENS_PER_STEP * 100 + 100}svh` } as CSSProperties}
    >
      {/* ---------------- desktop: the held radio set ---------------- */}
      <div data-dial-stage className="relative hidden overflow-hidden lg:motion-safe:sticky lg:motion-safe:top-0 lg:motion-safe:flex lg:motion-safe:h-svh lg:motion-safe:items-center">
        <PaperWall tint="blue" />
        <Container className="relative grid grid-cols-[minmax(0,400px)_minmax(0,1fr)] items-center gap-12 pt-[84px] pb-6 xl:gap-16">
          <div>
            <Eyebrow data-head="label">{eyebrow}</Eyebrow>
            <SectionHeading data-head="heading" headline={headline} className="xl:text-[44px] xl:leading-[50px]" />

            {/* the station list */}
            <ol className="mt-[clamp(16px,3svh,32px)] space-y-0.5">
              {steps.map((step) => (
                <li key={step.number} data-station-item className="group flex items-center gap-3 py-[clamp(2px,0.6svh,6px)]">
                  <span className="w-[52px] font-typewriter text-sm font-bold text-stone/60 transition-colors duration-300 group-data-active:text-brand-red group-data-done:text-ink-soft/70">
                    {step.freq}
                  </span>
                  <span className="h-[2px] w-5 rounded-full bg-[#c9b89c] transition-[width,background-color] duration-300 group-data-active:w-10 group-data-active:bg-brand-red" />
                  <span className="text-lg font-bold text-ink-soft/45 transition-colors duration-300 group-data-active:text-ink-warm group-data-done:text-ink-soft/70">{step.title}</span>
                </li>
              ))}
            </ol>

            {/* the current step's note */}
            <div className="relative mt-[clamp(14px,3svh,28px)] min-h-[128px]" aria-live="polite">
              {steps.map((step) => (
                <div
                  key={step.number}
                  data-blurb
                  className="absolute inset-x-0 top-0 translate-y-3 opacity-0 transition-[opacity,translate] duration-500 data-active:translate-y-0 data-active:opacity-100"
                >
                  <p className="font-typewriter text-xs font-bold tracking-[1.3px] text-brand-red uppercase">
                    {step.freq} FM · {step.time}
                  </p>
                  <h3 className="mt-1 text-2xl font-bold text-ink-warm">{step.title}</h3>
                  <BodyText className="mt-1.5 text-[15.5px] leading-6 sm:text-base sm:leading-[25px]">{step.text}</BodyText>
                </div>
              ))}
            </div>
          </div>

          {/* the radio set: the panel screen above, the dial below; sized to the screen's height */}
          <div className="relative mx-auto w-full max-w-[min(640px,calc((100svh_-_150px)*0.95))]">
            <div className="relative aspect-[640/400] overflow-hidden rounded-[22px] border-[6px] border-white bg-[#f4ecdc] shadow-[0_14px_30px_rgb(61_41_20/0.2)]">
              {steps.map((step, i) => (
                <div key={step.number} data-panel className="absolute inset-0">
                  <Panel index={i} />
                </div>
              ))}
              {/* static between stations */}
              <div
                data-static
                aria-hidden="true"
                className="pointer-events-none invisible absolute inset-0 bg-[repeating-linear-gradient(0deg,rgb(58_49_40/0.18)_0_2px,transparent_2px_5px),repeating-linear-gradient(90deg,rgb(255_255_255/0.4)_0_1px,transparent_1px_7px)] opacity-0"
              />
              <PaperGrain className="opacity-25" />
            </div>
            <RadioSet />
          </div>
        </Container>
      </div>

      {/* ---------------- phones, tablets and reduced motion: one station under another ---------------- */}
      <div data-stack className="relative overflow-hidden lg:motion-safe:hidden">
        <PaperWall tint="blue" />
        <Container className="relative pt-20 pb-24">
          <Eyebrow data-head="label">{eyebrow}</Eyebrow>
          <SectionHeading data-head="heading" headline={headline} />
          <BodyText data-head="lead" className="mt-5 max-w-[640px]">
            {lead}
          </BodyText>

          <ol className="mt-14 grid gap-14 md:grid-cols-2 md:gap-x-10 lg:grid-cols-3">
            {steps.map((step, i) => (
              <li key={step.number} data-stack-step>
                {/* a strip of tuning scale with this station marked */}
                <div data-stack-freq aria-hidden="true" className="relative mb-4 h-8 overflow-hidden rounded-md bg-[#2a231c]">
                  <div className="absolute inset-x-2 top-1.5 h-3 bg-[repeating-linear-gradient(90deg,#c9a472_0_1px,transparent_1px_8px)] opacity-70" />
                  <span className="absolute top-0 bottom-0 w-[3px] bg-brand-red" style={{ left: `${8 + (i / LAST) * 84}%` }} />
                  <span className="absolute right-2 bottom-1 font-typewriter text-[11px] font-bold text-[#ffcf7a]">{step.freq} FM</span>
                </div>
                <div data-stack-copy>
                  <div className="flex items-baseline gap-3">
                    <span className="font-typewriter text-sm font-bold text-brand-red">{step.number}</span>
                    <h3 className="text-2xl font-bold text-ink-warm">{step.title}</h3>
                    <span className="ml-auto font-typewriter text-[11px] font-bold tracking-[1px] text-stone uppercase">{step.time}</span>
                  </div>
                  <BodyText className="mt-2">{step.text}</BodyText>
                </div>
                <div data-stack-card className="relative mt-5 aspect-[640/400] overflow-hidden rounded-2xl border-[6px] border-white bg-[#f4ecdc] shadow-[0_12px_26px_rgb(61_41_20/0.18)]">
                  <Panel index={i} />
                  <PaperGrain className="opacity-20" />
                </div>
              </li>
            ))}
          </ol>
        </Container>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ the radio set */

/** The wooden radio under the panel: speaker grille, frequency scale with its needle, the tuning and volume knobs. */
function RadioSet() {
  return (
    <svg aria-hidden="true" viewBox="0 0 640 210" className="relative -mt-3 block w-full">
      {/* the cabinet */}
      <rect x="10" y="10" width="620" height="190" rx="28" fill="#9a6a3f" />
      <rect x="22" y="22" width="596" height="166" rx="20" fill="#b8814f" />
      <rect x="22" y="160" width="596" height="28" rx="0" fill="#a87443" />
      <rect x="40" y="196" width="40" height="12" rx="4" fill="#6f4a2b" />
      <rect x="560" y="196" width="40" height="12" rx="4" fill="#6f4a2b" />

      {/* speaker grille */}
      <g>
        <rect x="44" y="40" width="150" height="112" rx="14" fill="#5a3d26" />
        <rect data-grille-glow x="44" y="40" width="150" height="112" rx="14" fill="#ffcf7a" opacity="0.2" />
        {Array.from({ length: 7 }, (_, i) => (
          <rect key={i} x="56" y={52 + i * 14} width="126" height="6" rx="3" fill="#e8d3a8" opacity="0.85" />
        ))}
      </g>

      {/* the tuning scale with the needle */}
      <g>
        <path d="M222 150 A 98 98 0 0 1 418 150 Z" fill="#fbf3dd" stroke="#5a3d26" strokeWidth="5" />
        {Array.from({ length: 25 }, (_, i) => {
          const a = ((-SWEEP + (i / 24) * SWEEP * 2) * Math.PI) / 180;
          const long = i % 4 === 0;
          const r1 = long ? 72 : 80;
          return (
            <line
              key={i}
              x1={r2(320 + Math.sin(a) * r1)}
              y1={r2(150 - Math.cos(a) * r1)}
              x2={r2(320 + Math.sin(a) * 88)}
              y2={r2(150 - Math.cos(a) * 88)}
              stroke="#5a3d26"
              strokeWidth={long ? 2.4 : 1.2}
            />
          );
        })}
        {steps.map((step, i) => {
          const a = (needleAngle(i) * Math.PI) / 180;
          return (
            <text key={step.number} x={r2(320 + Math.sin(a) * 58)} y={r2(154 - Math.cos(a) * 58)} textAnchor="middle" className="font-typewriter" fontSize="11" fontWeight="700" fill="#5a3d26">
              {step.freq}
            </text>
          );
        })}
        <g data-needle transform={`rotate(${needleAngle(0)} 320 150)`}>
          <line x1="320" y1="150" x2="320" y2="62" stroke="#e05a47" strokeWidth="3.5" strokeLinecap="round" />
        </g>
        <circle cx="320" cy="150" r="9" fill="#5a3d26" />
        <text x="320" y="178" textAnchor="middle" className="font-typewriter" fontSize="12" fontWeight="700" fill="#fbe7c4" letterSpacing="3">
          FM · CTM
        </text>
      </g>

      {/* the knobs */}
      <g>
        <circle cx="500" cy="96" r="46" fill="#5a3d26" />
        <g data-knob>
          <circle cx="500" cy="96" r="38" fill="#e8d3a8" />
          {Array.from({ length: 16 }, (_, i) => {
            const a = (i / 16) * Math.PI * 2;
            return <circle key={i} cx={r2(500 + Math.cos(a) * 34)} cy={r2(96 + Math.sin(a) * 34)} r="3.5" fill="#c9a472" />;
          })}
          <rect x="497" y="62" width="6" height="22" rx="3" fill="#e05a47" />
        </g>
        <text x="500" y="156" textAnchor="middle" className="font-typewriter" fontSize="10" fontWeight="700" fill="#fbe7c4" letterSpacing="2">
          TUNING
        </text>

        <circle cx="584" cy="64" r="22" fill="#5a3d26" />
        <g data-volume>
          <circle cx="584" cy="64" r="17" fill="#e8d3a8" />
          <rect x="582" y="49" width="4" height="12" rx="2" fill="#3a3128" />
        </g>
        <circle data-live-dot cx="584" cy="118" r="7" fill="#e05a47" />
        <text x="584" y="142" textAnchor="middle" className="font-typewriter" fontSize="9" fontWeight="700" fill="#fbe7c4">
          LIVE
        </text>
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ the panels */

const INK = "#30435c";

/** What each station shows (drawn on a 640 × 400 stage), complete; the timeline hides and plays its pieces. */
function Panel({ index }: { index: number }) {
  const step = steps[index];
  return (
    <svg aria-hidden="true" viewBox="0 0 640 400" className="absolute inset-0 size-full">
      <rect width="640" height="400" fill="#f4ecdc" />
      {/* the station tag */}
      <rect x="22" y="20" width="138" height="30" rx="15" fill="#2a231c" />
      <circle cx="40" cy="35" r="5" fill="#e05a47" />
      <text x="54" y="40" className="font-typewriter" fontSize="13" fontWeight="700" fill="#ffcf7a" letterSpacing="1">
        {step.freq} FM
      </text>
      <PanelArt index={index} />
    </svg>
  );
}

function PanelArt({ index }: { index: number }) {
  switch (index) {
    case 0:
      // the script: a typed page on a clipboard, with a stopwatch
      return (
        <g>
          <rect x="150" y="56" width="300" height="320" rx="12" fill="#a7774d" />
          <rect x="250" y="44" width="100" height="26" rx="6" fill="#8a8077" />
          <rect x="168" y="78" width="264" height="282" fill="#fffaf0" />
          <text x="186" y="108" className="font-typewriter" fontSize="13" fontWeight="700" fill="#e05a47">
            :30 SPOT · &quot;SUNDAY SALE&quot;
          </text>
          {[
            ["SFX:", "Doorbell. Ding-dong!"],
            ["VO:", "Guess who's having a sale?"],
            ["VO:", "Up to 40% off, this Sunday."],
            ["SFX:", "Crowd cheers."],
            ["VO:", "Only at Sharma Stores."],
            ["VO:", "Sharma Stores. See you there!"],
          ].map(([who, line], i) => (
            <g key={i} data-type-line>
              <text x="186" y={142 + i * 32} className="font-typewriter" fontSize="12.5" fontWeight="700" fill="#8a8077">
                {who}
              </text>
              <text x="226" y={142 + i * 32} className="font-typewriter" fontSize="12.5" fill={INK}>
                {line}
              </text>
            </g>
          ))}
          <circle cx="528" cy="290" r="48" fill="#fffaf0" stroke="#3a3128" strokeWidth="6" />
          <rect x="520" y="230" width="16" height="14" rx="3" fill="#3a3128" />
          <path d="M528 290 V256" stroke="#e05a47" strokeWidth="4" strokeLinecap="round" />
          <text x="528" y="318" textAnchor="middle" className="font-typewriter" fontSize="13" fontWeight="700" fill="#3a3128">
            0:30
          </text>
        </g>
      );
    case 1:
      // voice casting: three headshot cards, one circled
      return (
        <g>
          {[
            { x: 120, c: "#c75f3c", hair: "#3a3128", name: "Warm" },
            { x: 260, c: "#3e805f", hair: "#6f4a2b", name: "Punchy" },
            { x: 400, c: "#2b6391", hair: "#1f1a15", name: "Playful" },
          ].map((v) => (
            <g key={v.name} data-headshot>
              <rect x={v.x} y="96" width="120" height="160" rx="6" fill="#fffaf0" stroke="#e0d3bd" strokeWidth="2" />
              <rect x={v.x + 12} y="108" width="96" height="100" fill={v.c} opacity="0.25" />
              <circle cx={v.x + 60} cy="148" r="24" fill="#e7b48f" />
              <path d={`M${v.x + 36} 146 Q ${v.x + 60} 110 ${v.x + 84} 146 Q ${v.x + 84} 126 ${v.x + 60} 122 Q ${v.x + 36} 126 ${v.x + 36} 146 Z`} fill={v.hair} />
              <path d={`M${v.x + 26} 208 Q ${v.x + 60} 168 ${v.x + 94} 208 Z`} fill={v.c} />
              <text x={v.x + 60} y="238" textAnchor="middle" className="font-instrument" fontSize="16" fontWeight="700" fill={INK}>
                {v.name}
              </text>
            </g>
          ))}
          <ellipse data-pick cx="320" cy="176" rx="84" ry="104" fill="none" stroke="#e05a47" strokeWidth="5" strokeDasharray="10 6" transform="rotate(-6 320 176)" />
          <text x="320" y="320" textAnchor="middle" className="font-instrument" fontSize="20" fontWeight="700" fill="#e05a47">
            This one!
          </text>
        </g>
      );
    case 2:
      // studio recording: a mic, an ON AIR lamp and the waveform being drawn
      return (
        <g>
          <rect x="460" y="22" width="150" height="40" rx="8" fill="#3a3128" />
          <rect data-onair-lamp x="466" y="28" width="138" height="28" rx="5" fill="#e05a47" />
          <text x="535" y="48" textAnchor="middle" className="font-typewriter" fontSize="15" fontWeight="700" fill="#fff" letterSpacing="2">
            ON AIR
          </text>
          <rect x="86" y="96" width="64" height="110" rx="32" fill="#3a3128" />
          {Array.from({ length: 6 }, (_, i) => (
            <path key={i} d={`M94 ${112 + i * 14} H142`} stroke="#8a8077" strokeWidth="3" />
          ))}
          <path d="M70 170 Q 70 236 118 236 Q 166 236 166 170" fill="none" stroke="#3a3128" strokeWidth="6" />
          <path d="M118 236 V320 M84 320 H152" stroke="#3a3128" strokeWidth="6" strokeLinecap="round" />
          {[
            { y: 150, amp: 46, c: "#e05a47" },
            { y: 260, amp: 30, c: INK },
          ].map((w, k) => {
            let d = `M210 ${w.y}`;
            for (let x = 0; x <= 380; x += 10) {
              const env = Math.sin((x / 380) * Math.PI);
              const h = w.amp * env * (0.35 + 0.65 * Math.abs(Math.sin(x * 0.13 + k)));
              d += ` L${210 + x} ${r2(w.y + (x % 20 === 0 ? -h : h))}`;
            }
            return <path key={k} data-wave d={d} pathLength={1} strokeDasharray="1" fill="none" stroke={w.c} strokeWidth="3" strokeLinejoin="round" />;
          })}
          <text x="210" y="352" className="font-typewriter" fontSize="12" fontWeight="700" fill="#8a8077">
            TAKE 4 · VOICE + MUSIC
          </text>
        </g>
      );
    case 3:
      // mixing: a desk of five faders with level meters
      return (
        <g>
          <rect x="70" y="66" width="500" height="300" rx="16" fill="#3a3128" />
          {["VOICE", "MUSIC", "SFX", "BELL", "MASTER"].map((name, i) => {
            const x = 120 + i * 96;
            return (
              <g key={name}>
                <rect x={x - 3} y="104" width="6" height="190" rx="3" fill="#1f1a15" />
                {Array.from({ length: 9 }, (_, t) => (
                  <path key={t} d={`M${x - 16} ${110 + t * 22} H${x - 9}`} stroke="#8a8077" strokeWidth="1.5" />
                ))}
                <rect data-meter x={x + 16} y="104" width="10" height="190" rx="3" fill="url(#meter)" />
                <g data-fader>
                  <rect x={x - 22} y="176" width="44" height="26" rx="5" fill="#e8d3a8" />
                  <path d={`M${x - 14} 189 H${x + 14}`} stroke={i === 4 ? "#e05a47" : "#3a3128"} strokeWidth="3" />
                </g>
                <text x={x} y="330" textAnchor="middle" className="font-typewriter" fontSize="11" fontWeight="700" fill="#e8d3a8">
                  {name}
                </text>
              </g>
            );
          })}
          <defs>
            <linearGradient id="meter" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stopColor="#3e805f" />
              <stop offset="0.7" stopColor="#e2a90f" />
              <stop offset="1" stopColor="#e05a47" />
            </linearGradient>
          </defs>
        </g>
      );
    case 4:
      // scheduling: a day clock with the spot slots marked around it, and a booking card
      return (
        <g>
          <circle cx="220" cy="214" r="140" fill="#fffaf0" stroke="#3a3128" strokeWidth="8" />
          {Array.from({ length: 24 }, (_, h) => {
            const a = (h / 24) * Math.PI * 2 - Math.PI / 2;
            return <line key={h} x1={r2(220 + Math.cos(a) * 118)} y1={r2(214 + Math.sin(a) * 118)} x2={r2(220 + Math.cos(a) * (h % 6 ? 128 : 112))} y2={r2(214 + Math.sin(a) * (h % 6 ? 128 : 112))} stroke="#3a3128" strokeWidth={h % 6 ? 2 : 4} />;
          })}
          {[7, 8, 9, 13, 17, 18, 19].map((h) => {
            const a = (h / 24) * Math.PI * 2 - Math.PI / 2;
            return <circle key={h} data-slot cx={r2(220 + Math.cos(a) * 96)} cy={r2(214 + Math.sin(a) * 96)} r="11" fill={h < 12 ? "#e2a90f" : h < 16 ? "#3e805f" : "#e05a47"} />;
          })}
          <g data-clock-hand>
            <path d="M220 214 H316" stroke="#e05a47" strokeWidth="5" strokeLinecap="round" />
          </g>
          <circle cx="220" cy="214" r="10" fill="#3a3128" />
          <rect x="400" y="96" width="200" height="220" rx="8" fill="#fffaf0" transform="rotate(3 500 206)" />
          <g transform="rotate(3 500 206)">
            <text x="418" y="128" className="font-typewriter" fontSize="13" fontWeight="700" fill="#e05a47">
              BOOKED SLOTS
            </text>
            {[
              ["#e2a90f", "Morning drive"],
              ["#3e805f", "Lunch break"],
              ["#e05a47", "Commute home"],
            ].map(([c, t], i) => (
              <g key={t}>
                <circle cx="428" cy={164 + i * 40} r="8" fill={c} />
                <text x="446" y={169 + i * 40} className="font-instrument" fontSize="16" fontWeight="600" fill={INK}>
                  {t}
                </text>
              </g>
            ))}
            <text x="418" y="296" className="font-typewriter" fontSize="12" fill="#8a8077">
              x 42 plays / week
            </text>
          </g>
        </g>
      );
    default:
      // on air: a transmitter tower sending rings to paper houses that light up
      return (
        <g>
          <rect x="0" y="330" width="640" height="70" fill="#d6c6a8" />
          {[0, 1, 2, 3].map((r) => (
            <circle key={r} data-ring cx="320" cy="96" r={40 + r * 46} fill="none" stroke="#e05a47" strokeWidth="4" strokeDasharray="14 10" />
          ))}
          <path d="M320 92 L280 330 M320 92 L360 330 M292 260 H348 M300 200 H340 M308 140 H332 M292 260 L340 200 M348 260 L300 200 M300 200 L332 140 M340 200 L308 140" stroke="#3a3128" strokeWidth="5" fill="none" strokeLinejoin="round" />
          <circle cx="320" cy="88" r="10" fill="#e05a47" />
          {[
            { x: 50, w: 90, h: 80, c: "#c75f3c" },
            { x: 150, w: 70, h: 110, c: "#2b6391" },
            { x: 420, w: 80, h: 96, c: "#3e805f" },
            { x: 515, w: 95, h: 70, c: "#e2a90f" },
          ].map((hs, k) => (
            <g key={k}>
              <rect x={hs.x} y={330 - hs.h} width={hs.w} height={hs.h} fill={hs.c} />
              <path d={`M${hs.x - 8} ${330 - hs.h} L${hs.x + hs.w / 2} ${300 - hs.h} L${hs.x + hs.w + 8} ${330 - hs.h} Z`} fill="#6f4a2b" />
              {[0, 1].map((wi) => (
                <g key={wi}>
                  <rect x={hs.x + 12 + wi * (hs.w - 40)} y={330 - hs.h + 16} width="16" height="18" fill="#3a3128" />
                  <rect data-window-lit x={hs.x + 12 + wi * (hs.w - 40)} y={330 - hs.h + 16} width="16" height="18" fill="#ffcf7a" />
                </g>
              ))}
            </g>
          ))}
          <text x="320" y="372" textAnchor="middle" className="font-instrument" fontSize="20" fontWeight="700" fill="#3a3128">
            Playing across the city
          </text>
        </g>
      );
  }
}

export default RadioStory;
