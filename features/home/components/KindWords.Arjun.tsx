"use client";

import { useArjunPuppet, useArjunSpeech } from "../animations/KindWords.Arjun";
import { Layer } from "./Puppet";
// Arjun (arjun-wave: cut from "Friendly Professional Waving with Coffee (1).png", 1002 × 1569; the older arjun files are kept)
import body from "@/public/images/website/home/kind-words/arjun-wave/body.webp"; // (the hair and ears cleared above the neck, so nothing peeks out as his head moves)
import head from "@/public/images/website/home/kind-words/arjun-wave/head.webp";
import arm from "@/public/images/website/home/kind-words/arjun-wave/arm.webp";
import eyeLeft from "@/public/images/website/home/kind-words/arjun-wave/eye-left.webp";
import eyeRight from "@/public/images/website/home/kind-words/arjun-wave/eye-right.webp";
// his mouth shapes for lip-sync, drawn on his own lips (the jaw drops below the lip line)
import mouthS from "@/public/images/website/home/kind-words/arjun-wave/mouth-s.webp";
import mouthE from "@/public/images/website/home/kind-words/arjun-wave/mouth-e.webp";
import mouthAh from "@/public/images/website/home/kind-words/arjun-wave/mouth-ah.webp";
import mouthA from "@/public/images/website/home/kind-words/arjun-wave/mouth-a.webp";
import mouthO from "@/public/images/website/home/kind-words/arjun-wave/mouth-o.webp";

/** His artwork is 1002 × 1569; he is drawn 298 wide at (200, 222) of the room, standing where he always has. */
const sizes = "298px";

/** His mouth shapes, each a layer over his head (closed, his mouth is as drawn). */
const mouths = { s: mouthS, e: mouthE, ah: mouthAh, a: mouthA, o: mouthO };

/**
 * Arjun, telling the stories: a paper puppet cut from his artwork. Each time
 * `speechSignal` changes (a new testimonial) he tells it: his mouth lip-syncs
 * the words (mouth shapes for ah, oh, ee and s, with his teeth, tongue and jaw,
 * switching syllable by syllable), his raised hand moves
 * from the shoulder to mark his points and his head nods along; in between he
 * blinks (his eyes squash shut behind his glasses), breathes and sways. Click
 * him for the next testimonial.
 */
export function ArjunPuppet({ speechSignal, speechSeconds, label, onClick }: {
  speechSignal: number;
  speechSeconds: number;
  label: string;
  onClick: () => void;
}) {
  const idleRef = useArjunPuppet();
  const speechRef = useArjunSpeech(speechSignal, speechSeconds);
  return (
    <button type="button" aria-label={label} onClick={onClick} className="absolute top-[222px] left-[200px] h-[467px] w-[298px] cursor-pointer">
      <div ref={idleRef} className="absolute inset-0">
        <div ref={speechRef} data-part="arjun" className="absolute inset-0" style={{ transformOrigin: "51.5% 99.17%" }}>
          <Layer alt="Arjun waving beside our client kind words" src={body} sizes={sizes} />
          {/* head: nods from the chin */}
          <div data-part="head" className="absolute inset-0" style={{ transformOrigin: "49.1% 15.17%" }}>
            <Layer alt="Arjun waving beside our client kind words" src={head} sizes={sizes} />
            <div data-part="eye" className="absolute inset-0" style={{ transformOrigin: "45.61% 8.48%" }}>
              <Layer alt="Arjun waving beside our client kind words" src={eyeLeft} sizes={sizes} />
            </div>
            <div data-part="eye" className="absolute inset-0" style={{ transformOrigin: "51.6% 8.03%" }}>
              <Layer alt="Arjun waving beside our client kind words" src={eyeRight} sizes={sizes} />
            </div>
            {/* his mouth shapes: one shows at a time as he talks */}
            {Object.entries(mouths).map(([name, src]) => (
              <div key={name} data-viseme={name} className="absolute inset-0 opacity-0">
                <Layer alt="Arjun waving beside our client kind words" src={src} sizes={sizes} />
              </div>
            ))}
          </div>
          {/* where the words come out (the speech bubble grows from here) */}
          <span data-mouth className="absolute top-[11.6%] left-[49.2%] size-0" />
          {/* raised hand: the arm turns at the shoulder */}
          <div data-part="arm" className="absolute inset-0" style={{ transformOrigin: "37.92% 20.71%" }}>
            <Layer alt="Arjun waving beside our client kind words" src={arm} sizes={sizes} />
          </div>
        </div>
      </div>
    </button>
  );
}
