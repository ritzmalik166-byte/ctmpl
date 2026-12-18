"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import * as THREE from "three";

/**
 * The artist's monitor in the 3D rendering hero, as a working 3D package:
 * title bar, menus and shading modes, tool rail, a live three.js viewport,
 * outliner, properties, timeline and status bar. On a loop a villa is
 * modelled part by part (wireframe, the new part selected with its gizmo),
 * shaded as clay, given its materials, then rendered in buckets from the
 * centre out (noise, samples counter, progress) and held as the final frame.
 *
 * The UI is laid out at CW × CH and fitted onto the monitor's glass in the
 * creative (1402 × 1122 px) with a homography (matrix3d). The stage is
 * mirrored, so the fit is mirrored too and the screen reads the right way.
 */

const CW = 820;
const CH = 540;
const IMG_W = 1402;
/** The glass: where the UI's corners land in the creative — TL, TR, BR, BL of the UI. */
const QUAD: [number, number][] = [
  [1346, 118],
  [543, 157],
  [582, 652],
  [1328, 674],
];

function homography(dst: [number, number][]) {
  const src = [
    [0, 0],
    [CW, 0],
    [CW, CH],
    [0, CH],
  ];
  const a: number[][] = [];
  src.forEach(([x, y], i) => {
    const [u, v] = dst[i];
    a.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u]);
    a.push([0, 0, 0, x, y, 1, -v * x, -v * y, v]);
  });
  for (let c = 0; c < 8; c++) {
    let p = c;
    for (let r = c + 1; r < 8; r++) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r;
    [a[c], a[p]] = [a[p], a[c]];
    for (let r = 0; r < 8; r++) {
      if (r === c) continue;
      const f = a[r][c] / a[c][c];
      for (let k = c; k < 9; k++) a[r][k] -= f * a[c][k];
    }
  }
  const h = a.map((row, i) => row[8] / row[i]);
  return `matrix3d(${h[0]},${h[3]},0,${h[6]},${h[1]},${h[4]},0,${h[7]},0,0,1,0,${h[2]},${h[5]},0,1)`;
}
const FIT = homography(QUAD);

/* ---------------- the villa ---------------- */
type Part = {
  name: string;
  size: [number, number, number];
  at: [number, number, number];
  color: string;
  tree?: boolean;
  glass?: boolean;
};
const PARTS: Part[] = [
  { name: "Site_Plinth", size: [9, 0.24, 7], at: [0, 0, 0.4], color: "#e6dccb" },
  { name: "Ground_Floor", size: [5.2, 1.5, 3.4], at: [-0.2, 0.24, -0.6], color: "#f1e9dc" },
  { name: "Glazing_GF", size: [3.6, 1.15, 0.06], at: [-0.6, 0.4, 1.13], color: "#5f819b", glass: true },
  { name: "Slab_L1", size: [6.2, 0.2, 4.2], at: [0, 1.74, -0.5], color: "#faf6ef" },
  { name: "First_Floor", size: [3.8, 1.4, 3.2], at: [-0.9, 1.94, -0.7], color: "#f1e9dc" },
  { name: "Timber_Fin", size: [1, 1.4, 3.3], at: [1.6, 1.94, -0.7], color: "#b5653c" },
  { name: "Glazing_L1", size: [2.6, 1, 0.06], at: [-1, 2.12, 0.92], color: "#5f819b", glass: true },
  { name: "Roof_Slab", size: [5.4, 0.16, 3.9], at: [0, 3.34, -0.6], color: "#faf6ef" },
  { name: "Column_01", size: [0.16, 1.5, 0.16], at: [2.7, 0.24, 1.3], color: "#faf6ef" },
  { name: "Pool", size: [3.2, 0.08, 1.5], at: [0.6, 0.24, 2.6], color: "#47acd3" },
  { name: "Tree_01", size: [1, 1.6, 1], at: [-3.4, 0.24, 1.8], color: "#6f9a4b", tree: true },
  { name: "Tree_02", size: [1.2, 2, 1.2], at: [3.6, 0.24, -1.6], color: "#5f8c42", tree: true },
  { name: "Tree_03", size: [0.9, 1.4, 0.9], at: [-3.2, 0.24, -2.4], color: "#7aa553", tree: true },
];
const BUILD_AT = (i: number) => 0.5 + i * 0.5;
const MODEL_END = BUILD_AT(PARTS.length) + 0.4;
const SOLID_END = MODEL_END + 2.2;
const MAT_END = SOLID_END + 2.4;
const RENDER_END = MAT_END + 5;
const LOOP = RENDER_END + 2.8;
const MODES = ["Wireframe", "Solid", "Material", "Rendered"] as const;

const CLAY = new THREE.Color("#c4c4c2");
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const backOut = (t: number) => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2;

/* ---------------- viewport geometry ---------------- */
const VP_W = 604;
const VP_H = 430;
const TILE = 34;

function RenderingStudio() {
  const root = useRef<HTMLDivElement>(null);
  const fit = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const overlay = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current;
    const box = fit.current;
    const cv = canvas.current;
    const ov = overlay.current;
    if (!el || !box || !cv || !ov) return;
    const parent = el.parentElement!;
    const q = <T extends Element>(s: string) => el.querySelector<T>(s)!;
    const qa = <T extends Element>(s: string) => [...el.querySelectorAll<T>(s)];

    // scale the 1402-px-wide layer to the stage
    const ro = new ResizeObserver(() => box.style.setProperty("--desk-s", String(parent.offsetWidth / IMG_W)));
    ro.observe(parent);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: "low-power" });
    } catch {
      return () => ro.disconnect();
    }
    renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));
    renderer.setSize(VP_W, VP_H, false);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, VP_W / VP_H, 0.1, 100);
    const target = new THREE.Vector3(0, 1.5, 0.3);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x8a7a66, 1.1));
    const sun = new THREE.DirectionalLight(0xfff0d8, 2.4);
    sun.position.set(7, 10, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 });
    sun.shadow.bias = -0.0008;
    scene.add(sun);

    const grid = new THREE.GridHelper(26, 26, 0x6b7380, 0x4a505a);
    scene.add(grid);
    const lawn = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: "#9cba78", roughness: 1 }));
    lawn.rotation.x = -Math.PI / 2;
    lawn.position.y = -0.01;
    lawn.receiveShadow = true;
    scene.add(lawn);

    const disposables: { dispose(): void }[] = [renderer, lawn.geometry, lawn.material as THREE.Material];
    type Built = { group: THREE.Group; meshes: THREE.Mesh[]; edges: THREE.LineSegments[]; part: Part };
    const built: Built[] = PARTS.map((part) => {
      const group = new THREE.Group();
      const meshes: THREE.Mesh[] = [];
      const add = (geo: THREE.BufferGeometry, color: string, pos: [number, number, number], flat = false) => {
        const mat = new THREE.MeshStandardMaterial({ color: CLAY.clone(), roughness: part.glass ? 0.15 : 0.85, metalness: part.glass ? 0.3 : 0, flatShading: flat });
        mat.userData.color = new THREE.Color(color);
        const m = new THREE.Mesh(geo, mat);
        m.position.set(...pos);
        m.castShadow = m.receiveShadow = true;
        group.add(m);
        meshes.push(m);
        disposables.push(geo, mat);
      };
      if (part.tree) {
        const [w, h] = part.size;
        add(new THREE.CylinderGeometry(0.07, 0.1, h * 0.45, 6).translate(0, h * 0.225, 0), "#7a5636", [0, 0, 0]);
        add(new THREE.IcosahedronGeometry(w * 0.62, 0), part.color, [0, h * 0.45 + w * 0.42, 0], true);
      } else {
        const [w, h, d] = part.size;
        add(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), part.color, [0, 0, 0]);
      }
      const edges = meshes.map((m) => {
        const geo = new THREE.EdgesGeometry(m.geometry, 20);
        const mat = new THREE.LineBasicMaterial({ color: 0xb9c6d4, transparent: true });
        const l = new THREE.LineSegments(geo, mat);
        l.position.copy(m.position);
        group.add(l);
        disposables.push(geo, mat);
        return l;
      });
      group.position.set(...part.at);
      scene.add(group);
      return { group, meshes, edges, part };
    });

    // the move gizmo on the selected part
    const gizmo = new THREE.Group();
    [
      [new THREE.Vector3(1, 0, 0), 0xe5484d],
      [new THREE.Vector3(0, 1, 0), 0x6cc644],
      [new THREE.Vector3(0, 0, 1), 0x3b82f6],
    ].forEach(([dir, color]) => gizmo.add(new THREE.ArrowHelper(dir as THREE.Vector3, new THREE.Vector3(), 1.3, color as number, 0.3, 0.16)));
    gizmo.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.Material | undefined;
      if (m) {
        m.depthTest = false;
        o.renderOrder = 10;
      }
    });
    scene.add(gizmo);

    /* ---------------- the render buckets (2D overlay) ---------------- */
    const octx = ov.getContext("2d")!;
    const cols = Math.ceil(VP_W / TILE);
    const rows = Math.ceil(VP_H / TILE);
    const cx = (cols - 1) / 2;
    const cy = (rows - 1) / 2;
    const order: [number, number][] = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) order.push([c, r]);
    order.sort(
      (a, b) =>
        Math.max(Math.abs(a[0] - cx), Math.abs(a[1] - cy)) - Math.max(Math.abs(b[0] - cx), Math.abs(b[1] - cy)) ||
        Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx),
    );
    const noise = document.createElement("canvas");
    noise.width = VP_W;
    noise.height = VP_H;
    {
      const n = noise.getContext("2d")!;
      const img = n.createImageData(VP_W, VP_H);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = Math.random() < 0.08 ? 200 + Math.random() * 55 : Math.random() * 90;
        img.data[i] = v;
        img.data[i + 1] = v * 0.97;
        img.data[i + 2] = v * 0.92;
        img.data[i + 3] = 255;
      }
      n.putImageData(img, 0, 0);
    }

    /* ---------------- the UI bits that follow the scene ---------------- */
    const ui = {
      modes: qa<HTMLElement>("[data-mode]"),
      tools: qa<HTMLElement>("[data-tool]"),
      rows: qa<HTMLElement>("[data-row]"),
      status: q<HTMLElement>("[data-ui=status]"),
      bar: q<HTMLElement>("[data-ui=bar]"),
      pct: q<HTMLElement>("[data-ui=pct]"),
      spp: q<HTMLElement>("[data-ui=spp]"),
      shading: q<HTMLElement>("[data-ui=shading]"),
      obj: q<HTMLElement>("[data-ui=obj]"),
      loc: qa<HTMLElement>("[data-loc]"),
      swatches: qa<HTMLElement>("[data-swatch]"),
      head: q<HTMLElement>("[data-ui=playhead]"),
      renderBtn: q<HTMLElement>("[data-ui=render]"),
      stats: q<HTMLElement>("[data-ui=stats]"),
    };
    const last = new Map<HTMLElement, string>();
    const text = (e: HTMLElement, s: string) => {
      if (last.get(e) !== s) {
        last.set(e, s);
        e.textContent = s;
      }
    };
    const flag = (e: HTMLElement, on: boolean) => {
      if (e.dataset.on !== String(on)) e.dataset.on = String(on);
    };
    const swatchOf = (c: string) => ["#f1e9dc", "#faf6ef", "#b5653c", "#5f819b", "#47acd3", "#6f9a4b"].indexOf(c);

    const frame = (t: number, still = false) => {
      const mode = t < MODEL_END ? 0 : t < SOLID_END ? 1 : t < MAT_END ? 2 : 3;
      // while modelling, the newest part is the selected one; while texturing, the one being painted
      let selected = mode === 0 ? built.reduce((acc, _b, i) => (t >= BUILD_AT(i) ? i : acc), -1) : -1;
      let verts = 0;
      built.forEach((b, i) => {
        const s = clamp((t - BUILD_AT(i)) / 0.4);
        const on = s > 0;
        b.group.visible = on;
        if (!on) return;
        const e = backOut(s);
        if (b.part.tree) b.group.scale.setScalar(Math.max(0.001, e));
        else b.group.scale.set(1, Math.max(0.001, e), 1);
        verts += b.part.tree ? 74 : 24;
        const k = mode < 2 ? 0 : mode === 3 ? 1 : clamp((t - SOLID_END - i * 0.14) / 0.45);
        if (mode === 2 && k > 0 && k < 1) selected = i;
        b.meshes.forEach((m) => {
          m.visible = mode > 0;
          const mat = m.material as THREE.MeshStandardMaterial;
          mat.color.copy(CLAY).lerp(mat.userData.color, k);
          if (b.part.glass) {
            mat.transparent = k > 0;
            mat.opacity = 1 - 0.35 * k;
          }
        });
        b.edges.forEach((l) => {
          l.visible = mode < 3;
          const mat = l.material as THREE.LineBasicMaterial;
          const sel = mode === 0 && i === selected;
          mat.color.set(mode === 0 ? (sel ? 0xf2a23c : 0xb9c6d4) : 0x2a2e35);
          mat.opacity = mode === 0 ? 1 : 0.35 * (1 - k);
        });
      });

      grid.visible = mode < 3;
      lawn.visible = mode === 3;
      scene.background = new THREE.Color(mode === 3 ? "#cfe1ea" : mode === 0 ? "#30343b" : "#3a3f47");

      const sel = selected >= 0 ? built[selected] : null;
      gizmo.visible = !!sel && mode < 3;
      if (sel) {
        gizmo.position.set(sel.part.at[0], sel.part.at[1] + sel.part.size[1] + 0.15, sel.part.at[2]);
      }

      // the camera orbits while modelling, settles for the render
      const settle = clamp((t - SOLID_END) / (MAT_END - SOLID_END));
      const free = -0.95 + (Math.min(t, SOLID_END) / SOLID_END) * 1.3;
      const ang = free + (0.62 - free) * (settle * settle * (3 - 2 * settle));
      const R = 13.5 - settle * 1.2;
      camera.position.set(target.x + Math.sin(ang) * R, 6.2 - settle * 0.9, target.z + Math.cos(ang) * R);
      camera.lookAt(target);
      renderer.render(scene, camera);

      // buckets
      octx.clearRect(0, 0, VP_W, VP_H);
      const rp = clamp((t - MAT_END) / (RENDER_END - MAT_END));
      if (mode === 3 && rp < 1 && !still) {
        const done = rp * order.length;
        octx.strokeStyle = "rgba(255,226,170,0.95)";
        octx.lineWidth = 1.5;
        order.forEach(([c, r], n) => {
          const x = c * TILE;
          const y = r * TILE;
          if (n >= done) {
            octx.globalAlpha = 1;
            octx.fillStyle = "#1c1f24";
            octx.fillRect(x, y, TILE, TILE);
            octx.globalAlpha = 0.28;
            octx.drawImage(noise, x, y, TILE, TILE, x, y, TILE, TILE);
            octx.globalAlpha = 1;
          }
          if (n >= done - 4 && n < done + 1) {
            const l = 8;
            octx.beginPath();
            octx.moveTo(x + 1, y + l);
            octx.lineTo(x + 1, y + 1);
            octx.lineTo(x + l, y + 1);
            octx.moveTo(x + TILE - l, y + 1);
            octx.lineTo(x + TILE - 1, y + 1);
            octx.lineTo(x + TILE - 1, y + l);
            octx.moveTo(x + 1, y + TILE - l);
            octx.lineTo(x + 1, y + TILE - 1);
            octx.lineTo(x + l, y + TILE - 1);
            octx.moveTo(x + TILE - l, y + TILE - 1);
            octx.lineTo(x + TILE - 1, y + TILE - 1);
            octx.lineTo(x + TILE - 1, y + TILE - l);
            octx.stroke();
          }
        });
      }

      // the UI
      ui.modes.forEach((e, i) => flag(e, i === mode));
      const tool = mode === 0 ? (Math.floor(t / 1.1) % 2 ? 4 : 1) : mode === 1 ? 2 : mode === 2 ? 5 : 6;
      ui.tools.forEach((e, i) => flag(e, i === tool));
      ui.rows.forEach((e) => {
        const i = Number(e.dataset.row);
        e.style.display = i < 0 || t >= BUILD_AT(i) ? "" : "none";
        flag(e, i >= 0 && i === selected && mode < 3);
      });
      text(ui.shading, `${MODES[mode]} · Camera_01 · Persp`);
      text(ui.obj, sel && mode < 3 ? sel.part.name : "Villa_Noida");
      const p = sel && mode < 3 ? sel.part.at : [0, 0, 0];
      ui.loc.forEach((e, i) => text(e, `${p[i].toFixed(2)} m`));
      const sw = sel ? swatchOf(sel.part.color) : -1;
      ui.swatches.forEach((e, i) => flag(e, i === sw && mode === 2));
      ui.head.style.left = `${(t / LOOP) * 100}%`;
      flag(ui.renderBtn, mode === 3 && rp < 1);
      text(ui.stats, `Verts ${(verts * 412).toLocaleString("en-US")} · Tris ${(verts * 760).toLocaleString("en-US")} · ${still ? "" : "60 fps"}`);
      const msg =
        mode === 0
          ? `Modelling · ${sel ? sel.part.name : ""}`
          : mode === 1
            ? "Clay shading · lighting check"
            : mode === 2
              ? "Applying materials"
              : rp < 1
                ? "Rendering · path tracer"
                : `Render complete · 00:0${(RENDER_END - MAT_END).toFixed(1)}`;
      text(ui.status, still ? "Render complete" : msg);
      ui.bar.style.width = `${(still ? 1 : mode === 3 ? rp : 0) * 100}%`;
      text(ui.pct, mode === 3 || still ? `${Math.round((still ? 1 : rp) * 100)}%` : "");
      text(ui.spp, mode === 3 || still ? `${String(Math.round((still ? 1 : rp) * 1024)).padStart(4, "0")} / 1024 spp` : "");
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      frame(RENDER_END + 0.5, true);
      return () => {
        ro.disconnect();
        disposables.forEach((d) => d.dispose());
      };
    }

    let visible = false;
    let clock = 0;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);
    const tick = (_time: number, dt: number) => {
      if (!visible || document.hidden) return;
      clock = (clock + Math.min(dt, 100) / 1000) % LOOP;
      frame(clock);
    };
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      io.disconnect();
      ro.disconnect();
      disposables.forEach((d) => d.dispose());
    };
  }, []);

  const tools = ["select", "move", "rotate", "scale", "extrude", "material", "render"] as const;

  return (
    <div ref={root} className="pointer-events-none absolute inset-0" aria-hidden="true">
      <div
        ref={fit}
        className="absolute top-0 left-0 origin-top-left"
        style={{ width: IMG_W, height: 1122, transform: "scale(var(--desk-s, 0))" }}
      >
        <div
          className="absolute top-0 left-0 flex origin-top-left flex-col overflow-hidden rounded-[12px] bg-[#1d2025] font-sans text-[9px] leading-none text-[#c3c9d2]"
          style={{ width: CW, height: CH, transform: FIT }}
        >
          {/* title bar */}
          <div className="flex h-[22px] shrink-0 items-center gap-[5px] border-b border-[#30353d] bg-[#25292f] px-2.5">
            <i className="size-[8px] rounded-full bg-[#e5574b]" />
            <i className="size-[8px] rounded-full bg-[#e9b23a]" />
            <i className="size-[8px] rounded-full bg-[#5fb14a]" />
            <span className="mx-auto font-semibold text-[#e3e7ec]">CTM Studio — Villa_Noida_v12.scene</span>
          </div>
          {/* menus, shading modes, render */}
          <div className="flex h-[26px] shrink-0 items-center gap-3 border-b border-[#30353d] bg-[#2a2e35] px-2.5">
            {["File", "Edit", "Create", "Modify", "Render", "View"].map((m) => (
              <span key={m}>{m}</span>
            ))}
            <div className="ml-auto flex overflow-hidden rounded-[4px] border border-[#3c424c]">
              {MODES.map((m) => (
                <span key={m} data-mode={m} className="px-2 py-[4px] data-[on=true]:bg-[#4a90d9] data-[on=true]:text-white">
                  {m}
                </span>
              ))}
            </div>
            <span data-ui="render" className="rounded-[4px] data-[on=true]:shadow-[0_0_10px_#e07b2c] data-[on=true]:brightness-125 bg-[#e07b2c] px-2.5 py-[4px] font-semibold text-white">
              ▶ Render
            </span>
          </div>
          <div className="flex min-h-0 flex-1">
            {/* tools */}
            <div className="flex w-[30px] shrink-0 flex-col items-center gap-[6px] border-r border-[#30353d] bg-[#25292f] pt-2">
              {tools.map((t) => (
                <span key={t} data-tool={t} className="grid size-[22px] place-items-center rounded-[4px] text-[#9aa3ae] data-[on=true]:bg-[#4a90d9] data-[on=true]:text-white">
                  <ToolIcon name={t} />
                </span>
              ))}
            </div>
            {/* viewport */}
            <div className="relative shrink-0 overflow-hidden" style={{ width: VP_W, height: VP_H }}>
              <canvas ref={canvas} className="absolute inset-0 size-full" />
              <canvas ref={overlay} width={VP_W} height={VP_H} className="absolute inset-0 size-full" />
              <span data-ui="shading" className="absolute top-2 left-2 rounded-[3px] bg-black/45 px-1.5 py-[3px] text-[#e7ebf0]" />
              <span data-ui="spp" className="absolute top-2 right-12 rounded-[3px] bg-black/55 px-1.5 py-[3px] font-semibold text-[#ffcf8a] empty:hidden" />
              <Axes />
              <span data-ui="stats" className="absolute bottom-2 left-2 text-[#9aa3ae]" />
            </div>
            {/* outliner + properties */}
            <div className="flex min-w-0 flex-1 flex-col border-l border-[#30353d] bg-[#24282e]">
              <div className="border-b border-[#30353d] bg-[#2a2e35] px-2 py-[5px] font-semibold text-[#e3e7ec]">Outliner</div>
              <div className="h-[218px] overflow-hidden py-1">
                <Row index={-1} label="Camera_01" icon="#8fb7ff" />
                <Row index={-1} label="Sun_Light" icon="#ffd36b" />
                {PARTS.map((p, i) => (
                  <Row key={p.name} index={i} label={p.name} icon={p.tree ? "#79b05a" : "#e8a25a"} />
                ))}
              </div>
              <div className="border-y border-[#30353d] bg-[#2a2e35] px-2 py-[5px] font-semibold text-[#e3e7ec]">Properties</div>
              <div className="flex flex-col gap-[7px] px-2 py-2">
                <div className="flex justify-between">
                  <span className="text-[#8d96a1]">Object</span>
                  <span data-ui="obj" className="font-semibold text-[#e3e7ec]" />
                </div>
                {["X", "Y", "Z"].map((a, i) => (
                  <div key={a} className="flex items-center gap-1.5">
                    <span className="w-2 text-[#8d96a1]">{a}</span>
                    <span data-loc={i} className="flex-1 rounded-[3px] bg-[#1b1e23] px-1.5 py-[3px] text-right" />
                  </div>
                ))}
                <span className="mt-1 text-[#8d96a1]">Material</span>
                <div className="flex gap-[5px]">
                  {["#f1e9dc", "#faf6ef", "#b5653c", "#5f819b", "#47acd3", "#6f9a4b"].map((c, i) => (
                    <i key={c} data-swatch={i} className="size-[15px] rounded-[3px] data-[on=true]:ring-2 data-[on=true]:ring-white" style={{ background: c }} />
                  ))}
                </div>
                {[
                  ["Roughness", "62%"],
                  ["Sun", "78%"],
                ].map(([l, w]) => (
                  <div key={l} className="flex items-center gap-1.5">
                    <span className="w-12 text-[#8d96a1]">{l}</span>
                    <span className="h-[5px] flex-1 rounded-full bg-[#1b1e23]">
                      <span className="block h-full rounded-full bg-[#4a90d9]" style={{ width: w }} />
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          {/* timeline */}
          <div className="relative h-[44px] shrink-0 border-t border-[#30353d] bg-[#22262b]">
            <div className="absolute inset-x-2 top-[6px] h-[10px] bg-[repeating-linear-gradient(90deg,#3d434c_0_1px,transparent_1px_16px)]" />
            {[0.08, 0.27, 0.41, 0.63, 0.88].map((x) => (
              <i key={x} className="absolute top-[24px] size-[7px] rotate-45 bg-[#e9b23a]" style={{ left: `calc(8px + ${x} * (100% - 16px))` }} />
            ))}
            <div className="absolute inset-x-2 top-0 bottom-0">
              <span data-ui="playhead" className="absolute top-0 bottom-0 w-[1.5px] bg-[#4a90d9]" />
            </div>
          </div>
          {/* status */}
          <div className="flex h-[18px] shrink-0 items-center gap-2 border-t border-[#30353d] bg-[#2a2e35] px-2.5">
            <span data-ui="status" className="text-[#e3e7ec]" />
            <span className="ml-auto h-[5px] w-[160px] overflow-hidden rounded-full bg-[#1b1e23]">
              <span data-ui="bar" className="block h-full w-0 rounded-full bg-[#e07b2c]" />
            </span>
            <span data-ui="pct" className="w-6 text-right font-semibold" />
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ index, label, icon }: { index: number; label: string; icon: string }) {
  return (
    <div data-row={index} className="flex data-[on=true]:bg-[#3d5f86] data-[on=true]:text-white items-center gap-1.5 px-2 py-[3px]" style={index >= 0 ? { display: "none" } : undefined}>
      <i className="size-[7px] rounded-[2px]" style={{ background: icon }} />
      <span className="flex-1 truncate">{label}</span>
      <i className="size-[6px] rounded-full border border-[#7d8794]" />
    </div>
  );
}

function Axes() {
  return (
    <svg viewBox="0 0 40 40" className="absolute top-2 right-2 size-[34px]">
      <line x1="20" y1="20" x2="34" y2="24" stroke="#e5484d" strokeWidth="2" />
      <line x1="20" y1="20" x2="20" y2="5" stroke="#6cc644" strokeWidth="2" />
      <line x1="20" y1="20" x2="9" y2="29" stroke="#3b82f6" strokeWidth="2" />
      <circle cx="34" cy="24" r="4" fill="#e5484d" />
      <circle cx="20" cy="5" r="4" fill="#6cc644" />
      <circle cx="9" cy="29" r="4" fill="#3b82f6" />
    </svg>
  );
}

function ToolIcon({ name }: { name: string }) {
  const s = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <svg viewBox="0 0 16 16" className="size-[13px]">
      {name === "select" && <path {...s} d="M4 2l8 6-4 1-2 4z" />}
      {name === "move" && <path {...s} d="M8 2v12M2 8h12M8 2l-2 2M8 2l2 2M8 14l-2-2M8 14l2-2M2 8l2-2M2 8l2 2M14 8l-2-2M14 8l-2 2" />}
      {name === "rotate" && <path {...s} d="M13 8a5 5 0 1 1-2-4M11 1v3h3" />}
      {name === "scale" && <path {...s} d="M3 13V7h6v6zM9 7l4-4M10 3h3v3" />}
      {name === "extrude" && <path {...s} d="M3 11l5 3 5-3M3 11V6l5-3 5 3v5M8 8v6M8 3v5" />}
      {name === "material" && <path {...s} d="M8 2a6 6 0 1 0 0 12c1 0 1-1 .6-2s.4-2 1.4-2H12a2 2 0 0 0 2-2 6 6 0 0 0-6-6z" />}
      {name === "render" && <path {...s} d="M3 4h10v8H3zM6 14h4M7 7l3 1.5L7 10z" />}
    </svg>
  );
}

export default RenderingStudio;
