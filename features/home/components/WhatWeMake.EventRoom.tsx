/**
 * Floor 6's event production round the emcee (drawn in the 880 × 1180 stage:
 * curtains down both sides, the backdrop between x 200 and 668, the stage
 * floor from y 990): a lighting truss with four moving heads sweeping their
 * beams (`data-part="beam"`), an ANNUAL GALA banner with string lights that
 * twinkle (`data-part="bulb"`), warm uplights, an LED strip along the stage
 * edge and two floor monitors.
 */

const C = {
  truss: "#5d636a", trussDark: "#3a3f45", head: "#1c1a1e", gold: "#e5b55a", goldLight: "#f6d78f",
  banner: "#3a1f2b", bannerEdge: "#5a3040", cream: "#fbf2e0", warm: "#ffd88a", red: "#c0392b",
};

const HEADS = [252, 368, 512, 628];

function Truss() {
  // a box truss across the top: two chords and the zig-zag lacing between them
  const y = 72, h = 26, x0 = 170, x1 = 710;
  const lacing = Array.from({ length: Math.floor((x1 - x0) / 26) }, (_, i) => {
    const x = x0 + i * 26;
    return `M${x} ${y} L${x + 13} ${y + h} L${x + 26} ${y}`;
  }).join(" ");
  return (
    <g>
      <rect x={x0} y={y - 2} width={x1 - x0} height="5" rx="2.5" fill={C.truss} />
      <rect x={x0} y={y + h - 2} width={x1 - x0} height="5" rx="2.5" fill={C.truss} />
      <path d={lacing} fill="none" stroke={C.trussDark} strokeWidth="2.2" />
    </g>
  );
}

function MovingHead({ x }: { x: number }) {
  const y = 104;
  return (
    <g>
      {/* its beam: a soft warm cone (sweeps from the head) */}
      <g data-part="beam">
        <path d={`M${x - 10} ${y + 22} L${x - 70} ${y + 520} L${x + 70} ${y + 520} L${x + 10} ${y + 22} Z`} fill="url(#er-beam)" />
      </g>
      <rect x={x - 3} y={y - 8} width="6" height="10" fill={C.trussDark} />
      <path d={`M${x - 18} ${y} h36 l-4 10 h-28 Z`} fill={C.head} />
      <rect x={x - 13} y={y + 8} width="26" height="18" rx="6" fill={C.head} />
      <ellipse cx={x} cy={y + 24} rx="10" ry="3.6" fill={C.goldLight} />
    </g>
  );
}

function Banner() {
  // the event banner hung across the backdrop, string lights along its foot
  const x = 226, y = 136, w = 428, h = 92;
  const bulbs = Array.from({ length: 17 }, (_, i) => {
    const t = i / 16;
    return { cx: x + 6 + t * (w - 12), cy: y + h + 16 + Math.sin(t * Math.PI) * 14 };
  });
  return (
    <g>
      <rect x={x + 4} y={y + 6} width={w} height={h} fill="#000" opacity="0.35" filter="url(#er-blur)" />
      <rect x={x} y={y} width={w} height={h} fill={C.banner} />
      <rect x={x + 6} y={y + 6} width={w - 12} height={h - 12} fill="none" stroke={C.gold} strokeWidth="2" />
      <text x={x + w / 2} y={y + 44} textAnchor="middle" fontSize="30" fontWeight="900" fill={C.goldLight} className="font-inter" letterSpacing="6">ANNUAL GALA</text>
      <rect x={x + w / 2 - 70} y={y + 54} width="140" height="1.6" fill={C.gold} />
      <text x={x + w / 2} y={y + 74} textAnchor="middle" fontSize="13" fontWeight="700" fill={C.cream} className="font-inter" letterSpacing="5">AWARDS · DINNER · 2026</text>
      {/* the string of lights */}
      <path d={`M${x} ${y + h + 10} Q ${x + w / 2} ${y + h + 40} ${x + w} ${y + h + 10}`} fill="none" stroke="#2a2a2a" strokeWidth="1.4" />
      {bulbs.map(({ cx, cy }, i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r="7" fill={C.warm} opacity="0.35" filter="url(#er-blur)" />
          <circle data-part="bulb" cx={cx} cy={cy} r="3.4" fill={C.warm} />
        </g>
      ))}
    </g>
  );
}

function StageFront() {
  // the LED strip along the stage edge, warm uplights at the corners, two floor monitors
  return (
    <g>
      <rect x="0" y="992" width="880" height="5" fill={C.warm} opacity="0.85" />
      <rect x="0" y="988" width="880" height="14" fill={C.warm} opacity="0.25" filter="url(#er-blur)" />
      {[214, 666].map((x) => (
        <g key={x}>
          <path d={`M${x - 8} 990 L${x - 60} 640 L${x + 60} 640 L${x + 8} 990 Z`} fill="url(#er-up)" />
          <rect x={x - 14} y="984" width="28" height="14" rx="3" fill={C.head} />
          <ellipse cx={x} cy="985" rx="10" ry="3" fill={C.warm} />
        </g>
      ))}
      {[[250, 1], [630, -1]].map(([x, s]) => (
        <g key={x} transform={`translate(${x} 1046) scale(${s} 1)`}>
          <path d="M-46 30 L-36 -8 L44 -8 L46 30 Z" fill="#141316" />
          <path d="M-32 -2 L38 -2 L40 22 L-40 22 Z" fill="#2b292e" />
          <rect x="-28" y="4" width="62" height="12" rx="2" fill="#1d1b20" />
        </g>
      ))}
    </g>
  );
}

export function EventRoom() {
  return (
    <svg viewBox="0 0 880 1180" className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
      <defs>
        <filter id="er-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <linearGradient id="er-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe3a6" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffe3a6" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="er-up" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#ffcf7a" stopOpacity="0.45" />
          <stop offset="1" stopColor="#ffcf7a" stopOpacity="0" />
        </linearGradient>
      </defs>
      <Banner />
      {HEADS.map((x) => (
        <MovingHead key={x} x={x} />
      ))}
      <Truss />
      <StageFront />
    </svg>
  );
}
