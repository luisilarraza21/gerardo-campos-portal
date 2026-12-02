"""
Crea grids de comparación: foto Editar (izq) vs thumbnail del PDF (der)
Para hacer el matching visual de las 11 obras.
"""
import sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
from PIL import Image
from pathlib import Path

EDITAR = Path(r"C:\Users\PCELL\proyectos\innova-art-passport\public\brand\gerardo-campos\obras-new-age\Guillermo fotos")
CROPS  = Path(r"C:\temp\catalog-crops")
OUT    = Path(r"C:\temp\match-grid")
OUT.mkdir(exist_ok=True)

editars = sorted([f for f in EDITAR.iterdir() if "Editar" in f.name])
crops   = sorted([f for f in CROPS.iterdir() if f.suffix == ".png"])

THUMB = 400
PAD   = 10
COLS  = 2  # editar | crop

# Grid: 11 rows x 2 cols
rows = max(len(editars), len(crops))
W = COLS * THUMB + (COLS + 1) * PAD
H = rows * THUMB + (rows + 1) * PAD
grid = Image.new("RGB", (W, H), (240, 240, 240))

for i, ef in enumerate(editars):
    img = Image.open(ef)
    img.thumbnail((THUMB, THUMB), Image.LANCZOS)
    x = PAD
    y = PAD + i * (THUMB + PAD)
    grid.paste(img, (x, y))

for i, cf in enumerate(crops):
    img = Image.open(cf)
    img.thumbnail((THUMB, THUMB), Image.LANCZOS)
    x = PAD + THUMB + PAD
    y = PAD + i * (THUMB + PAD)
    grid.paste(img, (x, y))

out = OUT / "comparison-full.png"
grid.save(out)
print(f"Grid saved: {out}")
print(f"LEFT column:  {[f.name for f in editars]}")
print(f"RIGHT column: {[f.name for f in crops]}")
