"""
Cuts the portfolio hero creative ("Presenting the Stylish Awards Cabinet.png",
1536 x 1024: our man in navy showing a client round the awards cabinet) into the
layers Hero.Cabinet.tsx animates, in public/images/website/portfolio/cabinet/:

  base.webp          the scene lifted off its dark backdrop (the backdrop is a smooth
                     gradient, everything in front is textured paper: the smooth part
                     joined to the edge is flood-filled away, GrabCut cleans the edge),
                     with the CTM mark printed on his ID card, his head and both hands
                     lifted off (and painted in under the hands)
  emp-head.webp      his head, brows painted out, fading into the neck
  emp-brows.webp     his brow
  emp-lid-{half,closed}.webp
  emp-mouth-{closed,small,mid,open,wide,oo}.webp   visemes warped from his painted smile
  emp-hand-up.webp   the hand held out to the cabinet
  emp-hand-low.webp  the open palm at his waist
  cli-mouth-{small,mid,open,wide,oo}.webp          the client's (lips shut as painted)

Every piece is drawn in the creative's own pixels (BOXES are printed at the end).
Run: python scripts/portfolio/cut.py
"""

import os
import cv2
import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
SRC = os.path.join(ROOT, "public/images/website/portfolio/Presenting the Stylish Awards Cabinet.png")
LOGO = os.path.join(ROOT, "public/images/website/brand/ctm-logo.png")
OUT = os.path.join(ROOT, "public/images/website/portfolio/cabinet")
os.makedirs(OUT, exist_ok=True)

im8 = np.array(Image.open(SRC).convert("RGB"))
H, W = im8.shape[:2]
rgb = im8.astype(np.float32)
hsv = cv2.cvtColor(im8, cv2.COLOR_RGB2HSV).astype(np.float32)
BOXES = {}


def save(name, arr, box, quality=90):
    x0, y0, x1, y1 = box
    piece = np.clip(arr[y0:y1, x0:x1], 0, 255).astype(np.uint8)
    Image.fromarray(piece, "RGBA").save(os.path.join(OUT, name + ".webp"), quality=quality, method=6)
    BOXES[name] = (x0, y0, x1 - x0, y1 - y0)


# ---------------------------------------------------------------- off the backdrop
# The backdrop is a smooth gradient; everything in front is textured paper. So: fine texture
# energy marks the paper, enclosed gaps (shelves, glass) are filled, specks dropped; the edge is
# then pulled in past the energy's halo (so no backdrop or floor shadow rims the shoes and legs),
# smoothed into clean paper-cut curves and anti-aliased.
k = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))  # noqa: E731
g = cv2.cvtColor(im8, cv2.COLOR_RGB2GRAY).astype(np.float32)
hp = g - cv2.GaussianBlur(g, (0, 0), 1.0)
energy = np.sqrt(cv2.GaussianBlur(hp * hp, (0, 0), 1.2))
fg = (energy > 0.8).astype(np.uint8)
n, lab, st, _ = cv2.connectedComponentsWithStats(fg, connectivity=8)
fg = np.isin(lab, [i for i in range(1, n) if st[i, 4] > 1500]).astype(np.uint8)
inv = 1 - fg
n, lab = cv2.connectedComponents(inv, connectivity=4)
edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])))
fg[~np.isin(lab, list(edge)) & (inv == 1)] = 1
fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, k(2))
fg = cv2.erode(fg, k(2))
smooth_m = cv2.GaussianBlur(fg.astype(np.float32), (0, 0), 1.6)
fgm = (smooth_m > 0.5).astype(np.float32)
# anti-aliased from the smoothed outline itself (sub-pixel), a ramp about 1.2 px wide
alpha = np.clip((smooth_m - 0.5) * 3.3 + 0.5, 0, 1) * 255

# ---------------------------------------------------------------- the CTM mark on his ID card
CARD = (266.5, 435.5, 287.2, 464.2)  # the white face of the card
SS = 8
cw, ch = round((CARD[2] - CARD[0]) * SS), round((CARD[3] - CARD[1]) * SS)
face = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
logo = Image.open(LOGO).convert("RGBA")
mark = logo.crop((20, 0, 815, 725))  # the four squares
mw = round(cw * 0.78)
mark = mark.resize((mw, round(mark.height * mw / mark.width)), Image.LANCZOS)
face.alpha_composite(mark, ((cw - mw) // 2, round(ch * 0.1)))
d = ImageDraw.Draw(face)
y = round(ch * 0.1) + mark.height + round(ch * 0.08)
for k, wf in enumerate((0.7, 0.48)):  # the name and the role, as lines
    lw = round(cw * wf)
    d.rounded_rectangle([(cw - lw) // 2, y, (cw + lw) // 2, y + round(SS * 1.1)], radius=SS // 2, fill=(40, 48, 92, 235 if k == 0 else 150))
    y += round(SS * 2.2)
# down to size, laid on the card in the card's own light
small = np.array(face.resize((round(cw / SS), round(ch / SS)), Image.LANCZOS)).astype(np.float32)
sx0, sy0 = round(CARD[0]), round(CARD[1])
sh, sw = small.shape[:2]
light = rgb[sy0 : sy0 + sh, sx0 : sx0 + sw] / np.array([240, 228, 218], np.float32)  # the card's shading
a = small[:, :, 3:4] / 255
rgb[sy0 : sy0 + sh, sx0 : sx0 + sw] = rgb[sy0 : sy0 + sh, sx0 : sx0 + sw] * (1 - a) + np.clip(small[:, :, :3] * light, 0, 255) * a

base = np.dstack([rgb, alpha])

# ---------------------------------------------------------------- his head
HEAD = (150, 165, 330, 334)
FADE = (312, 326)
ys = np.arange(H, dtype=np.float32)[:, None]
head_w = np.clip((FADE[1] - ys) / (FADE[1] - FADE[0]), 0, 1) * np.ones((1, W), np.float32)
inbox = np.zeros((H, W), np.float32)
inbox[HEAD[1] : HEAD[3], HEAD[0] : HEAD[2]] = 1
head_w *= inbox
head_rgb = rgb.copy().astype(np.uint8)

# his brow, lifted off the head
V = hsv[:, :, 2]
brow = np.zeros((H, W), np.uint8)
bx0, by0, bx1, by1 = 256, 232, 287, 253
seg = np.array([[259, 250], [283, 240]], np.float32)
yy, xx = np.mgrid[by0:by1, bx0:bx1]
t = np.clip(((xx - seg[0, 0]) * (seg[1, 0] - seg[0, 0]) + (yy - seg[0, 1]) * (seg[1, 1] - seg[0, 1])) / np.sum((seg[1] - seg[0]) ** 2), 0, 1)
dist = np.hypot(xx - (seg[0, 0] + t * (seg[1, 0] - seg[0, 0])), yy - (seg[0, 1] + t * (seg[1, 1] - seg[0, 1])))
brow[by0:by1, bx0:bx1] = ((V[by0:by1, bx0:bx1] < 120) & (dist < 5)).astype(np.uint8)
brow = cv2.morphologyEx(brow, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
brow_a = np.clip(cv2.GaussianBlur(cv2.dilate(brow, np.ones((3, 3), np.uint8)).astype(np.float32), (3, 3), 0.8), 0, 1)
brows = np.dstack([rgb, brow_a * alpha])
save("emp-brows", brows, (bx0 - 2, by0 - 2, bx1 + 2, by1 + 2))
head_rgb = cv2.inpaint(head_rgb, cv2.dilate(brow, np.ones((5, 5), np.uint8)) * 255, 4, cv2.INPAINT_TELEA)

# his eye: a half-shut and a shut upper lid
UP = [(263, 254), (266, 251.5), (269, 249.8), (273, 248.6), (277, 248.4), (280, 250), (281, 252)]
LO = [(263, 255), (267, 256.6), (271, 257.4), (275, 257.4), (278, 256.4), (281, 253)]
LASH = np.array([40, 26, 22], np.float32)
lid_c = np.median(rgb[259:263, 266:277].reshape(-1, 3), axis=0) * 0.96


def interp(points, xs):
    px, py = zip(*points)
    return np.interp(xs, px, py)


xs = np.arange(UP[0][0], UP[-1][0] + 1)
up, lo = interp(UP, xs), interp(LO, xs)
for state, frac in (("closed", 0.9), ("half", 0.5)):
    line = up + (lo - up) * frac
    layer = np.zeros((H, W, 4), np.float32)
    for i, x in enumerate(xs):
        outer = 1 - i / (len(xs) - 1)  # the outer corner is on the left (he faces right)
        t_top, t_bot = up[i] - 1.5, line[i]
        for y in range(int(np.floor(t_top)), int(np.ceil(t_bot + 2)) + 1):
            cov = np.clip(min((y + 1 - t_top) / 1.5, t_bot + 0.5 - y), 0, 1)
            thick = 0.8 + 1.0 * outer
            lc = np.clip(min(y + 1 - (t_bot - thick), t_bot + 1.0 - y), 0, 1)
            a_ = max(cov, lc)
            if a_ <= 0:
                continue
            layer[y, x, :3] = lid_c * (1 - lc) + LASH * lc
            layer[y, x, 3] = a_ * 255
    layer[:, :, 3] *= alpha / 255
    save(f"emp-lid-{state}", layer, (260, 245, 285, 261))

# ---------------------------------------------------------------- visemes (one engine for both)
INTERIOR = np.array([86, 34, 36], np.float32)


def visemes(prefix, src, PB, cols, top, gap, cx, half, lip_bottom, chin, neck, chin_ratio, shapes):
    """src: the RGBA picture the mouth sits on. PB: the patch. cols: the mouth's columns (abs x);
    top/gap: per column, where the painted gap between the lips starts and how tall it is.
    The lower lip, the skin under it and the chin (by chin_ratio) move with the jaw; nothing
    moves below neck. Shapes: name -> (drop px at the middle, close share of the gap, pinch)."""
    px0, py0, px1, py1 = PB
    patch = src[py0:py1, px0:px1].copy()
    PH, PW = patch.shape[:2]
    xa = np.arange(PW) + px0
    tp = np.interp(xa, cols, top) - py0
    gp = np.interp(xa, cols, gap, left=0, right=0)
    gb = tp + gp
    prof = np.clip(1 - ((xa - cx) / half) ** 2, 0, 1)
    gx, gy = np.meshgrid(np.arange(PW, dtype=np.float32), np.arange(PH, dtype=np.float32))
    LB, CH, NK = lip_bottom - py0, chin - py0, neck - py0
    for name, (d, close, pinch) in shapes.items():
        lip = prof**0.75 * d
        chn = prof * d * chin_ratio
        s = np.arange(PH, dtype=np.float32)[:, None]
        t1 = np.clip((s - LB) / max(1, CH - LB), 0, 1)
        t2 = np.clip((s - CH) / max(1, NK - CH), 0, 1)
        A = np.where(s < LB, lip[None], np.where(s < CH, lip * (1 - t1) + chn * t1, chn * (1 - t2)))
        A = np.where(s >= gb[None] - 0.5, A, 0)
        hidden = np.zeros_like(A, bool)
        if close:
            g_ = gp * close
            rise = -g_[None] * np.clip((NK - s) / np.maximum(1, NK - gb[None]), 0, 1)
            A = np.where(s >= gb[None] - 0.5, A + rise, A)
            hidden = (s >= tp[None]) & (s < gb[None] - 0.5) & (gp[None] > 0.3)
        sy = np.zeros((PH, PW), np.float32)
        inside = np.zeros((PH, PW), bool)
        for c in range(PW):
            keep = ~hidden[:, c]
            s_k = np.arange(PH, dtype=np.float32)[keep]
            fwd = np.maximum.accumulate(s_k + A[keep, c])
            sy[:, c] = np.interp(np.arange(PH), fwd, s_k)
            if not close and lip[c] > 0.3:
                inside[:, c] = (np.arange(PH) >= gb[c]) & (np.arange(PH) < gb[c] + lip[c])
        sx = gx.copy()
        if pinch:
            bump = np.clip(1 - ((gx - (cx - px0)) / (half * 1.6)) ** 2, 0, 1)
            vy = np.clip(1 - np.abs(gy - gb.mean()) / 10, 0, 1)
            sx = (cx - px0) + (gx - (cx - px0)) * (1 + pinch * bump * vy)
        out = cv2.remap(patch, sx.astype(np.float32), sy.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        inside &= out[..., 3] > 200  # only on the face, never past its edge
        if inside.any():
            depth = np.clip((gy - gb[None]) / np.maximum(1, lip[None]), 0, 1)
            col = INTERIOR[None, None] * (0.7 + 0.5 * depth[..., None]) + np.array([40, 8, 10]) * depth[..., None] ** 2
            out[..., :3] = np.where(inside[..., None], col, out[..., :3])
            out[..., 3] = np.where(inside, np.maximum(out[..., 3], 250), out[..., 3])
        if close >= 0.95:
            for c in range(PW):
                if gp[c] > 0.5:
                    r = int(round(tp[c]))
                    out[r, c, :3] *= 0.74
        full = np.zeros((H, W, 4), np.float32)
        full[py0:py1, px0:px1] = out
        save(f"{prefix}-mouth-{name}", full, PB)


# his mouth: the painted smile, teeth showing between the lips
head = np.dstack([head_rgb.astype(np.float32), alpha * head_w])
MPB = (266, 268, 304, 318)
mx0, my0, mx1, my1 = 274, 279, 299, 290
m_hsv = hsv[my0:my1, mx0:mx1]
teeth = (m_hsv[:, :, 2] > 175) & (m_hsv[:, :, 1] < 90)
dark = m_hsv[:, :, 2] < 55
gm = teeth | dark
cols, tops, gaps = [], [], []
for c in range(mx1 - mx0):
    r = np.nonzero(gm[:, c])[0]
    if len(r) >= 2:
        cols.append(mx0 + c)
        tops.append(my0 + r[0])
        gaps.append(r[-1] - r[0] + 1)
cols = np.array(cols, np.float32)
tf = np.polyval(np.polyfit(cols, tops, 2), cols)
gf = np.clip(np.polyval(np.polyfit(cols, gaps, 2), cols), 0, None)
print("emp mouth cols", cols.min(), cols.max(), "top", tf.min(), tf.max(), "gap", gf.max())
ecx = (cols.min() + cols.max()) / 2
visemes(
    "emp",
    head,
    MPB,
    cols,
    tf,
    gf,
    cx=ecx,
    half=(cols.max() - cols.min()) / 2 + 2,
    lip_bottom=float(tf.max() + gf.max() + 3),
    chin=307,
    neck=316,
    chin_ratio=0.6,
    shapes={"closed": (0, 1.0, 0), "small": (0, 0.6, 0), "mid": (0, 0.3, 0), "open": (2.2, 0, 0), "wide": (3.8, 0, 0), "oo": (0.9, 0, 0.18)},
)

base[:, :, 3] = alpha * (1 - (head_w >= 0.999))
save("emp-head", head, HEAD)

# the client's mouth: his lips are shut as painted (a seam), so it only ever opens
SEAM = [(1316, 309.4), (1320, 310.2), (1325, 311.4), (1330, 312.4), (1334, 312.6)]
ccols = np.array([p[0] for p in SEAM], np.float32)
ctops = np.array([p[1] - 0.6 for p in SEAM], np.float32)
visemes(
    "cli",
    base,
    (1308, 300, 1346, 328),
    ccols,
    ctops,
    np.full(len(SEAM), 1.2, np.float32),
    cx=1325,
    half=10.5,
    lip_bottom=316,
    chin=322,
    neck=327,
    chin_ratio=0.25,
    shapes={"small": (1.2, 0, 0), "mid": (2.0, 0, 0), "open": (3.0, 0, 0), "wide": (4.0, 0, 0), "oo": (1.6, 0, 0.2)},
)

# ---------------------------------------------------------------- his hands
skin = (hsv[:, :, 0] < 22) & (hsv[:, :, 1] > 55) & (hsv[:, :, 2] > 205)  # lit skin, not the warm glow behind


def hand(name, box, cut_x=None):
    x0, y0, x1, y1 = box
    m = np.zeros((H, W), np.uint8)
    m[y0:y1, x0:x1] = skin[y0:y1, x0:x1]
    if cut_x is not None:  # the wrist: nothing of the arm before this column
        m[:, : cut_x[0]] = 0
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    nl, lab, st, _ = cv2.connectedComponentsWithStats(m)
    m = (lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
    cnts, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    m = np.zeros_like(m)
    cv2.drawContours(m, cnts, -1, 1, -1)
    # a clean paper-cut outline: in a pixel past the glow's rim, smoothed, anti-aliased sub-pixel
    sm = cv2.GaussianBlur(cv2.erode(m, np.ones((2, 2), np.uint8)).astype(np.float32), (0, 0), 1.2)
    a_ = np.clip((sm - 0.5) * 3.0 + 0.5, 0, 1)
    if cut_x is not None:  # soften the wrist so it melts into the cuff
        xs_ = np.arange(W, dtype=np.float32)[None, :]
        a_ *= np.clip((xs_ - cut_x[0]) / cut_x[1], 0, 1)
    layer = np.dstack([rgb, a_ * alpha])
    save(name, layer, (x0, y0, x1, y1))
    return cv2.dilate(m, np.ones((7, 7), np.uint8))


m_up = hand("emp-hand-up", (470, 322, 566, 392), cut_x=(476, 4))
m_low = hand("emp-hand-low", (282, 484, 392, 542), cut_x=(291, 4))
# paint in under the hands, so they can move: what lies behind them runs up and down (door
# frame, glass, jacket edge), so each column is filled from just above to just below the hand
def fill_columns(arr, m):
    ys_, xs_ = np.nonzero(m)
    for x in range(xs_.min(), xs_.max() + 1):
        col = np.nonzero(m[:, x])[0]
        if not len(col):
            continue
        for run in np.split(col, np.nonzero(np.diff(col) > 1)[0] + 1):
            y0, y1 = run[0] - 1, run[-1] + 1
            t = ((run - y0) / (y1 - y0))[:, None]
            arr[run, x] = arr[y0, x] * (1 - t) + arr[y1, x] * t


# (the wrists keep their own pixels underneath, so the hands' fade into the cuffs shows no seam)
m_up[:, :481] = 0
m_low[:, :296] = 0
for m in (m_up, m_low):
    fill_columns(base, m == 1)
# right of his jacket's front edge (x ~ 326), under the low hand, there is nothing but backdrop
LOW = (282, 484, 392, 542)
xs_ = np.arange(W, dtype=np.float32)[None, :]
clear = np.clip((327 - xs_) / 2, 0, 1)
base[LOW[1] : LOW[3], :, 3] = np.where((xs_ >= 300) & (xs_ < LOW[2] + 6), base[LOW[1] : LOW[3], :, 3] * clear, base[LOW[1] : LOW[3], :, 3])

save("base", base, (0, 0, W, H), quality=88)

for k, v in BOXES.items():
    print(f"  {k}: {v}")
