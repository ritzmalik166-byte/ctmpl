"""
Cut the Kind Words robot ("Cardboard robot with a compact fist.png") into the
puppet layers KindWords.Robot.tsx animates, in public/images/website/home/kind-words/robot-fist/:

  body.webp                the torso, neck (carried up under the head) and the fist across its chest;
                           the upper arm's elbow end, hidden under the forearm, filled in
  arm.webp                 the raised forearm and the hand cupped behind its ear (turns about the elbow); the
                           cupped hand stays open (nothing filled in where the ear tab hid it)
  head.webp                the round head with both ear tabs, the eyes taken out (filled with cardboard)
  eye-left/right.webp      the eyes as drawn: looking left, at Arjun
  eye-*-forward.webp       the eyes with their pupils in the middle: looking straight ahead

Usage:  python -P scripts/kind-words/robot.py
Prints the transform origins (as % of the artwork) for the component.
"""

from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
DIR = ROOT / "public/images/website/home/kind-words"
SRC = DIR / "Cardboard robot with a compact fist.png"
OUT = DIR / "robot-fist"

# the part of the art used (the room's desk hides it from about y 1170 down)
CROP = (0, 60, 900, 1300)

# measured on the art (px of the 1038 x 1515 original)
HEAD = (468, 315, 247)  # the round head: centre and radius
NECK_TOP = (534, 560)  # the head turns here
EYES = {"left": (370, 352, 34), "right": (557, 303, 32)}  # centre, radius of the eyeball (inside its socket rim)
ELBOW = (92, 856)  # the forearm turns here
# the ear tab on the head's left, in front of the fingers
EAR_TAB = [(170, 333), (229, 327), (270, 447), (262, 455), (199, 461)]
# the forearm, from the wrist cuff down to the elbow (it lies over the upper arm's end)
FOREARM = [(26, 852), (40, 780), (78, 570), (96, 562), (206, 588), (214, 606), (199, 650), (169, 756), (131, 826), (90, 896), (58, 890)]
# the upper arm's end under the forearm, filled in on the body (its top edge carried on to the elbow)
UPPER_END = [(165, 757), (120, 790), (80, 850), (70, 885), (92, 906), (175, 880), (200, 800)]
UPPER_EDGE = [(165, 757), (120, 790), (80, 850)]
# the thumb, over the head's edge (it goes with the hand; the head's rim is drawn on behind it)
THUMB = [(205, 458), (233, 445), (260, 445), (280, 457), (287, 474), (264, 502), (214, 497)]
RIM = (110, 70, 38, 255)  # the cardboard's dark cut edge


def poly(points, size):
    m = Image.new("L", size, 0)
    ImageDraw.Draw(m).polygon(points, fill=255)
    return np.array(m) > 0


def disc(cx, cy, r, size):
    yy, xx = np.mgrid[: size[1], : size[0]]
    return (xx - cx) ** 2 + (yy - cy) ** 2 <= r * r


def inpaint(rgb, mask, radius=9):
    return cv2.inpaint(rgb, mask.astype(np.uint8) * 255, radius, cv2.INPAINT_TELEA)


def save(rgba, name):
    im = Image.fromarray(rgba, "RGBA").crop(CROP)
    im.save(OUT / f"{name}.webp", "WEBP", quality=90, method=6)


def main():
    OUT.mkdir(exist_ok=True)
    art = np.array(Image.open(SRC).convert("RGBA"))
    h, w = art.shape[:2]
    size = (w, h)
    rgb = np.ascontiguousarray(art[..., :3])
    alpha = art[..., 3]
    solid = alpha > 8
    yy, xx = np.mgrid[:h, :w]

    # ---- the head: the disc, both ear tabs (the right one: everything up there outside the disc)
    head_disc = disc(*HEAD, size)
    right_tab = solid & (xx > 600) & (yy < 345) & ~head_disc
    thumb = poly(THUMB, size)
    head_mask = (head_disc | poly(EAR_TAB, size) | right_tab) & solid & (yy < NECK_TOP[1] + 4) & ~thumb

    # ---- the hand and forearm: what's left up there, left of the head, and the forearm
    arm_mask = solid & ~head_mask & (((xx < 300) & (yy < 600)) | poly(FOREARM, size))

    # ---- the head layer: the disc made whole where the thumb lay over its edge, the eyes taken out
    head = art.copy()
    head[..., 3] = np.where(head_mask, alpha, 0)
    edge_fill = head_disc & thumb  # (the notch the thumb left)
    head[..., :3] = inpaint(rgb, edge_fill, 11)
    head[..., 3] = np.where(edge_fill, 255, head[..., 3])
    im = Image.fromarray(head, "RGBA")
    d = ImageDraw.Draw(im)
    cx, cy, rr = HEAD
    d.arc((cx - rr + 3, cy - rr + 3, cx + rr - 3, cy + rr - 3), 128, 160, fill=RIM, width=7)  # its rim, behind the thumb
    # the eyes taken out: shut lids of cardboard (the colour round them), the line where they meet
    for ex, ey, er in EYES.values():
        ring = disc(ex, ey, er + 14, size) & ~disc(ex, ey, er + 6, size) & head_mask
        lid = tuple(int(v) for v in np.median(rgb[ring], axis=0)) + (255,)
        d.ellipse((ex - er - 1, ey - er - 1, ex + er + 1, ey + er + 1), fill=lid)
        d.ellipse((ex - er - 1, ey - er - 1, ex + er + 1, ey + er + 1), outline=(150, 100, 58, 255), width=3)
        d.arc((ex - er * 0.75, ey - er * 0.55, ex + er * 0.75, ey + er * 0.25), 20, 160, fill=RIM, width=4)
    head = np.array(im)
    save(head, "head")

    # ---- the eyes as drawn, and with their pupils in the middle
    for side, (cx, cy, r) in EYES.items():
        m = disc(cx, cy, r, size)
        eye = art.copy()
        eye[..., 3] = np.where(m, alpha, 0)
        save(eye, f"eye-{side}")
        # the pupil's offset from the eye's centre: the dark pixels' centroid
        luma = rgb.mean(axis=2)
        dark = m & (luma < 70)
        dx = int(round(cx - xx[dark].mean()))
        box = (cx - r - 2, cy - r - 2, cx + r + 3, cy + r + 3)
        patch = Image.fromarray(art).crop(box)
        moved = Image.new("RGBA", patch.size)
        # the white of the eye under it (the eye mirrored, its white side over the pupil's)
        moved.paste(patch.transpose(Image.FLIP_LEFT_RIGHT), (0, 0))
        mirrored = np.array(moved)
        shifted = np.zeros_like(mirrored)
        shifted[:, dx:] = np.array(patch)[:, : patch.size[0] - dx]
        out = np.where(shifted[..., 3:4] > 0, shifted, mirrored)
        fwd = np.zeros_like(art)
        fwd[box[1] : box[3], box[0] : box[2]] = out
        fwd[..., 3] = np.where(m, np.minimum(fwd[..., 3], alpha), 0)
        save(fwd, f"eye-{side}-forward")
        print(f"eye {side}: pupil moved {dx}px to the centre")

    # ---- the arm
    arm = art.copy()
    arm[..., 3] = np.where(arm_mask, alpha, 0)
    save(arm, "arm")

    # ---- the body: everything else, the neck carried up under the head, the upper arm's end filled in
    body = art.copy()
    # (nothing of the head's soft edge: everything up there is the head's or the arm's)
    body[..., 3] = np.where(solid & ~head_mask & ~arm_mask & (yy >= 575) & ~((xx < 300) & (yy < 600)), alpha, 0)
    # the neck: carried up inside the head, mirrored from the visible neck below it
    nx0, nx1 = 452, 614
    ny = 575
    for y in range(ny - 1, ny - 125, -1):
        src = ny + (ny - 1 - y)
        body[y, nx0:nx1] = body[src, nx0:nx1]
        body[y, nx0:nx1, 3] = np.where(art[ny + 4, nx0:nx1, 3] > 8, 255, 0)
    # the upper arm's end
    end = poly(UPPER_END, size) & ~(body[..., 3] > 200)
    body[..., :3] = np.where(end[..., None], inpaint(np.ascontiguousarray(body[..., :3]), end, 9), body[..., :3])
    body[..., 3] = np.where(end, 255, body[..., 3])
    im = Image.fromarray(body, "RGBA")
    ImageDraw.Draw(im).line(UPPER_EDGE, fill=(110, 70, 38, 255), width=6, joint="curve")
    body = np.array(im)
    save(body, "body")

    # ---- transform origins, as % of the cropped artwork
    cw, ch = CROP[2] - CROP[0], CROP[3] - CROP[1]
    pct = lambda x, y: f"{(x - CROP[0]) / cw * 100:.2f}% {(y - CROP[1]) / ch * 100:.2f}%"
    print("artwork", cw, "x", ch)
    print("head", pct(*NECK_TOP))
    print("arm", pct(*ELBOW))
    for side, (cx, cy, _) in EYES.items():
        print("eye", side, pct(cx, cy))


if __name__ == "__main__":
    main()
