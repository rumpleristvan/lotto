"""Generate PWA icons: two lottery balls (main number red, extra number gold) on deep blue."""
import os
from PIL import Image, ImageDraw, ImageFont

OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'icons')
NAVY, RED, GOLD, WHITE = (29, 42, 91), (215, 38, 61), (242, 183, 5), (255, 255, 255)


def font(sz):
    for p in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf']:
        if os.path.exists(p):
            return ImageFont.truetype(p, sz)
    return ImageFont.load_default()


def icon(size, maskable=False):
    S = size * 4
    im = Image.new('RGB', (S, S), NAVY)
    d = ImageDraw.Draw(im)
    sc = 0.78 if maskable else 1.0

    def ball(cx, cy, r, fill, num):
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=fill)
        rr = r * 0.62
        d.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=WHITE)
        f = font(int(rr * 1.05))
        w = d.textlength(num, font=f)
        d.text((cx - w / 2, cy - rr * 0.62), num, fill=NAVY, font=f)

    c = S / 2
    ball(c - S * 0.15 * sc, c - S * 0.05 * sc, S * 0.28 * sc, RED, '7')
    ball(c + S * 0.22 * sc, c + S * 0.2 * sc, S * 0.17 * sc, GOLD, '2')
    return im.resize((size, size), Image.LANCZOS)


os.makedirs(OUT, exist_ok=True)
for s in (192, 512):
    icon(s).save(os.path.join(OUT, f'icon-{s}.png'))
    icon(s, True).save(os.path.join(OUT, f'icon-maskable-{s}.png'))
icon(180).save(os.path.join(OUT, 'apple-touch-icon.png'))
icon(64).save(os.path.join(OUT, 'favicon.png'))
print('icons written')
