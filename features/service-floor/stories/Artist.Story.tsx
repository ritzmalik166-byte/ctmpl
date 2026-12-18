"use client";

import { useId, useRef, type CSSProperties, type ReactNode, type SVGProps } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SplitText } from "gsap/SplitText";
import Container from "@/components/ui/Container";
import { Note, PaperWall, Pin, Tape } from "@/features/about/components/Paper";
import { BodyText, Eyebrow, SectionHeading } from "@/features/about/components/SectionIntro";
import PaperGrain from "@/features/web-design/components/PaperGrain";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { cn } from "@/lib/utils/cn";
import { headerParts, revealHeader, settleHeader } from "../animations/header";
import { headline } from "../constants/paper";
import { hideFx, playFx } from "./fx";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/* ------------------------------------------------------------------ content */

type StepKey = "discovery" | "profile" | "bookings" | "contract" | "rehearsal" | "showtime";

export const artistStory = {
  eyebrow: "From first call to the big stage",
  headline: headline("Every big night starts at [our desk]."),
  lead: "Whether you're booking a performer or you are one, the work runs through the same six steps. Scroll along our talent desk and follow a booking from the first call to a sold-out night.",
  steps: [
    {
      key: "discovery",
      number: "01",
      title: "Discovery",
      when: "Day 1",
      text: "We listen to the brief, or to the demo, and find the right voice, face or act from a roster we've built over years of live shows.",
    },
    {
      key: "profile",
      number: "02",
      title: "Profile & portfolio",
      when: "Week 1",
      text: "Photos, show reels and a press kit that make an artist easy to say yes to, for the stage, the screen and the brand deal.",
    },
    {
      key: "bookings",
      number: "03",
      title: "Bookings",
      when: "Ongoing",
      text: "Dates pencilled, travel and riders sorted, and a calendar that fills with shows, campaigns and appearances.",
    },
    {
      key: "contract",
      number: "04",
      title: "The contract",
      when: "Sign-off",
      text: "Fees, usage rights and exclusivity in plain words, negotiated so both the artist and the brand walk away happy.",
    },
    {
      key: "rehearsal",
      number: "05",
      title: "Rehearsal",
      when: "Show week",
      text: "Sound check, run-through and a cue sheet for every song, speech and costume change. Nothing left to the night.",
    },
    {
      key: "showtime",
      number: "06",
      title: "Showtime",
      when: "The big night",
      text: "Spotlight on, the crowd's phones up. We run the backstage so the artist only has to do one thing: shine.",
    },
  ] satisfies { key: StepKey; number: string; title: string; when: string; text: string }[],
};

const { steps } = artistStory;
const N = steps.length;
const LAST = N - 1;
/** Scroll per step on desktop, in screen heights. */
const SCREENS_PER_STEP = 0.7;

/* ------------------------------------------------------------------ the talent desk, in drawing units */

/** One long desk against one long wall, a station per step; the desktop window pans along it. */
const W = 3050;
const H = 600;
const DESK_Y = 470;
const CX: Record<StepKey, number> = { discovery: 300, profile: 800, bookings: 1300, contract: 1800, rehearsal: 2300, showtime: 2800 };
/** A phone card's crop of one station. */
const crop = (key: StepKey) => `${CX[key] - 255} 0 510 540`;
const r2 = (n: number) => Math.round(n * 100) / 100;

const C = {
  wall: "#f3e9d8",
  seam: "#e9dbc4",
  rail: "#b48a5e",
  deskTop: "#c69a6b",
  deskEdge: "#d9b287",
  deskFront: "#a7774b",
  deskGroove: "#946a41",
  ink: "#2b2f38",
  navy: "#3f5b7f",
  navyDark: "#2e4766",
  cream: "#fbf6ec",
  creamDark: "#e9dfcc",
  rule: "#d5cab7",
  kraft: "#c99c6b",
  kraftDark: "#a97f52",
  cork: "#cda677",
  corkDark: "#b98f5f",
  terracotta: "#b5654a",
  red: "#c8463a",
  mustard: "#dcab45",
  gold: "#c79a3b",
  sage: "#93a98e",
  grey: "#c4bcae",
  greyDark: "#8f8678",
  blueprint: "#34507a",
  blueLine: "#dbe5f3",
};

/* ------------------------------------------------------------------ section */

/**
 * Artist management · "From first call to the big stage", told across the
 * agency's talent desk.
 *
 * Desktop (and motion allowed): the section holds still while you scroll.
 * Left, the six steps and a pinned note; right, a taped paper window onto one
 * long desk and pinboard wall, which pans station by station: the first call
 * (the phone rings, the call log fills), the portfolio (contact sheet, a
 * grease-pencil circle, the press kit), bookings (the tour calendar fills,
 * boarding passes rise), the contract (red thread ties the talent to the
 * brands, clauses tick, the signature writes, the seal lands), rehearsal (the
 * stage plan's lights are marked, the run sheet ticks, the stopwatch runs)
 * and showtime (the marquee's bulbs chase on, SOLD OUT, the backstage pass).
 * A red thread along the wall follows you from station to station.
 *
 * Phones and tablets: each station on its own card, played as it scrolls in.
 * Reduced motion: the same cards, finished.
 */
function ArtistStory() {
  const ref = useRef<HTMLElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const mm = gsap.matchMedia();

      /* ---------------- desktop: the held desk ---------------- */
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const desk = root.querySelector<HTMLElement>("[data-desk]");
        const viewport = desk?.querySelector<HTMLElement>("[data-viewport]");
        const world = desk?.querySelector<SVGSVGElement>("svg[data-world]");
        if (!desk || !viewport || !world) return;
        const stations = steps.map((s) => world.querySelector<SVGGElement>(`[data-station="${s.key}"]`));
        const lamps = gsap.utils.toArray<SVGElement>("[data-lamp]", world);
        const blurbs = gsap.utils.toArray<HTMLElement>("[data-blurb]", desk);
        const items = gsap.utils.toArray<HTMLElement>("[data-step]", desk);
        const thread = world.querySelector<SVGPathElement>("[data-thread]");
        const bulbs = gsap.utils.toArray<SVGElement>("[data-bulb]", world);
        hideFx(world);
        gsap.set(lamps.slice(1), { opacity: 0.2 });
        gsap.set(blurbs.slice(1), { autoAlpha: 0 });
        gsap.set(bulbs, { opacity: 0.12 });
        if (thread) gsap.set(thread, { strokeDashoffset: 1 });

        const setActive = (index: number) =>
          items.forEach((item, i) => {
            item.toggleAttribute("data-active", i === index);
            item.toggleAttribute("data-done", i < index);
          });
        setActive(0);

        /** Where the desk sits so a station is mid-window (kept within the drawing). */
        const camX = (key: StepKey) => () => {
          const scale = viewport.clientHeight / H;
          const vw = viewport.clientWidth;
          return gsap.utils.clamp(vw - W * scale, 0, vw / 2 - CX[key] * scale);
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

        /** Turns a piece about its own pivot (data-o), by tweening its SVG transform attribute. */
        const turn = (sel: string, from: number, to: number, vars: gsap.TweenVars, at: number) => {
          const el = world.querySelector<SVGElement>(sel);
          if (!el) return;
          const rot = (deg: number) => `rotate(${deg} ${el.dataset.o})`;
          tl.fromTo(el, { attr: { transform: rot(from) } }, { attr: { transform: rot(to) }, immediateRender: false, ...vars }, at);
        };

        tl.set(world, { x: camX(steps[0].key) }, 0);
        steps.forEach((step, i) => {
          if (i > 0) {
            tl.to(world, { x: camX(step.key), duration: 0.5, ease: "power2.inOut" }, i - 0.32);
            tl.fromTo(lamps[i], { opacity: 0.2 }, { opacity: 1, duration: 0.35 }, i - 0.22);
            tl.to(blurbs[i - 1], { autoAlpha: 0, y: -12, rotation: -1.5, duration: 0.18 }, i - 0.12);
            tl.fromTo(blurbs[i], { autoAlpha: 0, y: 14, rotation: 1.5 }, { autoAlpha: 1, y: 0, rotation: 0, duration: 0.22 }, i + 0.04);
          }
          if (i < LAST) tl.to(lamps[i], { opacity: 0.2, duration: 0.35 }, i + 0.72);
          // the red thread runs along the wall to this station's pin
          if (thread) tl.to(thread, { strokeDashoffset: i === LAST ? 0 : 1 - (CX[step.key] + 40) / W, duration: 0.5, ease: "power2.inOut" }, i === 0 ? 0 : i - 0.32);
          const station = stations[i];
          if (station) playFx(tl, station, i === 0 ? 0.05 : i + 0.1, 0.78);
        });

        // the little moments that aren't entrances
        turn("[data-handset]", -3, 3, { duration: 0.04, repeat: 5, yoyo: true, ease: "sine.inOut" }, 0.05);
        turn("[data-clock-min]", 0, 720, { duration: N }, 0);
        turn("[data-watch-hand]", 0, 720, { duration: 0.85 }, 4.05);
        if (bulbs.length) tl.to(bulbs, { opacity: 1, duration: 0.05, stagger: 0.012 }, 5.15);
        turn("[data-pass]", -9, 0, { duration: 0.6, ease: "elastic.out(1, 0.35)" }, 5.25);
        tl.set({}, {}, N);
        return () => setActive(0);
      });

      /* ---------------- phones and tablets: each station plays as it scrolls in ---------------- */
      mm.add("(max-width: 1023.98px) and (prefers-reduced-motion: no-preference)", (self) => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-desk-card]", root);
        cards.forEach((card) => {
          hideFx(card);
          gsap.set(card.querySelectorAll("[data-card-in]"), { autoAlpha: 0, y: 24 });
          gsap.set(card.querySelectorAll("[data-bulb]"), { opacity: 0.12 });
        });
        const stop = afterIntro(() =>
          self.add(() => {
            cards.forEach((card) => {
              const tl = gsap.timeline({ scrollTrigger: { trigger: card, start: "top 78%", once: true } });
              playFx(tl, card, 0.1, 1.5);
              const bulbs = card.querySelectorAll("[data-bulb]");
              if (bulbs.length) tl.to(bulbs, { opacity: 1, duration: 0.08, stagger: 0.02 }, 0.6);
              tl.to(card.querySelectorAll("[data-card-in]"), { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.08 }, 0.15);
            });
          }),
        );
        return () => stop();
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

      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      id="artist-story"
      aria-label="From first call to the big stage"
      className="relative bg-paper-wall lg:motion-safe:h-(--scroll)"
      style={{ "--scroll": `${N * SCREENS_PER_STEP * 100 + 100}svh` } as CSSProperties}
    >
      {/* ---------------- desktop: the held talent desk ---------------- */}
      <div data-desk className="relative hidden overflow-hidden lg:motion-safe:sticky lg:motion-safe:top-0 lg:motion-safe:flex lg:motion-safe:h-svh lg:motion-safe:items-center">
        <PaperWall tint="beige" />
        <Container className="relative grid grid-cols-[minmax(0,370px)_minmax(0,1fr)] items-center gap-12 pt-[84px] pb-6 xl:gap-16">
          <div>
            <div data-head-group>
              <Eyebrow data-head="label">{artistStory.eyebrow}</Eyebrow>
              <SectionHeading titleCase data-head="heading" headline={artistStory.headline} className="xl:text-[42px] xl:leading-[48px]" />
            </div>

            <ol className="mt-6 space-y-0.5 [@media(min-height:820px)]:mt-8">
              {steps.map((step) => (
                <li key={step.key} data-step className="group flex items-center gap-3 py-1 [@media(min-height:820px)]:py-1.5">
                  <span className="flex h-7 w-11 shrink-0 items-center justify-center rounded-[4px] border-2 border-[#c9b89c] font-inter text-xs font-bold text-stone transition-all duration-300 group-data-active:border-brand-red group-data-active:bg-brand-red group-data-active:text-white group-data-done:border-ink-warm/40 group-data-done:text-ink-warm">
                    {step.number}
                  </span>
                  <span className="text-lg font-bold text-ink-soft/40 transition-colors duration-300 group-data-active:text-ink-warm group-data-done:text-ink-soft/70">{step.title}</span>
                  <span className="ml-auto font-inter text-[10.5px] font-bold tracking-[1px] text-stone/55 uppercase transition-colors group-data-active:text-brand-red">{step.when}</span>
                </li>
              ))}
            </ol>

            <div aria-live="polite" className="relative mt-6 h-[124px]">
              {steps.map((step) => (
                <div key={step.key} data-blurb className="absolute inset-x-0 top-0">
                  <Note color="notepaper" rotate={-1} className="px-5 pt-4 pb-5">
                    <BodyText className="text-[15px] leading-[23px] text-ink-warm sm:text-[15px] sm:leading-[23px]">{step.text}</BodyText>
                  </Note>
                  <Pin color="navy" className="-top-[6px] left-[calc(50%-7px)]" />
                </div>
              ))}
            </div>
          </div>

          {/* the taped paper window onto the desk */}
          <div className="relative mx-auto w-full max-w-[min(780px,calc((100svh_-_250px)*1.5))]">
            <div aria-hidden="true" className="absolute inset-0 translate-x-3 translate-y-3.5 rounded-[18px] bg-[#d6c3a3]" />
            <div className="relative rounded-[18px] bg-[#fffaf1] p-2.5 shadow-[0_16px_32px_rgb(61_41_20/0.22)]">
              <div data-viewport className="relative aspect-[3/2] overflow-hidden rounded-[12px] bg-[#f3e9d8]">
                <TalentDesk uid={`${uid}d`} viewBox={`0 0 ${W} ${H}`} className="absolute inset-y-0 left-0 h-full w-auto max-w-none will-change-transform" style={{ aspectRatio: `${W} / ${H}` }} />
                <PaperGrain className="opacity-30" />
              </div>
            </div>
            <Tape width={84} rotate={-2.5} className="-top-2 left-[12%] z-10" />
            <Tape width={84} rotate={3} className="-top-2 right-[12%] z-10" />
          </div>
        </Container>
      </div>

      {/* ---------------- phones, tablets, reduced motion: one card per station ---------------- */}
      <div className="relative overflow-hidden lg:motion-safe:hidden">
        <PaperWall tint="beige" />
        <Container data-head-group className="relative pt-20 pb-24">
          <Eyebrow data-head="label">{artistStory.eyebrow}</Eyebrow>
          <SectionHeading titleCase data-head="heading" headline={artistStory.headline} />
          <BodyText data-head="lead" className="mt-5 max-w-[640px]">
            {artistStory.lead}
          </BodyText>
          <ol className="mt-12 grid gap-8 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-3">
            {steps.map((step, i) => (
              <li key={step.key} data-desk-card className="relative">
                <div className={cn("relative rounded-[14px] bg-[#fffaf1] p-2 shadow-[0_10px_24px_rgb(61_41_20/0.16)]", i % 2 ? "rotate-[0.6deg]" : "-rotate-[0.6deg]")}>
                  <div className="relative overflow-hidden rounded-[9px] bg-[#f3e9d8]">
                    <TalentDesk uid={`${uid}m${i}`} only={step.key} viewBox={crop(step.key)} className="block h-auto w-full" />
                    <PaperGrain className="opacity-30" />
                  </div>
                  <div className="px-3 pt-4 pb-3">
                    <p data-card-in className="font-inter text-xs font-bold tracking-[1.3px] text-brand-red uppercase">
                      {step.number} · {step.when}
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

/* ------------------------------------------------------------------ drawing */

const TYPE = "font-inter";

/** The wall, the desk and every station. `only`: just that station (a phone card). */
function TalentDesk({ uid, viewBox, className, style, only }: { uid: string; viewBox: string; className?: string; style?: CSSProperties; only?: StepKey }) {
  const u = (name: string) => `${uid}-${name}`;
  const lift = `url(#${u("lift")})`;
  const show = (key: StepKey) => !only || only === key;

  // the thread along the wall: pinned above each station, sagging between
  const keys = steps.map((s) => s.key);
  let thread = `M 20 34`;
  let prev = 20;
  keys.forEach((k) => {
    thread += ` Q ${(prev + CX[k]) / 2} 60 ${CX[k]} 44`;
    prev = CX[k];
  });
  thread += ` Q ${(prev + W - 20) / 2} 60 ${W - 20} 34`;

  return (
    <svg data-world viewBox={viewBox} preserveAspectRatio="xMidYMid meet" aria-hidden="true" className={className} style={style}>
      <defs>
        <filter id={u("lift")} x="-10%" y="-10%" width="120%" height="130%">
          <feDropShadow dx="0" dy="3" stdDeviation="2.6" floodColor="#5b4630" floodOpacity="0.26" />
        </filter>
        <radialGradient id={u("pool")} cx="0.5" cy="0.45" r="0.5">
          <stop offset="0" stopColor="#fffaf0" stopOpacity="0.95" />
          <stop offset="1" stopColor="#fffaf0" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={u("glow")}>
          <stop offset="0" stopColor="#ffe9a6" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ffe9a6" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* ---------------- the wall ---------------- */}
      <rect x="0" y="0" width={W} height={DESK_Y} fill={C.wall} />
      {Array.from({ length: 13 }, (_, i) => (
        <rect key={i} x={i * 250 + 125} y="0" width="2" height={DESK_Y} fill={C.seam} />
      ))}
      {keys.map((k) => (
        <ellipse key={k} data-lamp cx={CX[k]} cy="250" rx="270" ry="250" fill={`url(#${u("pool")})`} opacity={only ? 1 : k === "discovery" ? 1 : 0.2} />
      ))}
      <rect x="0" y="14" width={W} height="6" fill={C.rail} />
      <rect x="0" y="20" width={W} height="2" fill="#000" opacity="0.06" />

      {/* the red thread, and a tag on every station's pin */}
      <path data-thread d={thread} fill="none" stroke={C.red} strokeWidth="1.6" pathLength={1} strokeDasharray="1" />
      {steps.map((s) => (
        <g key={s.key}>
          <path d={`M ${CX[s.key]} 46 L ${CX[s.key] - 2} 56`} stroke={C.ink} strokeWidth="0.8" opacity="0.5" />
          <g transform={`rotate(-4 ${CX[s.key]} 56)`} filter={lift}>
            <path d={`M ${CX[s.key] - 18} 56 h 36 v 18 h -36 l -6 -9 z`} fill={C.kraft} />
            <circle cx={CX[s.key] - 16} cy="65" r="1.8" fill={C.wall} />
            <text x={CX[s.key] + 4} y="69" textAnchor="middle" className={TYPE} fontSize="9.5" fontWeight="700" fill={C.ink}>
              {s.number}
            </text>
          </g>
          <PinHead x={CX[s.key]} y={44} color={C.red} />
        </g>
      ))}

      {/* ---------------- the desk ---------------- */}
      <rect x="0" y={DESK_Y - 8} width={W} height="16" fill={C.deskTop} />
      <rect x="0" y={DESK_Y - 8} width={W} height="3" fill={C.deskEdge} />
      <rect x="0" y={DESK_Y + 8} width={W} height={H - DESK_Y} fill={C.deskFront} />
      <rect x="0" y={DESK_Y + 8} width={W} height="3" fill="#000" opacity="0.12" />
      {Array.from({ length: 7 }, (_, i) => (
        <rect key={i} x={i * 500 + 40} y={DESK_Y + 8} width="3" height={H - DESK_Y} fill={C.deskGroove} />
      ))}
      {keys.map((k) => {
        const s = steps.find((x) => x.key === k)!;
        return <Label key={k} x={CX[k]} y={DESK_Y + 26} text={`${s.number} · ${s.title.toUpperCase()}`} lift={lift} />;
      })}

      {show("discovery") && <Discovery lift={lift} />}
      {show("profile") && <Profile lift={lift} />}
      {show("bookings") && <Bookings lift={lift} />}
      {show("contract") && <Contract lift={lift} />}
      {show("rehearsal") && <Rehearsal lift={lift} />}
      {show("showtime") && <Showtime lift={lift} glow={`url(#${u("glow")})`} />}
    </svg>
  );
}

/* ---------------- shared bits ---------------- */

type Lift = { lift: string };

function Lifted({ lift, children, ...rest }: Lift & { children: ReactNode } & SVGProps<SVGGElement>) {
  return (
    <g filter={lift} {...rest}>
      {children}
    </g>
  );
}

function PinHead({ x, y, color = C.red }: { x: number; y: number; color?: string }) {
  return (
    <g>
      <circle cx={x} cy={y + 1.5} r="5" fill="#000" opacity="0.18" />
      <circle cx={x} cy={y} r="5" fill={color} />
      <circle cx={x - 1.6} cy={y - 1.6} r="1.6" fill="#fff" opacity="0.55" />
    </g>
  );
}

function Label({ x, y, text, lift }: { x: number; y: number; text: string; lift: string }) {
  const w = text.length * 7.2 + 24;
  return (
    <g filter={lift}>
      <rect x={r2(x - w / 2)} y={y} width={r2(w)} height="22" rx="2" fill={C.cream} />
      <text x={x} y={y + 15} textAnchor="middle" className={TYPE} fontSize="11" fontWeight="700" fill={C.ink} letterSpacing="1.4">
        {text}
      </text>
    </g>
  );
}

/** A handwritten line: small loops, for logs and notes. */
function scribble(x: number, y: number, len: number) {
  let d = `M ${x} ${y}`;
  for (let k = 0; k < Math.floor(len / 10); k++) d += ` q 3 -6 5 0 t 5 0`;
  return d;
}

function Tick({ x, y, color = C.red }: { x: number; y: number; color?: string }) {
  return <path data-fx="draw" d={`M ${x} ${y} l 4 5 l 9 -11`} fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" />;
}

/* ---------------- 01 discovery: the first call ---------------- */

function Discovery({ lift }: Lift) {
  const cx = CX.discovery;
  return (
    <g data-station="discovery">
      {/* the talent roster, pinned */}
      <Lifted lift={lift} transform={`rotate(-2 ${cx - 140} 160)`}>
        <rect x={cx - 230} y="95" width="190" height="142" rx="3" fill={C.cream} />
        <rect x={cx - 230} y="95" width="190" height="26" rx="3" fill={C.navy} />
        <text x={cx - 135} y="112" textAnchor="middle" className={TYPE} fontSize="11" fontWeight="700" fill={C.cream} letterSpacing="1.5">
          TALENT ROSTER
        </text>
        {[0, 1, 2, 3, 4].map((k) => (
          <g key={k} data-fx="rise">
            <polygon points={star(cx - 214, 137 + k * 20, 5, 2.2)} fill={C.mustard} />
            <rect x={cx - 202} y={134 + k * 20} width={[118, 96, 130, 84, 108][k]} height="5" rx="2" fill={C.rule} />
          </g>
        ))}
      </Lifted>
      <PinHead x={cx - 136} y={100} color={C.navy} />

      {/* the wall clock (the minute hand turns as you scroll the whole story) */}
      <Lifted lift={lift}>
        <circle cx={cx + 135} cy="150" r="46" fill={C.cream} stroke={C.ink} strokeWidth="5" />
        {Array.from({ length: 12 }, (_, k) => {
          const a = (k * Math.PI) / 6;
          return <circle key={k} cx={r2(cx + 135 + Math.sin(a) * 36)} cy={r2(150 - Math.cos(a) * 36)} r={k % 3 ? 1.4 : 2.6} fill={C.ink} />;
        })}
        <rect x={cx + 133} y="124" width="4" height="28" rx="2" fill={C.ink} transform={`rotate(-60 ${cx + 135} 150)`} />
        <rect data-clock-min data-o={`${cx + 135} 150`} x={cx + 134} y="112" width="2.6" height="40" rx="1.3" fill={C.ink} />
        <circle cx={cx + 135} cy="150" r="3.5" fill={C.red} />
      </Lifted>

      {/* a sticky note */}
      <Lifted lift={lift} data-fx="pop">
        <g transform={`rotate(4 ${cx + 75} 275)`}>
          <rect x={cx + 35} y="238" width="84" height="78" fill="#f1d58a" />
          <text x={cx + 44} y="262" className={TYPE} fontSize="10" fill={C.ink}>
            call back
          </text>
          <text x={cx + 44} y="278" className={TYPE} fontSize="10" fill={C.ink}>
            4 pm re:
          </text>
          <text x={cx + 44} y="294" className={TYPE} fontSize="10" fontWeight="700" fill={C.red}>
            launch gig
          </text>
        </g>
      </Lifted>

      {/* the desk phone, ringing */}
      <Lifted lift={lift}>
        <path d={`M ${cx - 220} ${DESK_Y - 8} L ${cx - 205} 410 Q ${cx - 200} 400 ${cx - 188} 400 H ${cx - 92} Q ${cx - 80} 400 ${cx - 75} 410 L ${cx - 60} ${DESK_Y - 8} Z`} fill={C.navyDark} />
        {Array.from({ length: 12 }, (_, k) => (
          <rect key={k} x={cx - 175 + (k % 3) * 22} y={418 + Math.floor(k / 3) * 11} width="15" height="6" rx="2" fill={C.cream} opacity="0.85" />
        ))}
        <rect x={cx - 105} y="418" width="22" height="16" rx="2" fill="#9fc0a8" />
        <g data-handset data-o={`${cx - 140} 392`}>
          <path d={`M ${cx - 214} 398 Q ${cx - 216} 380 ${cx - 196} 380 H ${cx - 84} Q ${cx - 64} 380 ${cx - 66} 398 L ${cx - 80} 403 H ${cx - 200} Z`} fill={C.navy} />
          <rect x={cx - 214} y="380" width="30" height="22" rx="8" fill={C.navyDark} />
          <rect x={cx - 96} y="380" width="30" height="22" rx="8" fill={C.navyDark} />
        </g>
        <path d={`M ${cx - 212} 404 c -14 5 -14 12 0 16 c -14 5 -14 12 0 16 c -14 5 -14 12 0 16`} fill="none" stroke={C.ink} strokeWidth="2.6" />
      </Lifted>
      <g data-fx="flash" style={{ opacity: 0 }} stroke={C.red} strokeWidth="2.4" fill="none" strokeLinecap="round">
        <path d={`M ${cx - 232} 372 q -10 12 0 24`} />
        <path d={`M ${cx - 244} 364 q -16 20 0 40`} />
        <path d={`M ${cx - 48} 372 q 10 12 0 24`} />
        <path d={`M ${cx - 36} 364 q 16 20 0 40`} />
      </g>

      {/* the rolodex */}
      <Lifted lift={lift}>
        {[-26, -14, -2, 10, 22].map((a) => (
          <rect key={a} x={cx - 37} y="404" width="70" height="46" rx="3" fill={C.cream} stroke={C.creamDark} transform={`rotate(${a} ${cx - 2} 452)`} />
        ))}
        <rect x={cx - 37} y="404" width="70" height="46" rx="3" fill={C.cream} stroke={C.creamDark} />
        <rect x={cx - 30} y="398" width="20" height="8" rx="2" fill={C.mustard} />
        <rect x={cx - 30} y="416" width="52" height="3" rx="1.5" fill={C.rule} />
        <rect x={cx - 30} y="425" width="40" height="3" rx="1.5" fill={C.rule} />
        <circle cx={cx - 40} cy="448" r="12" fill={C.greyDark} />
        <circle cx={cx + 36} cy="448" r="12" fill={C.greyDark} />
        <rect x={cx - 48} y="452" width="92" height="10" rx="3" fill={C.ink} />
      </Lifted>

      {/* the call log, propped up */}
      <Lifted lift={lift}>
        <g transform={`rotate(-5 ${cx + 110} ${DESK_Y})`}>
          <rect x={cx + 60} y="336" width="104" height="126" rx="2" fill={C.cream} />
          <rect x={cx + 60} y="336" width="104" height="16" rx="2" fill={C.terracotta} />
          <text x={cx + 112} y="348" textAnchor="middle" className={TYPE} fontSize="9" fontWeight="700" fill={C.cream} letterSpacing="1.2">
            CALL LOG
          </text>
          {[0, 1, 2, 3, 4].map((k) => (
            <rect key={k} x={cx + 68} y={372 + k * 17} width="88" height="1" fill={C.rule} />
          ))}
          {[72, 54, 80, 46].map((len, k) => (
            <path key={k} data-fx="draw" d={scribble(cx + 70, 368 + k * 17, len)} fill="none" stroke={C.navy} strokeWidth="1.4" pathLength={1} strokeDasharray="1" />
          ))}
        </g>
      </Lifted>

      {/* coffee */}
      <Lifted lift={lift}>
        <path d={`M ${cx + 180} 420 h 40 l -4 42 h -32 z`} fill={C.cream} />
        <path d={`M ${cx + 219} 428 q 14 0 12 14 q -2 10 -14 8`} fill="none" stroke={C.cream} strokeWidth="4" />
        <rect x={cx + 184} y="432" width="32" height="7" fill={C.terracotta} />
      </Lifted>
      <g fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.7">
        <path d={`M ${cx + 194} 412 q -6 -8 0 -16 q 6 -8 0 -16`} />
        <path d={`M ${cx + 206} 412 q -6 -8 0 -16 q 6 -8 0 -16`} />
      </g>
    </g>
  );
}

/* ---------------- 02 profile & portfolio ---------------- */

function Profile({ lift }: Lift) {
  const cx = CX.profile;
  const frames = Array.from({ length: 9 }, (_, k) => ({ x: cx - 182 + (k % 3) * 60, y: 128 + Math.floor(k / 3) * 44 }));
  return (
    <g data-station="profile">
      <Corkboard x={cx - 215} y={88} w={430} h={262} lift={lift} />

      {/* the contact sheet */}
      <Lifted lift={lift} transform={`rotate(-1.5 ${cx - 120} 190)`}>
        <rect x={cx - 192} y="110" width="190" height="152" rx="2" fill={C.ink} />
        {Array.from({ length: 15 }, (_, k) => (
          <g key={k}>
            <rect x={cx - 188 + k * 12.4} y="114" width="6" height="4" rx="1" fill={C.cream} opacity="0.55" />
            <rect x={cx - 188 + k * 12.4} y="254" width="6" height="4" rx="1" fill={C.cream} opacity="0.55" />
          </g>
        ))}
        {frames.map((f, k) => (
          <g key={k} data-fx="pop">
            <rect x={f.x} y={f.y} width="52" height="36" fill={["#d9d2c4", "#cfd6dc", "#d8cbbb"][k % 3]} />
            <polygon points={star(f.x + 26, f.y + 18, 8, 3.4)} fill={k === 5 ? C.mustard : "#a99f8f"} />
          </g>
        ))}
        <text x={cx - 186} y="276" className={TYPE} fontSize="8" fill={C.ink} opacity="0.7">
          ROLL 07 · SELECTS
        </text>
      </Lifted>
      {/* the grease-pencil pick */}
      <path data-fx="draw" d={`M ${cx - 44} 176 c 6 -18 -30 -26 -50 -18 c -20 8 -16 34 8 38 c 22 4 40 -6 40 -20`} fill="none" stroke={C.red} strokeWidth="2.6" strokeLinecap="round" pathLength={1} strokeDasharray="1" />
      <PinHead x={cx - 98} y={112} color={C.navy} />

      {/* the headshot frame: a monogram, not a face */}
      <Lifted lift={lift} data-fx="pop">
        <g transform={`rotate(3 ${cx + 80} 176)`}>
          <rect x={cx + 26} y="108" width="110" height="134" rx="2" fill={C.cream} />
          <rect x={cx + 34} y="116" width="94" height="100" fill={C.navy} />
          <polygon points={star(cx + 81, 160, 26, 11)} fill={C.mustard} />
          <text x={cx + 81} y="232" textAnchor="middle" className={TYPE} fontSize="9" fontWeight="700" fill={C.ink} letterSpacing="1.2">
            HEADSHOT · 01
          </text>
        </g>
      </Lifted>
      <PinHead x={cx + 82} y={112} />

      {/* the press kit envelope */}
      <Lifted lift={lift} data-fx="rise">
        <g transform={`rotate(-2 ${cx + 100} 295)`}>
          <rect x={cx + 26} y="258" width="160" height="78" rx="2" fill={C.kraft} />
          <path d={`M ${cx + 26} 258 L ${cx + 106} 300 L ${cx + 186} 258`} fill="none" stroke={C.kraftDark} strokeWidth="2" />
          <rect x={cx + 60} y="306" width="92" height="22" fill={C.cream} />
          <text x={cx + 106} y="321" textAnchor="middle" className={TYPE} fontSize="11" fontWeight="700" fill={C.ink} letterSpacing="1.5">
            PRESS KIT
          </text>
        </g>
      </Lifted>

      {/* on the desk: the portfolio, the showreel and the prints */}
      <Lifted lift={lift} data-fx="rise">
        <rect x={cx - 200} y="362" width="184" height="102" rx="4" fill={C.ink} />
        <rect x={cx - 194} y="368" width="84" height="90" fill={C.cream} />
        <rect x={cx - 106} y="368" width="84" height="90" fill={C.cream} />
        <rect x={cx - 188} y="376" width="72" height="44" fill={C.sage} />
        <rect x={cx - 100} y="376" width="72" height="44" fill={C.blueprint} opacity="0.85" />
        {[428, 436, 444].map((y) => (
          <g key={y}>
            <rect x={cx - 188} y={y} width={y === 444 ? 40 : 66} height="3" rx="1.5" fill={C.rule} />
            <rect x={cx - 100} y={y} width={y === 436 ? 44 : 64} height="3" rx="1.5" fill={C.rule} />
          </g>
        ))}
        <rect x={cx - 110} y="364" width="4" height="98" fill={C.greyDark} />
      </Lifted>
      <Lifted lift={lift} data-fx="pop">
        <circle cx={cx + 44} cy="432" r="31" fill={C.greyDark} />
        <circle cx={cx + 44} cy="432" r="24" fill={C.grey} />
        <circle cx={cx + 44} cy="432" r="7" fill={C.ink} />
        {[0, 1, 2, 3, 4, 5].map((k) => {
          const a = (k * Math.PI) / 3;
          return <circle key={k} cx={r2(cx + 44 + Math.cos(a) * 15)} cy={r2(432 + Math.sin(a) * 15)} r="3.4" fill={C.greyDark} />;
        })}
        <rect x={cx + 14} y="396" width="60" height="13" rx="2" fill={C.cream} />
        <text x={cx + 44} y="406" textAnchor="middle" className={TYPE} fontSize="8" fontWeight="700" fill={C.red} letterSpacing="1">
          SHOWREEL
        </text>
      </Lifted>
      <Lifted lift={lift} data-fx="rise">
        {[0, 1, 2, 3].map((k) => (
          <rect key={k} x={cx + 98 + k * 3} y={444 - k * 5} width="112" height="20" rx="1" fill={k % 2 ? C.cream : "#f0e8d8"} />
        ))}
        <rect x={cx + 150} y="428" width="5" height="36" fill={C.terracotta} />
      </Lifted>
    </g>
  );
}

/* ---------------- 03 bookings ---------------- */

const BOOKED: { cell: number; color: string; text: string }[] = [
  { cell: 4, color: C.terracotta, text: "SHOW" },
  { cell: 8, color: C.mustard, text: "BRAND" },
  { cell: 12, color: C.terracotta, text: "SHOW" },
  { cell: 16, color: C.sage, text: "TV" },
  { cell: 20, color: C.terracotta, text: "SHOW" },
  { cell: 24, color: C.navy, text: "PRESS" },
  { cell: 28, color: C.mustard, text: "BRAND" },
  { cell: 33, color: C.terracotta, text: "SHOW" },
];

function Bookings({ lift }: Lift) {
  const cx = CX.bookings;
  const gx = cx - 212;
  const cw = 34;
  const ch = 36;
  return (
    <g data-station="bookings">
      {/* the tour calendar on its nail */}
      <path d={`M ${cx - 92} 86 L ${cx - 214} 100 M ${cx - 92} 86 L ${cx + 30} 100`} stroke={C.ink} strokeWidth="1" opacity="0.5" />
      <circle cx={cx - 92} cy="86" r="3" fill={C.greyDark} />
      <Lifted lift={lift}>
        <rect x={gx - 8} y="100" width="254" height="262" rx="3" fill={C.cream} />
        <rect x={gx - 8} y="100" width="254" height="10" fill={C.ink} />
        {Array.from({ length: 9 }, (_, k) => (
          <circle key={k} cx={gx + 8 + k * 28} cy="105" r="3" fill={C.grey} />
        ))}
        <rect x={gx - 8} y="110" width="254" height="32" fill={C.navy} />
        <text x={cx - 92} y="131" textAnchor="middle" className={TYPE} fontSize="12" fontWeight="700" fill={C.cream} letterSpacing="2.4">
          TOUR CALENDAR
        </text>
        {["M", "T", "W", "T", "F", "S", "S"].map((d, k) => (
          <text key={k} x={gx + k * cw + cw / 2} y="156" textAnchor="middle" className={TYPE} fontSize="9" fontWeight="700" fill={C.greyDark}>
            {d}
          </text>
        ))}
        {Array.from({ length: 35 }, (_, k) => (
          <g key={k}>
            <rect x={gx + (k % 7) * cw} y={162 + Math.floor(k / 7) * ch} width={cw} height={ch} fill="none" stroke={C.creamDark} />
            {k >= 2 && k <= 32 && (
              <text x={gx + (k % 7) * cw + 4} y={172 + Math.floor(k / 7) * ch} className={TYPE} fontSize="7.5" fill={C.greyDark}>
                {k - 1}
              </text>
            )}
          </g>
        ))}
        {BOOKED.map((b) => {
          const x = gx + (b.cell % 7) * cw;
          const y = 162 + Math.floor(b.cell / 7) * ch;
          return (
            <g key={b.cell} data-fx="pop">
              <rect x={x + 3} y={y + 13} width={cw - 6} height={ch - 16} rx="2" fill={b.color} />
              <text x={x + cw / 2} y={y + 27} textAnchor="middle" className={TYPE} fontSize="7" fontWeight="700" fill={C.cream}>
                {b.text}
              </text>
            </g>
          );
        })}
        <rect data-fx="draw" x={gx + 6 * cw + 3} y={162 + 3 * ch + 13} width={cw - 6} height={ch - 16} rx="2" fill="none" stroke={C.red} strokeWidth="1.6" strokeDasharray="1" pathLength={1} />
      </Lifted>

      {/* the itinerary */}
      <Lifted lift={lift} transform={`rotate(2 ${cx + 150} 190)`}>
        <rect x={cx + 70} y="106" width="162" height="172" rx="2" fill={C.cream} />
        <text x={cx + 84} y="128" className={TYPE} fontSize="11" fontWeight="700" fill={C.ink} letterSpacing="1.6">
          ITINERARY
        </text>
        <rect x={cx + 84} y="134" width="134" height="1.5" fill={C.ink} />
        {[
          ["07:10", "Flight DEL–BOM", 92],
          ["11:00", "Hotel check-in", 80],
          ["14:30", "Brand shoot", 66],
          ["18:00", "Sound check", 70],
          ["20:30", "Show", 34],
          ["23:45", "Car to hotel", 70],
        ].map(([t, label], k) => (
          <g key={k} data-fx="rise">
            <text x={cx + 84} y={156 + k * 20} className={TYPE} fontSize="9" fontWeight="700" fill={C.red}>
              {t}
            </text>
            <text x={cx + 120} y={156 + k * 20} className={TYPE} fontSize="9" fill={C.ink}>
              {label}
            </text>
          </g>
        ))}
      </Lifted>
      <PinHead x={cx + 152} y={110} />

      {/* the file sorter: riders and travel */}
      <Lifted lift={lift}>
        {[0, 1, 2].map((k) => (
          <g key={k}>
            <rect x={cx - 210 + k * 16} y={392 + k * 10} width="140" height={70 - k * 10} rx="2" fill={k === 2 ? "#d6ae7c" : C.kraft} />
            <rect x={cx - 196 + k * 16 + k * 22} y={382 + k * 10} width="46" height="12" rx="2" fill={k === 2 ? "#d6ae7c" : C.kraft} />
          </g>
        ))}
        <text x={cx - 130} y="440" textAnchor="middle" className={TYPE} fontSize="8.5" fontWeight="700" fill={C.ink} letterSpacing="1">
          RIDER &amp; TRAVEL
        </text>
        <path d={`M ${cx - 216} 462 V 400 M ${cx - 46} 462 V 400 M ${cx - 216} 440 H ${cx - 46}`} stroke={C.navyDark} strokeWidth="3" fill="none" />
      </Lifted>

      {/* boarding passes rising from the tray */}
      <g data-fx="rise">
        <Lifted lift={lift} transform={`rotate(-3 ${cx + 80} 430)`}>
          <BoardingPass x={cx - 10} y={392} route="DEL → BOM" seat="2A" />
        </Lifted>
      </g>
      <g data-fx="rise">
        <Lifted lift={lift} transform={`rotate(4 ${cx + 110} 440)`}>
          <BoardingPass x={cx + 30} y={404} route="BOM → BLR" seat="1C" />
        </Lifted>
      </g>
      <Lifted lift={lift}>
        <rect x={cx - 20} y="446" width="250" height="16" rx="3" fill={C.grey} />
        <rect x={cx - 20} y="446" width="250" height="4" rx="2" fill="#d6cfc2" />
      </Lifted>
    </g>
  );
}

function BoardingPass({ x, y, route, seat }: { x: number; y: number; route: string; seat: string }) {
  return (
    <g>
      <rect x={x} y={y} width="180" height="58" rx="4" fill={C.cream} />
      <rect x={x} y={y} width="40" height="58" rx="4" fill={C.navy} />
      <path d={`M ${x + 40} ${y + 4} V ${y + 54}`} stroke={C.cream} strokeWidth="1.4" strokeDasharray="3 3" />
      <text x={x + 20} y={y + 34} textAnchor="middle" className={TYPE} fontSize="8" fontWeight="700" fill={C.cream}>
        {seat}
      </text>
      <text x={x + 52} y={y + 20} className={TYPE} fontSize="7" fill={C.greyDark} letterSpacing="1">
        BOARDING PASS
      </text>
      <text x={x + 52} y={y + 38} className={TYPE} fontSize="13" fontWeight="700" fill={C.ink}>
        {route}
      </text>
      {Array.from({ length: 14 }, (_, k) => (
        <rect key={k} x={x + 52 + k * 8} y={y + 44} width={k % 3 ? 2 : 4} height="8" fill={C.ink} opacity="0.7" />
      ))}
    </g>
  );
}

/* ---------------- 04 the contract ---------------- */

const BRANDS = [
  { x: -205, y: 112, band: C.navy, text: "SPORT" },
  { x: -90, y: 112, band: C.sage, text: "BEVERAGE" },
  { x: -205, y: 236, band: C.terracotta, text: "FASHION" },
  { x: -90, y: 236, band: C.mustard, text: "AUTO" },
];

function Contract({ lift }: Lift) {
  const cx = CX.contract;
  const talent = { x: cx - 112, y: 194 };
  return (
    <g data-station="contract">
      <Corkboard x={cx - 228} y={92} w={240} h={222} lift={lift} />
      {/* the talent card */}
      <Lifted lift={lift}>
        <rect x={talent.x - 38} y={talent.y - 18} width="76" height="48" rx="2" fill={C.cream} />
        <polygon points={star(talent.x - 20, talent.y + 6, 9, 4)} fill={C.mustard} />
        <text x={talent.x + 10} y={talent.y + 4} textAnchor="middle" className={TYPE} fontSize="8" fontWeight="700" fill={C.ink} letterSpacing="1">
          TALENT
        </text>
        <rect x={talent.x - 4} y={talent.y + 12} width="34" height="3" rx="1.5" fill={C.rule} />
      </Lifted>
      {/* the brands, pinned (no real logos) */}
      {BRANDS.map((b) => (
        <g key={b.text} data-fx="pop">
          <Lifted lift={lift}>
            <rect x={cx + b.x} y={b.y} width="84" height="46" rx="2" fill={C.cream} />
            <rect x={cx + b.x} y={b.y} width="84" height="12" rx="2" fill={b.band} />
            <text x={cx + b.x + 42} y={b.y + 26} textAnchor="middle" className={TYPE} fontSize="7" fill={C.greyDark} letterSpacing="1.2">
              BRAND
            </text>
            <text x={cx + b.x + 42} y={b.y + 38} textAnchor="middle" className={TYPE} fontSize="8.5" fontWeight="700" fill={C.ink}>
              {b.text}
            </text>
          </Lifted>
          <PinHead x={cx + b.x + 42} y={b.y + 3} color={C.navy} />
        </g>
      ))}
      {/* red thread from the talent to every brand */}
      {BRANDS.map((b) => (
        <path
          key={b.text}
          data-fx="draw"
          d={`M ${talent.x} ${talent.y - 14} L ${cx + b.x + 42} ${b.y + 3}`}
          stroke={C.red}
          strokeWidth="1.5"
          fill="none"
          pathLength={1}
          strokeDasharray="1"
        />
      ))}
      <PinHead x={talent.x} y={talent.y - 14} />

      {/* the agreement on its clipboard */}
      <Lifted lift={lift}>
        <g transform={`rotate(-2 ${cx + 120} 290)`}>
          <rect x={cx + 14} y="102" width="214" height="362" rx="8" fill={C.kraftDark} />
          <rect x={cx + 24} y="122" width="194" height="334" rx="1" fill={C.cream} />
          <rect x={cx + 84} y="90" width="74" height="28" rx="5" fill={C.greyDark} />
          <rect x={cx + 96} y="98" width="50" height="10" rx="3" fill={C.ink} />
          <text x={cx + 121} y="148" textAnchor="middle" className={TYPE} fontSize="12" fontWeight="700" fill={C.ink} letterSpacing="1.4">
            ARTIST AGREEMENT
          </text>
          <text x={cx + 121} y="162" textAnchor="middle" className={TYPE} fontSize="7.5" fill={C.greyDark}>
            Fees · Usage rights · Exclusivity
          </text>
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <g key={k}>
              <rect x={cx + 36} y={180 + k * 28} width="13" height="13" rx="2" fill="none" stroke={C.ink} strokeWidth="1.3" />
              <rect x={cx + 58} y={182 + k * 28} width={[140, 120, 132, 110, 138, 96][k]} height="3" rx="1.5" fill={C.rule} />
              <rect x={cx + 58} y={190 + k * 28} width={[96, 116, 80, 124, 88, 104][k]} height="3" rx="1.5" fill={C.rule} />
              <Tick x={cx + 37} y={187 + k * 28} />
            </g>
          ))}
          <rect x={cx + 36} y="420" width="112" height="1.4" fill={C.ink} />
          <text x={cx + 36} y="434" className={TYPE} fontSize="7" fill={C.greyDark}>
            SIGNED
          </text>
          <path
            data-fx="draw"
            d={`M ${cx + 40} 414 c 6 -20 14 -20 12 -4 c -2 10 6 10 12 -4 c 4 -10 10 -8 8 2 c -2 8 6 6 12 -2 c 6 -8 12 -6 14 0 s 10 4 20 -8 c 6 -6 10 -2 14 4`}
            fill="none"
            stroke={C.navy}
            strokeWidth="2"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1"
          />
          {/* the seal */}
          <g data-fx="pop">
            <path d={`M ${cx + 180} 430 l -8 26 l 10 -6 l 6 10 l 4 -28 z M ${cx + 192} 430 l 8 26 l -10 -6 l -6 10 l -4 -28 z`} fill={C.red} />
            {Array.from({ length: 14 }, (_, k) => {
              const a = (k * Math.PI * 2) / 14;
              return <circle key={k} cx={r2(cx + 186 + Math.cos(a) * 18)} cy={r2(418 + Math.sin(a) * 18)} r="5" fill={C.gold} />;
            })}
            <circle cx={cx + 186} cy="418" r="18" fill={C.mustard} />
            <circle cx={cx + 186} cy="418" r="12.5" fill="none" stroke={C.gold} strokeWidth="1.4" />
            <text x={cx + 186} y="421" textAnchor="middle" className={TYPE} fontSize="7.5" fontWeight="700" fill={C.ink}>
              CTM
            </text>
          </g>
        </g>
      </Lifted>

      {/* the pen in its stand, and the card holder */}
      <Lifted lift={lift}>
        <path d={`M ${cx - 214} ${DESK_Y - 8} q 0 -14 18 -14 h 44 q 18 0 18 14 z`} fill={C.ink} />
        <g transform={`rotate(-28 ${cx - 174} 446)`}>
          <rect x={cx - 180} y="356" width="12" height="92" rx="5" fill={C.navyDark} />
          <rect x={cx - 180} y="380" width="12" height="5" fill={C.gold} />
          <path d={`M ${cx - 180} 356 l 6 -16 l 6 16 z`} fill={C.gold} />
        </g>
      </Lifted>
      <Lifted lift={lift}>
        <rect x={cx - 110} y="430" width="96" height="24" rx="1" fill={C.cream} />
        <text x={cx - 62} y="446" textAnchor="middle" className={TYPE} fontSize="8" fontWeight="700" fill={C.ink} letterSpacing="1.2">
          CTM · TALENT
        </text>
        <rect x={cx - 118} y="448" width="112" height="14" rx="2" fill={C.ink} />
      </Lifted>
    </g>
  );
}

/* ---------------- 05 rehearsal ---------------- */

function Rehearsal({ lift }: Lift) {
  const cx = CX.rehearsal;
  const bx = cx - 230;
  const marks = [0, 1, 2, 3, 4, 5].map((k) => ({ x: bx + 50 + k * 44, y: 136 }));
  return (
    <g data-station="rehearsal">
      {/* the stage plan blueprint */}
      <Lifted lift={lift}>
        <rect x={bx} y="94" width="320" height="244" rx="2" fill={C.blueprint} />
        {Array.from({ length: 15 }, (_, k) => (
          <rect key={`v${k}`} x={bx + 10 + k * 21} y="94" width="0.8" height="244" fill="#5b789f" />
        ))}
        {Array.from({ length: 11 }, (_, k) => (
          <rect key={`h${k}`} x={bx} y={104 + k * 22} width="320" height="0.8" fill="#5b789f" />
        ))}
        <path data-fx="draw" d={`M ${bx + 40} 300 H ${bx + 280} V 210 Q ${bx + 160} 176 ${bx + 40} 210 Z`} fill="none" stroke={C.blueLine} strokeWidth="2" pathLength={1} strokeDasharray="1" />
        <path d={`M ${bx + 40} 136 H ${bx + 280}`} stroke={C.blueLine} strokeWidth="1.4" strokeDasharray="6 4" />
        {marks.map((m, k) => (
          <g key={k} data-fx="pop">
            <path d={`M ${m.x} ${m.y + 9} L ${m.x + (k < 3 ? 26 : -26)} 250`} stroke={C.mustard} strokeWidth="1" strokeDasharray="3 3" opacity="0.8" />
            <circle cx={m.x} cy={m.y} r="9" fill={C.blueprint} stroke={C.blueLine} strokeWidth="1.6" />
            <text x={m.x} y={m.y + 3.5} textAnchor="middle" className={TYPE} fontSize="9" fontWeight="700" fill={C.blueLine}>
              {k + 1}
            </text>
          </g>
        ))}
        {[cx - 110, cx - 50].map((x) => (
          <path key={x} d={`M ${x - 6} 252 l 12 12 m 0 -12 l -12 12`} stroke={C.blueLine} strokeWidth="1.8" />
        ))}
        <circle cx={cx - 80} cy="275" r="7" fill="none" stroke={C.mustard} strokeWidth="1.8" />
        <rect x={bx + 220} y="306" width="92" height="26" fill="none" stroke={C.blueLine} strokeWidth="1" />
        <text x={bx + 226} y="317" className={TYPE} fontSize="7.5" fontWeight="700" fill={C.blueLine}>
          STAGE PLAN
        </text>
        <text x={bx + 226} y="327" className={TYPE} fontSize="6.5" fill={C.blueLine}>
          REV 3 · LIGHTS
        </text>
      </Lifted>
      <rect x={bx - 8} y="88" width="34" height="14" fill="#f4ecd8" opacity="0.8" transform={`rotate(-30 ${bx + 9} 95)`} />
      <rect x={bx + 294} y="88" width="34" height="14" fill="#f4ecd8" opacity="0.8" transform={`rotate(30 ${bx + 311} 95)`} />

      {/* the run sheet on its hook */}
      <circle cx={cx + 162} cy="92" r="4" fill={C.greyDark} />
      <Lifted lift={lift}>
        <rect x={cx + 102} y="100" width="124" height="232" rx="6" fill={C.kraftDark} />
        <rect x={cx + 110} y="120" width="108" height="204" fill={C.cream} />
        <rect x={cx + 136} y="94" width="54" height="20" rx="4" fill={C.greyDark} />
        <text x={cx + 164} y="140" textAnchor="middle" className={TYPE} fontSize="10" fontWeight="700" fill={C.ink} letterSpacing="1.4">
          RUN SHEET
        </text>
        {[
          ["19:30", "Doors"],
          ["20:00", "Opener"],
          ["20:40", "Set one"],
          ["21:15", "Costume"],
          ["21:30", "Set two"],
          ["22:10", "Encore"],
        ].map(([t, label], k) => (
          <g key={k}>
            <text x={cx + 116} y={164 + k * 26} className={TYPE} fontSize="8" fontWeight="700" fill={C.red}>
              {t}
            </text>
            <text x={cx + 146} y={164 + k * 26} className={TYPE} fontSize="8" fill={C.ink}>
              {label}
            </text>
            <rect x={cx + 116} y={170 + k * 26} width="96" height="1" fill={C.rule} />
            <Tick x={cx + 196} y={159 + k * 26} color={C.sage} />
          </g>
        ))}
      </Lifted>

      {/* the stopwatch, the gaffer tape and the walkie-talkie */}
      <Lifted lift={lift}>
        <rect x={cx - 192} y="388" width="16" height="10" rx="2" fill={C.greyDark} />
        <circle cx={cx - 184} cy="428" r="32" fill={C.cream} stroke={C.ink} strokeWidth="5" />
        {Array.from({ length: 12 }, (_, k) => {
          const a = (k * Math.PI) / 6;
          return <circle key={k} cx={r2(cx - 184 + Math.sin(a) * 24)} cy={r2(428 - Math.cos(a) * 24)} r="1.3" fill={C.ink} />;
        })}
        <rect data-watch-hand data-o={`${cx - 184} 428`} x={cx - 185} y="404" width="2.2" height="26" rx="1" fill={C.red} />
        <circle cx={cx - 184} cy="428" r="3" fill={C.red} />
      </Lifted>
      <Lifted lift={lift}>
        <circle cx={cx - 100} cy="438" r="24" fill="#4a4f58" />
        <circle cx={cx - 100} cy="438" r="12" fill={C.deskTop} />
        <path d={`M ${cx - 80} 450 l 34 12`} stroke="#4a4f58" strokeWidth="10" />
      </Lifted>
      <Lifted lift={lift}>
        <rect x={cx - 24} y="352" width="7" height="34" rx="3" fill={C.ink} />
        <rect x={cx - 34} y="382" width="44" height="80" rx="7" fill={C.ink} />
        <rect x={cx - 26} y="390" width="28" height="14" rx="2" fill="#c8d6a8" />
        <text x={cx - 12} y="400" textAnchor="middle" className={TYPE} fontSize="7" fontWeight="700" fill={C.ink}>
          CH 2
        </text>
        {[0, 1, 2, 3].map((k) => (
          <rect key={k} x={cx - 26} y={414 + k * 8} width="28" height="3" rx="1.5" fill="#555b66" />
        ))}
      </Lifted>
      <Lifted lift={lift}>
        <rect x={cx + 40} y="438" width="170" height="24" rx="2" fill={C.cream} />
        <text x={cx + 125} y="454" textAnchor="middle" className={TYPE} fontSize="8.5" fontWeight="700" fill={C.ink} letterSpacing="1.2">
          SETLIST · FINAL
        </text>
      </Lifted>
    </g>
  );
}

/* ---------------- 06 showtime ---------------- */

function Showtime({ lift, glow }: Lift & { glow: string }) {
  const cx = CX.showtime;
  const fx0 = cx - 212;
  const fy0 = 98;
  const fw = 290;
  const fh = 254;
  // bulbs round the marquee
  const bulbs: { x: number; y: number }[] = [];
  for (let k = 0; k <= 12; k++) {
    bulbs.push({ x: r2(fx0 + 12 + (k * (fw - 24)) / 12), y: fy0 + 10 });
    bulbs.push({ x: r2(fx0 + 12 + (k * (fw - 24)) / 12), y: fy0 + fh - 10 });
  }
  for (let k = 1; k <= 9; k++) {
    bulbs.push({ x: fx0 + 10, y: r2(fy0 + 10 + (k * (fh - 20)) / 10) });
    bulbs.push({ x: fx0 + fw - 10, y: r2(fy0 + 10 + (k * (fh - 20)) / 10) });
  }
  return (
    <g data-station="showtime">
      {/* the marquee poster */}
      <Lifted lift={lift}>
        <rect x={fx0} y={fy0} width={fw} height={fh} rx="6" fill={C.gold} />
        <rect x={fx0 + 20} y={fy0 + 20} width={fw - 40} height={fh - 40} fill="#22344d" />
        {bulbs.map((b, k) => (
          <circle key={k} cx={b.x} cy={b.y} r="4.6" fill="#8d7a4c" />
        ))}
        {bulbs.map((b, k) => (
          <g key={`b${k}`} data-bulb>
            <circle cx={b.x} cy={b.y} r="10" fill={glow} />
            <circle cx={b.x} cy={b.y} r="4.6" fill="#fff1c4" />
          </g>
        ))}
        <text x={cx - 67} y={fy0 + 54} textAnchor="middle" className={TYPE} fontSize="10" fontWeight="700" fill={C.mustard} letterSpacing="3">
          ONE NIGHT ONLY
        </text>
        <text x={cx - 67} y={fy0 + 118} textAnchor="middle" className="font-instrument" fontSize="56" fontWeight="700" fill={C.cream}>
          LIVE
        </text>
        <text x={cx - 67} y={fy0 + 156} textAnchor="middle" className="font-instrument" fontSize="30" fontWeight="700" fill={C.cream} letterSpacing="3">
          TONIGHT
        </text>
        <polygon points={star(cx - 148, fy0 + 104, 9, 4)} fill={C.mustard} />
        <polygon points={star(cx + 14, fy0 + 104, 9, 4)} fill={C.mustard} />
        <text x={cx - 67} y={fy0 + 192} textAnchor="middle" className={TYPE} fontSize="9" fill={C.cream} letterSpacing="2" opacity="0.8">
          DOORS 7:30 PM
        </text>
      </Lifted>
      <g data-fx="pop">
        <g transform={`rotate(-16 ${cx + 20} ${fy0 + 218})`}>
          <rect x={cx - 40} y={fy0 + 202} width="122" height="30" rx="2" fill={C.red} />
          <rect x={cx - 36} y={fy0 + 206} width="114" height="22" fill="none" stroke={C.cream} strokeWidth="1.2" />
          <text x={cx + 21} y={fy0 + 222} textAnchor="middle" className={TYPE} fontSize="13" fontWeight="700" fill={C.cream} letterSpacing="2.5">
            SOLD OUT
          </text>
        </g>
      </g>

      {/* the press clipping */}
      <Lifted lift={lift} transform={`rotate(2.5 ${cx + 160} 170)`}>
        <path d={`M ${cx + 96} 104 H ${cx + 226} V 236 l -8 5 l -8 -5 l -8 5 l -8 -5 l -8 5 l -8 -5 l -8 5 l -8 -5 l -8 5 l -8 -5 l -8 5 l -8 -5 l -8 5 l -8 -5 l -8 5 l -8 -5 z`} fill="#f4efe2" />
        <text x={cx + 161} y="118" textAnchor="middle" className={TYPE} fontSize="7" fill={C.greyDark} letterSpacing="2">
          THE DAILY · REVIEWS
        </text>
        <rect x={cx + 104} y="122" width="114" height="1" fill={C.ink} />
        <text x={cx + 161} y="142" textAnchor="middle" style={{ fontFamily: "var(--font-instrument)" }} fontSize="14" fontWeight="700" fill={C.ink}>
          A night to
        </text>
        <text x={cx + 161} y="158" textAnchor="middle" style={{ fontFamily: "var(--font-instrument)" }} fontSize="14" fontWeight="700" fill={C.ink}>
          remember
        </text>
        {[0, 1, 2, 3, 4].map((k) => (
          <polygon key={k} data-fx="pop" points={star(cx + 129 + k * 16, 174, 6, 2.6)} fill={C.mustard} />
        ))}
        {[0, 1, 2, 3].map((k) => (
          <g key={k}>
            <rect x={cx + 104} y={188 + k * 9} width="52" height="3" rx="1.5" fill={C.rule} />
            <rect x={cx + 164} y={188 + k * 9} width="54" height="3" rx="1.5" fill={C.rule} />
          </g>
        ))}
      </Lifted>
      <PinHead x={cx + 160} y={106} />

      {/* the backstage pass on its lanyard */}
      <circle cx={cx + 160} cy="262" r="4" fill={C.greyDark} />
      <g data-pass data-o={`${cx + 160} 262`}>
        <path d={`M ${cx + 154} 262 L ${cx + 140} 330 M ${cx + 166} 262 L ${cx + 180} 330`} stroke={C.red} strokeWidth="6" strokeLinecap="round" />
        <rect x={cx + 150} y="326" width="20" height="12" rx="2" fill={C.greyDark} />
        <Lifted lift={lift}>
          <rect x={cx + 116} y="336" width="88" height="112" rx="6" fill={C.cream} />
          <rect x={cx + 116} y="336" width="88" height="26" rx="6" fill={C.ink} />
          <text x={cx + 160} y="353" textAnchor="middle" className={TYPE} fontSize="8.5" fontWeight="700" fill={C.cream} letterSpacing="1.5">
            ALL ACCESS
          </text>
          <polygon points={star(cx + 160, 384, 13, 5.5)} fill={C.mustard} />
          <text x={cx + 160} y="414" textAnchor="middle" className={TYPE} fontSize="9" fontWeight="700" fill={C.ink} letterSpacing="1.2">
            BACKSTAGE
          </text>
          {Array.from({ length: 12 }, (_, k) => (
            <rect key={k} x={cx + 128 + k * 5.5} y="424" width={k % 3 ? 2 : 3.4} height="14" fill={C.ink} opacity="0.75" />
          ))}
        </Lifted>
      </g>

      {/* on the desk: ticket stubs and flowers */}
      <g data-fx="rise">
        {[-10, -2, 7].map((a, k) => (
          <Lifted key={a} lift={lift} transform={`rotate(${a} ${cx - 140} ${DESK_Y})`}>
            <rect x={cx - 200 + k * 6} y="408" width="122" height="50" rx="3" fill={k === 2 ? C.cream : "#f0e3cc"} />
            <rect x={cx - 200 + k * 6} y="408" width="122" height="10" rx="3" fill={C.terracotta} />
            <path d={`M ${cx - 112 + k * 6} 420 V 456`} stroke={C.greyDark} strokeWidth="1" strokeDasharray="3 3" />
            <text x={cx - 160 + k * 6} y="440" textAnchor="middle" className={TYPE} fontSize="9" fontWeight="700" fill={C.ink} letterSpacing="1">
              ADMIT ONE
            </text>
          </Lifted>
        ))}
      </g>
      <g data-fx="pop">
        <Lifted lift={lift} transform="translate(48 0)">
          {[
            [-14, -40],
            [6, -48],
            [22, -36],
            [-4, -30],
          ].map(([dx, dy], k) => (
            <path key={k} d={`M ${cx - 10} 420 Q ${cx - 10 + dx / 2} ${420 + dy / 2} ${cx - 10 + dx} ${420 + dy}`} stroke="#6f8a6a" strokeWidth="2" fill="none" />
          ))}
          {[
            [-14, -40, C.terracotta],
            [6, -48, C.cream],
            [22, -36, C.mustard],
            [-4, -30, C.red],
          ].map(([dx, dy, c], k) => (
            <g key={k}>
              {[0, 1, 2, 3, 4].map((p) => {
                const a = (p * Math.PI * 2) / 5;
                return <circle key={p} cx={r2(cx - 10 + Number(dx) + Math.cos(a) * 6)} cy={r2(420 + Number(dy) + Math.sin(a) * 6)} r="4.6" fill={String(c)} />;
              })}
              <circle cx={cx - 10 + Number(dx)} cy={420 + Number(dy)} r="3" fill={C.gold} />
            </g>
          ))}
          <path d={`M ${cx - 30} 420 h 40 l -6 42 h -28 z`} fill={C.sage} />
          <rect x={cx - 30} y="420" width="40" height="5" fill="#7f977a" />
        </Lifted>
      </g>
    </g>
  );
}

/* ---------------- drawing helpers ---------------- */

/** A five-point star's polygon points, rounded. */
function star(cx: number, cy: number, outer: number, inner: number) {
  return Array.from({ length: 10 }, (_, k) => {
    const r = k % 2 ? inner : outer;
    const a = -Math.PI / 2 + (k * Math.PI) / 5;
    return `${r2(cx + Math.cos(a) * r)},${r2(cy + Math.sin(a) * r)}`;
  }).join(" ");
}

/** A cork pinboard in a wooden frame, with a little speckle. */
function Corkboard({ x, y, w, h, lift }: { x: number; y: number; w: number; h: number; lift: string }) {
  const specks = Array.from({ length: Math.round((w * h) / 900) }, (_, k) => ({
    x: r2(x + 10 + ((k * 73) % (w - 20))),
    y: r2(y + 10 + ((k * 41) % (h - 20))),
  }));
  return (
    <g filter={lift}>
      <rect x={x} y={y} width={w} height={h} rx="5" fill={C.kraftDark} />
      <rect x={x + 9} y={y + 9} width={w - 18} height={h - 18} fill={C.cork} />
      {specks.map((s, k) => (
        <circle key={k} cx={s.x} cy={s.y} r={k % 3 ? 1.1 : 1.7} fill={C.corkDark} opacity="0.7" />
      ))}
    </g>
  );
}

export default ArtistStory;
