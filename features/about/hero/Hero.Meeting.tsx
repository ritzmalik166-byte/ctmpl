"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { cn } from "@/lib/utils/cn";
import baseImg from "@/public/images/website/about/meeting/base.webp";
import hostHeadImg from "@/public/images/website/about/meeting/lhead.webp";
import guestHeadImg from "@/public/images/website/about/meeting/rhead.webp";
import laptopImg from "@/public/images/website/about/meeting/laptop.webp";
import handImg from "@/public/images/website/about/meeting/hand.webp";
import signImg from "@/public/images/website/about/meeting/sign.webp";
import ScaledStage from "../components/ScaledStage";
import { BROWSER, Browser, Favicon } from "./Hero.Platforms";
import { meetingBeats, platforms, type Speaker } from "./hero.data";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/*
 * The meeting ("About us page.png", 2103 × 1683), cut into layers in
 * public/images/website/about/meeting: the room (both men, the table, laptop,
 * radio and paper, with the heads, the host's open hand and the sign lifted
 * off and filled in behind), each head down to the collar, the hand from the
 * cuff, and the "Since 2008" sign. All are saved at 2/3 size and drawn in the
 * creative's own pixels; the view adds headroom above for the speech notes.
 * The laptop is its own layer too (scripts/about/laptop.py), drawn at 84% of
 * the painted one so it sits in scale with the two men.
 */
const VIEW = { x: 0, y: -100, w: 2103, h: 1783 };

type Box = { src: string; x: number; y: number; w: number; h: number };
const box = (src: { src: string }, x: number, y: number, w: number, h: number): Box => ({ src: src.src, x, y, w, h });
/** The painted laptop (laptop.webp: 620, 210, 902 × 714), shrunk about the middle of its front edge and set a touch further back. */
const LAPTOP = { s: 0.84, x: 1070, y: 903, w: 902, h: 714 };
const IMG = {
  base: box(baseImg, 0, 0, 2103, 1683),
  host: box(hostHeadImg, 313, 364, 397, 435),
  guest: box(guestHeadImg, 1460, 372, 369, 427),
  hand: box(handImg, 771, 830, 242, 196),
  sign: box(signImg, 107, 138, 471, 257),
  laptop: box(laptopImg, LAPTOP.x - (LAPTOP.w * LAPTOP.s) / 2, LAPTOP.y - LAPTOP.h * LAPTOP.s, LAPTOP.w * LAPTOP.s, LAPTOP.h * LAPTOP.s),
};
/** The laptop's display, where the browser goes (x709 y253 731 × 467 on the painted one). */
const SCREEN = { x: IMG.laptop.x + 89 * LAPTOP.s, y: IMG.laptop.y + 43 * LAPTOP.s, w: 731 * LAPTOP.s, h: 467 * LAPTOP.s };
/** Pivots: heads on the neck, the hand on the wrist, the sign on its pin. */
const PIVOT = { host: "510 792", guest: "1642 792", hand: "800 996", sign: "335 172" };
/** Music notes drifting up out of the radio. */
const TUNES = [
  { x: 150, y: 470, dx: -60, glyph: "♪", color: "#2e4766" },
  { x: 110, y: 480, dx: -40, glyph: "♫", color: "#c2603e" },
  { x: 190, y: 465, dx: -80, glyph: "♪", color: "#d9483b" },
];

const px = (x: number) => `${((x - VIEW.x) / VIEW.w) * 100}%`;
const py = (y: number) => `${((y - VIEW.y) / VIEW.h) * 100}%`;

/** Where each speech note hangs: the host's grows up and right from above his head, the guest's from above his. */
const NOTE_AT: Record<Speaker, CSSProperties> = {
  host: { left: px(596), top: py(208) },
  guest: { right: `${((VIEW.x + VIEW.w - 2088) / VIEW.w) * 100}%`, top: py(348) },
};

function Img({ b }: { b: Box }) {
  return <image href={b.src} x={b.x} y={b.y} width={b.w} height={b.h} preserveAspectRatio="none" />;
}

/**
 * 01 · About hero scene: the meeting.
 *
 * Two men at a table with a laptop. The man in navy (the host) walks the man
 * in rust (a client) through Creative Thinks Media on Google, LinkedIn,
 * YouTube, Instagram, Facebook and X, one tab at a time. For each, the tab opens
 * on a screenshot of the real page, the host turns to the client and talks with his open
 * hand toward the screen while the client watches it; then the client turns
 * back, nods and replies, and the cursor clicks something on the page
 * (the top result, Follow, Subscribe, a post) and scrolls on down it. The "Since 2008" sign sways on its
 * pin (hover it), the radio plays a few notes, and the heads sway a touch.
 *
 * The chips under the picture (and the tabs on the screen) jump to a
 * platform; each chip's bar fills while its platform is on, and the link next
 * to them opens the real page. Runs only on screen with the tab visible.
 * The screen pops out of the laptop so its pages read: on hover on desktop, on
 * a tap on phones and tablets (a tap outside it, the cross or Escape shuts it).
 * Reduced motion: still picture, the chips still switch the screen and note.
 */
function HeroMeeting({ alt }: { alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const go = useRef<((i: number) => void) | null>(null);
  /** Phones and tablets: the laptop's screen is tapped open. */
  const [zoomed, setZoomed] = useState(false);
  const screenBox = useRef<HTMLDivElement>(null);
  const cross = useRef<HTMLButtonElement>(null);
  const shutAt = useRef(-Infinity);
  const shut = () => {
    shutAt.current = performance.now();
    setZoomed(false);
  };
  /** The screen takes half a second to shrink back: a tap that has just shut it must not land on it and open it again. */
  const open = () => performance.now() - shutAt.current > 500 && setZoomed(true);

  useEffect(() => {
    if (!zoomed) return;
    // (pointerup, not click: iOS sends no click for a tap on plain page; a scroll ends in pointercancel, so it leaves the screen open)
    // The cross shuts it on its own click: gone by pointerup, it would let that click through to the screen beneath, which opened again.
    const onUp = (e: PointerEvent) => {
      const t = e.target as Element;
      if (!screenBox.current?.contains(t) && !cross.current?.contains(t) && !t.closest("[data-chips]")) shut();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && shut();
    document.addEventListener("pointerup", onUp);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerup", onUp);
      document.removeEventListener("keydown", onKey);
    };
  }, [zoomed]);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const q = gsap.utils.selector(root);
      const one = <T extends Element = HTMLElement>(sel: string) => root.querySelector<T>(sel)!;

      const panels = q("[data-panel]") as HTMLElement[];
      const url = one("[data-url]");
      const note = { host: one("[data-note='host']"), guest: one("[data-note='guest']") };
      const noteText = { host: one("[data-note-text='host']"), guest: one("[data-note-text='guest']") };
      const bars = q("[data-chip-bar]") as HTMLElement[];

      const say = (who: Speaker, i: number) => void (noteText[who].textContent = meetingBeats[platforms[i].key][who]);

      const mm = gsap.matchMedia();

      /* ---------------- reduced motion: a still picture whose chips still switch the screen ---------------- */
      mm.add("(prefers-reduced-motion: reduce)", () => {
        const still = (i: number) => {
          setActive(i);
          panels.forEach((p, j) => gsap.set(p, { autoAlpha: j === i ? 1 : 0 }));
          url.textContent = platforms[i].url;
          say("host", i);
          gsap.set(note.host, { autoAlpha: 1, scale: 1, y: 0 });
          gsap.set(note.guest, { autoAlpha: 0 });
        };
        still(0);
        go.current = still;
        return () => (go.current = null);
      });

      /* ---------------- motion ---------------- */
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const screen = one("[data-screen]");
        const content = one("[data-content]");
        const cursor = one("[data-cursor]");
        const head = { host: one<SVGGElement>("[data-head='host']"), guest: one<SVGGElement>("[data-head='guest']") };
        const sway = { host: one<SVGGElement>("[data-sway='host']"), guest: one<SVGGElement>("[data-sway='guest']") };
        const hand = one<SVGGElement>("[data-hand]");
        const sign = one<SVGGElement>("[data-sign]");
        const signKick = one<SVGGElement>("[data-sign-kick]");
        const tunes = q("[data-tune]");

        gsap.set(screen, { autoAlpha: 0, scale: 0.96, transformOrigin: "50% 60%" });
        gsap.set([note.host, note.guest], { autoAlpha: 0, scale: 0.6 });
        gsap.set(note.host, { transformOrigin: "8% 100%" });
        gsap.set(note.guest, { transformOrigin: "34% 100%" });
        gsap.set(cursor, { autoAlpha: 0, x: 470, y: 250 });
        // svg origins up front: changing one mid-transform shifts the element
        gsap.set(head.host, { svgOrigin: PIVOT.host });
        gsap.set(head.guest, { svgOrigin: PIVOT.guest });
        gsap.set(hand, { svgOrigin: PIVOT.hand });
        gsap.set([sign, signKick], { svgOrigin: PIVOT.sign });

        /* --- the screen --- */
        const typeInto = (tl: gsap.core.Timeline, el: Element | null, text: string, at: number, duration: number) => {
          if (!el) return;
          const s = { n: 0 };
          tl.fromTo(s, { n: 0 }, { n: text.length, duration, ease: "none", onUpdate: () => void (el.textContent = text.slice(0, Math.round(s.n))) }, at);
        };
        /** Where an element sits inside the browser's content, in its own px. */
        const spot = (target: Element) => {
          const c = content.getBoundingClientRect();
          const t = target.getBoundingClientRect();
          const k = c.width / content.offsetWidth || 1;
          return { x: (t.left - c.left + t.width * 0.55) / k, y: (t.top - c.top + t.height * 0.6) / k };
        };
        const openTab = (tl: gsap.core.Timeline, from: number, to: number) => {
          const prev = panels[from];
          const incoming = panels[to];
          const changing = from !== to;
          // (a jump can land mid-switch: anything but the outgoing page goes at once)
          panels.forEach((p, j) => j !== from && j !== to && gsap.set(p, { autoAlpha: 0, x: 0 }));
          if (changing) tl.to(prev, { autoAlpha: 0, x: -26, duration: 0.3, ease: "power2.in" }, 0);
          tl.set(incoming, { autoAlpha: 1, x: 0 }, changing ? 0.28 : 0);
          const page = incoming.querySelector("[data-page]");
          gsap.killTweensOf(page);
          tl.fromTo(page, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power3.out" }, changing ? 0.3 : 0.05);
          typeInto(tl, url, platforms[to].url, 0, 0.55);
          incoming.querySelectorAll("[data-target]").forEach((t) => t.removeAttribute("data-done"));
          const heart = incoming.querySelector("[data-heart]");
          if (heart) gsap.set(heart, { scale: 0, autoAlpha: 0 });
        };
        /** Scrolls a page so `top` (px down it) is at the window's top, or as far as it goes. */
        const scrollPage = (tl: gsap.core.Timeline, i: number, top: (page: HTMLElement, target: HTMLElement) => number, at: number, duration: number) => {
          const page = panels[i].querySelector<HTMLElement>("[data-page]");
          const target = panels[i].querySelector<HTMLElement>("[data-target]");
          if (!page || !target) return;
          const y = () => -gsap.utils.clamp(0, Math.max(0, page.offsetHeight - content.offsetHeight), top(page, target));
          tl.to(page, { y, duration, ease: "power2.inOut" }, at);
        };
        const click = (tl: gsap.core.Timeline, i: number, at: number) => {
          const target = panels[i].querySelector<HTMLElement>("[data-target]");
          if (!target) return;
          tl.to(cursor, { autoAlpha: 1, duration: 0.2 }, at);
          tl.add(() => {
            const p = spot(target);
            gsap.to(cursor, { x: p.x, y: p.y, duration: 0.8, ease: "power2.inOut" });
          }, at);
          tl.to(cursor, { scale: 0.78, duration: 0.09, yoyo: true, repeat: 1, transformOrigin: "20% 10%" }, at + 0.9);
          tl.fromTo(target, { scale: 1 }, { scale: 0.92, duration: 0.09, yoyo: true, repeat: 1 }, at + 0.9);
          tl.add(() => target.setAttribute("data-done", ""), at + 0.95);
          const heart = panels[i].querySelector("[data-heart]");
          if (heart)
            tl.fromTo(heart, { scale: 0, autoAlpha: 1 }, { scale: 1.15, duration: 0.35, ease: "back.out(3)" }, at + 1.2).to(heart, { scale: 0.9, autoAlpha: 0, duration: 0.35, ease: "power1.in" }, at + 1.9);
          tl.to(cursor, { x: "+=60", y: "+=46", duration: 0.9, ease: "power2.inOut" }, at + 1.3);
        };

        /* --- the two of them --- */
        const popNote = (tl: gsap.core.Timeline, who: Speaker, i: number, at: number, hold: number) => {
          tl.add(() => say(who, i), at);
          tl.fromTo(note[who], { autoAlpha: 0, scale: 0.6, y: 0 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: "back.out(1.8)" }, at);
          tl.to(note[who], { autoAlpha: 0, y: -10, duration: 0.3, ease: "power1.in" }, at + hold);
        };
        /** Talking from behind: the head goes with the words in small uneven moves. */
        let seed = 7;
        const rand = () => ((seed = (seed * 9301 + 49297) % 233280), seed / 233280);
        const talkHead = (tl: gsap.core.Timeline, who: Speaker, at: number, duration: number, facing: number) => {
          let t = 0;
          while (t < duration) {
            const d = 0.32 + rand() * 0.3;
            tl.to(head[who], { rotation: facing + (rand() - 0.5) * 1.1, y: rand() * 3, duration: d, ease: "sine.inOut" }, at + t);
            t += d;
          }
        };
        /** The host's open hand: lifts toward the screen and beats with the words. */
        const gesture = (tl: gsap.core.Timeline, at: number, duration: number) => {
          tl.to(hand, { rotation: -8, duration: 0.45, ease: "back.out(2)" }, at);
          let t = 0.5;
          while (t < duration - 0.5) {
            tl.to(hand, { rotation: -3 - rand() * 3, duration: 0.28, ease: "sine.inOut" }, at + t).to(hand, { rotation: -7 - rand() * 3, duration: 0.3, ease: "sine.inOut" }, at + t + 0.28);
            t += 0.62 + rand() * 0.3;
          }
          tl.to(hand, { rotation: 0, duration: 0.6, ease: "sine.inOut" }, at + duration);
        };
        const nod = (tl: gsap.core.Timeline, who: Speaker, at: number, facing: number, times = 2) => {
          for (let k = 0; k < times; k++)
            tl.to(head[who], { y: 6, rotation: facing * 0.8, duration: 0.22, ease: "sine.inOut" }, at + k * 0.5).to(head[who], { y: 0, rotation: facing, duration: 0.26, ease: "sine.inOut" }, at + k * 0.5 + 0.22);
        };

        /** One platform: open it, the host shows it, the client replies as its button is clicked. */
        const beatFor = (i: number, from: number) => {
          const { host: hostLine, guest: guestLine } = meetingBeats[platforms[i].key];
          const hostTalk = 0.8 + hostLine.length * 0.045;
          const guestTalk = 0.7 + guestLine.length * 0.05;
          const reply = 0.35 + hostTalk + 0.35;
          const end = reply + Math.max(guestTalk + 0.9, 3.6);

          const tl = gsap.timeline({ defaults: { ease: "sine.inOut" } });
          gsap.set([note.host, note.guest], { autoAlpha: 0 });
          openTab(tl, from, i);

          // the host turns to the client and talks; the client looks at the screen
          tl.to(head.host, { rotation: 1.4, x: 5, duration: 0.5 }, 0.15);
          tl.to(head.guest, { rotation: -0.5, x: -2, y: 3, duration: 0.6 }, 0.2);
          popNote(tl, "host", i, 0.35, hostTalk + 0.2);
          talkHead(tl, "host", 0.7, hostTalk - 0.3, 1.4);
          gesture(tl, 0.4, hostTalk);

          // the client turns back, nods and replies; the host listens and nods along
          tl.to(head.guest, { rotation: -1.5, x: -6, y: 0, duration: 0.45 }, reply - 0.1);
          popNote(tl, "guest", i, reply, guestTalk + 0.3);
          nod(tl, "guest", reply + 0.15, -1.5, 2);
          talkHead(tl, "guest", reply + 1.1, Math.max(0.4, guestTalk - 0.9), -1.5);
          nod(tl, "host", reply + guestTalk * 0.5, 1.4, 1);
          // down to what gets clicked if it is below the fold, then on down the page
          scrollPage(tl, i, (_, target) => (target.offsetTop + target.offsetHeight > content.offsetHeight - 24 ? target.offsetTop + target.offsetHeight / 2 - content.offsetHeight / 2 : 0), 1.1, 0.9);
          click(tl, i, reply - 0.5);
          scrollPage(tl, i, (page) => page.offsetHeight, reply + 1.5, 1.9);

          // both settle
          tl.to(head.host, { rotation: 0, x: 0, y: 0, duration: 0.7 }, end - 0.6);
          tl.to(head.guest, { rotation: 0, x: 0, y: 0, duration: 0.7 }, end - 0.5);
          tl.set({}, {}, end + 0.4);
          return tl;
        };

        let current = 0;
        let beat: gsap.core.Timeline | null = null;
        let bar: gsap.core.Tween | null = null;
        let running = false;
        const play = (i: number) => {
          beat?.kill();
          bar?.kill();
          const from = current;
          current = i;
          setActive(i);
          beat = beatFor(i, from);
          beat.eventCallback("onComplete", () => play((i + 1) % platforms.length));
          gsap.set(bars, { scaleX: 0 });
          bar = gsap.fromTo(bars[i], { scaleX: 0 }, { scaleX: 1, duration: beat.duration(), ease: "none" });
          if (!running) {
            beat.pause();
            bar.pause();
          }
        };

        /* --- idle: heads sway, the sign swings on its pin, the radio plays --- */
        const idle: gsap.core.Animation[] = [
          gsap.fromTo(sway.host, { rotation: -0.3 }, { rotation: 0.35, svgOrigin: PIVOT.host, duration: 2.9, ease: "sine.inOut", yoyo: true, repeat: -1 }),
          gsap.fromTo(sway.guest, { rotation: 0.3 }, { rotation: -0.35, svgOrigin: PIVOT.guest, duration: 3.4, ease: "sine.inOut", yoyo: true, repeat: -1 }),
          gsap.fromTo(sign, { rotation: -1.2 }, { rotation: 1.2, duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1 }),
          ...tunes.map((el, k) =>
            gsap.fromTo(
              el,
              { x: 0, y: 0, opacity: 0, scale: 0.6, rotation: -10 },
              {
                keyframes: { opacity: [0, 1, 1, 0], ease: "none" },
                x: TUNES[k].dx,
                y: -170,
                scale: 1.1,
                rotation: 12,
                duration: 2.8,
                ease: "sine.out",
                repeat: -1,
                repeatDelay: 1.4,
                delay: k * 1.4,
                transformOrigin: "50% 50%",
              },
            ),
          ),
        ];
        idle.forEach((a) => a.pause());

        /* --- run only once entered, on screen and with the tab visible --- */
        let entered = false;
        let onScreen = true;
        const sync = () => {
          running = entered && onScreen && !document.hidden;
          [beat, bar, ...idle].forEach((a) => a && (running ? a.resume() : a.pause()));
        };
        const st = ScrollTrigger.create({ trigger: root, start: "top bottom", end: "bottom top", onToggle: (self) => ((onScreen = self.isActive), sync()) });
        document.addEventListener("visibilitychange", sync);

        // the laptop wakes: the company film on its screen gives way to the browser
        let wake: gsap.core.Tween | undefined;
        const stopWaiting = afterIntro(() => {
          wake = gsap.to(screen, { autoAlpha: 1, scale: 1, duration: 0.8, delay: 0.9, ease: "back.out(1.4)", onComplete: () => ((entered = true), play(0), sync()) });
        });

        // (beats and clicks are not recorded in the matchMedia context, which would keep every
        // tween of a page left open for hours: the cleanup below kills them by target instead)
        go.current = (i) => {
          if (!entered) return;
          play(i);
          sync();
        };

        /* --- hover (mouse) or tap on the sign: it swings --- */
        const swing = () => void gsap.fromTo(signKick, { rotation: 7 }, { rotation: 0, duration: 2.2, ease: "elastic.out(1.1, 0.25)", overwrite: true });
        const hit = one<SVGRectElement>("[data-sign-hit]");
        hit.addEventListener("pointerenter", swing);
        hit.addEventListener("pointerdown", swing);

        return () => {
          stopWaiting();
          st.kill();
          wake?.kill();
          beat?.kill();
          bar?.kill();
          const moved = [head.host, head.guest, hand, signKick, cursor, note.host, note.guest, ...bars, ...panels, ...q("[data-page], [data-target], [data-heart]")];
          gsap.killTweensOf(moved);
          gsap.set([head.host, head.guest, hand, signKick, ...bars], { clearProps: "transform" });
          document.removeEventListener("visibilitychange", sync);
          hit.removeEventListener("pointerenter", swing);
          hit.removeEventListener("pointerdown", swing);
          go.current = null;
        };
      });
    },
    { scope: ref },
  );

  const pick = (i: number) => (go.current ? go.current(i) : setActive(i));
  const current = platforms[active];

  return (
    <div ref={ref}>
      <div role="img" aria-label={alt} title={alt} className="@container relative w-full touch-manipulation" style={{ aspectRatio: `${VIEW.w} / ${VIEW.h}` }}>
        {/* the room, the radio's tune and the sign */}
        <svg aria-hidden="true" viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`} className="pointer-events-none absolute inset-0 size-full overflow-visible">
          <ellipse cx={1050} cy={1665} rx={900} ry={26} fill="rgb(61 41 20 / 0.14)" style={{ filter: "blur(14px)" }} />
          <Img b={IMG.base} />
          <ellipse cx={LAPTOP.x} cy={LAPTOP.y - 6} rx={370} ry={12} fill="rgb(61 31 12 / 0.35)" style={{ filter: "blur(6px)" }} />
          <Img b={IMG.laptop} />
          {TUNES.map((t, k) => (
            <text key={k} data-tune x={t.x} y={t.y} fontSize={72} fontWeight={700} fill={t.color} opacity={0} style={{ fontFamily: "var(--font-instrument), system-ui, sans-serif" }}>
              {t.glyph}
            </text>
          ))}
          <g data-sign>
            <g data-sign-kick>
              <Img b={IMG.sign} />
            </g>
          </g>
        </svg>

        {/* the laptop's screen: a live browser; hovered (tapped on phones and tablets, where it fills the picture's width), it pops out of the laptop so the pages read */}
        <div
          ref={screenBox}
          data-zoomed={zoomed ? "" : undefined}
          className={cn(
            "absolute origin-[50%_60%] overflow-hidden rounded-[0.4%] transition-[scale,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none lg:origin-[50%_85%]",
            "lg:hover:z-20 lg:hover:scale-[2.1] lg:hover:rounded-[4px] lg:hover:shadow-[0_18px_40px_rgb(61_41_20/0.35)]",
            zoomed ? "z-20 scale-[3.3] rounded-[2px] shadow-[0_6px_14px_rgb(61_41_20/0.35)] lg:scale-[2.1]" : "z-[1]",
          )}
          style={{ left: px(SCREEN.x), top: py(SCREEN.y), width: `${(SCREEN.w / VIEW.w) * 100}%`, height: `${(SCREEN.h / VIEW.h) * 100}%` }}
        >
          <div data-screen className="size-full">
            <ScaledStage width={BROWSER.w} height={BROWSER.h}>
              <Browser active={active} onPick={pick} />
            </ScaledStage>
          </div>
          {/* shut, the whole screen is one tap target (its tabs are too small to hit); not needed where hovering opens it */}
          {!zoomed && (
            <button type="button" tabIndex={-1} aria-hidden="true" onClick={open} className="absolute inset-0 cursor-pointer lg:[@media(hover:hover)]:hidden" />
          )}
        </div>
        {zoomed && (
          // (on the opened screen's top right corner, which is further in at lg; the ::before widens it to a 48px target)
          <button
            ref={cross}
            type="button"
            aria-label="Close the laptop screen"
            onClick={shut}
            className="absolute top-[-5.7%] right-0 z-30 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-ink-warm text-white shadow-[0_3px_8px_rgb(61_41_20/0.35)] before:absolute before:-inset-2 before:content-[''] lg:top-[4.1%] lg:right-[18.3%] lg:translate-x-1/2 lg:[@media(hover:hover)]:hidden"
          >
            <svg aria-hidden="true" viewBox="0 0 12 12" width="12" height="12">
              <path d="m2 2 8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        )}

        {/* the two of them, over the screen's edges */}
        <svg aria-hidden="true" viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`} className="pointer-events-none absolute inset-0 size-full overflow-visible">
          <g data-sway="host">
            <g data-head="host">
              <Img b={IMG.host} />
            </g>
          </g>
          <g data-sway="guest">
            <g data-head="guest">
              <Img b={IMG.guest} />
            </g>
          </g>
          <g data-hand>
            <Img b={IMG.hand} />
          </g>
          <rect data-sign-hit x={IMG.sign.x} y={IMG.sign.y} width={IMG.sign.w} height={IMG.sign.h} fill="transparent" pointerEvents="all" />
        </svg>

        {/* the speech notes (the host's first line is the still frame) */}
        {(["host", "guest"] as const).map((who) => (
          <div key={who} aria-hidden="true" className="pointer-events-none absolute -translate-y-full" style={{ ...NOTE_AT[who], maxWidth: who === "host" ? "44%" : "33%" }}>
            <div
              data-note={who}
              className="relative w-max max-w-full rounded-[1.1em] border-2 border-[#ead9bf] bg-[#fffaf1] px-[1em] py-[0.6em] font-inter text-[clamp(11px,2.3cqw,15px)] leading-[1.3] font-semibold tracking-[-0.2px] text-[#1b2150] shadow-[0_8px_18px_rgb(61_41_20/0.2)]"
              style={who === "guest" ? { opacity: 0, visibility: "hidden" } : undefined}
            >
              <span data-note-text={who}>{meetingBeats.google[who]}</span>
              <span
                className={cn("absolute -bottom-[0.45em] size-[0.85em] rotate-45 border-r-2 border-b-2 border-[#ead9bf] bg-[#fffaf1]", who === "host" ? "left-[1.4em]" : "left-[30%]")}
              />
            </div>
          </div>
        ))}
      </div>

      {/* the platforms: jump to one, or open the real page */}
      <div className="mt-3 flex flex-col items-center gap-2.5 sm:mt-4">
        <div data-chips role="group" aria-label="Show Creative Thinks Media on" className="flex flex-wrap justify-center gap-1.5">
          {platforms.map((p, i) => (
            <button
              key={p.key}
              type="button"
              aria-pressed={active === i}
              onClick={() => pick(i)}
              className="relative flex h-9 cursor-pointer items-center gap-1.5 overflow-hidden rounded-full bg-[#fffaf1]/70 px-3 font-inter text-[13px] font-semibold text-stone shadow-[0_2px_6px_rgb(61_41_20/0.1)] ring-1 ring-[#e6d8c2] transition-[background-color,color,box-shadow,transform] duration-300 outline-none hover:-translate-y-0.5 hover:bg-[#fffaf1] focus-visible:ring-2 focus-visible:ring-brand-red aria-pressed:bg-white aria-pressed:text-ink-warm aria-pressed:ring-[#d9c4a4] sm:px-2.5"
            >
              <Favicon k={p.key} className="scale-125" />
              {/* X's logo is its name: written out too, it reads "X X" */}
              {p.key === "x" ? <span className="sr-only">{p.label}</span> : p.label}
              <span aria-hidden="true" data-chip-bar className="absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 bg-brand-red" />
            </button>
          ))}
        </div>
        <a
          href={current.href} title={`Find us on ${current.label}`}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center gap-1 font-inter text-[13px] font-medium text-terracotta-deep underline-offset-4 hover:underline"
        >
          Find us on {current.label}
          <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
            ↗
          </span>
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>
    </div>
  );
}

export default HeroMeeting;
