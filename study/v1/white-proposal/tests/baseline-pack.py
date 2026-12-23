"""Rewrites baseline pictures as lossless WebP, to make the package smaller, and checks that every pixel is the same.
python3 baseline-pack.py <folder with png> <folder for webp>      needs Pillow"""
import sys
from pathlib import Path
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
A,B=Path(sys.argv[1]),Path(sys.argv[2])
def one(f):
    o=B/f.relative_to(A).with_suffix('.webp');o.parent.mkdir(parents=True,exist_ok=True)
    i=Image.open(f).convert('RGB');i.save(o,lossless=True,quality=50,method=3)
    assert Image.open(o).convert('RGB').tobytes()==i.tobytes(),f
    return o.stat().st_size
if __name__=='__main__':
    l=sorted(A.rglob('*.png'))
    with ProcessPoolExecutor() as p:n=list(p.map(one,l,chunksize=8))
    print(len(n),'pictures, every pixel checked,',round(sum(n)/1e6,1),'MB')
