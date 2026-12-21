"""Crop each website's page out of its full-page picture (public/portfolio/web-design/site-N-full.jpg,
the page centred on a plain margin) for the archive's scroll-on-hover:
public/images/website/portfolio/pages/site-N.webp. Prints each page's size for work.constants.ts."""
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "public/portfolio/web-design"
OUT = ROOT / "public/images/website/portfolio/pages"
OUT.mkdir(parents=True, exist_ok=True)

for i in range(1, 7):
    im = Image.open(SRC / f"site-{i}-full.jpg").convert("RGB")
    a = np.asarray(im).astype(int)
    edge = a[:, :6].reshape(-1, 3).mean(0)
    # columns where the page differs from the margin's colour
    diff = np.abs(a - edge).sum(2)
    cols = np.nonzero((diff > 30).mean(0) > 0.02)[0]
    rows = np.nonzero((diff > 30).mean(1) > 0.02)[0]
    box = (int(cols.min()), int(rows.min()), int(cols.max()) + 1, int(rows.max()) + 1)
    page = im.crop(box)
    page.save(OUT / f"site-{i}.webp", quality=90, method=6)
    print(i, box, page.size)
