"""
Cuts the footer's walking man from his GIF (boy-03.gif, 1080 x 1920, 508 frames at 25 fps,
already on a transparent ground) into the sprite sheets Footer.Walker.tsx plays, in
public/images/website/footer/walker/, and writes their layout to
components/website/layout/Footer.Walker.data.ts.

The GIF is three takes joined with cuts:
  0-121    walking in place, facing left (a 41-frame stride, frames 41/42 repeat 0)
  122-386  standing: settles (122-141), waves (142-197), stands (198-242),
           talks with an open hand (243-339), stands again
  387-507  walking in place, facing right (frames 390-430 one stride)

What's done:
  - the floor ellipse under the walking takes is cleared (the footer draws its own shadow),
    and they're lifted to stand on the same line as the standing take;
  - repeated frames are dropped from the strides; each stride frame gets `dx`, how far his
    planted foot slides back from the previous frame (source px), so the page can move his
    body that far and keep the foot fixed to the floor;
  - the standing clips are kept at every other frame (12.5 fps), to keep the sheets small;
  - each clip is cropped to the width it needs (`ox`, in source px) and scaled to CELL_H.

Run: python scripts/footer/walker.py <path to boy-03.gif>
"""

import json
import os
import sys

import numpy as np
from PIL import Image, ImageSequence

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "public", "images", "website", "footer", "walker")
DATA = os.path.join(ROOT, "components", "website", "layout", "Footer.Walker.data.ts")

# the box every clip lives in (source px): head top 106 to the feet's line 1812
TOP, BOTTOM = 100, 1816
CELL_H = 520
SCALE = CELL_H / (BOTTOM - TOP)
COLS = 8
WALK_LIFT = 8  # the walking takes stand ~8px lower than the standing one

src = sys.argv[1]
gif = Image.open(src)
frames = [f.convert("RGBA") for f in ImageSequence.Iterator(gif)]
arr = lambda i: np.array(frames[i])


def clean_walk(a):
    """Clear the floor ellipse (light cream, under the feet) and lift onto the standing line."""
    a = a.copy()
    rgb = a[:, :, :3].astype(int)
    light = (rgb[:, :, 0] > 175) & (rgb[:, :, 1] > 135) & (rgb[:, :, 2] > 105)
    light[:1700] = False
    a[light, 3] = 0
    out = np.zeros_like(a)
    out[:-WALK_LIFT] = a[WALK_LIFT:]
    return out


def dedupe(ids):
    keep = [ids[0]]
    for i in ids[1:]:
        if np.abs(arr(i).astype(int) - arr(keep[-1]).astype(int)).mean() > 0.01:
            keep.append(i)
    if np.abs(arr(keep[-1]).astype(int) - arr(keep[0]).astype(int)).mean() <= 0.01:
        keep.pop()
    return keep


def shoes(a):
    band = a[1790:1816].astype(int)
    return (band[:, :, 3] > 128) & (band[:, :, :3].sum(2) < 330)


def slide(a, b, rng):
    """How far the ground contact moved from a to b (source px): the shift that lines their shoes up best."""
    ma, mb = shoes(a), shoes(b)
    best, score = 0, -1
    for s in rng:
        sh = np.zeros_like(ma)
        if s >= 0:
            sh[:, s:] = ma[:, : ma.shape[1] - s]
        else:
            sh[:, :s] = ma[:, -s:]
        v = (sh & mb).sum()
        if v > score:
            best, score = s, v
    return best


def sheet(name, imgs, ox, ow):
    """Crop each frame to [ox, ox+ow] x [TOP, BOTTOM], scale, lay out COLS across."""
    cw = round(ow * SCALE)
    rows = (len(imgs) + COLS - 1) // COLS
    cols = min(COLS, len(imgs))
    S = Image.new("RGBA", (cols * cw, rows * CELL_H), (0, 0, 0, 0))
    for k, a in enumerate(imgs):
        im = Image.fromarray(a).crop((ox, TOP, ox + ow, BOTTOM))
        # premultiply before resizing, so the transparent black doesn't bleed into the edges
        im = im.convert("RGBa").resize((cw, CELL_H), Image.LANCZOS).convert("RGBA")
        S.paste(im, ((k % cols) * cw, (k // cols) * CELL_H))
    path = os.path.join(OUT, f"{name}.webp")
    S.save(path, "WEBP", quality=86, method=6, alpha_quality=90)
    print(name, S.size, len(imgs), "frames", os.path.getsize(path) // 1024, "KB")
    return {"src": f"/images/website/footer/walker/{name}.webp", "cols": cols, "count": len(imgs), "cellW": cw, "cellH": CELL_H, "ox": ox, "ow": ow}


def head(a):
    xs = np.nonzero((a[150:300, :, 3] > 128).any(0))[0]
    return (xs.min() + xs.max()) / 2


STAND_HEAD = head(np.array(frames[222]))


def shift(imgs):
    """How far right to draw the clip to keep his head over the standing take's (source px)."""
    return round(STAND_HEAD - float(np.mean([head(a) for a in imgs])))


def span(imgs, pad=12):
    xs = [np.nonzero((a[TOP:BOTTOM, :, 3] > 8).any(0))[0] for a in imgs]
    lo = max(0, min(x.min() for x in xs) - pad)
    hi = min(1080, max(x.max() for x in xs) + pad)
    return int(lo), int(hi - lo)


os.makedirs(OUT, exist_ok=True)
clips = {}


def walk(name, ids, rng):
    ids = dedupe(ids)
    imgs = [clean_walk(arr(i)) for i in ids]
    dx = [slide(imgs[k - 1], imgs[k], rng) for k in range(len(imgs))]  # k=0 wraps from the last
    # as the feet swap (both on the ground, or the planted one rolling onto its toe) the shoes
    # don't line up and the match is noise: those frames take the stride's usual slide
    sign = 1 if sum(dx) > 0 else -1
    usual = float(np.median([d * sign for d in dx if 5 <= d * sign <= 80]))
    dx = [d if 5 <= d * sign <= 80 else round(usual) * sign for d in dx]
    print(name, "frames", ids, "dx", dx, "stride", sum(dx))
    ox, ow = span(imgs)
    clips[name] = {**sheet(name, imgs, ox, ow), "fps": 25, "dx": dx, "shift": shift(imgs)}


walk("walk-in", list(range(0, 41)), range(-10, 90))
walk("walk-out", list(range(390, 431)), range(-90, 10))


def still(name, a, b, step=2):
    imgs = [arr(i) for i in range(a, b + 1, step)]
    ox, ow = span(imgs)
    clips[name] = {**sheet(name, imgs, ox, ow), "fps": 25 / step, "shift": 0}


still("wave", 122, 197)  # settles from his walk, waves hello, puts the hand back
still("idle", 198, 242)  # hands in his pockets, listening
still("talk", 243, 339)  # the hand comes up (cells 0-4), talks, goes back (cells 44-48)

# where the standing figure's middle is (source px), to line him up with his spot
a = arr(222)[:, :, 3] > 128
xs = np.nonzero(a.any(0))[0]
center = (int(xs.min()) + int(xs.max())) / 2

ts = f"""// Generated by scripts/footer/walker.py from boy-03.gif: do not edit by hand.
// Source px throughout (the GIF's 1080 x 1920 frame): each clip's cells are the box
// [ox, ox + ow] x [{TOP}, {BOTTOM}] of a frame, scaled to cellW x cellH.

export type WalkerClip = {{
  src: string;
  cols: number;
  count: number;
  cellW: number;
  cellH: number;
  /** The cell's left edge and width, in source px. */
  ox: number;
  ow: number;
  fps: number;
  /** How far right to draw it (source px) so his head is over the standing take's: the takes weren't framed alike. */
  shift: number;
  /** Strides only: how far his planted foot slides back into each frame from the one before (source px, + is rightward; [0] is from the last frame, round the loop). */
  dx?: number[];
}};

export const WALKER = {{
  /** The source box drawn: its top and bottom (feet on the bottom line), and the standing figure's middle. */
  top: {TOP},
  bottom: {BOTTOM},
  center: {center},
  clips: {json.dumps(clips, indent=2)},
}} as const satisfies {{ top: number; bottom: number; center: number; clips: Record<string, WalkerClip> }};
"""
open(DATA, "w", encoding="utf-8").write(ts)
print("center", center, "->", DATA)
