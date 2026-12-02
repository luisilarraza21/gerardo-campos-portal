import sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
import pypdfium2 as pdfium
from pathlib import Path

src = Path(r"C:\Users\PCELL\Downloads\Gerardo Campos Catálogo Preview.pdf")
out = Path(r"C:\temp\catalog-preview")
out.mkdir(parents=True, exist_ok=True)

pdf = pdfium.PdfDocument(str(src))
n = len(pdf)
print(f"Pages: {n}")
for i in range(n):
    page = pdf[i]
    bmp = page.render(scale=1.3)
    img = bmp.to_pil()
    img.save(out / f"slide-{i+1:02d}.png")
    print(f"  slide-{i+1:02d}.png  {img.size}")
print("DONE")
