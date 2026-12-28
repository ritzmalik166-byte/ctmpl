"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { headerParts, revealHeader } from "@/features/service-floor/animations/header";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/** Which About section a reveal belongs to; each has its own entrance. */
export type AboutKind = "story" | "numbers" | "grew" | "tactical" | "pillars" | "versatility" | "best" | "testimonials" | "market";

type El = HTMLElement;

/** One scroll-triggered timeline plus what to put back when it ends. */
type Beat = { tl: gsap.core.Timeline; done: El[]; splits: SplitText[] };

type Ctx = {
  root: El;
  desktop: boolean;
  /** Everything matching `sel` inside `scope` (default: the section) that is on screen (laid out). */
  q: (sel: string, scope?: El | null) => El[];
  /** A timeline that plays once when `trigger` reaches `start`, then reverts its splits and clears the styles it set. */
  beat: (trigger: El, start?: string) => Beat;
  stops: (() => void)[];
};

const CLEAR = "transform,transformOrigin,opacity,visibility,clipPath";

/**
 * An element's resting tilt, its CSS `rotate` (the paper notes and cards are tilted that way).
 * GSAP folds a CSS `rotate` into its own transform and drops it when it clears, so the tilt is
 * read once, before GSAP touches the element, kept in data-ab-tilt and put back after (see beat).
 */
function tiltOf(el: El) {
  el.dataset.abTilt ??= String(parseFloat(getComputedStyle(el).rotate) || 0);
  return Number(el.dataset.abTilt);
}

/** Puts back the resting tilt GSAP dropped from these elements. */
function restoreTilt(els: El[]) {
  els.forEach((el) => {
    const t = Number(el.dataset.abTilt);
    if (t) el.style.rotate = `${t}deg`;
  });
}

/** Shows `els` from `from` (always from hidden) to rest, on `b`'s timeline at `at`. Rotations are relative to each element's tilt. */
function show(b: Beat, els: El | El[] | null | undefined, from: gsap.TweenVars, to: gsap.TweenVars, at: gsap.Position) {
  const list = (Array.isArray(els) ? els : [els]).filter((e): e is El => !!e);
  if (!list.length) return;
  b.done.push(...list);
  const fromTurn = Number(from.rotation ?? 0);
  const toTurn = Number(to.rotation ?? 0);
  b.tl.fromTo(
    list,
    { autoAlpha: 0, ...from, rotation: (_: number, el: El) => tiltOf(el) + fromTurn },
    { autoAlpha: 1, x: 0, y: 0, scale: 1, ...to, rotation: (_: number, el: El) => tiltOf(el) + toTurn },
    at,
  );
}

/** Paragraphs rise line by line from under their lines. */
function bodyLines(b: Beat, paragraphs: El[], at: number, gap = 0.12) {
  paragraphs.forEach((p, i) => {
    const s = SplitText.create(p, {
      type: "lines",
      mask: "lines",
      aria: "auto",
    });
    b.splits.push(s);
    b.done.push(p);
    b.tl.set(p, { autoAlpha: 1 }, at + i * gap);
    b.tl.from(s.lines, { yPercent: 105, duration: 0.8, stagger: 0.06, ease: "power3.out" }, at + i * gap);
  });
}

/** The section header (label, headline, lead) on `b`'s timeline. */
function header(b: Beat, root: El, trigger: ScrollTrigger.Vars, at = 0) {
  const parts = headerParts(root);
  revealHeader(b.tl, parts, trigger, b.splits, at);
  b.done.push(...[parts.label, parts.heading, parts.lead].filter((e): e is El => !!e));
}

/** A card dropping from its tape or pin and swinging still. */
function swing(b: Beat, card: El | null | undefined, at: gsap.Position, from = -8) {
  if (!card) return;
  show(b, card, { y: -60, rotation: from, transformOrigin: "50% 0%" }, { duration: 1.3, ease: "elastic.out(1,0.5)" }, at);
  const tape = card.querySelector<El>(":scope > span.bg-tape");
  if (tape) show(b, tape, { scale: 1.6 }, { duration: 0.35, ease: "power3.in" }, `<+0.25`);
}

/** A rubber stamp thumped down, the paper under it shaking. */
function thump(b: Beat, stamp: El | null | undefined, shake: El | null | undefined, at: gsap.Position) {
  if (!stamp) return;
  show(b, stamp, { scale: 2.6, rotation: -24 }, { duration: 0.42, ease: "power4.in" }, at);
  if (shake) {
    b.done.push(shake);
    b.tl.fromTo(
      shake,
      { x: 0, y: 0 },
      {
        x: 3,
        y: 2,
        duration: 0.05,
        repeat: 5,
        yoyo: true,
        ease: "none",
        immediateRender: false,
      },
      ">",
    );
  }
}

/** A push pin falling in and pressed home. */
function pins(b: Beat, els: El[], at: gsap.Position, stagger = 0.12) {
  show(b, els, { y: -36, scale: 2.4 }, { duration: 0.32, ease: "power4.in", stagger }, at);
}

/** Counts a stat ("18+", "2008") up from zero (a year from 18 earlier), then puts its text back. */
function countUp(b: Beat, el: El, at: gsap.Position, stops: (() => void)[]) {
  const text = el.textContent ?? "";
  const m = /^(\d+)(.*)$/.exec(text.trim());
  if (!m) return;
  const end = Number(m[1]);
  const start = !m[2] && end >= 1900 && end < 2100 ? end - 18 : 0;
  const n = { v: start };
  stops.push(() => {
    el.textContent = text;
  });
  b.tl.fromTo(
    n,
    { v: start },
    {
      v: end,
      duration: 1.5,
      ease: "power2.out",
      onUpdate: () => {
        el.textContent = `${Math.round(n.v)}${m[2]}`;
      },
      onComplete: () => {
        el.textContent = text;
      },
    },
    at,
  );
}

/* -------------------------------------------------------------------------- */
/*  The sections                                                              */
/* -------------------------------------------------------------------------- */

const sections: Record<AboutKind, (c: Ctx) => void> = {
  /** 02 · Our story: the quote swings down from its tape, the EST. stamp thumps onto the desk and the coffee note slaps on beside it. */
  story({ root, q, beat }) {
    const a = beat(root, "top 72%");
    header(a, root, a.tl.scrollTrigger!.vars);
    bodyLines(a, q("[data-ab='body']"), 0.35, 0.1);

    q("[data-ab='quote']").forEach((card) => swing(beat(card, "top 85%"), card, 0));

    q("[data-ab-group='desk']").forEach((desk) => {
      const b = beat(desk, "top 82%");
      thump(b, q("[data-ab='stamp']", desk)[0], desk, 0.1);
      show(b, q("[data-ab='note']", desk)[0], { x: 90, y: -70, rotation: 22 }, { duration: 0.75, ease: "back.out(1.7)" }, ">-0.1");
      show(b, q("[data-ab='tape']", desk)[0], { scale: 1.8 }, { duration: 0.3, ease: "power3.in" }, ">-0.2");
    });
  },

  /**
   * 03 · By the numbers: the cork board swings up into place and settles, each sticky note
   * drops in turn, is pinned, flutters and settles at its tilt, its bar draws and its number
   * rolls up with a pop; then the notes sway on their pins while the section is on screen.
   */
  numbers({ root, q, beat, desktop, stops }) {
    const a = beat(root, "top 72%");
    header(a, root, a.tl.scrollTrigger!.vars);

    const board = q("[data-ab='board']")[0];
    const stats = q("[data-ab-group='stat']");
    if (board) {
      const b = beat(board, "top 82%");
      show(b, board, { y: 110, scale: 0.9, rotation: -2.5, transformOrigin: "50% 100%" }, { duration: 1.1, ease: "back.out(1.3)" }, 0);
      if (desktop) stats.forEach((stat, i) => dropStat(b, stat, 0.6 + i * 0.28));
      else stats.forEach((stat) => dropStat(beat(stat, "top 85%"), stat, 0));
    }

    function dropStat(b: Beat, stat: El, at: number) {
      const note = q("[data-ab='sticky']", stat)[0];
      const flip = stat.dataset.abTurn === "l" ? -1 : 1;
      const tilt = note ? tiltOf(note) : 0;
      show(b, note, { y: -260, scale: 1.1, rotation: 22 * flip, transformOrigin: "50% 0%" }, { duration: 1, ease: "back.out(1.5)" }, at);
      pins(b, q("[data-ab='pin']", stat), at + 0.6);
      if (note)
        b.tl.to(
          note,
          {
            keyframes: [
              { rotation: tilt - 4 * flip, duration: 0.16, ease: "power2.out" },
              { rotation: tilt + 2 * flip, duration: 0.2, ease: "sine.inOut" },
              { rotation: tilt, duration: 0.7, ease: "elastic.out(1,0.35)" },
            ],
          },
          at + 1,
        );
      show(b, q("[data-ab='bar']", stat)[0], { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: 0.6, ease: "power2.out" }, at + 0.85);
      const count = q("[data-ab-count]", stat)[0];
      if (count) {
        countUp(b, count, at + 0.65, stops);
        b.tl.to(count, { scale: 1.12, transformOrigin: "0% 60%", duration: 0.18, ease: "power2.out", yoyo: true, repeat: 1 }, ">");
      }
      show(b, q("[data-ab='label']", stat), { y: 18 }, { duration: 0.6, stagger: 0.08, ease: "power3.out" }, at + 0.95);
    }

    /* the notes sway on their pins while the board is on screen (the wrappers: the notes keep their own tilt and hover) */
    if (!desktop) return;
    const sways = stats.map((stat, i) =>
      gsap.to(stat, {
        rotation: i % 2 ? -0.8 : 0.8,
        duration: 2.2 + i * 0.3,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        paused: true,
        force3D: false,
        transformOrigin: "50% 2%",
      }),
    );
    const st = ScrollTrigger.create({
      trigger: board ?? root,
      start: "top bottom",
      end: "bottom top",
      onToggle: (self) => sways.forEach((tw) => (self.isActive ? tw.play() : tw.pause())),
    });
    stops.push(() => {
      st.kill();
      sways.forEach((tw) => tw.kill());
      gsap.set(stats, { clearProps: "transform,transformOrigin" });
    });
  },

  /** 04 · How we grew: the words rise in, Azim Premji's card swings from its tape and the pink note is pinned up. */
  grew({ root, q, beat }) {
    const a = beat(root, "top 72%");
    header(a, root, a.tl.scrollTrigger!.vars);
    bodyLines(a, q("[data-ab='body']"), 0.35, 0.14);
    show(a, q("[data-ab='cta']")[0], { y: 24, scale: 0.9 }, { duration: 0.7, ease: "back.out(2)" }, ">-0.2");

    q("[data-ab='quote']").forEach((card) => swing(beat(card, "top 85%"), card, 0, 7));
    q("[data-ab='note']").forEach((note) => {
      const b = beat(note, "top 88%");
      show(b, note, { x: -110, y: 30, rotation: -18 }, { duration: 0.8, ease: "back.out(1.6)" }, 0);
      pins(b, q("[data-ab='pin']", note.parentElement), 0.6);
    });
  },

  /** 05 · Tactical expertise: the belief card drops in, the principles are dealt onto the wall and pinned, and the Hindi lines unroll. */
  tactical({ root, q, beat, desktop }) {
    const a = beat(root, "top 72%");
    header(a, root, a.tl.scrollTrigger!.vars);
    bodyLines(a, q("[data-ab='body']"), 0.3, 0.12);

    q("[data-ab='belief']").forEach((card) => {
      const b = beat(card, "top 85%");
      show(b, card, { y: 80, rotation: -6 }, { duration: 1, ease: "power3.out" }, 0);
      show(b, q("[data-ab='tape']", card.parentElement)[0], { scale: 1.8 }, { duration: 0.3, ease: "power3.in" }, 0.7);
    });

    const steps = q("[data-ab-group='step']");
    const list = steps[0]?.parentElement;
    if (list) {
      const label = q("[data-ab='steps-label']")[0];
      const deal = (b: Beat, items: El[], at: number) => {
        items.forEach((step, i) => {
          show(b, q("[data-ab='sticky']", step)[0], { x: 160, y: -40, rotation: 18 }, { duration: 0.8, ease: "back.out(1.4)" }, at + i * 0.18);
          pins(b, q("[data-ab='pin']", step), at + i * 0.18 + 0.55);
        });
      };
      if (desktop) {
        const b = beat(label ?? list, "top 85%");
        if (label) show(b, label, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.8, ease: "steps(22)" }, 0);
        deal(b, steps, 0.4);
      } else {
        if (label) show(beat(label, "top 88%"), label, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.8, ease: "steps(22)" }, 0);
        steps.forEach((step) => deal(beat(step, "top 88%"), [step], 0));
      }
    }

    q("[data-ab='lines']").forEach((card) => {
      const b = beat(card, "top 85%");
      show(b, card, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 1.3, ease: "power3.inOut" }, 0);
      const tape = card.querySelector<El>(":scope > span.bg-tape");
      if (tape) show(b, tape, { scale: 1.8 }, { duration: 0.3, ease: "power3.in" }, 1);
    });
  },

  /** 06 · Four pillars: a stack of index cards is dealt across the wall, taped up, and their ruled lines drawn. */
  pillars({ root, q, beat, desktop }) {
    const a = beat(root, "top 72%");
    header(a, root, a.tl.scrollTrigger!.vars);

    const cards = q("[data-ab='pillar']");
    const list = cards[0]?.parentElement;
    if (!list) return;

    const dress = (b: Beat, card: El, at: number) => {
      show(b, q("[data-ab='tape']", card), { scale: 1.8 }, { duration: 0.3, ease: "power3.in" }, at);
      show(b, q("[data-ab='rule']", card), { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: 0.5, stagger: 0.06, ease: "power2.out" }, at + 0.1);
      show(b, q("[data-ab='text']", card), { y: 16 }, { duration: 0.6, stagger: 0.1, ease: "power3.out" }, at + 0.3);
    };

    if (desktop) {
      const b = beat(list, "top 80%");
      const box = list.getBoundingClientRect();
      const mid = box.left + box.width / 2;
      cards.forEach((card, i) => {
        const r = card.getBoundingClientRect();
        b.done.push(card);
        b.tl.fromTo(
          card,
          {
            autoAlpha: 0,
            x: mid - (r.left + r.width / 2),
            y: 60,
            rotation: (i - 1.5) * 5,
          },
          { autoAlpha: 1, y: 20, duration: 0.45, ease: "power2.out" },
          i * 0.05,
        );
        b.tl.to(card, { x: 0, y: 0, rotation: tiltOf(card), duration: 0.9, ease: "power3.inOut" }, 0.55 + i * 0.12);
        dress(b, card, 1.3 + i * 0.12);
      });
    } else {
      cards.forEach((card, i) => {
        const b = beat(card, "top 88%");
        show(b, card, { y: 70, rotation: i % 2 ? 6 : -6 }, { duration: 0.8, ease: "back.out(1.3)" }, 0);
        dress(b, card, 0.5);
      });
    }
  },

  /** 07 · Creative versatility: the quote swings down, the capability tags are tossed onto the wall and the closing line is written in. */
  versatility({ root, q, beat }) {
    const a = beat(root, "top 72%");
    header(a, root, a.tl.scrollTrigger!.vars);
    swing(a, q("[data-ab='quote']")[0], 0.5);

    const body = q("[data-ab='body']");
    if (body[0]) bodyLines(beat(body[0], "top 85%"), body, 0, 0.12);

    const tags = q("[data-ab='tag']");
    if (tags[0]) {
      const b = beat(tags[0].parentElement!, "top 85%");
      show(b, q("[data-ab='tags-label']")[0], { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.7, ease: "steps(24)" }, 0);
      const order = gsap.utils.shuffle([...tags]);
      order.forEach((tag, i) => {
        show(
          b,
          tag,
          {
            y: -160,
            x: gsap.utils.random(-70, 70),
            rotation: gsap.utils.random(-40, 40),
            scale: 1.15,
          },
          { duration: 0.85, ease: "bounce.out" },
          0.35 + i * 0.07,
        );
      });
    }

    const closing = q("[data-ab='closing']")[0];
    if (closing) {
      const b = beat(closing, "top 90%");
      const s = SplitText.create(closing, { type: "words", aria: "auto" });
      b.splits.push(s);
      b.done.push(closing);
      b.tl.set(closing, { autoAlpha: 1 }, 0);
      b.tl.from(
        s.words,
        {
          autoAlpha: 0,
          y: 10,
          rotation: -4,
          duration: 0.45,
          stagger: 0.05,
          ease: "power2.out",
        },
        0,
      );
    }
  },

  /** 08 · Best or nothing: the case file slides up, its rows are filled in one by one, the motto drops in and APPROVED is stamped. */
  best({ root, q, beat }) {
    const a = beat(root, "top 72%");
    header(a, root, a.tl.scrollTrigger!.vars);
    bodyLines(a, q("[data-ab='body']"), 0.3, 0.12);

    q("[data-ab-group='file']").forEach((file) => {
      const b = beat(file, "top 82%");
      const stage = q("[data-ab='folder']", file)[0];
      show(b, stage, { y: 90, rotation: -3 }, { duration: 1, ease: "power3.out" }, 0);
      show(b, q("[data-ab='motto']", file)[0], { y: -90, rotation: -14 }, { duration: 0.8, ease: "back.out(1.6)" }, 0.6);
      show(
        b,
        q("[data-ab='row']", file),
        { clipPath: "inset(0 100% 0 0)" },
        {
          clipPath: "inset(0 0% 0 0)",
          duration: 0.55,
          stagger: 0.32,
          ease: "power2.inOut",
        },
        0.9,
      );
      thump(b, q("[data-ab='approved']", file)[0], stage, ">+0.1");
    });
  },

  /** 09 · Testimonials: each card is pinned up and swings still, Arjun pops up with his speech bubble, and the cards sway gently after. */
  testimonials({ root, q, beat, desktop }) {
    const a = beat(root, "top 72%");
    header(a, root, a.tl.scrollTrigger!.vars);

    const cards = q("[data-ab-group='quote-card']");
    /*
     * Each card is tossed up from its column's side (the left column from the left, the middle from
     * below, the right from the right), spinning a little; the pin is pushed in and the card swings
     * still on it. Then its quote mark pops, the quote wipes in from the top, the rule draws across and
     * the name and role slide in under it.
     */
    const pinUp = (b: Beat, card: El, at: number, i: number) => {
      const column = Number(card.dataset.abColumn) || 2;
      const from = column === 1 ? { x: -160, y: 40 } : column === 3 ? { x: 160, y: 40 } : { x: 0, y: 150 };
      const spin = column === 1 ? -16 : column === 3 ? 16 : i % 2 ? -10 : 10;
      show(
        b,
        q("[data-ab='sticky']", card)[0],
        { ...from, rotation: spin, scale: 0.86, transformOrigin: "50% 0%" },
        { duration: 0.75, ease: "power3.out" },
        at,
      );
      show(b, q("[data-ab='pin']", card), { y: -46, scale: 2.6 }, { duration: 0.28, ease: "power4.in" }, at + 0.6);
      // the swing on the pin, once it's in
      const sticky = q("[data-ab='sticky']", card)[0];
      if (sticky) {
        const tilt = tiltOf(sticky);
        b.tl.to(
          sticky,
          {
            keyframes: [
              { rotation: tilt + spin * 0.35, duration: 0.18, ease: "power2.out" },
              { rotation: tilt, duration: 1.1, ease: "elastic.out(1,0.4)" },
            ],
          },
          at + 0.86,
        );
      }
      show(b, q("[data-ab='quote-mark']", card)[0], { scale: 0, rotation: -30, transformOrigin: "50% 60%" }, { duration: 0.5, ease: "back.out(2.6)" }, at + 0.7);
      // the quote wipes in from the top (a clip, not a line split: the card is still flying in and turning when this is built)
      show(b, q("[data-ab='quote']", card)[0], { y: 14, clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.8, ease: "power2.out" }, at + 0.8);
      show(b, q("[data-ab='rule']", card)[0], { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: 0.6, ease: "power2.inOut" }, at + 1.15);
      show(b, q("[data-ab='who']", card), { x: -22 }, { duration: 0.5, stagger: 0.08, ease: "power3.out" }, at + 1.3);
    };
    if (desktop && cards[0]?.parentElement) {
      const b = beat(cards[0].parentElement, "top 80%");
      cards.forEach((card, i) => pinUp(b, card, i * 0.2, i));
    } else cards.forEach((card, i) => pinUp(beat(card, "top 88%"), card, 0, i));

    /* Arjun pops up from below with a little bounce, and his bubble grows out toward him (then he says it: Testimonials.Arjun) */
    const arjun = q("[data-ab-group='arjun']")[0];
    if (arjun) {
      const b = beat(arjun, "top 88%");
      show(b, q("[data-ab='puppet']", arjun)[0], { y: 180, rotation: -6, transformOrigin: "50% 100%" }, { duration: 1, ease: "back.out(1.5)" }, 0);
      show(b, q("[data-ab='bubble']", arjun)[0], { scale: 0, rotation: -12, transformOrigin: "12% 100%" }, { duration: 0.65, ease: "back.out(2.2)" }, 0.75);
    }

    /* (no idle sway: a card that keeps turning keeps its words blurred) */
  },

  /** 10 · Market penetration: the words rise in and the green meeting-room card is slid across and taped up, its details rising in. */
  market({ root, q, beat }) {
    const a = beat(root, "top 72%");
    header(a, root, a.tl.scrollTrigger!.vars);
    bodyLines(a, q("[data-ab='body']"), 0.35, 0.12);

    const board = q("[data-ab='board']")[0];
    if (board) {
      const b = beat(board, "top 85%");
      show(b, board, { x: 150, y: 30, rotation: 9 }, { duration: 1.1, ease: "power4.out" }, 0);
      show(b, q("[data-ab='tape']", board.parentElement)[0], { scale: 1.8 }, { duration: 0.3, ease: "power3.in" }, 0.8);
      show(b, Array.from(board.children) as El[], { y: 22 }, { duration: 0.6, stagger: 0.06, ease: "power3.out" }, 0.5);
    }
  },
};

/* -------------------------------------------------------------------------- */
/*  Hover: cards lift, straighten and catch the light                         */
/* -------------------------------------------------------------------------- */

function hoverCards(els: El[], stops: (() => void)[]) {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  els.forEach((el) => {
    const tilt = tiltOf(el);
    const light = document.createElement("span");
    light.setAttribute("aria-hidden", "true");
    Object.assign(light.style, {
      position: "absolute",
      inset: "0",
      borderRadius: "inherit",
      pointerEvents: "none",
      opacity: "0",
      zIndex: "2",
      mixBlendMode: "soft-light",
      background: "radial-gradient(260px circle at var(--mx, 50%) var(--my, 30%), rgba(255,255,255,0.85), rgba(255,255,255,0) 70%)",
    });
    el.appendChild(light);
    const z = el.style.zIndex;
    /* the pin or tape holding it, stuck on beside the card: it stays on top of the lifted card */
    const holders = Array.from(el.parentElement?.children ?? []).filter((c): c is El => c instanceof HTMLElement && c.matches("[data-ab='pin'], [data-ab='tape']"));
    const drop = () => {
      el.style.zIndex = z;
      holders.forEach((h) => (h.style.zIndex = ""));
    };

    const enter = () => {
      if (gsap.isTweening(el)) return;
      el.style.zIndex = "20";
      holders.forEach((h) => (h.style.zIndex = "21"));
      gsap.to(el, {
        y: -8,
        scale: 1.025,
        rotation: 0, // straight (GSAP has folded the tilt into its rotation)
        duration: 0.45,
        ease: "power3.out",
        force3D: false,
        overwrite: "auto",
      });
      gsap.to(light, { opacity: 1, duration: 0.3 });
    };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      light.style.setProperty("--mx", `${Math.round(px * 100)}%`);
      light.style.setProperty("--my", `${Math.round(((e.clientY - r.top) / r.height) * 100)}%`);
      if (el.style.zIndex === "20")
        gsap.to(el, {
          rotation: (px - 0.5) * 2.4,
          duration: 0.5,
          ease: "power2.out",
          force3D: false,
          overwrite: "auto",
        });
    };
    const leave = () => {
      if (el.style.zIndex !== "20") return;
      gsap.to(light, { opacity: 0, duration: 0.4 });
      gsap.to(el, {
        y: 0,
        scale: 1,
        rotation: tilt,
        duration: 0.8,
        ease: "elastic.out(1,0.6)",
        force3D: false,
        overwrite: "auto",
        onComplete: () => {
          drop();
          gsap.set(el, { clearProps: "transform" });
          restoreTilt([el]);
        },
      });
    };

    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    stops.push(() => {
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      light.remove();
      drop();
    });
  });
}

/* -------------------------------------------------------------------------- */
/*  The hook                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * An About section's scroll entrance (per `kind`), its desktop parallax
 * (`data-ab-drift="px"`) and the hover on its cards (`data-ab-hover`).
 * Parts are found by `data-ab` inside the section; every part is hidden
 * until its beat plays, and every style is cleared once it has. With
 * reduced motion everything simply shows.
 */
export function useAboutReveal<T extends El>(kind: AboutKind) {
  const ref = useRef<T>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const mm = gsap.matchMedia();

      mm.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          desktop: "(min-width: 1024px)",
          wide: "(min-width: 1280px)",
        },
        (self) => {
          if (!self.conditions?.motion) return;
          const desktop = !!self.conditions.desktop;
          /* no drift between lg and xl: the page is zoomed there (DESKTOP_FIT) and scrubbed triggers inside it mis-measure */
          const wide = !!self.conditions.wide;
          const stops: (() => void)[] = [];
          const visible = (e: El) => e.getClientRects().length > 0;
          const q = (sel: string, scope?: El | null) => Array.from((scope ?? root).querySelectorAll<El>(sel)).filter(visible);

          /* hide every part now, so nothing shows before its beat */
          const parts = headerParts(root);
          const hidden = [parts.label, parts.heading, parts.lead, ...q("[data-ab]")].filter((e): e is El => !!e);
          gsap.set(hidden, { autoAlpha: 0 });
          stops.push(() => gsap.set(hidden, { clearProps: CLEAR }));

          /* fonts can resolve after this run was reverted (a remount): build nothing then */
          let alive = true;
          stops.push(() => {
            alive = false;
          });
          document.fonts.ready.then(() => {
            if (!alive) return;
            stops.push(
              afterIntro(() =>
                self.add(() => {
                  const beat = (trigger: El, start = "top 78%"): Beat => {
                    const b = { done: [], splits: [] } as unknown as Beat;
                    b.tl = gsap.timeline({
                      scrollTrigger: { trigger, start, once: true },
                      onComplete: () => {
                        b.splits.forEach((s) => s.revert());
                        gsap.set(b.done, { clearProps: CLEAR });
                        restoreTilt(b.done);
                      },
                    });
                    return b;
                  };
                  sections[kind]({ root, desktop, q, beat, stops });

                  if (wide) {
                    q("[data-ab-drift]").forEach((el) => {
                      const px = Number(el.dataset.abDrift) || 30;
                      gsap.fromTo(
                        el,
                        { y: px },
                        {
                          y: -px,
                          ease: "none",
                          scrollTrigger: {
                            trigger: el,
                            start: "top bottom",
                            end: "bottom top",
                            scrub: 0.6,
                          },
                        },
                      );
                    });
                  }
                  hoverCards(q("[data-ab-hover]"), stops);
                  ScrollTrigger.refresh();
                }),
              ),
            );
          });

          return () => stops.forEach((s) => s());
        },
      );
    },
    { scope: ref, dependencies: [kind] },
  );

  return ref;
}
