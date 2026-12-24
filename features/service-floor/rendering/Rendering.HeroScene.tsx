"use client";

import { useRef } from "react";
import Image, { type StaticImageData } from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import RenderingStudio from "./Rendering.Studio";
import body from "@/public/images/website/services/3d-rendering/hero-desk/body.png";
import head from "@/public/images/website/services/3d-rendering/hero-desk/head.png";
import brow from "@/public/images/website/services/3d-rendering/hero-desk/brow.png";
import handKeys from "@/public/images/website/services/3d-rendering/hero-desk/hand-keys.png";
import handMouse from "@/public/images/website/services/3d-rendering/hero-desk/hand-mouse.png";

gsap.registerPlugin(useGSAP);

/**
 * The 3D artist at his desk (hero of /services/3d-rendering-services), alive:
 * the creative (1402 × 1122) cut into layers — body, head (brow lifted out and
 * the skin filled in behind it), brow, both hands — with a working 3D package
 * on the monitor (Rendering.Studio: a villa modelled, shaded, textured and
 * rendered live in three.js). He types, blinks naturally (sometimes twice)
 * and every so often stops to think: chin up, brow raised, eyes half closed,
 * then a small nod and back to the keys. The scene is mirrored as in Figma;
 * the screen is fitted un-mirrored so it reads. Reduced motion: still pose,
 * the finished render on screen.
 */

const W = 1402;
const H = 1122;
/** Where each layer sits in the creative (px). */
const AT = {
  head: { x: 102, y: 39, w: 365, h: 428 },
  brow: { x: 336, y: 228, w: 85, h: 54 },
  keys: { x: 483, y: 746, w: 182, h: 84 },
  mouse: { x: 727, y: 831, w: 210, h: 97 },
} as const;
/** The head turns about the neck. */
const NECK = "300 465";

/** The visible eye: upper lash line and lower lid at five points (creative px). */
const EYE_X = [362, 375, 388, 400, 404];
const EYE_UPPER = [304, 291.5, 285, 282.5, 281.5]; // the lid's top, a touch above the lashes so it carries them down
const EYE_LASH = [304, 294, 287.5, 285, 284];
const EYE_LOWER = [304, 310, 314, 312.5, 312];

function lidPath(k: number) {
  const edge = EYE_X.map((x, i) => [x, EYE_LASH[i] + k * (EYE_LOWER[i] - EYE_LASH[i])] as const);
  const top = EYE_X.map((x, i) => `${x},${EYE_UPPER[i]}`).join(" L");
  const bottom = [...edge].reverse().map(([x, y]) => `${x},${y.toFixed(2)}`).join(" L");
  return { fill: `M${top} L${bottom} Z`, lash: `M${edge.map(([x, y]) => `${x},${y.toFixed(2)}`).join(" L")}` };
}

function RenderingHeroScene({ alt }: { alt: string }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const q = (name: string) => el.querySelector<SVGGElement>(`[data-desk="${name}"]`)!;
      const headG = q("head");
      const browG = q("brow");
      const keysG = q("keys");
      const mouseG = q("mouse");
      const lid = el.querySelector<SVGPathElement>('[data-desk="lid"]')!;
      const lash = el.querySelector<SVGPathElement>('[data-desk="lash"]')!;

      /* ---------------- the eyelid ---------------- */
      const eye = { k: 0, rest: 0 };
      const drawLid = () => {
        const k = Math.max(eye.k, eye.rest);
        const on = k > 0.03;
        lid.style.visibility = lash.style.visibility = on ? "visible" : "hidden";
        if (!on) return;
        const { fill, lash: l } = lidPath(k);
        lid.setAttribute("d", fill);
        lash.setAttribute("d", l);
      };
      gsap.ticker.add(drawLid);

      let blinkCall: gsap.core.Tween | null = null;
      const blink = () => {
        const twice = Math.random() < 0.22;
        const tl = gsap.timeline();
        tl.to(eye, { k: 1, duration: 0.075, ease: "power2.in" }).to(eye, { k: 0, duration: 0.13, ease: "power2.out" }, "+=0.035");
        if (twice) tl.to(eye, { k: 1, duration: 0.07, ease: "power2.in" }, "+=0.09").to(eye, { k: 0, duration: 0.12, ease: "power2.out" }, "+=0.03");
        blinkCall = gsap.delayedCall(gsap.utils.random(2.2, 5.2), blink);
      };
      blinkCall = gsap.delayedCall(1.4, blink);

      /* ---------------- breathing, typing, the mouse ---------------- */
      gsap.to(headG, { y: -1.6, duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: -1 });
      const typing = gsap.to(keysG, {
        y: "random(-4, -1.5)",
        x: "random(-1.2, 1.2)",
        duration: "random(0.07, 0.14)",
        ease: "power1.inOut",
        yoyo: true,
        repeat: -1,
        repeatRefresh: true,
        repeatDelay: 0.04,
      });
      const mouse = gsap.timeline({ repeat: -1, repeatRefresh: true });
      mouse
        .to(mouseG, { x: "random(-7, 6)", y: "random(-2.5, 2.5)", duration: "random(0.5, 0.9)", ease: "power2.inOut" }, "+=random(1, 2.4)")
        .to(mouseG, { y: "+=1.6", duration: 0.06, yoyo: true, repeat: 1, ease: "power1.inOut" }, "+=0.15");

      /* ---------------- thinking ---------------- */
      let thinkCall: gsap.core.Tween | null = null;
      const think = () => {
        const tl = gsap.timeline({ onComplete: () => void (thinkCall = gsap.delayedCall(gsap.utils.random(7, 11), think)) });
        tl.to([typing, mouse], { timeScale: 0, duration: 0.5, ease: "power1.out" }, 0)
          .to(headG, { rotation: -3.2, svgOrigin: NECK, duration: 1.1, ease: "power2.inOut" }, 0.1)
          .to(browG, { y: -5, duration: 0.5, ease: "power2.out" }, 0.3)
          .to(eye, { rest: 0.32, duration: 0.6, ease: "power1.inOut" }, 0.4)
          // pondering: a slow, slight sway
          .to(headG, { rotation: -2.2, svgOrigin: NECK, duration: 0.9, ease: "sine.inOut" }, 1.4)
          .to(browG, { y: -3, duration: 0.6, ease: "sine.inOut" }, 1.5)
          // got it: eyes open, a small nod, back to the keys
          .to(eye, { rest: 0, duration: 0.25, ease: "power2.out" }, 2.6)
          .to(browG, { y: -6, duration: 0.18, ease: "power2.out" }, 2.6)
          .to(headG, { rotation: 1.6, svgOrigin: NECK, duration: 0.32, ease: "power2.inOut" }, 2.75)
          .to(headG, { rotation: 0, svgOrigin: NECK, duration: 0.55, ease: "back.out(2)" }, 3.07)
          .to(browG, { y: 0, duration: 0.5, ease: "power2.inOut" }, 3.0)
          .to([typing, mouse], { timeScale: 1, duration: 0.4, ease: "power1.in" }, 3.1);
      };
      thinkCall = gsap.delayedCall(4.5, think);

      return () => {
        gsap.ticker.remove(drawLid);
        blinkCall?.kill();
        thinkCall?.kill();
      };
    },
    { scope: root },
  );

  const layer = (img: StaticImageData, at: { x: number; y: number; w: number; h: number }) => (
    <image href={img.src} x={at.x} y={at.y} width={at.w} height={at.h} preserveAspectRatio="none" />
  );

  return (
    <div ref={root} className="absolute inset-0 -scale-x-100">
      <Image
        src={body}
        alt={alt} title={alt}
        fill
        sizes="(min-width: 1024px) 560px, 100vw"
        loading="eager"
        fetchPriority="high"
        className="object-contain"
      />
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
        <g data-desk="mouse">{layer(handMouse, AT.mouse)}</g>
        <g data-desk="keys">{layer(handKeys, AT.keys)}</g>
        <g data-desk="head">
          {layer(head, AT.head)}
          <g data-desk="brow">{layer(brow, AT.brow)}</g>
          <path data-desk="lid" fill="#e09a67" style={{ visibility: "hidden" }} />
          <path
            data-desk="lash"
            fill="none"
            stroke="#2b1d17"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ visibility: "hidden" }}
          />
        </g>
      </svg>
      <RenderingStudio />
    </div>
  );
}

export default RenderingHeroScene;
