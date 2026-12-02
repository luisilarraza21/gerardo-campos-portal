import sys, io, re
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
from PIL import Image
from pathlib import Path

RAW = Path(r"C:\temp\gce-photos")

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

print("consecutive distances (dist | sameNum? | a -> b):")
dists=[]
for i in range(1,len(files)):
    a,b = files[i-1], files[i]
    d = ham(H[a],H[b]); same = num(a)==num(b)
    dists.append(d)
    mark = " <SAME#>" if same else ""
    print(f"  {d:3d}{mark}  {a.stem} -> {b.stem}")
import statistics
print(f"\nmin={min(dists)} max={max(dists)} median={statistics.median(dists)} mean={statistics.mean(dists):.1f}")
# histogram
from collections import Counter
c = Counter(dists)
print("histogram:", dict(sorted(c.items())))
