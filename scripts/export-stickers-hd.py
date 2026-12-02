"""
Upscale Lanczos 3x de los stickers oficiales del kit local.

El .ai (vector) renderizado con pypdfium2 introduce un canvas claro que
no aparece en el PNG oficial exportado por Gerardo desde Illustrator.
Para no romper el look correcto, partimos del PNG del kit (591x296) y
escalamos con Lanczos a 3x. No inventa detalle, pero alivia el pixelado
en retina al display size que usamos en el código (≤220 px).
"""
import os, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
from PIL import Image
from pathlib import Path

KIT = Path(r"C:\Users\PCELL\Desktop\Gerardo Campos Estudio\03 STICKERS")
OUT = Path("public/brand/gerardo-campos/stickers")
SCALE = 3  # 591x296 → 1773x888 — suficiente para retina @ ≤220px display

for f in sorted(os.listdir(KIT)):
    if not f.lower().endswith(".png"):
        continue
    src = KIT / f
    dest = OUT / f
    img = Image.open(src)
    if img.mode != "RGBA":
        img = img.convert("RGBA")
    w, h = img.size
    up = img.resize((w * SCALE, h * SCALE), Image.LANCZOS)
    up.save(dest, format="PNG", optimize=False)  # SIN compresión
    print(f"  {f}: {w}x{h} ({src.stat().st_size//1024}KB) -> {up.size[0]}x{up.size[1]} ({dest.stat().st_size//1024}KB)")

print("DONE")
