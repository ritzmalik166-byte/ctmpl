import { APPS, BRAND, SCREEN } from "./designer.constants";
import { AppIcon, Bag, CSS, Cup, FigmaLogo, Mark } from "./Screen.Parts";
import { IllustratorView, InDesignView, PhotoshopView } from "./Screen.Adobe";

const FRAME_LABEL = { position: "absolute", top: -8, left: 0, fontSize: 5, color: "#6b6b6b", whiteSpace: "nowrap" } as const;

/* ------------------------------------------------------------------ */
/* 3 · Figma: the brand kit, packaging drawn in, the client approves    */
/* ------------------------------------------------------------------ */
function FigmaView() {
  return (
    <div className="cs-view" data-app={3} style={{ background: "#e5e5e5", color: "#1e1e1e" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 16, background: "#2c2c2c", display: "flex", alignItems: "center", gap: 6, padding: "0 7px", color: "#fff", fontSize: 6 }}>
        <FigmaLogo h={9} />
        <span style={{ opacity: 0.6 }}>Drafts /</span>
        <b>{APPS[3].doc}</b>
        <span style={{ marginLeft: "auto", display: "flex" }}>
          {["#9b5de5", "#0acf83", "#e08a3c"].map((c, i) => (
            <i key={c} data-fg-avatar={i} style={{ width: 10, height: 10, borderRadius: "50%", background: c, border: "1.5px solid #2c2c2c", marginLeft: -3, opacity: i === 0 ? 0 : 1 }} />
          ))}
        </span>
        <span style={{ padding: "2px 6px", borderRadius: 3, background: "#383838" }}>▶ Present</span>
        <span className="cs-btn" data-fg-share style={{ background: "#0d99ff" }}>
          Share
        </span>
      </div>
      {/* layers */}
      <div style={{ position: "absolute", left: 0, top: 16, bottom: 0, width: 84, background: "#fff", borderRight: "1px solid #e1e1e1", padding: "5px 6px", fontSize: 5.8 }}>
        <div style={{ fontWeight: 700, marginBottom: 4 }}>Layers</div>
        {["# Instagram · 1080×1080", "# Story · 1080×1920", "# Packaging · 250 g bag", "# Colours", "# Type"].map((l, i) => (
          <div key={l} className="cs-row" data-fg-layer={i} style={{ paddingLeft: 2, color: "#333", opacity: i === 2 ? 0 : 1 }}>
            {l}
          </div>
        ))}
      </div>
      {/* design panel */}
      <div style={{ position: "absolute", right: 0, top: 16, bottom: 0, width: 92, background: "#fff", borderLeft: "1px solid #e1e1e1", padding: "5px 7px", fontSize: 5.8 }}>
        <div style={{ fontWeight: 700, marginBottom: 4 }}>Design</div>
        <div style={{ color: "#888" }}>Frame</div>
        <div style={{ display: "flex", gap: 4, margin: "2px 0 6px" }}>
          <span>W <b data-fg-w>0</b></span>
          <span>H <b data-fg-h>0</b></span>
        </div>
        <div style={{ color: "#888" }}>Colour styles</div>
        {[["Bean green", BRAND.green], ["Bloom orange", BRAND.orange], ["Crema", BRAND.cream], ["Roast ink", BRAND.ink]].map(([n, c]) => (
          <div key={n} style={{ display: "flex", alignItems: "center", gap: 4, height: 11 }}>
            <i style={{ width: 7, height: 7, borderRadius: 1.5, background: c, border: "1px solid #ddd" }} />
            {n}
          </div>
        ))}
        <div style={{ color: "#888", marginTop: 5 }}>Export</div>
        <div style={{ border: "1px solid #ddd", borderRadius: 3, padding: "2px 4px", marginTop: 2 }}>2x · PNG · PDF</div>
      </div>
      {/* canvas */}
      <div style={{ position: "absolute", left: 84, right: 92, top: 16, bottom: 0 }}>
        <div data-fg-frame={0} style={{ position: "absolute", left: 14, top: 22, width: 92, height: 92, background: "linear-gradient(160deg,#f6c98f,#e5875a 60%,#c95f45)", overflow: "hidden" }}>
          <span style={FRAME_LABEL}>Instagram post</span>
          <div style={{ position: "absolute", left: 6, top: 6, fontSize: 9.5, lineHeight: 1, fontWeight: 800, color: "#fff", width: 60 }}>Brewed for big ideas.</div>
          <div style={{ position: "absolute", right: 4, bottom: 0 }}>
            <Cup w={40} />
          </div>
        </div>
        <div data-fg-frame={1} style={{ position: "absolute", left: 114, top: 22, width: 52, height: 92, background: BRAND.green, overflow: "hidden" }}>
          <span style={FRAME_LABEL}>Story</span>
          <div style={{ display: "grid", placeItems: "center", marginTop: 12 }}>
            <Mark size={26} light />
          </div>
          <div style={{ textAlign: "center", color: BRAND.cream, fontFamily: "var(--font-serif-roman), Georgia, serif", fontSize: 7, marginTop: 4 }}>Fresh drop</div>
          <div style={{ margin: "8px auto 0", width: 34, padding: "2px 0", borderRadius: 6, background: BRAND.orange, color: "#fff", fontSize: 5, fontWeight: 700, textAlign: "center" }}>Swipe up</div>
        </div>
        <div data-fg-frame={2} style={{ position: "absolute", left: 176, top: 22, width: 80, height: 112, background: "#fff", transformOrigin: "0 0" }}>
          <span style={FRAME_LABEL}>Packaging · 250 g bag</span>
          <div data-fg-bag style={{ display: "grid", placeItems: "center", height: "100%", opacity: 0 }}>
            <Bag w={60} />
          </div>
          <div data-fg-sel style={{ position: "absolute", inset: -1, border: "1px solid #0d99ff" }} />
        </div>
        <span className="cs-pt" data-fg-start style={{ left: 176, top: 22 }} />
        <span className="cs-pt" data-fg-end style={{ left: 256, top: 134 }} />
        <div data-fg-frame={3} style={{ position: "absolute", left: 14, top: 128, width: 152, height: 34, background: "#fff", display: "flex", gap: 4, padding: 5 }}>
          <span style={FRAME_LABEL}>Colours · Type</span>
          {[BRAND.green, BRAND.orange, BRAND.cream, BRAND.ink].map((c) => (
            <i key={c} style={{ flex: 1, borderRadius: 2, background: c, border: "1px solid #eee" }} />
          ))}
          <span style={{ fontFamily: "var(--font-serif-roman), Georgia, serif", fontSize: 16, lineHeight: "24px", padding: "0 3px", color: BRAND.ink }}>Aa</span>
        </div>
        {/* the client's cursor and comment */}
        <div data-fg-client style={{ position: "absolute", left: 0, top: 0, opacity: 0, zIndex: 3 }}>
          <svg width="9" height="11" viewBox="0 0 9 11">
            <path d="M0 0 L8 6 L4.4 6.4 L2.6 10.4 Z" fill="#9b5de5" stroke="#fff" strokeWidth=".7" />
          </svg>
          <span style={{ position: "absolute", left: 7, top: 9, padding: "1px 4px", borderRadius: 3, background: "#9b5de5", color: "#fff", fontSize: 5, whiteSpace: "nowrap" }}>Riya · Client</span>
        </div>
        <div data-fg-comment style={{ position: "absolute", left: 200, top: 112, width: 92, padding: "5px 6px", borderRadius: "7px 7px 7px 1px", background: "#fff", boxShadow: "0 3px 10px rgb(0 0 0/.18)", fontSize: 5.8, lineHeight: 1.35, opacity: 0, zIndex: 2 }}>
          <b style={{ color: "#9b5de5" }}>Riya</b> <span style={{ color: "#999" }}>· now</span>
          <div>Love the bag! Approved for print ✅</div>
        </div>
      </div>
      <div className="cs-toast" data-fg-toast style={{ top: 22 }}>
        🔗 Link copied · shared with Riya
      </div>
    </div>
  );
}

/** The whole monitor: menubar, the four apps, the dock and the pointer. */
export default function Screen() {
  const inset = SCREEN.inset;
  return (
    <div className="cs-s" data-screen style={{ left: inset, top: inset, width: SCREEN.w - inset * 2, height: SCREEN.h - inset * 2 }}>
      <style>{CSS}</style>
      <div className="cs-menu">
        <span style={{ fontSize: 8 }}></span>
        <b data-appname>{APPS[0].name}</b>
        <span>File</span>
        <span>Edit</span>
        <span>Object</span>
        <span>Type</span>
        <span>View</span>
        <span>Window</span>
        <span>Help</span>
        <span style={{ marginLeft: "auto" }}>Wi‑Fi · 10:42</span>
      </div>
      <IllustratorView />
      <PhotoshopView />
      <InDesignView />
      <FigmaView />
      <div className="cs-dock">
        {APPS.map((a, i) => (
          <div key={a.key} data-dock={i}>
            <AppIcon app={a.key} size={18} />
          </div>
        ))}
      </div>
      <svg data-cursor width="11" height="14" viewBox="0 0 11 14" style={{ position: "absolute", left: 0, top: 0, zIndex: 9, overflow: "visible" }}>
        <path d="M0.6 0.6 L0.6 11.4 L3.4 8.8 L5.4 13 L7.2 12.2 L5.3 8.1 L9.2 8.1 Z" fill="#111" stroke="#fff" strokeWidth="1" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
