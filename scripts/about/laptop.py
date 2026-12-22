"""Lift the laptop off the About hero meeting into its own layer, laptop.webp, so the page can
draw it smaller than the creative painted it, and fill the room in behind it (base.webp).

Run it on the ORIGINAL base (the one with the laptop painted in): it reads base.webp and
overwrites it. Pass a folder to keep that original as base.orig.webp; pass --from <file> to
start from a kept original.

    python scripts/about/laptop.py [--from base.orig.webp] [keep-dir]

The laptop layer
  - outline: a rounded lid plus the deck's trapezoid, left side measured, right side its mirror
  - the deck's front-right corner sits behind the guest's shoulder in the painting, and the
    host's (inpainted) hand smudged the front edge: both are rebuilt from the deck's mirror
    image (the axis is x 713 in base px), which keeps the trackpad and front lip whole.

The room behind it
  - above the table's far edge: transparent
  - table: a smooth tone inpainted from the wood around it, plus grain lifted from a clean
    stretch of the table, feathered into the real wood over ~12 px (that also takes the
    laptop's contact shadow and the darker wood along its sides)
  - the shoulders that overlapped the deck's corners stay crisp: their top edges are traced
    as anti-aliased outlines (SHOULDERS) and kept untouched.
"""

import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw

DIR = Path(__file__).resolve().parents[2] / "public/images/website/about/meeting"
SS = 4
AXIS = 713  # the deck's mirror axis (base px)

args = sys.argv[1:]
src = DIR / "base.webp"
if args[:1] == ["--from"]:
    src, args = Path(args[1]), args[2:]
base = np.array(Image.open(src).convert("RGBA"))
if args:
    Image.fromarray(base).save(Path(args[0]) / "base.orig.webp", lossless=True)
H, W = base.shape[:2]
yy, xx = np.mgrid[0:H, 0:W]


def mirror(img, x0, x1, y0, y1):
    """Overwrite columns x0..x1 (rows y0..y1) with their mirror image about AXIS."""
    for x in range(x0, x1):
        img[y0:y1, x] = img[y0:y1, 2 * AXIS - x]


# ------------------------------------------------------------------ the laptop
lap = base.copy()
mirror(lap, 515, 668, 580, 620)  # the hand smudge on the front edge
mirror(lap, 880, 955, 585, 620)  # the front edge the guest's shoulder covers
mirror(lap, 955, 1016, 520, 620)  # and the front-right corner

left = [(462, 496), (424, 582), (415, 600), (417, 608), (425, 613)]
right = [(2 * AXIS - x, y) for x, y in reversed(left)]
m = Image.new("L", (W * SS, H * SS), 0)
d = ImageDraw.Draw(m)
d.rounded_rectangle([458 * SS, 143 * SS, 973 * SS, 500 * SS], radius=14 * SS, fill=255)
d.polygon([(x * SS, y * SS) for x, y in left + right], fill=255)
mask = np.array(m.resize((W, H), Image.LANCZOS)).astype(np.float32) / 255.0

lap[..., 3] = np.round(mask * 255).astype(np.uint8)
ys, xs = np.where(lap[..., 3] > 0)
bx0, by0, bx1, by1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
Image.fromarray(lap[by0:by1, bx0:bx1]).save(DIR / "laptop.webp", quality=94, method=6)

# ------------------------------------------------------------------ the room
c = base[..., :3].astype(np.float32)
r, g, b = c[..., 0], c[..., 1], c[..., 2]

# the shoulders that overlapped the deck's front corners: their top edges, traced on the
# painting (base px), kept exactly; everything above them in the hole becomes table
SHOULDERS = [
    [(388, 572), (395, 585), (402, 594), (410, 606), (418, 612.5), (434, 617.5), (450, 623.5), (466, 632), (482, 641), (482, 720), (380, 720)],
    [(850, 621), (900, 618.5), (930, 614), (950, 609.5), (970, 605), (990, 600), (1010, 592.5), (1020, 587), (1032, 572), (1062, 551), (1062, 720), (850, 720)],
]
km = Image.new("L", (W * SS, H * SS), 0)
kd = ImageDraw.Draw(km)
for poly in SHOULDERS:
    kd.polygon([(x * SS, (y + 0.75) * SS) for x, y in poly], fill=255)  # a hair inside: no silver fringe
keep = np.array(km.resize((W, H), Image.LANCZOS)).astype(np.float32)[..., None] / 255.0

region = cv2.dilate((mask > 0.01).astype(np.uint8), np.ones((9, 9), np.uint8)) > 0
region[606:624, 418:1010] = True  # the deck's contact shadow on the table
# stray silver specks the outline misses along the deck's sides
mx = c.max(-1)
grey = ((mx - c.min(-1)) / np.maximum(mx, 1) < 0.3) & (mx > 110) & (base[..., 3] > 0)
region |= (cv2.dilate(region.astype(np.uint8), np.ones((41, 41), np.uint8)) > 0) & grey & (yy > 420) & (yy < 600) & (xx > 425) & (xx < 1002)
region = cv2.dilate(region.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
edge = 405 + ((xx - 700) / 700.0) ** 2 * 30  # the table's far edge, an ellipse's crown
above = region & (yy < edge)

wood = (base[..., 3] > 240) & (g > 0.56 * r) & (g < 0.72 * r) & (g > b + 15) & (r > 150)
# a smooth table tone: inpaint (at 1/4 size) everything near the laptop that isn't clean wood
near = cv2.dilate(region.astype(np.uint8), np.ones((201, 201), np.uint8)) > 0
missing = region | (near & ~wood)
small = lambda a: cv2.resize(a, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
low = cv2.inpaint(small(base[..., :3].copy()), (small(missing.astype(np.uint8)) > 0).astype(np.uint8) * 255, 9, cv2.INPAINT_NS)
tone = cv2.GaussianBlur(cv2.resize(low, (W, H), interpolation=cv2.INTER_CUBIC).astype(np.float32), (0, 0), 3)
patch = c[625:760, 612:720]
grain = patch - cv2.GaussianBlur(patch, (0, 0), 8)
table = tone + grain[yy % grain.shape[0], xx % grain.shape[1]]

# feather the table in over the real wood beside the hole (not over the suits)
dist = cv2.distanceTransform((~region).astype(np.uint8), cv2.DIST_L2, 5)
feather = np.clip(1 - dist / 12.0, 0, 1)
feather[region] = 1
feather *= (yy >= edge + 2) | region


fe = feather[..., None] * (1 - keep)
out_rgb = fe * table + (1 - fe) * c
out = base.copy()
out[..., :3] = np.clip(out_rgb, 0, 255).astype(np.uint8)
alpha = base[..., 3].astype(np.float32)
alpha = np.where(region & (yy >= edge), 255, alpha)
alpha = np.where(above, 255 * np.clip(yy - edge + 1, 0, 1), alpha)
out[..., 3] = alpha.astype(np.uint8)
Image.fromarray(out).save(DIR / "base.webp", quality=92, method=6)

print("laptop box (base px):", bx0, by0, bx1 - bx0, by1 - by0)
print("laptop box (creative px):", round(bx0 * 1.5), round(by0 * 1.5), round((bx1 - bx0) * 1.5), round((by1 - by0) * 1.5))
