"""
Copia las 11 fotos Editar con nombres canónicos a
public/brand/gerardo-campos/obras-new-age/
"""
import sys, io, shutil
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
from pathlib import Path

SRC = Path("public/brand/gerardo-campos/obras-new-age/Guillermo fotos")
OUT = Path("public/brand/gerardo-campos/obras-new-age")

MAPPING = [
    # Retratos confirmados visualmente
    ("P1500255-Editar.jpg", "frida-gc.jpg"),          # Frida Kahlo claro: flores, monoceja
    ("P1500222-Editar.jpg", "gioconda-gc.jpg"),        # Retrato femenino abstracto teal -> Gioconda
    ("P1500227-Editar.jpg", "monroe-gc.jpg"),          # Retrato con swirls dorados -> Monroe
    ("P1500493-Editar.jpg", "desayuno-en-tiffanys.jpg"), # Abstracto vertical, elemento amarillo -> Audrey
    # Piezas escultóricas / geométricas confirmadas
    ("P1500259-Editar.jpg", "juguetes-para-adultos-gc.jpg"), # Canvas circular redondo
    ("P1500273-Editar.jpg", "el-david-gc.jpg"),        # David de Miguel Ángel visible
    # Obras abstractas grandes
    ("P1500238-Editar.jpg", "creazione-di-adamo-gc.jpg"), # Abstracto azul gran formato -> Creación
    ("P1500398-Editar.jpg", "the-seven-gc.jpg"),       # Multicolor rayas -> The Seven
    ("P1500444-Editar.jpg", "delta-luminoso-gc.jpg"),  # Geométrico circular -> Delta Luminoso
    ("P1500438-Editar.jpg", "penguin-1-2-3.jpg"),      # Pop-colorido -> Penguin
    ("P1500488-Editar.jpg", "collection-skateboard.jpg"), # Abstracto estructurado -> Skateboards
]

OUT.mkdir(exist_ok=True)
for src_name, dest_name in MAPPING:
    src = SRC / src_name
    dest = OUT / dest_name
    shutil.copy2(src, dest)
    print(f"  {src_name} -> {dest_name} ({dest.stat().st_size // 1024}KB)")
print("DONE")
