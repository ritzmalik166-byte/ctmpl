"use client";

import { useRobotIdle, useRobotReaction, useRobotReply } from "../animations/KindWords.Robot";
import { kindWordsCopy } from "../constants/kindWords.constants";
import { Layer } from "./Puppet";
// the robot (robot-fist: cut from "Cardboard robot with a compact fist.png" by scripts/kind-words/robot.py,
// x 0–900 × y 60–1300 of the 1038 × 1515 art; below the room's desk top it's hidden; the older robot folders are kept)
import body from "@/public/images/website/home/kind-words/robot-fist/body.webp"; // (the neck carried up under the head, the upper arm's elbow end filled in)
import arm from "@/public/images/website/home/kind-words/robot-fist/arm.webp"; // (the raised forearm, the hand cupped behind its ear: the fingers the ear tab hid filled in)
import head from "@/public/images/website/home/kind-words/robot-fist/head.webp"; // (both ear tabs; the eyes taken out, shut lids in their place)
import eyeLeft from "@/public/images/website/home/kind-words/robot-fist/eye-left.webp";
import eyeRight from "@/public/images/website/home/kind-words/robot-fist/eye-right.webp";
// the eyes with their pupils in the middle: looking straight ahead
import eyeLeftForward from "@/public/images/website/home/kind-words/robot-fist/eye-left-forward.webp";
import eyeRightForward from "@/public/images/website/home/kind-words/robot-fist/eye-right-forward.webp";

/** Its artwork is 900 × 1240; it is drawn 167 wide at (940, 340) of the room, from the waist down behind the desk (its top at y 547). */
const sizes = "167px";
/** Its talking mouth, on the slot drawn in its art (px of the artwork): centre, half-width, half-height when open, tilt. */
const MOUTH = { cx: 526, cy: 390, rx: 52, ry: 19, angle: -20 };

/**
 * The cardboard robot behind the desk, a paper puppet cut from its artwork:
 * in its cardboard suit, one hand cupped behind its ear, the other a fist
 * across its chest.
 * Each time `signal` changes (Arjun starts a new testimonial) it listens
 * carefully for `listen` s, then talks it over for `talk` s: its mouth moves
 * and its hand comes down to explain (see useRobotReaction). In between it
 * breathes and blinks.
 */
export function RobotPuppet({ signal, listen, talk }: { signal: number; listen: number; talk: number }) {
  const idleRef = useRobotIdle();
  const reactionRef = useRobotReaction(signal, listen, talk);
  return (
    <div aria-hidden="true" className="pointer-events-none absolute top-[340px] left-[940px] h-[230px] w-[167px]">
      <div ref={reactionRef} className="absolute inset-0">
        <div ref={idleRef} className="absolute inset-0">
          <div data-part="robot" className="absolute inset-0" style={{ transformOrigin: "58.7% 89.5%" }}>
            <Layer alt="Robot beside our client kind words" src={body} sizes={sizes} />
            {/* the hand cupped behind its ear, the forearm turning at the elbow (behind the head) (it comes away to explain when it talks) */}
            <div data-part="arm" className="absolute inset-0" style={{ transformOrigin: "10.22% 64.19%" }}>
              <Layer alt="Robot beside our client kind words" src={arm} sizes={sizes} />
            </div>
            {/* the head turns at the top of the neck */}
            <div data-part="head" className="absolute inset-0" style={{ transformOrigin: "59.33% 40.32%" }}>
              <Layer alt="Robot beside our client kind words" src={head} sizes={sizes} />
              {/* its eyes: on Arjun as drawn; looking straight ahead (the forward pair) while it talks */}
              <div data-part="eye" className="absolute inset-0" style={{ transformOrigin: "41.11% 23.55%" }}>
                <Layer alt="Robot beside our client kind words" src={eyeLeft} sizes={sizes} />
                <div data-part="eye-forward" className="absolute inset-0 opacity-0">
                  <Layer alt="Robot beside our client kind words" src={eyeLeftForward} sizes={sizes} />
                </div>
              </div>
              <div data-part="eye" className="absolute inset-0" style={{ transformOrigin: "61.89% 19.6%" }}>
                <Layer alt="Robot beside our client kind words" src={eyeRight} sizes={sizes} />
                <div data-part="eye-forward" className="absolute inset-0 opacity-0">
                  <Layer alt="Robot beside our client kind words" src={eyeRightForward} sizes={sizes} />
                </div>
              </div>
              {/* its mouth, on the slot drawn in its art (from 475,408 to 577,372 of the 900 × 1240 artwork,
                  20° up): it opens across the slot as it talks; shut, only the drawn slot shows */}
              <svg viewBox="0 0 900 1240" className="absolute inset-0 size-full" aria-hidden="true">
                <g transform={`rotate(${MOUTH.angle} ${MOUTH.cx} ${MOUTH.cy})`}>
                  <g data-part="robot-mouth" transform={`matrix(1 0 0 0 0 ${MOUTH.cy})`}>
                    <ellipse cx={MOUTH.cx} cy={MOUTH.cy} rx={MOUTH.rx} ry={MOUTH.ry} fill="#3e2615" />
                    <ellipse cx={MOUTH.cx} cy={MOUTH.cy + MOUTH.ry * 0.55} rx={MOUTH.rx * 0.6} ry={MOUTH.ry * 0.4} fill="#8a4b34" />
                    <ellipse cx={MOUTH.cx} cy={MOUTH.cy} rx={MOUTH.rx} ry={MOUTH.ry} fill="none" stroke="#5a3a22" strokeWidth="5" />
                  </g>
                </g>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * The robot's reply, in a little bubble beside its head (drawn above the
 * notice board): "Noted:" and the points it takes from the story, ticked off as
 * it says them, in its accounts-department typewriter. On tablets and small
 * laptops it undoes the room's scale (`--room-s`), so it stays readable; up to
 * 1023 px it hangs from the right of the cropped room, above the robot's head.
 * Phones don't show it: the robot itself is outside their part of the room.
 */
export function RobotReply({ points, signal, listen, talk }: { points: string[]; signal: number; listen: number; talk: number }) {
  const ref = useRobotReply(signal, listen, talk);
  return (
    <div className="absolute top-[238px] left-[1058px] z-10 w-[232px] max-xl:w-[250px] max-xl:top-auto max-xl:bottom-[385px] max-xl:origin-bottom-left max-xl:[scale:calc(1/var(--room-s))] max-lg:right-[215px] max-lg:bottom-[405px] max-lg:left-auto max-lg:origin-bottom-right max-sm:hidden">
      <div ref={ref} aria-live="polite" className="relative rounded-[14px] bg-[#fbf7ef] px-4 pt-3 pb-3.5 shadow-[0_10px_20px_rgba(64,54,38,0.16)] opacity-0">
        {/* the tail, pointing down-left at the robot's mouth (up to 1023 px: straight down at its head) */}
        <span aria-hidden="true" className="absolute -bottom-2 left-5 size-5 rotate-45 rounded-br-[4px] bg-[#fbf7ef] max-lg:right-[calc(175px*var(--room-s))] max-lg:left-auto" />
        <p className="font-typewriter text-[11px] leading-none font-bold tracking-[1.6px] text-[#a17351] uppercase">{kindWordsCopy.robotNoted}</p>
        <ul className="mt-2 flex flex-col gap-1.5">
          {points.map((point) => (
            <li key={point} data-part="reply-point" className="flex items-start gap-2 font-typewriter text-[12.5px] leading-[1.3] text-[#3d3a35]">
              <svg viewBox="0 0 12 12" aria-hidden="true" className="mt-[2px] size-3 shrink-0 text-[#4f7a5e]">
                <path d="M2 6.4 4.8 9 10 3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {point}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
