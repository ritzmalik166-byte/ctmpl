"use client";

import { useNehaPuppet, useNehaStamp } from "../animations/CreativePlayground.Neha";
import { Layer } from "./Puppet";
// Neha (neha-v2: cut from creative-playground/11_Neha.png, 1024 × 1536)
import nehaBody from "@/public/images/website/home/creative-playground/neha-v2/body.webp";
import nehaHead from "@/public/images/website/home/creative-playground/neha-v2/head.webp";
import nehaSmile from "@/public/images/website/home/creative-playground/neha-v2/smile.webp";
import nehaBrows from "@/public/images/website/home/creative-playground/neha-v2/brows.webp";
import nehaEyesShut from "@/public/images/website/home/creative-playground/neha-v2/eyes-closed.webp";

/**
 * Neha, stamp in hand: a paper puppet cut from her artwork (1024 × 1536),
 * drawn 371px wide so she stands as tall as before, her feet on the floor at
 * x 1266, y 1126 of the stage. Her head (cut out with a soft edge at the neck)
 * tilts on its own; over it lie same-size layers painted from her face (a
 * broader smile, raised brows, closed eyes) that the animation fades in and
 * out. Each time `stampSignal` changes she leans in to stamp the new file.
 */
export function NehaPuppet({ stampSignal }: { stampSignal: number }) {
  const ref = useNehaPuppet();
  const pressRef = useNehaStamp(stampSignal);
  const sizes = "25.8vw"; // 371 of the 1440 stage
  return (
    <div ref={ref} className="pointer-events-none absolute w-[371px]" style={{ top: 572.4, right: -23 }}>
      {/* the stamping lean, from her feet */}
      <div ref={pressRef} className="relative aspect-[1024/1536] w-full" style={{ transformOrigin: "46.9% 99.5%" }}>
        <div data-part="neha" className="absolute inset-0" style={{ transformOrigin: "46.9% 99.5%" }}>
          <Layer alt="Neha at the filing room desk of the creative playground" src={nehaBody} sizes={sizes} />
          <div data-part="head" className="absolute inset-0" style={{ transformOrigin: "51.8% 17.6%" }}>
            <Layer alt="Neha at the filing room desk of the creative playground" src={nehaHead} sizes={sizes} />
            <Layer alt="Neha at the filing room desk of the creative playground" src={nehaSmile} sizes={sizes} part="smile" hidden />
            <Layer alt="Neha at the filing room desk of the creative playground" src={nehaBrows} sizes={sizes} part="brows" hidden />
            <Layer alt="Neha at the filing room desk of the creative playground" src={nehaEyesShut} sizes={sizes} part="eyes" hidden />
          </div>
        </div>
      </div>
    </div>
  );
}
