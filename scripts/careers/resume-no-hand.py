"""
Takes the hand out of the careers Apply section's CV (the user found the cut
hand and cuff ugly): rewrites public/images/website/careers/resume/sheet.webp
as the paper stack alone.

The sheet layer (half size, drawn at x 0, y 148 in the creative's 1683 x 2103
pixels) has the fingers, palm, cuff and sleeve painted in along the stack's
left edge, and the thumb lies over the page. The stack's left edge is one
straight line, measured above and below the hand:

    x = 293.3 + 0.1315 * (y - 360)      (creative pixels)

Everything left of it goes (anti-aliased). Where the hand lay over the page,
rows y 930..1795 and up to 150 px in from the edge, the paper is rebuilt by
copying the clean strip just above the hand (y 600..930) along the edge, so
the edge's own shading and the paper grain carry on; it is blended into the
painting over the last few pixels on the right and at the top and bottom.

Run: python scripts/careers/resume-no-hand.py
It always starts from scripts/careers/sheet.with-hand.webp (the original sheet),
so it can be run again.
"""

import os
import shutil
import cv2
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
DIR = os.path.join(ROOT, "public/images/website/careers/resume")
SHEET = os.path.join(DIR, "sheet.webp")
BAK = os.path.join(os.path.dirname(__file__), "sheet.with-hand.webp")  # the original sheet, kept out of public/
if not os.path.exists(BAK):
    shutil.copy(SHEET, BAK)

OY = 148  # the sheet's y in the creative; its x is 0
sheet = np.asarray(Image.open(BAK).convert("RGBA")).astype(np.float32)
sheet[..., :3] *= sheet[..., 3:4] / 255.0  # premultiplied
H, W = sheet.shape[:2]


def edge_u(v):
    """The stack's left edge, in sheet (half-size) pixels, for sheet row v (may be fractional)."""
    y = 2 * v + OY
    return (293.3 + 0.1315 * (y - 360)) / 2


Y0, Y1 = 930, 1795  # the rows the hand covers, creative px
REF0, REF1 = 600, 930  # clean edge above the hand (left margin: no painted-out marks)
BAND = 12  # the edge's own shading, sheet px in from the edge (24 creative px), copied along
FADE = 6

v0, v1 = (Y0 - OY) / 2, (Y1 - OY) / 2
r0, r1 = (REF0 - OY) / 2, (REF1 - OY) / 2
us = np.arange(W, dtype=np.float32)
vs = np.arange(H, dtype=np.float32)[:, None]
E = edge_u(vs)  # edge per row


def sample_row(v, offsets):
    """Pixels of sheet row v at edge + offsets (linear in u, nearest row)."""
    row = sheet[int(round(v))]
    xs = np.clip(edge_u(v) + offsets, 0, W - 1)
    i = np.floor(xs).astype(int)
    f = (xs - i)[:, None]
    j = np.minimum(i + 1, W - 1)
    return row[i] * (1 - f) + row[j] * f


# 1. the hand on the page: skin, its shadow, anything darker or warmer than paper, in from the edge
rgb = sheet[..., :3] / np.maximum(sheet[..., 3:4] / 255.0, 1e-3)
lum = rgb @ np.array([0.3, 0.59, 0.11])
warm = rgb[..., 0] - rgb[..., 2]
rows = (vs >= v0 - 4) & (vs <= v1 + 4)
inside = (us[None, :] >= E - 1) & (us[None, :] <= E + 80)
hand = rows & inside & ((lum < 200) | (warm > 62))
# the thumb's nail is nearly paper-coloured: take the whole thumb by its outline (creative px)
THUMB = np.array([(360, 945), (470, 940), (528, 995), (524, 1085), (480, 1160), (425, 1195), (365, 1170)], np.float32)
thumb = np.zeros((H, W), np.uint8)
cv2.fillPoly(thumb, [np.round(np.stack([THUMB[:, 0] / 2, (THUMB[:, 1] - OY) / 2], 1)).astype(np.int32)], 1)
hand |= thumb > 0
hand = cv2.dilate(hand.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0
hand &= rows & (us[None, :] >= E - 2)
# the fingers left of the edge are cut away below: mask them too, so the fill only draws on paper
fill_mask = hand | (rows & (us[None, :] < E + 1))

# 2. paint the paper back in under it (premultiplied, opaque paper)
paper = np.clip(rgb, 0, 255).astype(np.uint8)
filled = cv2.inpaint(paper, fill_mask.astype(np.uint8) * 255, 6, cv2.INPAINT_TELEA).astype(np.float32)
# a little grain, like the paper around it
rng = np.random.default_rng(7)
grain = cv2.GaussianBlur(rng.normal(0, 2.2, (H, W)).astype(np.float32), (0, 0), 0.7)[..., None]
filled = np.clip(filled + grain, 0, 255)
out = sheet.copy()
m = hand[..., None]
out[..., :3] = np.where(m, filled, out[..., :3])
out[..., 3:] = np.where(m, 255.0, out[..., 3:])

# 3. the edge band copied along the edge, so its shading carries on under where the hand was
period = r1 - r0
for v in range(int(v0 - FADE), int(v1 + FADE) + 1):
    e = edge_u(v)
    n = int(np.ceil(e + BAND + FADE)) + 1
    offs = us[:n] - e
    vr = r0 + ((v - v0) % period)
    fill = sample_row(vr, offs)
    wx = np.clip((BAND + FADE - offs) / FADE, 0, 1) * (offs > -2)
    wy = min(1.0, (v - (v0 - FADE)) / FADE, ((v1 + FADE) - v) / FADE)
    w = (wx * wy)[:, None]
    out[v, :n] = out[v, :n] * (1 - w) + fill * w

# 4. left of the edge: nothing (anti-aliased over one pixel)
out *= np.clip(us[None, :] - E + 0.5, 0, 1)[..., None]

a = out[..., 3:4]
rgb = np.where(a > 0.5, out[..., :3] * 255.0 / np.maximum(a, 1e-3), 0)
img = np.concatenate([rgb, a], -1)
Image.fromarray(np.clip(img + 0.5, 0, 255).astype(np.uint8), "RGBA").save(SHEET, quality=90, method=6)

ys, xs = np.where(out[..., 3] > 8)
print("paper bbox (creative px):", 2 * xs.min(), 2 * ys.min() + OY, 2 * xs.max() + 2, 2 * ys.max() + OY + 2)
