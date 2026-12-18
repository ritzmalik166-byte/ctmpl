import baseImg from "@/public/images/website/services/creative-agency/designer/base.webp";
import headImg from "@/public/images/website/services/creative-agency/designer/head.webp";
import browImg from "@/public/images/website/services/creative-agency/designer/brow.webp";
import irisImg from "@/public/images/website/services/creative-agency/designer/iris.webp";
import mouseHandImg from "@/public/images/website/services/creative-agency/designer/mouse-hand.webp";
import tipAImg from "@/public/images/website/services/creative-agency/designer/tip-a.webp";
import tipBImg from "@/public/images/website/services/creative-agency/designer/tip-b.webp";
import tipClickImg from "@/public/images/website/services/creative-agency/designer/tip-click.webp";
import leafImg from "@/public/images/website/services/creative-agency/designer/leaf.webp";

/*
 * The design studio ("CTM_3D_Rendering_Hero_Facial_Paper_Folds 1.png",
 * 2804 × 2244, drawn here at half size), cut into layers in
 * public/images/website/services/creative-agency/designer: the base (the head
 * lifted off above the collar, the desk filled in under the mouse hand), the
 * head (brow and iris painted out), the brow, the iris, the mouse hand with
 * the mouse, three feathered fingertips and the plant leaf that crosses the
 * monitor bezel. Coordinates are the stage's own pixels.
 */
export const STAGE = { w: 1402, h: 1122 };

export type Box = { src: string; x: number; y: number; w: number; h: number };

export const IMG = {
  base: { src: baseImg.src, x: 0, y: 0, w: 1402, h: 1122 },
  head: { src: headImg.src, x: 75, y: 50, w: 425, h: 420 },
  brow: { src: browImg.src, x: 340, y: 228, w: 75, h: 54 },
  iris: { src: irisImg.src, x: 382, y: 283, w: 24, h: 34 },
  hand: { src: mouseHandImg.src, x: 735, y: 825, w: 260, h: 150 },
  click: { src: tipClickImg.src, x: 903, y: 865, w: 41, h: 31 },
  leaf: { src: leafImg.src, x: 510, y: 525, w: 60, h: 125 },
} satisfies Record<string, Box>;

/** Fingertips on the keys; each presses along (dx, dy). */
export const TIPS = [
  { src: tipAImg.src, x: 632, y: 782, w: 39, h: 37, dx: 0.35, dy: 1 },
  { src: tipBImg.src, x: 593, y: 794, w: 39, h: 33, dx: 0.3, dy: 1 },
] as const;

/** The head tilts on the neck; the mouse hand turns on the wrist. */
export const NECK = "360 435";
export const WRIST = "748 915";

/** The eye in profile: its opening, and the lid that slides down over it. */
export const EYE = {
  open: "364,304.5 372.5,297.5 382.5,292 392.5,288.5 400,287.5 402.5,290 401.5,300 400,309 395,312 387.5,310.5 377.5,309 369,306.5",
  lid: "M356 262 H410 V309 Q398 315 388 312.5 Q374 310 362 305.5 Z",
  lash: "M362 305.5 Q374 310 388 312.5 Q398 315 407 309",
  lift: 30,
};

type Pt = readonly [number, number];
/** The monitor glass, as [top-left, top-right, bottom-right, bottom-left]; the display sits 9 units inside. */
export const SCREEN = {
  w: 560,
  h: 360,
  inset: 9,
  quad: [[543.7, 141.9], [1364.5, 90.3], [1343.4, 713.7], [520.3, 665.4]] as const,
};

export function quadMatrix(w: number, h: number, q: readonly [Pt, Pt, Pt, Pt]) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  const det = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / det;
  const k = (dx1 * dy3 - dx3 * dy1) / det;
  const a = x1 - x0 + g * x1, b = x3 - x0 + k * x3;
  const d = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
  const n = (v: number) => Math.round(v * 1e7) / 1e7;
  return `matrix3d(${[a / w, d / w, 0, g / w, b / h, e / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].map(n).join(",")})`;
}

/** The apps on the dock, in the order he works through them. */
export const APPS = [
  { key: "ai", name: "Illustrator", doc: "BloomBean_Logo.ai @ 150% (CMYK/Preview)" },
  { key: "ps", name: "Photoshop", doc: "BloomBean_KV_Instagram.psd @ 66.7% (RGB/8)" },
  { key: "id", name: "InDesign", doc: "BloomBean_Brochure.indd @ 75%" },
  { key: "fg", name: "Figma", doc: "Bloom & Bean · Brand kit" },
] as const;

/** Brand palette used across every creative. */
export const BRAND = { green: "#2f5d50", orange: "#e08a3c", cream: "#f4e9d8", ink: "#1f2a2e", coffee: "#6b3b22" };

/** A bubble for each creative service, popped as the work lands. */
export const BUBBLES = [
  { key: "logo", spot: "A", label: "Logo design", value: "Mark + wordmark ready", color: "#e08a3c" },
  { key: "identity", spot: "B", label: "Brand identity", value: "Palette & type locked", color: "#2f5d50" },
  { key: "campaign", spot: "A", label: "Campaign creative", value: "KV exported · 1080×1350", color: "#31a8ff" },
  { key: "print", spot: "B", label: "Print & brochure", value: "Tri-fold, print-ready", color: "#ff3366" },
  { key: "copy", spot: "A", label: "Copywriting", value: "Headline signed off", color: "#9b5de5" },
  { key: "packaging", spot: "B", label: "Packaging design", value: "Coffee bag approved", color: "#0acf83" },
] as const;
export type BubbleKey = (typeof BUBBLES)[number]["key"];

/** Free sky above the monitor: A grows to the right, B to the left. */
export const SPOTS = {
  A: { x: 560, y: 50, side: "left" },
  B: { x: 1392, y: 40, side: "right" },
} as const;
