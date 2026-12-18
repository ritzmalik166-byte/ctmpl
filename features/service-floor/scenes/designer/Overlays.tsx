import type { CSSProperties } from "react";
import { BUBBLES, SPOTS, STAGE } from "./designer.constants";
import { MARK } from "./Screen.Parts";

/**
 * On a small stage the overlays would shrink to nothing, so they are drawn
 * bigger there: 1× from a 620 px wide scene, up to 1.8× on a phone.
 */
const BOOST = "clamp(1, tan(atan2(620px, 100cqw)), 1.8)";

export function Bubble({ b }: { b: (typeof BUBBLES)[number] }) {
  const spot = SPOTS[b.spot];
  const left = spot.side === "left";
  const pos: CSSProperties = left ? { left: spot.x } : { right: STAGE.w - spot.x };
  return (
    <div style={{ position: "absolute", top: spot.y, ...pos, transform: "translateY(-50%)" }}>
      <div style={{ transform: `scale(${BOOST})`, transformOrigin: left ? "0% 30%" : "100% 30%" }}>
        <div data-bubble={b.key} style={{ opacity: 0, visibility: "hidden" }}>
          <div data-bob style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 22px 10px 10px", borderRadius: 24, background: "#fffaf2", boxShadow: "0 5px 0 rgb(120 90 60 / 0.16), 0 14px 26px rgb(61 41 20 / 0.16)", border: "2px solid #efe2cf", whiteSpace: "nowrap" }}>
            <span style={{ width: 50, height: 50, borderRadius: 16, background: b.color, display: "grid", placeItems: "center", flex: "none", boxShadow: "inset 0 -4px 0 rgb(0 0 0 / 0.15)" }}>
              <svg viewBox="0 0 24 24" width={30} height={30}>
                <path d="M5 19l2.5-6.5L17 3l4 4-9.5 9.5zM7.5 12.5l4 4" fill="none" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
              </svg>
            </span>
            <span style={{ display: "flex", flexDirection: "column", gap: 2, fontFamily: "var(--font-inter), system-ui, sans-serif" }}>
              <b style={{ fontSize: 25, lineHeight: 1.05, color: "#2b2f38", fontWeight: 800, letterSpacing: -0.4 }}>{b.label}</b>
              <span style={{ fontSize: 19, lineHeight: 1.1, color: b.color, fontWeight: 700 }}>{b.value}</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

const SKETCH = { fill: "none", stroke: "#4a3b2f", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/**
 * The thought cloud above his head (top-left of the stage). Three ideas:
 * 0 logo sketches (one gets circled), 1 the campaign line, 2 a coffee bag.
 * Every pencil line is a `data-sketch` path drawn in with its dash.
 */
export function Thought() {
  return (
    <div style={{ position: "absolute", left: 6, top: -4, width: 250, height: 150 }}>
      <div style={{ width: "100%", height: "100%", transform: `scale(${BOOST})`, transformOrigin: "0% 0%" }}>
        <div data-cloud style={{ position: "relative", width: "100%", height: "100%", opacity: 0, visibility: "hidden", transformOrigin: "85% 90%" }}>
          <svg viewBox="0 0 250 150" width={250} height={150} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <path
              d="M40 112 C14 112 6 84 26 72 C14 50 36 28 60 36 C68 12 104 8 118 26 C134 6 172 10 178 34 C204 26 232 46 222 72 C244 84 232 116 204 112 C196 132 160 136 146 120 C132 136 96 136 86 120 C72 132 44 128 40 112 Z"
              fill="#fffaf2"
              stroke="#efe2cf"
              strokeWidth={3}
            />
            <circle data-trail cx={238} cy={128} r={8} fill="#fffaf2" stroke="#efe2cf" strokeWidth={2.5} />
            <circle data-trail cx={256} cy={146} r={5} fill="#fffaf2" stroke="#efe2cf" strokeWidth={2} />

            {/* 0 · logo thumbnails */}
            <g data-think={0} transform="translate(30 30)">
              <circle data-sketch cx={30} cy={36} r={20} {...SKETCH} pathLength={1} strokeDasharray="1" strokeDashoffset="1" />
              <path data-sketch d="M30 18 C22 30 38 42 30 54" {...SKETCH} pathLength={1} strokeDasharray="1" strokeDashoffset="1" />
              <g transform="translate(64 14) scale(.44)">
                <path data-sketch d={MARK.bean} {...SKETCH} strokeWidth={5} pathLength={1} strokeDasharray="1" strokeDashoffset="1" />
                <path data-sketch d={MARK.leaf} {...SKETCH} strokeWidth={5} pathLength={1} strokeDasharray="1" strokeDashoffset="1" />
              </g>
              <path data-sketch d="M122 54 V20 C134 18 140 26 132 34 C144 34 144 54 122 54 M150 54 V20 C162 18 168 26 160 34 C172 34 172 54 150 54" {...SKETCH} pathLength={1} strokeDasharray="1" strokeDashoffset="1" />
              <ellipse data-circle cx={86} cy={38} rx={34} ry={30} fill="none" stroke="#d9483b" strokeWidth={3} pathLength={1} strokeDasharray="1" strokeDashoffset="1" transform="rotate(-8 86 38)" />
            </g>

            {/* 1 · the campaign line */}
            <g data-think={1} style={{ visibility: "hidden" }}>
              <text x={125} y={70} textAnchor="middle" fontFamily="var(--font-caveat), cursive" fontSize={27} fill="#4a3b2f">
                Brewed for
              </text>
              <text x={125} y={98} textAnchor="middle" fontFamily="var(--font-caveat), cursive" fontSize={27} fill="#4a3b2f">
                big ideas?
              </text>
              <path data-sketch d="M70 104 Q125 112 182 102" fill="none" stroke="#d9483b" strokeWidth={3} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset="1" />
            </g>

            {/* 2 · the coffee bag */}
            <g data-think={2} style={{ visibility: "hidden" }} transform="translate(96 30)">
              <path data-sketch d="M10 8 H48 L52 80 H6 Z M10 18 H48 M16 34 H42 V62 H16 Z" {...SKETCH} pathLength={1} strokeDasharray="1" strokeDashoffset="1" />
              <path data-sketch d="M29 38 C22 44 36 52 29 58" {...SKETCH} pathLength={1} strokeDasharray="1" strokeDashoffset="1" />
            </g>
          </svg>
          {/* the idea lands */}
          <div data-bulb style={{ position: "absolute", right: -8, top: -10, width: 46, height: 46, borderRadius: "50%", background: "#ffd54a", display: "grid", placeItems: "center", boxShadow: "0 0 0 6px rgb(255 213 74 / 0.35), 0 0 26px 8px rgb(255 213 74 / 0.6)", opacity: 0 }}>
            <svg viewBox="0 0 24 24" width={28} height={28}>
              <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" fill="#fff8d6" stroke="#7a5a00" strokeWidth="1.5" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
