"use client";

import { useNehaPuppet, useNehaStamp } from "../animations/CreativePlayground.Neha";
import { Layer } from "./Puppet";
// Neha (neha-excited: cut from "Excited Businesswoman with Approval Stamp.png", 1056 × 1408)
import nehaBody from "@/public/images/website/home/creative-playground/neha-excited/body.webp";
import nehaHead from "@/public/images/website/home/creative-playground/neha-excited/head.webp";
import nehaSmile from "@/public/images/website/home/creative-playground/neha-excited/smile.webp";
import nehaBrows from "@/public/images/website/home/creative-playground/neha-excited/brows.webp";
import nehaEyesShut from "@/public/images/website/home/creative-playground/neha-excited/eyes-closed.webp";

/**
 * Neha, stamp in hand: a paper puppet cut from her artwork (1056 × 1408),
 * drawn 412px wide so she stands as tall as before, her feet on the floor at
 * x 1266, y 1126 of the stage. Her head (cut out with a soft edge at the neck)
 * tilts on its own; over it lie same-size layers painted from her face (a
 * broader smile, raised brows, closed eyes) that the animation fades in and
 * out. Each time `stampSignal` changes she leans in to stamp the new file.
 */
export function NehaPuppet({ stampSignal }: { stampSignal: number }) {
  const ref = useNehaPuppet();
  const pressRef = useNehaStamp(stampSignal);
  const sizes = "28.6vw"; // 412 of the 1440 stage
  return (
    <div ref={ref} className="pointer-events-none absolute w-[412px]" style={{ top: 581.5, right: -40.5 }}>
      {/* the stamping lean, from her feet */}
      <div ref={pressRef} className="relative aspect-[1056/1408] w-full" style={{ transformOrigin: "48% 98.9%" }}>
        <div data-part="neha" className="absolute inset-0" style={{ transformOrigin: "48% 98.9%" }}>
          <Layer src={nehaBody} sizes={sizes} />
          <div data-part="head" className="absolute inset-0" style={{ transformOrigin: "51.6% 16.5%" }}>
            <Layer src={nehaHead} sizes={sizes} />
            <Layer src={nehaSmile} sizes={sizes} part="smile" hidden />
            <Layer src={nehaBrows} sizes={sizes} part="brows" hidden />
            <Layer src={nehaEyesShut} sizes={sizes} part="eyes" hidden />
          </div>
        </div>
      </div>
    </div>
  );
}
