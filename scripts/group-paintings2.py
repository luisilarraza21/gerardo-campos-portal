"""
Agrupación robusta por pintura:
  REGLA 1: mismo número de frame (P1500255 + P1500255-Editar) => misma pintura (garantizado).
  REGLA 2: frames consecutivos visualmente MUY parecidos (dHash <= MERGE) => misma pintura (ángulos extra).
  Si no, pintura nueva.
Preferimos quedarnos cortos (no mezclar obras distintas). Gerardo puede
unir manualmente en el editor si quedaron 2 entradas de una misma obra.
"""
import sys, io, re, json
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
from PIL import Image, ImageDraw, ImageFont
from pathlib import Path

RAW = Path(r"C:\temp\gce-photos")
OUT = Path(r"C:\temp\gce-groups")
OUT.mkdir(parents=True, exist_ok=True)
for old in OUT.glob("group-*.png"): old.unlink()

MERGE = 12

def dhash(path, hs=8):
    im = Image.open(path).convert("L").resize((hs+1, hs), Image.LANCZOS)
    px = list(im.getdata()); bits=0; idx=0
    for r in range(hs):
        for c in range(hs):
            bits |= (1 if px[r*(hs+1)+c] > px[r*(hs+1)+c+1] else 0) << idx; idx+=1
    return bits
def ham(a,b): return bin(a^b).count("1")
def num(p): return re.match(r"(P\d+)", p.stem).group(1)

files = sorted([f for f in RAW.iterdir() if f.suffix.lower() in (".jpg",".jpeg",".png")], key=lambda p:p.stem)
H = {f: dhash(f) for f in files}

groups=[]; cur=[]; cur_nums=set()
for f in files:
    n = num(f)
    if not cur:
        cur=[f]; cur_nums={n}; continue
    same_num = n in cur_nums
    close = ham(H[f], H[cur[-1]]) <= MERGE
    if same_num or close:
        cur.append(f); cur_nums.add(n)
    else:
        groups.append(cur); cur=[f]; cur_nums={n}
if cur: groups.append(cur)

print(f"{len(files)} fotos -> {len(groups)} pinturas (MERGE<={MERGE})")

try:
    font = ImageFont.truetype("arial.ttf", 18); fontb = ImageFont.truetype("arialbd.ttf", 22)
except Exception:
    font = ImageFont.load_default(); fontb=font

mapping=[]; THUMB=300; PAD=10; LABEL=24
for gi,grp in enumerate(groups,1):
    hero = next((f for f in grp if "Editar" in f.stem), grp[0])
    mapping.append({"group":gi,"hero":hero.name,"count":len(grp),"files":[f.name for f in grp]})
    cols=min(len(grp),6); rows=(len(grp)+cols-1)//cols
    W=cols*(THUMB+PAD)+PAD; Ht=rows*(THUMB+LABEL+PAD)+PAD+30
    sheet=Image.new("RGB",(W,Ht),(24,28,33)); d=ImageDraw.Draw(sheet)
    d.text((PAD,4),f"PINTURA {gi:02d}  ({len(grp)} fotos)  hero: {hero.stem}",fill=(0,220,200),font=fontb)
    for i,f in enumerate(grp):
        r,c=divmod(i,cols); x=PAD+c*(THUMB+PAD); y=34+r*(THUMB+LABEL+PAD)
        im=Image.open(f).convert("RGB"); im.thumbnail((THUMB,THUMB),Image.LANCZOS)
        sheet.paste(im,(x+(THUMB-im.size[0])//2,y+(THUMB-im.size[1])//2))
        ishero=(f==hero)
        if ishero: d.rectangle([x-2,y-2,x+THUMB+2,y+THUMB+2],outline=(0,220,200),width=4)
        d.text((x,y+THUMB+2),("HERO " if ishero else "")+f.stem,fill=(0,220,200) if ishero else (210,220,220),font=font)
    sheet.save(OUT/f"group-{gi:02d}.png")

(OUT/"groups.json").write_text(json.dumps(mapping,indent=2,ensure_ascii=False),encoding="utf-8")
multi=[m for m in mapping if m["count"]>1]
print(f"con galería (>1 foto): {len(multi)} | con 1 sola foto: {len(mapping)-len(multi)}")
print("DONE")
