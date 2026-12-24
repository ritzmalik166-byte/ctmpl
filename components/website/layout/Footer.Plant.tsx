"use client";

import Image from "next/image";
import gsap from "gsap";
import { cn } from "@/lib/utils/cn";
import { usePuppet } from "@/features/home/animations/puppet";
// the footer's plant, cut into layers (from plant.webp, which is kept): its pot and its three leaves
import pot from "@/public/images/website/footer/board/plant-pot.webp";
import leafLeft from "@/public/images/website/footer/board/plant-leaf-left.webp";
import leafMid from "@/public/images/website/footer/board/plant-leaf-mid.webp";
import leafRight from "@/public/images/website/footer/board/plant-leaf-right.webp";

/** Where the leaves meet, low in the pot (their pivot; % of the 217 × 310 artwork). */
const BASE = "47.9% 63.9%";

/** The leaves, back to front, and how each sways: how far (deg, either way) and how slowly (s). */
const LEAVES = [
  { src: leafLeft, swing: 3.2, period: 4.6 },
  { src: leafRight, swing: 2.8, period: 5.2 },
  { src: leafMid, swing: 1.8, period: 5.8 },
];

/**
 * The footer's potted plant, its leaves swaying in a slow breeze: each from
 * where they meet in the pot, each at its own pace, the breeze carrying them
 * the same way first (the outer leaves a beat ahead of the middle one), a
 * little more or less each time. It fills its parent's height (`className`
 * places it). Still with reduced motion; paused off-screen.
 */
export function FooterPlant({ className, sizes }: { className?: string; sizes: string }) {
  const ref = usePuppet((q) =>
    q("leaf").map((leaf, i) => {
      const { swing, period } = LEAVES[i];
      gsap.set(leaf, { rotation: -swing * 0.6 });
      return gsap.to(leaf, {
        rotation: () => swing * gsap.utils.random(0.65, 1),
        duration: () => period * gsap.utils.random(0.85, 1.15),
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        repeatRefresh: true,
        delay: i * 0.35,
      });
    })
  );
  return (
    <div ref={ref} aria-hidden="true" className={cn("pointer-events-none aspect-[217/310]", className)}>
      <Image src={pot} alt="Potted paper plant in the Creative Thinks Media footer" title="Potted paper plant in the Creative Thinks Media footer" fill sizes={sizes} />
      {LEAVES.map(({ src }) => (
        <div key={src.src} data-part="leaf" className="absolute inset-0" style={{ transformOrigin: BASE }}>
          <Image src={src} alt="Potted paper plant in the Creative Thinks Media footer" title="Potted paper plant in the Creative Thinks Media footer" fill sizes={sizes} />
        </div>
      ))}
    </div>
  );
}
