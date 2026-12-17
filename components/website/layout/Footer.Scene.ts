"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { footerContent, type SceneLine } from "@/config/footer";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type Line = SceneLine & { id: string };
const { greeting, stories } = footerContent.scene;
const withIds = (lines: SceneLine[], prefix: string): Line[] => lines.map((l, i) => ({ ...l, id: `${prefix}-${i}` }));
const GREETING = withIds(greeting, "greet");
const STORIES = stories.map((s, i) => ({ talk: withIds(s.talk, `s${i}-talk`), call: withIds(s.call, `s${i}-call`) }));

/** Every line of the scene, each with the id of its bubble (`data-bubble`): the footer renders them all. */
export const SCENE_LINES: Line[] = [...GREETING, ...STORIES.flatMap((s) => [...s.talk, ...s.call])];

/** Set once he has walked in and they've said hello: they don't do it again this session. */
const ARRIVED_KEY = "ctm-footer-arrived";

/** How long a bubble stays up for its line (s). */
const lengthOf = (line: string) => Math.max(1.8, line.length * 0.065);
/** The pause between one line and the next (s). */
const GAP = 0.35;

/**
 * The little scene by the footer's board (inside `ref`). Each expression is one
 * of their drawn poses (`data-pose`: hers listening, calling, greeting, talking;
 * his listening, walking, greeting, talking), swapped in with a quick dissolve.
 *
 *  - Once a session, when the footer scrolls into view: he walks in from the
 *    right to his place by the board, and they greet each other.
 *  - Then, round and round, one story per service (footerContent.scene.stories):
 *    they talk it through, whoever's speaking `talking` and the other
 *    `listening`; her phone rings in her pocket and she takes the call
 *    (`calling`; the caller's lines from her phone) while he stands at ease;
 *    after it they go on to the next service.
 *
 * Also: `data-actor="lead" | "producer"` (each wraps one of them, their floor
 * shadow and their bubbles), her phone's ring (`data-part="phone-ring"`, its
 * `"ripple"`s) and the bubbles (`data-bubble="<id>"`, SCENE_LINES). Waits for the
 * welcome gateway, pauses while off-screen, and doesn't play at all with
 * reduced motion (they just stand there).
 */
export function useFooterScene() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const el = ref.current;
      if (!el || !contextSafe || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const all = <T extends Element = HTMLElement>(sel: string, scope: Element = el) => gsap.utils.toArray<T>(sel, scope);
      const [lead] = all('[data-actor="lead"]');
      const [producer] = all('[data-actor="producer"]');
      if (!lead || !producer) return;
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
      const actor = (who: Line["who"]) => (who === "producer" ? producer : lead);
      /** The two of them talking, a line at a time: the speaker in `speaking`, the other listening. Returns when it's over. */
      const converse = (t: gsap.core.Timeline, lines: Line[], at: number, speaking = "talking") => {
        lines.forEach(({ id, who, line }) => {
          const speaker = actor(who);
          pose(t, speaker, speaking, at);
          pose(t, speaker === lead ? producer : lead, "listening", at);
          say(t, id, at + 0.15, lengthOf(line));
          at += lengthOf(line) + GAP;
        });
        pose(t, lead, "listening", at - GAP);
        pose(t, producer, "listening", at - GAP);
        return at;
      };
      /** Her phone rings in her pocket; she takes the call (he waits, at ease) and puts it away. Returns when it's over. */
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

      // the stories, round and round: talk a service through, then her call, then the next
      const loop = gsap.timeline({ repeat: -1, paused: true });
      let at = 0.4;
      STORIES.forEach(({ talk, call }) => {
        at = converse(loop, talk, at);
        at = takeCall(loop, call, at + 0.5);
      });

      // once a session: he walks in from the right (off the footer's edge), his walk cycle playing, and they say hello
      let intro: gsap.core.Timeline | null = null;
      const footer = el.closest("footer") ?? document.body;
      /** How far right he must be to stand just past the footer's edge (measured from his place, whatever he's shifted by now). */
      const offstage = () => {
        const left = producer.getBoundingClientRect().left - Number(gsap.getProperty(producer, "x"));
        return footer.getBoundingClientRect().right - left + 30;
      };
      const [cycle] = posesOf(producer).filter((p) => p.dataset.pose === "walking");
      // his walk: a frame at a time, drawn into the pose's canvas from the sheet (decoded off the page)
      const canvas = cycle?.querySelector<HTMLCanvasElement>('[data-part="walk-frame"]');
      const frames = Number(cycle?.dataset.frames) || 1;
      const cols = Number(cycle?.dataset.cols) || frames;
      const rows = Math.ceil(frames / cols);
      let sheet: ImageBitmap | null = null;
      const drawFrame = (frame: number) => {
        const ctx = canvas?.getContext("2d");
        if (!canvas || !ctx || !sheet) return;
        // the canvas matches its box in device pixels, so the frame is drawn once, crisp, and not resampled again
        const w = Math.round(canvas.clientWidth * devicePixelRatio);
        const h = Math.round(canvas.clientHeight * devicePixelRatio);
        if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h });
        const cw = sheet.width / cols;
        const ch = sheet.height / rows;
        ctx.clearRect(0, 0, w, h);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(sheet, (frame % cols) * cw, Math.floor(frame / cols) * ch, cw, ch, 0, 0, w, h);
      };
      /** Settles once his walk's sheet is loaded and decoded (or after a while regardless). */
      let walkReady: Promise<unknown> = Promise.resolve();
      if (!arrived) {
        gsap.set(producer, { x: offstage() });
        gsap.set(posesOf(producer), { opacity: (_: number, p: HTMLElement) => (p.dataset.pose === "walking" ? 1 : 0) });
        const src = cycle?.dataset.sheet;
        if (src) {
          const img = new Image();
          img.src = src;
          const loaded = img
            .decode()
            .then(() => createImageBitmap(img))
            .then((bitmap) => {
              sheet = bitmap;
              drawFrame(0);
            })
            .catch(() => undefined);
          walkReady = Promise.race([loaded, new Promise((r) => setTimeout(r, 4000))]);
        }
      }
      /** Built as he sets off, so his distance in is measured then. */
      const buildIntro = () => {
        const t = gsap.timeline({
          paused: true,
          onComplete: () => {
            current = loop;
            loop.paused(!visible);
          },
        });
        t.add(() => {
          try {
            sessionStorage.setItem(ARRIVED_KEY, "1");
          } catch {
            // nothing to remember it in
          }
        }, 0);
        // an unhurried stroll that eases to a stop. The frames follow the ground covered: one cycle (two
        // steps) is 0.58 of his height, measured off the drawing (his planted foot slides back ~7px a
        // frame of a 470px cell over 39 frames), so the planted foot stays put on the floor and doesn't
        // skate; at his top speed that's the video's own 25 frames a second, slowing as he stops
        const distance = offstage();
        const height = producer.offsetHeight;
        const perCycle = height * 0.58;
        const walk = gsap.utils.clamp(3, 10, distance / (height * 0.24));
        // he moves a frame's worth of ground with each frame, not smoothly in between: drawn frames
        // with a gliding body make the planted foot slide and then snap back each frame (a jitter that
        // grows as he slows). Stepped, the planted foot stays fixed to the floor, as in the video.
        // (Whole steps, so the last one lands him exactly on his spot; whole device pixels, so his
        // edges don't shimmer between frames.)
        const steps = Math.max(1, Math.round(distance / (perCycle / frames)));
        const step = distance / steps;
        const px = (v: number) => Math.round(v * devicePixelRatio) / devicePixelRatio;
        const walked = { steps: 0 };
        let shown = -1;
        gsap.set(producer, { x: px(distance) });
        t.to(
          walked,
          {
            steps,
            duration: walk,
            ease: "sine.out",
            onUpdate: () => {
              const n = Math.floor(walked.steps);
              if (n === shown) return;
              shown = n;
              gsap.set(producer, { x: px(distance - n * step) });
              drawFrame(n % frames);
            },
          },
          0
        );
        pose(t, producer, "listening", walk, 0.2);
        converse(t, GREETING, walk + 0.4, "greeting");
        return t;
      };

      // playing: the walk-in first (if it's due), then the loop; paused while off-screen
      let current: gsap.core.Timeline = loop;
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
          if (!arrived) current = intro = buildIntro();
          current.paused(!visible);
        });
        // (and once the page has caught its breath: the footer coming into view costs the browser a
        // few hundred ms of work, and his first steps would stutter through it)
        walkReady.then(() => (arrived ? go() : "requestIdleCallback" in window ? requestIdleCallback(go, { timeout: 900 }) : setTimeout(go, 400)));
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
        if (ready) current.paused(!visible);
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
        intro?.kill();
        loop.kill();
        sheet?.close();
      };
    },
    { scope: ref }
  );

  return ref;
}
