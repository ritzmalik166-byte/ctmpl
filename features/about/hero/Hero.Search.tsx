"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { cn } from "@/lib/utils/cn";
import { Pin, Tape } from "../components/Paper";
import ScaledStage from "../components/ScaledStage";
import { QUERY, facts, google, linkedin, platforms, youtube, type PlatformKey } from "./hero.data";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type Variant = "desk" | "phone";

/** How long each platform stays on screen before the next one (s). */
const HOLD = 6.4;

/**
 * "Look us up": a cut-paper screen where someone searches for Creative Thinks
 * Media on Google, then LinkedIn, then YouTube. Each platform types its query
 * or address, the results deal in, and a paper cursor clicks the key thing
 * (the top result, Follow, Subscribe). Paper notes with key facts float
 * around it. No people in the picture.
 *
 * `desk`: a monitor on a desk (tablets and up). `phone`: a phone with the same
 * three platforms in their mobile layouts (phones). Each runs only while it is
 * the one on screen.
 *
 * The tabs are real tabs: click one (or use the arrow keys) to switch; the
 * tour carries on from there. The loop pauses off screen and in a hidden tab.
 * Reduced motion: the Google results sit still, the tabs still switch.
 */
export function SearchDevice({ variant }: { variant: Variant }) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const go = useRef<((i: number) => void) | null>(null);
  const phone = variant === "phone";
  const uid = `ah-${variant}`;

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const size = phone ? "(max-width: 639.98px)" : "(min-width: 640px)";
      const mm = gsap.matchMedia();

      const parts = (root: HTMLElement) => {
        const q = gsap.utils.selector(root);
        return {
          panels: q("[data-panel]") as HTMLElement[],
          url: q("[data-url]")[0] as HTMLElement | undefined,
          cursor: q("[data-cursor]")[0] as HTMLElement | undefined,
          content: q("[data-content]")[0] as HTMLElement | undefined,
        };
      };

      /* ---------------- reduced motion: still pictures, working tabs ---------------- */
      mm.add(`${size} and (prefers-reduced-motion: reduce)`, () => {
        const { panels } = parts(root);
        go.current = (i) => {
          setActive(i);
          panels.forEach((p, j) => gsap.set(p, { autoAlpha: j === i ? 1 : 0 }));
        };
        return () => (go.current = null);
      });

      /* ---------------- motion ---------------- */
      mm.add(`${size} and (prefers-reduced-motion: no-preference)`, (self) => {
        const { panels, url, cursor, content } = parts(root);
        const q = gsap.utils.selector(root);
        const pieces = q("[data-piece]");
        const cards = q("[data-card]");
        const screen = q("[data-device]")[0];

        let current = 0;
        let started = false;
        let onScreen = true;
        let switchTl: gsap.core.Timeline | null = null;
        let next: gsap.core.Tween | null = null;
        const loops: gsap.core.Animation[] = [];

        if (pieces.length) gsap.set(pieces, { autoAlpha: 0, y: 34 });
        if (screen) gsap.set(screen, { autoAlpha: 0, y: 46, scale: 0.94, transformOrigin: "50% 100%" });
        gsap.set(cards, { autoAlpha: 0, scale: 0.5, rotation: (i: number) => (i % 2 ? 14 : -14) });
        if (cursor) gsap.set(cursor, { autoAlpha: 0, x: phone ? 200 : 470, y: phone ? 380 : 250 });

        const typeInto = (tl: gsap.core.Timeline, el: Element | undefined, text: string, at: number, duration: number) => {
          if (!el) return;
          const s = { n: 0 };
          tl.fromTo(s, { n: 0 }, { n: text.length, duration, ease: "none", onUpdate: () => void (el.textContent = text.slice(0, Math.round(s.n))) }, at);
        };

        /** Where an element sits inside the screen's content, in unscaled px. */
        const spot = (target: Element) => {
          if (!content) return { x: 0, y: 0 };
          const c = content.getBoundingClientRect();
          const t = target.getBoundingClientRect();
          const k = c.width / content.offsetWidth || 1;
          return { x: (t.left - c.left + t.width * 0.55) / k, y: (t.top - c.top + t.height * 0.6) / k };
        };

        const schedule = (delay: number) => {
          next?.kill();
          next = gsap.delayedCall(delay, () => show((current + 1) % platforms.length));
          if (!onScreen || document.hidden) next.pause();
        };

        const show = (i: number, first = false) => {
          const prev = panels[current];
          const incoming = panels[i];
          if (!incoming) return;
          switchTl?.progress(1).kill();
          setActive(i);
          const changing = i !== current;
          current = i;

          const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
          switchTl = tl;
          if (changing && prev) tl.to(prev, { autoAlpha: 0, x: -26, duration: 0.3, ease: "power2.in" }, 0);
          tl.set(incoming, { autoAlpha: 1, x: 0 }, changing ? 0.28 : 0);
          tl.from(incoming.querySelectorAll("[data-in]"), { autoAlpha: 0, y: 16, duration: 0.5, stagger: 0.055 }, changing ? 0.3 : 0.05);
          typeInto(tl, url, platforms[i].url, 0, 0.55);
          typeInto(tl, incoming.querySelector("[data-query]") ?? undefined, QUERY, 0.45, 1);
          incoming.querySelectorAll("[data-target]").forEach((t) => t.removeAttribute("data-done"));
          incoming.querySelectorAll<HTMLElement>("[data-progress]").forEach((bar) => tl.fromTo(bar, { scaleX: 0 }, { scaleX: 0.92, duration: HOLD, ease: "none", immediateRender: true }, 0.4));

          const target = incoming.querySelector<HTMLElement>("[data-target]");
          if (cursor && target) {
            tl.to(cursor, { autoAlpha: 1, duration: 0.2 }, 1.2);
            tl.add(() => {
              const p = spot(target);
              gsap.to(cursor, { x: p.x, y: p.y, duration: 0.85, ease: "power2.inOut" });
            }, 1.3);
            tl.to(cursor, { scale: 0.78, duration: 0.09, yoyo: true, repeat: 1, transformOrigin: "20% 10%" }, 2.25);
            tl.add(() => target.setAttribute("data-done", ""), 2.3);
            tl.fromTo(target, { scale: 1 }, { scale: 0.94, duration: 0.09, yoyo: true, repeat: 1 }, 2.25);
            tl.to(cursor, { x: "+=60", y: "+=46", duration: 0.9, ease: "power2.inOut" }, 2.7);
          }
          schedule(first ? HOLD + 0.6 : HOLD);
        };

        go.current = (i) => self.add(() => (started ? (show(i), schedule(HOLD + 2.5)) : undefined));

        const stopIntro = afterIntro(() =>
          self.add(() => {
            const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
            if (screen) tl.to(screen, { autoAlpha: 1, y: 0, scale: 1, duration: 0.9, ease: "back.out(1.4)" }, 0);
            if (pieces.length) tl.to(pieces, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.08 }, 0.15);
            tl.to(cards, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.7, stagger: 0.12, ease: "back.out(2)" }, 0.55);
            tl.add(() => {
              started = true;
              show(0, true);
              cards.forEach((card, i) => loops.push(gsap.to(card, { y: -7, duration: 2.3 + i * 0.35, ease: "sine.inOut", yoyo: true, repeat: -1 })));
            }, 0.5);
          }),
        );

        // the layers lean with the mouse (fine pointers only)
        let onMove: ((e: PointerEvent) => void) | null = null;
        if (window.matchMedia("(pointer: fine)").matches) {
          const layers = q("[data-depth]").map((el) => ({ d: Number(el.dataset.depth), x: gsap.quickTo(el, "x", { duration: 0.9, ease: "power3.out" }), y: gsap.quickTo(el, "y", { duration: 0.9, ease: "power3.out" }) }));
          onMove = (e) => {
            const nx = e.clientX / window.innerWidth - 0.5;
            const ny = e.clientY / window.innerHeight - 0.5;
            layers.forEach((l) => (l.x(nx * l.d * 16), l.y(ny * l.d * 10)));
          };
          window.addEventListener("pointermove", onMove, { passive: true });
        }

        // scrolling the hero away: the notes drift up faster than the screen
        q("[data-scroll]").forEach((el) =>
          gsap.to(el, { y: -Number(el.dataset.scroll), ease: "none", scrollTrigger: { trigger: root, start: "top 30%", end: "bottom top", scrub: 0.6 } }),
        );

        const pauseAll = (pause: boolean) => {
          [next, ...loops].forEach((a) => a && (pause ? a.pause() : a.resume()));
        };
        ScrollTrigger.create({ trigger: root, start: "top bottom", end: "bottom top", onToggle: (st) => ((onScreen = st.isActive), pauseAll(!onScreen || document.hidden)) });
        const onVis = () => pauseAll(document.hidden || !onScreen);
        document.addEventListener("visibilitychange", onVis);

        return () => {
          stopIntro();
          next?.kill();
          loops.forEach((l) => l.kill());
          if (onMove) window.removeEventListener("pointermove", onMove);
          document.removeEventListener("visibilitychange", onVis);
          go.current = null;
        };
      });
    },
    { scope: ref },
  );

  const choose = (i: number) => (go.current ? go.current(i) : setActive(i));
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const i = (active + (e.key === "ArrowRight" ? 1 : platforms.length - 1)) % platforms.length;
    choose(i);
    ref.current?.querySelector<HTMLButtonElement>(`#${uid}-tab-${i}`)?.focus();
  };

  const tabs = (
    <div role="tablist" aria-label="Search Creative Thinks Media on" onKeyDown={onKey} className={cn("flex items-end", phone ? "gap-1 px-2" : "gap-1.5 pl-[74px]")}>
      {platforms.map((p, i) => (
        <button
          key={p.key}
          id={`${uid}-tab-${i}`}
          type="button"
          role="tab"
          aria-selected={active === i}
          aria-controls={`${uid}-panel-${i}`}
          tabIndex={active === i ? 0 : -1}
          onClick={() => choose(i)}
          className={cn(
            "group/tab relative flex cursor-pointer items-center gap-1.5 rounded-t-[8px] font-inter font-semibold text-[#5b5248] outline-none transition-colors duration-300 hover:bg-white/60 focus-visible:ring-2 focus-visible:ring-brand-red aria-selected:bg-white aria-selected:text-ink-warm",
            phone ? "h-[30px] flex-1 justify-center px-1 text-[11px]" : "h-[30px] w-[132px] px-3 text-[12px]",
          )}
        >
          <Favicon k={p.key} />
          {p.label}
          <span aria-hidden="true" className="absolute inset-x-2 bottom-0 h-[2.5px] origin-left scale-x-0 rounded-full bg-brand-red transition-transform duration-500 ease-[cubic-bezier(.65,0,.35,1)] group-aria-selected/tab:scale-x-100" />
        </button>
      ))}
    </div>
  );

  const browser = (
    <div className="flex h-full flex-col overflow-hidden bg-white">
      {phone && (
        <div className="flex h-[26px] shrink-0 items-center justify-between bg-[#efe6d6] px-5 font-inter text-[10.5px] font-bold text-ink-warm">
          <span>10:08</span>
          <span aria-hidden="true" className="h-[14px] w-[70px] rounded-full bg-[#2e4766]" />
          <span className="flex gap-0.5" aria-hidden="true">
            {[5, 7, 9, 11].map((h) => (
              <span key={h} className="w-[3px] rounded-[1px] bg-ink-warm" style={{ height: h }} />
            ))}
          </span>
        </div>
      )}
      <div className={cn("relative shrink-0 bg-[#efe6d6]", phone ? "pt-1" : "pt-1.5")}>
        {!phone && (
          <span aria-hidden="true" className="absolute top-[13px] left-3.5 flex gap-1.5">
            {["#d9483b", "#e8b64a", "#9fb59a"].map((c) => (
              <span key={c} className="size-2.5 rounded-full" style={{ background: c }} />
            ))}
          </span>
        )}
        {tabs}
      </div>
      <div className={cn("flex shrink-0 items-center gap-2 border-b border-[#eee4d4] bg-white", phone ? "h-[30px] px-3" : "h-[30px] px-4")}>
        {!phone && (
          <span aria-hidden="true" className="flex gap-2 text-[#b3a794]">
            <Arrow dir="left" />
            <Arrow dir="right" />
          </span>
        )}
        <div className="flex h-[21px] min-w-0 flex-1 items-center gap-1.5 rounded-full bg-[#f4ede2] px-3 font-inter text-[10.5px] text-[#6d655c]">
          <svg viewBox="0 0 12 12" width="9" height="9" aria-hidden="true">
            <rect x="2" y="5.5" width="8" height="5.5" rx="1.2" fill="#8f8478" />
            <path d="M4 5.5V4a2 2 0 0 1 4 0v1.5" stroke="#8f8478" strokeWidth="1.4" fill="none" />
          </svg>
          <span data-url className="truncate">
            {platforms[0].url}
          </span>
        </div>
      </div>
      <div data-content className="relative min-h-0 flex-1 overflow-hidden">
        {platforms.map((p, i) => (
          <div
            key={p.key}
            id={`${uid}-panel-${i}`}
            role="tabpanel"
            aria-labelledby={`${uid}-tab-${i}`}
            data-panel={p.key}
            className="absolute inset-0"
            style={i === 0 ? undefined : { opacity: 0, visibility: "hidden" }}
          >
            {p.key === "google" ? <GooglePanel phone={phone} /> : p.key === "linkedin" ? <LinkedInPanel phone={phone} /> : <YouTubePanel phone={phone} />}
          </div>
        ))}
        <span data-cursor aria-hidden="true" className="pointer-events-none absolute top-0 left-0 z-20 opacity-0 drop-shadow-[0_3px_3px_rgb(0_0_0/0.3)]">
          <svg viewBox="0 0 20 24" width="18" height="22">
            <path d="M2 2 L2 19 L7 14.5 L10.5 22 L13.5 20.6 L10 13.2 L16.5 13 Z" fill="#fffdf7" stroke="#2a231d" strokeWidth="1.6" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
    </div>
  );

  return (
    <div ref={ref} role="group" aria-label="Creative Thinks Media on Google, LinkedIn and YouTube" className="relative">
      {phone ? (
        <ScaledStage width={360} height={640}>
          <Desk phone />
          <div data-scroll="20" className="absolute top-[26px] left-[34px] h-[570px] w-[292px]">
            <div data-depth="0.5" className="size-full">
              <div data-device className="relative size-full rounded-[42px] bg-[#2e4766] p-2.5 shadow-[0_22px_40px_rgb(46_71_102/0.35)]">
                <div className="size-full overflow-hidden rounded-[33px]">{browser}</div>
              </div>
            </div>
          </div>
          <FactCards phone />
        </ScaledStage>
      ) : (
        <ScaledStage width={660} height={520}>
          <div data-scroll="24" className="absolute top-[30px] left-[30px] h-[432px] w-[600px]">
            <div data-depth="0.5" className="size-full">
              <div data-device className="relative size-full">
                {/* the stand */}
                <span aria-hidden="true" className="absolute top-[386px] left-[270px] h-[34px] w-[60px] bg-[#314a69] [clip-path:polygon(18%_0,82%_0,100%_100%,0_100%)]" />
                <span aria-hidden="true" className="absolute top-[416px] left-[196px] h-[14px] w-[208px] rounded-full bg-[#3f5b7f] shadow-[0_8px_14px_rgb(46_71_102/0.35)]" />
                {/* the monitor */}
                <div className="absolute inset-x-0 top-0 h-[390px] rounded-[22px] bg-[#2e4766] p-3 shadow-[0_24px_44px_rgb(46_71_102/0.32)]">
                  <div className="size-full overflow-hidden rounded-[12px]">{browser}</div>
                  <span aria-hidden="true" className="absolute bottom-[3px] left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-[#7d97bf]" />
                </div>
              </div>
            </div>
          </div>
          <Desk />
          <FactCards />
        </ScaledStage>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ the desk and the notes */

/** The desk props around the screen: a kraft desk edge, a mug, a plant, a pencil cup. */
function Desk({ phone = false }: { phone?: boolean }) {
  if (phone) {
    return (
      <div aria-hidden="true">
        <span className="absolute top-[592px] left-[20px] h-[14px] w-[320px] rounded-full bg-[#5b4630]/15 blur-[6px]" />
      </div>
    );
  }
  return (
    <div aria-hidden="true">
      <span className="absolute top-[456px] left-[40px] -z-[1] h-[16px] w-[580px] rounded-full bg-[#5b4630]/15 blur-[8px]" />
      {/* plant */}
      <div data-piece data-depth="0.9" className="absolute top-[446px] left-[130px] z-[1]">
        <span className="absolute top-[-58px] left-[2px] h-[70px] w-[22px] origin-bottom -rotate-[22deg] rounded-[50%] bg-[#9fb59a]" />
        <span className="absolute top-[-66px] left-[16px] h-[78px] w-[22px] rounded-[50%] bg-[#86a081]" />
        <span className="absolute top-[-56px] left-[30px] h-[66px] w-[20px] origin-bottom rotate-[24deg] rounded-[50%] bg-[#9fb59a]" />
        <span className="absolute top-0 left-0 block h-[52px] w-[52px] bg-[#c2603e] [clip-path:polygon(0_0,100%_0,86%_100%,14%_100%)]" />
        <span className="absolute top-0 left-[-3px] block h-[8px] w-[58px] rounded-[2px] bg-[#a94f30]" />
      </div>
      {/* mug */}
      <div data-piece data-depth="0.9" className="absolute top-[428px] left-[450px] z-[1]">
        <span className="absolute top-[-26px] left-[8px] h-[22px] w-[3px] rounded-full bg-white/70 motion-safe:animate-pulse" />
        <span className="absolute top-[-30px] left-[18px] h-[26px] w-[3px] rounded-full bg-white/60 motion-safe:animate-pulse" />
        <span className="block h-[46px] w-[40px] rounded-b-[10px] bg-[#fbf6ec] shadow-[0_4px_8px_rgb(61_41_20/0.2)]" />
        <span className="absolute top-[9px] left-[36px] h-[22px] w-[16px] rounded-r-[10px] border-[4px] border-l-0 border-[#fbf6ec]" />
        <span className="absolute top-[16px] left-[9px] font-typewriter text-[9px] font-bold text-brand-red">CTM</span>
      </div>
    </div>
  );
}

/** The paper notes with key facts, floating around the screen. */
function FactCards({ phone = false }: { phone?: boolean }) {
  const places = phone
    ? [
        { left: 0, top: 6, rot: -6, w: 118, depth: 1.2, scroll: 60 },
        { left: 252, top: 4, rot: 6, w: 108, depth: 1.5, scroll: 80 },
        { left: 2, top: 572, rot: 4, w: 112, depth: 1.3, scroll: 40 },
        { left: 246, top: 576, rot: -4, w: 112, depth: 1.6, scroll: 50 },
      ]
    : [
        { left: 0, top: 0, rot: -5, w: 138, depth: 1.2, scroll: 70 },
        { left: 540, top: 84, rot: 5, w: 120, depth: 1.6, scroll: 110 },
        { left: 6, top: 404, rot: 4, w: 124, depth: 1.4, scroll: 50 },
        { left: 520, top: 430, rot: -4, w: 132, depth: 1.7, scroll: 60 },
      ];
  const paper = ["bg-[#fdf0b8]", "bg-index-card", "bg-[#f6d9cf]", "bg-[#dbe7d4]"];
  return (
    <>
      {facts.map((f, i) => {
        const p = places[i];
        return (
          <div key={f.key} data-scroll={p.scroll} className="absolute z-10" style={{ left: p.left, top: p.top, width: p.w }}>
            <div data-depth={p.depth}>
              <div data-card>
                <div className={cn("relative rounded-[4px] px-3 pt-3 pb-2.5 shadow-[0_10px_18px_rgb(61_41_20/0.2)]", paper[i])} style={{ rotate: `${p.rot}deg` }}>
                  <p className={cn("font-instrument leading-none font-bold tracking-[-0.4px] text-ink-warm", phone ? "text-[18px]" : "text-[21px]")}>{f.big}</p>
                  <p className="mt-1 font-typewriter text-[10px] font-bold tracking-[1px] text-stone uppercase">{f.small}</p>
                  {i % 2 ? <Pin color={i === 1 ? "red" : "navy"} className="-top-[7px] left-[calc(50%-7px)]" /> : <Tape width={52} rotate={i === 0 ? 4 : -5} className="-top-2.5 left-[calc(50%-26px)]" />}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
}

/* ------------------------------------------------------------------ the three platforms */

function Favicon({ k }: { k: PlatformKey }) {
  if (k === "google") return <span aria-hidden="true" className="size-[11px] shrink-0 rounded-full bg-[conic-gradient(#4285f4_0_25%,#34a853_0_50%,#fbbc05_0_75%,#ea4335_0)]" />;
  if (k === "linkedin")
    return (
      <span aria-hidden="true" className="flex size-[12px] shrink-0 items-center justify-center rounded-[2.5px] bg-[#0a66c2] font-inter text-[8px] leading-none font-bold text-white">
        in
      </span>
    );
  return (
    <span aria-hidden="true" className="flex h-[10px] w-[14px] shrink-0 items-center justify-center rounded-[3px] bg-[#e62117]">
      <span className="ml-px size-0 border-y-[2.5px] border-l-[4px] border-y-transparent border-l-white" />
    </span>
  );
}

function Arrow({ dir }: { dir: "left" | "right" }) {
  return (
    <svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true">
      <path d={dir === "left" ? "M7.5 2.5 4 6l3.5 3.5" : "M4.5 2.5 8 6 4.5 9.5"} stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** A search pill with the query typed in. */
function SearchBox({ className, children }: { className?: string; children?: ReactNode }) {
  return (
    <div data-in className={cn("flex h-[30px] min-w-0 items-center gap-2 rounded-full border border-[#e2d9cb] bg-white px-3.5 shadow-[0_2px_6px_rgb(61_41_20/0.08)]", className)}>
      {children}
      <span className="min-w-0 flex-1 truncate font-inter text-[12.5px] text-[#202124]">
        <span data-query>{QUERY}</span>
        <span aria-hidden="true" className="ml-px inline-block h-[13px] w-px translate-y-[2px] bg-[#202124] motion-safe:animate-pulse" />
      </span>
      <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true">
        <circle cx="7" cy="7" r="4.6" stroke="#4285f4" strokeWidth="1.8" fill="none" />
        <path d="m10.5 10.5 3.5 3.5" stroke="#4285f4" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    </div>
  );
}

/** The paper "CTM" tile used as the logo on each platform. */
function CtmTile({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn("grid grid-cols-2 gap-[2px] rounded-[6px] bg-white p-[3px]", className)}>
      {["#3f5b7f", "#d9483b", "#e8b64a", "#5f8a5a"].map((c) => (
        <span key={c} className="rounded-[2px]" style={{ background: c }} />
      ))}
    </span>
  );
}

function GooglePanel({ phone }: { phone: boolean }) {
  const { panel } = google;
  return (
    <div className={cn("h-full bg-white", phone ? "px-3 pt-3" : "px-5 pt-3.5")}>
      <div className="flex items-center gap-2.5">
        <span data-in aria-hidden="true" className="size-[22px] shrink-0 rounded-full bg-[conic-gradient(#4285f4_0_25%,#34a853_0_50%,#fbbc05_0_75%,#ea4335_0)] p-[5px]">
          <span className="block size-full rounded-full bg-white" />
        </span>
        <SearchBox className="flex-1" />
      </div>
      <div data-in className="mt-2 flex gap-3.5 border-b border-[#ece6dc] pb-1.5 font-inter text-[10.5px] text-[#70757a]">
        {["All", "Images", "Videos", "News", "Maps"].slice(0, phone ? 4 : 5).map((t, i) => (
          <span key={t} className={i === 0 ? "relative font-semibold text-[#1a73e8] after:absolute after:inset-x-0 after:-bottom-[7px] after:h-[2.5px] after:rounded-t after:bg-[#1a73e8]" : ""}>
            {t}
          </span>
        ))}
      </div>

      <div className={cn("mt-3", phone ? "space-y-3" : "grid grid-cols-[minmax(0,1fr)_190px] gap-4")}>
        <div className="min-w-0">
          <div data-in>
            <p className="flex items-center gap-1.5 font-inter text-[10px] text-[#202124]">
              <span aria-hidden="true" className="flex size-4 items-center justify-center rounded-full bg-[#fbe9e4]">
                <CtmTile className="size-3 p-px" />
              </span>
              <span className="leading-tight">
                Creative Thinks Media
                <span className="block text-[9px] text-[#4d5156]">https://{google.site}</span>
              </span>
            </p>
            <p
              data-target
              className="mt-1 inline font-inter text-[14px] leading-[18px] font-medium text-[#1a0dab] decoration-[1.5px] underline-offset-2 transition-colors data-done:text-[#681da8] data-done:underline"
            >
              {google.title}
            </p>
            <p className={cn("mt-1 font-inter text-[10.5px] leading-[15px] text-[#4d5156]", phone ? "line-clamp-3" : "line-clamp-2")}>{google.snippet}</p>
          </div>
          <div data-in className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 border-l-2 border-[#ece6dc] pl-2.5">
            {google.sitelinks.map((s) => (
              <span key={s} className="font-inter text-[11px] font-medium text-[#1a0dab]">
                {s}
              </span>
            ))}
          </div>
          {!phone && (
            <div data-in className="mt-3">
              <p className="font-inter text-[9.5px] text-[#4d5156]">{google.second.url}</p>
              <p className="font-inter text-[12.5px] leading-4 font-medium text-[#1a0dab]">{google.second.title}</p>
            </div>
          )}
        </div>

        {/* the knowledge panel */}
        <div data-in className="overflow-hidden rounded-[10px] border border-[#e6ddcf] bg-white shadow-[0_4px_12px_rgb(61_41_20/0.08)]">
          <div className={cn("relative overflow-hidden bg-[linear-gradient(135deg,#3f5b7f,#2e4766)]", phone ? "h-[44px]" : "h-[52px]")}>
            <span aria-hidden="true" className="absolute right-3 bottom-0 flex items-end gap-1">
              {[22, 34, 28, 40, 18].map((h, i) => (
                <span key={i} className="w-[12px] rounded-t-[2px] bg-[#fbf6ec]/85" style={{ height: h * (phone ? 0.8 : 1) }} />
              ))}
            </span>
            <span aria-hidden="true" className="absolute top-2 left-2.5 size-5 rounded-full bg-[#e8b64a]" />
          </div>
          <div className="px-2.5 pt-2 pb-2.5">
            <p className="flex items-center gap-1.5 font-inter text-[13px] leading-4 font-bold text-[#202124]">
              {panel.name}
            </p>
            <p className="mt-0.5 font-inter text-[9.5px] text-[#70757a]">{panel.kind}</p>
            <dl className="mt-1.5 space-y-1 font-inter text-[9.5px] leading-[13px] text-[#3c4043]">
              {panel.rows.slice(0, phone ? 2 : 3).map(([k, v]) => (
                <div key={k}>
                  <dt className="inline font-semibold text-[#202124]">{k}: </dt>
                  <dd className="inline">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-2 grid grid-cols-3 gap-1">
              {panel.stats.map(([n, l]) => (
                <span key={l} className="rounded-[5px] bg-[#f6efe4] py-1 text-center">
                  <span className="block font-inter text-[11px] leading-3 font-bold text-brand-red">{n}</span>
                  <span className="block font-inter text-[8px] text-[#70757a]">{l}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function LinkedInPanel({ phone }: { phone: boolean }) {
  return (
    <div className={cn("h-full bg-[#f3f0ea]", phone ? "p-2.5" : "p-3")}>
      <div data-in className="overflow-hidden rounded-[10px] bg-white shadow-[0_2px_6px_rgb(61_41_20/0.08)]">
        <div className={cn("relative overflow-hidden bg-[linear-gradient(110deg,#2e4766,#3f5b7f_55%,#c2603e)]", phone ? "h-[58px]" : "h-[62px]")}>
          <span aria-hidden="true" className="absolute -right-4 -bottom-8 size-24 rounded-full bg-[#e8b64a]/80" />
          <span aria-hidden="true" className="absolute right-20 -bottom-6 size-14 rounded-full bg-[#fbf6ec]/25" />
          <span className="absolute top-2.5 left-[92px] font-typewriter text-[9px] font-bold tracking-[1.4px] whitespace-nowrap text-white/80 uppercase">{phone ? "Best or nothing" : "Best or nothing · since 2008"}</span>
        </div>
        <div className="relative px-4 pb-0">
          <CtmTile className="absolute -top-8 left-4 size-[60px] gap-[3px] p-[5px] shadow-[0_4px_10px_rgb(0_0_0/0.18)] ring-2 ring-white" />
          <div className={cn(phone ? "pt-8" : "flex items-end justify-between gap-3 pt-8")}>
            <div className="min-w-0">
              <p className="font-inter text-[16px] leading-5 font-bold text-[#191919]">{linkedin.name}</p>
              <p className="font-inter text-[10.5px] leading-[15px] text-[#404040]">{linkedin.line}</p>
              <p className="font-inter text-[9.5px] text-[#737373]">{linkedin.handle}</p>
            </div>
            <div className={cn("flex shrink-0 gap-1.5", phone && "mt-2")}>
              <span
                data-target
                className="group/f relative flex h-[26px] items-center rounded-full bg-[#0a66c2] px-3.5 font-inter text-[11px] font-bold text-white transition-colors duration-300 data-done:bg-white data-done:text-[#0a66c2] data-done:ring-1 data-done:ring-[#0a66c2]"
              >
                <span className="group-data-done/f:hidden">+ Follow</span>
                <span className="hidden group-data-done/f:inline">✓ Following</span>
              </span>
              <span className="flex h-[26px] items-center rounded-full px-3 font-inter text-[11px] font-bold text-[#0a66c2] ring-1 ring-[#0a66c2]">Visit website ↗</span>
            </div>
          </div>
          <div className="mt-2.5 flex gap-4 border-t border-[#ece6dc] font-inter text-[10.5px] font-semibold text-[#5e5e5e]">
            {linkedin.tabs.map((t) => (
              <span key={t} className={cn("py-1.5", t === "About" && "border-b-2 border-[#057642] text-[#057642]")}>
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div data-in className="mt-2.5 rounded-[10px] bg-white px-4 py-2.5 shadow-[0_2px_6px_rgb(61_41_20/0.08)]">
        <p className="font-inter text-[11.5px] font-bold text-[#191919]">About</p>
        <p className={cn("mt-1 font-inter text-[10px] leading-[14.5px] text-[#404040]", phone ? "" : "line-clamp-2")}>{linkedin.about}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {linkedin.chips.map((c) => (
            <span key={c} className="rounded-full bg-[#eef3f8] px-2 py-0.5 font-inter text-[9.5px] font-semibold text-[#0a66c2]">
              {c}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function YouTubePanel({ phone }: { phone: boolean }) {
  const player = (
    <div data-in className="relative aspect-video overflow-hidden rounded-[8px] bg-[#efcda9]">
      {/* the film's poster: a paper skyline and the agency's name */}
      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 flex h-[46%] items-end gap-[3%] px-[5%]">
        {[50, 78, 62, 92, 56, 70, 44].map((h, i) => (
          <span key={i} className="flex-1 rounded-t-[3px]" style={{ height: `${h}%`, background: i % 2 ? "#3f5b7f" : "#2e4766" }} />
        ))}
      </span>
      <span aria-hidden="true" className="absolute top-[12%] right-[12%] aspect-square h-[24%] rounded-full bg-[#e8b64a]" />
      <span className="absolute top-[14%] left-[6%] font-instrument text-[19px] leading-5 font-bold text-ink-warm">
        Creative Thinks
        <br />
        <span className="text-brand-red">Media</span>
      </span>
      <span aria-hidden="true" className="absolute top-1/2 left-1/2 flex h-[34px] w-[48px] -translate-1/2 items-center justify-center rounded-[10px] bg-[#e62117] shadow-[0_4px_10px_rgb(0_0_0/0.25)]">
        <span className="ml-1 size-0 border-y-[8px] border-l-[13px] border-y-transparent border-l-white" />
      </span>
      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[3px] bg-white/35">
        <span data-progress className="block h-full w-full origin-left scale-x-[0.3] bg-[#e62117]" />
      </span>
    </div>
  );
  const channel = (
    <div data-in className="mt-1.5 flex items-center gap-2">
      <CtmTile className="size-[26px] shrink-0 rounded-full p-[4px]" />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-inter text-[10.5px] leading-[13px] font-bold text-[#0f0f0f]">{youtube.channel}</span>
        <span className="block font-inter text-[9px] text-[#606060]">Creative Thinks Media · Noida</span>
      </span>
      <span
        data-target
        className="group/s flex h-[24px] shrink-0 items-center rounded-full bg-[#0f0f0f] px-3 font-inter text-[10.5px] font-bold text-white transition-colors duration-300 data-done:bg-[#f2f2f2] data-done:text-[#0f0f0f]"
      >
        <span className="group-data-done/s:hidden">Subscribe</span>
        <span className="hidden group-data-done/s:inline">Subscribed</span>
      </span>
    </div>
  );
  const upNext = (count: number) => (
    <div className="space-y-2">
      <p data-in className="font-inter text-[10px] font-bold text-[#0f0f0f]">
        Up next
      </p>
      {youtube.next.slice(0, count).map((v) => (
        <div key={v.tag} data-in className="flex gap-2">
          <span className="relative flex h-[38px] w-[66px] shrink-0 items-end overflow-hidden rounded-[5px] p-1" style={{ background: v.tint }}>
            <span className="rounded-[2px] bg-black/55 px-1 font-inter text-[8px] leading-[11px] font-semibold text-white">{v.tag}</span>
          </span>
          <span className="line-clamp-2 font-inter text-[9.5px] leading-[12.5px] font-semibold text-[#0f0f0f]">{v.title}</span>
        </div>
      ))}
    </div>
  );

  return (
    <div className={cn("h-full bg-white", phone ? "px-3 pt-2.5" : "px-4 pt-3")}>
      <div className="flex items-center gap-2.5">
        <span data-in aria-hidden="true" className="flex h-[18px] w-[26px] shrink-0 items-center justify-center rounded-[5px] bg-[#e62117]">
          <span className="ml-0.5 size-0 border-y-[4.5px] border-l-[7px] border-y-transparent border-l-white" />
        </span>
        <SearchBox className={phone ? "flex-1" : "w-[330px]"} />
        {!phone && <CtmTile className="ml-auto size-[24px] rounded-full p-[4px]" />}
      </div>
      {phone ? (
        <div className="mt-2.5">
          {player}
          <p data-in className="mt-2 font-inter text-[12.5px] leading-4 font-bold text-[#0f0f0f]">
            {youtube.title}
          </p>
          {channel}
          <div className="mt-3">{upNext(3)}</div>
        </div>
      ) : (
        <div className="mt-2.5 grid grid-cols-[318px_minmax(0,1fr)] gap-3.5">
          <div>
            {player}
            <p data-in className="mt-1.5 truncate font-inter text-[12.5px] leading-4 font-bold text-[#0f0f0f]">
              {youtube.title}
            </p>
            {channel}
          </div>
          {upNext(4)}
        </div>
      )}
    </div>
  );
}
