"""
Cuts the contact-us hero creative (public/images/website/contact/contact-us.png,
1122 x 1402) into the layers Hero.Desk.tsx animates, in
public/images/website/contact/desk/:

  base.webp      the creative with the head (above the neck) lifted off
  head.webp      the head, brows painted out, fading out into the neck/collar
  brows.webp     both brows
  lid-{l,r}-{half,closed}.webp   a half-shut and a shut upper lid per eye
  mouth-{closed,small,mid,open,wide,oo}.webp  lip-sync visemes warped from the painted smile
                 (open/wide/oo: the jaw drops, the upper lip relaxes over the teeth, a dark
                 mouth with the tongue in it, tapering into the corners)
  fingers.webp   her left hand's fingers on the keys (they tap while she types)

Every piece is drawn in the creative's own pixels (see BOXES printed at the end).
Run: python scripts/contact/cut.py
"""

import os
import cv2
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
SRC = os.path.join(ROOT, "public/images/website/contact/contact-us.png")
OUT = os.path.join(ROOT, "public/images/website/contact/desk")
os.makedirs(OUT, exist_ok=True)

im = np.array(Image.open(SRC).convert("RGBA")).astype(np.float32)
H, W = im.shape[:2]
rgb = im[:, :, :3]
alpha = im[:, :, 3]

BOXES = {}


def save(name, arr, box, quality=90):
    x0, y0, x1, y1 = box
    piece = np.clip(arr[y0:y1, x0:x1], 0, 255).astype(np.uint8)
    Image.fromarray(piece, "RGBA").save(os.path.join(OUT, name + ".webp"), quality=quality, method=6)
    BOXES[name] = (x0, y0, x1 - x0, y1 - y0)


def inpaint(rgb_u8, mask, r=4):
    return cv2.inpaint(rgb_u8, (mask > 0).astype(np.uint8) * 255, r, cv2.INPAINT_TELEA)


# ---------------------------------------------------------------- head
HEAD = (380, 18, 680, 302)
FADE = (250, 282)  # fully head above FADE[0], fully body below FADE[1]
ys = np.arange(H, dtype=np.float32)[:, None]
head_w = np.clip((FADE[1] - ys) / (FADE[1] - FADE[0]), 0, 1) * np.ones((1, W), np.float32)
inbox = np.zeros((H, W), np.float32)
inbox[HEAD[1] : HEAD[3], HEAD[0] : HEAD[2]] = 1
head_w *= inbox

# base: the head is gone above the fade (only its lower, fading part stays under the head layer)
base = im.copy()
base[:, :, 3] = alpha * (1 - (head_w >= 0.999))
save("base", base, (0, 0, W, H), quality=88)

head_rgb = rgb.astype(np.uint8).copy()

# ---------------------------------------------------------------- brows (lifted off the head)
hsv = cv2.cvtColor(rgb.astype(np.uint8), cv2.COLOR_RGB2HSV)
V = hsv[:, :, 2].astype(np.float32)
brow_mask = np.zeros((H, W), np.uint8)
for (x0, y0, x1, y1) in [(522, 126, 578, 147), (593, 137, 623, 154)]:
    region = V[y0:y1, x0:x1]
    brow_mask[y0:y1, x0:x1] = (region < 168).astype(np.uint8)
brow_mask = cv2.morphologyEx(brow_mask, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
brow_soft = cv2.GaussianBlur(cv2.dilate(brow_mask, np.ones((3, 3), np.uint8)).astype(np.float32), (3, 3), 0.8)
brows = im.copy()
brows[:, :, 3] = np.clip(brow_soft, 0, 1) * alpha
save("brows", brows, (520, 124, 626, 158))
head_rgb = inpaint(head_rgb, cv2.dilate(brow_mask, np.ones((5, 5), np.uint8)), 5)

# ---------------------------------------------------------------- eyes: half-shut and shut lids
# The eye openings, traced by hand on the creative (liner included): upper and lower edge points.
EYES = {
    "l": {
        "up": [(521, 152), (526, 149), (532, 147), (541, 145), (551, 147), (559, 152), (566, 161)],
        "lo": [(521, 153), (527, 157), (535, 162), (545, 165), (555, 165), (566, 162)],
        "lid": (530, 141, 552, 144),  # a patch of lid skin above the liner
        "outer": "left",
    },
    "r": {
        "up": [(589, 166), (593, 161), (598, 157), (605, 155), (613, 155), (620, 157), (624, 158)],
        "lo": [(589, 167), (596, 169), (604, 171), (612, 169), (619, 165), (624, 159)],
        "lid": None,
        "outer": "right",
    },
}
LASH = np.array([48, 30, 25], np.float32)


def interp(points, xs):
    px, py = zip(*points)
    return np.interp(xs, px, py)


def eye_lids(name, e):
    xs = np.arange(e["up"][0][0], e["up"][-1][0] + 1)
    up = interp(e["up"], xs)
    lo = interp(e["lo"], xs)
    if e["lid"]:
        x0, y0, x1, y1 = e["lid"]
        lid_c = np.median(rgb[y0:y1, x0:x1].reshape(-1, 3), axis=0) * 0.97
    else:
        # no lid skin shows above this eye (the brow sits on it): the other lid's, in a little more shade
        x0, y0, x1, y1 = EYES["l"]["lid"]
        lid_c = np.median(rgb[y0:y1, x0:x1].reshape(-1, 3), axis=0) * 0.95
    bx0, bx1 = int(xs[0]) - 3, int(xs[-1]) + 4
    by0, by1 = int(up.min()) - 4, int(lo.max()) + 4
    rng = np.random.default_rng(3)
    for state, frac in (("closed", 0.86), ("half", 0.5)):
        line = up + (lo - up) * frac
        layer = np.zeros((H, W, 4), np.float32)
        for i, x in enumerate(xs):
            pos = i / (len(xs) - 1)
            outerness = (1 - pos) if e["outer"] == "left" else pos
            # cornerness: lids thin out to nothing at the very corners
            t_top = up[i] - 2.5
            t_bot = line[i]
            for y in range(int(np.floor(t_top)), int(np.ceil(t_bot + 2.6)) + 1):
                # coverage of the lid (skin) on this pixel
                cov = np.clip(min((y + 1 - t_top) / 2.5, t_bot + 0.5 - y), 0, 1)
                col = lid_c * (1 - 0.13 * np.clip((y - t_top) / max(1, t_bot - t_top), 0, 1)) + rng.normal(0, 1.5, 3)
                # the lash line along the lid's edge, thicker toward the outer corner
                thick = 1.0 + 1.5 * outerness
                lc = np.clip(min(y + 1 - (t_bot - thick), t_bot + 1.0 - y), 0, 1)
                a = max(cov, lc)
                if a <= 0:
                    continue
                c = col * (1 - lc) + LASH * lc if a > 0 else col
                layer[y, x, :3] = c
                layer[y, x, 3] = a * 255
        # the flick of lashes past the outer corner
        i_out = 0 if e["outer"] == "left" else len(xs) - 1
        sx, sy = xs[i_out], line[i_out]
        d = -1 if e["outer"] == "left" else 1
        for j in range(1, 5):
            x, y = int(round(sx + d * j)), int(round(sy - 0.6 * j))
            layer[y, x, :3] = LASH
            layer[y, x, 3] = max(layer[y, x, 3], (0.85 - 0.15 * j) * 255)
        layer[:, :, 3] *= alpha / 255.0
        save(f"lid-{name}-{state}", layer, (bx0, by0, bx1, by1))


for k, e in EYES.items():
    eye_lids(k, e)

# ---------------------------------------------------------------- mouth visemes
MB = (530, 204, 604, 252)  # the patch
B = 249  # the chin line below which nothing moves
mx0, my0, mx1, my1 = MB
mouth = rgb[my0:my1, mx0:mx1]
mhsv = hsv[my0:my1, mx0:mx1].astype(np.float32)
teeth = (mhsv[:, :, 2] > 190) & (mhsv[:, :, 1] < 70)
dark = mhsv[:, :, 2] < 95
gapmask = (teeth | dark).astype(np.uint8)
gapmask[: 206 - my0] = 0
gapmask[232 - my0 :] = 0
w = mx1 - mx0
top = np.full(w, np.nan)
gap = np.zeros(w)
for c in range(w):
    r = np.nonzero(gapmask[:, c])[0]
    if len(r):
        top[c] = r[0]
        gap[c] = r[-1] - r[0] + 1
valid = ~np.isnan(top)
xs = np.arange(w)
# fit the lip edges with smooth curves so the warped lips stay round
ct = np.polyfit(xs[valid], top[valid], 2)
top_f = np.polyval(ct, xs)
cg = np.polyfit(xs[valid], gap[valid], 2)
gap_f = np.clip(np.polyval(cg, xs), 0, None)
cols_valid = np.nonzero(valid)[0]
lo, hi = cols_valid.min(), cols_valid.max()
# ease the gap out past the corners
ease = np.ones(w)
for c in range(w):
    if c < lo:
        ease[c] = max(0, 1 - (lo - c) / 4)
    elif c > hi:
        ease[c] = max(0, 1 - (c - hi) / 4)
gap_f = np.maximum(gap_f, 0) * ease
gap_f = np.maximum(gap_f, np.where(valid, gap, 0) * 0.0)

mouth_rgba = im[my0:my1, mx0:mx1]
interior = np.array([92, 34, 38], np.float32)


def warp(k):
    """k > 0 closes the lips by k * gap (lower lip and jaw rise); k < 0 drops the jaw by -k px."""
    out = np.zeros((my1 - my0, w, 4), np.float32)
    for c in range(w):
        t0 = top_f[c]
        span = (B - my0) - t0
        if k >= 0:
            g = gap_f[c] * k
            for r in range(my1 - my0):
                if r < t0 or r >= B - my0:
                    src = r
                else:
                    src = r + g * ((B - my0) - r) / span
                s0 = int(np.floor(src))
                f = src - s0
                s1 = min(s0 + 1, my1 - my0 - 1)
                out[r, c] = mouth_rgba[s0, c] * (1 - f) + mouth_rgba[s1, c] * f
        else:
            drop = -k * ease[c] * (1 - ((c - (lo + hi) / 2) / max(1, (hi - lo) / 2 + 2)) ** 2).clip(0, 1)
            bottom_gap = t0 + gap_f[c] if gap_f[c] > 0 else t0
            for r in range(my1 - my0):
                if r < bottom_gap:
                    out[r, c] = mouth_rgba[r, c]
                elif r < bottom_gap + drop:
                    # the open mouth: dark, a touch lighter low down (the tongue)
                    tt = (r - bottom_gap) / max(1, drop)
                    out[r, c, :3] = interior * (0.85 + 0.35 * tt)
                    out[r, c, 3] = 253
                else:
                    src = r - drop * ((B - my0) - r) / max(1, (B - my0) - bottom_gap)
                    src = max(src, bottom_gap)
                    s0 = int(np.floor(src))
                    f = src - s0
                    s1 = min(s0 + 1, my1 - my0 - 1)
                    out[r, c] = mouth_rgba[s0, c] * (1 - f) + mouth_rgba[s1, c] * f
    if k >= 0.9:
        # where the lips meet, a soft darker seam
        for c in range(w):
            if gap_f[c] > 0.5:
                r = int(round(top_f[c]))
                out[r, c, :3] *= 0.72
                if r - 1 >= 0:
                    out[r - 1, c, :3] *= 0.9
    return out


# the teeth's columns: where the mouth opens wider (the jaw drops under the upper teeth)
tcols = np.nonzero(teeth[206 - my0 : 230 - my0].sum(axis=0) >= 2)[0]
# (keep to the main run of teeth: stray highlights past the corners don't count)
runs = np.split(tcols, np.nonzero(np.diff(tcols) > 2)[0] + 1)
main = max(runs, key=len)
t_lo, t_hi = main.min(), main.max()
print("teeth cols", t_lo + mx0, t_hi + mx0, "gap cols", lo + mx0, hi + mx0)
t_mid, t_half = (t_lo + t_hi) / 2, (t_hi - t_lo) / 2 + 1


def jaw(drop_px):
    """The jaw drops by up to drop_px at the middle: the lower lip and chin move down (squeezing
    toward the chin line B), the dark mouth opens under the upper teeth, the tongue low in it."""
    out = mouth_rgba.copy()
    Bl = B - my0
    for c in range(w):
        u = (c - t_mid) / t_half
        if abs(u) >= 1:
            continue
        d = drop_px * (1 - u * u) ** 0.75
        if d < 0.3:
            continue
        gb = top_f[c] + gap_f[c]  # where the lower lip starts
        for r in range(int(np.floor(gb)), Bl):
            if r < gb + d:
                tt = (r - gb) / max(d, 1e-3)
                col = interior * (0.7 + 0.5 * tt)  # dark under the teeth, the tongue lighter
                col = col + np.array([40, 8, 10]) * tt * tt
                f = np.clip(r + 1 - gb, 0, 1)  # anti-alias the top row against the teeth
                out[r, c, :3] = out[r, c, :3] * (1 - f) + col * f
                out[r, c, 3] = mouth_rgba[r, c, 3]
            else:
                src = gb + (r - gb - d) * (Bl - gb) / (Bl - gb - d)
                s0 = int(np.floor(src))
                f = src - s0
                s1 = min(s0 + 1, my1 - my0 - 1)
                out[r, c] = mouth_rgba[s0, c] * (1 - f) + mouth_rgba[s1, c] * f
    return out


# ---- every viseme is a remap of the face around the mouth (a bigger patch, so the chin can move)
PB = (512, 196, 618, 280)
px0, py0, px1, py1 = PB
patch = im[py0:py1, px0:px1].copy()
PH, PW = patch.shape[:2]
gx, gy = np.meshgrid(np.arange(PW, dtype=np.float32), np.arange(PH, dtype=np.float32))
CX = t_mid + mx0 - px0  # the mouth's middle, in patch px
LIP_BOTTOM = 238 - py0  # under the lower lip
CHIN = 263 - py0  # the chin's edge
NECK = 276 - py0  # nothing moves below


def col_profile(xs_abs, half):
    u = (xs_abs - (t_mid + mx0)) / half
    return np.clip(1 - u * u, 0, 1)


def gap_bottom(x_abs):
    c = np.clip(np.round(x_abs - mx0).astype(int), 0, w - 1)
    return top_f[c] + gap_f[c] + my0 - py0


def remap(sx, sy):
    return cv2.remap(patch, sx.astype(np.float32), sy.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)


def jaw_open(d, pinch=0.0, close=0.0):
    """d: how far the jaw drops (px at the middle of the lower lip); the lower lip, the chin
    (by 60%) and the skin between move down, the neck stays. The dark mouth opens under the
    upper teeth. pinch pulls the corners in (an "oo"); close first raises the lower lip by that
    share of the painted gap (lips meeting)."""
    xs_abs = np.arange(PW) + px0
    lip_p = (col_profile(xs_abs, t_half) ** 0.75) * d  # the lower lip's drop, per column
    chin_p = col_profile(xs_abs, 46) * d * 0.6  # the chin's
    gb = gap_bottom(xs_abs)
    # forward drop A(s) for each source row s, per column
    s_rows = np.arange(PH, dtype=np.float32)[:, None]
    A = np.zeros((PH, PW), np.float32)
    t1 = np.clip((s_rows - LIP_BOTTOM) / (CHIN - LIP_BOTTOM), 0, 1)
    t2 = np.clip((s_rows - CHIN) / (NECK - CHIN), 0, 1)
    A = np.where(s_rows < LIP_BOTTOM, lip_p[None, :], np.where(s_rows < CHIN, lip_p * (1 - t1) + chin_p * t1, chin_p * (1 - t2)))
    A = np.where(s_rows >= gb[None, :] - 0.5, A, 0)
    if close:
        # lips meeting: rows from the gap down rise by close * gap, easing out by the chin
        g = gap_f[np.clip(np.round(xs_abs - mx0).astype(int), 0, w - 1)] * close
        g = g * np.clip((xs_abs - mx0 >= 0) & (xs_abs - mx0 < w), 0, 1)
        top_abs = gb - gap_f[np.clip(np.round(xs_abs - mx0).astype(int), 0, w - 1)]
        rise = np.where(s_rows >= gb[None, :] - 0.5, -g[None, :] * np.clip((NECK - s_rows) / (NECK - gb[None, :]), 0, 1), 0)
        rise = np.where((s_rows >= top_abs[None, :]) & (s_rows < gb[None, :] - 0.5), np.nan, rise)  # the gap itself vanishes
        A = np.where(np.isnan(rise), 0, A + rise)
        hidden = np.isnan(rise)
    else:
        hidden = np.zeros_like(A, bool)
    # invert y_out = s + A(s) per column
    sy = np.zeros((PH, PW), np.float32)
    inside = np.zeros((PH, PW), bool)
    for c in range(PW):
        keep = ~hidden[:, c]
        s_k = np.arange(PH, dtype=np.float32)[keep]
        f = s_k + A[keep, c]
        f = np.maximum.accumulate(f)
        sy[:, c] = np.interp(np.arange(PH), f, s_k)
        # the opened mouth: output rows above where the lower lip landed, below the teeth
        if not close and lip_p[c] > 0.3:
            y_top = gb[c]
            inside[:, c] = (np.arange(PH) >= y_top) & (np.arange(PH) < y_top + A[int(min(PH - 1, round(gb[c]))), c])
    # the corners pulled in
    sx = gx.copy()
    if pinch:
        bump = np.clip(1 - ((gx - CX) / 46) ** 2, 0, 1)
        vy = np.clip(1 - np.abs(gy - (gb.mean() - 2)) / 22, 0, 1)
        sx = CX + (gx - CX) * (1 + pinch * bump * vy)
    out = remap(sx, sy)
    if inside.any():
        yy = gy - gb[None, :]
        depth = np.clip(yy / np.maximum(1, A[np.clip(np.round(gb).astype(int), 0, PH - 1), np.arange(PW)][None, :]), 0, 1)
        col = interior[None, None, :] * (0.7 + 0.5 * depth[..., None]) + np.array([40, 8, 10]) * (depth[..., None] ** 2)
        out[..., :3] = np.where(inside[..., None], col, out[..., :3])
    if close >= 0.95:
        # where the lips meet, a soft darker seam
        for c in range(PW):
            xa = c + px0 - mx0
            if 0 <= xa < w and gap_f[xa] > 0.5:
                r = int(round(top_f[xa] + my0 - py0))
                out[r, c, :3] *= 0.74
                out[r - 1, c, :3] *= 0.9
    return out


MOUTH_DARK = np.array([30, 9, 12], np.float32)  # deep in the mouth, under the teeth
MOUTH_BACK = np.array([66, 20, 26], np.float32)  # lower down, toward the tongue
TONGUE = np.array([156, 72, 78], np.float32)
TONGUE_LIT = np.array([182, 98, 100], np.float32)


def speak(d, ul=0.0, pinch=0.0):
    """An open mouth while talking. The opening runs corner to corner (it tapers to nothing at
    each corner, as a mouth does). The lower lip drops by d px at the middle and the chin goes
    with it (60%). The upper lip relaxes down over the teeth by ul px, so less of the painted
    smile's teeth shows. Inside, it is dark under the teeth and lighter low down, where the tongue
    rounds up in the middle; the corners are in shadow. pinch pulls the corners in (an "oo")."""
    xs_abs = np.arange(PW, dtype=np.float32) + px0
    cl, cr = lo + mx0 - 1.5, hi + mx0 + 1.5  # the mouth's corners
    uu = np.clip((xs_abs - cl) / (cr - cl), 0, 1)
    # skewed toward the middle of the teeth (the mouth is seen in three quarters)
    prof = np.sin(np.pi * uu) ** 0.85
    lip_p = prof * d
    chin_p = col_profile(xs_abs, 46) * d * 0.6
    ci = np.clip(np.round(xs_abs - mx0).astype(int), 0, w - 1)
    inmouth = (xs_abs - mx0 >= 0) & (xs_abs - mx0 < w)
    gapw = np.where(inmouth, gap_f[ci], 0)
    gb = gap_bottom(xs_abs)  # top of the lower lip
    tt = gb - gapw  # the upper lip's edge (top of the teeth)
    up_p = np.minimum(prof * ul, gapw * 0.45)

    s = np.arange(PH, dtype=np.float32)[:, None]
    t1 = np.clip((s - LIP_BOTTOM) / (CHIN - LIP_BOTTOM), 0, 1)
    t2 = np.clip((s - CHIN) / (NECK - CHIN), 0, 1)
    lower = np.where(s < LIP_BOTTOM, lip_p[None, :], np.where(s < CHIN, lip_p * (1 - t1) + chin_p * t1, chin_p * (1 - t2)))
    A = np.where(s >= gb[None, :] - 0.5, lower, 0)
    # the upper lip slides down over the teeth: full at its edge, easing out 9 px up, and the
    # teeth under it squeeze (their bottom edge stays)
    UL_SPAN = 9.0
    ramp_up = np.clip((s - (tt[None, :] - UL_SPAN)) / UL_SPAN, 0, 1)
    ramp_teeth = np.clip((gb[None, :] - s) / np.maximum(gapw[None, :], 1e-3), 0, 1)
    A = A + np.where(s < tt[None, :], up_p[None, :] * ramp_up, np.where(s < gb[None, :] - 0.5, up_p[None, :] * ramp_teeth, 0))

    sy = np.zeros((PH, PW), np.float32)
    for c in range(PW):
        f = np.maximum.accumulate(np.arange(PH, dtype=np.float32) + A[:, c])
        sy[:, c] = np.interp(np.arange(PH), f, np.arange(PH, dtype=np.float32))
    sx = gx.copy()
    if pinch:
        bump = np.clip(1 - ((gx - CX) / 46) ** 2, 0, 1)
        vy = np.clip(1 - np.abs(gy - (gb.mean() - 2)) / 22, 0, 1)
        sx = CX + (gx - CX) * (1 + pinch * bump * vy)
    out = remap(sx, sy)

    # the inside of the mouth, painted over the opened rows (anti-aliased at both edges)
    mid_x = CX
    half_w = (cr - cl) / 2
    row = int(np.clip(round(gb.mean()), 0, PH - 1))
    cols = np.arange(PW, dtype=np.float32)
    for c in range(PW):
        # after a pinch the opening sits where the remap took it from
        sc = float(sx[row, c])
        h = float(np.interp(sc, cols, lip_p))
        if h < 0.25:
            continue
        top = float(np.interp(sc, cols, gb))
        pc = float(np.interp(sc, cols, prof))
        v = (sc - mid_x) / half_w
        for r in range(int(np.floor(top)), int(np.ceil(top + h)) + 1):
            if r < 0 or r >= PH:
                continue
            cov = min(np.clip(r + 1 - top, 0, 1), np.clip(top + h - r, 0, 1))
            if cov <= 0:
                continue
            t = np.clip((r + 0.5 - top) / h, 0, 1)
            col = MOUTH_DARK * (1 - t) + MOUTH_BACK * t
            # the tongue: rounds up in the middle, its top lit
            t_top = 0.5 + 0.45 * min(1, v * v * 1.6)
            if t > t_top and abs(v) < 0.8:
                k = np.clip((t - t_top) * h / 1.2, 0, 1)  # a soft 1 px edge
                tc = TONGUE_LIT if t - t_top < 0.22 else TONGUE
                col = col * (1 - k) + tc * k
            # the corners fall into shadow
            col = col * (0.55 + 0.45 * pc)
            out[r, c, :3] = out[r, c, :3] * (1 - cov) + col * cov
            out[r, c, 3] = max(out[r, c, 3], 255 * cov)
        # a soft shadow from the upper lip on the teeth' top row
        upc = float(np.interp(sc, cols, up_p))
        if upc > 0.2:
            r = int(np.floor(float(np.interp(sc, cols, tt)) + upc))
            if 0 <= r < PH:
                out[r, c, :3] *= 0.86
    return out


VISEMES = {
    "closed": lambda: jaw_open(d=0.0, close=1.0),
    "small": lambda: jaw_open(d=0.0, close=0.6),
    "mid": lambda: jaw_open(d=0.0, close=0.3),
    "open": lambda: speak(3.2, ul=1.2),
    "wide": lambda: speak(5.4, ul=2.0),
    "oo": lambda: speak(2.0, ul=1.6, pinch=0.16),
}
for name, make in VISEMES.items():
    full = np.zeros((H, W, 4), np.float32)
    full[py0:py1, px0:px1] = make()
    save(f"mouth-{name}", full, PB)

# the head layer (brows painted out), fading out into the neck and collar
head = np.zeros((H, W, 4), np.float32)
head[:, :, :3] = head_rgb
head[:, :, 3] = alpha * head_w
save("head", head, HEAD)

# ---------------------------------------------------------------- fingers on the keys
FB = (586, 616, 646, 672)
fx0, fy0, fx1, fy1 = FB
f_hsv = hsv[fy0:fy1, fx0:fx1].astype(np.float32)
# skin: warm hue, some saturation, bright
fm = ((f_hsv[:, :, 0] < 22) & (f_hsv[:, :, 1] > 40) & (f_hsv[:, :, 2] > 120)).astype(np.uint8)
fm = cv2.morphologyEx(fm, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
# only the fingers: fade out toward the knuckles (left)
xs = np.arange(fx1 - fx0, dtype=np.float32)[None, :]
fade = np.clip((xs - 6) / 14, 0, 1)
fa = cv2.GaussianBlur(cv2.dilate(fm, np.ones((3, 3), np.uint8)).astype(np.float32), (3, 3), 0.7) * fade
fingers = np.zeros((H, W, 4), np.float32)
fingers[fy0:fy1, fx0:fx1, :3] = rgb[fy0:fy1, fx0:fx1]
fingers[fy0:fy1, fx0:fx1, 3] = np.clip(fa, 0, 1) * alpha[fy0:fy1, fx0:fx1]
save("fingers", fingers, FB)

for k, v in BOXES.items():
    print(f"{k}: {v}")
