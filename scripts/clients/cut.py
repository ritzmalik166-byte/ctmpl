"""
Cuts the clients hero creative ("Paper-Craft Property Presentation.png", 1671 x 941,
already off its backdrop: our CTM colleague in a maroon blazer presenting a table of
eight model buildings to a thinking client in navy) into the layers Hero.Presentation.tsx
animates, in public/images/website/clients/presentation/:

  base.webp           the scene, with her presenting hand lifted off past the wrist
  emp-head.webp       her head, brows painted out, fading into the neck and into her hair
  emp-brows.webp      her brow
  emp-lid-{half,closed}.webp
  emp-mouth-{small,mid,open,wide,oo}.webp   visemes (her lips are painted shut)
  emp-hand.webp       her open palm, held out to the buildings
  cli-head.webp       his head, brow painted out, hand left out, fading into the neck
  cli-brows.webp      his brow
  cli-mouth-{small,mid,open,wide,oo}.webp   visemes (his lips are painted shut)
  cli-hand.webp       the hand on his chin, down to the watch strap

Every piece is in the creative's own pixels (BOXES are printed at the end).
Run: python scripts/clients/cut.py
"""

import os
import cv2
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
SRC = os.path.join(ROOT, "public/images/website/home/clients/Paper-Craft Property Presentation.png")
OUT = os.path.join(ROOT, "public/images/website/clients/presentation")
os.makedirs(OUT, exist_ok=True)

src = np.array(Image.open(SRC).convert("RGBA")).astype(np.float32)
H, W = src.shape[:2]
rgb = src[:, :, :3].copy()
alpha = src[:, :, 3].copy()
alpha[alpha >= 250] = 255  # the creative's opaque is 253
im8 = rgb.astype(np.uint8)
hsv = cv2.cvtColor(im8, cv2.COLOR_RGB2HSV).astype(np.float32)
BOXES = {}


def save(name, arr, box, quality=90):
    x0, y0, x1, y1 = box
    piece = np.clip(arr[y0:y1, x0:x1], 0, 255).astype(np.uint8)
    Image.fromarray(piece, "RGBA").save(os.path.join(OUT, name + ".webp"), quality=quality, method=6)
    BOXES[name] = (x0, y0, x1 - x0, y1 - y0)


def ramp(lo, hi, n, axis):
    """0 before lo, 1 after hi, along x (axis=1) or y (axis=0)."""
    v = np.clip((np.arange(n, dtype=np.float32) - lo) / max(1, hi - lo), 0, 1)
    return v[None, :] if axis == 1 else v[:, None]


def brow_mask(box, seg, radius, vmax):
    """Dark pixels within radius of a segment, closed and softened."""
    bx0, by0, bx1, by1 = box
    m = np.zeros((H, W), np.uint8)
    yy, xx = np.mgrid[by0:by1, bx0:bx1]
    (ax, ay), (bx, by) = seg
    t = np.clip(((xx - ax) * (bx - ax) + (yy - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2), 0, 1)
    dist = np.hypot(xx - (ax + t * (bx - ax)), yy - (ay + t * (by - ay)))
    m[by0:by1, bx0:bx1] = ((hsv[by0:by1, bx0:bx1, 2] < vmax) & (dist < radius)).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    a = np.clip(cv2.GaussianBlur(cv2.dilate(m, np.ones((3, 3), np.uint8)).astype(np.float32), (3, 3), 0.8), 0, 1)
    return m, a


def interp(points, xs):
    px, py = zip(*points)
    return np.interp(xs, px, py)


LASH = np.array([42, 24, 20], np.float32)


def lids(prefix, eyes, lid_c, box, outer_left=True):
    """eyes: [(UP, LO)] traced lash line and lower lid per eye; a half-shut and a shut lid."""
    for state, frac in (("closed", 0.92), ("half", 0.5)):
        layer = np.zeros((H, W, 4), np.float32)
        for UP, LO in eyes:
            xs = np.arange(int(np.ceil(UP[0][0])), int(np.floor(UP[-1][0])) + 1)
            up, lo = interp(UP, xs), interp(LO, xs)
            line = up + (lo - up) * frac
            for i, x in enumerate(xs):
                f = i / max(1, len(xs) - 1)
                outer = 1 - f if outer_left else f
                t_top, t_bot = up[i] - 1.6, line[i]
                for y in range(int(np.floor(t_top)), int(np.ceil(t_bot + 2)) + 1):
                    cov = np.clip(min((y + 1 - t_top) / 1.6, t_bot + 0.5 - y), 0, 1)
                    thick = 0.8 + 1.1 * outer
                    lc = np.clip(min(y + 1 - (t_bot - thick), t_bot + 1.0 - y), 0, 1)
                    a_ = max(cov, lc)
                    if a_ <= 0:
                        continue
                    layer[y, x, :3] = lid_c * (1 - lc) + LASH * lc
                    layer[y, x, 3] = max(layer[y, x, 3], a_ * 255)
        layer[:, :, 3] *= alpha / 255
        save(f"{prefix}-lid-{state}", layer, box)


INTERIOR = np.array([86, 30, 34], np.float32)


def visemes(prefix, srcarr, PB, seam, cx, half, lip_bottom, chin, neck, chin_ratio, shapes, gap=1.2):
    """Lips painted shut along `seam`: each shape drops the lower lip, the skin under it and
    (by chin_ratio) the chin; nothing moves below neck. Shapes: name -> (drop px, pinch)."""
    px0, py0, px1, py1 = PB
    patch = srcarr[py0:py1, px0:px1].copy()
    PH, PW = patch.shape[:2]
    cols = np.array([p[0] for p in seam], np.float32)
    tops = np.array([p[1] - 0.6 for p in seam], np.float32)
    xa = np.arange(PW) + px0
    tp = np.interp(xa, cols, tops) - py0
    gp = np.interp(xa, cols, np.full(len(cols), gap), left=0, right=0)
    gb = tp + gp
    prof = np.clip(1 - ((xa - cx) / half) ** 2, 0, 1)
    gx, gy = np.meshgrid(np.arange(PW, dtype=np.float32), np.arange(PH, dtype=np.float32))
    LB, CH, NK = lip_bottom - py0, chin - py0, neck - py0
    for name, (d, pinch) in shapes.items():
        lip = prof**0.75 * d
        chn = prof * d * chin_ratio
        s = np.arange(PH, dtype=np.float32)[:, None]
        t1 = np.clip((s - LB) / max(1, CH - LB), 0, 1)
        t2 = np.clip((s - CH) / max(1, NK - CH), 0, 1)
        A = np.where(s < LB, lip[None], np.where(s < CH, lip * (1 - t1) + chn * t1, chn * (1 - t2)))
        A = np.where(s >= gb[None] - 0.5, A, 0)
        sy = np.zeros((PH, PW), np.float32)
        inside = np.zeros((PH, PW), bool)
        for c in range(PW):
            s_k = np.arange(PH, dtype=np.float32)
            fwd = np.maximum.accumulate(s_k + A[:, c])
            sy[:, c] = np.interp(np.arange(PH), fwd, s_k)
            if lip[c] > 0.3:
                inside[:, c] = (np.arange(PH) >= gb[c]) & (np.arange(PH) < gb[c] + lip[c])
        sx = gx.copy()
        if pinch:
            bump = np.clip(1 - ((gx - (cx - px0)) / (half * 1.6)) ** 2, 0, 1)
            vy = np.clip(1 - np.abs(gy - gb.mean()) / 10, 0, 1)
            sx = (cx - px0) + (gx - (cx - px0)) * (1 + pinch * bump * vy)
        out = cv2.remap(patch, sx.astype(np.float32), sy.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        inside &= out[..., 3] > 200
        if inside.any():
            depth = np.clip((gy - gb[None]) / np.maximum(1, lip[None]), 0, 1)
            col = INTERIOR[None, None] * (0.7 + 0.5 * depth[..., None]) + np.array([40, 8, 10]) * depth[..., None] ** 2
            # a hint of upper teeth on the bigger shapes
            # a soft band of upper teeth under the top lip, anti-aliased both ways
            th = np.clip(lip[None] * 0.32, 0, 1.4)
            cov = np.clip(gb[None] + th - gy, 0, 1) * np.clip(gy + 1 - gb[None], 0, 1)
            cov = cov * np.clip((half * 0.62 - np.abs(gx + px0 - cx)) / 2.5, 0, 1)
            col = col * (1 - cov[..., None] * 0.85) + np.array([228, 216, 202], np.float32) * cov[..., None] * 0.85
            out[..., :3] = np.where(inside[..., None], col, out[..., :3])
            out[..., 3] = np.where(inside, np.maximum(out[..., 3], 250), out[..., 3])
        full = np.zeros((H, W, 4), np.float32)
        full[py0:py1, px0:px1] = out
        save(f"{prefix}-mouth-{name}", full, PB)


def part(box, keep):
    """A hand: `keep` within box, its largest piece, filled, a clean anti-aliased outline."""
    x0, y0, x1, y1 = box
    m = np.zeros((H, W), np.uint8)
    m[y0:y1, x0:x1] = keep[y0:y1, x0:x1]
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    m = (lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
    cnts, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    m = np.zeros_like(m)
    cv2.drawContours(m, cnts, -1, 1, -1)
    return m


SHAPES = {"small": (1.3, 0), "mid": (2.2, 0), "open": (3.2, 0), "wide": (4.2, 0), "oo": (1.7, 0.2)}

# ================================================================ our colleague (left)
# --- her presenting hand: everything past the wrist, on nothing but transparent air
HAND = (516, 158, 640, 238)
WRIST_X = 524
m = part(HAND, (alpha > 128).astype(np.uint8))
m[:, :WRIST_X] = 0
xs_ = np.arange(W, dtype=np.float32)[None, :]
ha = np.clip(cv2.GaussianBlur(m.astype(np.float32), (0, 0), 0.6) * 1.2, 0, 1) * np.clip((xs_ - WRIST_X) / 5, 0, 1)
save("emp-hand", np.dstack([rgb, alpha * ha]), HAND)
# off the base past the wrist overlap (the hand covers it); where it fades, the wrist stays
base_alpha = alpha.copy()
gone = (cv2.dilate(m, np.ones((5, 5), np.uint8)) == 1) & (xs_ >= WRIST_X + 6)
base_alpha[gone] = 0

# --- her head
HEAD = (286, 34, 396, 152)
FADE = (138, 150)
w_y = 1 - ramp(FADE[0], FADE[1], H, 0)
w_x = ramp(HEAD[0], HEAD[0] + 18, W, 1)  # melts into the hair behind on the left
head_w = (w_y * w_x).astype(np.float32)
inbox = np.zeros((H, W), np.float32)
inbox[HEAD[1] : HEAD[3], HEAD[0] : HEAD[2]] = 1
head_w *= inbox
head_rgb = im8.copy()

bm, ba = brow_mask((338, 74, 365, 87), ((341, 82.5), (361.5, 79.5)), 3.6, 105)
save("emp-brows", np.dstack([rgb, ba * alpha]), (336, 72, 366, 89))
head_rgb = cv2.inpaint(head_rgb, cv2.dilate(bm, np.ones((5, 5), np.uint8)) * 255, 4, cv2.INPAINT_TELEA)

lid_c = np.median(rgb[85:88, 343:353].reshape(-1, 3), axis=0) * 0.97
lids(
    "emp",
    [
        ([(336.5, 92.5), (340, 91.2), (345, 90.6), (350, 90.6), (354, 91.2), (357.5, 92.8)],
         [(336.5, 93.5), (340, 96), (345, 97), (350, 96.6), (354, 95.2), (357.5, 93.2)]),
        ([(365, 88.6), (368, 87.4), (371, 87), (374.5, 87.8)],
         [(365, 89.6), (368, 91.6), (371, 91.2), (374.5, 89)]),
    ],
    lid_c,
    (333, 83, 378, 99),
)

head = np.dstack([head_rgb.astype(np.float32), alpha * head_w])
visemes(
    "emp",
    head,
    (338, 112, 378, 150),
    [(348.5, 122.8), (352, 123.6), (356, 124.2), (360, 124.6), (364, 124.3), (367.8, 123.6)],
    cx=358.5,
    half=11,
    lip_bottom=130,
    chin=140,
    neck=148,
    chin_ratio=0.45,
    shapes=SHAPES,
)
save("emp-head", head, HEAD)

# ================================================================ the client (right)
# --- the hand on his chin (lit skin: the beard behind it is dark)
skin = (hsv[:, :, 0] < 25) & (hsv[:, :, 1] > 50) & (hsv[:, :, 2] > 150) & (alpha > 128)
CHAND = (1393, 133, 1462, 200)
cm = part(CHAND, skin.astype(np.uint8))
cm[:136] = 0
ys_ = np.arange(H, dtype=np.float32)[:, None]
sm = cv2.GaussianBlur(cv2.erode(cm, np.ones((2, 2), np.uint8)).astype(np.float32), (0, 0), 1.0)
ca = np.clip((sm - 0.5) * 3.0 + 0.5, 0, 1) * np.clip((197 - ys_) / 4, 0, 1)  # melts into the strap
save("cli-hand", np.dstack([rgb, alpha * ca]), CHAND)

# --- his head (the hand left out of it: it sits on top)
CHEAD = (1404, 14, 1548, 172)
w_y = 1 - ramp(156, 170, H, 0)
cw = (w_y * np.ones((1, W), np.float32)) * (1 - cv2.dilate(cm, np.ones((3, 3), np.uint8)))
inbox = np.zeros((H, W), np.float32)
inbox[CHEAD[1] : CHEAD[3], CHEAD[0] : CHEAD[2]] = 1
cw *= inbox
c_rgb = im8.copy()
cbm, cba = brow_mask((1429, 80, 1458, 95), ((1432, 84.2), (1454.5, 91.2)), 3.4, 95)
save("cli-brows", np.dstack([rgb, cba * alpha]), (1427, 78, 1460, 97))
c_rgb = cv2.inpaint(c_rgb, cv2.dilate(cbm, np.ones((5, 5), np.uint8)) * 255, 4, cv2.INPAINT_TELEA)
chead = np.dstack([c_rgb.astype(np.float32), alpha * cw])
visemes(
    "cli",
    chead,
    (1424, 117, 1456, 146),
    [(1432.5, 129.6), (1436, 130.1), (1440, 130.7), (1444, 131.5), (1446.5, 132.2)],
    cx=1439.5,
    half=8.5,
    lip_bottom=135,
    chin=141,
    neck=145,
    chin_ratio=0.25,
    shapes=SHAPES,
)
save("cli-head", chead, CHEAD)

save("base", np.dstack([rgb, base_alpha]), (0, 0, W, H), quality=88)

for k, v in BOXES.items():
    print(f"  {k}: {v}")
