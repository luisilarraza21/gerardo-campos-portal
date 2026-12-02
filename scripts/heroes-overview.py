import sys, io, json
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
from PIL import Image, ImageDraw, ImageFont
from pathlib import Path

RAW = Path(r"C:\temp\gce-photos")
OUT = Path(r"C:\temp\gce-groups")
mapping = json.loads((OUT/"groups.json").read_text(encoding="utf-8"))

THUMB=190; LABEL=20; COLS=10; PAD=6
rows=(len(mapping)+COLS-1)//COLS
cell_w=THUMB+PAD; cell_h=THUMB+LABEL+PAD
W=COLS*cell_w+PAD; H=rows*cell_h+PAD
sheet=Image.new("RGB",(W,H),(20,24,28)); d=ImageDraw.Draw(sheet)
try: font=ImageFont.truetype("arialbd.ttf",15)
except Exception: font=ImageFont.load_default()

for i,m in enumerate(mapping):
    r,c=divmod(i,COLS); x=PAD+c*cell_w; y=PAD+r*cell_h
    im=Image.open(RAW/m["hero"]).convert("RGB"); im.thumbnail((THUMB,THUMB),Image.LANCZOS)
    sheet.paste(im,(x+(THUMB-im.size[0])//2,y+(THUMB-im.size[1])//2))
    tag=f"{m['group']:02d}" + (f" x{m['count']}" if m['count']>1 else "")
    d.text((x+2,y+THUMB+2),tag,fill=(0,220,200),font=font)
sheet.save(OUT/"_HEROES.png")
print(f"heroes overview -> {OUT/'_HEROES.png'}  ({len(mapping)} pinturas, {rows} filas)")
