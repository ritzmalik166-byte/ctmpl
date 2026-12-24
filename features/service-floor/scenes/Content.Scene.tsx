"use client";

import { useId, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { afterIntro } from "@/lib/helpers/afterIntro";
import baseImg from "@/public/images/website/services/content-marketing/writer/base.webp";
import headImg from "@/public/images/website/services/content-marketing/writer/head.webp";
import browImg from "@/public/images/website/services/content-marketing/writer/brow.webp";
import irisImg from "@/public/images/website/services/content-marketing/writer/iris.webp";
import rimImg from "@/public/images/website/services/content-marketing/writer/rim.webp";
import keysAImg from "@/public/images/website/services/content-marketing/writer/keys-a.webp";
import keysBImg from "@/public/images/website/services/content-marketing/writer/keys-b.webp";
import keysCImg from "@/public/images/website/services/content-marketing/writer/keys-c.webp";
import keysDImg from "@/public/images/website/services/content-marketing/writer/keys-d.webp";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/*
 * The writers' room ("Paper-cut writer builds lasting brands_blog.png",
 * 1402 × 1122), cut into layers in public/images/website/services/
 * content-marketing/writer: the base (desk, writer, monitor, the editor's page
 * wiped blank, the head lifted off above the neck), the head (near brow
 * painted out), the brow, the iris, the near lens rim (drawn back over the
 * eye and brow), and four feathered groups of fingertips on the keys.
 * Coordinates are the creative's own pixels.
 */
const STAGE = { w: 1402, h: 1122 };
type Box = { src: string; x: number; y: number; w: number; h: number };
const IMG = {
  base: { src: baseImg.src, x: 0, y: 0, w: 1402, h: 1122 },
  head: { src: headImg.src, x: 200, y: 70, w: 452, h: 404 },
  brow: { src: browImg.src, x: 438, y: 266, w: 94, h: 34 },
  iris: { src: irisImg.src, x: 484, y: 299, w: 23, h: 23 },
  rim: { src: rimImg.src, x: 470, y: 282, w: 58, h: 74 },
} satisfies Record<string, Box>;
/** Fingertips: each group presses toward the keys along (dx, dy). */
const KEYS = [
  { src: keysAImg.src, x: 690, y: 912, w: 49, h: 75, dx: 0.35, dy: 1 },
  { src: keysBImg.src, x: 738, y: 905, w: 53, h: 80, dx: 0.3, dy: 1 },
  { src: keysCImg.src, x: 800, y: 885, w: 46, h: 82, dx: 0.25, dy: 1 },
  { src: keysDImg.src, x: 845, y: 880, w: 54, h: 87, dx: 0.2, dy: 1 },
];
/** The head turns on the neck. */
const NECK = "395 462";

/** The near eye: its opening (under the lashes) and the lid that slides down over it. */
const EYE = {
  open: "458.5,308.5 464,306.5 470,305 481,303 492.5,302 500,302.4 504,304.5 505.5,312 505.5,319 500,318.4 490,318.4 481,316.4 471,313.4 463.5,310.8",
  lid: "M454 284 H510 V319.5 Q500 319 490 319 Q480 317.5 471 314 Q464 311.5 458 309 Z",
  lash: "M458 309 Q464 311.5 471 314 Q480 317.5 490 319 Q500 319.4 506 319",
  lift: 18,
};

/* ------------------------------------------------------------------ */
/* the editor on the monitor: the agency's own blog post, typed live    */
/* ------------------------------------------------------------------ */

/** The blank page under the banner, as [top-left, top-right, bottom-right, bottom-left]. */
type Pt = readonly [number, number];
const PAGE = { w: 548, h: 254, quad: [[742, 529], [1290, 518], [1287, 772], [739, 781]] as const };

function quadMatrix(w: number, h: number, q: readonly [Pt, Pt, Pt, Pt]) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  const det = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / det;
  const k = (dx1 * dy3 - dx3 * dy1) / det;
  const a = x1 - x0 + g * x1, b = x3 - x0 + k * x3;
  const d = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
  const n = (v: number) => Math.round(v * 1e7) / 1e7;
  return `matrix3d(${[a / w, d / w, 0, g / w, b / h, e / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].map(n).join(",")})`;
}

/** A run of text; `kw` marks the focus keyword. */
type Run = { text: string; kw?: boolean };
type Block = { kind: "title" | "meta" | "p" | "h2"; runs: Run[]; speed: number };
/** From the post "How to plan an integrated marketing campaign that actually works" (/blog). */
const POST: Block[] = [
  { kind: "title", speed: 0.042, runs: [{ text: "How to plan an " }, { text: "integrated marketing campaign", kw: true }, { text: " that actually works" }] },
  { kind: "meta", speed: 0, runs: [{ text: "Agency notes · 6 min read · Creative Thinks Media" }] },
  {
    kind: "p",
    speed: 0.02,
    runs: [
      { text: "Most brands don’t fail for lack of ideas. They fail because the newspaper ad says one thing, the reels say another and the website says a third. An " },
      { text: "integrated marketing campaign", kw: true },
      { text: " fixes that: one idea, planned once, carried across every channel your customer actually uses." },
    ],
  },
  { kind: "h2", speed: 0.04, runs: [{ text: "1. Start with one clear business goal" }] },
  {
    kind: "p",
    speed: 0.02,
    runs: [
      { text: "“More awareness” is not a goal. “Sixty site visits for the new tower by month end” is. Before we talk about creative, we agree on the number that matters and how we will measure it." },
    ],
  },
];
const LENGTH = POST.map((b) => b.runs.reduce((n, r) => n + r.text.length, 0));
const WORDS = POST.map((b) => b.runs.map((r) => r.text).join("").split(/\s+/).filter(Boolean).length);

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
/** A block's HTML with its first `n` characters typed. */
function typed(block: Block, n: number) {
  let left = n;
  let html = "";
  for (const r of block.runs) {
    if (left <= 0) break;
    const part = esc(r.text.slice(0, left));
    left -= r.text.length;
    html += r.kw ? `<mark data-kw>${part}</mark>` : part;
  }
  return html;
}

const SERIF = "Georgia, 'Times New Roman', serif";
const STYLE: Record<Block["kind"], React.CSSProperties> = {
  title: { fontFamily: SERIF, fontWeight: 700, fontSize: 25, lineHeight: "29px", color: "#1e2130", letterSpacing: -0.3 },
  meta: { fontFamily: "var(--font-inter), system-ui, sans-serif", fontSize: 9.5, lineHeight: "14px", color: "#8a7f72", marginTop: 7, textTransform: "uppercase", letterSpacing: 0.6 },
  p: { fontFamily: SERIF, fontSize: 12.5, lineHeight: "19px", color: "#3a3640", marginTop: 9 },
  h2: { fontFamily: SERIF, fontWeight: 700, fontSize: 16, lineHeight: "21px", color: "#1e2130", marginTop: 12 },
};

function Editor() {
  const ui = { fontFamily: "var(--font-inter), system-ui, sans-serif" };
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <style>{`[data-editor] mark{background:linear-gradient(transparent 55%,rgb(255 210 90 / var(--kw,0)) 55%);color:inherit;font-weight:inherit}[data-editor] [data-caret]{display:inline-block;width:1.5px;height:1em;margin-left:1px;vertical-align:-0.12em;background:#c2410c}`}</style>
      <div data-editor data-scroll style={{ position: "absolute", left: 14, right: 14, top: 8 }}>
        {POST.map((b, i) => (
          <div key={i} data-block={i} style={STYLE[b.kind]} />
        ))}
      </div>
      {/* the writing assistant along the foot of the page */}
      <div
        data-seo-bar
        style={{ ...ui, position: "absolute", left: 6, right: 6, bottom: 5, height: 22, borderRadius: 6, background: "rgb(255 252 246 / 0.96)", boxShadow: "0 1px 4px rgb(60 40 20 / 0.18)", display: "flex", alignItems: "center", gap: 10, padding: "0 9px", fontSize: 9.5, color: "#5b5248", whiteSpace: "nowrap" }}
      >
        <span style={{ display: "flex", alignItems: "center", gap: 5, fontWeight: 700, color: "#1e2130" }}>
          SEO
          <span data-seo-score style={{ minWidth: 22, textAlign: "center", padding: "1px 5px", borderRadius: 9, background: "#e9893a", color: "#fff" }}>
            12
          </span>
        </span>
        <span>
          Keyword <b style={{ color: "#1e2130" }}>integrated marketing campaign</b> <span data-kw-check style={{ color: "#a8a097" }}>○</span>
        </span>
        <span style={{ marginLeft: "auto" }}>
          <span data-words>0</span> words
        </span>
      </div>
      {/* published */}
      <div
        data-published
        style={{ ...ui, position: "absolute", right: 12, top: 10, padding: "5px 10px", borderRadius: 7, background: "#1f7a4d", color: "#fff", fontSize: 11, fontWeight: 700, boxShadow: "0 4px 12px rgb(20 60 40 / 0.3)", opacity: 0 }}
      >
        ✓ Published
      </div>
      <div data-select style={{ position: "absolute", inset: 0, background: "rgb(70 130 230 / 0.22)", opacity: 0 }} />
    </div>
  );
}

/** Steam off the coffee: three wisps that rise, sway and fade. */
const STEAM = [
  { x: 1122, d: "M0 0 C-14 -24 14 -44 0 -70 C-12 -92 10 -108 2 -126", w: 9 },
  { x: 1140, d: "M0 0 C12 -22 -12 -46 2 -68 C14 -88 -8 -106 0 -124", w: 8 },
  { x: 1158, d: "M0 0 C-10 -20 12 -40 0 -62 C-10 -82 8 -98 0 -114", w: 7 },
];
const STEAM_Y = 888;

function Img({ box, ...rest }: { box: Box; [k: `data-${string}`]: string | number | undefined }) {
  return <image {...rest} href={box.src} x={box.x} y={box.y} width={box.w} height={box.h} />;
}

/**
 * Floor 03 · the writers' room, live.
 *
 * The writer drafts the agency's own blog post on his monitor: the title types
 * out, he stops to think (chin up, eyes up, brow raised, a slow blink), then
 * the intro runs on — the focus keyword gets highlighted and the SEO score in
 * the writing assistant climbs — a subheading and its paragraph follow, the
 * page scrolls with the caret, and the post is published. His fingertips tap
 * the keys while he types, he blinks on his own clock, and his coffee steams.
 * Reduced motion: the finished post on screen, nothing moving.
 */
function ContentScene({ alt }: { alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const id = (name: string) => `${uid}-${name}`;

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe) return;
      const one = <T extends Element = HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
      const all = <T extends Element = HTMLElement>(sel: string) => Array.from(root.querySelectorAll<T>(sel));

      const blocks = all("[data-block]");
      const scroll = one("[data-scroll]");
      const score = one("[data-seo-score]");
      const kwCheck = one("[data-kw-check]");
      const words = one("[data-words]");
      const published = one("[data-published]");
      const select = one("[data-select]");
      const editor = one("[data-editor]");

      /* ---------------- the page's state ---------------- */
      const doc = { block: 0, chars: 0, kw: 0, seo: 12 };
      let last = "";
      const VIEW_H = PAGE.h - 38;
      const render = (caret: boolean) => {
        const key = `${doc.block}:${Math.floor(doc.chars)}:${caret}`;
        if (key !== last) {
          last = key;
          blocks.forEach((el, i) => {
            const n = i < doc.block ? LENGTH[i] : i === doc.block ? Math.floor(doc.chars) : 0;
            el.innerHTML = typed(POST[i], n) + (caret && i === doc.block ? "<span data-caret></span>" : "");
          });
          // keep the caret in view
          const c = editor.querySelector<HTMLElement>("[data-caret]");
          if (c) {
            const bottom = c.offsetTop + c.offsetHeight + scroll.offsetTop;
            gsap.to(scroll, { y: -Math.max(0, bottom - VIEW_H), duration: 0.35, ease: "power2.out", overwrite: true });
          }
          let w = 0;
          POST.forEach((b, i) => {
            if (i < doc.block) w += WORDS[i];
            else if (i === doc.block) w += typed(b, Math.floor(doc.chars)).replace(/<[^>]+>/g, "").split(/\s+/).filter(Boolean).length;
          });
          words.textContent = String(w);
        }
        editor.style.setProperty("--kw", String(doc.kw));
        score.textContent = String(Math.round(doc.seo));
        score.style.background = doc.seo >= 80 ? "#1f9d5c" : doc.seo >= 50 ? "#d9a21b" : "#e9893a";
      };

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        Object.assign(doc, { block: POST.length - 1, chars: LENGTH[POST.length - 1], kw: 1, seo: 92 });
        render(false);
        kwCheck.textContent = "✓";
        kwCheck.style.color = "#1f9d5c";
        return;
      }

      /* ---------------- face ---------------- */
      const headIdle = one<SVGGElement>("[data-head-idle]");
      const head = one<SVGGElement>("[data-head]");
      const brow = one<SVGImageElement>("[data-brow]");
      const iris = one<SVGGElement>("[data-iris]");
      const lid = one<SVGGElement>("[data-lid]");
      const fingers = all<SVGImageElement>("[data-key]");
      const wisps = all<SVGGElement>("[data-wisp]");

      const blink = (slow = 1) =>
        gsap
          .timeline()
          .to(lid, { y: EYE.lift, duration: 0.07 * slow, ease: "power2.in" })
          .to(lid, { y: 0, duration: 0.13 * slow, ease: "power2.out" }, `+=${0.03 * slow}`);
      const look = (x: number, y: number, duration = 0.25) => gsap.to(iris, { x, y, duration, ease: "power2.out" });

      let running = false;
      let typing = false;
      let lastKey = -1;
      const tap = contextSafe(() => {
        if (running && typing) {
          let i = Math.floor(Math.random() * fingers.length);
          if (i === lastKey) i = (i + 1 + Math.floor(Math.random() * (fingers.length - 1))) % fingers.length;
          lastKey = i;
          const f = fingers[i];
          const depth = 2.4 + Math.random() * 1.4;
          gsap
            .timeline()
            .to(f, { x: Number(f.dataset.dx) * depth, y: Number(f.dataset.dy) * depth, duration: 0.05, ease: "power2.in", overwrite: true })
            .to(f, { x: 0, y: 0, duration: 0.12, ease: "power2.out" });
        }
        gsap.delayedCall(0.07 + Math.random() * 0.1 + (Math.random() < 0.1 ? 0.2 : 0), tap);
      });
      const blinkLoop = contextSafe(() => {
        if (running) {
          blink();
          if (Math.random() < 0.2) gsap.delayedCall(0.26, () => void blink());
        }
        gsap.delayedCall(2.3 + Math.random() * 2.8, blinkLoop);
      });
      // while typing, the eyes follow the line on the screen
      const readLoop = contextSafe(() => {
        if (running && typing) look(gsap.utils.random(-0.6, 1.2), gsap.utils.random(0, 1.2), 0.2);
        gsap.delayedCall(0.8 + Math.random() * 1.2, readLoop);
      });

      const breathe = gsap.to(headIdle, { rotation: 0.5, y: -1.5, svgOrigin: NECK, duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true });
      const steam = wisps.map((w, i) =>
        gsap
          .timeline({ repeat: -1, delay: i * 1.2, paused: true })
          .fromTo(w, { y: 16, opacity: 0, scaleX: 0.8 }, { y: -26, opacity: 0.8, scaleX: 1.15, duration: 1.7, ease: "sine.out", svgOrigin: `${STEAM[i].x} ${STEAM_Y}` })
          .to(w, { y: -70, opacity: 0, scaleX: 1.5, duration: 1.9, ease: "sine.in", svgOrigin: `${STEAM[i].x} ${STEAM_Y}` }),
      );

      /* ---------------- the story ---------------- */
      const typeBlock = (i: number) => {
        const tl = gsap.timeline();
        const b = POST[i];
        tl.add(() => {
          doc.block = i;
          doc.chars = 0;
          typing = b.speed > 0;
        });
        if (b.speed === 0) {
          tl.add(() => void ((doc.chars = LENGTH[i]), render(true)));
          return tl;
        }
        const kwStart = (() => {
          let n = 0;
          for (const r of b.runs) {
            if (r.kw) return n + r.text.length;
            n += r.text.length;
          }
          return -1;
        })();
        tl.to(doc, {
          chars: LENGTH[i],
          duration: LENGTH[i] * b.speed,
          ease: "none",
          onUpdate: () => render(true),
        });
        if (kwStart > 0 && b.kind === "p") {
          // the focus keyword lands: highlight it, tick it, the score climbs
          const at = kwStart * b.speed;
          tl.to(doc, { kw: 1, duration: 0.5, ease: "power2.out" }, at)
            .add(() => {
              kwCheck.textContent = "✓";
              kwCheck.style.color = "#1f9d5c";
            }, at)
            .to(doc, { seo: 64, duration: 0.9, ease: "power2.out", onUpdate: () => render(true) }, at);
        }
        return tl.add(() => void (typing = false));
      };
      const think = (hold = 1.2) =>
        gsap
          .timeline()
          .add(() => void (typing = false))
          .to(head, { rotation: -2.2, y: -2, svgOrigin: NECK, duration: 0.6, ease: "power2.inOut" }, 0)
          .add(look(-2.2, -3.2, 0.35), 0.1)
          .to(brow, { y: -4.5, rotation: -2, transformOrigin: "50% 100%", duration: 0.35, ease: "back.out(2)" }, 0.2)
          .add(blink(1.6), 0.7)
          .to(brow, { y: -2.5, duration: 0.5, ease: "sine.inOut", yoyo: true, repeat: 1 }, 0.9)
          .add(look(0.8, 0.6, 0.25), hold + 0.3)
          .to(brow, { y: 0, rotation: 0, duration: 0.4, ease: "power2.inOut" }, hold + 0.35)
          .to(head, { rotation: 0.8, y: 0, svgOrigin: NECK, duration: 0.25, ease: "power2.out" }, hold + 0.35)
          .to(head, { rotation: 0, svgOrigin: NECK, duration: 0.4, ease: "back.out(2)" }, hold + 0.6);

      const reset = () => {
        Object.assign(doc, { block: 0, chars: 0, kw: 0, seo: 12 });
        kwCheck.textContent = "○";
        kwCheck.style.color = "#a8a097";
        gsap.set([published, select], { opacity: 0 });
        gsap.set(scroll, { y: 0 });
        last = "";
        render(true);
      };

      const story = gsap.timeline({ repeat: -1, paused: true });
      story
        .add(reset, 0)
        .add(typeBlock(0), 0.5)
        .to(doc, { seo: 34, duration: 0.6, onUpdate: () => render(true) })
        .add(think(1.1), "+=0.1")
        .add(typeBlock(1), "+=0.05")
        .add(typeBlock(2), "+=0.25")
        .add(think(0.6), "+=0.1")
        .add(typeBlock(3), "+=0.05")
        .to(doc, { seo: 78, duration: 0.6, onUpdate: () => render(true) }, "<")
        .add(typeBlock(4), "+=0.2")
        .to(doc, { seo: 92, duration: 0.8, onUpdate: () => render(true) })
        // publish: a pleased nod, the badge pops
        .add(() => void render(false))
        .fromTo(published, { opacity: 0, scale: 0.6, y: -6 }, { opacity: 1, scale: 1, y: 0, duration: 0.45, ease: "back.out(2.4)" }, "+=0.2")
        .to(head, { rotation: 1.2, svgOrigin: NECK, duration: 0.25, ease: "power2.out" }, "<")
        .to(head, { rotation: 0, svgOrigin: NECK, duration: 0.5, ease: "back.out(2)" })
        .to(brow, { y: -3, duration: 0.25, yoyo: true, repeat: 1, ease: "power2.out" }, "<")
        // a fresh draft
        .to(select, { opacity: 1, duration: 0.2 }, "+=2.2")
        .to([published, select], { opacity: 0, duration: 0.25 }, "+=0.35");

      /* ---------------- run only on screen, after the page intro ---------------- */
      let entered = false;
      let onScreen = true;
      const loops = [breathe, ...steam];
      const sync = () => {
        running = entered && onScreen && !document.hidden;
        if (running) story.play();
        else story.pause();
        loops.forEach((tl) => (running ? tl.play() : tl.pause()));
      };
      const st = ScrollTrigger.create({ trigger: root, start: "top bottom", end: "bottom top", onToggle: (self) => ((onScreen = self.isActive), sync()) });
      document.addEventListener("visibilitychange", sync);
      reset();
      tap();
      blinkLoop();
      readLoop();
      const stopWaiting = afterIntro(contextSafe(() => void ((entered = true), sync())));

      return () => {
        stopWaiting();
        st.kill();
        document.removeEventListener("visibilitychange", sync);
      };
    },
    { scope: ref },
  );

  return (
    <div ref={ref} role="img" aria-label={alt} title={alt} className="relative w-full @container" style={{ aspectRatio: `${STAGE.w} / ${STAGE.h}` }}>
      <div aria-hidden="true" className="absolute top-0 left-0 origin-top-left" style={{ width: STAGE.w, height: STAGE.h, transform: `scale(tan(atan2(100cqw, ${STAGE.w}px)))` }}>
        <svg width={STAGE.w} height={STAGE.h} viewBox={`0 0 ${STAGE.w} ${STAGE.h}`} overflow="visible" className="absolute inset-0 overflow-visible">
          <defs>
            <filter id={id("blur")} x="-100%" y="-20%" width="300%" height="140%">
              <feGaussianBlur stdDeviation="4" />
            </filter>
            <clipPath id={id("eye")}>
              <polygon points={EYE.open} />
            </clipPath>
            <linearGradient id={id("lid")} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0.55" stopColor="#b76a3b" />
              <stop offset="0.95" stopColor="#cf8752" />
            </linearGradient>
            <linearGradient id={id("white")} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#9c6a4e" />
              <stop offset="0.4" stopColor="#f1e8da" />
              <stop offset="1" stopColor="#dccbb6" />
            </linearGradient>
          </defs>

          <image href={IMG.base.src} x={0} y={0} width={STAGE.w} height={STAGE.h} />

          {/* coffee steam */}
          <g filter={`url(#${id("blur")})`}>
            {STEAM.map((s, i) => (
              <g key={i} data-wisp style={{ opacity: 0 }}>
                <path d={s.d} transform={`translate(${s.x} ${STEAM_Y})`} fill="none" stroke="#fffaf3" strokeWidth={s.w} strokeLinecap="round" />
              </g>
            ))}
          </g>

          {/* fingertips on the keys */}
          {KEYS.map((k, i) => (
            <image key={i} data-key={i} data-dx={k.dx} data-dy={k.dy} href={k.src} x={k.x} y={k.y} width={k.w} height={k.h} />
          ))}

          {/* the head: breathing outside, expressions inside */}
          <g data-head-idle>
            <g data-head>
              <Img box={IMG.head} />
              <g clipPath={`url(#${id("eye")})`}>
                <rect x="455" y="301" width="54" height="20" fill={`url(#${id("white")})`} />
                <g data-iris>
                  <Img box={IMG.iris} />
                </g>
                <g data-lid transform={`translate(0 0)`}>
                  <g transform={`translate(0 ${-EYE.lift})`}>
                    <path d={EYE.lid} fill={`url(#${id("lid")})`} />
                    <path d={EYE.lash} fill="none" stroke="#24140c" strokeWidth={2.4} strokeLinecap="round" />
                  </g>
                </g>
              </g>
              <Img box={IMG.brow} data-brow />
              <Img box={IMG.rim} />
            </g>
          </g>
        </svg>

        {/* the editor page on the monitor */}
        <div
          style={{ position: "absolute", left: 0, top: 0, width: PAGE.w, height: PAGE.h, transformOrigin: "0 0", transform: quadMatrix(PAGE.w, PAGE.h, PAGE.quad) }}
        >
          <Editor />
        </div>
      </div>
    </div>
  );
}

export default ContentScene;
