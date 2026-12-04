"use client";

import Image, { type StaticImageData } from "next/image";
import gsap from "gsap";
import { usePuppet } from "@/features/home/animations/puppet";
// the pair by the board, v3: paper-cut pose sheets, the two turned to each other (her: a phone in one
// hand; him: a notebook under one arm), each pose drawn, not bent. (board-updated and board-v2 are kept.)
import leadRest from "@/public/images/website/footer/board-v3/lead-body-rest.webp";
import leadWave from "@/public/images/website/footer/board-v3/lead-body-wave.webp";
import leadWaveHand from "@/public/images/website/footer/board-v3/lead-hand-wave.webp";
import leadCall from "@/public/images/website/footer/board-v3/lead-body-call.webp";
import leadCallOver from "@/public/images/website/footer/board-v3/lead-over-call.webp";
import leadPresent from "@/public/images/website/footer/board-v3/lead-body-present.webp";
import leadPresentHand from "@/public/images/website/footer/board-v3/lead-hand-present.webp";
import leadHead from "@/public/images/website/footer/board-v3/lead-head.webp";
import leadEye0 from "@/public/images/website/footer/board-v3/lead-eye-0.webp";
import leadEye1 from "@/public/images/website/footer/board-v3/lead-eye-1.webp";
import leadMouthSmall from "@/public/images/website/footer/board-v3/lead-mouth-small.webp";
import leadMouthWide from "@/public/images/website/footer/board-v3/lead-mouth-wide.webp";
import producerRest from "@/public/images/website/footer/board-v3/producer-body-rest.webp";
import producerWave from "@/public/images/website/footer/board-v3/producer-body-wave.webp";
import producerWaveHand from "@/public/images/website/footer/board-v3/producer-hand-wave.webp";
import producerTalk from "@/public/images/website/footer/board-v3/producer-body-talk.webp";
import producerTalkHand from "@/public/images/website/footer/board-v3/producer-hand-talk.webp";
import producerHead from "@/public/images/website/footer/board-v3/producer-head.webp";
import producerEye0 from "@/public/images/website/footer/board-v3/producer-eye-0.webp";
import producerMouthSmall from "@/public/images/website/footer/board-v3/producer-mouth-small.webp";
import producerMouthWide from "@/public/images/website/footer/board-v3/producer-mouth-wide.webp";

/**
 * One drawn pose: their body in it (without their head), and, if a hand moves in
 * it (a wave, a gesture), that hand on its own, turning at the wrist (% of the art),
 * and anything of theirs that crosses their head in it (her phone at her ear).
 */
type Pose = { body: StaticImageData; hand?: { src: StaticImageData; wrist: string }; overHead?: StaticImageData };

type Person = {
  /** The artwork's size (px); every layer is drawn on it, so they stack exactly. */
  art: [number, number];
  /** Their poses, by name (`data-pose="<name>"`; `rest` shows until the scene swaps another in). */
  poses: Record<string, Pose>;
  head: StaticImageData;
  /** Where the head turns (their neck), % of the art. */
  headOrigin: string;
  /** Their open eyes (squashed to blink: the head under them has them shut), and each one's centre. */
  eyes: { src: StaticImageData; origin: string }[];
  /** Which way their head nods first (towards the other). */
  lean: 1 | -1;
  /**
   * Their talking mouth: frames made from their own art, laid over their head as
   * they talk (`data-part="mouth-small" | "mouth-wide"`); the patch's box in px of the art.
   */
  mouthFrames: { box: [number, number, number, number]; small: StaticImageData; wide: StaticImageData };
};

export const FOOTER_PEOPLE = {
  lead: {
    art: [358, 727],
    poses: {
      rest: { body: leadRest },
      wave: { body: leadWave, hand: { src: leadWaveHand, wrist: "64.8% 22.28%" } },
      call: { body: leadCall, overHead: leadCallOver },
      present: { body: leadPresent, hand: { src: leadPresentHand, wrist: "78.21% 28.89%" } },
    },
    head: leadHead,
    headOrigin: "34.92% 16.09%",
    eyes: [
      { src: leadEye0, origin: "36.59% 8.73%" },
      { src: leadEye1, origin: "42.74% 8.53%" },
    ],
    lean: 1,
    mouthFrames: { box: [126, 80, 36, 28], small: leadMouthSmall, wide: leadMouthWide },
  },
  producer: {
    art: [331, 813],
    poses: {
      rest: { body: producerRest },
      wave: { body: producerWave, hand: { src: producerWaveHand, wrist: "11.78% 23.12%" } },
      talk: { body: producerTalk, hand: { src: producerTalkHand, wrist: "21.75% 32.47%" } },
    },
    head: producerHead,
    headOrigin: "54.08% 18.7%",
    eyes: [{ src: producerEye0, origin: "48.94% 8.86%" }],
    lean: -1,
    mouthFrames: { box: [132, 94, 38, 34], small: producerMouthSmall, wide: producerMouthWide },
  },
} satisfies Record<string, Person>;

/** An art-sized image filling its box. */
function Art({ src, sizes }: { src: StaticImageData; sizes: string }) {
  return <Image src={src} alt="" fill sizes={sizes} className="pointer-events-none" />;
}

/** Their talking mouth's frames (see Person.mouthFrames), hidden until they talk. */
function Mouth({ person, sizes }: { person: Person; sizes: string }) {
  const { art: [w, h], mouthFrames: f } = person;
  const [x, y, bw, bh] = f.box;
  const place = { left: `${(x / w) * 100}%`, top: `${(y / h) * 100}%`, width: `${(bw / w) * 100}%`, height: `${(bh / h) * 100}%` };
  return (
    <>
      {(["small", "wide"] as const).map((k) => (
        <div key={k} data-part={`mouth-${k}`} aria-hidden="true" className="absolute opacity-0" style={place}>
          <Art src={f[k]} sizes={sizes} />
        </div>
      ))}
    </>
  );
}

/**
 * One of the two people by the footer's board, as a paper puppet: they breathe
 * and shift their weight from their feet, blink now and then (their eyes squash
 * shut) and every few seconds nod a little towards the other. It fills its
 * parent's height. In the footer's scene (useFooterScene) their mouth moves as
 * they talk, and they change pose (a wave, a gesture, her phone at her ear,
 * her hand held out to the contact note), a moving hand turning at the wrist.
 */
export function FooterPerson({ person, sizes }: { person: Person; sizes: string }) {
  const ref = usePuppet((q) => {
    const [figure, head, eyes] = [q("figure"), q("head"), q("eye")];
    const sway = gsap.fromTo(figure, { rotation: -0.4 }, { rotation: 0.4, duration: 2.8, ease: "sine.inOut", yoyo: true, repeat: -1 });
    const breathing = gsap.to(figure, { scaleY: 1.006, duration: 1.9, ease: "sine.inOut", yoyo: true, repeat: -1 });
    const blinking = gsap
      .timeline({ repeat: -1, repeatRefresh: true, repeatDelay: 2.4, delay: gsap.utils.random(0.6, 2.2) })
      .to(eyes, { scaleY: 0.08, duration: 0.07, ease: "power2.in" })
      .to(eyes, { scaleY: 1, duration: 0.1, ease: "power2.out" })
      .to({}, { duration: () => gsap.utils.random(0.4, 2.8) });
    const nodding = gsap
      .timeline({ repeat: -1, repeatDelay: gsap.utils.random(2.5, 3.5), delay: gsap.utils.random(1, 3) })
      .to(head, { rotation: 1.6 * person.lean, duration: 0.7, ease: "sine.inOut" })
      .to(head, { rotation: 0.6 * person.lean, duration: 0.5, ease: "sine.inOut" }, "+=0.6")
      .to(head, { rotation: 0, duration: 0.7, ease: "sine.inOut" }, "+=0.5");
    return [sway, breathing, blinking, nodding];
  });
  const [w, h] = person.art;
  const poses = Object.entries(person.poses) as [string, Pose][];
  return (
    <div ref={ref} className="relative h-full" style={{ aspectRatio: `${w}/${h}` }}>
      <div data-part="figure" className="absolute inset-0" style={{ transformOrigin: "50% 100%" }}>
        {poses.map(([name, pose]) => (
          <div key={name} data-pose={name} className={name === "rest" ? "absolute inset-0" : "absolute inset-0 opacity-0"}>
            {/* its moving hand, behind the body (its wrist end tucks under the forearm) */}
            {pose.hand && (
              <div data-part={`hand-${name}`} className="absolute inset-0" style={{ transformOrigin: pose.hand.wrist }}>
                <Art src={pose.hand.src} sizes={sizes} />
              </div>
            )}
            <Art src={pose.body} sizes={sizes} />
          </div>
        ))}
        <div data-part="head" className="absolute inset-0" style={{ transformOrigin: person.headOrigin }}>
          <Art src={person.head} sizes={sizes} />
          <Mouth person={person} sizes={sizes} />
          {person.eyes.map(({ src, origin }) => (
            <div key={src.src} data-part="eye" className="absolute inset-0" style={{ transformOrigin: origin }}>
              <Art src={src} sizes={sizes} />
            </div>
          ))}
        </div>
        {poses.map(
          ([name, pose]) =>
            pose.overHead && (
              <div key={name} data-pose-over={name} className="absolute inset-0 opacity-0">
                <Art src={pose.overHead} sizes={sizes} />
              </div>
            )
        )}
      </div>
    </div>
  );
}
