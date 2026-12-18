"""Re-cut his gesturing hand for the radio hero (Podcast.Scene).

- hand-m.webp: skin only (thumb, palm, fingers), with clean edges and skin
  carried under the watch so the wrist never shows a gap as it turns.
- watch-m.webp: the watch and strap, drawn over the hand to hide the joint.
- base.webp: the shirt, lapel, pocket and pocket square behind the hand,
  rebuilt column by column from what shows above and below it, with the
  paper texture carried over.
usage: python hand.py <creative.png> <live dir>
"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SRC, LIVE = sys.argv[1:3]
src = np.asarray(Image.open(SRC).convert("RGBA")).astype(float)
H, W = src.shape[:2]
rgb = src[..., :3]
r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
lum = rgb @ [0.3, 0.6, 0.1]

BOX = (330, 440, 615, 660)  # everything we touch
x0, y0, x1, y1 = BOX
inbox = np.zeros((H, W), bool)
inbox[y0:y1, x0:x1] = True


def img(mask):
    return Image.fromarray((mask * 255).astype(np.uint8))


def arr(im):
    return np.asarray(im) > 127


def grow(mask, px):
    return arr(img(mask).filter(ImageFilter.MaxFilter(px * 2 + 1)))


def shrink(mask, px):
    return arr(img(mask).filter(ImageFilter.MinFilter(px * 2 + 1)))


def fill_holes(mask):
    im = img(~mask).copy()  # fromarray images can share a read-only buffer
    ImageDraw.floodfill(im, (0, 0), 128)
    return mask | (np.asarray(im) == 255)


# ---------------- masks ----------------
skin = inbox & (r - b > 70) & (r > 120) & (g < 0.8 * r)
# keep the hand's blob (not the neck above it)
skin &= ~((np.arange(H)[:, None] < 452) & np.ones((1, W), bool))
skin = shrink(grow(skin, 2), 2)
skin = fill_holes(skin) & inbox
print('skin px', skin.sum())
# the largest connected part only
lab = np.zeros((H, W), int)
seen = np.zeros((H, W), bool)
best = None
ys, xs = np.nonzero(skin)
for sy, sx in zip(ys, xs):
    if seen[sy, sx]:
        continue
    stack, part = [(sy, sx)], []
    seen[sy, sx] = True
    while stack:
        cy, cx = stack.pop()
        part.append((cy, cx))
        for ny, nx in ((cy + 1, cx), (cy - 1, cx), (cy, cx + 1), (cy, cx - 1)):
            if 0 <= ny < H and 0 <= nx < W and skin[ny, nx] and not seen[ny, nx]:
                seen[ny, nx] = True
                stack.append((ny, nx))
    if best is None or len(part) > len(best):
        best = part
hand = np.zeros((H, W), bool)
hand[tuple(np.array(best).T)] = True

# the pale highlights along the top of the fingers belong to the hand too
for _ in range(3):
    hand |= grow(hand, 1) & inbox & (r - b > 48) & (g < 0.9 * r) & (r > 180)
watch = inbox & (lum < 95) & (np.arange(W)[None, :] < 405) & (np.arange(H)[:, None] > 540)
watch = fill_holes(shrink(grow(watch, 2), 2))

# ---------------- hand layer ----------------
# colours: interior skin pushed outward so the soft edge carries no green or beige
core = shrink(hand, 1)
col = rgb.copy()
known = core.copy()
for _ in range(14):
    acc = np.zeros_like(col)
    n = np.zeros((H, W))
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1), (1, -1), (-1, 1)):
        k = np.roll(np.roll(known, dy, 0), dx, 1)
        acc += np.roll(np.roll(col * known[..., None], dy, 0), dx, 1)
        n += k
    new = ~known & (n > 0)
    col[new] = acc[new] / n[new][:, None]
    known |= new
# the wrist runs on under the watch
under = shrink(watch, 3) & grow(hand, 14)
alpha_mask = hand | under
# the layer is the painting itself over the hand and one pixel round it, so at rest
# the scene is exactly the creative; only the last pixel is antialiased
cover = grow(hand, 1) | under
alpha = np.asarray(img(cover).filter(ImageFilter.GaussianBlur(0.5))).astype(float)
alpha[cover] = np.maximum(alpha[cover], 200)
alpha[shrink(cover, 1)] = 255
alpha[~grow(cover, 1)] = 0
col = np.where(under[..., None] & ~grow(hand, 1)[..., None], col, rgb)  # skin carried under the watch
hx0, hy0, hx1, hy1 = 345, 445, 600, 640
layer = np.dstack([col, alpha])[hy0:hy1, hx0:hx1]
Image.fromarray(np.clip(layer, 0, 255).round().astype(np.uint8), "RGBA").save(f"{LIVE}/hand-m.webp", quality=92, method=6)
print("hand", (hx0, hy0, hx1 - hx0, hy1 - hy0))

# ---------------- watch layer ----------------
wa = np.asarray(img(watch).filter(ImageFilter.GaussianBlur(0.6))).astype(float)
wa[~grow(watch, 2)] = 0
wx0, wy0, wx1, wy1 = 325, 540, 410, 660
wl = np.dstack([rgb, wa])[wy0:wy1, wx0:wx1]
Image.fromarray(np.clip(wl, 0, 255).round().astype(np.uint8), "RGBA").save(f"{LIVE}/watch-m.webp", quality=92, method=6)
print("watch", (wx0, wy0, wx1 - wx0, wy1 - wy0))

# ---------------- base: rebuild what is behind the hand ----------------
hole = grow(hand, 2) & ~watch  # all the hand layer covers
known = ~hole


def nblur(px):
    """Blur of the cloth only: the hand's colour must not bleed into the fill."""
    k = known[..., None].astype(float)
    num = np.asarray(Image.fromarray(np.clip(rgb * k, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(px))).astype(float)
    den = np.asarray(Image.fromarray((k[..., 0] * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(px))).astype(float)[..., None] / 255
    return num / np.maximum(den, 1e-3)


blur = np.asarray(Image.fromarray(rgb.astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))).astype(float)
grain = rgb - blur  # the paper texture
SHIRT = grain[622:646, 424:448]
JACKET = grain[470:494, 335:359]
soft = nblur(1.5)
out = np.where(known[..., None], soft, 0.0)
filled = known.copy()
lapel = np.zeros((H, W), bool)
# the left lapel: its edge runs down-right behind the thumb; left of it is jacket
for yy in range(y0, y1):
    edge_x = 380 + (yy - 440) * 0.205
    jacket = soft[min(yy, 525), 342]  # below that the watch and cuff sit beside the hole
    for x in range(x0, int(edge_x) + 1):
        if hole[yy, x]:
            out[yy, x] = jacket * (0.92 if x >= int(edge_x) else 1)  # a shaded lapel edge
            lapel[yy, x] = True
# right of the shirt the cloth runs straight down (the shirt edge, the lapel, the
# pocket): fill those columns top to bottom
for x in range(495, x1):
    rows = np.nonzero(hole[:, x] & ~lapel[:, x])[0]
    if not len(rows):
        continue
    for run in np.split(rows, np.nonzero(np.diff(rows) > 1)[0] + 1):
        a, z = run[0] - 1, min(run[-1] + 1, H - 1)
        top, bot = soft[a, x], soft[z, x]
        if np.abs(top - bot).sum() > 90:  # the pocket square is drawn below: carry the jacket green
            top = bot = top if top[1] > top[0] else bot
        for yy in run:
            f = (yy - a) / (z - a)
            out[yy, x] = top * (1 - f) + bot * f
        filled[run, x] = True
# the rest (the lapel is a wall, so its green does not spread into the shirt):
# grown in from the cloth around it, ring by ring, so it stays crisp where it meets the painting
for _ in range(120):
    acc = np.zeros_like(out)
    n = np.zeros((H, W))
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        acc += np.roll(np.roll(out * filled[..., None], dy, 0), dx, 1)
        n += np.roll(np.roll(filled, dy, 0), dx, 1)
    new = ~filled & ~lapel & (n > 0) & inbox
    if not new.any():
        break
    out[new] = acc[new] / n[new][:, None]
    filled |= new
for yy, x in zip(*np.nonzero(hole)):
    c = out[yy, x]
    sw = JACKET if c[1] > c[0] else SHIRT
    out[yy, x] = c + sw[yy % 24, x % 24]

# the pocket square: its lower left corner was under the fingertips; then the pocket's top edge
def paint(poly, colour, width=None):
    m = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(m)
    if width:
        d.line(poly, fill=255, width=width)
    else:
        d.polygon(poly, fill=255)
    k = (np.asarray(m.filter(ImageFilter.GaussianBlur(0.5))).astype(float) / 255)[..., None] * hole[..., None]
    return out * (1 - k) + colour * k


yy, xx = np.mgrid[0:H, 0:W]
paper = np.array([228.0, 216.0, 196.0]) * (1 - 0.05 * np.clip((600 - xx) / 50, 0, 1))[..., None] + SHIRT[yy % 24, xx % 24] * 0.6
out = paint([(582, 497), (599, 516), (599, 523), (548, 546), (545, 541)], paper)
out = paint([(544, 548), (603, 522)], np.array([22.0, 48.0, 38.0]), width=2)

L = f"{LIVE}/base.webp"
base = np.asarray(Image.open(L).convert("RGBA")).astype(float)
bx, by = 3, 71
# inside the box the base becomes the creative as painted, with the hole rebuilt
# (the old cut left a blur here); feathered into the old base at the box edge
patch = rgb.copy()
patch[hole] = out[hole]
edge = np.zeros((H, W))
edge[y0 + 4:y1 - 4, x0 + 4:x1 - 4] = 255
mix = (np.asarray(Image.fromarray(edge.astype(np.uint8)).filter(ImageFilter.GaussianBlur(2))).astype(float) / 255)[..., None]
sl = (slice(y0, y1), slice(x0, x1))
bsl = (slice(y0 - by, y1 - by), slice(x0 - bx, x1 - bx))
base[bsl + (slice(0, 3),)] = base[bsl + (slice(0, 3),)] * (1 - mix[sl]) + patch[sl] * mix[sl]
Image.fromarray(np.clip(base, 0, 255).round().astype(np.uint8), "RGBA").save(L, quality=90, method=6)
