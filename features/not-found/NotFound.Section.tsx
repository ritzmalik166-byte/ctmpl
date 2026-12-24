"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import Container from "@/components/ui/Container";
import ButtonLink from "@/components/ui/ButtonLink";
import { PaperWall, Pin, Tape } from "@/features/about/components/Paper";
import PaperGrain from "@/features/web-design/components/PaperGrain";
import { afterIntro } from "@/lib/helpers/afterIntro";

gsap.registerPlugin(useGSAP);

/** Rounds drawing coordinates so the server and the browser write the same markup. */
const r2 = (n: number) => Math.round(n * 100) / 100;

/**
 * The 404 page, in the office's paper style: a corridor cut from card where
 * the lift's floor display rolls to 4·0·4, the door of "Room 404" carries a
 * swinging OUT OF OFFICE sign, a desk lamp flickers on, a crumpled draft
 * misses the bin and a paper plane drifts past. Two ways out: Home and
 * Contact us.
 *
 * Motion: an entrance after the welcome screen, then a calm loop (sign sway,
 * lamp flicker, display re-roll, plane glide); the scene leans with the mouse.
 * Reduced motion: everything simply shows.
 */
export function NotFoundSection() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", (self) => {
        const q = gsap.utils.selector(root);
        const copy = q("[data-nf-copy]");
        const parts = q("[data-nf-part]");
        const digits = q("[data-nf-digit]");
        const sign = q("[data-nf-sign]")[0];
        const lamp = q("[data-nf-lamp]")[0];
        const ball = q("[data-nf-ball]")[0];
        const plane = q("[data-nf-plane]")[0];
        const arrow = q("[data-nf-arrow]")[0];

        gsap.set(copy, { autoAlpha: 0, y: 24 });
        gsap.set(parts, { autoAlpha: 0, y: 40, scale: 0.92, transformOrigin: "50% 100%" });
        gsap.set(digits, { yPercent: -100 });
        if (sign) gsap.set(sign, { rotation: -28, svgOrigin: "560 132" });
        if (lamp) gsap.set(lamp, { opacity: 0 });
        if (ball) gsap.set(ball, { x: -150, y: -160, rotation: -200, autoAlpha: 0 });
        if (plane) gsap.set(plane, { x: -220, y: 40, autoAlpha: 0 });

        const loops: gsap.core.Animation[] = [];
        let onMove: ((e: PointerEvent) => void) | null = null;

        const stop = afterIntro(() =>
          self.add(() => {
            const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
            tl.to(copy, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.09 }, 0);
            tl.to(parts, { autoAlpha: 1, y: 0, scale: 1, duration: 0.7, stagger: 0.08, ease: "back.out(1.5)" }, 0.15);
            // the display rolls through floors and lands on 4 0 4
            tl.to(digits, { yPercent: 0, duration: 1.3, stagger: 0.18, ease: "power4.out" }, 0.5);
            if (sign) tl.to(sign, { rotation: 0, duration: 2.2, ease: "elastic.out(1, 0.25)" }, 0.8);
            if (lamp) tl.to(lamp, { keyframes: { opacity: [0, 1, 0.2, 1, 0.5, 1] }, duration: 0.9, ease: "none" }, 1.1);
            if (ball)
              tl.to(ball, { autoAlpha: 1, duration: 0.1 }, 1.3)
                .to(ball, { x: 0, duration: 1, ease: "power1.out" }, 1.3)
                .to(ball, { y: 0, rotation: 40, duration: 1, ease: "bounce.out" }, 1.3);

            tl.add(() => {
              if (sign) loops.push(gsap.to(sign, { rotation: 5, duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: -1, startAt: { rotation: -5 } }));
              if (lamp) loops.push(gsap.to(lamp, { keyframes: { opacity: [1, 0.35, 1, 1, 0.6, 1] }, duration: 0.8, repeat: -1, repeatDelay: 5.5, ease: "none" }));
              if (arrow) loops.push(gsap.to(arrow, { opacity: 0.25, duration: 0.6, yoyo: true, repeat: -1, ease: "sine.inOut" }));
              loops.push(
                gsap
                  .timeline({ repeat: -1, repeatDelay: 6 })
                  .to(digits, { yPercent: -100, duration: 0.35, stagger: 0.08, ease: "power2.in" })
                  .set(digits, { yPercent: 100 })
                  .to(digits, { yPercent: 0, duration: 0.7, stagger: 0.12, ease: "back.out(1.6)" }),
              );
              if (plane)
                loops.push(
                  gsap
                    .timeline({ repeat: -1, repeatDelay: 3 })
                    .set(plane, { x: -220, y: 40, rotation: -8, autoAlpha: 1 })
                    .to(plane, { x: 1080, duration: 7, ease: "none" })
                    .to(plane, { y: -60, rotation: 6, duration: 3.5, ease: "sine.inOut", yoyo: true, repeat: 1 }, "<")
                    .set(plane, { autoAlpha: 0 }),
                );
            });

            // the layers lean with the mouse (fine pointers only)
            if (window.matchMedia("(pointer: fine)").matches) {
              const layers = q("[data-depth]").map((el) => ({ el, d: Number(el.dataset.depth) }));
              const setters = layers.map(({ el }) => ({ x: gsap.quickTo(el, "x", { duration: 0.8, ease: "power3.out" }), y: gsap.quickTo(el, "y", { duration: 0.8, ease: "power3.out" }) }));
              onMove = (e) => {
                const nx = e.clientX / window.innerWidth - 0.5;
                const ny = e.clientY / window.innerHeight - 0.5;
                layers.forEach(({ d }, i) => {
                  setters[i].x(nx * d * 18);
                  setters[i].y(ny * d * 10);
                });
              };
              window.addEventListener("pointermove", onMove, { passive: true });
            }
          }),
        );

        const onVis = () => loops.forEach((l) => (document.hidden ? l.pause() : l.resume()));
        document.addEventListener("visibilitychange", onVis);
        return () => {
          stop();
          loops.forEach((l) => l.kill());
          if (onMove) window.removeEventListener("pointermove", onMove);
          document.removeEventListener("visibilitychange", onVis);
        };
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} aria-labelledby="nf-title" className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="peach" />
      <Container className="relative grid items-center gap-12 pt-[120px] pb-20 sm:pt-[140px] lg:min-h-[calc(100svh-0px)] lg:grid-cols-[minmax(0,480px)_minmax(0,1fr)] lg:gap-14 lg:pt-[120px] lg:pb-16">
        <div>
          <p data-nf-copy className="font-typewriter text-[12px] font-bold tracking-[1.6px] text-terracotta-deep uppercase">
            Error 404 · Room not found
          </p>
          <h1 id="nf-title" data-nf-copy className="mt-4 text-[40px] leading-[46px] font-semibold tracking-[-1px] text-ink sm:text-[54px] sm:leading-[60px] lg:text-[58px] lg:leading-[64px]">
            This room is <span className="text-brand-red">out of office</span>.
          </h1>
          <p data-nf-copy className="mt-5 max-w-[460px] font-inter text-[17px] leading-[28px] text-stone sm:text-lg sm:leading-[30px]">
            The page you were looking for has moved, was never built, or took the lift to another floor. Let&rsquo;s get you back to somewhere useful.
          </p>
          <div data-nf-copy className="mt-9 flex flex-col gap-3.5 sm:flex-row">
            <ButtonLink href="/" title="Back to home" variant="gradient" className="max-sm:w-full sm:w-[170px]">
              Back to home
            </ButtonLink>
            <ButtonLink href="/contact-us" title="Contact us" variant="paper" className="max-sm:w-full sm:w-[170px]">
              Contact us
            </ButtonLink>
          </div>
          <div data-nf-copy className="relative mt-10 inline-block max-w-full">
            <div className="rotate-[-1.5deg] rounded-[4px] bg-[#fdf0b8] px-5 pt-5 pb-4 shadow-[0_10px_20px_rgb(61_41_20/0.14)]">
              <p className="font-typewriter text-[10.5px] font-bold tracking-[1.3px] text-stone uppercase">Note from the front desk</p>
              <p className="mt-1.5 font-instrument text-[19px] leading-[25px] font-bold text-marker-navy">If a link brought you here, tell us and we&rsquo;ll fix it.</p>
            </div>
            <Pin color="red" className="-top-[6px] left-[calc(50%-7px)]" />
          </div>
        </div>

        {/* the corridor, cut from card, in a taped frame */}
        <div className="relative mx-auto w-full max-w-[720px]">
          <div aria-hidden="true" className="absolute inset-0 translate-x-3.5 translate-y-4 rounded-[22px] bg-[#e2cfb2]" />
          <div className="relative overflow-hidden rounded-[22px] border-[10px] border-white bg-[#f4ead9] shadow-[0_18px_40px_rgb(61_41_20/0.2)]">
            <Corridor />
            <PaperGrain className="opacity-30" />
          </div>
          <Tape width={90} rotate={-3} className="-top-3 left-[calc(50%-45px)]" />
        </div>
      </Container>
    </section>
  );
}

/** The scene: 800 × 560 drawing units, cut-paper colours. */
function Corridor() {
  return (
    <svg viewBox="0 0 800 560" role="img" aria-label="A paper-craft office corridor: the lift display reads 404, and the door of room 404 has an Out of office sign swinging on it." className="block h-auto w-full">
      <defs>
        <filter id="nf-lift" x="-10%" y="-10%" width="120%" height="130%">
          <feDropShadow dx="0" dy="4" stdDeviation="3.5" floodColor="#5b4630" floodOpacity="0.28" />
        </filter>
        <linearGradient id="nf-light" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff3c9" stopOpacity="0.95" />
          <stop offset="1" stopColor="#fff3c9" stopOpacity="0" />
        </linearGradient>
        <clipPath id="nf-digits">
          <rect x="186" y="86" width="108" height="46" rx="4" />
        </clipPath>
      </defs>

      {/* wall, skirting, floor */}
      <g data-depth="0.4">
        <rect width="800" height="560" fill="#f4ead9" />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={i * 170 + 40} y="0" width="2" height="440" fill="#eadcc4" />
        ))}
        <rect y="420" width="800" height="20" fill="#e3d2b5" />
        <rect y="440" width="800" height="120" fill="#d8bf98" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <rect key={i} x={i * 120 - 20} y="440" width="2" height="120" fill="#c9ad84" transform={`skewX(${r2(-20 + i * 6)})`} />
        ))}
        <rect y="512" width="800" height="6" fill="#e8b64a" opacity="0.8" />
      </g>

      {/* the lift: doors and the floor display */}
      <g data-depth="0.7">
        <g data-nf-part filter="url(#nf-lift)">
          <rect x="140" y="150" width="200" height="270" rx="6" fill="#3f5b7f" />
          <rect x="154" y="164" width="84" height="256" fill="#c4bcae" />
          <rect x="242" y="164" width="84" height="256" fill="#b9b1a3" />
          <rect x="238" y="164" width="4" height="256" fill="#8e877b" />
          <rect x="346" y="260" width="22" height="48" rx="5" fill="#fbf6ec" />
          <circle cx="357" cy="276" r="5" fill="#c4bcae" />
          <circle cx="357" cy="293" r="5" fill="#d9483b" />
        </g>
        <g data-nf-part filter="url(#nf-lift)">
          <rect x="166" y="72" width="148" height="72" rx="8" fill="#2b2f38" />
          <rect x="186" y="86" width="108" height="46" rx="4" fill="#1d2027" />
          <g clipPath="url(#nf-digits)">
            {["4", "0", "4"].map((d, i) => (
              <g key={i} data-nf-digit>
                <text x={204 + i * 36} y="122" textAnchor="middle" fontFamily="var(--font-inter), sans-serif" fontSize="38" fontWeight="700" fill="#ffb347">
                  {d}
                </text>
              </g>
            ))}
          </g>
          <path data-nf-arrow d="M300 100 l8 10 h-16 Z" fill="#ffb347" />
          <text x="240" y="66" textAnchor="middle" fontFamily="var(--font-inter), sans-serif" fontSize="11" fontWeight="700" fill="#67625e" letterSpacing="2">
            FLOOR
          </text>
        </g>
      </g>

      {/* room 404: door, number plate, swinging sign */}
      <g data-depth="1">
        <g data-nf-part filter="url(#nf-lift)">
          <rect x="452" y="130" width="216" height="290" rx="6" fill="#c99c6b" />
          <rect x="466" y="144" width="188" height="276" rx="3" fill="#b5864f" />
          <rect x="482" y="164" width="156" height="104" rx="3" fill="#a97f52" />
          <rect x="482" y="286" width="156" height="114" rx="3" fill="#a97f52" />
          <circle cx="632" cy="300" r="8" fill="#e8b64a" />
          <rect x="520" y="102" width="80" height="24" rx="3" fill="#fbf6ec" />
          <text x="560" y="119" textAnchor="middle" fontFamily="var(--font-inter), sans-serif" fontSize="13" fontWeight="700" fill="#2b2f38" letterSpacing="1.5">
            ROOM 404
          </text>
        </g>
        <g data-nf-sign>
          <path d="M560 132 L520 176 M560 132 L600 176" stroke="#5b4630" strokeWidth="2" fill="none" />
          <circle cx="560" cy="132" r="4" fill="#d9483b" />
          <g filter="url(#nf-lift)">
            <rect x="500" y="174" width="120" height="64" rx="4" fill="#fbf6ec" />
            <rect x="506" y="180" width="108" height="52" rx="2" fill="none" stroke="#d9483b" strokeWidth="2" strokeDasharray="5 4" />
            <text x="560" y="203" textAnchor="middle" fontFamily="var(--font-inter), sans-serif" fontSize="14" fontWeight="700" fill="#d9483b" letterSpacing="1.2">
              OUT OF
            </text>
            <text x="560" y="222" textAnchor="middle" fontFamily="var(--font-inter), sans-serif" fontSize="14" fontWeight="700" fill="#d9483b" letterSpacing="1.2">
              OFFICE
            </text>
          </g>
        </g>
      </g>

      {/* the ceiling lamp and its light */}
      <g data-depth="0.5">
        <rect x="399" y="0" width="2" height="42" fill="#2b2f38" />
        <path d="M368 62 L384 40 H416 L432 62 Z" fill="#2b2f38" />
        <g data-nf-lamp>
          <polygon points="372,62 428,62 560,420 240,420" fill="url(#nf-light)" opacity="0.7" />
          <rect x="376" y="60" width="48" height="5" rx="2.5" fill="#fff4cf" />
        </g>
      </g>

      {/* the bin, a missed draft, a pot plant */}
      <g data-depth="1.3">
        <g data-nf-part filter="url(#nf-lift)">
          <path d="M700 400 L708 470 H756 L764 400 Z" fill="#3f5b7f" />
          <rect x="696" y="394" width="72" height="10" rx="3" fill="#314a69" />
          <path d="M718 412 v48 M732 412 v48 M746 412 v48" stroke="#314a69" strokeWidth="3" />
        </g>
        <g data-nf-ball>
          <g filter="url(#nf-lift)">
            <circle cx="676" cy="478" r="15" fill="#fbf6ec" />
            <path d="M664 474 l9 -6 l7 9 l8 -4 M668 486 l10 -3 l6 6" stroke="#d8cbb5" strokeWidth="1.6" fill="none" />
          </g>
        </g>
        <g data-nf-part filter="url(#nf-lift)">
          <path d="M60 410 L66 470 H104 L110 410 Z" fill="#c2603e" />
          <ellipse cx="72" cy="380" rx="14" ry="34" fill="#9fb59a" transform="rotate(-22 72 380)" />
          <ellipse cx="98" cy="374" rx="13" ry="36" fill="#86a081" transform="rotate(18 98 374)" />
          <ellipse cx="85" cy="364" rx="12" ry="40" fill="#9fb59a" />
        </g>
      </g>

      {/* a paper plane drifting through */}
      <g data-nf-plane style={{ opacity: 0 }}>
        <g transform="translate(0 210)" filter="url(#nf-lift)">
          <path d="M0 14 L46 0 L20 22 Z" fill="#fbf6ec" />
          <path d="M20 22 L46 0 L26 28 Z" fill="#e6dccb" />
        </g>
      </g>
    </svg>
  );
}
