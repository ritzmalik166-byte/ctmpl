"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { footerContent, type SceneLine } from "@/config/footer";
import { createWalkerPlayer, strideOf, type WalkerClipName } from "./Footer.Walker";
import { WALKER } from "./Footer.Walker.data";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type Line = SceneLine & { id: string };
const { greeting, stories } = footerContent.scene;
const withIds = (lines: SceneLine[], prefix: string): Line[] => lines.map((l, i) => ({ ...l, id: `${prefix}-${i}` }));
const GREETING = withIds(greeting, "greet");
const STORIES = stories.map((s, i) => ({ talk: withIds(s.talk, `s${i}-talk`), call: withIds(s.call, `s${i}-call`) }));

/** Every line of the scene, each with the id of its bubble (`data-bubble`): the footer renders them all. */
export const SCENE_LINES: Line[] = [...GREETING, ...STORIES.flatMap((s) => [...s.talk, ...s.call])];

/** Set once they've said hello: they don't do it again this session (he still waves as he arrives). */
const ARRIVED_KEY = "ctm-footer-arrived";

/** How long a bubble stays up for its line (s). */
const lengthOf = (line: string) => Math.max(1.8, line.length * 0.065);
/** The pause between one line and the next (s). */
const GAP = 0.35;

/**
 * The little scene by the footer's board (inside `ref`). She changes between her
 * drawn poses (`data-pose`: listening, calling, greeting, talking) with a quick
 * dissolve; he is played a frame at a time from his GIF's clips (Footer.Walker:
 * walking in, waving, standing, talking, walking off).
 *
 * Round and round, one story per service (footerContent.scene.stories): he walks
 * in from the right (off the footer's edge) to his place by the board and waves,
 * she waves back (the first time in a session, they say hello too); they talk
 * the service through, whoever's speaking `talking` and the other listening; he
 * turns and walks back off to the right; and while he's away her phone rings in
 * her pocket and she takes the call (`calling`; the caller's lines from her
 * phone). Then he comes back with the next one.
 *
 * Also: `data-actor="lead" | "producer"` (each wraps one of them, their floor
 * shadow and their bubbles), his canvas (`data-part="walker"`), her phone's ring
 * (`data-part="phone-ring"`, its `"ripple"`s) and the bubbles
 * (`data-bubble="<id>"`, SCENE_LINES). Waits for the welcome gateway, pauses
 * while off-screen, and doesn't play at all with reduced motion (they just stand
 * there).
 */
export function useFooterScene() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const el = ref.current;
      if (!el || !contextSafe) return;
      const all = <T extends Element = HTMLElement>(sel: string, scope: Element = el) => gsap.utils.toArray<T>(sel, scope);
      const [lead] = all('[data-actor="lead"]');
      const [producer] = all('[data-actor="producer"]');
      const [canvas] = all<HTMLCanvasElement>('[data-part="walker"]');
      if (!lead || !producer || !canvas) return;
      const walker = createWalkerPlayer(canvas);
      const onResize = () => walker.redraw();
      window.addEventListener("resize", onResize);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        // no scene: he just stands at his spot
        walker.draw("idle", 0);
        walker.load("idle");
        return () => {
          window.removeEventListener("resize", onResize);
          walker.close();
        };
      }
      gsap.set(all("[data-bubble]"), { autoAlpha: 0, scale: 0.6 });

      let arrived = false;
      try {
        arrived = sessionStorage.getItem(ARRIVED_KEY) === "1";
      } catch {
        // storage blocked: he walks in each time
      }

      const posesOf = (who: HTMLElement) => all("[data-pose]", who);
      /** Into one of `who`'s poses (the others out), on timeline `t`: a quick dissolve. */
      const pose = (t: gsap.core.Timeline, who: HTMLElement, name: string, at: number, fade = 0.16) => {
        const poses = posesOf(who);
        t.to(poses.filter((p) => p.dataset.pose === name), { opacity: 1, duration: fade, ease: "power1.out" }, at).to(
          poses.filter((p) => p.dataset.pose !== name),
          { opacity: 0, duration: fade, ease: "power1.in" },
          at + fade * 0.25
        );
      };
      /** A line in its bubble, on timeline `t`. */
      const say = (t: gsap.core.Timeline, id: string, at: number, length: number) => {
        const bubble = all(`[data-bubble="${id}"]`);
        t.fromTo(bubble, { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, at).to(
          bubble,
          { autoAlpha: 0, scale: 0.85, duration: 0.25, ease: "power1.in" },
          at + length
        );
      };
      /** Her phone rings in her pocket; she takes the call (he's gone off) and puts it away. Returns when it's over. */
      const ring = all('[data-part="phone-ring"]', lead);
      const ripples = all('[data-part="ripple"]', lead);
      const takeCall = (t: gsap.core.Timeline, lines: Line[], at: number) => {
        t.fromTo(ring, { autoAlpha: 0, y: 4 }, { autoAlpha: 1, y: 0, duration: 0.25, ease: "power2.out" }, at)
          .fromTo(ripples, { scale: 0.5, opacity: 0.9 }, { scale: 2.4, opacity: 0, duration: 0.9, ease: "power1.out", stagger: { each: 0.3, repeat: 1 } }, at)
          .to(ring, { autoAlpha: 0, duration: 0.2 }, at + 1.9);
        pose(t, lead, "calling", at + 1.8, 0.22);
        at += 2.2;
        lines.forEach(({ id, line }) => {
          say(t, id, at, lengthOf(line));
          at += lengthOf(line) + GAP;
        });
        pose(t, lead, "listening", at, 0.22);
        return at + 0.6;
      };

      // him: played a frame at a time from his GIF's clips (Footer.Walker)
      let rounds: gsap.core.Timeline | null = null;
      const footer = el.closest("footer") ?? document.body;
      /** How far right he must be to stand clear of the footer's edge (measured from his place, whatever he's shifted by now). */
      const offstage = () => {
        const box = producer.getBoundingClientRect();
        const left = box.left - Number(gsap.getProperty(producer, "x"));
        return footer.getBoundingClientRect().right - left + box.width * 0.25 + 30;
      };
      /** Whole device pixels, so his edges don't shimmer between frames. */
      const px = (v: number) => Math.round(v * devicePixelRatio) / devicePixelRatio;
      const pingpong = (i: number, n: number) => {
        const period = Math.max(1, 2 * n - 2);
        const j = ((i % period) + period) % period;
        return j < n ? j : period - j;
      };
      /** A clip's frames over [at, at + duration] of `t`: `frameOf` picks the clip and frame for the time into it. */
      const play = (t: gsap.core.Timeline, at: number, duration: number, frameOf: (s: number) => [WalkerClipName, number]) => {
        if (duration <= 0) return;
        const p = { s: 0 };
        t.fromTo(p, { s: 0 }, { s: duration, duration, ease: "none", immediateRender: false, onUpdate: () => walker.draw(...frameOf(p.s)) }, at);
      };
      const { idle: IDLE, wave: WAVE, talk: TALK } = WALKER.clips;
      /** Standing, hands in his pockets (a slow loop, kept going from one stretch to the next by the timeline's own clock). */
      const idle = (t: gsap.core.Timeline, at: number, duration: number) =>
        play(t, at, duration, () => ["idle", pingpong(Math.floor(t.time() * IDLE.fps), IDLE.count)]);
      /** He settles from his walk and waves hello. Returns when his hand is back in his pocket. */
      const wave = (t: gsap.core.Timeline, at: number) => {
        const duration = WAVE.count / WAVE.fps;
        play(t, at, duration, (s) => ["wave", Math.min(WAVE.count - 1, s * WAVE.fps)]);
        return at + duration;
      };
      /** Talking for `duration`: his hand comes up (cells 0-4), he talks (5-43, to and fro), it goes back (44-48). */
      const TALK_UP = 5;
      const TALK_DOWN = 44;
      const talk = (t: gsap.core.Timeline, at: number, duration: number) => {
        const edge = TALK_UP / TALK.fps;
        play(t, at, duration, (s) => {
          if (s < edge) return ["talk", s * TALK.fps];
          if (s > duration - edge) return ["talk", Math.min(TALK.count - 1, TALK_DOWN + (s - (duration - edge)) * TALK.fps)];
          return ["talk", TALK_UP + pingpong(Math.floor((s - edge) * TALK.fps), TALK_DOWN - TALK_UP)];
        });
      };
      /**
       * A walk from x `from` to `to`, its stride played by the ground covered: his body moves only as
       * his planted foot slides back (measured off the GIF), so the foot stays put on the floor rather
       * than skating. At the GIF's own pace. Returns how long it takes.
       */
      const walk = (t: gsap.core.Timeline, name: "walk-in" | "walk-out", at: number, from: number, to: number) => {
        const stride = strideOf(name);
        const k = walker.boxScale() || 1;
        const dir = Math.sign(to - from);
        const ground = Math.abs(to - from) / k; // in the GIF's px
        const duration = ground / (stride.perFrame * stride.fps);
        let shown = -1;
        const p = { d: 0 };
        t.set(producer, { x: px(from) }, at);
        t.fromTo(
          p,
          { d: 0 },
          {
            d: ground,
            duration,
            ease: "none",
            immediateRender: false,
            onUpdate: () => {
              const { frame, d } = stride.frameAt(p.d);
              if (d === shown) return;
              shown = d;
              gsap.set(producer, { x: px(from + dir * d * k) });
              walker.draw(name, frame);
            },
            onStart: () => (shown = -1),
          },
          at
        );
        t.set(producer, { x: px(to) }, at + duration);
        return duration;
      };
      /** He walks in from the right to his spot, waves; she waves back (and the first time, they say hello). Returns when they're done. */
      const arrive = (t: gsap.core.Timeline, at: number, greet: boolean) => {
        at += walk(t, "walk-in", at, offstage(), 0);
        const waved = wave(t, at);
        pose(t, lead, "greeting", at + 0.7);
        let end = waved;
        if (greet) {
          let line = at + 0.8;
          GREETING.forEach(({ id, who, line: text }) => {
            if (who === "lead") pose(t, lead, "greeting", line);
            say(t, id, line, lengthOf(text));
            line += lengthOf(text) + GAP;
          });
          end = Math.max(end, line);
        }
        idle(t, waved, end + 0.3 - waved);
        pose(t, lead, "listening", end);
        return end + 0.3;
      };
      /** The two of them talking, a line at a time: whoever speaks talks, the other listens. Returns when it's over. */
      const converse = (t: gsap.core.Timeline, lines: Line[], at: number) => {
        lines.forEach(({ id, who, line }) => {
          const length = lengthOf(line);
          if (who === "producer") {
            talk(t, at, length);
            idle(t, at + length, GAP);
          } else idle(t, at, length + GAP);
          pose(t, lead, who === "lead" ? "talking" : "listening", at);
          say(t, id, at + 0.15, length);
          at += length + GAP;
        });
        pose(t, lead, "listening", at - GAP);
        return at;
      };
      /** He turns and walks back off to the right. Returns when he's gone. */
      const leave = (t: gsap.core.Timeline, at: number) => at + walk(t, "walk-out", at, 0, offstage());

      /**
       * One round of the stories: for each, he walks in, they talk the service through, he walks back
       * out, and while he's away her phone rings and she takes the call. Built as it starts, so his
       * walks are measured then (the next round is built afresh).
       */
      const buildRound = (greet: boolean) => {
        const t = gsap.timeline({
          paused: true,
          onComplete: () => {
            current = rounds = buildRound(false);
            current.paused(!visible);
          },
        });
        let at = 0.3;
        STORIES.forEach(({ talk: lines, call }, i) => {
          at = arrive(t, at, greet && i === 0);
          at = converse(t, lines, at + 0.2);
          at = leave(t, at + 0.2);
          at = takeCall(t, call, at + 0.6) + 0.4;
        });
        if (greet)
          t.add(() => {
            try {
              sessionStorage.setItem(ARRIVED_KEY, "1");
            } catch {
              // nothing to remember it in
            }
          }, 1);
        return t;
      };

      // waiting off the footer's right edge, his first steps loaded
      gsap.set(producer, { x: offstage() });
      walker.draw("walk-in", 0);
      const walkReady = Promise.race([walker.load("walk-in", "wave", "idle"), new Promise((r) => setTimeout(r, 4000))]);
      walkReady.then(() => walker.load("talk", "walk-out"));

      // playing: round after round of stories (the first with their hello, if it's due); paused while off-screen
      let current: gsap.core.Timeline | null = null;
      let started = false;
      let entered = false;
      let introDone = false;
      let visible = false;
      /** Set once he's ready to go (his walk decoded), until then nothing plays. */
      let ready = false;
      const start = contextSafe(() => {
        if (started || !entered || !introDone) return;
        started = true;
        const go = contextSafe(() => {
          ready = true;
          current = rounds = buildRound(!arrived);
          current.paused(!visible);
        });
        // (and once the page has caught its breath: the footer coming into view costs the browser a
        // few hundred ms of work, and his first steps would stutter through it)
        walkReady.then(() => ("requestIdleCallback" in window ? requestIdleCallback(go, { timeout: 900 }) : setTimeout(go, 400)));
      });
      // (the scene's own box has no height on wide screens, its people placed against the footer's
      // wall: so it's them that are watched, her and his spot by the board, not the box)
      const spots = [lead, producer.parentElement ?? producer];
      ScrollTrigger.create({
        trigger: lead,
        start: "top 90%",
        once: true,
        refreshPriority: -1, // after the pinned sections above have taken their room
        onEnter: () => {
          entered = true;
          start();
        },
      });
      const seen = new Set<Element>();
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
        visible = seen.size > 0;
        if (visible) entered = true; // in case the trigger's measure is off: being seen is enough
        if (ready) current?.paused(!visible);
        else start();
      });
      spots.forEach((spot) => observer.observe(spot));
      const stopWaiting = afterIntro(() => {
        introDone = true;
        start();
      });

      return () => {
        stopWaiting();
        observer.disconnect();
        window.removeEventListener("resize", onResize);
        rounds?.kill();
        walker.close();
      };
    },
    { scope: ref }
  );

  return ref;
}
