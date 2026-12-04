"use client";

import { useRobotIdle, useRobotReaction, useRobotReply } from "../animations/KindWords.Robot";
import { kindWordsCopy } from "../constants/kindWords.constants";
import { Layer } from "./Puppet";
// the robot (robot-updated: cut from "Cardboard robot with a compact fist.png", 1038 × 1515; the old robot files are kept)
import body from "@/public/images/website/home/kind-words/robot-updated/body-clean.webp"; // (the leftover scraps under the arm cleared, so nothing shows as it gestures)
import arm from "@/public/images/website/home/kind-words/robot-updated/arm-talk.webp"; // (its hand without the ear it held: the ear stays on the head)
import head from "@/public/images/website/home/kind-words/robot-updated/head-talk.webp"; // (with its left ear, which the hand used to carry)
import eyeLeft from "@/public/images/website/home/kind-words/robot-updated/eye-left.webp";
import eyeRight from "@/public/images/website/home/kind-words/robot-updated/eye-right.webp";
// the eyes with their irises in the middle: looking straight ahead
import eyeLeftForward from "@/public/images/website/home/kind-words/robot-updated/eye-left-forward.webp";
import eyeRightForward from "@/public/images/website/home/kind-words/robot-updated/eye-right-forward.webp";

/** Its artwork is 1038 × 1515; it is drawn 192 wide at (937, 322) of the room, its middle hidden behind the desk. */
const sizes = "192px";
/** Its talking mouth, on the line drawn in its art (px of the artwork): centre, half-width, half-height when open, tilt. */
const MOUTH = { cx: 526, cy: 448.8, rx: 54, ry: 20, angle: -18 };

/**
 * The cardboard robot behind the desk, a paper puppet cut from its artwork:
 * one hand up at its head, the other a fist at its chest, its eyes on Arjun.
 * Each time `signal` changes (Arjun starts a new testimonial) it listens
 * carefully for `listen` s, then talks it over for `talk` s: its mouth moves
 * and its hand comes down to explain (see useRobotReaction). In between it
 * breathes and blinks.
 */
export function RobotPuppet({ signal, listen, talk }: { signal: number; listen: number; talk: number }) {
  const idleRef = useRobotIdle();
  const reactionRef = useRobotReaction(signal, listen, talk);
  return (
    <div aria-hidden="true" className="pointer-events-none absolute top-[322px] left-[937px] h-[280px] w-[192px]">
      <div ref={reactionRef} className="absolute inset-0">
        <div ref={idleRef} className="absolute inset-0">
          <div data-part="robot" className="absolute inset-0" style={{ transformOrigin: "51.59% 92.21%" }}>
            <Layer src={body} sizes={sizes} />
            {/* the head turns at the top of the neck */}
            <div data-part="head" className="absolute inset-0" style={{ transformOrigin: "50.1% 38.28%" }}>
              <Layer src={head} sizes={sizes} />
              {/* its eyes: on Arjun as drawn; looking straight ahead (the forward pair) while it talks */}
              <div data-part="eye" className="absolute inset-0" style={{ transformOrigin: "34.68% 23.1%" }}>
                <Layer src={eyeLeft} sizes={sizes} />
                <div data-part="eye-forward" className="absolute inset-0 opacity-0">
                  <Layer src={eyeLeftForward} sizes={sizes} />
                </div>
              </div>
              <div data-part="eye" className="absolute inset-0" style={{ transformOrigin: "53.95% 19.8%" }}>
                <Layer src={eyeRight} sizes={sizes} />
                <div data-part="eye-forward" className="absolute inset-0 opacity-0">
                  <Layer src={eyeRightForward} sizes={sizes} />
                </div>
              </div>
              {/* its mouth, drawn on the line in its art (from 473,466 to 579,431 of the 1038 × 1515 artwork,
                  18° up): it opens across the line as it talks; shut, only the drawn line shows */}
              <svg viewBox="0 0 1038 1515" className="absolute inset-0 size-full" aria-hidden="true">
                <g transform={`rotate(${MOUTH.angle} ${MOUTH.cx} ${MOUTH.cy})`}>
                  <g data-part="robot-mouth" transform={`matrix(1 0 0 0 0 ${MOUTH.cy})`}>
                    <ellipse cx={MOUTH.cx} cy={MOUTH.cy} rx={MOUTH.rx} ry={MOUTH.ry} fill="#3e2615" />
                    <ellipse cx={MOUTH.cx} cy={MOUTH.cy + MOUTH.ry * 0.55} rx={MOUTH.rx * 0.6} ry={MOUTH.ry * 0.4} fill="#8a4b34" />
                    <ellipse cx={MOUTH.cx} cy={MOUTH.cy} rx={MOUTH.rx} ry={MOUTH.ry} fill="none" stroke="#5a3a22" strokeWidth="5" />
                  </g>
                </g>
              </svg>
            </div>
            {/* the hand up at its head, from the shoulder (it comes down to explain when it talks) */}
            <div data-part="arm" className="absolute inset-0" style={{ transformOrigin: "28.9% 50.17%" }}>
              <Layer src={arm} sizes={sizes} />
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
 * it says them, in its accounts-department typewriter. Desktop only (in the
 * scaled-down room on smaller screens it would be too small to read).
 */
export function RobotReply({ points, signal, listen, talk }: { points: string[]; signal: number; listen: number; talk: number }) {
  const ref = useRobotReply(signal, listen, talk);
  return (
    <div ref={ref} aria-live="polite" className="absolute top-[238px] left-[1058px] z-10 w-[232px] opacity-0 max-xl:hidden">
      <div className="relative rounded-[14px] bg-[#fbf7ef] px-4 pt-3 pb-3.5 shadow-[0_10px_20px_rgba(64,54,38,0.16)]">
        {/* the tail, pointing down-left at the robot's mouth */}
        <span aria-hidden="true" className="absolute -bottom-2 left-5 size-5 rotate-45 rounded-br-[4px] bg-[#fbf7ef]" />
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
