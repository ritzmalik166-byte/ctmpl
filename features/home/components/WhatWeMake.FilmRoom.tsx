/**
 * Floor 1's brand-film studio round the camera operator (drawn in the car's
 * 433 × 580 room, softbox lights on both sides, the floor line at about y 490):
 * a wall TV playing an ad (its progress bar runs: `data-part="tv-progress"`),
 * a framed award, a storyboard pinned up, a clapperboard swinging on a hook
 * (`data-part="hook-clap"`), a director's chair, and film cans with a reel that
 * turns (`data-part="reel"`).
 */

const C = {
  ink: "#1f2226", inkSoft: "#4a4f55", screen: "#0f1418", paper: "#f7f2e8", cream: "#efe6d4", wood: "#8a6440",
  canvas: "#2b2f33", terra: "#c8714f", red: "#d9493a", mustard: "#e8b44c", sage: "#8fb59a", blue: "#4f7fae", gold: "#d9a640", steel: "#9aa1a8",
};

function Shadow({ x, y, w, h, r = 0 }: { x: number; y: number; w: number; h: number; r?: number }) {
  return <rect x={x + 2} y={y + 3} width={w} height={h} rx={r} fill="#000" opacity="0.28" filter="url(#fr-blur)" />;
}

function WallTv() {
  // a slim TV on the wall, playing a brand film: a sunset spot, a play button, the progress bar
  const x = 12, y = 14, w = 84, h = 52;
  return (
    <g>
      <Shadow x={x - 3} y={y - 3} w={w + 6} h={h + 6} r={3} />
      <rect x={x - 3} y={y - 3} width={w + 6} height={h + 6} rx="3" fill={C.ink} />
      <rect x={x} y={y} width={w} height={h} fill="url(#fr-spot)" />
      <circle cx={x + 62} cy={y + 18} r="8" fill={C.paper} opacity="0.9" />
      <path d={`M${x} ${y + h} L${x + 22} ${y + 30} L${x + 40} ${y + 42} L${x + 60} ${y + 26} L${x + w} ${y + 44} V${y + h} Z`} fill="#3e5a4a" />
      <circle cx={x + 30} cy={y + 24} r="9" fill="#000" opacity="0.35" />
      <path d={`M${x + 27} ${y + 19} L${x + 35} ${y + 24} L${x + 27} ${y + 29} Z`} fill={C.paper} />
      <rect x={x + 4} y={y + h - 6} width={w - 8} height="2.4" rx="1.2" fill={C.paper} opacity="0.35" />
      <rect data-part="tv-progress" x={x + 4} y={y + h - 6} width={w - 8} height="2.4" rx="1.2" fill={C.red} />
      <circle cx={x + w - 6} cy={y + 6} r="2.4" fill={C.red} />
    </g>
  );
}

function Award() {
  // a framed award for the best TV commercial: a gold statuette between laurels
  const x = 342, y = 12, w = 78, h = 82;
  return (
    <g>
      <Shadow x={x} y={y} w={w} h={h} />
      <rect x={x} y={y} width={w} height={h} fill={C.ink} />
      <rect x={x + 4} y={y + 4} width={w - 8} height={h - 8} fill={C.cream} />
      {/* the laurels */}
      {[-1, 1].map((s) => (
        <g key={s}>
          {[0, 1, 2, 3].map((i) => (
            <ellipse key={i} cx={x + w / 2 + s * (14 + i * 1.5)} cy={y + 46 - i * 8} rx="2.6" ry="5" transform={`rotate(${s * (35 - i * 8)} ${x + w / 2 + s * (14 + i * 1.5)} ${y + 46 - i * 8})`} fill={C.gold} />
          ))}
        </g>
      ))}
      {/* the statuette */}
      <circle cx={x + w / 2} cy={y + 20} r="4.4" fill={C.gold} />
      <path d={`M${x + w / 2 - 4} ${y + 25} h8 l-1.6 18 h-4.8 Z`} fill={C.gold} />
      <rect x={x + w / 2 - 7} y={y + 43} width="14" height="4" rx="1" fill={C.wood} />
      <rect x={x + 12} y={y + 56} width={w - 24} height="3.6" rx="1.8" fill={C.ink} />
      <rect x={x + 18} y={y + 63} width={w - 36} height="2.6" rx="1.3" fill={C.inkSoft} opacity="0.6" />
      <text x={x + w / 2} y={y + 75} textAnchor="middle" fontSize="6.4" fontWeight="800" fill={C.terra} className="font-inter" letterSpacing="1">BEST TV AD</text>
    </g>
  );
}

function Storyboard() {
  // a storyboard pinned up: three frames with their notes
  const x = 292, y = 252, w = 64, h = 112;
  const frames = [
    <g key="a"><circle cx={x + 40} cy={y + 18} r="5" fill={C.mustard} /><path d={`M${x + 8} ${y + 32} L${x + 22} ${y + 22} L${x + 32} ${y + 28} L${x + 44} ${y + 20} L${x + 56} ${y + 30} V${y + 34} H${x + 8} Z`} fill={C.sage} /></g>,
    <g key="b"><circle cx={x + 26} cy={y + 50} r="5" fill={C.inkSoft} /><path d={`M${x + 18} ${y + 64} q8 -12 16 0`} fill={C.terra} /><rect x={x + 38} y={y + 46} width="12" height="16" rx="2" fill={C.blue} /></g>,
    <g key="c"><rect x={x + 18} y={y + 80} width="28" height="12" rx="2" fill={C.terra} /><rect x={x + 22} y={y + 84} width="20" height="3" rx="1.5" fill={C.paper} /></g>,
  ];
  return (
    <g transform={`rotate(3 ${x + w / 2} ${y})`}>
      <Shadow x={x} y={y} w={w} h={h} />
      <rect x={x} y={y} width={w} height={h} fill={C.paper} />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={x + 6} y={y + 6 + i * 34} width={w - 12} height="30" fill="none" stroke={C.ink} strokeWidth="1.2" />
      ))}
      {frames}
      <circle cx={x + w / 2} cy={y + 2} r="3.2" fill={C.red} />
    </g>
  );
}

function HookClap() {
  // a clapperboard hanging on a wall hook (it swings)
  const x = 100, y = 250;
  return (
    <g>
      <circle cx={x + 24} cy={y} r="2.6" fill={C.steel} />
      <g data-part="hook-clap">
        <path d={`M${x + 24} ${y} L${x + 10} ${y + 16} M${x + 24} ${y} L${x + 38} ${y + 16}`} stroke={C.steel} strokeWidth="1.2" />
        <rect x={x} y={y + 22} width="48" height="34" rx="2" fill={C.ink} />
        <rect x={x + 5} y={y + 30} width="22" height="2.4" rx="1.2" fill={C.paper} opacity="0.75" />
        <rect x={x + 5} y={y + 36} width="16" height="2.4" rx="1.2" fill={C.paper} opacity="0.55" />
        <rect x={x + 5} y={y + 42} width="26" height="2.4" rx="1.2" fill={C.paper} opacity="0.4" />
        <rect x={x} y={y + 15} width="48" height="7" fill={C.paper} />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M${x + 4 + i * 12} ${y + 15} h6 l-4 7 h-6 Z`} fill={C.ink} />
        ))}
      </g>
    </g>
  );
}

function DirectorChair() {
  // a canvas director's chair, DIRECTOR on its back
  const x = 14, y = 462;
  return (
    <g>
      <path d={`M${x + 8} ${y + 112} L${x + 78} ${y + 52} M${x + 78} ${y + 112} L${x + 8} ${y + 52}`} stroke={C.wood} strokeWidth="5" strokeLinecap="round" />
      <rect x={x + 4} y={y} width="5" height="112" rx="2" fill={C.wood} />
      <rect x={x + 77} y={y} width="5" height="112" rx="2" fill={C.wood} />
      <rect x={x + 4} y={y + 6} width="78" height="24" rx="2" fill={C.canvas} />
      <text x={x + 43} y={y + 22} textAnchor="middle" fontSize="9.5" fontWeight="900" fill={C.mustard} className="font-inter" letterSpacing="1.5">DIRECTOR</text>
      <rect x={x} y={y + 48} width="86" height="10" rx="2" fill={C.canvas} />
      <rect x={x - 4} y={y + 38} width="16" height="5" rx="2" fill={C.wood} />
      <rect x={x + 74} y={y + 38} width="16" height="5" rx="2" fill={C.wood} />
    </g>
  );
}

function FilmCans() {
  // a stack of film cans, a reel turning on top
  const cx = 384, base = 572;
  return (
    <g>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <ellipse cx={cx + (i % 2 ? 3 : -2)} cy={base - i * 12} rx="40" ry="9" fill={["#3a3f45", "#4a5058", "#5a6169"][i]} />
          <rect x={cx - 40 + (i % 2 ? 3 : -2)} y={base - i * 12 - 9} width="80" height="9" fill={["#3a3f45", "#4a5058", "#5a6169"][i]} />
          <ellipse cx={cx + (i % 2 ? 3 : -2)} cy={base - i * 12 - 9} rx="40" ry="9" fill={["#5a6169", "#6c747d", "#808892"][i]} />
          <rect x={cx - 16 + (i % 2 ? 3 : -2)} y={base - i * 12 - 7} width="32" height="4" rx="2" fill={[C.terra, C.mustard, C.sage][i]} />
        </g>
      ))}
      {/* the reel standing on them */}
      <g data-part="reel">
        <circle cx={cx} cy={base - 74} r="30" fill={C.ink} />
        <circle cx={cx} cy={base - 74} r="26" fill="#2f3439" />
        {[0, 1, 2, 3, 4].map((i) => {
          const a = (i / 5) * Math.PI * 2;
          return <circle key={i} cx={cx + Math.cos(a) * 15} cy={base - 74 + Math.sin(a) * 15} r="6.6" fill="#525962" />;
        })}
        <circle cx={cx} cy={base - 74} r="4.4" fill={C.steel} />
      </g>
      <path d={`M${cx + 28} ${base - 62} q14 14 22 40`} fill="none" stroke="#2f3439" strokeWidth="5" />
    </g>
  );
}

export function FilmRoom() {
  return (
    <svg viewBox="0 0 433 580" className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
      <defs>
        <filter id="fr-blur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2.4" />
        </filter>
        <linearGradient id="fr-spot" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f0a77f" />
          <stop offset="1" stopColor="#f5d08c" />
        </linearGradient>
      </defs>
      <WallTv />
      <Award />
      <Storyboard />
      <HookClap />
      <DirectorChair />
      <FilmCans />
    </svg>
  );
}
