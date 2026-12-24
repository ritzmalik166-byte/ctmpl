"""
The radio spots' covers on /portfolio (public/portfolio/radio/radio-N.jpg, 4:5).

Each spot is a YouTube video whose 16:9 thumbnail has the boombox man on the
right and the client's logo at the lower left. This stacks the two into one 4:5
print with the spot's length on the join. The Fairfox EON spots share a
thumbnail, so each is cropped its own way.

  python scripts/portfolio/radio.py
"""

import io
import urllib.request
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parents[2] / "public" / "portfolio" / "radio"
W, H = 680, 850
LOGO_H = 377
MAN_H = H - LOGO_H

# crops in the 1280 x 720 thumbnail: (left, top, width); the height follows
WIDE, CLOSE = (610, 20, 510), (700, 95, 330)
LOGO = (130, 397, 460)
LOGO_TOP = (130, 412, 460)  # on top, clear of the badge below it
LOGO_TALL = (75, 394, 570)  # Bhumika's reaches lower

# number: (YouTube id, badge, the man's crop, logo on top?)
SPOTS = {
    1: ("F1t40ODePsw", "0:33", WIDE, False),
    2: ("-cfDmTtNJPk", "0:26", WIDE, False),
    3: ("47oa4MSWBwM", "0:20", WIDE, False),
    4: ("0FEuXXKMwJw", "Spot 1 · 0:16", WIDE, False),
    5: ("h12kFDvzZQA", "Spot 2 · 0:11", CLOSE, True),
    6: ("btUTjBv-FvM", "Spot 3 · 0:10", CLOSE, False),
    7: ("qD6-iVQxZrA", "Spot 4 · 0:10", WIDE, True),
}


def crop(im, box, h):
    x, y, w = box
    return im.crop((x, y, x + w, y + round(w * h / W))).resize((W, h), Image.LANCZOS)


OUT.mkdir(parents=True, exist_ok=True)
font = ImageFont.truetype("arialbd.ttf", 30)
for n, (vid, badge, man, flipped) in SPOTS.items():
    with urllib.request.urlopen(f"https://i.ytimg.com/vi/{vid}/maxresdefault.jpg", timeout=30) as r:
        thumb = Image.open(io.BytesIO(r.read())).convert("RGB")
    card = Image.new("RGB", (W, H))
    card.paste(crop(thumb, man, MAN_H), (0, LOGO_H if flipped else 0))
    logo = LOGO_TALL if n == 1 else LOGO_TOP if flipped else LOGO
    card.paste(crop(thumb, logo, LOGO_H), (0, 0 if flipped else MAN_H))
    join = LOGO_H if flipped else MAN_H
    d = ImageDraw.Draw(card)
    d.rectangle((0, join - 3, W, join + 2), fill="white")
    half = d.textlength(badge, font=font) / 2 + 26
    d.rounded_rectangle((W / 2 - half, join - 28, W / 2 + half, join + 28), 28, fill="white")
    d.text((W / 2, join), badge, font=font, fill="#2a231d", anchor="mm")
    card.save(OUT / f"radio-{n}.jpg", quality=86, optimize=True)
    print(n, vid, badge)
