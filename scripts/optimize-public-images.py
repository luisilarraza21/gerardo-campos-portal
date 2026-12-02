"""
Optimiza TODAS las imágenes en /public/brand:
- PNG con alpha: pasa por PIL quantize (mode P + optimize=True) si peso > 30 KB
- PNG sin alpha: convierte a JPEG/WebP
- JPG: re-comprime a WebP q=82
- WebP: re-encode q=78 si peso > 80 KB
- Mantiene paths originales (sobrescribe).
"""
import os, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
from PIL import Image
from pathlib import Path

ROOT = Path("public/brand")
SKIPS = {"elementos-adaptados"}  # nueva carpeta original, no tocar
total_before = 0
total_after = 0

for p in ROOT.rglob("*"):
    if not p.is_file():
        continue
    if any(s in p.parts for s in SKIPS):
        continue
    if p.suffix.lower() not in {".png", ".jpg", ".jpeg", ".webp"}:
        continue

    before = p.stat().st_size
    total_before += before

    try:
        img = Image.open(p)
        has_alpha = img.mode in ("RGBA", "LA") or (img.mode == "P" and "transparency" in img.info)

        if p.suffix.lower() == ".png":
            # PNG → quantize a 256 colores si hay ganancia
            if before > 30_000:
                if has_alpha:
                    # PIL's libimagequant binding requires compile-time flag.
                    # Fallback: convert RGBA→P with median-cut keeping alpha as transparency.
                    img_rgba = img.convert("RGBA")
                    q = img_rgba.quantize(colors=256, method=Image.Quantize.FASTOCTREE)
                else:
                    q = img.convert("RGB").quantize(colors=256, method=Image.Quantize.MEDIANCUT)
                tmp = p.with_suffix(".tmp.png")
                q.save(tmp, format="PNG", optimize=True)
                if tmp.stat().st_size < before:
                    tmp.replace(p)
                    print(f"PNG opt {p.name}: {before//1024}KB → {p.stat().st_size//1024}KB")
                else:
                    tmp.unlink()
                    print(f"PNG keep {p.name}: {before//1024}KB (no gain)")
        elif p.suffix.lower() in (".jpg", ".jpeg"):
            tmp = p.with_suffix(".tmp.webp")
            img.convert("RGB").save(tmp, format="WEBP", quality=82, method=6)
            if tmp.stat().st_size < before:
                new = p.with_suffix(".webp")
                tmp.replace(new)
                if new != p:
                    p.unlink()
                print(f"JPG→WEBP {p.name}: {before//1024}KB → {new.stat().st_size//1024}KB → {new.name}")
            else:
                tmp.unlink()
        elif p.suffix.lower() == ".webp":
            if before > 80_000:
                tmp = p.with_suffix(".tmp.webp")
                img.save(tmp, format="WEBP", quality=78, method=6)
                if tmp.stat().st_size < before * 0.9:
                    tmp.replace(p)
                    print(f"WEBP re {p.name}: {before//1024}KB → {p.stat().st_size//1024}KB")
                else:
                    tmp.unlink()

        total_after += p.stat().st_size if p.exists() else 0
    except Exception as e:
        print(f"ERR {p}: {e}")
        total_after += before

print(f"\nTOTAL: {total_before//1024} KB → {total_after//1024} KB ({100*(1-total_after/total_before):.1f}% reduction)")
