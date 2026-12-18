import { BRAND, APPS } from "./designer.constants";
import { Cup, MARK, Mark, Tools } from "./Screen.Parts";

function Tabs({ i }: { i: number }) {
  return (
    <div className="cs-tabs">
      <div className="cs-tab">{APPS[i].doc} ×</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 0 · Illustrator: the logo is drawn with the pen, filled, lettered    */
/* ------------------------------------------------------------------ */
export function IllustratorView() {
  return (
    <div className="cs-view" data-app={0} style={{ background: "#323232" }}>
      <Tabs i={0} />
      <Tools app="ai" list={["select", "direct", "pen", "type", "rect", "ellipse", "brush", "hand", "zoom"]} />
      <div className="cs-canvas">
        <div data-ai-board style={{ position: "absolute", left: 100, top: 20, width: 210, height: 160, background: "#fff", boxShadow: "0 2px 6px rgb(0 0 0/.35)" }}>
          <span style={{ position: "absolute", left: 0, top: -9, fontSize: 5.5, color: "#ddd" }}>01 · Primary logo</span>
          <div style={{ position: "absolute", left: 73, top: 10, width: 64, height: 64 }}>
            <svg viewBox="0 0 100 100" width={64} height={64} style={{ overflow: "visible" }}>
              <path data-ai-fill="bean" d={MARK.bean} fill={BRAND.green} opacity={0} />
              <path data-ai-fill="leaf" d={MARK.leaf} fill={BRAND.orange} opacity={0} />
              <path data-ai-stroke d={MARK.bean} fill="none" stroke="#1473e6" strokeWidth={1.4} pathLength={1} strokeDasharray="1" strokeDashoffset="1" />
              <path data-ai-stroke d={MARK.leaf} fill="none" stroke="#1473e6" strokeWidth={1.4} pathLength={1} strokeDasharray="1" strokeDashoffset="1" />
              <path data-ai-crease d={MARK.crease} fill="none" stroke={BRAND.cream} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset="1" />
              {MARK.anchors.map(([x, y], i) => (
                <rect key={i} data-ai-anchor x={x - 2.6} y={y - 2.6} width={5.2} height={5.2} fill="#fff" stroke="#1473e6" strokeWidth={1.2} opacity={0} />
              ))}
            </svg>
            {MARK.anchors.map(([x, y], i) => (
              <span key={i} className="cs-pt" data-ai-pt={i} style={{ left: `${x}%`, top: `${y}%` }} />
            ))}
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 80, textAlign: "center", fontFamily: "var(--font-serif-roman), Georgia, serif", fontSize: 21, color: BRAND.ink, letterSpacing: -0.2, lineHeight: 1 }}>
            <span data-ai-word data-text="Bloom & Bean" />
          </div>
          <div data-ai-tag style={{ position: "absolute", left: 0, right: 0, top: 106, textAlign: "center", fontSize: 5.5, fontWeight: 700, letterSpacing: 1.6, color: BRAND.green, opacity: 0 }}>
            SPECIALTY COFFEE · NOIDA
          </div>
          <div data-ai-guides style={{ position: "absolute", left: 60, right: 60, top: 76, height: 40, border: "1px solid #1473e6", opacity: 0 }} />
        </div>
        {/* lock-ups */}
        <div style={{ position: "absolute", left: 100, top: 192, width: 210, display: "flex", gap: 6 }}>
          {[
            { bg: BRAND.green, light: true, label: "Reversed" },
            { bg: BRAND.cream, light: false, label: "On cream" },
            { bg: BRAND.ink, light: true, label: "Icon" },
          ].map((l, i) => (
            <div key={i} data-ai-lockup style={{ flex: 1, height: 44, borderRadius: 3, background: l.bg, display: "flex", alignItems: "center", justifyContent: "center", gap: 4, opacity: 0 }}>
              <Mark size={18} light={l.light} />
              {i < 2 && <span style={{ fontFamily: "var(--font-serif-roman), Georgia, serif", fontSize: 7.5, whiteSpace: "nowrap", color: l.light ? BRAND.cream : BRAND.ink }}>Bloom &amp; Bean</span>}
            </div>
          ))}
        </div>
      </div>
      <div className="cs-panel">
        <div className="cs-ph">Properties</div>
        <div style={{ fontSize: 5.5, color: "#aaa" }}>Fill · Stroke</div>
        <div style={{ display: "flex", gap: 4, margin: "3px 0 7px" }}>
          <i data-ai-fillchip style={{ width: 14, height: 14, background: "#fff", border: "1px solid #888" }} />
          <i style={{ width: 14, height: 14, border: "2px solid #1473e6" }} />
        </div>
        <div className="cs-ph">Swatches · Brand</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 3 }}>
          {[BRAND.green, BRAND.orange, BRAND.cream, BRAND.ink, BRAND.coffee, "#c98b5b", "#fff", "#000", "#e9c46a", "#8ab17d", "#d9604a", "#9aa5ab"].map((c, i) => (
            <i key={i} data-ai-swatch={i} style={{ height: 12, borderRadius: 2, background: c, border: "1px solid #222" }} />
          ))}
        </div>
        <div className="cs-ph" style={{ marginTop: 8 }}>Character</div>
        <div className="cs-row" style={{ background: "#262626" }}>Instrument Serif · Regular</div>
        <div className="cs-ph" style={{ marginTop: 8 }}>Layers</div>
        {["Tagline", "Wordmark", "Leaf", "Bean"].map((l, i) => (
          <div key={l} className="cs-row" data-ai-layer={3 - i} style={{ opacity: 0 }}>
            <span style={{ width: 3, height: 9, background: ["#e08a3c", "#1473e6", "#e08a3c", "#2f5d50"][i] }} /> 👁 {l}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 1 · Photoshop: the campaign key visual is selected, graded, lettered */
/* ------------------------------------------------------------------ */
export function PhotoshopView() {
  return (
    <div className="cs-view" data-app={1} style={{ background: "#323232" }}>
      <Tabs i={1} />
      <Tools app="ps" list={["select", "quick", "brush", "type", "rect", "hand", "zoom"]} />
      <div className="cs-canvas" style={{ background: "#282828" }}>
        <div data-ps-poster style={{ position: "absolute", left: 128, top: 14, width: 150, height: 188, overflow: "hidden", boxShadow: "0 2px 8px rgb(0 0 0/.5)" }}>
          <div data-ps-bg style={{ position: "absolute", inset: 0, background: "linear-gradient(160deg,#f6c98f,#e5875a 60%,#c95f45)" }} />
          <div style={{ position: "absolute", left: 30, top: 70, width: 110, height: 110, borderRadius: "50%", background: "rgb(255 240 220/.35)" }} />
          <div style={{ position: "absolute", left: 8, top: 8, display: "flex", alignItems: "center", gap: 3 }}>
            <Mark size={12} light />
            <span style={{ fontFamily: "var(--font-serif-roman), Georgia, serif", fontSize: 7, color: BRAND.cream }}>Bloom &amp; Bean</span>
          </div>
          <div data-ps-head style={{ position: "absolute", left: 9, right: 9, top: 26, fontSize: 17, lineHeight: 1.02, fontWeight: 800, color: "#fff", letterSpacing: -0.5, textShadow: "0 1px 0 rgb(0 0 0/.12)" }} data-text="Brewed for big ideas." />
          <div data-ps-sub style={{ position: "absolute", left: 9, top: 66, fontSize: 6.5, color: "#fff7ec", fontWeight: 600, opacity: 0 }}>
            New cold brew · now in Noida
          </div>
          <div style={{ position: "absolute", left: 66, top: 82 }} data-ps-cup>
            <Cup w={66} />
          </div>
          <div data-ps-cta style={{ position: "absolute", left: 9, bottom: 12, padding: "4px 9px", borderRadius: 9, background: BRAND.green, color: "#fff", fontSize: 6.5, fontWeight: 700, opacity: 0 }}>
            Order now →
          </div>
          <div className="cs-ants" data-ps-ants style={{ left: 62, top: 78, width: 76, height: 96 }} />
        </div>
        <span className="cs-pt" data-ps-headpt style={{ left: 150, top: 46 }} />
      </div>
      <div className="cs-panel">
        <div className="cs-ph">Properties · Hue/Saturation</div>
        {[
          ["Hue", "data-ps-track", true],
          ["Saturation", "", false],
          ["Lightness", "", false],
        ].map(([label, hook, live]) => (
          <div key={label as string} style={{ marginBottom: 6 }}>
            <div style={{ display: "flex", fontSize: 5.5, color: "#bbb" }}>
              {label}
              <span style={{ marginLeft: "auto" }} {...(live ? { "data-ps-hue": "" } : {})}>
                {live ? "0" : label === "Saturation" ? "+12" : "0"}
              </span>
            </div>
            <div {...(hook ? { [hook as string]: "" } : {})} style={{ position: "relative", height: 4, marginTop: 3, borderRadius: 2, background: live ? "linear-gradient(90deg,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)" : "#5a5a5a" }}>
              <i {...(live ? { "data-ps-knob": "" } : {})} style={{ position: "absolute", top: -2, left: live ? "50%" : label === "Saturation" ? "56%" : "50%", width: 8, height: 8, marginLeft: -4, borderRadius: "50%", background: "#eee", border: "1px solid #222" }} />
            </div>
          </div>
        ))}
        <div className="cs-ph" style={{ marginTop: 8 }}>Layers</div>
        {["Headline", "CTA", "Cold brew glass", "Hue/Saturation 1", "Background"].map((l, i) => (
          <div key={l} className="cs-row" data-ps-layer={i} style={{ height: 14, borderTop: "1px solid #2a2a2a" }}>
            👁 <span style={{ width: 12, height: 9, background: i === 0 ? "#fff" : i === 1 ? BRAND.green : i === 2 ? BRAND.coffee : i === 3 ? "#777" : "#e5875a", border: "1px solid #222", display: "inline-block" }} />
            {l}
          </div>
        ))}
        <div style={{ position: "absolute", left: 7, right: 7, bottom: 32 }}>
          <span className="cs-btn" data-ps-export style={{ width: "100%" }}>
            Export As… PNG
          </span>
        </div>
      </div>
      <div className="cs-toast" data-ps-toast>
        ✓ Exported BloomBean_KV_1080×1350.png
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 2 · InDesign: the brochure spread, image placed and copy written     */
/* ------------------------------------------------------------------ */
const BODY =
  "Every Bloom & Bean blend is roasted in small batches in Noida, then rushed to your cup within a week. Smooth, never bitter, and brewed cold for eighteen hours.";

export function InDesignView() {
  return (
    <div className="cs-view" data-app={2} style={{ background: "#323232" }}>
      <Tabs i={2} />
      <Tools app="id" list={["select", "direct", "type", "frame", "rect", "hand", "zoom"]} />
      <div className="cs-canvas" style={{ background: "#3d3d3d" }}>
        <div style={{ position: "absolute", left: 72, top: 16, width: 264, height: 172, display: "flex", boxShadow: "0 2px 8px rgb(0 0 0/.45)" }}>
          {/* left page: the photo frame */}
          <div style={{ position: "relative", flex: 1, background: "#fff", borderRight: "1px solid #ddd" }}>
            <div data-id-frame style={{ position: "absolute", left: 8, top: 8, right: 8, height: 100, border: "1px solid #c44", overflow: "hidden" }}>
              <svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 10 10" style={{ position: "absolute", inset: 0 }}>
                <path d="M0 0L10 10M10 0L0 10" stroke="#c44" strokeWidth=".08" />
              </svg>
              <div data-id-photo style={{ position: "absolute", inset: 0, background: "linear-gradient(160deg,#f6d7b0,#d98f63)", opacity: 0, display: "grid", placeItems: "center" }}>
                <Cup w={50} />
              </div>
            </div>
            <div style={{ position: "absolute", left: 8, top: 116, right: 8, fontSize: 5, color: "#666", lineHeight: 1.5 }}>
              <b style={{ color: BRAND.green }}>01</b> · Cold brew, 18 hours, small batch.
            </div>
            <div data-id-quote style={{ position: "absolute", left: 8, right: 8, top: 132, fontFamily: "var(--font-serif-italic), Georgia, serif", fontSize: 10, color: BRAND.orange, lineHeight: 1.1, opacity: 0 }}>
              “Roasted Monday. In your cup by Friday.”
            </div>
            <span style={{ position: "absolute", left: 8, bottom: 5, fontSize: 4.5, color: "#999" }}>2</span>
          </div>
          {/* right page: the copy */}
          <div style={{ position: "relative", flex: 1, background: "#fff" }}>
            <div style={{ position: "absolute", left: 10, top: 10, display: "flex", alignItems: "center", gap: 3 }}>
              <Mark size={11} />
              <span style={{ fontFamily: "var(--font-serif-roman), Georgia, serif", fontSize: 6.5, color: BRAND.ink }}>Bloom &amp; Bean</span>
            </div>
            <div data-id-textframe style={{ position: "absolute", left: 8, right: 8, top: 26, bottom: 18, border: "1px solid #5b8def", opacity: 0.0 }} />
            <div data-id-head data-text="Good coffee. Better mornings." style={{ position: "absolute", left: 10, right: 10, top: 30, fontFamily: "var(--font-serif-roman), Georgia, serif", fontSize: 15, lineHeight: 1.05, color: BRAND.ink }} />
            <div data-id-body data-text={BODY} style={{ position: "absolute", left: 10, right: 10, top: 70, fontSize: 5.6, lineHeight: 1.55, color: "#333" }} />
            <span style={{ position: "absolute", right: 8, bottom: 5, fontSize: 4.5, color: "#999" }}>3</span>
          </div>
          <span className="cs-pt" data-id-headpt style={{ left: 150, top: 36 }} />
        </div>
        <div style={{ position: "absolute", left: 8, bottom: 32, display: "flex", alignItems: "center", gap: 4, fontSize: 6, color: "#ddd" }}>
          <i data-id-dot style={{ width: 6, height: 6, borderRadius: "50%", background: "#e5484d" }} />
          <span data-id-pre>1 error · overset text</span>
        </div>
      </div>
      <div className="cs-panel">
        <div className="cs-ph">Pages</div>
        <div style={{ display: "flex", gap: 3, marginBottom: 8 }}>
          {[1, 2, 3, 4].map((p) => (
            <div key={p} style={{ flex: 1, height: 26, background: p === 2 || p === 3 ? "#e8e8e8" : "#bdbdbd", border: p === 2 || p === 3 ? "1px solid #1473e6" : "1px solid #222", fontSize: 5, color: "#555", display: "grid", placeItems: "end center" }}>
              {p}
            </div>
          ))}
        </div>
        <div className="cs-ph">Paragraph styles</div>
        {["Headline · Serif 30", "Body · Inter 9/14", "Pull quote · Italic"].map((s, i) => (
          <div key={s} className="cs-row" data-id-style={i}>
            {s}
          </div>
        ))}
        <div className="cs-ph" style={{ marginTop: 8 }}>Swatches · CMYK</div>
        <div style={{ display: "flex", gap: 3 }}>
          {[BRAND.green, BRAND.orange, BRAND.ink, BRAND.cream].map((c) => (
            <i key={c} style={{ flex: 1, height: 10, background: c, border: "1px solid #222" }} />
          ))}
        </div>
        <div style={{ marginTop: 8, fontSize: 5.5, color: "#aaa" }}>
          Words <b data-id-words style={{ color: "#fff" }}>0</b> · Bleed 3 mm
        </div>
      </div>
    </div>
  );
}
