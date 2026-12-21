"""
Cuts each award photo (public/images/website/home/awards/award{n}.avif) down to
the award itself for the portfolio hero's cabinet, in
public/images/website/portfolio/cabinet/awards/a{n}.webp (2x the size it is
shown at). Frames and boards are cropped square to their edges; trophies and
plaques are lifted off their backgrounds with GrabCut.
Run: python scripts/portfolio/awards.py
"""

import os
import cv2
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
SRC = os.path.join(ROOT, "public/images/website/home/awards")
OUT = os.path.join(ROOT, "public/images/website/portfolio/cabinet/awards")
os.makedirs(OUT, exist_ok=True)

# (kind, box in the 384-wide photo)
CUTS = {
    1: ("crop", (108, 22, 284, 232)),
    2: ("lift", (150, 18, 236, 274)),
    3: ("crop", (76, 36, 298, 194)),
    4: ("lift", (108, 58, 312, 446)),
    5: ("crop", (84, 44, 282, 209)),
    6: ("lift", (102, 60, 276, 196)),
    7: ("photo", (10, 96, 374, 456)),
    8: ("lift", (148, 18, 234, 288)),
    9: ("crop", (74, 22, 306, 210)),
    10: ("crop", (63, 38, 307, 332)),
    11: ("lift", (80, 40, 350, 482)),
}
# awards whose holes stay open (you see through the "A" of the AdAura trophy)
OPEN = {4}
MAX_H = 220  # px tall, at most (2x the cabinet's biggest)

for n, (kind, (x0, y0, x1, y1)) in CUTS.items():
    im = np.array(Image.open(os.path.join(SRC, f"award{n}.avif")).convert("RGB"))
    H, W = im.shape[:2]
    a = np.zeros((H, W), np.uint8)
    if kind in ("crop", "photo"):
        a[y0:y1, x0:x1] = 255
    else:
        mask = np.full((H, W), cv2.GC_BGD, np.uint8)
        mask[y0:y1, x0:x1] = cv2.GC_PR_FGD
        cx0, cy0 = x0 + (x1 - x0) * 0.3, y0 + (y1 - y0) * 0.25
        cx1, cy1 = x0 + (x1 - x0) * 0.7, y0 + (y1 - y0) * 0.8
        mask[int(cy0) : int(cy1), int(cx0) : int(cx1)] = cv2.GC_FGD
        b, f = np.zeros((1, 65)), np.zeros((1, 65))
        cv2.grabCut(im, mask, None, b, f, 6, cv2.GC_INIT_WITH_MASK)
        m = ((mask == 1) | (mask == 3)).astype(np.uint8)
        # the biggest piece, holes filled
        nl, lab, st, _ = cv2.connectedComponentsWithStats(m)
        if nl > 1:
            m = (lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
        if n not in OPEN:
            cnts, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
            m = np.zeros_like(m)
            cv2.drawContours(m, cnts, -1, 1, -1)
        m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
        a = (cv2.GaussianBlur(m.astype(np.float32), (0, 0), 0.7) * 255).astype(np.uint8)
    ys, xs = np.nonzero(a > 8)
    bx0, by0, bx1, by1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    rgba = np.dstack([im, a])[by0:by1, bx0:bx1]
    piece = Image.fromarray(rgba, "RGBA")
    if piece.height > MAX_H:
        piece = piece.resize((round(piece.width * MAX_H / piece.height), MAX_H), Image.LANCZOS)
    piece.save(os.path.join(OUT, f"a{n}.webp"), quality=90, method=6)
    print(n, kind, piece.size)
