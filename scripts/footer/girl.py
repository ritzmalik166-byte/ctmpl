"""
Cuts the footer's woman from her GIF (Girl-03_1.gif, 1080 x 1920, 496 frames at 25 fps, on a
transparent ground) into the sprite sheets the footer plays (Footer.Walker.tsx's player), in
public/images/website/footer/girl/, and writes their layout to
components/website/layout/Footer.Girl.data.ts.

The GIF (she stands in one place, facing right, toward him):
  0-20     standing, hands in her pockets, mouth closed
  20-98    takes a hand out, waves with a smile, puts it back (settled by ~98)
  101-112  standing quite still, silent (her idle: she listens)
  112-232  from there her hand comes up (to 142), she talks with it open (142-212), it goes back (212-232)
  275-472  a second take, framed ~12px higher (each frame is set back down on the floor line):
           288-312 takes her phone out to her ear, 312-436 on the call (talking 312-350 and
           386-436, listening with her mouth shut 352-382), 436-472 puts it away
  472-495  standing again

Each clip is kept at every other frame (12.5 fps; her idle at every frame), cropped to the width it needs (`ox`) and
scaled to CELL_H, as for him (scripts/footer/walker.py).

Run: "C:/Program Files/Python314/python.exe" scripts/footer/girl.py <path to Girl-03_1.gif>
"""

import json
import os
import sys

import numpy as np
from PIL import Image, ImageSequence

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "public", "images", "website", "footer", "girl")
DATA = os.path.join(ROOT, "components", "website", "layout", "Footer.Girl.data.ts")

# the box every clip lives in (source px): her hair's top 53 to the floor line under her shoes
TOP, BOTTOM = 48, 1866
FLOOR = 1862  # where her shoes rest in the first take
CELL_H = 520
SCALE = CELL_H / (BOTTOM - TOP)
COLS = 8
# her box on the page is 451:1000 (as her old poses were), her hair's back on its left edge
BOX_ASPECT = 451 / 1000
BOX_LEFT = 166

src = sys.argv[1]
frames = [f.convert("RGBA") for f in ImageSequence.Iterator(Image.open(src))]


# the phone take (275-472) was shot a little smaller and off to the side: fitted to the main take
# (frame 276 onto 274, the same pose) as a scale about her feet and a shift
PHONE_TAKE = range(275, 473)
PHONE_SCALE, PHONE_DX, PHONE_DY = 1.0095, -2, 1
FEET_X = 440


def grounded(i):
    """Frame i, moved down so her shoes rest on FLOOR (the phone take is framed higher), the phone take matched to the main one."""
    a = np.array(frames[i])
    if i in PHONE_TAKE:
        ys = np.nonzero((a[:, :, 3] > 128).any(1))[0]
        b = int(ys.max())
        im = Image.fromarray(a).convert("RGBa")
        w, h = im.size
        big = im.resize((round(w * PHONE_SCALE), round(h * PHONE_SCALE)), Image.LANCZOS)
        out = Image.new("RGBa", (w, h), (0, 0, 0, 0))
        out.paste(big, (round(FEET_X + PHONE_DX - FEET_X * PHONE_SCALE), round(FLOOR + PHONE_DY - b * PHONE_SCALE)))
        return np.array(out.convert("RGBA"))
    ys = np.nonzero((a[:, :, 3] > 128).any(1))[0]
    lift = FLOOR - int(ys.max())
    if lift == 0:
        return a
    out = np.zeros_like(a)
    if lift > 0:
        out[lift:] = a[:-lift]
    else:
        out[:lift] = a[-lift:]
    return out


def span(imgs, pad=10):
    xs = [np.nonzero((a[TOP:BOTTOM, :, 3] > 8).any(0))[0] for a in imgs]
    lo = max(0, min(x.min() for x in xs) - pad)
    hi = min(1080, max(x.max() for x in xs) + pad)
    return int(lo), int(hi - lo)


def sheet(name, imgs, ox, ow):
    cw = round(ow * SCALE)
    rows = (len(imgs) + COLS - 1) // COLS
    cols = min(COLS, len(imgs))
    S = Image.new("RGBA", (cols * cw, rows * CELL_H), (0, 0, 0, 0))
    for k, a in enumerate(imgs):
        im = Image.fromarray(a).crop((ox, TOP, ox + ow, BOTTOM))
        # premultiplied, so the transparent black doesn't bleed into the edges
        im = im.convert("RGBa").resize((cw, CELL_H), Image.LANCZOS).convert("RGBA")
        S.paste(im, ((k % cols) * cw, (k // cols) * CELL_H))
    path = os.path.join(OUT, f"{name}.webp")
    S.save(path, "WEBP", quality=86, method=6, alpha_quality=90)
    print(name, S.size, len(imgs), "frames", os.path.getsize(path) // 1024, "KB")
    return {"src": f"/images/website/footer/girl/{name}.webp", "cols": cols, "count": len(imgs), "cellW": cw, "cellH": CELL_H, "ox": ox, "ow": ow}


os.makedirs(OUT, exist_ok=True)
clips = {}


def clip(name, a, b, step=2):
    imgs = [grounded(i) for i in range(a, b + 1, step)]
    ox, ow = span(imgs)
    clips[name] = {**sheet(name, imgs, ox, ow), "fps": 25 / step, "shift": 0}


# Every clip starts and ends with her still (measured: the arms' frame-to-frame change), so one
# runs into the next without a jump. Her idle is the one stretch where her hands are settled in
# her pockets and her mouth is shut (101-112), every frame: played to and fro it's just her
# breathing (76-100 had her hand still going into her pocket, which repeated as a jitter).
clip("idle", 101, 112, step=1)  # hands in her pockets, listening, silent
clip("greet", 0, 98)  # a hand out, waves hello with a smile, back in her pocket and settled
clip("talk", 112, 232)  # from her idle: hand comes up (cells 0-15), talks (15-50, to and fro), goes back (50-60)
clip("phone-out", 276, 312)  # phone from her pocket to her ear
clip("call", 312, 436)  # on the phone: talking (cells 0-19, 37-61), listening (20-35)
clip("phone-away", 436, 466)  # phone back in her pocket

# her box's middle in source px: the page lines the box up with it (as it does his)
center = BOX_LEFT + BOX_ASPECT * (BOTTOM - TOP) / 2

ts = f"""// Generated by scripts/footer/girl.py from Girl-03_1.gif: do not edit by hand.
// Source px throughout (the GIF's 1080 x 1920 frame): each clip's cells are the box
// [ox, ox + ow] x [{TOP}, {BOTTOM}] of a frame, scaled to cellW x cellH.
import type {{ WalkerClip }} from "./Footer.Walker.data";

export const GIRL = {{
  /** The source box drawn: its top and bottom (her shoes on the bottom line), and her box's middle. */
  top: {TOP},
  bottom: {BOTTOM},
  center: {center:.1f},
  clips: {json.dumps(clips, indent=2)},
}} as const satisfies {{ top: number; bottom: number; center: number; clips: Record<string, WalkerClip> }};
"""
open(DATA, "w", encoding="utf-8").write(ts)
print("center", center, "->", DATA)
