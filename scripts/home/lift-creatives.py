"""
Cuts the three lift creatives the user added in public/images/website/home/what-we-make/
(3d-rendering.png, content-marketing.png, creative-agency.png, each already off its backdrop)
into the layers the home "What we make" lift animates, one folder per floor in
public/images/website/home/what-we-make/lift/<slug>-v2/:

  base.webp        the creative, with its floating props taken out (they sit behind it)
  head.webp        the head, brows painted out, fading into the neck (and hair, and the hand under the chin)
  brows.webp       the brows (they lift for an expression)
  lids.webp        both eyes shut (skin lids with a lash line), shown for a blink
  hand.webp        creative agency only: the hand and pencil at his lips (drawn over the head)
  prop-<n>.webp    each floating card/icon, and rays-<n>.webp the little rays round some of them

Every layer is the whole 880 x 1180 lift car, so they stack exactly (see CutCharacter in
WhatWeMake.Floors.tsx). The origins the components use (in % of the car) are printed at the end.
Run: python scripts/home/lift-creatives.py
"""

import os

import cv2
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
SRC = os.path.join(ROOT, "public/images/website/home/what-we-make")
CAR_W, CAR_H = 880, 1180


class Cut:
    def __init__(self, name, out, scale, bottom, cx=CAR_W / 2):
        im = np.array(Image.open(os.path.join(SRC, name + ".png")).convert("RGBA")).astype(np.float32)
        self.H, self.W = im.shape[:2]
        self.alpha = im[..., 3].copy()
        self.alpha[self.alpha >= 250] = 255
        self.alpha[self.alpha < 3] = 0
        self.rgb = im[..., :3].copy()
        self.rgb[self.alpha == 0] = 0
        self.im8 = self.rgb.astype(np.uint8)
        self.hsv = cv2.cvtColor(self.im8, cv2.COLOR_RGB2HSV).astype(np.float32)
        self.out = os.path.join(SRC, "lift", out)
        os.makedirs(self.out, exist_ok=True)
        ys, xs = np.nonzero(self.alpha > 128)
        # fit: `scale` of the source, its lowest pixel at `bottom` of the car, centred on cx
        self.s = scale
        self.ox = cx - (xs.min() + xs.max()) / 2 * scale
        self.oy = bottom - ys.max() * scale
        self.taken = np.zeros((self.H, self.W), np.float32)  # alpha taken off the base
        self.origins = {}

    # --- helpers in source pixels
    def car(self, x, y):
        return (self.ox + x * self.s) / CAR_W * 100, (self.oy + y * self.s) / CAR_H * 100

    def origin(self, name, x, y):
        cx, cy = self.car(x, y)
        self.origins[name] = f"{cx:.2f}% {cy:.2f}%"

    def save(self, name, rgb, a, dy=0):
        """Lays rgb/alpha (source size) onto the car, `dy` source px lower, and writes it (premultiplied resize, no fringes)."""
        a = np.clip(a, 0, 255)
        pre = np.dstack([rgb * (a[..., None] / 255), a])
        M = np.float32([[self.s, 0, self.ox], [0, self.s, self.oy + dy * self.s]])
        out = cv2.warpAffine(pre, M, (CAR_W, CAR_H), flags=cv2.INTER_AREA if self.s < 1 else cv2.INTER_LINEAR, borderValue=(0, 0, 0, 0))
        oa = out[..., 3]
        col = np.where(oa[..., None] > 0.5, out[..., :3] / np.maximum(oa[..., None], 1e-3) * 255, 0)
        arr = np.clip(np.dstack([col, oa]), 0, 255).astype(np.uint8)
        Image.fromarray(arr, "RGBA").save(os.path.join(self.out, name + ".webp"), quality=88, method=6)

    def box(self, x0, y0, x1, y1):
        m = np.zeros((self.H, self.W), bool)
        m[y0:y1, x0:x1] = True
        return m

    def solid(self, m, keep_all=False):
        """A mask's largest piece (or every piece), closed and filled, soft-edged (0..1)."""
        m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
        n, lab, st, _ = cv2.connectedComponentsWithStats(m)
        if n <= 1:
            return np.zeros((self.H, self.W), np.float32)
        keep = range(1, n) if keep_all else [1 + int(np.argmax(st[1:, 4]))]
        out = np.zeros_like(m)
        for k in keep:
            if st[k, 4] < 40:
                continue
            cnts, _ = cv2.findContours((lab == k).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
            cv2.drawContours(out, cnts, -1, 1, -1)
        return out.astype(np.float32)

    def prop(self, name, mask, ox, oy, dy=0):
        """A floating piece: off the base, onto its own layer (raised by -dy source px to fill the wall), turning/bobbing about (ox, oy)."""
        a = self.alpha * mask
        self.taken = np.maximum(self.taken, mask)
        self.save(name, self.rgb, a, dy)
        self.origin(name, ox, oy + dy)

    def prop_whole(self, name, pieces, ox, oy, dy=0):
        """A card partly hidden behind the figure: every visible piece comes off the base, and the
        layer is the pieces' convex outline, the hidden part painted in from the card round it."""
        pieces = pieces.astype(np.uint8)
        hull = np.zeros_like(pieces)
        cv2.fillPoly(hull, [cv2.convexHull(cv2.findNonZero(pieces))], 1)
        # painted from the card's own pixels only: round the outline everything else counts as unknown too
        x, y, w, h = cv2.boundingRect(hull)
        x0, y0, x1, y1 = max(0, x - 8), max(0, y - 8), min(self.W, x + w + 8), min(self.H, y + h + 8)
        unknown = (1 - cv2.erode(pieces, np.ones((3, 3), np.uint8)))[y0:y1, x0:x1] * 255
        filled = self.rgb.copy()
        filled[y0:y1, x0:x1] = cv2.inpaint(self.im8[y0:y1, x0:x1], unknown, 5, cv2.INPAINT_TELEA)
        soft = np.clip(cv2.GaussianBlur(hull.astype(np.float32), (0, 0), 0.7) * 1.2, 0, 1) * hull
        self.taken = np.maximum(self.taken, soften(pieces))
        self.save(name, filled, 255 * soft, dy)
        self.origin(name, ox, oy + dy)

    def components(self, thresh=100):
        a = (self.alpha > thresh).astype(np.uint8)
        n, lab, st, cen = cv2.connectedComponentsWithStats(a)
        return lab, st, cen

    def brows_and_head(self, head_w, brows, eyes, hand=None, skin_at=None):
        """brows: [(segments, radius, vmax)]; eyes: [(upper, lower)] lash/lid curves (left to right)."""
        H, W = self.H, self.W
        bm = np.zeros((H, W), np.uint8)
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        for segs, radius, vmax in brows:
            near = np.zeros((H, W), bool)
            for (ax, ay), (bx, by) in zip(segs, segs[1:]):
                t = np.clip(((xx - ax) * (bx - ax) + (yy - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2), 0, 1)
                near |= np.hypot(xx - (ax + t * (bx - ax)), yy - (ay + t * (by - ay))) < radius
            bm |= (near & (self.hsv[..., 2] < vmax) & (self.alpha > 128)).astype(np.uint8)
        bm = cv2.morphologyEx(bm, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
        ba = np.clip(cv2.GaussianBlur(cv2.dilate(bm, np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), 0.8), 0, 1)
        self.save("brows", self.rgb, self.alpha * ba)
        # the head, brows painted out with the skin round them
        head_rgb = cv2.inpaint(self.im8, cv2.dilate(bm, np.ones((7, 7), np.uint8)) * 255, 6, cv2.INPAINT_TELEA).astype(np.float32)
        hw = (head_w if hand is None else head_w * (1 - hand)) * (1 - self.taken)  # the props behind it are layers of their own
        self.save("head", head_rgb, self.alpha * hw)

        # shut eyes: each eye's opening filled with lid skin (sampled just above the lash), a lash line low down
        SS = 4
        lid = np.zeros((H * SS // SS, W, 4), np.float32)
        layer = np.zeros((H * SS, W * SS, 4), np.uint8)
        for upper, lower in eyes:
            ux = np.array([p[0] for p in upper]); uy = np.array([p[1] for p in upper])
            lx = np.array([p[0] for p in lower]); ly = np.array([p[1] for p in lower])
            x0, x1 = int(min(ux.min(), lx.min())), int(max(ux.max(), lx.max())) + 1
            ys0 = int(uy.min())
            sx, sy = skin_at if skin_at else (int(ux.mean()), ys0 - 6)  # skin just above the lash, or where given
            sample = head_rgb[sy - 2 : sy + 3, sx - 3 : sx + 4].reshape(-1, 3)
            skin = np.median(sample, axis=0) * 0.94
            xs = np.linspace(x0, x1, 40)
            top = np.interp(xs, ux, uy) - 1.8
            bot = np.interp(xs, lx, ly) + 0.8
            poly = np.concatenate([np.stack([xs, top], 1), np.stack([xs[::-1], bot[::-1]], 1)])
            cv2.fillPoly(layer, [np.round(poly * SS).astype(np.int32)], (int(skin[0]), int(skin[1]), int(skin[2]), 255), cv2.LINE_AA)
            # the closed lash: a curve 70% of the way down, thicker at the outer end
            line = top + (bot - top) * 0.7
            pts = np.round(np.stack([xs, line], 1) * SS).astype(np.int32)
            for i in range(len(pts) - 1):
                f = i / (len(pts) - 1)
                cv2.line(layer, tuple(pts[i]), tuple(pts[i + 1]), (52, 30, 24, 255), int(SS * (1.1 + 1.2 * f)), cv2.LINE_AA)
        small = cv2.resize(layer, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32)
        self.save("lids", small[..., :3] * 255 / np.maximum(small[..., 3:], 1), small[..., 3] * (self.alpha / 255))

    def finish(self):
        base_a = self.alpha * (1 - self.taken)
        self.save("base", self.rgb, base_a)
        print(f"\n{self.out}  scale {self.s:.4f}  offset ({self.ox:.1f}, {self.oy:.1f})")
        for k, v in self.origins.items():
            print(f"  {k}: {v}")


def ramp(lo, hi, n, axis):
    v = np.clip((np.arange(n, dtype=np.float32) - lo) / max(1, hi - lo), 0, 1)
    return v[None, :] if axis == 1 else v[:, None]


def rays_near(c, lab, st, cen, parents, max_px=2600):
    """Every small piece (a ray) goes with the nearest prop, by its centre."""
    groups = {k: np.zeros((c.H, c.W), np.float32) for k in parents}
    for i in range(1, len(st)):
        if 60 < st[i, 4] < max_px:
            k = min(parents, key=lambda p: np.hypot(cen[i][0] - parents[p][0], cen[i][1] - parents[p][1]))
            groups[k] = np.maximum(groups[k], (lab == i).astype(np.float32))
    return groups


def soften(m):
    """A prop's mask grown 2px so its faint anti-aliased rim (alpha under 100) comes with it."""
    m = cv2.dilate((m > 0).astype(np.uint8), np.ones((5, 5), np.uint8)).astype(np.float32)
    return np.clip(cv2.GaussianBlur(m, (0, 0), 0.6) * 1.15, 0, 1) * (m > 0)


# ======================================================================= 3D rendering
c = Cut("3d-rendering", "3d-rendering-v2", scale=0.576, bottom=1158)
lab, st, cen = c.components()
hairish = (c.hsv[..., 0] < 25) & (c.hsv[..., 1] > 60) & (c.hsv[..., 2] < 190)


def comp_at(x, y):
    return (lab == lab[y, x]).astype(np.float32)


# the creative is fitted to the car's width, leaving tall wall above him: the props float up into it
c.prop("prop-cube", soften(comp_at(680, 120) > 0), 680, 124, dy=-260)
c.prop("prop-renders", soften(comp_at(980, 250) > 0), 982, 250, dy=-190)
c.prop("prop-badge", soften(comp_at(1110, 490) > 0), 1110, 489, dy=-110)
c.prop("prop-room", soften(comp_at(1090, 670) > 0), 1091, 671, dy=-40)
win = c.box(64, 56, 422, 342) & (c.alpha > 100) & ~(c.box(355, 200, 422, 342) & (c.hsv[..., 1] > 40))  # by his hair: only the window's greys
# its lower right corner is behind his hair: off the base go all its pieces, the layer is the whole window
c.prop_whole("prop-window", win & (cv2.dilate(c.solid(win), np.ones((25, 25), np.uint8)) > 0), 243, 200, dy=-200)

# head: fades out at the jaw/neck; the hand under his chin (lit skin) is left out of it
H_, W_ = c.H, c.W
head_w = (1 - ramp(372, 398, H_, 0)) * np.ones((1, W_), np.float32)
head_w *= c.box(360, 176, 660, 402)
head_w *= ramp(362, 380, W_, 1)  # melts into the chair at the back of his hair
skin = (c.hsv[..., 0] < 22) & (c.hsv[..., 1] > 50) & (c.hsv[..., 2] > 165) & (c.alpha > 128)
hand = c.solid(skin & c.box(568, 366, 660, 402))
hand = np.clip(cv2.GaussianBlur(cv2.dilate(hand, np.ones((3, 3), np.uint8)), (0, 0), 1.0) * 1.3, 0, 1)
c.brows_and_head(
    head_w,
    brows=[([(503, 294), (520, 283), (545, 272)], 6.5, 115), ([(561, 277), (568, 271), (575, 268)], 5, 115)],
    eyes=[
        ([(518, 306), (522, 301), (530, 298.5), (538, 299), (542, 302)], [(518, 307), (524, 311), (532, 312.5), (539, 310), (542, 303)]),
    ],
    hand=hand,
    skin_at=(527, 316),  # his glasses' frame is right above the eye: the cheek under it
)
c.origin("head", 548, 392)
c.origin("eye", 530, 305)
c.origin("figure", 560, 1290)
c.origin("screen", 880, 515)
c.finish()

# ======================================================================= content marketing
c = Cut("content-marketing", "content-marketing-v2", scale=0.674, bottom=1160)
lab, st, cen = c.components()
hairish = (c.hsv[..., 0] < 25) & (c.hsv[..., 1] > 50) & (c.hsv[..., 2] < 175)


def comp_at(x, y):
    return (lab == lab[y, x]).astype(np.float32)


blog = c.solid(c.box(136, 132, 332, 358) & (c.alpha > 100) & ~(hairish & c.box(285, 132, 332, 358)))
props = {
    "blog": (blog, (232, 245)),
    "megaphone": (comp_at(780, 180), (778, 185)),
    "reactions": (comp_at(885, 300), (885, 354)),
    "mail": (comp_at(887, 480), (887, 481)),
    "video": (comp_at(170, 440), (170, 443)),
    "growth": (comp_at(145, 610), (145, 612)),
}
groups = rays_near(c, lab, st, cen, {k: v[1] for k, v in props.items()})
for k, (m, (ox, oy)) in props.items():
    c.prop(f"prop-{k}", soften(m > 0), ox, oy)
    if groups[k].any():
        c.prop(f"rays-{k}", soften(groups[k] > 0), ox, oy)

H_, W_ = c.H, c.W
head_w = (1 - ramp(266, 290, H_, 0)) * np.ones((1, W_), np.float32)
head_w *= c.box(420, 56, 650, 296)
head_w *= ramp(445, 485, W_, 1)  # melts into her hair falling down her back
c.brows_and_head(
    head_w,
    brows=[([(521, 199), (530, 187), (542, 180), (559, 178)], 4.6, 120), ([(579, 182), (584, 177), (591, 174)], 4, 120)],
    eyes=[
        ([(526, 209), (531, 205), (540, 201), (549, 199.5), (556, 200), (559, 199)], [(527, 211), (535, 214), (545, 215), (553, 212.5), (558, 205)]),
        ([(576, 198), (580, 194), (586, 192), (591, 193.5)], [(577, 200), (583, 202.5), (589, 200.5), (591, 196)]),
    ],
)
c.origin("head", 577, 288)
c.origin("figure", 520, 1480)
c.origin("laptop", 640, 640)
c.finish()

# ======================================================================= creative agency
c = Cut("creative-agency", "creative-agency-v2", scale=0.542, bottom=1162)
lab, st, cen = c.components()


def comp_at(x, y):
    return (lab == lab[y, x]).astype(np.float32)


hue, sat, val = c.hsv[..., 0], c.hsv[..., 1], c.hsv[..., 2]
leaf = (hue > 22) & (hue < 55) & (sat > 55)
cloth = ((hue > 95) & (hue < 135) & (sat > 45)) | (val < 80) | ((hue < 22) & (sat > 80))  # blazer, watch, wrist
blazer = ((hue > 95) & (hue < 135) & (sat > 45)) | (val < 70)
pen_card = c.box(38, 240, 362, 578) & (c.alpha > 100)
pen_card &= ~(c.box(38, 470, 130, 578) & leaf)  # the plant's leaves at its foot
pen_card &= ~(c.box(318, 470, 362, 578) & blazer)  # his blazer at its right
browser = c.box(798, 172, 1238, 532) & (c.alpha > 100)
browser &= ~(c.box(790, 430, 868, 532) & cloth)  # his sleeve and watch at its foot
props = {
    "bulb": (comp_at(360, 170), (362, 175)),
    "pen": (c.solid(pen_card), (200, 400)),
    "browser": (c.solid(browser), (1018, 350)),
    "ai": (comp_at(1010, 585), (1012, 585)),
    "ps": (comp_at(1134, 628), (1134, 628)),
    "play": (comp_at(1060, 730), (1061, 732)),
}
# fitted to the car's width he leaves tall wall above him: the props float up into it
RAISE = {"bulb": -330, "pen": -230, "browser": -250, "ai": -150, "ps": -150, "play": -120}
groups = rays_near(c, lab, st, cen, {k: v[1] for k, v in props.items()})
for k, (m, (ox, oy)) in props.items():
    c.prop(f"prop-{k}", soften(m > 0), ox, oy, RAISE[k])
    if groups[k].any():
        c.prop(f"rays-{k}", soften(groups[k] > 0), ox, oy, RAISE[k])

H_, W_ = c.H, c.W
# the pencil at his lips and the hand holding it, drawn over the head
navy = (c.hsv[..., 0] > 95) & (c.hsv[..., 0] < 135) & (c.hsv[..., 1] > 50)
tip = (c.hsv[..., 0] > 12) & (c.hsv[..., 0] < 35) & (c.hsv[..., 1] > 110) & (c.hsv[..., 2] > 140)
skin = (c.hsv[..., 0] < 22) & (c.hsv[..., 1] > 45) & (c.hsv[..., 2] > 150)
pencil = ((navy | tip) & c.box(662, 306, 770, 405)) | (skin & c.box(688, 352, 775, 432))
pencil &= c.alpha > 100
hand = c.solid(pencil, keep_all=True)
ys = np.arange(H_, dtype=np.float32)[:, None]
hand_a = np.clip(cv2.GaussianBlur(hand, (0, 0), 0.7) * 1.2, 0, 1) * (1 - ramp(418, 432, H_, 0))
c.save("hand", c.rgb, c.alpha * hand_a)
c.origin("hand", 735, 425)

head_w = (1 - ramp(352, 384, H_, 0)) * np.ones((1, W_), np.float32)
head_w *= c.box(450, 140, 700, 392)
head_w *= ramp(452, 482, W_, 1)
c.brows_and_head(
    head_w,
    brows=[([(572, 270), (580, 256), (592, 247), (617, 241)], 5.6, 110), ([(635, 242), (642, 237), (652, 234)], 4.6, 110)],
    eyes=[
        ([(586, 275), (590, 269.5), (598, 264.5), (606, 263.5), (613, 266), (615, 270)], [(587, 277), (595, 279.5), (604, 278.5), (612, 274.5), (615, 271)]),
        ([(636, 258), (640, 253.5), (647, 251.5), (653, 252.5)], [(637, 260), (644, 263), (651, 261), (653, 255)]),
    ],
    hand=np.clip(cv2.dilate(hand, np.ones((3, 3), np.uint8)), 0, 1),
)
c.origin("head", 610, 380)
c.origin("figure", 640, 1260)
c.finish()
