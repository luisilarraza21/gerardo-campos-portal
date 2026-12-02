"""
Exporta cada foto Editar como thumbnail individual grande para identificarla.
"""
import sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
from PIL import Image
from pathlib import Path

EDITAR = Path(r"C:\Users\PCELL\proyectos\innova-art-passport\public\brand\gerardo-campos\obras-new-age\Guillermo fotos")
OUT    = Path(r"C:\temp\match-individual")
OUT.mkdir(exist_ok=True)

editars = sorted([f for f in EDITAR.iterdir() if "Editar" in f.name])
for f in editars:
    img = Image.open(f)
    img.thumbnail((600, 600), Image.LANCZOS)
    img.save(OUT / f"{f.stem}.jpg", quality=85)
    print(f"  {f.name}: {img.size}")
print("DONE")
