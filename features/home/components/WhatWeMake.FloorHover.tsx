import type { ComponentType } from "react";
import type { FloorSlug } from "@/features/service-floor/constants/floors";

/**
 * The little paper-cut scene each floor of the directory shows when you hover
 * (or focus) its row, at the right of the row: a prop from that floor's studio
 * that comes alive (animated in globals.css, "Floor hover scenes"). Drawn as
 * flat paper shapes in the site's colours with a soft paper shadow.
 */

const C = {
  ink: "#2f2b28", inkSoft: "#4a423b", terra: "#c8714f", red: "#b84530", mustard: "#e8b44c",
  sage: "#8fb59a", forest: "#4f7a5e", cream: "#fbf5e8", paper: "#f3e7cf", blue: "#2f5d8a",
};
const HEART = "M0 2.4C0-.4 3.6-.8 4 1.9 4.4-.8 8-.4 8 2.4 8 4.8 4 7.2 4 7.2S0 4.8 0 2.4Z";

/** Creative agency (the old floor 1, brand films and TV ads): a clapperboard snaps shut over a running film strip. */
function Films() {
  return (
    <>
      <defs>
        <clipPath id="fh-film-clip">
          <rect x="6" y="24" width="60" height="17" rx="2" />
        </clipPath>
      </defs>
      <g clipPath="url(#fh-film-clip)">
      <g className="fh-strip">
        <rect x="-10" y="27" width="96" height="11" fill={C.terra} />
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x={-8 + i * 8} y="29" width="4" height="2.4" rx="0.6" fill={C.cream} />
        ))}
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x={-8 + i * 8} y="33.6" width="4" height="2.4" rx="0.6" fill={C.cream} />
        ))}
      </g>
      </g>
      <rect x="20" y="15" width="32" height="22" rx="2" fill={C.ink} />
      <rect x="24" y="22" width="18" height="2" rx="1" fill={C.cream} opacity="0.7" />
      <rect x="24" y="27" width="12" height="2" rx="1" fill={C.cream} opacity="0.5" />
      <g className="fh-clap">
        <rect x="20" y="9" width="32" height="6" rx="1" fill={C.cream} />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M${22 + i * 8} 9 h4 l-3 6 h-4 Z`} fill={C.ink} />
        ))}
      </g>
    </>
  );
}

/** Influencer marketing (the old Reels floor): a phone plays a reel while hearts float up off it. */
function Reels() {
  return (
    <>
      <rect x="26" y="5" width="20" height="34" rx="4" fill={C.ink} />
      <rect x="28" y="8" width="16" height="28" rx="2.4" fill={C.terra} />
      <path className="fh-play" d="M33.5 17 L40.5 22 L33.5 27 Z" fill={C.cream} />
      <rect x="30" y="31.5" width="12" height="1.8" rx="0.9" fill={C.cream} opacity="0.6" />
      <rect className="fh-progress" x="30" y="31.5" width="12" height="1.8" rx="0.9" fill={C.mustard} />
      <g transform="translate(48 22)"><path className="fh-heart" d={HEART} fill={C.red} /></g>
      <g transform="translate(52 26) scale(0.8)"><path className="fh-heart fh-d2" d={HEART} fill={C.mustard} /></g>
      <g transform="translate(46 28) scale(0.7)"><path className="fh-heart fh-d3" d={HEART} fill={C.red} /></g>
    </>
  );
}

/** AI services: on a monitor, a layout is generated: a scan passes down the screen and the design's blocks compose one by one; the AI chip glows. */
function AiCreatives() {
  return (
    <>
      {/* the monitor on its stand */}
      <rect x="31" y="34" width="10" height="5" fill={C.inkSoft} />
      <rect x="24" y="39" width="24" height="2.4" rx="1.2" fill={C.ink} />
      <rect x="10" y="4" width="52" height="31" rx="2.6" fill={C.ink} />
      <rect x="13" y="7" width="46" height="25" rx="1" fill={C.cream} />
      <defs>
        <clipPath id="fh-ai-screen">
          <rect x="13" y="7" width="46" height="25" rx="1" />
        </clipPath>
      </defs>
      <g clipPath="url(#fh-ai-screen)">
        {/* the layout composing: header, hero image, two text columns, a button */}
        <rect className="fh-block fh-d1" x="16" y="10" width="26" height="3" rx="1" fill={C.inkSoft} />
        <rect className="fh-block fh-d2" x="16" y="15" width="20" height="13" rx="1" fill={C.terra} />
        <rect className="fh-block fh-d3" x="39" y="15" width="17" height="2" rx="1" fill={C.inkSoft} opacity="0.6" />
        <rect className="fh-block fh-d3" x="39" y="19" width="14" height="2" rx="1" fill={C.inkSoft} opacity="0.45" />
        <rect className="fh-block fh-d4" x="39" y="24" width="10" height="4" rx="2" fill={C.mustard} />
        {/* the scan */}
        <rect className="fh-scan" x="13" y="6" width="46" height="2.4" fill={C.sage} opacity="0.85" />
      </g>
      {/* the AI chip */}
      <g className="fh-chip">
        <rect x="47" y="1" width="16" height="8" rx="4" fill={C.forest} />
        <text x="55" y="6.9" textAnchor="middle" fontSize="5.4" fontWeight="800" fill={C.cream} className="font-inter">AI</text>
      </g>
    </>
  );
}

/** Newspaper ads: a newspaper unfolds, then gets stamped NEW. */
function Print() {
  return (
    <>
      <g className="fh-paper">
        <rect x="14" y="7" width="44" height="31" rx="1.5" fill={C.paper} />
        <rect x="18" y="11" width="36" height="5" rx="1" fill={C.inkSoft} />
        <rect x="18" y="19" width="16" height="11" rx="1" fill={C.terra} />
        {[19, 22.5, 26, 29.5].map((y) => (
          <rect key={y} x="37" y={y} width="17" height="1.8" rx="0.9" fill={C.inkSoft} opacity="0.45" />
        ))}
        <rect x="18" y="33" width="36" height="1.8" rx="0.9" fill={C.inkSoft} opacity="0.35" />
        <path d="M36 7 V38" stroke={C.inkSoft} strokeOpacity="0.15" strokeWidth="1" />
      </g>
      <g className="fh-stamp">
        <rect x="44" y="24" width="20" height="10" rx="1.5" fill="none" stroke={C.red} strokeWidth="1.6" transform="rotate(-12 54 29)" />
        <text x="54" y="31.6" textAnchor="middle" fontSize="6.6" fontWeight="800" fill={C.red} transform="rotate(-12 54 29)" className="font-inter">NEW</text>
      </g>
    </>
  );
}

/** Radio: an on-air mic sends out sound waves. */
function Radio() {
  return (
    <>
      <g className="fh-mic">
        <rect x="17" y="7" width="13" height="20" rx="6.5" fill={C.terra} />
        {[11, 15, 19, 23].map((y) => (
          <rect key={y} x="19" y={y} width="9" height="1.4" rx="0.7" fill={C.cream} opacity="0.55" />
        ))}
        <path d="M14 20 a9.5 9.5 0 0 0 19 0" fill="none" stroke={C.ink} strokeWidth="2" strokeLinecap="round" />
        <rect x="22.5" y="29" width="2" height="6" fill={C.ink} />
        <rect x="17" y="35" width="13" height="2.5" rx="1.2" fill={C.ink} />
      </g>
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          className={`fh-wave fh-d${i + 1}`}
          d={`M${38 + i * 7} ${11 - i * 3} q ${6 + i * 2} ${9 + i * 3} 0 ${18 + i * 6}`}
          fill="none"
          stroke={[C.mustard, C.terra, C.sage][i]}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      ))}
    </>
  );
}

/** Web design & development: a browser window: the code types in line by line, the caret blinks and the settings gear turns. */
function Web() {
  const gear = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    return `M${(55 + Math.cos(a) * 6.2).toFixed(2)} ${(11 + Math.sin(a) * 6.2).toFixed(2)}`;
  });
  return (
    <>
      {/* the settings gear, behind the window */}
      <g className="fh-gear">
        {gear.map((d, i) => (
          <path key={i} d={`${d} l0 0`} stroke={C.terra} strokeWidth="4.2" strokeLinecap="round" />
        ))}
        <circle cx="55" cy="11" r="6.4" fill={C.terra} />
        <circle cx="55" cy="11" r="2.6" fill={C.cream} />
      </g>
      {/* the browser window */}
      <rect x="8" y="9" width="46" height="31" rx="2.4" fill={C.ink} />
      <rect x="8" y="9" width="46" height="6" rx="2.4" fill={C.mustard} />
      <rect x="8" y="12.5" width="46" height="2.5" fill={C.mustard} />
      {[12, 16, 20].map((x) => (
        <circle key={x} cx={x} cy="12" r="1.1" fill={C.cream} />
      ))}
      {/* the code: </> and lines typing in */}
      <text x="12" y="23.4" fontSize="6.4" fontWeight="800" fill={C.mustard} className="font-inter">{"</>"}</text>
      <rect className="fh-block fh-d1" x="27" y="19.4" width="20" height="2" rx="1" fill={C.terra} />
      <rect className="fh-block fh-d2" x="12" y="26" width="26" height="2" rx="1" fill={C.cream} opacity="0.75" />
      <rect className="fh-block fh-d3" x="15" y="30.5" width="20" height="2" rx="1" fill={C.sage} />
      <rect className="fh-block fh-d4" x="12" y="35" width="14" height="2" rx="1" fill={C.cream} opacity="0.6" />
      <rect className="fh-caret" x="28" y="34.4" width="1.3" height="3.2" fill={C.cream} />
    </>
  );
}

/** Celebrity endorsements (the old artist management floor): a talent contract: the signature writes itself on the line, then the SIGNED seal is pressed on. */
function Artists() {
  return (
    <>
      {/* the contract */}
      <rect x="12" y="3" width="40" height="38" rx="1.6" fill={C.cream} />
      <rect x="12" y="3" width="40" height="38" rx="1.6" fill="none" stroke={C.inkSoft} strokeOpacity="0.25" strokeWidth="1" />
      {/* the artist's profile: photo and name */}
      <rect x="16" y="7" width="9" height="10" rx="1" fill={C.sage} />
      <circle cx="20.5" cy="10.6" r="2.2" fill={C.cream} />
      <path d="M16.6 17 a3.9 3.6 0 0 1 7.8 0Z" fill={C.cream} />
      <rect x="28" y="8" width="18" height="2.4" rx="1.2" fill={C.ink} />
      <rect x="28" y="12.6" width="13" height="1.8" rx="0.9" fill={C.inkSoft} opacity="0.5" />
      {/* the terms */}
      {[21, 24.5, 28].map((y, i) => (
        <rect key={y} x="16" y={y} width={[32, 28, 30][i]} height="1.6" rx="0.8" fill={C.inkSoft} opacity="0.4" />
      ))}
      {/* the signing line and the signature */}
      <rect x="16" y="37" width="22" height="0.9" fill={C.inkSoft} opacity="0.6" />
      <path className="fh-sign" d="M17 35.5 c2-4 3.4-4 3.2-0.6 c-0.2 2.6 1.6-3.4 3.6-3.2 c1.6 0.2 0.4 3 1.8 3.2 c1.6 0.2 2.4-2.6 4-2.2 c1.2 0.3 0.6 2.2 2 2.2 c1.4 0 2.6-1.4 4-1.6" pathLength={100} fill="none" stroke={C.blue} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      {/* the seal */}
      <g className="fh-seal">
        <circle cx="50" cy="35" r="8.5" fill={C.red} />
        <circle cx="50" cy="35" r="6.6" fill="none" stroke={C.cream} strokeWidth="0.8" strokeDasharray="1.4 1" />
        <path d="M46.6 35.2 l2.2 2.3 4.4-5" fill="none" stroke={C.cream} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </>
  );
}

/** Digital marketing: bars grow and a trend arrow climbs over them. */
function Digital() {
  return (
    <>
      <rect x="12" y="38" width="48" height="1.6" rx="0.8" fill={C.inkSoft} opacity="0.5" />
      {[
        [16, 12, C.sage], [28, 18, C.forest], [40, 24, C.mustard], [52, 31, C.terra],
      ].map(([x, h, c], i) => (
        <rect key={i} className={`fh-bar fh-d${i + 1}`} x={x as number} y={38 - (h as number)} width="8" height={h as number} rx="1.2" fill={c as string} />
      ))}
      <path className="fh-trend" d="M12 30 L24 24 L34 26 L50 12 L58 7" pathLength={100} fill="none" stroke={C.red} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path className="fh-arrowhead" d="M53.5 5.5 L60 5 L58.6 11.2 Z" fill={C.red} />
    </>
  );
}

/** Content marketing: an article writes itself line by line, the pencil bobs, a heart floats off it. */
function Content() {
  return (
    <>
      <rect x="10" y="6" width="38" height="33" rx="2" fill={C.cream} />
      <rect x="14" y="10" width="14" height="10" rx="1" fill={C.sage} />
      <path d="M14 20 l5-5 4 3 5-5 V20 Z" fill={C.forest} />
      {[
        [31, 11, 13], [31, 15, 10], [14, 24, 30], [14, 28, 26], [14, 32, 20],
      ].map(([x, y, w], i) => (
        <rect key={i} className={`fh-block fh-d${Math.min(i + 1, 4)}`} x={x} y={y} width={w} height="2" rx="1" fill={i < 2 ? C.terra : C.inkSoft} opacity={i < 2 ? 1 : 0.55} />
      ))}
      <g className="fh-pencil">
        <path d="M52 34 L62 14 L66 16 L56 36 Z" fill={C.mustard} />
        <path d="M52 34 L56 36 L52.6 39 Z" fill={C.ink} />
        <path d="M62 14 L63.4 11.2 L67.4 13.2 L66 16 Z" fill={C.terra} />
      </g>
      <path className="fh-heart" transform="translate(42 2)" d={HEART} fill={C.red} />
    </>
  );
}

/** 3D rendering: a wireframe cube draws itself edge by edge, its corners pop, then it turns. */
function Rendering() {
  const p = { a: [36, 6], b: [52, 14], c: [36, 22], d: [20, 14], e: [36, 38], f: [52, 30], g: [20, 30] } as const;
  const edges = [["a", "b"], ["b", "c"], ["c", "d"], ["d", "a"], ["c", "e"], ["b", "f"], ["d", "g"], ["g", "e"], ["e", "f"]] as const;
  return (
    <g className="fh-turn">
      <path d="M36 22 L52 14 L52 30 L36 38 Z" fill={C.sage} opacity="0.55" />
      <path d="M36 22 L20 14 L20 30 L36 38 Z" fill={C.mustard} opacity="0.5" />
      <path d="M36 6 L52 14 L36 22 L20 14 Z" fill={C.cream} />
      {edges.map(([from, to], i) => (
        <path key={i} className="fh-edge" d={`M${p[from][0]} ${p[from][1]} L${p[to][0]} ${p[to][1]}`} pathLength={100} stroke={C.blue} strokeWidth="1.6" strokeLinecap="round" />
      ))}
      {Object.values(p).map(([x, y], i) => (
        <circle key={i} className="fh-vertex" cx={x} cy={y} r="1.7" fill={C.red} />
      ))}
    </g>
  );
}

/** Each service's prop (by its page's slug); most were drawn for the old floors and moved with their services. */
const SCENES: Record<FloorSlug, ComponentType> = {
  "newspaper-ad-services": Print,
  radio: Radio,
  "content-marketing": Content,
  "web-designing-and-development": Web,
  "celebrity-endorsements": Artists,
  "digital-marketing": Digital,
  "creative-services": Films,
  "influencer-marketing-agency": Reels,
  "3d-rendering-services": Rendering,
  "ai-services": AiCreatives,
};

/** The hover scene for one floor (by its service), placed at the right of its row. */
export function FloorHoverArt({ slug, className }: { slug: FloorSlug; className?: string }) {
  const Scene = SCENES[slug];
  if (!Scene) return null;
  return (
    <svg data-floor-art={slug} viewBox="0 0 72 44" aria-hidden="true" className={className}>
      <Scene />
    </svg>
  );
}
