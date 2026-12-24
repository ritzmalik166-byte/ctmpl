"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { topicPaper } from "../constants/blog.constants";
import type { HeroSearch } from "../lib/heroSearch";
import searchImg from "@/public/images/website/blog/thinker/search.webp";
import characterImg from "@/public/images/website/blog/thinker/character.webp";
import eyeLHalf from "@/public/images/website/blog/thinker/eye-l-half.webp";
import eyeLClosed from "@/public/images/website/blog/thinker/eye-l-closed.webp";
import eyeRHalf from "@/public/images/website/blog/thinker/eye-r-half.webp";
import eyeRClosed from "@/public/images/website/blog/thinker/eye-r-closed.webp";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/*
 * The thinker ("blog page.png", 1683 × 2103), cut into layers in
 * public/images/website/blog/thinker: the search bar and its results panel
 * (typed query and the three result cards wiped blank), the thinker on his
 * bean bag (the panel lifted off from behind his hair), and a half-shut and a
 * shut lid for each eye. The stage is the creative's own pixels, cropped to
 * x 210…1465, y 80…2100, with the thinker set GAP px lower so there is air
 * between his hair and the results panel.
 */
const GAP = 90;
const STAGE = { w: 1255, h: 2020 + GAP };
const at = (x: number, y: number) => ({ left: x - 210, top: y - 80 });
/** The thinker's layers sit GAP lower than in the creative. */
const low = (x: number, y: number) => at(x, y + GAP);
const LAYER = {
  search: { ...at(248, 90), width: 1197, height: 821 },
  character: { ...low(217, 838), width: 1217, height: 1255 },
};
const EYES = [
  { ...low(803, 968), width: 44, height: 31, half: eyeLHalf, closed: eyeLClosed },
  { ...low(864, 986), width: 54, height: 36, half: eyeRHalf, closed: eyeRClosed },
];
/** The query's line in the bar, the loader under it and the mic. */
const QUERY = { ...at(490, 128), width: 830, height: 90 };
const LOADER = { ...at(492, 222), width: 812, height: 6 };
const MIC = at(1361, 176);
/**
 * Each result card: the panel's card it sits on (the hover target), and inside
 * it the thumbnail slot (where the creative's icon tiles were) and the text column.
 */
const card = (x0: number, y0: number, x1: number, y1: number, thumb: [number, number, number, number], text: [number, number, number, number]) => ({
  box: { ...at(x0, y0), width: x1 - x0, height: y1 - y0 },
  thumb: { left: thumb[0] - x0, top: thumb[1] - y0, width: thumb[2], height: thumb[3] },
  text: { left: text[0] - x0, top: text[1] - y0, width: text[2], height: text[3] },
});
const CARDS = [
  card(382, 285, 1310, 466, [403, 298, 300, 160], [736, 300, 548, 155]),
  card(382, 487, 1310, 670, [405, 497, 302, 163], [736, 500, 548, 157]),
  card(382, 685, 1310, 853, [405, 695, 303, 148], [736, 696, 548, 146]),
];
/** The "found it" sparks either side of his head. */
const SPARKS = [
  { ...low(1080, 915), rotate: 40 },
  { ...low(770, 905), rotate: -40 },
];
const RAYS = [-40, 0, 40];

const NAVY = "#1b2150";
const INK = "var(--font-instrument), system-ui, sans-serif";

function Card({ hit, i, s, shown }: { hit: HeroSearch["hits"][number]; i: number; s: number; shown: boolean }) {
  const { box, thumb, text } = CARDS[i];
  return (
    <a
      href={hit.href} title={hit.title}
      tabIndex={-1}
      data-hit={s}
      data-card={i}
      className="group pointer-events-auto absolute block cursor-pointer"
      style={{ ...box, opacity: shown ? 1 : 0, visibility: shown ? "inherit" : "hidden" }}
    >
      {/* on hover the card lifts off the panel: a paper card rises under the result, which tilts up with it */}
      <span className="absolute inset-0 block transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-translate-y-[14px] group-hover:scale-[1.035]">
        <span
          aria-hidden="true"
          className="absolute -inset-[4px] block rounded-[34px] bg-[#fbe9d6] opacity-0 shadow-[0_26px_40px_-10px_rgb(90_55_25/0.45),0_0_0_3px_rgb(255_255_255/0.7)] transition-opacity duration-300 group-hover:opacity-100"
        />
        <span data-thumb className="absolute block overflow-hidden" style={{ ...thumb, borderRadius: 24, boxShadow: "inset 0 0 0 3px rgb(255 255 255 / 0.35), 0 4px 8px rgb(90 60 30 / 0.22)" }}>
          <Image
            src={hit.cover}
            alt={hit.title} title={hit.title} aria-hidden="true"
            fill
            loading="eager"
            sizes="(min-width: 1024px) 140px, 30vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-110"
          />
        </span>
        <span className="absolute flex flex-col justify-center" style={{ ...text, fontFamily: INK }}>
          <span
            data-title
            className="line-clamp-2 font-bold text-[#1b2150] underline decoration-transparent decoration-[4px] underline-offset-[8px] transition-colors duration-300 group-hover:text-terracotta-deep group-hover:decoration-current"
            style={{ fontSize: 39, lineHeight: "46px", letterSpacing: -0.5 }}
          >
            {hit.title}
          </span>
        <span data-meta className="flex items-center" style={{ marginTop: 12, gap: 14, fontSize: 25, lineHeight: "30px", color: "#6f6a75", fontWeight: 600 }}>
          <span style={{ padding: "2px 14px", borderRadius: 99, background: topicPaper(hit.topic), color: NAVY }}>{hit.topic}</span>
          {hit.readTime} min read
            <span className="ml-auto -translate-x-3 font-bold text-terracotta-deep opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" style={{ fontSize: 30 }}>
              Read →
            </span>
          </span>
        </span>
      </span>
    </a>
  );
}

/**
 * 01 · Blog hero scene: the thinker.
 *
 * Chin in hand on his bean bag, he wonders out loud and the search bar over
 * his head types it: one marketing question after another is erased and
 * typed, he hits enter, a Google-coloured loader runs under the query, the
 * last results slip away and three of our posts on that question drop into the
 * cards, and a spark goes off beside his head. He blinks on his own clock
 * (a slow one while the next question forms) and the search panel floats.
 * Reduced motion: the first question and its results, nothing moving.
 */
function HeroThinker({ searches, alt }: { searches: HeroSearch[]; alt: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || !searches.length) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const one = <T extends Element = HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
      const all = <T extends Element = HTMLElement>(sel: string) => Array.from(root.querySelectorAll<T>(sel));

      const query = one("[data-query]");
      const caret = one("[data-caret]");
      const loader = one("[data-loader]");
      const bar = one("[data-bar]");
      const mic = one("[data-mic]");
      const float = one("[data-float]");
      const halves = all("[data-lid='half']");
      const shuts = all("[data-lid='closed']");
      const sparks = all("[data-spark]");

      /* ---------------- eyes ---------------- */
      let blinking = false;
      const blink = (slow = 1) => {
        blinking = true;
        return gsap
          .timeline({ onComplete: () => void (blinking = false) })
          .set(halves, { opacity: 1 })
          .set(shuts, { opacity: 1 }, 0.035 * slow)
          .set(halves, { opacity: 0 }, 0.035 * slow)
          .set(halves, { opacity: 1 }, 0.035 * slow + 0.07 * slow)
          .set(shuts, { opacity: 0 }, 0.035 * slow + 0.07 * slow)
          .set(halves, { opacity: 0 }, 0.035 * slow * 2 + 0.07 * slow);
      };
      let running = false;
      // a result under the pointer holds the search still, so it can be clicked
      let hovered = false;
      const hold = (on: boolean) => {
        hovered = on;
        if (story) story.paused(!running || hovered);
      };
      const onEnter = () => hold(true);
      const onLeave = () => hold(false);
      const cards = all("[data-card]");
      cards.forEach((c) => {
        c.addEventListener("pointerenter", onEnter);
        c.addEventListener("pointerleave", onLeave);
      });
      const blinkLoop = contextSafe(() => {
        if (running && !blinking) {
          blink();
          if (Math.random() < 0.22) gsap.delayedCall(0.24, () => void blink());
        }
        gsap.delayedCall(2.4 + Math.random() * 3, blinkLoop);
      });

      /* ---------------- the search ---------------- */
      caret.style.opacity = "1";
      const caretBlink = gsap.to(caret, { opacity: 0, duration: 0.45, ease: "steps(1)", repeat: -1, yoyo: true, paused: true });
      const floating = gsap.to(float, { y: () => (root.offsetWidth / STAGE.w) * -7, duration: 2.8, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true });
      const micPulse = gsap.fromTo(
        mic,
        { scale: 0.7, opacity: 0.55 },
        { scale: 1.6, opacity: 0, duration: 1.1, ease: "power1.out", repeat: -1, paused: true },
      );

      const text = { n: searches[0].query.length };
      let current = 0;
      const show = (s: number) => void (query.textContent = searches[s].query.slice(0, Math.round(text.n)));

      const spark = () =>
        gsap.fromTo(
          sparks.flatMap((g) => Array.from(g.querySelectorAll(":scope > span > span"))),
          { scaleY: 0, opacity: 0 },
          { scaleY: 1, opacity: 1, duration: 0.22, ease: "back.out(3)", stagger: 0.04, yoyo: true, repeat: 1, repeatDelay: 0.5, transformOrigin: "50% 100%" },
        );

      const search = (next: number) => {
        const prev = current;
        const word = searches[next].query;
        const tl = gsap.timeline();
        // erase what's there
        const solidCaret = () => {
          caretBlink.pause();
          gsap.set(caret, { opacity: 1 });
        };
        tl.add(solidCaret)
          .to(text, { n: 0, duration: Math.max(0.35, text.n * 0.028), ease: "none", onUpdate: () => show(prev) })
          // the next question forms: a slow, thoughtful blink
          .add(() => void (current = next, caretBlink.restart(), micPulse.restart()), "+=0.1")
          .add(() => void (blinking || blink(2.2)), "+=0.15")
          .addLabel("type", "+=0.75")
          .add(solidCaret, "type");
        // typed a key at a time, with a human rhythm
        let t = 0;
        for (let c = 1; c <= word.length; c++) {
          t += 0.055 + Math.random() * 0.06 + (word[c - 1] === " " ? 0.06 : 0);
          tl.add(() => void ((text.n = c), show(next)), `type+=${t}`);
        }
        // enter
        tl.add(() => {
          micPulse.pause();
          gsap.to(mic, { opacity: 0, duration: 0.2 });
        }, `type+=${t + 0.25}`)
          .to(bar, { scale: 0.985, duration: 0.09, ease: "power2.in", transformOrigin: "50% 50%" }, `type+=${t + 0.3}`)
          .to(bar, { scale: 1, duration: 0.35, ease: "back.out(3)" })
          .fromTo(loader, { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: 0.7, ease: "power2.inOut" }, "<")
          .to(loader, { opacity: 0, duration: 0.2 })
          // card by card, the old result slips away and the new one drops in over it
          .addLabel("swap", "<-0.35");
        CARDS.forEach((_, i) => {
          const out = all(`[data-hit='${prev}'][data-card='${i}']`);
          const inn = all(`[data-hit='${next}'][data-card='${i}']`);
          const t0 = `swap+=${i * 0.14}`;
          tl.to(out, { x: -40, opacity: 0, rotation: -1.5, duration: 0.28, ease: "power2.in" }, t0)
            .set(out, { visibility: "hidden", x: 0, rotation: 0 }, `${t0}+0.28`)
            .set(inn, { visibility: "inherit" }, `${t0}+0.14`)
            .fromTo(inn, { y: 46, opacity: 0, rotation: 1.5, scale: 0.96 }, { y: 0, opacity: 1, rotation: 0, scale: 1, duration: 0.6, ease: "back.out(1.6)" }, `${t0}+0.14`)
            .fromTo(inn.map((h) => h.querySelector("[data-thumb]")), { scale: 0.6, rotation: -6 }, { scale: 1, rotation: 0, duration: 0.55, ease: "back.out(2.2)" }, `${t0}+0.19`)
            .fromTo(inn.map((h) => h.querySelector("[data-meta]")), { opacity: 0, x: -12 }, { opacity: 1, x: 0, duration: 0.35, ease: "power2.out" }, `${t0}+0.4`);
        });
        tl
          .add(spark, "swap+=0.55")
          .add(() => void caretBlink.restart());
        return tl;
      };

      let story: gsap.core.Timeline | null = null;
      const next = contextSafe(() => {
        story = search((current + 1) % searches.length);
        story.paused(!running || hovered);
        story.eventCallback("onComplete", () => void gsap.delayedCall(3.2, next));
      });

      /* ---------------- run only on screen, after the page intro ---------------- */
      let entered = false;
      let onScreen = true;
      let started = false;
      const loops = [caretBlink, floating];
      const sync = () => {
        running = entered && onScreen && !document.hidden;
        loops.forEach((tl) => (running ? tl.play() : tl.pause()));
        if (running && !started) {
          started = true;
          gsap.delayedCall(2.2, next);
        }
        if (story) story.paused(!running || hovered);
      };
      const st = ScrollTrigger.create({ trigger: root, start: "top bottom", end: "bottom top", onToggle: (self) => ((onScreen = self.isActive), sync()) });
      document.addEventListener("visibilitychange", sync);
      blinkLoop();
      const stopWaiting = afterIntro(contextSafe(() => void ((entered = true), sync())));

      return () => {
        cards.forEach((c) => {
          c.removeEventListener("pointerenter", onEnter);
          c.removeEventListener("pointerleave", onLeave);
        });
        stopWaiting();
        st.kill();
        document.removeEventListener("visibilitychange", sync);
      };
    },
    { scope: ref, dependencies: [searches] },
  );

  return (
    <div ref={ref} role="group" aria-label={alt} className="relative w-full @container" style={{ aspectRatio: `${STAGE.w} / ${STAGE.h}` }}>
      <div
        aria-hidden="true"
        className="absolute top-0 left-0 origin-top-left select-none"
        style={{ width: STAGE.w, height: STAGE.h, transform: `scale(tan(atan2(100cqw, ${STAGE.w}px)))` }}
      >
        {/* the search panel, floating over his head */}
        <div data-float className="absolute inset-0">
          <div data-bar className="absolute inset-0">
            <Image src={searchImg} alt="Search panel looking up marketing questions on our blog" title="Search panel looking up marketing questions on our blog" priority sizes="(min-width: 1024px) 420px, 90vw" className="absolute max-w-none" style={LAYER.search} />
            <div className="absolute flex items-center overflow-hidden whitespace-nowrap" style={{ ...QUERY, fontFamily: INK, fontWeight: 700, fontSize: 60, letterSpacing: -1, color: NAVY }}>
              <span data-query>{searches[0]?.query}</span>
              <span data-caret className="ml-1.5 inline-block" style={{ width: 5, height: 62, borderRadius: 3, background: NAVY, opacity: 0 }} />
            </div>
            <div
              data-loader
              className="absolute origin-left"
              style={{ ...LOADER, borderRadius: 3, opacity: 0, background: "linear-gradient(90deg,#4285f4 0 25%,#ea4335 25% 50%,#fbbc05 50% 75%,#34a853 75%)" }}
            />
            <span
              data-mic
              className="absolute rounded-full"
              style={{ left: MIC.left - 46, top: MIC.top - 46, width: 92, height: 92, border: "5px solid #ea4335", opacity: 0 }}
            />
          </div>

          {/* the results: every search's three cards, stacked; one set shows */}
          {CARDS.map((_, i) => (
            <div key={i} data-slot={i} className="pointer-events-none absolute inset-0">
              {searches.map((s, si) => s.hits[i] && <Card key={si} hit={s.hits[i]} i={i} s={si} shown={si === 0} />)}
            </div>
          ))}
        </div>

        {/* the thinker, his hair over the panel's foot */}
        <Image src={characterImg} alt="Marketer thinking up the next blog question" title="Marketer thinking up the next blog question" priority sizes="(min-width: 1024px) 420px, 90vw" className="absolute max-w-none" style={LAYER.character} />
        {EYES.map((e, i) => (
          <span key={i}>
            <Image data-lid="half" src={e.half} alt="Marketer thinking up the next blog question" title="Marketer thinking up the next blog question" unoptimized className="absolute max-w-none" style={{ left: e.left, top: e.top, width: e.width, height: e.height, opacity: 0 }} />
            <Image data-lid="closed" src={e.closed} alt="Marketer thinking up the next blog question" title="Marketer thinking up the next blog question" unoptimized className="absolute max-w-none" style={{ left: e.left, top: e.top, width: e.width, height: e.height, opacity: 0 }} />
          </span>
        ))}

        {/* "found it" sparks */}
        {SPARKS.map((s, i) => (
          <div key={i} data-spark className="absolute" style={{ left: s.left, top: s.top, width: 0, height: 0, rotate: `${s.rotate}deg` }}>
            {RAYS.map((r) => (
              <span key={r} className="absolute top-0 left-0" style={{ transform: `rotate(${r}deg) translateY(-30px)` }}>
                <span
                  className="absolute block"
                  style={{ left: -7, bottom: 0, width: 14, height: 46, borderRadius: 7, background: "#f2b632", boxShadow: "0 2px 0 #c98a17", opacity: 0 }}
                />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default HeroThinker;
