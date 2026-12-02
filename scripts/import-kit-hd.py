"""
Trae assets HD originales desde el kit local (~/Desktop/Gerardo Campos Estudio/)
al repo, sin destruir calidad pero evitando archivos imposibles de servir
(los HD-* del kit son 4500x8000 a 5.7 MB cada uno).

Decisiones:
- Stickers: ya vienen del .ai vectorial (export-stickers-hd.py)
- HD instagram tiles: 4500x8000 JPG → resize a 2400px alto / proporción, WebP q=90
  → ~500-700 KB cada uno. Suficiente para retina; el browser sirve la versión
  responsive vía Next image opt
- Profile photo: 4500x4500 JPG → 1200x1200 WebP q=88
- Papelería y hoja membretada: ya están idénticas a la fuente (verificado)
- LOGO ANIMADO.mp4 del kit: 7.5 MB — mantenemos el comprimido (64 KB), es loop
  pequeño en hero. Si Gerardo quiere el original, lo restauramos en 1 línea.
"""
import os, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
from PIL import Image
from pathlib import Path

KIT = Path(r"C:\Users\PCELL\Desktop\Gerardo Campos Estudio")
REPO_INSTAGRAM = Path("public/brand/gerardo-campos/instagram")

# ---------- HD tiles ----------
SRC_HD = KIT / "01 INSTAGRAM" / "01 PORTADAS HISTORIAS DESTACADAS"
MAX_LONG_EDGE = 2400  # web-safe; mantiene retina-quality
for i in range(1, 7):
    src = SRC_HD / f"HD-{i:02d}.jpg"
    dest = REPO_INSTAGRAM / f"HD-{i:02d}.webp"
    img = Image.open(src)
    # Resize manteniendo proporción al longest-edge
    w, h = img.size
    if max(w, h) > MAX_LONG_EDGE:
        scale = MAX_LONG_EDGE / max(w, h)
        img = img.resize((int(w*scale), int(h*scale)), Image.LANCZOS)
    img.save(dest, format="WEBP", quality=90, method=6)
    print(f"HD-{i:02d}: {w}x{h} ({src.stat().st_size//1024}KB) → {img.size[0]}x{img.size[1]} ({dest.stat().st_size//1024}KB)")

# ---------- Profile photo (usa 01.jpg como portrait principal) ----------
src = KIT / "01 INSTAGRAM" / "00 FOTO DE PERFIL" / "01.jpg"
dest = REPO_INSTAGRAM / "profile.webp"
img = Image.open(src)
w, h = img.size
img2 = img.resize((1200, 1200), Image.LANCZOS) if max(w, h) > 1200 else img
img2.save(dest, format="WEBP", quality=90, method=6)
print(f"profile: {w}x{h} ({src.stat().st_size//1024}KB) → {img2.size[0]}x{img2.size[1]} ({dest.stat().st_size//1024}KB)")

print("DONE")
