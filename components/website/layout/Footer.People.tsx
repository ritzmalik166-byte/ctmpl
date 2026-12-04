"use client";

import Image, { type StaticImageData } from "next/image";
import gsap from "gsap";
import { usePuppet } from "@/features/home/animations/puppet";
// the pair by the board, v4: in the Kind Words style (Arjun's soft felt finish, grown-up proportions),
// turned to each other, each expression a drawn pose. (board-updated, board-v2 and board-v3 are kept.)
import leadStand from "@/public/images/website/footer/board-v4/lead-body-stand.webp";
import leadStandBlink from "@/public/images/website/footer/board-v4/lead-blink-stand.webp";
import leadGreet from "@/public/images/website/footer/board-v4/lead-body-greet.webp";
import leadGreetHand from "@/public/images/website/footer/board-v4/lead-hand-greet.webp";
import leadGreetBlink from "@/public/images/website/footer/board-v4/lead-blink-greet.webp";
import leadGreetShut from "@/public/images/website/footer/board-v4/lead-shut-greet.webp";
import leadCall from "@/public/images/website/footer/board-v4/lead-body-call.webp";
import leadCallBlink from "@/public/images/website/footer/board-v4/lead-blink-call.webp";
import leadCallShut from "@/public/images/website/footer/board-v4/lead-shut-call.webp";
import leadTalk from "@/public/images/website/footer/board-v4/lead-body-talk.webp";
import leadTalkHand from "@/public/images/website/footer/board-v4/lead-hand-talk.webp";
import leadTalkBlink from "@/public/images/website/footer/board-v4/lead-blink-talk.webp";
import leadTalkShut from "@/public/images/website/footer/board-v4/lead-shut-talk.webp";
import producerStand from "@/public/images/website/footer/board-v4/producer-body-stand.webp";
import producerStandBlink from "@/public/images/website/footer/board-v4/producer-blink-stand.webp";
import producerGreet from "@/public/images/website/footer/board-v4/producer-body-greet.webp";
import producerGreetHand from "@/public/images/website/footer/board-v4/producer-hand-greet.webp";
import producerGreetBlink from "@/public/images/website/footer/board-v4/producer-blink-greet.webp";
import producerGreetShut from "@/public/images/website/footer/board-v4/producer-shut-greet.webp";
import producerTalk from "@/public/images/website/footer/board-v4/producer-body-talk.webp";
import producerTalkHand from "@/public/images/website/footer/board-v4/producer-hand-talk.webp";
import producerTalkBlink from "@/public/images/website/footer/board-v4/producer-blink-talk.webp";
import producerTalkShut from "@/public/images/website/footer/board-v4/producer-shut-talk.webp";
import producerWalk from "@/public/images/website/footer/board-v4/producer-body-walk.webp";
import producerWalkBlink from "@/public/images/website/footer/board-v4/producer-blink-walk.webp";

/**
 * One drawn pose (an expression): their whole figure in it; their eyes shut (a
 * layer shown for a blink); in a pose drawn open-mouthed, their mouth closed (a
 * layer flicked on and off as they talk); and, if a hand moves in it, that hand
 * on its own, turning at the wrist (% of the art), behind the body unless `front`.
 */
type Pose = {
  body: StaticImageData;
  blink: StaticImageData;
  shut?: StaticImageData;
  hand?: { src: StaticImageData; wrist: string; front?: boolean };
};

type Person = {
  /** The artwork's size (px); every layer is drawn on it, so they stack exactly. */
  art: [number, number];
  /** Their poses, by name (`data-pose="<name>"`; `stand` shows until the scene swaps another in). */
  poses: Record<string, Pose>;
};

export const FOOTER_PEOPLE = {
  lead: {
    art: [294, 837],
    poses: {
      stand: { body: leadStand, blink: leadStandBlink },
      greet: { body: leadGreet, blink: leadGreetBlink, shut: leadGreetShut, hand: { src: leadGreetHand, wrist: "79.93% 23.54%" } },
      call: { body: leadCall, blink: leadCallBlink, shut: leadCallShut },
      talk: { body: leadTalk, blink: leadTalkBlink, shut: leadTalkShut, hand: { src: leadTalkHand, wrist: "81.63% 31.18%" } },
    },
  },
  producer: {
    art: [312, 768],
    poses: {
      stand: { body: producerStand, blink: producerStandBlink },
      greet: { body: producerGreet, blink: producerGreetBlink, shut: producerGreetShut, hand: { src: producerGreetHand, wrist: "11.86% 23.44%" } },
      talk: { body: producerTalk, blink: producerTalkBlink, shut: producerTalkShut, hand: { src: producerTalkHand, wrist: "21.79% 35.16%", front: true } },
      walk: { body: producerWalk, blink: producerWalkBlink },
    },
  },
} satisfies Record<string, Person>;

/** An art-sized image filling its box. */
function Art({ src, sizes }: { src: StaticImageData; sizes: string }) {
  return <Image src={src} alt="" fill sizes={sizes} className="pointer-events-none" />;
}

/**
 * One of the two people by the footer's board, as a paper puppet in the Kind
 * Words style: they breathe and sway a little from their feet and blink now and
 * then. It fills its parent's height. In the footer's scene (useFooterScene) they
 * change expression (pose), talk (their mouth opening and closing), wave and
 * gesture (a hand turning at the wrist), and he walks.
 */
export function FooterPerson({ person, sizes }: { person: Person; sizes: string }) {
  const ref = usePuppet((q) => {
    const [figure, blinks] = [q("figure"), q("blink")];
    const sway = gsap.fromTo(figure, { rotation: -0.35 }, { rotation: 0.35, duration: 2.8, ease: "sine.inOut", yoyo: true, repeat: -1 });
    const breathing = gsap.to(figure, { scaleY: 1.005, duration: 1.9, ease: "sine.inOut", yoyo: true, repeat: -1 });
    const blinking = gsap
      .timeline({ repeat: -1, repeatRefresh: true, repeatDelay: 2.4, delay: gsap.utils.random(0.6, 2.2) })
      .set(blinks, { opacity: 1 })
      .set(blinks, { opacity: 0 }, 0.13)
      .to({}, { duration: () => gsap.utils.random(0.4, 2.8) });
    return [sway, breathing, blinking];
  });
  const [w, h] = person.art;
  const poses = Object.entries(person.poses) as [string, Pose][];
  return (
    <div ref={ref} className="relative h-full" style={{ aspectRatio: `${w}/${h}` }}>
      <div data-part="figure" className="absolute inset-0" style={{ transformOrigin: "50% 100%" }}>
        {poses.map(([name, pose]) => {
          const hand = pose.hand && (
            <div data-part={`hand-${name}`} className="absolute inset-0" style={{ transformOrigin: pose.hand.wrist }}>
              <Art src={pose.hand.src} sizes={sizes} />
            </div>
          );
          return (
            <div key={name} data-pose={name} className={name === "stand" ? "absolute inset-0" : "absolute inset-0 opacity-0"}>
              {!pose.hand?.front && hand}
              <Art src={pose.body} sizes={sizes} />
              {pose.hand?.front && hand}
              {pose.shut && (
                <div data-part="shut" className="absolute inset-0 opacity-0">
                  <Art src={pose.shut} sizes={sizes} />
                </div>
              )}
              <div data-part="blink" className="absolute inset-0 opacity-0">
                <Art src={pose.blink} sizes={sizes} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
