"""Cut lip-sync mouth shapes (visemes) for the radio hero podcast hosts.

Every shape is warped from the creative's own painted mouth, so colours,
light and line work match the face exactly. Per column the gap between the
upper lip and the lower lip (teeth + dark line) is measured; then:
  - opening: upper teeth stay with the skull, the upper lip lifts a hair,
    the lower lip and chin drop (stretching back to zero by the chin) and
    the new gap is painted as mouth interior (dark, warm tongue at the bottom);
  - closing: the lower lip rises over the teeth until it meets the upper lip;
  - "oo": the opening plus the lips drawn in toward the centre.
usage: python visemes.py <creative.png> <live dir> <preview dir>
"""
import sys
import numpy as np
from PIL import Image

SRC, LIVE, PREV = sys.argv[1:4]
src = np.asarray(Image.open(SRC).convert("RGBA")).astype(np.float64)

PEOPLE = {
    # box: patch (x0, y0, x1, y1); win: rows searched for the lips; corners; chin: rows the drop fades over;
    # layer: the layer under the patch (its alpha clips the patch)
    "m": dict(box=(452, 240, 552, 306), win=(248, 290), xl=470, xr=535, chin=30, lift=12,
              layer=("head-m.webp", 257, 10), inner=(48, 18, 16), tongue=(150, 62, 58)),
    "w": dict(box=(1120, 264, 1212, 326), win=(272, 315), xl=1124, xr=1190, chin=26, lift=12,
              layer=("base.webp", 3, 71), inner=(70, 20, 22), tongue=(176, 78, 76)),
}

# viseme: (open px at the middle, close 0..1, squeeze 0..1)
SHAPES = {
    "rest": (0, 0, 0),
    "closed": (0, 1.0, 0),  # m b p
    "ee": (0, 0.45, 0),  # e i s t: teeth part covered
    "small": (3.5, 0, 0),
    "mid": (6.5, 0, 0),
    "wide": (10, 0, 0),
    "oo": (6, 0, 0.16),  # o u w
}


def kind(p):
    r, g, b = p[:3]
    if min(r, g, b) > 165 and max(r, g, b) - min(r, g, b) < 45:
        return "T"
    if (r * 3 + g * 6 + b) / 10 < 75:
        return "#"
    if r - b > 90 and g < 150:
        return "p"
    return "."


def measure(cfg):
    """U(x): first row of the gap under the upper lip, B(x): first row of the lower lip."""
    y0, y1 = cfg["win"]
    U, B = {}, {}
    for x in range(cfg["xl"], cfg["xr"] + 1):
        s = "".join(kind(src[y, x]) for y in range(y0, y1))
        # the gap: the first teeth / dark line with the upper lip just above it and the lower lip below
        for t in range(5, len(s)):
            if s[t] not in "T#" or "p" not in s[t - 5:t]:
                continue
            nxt = s.find("p", t)
            if nxt < 0 or nxt - t > 12:
                continue
            i = s.rfind("p", 0, t) + 1
            U[x], B[x] = y0 + i, y0 + nxt
            break
    xs = np.arange(cfg["xl"], cfg["xr"] + 1)
    known = np.array(sorted(U))
    ku = np.array([U[k] for k in known], float)
    kb = np.array([B[k] for k in known], float)
    # smooth lip curves: a low-order fit, refit once without outliers
    def fit(v):
        c = np.polyfit(known, v, 4)
        r = np.abs(np.polyval(c, known) - v)
        ok = r < max(1.5, 2.5 * np.median(r))
        return np.polyval(np.polyfit(known[ok], v[ok], 4), xs)
    u, b = fit(ku), fit(kb)
    t = (xs - xs[0]) / (xs[-1] - xs[0])
    taper = np.clip(np.sin(np.pi * t) * 4, 0, 1)  # the lips meet at the corners
    b = u + np.maximum(b - u, 0) * taper
    return xs, u, b


def sample(img, xs, ys):
    """Bilinear sample img at float coords (arrays)."""
    x0 = np.floor(xs).astype(int)
    y0 = np.floor(ys).astype(int)
    fx, fy = (xs - x0)[..., None], (ys - y0)[..., None]
    p = lambda yy, xx: img[np.clip(yy, 0, img.shape[0] - 1), np.clip(xx, 0, img.shape[1] - 1)]
    return (p(y0, x0) * (1 - fx) + p(y0, x0 + 1) * fx) * (1 - fy) + (p(y0 + 1, x0) * (1 - fx) + p(y0 + 1, x0 + 1) * fx) * fy


def render(cfg, curves, shape, ss=4):
    bx0, by0, bx1, by1 = cfg["box"]
    W, H = bx1 - bx0, by1 - by0
    xs, U, B = curves
    j, k, sq = shape
    width = cfg["xr"] - cfg["xl"]
    out = np.zeros((H, W, 4))
    inner, tongue = np.array(cfg["inner"] + (255,), float), np.array(cfg["tongue"] + (255,), float)
    for cx in range(W):
        x = bx0 + cx
        if x < cfg["xl"] or x > cfg["xr"]:
            out[:, cx] = src[by0:by1, x]
            continue
        i = x - cfg["xl"]
        u, b = U[i], B[i]
        t = (x - cfg["xl"]) / width
        c = np.sin(np.pi * t) ** 0.7
        gap = b - u
        s = j * c if j else -k * gap * 0.65  # how far the lower lip moves (down +)
        lift = 0.18 * s if s > 0 else -k * gap * 0.35  # the upper lip rises when the jaw drops, comes down to close
        top = u - cfg["lift"]  # the lift fades in from here
        chin = b + cfg["chin"]
        acc = np.zeros((H, 4))
        for sub in range(ss):
            yo = by0 + np.arange(H) + (sub + 0.5) / ss
            col = np.zeros((H, 4))
            for r, y in enumerate(yo):
                if y < top or y >= chin + 0.0:
                    sy, fill = y, None
                elif y < u - lift:  # above the gap: squeezed up by the lift
                    sy, fill = top + (y - top) * (u - top) / (u - top - lift), None
                elif y < b + s:  # the gap
                    h = y - (u - lift)
                    if s >= 0:
                        if h < gap:  # the upper teeth, as painted
                            sy, fill = u + h, None
                        else:  # new interior
                            f = (h - gap) / max(s, 1e-6)
                            fill = inner * (1 - f**2) + tongue * f**2
                            sy = None
                    else:  # closing: the top of the teeth, then the painted dark line
                        keep = gap + s + lift
                        dl = min(2.0, keep)
                        sy = u + h if h < keep - dl else b - (keep - h)
                        fill = None
                else:  # lower lip and chin, stretched back to zero shift at the chin
                    sy, fill = b + (y - b - s) * (chin - b) / (chin - b - s), None
                col[r] = fill if fill is not None else sample(src, np.array([x + 0.5 - 0.5]), np.array([sy - 0.5]))[0]
            acc += col
        out[:, cx] = acc / ss
    if sq:
        # draw the lips in toward the middle (o, u, w)
        mx = (cfg["xl"] + cfg["xr"]) / 2 - bx0
        my = float(np.mean(B)) - by0
        rx, ry = width * 0.75, 22
        gy, gx = np.mgrid[0:H, 0:W].astype(float)
        w = np.clip(1 - ((gx - mx) / rx) ** 2 - ((gy - my) / ry) ** 2, 0, 1) ** 1.5
        out = sample(out, mx + (gx - mx) * (1 + sq * w), gy)
    # clip to the layer under it, and feather the box edge
    name, lx, ly = cfg["layer"]
    layer = np.asarray(Image.open(f"{LIVE}/{name}").convert("RGBA")).astype(float)
    la = layer[by0 - ly:by1 - ly, bx0 - lx:bx1 - lx, 3]
    gy, gx = np.mgrid[0:H, 0:W]
    edge = np.minimum.reduce([gx + 1, W - gx, gy + 1, H - gy]).astype(float)
    out[..., 3] = np.minimum(out[..., 3], la) * np.clip(edge / 4, 0, 1)
    return Image.fromarray(np.clip(out, 0, 255).round().astype(np.uint8), "RGBA")


for who, cfg in PEOPLE.items():
    curves = measure(cfg)
    xs, U, B = curves
    print(who, "gap rows", [(int(x), round(u, 1), round(b, 1)) for x, u, b in zip(xs[::8], U[::8], B[::8])])
    strip = []
    for name, shape in SHAPES.items():
        img = render(cfg, curves, shape)
        img.save(f"{LIVE}/mouth-{who}-{name}.webp", quality=92, method=6)
        bg = Image.new("RGBA", img.size, (255, 255, 255, 255))
        bg.alpha_composite(img)
        strip.append(bg.resize((img.width * 4, img.height * 4), Image.LANCZOS))
    sheet = Image.new("RGB", (strip[0].width * len(strip), strip[0].height), "white")
    for i, s in enumerate(strip):
        sheet.paste(s, (i * s.width, 0))
    sheet.save(f"{PREV}/visemes-{who}.png")
    print(who, cfg["box"])
