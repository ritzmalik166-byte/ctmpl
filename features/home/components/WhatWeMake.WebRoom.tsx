/**
 * Floor 6's web studio round the developer, drawn whole in the 880 × 1180 car
 * (the wall, the floor line at y 990): a big browser window on the wall where a
 * website builds itself (the code types in on the left, `data-part="code"`; the
 * page's blocks drop in on the right, `data-part="site"`; a cursor clicks its
 * button, `data-part="pointer"`; a LIVE tag pops, `data-part="live"`), the
 * settings gear turning behind it (`data-part="gear"`), a sitemap of sticky
 * notes and the same site on a phone (its blocks: `data-part="phone-site"`).
 */

const C = {
  wall: "#efe2c9", wallDeep: "#e6d6b8", floor: "#d8c3a0", floorDeep: "#c9b38e", ink: "#2f2b28", inkSoft: "#4a423b",
  screen: "#33302d", card: "#fbf5e8", terra: "#c8714f", red: "#d9573f", mustard: "#e8b44c", sage: "#8fb59a",
  forest: "#4f7a5e", blue: "#4f7fae", pink: "#e98a9a",
};

function Shadow({ x, y, w, h, r = 0 }: { x: number; y: number; w: number; h: number; r?: number }) {
  return <rect x={x + 4} y={y + 8} width={w} height={h} rx={r} fill="#5a4630" opacity="0.22" filter="url(#wr-blur)" />;
}

/** The wall and floor: warm paper with soft vertical seams, a skirting board, the floor. */
function Room() {
  return (
    <g>
      <rect width="880" height="990" fill="url(#wr-wall)" />
      {[110, 250, 390, 530, 670, 810].map((x) => (
        <rect key={x} x={x} y="0" width="2" height="990" fill={C.wallDeep} opacity="0.7" />
      ))}
      <rect y="976" width="880" height="16" fill="#d9c6a4" />
      <rect y="990" width="880" height="190" fill="url(#wr-floor)" />
      <rect y="990" width="880" height="4" fill={C.floorDeep} />
    </g>
  );
}

/** The settings gear (as on the floor's cursor), behind the window's top right corner. */
function Gear() {
  const cx = 742, cy = 92, teeth = 8;
  return (
    <g data-part="gear">
      {Array.from({ length: teeth }, (_, i) => (
        <rect key={i} x={cx - 15} y={cy - 74} width="30" height="34" rx="6" fill={C.terra} transform={`rotate(${(360 / teeth) * i} ${cx} ${cy})`} />
      ))}
      <circle cx={cx} cy={cy} r="50" fill={C.terra} />
      <circle cx={cx} cy={cy} r="21" fill={C.card} />
    </g>
  );
}

/** The browser window: code on the left, the site building on the right. */
function Browser() {
  const x = 96, y = 52, w = 660, h = 420;
  const split = x + 270;
  return (
    <g>
      <Shadow x={x} y={y} w={w} h={h} r={18} />
      <rect x={x} y={y} width={w} height={h} rx="18" fill={C.screen} />
      {/* title bar and address */}
      <path d={`M${x} ${y + 18}a18 18 0 0 1 18-18h${w - 36}a18 18 0 0 1 18 18v34h-${w}Z`} fill={C.mustard} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={x + 30 + i * 24} cy={y + 26} r="8" fill={C.card} />
      ))}
      <rect x={x + 120} y={y + 12} width="300" height="28" rx="14" fill={C.card} opacity="0.85" />
      <text x={x + 140} y={y + 32} fontSize="15" fontWeight="600" fill={C.inkSoft} className="font-inter">yourbrand.in</text>

      {/* the code pane */}
      <rect x={x + 14} y={y + 66} width={split - x - 24} height={h - 80} rx="10" fill="#3d3935" />
      <text x={x + 34} y={y + 112} fontSize="30" fontWeight="800" fill={C.mustard} className="font-inter">{"</>"}</text>
      {[
        [0, 150, C.terra], [22, 120, C.card], [22, 170, C.sage], [44, 110, C.card], [44, 140, C.blue],
        [22, 96, C.card], [0, 130, C.terra], [22, 160, C.sage], [0, 90, C.card],
      ].map(([indent, len, fill], i) => (
        <rect
          key={i}
          data-part="code"
          x={x + 34 + (indent as number)}
          y={y + 134 + i * 28}
          width={len as number}
          height="11"
          rx="5.5"
          fill={fill as string}
          opacity={fill === C.card ? 0.75 : 1}
        />
      ))}

      {/* the site: nav, hero image, headline, button, three cards */}
      <rect x={split} y={y + 66} width={x + w - split - 14} height={h - 80} rx="10" fill={C.card} />
      <g data-part="site">
        <rect x={split + 20} y={y + 84} width="70" height="14" rx="7" fill={C.ink} />
        {[0, 1, 2].map((i) => (
          <rect key={i} x={split + 210 + i * 46} y={y + 86} width="36" height="10" rx="5" fill={C.inkSoft} opacity="0.4" />
        ))}
      </g>
      <g data-part="site">
        <rect x={split + 20} y={y + 116} width="340" height="130" rx="10" fill={C.red} />
        <path d={`M${split + 40} ${y + 236}l70-74 50 46 40-30 74 58Z`} fill="#e98366" />
        <circle cx={split + 318} cy={y + 156} r="18" fill={C.card} opacity="0.9" />
      </g>
      <g data-part="site">
        <rect x={split + 20} y={y + 264} width="240" height="16" rx="8" fill={C.ink} />
        <rect x={split + 20} y={y + 290} width="180" height="10" rx="5" fill={C.inkSoft} opacity="0.45" />
      </g>
      <g data-part="site">
        <rect data-part="cta" x={split + 250} y={y + 264} width="110" height="36" rx="18" fill={C.forest} />
        <text x={split + 305} y={y + 287} textAnchor="middle" fontSize="14" fontWeight="800" fill={C.card} className="font-inter">Let&apos;s talk</text>
      </g>
      {[0, 1, 2].map((i) => (
        <g key={i} data-part="site">
          <rect x={split + 20 + i * 116} y={y + 318} width="108" height="74" rx="8" fill={[C.mustard, C.sage, C.blue][i]} opacity="0.9" />
          <rect x={split + 32 + i * 116} y={y + 368} width="70" height="8" rx="4" fill={C.card} opacity="0.8" />
        </g>
      ))}

      {/* LIVE tag, popping onto the window */}
      <g data-part="live">
        <rect x={x + w - 112} y={y + 10} width="98" height="32" rx="16" fill={C.forest} />
        <circle cx={x + w - 92} cy={y + 26} r="6" fill="#9be3a8" />
        <text x={x + w - 54} y={y + 32} textAnchor="middle" fontSize="15" fontWeight="800" fill={C.card} className="font-inter" letterSpacing="1.5">LIVE</text>
      </g>

      {/* the cursor, gliding over to click the button */}
      <g data-part="pointer">
        <path d={`M${split + 295} ${y + 280}l0 40 11-10 8 18 8-4-8-17 15-1Z`} fill={C.card} stroke={C.ink} strokeWidth="3" strokeLinejoin="round" />
      </g>
    </g>
  );
}

/** The sitemap: sticky notes linked with string, left of the developer. */
function Sitemap() {
  const notes = [
    { x: 112, y: 560, label: "HOME", fill: C.mustard, r: -4 },
    { x: 100, y: 700, label: "ABOUT", fill: C.pink, r: 3 },
    { x: 150, y: 790, label: "SHOP", fill: C.sage, r: -3 },
  ];
  return (
    <g>
      <path d="M142 620 L150 712 M142 620 L200 802" stroke={C.inkSoft} strokeWidth="2.4" strokeDasharray="6 5" opacity="0.6" />
      {notes.map(({ x, y, label, fill, r }) => (
        <g key={label} transform={`rotate(${r} ${x + 50} ${y + 40})`}>
          <Shadow x={x} y={y} w={100} h={80} r={3} />
          <rect x={x} y={y} width="100" height="80" rx="3" fill={fill} />
          <rect x={x + 38} y={y - 8} width="24" height="16" rx="2" fill={C.card} opacity="0.7" />
          <text x={x + 50} y={y + 36} textAnchor="middle" fontSize="15" fontWeight="800" fill={C.ink} className="font-inter" letterSpacing="1">{label}</text>
          <rect x={x + 18} y={y + 50} width="64" height="6" rx="3" fill={C.ink} opacity="0.25" />
        </g>
      ))}
    </g>
  );
}

/** The same site on a phone: responsive, right of the developer. */
function Phone() {
  const x = 664, y = 600, w = 112, h = 210;
  return (
    <g transform={`rotate(4 ${x + w / 2} ${y + h / 2})`}>
      <Shadow x={x} y={y} w={w} h={h} r={20} />
      <rect x={x} y={y} width={w} height={h} rx="20" fill={C.ink} />
      <rect x={x + 9} y={y + 22} width={w - 18} height={h - 44} rx="6" fill={C.card} />
      <rect x={x + 48} y={y + 9} width="34" height="6" rx="3" fill={C.inkSoft} />
      <rect data-part="phone-site" x={x + 18} y={y + 32} width="40" height="9" rx="4.5" fill={C.ink} />
      <rect data-part="phone-site" x={x + 18} y={y + 50} width={w - 36} height="62" rx="6" fill={C.red} />
      <rect data-part="phone-site" x={x + 18} y={y + 122} width="80" height="10" rx="5" fill={C.ink} />
      <rect data-part="phone-site" x={x + 18} y={y + 142} width="60" height="20" rx="10" fill={C.forest} />
      <rect data-part="phone-site" x={x + 18} y={y + 172} width={w - 36} height="30" rx="5" fill={C.mustard} opacity="0.9" />
    </g>
  );
}

export function WebRoom() {
  return (
    <svg viewBox="0 0 880 1180" className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
      <defs>
        <filter id="wr-blur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <linearGradient id="wr-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3e8d2" />
          <stop offset="1" stopColor={C.wall} />
        </linearGradient>
        <linearGradient id="wr-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.floor} />
          <stop offset="1" stopColor="#ccb48d" />
        </linearGradient>
      </defs>
      <Room />
      <Gear />
      <Browser />
      <Sitemap />
      <Phone />
    </svg>
  );
}
