#!/usr/bin/env python3
"""Génère toutes les icônes du PWA depuis une image (logo carré, idéalement 1024 px).
Usage :
  python3 tools/make_icons.py mon_logo.png
  python3 tools/make_icons.py planche_3x3.png --panel 5     # découpe la case n°5 (1..9, lecture gauche→droite, haut→bas)
  python3 tools/make_icons.py planche.png --bbox 868,836,1207,1165    # découpe un rectangle précis (x0,y0,x1,y1)
Option --bg "#rrggbb" : couleur de fond pour l'icône « maskable » et l'icône iOS (qui n'acceptent pas la transparence).
Par défaut (--bg auto) la couleur est lue sur le bord de l'icône."""
import argparse, os
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('--panel', type=int); ap.add_argument('--bg', default='auto'); ap.add_argument('--bbox')
a = ap.parse_args()
im = Image.open(a.src).convert('RGBA')
if a.bbox:
    im = im.crop(tuple(int(v) for v in a.bbox.split(',')))
elif a.panel:
    n = a.panel - 1; w, h = im.size; cw, ch = w // 3, h // 3
    im = im.crop(((n % 3) * cw, (n // 3) * ch, (n % 3 + 1) * cw, (n // 3 + 1) * ch))
if a.bg == 'auto':  # couleur du fond : pixel opaque proche du bord gauche, à mi-hauteur
    a.bg = '#%02x%02x%02x' % im.getpixel((int(im.width * 0.03), im.height // 2))[:3]
s = min(im.size); l, t = (im.width - s) // 2, (im.height - s) // 2
im = im.crop((l, t, l + s, t + s))
out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'icons'); os.makedirs(out, exist_ok=True)
def save(img, name, size): img.resize((size, size), Image.LANCZOS).save(os.path.join(out, name))
def on_bg(img, size, pad):  # logo centré sur fond plein, avec marge (zone de sécurité maskable = 80 %)
    c = Image.new('RGBA', (size, size), a.bg); k = int(size * (1 - 2 * pad))
    r = img.resize((k, k), Image.LANCZOS); c.alpha_composite(r, ((size - k) // 2, (size - k) // 2)); return c.convert('RGB')
save(im, 'icon-192.png', 192); save(im, 'icon-512.png', 512); save(im, 'favicon-32.png', 32)
on_bg(im, 512, 0.10).save(os.path.join(out, 'icon-maskable-512.png'))
on_bg(im, 180, 0.0).save(os.path.join(out, 'apple-touch-icon.png'))
print('icônes écrites dans', out)
