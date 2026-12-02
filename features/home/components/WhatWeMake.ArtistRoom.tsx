/**
 * Floor 7's artist-management wall round the star of the red carpet (drawn in
 * the 880 × 1180 background: the gold star and the carpet in the middle, rope
 * barriers low on both sides): a talent roster of headshot polaroids on the
 * left, a tour poster and an ALL ACCESS pass on the right, and the press's
 * camera flashes popping on both sides (`data-part="paparazzi"`).
 */

const C = {
  ink: "#2b2326", inkSoft: "#5c5154", paper: "#fbf7f1", cream: "#f2e8d8", gold: "#d9a640", goldLight: "#f3cf73",
  terra: "#c8714f", red: "#b84530", wine: "#6e2a35", mustard: "#e8b44c", sage: "#8fb59a", blue: "#3f6f9c", plum: "#5b3a5e",
};

function Shadow({ x, y, w, h, r = 0 }: { x: number; y: number; w: number; h: number; r?: number }) {
  return <rect x={x + 3} y={y + 6} width={w} height={h} rx={r} fill="#5a2a20" opacity="0.22" filter="url(#ar-blur)" />;
}

/** A small gold star sticker. */
function Sticker({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M0 -9 L2.6 -3 9 -2.8 4 1.2 5.6 7.6 0 4 -5.6 7.6 -4 1.2 -9 -2.8 -2.6 -3Z"
      fill={C.goldLight}
      stroke={C.gold}
      strokeWidth="1.2"
    />
  );
}

/** A headshot polaroid: a face in paper cut-outs, the name on the strip under it. */
function Headshot({ x, y, rot, skin, hair, top, bg, long = false }: { x: number; y: number; rot: number; skin: string; hair: string; top: string; bg: string; long?: boolean }) {
  const w = 150, h = 176;
  const cx = x + w / 2;
  return (
    <g transform={`rotate(${rot} ${cx} ${y + h / 2})`}>
      <Shadow x={x} y={y} w={w} h={h} />
      <rect x={x} y={y} width={w} height={h} fill={C.paper} />
      <rect x={x + 10} y={y + 10} width={w - 20} height={128} fill={bg} />
      {long && <path d={`M${cx - 34} ${y + 112} Q ${cx - 40} ${y + 44} ${cx} ${y + 38} Q ${cx + 40} ${y + 44} ${cx + 34} ${y + 112} Z`} fill={hair} />}
      <path d={`M${x + 22} ${y + 138} Q ${cx} ${y + 86} ${x + w - 22} ${y + 138} Z`} fill={top} />
      <rect x={cx - 8} y={y + 86} width="16" height="16" fill={skin} />
      <ellipse cx={cx} cy={y + 72} rx="24" ry="28" fill={skin} />
      {!long && <path d={`M${cx - 25} ${y + 66} Q ${cx - 22} ${y + 38} ${cx} ${y + 40} Q ${cx + 24} ${y + 38} ${cx + 25} ${y + 64} Q ${cx + 10} ${y + 50} ${cx - 25} ${y + 66} Z`} fill={hair} />}
      {long && <path d={`M${cx - 25} ${y + 64} Q ${cx - 10} ${y + 44} ${cx + 25} ${y + 60} Q ${cx + 20} ${y + 40} ${cx} ${y + 42} Q ${cx - 22} ${y + 42} ${cx - 25} ${y + 64} Z`} fill={hair} />}
      <path d={`M${cx - 8} ${y + 82} q8 6 16 0`} fill="none" stroke={C.wine} strokeWidth="2.4" strokeLinecap="round" />
      <circle cx={cx - 9} cy={y + 70} r="2.4" fill={C.ink} />
      <circle cx={cx + 9} cy={y + 70} r="2.4" fill={C.ink} />
      <rect x={x + 30} y={y + 148} width={w - 60} height="7" rx="3.5" fill={C.ink} />
      <rect x={x + 44} y={y + 160} width={w - 88} height="5" rx="2.5" fill={C.inkSoft} opacity="0.5" />
    </g>
  );
}

function TourPoster() {
  const x = 652, y = 70, w = 200, h = 290;
  return (
    <g transform={`rotate(2.5 ${x + w / 2} ${y})`}>
      <Shadow x={x} y={y} w={w} h={h} />
      <rect x={x} y={y} width={w} height={h} fill={C.plum} />
      {/* stage lights fanning down onto the artist */}
      <path d={`M${x + 40} ${y} L${x + 92} ${y + 170} L${x + 76} ${y + 170} Z`} fill={C.goldLight} opacity="0.35" />
      <path d={`M${x + 160} ${y} L${x + 108} ${y + 170} L${x + 124} ${y + 170} Z`} fill={C.goldLight} opacity="0.35" />
      <circle cx={x + 100} cy={y + 116} r="16" fill={C.ink} />
      <path d={`M${x + 72} ${y + 186} Q ${x + 100} ${y + 128} ${x + 128} ${y + 186} Z`} fill={C.ink} />
      <path d={`M${x + 112} ${y + 140} l22 -26`} stroke={C.ink} strokeWidth="5" strokeLinecap="round" />
      <text x={x + w / 2} y={y + 36} textAnchor="middle" fontSize="24" fontWeight="900" fill={C.goldLight} className="font-inter" letterSpacing="2">LIVE</text>
      <text x={x + w / 2} y={y + 214} textAnchor="middle" fontSize="20" fontWeight="900" fill={C.paper} className="font-inter" letterSpacing="3">WORLD TOUR</text>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={x + 24} y={y + 230 + i * 16} width="34" height="8" rx="4" fill={C.mustard} />
          <rect x={x + 66} y={y + 231 + i * 16} width={[96, 80, 88][i]} height="6" rx="3" fill={C.paper} opacity="0.75" />
        </g>
      ))}
      <circle cx={x + w / 2} cy={y + 4} r="5.4" fill={C.red} />
    </g>
  );
}

function BackstagePass() {
  const x = 704, y = 402;
  return (
    <g>
      <circle cx={x + 52} cy={y} r="4.4" fill="#8d949b" />
      <path d={`M${x + 52} ${y} L${x + 30} ${y + 46} M${x + 52} ${y} L${x + 74} ${y + 46}`} stroke={C.red} strokeWidth="5" strokeLinecap="round" />
      <g transform={`rotate(-4 ${x + 52} ${y + 50})`}>
        <Shadow x={x + 6} y={y + 46} w={92} h={120} r={8} />
        <rect x={x + 6} y={y + 46} width="92" height="120" rx="8" fill={C.paper} />
        <rect x={x + 6} y={y + 46} width="92" height="34" rx="8" fill={C.ink} />
        <rect x={x + 6} y={y + 70} width="92" height="10" fill={C.ink} />
        <text x={x + 52} y={y + 68} textAnchor="middle" fontSize="11" fontWeight="900" fill={C.goldLight} className="font-inter" letterSpacing="1.5">BACKSTAGE</text>
        <rect x={x + 16} y={y + 92} width="72" height="24" rx="4" fill={C.red} />
        <text x={x + 52} y={y + 108.5} textAnchor="middle" fontSize="12" fontWeight="900" fill={C.paper} className="font-inter" letterSpacing="1">ALL ACCESS</text>
        <rect x={x + 22} y={y + 126} width="60" height="5" rx="2.5" fill={C.inkSoft} opacity="0.55" />
        {Array.from({ length: 9 }, (_, i) => (
          <rect key={i} x={x + 22 + i * 7} y={y + 140} width={i % 3 ? 3 : 5} height="16" fill={C.ink} />
        ))}
      </g>
    </g>
  );
}

/** A camera flash from the press: a hot white core and a starburst (it pops now and then). */
function Flash({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g data-part="paparazzi" opacity="0" transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r="34" fill="url(#ar-flash)" />
      <path d="M0 -30 L4 -4 30 0 4 4 0 30 -4 4 -30 0 -4 -4Z" fill="#fff" />
      <circle r="7" fill="#fff" />
    </g>
  );
}

export function ArtistRoom() {
  return (
    <svg viewBox="0 0 880 1180" className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
      <defs>
        <filter id="ar-blur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <radialGradient id="ar-flash">
          <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="0.35" stopColor="#fff6dd" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff6dd" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* the talent roster */}
      <Headshot x={34} y={84} rot={-4} skin="#d9a07a" hair="#2b201c" top={C.wine} bg={C.goldLight} long />
      <Headshot x={92} y={262} rot={5} skin="#b97c56" hair="#1f1a18" top={C.blue} bg="#e8cfc4" />
      <Sticker x={176} y={92} s={1.3} />
      <Sticker x={98} y={286} />
      <Sticker x={224} y={428} s={0.9} />

      <TourPoster />
      <BackstagePass />

      {/* the press, flashing away from both sides */}
      <Flash x={40} y={620} />
      <Flash x={210} y={560} s={0.7} />
      <Flash x={680} y={640} s={0.8} />
      <Flash x={840} y={590} />
      <Flash x={110} y={740} s={0.6} />
      <Flash x={770} y={760} s={0.65} />
    </svg>
  );
}
