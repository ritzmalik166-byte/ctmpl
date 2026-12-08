"use client";

import Image, { type StaticImageData } from "next/image";
import gsap from "gsap";
import { usePuppet } from "@/features/home/animations/puppet";
// the pair by the board, v6: the drawings in public/layout/footer/creatives, cut out of their
// white ground (no floor shadow: the footer draws its own), each person's poses lined up on one
// another and cropped alike; he already faces her (left), so no mirroring.
import leadListening from "@/public/images/website/footer/board-v6/lead-listening.webp";
import leadCalling from "@/public/images/website/footer/board-v6/lead-calling.webp";
import leadGreeting from "@/public/images/website/footer/board-v6/lead-greeting.webp";
import leadTalking from "@/public/images/website/footer/board-v6/lead-talking.webp";
import producerListening from "@/public/images/website/footer/board-v6/producer-listening.webp";
import producerWalking from "@/public/images/website/footer/board-v6/producer-walking.webp";
import producerGreeting from "@/public/images/website/footer/board-v6/producer-greeting.webp";
import producerTalking from "@/public/images/website/footer/board-v6/producer-talking.webp";

type Person = {
  /** The artwork's size (px); every pose is drawn on it, so they stack exactly. */
  art: [number, number];
  /** Their poses, by name (`data-pose="<name>"`); the first shows until the scene swaps another in. */
  poses: Record<string, StaticImageData>;
};

export const FOOTER_PEOPLE = {
  /** `listening` (hands in her pockets), `calling` (on the phone, free hand open), `greeting` (waving), `talking` (hand open, explaining). */
  lead: { art: [451, 1000], poses: { listening: leadListening, calling: leadCalling, greeting: leadGreeting, talking: leadTalking } },
  /** `listening` (hands in his pockets), `walking` (mid-stride), `greeting` (waving hello), `talking` (hands open, chatting). */
  producer: { art: [475, 1000], poses: { listening: producerListening, walking: producerWalking, greeting: producerGreeting, talking: producerTalking } },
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
