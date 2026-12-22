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

/** A GIF cut into clips (Footer.Walker.data.ts for him, Footer.Girl.data.ts for her). */
export type Sprite<Name extends string = string> = { top: number; bottom: number; center: number; clips: Record<Name, WalkerClip> };

/**
 * A figure played from its GIF's clips, filling its parent's height. The box (`aspect`, width : height)
 * is where they stand; the canvas spans the GIF's whole width, drawn wider than the box, with the
 * sprite's `center` over the box's middle. `part` names the canvas (`data-part`) for the scene.
 */
export function FooterWalker({ sprite = WALKER, aspect = 475 / 1000, part = "walker" }: { sprite?: Sprite; aspect?: number; part?: string }) {
  const height = sprite.bottom - sprite.top;
  const width = 1080 / height / aspect;
  const left = 0.5 - sprite.center / height / aspect;
  return (
    <div className="relative h-full" style={{ aspectRatio: `${aspect}` }}>
      <canvas
        data-part={part}
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 h-full"
        style={{ left: `${left * 100}%`, width: `${width * 100}%` }}
      />
    </div>
  );
}

/**
 * Draws a sprite's clips into the canvas. Each sheet is decoded once, off the page, into
 * an ImageBitmap (an image this size moved about on the page paints in tiles and
 * shimmers); `load` fetches the named ones, `draw` puts up one cell.
 *
 * `blend` (ms): when the cell drawn jumps (another clip, or not the next cell of this
 * one), the last one fades into it over that long rather than snapping, so takes that
 * weren't framed quite alike join smoothly. (Not for his walks, whose cells jump by
 * design.) Draws keep coming every frame while a clip plays, which runs the fade.
 */
export function createWalkerPlayer<Name extends string = WalkerClipName>(
  canvas: HTMLCanvasElement,
  sprite: Sprite<Name> = WALKER as unknown as Sprite<Name>,
  { blend = 0 }: { blend?: number } = {}
) {
  const HEIGHT = sprite.bottom - sprite.top;
  /** Source px (the GIF's) to the canvas's own px. */
  const scaleOf = () => canvas.height / HEIGHT;
  const sheets = new Map<Name, ImageBitmap>();
  const loading = new Map<Name, Promise<unknown>>();
  let shown: [Name, number] | null = null;
  /** The cell fading out (`blend`), and when it started to. */
  let from: [Name, number] | null = null;
  let fromAt = 0;
  /** What's actually painted: skip repainting the same cell at the same size. */
  let painted = "";
  let dead = false;

  const load = (...names: Name[]) =>
    Promise.all(
      names.map((name) => {
        if (!loading.has(name)) {
          const img = new Image();
          img.src = sprite.clips[name].src;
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
  const draw = (name: Name, frame: number) => {
    const clip: WalkerClip = sprite.clips[name];
    const n = ((Math.floor(frame) % clip.count) + clip.count) % clip.count;
    const now = performance.now();
    if (blend && shown && (shown[0] !== name || Math.abs(shown[1] - n) > 4) && sheets.has(shown[0])) {
      from = shown;
      fromAt = now;
    }
    shown = [name, n];
    const sheet = sheets.get(name);
    const ctx = canvas.getContext("2d");
    if (!sheet || !ctx) return;
    // how far the fade from the last cell has come (1: done)
    const a = from ? Math.min(1, (now - fromAt) / blend) : 1;
    if (a >= 1) from = null;
    // the canvas matches its box in device pixels, so the frame is resampled once, crisp
    const w = Math.round(canvas.clientWidth * devicePixelRatio);
    const h = Math.round(canvas.clientHeight * devicePixelRatio);
    if (!w || !h) return;
    const key = `${name}:${n}:${w}x${h}:${from ? `${from[0]}:${from[1]}:${a.toFixed(2)}` : ""}`;
    if (key === painted) return;
    painted = key;
    if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h });
    const k = scaleOf();
    ctx.clearRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    const cell = (c: WalkerClip, img: ImageBitmap, i: number) =>
      ctx.drawImage(
        img,
        (i % c.cols) * c.cellW,
        Math.floor(i / c.cols) * c.cellH,
        c.cellW,
        c.cellH,
        Math.round((c.ox + c.shift) * k),
        0,
        Math.round(c.ow * k),
        h
      );
    const old = from && sheets.get(from[0]);
    if (from && old) {
      // a crossfade: the two added up ("lighter" sums them), weighted, so where they overlap she stays solid
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 1 - a;
      cell(sprite.clips[from[0]], old, from[1]);
      ctx.globalAlpha = a;
      cell(clip, sheet, n);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    } else cell(clip, sheet, n);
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

export type WalkerPlayer<Name extends string = WalkerClipName> = ReturnType<typeof createWalkerPlayer<Name>>;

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
