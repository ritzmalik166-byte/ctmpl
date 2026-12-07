"use client";

import Image, { type StaticImageData } from "next/image";
import gsap from "gsap";
import { usePuppet } from "@/features/home/animations/puppet";
// the pair by the board, v5: the drawings in public/layout/footer, each pose lined up on the
// others (same head and shoulders) and cropped alike; he is mirrored to face her.
import leadCall from "@/public/images/website/footer/board-v5/lead-call.webp";
import leadCall2 from "@/public/images/website/footer/board-v5/lead-call2.webp";
import leadCall3 from "@/public/images/website/footer/board-v5/lead-call3.webp";
import producerStand from "@/public/images/website/footer/board-v5/producer-stand.webp";
import producerGreet from "@/public/images/website/footer/board-v5/producer-greet.webp";

type Person = {
  /** The artwork's size (px); every pose is drawn on it, so they stack exactly. */
  art: [number, number];
  /** Their poses, by name (`data-pose="<name>"`); the first shows until the scene swaps another in. */
  poses: Record<string, StaticImageData>;
};

export const FOOTER_PEOPLE = {
  /** On the phone throughout: `call` (free hand at her waist), `call2` (hand open, talking), `call3` (waving). */
  lead: { art: [397, 1000], poses: { call: leadCall, call2: leadCall2, call3: leadCall3 } },
  /** `stand` (laptop under his arm), `greet` (waving hello). */
  producer: { art: [406, 1000], poses: { stand: producerStand, greet: producerGreet } },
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
      <div data-part="figure" className="absolute inset-0" style={{ transformOrigin: "50% 100%" }}>
        {poses.map(([name, src], i) => (
          <div key={name} data-pose={name} className={i === 0 ? "absolute inset-0" : "absolute inset-0 opacity-0"}>
            <Image src={src} alt="" fill sizes={sizes} className="pointer-events-none" />
          </div>
        ))}
      </div>
    </div>
  );
}
