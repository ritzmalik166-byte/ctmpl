"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { footerContent, type SceneLine } from "@/config/footer";
import { createWalkerPlayer, strideOf, type WalkerClipName } from "./Footer.Walker";
import { WALKER } from "./Footer.Walker.data";
import { GIRL } from "./Footer.Girl.data";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type Line = SceneLine & { id: string };
type GirlClipName = keyof typeof GIRL.clips;
const { greeting, welcomeBack, stories } = footerContent.scene;
const withIds = (lines: SceneLine[], prefix: string): Line[] => lines.map((l, i) => ({ ...l, id: `${prefix}-${i}` }));
const GREETING = withIds(greeting, "greet");
const WELCOME_BACK = withIds(welcomeBack, "back");
const STORIES = stories.map((s, i) => ({ talk: withIds(s.talk, `s${i}-talk`), call: withIds(s.call, `s${i}-call`) }));

/** Every line of the scene, each with the id of its bubble (`data-bubble`): the footer renders them all. */
export const SCENE_LINES: Line[] = [...GREETING, ...WELCOME_BACK, ...STORIES.flatMap((s) => [...s.talk, ...s.call])];

/** Set once they've said their good mornings: after that, each time he comes back it's a "welcome back". */
const ARRIVED_KEY = "ctm-footer-arrived";

/** How long a bubble stays up for its line (s). */
const lengthOf = (line: string) => Math.max(1.8, line.length * 0.065);
/** The pause between one line and the next (s). */
const GAP = 0.35;
/** How long he stays away once he's walked off and she's off the phone (s). */
const AWAY = 1.2;

/** The two of them are shown on 1280px+ screens only (Footer.Board). */
const WIDE = "(min-width: 80rem)";

/** To and fro over n cells: 0 1 … n-1 n-2 … 1 0 1 … */
const pingpong = (i: number, n: number) => {
  const period = Math.max(1, 2 * n - 2);
  const j = ((i % period) + period) % period;
  return j < n ? j : period - j;
};

/**
 * The little scene by the footer's board (inside `ref`). Both of them are played a
 * frame at a time from their GIFs' clips (Footer.Walker's player): him from
 * boy-03.gif (walking in, waving, standing, talking, walking off), her from
 * Girl-03_1.gif (standing, waving, talking, taking a call).
 *
 * Round and round, one story per service (footerContent.scene.stories): he walks
 * in from the right (off the footer's edge) to his place by the board and waves
 * hello; she waves back and answers (good morning the first time in a session,
 * "welcome back" after); they talk the service through, whoever's speaking
 * talking and the other standing still and quiet, listening; then her phone
 * rings, she takes it out, and he walks back off while she's on the call (the
 * caller's lines from her phone; she listens with her mouth shut while they
 * speak). She puts it away and stands quietly until he comes back with the next.
 *
 * Also: `data-actor="lead" | "producer"` (each wraps one of them, their floor
 * shadow and their bubbles), their canvases (`data-part="girl" | "walker"`), her
 * phone's ring (`data-part="phone-ring"`, its `"ripple"`s) and the bubbles
 * (`data-bubble="<id>"`, SCENE_LINES). Waits for the welcome gateway, pauses
 * while off-screen, and doesn't play at all with reduced motion (they just stand
 * there).
 */
export function useFooterScene() {
  const ref = useRef<HTMLDivElement>(null);
  // below 1280px nothing plays or loads; the scene starts (or stops) as the screen crosses it
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(WIDE);
    const sync = () => setWide(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useGSAP(
    (_, contextSafe) => {
      const el = ref.current;
      if (!el || !contextSafe || !wide) return;
      const all = <T extends Element = HTMLElement>(sel: string, scope: Element = el) => gsap.utils.toArray<T>(sel, scope);
      const [lead] = all('[data-actor="lead"]');
      const [producer] = all('[data-actor="producer"]');
      const [canvas] = all<HTMLCanvasElement>('[data-part="walker"]');
      const [girlCanvas] = all<HTMLCanvasElement>('[data-part="girl"]');
      if (!lead || !producer || !canvas || !girlCanvas) return;
      const walker = createWalkerPlayer(canvas);
      // (her clips come from takes framed a touch differently: each change fades in rather than snaps)
      const girl = createWalkerPlayer<GirlClipName>(girlCanvas, GIRL, { blend: 280 });
      const onResize = () => {
        walker.redraw();
        girl.redraw();
      };
      window.addEventListener("resize", onResize);
      const close = () => {
        window.removeEventListener("resize", onResize);
        walker.close();
        girl.close();
      };
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        // no scene: they just stand at their spots
        walker.draw("idle", 0);
        walker.load("idle");
        girl.draw("idle", 0);
        girl.load("idle");
        return close;
      }
      gsap.set(all("[data-bubble]"), { autoAlpha: 0, scale: 0.6 });

      let arrived = false;
      try {
        arrived = sessionStorage.getItem(ARRIVED_KEY) === "1";
      } catch {
        // storage blocked: they say good morning each time
      }

      /** A line in its bubble, on timeline `t`. */
      const say = (t: gsap.core.Timeline, id: string, at: number, length: number) => {
        const bubble = all(`[data-bubble="${id}"]`);
        t.fromTo(bubble, { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, at).to(
          bubble,
          { autoAlpha: 0, scale: 0.85, duration: 0.25, ease: "power1.in" },
          at + length
        );
      };

      /** Frames over [at, at + duration] of `t`: `frameOf` picks the clip and frame for the time into it, `draw` puts it up. */
      const play = <N extends string>(
        t: gsap.core.Timeline,
        draw: (name: N, frame: number) => void,
        at: number,
        duration: number,
        frameOf: (s: number) => [N, number]
      ) => {
        if (duration <= 0) return;
        const p = { s: 0 };
        t.fromTo(p, { s: 0 }, { s: duration, duration, ease: "none", immediateRender: false, onUpdate: () => draw(...frameOf(p.s)) }, at);
      };

      // ---- her (Girl-03_1.gif) ----
      const G = GIRL.clips;
      /** Where her timeline is filled up to: whatever she isn't doing, she stands quietly (`herIdle`). */
      let herFree = 0;
      /** Standing, hands in her pockets, mouth shut (a slow loop on the timeline's own clock, so stretches join up). */
      const herIdle = (t: gsap.core.Timeline, at: number, duration: number) =>
        play(t, girl.draw, at, duration, () => ["idle", pingpong(Math.floor(t.time() * G.idle.fps), G.idle.count)]);
      /** She does something over [at, at + duration]; up to then (since her last), she stands quietly. */
      const her = (t: gsap.core.Timeline, at: number, duration: number, frameOf: (s: number) => [GirlClipName, number]) => {
        if (at > herFree) herIdle(t, herFree, at - herFree);
        play(t, girl.draw, at, duration, frameOf);
        herFree = Math.max(herFree, at + duration);
      };
      /** A clip once through, from `at`. Returns when it's over. */
      const herOnce = (t: gsap.core.Timeline, name: GirlClipName, at: number) => {
        const { count, fps } = G[name];
        her(t, at, count / fps, (s) => [name, Math.min(count - 1, s * fps)]);
        return at + count / fps;
      };
      /** Her talking for `duration`: from standing, her hand comes up (cells 0-15), she talks (15-50, to and fro), it goes back (50-60). */
      const HER_UP = 15;
      const HER_DOWN = 50;
      const herTalk = (t: gsap.core.Timeline, at: number, duration: number) => {
        const { count, fps } = G.talk;
        // the hand comes up and goes back quicker than in the GIF (~0.6s each), so even on a short
        // line it gets all the way up and stays a while, rather than half rising and dropping
        const upFps = fps * 2;
        const downFps = fps * 1.6;
        const up = HER_UP / upFps;
        const down = (count - HER_DOWN) / downFps;
        her(t, at, duration, (s) => {
          if (s < up) return ["talk", s * upFps];
          if (s > duration - down) return ["talk", Math.min(count - 1, HER_DOWN + (s - (duration - down)) * downFps)];
          return ["talk", HER_UP + pingpong(Math.floor((s - up) * fps), HER_DOWN - HER_UP)];
        });
      };
      /** On the phone: talking (cells 0-19) or listening, mouth shut (20-35). */
      const herOnCall = (t: gsap.core.Timeline, at: number, duration: number, talking: boolean) => {
        const [from, to] = talking ? [0, 19] : [20, 35];
        her(t, at, duration, (s) => ["call", from + pingpong(Math.floor(s * G.call.fps), to - from + 1)]);
      };

      // ---- him (boy-03.gif) ----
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
      const { idle: IDLE, wave: WAVE, talk: TALK } = WALKER.clips;
      const him = (t: gsap.core.Timeline, at: number, duration: number, frameOf: (s: number) => [WalkerClipName, number]) =>
        play(t, walker.draw, at, duration, frameOf);
      /** Standing, hands in his pockets, quiet (a slow loop, kept going from one stretch to the next by the timeline's own clock). */
      const idle = (t: gsap.core.Timeline, at: number, duration: number) =>
        him(t, at, duration, () => ["idle", pingpong(Math.floor(t.time() * IDLE.fps), IDLE.count)]);
      /** He settles from his walk and waves hello. Returns when his hand is back in his pocket. */
      const wave = (t: gsap.core.Timeline, at: number) => {
        const duration = WAVE.count / WAVE.fps;
        him(t, at, duration, (s) => ["wave", Math.min(WAVE.count - 1, s * WAVE.fps)]);
        return at + duration;
      };
      /** Talking for `duration`: his hand comes up (cells 0-4), he talks (5-43, to and fro), it goes back (44-48). */
      const TALK_UP = 5;
      const TALK_DOWN = 44;
      const talk = (t: gsap.core.Timeline, at: number, duration: number) => {
        const edge = TALK_UP / TALK.fps;
        him(t, at, duration, (s) => {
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

      // ---- the two of them ----
      /**
       * He walks in from the right to his spot and waves, saying hello; she waves back and answers.
       * Returns when they're done.
       */
      const arrive = (t: gsap.core.Timeline, at: number, hello: Line[]) => {
        at += walk(t, "walk-in", at, offstage(), 0);
        const waved = wave(t, at);
        let line = at + 0.3;
        let end = waved;
        hello.forEach(({ id, who, line: text }) => {
          const length = lengthOf(text);
          if (who === "lead") {
            // her hand comes out to wave as she starts to answer
            const greeted = herOnce(t, "greet", Math.max(line - 0.4, herFree));
            say(t, id, line, length);
            end = Math.max(end, greeted);
          } else say(t, id, line, length);
          line += length + GAP;
        });
        end = Math.max(end, line);
        idle(t, waved, end + 0.3 - waved);
        return end + 0.3;
      };
      /** The two of them talking, a line at a time: whoever speaks talks, the other stands quietly and listens. Returns when it's over. */
      const converse = (t: gsap.core.Timeline, lines: Line[], at: number) => {
        lines.forEach(({ id, who, line }) => {
          const length = lengthOf(line);
          if (who === "producer") {
            talk(t, at, length);
            idle(t, at + length, GAP);
          } else {
            herTalk(t, at, length);
            idle(t, at, length + GAP);
          }
          say(t, id, at + 0.15, length);
          at += length + GAP;
        });
        return at;
      };
      /**
       * Her phone rings in her pocket; she takes it out, and he walks back off while she's on the call
       * (talking when it's her line, listening when it's the caller's). She puts it away. Returns when
       * she's done and he's gone.
       */
      const ring = all('[data-part="phone-ring"]', lead);
      const ripples = all('[data-part="ripple"]', lead);
      const callAndLeave = (t: gsap.core.Timeline, lines: Line[], at: number) => {
        t.fromTo(ring, { autoAlpha: 0, y: 4 }, { autoAlpha: 1, y: 0, duration: 0.25, ease: "power2.out" }, at)
          .fromTo(ripples, { scale: 0.5, opacity: 0.9 }, { scale: 2.4, opacity: 0, duration: 0.9, ease: "power1.out", stagger: { each: 0.3, repeat: 1 } }, at)
          .to(ring, { autoAlpha: 0, duration: 0.2 }, at + 1.9);
        // he sees she's busy, and goes
        idle(t, at, 1.1);
        const gone = at + 1.1 + walk(t, "walk-out", at + 1.1, 0, offstage());
        let line = herOnce(t, "phone-out", at + 1.4);
        lines.forEach(({ id, who, line: text }) => {
          const length = lengthOf(text);
          herOnCall(t, line, length + GAP, who === "lead");
          say(t, id, line + 0.1, length);
          line += length + GAP;
        });
        const off = herOnce(t, "phone-away", line);
        return Math.max(off, gone);
      };

      /**
       * One round of the stories: for each, he walks in and they say hello, they talk the service
       * through, she takes a call as he walks back out, and a moment after he comes back with the
       * next. Built as it starts, so his walks are measured then (the next round is built afresh).
       */
      const buildRound = (first: boolean) => {
        const t = gsap.timeline({
          paused: true,
          onComplete: () => {
            current = rounds = buildRound(false);
            current.paused(!visible);
          },
        });
        herFree = 0;
        let at = 0.3;
        STORIES.forEach(({ talk: lines, call }, i) => {
          at = arrive(t, at, first && i === 0 ? GREETING : WELCOME_BACK);
          at = converse(t, lines, at + 0.2);
          at = callAndLeave(t, call, at + 0.3) + AWAY;
        });
        // she stands quietly to the end of the round (he's away)
        if (at > herFree) herIdle(t, herFree, at - herFree);
        if (first)
          t.add(() => {
            try {
              sessionStorage.setItem(ARRIVED_KEY, "1");
            } catch {
              // nothing to remember it in
            }
          }, 1);
        return t;
      };

      // he waits off the footer's right edge, his first steps loaded; she stands at her spot
      gsap.set(producer, { x: offstage() });
      walker.draw("walk-in", 0);
      girl.draw("idle", 0);
      const walkReady = Promise.race([
        Promise.all([walker.load("walk-in", "wave", "idle"), girl.load("idle", "greet", "talk")]),
        new Promise((r) => setTimeout(r, 4000)),
      ]);
      walkReady.then(() => {
        walker.load("talk", "walk-out");
        girl.load("phone-out", "call", "phone-away");
      });

      // playing: round after round of stories (the first with their good mornings, if due); paused while off-screen
      let current: gsap.core.Timeline | null = null;
      let started = false;
      let entered = false;
      let introDone = false;
      let visible = false;
      /** Set once they're ready to go (their first clips decoded), until then nothing plays. */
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
      // (the scene's own box has no height, its people placed against the footer's wall: so it's
      // them that are watched, her and his spot by the board, not the box)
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
        rounds?.kill();
        close();
      };
    },
    { scope: ref, dependencies: [wide], revertOnUpdate: true }
  );

  return ref;
}
