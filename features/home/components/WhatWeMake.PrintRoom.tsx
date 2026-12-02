import type { ReactNode } from "react";

/**
 * Floor 4's print-agency wall round the reader (drawn in the 880 × 1180
 * background, the floor line at y 990; the middle stays clear for him): a
 * drying line with fresh prints pegged on it (they sway: `data-part="print-hang"`),
 * a magazine cover clipped to the wall, a full-page newspaper ad, fanned
 * business cards on the left paper stack and a swatch fan on the right one.
 */

const C = {
  ink: "#2d2c27", inkSoft: "#5b544b", paper: "#fbf7ee", cream: "#f3e9d6", kraft: "#c9a77a", wood: "#b88a5a",
  terra: "#c8714f", red: "#b84530", mustard: "#e8b44c", sage: "#8fb59a", forest: "#4f7a5e", blue: "#2f5d8a", pink: "#e9a39a",
};

/** A soft paper shadow under a sheet. */
function Shadow({ x, y, w, h, r = 0 }: { x: number; y: number; w: number; h: number; r?: number }) {
  return <rect x={x + 3} y={y + 5} width={w} height={h} rx={r} fill="#6b4a2a" opacity="0.22" filter="url(#pr-blur)" />;
}

/** A wooden peg at (x, y): the top of a hanging print. */
function Peg({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x - 3.5} y={y - 9} width="7" height="20" rx="2" fill={C.wood} />
      <rect x={x - 0.6} y={y - 9} width="1.2" height="20" fill="#7a5530" />
      <circle cx={x} cy={y - 1} r="2" fill="#8d949b" />
    </g>
  );
}

/** One print on the line, hanging from two pegs at its top corners: art drawn by `children` in its box. */
function Hanging({ x, y, w, h, rot, children }: { x: number; y: number; w: number; h: number; rot: number; children: ReactNode }) {
  return (
    <g data-part="print-hang">
      <g transform={`rotate(${rot} ${x + w / 2} ${y})`}>
        <Shadow x={x} y={y} w={w} h={h} />
        <rect x={x} y={y} width={w} height={h} fill={C.paper} />
        {children}
        <Peg x={x + 12} y={y + 2} />
        <Peg x={x + w - 12} y={y + 2} />
      </g>
    </g>
  );
}

export function PrintRoom() {
  return (
    <svg viewBox="0 0 880 1180" className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
      <defs>
        <filter id="pr-blur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <linearGradient id="pr-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f1b48f" />
          <stop offset="1" stopColor="#f6d79a" />
        </linearGradient>
        <linearGradient id="pr-cover" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2f5d8a" />
          <stop offset="1" stopColor="#1f3f60" />
        </linearGradient>
      </defs>

      {/* ---- the drying line, with fresh prints pegged on it ---- */}
      <path d="M18 298 Q 440 340 862 298" fill="none" stroke="#7a6a58" strokeWidth="2" />
      {/* a typographic poster */}
      <Hanging x={34} y={303} w={112} h={150} rot={-2}>
        <rect x={42} y={311} width={96} height={86} fill={C.terra} />
        <circle cx={112} cy={340} r={22} fill={C.mustard} />
        <text x={46} y={385} fontSize="30" fontWeight="900" fill={C.paper} className="font-inter" letterSpacing="-1">BOLD</text>
        <rect x={42} y={407} width={70} height={6} rx={3} fill={C.ink} />
        <rect x={42} y={419} width={52} height={5} rx={2.5} fill={C.inkSoft} opacity="0.5" />
        <rect x={42} y={431} width={34} height={12} rx={6} fill={C.red} />
      </Hanging>
      {/* a flyer with a landscape */}
      <Hanging x={160} y={308} w={86} h={118} rot={2.5}>
        <rect x={166} y={316} width={74} height={58} fill="url(#pr-sky)" />
        <circle cx={218} cy={334} r={9} fill={C.paper} />
        <path d="M166 374 L190 350 L206 362 L224 344 L240 360 V374 Z" fill={C.forest} />
        <rect x={166} y={382} width={60} height={6} rx={3} fill={C.ink} />
        <rect x={166} y={394} width={44} height={4} rx={2} fill={C.inkSoft} opacity="0.5" />
        <rect x={166} y={403} width={50} height={4} rx={2} fill={C.inkSoft} opacity="0.5" />
      </Hanging>
      {/* a product flyer */}
      <Hanging x={636} y={308} w={86} h={118} rot={-2.5}>
        <rect x={642} y={316} width={74} height={62} fill={C.sage} />
        <rect x={668} y={328} width={22} height={40} rx={5} fill={C.paper} />
        <rect x={673} y={322} width={12} height={8} rx={2} fill={C.ink} />
        <rect x={671} y={344} width={16} height={10} rx={2} fill={C.terra} />
        <rect x={642} y={386} width={56} height={6} rx={3} fill={C.ink} />
        <rect x={642} y={398} width={40} height={4} rx={2} fill={C.inkSoft} opacity="0.5" />
        <rect x={690} y={406} width={26} height={12} rx={6} fill={C.mustard} />
      </Hanging>
      {/* an event poster */}
      <Hanging x={734} y={303} w={112} h={150} rot={2}>
        <rect x={742} y={311} width={96} height={134} fill={C.ink} />
        {[0, 1, 2, 3, 4].map((i) => (
          <circle key={i} cx={790} cy={362} r={44 - i * 8} fill="none" stroke={[C.mustard, C.terra, C.pink, C.sage, C.paper][i]} strokeWidth="4" />
        ))}
        <text x={790} y={430} textAnchor="middle" fontSize="17" fontWeight="900" fill={C.paper} className="font-inter" letterSpacing="1">LIVE</text>
      </Hanging>

      {/* ---- a magazine cover, clipped to the wall ---- */}
      <g transform="rotate(-3.5 132 590)">
        <Shadow x={52} y={480} w={160} h={214} />
        <rect x={52} y={480} width={160} height={214} fill="url(#pr-cover)" />
        <text x={64} y={520} fontSize="34" fontWeight="900" fill={C.paper} className="font-inter" letterSpacing="-1.5">STYLE</text>
        <rect x={64} y={530} width={70} height={4} rx={2} fill={C.mustard} />
        {/* the cover model, in paper cut-outs */}
        <circle cx={150} cy={590} r={28} fill="#e3b48f" />
        <path d="M120 584 Q 150 540 180 584 Q 178 560 150 556 Q 122 560 120 584Z" fill="#3a2a22" />
        <path d="M108 694 Q 112 630 150 624 Q 188 630 192 694 Z" fill={C.terra} />
        <rect x={64} y={600} width={46} height={6} rx={3} fill={C.paper} />
        <rect x={64} y={612} width={38} height={4} rx={2} fill={C.paper} opacity="0.7" />
        <rect x={64} y={640} width={40} height={6} rx={3} fill={C.mustard} />
        <rect x={64} y={652} width={34} height={4} rx={2} fill={C.paper} opacity="0.7" />
        {/* the bulldog clip */}
        <rect x={116} y={470} width={32} height={16} rx={3} fill="#3a3d42" />
        <path d="M122 470 V458 H142 V470" fill="none" stroke="#8d949b" strokeWidth="2.4" />
      </g>

      {/* ---- a full-page newspaper ad ---- */}
      <g transform="rotate(3 750 600)">
        <Shadow x={664} y={482} w={176} h={236} />
        <rect x={664} y={482} width={176} height={236} fill={C.cream} />
        <rect x={672} y={490} width={160} height={14} fill={C.ink} />
        <text x={752} y={501} textAnchor="middle" fontSize="10" fontWeight="800" fill={C.cream} className="font-inter" letterSpacing="2">THE DAILY</text>
        <rect x={672} y={510} width={160} height={1.4} fill={C.ink} />
        {/* the ad itself */}
        <rect x={672} y={518} width={160} height={128} fill={C.red} />
        <text x={752} y={566} textAnchor="middle" fontSize="38" fontWeight="900" fill={C.paper} className="font-inter" letterSpacing="-1">50%</text>
        <text x={752} y={592} textAnchor="middle" fontSize="15" fontWeight="800" fill={C.mustard} className="font-inter" letterSpacing="3">OFF</text>
        <rect x={712} y={606} width={80} height={6} rx={3} fill={C.paper} opacity="0.8" />
        <rect x={726} y={620} width={52} height={14} rx={7} fill={C.mustard} />
        {/* the columns round it */}
        {[656, 666, 676, 686, 696, 706].map((y) => (
          <g key={y}>
            <rect x={672} y={y} width={74} height={3.4} rx={1.7} fill={C.inkSoft} opacity="0.45" />
            <rect x={758} y={y} width={74} height={3.4} rx={1.7} fill={C.inkSoft} opacity="0.45" />
          </g>
        ))}
        {/* a pin */}
        <circle cx={752} cy={486} r={6} fill={C.terra} />
        <circle cx={750.5} cy={484.5} r={2} fill="#fff" opacity="0.7" />
      </g>

      {/* ---- on the stacks: fanned business cards (left), a swatch fan (right) ---- */}
      {[-12, -2, 8].map((r, i) => (
        <g key={r} transform={`rotate(${r} 120 778)`}>
          <Shadow x={78} y={752} w={84} h={50} r={3} />
          <rect x={78} y={752} width={84} height={50} rx={3} fill={i === 2 ? C.ink : C.paper} />
          <rect x={88} y={762} width={14} height={14} rx={3} fill={C.terra} />
          <rect x={108} y={764} width={42} height={4} rx={2} fill={i === 2 ? C.paper : C.ink} />
          <rect x={108} y={772} width={30} height={3} rx={1.5} fill={i === 2 ? C.paper : C.inkSoft} opacity="0.6" />
          <rect x={88} y={788} width={60} height={3} rx={1.5} fill={i === 2 ? C.mustard : C.inkSoft} opacity="0.5" />
        </g>
      ))}
      {[C.red, C.terra, C.mustard, C.sage, C.forest, C.blue].map((c, i) => (
        <g key={c} transform={`rotate(${-62 + i * 15} 760 782)`}>
          <rect x={753} y={694} width={20} height={92} rx={4} fill={C.paper} />
          <rect x={753} y={694} width={20} height={58} rx={4} fill={c} />
          <rect x={756} y={758} width={14} height={3} rx={1.5} fill={C.inkSoft} opacity="0.5" />
        </g>
      ))}
      <circle cx={760} cy={782} r={5} fill="#8d949b" />
    </svg>
  );
}
