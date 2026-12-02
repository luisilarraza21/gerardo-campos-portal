"""
Clasifica las fotos descargadas del Drive en:
- white-bg: fondo blanco/claro uniforme (catálogo)
- context: foto ambientada (museo/galería/persona junto a obra)

Heurística: muestrea bordes de la imagen (10% perímetro). Si la mayoría
de los pixeles del borde son blancos/claros (luminosidad > 230 y varianza
baja), la foto tiene fondo blanco. Si hay color/textura → contexto.
"""
import os, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
from PIL import Image
from pathlib import Path

SRC = Path("public/brand/gerardo-campos/obras-new-age/Guillermo fotos")

def is_white_bg(img):
    img = img.convert("RGB")
    w, h = img.size
    # Muestrea borde superior, inferior, izq, der (bandas de ~3% del lado)
    band_h = max(1, h // 30)
    band_w = max(1, w // 30)
    samples = []
    # top + bottom bands
    samples.append(img.crop((0, 0, w, band_h)))
    samples.append(img.crop((0, h - band_h, w, h)))
    # left + right bands
    samples.append(img.crop((0, 0, band_w, h)))
    samples.append(img.crop((w - band_w, 0, w, h)))
    # promedio de cada banda
    means = []
    for s in samples:
        # Mean RGB
        pixels = list(s.getdata())
        if not pixels: continue
        r = sum(p[0] for p in pixels) / len(pixels)
        g = sum(p[1] for p in pixels) / len(pixels)
        b = sum(p[2] for p in pixels) / len(pixels)
        means.append((r, g, b))
    # Promedio global del borde
    avg_r = sum(m[0] for m in means) / len(means)
    avg_g = sum(m[1] for m in means) / len(means)
    avg_b = sum(m[2] for m in means) / len(means)
    luminosity = (avg_r + avg_g + avg_b) / 3
    # Saturation check — white is desaturated
    max_ch = max(avg_r, avg_g, avg_b)
    min_ch = min(avg_r, avg_g, avg_b)
    sat = max_ch - min_ch
    return luminosity > 220 and sat < 15, luminosity, sat

results = []
for f in sorted(os.listdir(SRC)):
    if not f.lower().endswith((".jpg", ".jpeg", ".png")):
        continue
    p = SRC / f
    img = Image.open(p)
    w, h = img.size
    white_bg, lum, sat = is_white_bg(img)
    flag = "WHITE-BG" if white_bg else "context"
    results.append((flag, f, w, h, lum, sat))
    print(f"  [{flag:8s}] {f}: {w}x{h}  lum={lum:.0f} sat={sat:.0f}")

print()
white = [r for r in results if r[0] == "WHITE-BG"]
ctx = [r for r in results if r[0] == "context"]
print(f"TOTAL: {len(white)} white-bg + {len(ctx)} contexto = {len(results)}")
