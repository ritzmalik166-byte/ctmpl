/**
 * AI on floor 3's wall, under the pinned creatives (drawn in the 880 × 1180
 * background, the floor line at y 990): an image generator on a wall display
 * (the prompt's caret blinks: `data-part="ai-caret"`; the Generating bar fills:
 * `data-part="ai-progress"`; its four results appear one by one:
 * `data-part="ai-result"`) and a neural network whose nodes pulse with signals
 * (`data-part="ai-node"`) round an AI core (`data-part="ai-core"`).
 */

const C = {
  frame: "#1d2a2a", screen: "#12201f", panel: "#1b2c2b", line: "#2f4a47", mint: "#7fe0c0", teal: "#2f6f68", cream: "#f3ead8",
  terra: "#c8714f", mustard: "#e8b44c", sage: "#8fb59a", pink: "#e98a9a", blue: "#6d9ed1", dim: "#5f7a76",
};

function Generator() {
  const x = 26, y = 694, w = 282, h = 210;
  const results = [
    { fill: "url(#ai-r1)", art: <path d="M0 40 L14 24 L24 32 L36 20 L48 34 V40 Z" fill="#2f6f68" /> },
    { fill: C.terra, art: <circle cx="24" cy="18" r="10" fill={C.mustard} /> },
    { fill: C.mustard, art: <rect x="14" y="10" width="20" height="26" rx="4" fill={C.cream} /> },
    { fill: "#3f5f8a", art: <path d="M8 34 Q24 4 40 34Z" fill={C.pink} /> },
  ];
  return (
    <g transform={`rotate(-1.5 ${x + w / 2} ${y})`}>
      <rect x={x + 4} y={y + 8} width={w} height={h} rx="12" fill="#1b2a28" opacity="0.3" filter="url(#ai-blur)" />
      <rect x={x} y={y} width={w} height={h} rx="12" fill={C.frame} />
      <rect x={x + 8} y={y + 8} width={w - 16} height={h - 16} rx="7" fill={C.screen} />
      {/* the prompt */}
      <rect x={x + 18} y={y + 20} width={w - 36} height="30" rx="15" fill={C.panel} stroke={C.line} strokeWidth="1.4" />
      <path d={`M${x + 34} ${y + 27} l2.4 5.6 5.6 2.4 -5.6 2.4 -2.4 5.6 -2.4 -5.6 -5.6 -2.4 5.6 -2.4Z`} fill={C.mint} />
      <text x={x + 48} y={y + 40} fontSize="12.5" fontWeight="600" fill={C.cream} className="font-inter">summer campaign, warm tones</text>
      <rect data-part="ai-caret" x={x + 230} y={y + 28} width="2" height="15" fill={C.mint} />
      {/* generating */}
      <text x={x + 18} y={y + 70} fontSize="10" fontWeight="800" fill={C.mint} className="font-inter" letterSpacing="1.5">GENERATING</text>
      <rect x={x + 104} y={y + 63} width={w - 122} height="6" rx="3" fill={C.line} />
      <rect data-part="ai-progress" x={x + 104} y={y + 63} width={w - 122} height="6" rx="3" fill={C.mint} />
      {/* the results */}
      {results.map(({ fill, art }, i) => {
        const rx = x + 18 + i * 62;
        return (
          <g key={i} data-part="ai-result">
            <rect x={rx} y={y + 84} width="54" height="96" rx="5" fill={fill} />
            <g transform={`translate(${rx + 3} ${y + 120})`}>{art}</g>
          </g>
        );
      })}
    </g>
  );
}

function Network() {
  // three layers of nodes, every node of one layer wired to the next, round an AI core
  const layers = [
    [{ x: 600, y: 722 }, { x: 600, y: 800 }, { x: 600, y: 878 }],
    [{ x: 690, y: 700 }, { x: 690, y: 760 }, { x: 690, y: 840 }, { x: 690, y: 900 }],
    [{ x: 800, y: 742 }, { x: 800, y: 856 }],
  ];
  const edges: string[] = [];
  layers.slice(0, -1).forEach((layer, l) =>
    layer.forEach((a) => layers[l + 1].forEach((b) => edges.push(`M${a.x} ${a.y} L${b.x} ${b.y}`)))
  );
  return (
    <g>
      <rect x="566" y="672" width="282" height="256" rx="18" fill="#1b2a28" opacity="0.08" />
      <path d={edges.join(" ")} stroke={C.teal} strokeWidth="1.6" opacity="0.55" />
      {layers.flat().map((n, i) => (
        <g key={i}>
          <circle cx={n.x} cy={n.y} r="13" fill={C.mint} opacity="0.25" filter="url(#ai-blur)" />
          <circle data-part="ai-node" cx={n.x} cy={n.y} r="8" fill={i % 3 === 0 ? C.mustard : i % 3 === 1 ? C.mint : C.terra} stroke={C.frame} strokeWidth="2" />
        </g>
      ))}
      {/* the AI core, out to the right */}
      <g data-part="ai-core">
        <circle cx="800" cy="799" r="30" fill={C.frame} />
        <circle cx="800" cy="799" r="30" fill="none" stroke={C.mint} strokeWidth="2.4" />
        <text x="800" y="806" textAnchor="middle" fontSize="20" fontWeight="900" fill={C.mint} className="font-inter">AI</text>
      </g>
    </g>
  );
}

export function AiRoom() {
  return (
    <svg viewBox="0 0 880 1180" className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
      <defs>
        <filter id="ai-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <linearGradient id="ai-r1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f2b48f" />
          <stop offset="1" stopColor="#f6d896" />
        </linearGradient>
      </defs>
      <Generator />
      <Network />
    </svg>
  );
}
