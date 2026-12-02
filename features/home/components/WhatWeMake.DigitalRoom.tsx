/**
 * Floor 8's digital-marketing wall round the strategist (drawn in the 880 × 1180
 * background: the chart board fills the upper wall, the floor line at y 990):
 * a search bar ranked #1 above the board (its caret blinks: `data-part="caret"`),
 * a performance card with CTR, ROAS and a reach donut (the donut fills:
 * `data-part="donut"`), and a phone running a social ad with likes, comments
 * and a lead floating up off it (`data-part="notif"`).
 */

const C = {
  ink: "#22302e", inkSoft: "#55625f", card: "#fbf8f1", screen: "#1d2b2a", teal: "#2f6f68", mint: "#6fc3ac",
  terra: "#c8714f", red: "#d9493a", mustard: "#e8b44c", sage: "#8fb59a", pink: "#e98a9a", blue: "#4f7fae",
};

function Shadow({ x, y, w, h, r = 0 }: { x: number; y: number; w: number; h: number; r?: number }) {
  return <rect x={x + 3} y={y + 6} width={w} height={h} rx={r} fill="#2b3a37" opacity="0.2" filter="url(#dr-blur)" />;
}

function SearchBar() {
  const x = 150, y = 22, w = 580, h = 56;
  return (
    <g>
      <Shadow x={x} y={y} w={w} h={h} r={28} />
      <rect x={x} y={y} width={w} height={h} rx="28" fill={C.card} />
      <circle cx={x + 34} cy={y + 26} r="11" fill="none" stroke={C.inkSoft} strokeWidth="3.4" />
      <path d={`M${x + 42} ${y + 34} l9 9`} stroke={C.inkSoft} strokeWidth="3.6" strokeLinecap="round" />
      <text x={x + 64} y={y + 36} fontSize="22" fontWeight="600" fill={C.ink} className="font-inter">creative agency near me</text>
      <rect data-part="caret" x={x + 330} y={y + 16} width="2.4" height="26" fill={C.ink} />
      {/* ranked #1 */}
      <rect x={x + w - 112} y={y + 10} width="98" height="36" rx="18" fill={C.teal} />
      <text x={x + w - 63} y={y + 34} textAnchor="middle" fontSize="18" fontWeight="800" fill={C.card} className="font-inter">#1 RANK</text>
    </g>
  );
}

function PerformanceCard() {
  const x = 28, y = 730, w = 300, h = 196;
  const r = 40, cx = x + w - 66, cy = y + 112, len = 2 * Math.PI * r;
  return (
    <g transform={`rotate(-2 ${x + w / 2} ${y})`}>
      <Shadow x={x} y={y} w={w} h={h} r={14} />
      <rect x={x} y={y} width={w} height={h} rx="14" fill={C.card} />
      <text x={x + 20} y={y + 34} fontSize="15" fontWeight="800" fill={C.ink} className="font-inter" letterSpacing="1.5">CAMPAIGN</text>
      <circle cx={x + w - 22} cy={y + 29} r="5" fill={C.mint} />
      {/* KPIs */}
      {[
        ["CTR", "4.8%", "▲ 32%"],
        ["ROAS", "3.6x", "▲ 18%"],
        ["LEADS", "1,240", "▲ 41%"],
      ].map(([k, v, d], i) => (
        <g key={k}>
          <text x={x + 20} y={y + 70 + i * 40} fontSize="11" fontWeight="700" fill={C.inkSoft} className="font-inter" letterSpacing="1">{k}</text>
          <text x={x + 20} y={y + 90 + i * 40} fontSize="20" fontWeight="800" fill={C.ink} className="font-inter">{v}</text>
          <text x={x + 98} y={y + 90 + i * 40} fontSize="12" fontWeight="800" fill={C.teal} className="font-inter">{d}</text>
        </g>
      ))}
      {/* reach donut */}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#e7e1d4" strokeWidth="14" />
      <circle
        data-part="donut"
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke={C.terra}
        strokeWidth="14"
        strokeLinecap="round"
        strokeDasharray={`${len * 0.72} ${len}`}
        transform={`rotate(-90 ${cx} ${cy})`}
      />
      <text x={cx} y={cy + 2} textAnchor="middle" fontSize="18" fontWeight="800" fill={C.ink} className="font-inter">72%</text>
      <text x={cx} y={cy + 18} textAnchor="middle" fontSize="9.5" fontWeight="700" fill={C.inkSoft} className="font-inter" letterSpacing="1">REACH</text>
    </g>
  );
}

function SocialPhone() {
  const x = 660, y = 700, w = 150, h = 270;
  return (
    <g transform={`rotate(4 ${x + w / 2} ${y + h / 2})`}>
      <Shadow x={x} y={y} w={w} h={h} r={22} />
      <rect x={x} y={y} width={w} height={h} rx="22" fill={C.ink} />
      <rect x={x + 8} y={y + 10} width={w - 16} height={h - 20} rx="15" fill={C.card} />
      <circle cx={x + 26} cy={y + 30} r="9" fill={C.terra} />
      <rect x={x + 40} y={y + 24} width="62" height="6" rx="3" fill={C.ink} />
      <rect x={x + 40} y={y + 34} width="40" height="4" rx="2" fill={C.inkSoft} opacity="0.5" />
      {/* the ad */}
      <rect x={x + 16} y={y + 48} width={w - 32} height="118" rx="6" fill="url(#dr-ad)" />
      <circle cx={x + 104} cy={y + 76} r="13" fill={C.card} opacity="0.85" />
      <path d={`M${x + 16} ${y + 166} L${x + 52} ${y + 120} L${x + 78} ${y + 146} L${x + 104} ${y + 118} L${x + w - 16} ${y + 150} V${y + 166} Z`} fill={C.teal} />
      <rect x={x + 30} y={y + 136} width="64" height="20" rx="10" fill={C.mustard} />
      <text x={x + 62} y={y + 150} textAnchor="middle" fontSize="10" fontWeight="800" fill={C.ink} className="font-inter">SHOP NOW</text>
      {/* reactions */}
      <path d={`M${x + 20} ${y + 184}c0-4 5-4.6 5.6-0.8 0.6-3.8 5.6-3.2 5.6 0.8 0 3.4-5.6 6.8-5.6 6.8s-5.6-3.4-5.6-6.8Z`} fill={C.red} />
      <text x={x + 38} y={y + 190} fontSize="11" fontWeight="800" fill={C.ink} className="font-inter">12.4k</text>
      <rect x={x + 84} y={y + 180} width="14" height="10" rx="3" fill="none" stroke={C.inkSoft} strokeWidth="1.8" />
      <text x={x + 102} y={y + 190} fontSize="11" fontWeight="800" fill={C.ink} className="font-inter">860</text>
      <rect x={x + 20} y={y + 204} width="96" height="5" rx="2.5" fill={C.inkSoft} opacity="0.45" />
      <rect x={x + 20} y={y + 215} width="70" height="5" rx="2.5" fill={C.inkSoft} opacity="0.3" />

      {/* reactions and a lead, floating up off it */}
      <g data-part="notif">
        <circle cx={x - 18} cy={y + 120} r="16" fill={C.red} />
        <path d={`M${x - 26} ${y + 118}c0-4 5-4.6 5.6-0.8 0.6-3.8 5.6-3.2 5.6 0.8 0 3.4-5.6 6.8-5.6 6.8s-5.6-3.4-5.6-6.8Z`} fill={C.card} transform={`translate(4 -2)`} />
      </g>
      <g data-part="notif">
        <rect x={x + w - 26} y={y + 40} width="58" height="26" rx="13" fill={C.blue} />
        <rect x={x + w - 16} y={y + 49} width="12" height="8" rx="2" fill="none" stroke={C.card} strokeWidth="1.8" />
        <text x={x + w + 4} y={y + 58} fontSize="10" fontWeight="800" fill={C.card} className="font-inter">+24</text>
      </g>
      <g data-part="notif">
        <rect x={x - 40} y={y + 220} width="104" height="30" rx="15" fill={C.teal} />
        <circle cx={x - 24} cy={y + 235} r="7" fill={C.mint} />
        <text x={x - 12} y={y + 239.5} fontSize="11" fontWeight="800" fill={C.card} className="font-inter">New lead!</text>
      </g>
    </g>
  );
}

export function DigitalRoom() {
  return (
    <svg viewBox="0 0 880 1180" className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
      <defs>
        <filter id="dr-blur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <linearGradient id="dr-ad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f2b48f" />
          <stop offset="1" stopColor="#f6d896" />
        </linearGradient>
      </defs>
      <SearchBar />
      <PerformanceCard />
      <SocialPhone />
    </svg>
  );
}
