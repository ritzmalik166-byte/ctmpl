/**
 * AI on floor 3's wall, under the pinned creatives (drawn in the 880 × 1180
 * background, the floor line at y 990): an image generator on a wall display
 * (the prompt's caret blinks: `data-part="ai-caret"`; the Generating bar fills:
 * `data-part="ai-progress"`; its four results appear one by one:
 * `data-part="ai-result"`) and an AI agent painting a creative at its easel
 * (its brush arm paints: `data-part="agent-arm"`; the artwork builds up in
 * layers: `data-part="agent-art"`; its eyes blink, its antenna glows and its
 * status dots type: `agent-eye`, `agent-antenna`, `agent-dot`).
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

function Agent() {
  // an AI agent painting a creative at its easel: a sleek robot (cream shell, teal visor, glowing
  // antenna) with its brush arm raised to the canvas, where the artwork builds up layer by layer
  const ex = 694, ey = 702, ew = 150, eh = 178; // the canvas
  return (
    <g>
      {/* the status chip */}
      <g>
        <rect x="566" y="672" width="132" height="28" rx="14" fill={C.frame} />
        <circle cx="582" cy="686" r="5" fill={C.mint} />
        <text x="594" y="690.5" fontSize="10.5" fontWeight="800" fill={C.cream} className="font-inter" letterSpacing="0.6">AI AGENT</text>
        {[0, 1, 2].map((k) => (
          <circle key={k} data-part="agent-dot" cx={660 + k * 9} cy="686" r="2.6" fill={C.mint} />
        ))}
      </g>

      {/* the easel and its canvas */}
      <path d={`M${ex + 20} ${ey + eh} L${ex + 4} 968 M${ex + ew - 20} ${ey + eh} L${ex + ew - 4} 968 M${ex + ew / 2} ${ey + eh} V958`} stroke="#8a6440" strokeWidth="6" strokeLinecap="round" />
      <rect x={ex - 6} y={ey + eh - 4} width={ew + 12} height="10" rx="3" fill="#a87a4e" />
      <rect x={ex - 4} y={ey - 4} width={ew + 8} height={eh + 8} fill="#1b2a28" opacity="0.25" />
      <rect x={ex} y={ey} width={ew} height={eh} fill={C.cream} />
      {/* the artwork, painted in layers */}
      <rect data-part="agent-art" x={ex + 10} y={ey + 10} width={ew - 20} height="100" fill="url(#ai-r1)" />
      <circle data-part="agent-art" cx={ex + 104} cy={ey + 44} r="16" fill="#fbf2e0" />
      <path data-part="agent-art" d={`M${ex + 10} ${ey + 110} L${ex + 40} ${ey + 74} L${ex + 66} ${ey + 96} L${ex + 96} ${ey + 66} L${ex + ew - 10} ${ey + 94} V${ey + 110} Z`} fill={C.teal} />
      <g data-part="agent-art">
        <rect x={ex + 10} y={ey + 120} width="92" height="10" rx="2" fill={C.frame} />
        <rect x={ex + 10} y={ey + 136} width="64" height="6" rx="3" fill={C.dim} />
        <rect x={ex + 10} y={ey + 152} width="46" height="14" rx="7" fill={C.terra} />
      </g>

      {/* the agent */}
      <g>
        {/* antenna */}
        <rect x="621" y="716" width="3" height="18" fill={C.dim} />
        <circle data-part="agent-antenna" cx="622.5" cy="714" r="6" fill={C.mint} />
        {/* head: cream shell, teal visor, two glowing eyes */}
        <rect x="586" y="732" width="74" height="58" rx="22" fill={C.cream} />
        <rect x="594" y="744" width="58" height="32" rx="14" fill={C.frame} />
        <rect data-part="agent-eye" x="606" y="754" width="11" height="13" rx="5.5" fill={C.mint} />
        <rect data-part="agent-eye" x="629" y="754" width="11" height="13" rx="5.5" fill={C.mint} />
        <rect x="582" y="752" width="6" height="18" rx="3" fill={C.dim} />
        <rect x="658" y="752" width="6" height="18" rx="3" fill={C.dim} />
        {/* neck and body */}
        <rect x="614" y="788" width="18" height="10" fill={C.dim} />
        <rect x="584" y="796" width="78" height="96" rx="20" fill={C.cream} />
        <rect x="602" y="814" width="42" height="26" rx="8" fill={C.frame} />
        <text x="623" y="832" textAnchor="middle" fontSize="13" fontWeight="900" fill={C.mint} className="font-inter">AI</text>
        <rect x="604" y="852" width="38" height="4" rx="2" fill={C.dim} opacity="0.5" />
        {/* base */}
        <rect x="598" y="890" width="50" height="40" rx="8" fill={C.dim} />
        <ellipse cx="623" cy="958" rx="44" ry="9" fill="#1b2a28" opacity="0.2" />
        <rect x="584" y="926" width="78" height="22" rx="11" fill={C.frame} />
        {/* the other arm, resting */}
        <rect x="570" y="808" width="16" height="58" rx="8" fill={C.cream} />
        {/* the brush arm, raised to the canvas (it paints) */}
        <g data-part="agent-arm">
          <rect x="656" y="806" width="16" height="50" rx="8" fill={C.cream} transform="rotate(-62 664 814)" />
          <rect x="694" y="784" width="34" height="5" rx="2.5" fill="#8a6440" transform="rotate(-30 694 786)" />
          <path d="M722 768 l8 -5 2 6 Z" fill={C.terra} />
        </g>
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
      <Agent />
    </svg>
  );
}
