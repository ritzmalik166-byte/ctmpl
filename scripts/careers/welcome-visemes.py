"""
Mouth shapes (visemes) for the careers hero, warped from the two painted smiles
in "career page (1).png" (1683 x 2103) and written to
public/images/website/careers/welcome/:

  {hr,nj}-mouth-rest.webp    lips together in a soft smile (the lower lip slides up over the teeth)
  {hr,nj}-mouth-small.webp   lips just parted, the tips of the top teeth showing
  {hr,nj}-mouth-mid.webp     the jaw drops a little: a dark mouth below the top teeth
  {hr,nj}-mouth-open.webp    the jaw drops more, the upper lip lifts, lower teeth show
  {hr,nj}-mouth-wide.webp    the widest vowel (used rarely)

The painted smile itself is the fifth shape ("smile": no patch on top).

How a shape is made, per column of the mouth: the top lip edge U(x) and the
bottom lip edge L(x) are traced by hand (control points below). Opening: the
jaw drops J px: the lower lip and the chin move down as one, fading out into
the neck, and towards the mouth corners the lip stays put while the chin below
still drops (the corners stretch instead of opening). The upper lip and the
top teeth lift by a fifth of the drop. The new gap below the top teeth is drawn
as the mouth's dark inside, with a band of lower teeth above the lower lip in
the bigger shapes. Closing: the lower lip slides up over the teeth by a share
of the gap, the skin under it stretching to the lip line; fully shut, a soft
dark line marks where the lips meet. Everything is drawn at 4x and averaged
down, so lip edges are clean and nothing speckles. Each patch fades out at its
border, where it equals the painting, so it sits seamlessly on the head layer.

Run: python scripts/careers/welcome-visemes.py
"""

import os
import cv2
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
SRC = os.path.join(ROOT, "public/images/website/careers/career page (1).png")
OUT = os.path.join(ROOT, "public/images/website/careers/welcome")
SS = 4

src = np.array(Image.open(SRC).convert("RGBA")).astype(np.float32) / 255.0
src[:, :, :3] *= src[:, :, 3:4]  # premultiplied, so edges against the transparent background stay clean

FACES = {
    # she faces right: the near corner is on the left, the middle of her mouth near x 620
    "hr": dict(
        box=(548, 328, 670, 434),
        U=[(582, 359), (590, 359.5), (598, 360.5), (605, 359), (613, 357), (620, 355), (628, 352), (633, 349.5), (638, 352)],
        L=[(582, 360), (590, 362.5), (598, 365), (605, 365), (613, 365), (620, 364), (628, 362), (633, 360), (638, 354)],
        corners=(582, 639),
        peak=618,
        lip_top=11,  # upper lip thickness above U
        lip_bottom=[(582, 366), (600, 374), (615, 377), (630, 374), (640, 366)],
        chin=406,
        cavity=((38, 12, 12), (104, 36, 34)),
    ),
    # he faces left: the near corner is on the right, the middle of his mouth near x 1104
    "nj": dict(
        box=(1058, 316, 1174, 424),
        U=[(1088, 337), (1093, 335.5), (1100, 338), (1110, 341), (1120, 342.5), (1130, 342.7), (1138, 342), (1145, 342), (1150, 342.8)],
        L=[(1088, 340), (1093, 343), (1100, 346), (1110, 348), (1120, 348.7), (1130, 348), (1138, 346), (1145, 344.5), (1150, 343.2)],
        corners=(1086, 1151),
        peak=1106,
        lip_top=9,
        lip_bottom=[(1086, 350), (1100, 357), (1120, 359), (1140, 354), (1152, 346)],
        chin=399,
        cavity=((40, 13, 12), (108, 38, 36)),
    ),
}

# shape -> (k, J): k < 1 closes the painted gap to k of itself, J > 0 drops the jaw by J px
SHAPES = {"rest": (0.0, 0), "small": (0.45, 0), "mid": (1, 3.2), "open": (1, 5.6), "wide": (1, 8.0)}
TEETH = np.array([0.93, 0.89, 0.85])


def curve(pts, xs):
    p = np.array(pts, np.float32)
    return np.interp(xs, p[:, 0], p[:, 1])


def ramp(v, lo, hi):
    return np.clip((v - lo) / (hi - lo), 0, 1)


def lip_weight(f, xs):
    """How much each column of the lips opens: 0 at the corners, 1 at the middle of the mouth."""
    a, b = f["corners"]
    p = f["peak"]
    w = np.where(xs < p, np.sin(np.pi / 2 * ramp(xs, a, p)), np.sin(np.pi / 2 * (1 - ramp(xs, p, b))))
    return np.clip(w, 0, 1) ** 0.8


def shape(who, name):
    f = FACES[who]
    k, J = SHAPES[name]
    bx0, by0, bx1, by1 = f["box"]
    w, h = bx1 - bx0, by1 - by0
    xs = bx0 + (np.arange(w * SS) + 0.5) / SS - 0.5  # source x of each 4x column
    yn = by0 + (np.arange(h * SS) + 0.5) / SS - 0.5  # target y of each 4x row
    a, b = f["corners"]
    inside = (xs >= a) & (xs <= b)
    U = curve(f["U"], xs)
    L = curve(f["L"], xs)
    G = np.where(inside, np.maximum(L - U, 0), 0)
    LB = curve(f["lip_bottom"], xs)
    wl = lip_weight(f, xs) * inside

    map_y = np.zeros((h * SS, w * SS), np.float32)
    cav = np.zeros((h * SS, w * SS), np.float32)  # 0 = painting, 1 = mouth inside
    cav_t = np.zeros_like(cav)  # 0 at the top teeth, 1 at the lower lip
    cav_h = np.zeros(w * SS, np.float32)
    seam = np.zeros_like(cav)

    ys = np.arange(by0 - 30, by1 + 30, 0.05, dtype=np.float32)  # source rows, finely
    for c in range(w * SS):
        u, l, g = U[c], L[c], G[c]
        if J > 0:
            # jaw: full in the mouth's columns, fading out sideways over 22 px
            jx = 1 - ramp(np.array(max(a - 4 - xs[c], xs[c] - b - 4, 0.0)), 0, 22)
            du = 0.2 * J * wl[c]
            jaw_at = lambda y: J * jx * (wl[c] + (1 - wl[c]) * ramp(y, l, l + 10)) * (1 - ramp(y, f["chin"], f["chin"] + 14))
            lower = jaw_at(ys)
            upper = -du * ramp(ys, u - f["lip_top"] - 8, u - f["lip_top"])
            # the lower lip starts just under the painted teeth's soft bottom edge, so no white rim comes along
            ls = l + 0.9 * min(1.0, wl[c] * 3)
            gap_top, gap_bot = l - du, ls + float(jaw_at(np.float32(ls)))
            top_new = ys + upper  # where each source row above U lands
            low_new = ys + lower
            out = np.empty(h * SS, np.float32)
            up_m = yn <= u - du
            out[up_m] = np.interp(yn[up_m], top_new[ys <= u], ys[ys <= u])
            th_m = (yn > u - du) & (yn < gap_top)
            out[th_m] = yn[th_m] + du
            lo_m = yn >= gap_bot
            out[lo_m] = np.interp(yn[lo_m], low_new[ys >= ls], ys[ys >= ls])
            cv_m = (yn >= gap_top) & (yn < gap_bot)
            out[cv_m] = l
            if gap_bot - gap_top > 1e-3:
                cav[cv_m, c] = 1
                cav_t[cv_m, c] = (yn[cv_m] - gap_top) / (gap_bot - gap_top)
                cav_h[c] = gap_bot - gap_top
        else:
            cl = (1 - k) * g  # the lower lip rises this much
            lower = -cl * (1 - ramp(ys, LB[c], LB[c] + 12))
            low_new = ys + lower
            out = yn.copy()
            lo_m = yn >= l - cl
            out[lo_m] = np.interp(yn[lo_m], low_new[ys >= l], ys[ys >= l])
            if k == 0 and inside[c]:
                # where the lips meet: a soft dark line, strongest at the corners
                ends = ramp(np.array(min(xs[c] - a, b - xs[c])), 0.5, 4.0)
                edge = (1 - 0.35 * wl[c]) * ends
                seam[:, c] = edge * np.exp(-(((yn - (u + 0.15)) / 0.75) ** 2))
        map_y[:, c] = out

    map_x = np.repeat(xs[None, :], h * SS, 0).astype(np.float32)
    big = cv2.remap(src, map_x, map_y, cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
    big = np.clip(big, 0, 1)

    if J > 0:
        top_c, bot_c = (np.array(f["cavity"][0]) / 255.0, np.array(f["cavity"][1]) / 255.0)
        t = cav_t[..., None]
        col = top_c * (1 - t) ** 0.6 + bot_c * (1 - (1 - t) ** 0.6)
        # the lower teeth, just above the lower lip, in the middle of the bigger shapes
        teeth_h = np.clip(cav_h - 3.0, 0, None) * 0.32 * wl**2  # px
        band = np.where(teeth_h > 0.5, 1 - teeth_h / np.maximum(cav_h, 1e-3), 2)[None, :]
        lt = np.clip((cav_t - band) * cav_h[None, :] * SS / 2, 0, 1)[..., None]  # soft top edge
        col = col * (1 - lt) + TEETH * 0.74 * lt
        # a shadow under the top teeth
        col *= 1 - 0.35 * np.exp(-((cav_t * cav_h[None, :]) / 0.6) ** 2)[..., None] * (1 - lt)
        m = cav[..., None]
        big[..., :3] = big[..., :3] * (1 - m) + col * m
        big[..., 3:] = big[..., 3:] * (1 - m) + m

    if seam.any():
        lipline = np.array([96, 38, 34]) / 255.0
        s = (seam * 0.8)[..., None]
        big[..., :3] = big[..., :3] * (1 - s) + lipline * s * big[..., 3:]

    small = cv2.resize(big, (w, h), interpolation=cv2.INTER_AREA)
    a_ = small[..., 3:]
    rgb = np.where(a_ > 1e-4, small[..., :3] / np.maximum(a_, 1e-4), 0)
    # fade out at the border, where the patch equals the painting
    fy = np.minimum(np.arange(h) + 1, h - np.arange(h)) / 6.0
    fx = np.minimum(np.arange(w) + 1, w - np.arange(w)) / 6.0
    feather = np.clip(np.minimum(fy[:, None], fx[None, :]), 0, 1)
    out = np.concatenate([rgb, a_ * feather[..., None]], -1)
    img = Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8), "RGBA")
    img.save(os.path.join(OUT, f"{who}-mouth-{name}.webp"), quality=92, method=6)
    return img


if __name__ == "__main__":
    for who, f in FACES.items():
        for name in SHAPES:
            shape(who, name)
        bx0, by0, bx1, by1 = f["box"]
        print(f"{who}: box {bx0} {by0} {bx1 - bx0} {by1 - by0}")
