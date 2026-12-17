import type { CSSProperties, ReactNode } from "react";
import gsap from "gsap";
// the pictures: a real press ad, its CMYK separations and halftone dots, papers and the reel (built from
// the case-file photos; see public/images/website/services/print/file)
import adImg from "@/public/images/website/services/print/file/ad.webp";
import inkK from "@/public/images/website/services/print/file/ink-k.webp";
import inkC from "@/public/images/website/services/print/file/ink-c.webp";
import inkM from "@/public/images/website/services/print/file/ink-m.webp";
import inkY from "@/public/images/website/services/print/file/ink-y.webp";
import plateK from "@/public/images/website/services/print/file/plate-k.webp";
import plateC from "@/public/images/website/services/print/file/plate-c.webp";
import plateM from "@/public/images/website/services/print/file/plate-m.webp";
import plateY from "@/public/images/website/services/print/file/plate-y.webp";
import dotsK from "@/public/images/website/services/print/file/dots-k.webp";
import dotsC from "@/public/images/website/services/print/file/dots-c.webp";
import dotsM from "@/public/images/website/services/print/file/dots-m.webp";
import dotsY from "@/public/images/website/services/print/file/dots-y.webp";
import pageImg from "@/public/images/website/services/print/file/page.webp";
import reelImg from "@/public/images/website/services/print/file/reel.webp";
import twineImg from "@/public/images/website/services/print/file/twine.webp";
import paperTex from "@/public/images/website/services/print/file/paper.webp";
import newsprintTex from "@/public/images/website/services/print/file/newsprint.webp";
import manilaTex from "@/public/images/website/services/print/file/manila.webp";
import cardTex from "@/public/images/website/services/print/file/card.webp";
import linenNavy from "@/public/images/website/services/print/file/linen-navy.webp";
import linenIvory from "@/public/images/website/services/print/file/linen-ivory.webp";

const INK_IMG = { k: inkK.src, c: inkC.src, m: inkM.src, y: inkY.src };
const PLATE_IMG = { k: plateK.src, c: plateC.src, m: plateM.src, y: plateY.src };
const DOTS_IMG = { k: dotsK.src, c: dotsC.src, m: dotsM.src, y: dotsY.src };

/* ------------------------------------------------------------------ the production file
 *
 * The right side of "How your ad gets printed": the agency's production file
 * for one print job, laid out on a studio cutting mat and cut from paper and
 * card. The manila job folder lies open. On the left is the ad itself, as it is
 * at this point of the night: the signed proof, the four printing plates, the
 * reel of newsprint, the sheet printed ink by ink, the folded paper and the
 * strapped bundle. On the right is the job docket: the stage's specs, its
 * checklist and the people on it. Index tabs name the six stages. Below, a
 * taped timeline runs from the proof to 6 a.m., with the copy counter.
 *
 * Everything is in one 800 × 560 drawing. Phones show just the left panel
 * (ARTIFACT_VIEW) for one stage.
 */

export type StageKey = "proof" | "plate" | "reel" | "press" | "folder" | "dispatch";

export type FileStep = {
  stage: StageKey;
  number: string;
  short: string;
  title: string;
  time: string;
  output: string;
  specs: readonly (readonly [string, string])[];
  checks: readonly string[];
  crew: readonly string[];
};

export const FILE_W = 800;
export const FILE_H = 560;
/** The left panel (the ad), for the phone cards. */
export const ARTIFACT_VIEW = "40 58 350 428";

/** Press order on a newspaper tower: black first, then cyan, magenta, yellow. */
export const INKS = [
  { key: "k", name: "Black", color: "#2a2a2a" },
  { key: "c", name: "Cyan", color: "#2f9fd0" },
  { key: "m", name: "Magenta", color: "#d6337f" },
  { key: "y", name: "Yellow", color: "#f2c230" },
] as const;
type InkKey = (typeof INKS)[number]["key"];

/** Paper, card and ink. */
const C = {
  cover: "#24303f",
  foil: "#c9a862",
  foilLight: "#ead7a6",
  board: "#f6efe2",
  pocket: "#e6dccb",
  folder: "#e6cb97",
  folderBack: "#d3b27b",
  folderInner: "#ecd5a8",
  folderEdge: "#c49f66",
  folderText: "#9c7a48",
  paper: "#fffdf8",
  newsprint: "#eee8da",
  newsprintEdge: "#ddd4c1",
  ink: "#2a231d",
  stone: "#67625e",
  rule: "#e3d9c6",
  red: "#e53926",
  stamp: "#c8372b",
  navy: "#30435c",
  green: "#3e805f",
  plateA: "#e2e7eb",
  plateB: "#c2ccd4",
  plateArt: "#3a5a80",
  kraft: "#b9875a",
  kraftDark: "#94683f",
  twine: "#c79c62",
  twineDark: "#a57c45",
  tag: "#e8cf9b",
  strip: "#fbf6ec",
  tape: "rgba(244,236,216,0.9)",
};

const INTER = "font-inter";
const HEAD = "font-instrument";
/** Rounds drawing coordinates so the server and the browser write the same markup. */
const r2 = (n: number) => Math.round(n * 100) / 100;

/* The sheet (proof, newsprint, newspaper page), slightly askew on the folder. */
const SHEET = { x: 66, y: 74, w: 298, h: 400 };
const SHEET_TILT = `rotate(-1.2 ${SHEET.x + SHEET.w / 2} ${SHEET.y + SHEET.h / 2})`;
/* The ad on the sheet (200 × 270 art). */
const AD = { x: 110, y: 110, w: 210, h: 283.5 };
const FOLD_Y = SHEET.y + SHEET.h / 2;
const TL_X = (k: number) => 92 + k * 104;

/* ------------------------------------------------------------------ the drawing */

export function PrintFile({
  uid,
  steps,
  viewBox = `0 0 ${FILE_W} ${FILE_H}`,
  only,
  className,
  style,
}: {
  uid: string;
  steps: readonly FileStep[];
  viewBox?: string;
  /** Draw just this stage's ad, finished (the phone cards); otherwise the whole file, at the first stage. */
  only?: StageKey;
  className?: string;
  style?: CSSProperties;
}) {
  const u = (name: string) => `${uid}-${name}`;
  const url = (name: string) => `url(#${u(name)})`;
  const scenes: Record<StageKey, ReactNode> = {
    proof: <ProofScene url={url} />,
    plate: <PlatesScene url={url} />,
    reel: <ReelScene url={url} />,
    press: <PressScene url={url} />,
    folder: <FolderScene url={url} />,
    dispatch: <DispatchScene url={url} />,
  };

  return (
    <svg data-file viewBox={viewBox} preserveAspectRatio="xMidYMid meet" aria-hidden="true" className={className} style={{ overflow: "visible", ...style }}>
      <Defs u={u} />

      {only ? (
        <g data-scene={only}>{scenes[only]}</g>
      ) : (
        <>
          {/* ---------------- the portfolio: a navy linen hard cover, open, ivory boards inside ---------------- */}
          <g filter={url("cover")}>
            <rect x="8" y="10" width="784" height="544" rx="16" fill={C.cover} />
          </g>
          <rect x="8" y="10" width="784" height="544" rx="16" fill={url("linenNavy")} />
          <rect x="8" y="10" width="784" height="544" rx="16" fill={url("coverSheen")} />
          <rect x="15" y="17" width="770" height="530" rx="11" fill="none" stroke={C.foil} strokeOpacity="0.45" strokeWidth="0.8" strokeDasharray="3 2.4" />
          {/* the spine between the boards */}
          <rect x="390" y="10" width="20" height="544" fill={url("spine")} />

          {/* the job, foiled on the cover */}
          <g transform="translate(34 30)">
            <rect width="20" height="20" rx="3" fill="none" stroke={C.foil} strokeWidth="1.1" />
            <rect x="6" y="6" width="8" height="8" rx="1" fill={C.red} />
          </g>
          <text x="62" y="39" className={HEAD} fontSize="11.5" fontWeight="700" letterSpacing="0.3" fill={C.foilLight}>
            Production file
          </text>
          <text x="62" y="50" className={INTER} fontSize="6.6" fontWeight="700" letterSpacing="1.5" fill={C.foil}>
            JOB 24-117 · OPEN SKIES · PRINT
          </text>

          {/* index tabs, one per stage, on the right board */}
          {steps.map((step, k) => {
            const x = 430 + k * 56.5;
            return (
              <g key={step.stage} data-tab={k} className="group cursor-pointer">
                <path
                  d={`M${x} 58 V40 q0 -6 6 -6 H${x + 46} q6 0 6 6 V58 Z`}
                  className="fill-[#d9cdb6] transition-[fill,translate] duration-300 group-hover:fill-[#efe6d3] group-data-active:-translate-y-[4px] group-data-active:fill-brand-red group-data-done:fill-[#efe6d3]"
                />
                <text x={x + 26} y="49.5" textAnchor="middle" className={`${INTER} fill-[#5d6470] transition-[fill,translate] duration-300 group-data-active:-translate-y-[4px] group-data-active:fill-white group-data-done:fill-[#2a231d]`} fontSize="8.6" fontWeight="700" letterSpacing="0.4">
                  {step.short}
                </text>
              </g>
            );
          })}

          {/* the two boards */}
          {[30, 410].map((x) => (
            <g key={x}>
              <rect x={x} y="56" width="360" height="436" rx="6" fill={C.board} filter={url("soft")} />
              <rect x={x} y="56" width="360" height="436" rx="6" fill={url("linenIvory")} />
            </g>
          ))}
          <rect x="366" y="56" width="24" height="436" fill={url("gutterL")} />
          <rect x="410" y="56" width="24" height="436" fill={url("gutterR")} />
          {/* the left board's pocket, die-cut, with the studio's name */}
          <path d="M30 420 H300 q8 0 13 -6 l22 -26 q5 -6 13 -6 H390 V492 H36 q-6 0 -6 -6 Z" fill={C.pocket} opacity="0.55" />
          <path d="M30 420 H300 q8 0 13 -6 l22 -26 q5 -6 13 -6 H390" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="0.8" />
          <text x="48" y="482" className={INTER} fontSize="6.6" fontWeight="700" letterSpacing="1.6" fill="#a2927a">
            CREATIVE THINKS MEDIA · PRODUCTION FILE
          </text>
          {/* the elastic strap, slipped off the right board */}
          <rect x="772" y="10" width="7" height="544" fill={C.red} />
          <rect x="773.5" y="10" width="1.4" height="544" fill="#fff" opacity="0.18" />

          {/* ---------------- the ad, as it is at each stage ---------------- */}
          {steps.map((step, i) => (
            <g key={step.stage} data-scene={step.stage} style={i ? { opacity: 0, visibility: "hidden" } : undefined}>
              {scenes[step.stage]}
            </g>
          ))}

          {/* ---------------- the job docket ---------------- */}
          <g transform="rotate(2.2 588 274)">
            <rect x="424" y="72" width="328" height="404" rx="5" fill="#f1e9da" filter={url("lift")} />
          </g>
          <g transform="rotate(-1.1 588 274)">
            <rect x="424" y="72" width="328" height="404" rx="5" fill="#f7f1e5" filter={url("lift")} />
          </g>
          {steps.map((step, i) => (
            <g key={step.stage} data-docket={step.stage} style={i ? { opacity: 0, visibility: "hidden" } : undefined}>
              <Docket step={step} index={i} total={steps.length} url={url} />
            </g>
          ))}
          <BinderClip x={588} y={66} />

          {/* ---------------- the timeline, taped under the folder ---------------- */}
          <g filter={url("soft")}>
            <rect x="44" y="501" width="712" height="45" rx="7" fill={url("cardTex")} />
          </g>
          <rect x={TL_X(0)} y="520" width={TL_X(steps.length - 1) - TL_X(0)} height="2" rx="1" fill={C.rule} />
          <rect data-progress x={TL_X(0)} y="519.5" width={TL_X(steps.length - 1) - TL_X(0)} height="3" rx="1.5" fill={C.red} />
          {steps.map((step, k) => (
            <g key={step.stage} data-stop className="group">
              <circle cx={TL_X(k)} cy="521" r="5.5" className="fill-[#e3d9c6] stroke-[#fbf6ec] transition-colors duration-300 group-data-active:fill-brand-red group-data-done:fill-[#2a231d]" strokeWidth="2" />
              <text x={TL_X(k)} y="539" textAnchor="middle" className={`${INTER} fill-[#a3998c] transition-colors duration-300 group-data-active:fill-brand-red group-data-done:fill-[#2a231d]`} fontSize="8" fontWeight="700" letterSpacing="0.8">
                {step.time.toUpperCase()}
              </text>
            </g>
          ))}
          <rect x="642" y="508" width="1" height="34" fill={C.rule} />
          <text x="742" y="518" textAnchor="end" className={INTER} fontSize="7.5" fontWeight="700" letterSpacing="1.2" fill={C.stone}>
            COPIES PRINTED
          </text>
          <text data-counter x="742" y="539" textAnchor="end" className={HEAD} fontSize="18" fontWeight="700" fill={C.ink}>
            0
          </text>
        </>
      )}
    </svg>
  );
}

/* ------------------------------------------------------------------ shared pieces */

function Defs({ u }: { u: (name: string) => string }) {
  return (
    <defs>
      <filter id={u("lift")} x="-10%" y="-10%" width="120%" height="130%">
        <feDropShadow dx="0" dy="2" stdDeviation="1.6" floodColor="#1f160c" floodOpacity="0.22" />
        <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#1f160c" floodOpacity="0.16" />
      </filter>
      <filter id={u("soft")} x="-10%" y="-10%" width="120%" height="130%">
        <feDropShadow dx="0" dy="1.5" stdDeviation="1.2" floodColor="#1f160c" floodOpacity="0.25" />
      </filter>
      {/* ink that has soaked into paper: a little rough at the edges */}
      <filter id={u("inked")} x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" xChannelSelector="R" yChannelSelector="G" result="d" />
        <feComponentTransfer in="n" result="speck">
          <feFuncA type="discrete" tableValues="1 1 1 0.55 1 1 0.7 1" />
        </feComponentTransfer>
        <feComposite in="d" in2="speck" operator="in" />
      </filter>
      {/* the portfolio's shadow on the wall */}
      <filter id={u("cover")} x="-8%" y="-8%" width="116%" height="124%">
        <feDropShadow dx="0" dy="14" stdDeviation="14" floodColor="#5a3518" floodOpacity="0.28" />
        <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#2a1a0c" floodOpacity="0.25" />
      </filter>
      <linearGradient id={u("coverSheen")} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.07" />
        <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.18" />
      </linearGradient>
      <linearGradient id={u("spine")} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#000" stopOpacity="0.35" />
        <stop offset="0.5" stopColor="#fff" stopOpacity="0.06" />
        <stop offset="1" stopColor="#000" stopOpacity="0.35" />
      </linearGradient>
      <linearGradient id={u("gutterL")} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#4a3a24" stopOpacity="0" />
        <stop offset="1" stopColor="#4a3a24" stopOpacity="0.22" />
      </linearGradient>
      <linearGradient id={u("gutterR")} x1="1" y1="0" x2="0" y2="0">
        <stop offset="0" stopColor="#4a3a24" stopOpacity="0" />
        <stop offset="1" stopColor="#4a3a24" stopOpacity="0.22" />
      </linearGradient>
      {[
        ["paperTex", paperTex.src],
        ["newsprintTex", newsprintTex.src],
        ["manilaTex", manilaTex.src],
        ["cardTex", cardTex.src],
        ["linenNavy", linenNavy.src],
        ["linenIvory", linenIvory.src],
      ].map(([name, src]) => (
        <pattern key={name} id={u(name)} patternUnits="userSpaceOnUse" width="256" height="256">
          <image href={src} width="256" height="256" preserveAspectRatio="none" />
        </pattern>
      ))}
      <linearGradient id={u("foldShade")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3b2a17" stopOpacity="0.28" />
        <stop offset="0.25" stopColor="#3b2a17" stopOpacity="0.06" />
        <stop offset="1" stopColor="#3b2a17" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={u("glass")} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
        <stop offset="0.4" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <clipPath id={u("loupe")}>
        <circle cx="0" cy="0" r="40" />
      </clipPath>
      <clipPath id={u("pageTop")}>
        <rect x={SHEET.x - 4} y={SHEET.y - 4} width={SHEET.w + 8} height={SHEET.h / 2 + 4} />
      </clipPath>
      <clipPath id={u("pageBottom")}>
        <rect x={SHEET.x - 4} y={FOLD_Y} width={SHEET.w + 8} height={SHEET.h / 2 + 4} />
      </clipPath>
    </defs>
  );
}

/** A sheet of paper on the folder: its shadow, crop marks, registration targets, slug line and colour bar. */
function Sheet({ url, stock, printed = true, slug, children }: { url: (n: string) => string; stock: "paperTex" | "newsprintTex"; printed?: boolean; slug: string; children?: ReactNode }) {
  const { x, y, w, h } = SHEET;
  const marks = [
    [x + 14, y + 14, -1, -1],
    [x + w - 14, y + 14, 1, -1],
    [x + 14, y + h - 14, -1, 1],
    [x + w - 14, y + h - 14, 1, 1],
  ] as const;
  return (
    <g transform={SHEET_TILT}>
      <rect x={x} y={y} width={w} height={h} rx="1.5" fill={url(stock)} filter={url("lift")} />
      {printed && (
        <g data-marks fill="none" stroke={C.ink} strokeWidth="0.6">
          {marks.map(([mx, my, sx, sy]) => (
            <g key={`${mx}-${my}`}>
              <path d={`M${mx + sx * 3} ${my} h${sx * 10} M${mx} ${my + sy * 3} v${sy * 10}`} />
            </g>
          ))}
          {[y + 9, y + h - 9].map((ry) => (
            <g key={ry}>
              <circle cx={x + w / 2} cy={ry} r="3.6" />
              <path d={`M${x + w / 2 - 6} ${ry} h12 M${x + w / 2} ${ry - 6} v12`} />
            </g>
          ))}
        </g>
      )}
      {printed && (
        <text x={x + 26} y={y + 25} className={INTER} fontSize="5.6" fontWeight="600" letterSpacing="0.6" fill={C.stone}>
          {slug}
        </text>
      )}
      {children}
    </g>
  );
}

/** The colour bar printed in the sheet's margin: solids, overprints and greys. `perInk`: tag each patch with the ink that prints it. */
function ColourBar({ perInk = false }: { perInk?: boolean }) {
  const patches: { fill: string; ink?: InkKey }[] = [
    { fill: INKS[1].color, ink: "c" },
    { fill: INKS[2].color, ink: "m" },
    { fill: INKS[3].color, ink: "y" },
    { fill: INKS[0].color, ink: "k" },
    { fill: "#2c3f8f" },
    { fill: "#d63a2f" },
    { fill: "#2e9a55" },
    { fill: "#7c7a78", ink: "k" },
    { fill: "#b8b6b2", ink: "k" },
    { fill: "#e0dedb", ink: "k" },
  ];
  const x0 = SHEET.x + 34;
  const pw = (SHEET.w - 68) / patches.length;
  return (
    <g>
      {patches.map((p, k) => (
        <rect key={k} data-bar-ink={perInk ? (p.ink ?? "y") : undefined} x={r2(x0 + k * pw)} y={SHEET.y + SHEET.h - 34} width={r2(pw - 1)} height="9" fill={p.fill} />
      ))}
    </g>
  );
}

function BinderClip({ x, y }: { x: number; y: number }) {
  return (
    <g>
      {/* its wire handles, folded down onto the docket */}
      <path d={`M${x - 19} ${y + 14} l-5 22 q19 9 38 0 l-5 -22`} fill="none" stroke="#9ca4ab" strokeWidth="2" strokeLinejoin="round" />
      <path d={`M${x - 24} ${y - 2} h48 l-4 18 h-40 Z`} fill="#26282c" />
      <rect x={x - 22} y={y - 2} width="44" height="3" fill="#4a4e55" />
    </g>
  );
}

/* ------------------------------------------------------------------ 01 proof */

function ProofScene({ url }: { url: (n: string) => string }) {
  return (
    <g>
      <g data-proof-sheet>
        <Sheet url={url} stock="paperTex" slug="CTM · JOB 24-117 · OPEN SKIES · 25 × 33 CM · CMYK · PROOF 3">
          <image href={adImg.src} x={AD.x} y={AD.y} width={AD.w} height={AD.h} preserveAspectRatio="none" />
          <rect x={AD.x} y={AD.y} width={AD.w} height={AD.h} fill="none" stroke="#000" strokeOpacity="0.12" strokeWidth="0.5" />
          <ColourBar />
          {/* the sign-off */}
          <text x={AD.x} y={SHEET.y + SHEET.h - 48} className={INTER} fontSize="5.6" fontWeight="700" letterSpacing="0.8" fill={C.stone}>
            APPROVED FOR PRINT BY
          </text>
          <rect x={AD.x + 76} y={SHEET.y + SHEET.h - 47} width="94" height="0.7" fill="#bdb2a0" />
          <path
            data-signature
            d={`M${AD.x + 80} ${SHEET.y + SHEET.h - 49} c5 -9 9 -11 10 -4 s3 7 8 -2 s6 -8 7 1 s4 5 9 -4 c3 -5 6 -3 6 1 s4 3 9 -3 l10 -3`}
            fill="none"
            stroke={C.navy}
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset="0"
          />
          <text x={AD.x + AD.w} y={SHEET.y + SHEET.h - 48} textAnchor="end" className={INTER} fontSize="5.6" fontWeight="600" letterSpacing="0.6" fill={C.stone}>
            12 DEC · 14:32
          </text>
        </Sheet>
      </g>
      {/* the stamp */}
      <g transform="rotate(-13 264 300)">
        <g data-stamp filter={url("inked")} opacity="0.9" style={{ mixBlendMode: "multiply" }}>
          <rect x="196" y="275" width="136" height="50" rx="6" fill="none" stroke={C.stamp} strokeWidth="3.4" />
          <rect x="201" y="280" width="126" height="40" rx="4" fill="none" stroke={C.stamp} strokeWidth="1" />
          <text x="264" y="304" textAnchor="middle" className={INTER} fontSize="19" fontWeight="800" letterSpacing="2.4" fill={C.stamp}>
            APPROVED
          </text>
          <text x="264" y="315" textAnchor="middle" className={INTER} fontSize="6.4" fontWeight="700" letterSpacing="1.6" fill={C.stamp}>
            FOR PRINT · CTM STUDIO
          </text>
        </g>
      </g>
      {/* a paper clip on the corner */}
      <path d="M100 62 v44 a7 7 0 0 0 14 0 v-50 a11 11 0 0 0 -22 0 v46" fill="none" stroke="#9aa3ab" strokeWidth="2.6" strokeLinecap="round" filter={url("soft")} />
    </g>
  );
}

/* ------------------------------------------------------------------ 02 plates */

const PLATE = { x: 132, y: 150, w: 166, h: 228 };
const PLATE_PIVOT = { x: 215, y: 470 };
const PLATE_FAN = [
  { r: -14, dx: -30 },
  { r: -5, dx: -10 },
  { r: 4, dx: 10 },
  { r: 13, dx: 30 },
];

function PlatesScene({ url }: { url: (n: string) => string }) {
  return (
    <g>
      {/* the signed proof, put to one side */}
      <g opacity="0.55" transform="translate(-18 18) rotate(-6 215 274) scale(1)">
        <rect x={SHEET.x} y={SHEET.y + 30} width={SHEET.w} height={SHEET.h - 30} rx="1.5" fill={url("paperTex")} filter={url("soft")} />
      </g>
      {INKS.map((ink, k) => (
        <g key={ink.key} transform={`rotate(${PLATE_FAN[k].r} ${PLATE_PIVOT.x} ${PLATE_PIVOT.y}) translate(${PLATE_FAN[k].dx} 0)`}>
          <g data-plate={k}>
            <g filter={url("lift")}>
              <image href={PLATE_IMG[ink.key]} x={PLATE.x} y={PLATE.y} width={PLATE.w} height={PLATE.h} preserveAspectRatio="none" />
            </g>
            <rect x={PLATE.x} y={PLATE.y} width={PLATE.w} height={PLATE.h} rx="3" fill="none" stroke="#a9b3bb" strokeWidth="0.8" />
            {/* the punched register slots along the top */}
            {[PLATE.x + 22, PLATE.x + PLATE.w / 2 - 6, PLATE.x + PLATE.w - 34].map((sx) => (
              <rect key={sx} x={sx} y={PLATE.y + 5} width="12" height="4" rx="2" fill="#8e99a2" />
            ))}
            <rect x={PLATE.x + PLATE.w - 34} y={PLATE.y + PLATE.h - 20} width="26" height="12" rx="2" fill={ink.color} />
            <text x={PLATE.x + PLATE.w - 21} y={PLATE.y + PLATE.h - 11} textAnchor="middle" className={INTER} fontSize="8" fontWeight="800" fill={ink.key === "y" ? C.ink : "#fff"}>
              {ink.key.toUpperCase()}
            </text>
          </g>
        </g>
      ))}
    </g>
  );
}

/* ------------------------------------------------------------------ 03 reel */

const REEL = { x: 196, y: 286, r: 124 };

function ReelScene({ url }: { url: (n: string) => string }) {
  return (
    <g>
      {/* the paper web, unrolling towards the press */}
      <g data-web>
        <rect x={REEL.x} y={REEL.y + REEL.r - 16} width={400 - REEL.x} height="16" fill={url("newsprintTex")} filter={url("soft")} />
        <rect x={REEL.x} y={REEL.y + REEL.r - 3} width={400 - REEL.x} height="3" fill={C.newsprintEdge} />
      </g>
      <g data-reel>
        <ellipse cx={REEL.x + 6} cy={REEL.y + REEL.r + 10} rx={REEL.r * 0.9} ry="10" fill="#3b2a17" opacity="0.18" />
        <g data-reel-spin filter={url("lift")}>
          <image href={reelImg.src} x={REEL.x - REEL.r - 1.3} y={REEL.y - REEL.r - 1.3} width={REEL.r * 2 + 2.6} height={REEL.r * 2 + 2.6} />
        </g>
      </g>
      {/* the reel's ticket, tied on with string */}
      <g data-reel-tag>
        <path d={`M${REEL.x + 18} ${REEL.y - 22} C 250 210 280 160 300 134`} fill="none" stroke={C.twineDark} strokeWidth="1.1" />
        <g transform="rotate(9 320 120)" filter={url("soft")}>
          <path d="M290 98 h76 v52 h-76 l-12 -12 v-28 Z" fill={C.tag} />
          <circle cx="292" cy="124" r="3.4" fill={C.folder} stroke={C.twineDark} strokeWidth="1" />
          <text x="302" y="113" className={INTER} fontSize="7.2" fontWeight="800" letterSpacing="0.8" fill={C.ink}>
            REEL 07 / 12
          </text>
          <text x="302" y="126" className={INTER} fontSize="6.2" fontWeight="600" fill={C.stone}>
            45 gsm newsprint
          </text>
          <text x="302" y="137" className={INTER} fontSize="6.2" fontWeight="600" fill={C.stone}>
            about a tonne
          </text>
        </g>
      </g>
    </g>
  );
}

/* ------------------------------------------------------------------ 04 press */

function PressScene({ url }: { url: (n: string) => string }) {
  return (
    <g>
      <Sheet url={url} stock="newsprintTex" slug="CTM · JOB 24-117 · ON PRESS · K → C → M → Y">
        {INKS.map((ink) => (
          <image key={ink.key} data-ad-ink={ink.key} href={INK_IMG[ink.key]} x={AD.x} y={AD.y} width={AD.w} height={AD.h} preserveAspectRatio="none" style={{ mixBlendMode: "multiply" }} />
        ))}
        <ColourBar perInk />
      </Sheet>
      {/* the loupe, on the dots of the four inks */}
      <g transform="translate(306 352)">
        <g data-loupe>
          <g transform="rotate(38)">
            <rect x="44" y="-7" width="46" height="14" rx="6" fill={C.navy} filter={url("soft")} />
            <rect x="46" y="-5" width="42" height="3" rx="1.5" fill="#fff" opacity="0.18" />
          </g>
          <circle r="46" fill={C.navy} filter={url("lift")} />
          <g clipPath={url("loupe")}>
            <rect x="-40" y="-40" width="80" height="80" fill={url("newsprintTex")} />
            {INKS.map((ink) => (
              <image key={ink.key} data-dots={ink.key} href={DOTS_IMG[ink.key]} x="-40" y="-40" width="80" height="80" style={{ mixBlendMode: "multiply" }} />
            ))}
            <circle r="40" fill={url("glass")} />
          </g>
          <circle r="40" fill="none" stroke="#4d6688" strokeWidth="1.5" />
          <circle r="44" fill="none" stroke="#fff" strokeOpacity="0.12" strokeWidth="1" />
        </g>
      </g>
    </g>
  );
}

/* ------------------------------------------------------------------ 05 folder */

/** The front page (a typeset picture of the paper, the ad above the fold). */
function Page() {
  return <image href={pageImg.src} x={SHEET.x} y={SHEET.y} width={SHEET.w} height={SHEET.h} preserveAspectRatio="none" />;
}

function FolderScene({ url }: { url: (n: string) => string }) {
  return (
    <g data-fold-page transform="translate(0 100)">
      <g transform={SHEET_TILT}>
        <g filter={url("lift")}>
          <g clipPath={url("pageTop")}>
            <Page />
          </g>
        </g>
        {/* the bottom half folds up behind */}
        <g data-fold-bottom transform={`matrix(1 0 0 0.001 0 ${r2(FOLD_Y * 0.999)})`}>
          <g clipPath={url("pageBottom")}>
            <Page />
            <rect x={SHEET.x} y={FOLD_Y} width={SHEET.w} height={SHEET.h / 2} fill={url("foldShade")} />
          </g>
        </g>
        <rect x={SHEET.x} y={FOLD_Y - 1.5} width={SHEET.w} height="3" fill="#8b7a5e" opacity="0.35" />
      </g>
    </g>
  );
}

/* ------------------------------------------------------------------ 06 dispatch */

function DispatchScene({ url }: { url: (n: string) => string }) {
  const top = SHEET.y + 70;
  return (
    <g>
      {/* the bundle: folded copies, strapped */}
      {[4, 3, 2, 1].map((k) => (
        <g key={k} transform={`translate(${k * 4} ${-k * 5})`}>
          <g data-copy>
            <rect x={SHEET.x} y={top} width={SHEET.w} height={SHEET.h / 2} rx="1.5" fill={url("newsprintTex")} filter={url("soft")} />
            <rect x={SHEET.x} y={top} width={SHEET.w} height={SHEET.h / 2} rx="1.5" fill="#3b2a17" opacity={0.03 * k} />
          </g>
        </g>
      ))}
      <g data-copy>
        <g filter={url("lift")}>
          <svg x={SHEET.x} y={top} width={SHEET.w} height={SHEET.h / 2} viewBox={`${SHEET.x} ${SHEET.y} ${SHEET.w} ${SHEET.h / 2}`}>
            <Page />
          </svg>
        </g>
        <rect x={SHEET.x} y={top + SHEET.h / 2 - 3} width={SHEET.w} height="3" fill="#8b7a5e" opacity="0.3" />
      </g>
      {/* the straps */}
      <g data-straps>
        {[SHEET.x + 76, SHEET.x + SHEET.w - 84].map((sx) => (
          <g key={sx}>
            <image href={twineImg.src} x={sx} y={top - 24} width="9" height={SHEET.h / 2 + 32} preserveAspectRatio="none" filter={url("soft")} />
          </g>
        ))}
        <image href={twineImg.src} x={-(top + 137)} y={SHEET.x - 6} width="9" height={SHEET.w + 18} preserveAspectRatio="none" transform="rotate(-90)" filter={url("soft")} />
      </g>
      {/* its route label */}
      <g data-route-tag>
        <path d={`M${SHEET.x + 80} ${top + 136} C 150 360 150 372 156 384`} fill="none" stroke={C.twineDark} strokeWidth="1.1" />
        <g transform="rotate(-4 200 410)" filter={url("soft")}>
          <path d="M150 382 h124 v58 h-124 l-12 -12 v-34 Z" fill={C.tag} />
          <circle cx="152" cy="411" r="3.4" fill={C.folder} stroke={C.twineDark} strokeWidth="1" />
          <text x="164" y="398" className={INTER} fontSize="7.6" fontWeight="800" letterSpacing="0.8" fill={C.ink}>
            ROUTE 14 · SOUTH DELHI
          </text>
          <text x="164" y="411" className={INTER} fontSize="6.4" fontWeight="600" fill={C.stone}>
            50 copies · van out 4:30 a.m.
          </text>
          <text x="164" y="423" className={INTER} fontSize="6.4" fontWeight="600" fill={C.stone}>
            12 drops · first at 5:10 a.m.
          </text>
          <text x="164" y="434" className={INTER} fontSize="6.4" fontWeight="700" fill={C.green}>
            On the doorstep by 6 a.m.
          </text>
        </g>
      </g>
      {/* delivered */}
      <g transform="rotate(-16 320 414)">
        <g data-delivered filter={url("inked")} opacity="0.85" style={{ mixBlendMode: "multiply" }}>
          <circle cx="320" cy="414" r="36" fill="none" stroke={C.navy} strokeWidth="3" />
          <circle cx="320" cy="414" r="30" fill="none" stroke={C.navy} strokeWidth="1" />
          <text x="320" y="411" textAnchor="middle" className={INTER} fontSize="10" fontWeight="800" letterSpacing="1.2" fill={C.navy}>
            DELIVERED
          </text>
          <text x="320" y="423" textAnchor="middle" className={INTER} fontSize="7" fontWeight="700" letterSpacing="1" fill={C.navy}>
            6:00 A.M.
          </text>
        </g>
      </g>
    </g>
  );
}

/* ------------------------------------------------------------------ the docket */

const DK = { x: 424, y: 72, w: 328, h: 404 };

function Docket({ step, index, total, url }: { step: FileStep; index: number; total: number; url: (n: string) => string }) {
  const x = DK.x + 24;
  const right = DK.x + DK.w - 24;
  const valueX = x + 86;
  const chipW = (s: string) => r2(s.length * 5.3 + 18);
  const chipXs = step.crew.map((_, k) => step.crew.slice(0, k).reduce((sum, who) => sum + chipW(who) + 6, x));
  return (
    <g>
      <rect x={DK.x} y={DK.y} width={DK.w} height={DK.h} rx="5" fill={url("cardTex")} filter={url("lift")} />
      {/* header band */}
      <rect x={DK.x} y={DK.y + 18} width={DK.w} height="0.8" fill={C.rule} />
      <text x={x} y={DK.y + 44} className={INTER} fontSize="9" fontWeight="700" letterSpacing="1.6" fill="#c2603e">
        {`STAGE ${step.number} / ${String(total).padStart(2, "0")}`}
      </text>
      <g>
        <rect x={right - chipW(step.time) - 4} y={DK.y + 33} width={chipW(step.time) + 4} height="16" rx="8" fill={C.navy} />
        <text x={right - (chipW(step.time) + 4) / 2} y={DK.y + 44.5} textAnchor="middle" className={INTER} fontSize="8.4" fontWeight="700" letterSpacing="0.6" fill="#fff">
          {step.time}
        </text>
      </g>
      <text x={x} y={DK.y + 74} className={HEAD} fontSize="23" fontWeight="700" letterSpacing="-0.3" fill={C.ink}>
        {step.title}
      </text>
      <text x={x} y={DK.y + 94} className={INTER} fontSize="10.5" fill={C.stone}>
        <tspan fontWeight="700" fill={C.ink}>
          You get ·{" "}
        </tspan>
        {step.output}
      </text>
      <path d={`M${x} ${DK.y + 108} H${right}`} stroke={C.rule} strokeWidth="1" strokeDasharray="3 3" />

      <Caption x={x} y={DK.y + 128}>
        SPECIFICATIONS
      </Caption>
      {step.specs.map(([label, value], k) => {
        const y = DK.y + 148 + k * 23;
        return (
          <g key={label}>
            <text x={x} y={y} className={INTER} fontSize="9.6" fontWeight="700" fill={C.stone}>
              {label}
            </text>
            <text x={valueX} y={y} className={INTER} fontSize="10.4" fontWeight="500" fill={C.ink}>
              {value}
            </text>
            <path d={`M${x} ${y + 8} H${right}`} stroke={C.rule} strokeWidth="0.8" strokeDasharray="1 2.5" />
          </g>
        );
      })}

      <Caption x={x} y={DK.y + 258}>
        CHECKLIST
      </Caption>
      {step.checks.map((check, k) => {
        const y = DK.y + 279 + k * 22;
        return (
          <g key={check}>
            <rect x={x} y={y - 10} width="13" height="13" rx="2.5" fill="none" stroke="#bfb3a0" strokeWidth="1.2" />
            <path data-tick={index} d={`M${x + 2.5} ${y - 3.5} l3.4 3.6 l6.8 -8.4`} fill="none" stroke={C.green} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset="0" />
            <text x={x + 22} y={y} className={INTER} fontSize="10.6" fill={C.ink}>
              {check}
            </text>
          </g>
        );
      })}

      <Caption x={x} y={DK.y + 356}>
        ON IT
      </Caption>
      {step.crew.map((who, k) => {
        const w = chipW(who);
        const cx = r2(chipXs[k]);
        return (
          <g key={who}>
            <rect x={cx} y={DK.y + 366} width={w} height="18" rx="9" fill="#f3ecdf" stroke="#e0d4bf" strokeWidth="0.8" />
            <text x={r2(cx + w / 2)} y={DK.y + 378.5} textAnchor="middle" className={INTER} fontSize="9" fontWeight="600" fill={C.ink}>
              {who}
            </text>
          </g>
        );
      })}
      <text x={right} y={DK.y + 378.5} textAnchor="end" className={INTER} fontSize="7.2" fontWeight="700" letterSpacing="1.2" fill="#b4a892">
        {`JOB 24-117 · ${step.number}`}
      </text>
    </g>
  );
}

function Caption({ x, y, children }: { x: number; y: number; children: ReactNode }) {
  return (
    <text x={x} y={y} className={INTER} fontSize="7.8" fontWeight="800" letterSpacing="1.8" fill="#b08a55">
      {children}
    </text>
  );
}

/* ------------------------------------------------------------------ animation */

export function fileParts(scope: Element) {
  const all = <T extends Element = SVGElement>(sel: string) => gsap.utils.toArray<T>(sel, scope);
  return {
    scenes: all("[data-scene]"),
    dockets: all("[data-docket]"),
    tabs: all("[data-tab]"),
    stops: all("[data-stop]"),
    progress: scope.querySelector<SVGElement>("[data-progress]"),
    counter: scope.querySelector<SVGTextElement>("[data-counter]"),
    ticks: (i: number) => all(`[data-tick="${i}"]`),
  };
}

/**
 * One stage's moment for its ad, placed on `tl` from `at` and lasting about
 * `d`. Every tween starts from the stage's opening state, so the markup can
 * hold the finished picture (phones without motion, reduced motion).
 */
export function playScene(tl: gsap.core.Timeline, scene: Element, stage: StageKey, at: number, d: number) {
  const T = (f: number) => at + f * d;
  const one = (sel: string) => scene.querySelector<SVGElement>(sel);
  const all = (sel: string) => gsap.utils.toArray<SVGElement>(sel, scene);
  switch (stage) {
    case "proof": {
      const sheet = one("[data-proof-sheet]");
      if (sheet) tl.fromTo(sheet, { y: -36, rotation: -3, svgOrigin: "215 74", autoAlpha: 0 }, { y: 0, rotation: 0, autoAlpha: 1, duration: 0.24 * d, ease: "power3.out" }, T(0));
      const sig = one("[data-signature]");
      if (sig) tl.fromTo(sig, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.28 * d, ease: "power1.inOut" }, T(0.26));
      const stamp = one("[data-stamp]");
      if (stamp) tl.fromTo(stamp, { autoAlpha: 0, scale: 1.45, svgOrigin: "264 300" }, { autoAlpha: 0.9, scale: 1, duration: 0.08 * d, ease: "power4.in" }, T(0.6));
      break;
    }
    case "plate":
      all("[data-plate]").forEach((plate, k) => {
        tl.fromTo(
          plate,
          { rotation: -PLATE_FAN[k].r, x: -PLATE_FAN[k].dx, y: 30, autoAlpha: 0, svgOrigin: `${PLATE_PIVOT.x} ${PLATE_PIVOT.y}` },
          { rotation: 0, x: 0, y: 0, autoAlpha: 1, duration: 0.3 * d, ease: "back.out(1.3)" },
          T(0.08 + k * 0.13),
        );
      });
      break;
    case "reel": {
      const reel = one("[data-reel]");
      const spin = one("[data-reel-spin]");
      if (reel) tl.fromTo(reel, { x: -230, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.4 * d, ease: "power2.out" }, T(0.02));
      if (spin) tl.fromTo(spin, { rotation: -300, svgOrigin: `${REEL.x} ${REEL.y}` }, { rotation: 0, duration: 0.4 * d, ease: "power2.out" }, T(0.02));
      const web = one("[data-web]");
      if (web) tl.fromTo(web, { scaleX: 0, svgOrigin: `${REEL.x} ${REEL.y}` }, { scaleX: 1, duration: 0.3 * d, ease: "power1.inOut" }, T(0.42));
      const tag = one("[data-reel-tag]");
      if (tag) tl.fromTo(tag, { autoAlpha: 0, rotation: -18, svgOrigin: "300 134" }, { autoAlpha: 1, rotation: 0, duration: 0.25 * d, ease: "back.out(2)" }, T(0.55));
      break;
    }
    case "press":
      INKS.forEach((ink, k) => {
        const parts = [...all(`[data-ad-ink="${ink.key}"]`), ...all(`[data-bar-ink="${ink.key}"]`), ...all(`[data-dots="${ink.key}"]`)];
        if (parts.length) tl.fromTo(parts, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.07 * d }, T(0.1 + k * 0.2));
      });
      {
        const loupe = one("[data-loupe]");
        if (loupe) tl.fromTo(loupe, { x: -120, y: -150 }, { x: 0, y: 0, duration: 0.85 * d, ease: "sine.inOut" }, T(0.05));
      }
      break;
    case "folder": {
      const page = one("[data-fold-page]");
      const bottom = one("[data-fold-bottom]");
      if (bottom) tl.fromTo(bottom, { scaleY: 1, svgOrigin: `0 ${FOLD_Y}` }, { scaleY: 0.001, duration: 0.4 * d, ease: "power2.in" }, T(0.25));
      if (page) tl.fromTo(page, { y: 0 }, { y: 100, duration: 0.35 * d, ease: "power2.inOut" }, T(0.5));
      break;
    }
    case "dispatch": {
      tl.fromTo(all("[data-copy]"), { y: -40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.14 * d, stagger: 0.06 * d, ease: "power2.out" }, T(0));
      const straps = one("[data-straps]");
      if (straps) tl.fromTo(straps, { autoAlpha: 0, scaleY: 0.6, svgOrigin: "215 220" }, { autoAlpha: 1, scaleY: 1, duration: 0.14 * d, ease: "back.out(2)" }, T(0.38));
      const tag = one("[data-route-tag]");
      if (tag) tl.fromTo(tag, { autoAlpha: 0, rotation: 16, svgOrigin: "146 214" }, { autoAlpha: 1, rotation: 0, duration: 0.22 * d, ease: "back.out(2)" }, T(0.52));
      const done = one("[data-delivered]");
      if (done) tl.fromTo(done, { autoAlpha: 0, scale: 1.5, svgOrigin: "320 414" }, { autoAlpha: 0.85, scale: 1, duration: 0.08 * d, ease: "power4.in" }, T(0.78));
      break;
    }
  }
}
