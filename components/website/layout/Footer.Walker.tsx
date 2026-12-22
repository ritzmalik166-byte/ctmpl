"use client";

import { WALKER, type WalkerClip } from "./Footer.Walker.data";

/**
 * The man by the footer's board, played from his GIF (boy-03.gif, cut by
 * scripts/footer/walker.py into one sprite sheet per clip): he walks in facing
 * left, waves, stands, talks with an open hand, and walks off facing right.
 * Nothing here plays: the footer's scene (useFooterScene) drives a WalkerPlayer
 * on this canvas, a frame at a time.
 *
 * Fills its parent's height. The parent (his `data-actor` box, 475:1000) is
 * where he stands: the canvas spans the GIF's whole width, drawn wider than the
 * box, with his standing middle over the box's.
 */
export type WalkerClipName = keyof typeof WALKER.clips;

const HEIGHT = WALKER.bottom - WALKER.top;
/** The canvas, as a share of the box: the GIF's 1080px width, his standing middle over the box's middle (box 475:1000). */
const BOX_ASPECT = 475 / 1000;
const WIDTH = 1080 / HEIGHT / BOX_ASPECT;
const LEFT = 0.5 - ((WALKER.center / HEIGHT) / BOX_ASPECT);

export function FooterWalker() {
  return (
    <div className="relative h-full" style={{ aspectRatio: `${BOX_ASPECT}` }}>
      <canvas
        data-part="walker"
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 h-full"
        style={{ left: `${LEFT * 100}%`, width: `${WIDTH * 100}%` }}
      />
    </div>
  );
}

/** Source px (the GIF's) to the canvas's own px. */
const scaleOf = (canvas: HTMLCanvasElement) => canvas.height / HEIGHT;

/**
 * Draws his clips into the canvas. Each sheet is decoded once, off the page, into
 * an ImageBitmap (an image this size moved about on the page paints in tiles and
 * shimmers); `load` fetches the named ones, `draw` puts up one cell.
 */
export function createWalkerPlayer(canvas: HTMLCanvasElement) {
  const sheets = new Map<WalkerClipName, ImageBitmap>();
  const loading = new Map<WalkerClipName, Promise<unknown>>();
  let shown: [WalkerClipName, number] | null = null;
  /** What's actually painted: skip repainting the same cell at the same size. */
  let painted = "";
  let dead = false;

  const load = (...names: WalkerClipName[]) =>
    Promise.all(
      names.map((name) => {
        if (!loading.has(name)) {
          const img = new Image();
          img.src = WALKER.clips[name].src;
          loading.set(
            name,
            img
              .decode()
              .then(() => createImageBitmap(img))
              .then((bitmap) => {
                if (dead) return bitmap.close();
                sheets.set(name, bitmap);
                // the frame asked for before it had arrived
                if (shown?.[0] === name) {
                  painted = "";
                  draw(...shown);
                }
              })
              .catch(() => undefined)
          );
        }
        return loading.get(name);
      })
    );

  /** Cell `frame` of `name` (wrapped round its count). Stays on the last frame drawn until the sheet is in. */
  const draw = (name: WalkerClipName, frame: number) => {
    const clip: WalkerClip = WALKER.clips[name];
    const n = ((Math.floor(frame) % clip.count) + clip.count) % clip.count;
    shown = [name, n];
    const sheet = sheets.get(name);
    const ctx = canvas.getContext("2d");
    if (!sheet || !ctx) return;
    // the canvas matches its box in device pixels, so the frame is resampled once, crisp
    const w = Math.round(canvas.clientWidth * devicePixelRatio);
    const h = Math.round(canvas.clientHeight * devicePixelRatio);
    if (!w || !h) return;
    const key = `${name}:${n}:${w}x${h}`;
    if (key === painted) return;
    painted = key;
    if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h });
    const k = scaleOf(canvas);
    ctx.clearRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(sheet, (n % clip.cols) * clip.cellW, Math.floor(n / clip.cols) * clip.cellH, clip.cellW, clip.cellH, Math.round((clip.ox + clip.shift) * k), 0, Math.round(clip.ow * k), h);
  };

  /** His box's px per source px (for moving him in step with his feet). */
  const boxScale = () => canvas.clientHeight / HEIGHT;

  const close = () => {
    dead = true;
    sheets.forEach((b) => b.close());
    sheets.clear();
  };

  /** Redraw what's up (after a resize). */
  const redraw = () => {
    painted = "";
    if (shown) draw(...shown);
  };

  return { load, draw, redraw, boxScale, close };
}

export type WalkerPlayer = ReturnType<typeof createWalkerPlayer>;

/**
 * A stride, by ground covered: where he is in it (`m`, source px from its first
 * frame) gives the frame to show and how far into the stride that frame sits, so
 * his body moves only as his planted foot slides back and the foot stays put.
 */
export function strideOf(name: "walk-in" | "walk-out") {
  const dx = WALKER.clips[name].dx.map(Math.abs);
  const at = [0];
  for (let i = 1; i < dx.length; i++) at.push(at[i - 1] + dx[i]);
  const length = at[at.length - 1] + dx[0];
  /** Frame and its own place in the walk (source px) for `d` px walked. */
  const frameAt = (d: number) => {
    const lap = Math.floor(d / length);
    const m = d - lap * length;
    let i = at.length - 1;
    while (i > 0 && at[i] > m) i--;
    return { frame: i, d: lap * length + at[i] };
  };
  return { length, frameAt, fps: WALKER.clips[name].fps, perFrame: length / dx.length };
}
