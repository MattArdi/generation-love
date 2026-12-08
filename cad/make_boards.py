"""Compose concept boards from rendered views (renders/<concept>_{hero,side,detail}.png)."""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

SRC = Path(sys.argv[1])
DST = Path(sys.argv[2])
F = "/usr/share/fonts/opentype/inter/"
CONCEPTS = [
    ("1_cyberpunk", "01  RONIN-9", "CYBERPUNK", "#ff2bd6", "#0c0a12",
     "Faceted gunmetal crown with heat-sink fins, armour brow and side data jacks. Chevron plates with lit ridges, claws that grip the neck, exposed cables into a vented power cell at T2."),
    ("2_solarpunk", "02  ROOTLINE", "SOLARPUNK", "#8fd16a", "#0d130e",
     "Ceramic seed pod crowned with photovoltaic leaves. A verdigris vine with amber bioluminescent nodes per vertebra; fern-curled root tendrils wrap the neck and spread from a root bulb."),
    ("3_minimal", "03  AXIS", "CLEAN / MINIMAL", "#7cc4ff", "#181b1f",
     "One pebble on the occiput with a single status light and a hairline parting line. A slim band with eight flush lozenge pods, one hairline collar with contact pads, a capsule terminal."),
    ("4_artdeco", "04  AURELIAN", "ART DECO / RETRO-FUTURIST", "#d8ad4f", "#110e0a",
     "Stepped sunburst fan with fluted rays, a caged amber valve and an enamel keystone. Ziggurat plates in enamel, brass and jade; triple brass speed lines; an inverted sunburst at the base."),
    ("5_brutalist", "05  BASTION-05", "BRUTALIST, DETAILED", "#e0281c", "#151517",
     "Graphite sensor head on a brake-folded, hole-punched blackened-steel shield. Six deep vertebra modules pinned together by roller-chain plates, with coil springs, oxblood reservoirs and red markers; jointed black legs; a steel saddle carries the battery."),
]


def font(name, size):
    return ImageFont.truetype(F + name, size)


def wrap(draw, text, fnt, width):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if draw.textlength(t, font=fnt) <= width:
            cur = t
        else:
            lines.append(cur)
            cur = w
    lines.append(cur)
    return lines


boards = []
for key, title, style, accent, bg, blurb in CONCEPTS:
    panels = [Image.open(SRC / f"{key}_{v}.png").convert("RGB") for v in ("hero", "side", "detail")]
    pw, ph = panels[0].size
    pad, head = 40, 260
    W, H = pw * 3 + pad * 4, ph + head + pad * 2
    im = Image.new("RGB", (W, H), bg)
    d = ImageDraw.Draw(im)
    d.text((pad, pad), style, font=font("Inter-SemiBold.otf", 34), fill=accent)
    d.text((pad, pad + 46), title, font=font("InterDisplay-Bold.otf", 92), fill="#f2f2f2")
    fb = font("Inter-Regular.otf", 30)
    x0 = pad + 1350
    for i, line in enumerate(wrap(d, blurb, fb, W - x0 - pad)):
        d.text((x0, pad + 30 + i * 42), line, font=fb, fill="#b9bcc2")
    labels = ["ON BODY  /  3/4 REAR", "ON BODY  /  LEFT SIDE", "DEVICE ONLY  /  CRANIAL MODULE"]
    fl = font("Inter-Medium.otf", 24)
    for i, p in enumerate(panels):
        x = pad + i * (pw + pad)
        im.paste(p, (x, head + pad))
        d.text((x + 24, head + pad + 20), labels[i], font=fl, fill="#d0d2d6")
    im.save(DST / f"board_{key}.png", optimize=True)
    boards.append(im)

# overview: the four hero shots side by side
heroes = [Image.open(SRC / f"{k[0]}_hero.png").convert("RGB") for k in CONCEPTS]
hw, hh = heroes[0].size
ov = Image.new("RGB", (hw * len(heroes), hh + 140), "#0b0b0d")
d = ImageDraw.Draw(ov)
for i, (h, c) in enumerate(zip(heroes, CONCEPTS)):
    ov.paste(h, (i * hw, 140))
    d.text((i * hw + 36, 24), c[2], font=font("Inter-SemiBold.otf", 28), fill=c[3])
    d.text((i * hw + 36, 60), c[1][4:], font=font("InterDisplay-Bold.otf", 56), fill="#f2f2f2")
ov.save(DST / "overview.png", optimize=True)
print("boards written")
