import type { ReactNode } from "react";
import { BRAND } from "./designer.constants";

/** Styles for everything on the monitor (units are the screen's own, 560 × 360). */
export const CSS = `
.cs-s{position:absolute;overflow:hidden;border-radius:6px;background:#1d1d1f;font-family:var(--font-inter),system-ui,sans-serif;color:#e8e8e8;font-size:7px;line-height:1.25}
.cs-s *{box-sizing:border-box}
.cs-menu{position:absolute;left:0;right:0;top:0;height:12px;background:rgb(236 236 236/.92);color:#1d1d1f;display:flex;align-items:center;gap:9px;padding:0 8px;font-size:6.5px;white-space:nowrap;z-index:5}
.cs-menu b{font-weight:700}
.cs-view{position:absolute;left:0;right:0;top:12px;bottom:0;visibility:hidden;opacity:0;overflow:hidden}
.cs-dock{position:absolute;left:50%;bottom:4px;transform:translateX(-50%);display:flex;gap:5px;padding:3px 5px;border-radius:8px;background:rgb(250 250 250/.35);border:1px solid rgb(255 255 255/.35);backdrop-filter:blur(4px);z-index:6}
.cs-dock>div{position:relative}
.cs-dock>div.on::after{content:"";position:absolute;left:50%;bottom:-3px;width:2.5px;height:2.5px;margin-left:-1.25px;border-radius:50%;background:#1d1d1f}
.cs-app{width:20px;height:20px;border-radius:5px;display:grid;place-items:center;font-weight:800;font-size:9px;letter-spacing:-.3px}
.cs-tabs{height:14px;background:#323232;display:flex;align-items:flex-end;padding-left:24px;border-bottom:1px solid #1e1e1e}
.cs-tab{height:12px;padding:0 8px;display:flex;align-items:center;background:#535353;color:#f0f0f0;font-size:6px;border-radius:2px 2px 0 0;white-space:nowrap}
.cs-tools{position:absolute;left:0;top:14px;bottom:0;width:20px;background:#323232;border-right:1px solid #1e1e1e;display:flex;flex-direction:column;align-items:center;gap:2px;padding-top:4px}
.cs-tool{width:15px;height:15px;border-radius:3px;display:grid;place-items:center;color:#cfcfcf}
.cs-tool.on{background:#1473e6;color:#fff}
.cs-panel{position:absolute;right:0;top:14px;bottom:0;width:112px;background:#323232;border-left:1px solid #1e1e1e;padding:6px 7px;color:#d6d6d6}
.cs-ph{font-size:6.5px;font-weight:700;color:#f2f2f2;margin:2px 0 4px;letter-spacing:.2px}
.cs-row{display:flex;align-items:center;gap:4px;height:13px;padding:0 3px;font-size:6px;border-radius:2px;white-space:nowrap}
.cs-row.on{background:#1473e6;color:#fff}
.cs-canvas{position:absolute;left:20px;right:112px;top:14px;bottom:0;background:#535353;overflow:hidden}
.cs-caret::after{content:"";display:inline-block;width:.08em;height:1em;margin-left:.04em;vertical-align:-.12em;background:currentColor;animation:cs-blink .8s steps(1) infinite}
@keyframes cs-blink{50%{opacity:0}}
.cs-ants{position:absolute;border:1px dashed #fff;outline:1px dashed #000;outline-offset:-1px;animation:cs-ants .6s linear infinite;opacity:0}
@keyframes cs-ants{to{outline-offset:-2px}}
.cs-toast{position:absolute;left:50%;top:22px;transform:translateX(-50%);padding:4px 9px;border-radius:5px;background:#111;color:#fff;font-size:6.5px;font-weight:600;white-space:nowrap;opacity:0;z-index:7;box-shadow:0 4px 10px rgb(0 0 0/.35)}
.cs-btn{display:inline-flex;align-items:center;justify-content:center;height:12px;padding:0 7px;border-radius:3px;font-size:6px;font-weight:700;color:#fff;background:#1473e6;white-space:nowrap}
.cs-pt{position:absolute;width:1px;height:1px}
`;

/** The real app marks, drawn small for the dock and the menubar. */
export function AppIcon({ app, size = 20 }: { app: string; size?: number }) {
  const s = { width: size, height: size, fontSize: size * 0.45 };
  if (app === "ai") return <div className="cs-app" style={{ ...s, background: "#330000", color: "#ff9a00", boxShadow: "inset 0 0 0 1px #ff9a00" }}>Ai</div>;
  if (app === "ps") return <div className="cs-app" style={{ ...s, background: "#001e36", color: "#31a8ff", boxShadow: "inset 0 0 0 1px #31a8ff" }}>Ps</div>;
  if (app === "id") return <div className="cs-app" style={{ ...s, background: "#49021f", color: "#ff3366", boxShadow: "inset 0 0 0 1px #ff3366" }}>Id</div>;
  return (
    <div className="cs-app" style={{ ...s, background: "#1e1e1e" }}>
      <FigmaLogo h={size * 0.62} />
    </div>
  );
}

export function FigmaLogo({ h }: { h: number }) {
  return (
    <svg viewBox="0 0 38 57" height={h} width={(h * 38) / 57}>
      <path d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" fill="#1abcfe" />
      <path d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z" fill="#0acf83" />
      <path d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z" fill="#ff7262" />
      <path d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z" fill="#f24e1e" />
      <path d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z" fill="#a259ff" />
    </svg>
  );
}

/** Toolbar glyphs (10 × 10). */
const GLYPH: Record<string, ReactNode> = {
  select: <path d="M2 1l6 5H5l2 3-1.4.7-2-3L2 8z" fill="currentColor" />,
  direct: <path d="M2 1l6 5H5l2 3-1.4.7-2-3L2 8z" fill="none" stroke="currentColor" strokeWidth=".9" />,
  pen: <path d="M5 1l3 4-2 4H4L2 5zM5 1v4" fill="none" stroke="currentColor" strokeWidth=".9" strokeLinejoin="round" />,
  type: <path d="M2 2h6M5 2v7" stroke="currentColor" strokeWidth="1.3" />,
  rect: <rect x="2" y="2.5" width="6" height="5" fill="none" stroke="currentColor" strokeWidth=".9" />,
  ellipse: <ellipse cx="5" cy="5" rx="3.2" ry="2.6" fill="none" stroke="currentColor" strokeWidth=".9" />,
  brush: <path d="M8.5 1.5L4.5 6M4.5 6c-1.5 0-2.5 1-2.5 2.5 1.5 0 2.5-1 2.5-2.5z" fill="currentColor" stroke="currentColor" strokeWidth=".8" />,
  quick: <path d="M3 7c0-2 2-4 4-4M2 8.5l1.5-1.5" fill="none" stroke="currentColor" strokeWidth=".9" strokeDasharray="1.2 .8" />,
  frame: <path d="M3 1v8M7 1v8M1 3h8M1 7h8" stroke="currentColor" strokeWidth=".8" />,
  hand: <path d="M3 9V4.5m0 0V3m0 1.5h4V3M7 4.5V9M3 9h4" fill="none" stroke="currentColor" strokeWidth=".8" />,
  zoom: <path d="M4.3 4.3m-2.6 0a2.6 2.6 0 1 0 5.2 0 2.6 2.6 0 1 0-5.2 0M6.3 6.3L9 9" fill="none" stroke="currentColor" strokeWidth=".9" />,
};

export function Tools({ app, list }: { app: string; list: string[] }) {
  return (
    <div className="cs-tools">
      {list.map((t) => (
        <div key={t} className="cs-tool" data-tool={`${app}-${t}`}>
          <svg viewBox="0 0 10 10" width={9} height={9}>
            {GLYPH[t]}
          </svg>
        </div>
      ))}
    </div>
  );
}

/** The client's logo mark: a coffee bean with a leaf, drawn on a 100 × 100 box. */
export const MARK = {
  bean: "M50 24 C72 24 84 44 80 64 C76 86 58 96 42 92 C24 88 16 68 20 48 C24 32 34 24 50 24 Z",
  crease: "M55 28 C40 46 62 66 46 90",
  leaf: "M50 24 C50 14 58 6 72 6 C72 16 62 24 50 24 Z",
  /** pen-tool anchors, as % of the box */
  anchors: [
    [50, 24],
    [80, 64],
    [42, 92],
    [20, 48],
    [72, 6],
  ] as const,
};

export function Mark({ size, light = false }: { size: number; light?: boolean }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size}>
      <path d={MARK.bean} fill={light ? BRAND.cream : BRAND.green} />
      <path d={MARK.crease} fill="none" stroke={light ? BRAND.green : BRAND.cream} strokeWidth={5} strokeLinecap="round" />
      <path d={MARK.leaf} fill={BRAND.orange} />
    </svg>
  );
}

/** A cold-brew glass for the campaign key visual (60 × 80). */
export function Cup({ w }: { w: number }) {
  return (
    <svg viewBox="0 0 60 80" width={w} height={(w * 80) / 60}>
      <rect x="38" y="0" width="4" height="40" rx="2" fill={BRAND.green} transform="rotate(14 40 20)" />
      <path d="M12 16 H48 L44 74 Q43 78 38 78 H22 Q17 78 16 74 Z" fill="#fff" fillOpacity=".55" />
      <path d="M14 26 H46 L43.5 72 Q43 75 38 75 H22 Q17 75 16.5 72 Z" fill={BRAND.coffee} />
      <path d="M14 26 H46 L45.6 32 H14.4 Z" fill="#c98b5b" />
      <rect x="20" y="36" width="9" height="9" rx="2" fill="#fff" fillOpacity=".45" transform="rotate(-12 24 40)" />
      <rect x="31" y="44" width="8" height="8" rx="2" fill="#fff" fillOpacity=".4" transform="rotate(16 35 48)" />
      <circle cx="30" cy="61" r="7" fill={BRAND.cream} />
      <g transform="translate(24.5 55.5) scale(.11)">
        <path d={MARK.bean} fill={BRAND.green} />
        <path d={MARK.leaf} fill={BRAND.orange} />
      </g>
    </svg>
  );
}

/** A 250 g coffee bag for the packaging frame (60 × 90). */
export function Bag({ w }: { w: number }) {
  return (
    <svg viewBox="0 0 60 90" width={w} height={(w * 90) / 60}>
      <path d="M8 10 H52 L56 86 Q56 88 54 88 H6 Q4 88 4 86 Z" fill={BRAND.green} />
      <path d="M8 10 H52 L52.6 20 H7.4 Z" fill="#24493f" />
      <path d="M8 4 H52 V10 H8 Z" fill="#1c3a32" />
      <rect x="11" y="30" width="38" height="44" rx="3" fill={BRAND.cream} />
      <g transform="translate(21 32) scale(.18)">
        <path d={MARK.bean} fill={BRAND.green} />
        <path d={MARK.crease} fill="none" stroke={BRAND.cream} strokeWidth={6} />
        <path d={MARK.leaf} fill={BRAND.orange} />
      </g>
      <text x="30" y="60" textAnchor="middle" fontSize="6" fontFamily="var(--font-serif-roman), Georgia, serif" fill={BRAND.ink}>
        Bloom &amp; Bean
      </text>
      <text x="30" y="67" textAnchor="middle" fontSize="3" letterSpacing=".4" fill={BRAND.green} fontWeight="700">
        COLD BREW · 250 G
      </text>
    </svg>
  );
}
