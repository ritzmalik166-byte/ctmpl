"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { HANDWRITING } from "@/components/website/shared/handwriting";
import { cn } from "@/lib/utils/cn";
import PaperGrain from "@/features/web-design/components/PaperGrain";
import { blogHero, posts } from "../constants/blog.constants";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** The scene is drawn on a 640 × 480 stage; everything is placed in stage px and turned into percentages. */
const STAGE = { w: 640, h: 480 };
const box = (x: number, y: number, w: number, h: number) => ({
  left: `${(x / STAGE.w) * 100}%`,
  top: `${(y / STAGE.h) * 100}%`,
  width: `${(w / STAGE.w) * 100}%`,
  height: `${(h / STAGE.h) * 100}%`,
});

/** The sheet in the typewriter: 150 × 150 stage px, its top 26 px above the platen when fed in. */
const SHEET = { x: 255, w: 150, h: 150, platen: 252, fedTop: 226 };
/** One typed line, in stage px and as a share of the sheet's height. */
const LINE = 14;
const LINE_PCT = (LINE / SHEET.h) * 100;
/** Fed out of sight below the platen. */
const UNFED_PCT = ((SHEET.platen - SHEET.fedTop) / SHEET.h) * 100 + 2;
/** Characters a line holds, and the carriage's travel per character (stage px). */
const PER_LINE = 21;
const CHAR = 5.9;
/** Where the carriage starts a line: the sheet's first letter under the type guide. */
const LINE_START = 330 - (SHEET.x + 10);

/** A title, broken into typewriter lines (at most five). */
function typeLines(text: string) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    if (!line) line = word;
    else if ((line + " " + word).length <= PER_LINE) line += " " + word;
    else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  if (lines.length > 5) {
    lines.length = 5;
    lines[4] = lines[4].slice(0, PER_LINE - 1) + "…";
  }
  return lines;
}

const short = (text: string, n = 30) => (text.length > n ? text.slice(0, n - 1).trimEnd() + "…" : text);

/** The cork board's three note slots (stage px), newest pinned in turn. */
const SLOTS = [
  { x: 44, y: 46, rotate: -3, paper: "#fbe7a1", pin: "#c75f3c" },
  { x: 116, y: 54, rotate: 2.5, paper: "#cfdff0", pin: "#30435c" },
  { x: 188, y: 44, rotate: -1.5, paper: "#cfe3c6", pin: "#3e805f" },
] as const;

/** The keyboard's keys (three staggered rows). */
const KEYS = [0, 1, 2].flatMap((row) =>
  Array.from({ length: 9 - row }, (_, i) => ({ x: 262 + row * 6 + i * 15, y: 300 + row * 11, key: `${row}-${i}` })),
);

/**
 * The blog hero's writers' room, drawn in code: a typewriter on a wooden desk,
 * a cork board of pinned notes, a desk lamp, coffee, a pencil cup, crumpled
 * drafts and a wall clock.
 *
 * Once the page is up the typewriter types the newest post titles, one after
 * another: the carriage steps left with each letter as a type bar strikes and
 * a key goes down; at each line's end the bell rings and the carriage returns
 * as the sheet rolls up. A finished sheet is pulled out, flies to the board
 * and is pinned up in place of the oldest note, and a fresh sheet feeds in.
 * Coffee steams, the clock runs, the lamp glows.
 *
 * Mouse over the scene and its layers shift in depth; hover the typewriter
 * and it types faster; click the lamp to switch it off and on (the room dims).
 * Scrolling away, evening falls on the room. Ambient motion pauses off screen.
 * With reduced motion the room is still: the newest title sits typed on the sheet.
 */
function HeroTypewriter() {
  const ref = useRef<HTMLDivElement>(null);
  const lampOn = useRef(true);
  const titles = posts.map((p) => p.title);
  const firstLines = typeLines(titles[0]);

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const one = <E extends Element = HTMLElement>(sel: string) => root.querySelector<E>(sel)!;
      const all = (sel: string) => gsap.utils.toArray<HTMLElement>(sel, root);
      const section = root.closest("section") ?? root;
      const scale = () => root.offsetWidth / STAGE.w;

      const carriage = one("[data-carriage]");
      const sheet = one("[data-sheet]");
      const sheetText = one("[data-sheet-text]");
      const bar = one("[data-typebar]");
      const bell = one("[data-bell]");
      const knob = one("[data-knob]");
      const keys = all("[data-key]");
      const slots = all("[data-slot]");
      const slotTexts = all("[data-slot-text]");
      const typer = one("[data-typer]");
      const lamp = one<HTMLButtonElement>("[data-lamp]");
      const cone = all("[data-cone]");
      const dim = one("[data-dim]");
      const dusk = one("[data-dusk]");

      // hidden until it plays (set before the first paint)
      gsap.set(all("[data-board]"), { autoAlpha: 0, y: -24 });
      gsap.set(all("[data-desk]"), { autoAlpha: 0, y: 30 });
      gsap.set(all("[data-front]"), { autoAlpha: 0, y: 20 });
      gsap.set(cone, { autoAlpha: 0 });
      gsap.set(sheet, { clearProps: "translate", yPercent: UNFED_PCT });
      sheetText.replaceChildren();
      gsap.set(carriage, { x: LINE_START * scale() });

      /* ---------------- ambient loops (paused off screen) ---------------- */
      const ambient: (gsap.core.Tween | gsap.core.Timeline)[] = [];
      const loop = <T extends gsap.core.Tween | gsap.core.Timeline>(anim: T) => (ambient.push(anim), anim);
      loop(gsap.fromTo(all("[data-steam]"), { y: 6, autoAlpha: 0 }, { y: -12, autoAlpha: 0.8, duration: 1.8, stagger: 0.9, repeat: -1, ease: "sine.out" }));
      loop(gsap.to(one("[data-minute]"), { rotation: 360, svgOrigin: "575 70", duration: 60, repeat: -1, ease: "none" }));
      loop(gsap.to(one("[data-hour]"), { rotation: 360, svgOrigin: "575 70", duration: 720, repeat: -1, ease: "none" }));
      loop(gsap.to(all("[data-draft]"), { rotation: (i) => (i ? -4 : 5), duration: 2.6, yoyo: true, repeat: -1, ease: "sine.inOut" }));

      let running = true;
      let waiting: (() => void) | null = null;
      /** Runs `fn` now, or when the scene is back on screen. */
      const whenRunning = (fn: () => void) => (running ? fn() : (waiting = fn));
      ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => {
          running = self.isActive;
          ambient.forEach((a) => (running ? a.play() : a.pause()));
          if (running && waiting) {
            const fn = waiting;
            waiting = null;
            fn();
          }
        },
      });

      /* ---------------- the typing engine ---------------- */
      let fast = false;
      let titleIndex = 0;
      let slotIndex = 0;
      const delay = () => (fast ? 0.028 : 0.075) * gsap.utils.random(0.7, 1.4);

      const strike = () => {
        // the bar rests tipped back (CSS rotate -62°); GSAP adds to that, swinging it up to the sheet and back
        gsap.fromTo(bar, { rotation: 0 }, { rotation: 62, duration: 0.05, yoyo: true, repeat: 1, ease: "power2.out", transformOrigin: "50% 100%" });
        const key = keys[(Math.random() * keys.length) | 0];
        gsap.fromTo(key, { y: 0 }, { y: 2.2, duration: 0.05, yoyo: true, repeat: 1, ease: "power1.out" });
      };

      /** Feeds a fresh sheet in, then types the next title. */
      const feed = contextSafe(() => {
        sheetText.replaceChildren();
        gsap.set(sheet, { x: 0, y: 0, scale: 1, rotation: 0, autoAlpha: 1, yPercent: UNFED_PCT });
        gsap
          .timeline({ onComplete: () => whenRunning(() => type(typeLines(titles[titleIndex]), 0, 0)) })
          .to(carriage, { x: LINE_START * scale(), duration: 0.45, ease: "power2.inOut" }, 0)
          .to(sheet, { yPercent: 0, duration: 0.7, ease: "power2.out" }, 0)
          .to(knob, { rotation: "+=300", duration: 0.7, ease: "power2.out" }, 0);
      });

      /** Types one character, then schedules the next (line breaks ring the bell). */
      const type = contextSafe((lines: string[], line: number, ch: number) => {
        if (line >= lines.length) return void gsap.delayedCall(0.9, () => whenRunning(pinUp));
        if (ch === 0) {
          const row = document.createElement("div");
          row.className = "h-[2.19cqw] whitespace-pre";
          sheetText.appendChild(row);
        }
        const text = lines[line];
        const row = sheetText.lastElementChild as HTMLElement;
        row.textContent = text.slice(0, ch + 1);
        if (text[ch] !== " ") strike();
        gsap.to(carriage, { x: (LINE_START - (ch + 1) * CHAR) * scale(), duration: 0.05, ease: "power1.out" });

        if (ch + 1 < text.length) return void gsap.delayedCall(delay(), () => whenRunning(() => type(lines, line, ch + 1)));

        // end of the line: ding, carriage return, the sheet rolls up a line
        gsap
          .timeline({ delay: 0.12, onComplete: () => whenRunning(() => type(lines, line + 1, 0)) })
          .fromTo(bell, { rotation: 0 }, { keyframes: { rotation: [-22, 16, -8, 0] }, duration: 0.45, ease: "power1.out", transformOrigin: "50% 0%" }, 0)
          .to(carriage, { x: LINE_START * scale(), duration: 0.32, ease: "power3.inOut" }, 0.1)
          .to(sheet, { yPercent: -(line + 1) * LINE_PCT, duration: 0.25, ease: "power2.out" }, 0.1)
          .to(knob, { rotation: "+=60", duration: 0.25 }, 0.1);
      });

      /** The finished sheet is pulled out, flies to the board and is pinned up as a note. */
      const pinUp = contextSafe(() => {
        const slot = slots[slotIndex];
        const text = slotTexts[slotIndex];
        const s = sheet.getBoundingClientRect();
        const t = slot.getBoundingClientRect();
        const dx = t.left + t.width / 2 - (s.left + s.width / 2);
        const pulledY = -s.height * 0.55;
        const dy = t.top + t.height / 2 - (s.top + s.height / 2 + pulledY);

        gsap
          .timeline({
            onComplete: () => {
              titleIndex = (titleIndex + 1) % titles.length;
              slotIndex = (slotIndex + 1) % slots.length;
              whenRunning(feed);
            },
          })
          .to(knob, { rotation: "+=420", duration: 0.5, ease: "power2.in" }, 0)
          .to(sheet, { y: pulledY, duration: 0.5, ease: "power2.in" }, 0)
          .to(sheet, { x: dx, y: pulledY + dy, scale: t.width / s.width, rotation: SLOTS[slotIndex].rotate - 8, duration: 0.8, ease: "power3.inOut" }, 0.5)
          .to(sheet, { autoAlpha: 0, duration: 0.15 }, 1.25)
          .call(() => void (text.textContent = short(titles[titleIndex])), undefined, 1.25)
          // the note keeps its CSS tilt; GSAP only adds the slap and settles back to nothing
          .fromTo(slot, { scale: 1.25, rotation: -10 }, { scale: 1, rotation: 0, duration: 0.6, ease: "back.out(2.2)", clearProps: "transform" }, 1.25)
          .fromTo(slot.querySelector("[data-pin]"), { y: -14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.3, ease: "power3.in" }, 1.35);
      });

      /* ---------------- entrance ---------------- */
      const stopWaiting = afterIntro(
        contextSafe(() => {
          gsap
            .timeline({ delay: 0.4, onComplete: feed })
            .to(all("[data-board]"), { autoAlpha: 1, y: 0, duration: 0.7, ease: "back.out(1.6)" })
            .to(all("[data-desk]"), { autoAlpha: 1, y: 0, duration: 0.7, ease: "power3.out" }, 0.15)
            .to(all("[data-front]"), { autoAlpha: 1, y: 0, duration: 0.6, ease: "back.out(1.8)", stagger: 0.1 }, 0.35)
            .to(cone, { keyframes: { autoAlpha: [0.8, 0.15, 1, 0.35, 1] }, duration: 0.7, ease: "none" }, 0.8);
        }),
      );

      /* ---------------- scrolling away: evening falls on the room ---------------- */
      gsap.fromTo(dusk, { opacity: 0 }, { opacity: 0.32, ease: "none", scrollTrigger: { trigger: section, start: "top top", end: "bottom top", scrub: 0.6 } });

      /* ---------------- engagement: lamp, faster typing, pointer depth ---------------- */
      const toggleLamp = contextSafe(() => {
        lampOn.current = !lampOn.current;
        const on = lampOn.current;
        lamp.setAttribute("aria-pressed", String(on));
        lamp.setAttribute("aria-label", on ? "Switch the desk lamp off" : "Switch the desk lamp on");
        gsap.to(cone, on ? { keyframes: { autoAlpha: [0.7, 0.2, 1] }, duration: 0.35, ease: "none" } : { autoAlpha: 0, duration: 0.2 });
        gsap.to(dim, { opacity: on ? 0 : 0.42, duration: 0.45, ease: "power2.out" });
        gsap.fromTo(lamp, { rotation: 0 }, { keyframes: { rotation: [-4, 3, 0] }, duration: 0.4, transformOrigin: "30% 100%" });
      });
      lamp.addEventListener("click", toggleLamp);

      const offs: (() => void)[] = [() => lamp.removeEventListener("click", toggleLamp)];
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        const faster = () => (fast = true);
        const slower = () => (fast = false);
        typer.addEventListener("pointerenter", faster);
        typer.addEventListener("pointerleave", slower);

        const layers = all("[data-depth]").map((el) => ({
          depth: Number(el.dataset.depth),
          x: gsap.quickTo(el, "x", { duration: 0.8, ease: "power3.out" }),
          y: gsap.quickTo(el, "y", { duration: 0.8, ease: "power3.out" }),
        }));
        const move = (e: PointerEvent) => {
          const r = root.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          layers.forEach((l) => {
            l.x(-px * 14 * l.depth);
            l.y(-py * 9 * l.depth);
          });
        };
        const reset = () =>
          layers.forEach((l) => {
            l.x(0);
            l.y(0);
          });
        root.addEventListener("pointermove", move);
        root.addEventListener("pointerleave", reset);
        offs.push(() => {
          typer.removeEventListener("pointerenter", faster);
          typer.removeEventListener("pointerleave", slower);
          root.removeEventListener("pointermove", move);
          root.removeEventListener("pointerleave", reset);
        });
      }

      return () => {
        stopWaiting();
        offs.forEach((fn) => fn());
      };
    },
    { scope: ref },
  );

  // a group, not an image: it holds a real button (the lamp)
  return (
    <div ref={ref} role="group" aria-label={blogHero.alt} className="relative size-full overflow-hidden @container">
      {/* ---------------- wall layer ---------------- */}
      <div data-depth="0.4" className="pointer-events-none absolute inset-0">
        <svg aria-hidden="true" className="absolute inset-0 size-full" viewBox="0 0 640 480">
          <defs>
            <filter id="bh-shadow" x="-10%" y="-10%" width="120%" height="130%">
              <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#3d2914" floodOpacity="0.22" />
            </filter>
          </defs>
          <rect width="640" height="480" fill="#ebe2cf" />
          {Array.from({ length: 11 }, (_, i) => (
            <rect key={i} x={i * 62} width="31" height="410" fill="#e2d6bf" opacity="0.55" />
          ))}
          <rect y="404" width="640" height="76" fill="#cfb089" />
          <rect y="404" width="640" height="5" fill="#b8956a" />
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={i * 140 - 20} y="424" width="120" height="4" fill="#c2a079" opacity="0.7" />
          ))}

          {/* wall clock */}
          <g filter="url(#bh-shadow)">
            <circle cx="575" cy="70" r="30" fill="#fff6e4" stroke="#3a3128" strokeWidth="4.5" />
            {Array.from({ length: 12 }, (_, i) => {
              const a = (i / 12) * Math.PI * 2;
              return <circle key={i} cx={575 + Math.sin(a) * 22} cy={70 - Math.cos(a) * 22} r="1.4" fill="#8a6b4b" />;
            })}
            <line data-hour x1="575" y1="70" x2="575" y2="55" stroke="#3a3128" strokeWidth="3" strokeLinecap="round" />
            <line data-minute x1="575" y1="70" x2="589" y2="70" stroke="#3a3128" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="575" cy="70" r="2.6" fill="#c75f3c" />
          </g>
        </svg>

        {/* cork board with pinned notes */}
        <div data-board className="absolute" style={box(28, 28, 236, 150)}>
          <div className="absolute inset-0 rounded-[3px] border-[0.9cqw] border-[#9a7148] bg-[#c9a27a] shadow-[0_3px_6px_rgb(61_41_20/0.25)]">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgb(120_84_50/0.25)_0_1px,transparent_1.5px),radial-gradient(circle_at_70%_60%,rgb(120_84_50/0.2)_0_1px,transparent_1.5px)] bg-size-[9px_9px,13px_13px]" />
          </div>
        </div>
        {SLOTS.map((slot, i) => (
          <div
            key={i}
            data-board
            data-slot
            className={cn("absolute flex items-start rounded-[2px] px-[0.7cqw] pt-[1.5cqw] shadow-[0_2px_3px_rgb(61_41_20/0.25)]", HANDWRITING)}
            style={{ ...box(slot.x, slot.y, 64, 84), backgroundColor: slot.paper, rotate: `${slot.rotate}deg` }}
          >
            <span data-slot-text className="text-[1.45cqw] leading-[1.15] font-bold text-marker-navy">
              {short(titles[i + 1] ?? titles[0])}
            </span>
            <span
              data-pin
              className="absolute -top-[0.5cqw] left-[calc(50%-0.7cqw)] size-[1.4cqw] rounded-full shadow-[0_1px_1px_rgb(0_0_0/0.35)]"
              style={{ backgroundColor: slot.pin }}
            />
          </div>
        ))}
        <span
          data-board
          className={cn("absolute rotate-[4deg] rounded-[2px] bg-note-pink px-[0.6cqw] text-center shadow-[0_2px_3px_rgb(61_41_20/0.22)]", HANDWRITING)}
          style={box(284, 56, 70, 44)}
        >
          <span className="text-[1.6cqw] leading-[1.1] font-bold text-marker-red">Deadline: Friday!</span>
        </span>
      </div>

      {/* ---------------- desk layer: the desk and the typewriter ---------------- */}
      <div data-depth="1" className="pointer-events-none absolute inset-0">
        <svg data-desk aria-hidden="true" className="absolute inset-0 size-full" viewBox="0 0 640 480">
          <defs>
            <filter id="bh-shadow-2" x="-10%" y="-10%" width="120%" height="130%">
              <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#3d2914" floodOpacity="0.25" />
            </filter>
          </defs>
          {/* the desk */}
          <g filter="url(#bh-shadow-2)">
            <rect x="60" y="346" width="20" height="62" fill="#93653e" />
            <rect x="560" y="346" width="20" height="62" fill="#93653e" />
            <rect x="40" y="332" width="560" height="16" rx="2" fill="#b98a5c" />
            <rect x="40" y="332" width="560" height="4" rx="2" fill="#cc9e6e" />
          </g>
          {/* the typewriter's body, keyboard well and type basket */}
          <g filter="url(#bh-shadow-2)">
            <path d="M232 334 L244 268 H416 L428 334 Z" fill="#30435c" />
            <path d="M244 268 H416 L410 282 H250 Z" fill="#3b5270" />
            <rect x="250" y="292" width="160" height="38" rx="5" fill="#243447" />
            <path d="M300 282 Q330 262 360 282" fill="#1d2a3a" />
            <rect x="226" y="330" width="208" height="6" rx="2" fill="#1d2a3a" />
            <text x="330" y="289" textAnchor="middle" fontSize="6" fontWeight="700" fill="#c9a472" letterSpacing="1.5">
              CTM · DESK
            </text>
          </g>
        </svg>

        {/* the keys (each can go down) */}
        {KEYS.map((k) => (
          <span
            key={k.key}
            data-desk
            data-key
            className="absolute rounded-full border-[0.15cqw] border-[#c9a472] bg-[#fbf7ee] shadow-[0_1px_0_#0f1822]"
            style={box(k.x, k.y, 9, 9)}
          />
        ))}

        {/* the type bar that strikes the sheet */}
        <span data-desk className="absolute" style={box(328, 246, 4, 40)}>
          <span data-typebar className="absolute inset-0 origin-bottom -rotate-[62deg] rounded-full bg-[#9aa6b4]" />
        </span>

        {/* the carriage: platen, knob, bell and the sheet, which slides as letters are typed */}
        <div data-carriage className="absolute inset-0">
          {/* the sheet, clipped at the platen (it may leave freely upwards) */}
          <div
            data-desk
            className="absolute [clip-path:inset(-600%_-600%_0_-600%)]"
            style={box(SHEET.x, 0, SHEET.w, SHEET.platen)}
          >
            <div
              data-sheet
              className="absolute inset-x-0 bg-[#fffdf7] px-[1.56cqw] pt-[2.2cqw] font-typewriter text-[1.55cqw] leading-[2.19cqw] font-bold text-ink-warm shadow-[0_2px_5px_rgb(61_41_20/0.22)]"
              style={{
                top: `${(SHEET.fedTop / SHEET.platen) * 100}%`,
                height: `${(SHEET.h / SHEET.platen) * 100}%`,
                translate: `0 ${-(firstLines.length + 1) * LINE_PCT}%`,
              }}
            >
              <div data-sheet-text>
                {firstLines.map((line) => (
                  <div key={line} className="h-[2.19cqw] whitespace-pre">
                    {line}
                  </div>
                ))}
              </div>
            </div>
          </div>
          {/* platen and its knobs */}
          <span data-desk className="absolute rounded-full bg-[linear-gradient(#1d2a3a,#3a4f69_45%,#1d2a3a)]" style={box(232, 250, 196, 14)} />
          <span data-desk className="absolute" style={box(218, 248, 16, 18)}>
            <span data-knob className="absolute inset-0 rounded-[3px] border-[0.3cqw] border-dashed border-[#c9a472] bg-[#1d2a3a]" />
          </span>
          <span data-desk className="absolute rounded-[3px] bg-[#1d2a3a]" style={box(426, 248, 16, 18)} />
          {/* the bell */}
          <span data-desk className="absolute" style={box(404, 234, 14, 14)}>
            <span data-bell className="absolute inset-0 rounded-t-full rounded-b-[2px] bg-[#c9a472] shadow-[inset_0_-2px_0_#a8844f]" />
          </span>
        </div>

        {/* the type guide, where every letter lands */}
        <span data-desk className="absolute rounded-[1px] bg-[#c75f3c]" style={box(324, 240, 12, 3)} />

        {/* hover zone: over the typewriter, it types faster */}
        <span data-typer className="pointer-events-auto absolute" style={box(226, 230, 210, 106)} />
      </div>

      {/* the room dims when the lamp is off, and darkens as evening falls (scroll) */}
      <span data-dim aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#1d1710] opacity-0" />
      <span data-dusk aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#2a2240] opacity-0" />

      {/* ---------------- front layer: lamp, its light, coffee, pencils, drafts ---------------- */}
      <div data-depth="1.6" className="pointer-events-none absolute inset-0">
        <svg aria-hidden="true" className="absolute inset-0 size-full" viewBox="0 0 640 480">
          <defs>
            <radialGradient id="bh-cone" cx="0.2" cy="0" r="1.1">
              <stop offset="0" stopColor="#ffe6a8" stopOpacity="0.75" />
              <stop offset="1" stopColor="#ffe6a8" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="bh-pool" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#fff1c9" stopOpacity="0.7" />
              <stop offset="1" stopColor="#fff1c9" stopOpacity="0" />
            </radialGradient>
            <filter id="bh-shadow-3" x="-10%" y="-10%" width="120%" height="130%">
              <feDropShadow dx="0" dy="3" stdDeviation="2.2" floodColor="#3d2914" floodOpacity="0.25" />
            </filter>
          </defs>
          {/* the lamp's light */}
          <g data-cone>
            <path d="M156 214 L346 336 L196 340 Z" fill="url(#bh-cone)" />
            <ellipse cx="262" cy="336" rx="96" ry="9" fill="url(#bh-pool)" />
          </g>

          {/* coffee mug and its steam */}
          <g data-front filter="url(#bh-shadow-3)">
            <rect x="470" y="300" width="30" height="32" rx="4" fill="#c75f3c" />
            <path d="M500 307 q12 0 12 9 t-12 9" stroke="#c75f3c" strokeWidth="4.5" fill="none" />
            <rect x="470" y="309" width="30" height="5" fill="#fffaf0" opacity="0.8" />
          </g>
          <g fill="none" stroke="#b9aea3" strokeWidth="2.4" strokeLinecap="round">
            <path data-steam d="M479 294 q-5 -7 0 -13 t0 -13" />
            <path data-steam d="M490 294 q5 -7 0 -13 t0 -13" />
          </g>

          {/* pencil cup */}
          <g data-front filter="url(#bh-shadow-3)">
            <rect x="530" y="298" width="24" height="34" rx="3" fill="#3e805f" />
            <path d="M535 298 L532 272 M542 298 L544 268 M549 298 L553 276" stroke="#e2a90f" strokeWidth="3.6" strokeLinecap="round" />
            <path d="M532 272 L531.4 268 M544 268 L544.2 264 M553 276 L553.8 272" stroke="#2a231d" strokeWidth="3" strokeLinecap="round" />
          </g>

          {/* crumpled drafts: one on the desk, one on the floor */}
          <g data-front>
            <g data-draft style={{ transformOrigin: "440px 326px", transformBox: "view-box" }}>
              <circle cx="440" cy="324" r="8" fill="#fffaf0" stroke="#e4dac8" strokeWidth="1.2" />
              <path d="M434 322 l6 3 l5 -4 M436 328 l7 -1" stroke="#d4c6ae" strokeWidth="1" fill="none" />
            </g>
            <g data-draft style={{ transformOrigin: "604px 440px", transformBox: "view-box" }}>
              <circle cx="604" cy="438" r="10" fill="#f4ecdc" stroke="#e4dac8" strokeWidth="1.2" />
              <path d="M597 435 l7 4 l6 -5 M599 442 l9 -1" stroke="#d4c6ae" strokeWidth="1" fill="none" />
            </g>
          </g>
        </svg>

        {/* the desk lamp: a real switch */}
        <button
          type="button"
          data-lamp
          data-front
          aria-pressed="true"
          aria-label="Switch the desk lamp off"
          className="pointer-events-auto absolute cursor-pointer rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-blue"
          style={box(70, 178, 100, 156)}
        >
          <svg aria-hidden="true" viewBox="0 0 100 156" className="size-full overflow-visible drop-shadow-[0_3px_2px_rgb(61_41_20/0.25)]">
            <ellipse cx="34" cy="150" rx="30" ry="6" fill="#2f2a26" />
            <rect x="30" y="142" width="8" height="8" fill="#3a3128" />
            <path d="M34 144 L22 84 L70 40" stroke="#3a3128" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <circle cx="22" cy="84" r="4.5" fill="#c9a472" />
            <circle cx="70" cy="40" r="4" fill="#c9a472" />
            {/* the shade, tipped towards the typewriter */}
            <path d="M58 22 L96 38 L80 62 Z" fill="#e2a90f" />
            <path d="M80 62 L96 38" stroke="#b98b29" strokeWidth="3" />
            <circle data-cone cx="88" cy="50" r="6" fill="#fff6c8" />
          </svg>
        </button>
      </div>

      <PaperGrain className="opacity-35" />
    </div>
  );
}

export default HeroTypewriter;
