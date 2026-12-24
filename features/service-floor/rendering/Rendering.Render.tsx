"use client";

import { useEffect, useRef } from "react";
import Image, { type StaticImageData } from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  CanvasTexture,
  Group,
  LineSegments,
  Mesh,
  NoColorSpace,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Texture,
  Vector2,
  WebGLRenderer,
  WireframeGeometry,
} from "three";

gsap.registerPlugin(ScrollTrigger);

/**
 * A creative that is rendered in front of you like a 3D render engine (WebGL):
 * the picture becomes a relief mesh (heights estimated from its colour and
 * shade), and the render is scrubbed by scroll (GSAP ScrollTrigger) through
 *   1. wireframe — the mesh drawn out from the centre, seen in a tilted viewport;
 *   2. clay — the solid model, untextured, lit from the top left;
 *   3. progressive render — colour converges from noisy samples (1024 spp);
 *   4. final — a light pass sweeps while the camera settles face-on, flat,
 *      so the last frame is exactly the creative.
 * Once rendered it stays rendered; with a fine pointer the 3D model then tilts
 * towards the pointer and its relief rises. Reduced motion or no WebGL: the
 * plain picture (next/image, always in the markup for its alt and as fallback).
 */

const FOV = 30;
const SAMPLES = 1024;
const STAGES = ["Wireframe", "Clay", "Render", "Final"] as const;

const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const seg = (p: number, a: number, b: number) => ease((p - a) / (b - a));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Height map: saturated or darker pixels (the models) stand up from the pale paper; blurred so the relief is smooth. */
function depthTexture(img: HTMLImageElement) {
  const w = 160;
  const h = Math.max(1, Math.round((w * img.naturalHeight) / img.naturalWidth));
  const a = document.createElement("canvas");
  a.width = w;
  a.height = h;
  const actx = a.getContext("2d", { willReadFrequently: true })!;
  actx.drawImage(img, 0, 0, w, h);
  const px = actx.getImageData(0, 0, w, h);
  const d = px.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i] / 255;
    const g = d[i + 1] / 255;
    const b = d[i + 2] / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const sat = max === 0 ? 0 : (max - min) / max;
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    const v = Math.min(1, Math.max(0, sat * 1.15 + (1 - lum) * 0.55 - 0.12)) * (d[i + 3] / 255);
    d[i] = d[i + 1] = d[i + 2] = Math.round(v * 255);
    d[i + 3] = 255;
  }
  actx.putImageData(px, 0, 0);
  const blurred = document.createElement("canvas");
  blurred.width = w;
  blurred.height = h;
  const bctx = blurred.getContext("2d")!;
  bctx.filter = "blur(2.5px)";
  bctx.drawImage(a, 0, 0);
  const tex = new CanvasTexture(blurred);
  tex.colorSpace = NoColorSpace;
  return tex;
}

const VERTEX = /* glsl */ `
  uniform sampler2D uDepth;
  uniform vec2 uUvScale;
  uniform float uLift;
  varying vec2 vUv;
  varying float vDepth;
  void main() {
    vUv = (uv - 0.5) * uUvScale + 0.5;
    float d = texture2D(uDepth, vUv).r;
    vDepth = d;
    vec3 p = position;
    p.z += d * uLift;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const SURFACE_FRAGMENT = /* glsl */ `
  uniform sampler2D uMap;
  uniform sampler2D uDepth;
  uniform vec2 uTexel;
  uniform float uSolid;    // 0 → 1: the clay surface appears
  uniform float uSamples;  // 0 → 1: colour samples converge
  uniform float uTime;
  uniform float uSweep;    // light pass position
  uniform float uShade;    // relief shading on the final colour (hover)
  varying vec2 vUv;
  varying float vDepth;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

  void main() {
    vec4 tex = texture2D(uMap, vUv);
    float dx = texture2D(uDepth, vUv + vec2(uTexel.x, 0.0)).r - texture2D(uDepth, vUv - vec2(uTexel.x, 0.0)).r;
    float dy = texture2D(uDepth, vUv + vec2(0.0, uTexel.y)).r - texture2D(uDepth, vUv - vec2(0.0, uTexel.y)).r;
    vec3 n = normalize(vec3(-dx * 6.0, -dy * 6.0, 1.0));
    float diff = clamp(dot(n, normalize(vec3(-0.55, 0.6, 0.75))), 0.0, 1.0);
    float ao = mix(0.82, 1.0, smoothstep(0.0, 0.6, vDepth));
    vec3 clay = vec3(0.94, 0.91, 0.86) * (0.42 + 0.62 * diff) * ao;

    // progressive render: each pixel is sampled at its own moment, then its grain clears
    vec2 cell = floor(gl_FragCoord.xy / mix(6.0, 1.0, smoothstep(0.0, 0.45, uSamples)));
    float when = hash(cell) * 0.85;
    float got = smoothstep(when, when + 0.15, uSamples);
    float grain = (hash(gl_FragCoord.xy + fract(uTime) * 91.7) - 0.5) * (1.0 - uSamples) * 0.9;
    float firefly = step(0.996, hash(gl_FragCoord.xy * 1.7 + floor(uTime * 30.0))) * (1.0 - uSamples) * 1.4;
    vec3 colour = tex.rgb + grain + firefly;
    colour *= mix(1.0, 0.6 + 0.55 * diff, uShade);
    vec3 col = mix(clay, colour, got);

    // the light pass
    float band = 1.0 - smoothstep(0.0, 0.16, abs(vUv.x + (1.0 - vUv.y) * 0.45 - uSweep));
    col += band * vec3(0.32, 0.27, 0.18);

    float a = tex.a * uSolid;
    gl_FragColor = vec4(clamp(col, 0.0, 1.0) * a, a);
  }
`;

const WIRE_FRAGMENT = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uWire;     // line opacity
  uniform float uReveal;   // drawn out from the centre to this distance
  uniform vec2 uAspect;
  varying vec2 vUv;
  varying float vDepth;
  void main() {
    float alpha = texture2D(uMap, vUv).a;
    float dist = length((vUv - 0.5) * uAspect);
    float drawn = 1.0 - smoothstep(uReveal - 0.04, uReveal, dist);
    vec3 ink = mix(vec3(0.18, 0.23, 0.31), vec3(0.79, 0.38, 0.24), smoothstep(0.25, 0.9, vDepth));
    float a = uWire * drawn * step(0.05, alpha);
    gl_FragColor = vec4(ink * a, a);
  }
`;

function RenderingRender({ image, alt, sizes }: { image: StaticImageData; alt: string; sizes: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const picture = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLSpanElement>(null);
  const hud = useRef<HTMLDivElement>(null);
  const hudStage = useRef<HTMLSpanElement>(null);
  const hudSamples = useRef<HTMLSpanElement>(null);
  const hudBar = useRef<HTMLSpanElement>(null);
  const viewport = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const box = stage.current;
    const cv = canvas.current;
    if (!box || !cv) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ canvas: cv, alpha: true, antialias: true, premultipliedAlpha: true });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setClearColor(0x000000, 0);

    const scene = new Scene();
    const camera = new PerspectiveCamera(FOV, 1, 0.01, 50);
    camera.position.z = 0.5 / Math.tan((FOV * Math.PI) / 360);
    const model = new Group();
    scene.add(model);

    const shared = {
      uMap: { value: null as Texture | null },
      uDepth: { value: null as Texture | null },
      uUvScale: { value: new Vector2(1, 1) },
      uLift: { value: 0 },
    };
    const surfaceMat = new ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: SURFACE_FRAGMENT,
      transparent: true,
      premultipliedAlpha: true,
      uniforms: {
        ...shared,
        uTexel: { value: new Vector2(1 / 160, 1 / 160) },
        uSolid: { value: 0 },
        uSamples: { value: 0 },
        uTime: { value: 0 },
        uSweep: { value: -1 },
        uShade: { value: 0 },
      },
    });
    const wireMat = new ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: WIRE_FRAGMENT,
      transparent: true,
      premultipliedAlpha: true,
      depthWrite: false,
      uniforms: { ...shared, uWire: { value: 1 }, uReveal: { value: 0 }, uAspect: { value: new Vector2(1, 1) } },
    });
    let surface: Mesh | null = null;
    let wire: LineSegments | null = null;
    let aspect = 0;
    let imgAspect = 1;

    const shape = () => {
      // layout size, not the on-screen box: the card may still be tilted mid-entrance
      const r = { width: box.offsetWidth, height: box.offsetHeight };
      if (r.width < 2 || r.height < 2) return false;
      renderer.setSize(r.width, r.height, false);
      camera.aspect = r.width / r.height;
      camera.updateProjectionMatrix();
      const next = r.width / r.height;
      if (Math.abs(next - aspect) > 0.001) {
        aspect = next;
        if (surface) {
          model.remove(surface);
          surface.geometry.dispose();
        }
        if (wire) {
          model.remove(wire);
          wire.geometry.dispose();
        }
        const sx = Math.round(Math.min(220, 160 * Math.max(1, aspect)));
        const sy = Math.round(Math.min(220, 160 / Math.min(1, aspect)));
        surface = new Mesh(new PlaneGeometry(aspect, 1, sx, sy), surfaceMat);
        const wx = Math.max(8, Math.round(26 * Math.max(1, aspect)));
        const wy = Math.max(8, Math.round(26 / Math.min(1, aspect)));
        const grid = new PlaneGeometry(aspect, 1, wx, wy);
        wire = new LineSegments(new WireframeGeometry(grid), wireMat);
        grid.dispose();
        wire.position.z = 0.002;
        model.add(surface, wire);
      }
      // cover: the creative cropped to the slot, centred (as object-cover)
      if (aspect > imgAspect) shared.uUvScale.value.set(1, imgAspect / aspect);
      else shared.uUvScale.value.set(aspect / imgAspect, 1);
      wireMat.uniforms.uAspect.value.set(aspect, 1);
      return true;
    };

    /* ---------- state: scroll progress (locked once rendered) and the pointer ---------- */
    let target = 0;
    let shown = 0;
    let finished = false;
    const pointer = { x: 0, y: 0, on: 0 };
    const look = { x: 0, y: 0, on: 0 };
    let ready = false;
    let visible = false;
    let dirty = true;
    let lastStage = -1;

    const setHud = (p: number) => {
      box.dataset.render = p.toFixed(3);
      const stageIndex = p < 0.24 ? 0 : p < 0.42 ? 1 : p < 0.86 ? 2 : 3;
      if (stageIndex !== lastStage && hudStage.current) {
        lastStage = stageIndex;
        hudStage.current.textContent = STAGES[stageIndex];
      }
      const spp = Math.round(seg(p, 0.42, 0.86) * SAMPLES);
      if (hudSamples.current) hudSamples.current.textContent = `${String(spp).padStart(4, "0")} / ${SAMPLES} spp`;
      if (hudBar.current) hudBar.current.style.transform = `scaleX(${p})`;
      if (hud.current) hud.current.style.opacity = p > 0.01 && !finished ? "1" : "0";
      if (viewport.current) viewport.current.style.opacity = String(1 - seg(p, 0.8, 0.95));
      if (grid.current) grid.current.style.opacity = String(0.9 * (1 - seg(p, 0.3, 0.55)));
    };

    const draw = (time: number) => {
      const p = shown;
      const u = surfaceMat.uniforms;
      const settle = seg(p, 0.35, 0.92);
      const hover = finished ? look.on : 0;
      // the viewport camera: tilted while the model is built, settling face-on
      model.rotation.set(
        mix(-0.72, 0, settle) + look.y * 0.2 * hover,
        mix(0.42, 0, settle) + look.x * 0.26 * hover,
        mix(-0.1, 0, settle),
      );
      model.scale.setScalar(mix(0.72, 1, seg(p, 0.3, 0.92)) * (1 - 0.04 * hover));
      shared.uLift.value = mix(0.2, 0, seg(p, 0.55, 0.97)) + 0.11 * hover;

      wireMat.uniforms.uReveal.value = mix(0, 1.25, seg(p, 0, 0.22)) * Math.max(aspect, 1);
      wireMat.uniforms.uWire.value = p < 0.24 ? 1 : mix(1, 0.32, seg(p, 0.24, 0.42)) * (1 - seg(p, 0.6, 0.85));
      u.uSolid.value = seg(p, 0.2, 0.4);
      u.uSamples.value = seg(p, 0.42, 0.86);
      u.uTime.value = time;
      u.uSweep.value = mix(-0.6, 2.1, seg(p, 0.84, 1));
      u.uShade.value = 0.5 * hover;
      renderer.render(scene, camera);
    };

    const tick = (time: number) => {
      if (!ready || !visible) return;
      const before = shown;
      shown += (target - shown) * 0.14;
      if (Math.abs(target - shown) < 0.0005) shown = target;
      for (const k of ["x", "y", "on"] as const) look[k] += (pointer[k] - look[k]) * 0.1;
      const lookMoving = Math.abs(pointer.on - look.on) + Math.abs(pointer.x - look.x) + Math.abs(pointer.y - look.y) > 0.002;
      const grainy = shown > 0.42 && shown < 0.86; // the noise moves while it converges
      if (shown !== before || lookMoving || grainy || dirty) {
        draw(time);
        setHud(shown);
        dirty = false;
      }
      if (shown >= 0.999 && !finished) {
        finished = true;
        shown = target = 1;
        setHud(1);
        dirty = true;
      }
    };
    gsap.ticker.add(tick);

    /* ---------- textures, then the first frame (the picture underneath stays for its alt) ---------- */
    const img = new window.Image();
    img.decoding = "async";
    img.src = image.src;
    const map = new Texture(img);
    map.colorSpace = NoColorSpace;
    let depth: CanvasTexture | null = null;
    let alive = true;
    img.decode().then(
      () => {
        if (!alive) return;
        imgAspect = img.naturalWidth / img.naturalHeight;
        map.needsUpdate = true;
        depth = depthTexture(img);
        shared.uMap.value = map;
        shared.uDepth.value = depth;
        if (!shape()) return;
        ready = true;
        dirty = true;
        draw(0);
        setHud(shown);
        if (picture.current) picture.current.style.opacity = "0";
        cv.style.opacity = "1";
      },
      () => {},
    );

    /* ---------- scroll: rendered from the slot entering to its centre at mid-screen ---------- */
    const slot = box.closest<HTMLElement>("[data-render-slot]") ?? box;
    const st = ScrollTrigger.create({
      trigger: slot,
      start: "top 92%",
      end: "center 52%",
      // a quick scroll can skip the last update: past the end (or nearly) counts as rendered
      onUpdate: (self) => {
        if (!finished) target = Math.max(target, self.progress > 0.97 ? 1 : self.progress);
      },
      onLeave: () => {
        target = 1;
      },
    });
    const seen = ScrollTrigger.create({
      trigger: slot,
      start: "top bottom",
      end: "bottom top",
      onToggle: (self) => {
        visible = self.isActive;
        dirty = true;
      },
    });
    visible = seen.isActive;
    target = Math.max(target, st.progress > 0.97 ? 1 : st.progress);

    /* ---------- the pointer: the finished model tilts and its relief rises ---------- */
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const move = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      pointer.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      pointer.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
      pointer.on = 1;
    };
    const leave = () => Object.assign(pointer, { x: 0, y: 0, on: 0 });
    if (fine) {
      box.addEventListener("pointermove", move);
      box.addEventListener("pointerleave", leave);
    }

    const ro = new ResizeObserver(() => {
      if (shape()) dirty = true;
    });
    ro.observe(box);

    return () => {
      alive = false;
      gsap.ticker.remove(tick);
      st.kill();
      seen.kill();
      ro.disconnect();
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerleave", leave);
      if (surface) surface.geometry.dispose();
      if (wire) wire.geometry.dispose();
      surfaceMat.dispose();
      wireMat.dispose();
      map.dispose();
      depth?.dispose();
      renderer.dispose();
    };
  }, [image.src]);

  return (
    <div ref={stage} className="absolute inset-0">
      {/* the viewport's drafting grid behind the wireframe */}
      <span
        ref={grid}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[#f4eee3] bg-[linear-gradient(rgb(201_164_114/0.22)_1px,transparent_1px),linear-gradient(90deg,rgb(201_164_114/0.22)_1px,transparent_1px)] bg-size-[22px_22px] opacity-0"
      />
      <div ref={picture} className="absolute inset-0">
        <Image src={image} alt={alt} title={alt} fill sizes={sizes} className="object-cover" />
      </div>
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full opacity-0" />

      {/* viewport label, as in a 3D app */}
      <span
        ref={viewport}
        aria-hidden="true"
        className="pointer-events-none absolute top-3 left-3 font-inter text-[10px] leading-3 font-bold tracking-[1px] text-[#2e3a50]/70 uppercase opacity-0"
      >
        Persp · Cam 01
      </span>

      {/* the render readout */}
      <div
        ref={hud}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 left-3 flex min-w-[150px] flex-col gap-1 rounded-[4px] bg-[rgb(46_58_80/0.86)] px-2.5 py-1.5 font-inter text-[10px] leading-3 font-bold tracking-[1px] text-[#fbf7ee] uppercase opacity-0 shadow-[0_4px_10px_rgb(46_58_80/0.25)] transition-opacity duration-500"
      >
        <span className="flex justify-between gap-3">
          <span ref={hudStage}>Wireframe</span>
          <span ref={hudSamples} className="text-[#ffcf7a] tabular-nums">
            0000 / 1024 spp
          </span>
        </span>
        <span className="block h-0.5 w-full overflow-hidden rounded-full bg-white/25">
          <span ref={hudBar} className="block h-full origin-left scale-x-0 bg-[#ffcf7a]" />
        </span>
      </div>
    </div>
  );
}

export default RenderingRender;
