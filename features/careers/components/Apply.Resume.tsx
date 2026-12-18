"use client";

import { useId, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import sheetImg from "@/public/images/website/careers/resume/sheet.webp";
import contentImg from "@/public/images/website/careers/resume/content.webp";
import photoImg from "@/public/images/website/careers/resume/photo.webp";
import handImg from "@/public/images/website/careers/resume/hand.webp";
import lidsImg from "@/public/images/website/careers/resume/lids.webp";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/*
 * The CV in hand ("image 1 (1).png", 1683 × 2103), cut into layers in
 * public/images/website/careers/resume: the paper stack with every printed
 * mark painted out (sheet), the marks on their own (content), the photo, the
 * hand and cuff (drawn last, so the thumb stays over the page), and the photo
 * girl's shut lids. The big layers are saved at half size; everything is drawn
 * in the creative's own pixels. Each line, heading and bullet below was found
 * in the creative: it is revealed by clipping the content layer to it.
 */
const VIEW = { x: 0, y: 130, w: 1650, h: 1973 };

type Box = { src: string; x: number; y: number; w: number; h: number };
const box = (src: { src: string }, x: number, y: number, w: number, h: number): Box => ({ src: src.src, x, y, w, h });
const IMG = {
  sheet: box(sheetImg, 0, 148, 1626, 1955),
  content: box(contentImg, 478, 320, 978, 1322),
  photo: box(photoImg, 382, 364, 451, 513),
  hand: box(handImg, 0, 964, 516, 1139),
  lids: box(lidsImg, 552, 556, 137, 45),
};

type Stroke = { kind: "line" | "head" | "orange"; x0: number; y0: number; x1: number; y1: number; t: number };
type Bullet = { kind: "bullet"; x: number; y: number; w: number; h: number };
/** In reading order: the underline, then each section's heading, bullets and lines. */
const PIECES: (Stroke | Bullet)[] = [
  { kind: "orange", x0: 851, y0: 510.3, x1: 1173, y1: 463.6, t: 16 },
  { kind: "line", x0: 818, y0: 585.2, x1: 1316, y1: 516.9, t: 12 },
  { kind: "line", x0: 824, y0: 625.0, x1: 1324, y1: 557.8, t: 12 },
  { kind: "line", x0: 829, y0: 664.8, x1: 1330, y1: 598.7, t: 12 },
  { kind: "line", x0: 834, y0: 704.8, x1: 1337, y1: 638.4, t: 12 },
  { kind: "line", x0: 839, y0: 744.8, x1: 1344, y1: 678.7, t: 12 },
  { kind: "head", x0: 490, y0: 909.7, x1: 751, y1: 879.5, t: 19 },
  { kind: "bullet", x: 535, y: 945, w: 22, h: 22 },
  { kind: "line", x0: 591, y0: 946.2, x1: 1356, y1: 860.9, t: 12 },
  { kind: "line", x0: 595, y0: 985.6, x1: 1362, y1: 901.7, t: 12 },
  { kind: "bullet", x: 540, y: 998, w: 23, h: 22 },
  { kind: "line", x0: 599, y0: 1023.3, x1: 1367, y1: 940.5, t: 12 },
  { kind: "bullet", x: 546, y: 1048, w: 22, h: 22 },
  { kind: "line", x0: 602, y0: 1061.2, x1: 1372, y1: 980.6, t: 12 },
  { kind: "head", x0: 530, y0: 1156.5, x1: 777, y1: 1126.9, t: 19 },
  { kind: "bullet", x: 561, y: 1201, w: 23, h: 23 },
  { kind: "line", x0: 619, y0: 1197.0, x1: 1401, y1: 1124.5, t: 12 },
  { kind: "line", x0: 623, y0: 1236.7, x1: 1405, y1: 1165.4, t: 12 },
  { kind: "bullet", x: 567, y: 1259, w: 23, h: 23 },
  { kind: "line", x0: 626, y0: 1273.3, x1: 1410, y1: 1205.2, t: 12 },
  { kind: "line", x0: 630, y0: 1312.4, x1: 1416, y1: 1249.1, t: 12 },
  { kind: "bullet", x: 572, y: 1320, w: 23, h: 22 },
  { kind: "line", x0: 634, y0: 1351.5, x1: 1421, y1: 1292.1, t: 12 },
  { kind: "head", x0: 559, y0: 1449.5, x1: 801, y1: 1428.1, t: 19 },
  { kind: "line", x0: 571, y0: 1503.8, x1: 1428, y1: 1445.2, t: 12 },
  { kind: "line", x0: 574, y0: 1544.9, x1: 1434, y1: 1486.2, t: 12 },
  { kind: "line", x0: 577, y0: 1583.6, x1: 1438, y1: 1527.1, t: 12 },
  { kind: "line", x0: 580, y0: 1622.0, x1: 1443, y1: 1567.6, t: 12 },
];
/** "RESUME": wiped in along the page's slant. */
const TITLE = { x: 830, y: 330, w: 382, h: 134, angle: -6.2 };
/** A stroke's clip: a band along it, as long as the stroke (the band's width is what grows). */
const band = (s: Stroke) => {
  const len = Math.hypot(s.x1 - s.x0, s.y1 - s.y0);
  const angle = (Math.atan2(s.y1 - s.y0, s.x1 - s.x0) * 180) / Math.PI;
  const pad = 9;
  return { x: s.x0 - pad, y: s.y0 - s.t / 2 - pad - 2, w: len + pad * 2, h: s.t + pad * 2 + 4, angle };
};

/** Pivots: the arm swings from the wrist; the photo pops from its middle. */
const WRIST = "150 1980";
const PHOTO_MID = "605 620";
/** The stamp, inked across the lower half of the page. */
const STAMP = { x: 1010, y: 1290, angle: -14 };
const SPARKS = [
  { x: 1330, y: 1180, r: 26 },
  { x: 1400, y: 1390, r: 18 },
  { x: 800, y: 1250, r: 16 },
];
const C = { stamp: "#c4452a", flash: "#fffdf6" };

function star(cx: number, cy: number, r: number) {
  const k = r * 0.22;
  return `M${cx} ${cy - r} Q${cx + k} ${cy - k} ${cx + r} ${cy} Q${cx + k} ${cy + k} ${cx} ${cy + r} Q${cx - k} ${cy + k} ${cx - r} ${cy} Q${cx - k} ${cy - k} ${cx} ${cy - r} Z`;
}

function Img({ b, ...rest }: { b: Box; [k: `data-${string}`]: string | number | undefined; clipPath?: string; opacity?: number }) {
  return <image {...rest} href={b.src} x={b.x} y={b.y} width={b.w} height={b.h} preserveAspectRatio="none" />;
}

/**
 * 03 · Apply: a CV held out to you.
 *
 * Scrolled into view, the hand brings the page up. Then the CV fills itself
 * in: the photo pops on with a camera flash, RESUME is wiped in, the
 * underline, each heading and line is drawn left to right and the bullets
 * pop. A SHORTLISTED stamp slams down, the page jolts and sparkles go off.
 * The girl in the photo blinks, the arm sways gently, and after a pause the
 * page clears and fills in again. Hover (or tap): the page tilts toward you
 * and she winks. Runs only on screen with the tab visible. Reduced motion:
 * the finished CV, stamped.
 */
function ApplyResume({ alt }: { alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const id = (name: string) => `${uid}-${name}`;

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const one = <T extends Element = SVGGElement>(sel: string) => root.querySelector<T>(sel)!;
      const all = <T extends Element = SVGGElement>(sel: string) => Array.from(root.querySelectorAll<T>(sel));

      const arm = one("[data-arm]");
      const sway = one("[data-sway]");
      const photo = one("[data-photo]");
      const flash = one("[data-flash]");
      const lids = one("[data-lids]");
      const title = one<SVGRectElement>("[data-title]");
      const bands = all<SVGRectElement>("[data-band]");
      const bullets = all("[data-bullet]");
      const ink = one("[data-ink]");
      const stamp = one("[data-stamp]");
      const sparks = all("[data-spark]");

      const full = (el: SVGRectElement) => Number(el.dataset.w);
      const blank = () => {
        gsap.set(photo, { scale: 0.4, autoAlpha: 0, svgOrigin: PHOTO_MID });
        gsap.set(title, { attr: { width: 0 } });
        bands.forEach((b) => gsap.set(b, { attr: { width: 0 } }));
        bullets.forEach((el) => gsap.set(el, { scale: 0, svgOrigin: el.dataset.c }));
        gsap.set(stamp, { autoAlpha: 0 });
        gsap.set(ink, { autoAlpha: 1 });
      };
      blank();
      gsap.set(arm, { y: 260, rotation: 9, svgOrigin: WRIST, autoAlpha: 0 });

      const blink = () => gsap.timeline().set(lids, { opacity: 1 }).set(lids, { opacity: 0 }, 0.13);

      /** The CV fills itself in. */
      const write = () => {
        const tl = gsap.timeline();
        tl.to(photo, { scale: 1, autoAlpha: 1, duration: 0.55, ease: "back.out(1.7)" }, 0)
          .fromTo(flash, { opacity: 0.95 }, { opacity: 0, duration: 0.5, ease: "power2.out", immediateRender: false }, 0.12)
          .to(title, { attr: { width: TITLE.w }, duration: 0.55, ease: "power2.inOut" }, 0.35);
        let t = 0.85;
        let b = 0;
        PIECES.forEach((p) => {
          if (p.kind === "bullet") {
            tl.to(bullets[b++], { scale: 1, duration: 0.3, ease: "back.out(3)" }, t);
            t += 0.05;
            return;
          }
          const el = bands.find((x) => x.dataset.i === String(PIECES.indexOf(p)))!;
          const d = Math.min(0.42, 0.12 + full(el) / 2600);
          tl.to(el, { attr: { width: full(el) }, duration: d, ease: p.kind === "line" ? "power1.inOut" : "power2.out" }, t);
          t += d * (p.kind === "head" ? 1.1 : 0.55);
        });
        tl.add(blink(), 1.6);
        return tl;
      };

      /** SHORTLISTED: the stamp slams down, the page jolts, sparkles go off. */
      const stampIt = () =>
        gsap
          .timeline()
          .fromTo(stamp, { autoAlpha: 0, scale: 2.1, rotation: STAMP.angle - 10 }, { autoAlpha: 1, scale: 1, rotation: STAMP.angle, svgOrigin: `${STAMP.x} ${STAMP.y}`, duration: 0.26, ease: "power4.in" }, 0)
          .to(sway, { y: 10, duration: 0.07, ease: "power2.out" }, 0.26)
          .to(sway, { y: 0, duration: 0.5, ease: "elastic.out(1, 0.4)" }, 0.33)
          .fromTo(
            sparks,
            { scale: 0, rotation: -45, opacity: 1, transformOrigin: "50% 50%" },
            { scale: 1, rotation: 0, duration: 0.3, ease: "back.out(3)", stagger: 0.1, yoyo: true, repeat: 1, repeatDelay: 0.25, immediateRender: false },
            0.3,
          );

      const story = gsap.timeline({ repeat: -1, paused: true });
      story
        .add(write(), 0.3)
        .add(stampIt(), 5.2)
        .add(blink(), 7.2)
        // the page clears for the next CV
        .to([ink, stamp], { autoAlpha: 0, duration: 0.45, ease: "power1.in" }, 9.4)
        .to(photo, { autoAlpha: 0, scale: 0.85, duration: 0.45, ease: "power1.in" }, 9.4)
        .add(() => blank(), 9.9)
        .set({}, {}, 10.3);

      const idle = gsap.fromTo(sway, { rotation: -1 }, { rotation: 1.2, svgOrigin: WRIST, duration: 3, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true });

      /* ---------------- blinks ---------------- */
      let running = false;
      const blinker = contextSafe(() => {
        if (running && Number(gsap.getProperty(photo, "opacity")) > 0.9) blink();
        gsap.delayedCall(2.6 + Math.random() * 3, blinker);
      });
      blinker();

      /* ---------------- run once brought in, on screen and the tab visible ---------------- */
      let entered = false;
      let onScreen = false;
      const sync = () => {
        running = entered && onScreen && !document.hidden;
        story.paused(!running);
        idle.paused(!running);
      };
      const st = ScrollTrigger.create({
        trigger: root,
        start: "top 85%",
        end: "bottom top",
        onToggle: (self) => {
          onScreen = self.isActive;
          if (onScreen && !entered) {
            gsap.to(arm, {
              y: 0,
              rotation: 0,
              autoAlpha: 1,
              svgOrigin: WRIST,
              duration: 1.1,
              ease: "back.out(1.3)",
              onComplete: () => ((entered = true), sync()),
            });
          }
          sync();
        },
      });
      document.addEventListener("visibilitychange", sync);

      /* ---------------- hover (mouse) or tap: the page tilts to you and she winks ---------------- */
      const play = contextSafe(() => {
        if (!entered) return;
        gsap
          .timeline()
          .to(arm, { rotation: -2.5, y: -14, svgOrigin: WRIST, duration: 0.45, ease: "back.out(2)" })
          .add(blink(), 0.25)
          .to(arm, { rotation: 0, y: 0, svgOrigin: WRIST, duration: 0.9, ease: "sine.inOut" }, 1.1);
      });
      const onEnter = (e: PointerEvent) => void (e.pointerType === "mouse" && play());
      const onDown = (e: PointerEvent) => void (e.pointerType !== "mouse" && play());
      root.addEventListener("pointerenter", onEnter);
      root.addEventListener("pointerdown", onDown);

      return () => {
        st.kill();
        document.removeEventListener("visibilitychange", sync);
        root.removeEventListener("pointerenter", onEnter);
        root.removeEventListener("pointerdown", onDown);
      };
    },
    { scope: ref },
  );

  return (
    <div ref={ref} role="img" aria-label={alt} className="relative w-full touch-manipulation" style={{ aspectRatio: `${VIEW.w} / ${VIEW.h}` }}>
      <svg aria-hidden="true" viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`} className="absolute inset-0 size-full overflow-visible">
        <defs>
          <clipPath id={id("title")}>
            <rect data-title x={TITLE.x} y={TITLE.y} width={TITLE.w} height={TITLE.h} transform={`rotate(${TITLE.angle} ${TITLE.x} ${TITLE.y + TITLE.h})`} />
          </clipPath>
          {PIECES.map((p, i) => {
            if (p.kind === "bullet")
              return (
                <clipPath key={i} id={id(`p${i}`)}>
                  <rect x={p.x - 6} y={p.y - 6} width={p.w + 12} height={p.h + 12} />
                </clipPath>
              );
            const r = band(p);
            return (
              <clipPath key={i} id={id(`p${i}`)}>
                <rect data-band data-i={i} data-w={r.w} x={r.x} y={r.y} width={r.w} height={r.h} transform={`rotate(${r.angle} ${p.x0} ${p.y0})`} />
              </clipPath>
            );
          })}
          {/* the stamp's ink: patchy, like a real rubber stamp */}
          <filter id={id("ink")} x="-10%" y="-20%" width="120%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="4" result="n" />
            <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.75" result="holes" />
            <feComposite in="SourceGraphic" in2="holes" operator="in" />
          </filter>
          <filter id={id("lift")} x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="18" stdDeviation="18" floodColor="rgb(61 41 20 / 0.22)" />
          </filter>
        </defs>

        <g data-arm>
          <g data-sway filter={`url(#${id("lift")})`}>
            <Img b={IMG.sheet} />

            <g data-ink>
              <Img b={IMG.content} clipPath={`url(#${id("title")})`} />
              {PIECES.map((p, i) =>
                p.kind === "bullet" ? (
                  <g key={i} data-bullet data-c={`${p.x + p.w / 2} ${p.y + p.h / 2}`}>
                    <Img b={IMG.content} clipPath={`url(#${id(`p${i}`)})`} />
                  </g>
                ) : (
                  <Img key={i} b={IMG.content} clipPath={`url(#${id(`p${i}`)})`} />
                ),
              )}
            </g>

            <g data-photo>
              <Img b={IMG.photo} />
              <g data-lids opacity={0}>
                <Img b={IMG.lids} />
              </g>
              <path data-flash d="M398 380 L760 382 L812 805 L450 856 Z" fill={C.flash} opacity={0} />
            </g>

            {/* SHORTLISTED */}
            <g data-stamp transform={`rotate(${STAMP.angle} ${STAMP.x} ${STAMP.y})`} opacity={0.92} style={{ mixBlendMode: "multiply" }}>
              <g filter={`url(#${id("ink")})`}>
                <rect x={STAMP.x - 360} y={STAMP.y - 100} width={720} height={200} rx={26} fill="none" stroke={C.stamp} strokeWidth={16} />
                <rect x={STAMP.x - 334} y={STAMP.y - 74} width={668} height={148} rx={14} fill="none" stroke={C.stamp} strokeWidth={6} />
                <text
                  x={STAMP.x}
                  y={STAMP.y + 34}
                  textAnchor="middle"
                  fontFamily="var(--font-instrument), system-ui, sans-serif"
                  fontSize={96}
                  fontWeight={800}
                  letterSpacing={7}
                  fill={C.stamp}
                >
                  SHORTLISTED
                </text>
              </g>
            </g>

            <Img b={IMG.hand} />
          </g>
          {SPARKS.map((s) => (
            <path key={s.x} data-spark d={star(s.x, s.y, s.r)} fill="#f3b23a" opacity={0} />
          ))}
        </g>
      </svg>
    </div>
  );
}

export default ApplyResume;
