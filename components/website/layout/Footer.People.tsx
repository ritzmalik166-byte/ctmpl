"use client";

import Image, { type StaticImageData } from "next/image";
import gsap from "gsap";
import { usePuppet } from "@/features/home/animations/puppet";
import { cn } from "@/lib/utils/cn";
// the pair by the board, v6: the drawings in public/layout/footer/creatives, cut out of their
// white ground (no floor shadow: the footer draws its own), each person's poses lined up on one
// another and cropped alike; he already faces her (left), so no mirroring.
import leadListening from "@/public/images/website/footer/board-v6/lead-standing.webp"; // 2026-12-17: public/layout/footer/13_Footer_Woman.png
import leadCalling from "@/public/images/website/footer/board-v6/lead-calling.webp";
import leadGreeting from "@/public/images/website/footer/board-v6/lead-greeting.webp";
import leadTalking from "@/public/images/website/footer/board-v6/lead-talking.webp";
import producerListening from "@/public/images/website/footer/board-v6/producer-standing.webp"; // 2026-12-17: public/layout/footer/14_Footer_Man.png
// his walk: one full stride of public/layout/footer/Vid_1.gif.mp4 (39 frames: its repeated first frame
// and a repeated 25th dropped, each a hitch in his step), cut off its black ground and floor ellipse (edges un-mixed from the black, his torso held
// steady across the cycle) and laid out 8 across, 5 down, each a 282 x 470 cell drawn to the scale of
// his poses (feet on the same line). A grid, not one long strip: a 40-cell strip is wider than a GPU
// texture can be, and the browser drew it in coarse tiles.
import producerWalkCycle from "@/public/images/website/footer/board-v6/producer-walk-grid.webp";
import producerGreeting from "@/public/images/website/footer/board-v6/producer-greeting.webp";
import producerTalking from "@/public/images/website/footer/board-v6/producer-talking.webp";

/**
 * A pose that moves: `frames` cells in one image, `cols` to a row, played by the
 * scene (useFooterScene draws a cell at a time into the pose's canvas). A cell is
 * drawn to the scale of the still poses, from their left edge, `width` times as wide.
 */
type Sprite = { sprite: StaticImageData; frames: number; cols: number; width: number };

type Person = {
  /** The artwork's size (px); every pose is drawn on it, so they stack exactly. */
  art: [number, number];
  /** Their poses, by name (`data-pose="<name>"`); the first shows until the scene swaps another in. */
  poses: Record<string, StaticImageData | Sprite>;
};

export const FOOTER_PEOPLE = {
  /** `listening` (hands in her pockets), `calling` (on the phone, free hand open), `greeting` (waving), `talking` (hand open, explaining). */
  lead: { art: [451, 1000], poses: { listening: leadListening, calling: leadCalling, greeting: leadGreeting, talking: leadTalking } },
  /** `listening` (hands in his pockets), `walking` (a walk cycle, see Sprite), `greeting` (waving hello), `talking` (hands open, chatting). */
  producer: { art: [475, 1000], poses: { listening: producerListening, walking: { sprite: producerWalkCycle, frames: 39, cols: 8, width: 420 / 332.5 }, greeting: producerGreeting, talking: producerTalking } },
} satisfies Record<string, Person>;

/**
 * One of the two people by the footer's board: they breathe and sway a little
 * from their feet. It fills its parent's height. In the footer's scene
 * (useFooterScene) they change pose, a quick dissolve from one to the next.
 */
export function FooterPerson({ person, sizes }: { person: Person; sizes: string }) {
  const ref = usePuppet((q) => {
    const figure = q("figure");
    const sway = gsap.fromTo(figure, { rotation: -0.35 }, { rotation: 0.35, duration: 2.8, ease: "sine.inOut", yoyo: true, repeat: -1 });
    const breathing = gsap.to(figure, { scaleY: 1.005, duration: 1.9, ease: "sine.inOut", yoyo: true, repeat: -1 });
    return [sway, breathing];
  });
  const [w, h] = person.art;
  const poses = Object.entries(person.poses);
  return (
    <div ref={ref} className="relative h-full" style={{ aspectRatio: `${w}/${h}` }}>
      <div data-part="figure" className="absolute inset-0 will-change-transform" style={{ transformOrigin: "50% 100%" }}>
        {poses.map(([name, src], i) =>
          "sprite" in src ? (
            // a window one cell big: the scene draws the current frame into its canvas, from the sheet
            // decoded once in the background (the sheet itself is never on the page: a 2256 x 2350 image
            // moved behind a window froze his first steps to paint, then shimmered as it slid)
            <div
              key={name}
              data-pose={name}
              data-frames={src.frames}
              data-cols={src.cols}
              data-sheet={src.sprite.src}
              className={cn("pointer-events-none absolute inset-y-0 left-0 will-change-[opacity]", i !== 0 && "opacity-0")}
              style={{ width: `${src.width * 100}%` }}
            >
              <canvas data-part="walk-frame" className="absolute inset-0 size-full" />
            </div>
          ) : (
            <div key={name} data-pose={name} className={cn("absolute inset-0 will-change-[opacity]", i !== 0 && "opacity-0")}>
              <Image src={src} alt="" fill sizes={sizes} className="pointer-events-none" />
            </div>
          )
        )}
      </div>
    </div>
  );
}
