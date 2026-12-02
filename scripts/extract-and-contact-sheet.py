"""
Extrae las 194 fotos del ZIP nuevo y arma hojas de contacto etiquetadas
(nombre de archivo bajo cada miniatura) para agrupar por pintura.
"""
import sys, io, zipfile
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
from PIL import Image, ImageDraw, ImageFont
from pathlib import Path

ZIP = Path(r"C:\Users\PCELL\Downloads\drive-download-20260626T124726Z-3-001.zip")
RAW = Path(r"C:\temp\gce-photos")
SHEETS = Path(r"C:\temp\gce-sheets")
RAW.mkdir(parents=True, exist_ok=True)
SHEETS.mkdir(parents=True, exist_ok=True)

# 1) Extraer
z = zipfile.ZipFile(ZIP)
imgs = sorted([n for n in z.namelist()
               if not n.endswith('/') and n.lower().endswith((".jpg", ".jpeg", ".png"))])
for n in imgs:
    dest = RAW / Path(n).name
    if not dest.exists():
        with z.open(n) as src, open(dest, "wb") as out:
            out.write(src.read())
print(f"Extraídas {len(imgs)} fotos a {RAW}")

# 2) Hojas de contacto
files = sorted([f for f in RAW.iterdir() if f.suffix.lower() in (".jpg", ".jpeg", ".png")])
THUMB = 240
LABEL = 22
COLS = 6
ROWS = 5
PER = COLS * ROWS  # 30 por hoja
PAD = 8

try:
    font = ImageFont.truetype("arial.ttf", 16)
except Exception:
    font = ImageFont.load_default()

n_sheets = (len(files) + PER - 1) // PER
for s in range(n_sheets):
    chunk = files[s*PER:(s+1)*PER]
    cell_w = THUMB + PAD
    cell_h = THUMB + LABEL + PAD
    W = COLS * cell_w + PAD
    H = ROWS * cell_h + PAD
    sheet = Image.new("RGB", (W, H), (28, 32, 38))
    draw = ImageDraw.Draw(sheet)
    for i, f in enumerate(chunk):
        r, c = divmod(i, COLS)
        x = PAD + c * cell_w
        y = PAD + r * cell_h
        try:
            im = Image.open(f).convert("RGB")
            im.thumbnail((THUMB, THUMB), Image.LANCZOS)
            ox = x + (THUMB - im.size[0]) // 2
            oy = y + (THUMB - im.size[1]) // 2
            sheet.paste(im, (ox, oy))
        except Exception as e:
            draw.text((x, y), f"ERR {f.name}", fill=(255,80,80), font=font)
        draw.text((x, y + THUMB + 2), f.stem, fill=(220, 230, 230), font=font)
    out = SHEETS / f"sheet-{s+1:02d}.png"
    sheet.save(out)
    print(f"  {out.name}: {len(chunk)} fotos")
print(f"DONE — {n_sheets} hojas")
