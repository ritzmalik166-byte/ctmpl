"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { afterIntro } from "@/lib/helpers/afterIntro";
import ScaledStage from "@/features/about/components/ScaledStage";
import baseImg from "@/public/images/website/contact/desk/base.webp";
import headImg from "@/public/images/website/contact/desk/head.webp";
import browsImg from "@/public/images/website/contact/desk/brows.webp";
import lidLHalf from "@/public/images/website/contact/desk/lid-l-half.webp";
import lidLClosed from "@/public/images/website/contact/desk/lid-l-closed.webp";
import lidRHalf from "@/public/images/website/contact/desk/lid-r-half.webp";
import lidRClosed from "@/public/images/website/contact/desk/lid-r-closed.webp";
import mouthClosed from "@/public/images/website/contact/desk/mouth-closed.webp";
import mouthSmall from "@/public/images/website/contact/desk/mouth-small.webp";
import mouthMid from "@/public/images/website/contact/desk/mouth-mid.webp";
import mouthOpen from "@/public/images/website/contact/desk/mouth-open.webp";
import mouthWide from "@/public/images/website/contact/desk/mouth-wide.webp";
import mouthOo from "@/public/images/website/contact/desk/mouth-oo.webp";
import fingersImg from "@/public/images/website/contact/desk/fingers.webp";
import { deskCards, deskChannels, type DeskChannel } from "../constants/contact.constants";
import { CARD, DeskCards, KEYS, SOCIALS } from "./Hero.Cards";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/*
 * The front desk ("contact-us.png", 1122 × 1402), cut into layers in
 * public/images/website/contact/desk by scripts/contact/cut.py: the picture
 * with her head lifted off, the head (brows painted out, fading into the
 * neck), the brows, a half-shut and a shut lid per eye, three mouth shapes
 * warped from her painted smile, and the fingers of her left hand on the
 * keys. All are drawn in the creative's own pixels; the view adds room on the
 * right for the cards.
 */
const VIEW = { x: -20, y: -10, w: 1300, h: 1420 };

type Box = { src: string; x: number; y: number; w: number; h: number };
const box = (src: { src: string }, x: number, y: number, w: number, h: number): Box => ({ src: src.src, x, y, w, h });
const IMG = {
  base: box(baseImg, 0, 0, 1122, 1402),
  head: box(headImg, 380, 18, 300, 284),
  brows: box(browsImg, 520, 124, 106, 34),
  fingers: box(fingersImg, 586, 616, 60, 56),
};
const LIDS = {
  half: [box(lidLHalf, 518, 141, 52, 28), box(lidRHalf, 586, 151, 42, 24)],
  closed: [box(lidLClosed, 518, 141, 52, 28), box(lidRClosed, 586, 151, 42, 24)],
};
/**
 * Her mouth, from shut to wide open: lips closed, just parted and half parted
 * (the lower lip risen to the upper), "rest" = her smile as painted (no frame
 * on top), then the jaw dropped a little and a lot (the chin goes down with
 * it); "oo" rounds the lips, pulling the corners in. All are remapped from the
 * painted face by scripts/contact/cut.py, so they keep her own lips.
 */
const LEVELS = ["closed", "small", "mid", "rest", "open", "wide"] as const;
type Shape = (typeof LEVELS)[number] | "oo";
const MB = [512, 196, 106, 84] as const;
const MOUTHS: { shape: Exclude<Shape, "rest">; b: Box }[] = [
  { shape: "closed", b: box(mouthClosed, ...MB) },
  { shape: "small", b: box(mouthSmall, ...MB) },
  { shape: "mid", b: box(mouthMid, ...MB) },
  { shape: "open", b: box(mouthOpen, ...MB) },
  { shape: "wide", b: box(mouthWide, ...MB) },
  { shape: "oo", b: box(mouthOo, ...MB) },
];
/** The vowel each syllable opens to, and how often: "a"/"o" open wide, "e"/"i" half, "oo"/"w" round. */
const VOWELS: [Shape, number][] = [
  ["wide", 0.22],
  ["open", 0.3],
  ["mid", 0.18],
  ["oo", 0.14],
  ["rest", 0.16],
];
/** Consonants after a vowel: lips shut (m, b, p), nearly shut (f, v, s) or barely moving (t, d, n, l). */
const CONSONANTS: [Shape, number][] = [
  ["closed", 0.3],
  ["small", 0.4],
  ["mid", 0.3],
];

/** Her head turns on her neck. */
const NECK = "560 285";

/** The cards hang top right, over the laptop they pop out of. */
const CARD_BOX = { x: 700, y: 20, w: 560 };
const px = (x: number) => `${((x - VIEW.x) / VIEW.w) * 100}%`;
const py = (y: number) => `${((y - VIEW.y) / VIEW.h) * 100}%`;

/** The link under the chips, for the channel on. */
const LINKS: Record<DeskChannel, { label: string; href: string; external?: boolean }> = {
  call: { label: `Call ${deskCards.call.numbers[0].label}`, href: `tel:${deskCards.call.numbers[0].dial}` },
  email: { label: `Write to ${deskCards.email.to}`, href: deskCards.email.href },
  visit: { label: "Get directions on Google Maps", href: deskCards.visit.href, external: true },
  follow: { label: `Follow ${deskCards.follow.handle} on Instagram`, href: SOCIALS[0].href, external: true },
};

function Img({ b }: { b: Box }) {
  return <image href={b.src} x={b.x} y={b.y} width={b.w} height={b.h} preserveAspectRatio="none" />;
}

/**
 * 01 · Contact hero scene: the front desk.
 *
 * Our front-desk lead, in her armchair with the laptop on her knee, tells you
 * the ways to reach us, one at a time, in a speech note by her head; for each,
 * a card pops out of the laptop and plays it out:
 * - Call: she dials the number on the keypad, the call button rings, and the
 *   call connects with its timer running;
 * - Email: she types the address, the subject and a note, and sends it;
 * - Visit: the route draws across a map of Sector 142 as a car drives it, and
 *   the studio's pin drops;
 * - Follow: Instagram, LinkedIn, YouTube, Facebook and X, followed one by one.
 * She talks with her lips in time (whole mouth shapes, switched like
 * syllables), her head goes with the words, her brows lift on the friendly
 * lines, her fingers tap the keys while she types, and she blinks on her own
 * clock (now and then twice, and at the end of a line).
 *
 * The chips under the picture jump to a channel (each one's bar fills while
 * it is on) and the link beside them calls, mails, maps or follows for real.
 * Runs only on screen with the tab visible. Reduced motion: the still picture;
 * the chips still switch the card and the note.
 */
function HeroDesk({ alt }: { alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const go = useRef<((i: number) => void) | null>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const q = gsap.utils.selector(root);
      const one = <T extends Element = HTMLElement>(sel: string) => root.querySelector<T>(sel)!;

      const cards = deskChannels.map((c) => one(`[data-card='${c.key}']`));
      const note = one("[data-note]");
      const noteLines = q("[data-note-line]") as HTMLElement[];
      const bars = q("[data-chip-bar]") as HTMLElement[];

      const sayLine = (i: number) => deskChannels[i].line.forEach((t, k) => void (noteLines[k].textContent = t));

      const mm = gsap.matchMedia();

      /* ---------------- reduced motion: a still picture whose chips still switch the card ---------------- */
      mm.add("(prefers-reduced-motion: reduce)", () => {
        const still = (i: number) => {
          setActive(i);
          cards.forEach((c, j) => gsap.set(c, { autoAlpha: j === i ? 1 : 0 }));
          sayLine(i);
        };
        still(0);
        go.current = still;
        return () => (go.current = null);
      });

      /* ---------------- motion ---------------- */
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const head = one<SVGGElement>("[data-head]");
        const sway = one<SVGGElement>("[data-sway]");
        const brows = one<SVGGElement>("[data-brows]");
        const mouths = q("[data-mouth]") as unknown as SVGGElement[];
        const half = one<SVGGElement>("[data-lids='half']");
        const shut = one<SVGGElement>("[data-lids='closed']");
        const fingers = one<SVGGElement>("[data-fingers]");

        // svg origins up front: changing one mid-transform shifts the element
        gsap.set([head, sway], { svgOrigin: NECK });
        gsap.set(note, { autoAlpha: 0, scale: 0.6, transformOrigin: "88% 100%" });
        gsap.set(cards, { transformOrigin: "22% 115%" });

        let seed = 5;
        const rand = () => ((seed = (seed * 9301 + 49297) % 233280), seed / 233280);

        /* --- her face --- */
        const blink = () =>
          gsap
            .timeline()
            .set(half, { opacity: 1 }, 0)
            .set(half, { opacity: 0 }, 0.05)
            .set(shut, { opacity: 1 }, 0.05)
            .set(shut, { opacity: 0 }, 0.15)
            .set(half, { opacity: 1 }, 0.15)
            .set(half, { opacity: 0 }, 0.22);
        const shapeAt = (tl: gsap.core.Timeline, shape: Shape, t: number) => mouths.forEach((m) => tl.set(m, { opacity: m.dataset.shape === shape ? 1 : 0 }, t));
        const pick = (table: [Shape, number][]) => {
          let r = rand();
          for (const [shape, w] of table) if ((r -= w) <= 0) return shape;
          return table[0][0];
        };
        const level = (shape: Shape) => (shape === "oo" ? 3 : LEVELS.indexOf(shape));
        /**
         * Lips in time, at the pace of drawn animation (a shape holds for ~2–3 frames at 30 fps,
         * never blended): each syllable opens to its vowel, passing through one in-between shape
         * when the jump is big, holds it, then closes for its consonant; now and then the lips
         * rest together between words. The head goes with the phrases.
         */
        const talk = (tl: gsap.core.Timeline, at: number, duration: number) => {
          let t = 0;
          let now: Shape = "rest";
          const show = (shape: Shape, hold: number) => {
            if (shape !== now) shapeAt(tl, shape, at + t);
            now = shape;
            t += hold;
          };
          const go = (target: Shape, hold: number) => {
            const from = level(now);
            const to = level(target);
            if (Math.abs(to - from) >= 3) show(LEVELS[Math.round((from + to) / 2)], 0.05);
            show(target, hold);
          };
          while (t < duration) {
            go(pick(VOWELS), 0.1 + rand() * 0.06);
            if (rand() < 0.65) go(pick(CONSONANTS), 0.07 + rand() * 0.04);
            if (rand() < 0.1) go("closed", 0.14 + rand() * 0.08);
          }
          go("rest", 0);
          // the head: small uneven moves with the phrases, then a nod to finish
          let h = 0;
          while (h < duration - 0.3) {
            const d = 0.34 + rand() * 0.3;
            tl.to(head, { rotation: (rand() - 0.45) * 1.6, y: rand() * 2.5, duration: d, ease: "sine.inOut" }, at + h);
            h += d;
          }
          tl.to(head, { rotation: -1.1, y: 3, duration: 0.24, ease: "sine.inOut" }, at + duration)
            .to(head, { rotation: 0, y: 0, duration: 0.45, ease: "sine.inOut" }, at + duration + 0.24)
            .add(blink(), at + duration + 0.35);
        };
        const browsUp = (tl: gsap.core.Timeline, at: number) =>
          tl.to(brows, { y: -4, duration: 0.22, ease: "back.out(2)" }, at).to(brows, { y: 0, duration: 0.45, ease: "power2.inOut" }, at + 0.9);
        /** Her fingers tap the keys for as long as she types. */
        const typing = (tl: gsap.core.Timeline, at: number, duration: number) => {
          let t = 0;
          while (t < duration) {
            const d = 0.07 + rand() * 0.06;
            tl.to(fingers, { y: -1.6 - rand() * 1.2, duration: d, ease: "power1.out" }, at + t).to(fingers, { y: 0, duration: d, ease: "power1.in" }, at + t + d);
            t += d * 2 + rand() * 0.05;
          }
        };
        const typeInto = (tl: gsap.core.Timeline, el: Element, text: string, at: number, duration: number, onChar?: (c: string, t: number) => void) => {
          el.textContent = "";
          const s = { n: 0 };
          tl.to(s, { n: text.length, duration, ease: "none", onUpdate: () => void (el.textContent = text.slice(0, Math.round(s.n))) }, at);
          if (onChar) [...text].forEach((c, k) => onChar(c, at + ((k + 1) / text.length) * duration));
        };

        /* --- the cards --- */
        const callCard = (tl: gsap.core.Timeline) => {
          const card = cards[0];
          const status = card.querySelector("[data-call-status]")!;
          const number = card.querySelector("[data-call-number]")!;
          const btn = card.querySelector("[data-call-btn]")!;
          const rings = card.querySelectorAll("[data-ring]");
          const keys = Object.fromEntries(KEYS.map((k) => [k, card.querySelector(`[data-key='${k}']`)!]));
          status.textContent = "Dialling…";
          gsap.set(rings, { opacity: 0, scale: 1 });
          const dial = deskCards.call.numbers[0].label;
          typeInto(tl, number, dial, 0.9, 1.8, (c, t) => {
            const key = keys[c === "+" ? "0" : c];
            if (key) tl.fromTo(key, { backgroundColor: "#f2b39f", scale: 0.88 }, { backgroundColor: "#f1e7d8", scale: 1, duration: 0.28, ease: "power2.out", immediateRender: false }, t - 0.04);
          });
          typing(tl, 0.9, 1.8);
          tl.to(btn, { scale: 0.84, duration: 0.1, yoyo: true, repeat: 1 }, 2.95);
          tl.call(() => void (status.textContent = "Ringing…"), [], 3.05);
          tl.fromTo(rings, { opacity: 0.8, scale: 1 }, { opacity: 0, scale: 1.9, duration: 0.9, stagger: 0.3, repeat: 1, ease: "power1.out", immediateRender: false }, 3.1);
          const clock = { s: 0 };
          tl.call(() => void (status.textContent = "Connected · 00:00"), [], 5.1);
          tl.to(clock, { s: 3, duration: 3, ease: "none", onUpdate: () => void (status.textContent = `Connected · 00:0${Math.floor(clock.s)}`) }, 5.1);
          return 8.4;
        };
        const emailCard = (tl: gsap.core.Timeline) => {
          const card = cards[1];
          const { to, subject, body } = deskCards.email;
          const caret = card.querySelector("[data-caret]")!;
          const send = card.querySelector("[data-mail-send]")!;
          const plane = card.querySelector("[data-mail-plane]")!;
          const sent = card.querySelector("[data-mail-sent]")!;
          gsap.set(sent, { opacity: 0, scale: 1.6 });
          gsap.set(plane, { x: 0, y: 0, opacity: 1 });
          typeInto(tl, card.querySelector("[data-mail-to]")!, to, 0.9, 1.1);
          typeInto(tl, card.querySelector("[data-mail-subject]")!, subject, 2.1, 0.75);
          typeInto(tl, card.querySelector("[data-mail-body]")!, body, 2.95, 2.6);
          tl.set(caret, { opacity: 1 }, 2.95).to(caret, { opacity: 0, duration: 0.01, repeat: 7, yoyo: true, repeatDelay: 0.33 }, 5.6).set(caret, { opacity: 0 }, 6.3);
          typing(tl, 0.9, 1.1);
          typing(tl, 2.1, 0.75);
          typing(tl, 2.95, 2.6);
          tl.to(send, { scale: 0.9, duration: 0.1, yoyo: true, repeat: 1 }, 6.0);
          tl.to(plane, { x: 70, y: -150, opacity: 0, rotation: -10, duration: 0.8, ease: "power2.in" }, 6.15);
          tl.to(sent, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2.6)" }, 6.4);
          tl.set(plane, { x: 0, y: 0, rotation: 0 }, 7.2).to(plane, { opacity: 1, duration: 0.3 }, 7.2);
          return 8.2;
        };
        const visitCard = (tl: gsap.core.Timeline) => {
          const card = cards[2];
          const route = card.querySelector<SVGPathElement>("[data-route]")!;
          const car = card.querySelector("[data-car]")!;
          const pin = card.querySelector("[data-pin]")!;
          const info = card.querySelector("[data-visit-info]")!;
          const directions = card.querySelector("[data-directions]")!;
          gsap.set(route, { strokeDasharray: 1, strokeDashoffset: 1 });
          gsap.set(pin, { y: -40, opacity: 0 });
          gsap.set(car, { opacity: 0 });
          gsap.set(info, { opacity: 0, y: 10 });
          const len = route.getTotalLength();
          const drive = { p: 0 };
          const place = () => {
            const a = route.getPointAtLength(drive.p * len);
            const b = route.getPointAtLength(Math.min(len, drive.p * len + 1));
            gsap.set(car, { x: a.x, y: a.y, rotation: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI });
          };
          tl.add(() => {
            drive.p = 0;
            place();
          }, 0);
          tl.to(pin, { y: 0, opacity: 1, duration: 0.55, ease: "bounce.out" }, 0.8);
          tl.to(car, { opacity: 1, duration: 0.2 }, 1.3);
          tl.to(route, { strokeDashoffset: 0, duration: 2.6, ease: "power1.inOut" }, 1.3);
          tl.to(drive, { p: 1, duration: 2.6, ease: "power1.inOut", onUpdate: place }, 1.3);
          tl.to(car, { opacity: 0, duration: 0.25 }, 3.9);
          tl.fromTo(pin, { scale: 1 }, { scale: 1.25, duration: 0.18, yoyo: true, repeat: 3, svgOrigin: "236 50", immediateRender: false }, 3.9);
          tl.to(info, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 4.1);
          tl.fromTo(directions, { scale: 1 }, { scale: 1.08, duration: 0.25, yoyo: true, repeat: 3, ease: "sine.inOut", immediateRender: false }, 4.8);
          return 7.4;
        };
        const followCard = (tl: gsap.core.Timeline) => {
          const card = cards[3];
          const rows = [...card.querySelectorAll("[data-row]")];
          rows.forEach((row) => {
            gsap.set(row.querySelector("[data-follow-btn]"), { backgroundColor: "#d9483b" });
            gsap.set(row.querySelector("[data-follow-off]"), { opacity: 1, y: 0 });
            gsap.set(row.querySelector("[data-follow-on]"), { opacity: 0, y: 10 });
            gsap.set(row.querySelector("[data-heart]"), { opacity: 0, y: 0, scale: 0.5 });
          });
          tl.fromTo(rows, { opacity: 0, x: 18 }, { opacity: 1, x: 0, duration: 0.4, stagger: 0.08, ease: "power3.out" }, 0.55);
          rows.forEach((row, k) => {
            const t = 1.7 + k * 0.62;
            const btn = row.querySelector("[data-follow-btn]");
            tl.to(btn, { scale: 0.9, duration: 0.09, yoyo: true, repeat: 1 }, t)
              .to(btn, { backgroundColor: "#ece3d4", duration: 0.25 }, t + 0.1)
              .to(row.querySelector("[data-follow-off]"), { opacity: 0, y: -10, duration: 0.22 }, t + 0.1)
              .to(row.querySelector("[data-follow-on]"), { opacity: 1, y: 0, duration: 0.25, ease: "back.out(2)" }, t + 0.16)
              .fromTo(row.querySelector("[data-heart]"), { opacity: 0, y: 0, scale: 0.5 }, { keyframes: { opacity: [0, 1, 1, 0] }, y: -22, scale: 1.2, duration: 0.9, ease: "power1.out", immediateRender: false }, t + 0.12);
          });
          typing(tl, 1.6, 3.0);
          return 7.6;
        };
        const CARD_RUN: Record<DeskChannel, (tl: gsap.core.Timeline) => number> = { call: callCard, email: emailCard, visit: visitCard, follow: followCard };

        /** One channel: its card pops out of the laptop as she says her line, then plays out. */
        const beatFor = (i: number, from: number) => {
          const channel = deskChannels[i];
          const tl = gsap.timeline();
          // (a jump can land mid-switch: anything but the outgoing card goes at once)
          cards.forEach((c, j) => j !== from && j !== i && gsap.set(c, { autoAlpha: 0 }));
          if (from !== i) tl.to(cards[from], { autoAlpha: 0, scale: 0.7, rotation: 4, y: 40, duration: 0.3, ease: "power2.in" }, 0);
          tl.fromTo(cards[i], { autoAlpha: 0, scale: 0.35, rotation: -7, y: 80 }, { autoAlpha: 1, scale: 1, rotation: 0, y: 0, duration: 0.65, ease: "back.out(1.5)" }, from !== i ? 0.22 : 0);
          const end = CARD_RUN[channel.key](tl);

          // her line
          const speak = 0.7 + channel.line.join(" ").length * 0.052;
          tl.add(() => sayLine(i), 0.15);
          tl.fromTo(note, { autoAlpha: 0, scale: 0.6, y: 0 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: "back.out(1.8)" }, 0.15);
          talk(tl, 0.3, speak);
          if (channel.brows) browsUp(tl, 0.35);
          tl.to(note, { autoAlpha: 0, y: -10, duration: 0.3, ease: "power1.in" }, Math.max(speak + 1.6, end - 1.2));
          tl.set({}, {}, end);
          return tl;
        };

        let current = 0;
        let beat: gsap.core.Timeline | null = null;
        let bar: gsap.core.Tween | null = null;
        let running = false;
        const play = (i: number) => {
          beat?.kill();
          bar?.kill();
          gsap.set(mouths, { opacity: 0 });
          gsap.set([head, brows, fingers], { rotation: 0, x: 0, y: 0 });
          const from = current;
          current = i;
          setActive(i);
          beat = beatFor(i, from);
          beat.eventCallback("onComplete", () => play((i + 1) % deskChannels.length));
          gsap.set(bars, { scaleX: 0 });
          bar = gsap.fromTo(bars[i], { scaleX: 0 }, { scaleX: 1, duration: beat.duration(), ease: "none" });
          if (!running) {
            beat.pause();
            bar.pause();
          }
        };

        /* --- idle: her head sways a touch --- */
        const idle = gsap.fromTo(sway, { rotation: -0.35 }, { rotation: 0.4, svgOrigin: NECK, duration: 3.1, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true });

        /* --- blinks on her own clock: 2–5.5 s apart, now and then a double --- */
        let blinkCall: gsap.core.Tween | undefined;
        const nextBlink = () => {
          blinkCall = gsap.delayedCall(2 + Math.random() * 3.5, () => {
            if (running) {
              blink();
              if (Math.random() < 0.16) gsap.delayedCall(0.3, blink);
            }
            nextBlink();
          });
        };

        /* --- run only once entered, on screen and with the tab visible --- */
        let entered = false;
        let onScreen = true;
        const sync = () => {
          running = entered && onScreen && !document.hidden;
          [beat, bar, idle].forEach((a) => a && (running ? a.resume() : a.pause()));
        };
        const st = ScrollTrigger.create({ trigger: root, start: "top bottom", end: "bottom top", onToggle: (self) => ((onScreen = self.isActive), sync()) });
        document.addEventListener("visibilitychange", sync);

        // the first card waits for the page's entrance
        gsap.set(cards, { autoAlpha: 0 });
        let start: gsap.core.Tween | undefined;
        const stopWaiting = afterIntro(() => {
          start = gsap.delayedCall(0.9, () => {
            entered = true;
            play(0);
            sync();
            nextBlink();
          });
        });

        // (beats are not recorded in the matchMedia context, which would keep every tween of a
        // page left open for hours: the cleanup below kills them by target instead)
        go.current = (i) => {
          if (!entered) return;
          play(i);
          sync();
        };

        return () => {
          stopWaiting();
          st.kill();
          start?.kill();
          blinkCall?.kill();
          beat?.kill();
          bar?.kill();
          idle.kill();
          gsap.killTweensOf([head, brows, fingers, half, shut, note, ...mouths, ...bars, ...cards, ...q("[data-card] *")]);
          gsap.set([head, sway, brows, fingers, ...bars], { clearProps: "transform" });
          document.removeEventListener("visibilitychange", sync);
          go.current = null;
        };
      });
    },
    { scope: ref },
  );

  const pick = (i: number) => (go.current ? go.current(i) : setActive(i));
  const link = LINKS[deskChannels[active].key];

  return (
    <div ref={ref}>
      <div role="img" aria-label={alt} title={alt} className="@container relative w-full" style={{ aspectRatio: `${VIEW.w} / ${VIEW.h}` }}>
        <svg aria-hidden="true" viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`} className="pointer-events-none absolute inset-0 size-full overflow-visible">
          {/* the floor under the armchair */}
          <ellipse cx={600} cy={1372} rx={500} ry={24} fill="rgb(61 41 20 / 0.16)" style={{ filter: "blur(14px)" }} />
          <Img b={IMG.base} />
          <g data-fingers>
            <Img b={IMG.fingers} />
          </g>
          <g data-sway>
            <g data-head>
              <Img b={IMG.head} />
              <g data-brows>
                <Img b={IMG.brows} />
              </g>
              {MOUTHS.map((m) => (
                <g key={m.shape} data-mouth data-shape={m.shape} opacity={0}>
                  <Img b={m.b} />
                </g>
              ))}
              {(["half", "closed"] as const).map((state) => (
                <g key={state} data-lids={state} opacity={0}>
                  {LIDS[state].map((b) => (
                    <Img key={b.src} b={b} />
                  ))}
                </g>
              ))}
            </g>
          </g>
        </svg>

        {/* her speech note, by her head (her first line is the still frame) */}
        <div aria-hidden="true" className="pointer-events-none absolute -translate-y-full" style={{ right: `${((VIEW.x + VIEW.w - 452) / VIEW.w) * 100}%`, top: py(196), maxWidth: "40%" }}>
          <div
            data-note
            className="relative w-max max-w-full rounded-[1.1em] border-2 border-[#ead9bf] bg-[#fffaf1] px-[1em] py-[0.6em] font-instrument text-[clamp(11px,2.4cqw,17px)] leading-[1.25] font-bold text-[#1b2150] shadow-[0_8px_18px_rgb(61_41_20/0.2)]"
          >
            {deskChannels[0].line.map((t, k) => (
              <span key={k} data-note-line className="block whitespace-nowrap">
                {t}
              </span>
            ))}
            <span className="absolute right-[1.2em] -bottom-[0.45em] size-[0.85em] rotate-45 border-r-2 border-b-2 border-[#ead9bf] bg-[#fffaf1]" />
          </div>
        </div>

        {/* the cards, popping out of her laptop */}
        <div className="absolute" style={{ left: px(CARD_BOX.x), top: py(CARD_BOX.y), width: `${(CARD_BOX.w / VIEW.w) * 100}%` }}>
          <ScaledStage width={CARD.w} height={CARD.h}>
            <DeskCards />
          </ScaledStage>
        </div>
      </div>

      {/* the ways in: jump to one, or use it for real */}
      <div className="mt-3 flex flex-col items-center gap-2.5 sm:mt-4">
        <div role="group" aria-label="Show how to reach us by" className="flex flex-wrap justify-center gap-1.5 sm:gap-2">
          {deskChannels.map((c, i) => (
            <button
              key={c.key}
              type="button"
              aria-pressed={active === i}
              onClick={() => pick(i)}
              className="relative flex h-9 cursor-pointer items-center overflow-hidden rounded-full bg-[#fffaf1]/70 px-4 font-inter text-[13px] font-semibold text-stone shadow-[0_2px_6px_rgb(61_41_20/0.1)] ring-1 ring-[#e6d8c2] transition-[background-color,color,box-shadow,transform] duration-300 outline-none hover:-translate-y-0.5 hover:bg-[#fffaf1] focus-visible:ring-2 focus-visible:ring-brand-red aria-pressed:bg-white aria-pressed:text-ink-warm aria-pressed:ring-[#d9c4a4]"
            >
              {c.chip}
              <span aria-hidden="true" data-chip-bar className="absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 bg-brand-red" />
            </button>
          ))}
        </div>
        <a
          href={link.href} title={link.label}
          {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className="group inline-flex items-center gap-1 font-inter text-[13px] font-medium text-terracotta-deep underline-offset-4 hover:underline"
        >
          {link.label}
          <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
            {link.external ? "↗" : "→"}
          </span>
          {link.external && <span className="sr-only">(opens in a new tab)</span>}
        </a>
      </div>
    </div>
  );
}

export default HeroDesk;
