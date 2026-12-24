"use client";

import { useEffect, useRef, useState } from "react";
import { testimonialsContent } from "../constants/about.constants";
import { useArjunPuppet, useArjunSpeech } from "@/features/home/animations/KindWords.Arjun";
import { Layer } from "@/features/home/components/Puppet";
// the home page's Kind words Arjun (arjun-wave: cut from "Friendly Professional Waving with Coffee (1).png", 1002 × 1569)
import body from "@/public/images/website/home/kind-words/arjun-wave/body.webp";
import head from "@/public/images/website/home/kind-words/arjun-wave/head.webp";
import arm from "@/public/images/website/home/kind-words/arjun-wave/arm.webp";
import eyeLeft from "@/public/images/website/home/kind-words/arjun-wave/eye-left.webp";
import eyeRight from "@/public/images/website/home/kind-words/arjun-wave/eye-right.webp";
import mouthS from "@/public/images/website/home/kind-words/arjun-wave/mouth-s.webp";
import mouthE from "@/public/images/website/home/kind-words/arjun-wave/mouth-e.webp";
import mouthAh from "@/public/images/website/home/kind-words/arjun-wave/mouth-ah.webp";
import mouthA from "@/public/images/website/home/kind-words/arjun-wave/mouth-a.webp";
import mouthO from "@/public/images/website/home/kind-words/arjun-wave/mouth-o.webp";

const sizes = "270px";
const mouths = { s: mouthS, e: mouthE, ah: mouthAh, a: mouthA, o: mouthO };
/** How long he talks for the bubble's line (s). */
const LINE_SECONDS = 3.2;

/**
 * Arjun waving with his coffee (the home page's Kind words puppet) and his speech bubble
 * inviting your story. At rest he blinks, breathes and sways; once he has popped up (the
 * section's scroll entrance) he says the bubble's line, lip-synced, his raised hand marking
 * the words and his head nodding, and again every so often while he's on screen. Click him
 * to hear it again.
 */
function TestimonialsArjun() {
  const box = useRef<HTMLDivElement>(null);
  const [said, setSaid] = useState(0);
  const idleRef = useArjunPuppet();
  const speechRef = useArjunSpeech(said, LINE_SECONDS);

  // say it when he's on screen (after his entrance), then now and then while he stays there
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const say = () => setSaid((n) => n + 1);
    let first: number | undefined;
    let again: number | undefined;
    const quiet = () => {
      window.clearTimeout(first);
      window.clearInterval(again);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        quiet();
        if (!e.isIntersecting) return;
        first = window.setTimeout(say, 1500);
        again = window.setInterval(say, 9000);
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      quiet();
    };
  }, []);

  return (
    <div ref={box} className="relative h-[460px] w-[340px] shrink-0">
      <button
        type="button"
        data-ab="puppet"
        aria-label={`Arjun, holding a cup of coffee, waving hello: “${testimonialsContent.bubble}”`}
        onClick={() => setSaid((n) => n + 1)}
        className="absolute bottom-0 left-0 aspect-[1002/1569] w-[270px] cursor-pointer"
      >
        <div ref={idleRef} className="absolute inset-0">
          <div ref={speechRef} data-part="arjun" className="absolute inset-0" style={{ transformOrigin: "51.5% 99.17%" }}>
            <Layer alt="Arjun waving beside our client testimonials" src={body} sizes={sizes} />
            <div data-part="head" className="absolute inset-0" style={{ transformOrigin: "49.1% 15.17%" }}>
              <Layer alt="Arjun waving beside our client testimonials" src={head} sizes={sizes} />
              <div data-part="eye" className="absolute inset-0" style={{ transformOrigin: "45.61% 8.48%" }}>
                <Layer alt="Arjun waving beside our client testimonials" src={eyeLeft} sizes={sizes} />
              </div>
              <div data-part="eye" className="absolute inset-0" style={{ transformOrigin: "51.6% 8.03%" }}>
                <Layer alt="Arjun waving beside our client testimonials" src={eyeRight} sizes={sizes} />
              </div>
              {Object.entries(mouths).map(([name, src]) => (
                <div key={name} data-viseme={name} className="absolute inset-0 opacity-0">
                  <Layer alt="Arjun waving beside our client testimonials" src={src} sizes={sizes} />
                </div>
              ))}
            </div>
            <div data-part="arm" className="absolute inset-0" style={{ transformOrigin: "37.92% 20.71%" }}>
              <Layer alt="Arjun waving beside our client testimonials" src={arm} sizes={sizes} />
            </div>
          </div>
        </div>
      </button>

      <p
        data-ab="bubble"
        className="absolute top-0 right-0 w-[168px] rounded-[18px] bg-white px-4 pt-3.5 pb-4 font-instrument text-[20px] leading-[23px] font-bold text-marker-navy drop-shadow-note"
      >
        {testimonialsContent.bubble}
        {/* the bubble's tail, toward him */}
        <span aria-hidden="true" className="absolute -bottom-[7px] left-[26px] size-[16px] rotate-45 rounded-[3px] bg-white" />
      </p>
    </div>
  );
}

export default TestimonialsArjun;
