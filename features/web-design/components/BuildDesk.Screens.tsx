import Image from "next/image";
import { HANDWRITING } from "@/components/website/shared/handwriting";
import { cn } from "@/lib/utils/cn";
import robot from "@/public/images/website/home/kind-words/robot.png";
import { buildDesk, type BuildScreen } from "../constants/webDesign.constants";
import MiniSite from "./MiniSite";

/**
 * The five sheets of the build desk, one per step. Each fills its sheet (a
 * 16 : 11 box that is a size container, so everything is sized in cqw and
 * scales with it). Marked parts (`data-line`, `data-tick`, `data-stamp`…)
 * are animated by the build desk as you scroll.
 */
export function BuildDeskScreen({ screen }: { screen: BuildScreen }) {
  switch (screen) {
    case "brief":
      return <BriefScreen />;
    case "wireframe":
      return <WireframeScreen />;
    case "design":
      return <DesignScreen />;
    case "code":
      return <CodeScreen />;
    case "launch":
      return <LaunchScreen />;
  }
}

/** 01 · Lined notepaper: the brief in handwriting and the sitemap on sticky notes, with a coffee ring. */
function BriefScreen() {
  const { title, notes, sitemap } = buildDesk.brief;
  return (
    <div
      className={cn("relative size-full bg-notepaper", HANDWRITING)}
      style={{ backgroundImage: "repeating-linear-gradient(transparent 0 calc(5.2cqw - 1px), #c9d8ea calc(5.2cqw - 1px) 5.2cqw)", backgroundPositionY: "3cqw" }}
    >
      <span aria-hidden="true" className="absolute inset-y-0 left-[8cqw] w-px bg-[#e7a49a]" />
      <div className="absolute top-[4cqw] left-[11cqw] w-[38cqw]">
        <p className="text-[3.6cqw] leading-[5.2cqw] font-bold text-marker-navy underline decoration-marker-red decoration-[0.3cqw] underline-offset-[0.6cqw]">{title}</p>
        <ul className="mt-[2cqw]">
          {notes.map((note) => (
            <li key={note} data-line className="text-[2.7cqw] leading-[5.2cqw] font-semibold text-[#3d4a5c]">
              – {note}
            </li>
          ))}
        </ul>
      </div>

      {/* sitemap */}
      <div className="absolute top-[6cqw] right-[5cqw] h-[34cqw] w-[44cqw]">
        <svg aria-hidden="true" viewBox="0 0 44 34" className="absolute inset-0 size-full">
          <path d="M22 9 L7 22 M22 9 L22 22 M22 9 L37 22" stroke="#8a6b4b" strokeWidth="0.35" strokeDasharray="1 1" fill="none" />
        </svg>
        <Sticky className="top-0 left-[13cqw] bg-note-yellow" rotate={-3}>
          {sitemap.root}
        </Sticky>
        {sitemap.pages.map((page, i) => (
          <Sticky key={page} className={cn("top-[20cqw]", ["left-0 bg-note-pink", "left-[15cqw] bg-note-green", "left-[30cqw] bg-note-blue"][i])} rotate={[3, -2, 2.5][i]}>
            {page}
          </Sticky>
        ))}
      </div>

      {/* a coffee ring, and a doodle */}
      <span aria-hidden="true" className="absolute bottom-[4cqw] left-[14cqw] size-[12cqw] rounded-full border-[0.9cqw] border-[#c9a07a]/35" />
      <p className="absolute right-[7cqw] bottom-[5cqw] rotate-[-4deg] text-[3cqw] font-bold text-marker-red">“make the phone ring!”</p>
    </div>
  );
}

function Sticky({ className, rotate, children }: { className?: string; rotate: number; children: string }) {
  return (
    <span
      data-pop
      className={cn("absolute flex h-[9cqw] w-[13cqw] items-center justify-center rounded-[0.4cqw] text-[2.5cqw] font-bold text-marker-navy shadow-[0_0.3cqw_0.5cqw_rgb(61_41_20/0.25)]", className)}
      style={{ rotate: `${rotate}deg` }}
    >
      {children}
    </span>
  );
}

/** 02 · Graph paper: the page as grey boxes, a pencil and a note in the margin. */
function WireframeScreen() {
  return (
    <div
      className="relative size-full overflow-hidden bg-[#fbfaf6]"
      style={{
        backgroundImage:
          "linear-gradient(#e3ecf3 1px, transparent 1px), linear-gradient(90deg, #e3ecf3 1px, transparent 1px)",
        backgroundSize: "2.5cqw 2.5cqw",
      }}
    >
      <div className="absolute inset-x-[9cqw] top-[4cqw]">
        <MiniSite variant="wire" className="[&>div]:bg-transparent" />
      </div>
      <p className={cn("absolute top-[22cqw] right-[1.5cqw] w-[9cqw] rotate-6 text-center text-[2.2cqw] leading-[2.6cqw] font-bold text-marker-red", HANDWRITING)}>
        button above the fold!
      </p>
      {/* the pencil */}
      <svg aria-hidden="true" data-pencil viewBox="0 0 120 12" className="absolute bottom-[6cqw] left-[50cqw] w-[34cqw] rotate-[-18deg] drop-shadow-[0_0.4cqw_0.3cqw_rgb(61_41_20/0.3)]">
        <path d="M0 6 L12 1 H104 V11 H12 Z" fill="#e2a90f" />
        <path d="M0 6 L12 1 V11 Z" fill="#f1d8a8" />
        <path d="M0 6 L4 4.3 V7.7 Z" fill="#2a231d" />
        <rect x="104" y="1" width="6" height="10" fill="#c9c2b8" />
        <rect x="110" y="1" width="10" height="10" rx="2" fill="#e7a49a" />
      </svg>
    </div>
  );
}

/** 03 · The page in colour, with the palette and the type pinned up beside it. */
function DesignScreen() {
  return (
    <div className="relative size-full overflow-hidden bg-[#f3ead9]">
      <div className="absolute top-[3cqw] left-[4cqw] w-[66cqw] overflow-hidden rounded-[0.8cqw] shadow-[0_0.8cqw_1.6cqw_rgb(61_41_20/0.2)]">
        <MiniSite />
      </div>
      {/* palette */}
      <div data-pop className="absolute top-[4cqw] right-[4cqw] w-[22cqw] rotate-2 rounded-[0.5cqw] bg-index-card p-[1.6cqw] shadow-[0_0.4cqw_0.8cqw_rgb(61_41_20/0.2)]">
        <p className="font-inter text-[1.5cqw] font-bold tracking-[0.2cqw] text-terracotta-deep uppercase">Palette</p>
        <div className="mt-[1.2cqw] grid grid-cols-2 gap-[1cqw]">
          {["bg-brand-red", "bg-royal-blue", "bg-ink-warm", "bg-note-yellow"].map((swatch) => (
            <span key={swatch} className={cn("h-[5cqw] rounded-[0.4cqw]", swatch)} />
          ))}
        </div>
      </div>
      {/* type */}
      <div data-pop className="absolute right-[5cqw] bottom-[5cqw] w-[20cqw] -rotate-3 rounded-[0.5cqw] bg-note-pink p-[1.6cqw] shadow-[0_0.4cqw_0.8cqw_rgb(61_41_20/0.2)]">
        <p className="font-inter text-[1.5cqw] font-bold tracking-[0.2cqw] text-terracotta-deep uppercase">Type</p>
        <p className="mt-[0.6cqw] text-[8cqw] leading-none font-bold tracking-[-0.3cqw] text-ink-warm">Aa</p>
        <p className="text-[1.6cqw] text-stone">Instrument Sans</p>
      </div>
    </div>
  );
}

const TOKEN = { k: "text-[#e7a49a]", p: "text-[#d8cfc3]", f: "text-[#fbe7a1]", t: "text-[#9cc3e6]", a: "text-[#cfe3c6]", s: "text-[#f2b98d]" } as const;

/** 04 · The editor: the page as code, typed in line by line. */
function CodeScreen() {
  return (
    <div className="relative flex size-full flex-col bg-[#2a231d] font-inter">
      <div className="flex h-[6cqw] items-center gap-[1.5cqw] border-b border-white/10 px-[3cqw] text-[1.7cqw] text-[#a99d90]">
        <span className="rounded-t-[0.5cqw] bg-[#3a3128] px-[2cqw] py-[0.8cqw] text-[#f3f1ea]">page.tsx</span>
        <span>styles.css</span>
        <span>form.ts</span>
      </div>
      <ol className="flex-1 px-[3cqw] pt-[3cqw] text-[2.3cqw] leading-[4.6cqw]">
        {buildDesk.code.map(([indent, ...tokens], line) => (
          <li key={line} className="flex">
            <span className="w-[4.5cqw] shrink-0 text-right text-[#6f6459]">{line + 1}</span>
            <span data-line className="whitespace-pre" style={{ paddingLeft: `${3 + indent * 3.5}cqw` }}>
              {tokens.map(([kind, text], i) => (
                <span key={i} className={TOKEN[kind]}>
                  {text}
                </span>
              ))}
            </span>
          </li>
        ))}
      </ol>
      <div className="flex h-[5cqw] items-center gap-[2cqw] bg-[#3e805f] px-[3cqw] text-[1.6cqw] text-[#eaf4ec]">
        <span>● build passing</span>
        <span className="ml-auto">0 errors</span>
      </div>
      {/* a sticky note on the screen's edge */}
      <span
        data-pop
        className={cn("absolute top-[9cqw] right-[3cqw] flex h-[11cqw] w-[15cqw] rotate-[5deg] items-center justify-center bg-note-yellow p-[1cqw] text-center text-[2.1cqw] leading-tight font-bold text-marker-navy shadow-[0_0.3cqw_0.6cqw_rgb(0_0_0/0.3)]", HANDWRITING)}
      >
        forms → sales inbox
      </span>
    </div>
  );
}

/** 05 · The finished site, checked off, scored and stamped live; the robot did the testing. */
function LaunchScreen() {
  const { checklist, scores, stamp } = buildDesk.launch;
  return (
    <div className="relative size-full overflow-hidden bg-[#e9e2d4]">
      <div className="absolute top-[3cqw] left-[4cqw] w-[52cqw] overflow-hidden rounded-[0.8cqw] opacity-95 shadow-[0_0.8cqw_1.6cqw_rgb(61_41_20/0.2)]">
        <MiniSite />
      </div>

      {/* checklist */}
      <div className="absolute top-[4cqw] right-[4cqw] w-[34cqw] -rotate-1 rounded-[0.5cqw] bg-index-card px-[2.4cqw] py-[2cqw] shadow-[0_0.4cqw_0.8cqw_rgb(61_41_20/0.2)]">
        <p className="font-inter text-[1.6cqw] font-bold tracking-[0.2cqw] text-terracotta-deep uppercase">Launch checklist</p>
        <ul className="mt-[1.2cqw] space-y-[1.1cqw]">
          {checklist.map((item) => (
            <li key={item} className="flex items-center gap-[1.4cqw] text-[1.9cqw] font-medium text-ink-warm">
              <span className="relative flex size-[2.6cqw] shrink-0 items-center justify-center rounded-[0.4cqw] border-[0.25cqw] border-ink-warm/60">
                <svg data-tick aria-hidden="true" viewBox="0 0 12 12" className="absolute -top-[0.6cqw] left-[0.2cqw] size-[3.2cqw]">
                  <path d="M1.5 6.5 L4.5 9.5 L11 1.5" stroke="#3e805f" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} />
                </svg>
              </span>
              {item}
            </li>
          ))}
        </ul>
      </div>

      {/* scores */}
      <div className="absolute right-[13cqw] bottom-[5cqw] flex gap-[1.6cqw]">
        {scores.map((score) => (
          <div key={score.label} data-pop className="flex flex-col items-center">
            <span className="flex size-[8cqw] items-center justify-center rounded-full border-[0.7cqw] border-[#3e805f] bg-index-card text-[2.6cqw] font-bold text-[#3e805f] shadow-[0_0.3cqw_0.6cqw_rgb(61_41_20/0.2)]">
              {score.value}
            </span>
            <span className="mt-[0.6cqw] font-inter text-[1.4cqw] font-bold text-stone uppercase">{score.label}</span>
          </div>
        ))}
      </div>

      {/* the stamp */}
      <span
        data-stamp
        className="absolute top-[24cqw] left-[18cqw] rotate-[-12deg] rounded-[1cqw] border-[0.8cqw] border-brand-red px-[3cqw] py-[0.6cqw] font-inter text-[7cqw] leading-none font-bold tracking-[0.6cqw] text-brand-red uppercase mix-blend-multiply"
      >
        {stamp}
      </span>

      {/* the testing robot peeks in */}
      <div data-robot className="absolute right-[1cqw] -bottom-[14cqw] w-[10cqw]">
        <Image src={robot} alt="Testing robot checking the website build" title="Testing robot checking the website build" aria-hidden="true" sizes="80px" className="h-auto w-full" />
      </div>
    </div>
  );
}
