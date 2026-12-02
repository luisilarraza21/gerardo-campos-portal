"""
Recolorea la tarjeta de presentación (anverso + reverso) de oscuro a turquesa
oficial GCE (#00B2A9). El diseño es de 2 tonos planos (fondo oscuro + crema),
así que el swap es un reemplazo de color exacto sobre el MISMO diseño — no
se inventa contenido nuevo.
"""
import sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
from PIL import Image
from pathlib import Path

SRC_DIR = Path(r"C:\Users\PCELL\Desktop\Gerardo Campos Estudio\02 PAPELERIA\00 TARJETA DE PRESENTACION")
OUT_DIR = Path("public/brand/gerardo-campos/papeleria")

TEAL = (0, 178, 169)       # --gce-accent oficial
DARK_THRESHOLD = 90        # luminosidad por debajo = "fondo oscuro" a recolorear

jobs = [
    (SRC_DIR / "Tarjeta de presentacion-01.jpg", OUT_DIR / "tarjeta-01-turquesa.jpg"),
    (SRC_DIR / "Tarjeta de presentacion-02.jpg", OUT_DIR / "tarjeta-02-turquesa.jpg"),
]

for src, dest in jobs:
    img = Image.open(src).convert("RGB")
    px = img.load()
    w, h = img.size
    for y in range(h):
        for x in range(w):
            r, g, b = px[x, y]
            lum = (r + g + b) / 3
            if lum < DARK_THRESHOLD:
                px[x, y] = TEAL
    img.save(dest, format="JPEG", quality=95)
    print(f"{src.name} -> {dest.name}  ({w}x{h})")

print("DONE")
