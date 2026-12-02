"""
Agrupa las 194 fotos por PINTURA usando:
  - orden de captura (nombre de archivo secuencial), y
  - distancia perceptual (dHash 9x8) entre tomas consecutivas.
El fotógrafo dispara varias tomas de una misma obra y luego pasa a la
siguiente; un salto visual grande marca cambio de pintura.

Salida:
  - C:\temp\gce-groups\group-NN.png  (lámina por pintura, hero -Editar marcado)
  - C:\temp\gce-groups\groups.json   (mapping pintura -> archivos)
"""
import sys, io, json
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
from PIL import Image, ImageDraw, ImageFont
from pathlib import Path

RAW = Path(r"C:\temp\gce-photos")
OUT = Path(r"C:\temp\gce-groups")
OUT.mkdir(parents=True, exist_ok=True)

THRESH = 20  # distancia hamming para cortar grupo

def dhash(path, hs=8):
    im = Image.open(path).convert("L").resize((hs+1, hs), Image.LANCZOS)
    px = list(im.getdata())
    bits = 0
    idx = 0
    for r in range(hs):
        for c in range(hs):
            left = px[r*(hs+1) + c]
            right = px[r*(hs+1) + c + 1]
            bits |= (1 if left > right else 0) << idx
            idx += 1
    return bits

def ham(a, b):
    return bin(a ^ b).count("1")

files = sorted([f for f in RAW.iterdir() if f.suffix.lower() in (".jpg",".jpeg",".png")],
               key=lambda p: p.stem)
hashes = {f: dhash(f) for f in files}

# Agrupar secuencialmente; comparar contra el hash del ÚLTIMO frame del grupo
groups = []
cur = []
prev_h = None
for f in files:
    h = hashes[f]
    if prev_h is None or ham(h, prev_h) <= THRESH:
        cur.append(f)
    else:
        groups.append(cur)
        cur = [f]
    prev_h = h
if cur:
    groups.append(cur)

print(f"{len(files)} fotos -> {len(groups)} grupos (pinturas) con THRESH={THRESH}\n")

try:
    font = ImageFont.truetype("arial.ttf", 18)
    fontb = ImageFont.truetype("arialbd.ttf", 22)
except Exception:
    font = ImageFont.load_default(); fontb = font

mapping = []
THUMB = 300; PAD = 10; LABEL = 24
for gi, grp in enumerate(groups, 1):
    hero = next((f for f in grp if "Editar" in f.stem), grp[0])
    mapping.append({
        "group": gi,
        "hero": hero.name,
        "files": [f.name for f in grp],
        "count": len(grp),
    })
    cols = min(len(grp), 6)
    rows = (len(grp) + cols - 1)//cols
    W = cols*(THUMB+PAD)+PAD
    H = rows*(THUMB+LABEL+PAD)+PAD+30
    sheet = Image.new("RGB",(W,H),(24,28,33))
    d = ImageDraw.Draw(sheet)
    d.text((PAD, 4), f"PINTURA {gi:02d}  ({len(grp)} fotos)  hero: {hero.stem}", fill=(0,220,200), font=fontb)
    for i,f in enumerate(grp):
        r,c = divmod(i, cols)
        x = PAD + c*(THUMB+PAD); y = 34 + r*(THUMB+LABEL+PAD)
        im = Image.open(f).convert("RGB"); im.thumbnail((THUMB,THUMB), Image.LANCZOS)
        ox = x+(THUMB-im.size[0])//2; oy = y+(THUMB-im.size[1])//2
        sheet.paste(im,(ox,oy))
        is_hero = (f == hero)
        if is_hero:
            d.rectangle([x-2,y-2,x+THUMB+2,y+THUMB+2], outline=(0,220,200), width=4)
        col = (0,220,200) if is_hero else (210,220,220)
        tag = ("HERO " if is_hero else "") + f.stem
        d.text((x, y+THUMB+2), tag, fill=col, font=font)
    sheet.save(OUT / f"group-{gi:02d}.png")

(OUT / "groups.json").write_text(json.dumps(mapping, indent=2, ensure_ascii=False), encoding="utf-8")
for m in mapping:
    print(f"  Pintura {m['group']:02d}: {m['count']} fotos | hero {m['hero']}")
print(f"\nDONE — {len(groups)} láminas + groups.json en {OUT}")
