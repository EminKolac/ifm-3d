"""Arazi örtüsü ve çevre ağaçları -> data/ham/ortu.json. Yalnız açık veri; uydu görüntüsü kullanılmaz.
ESA WorldCover 2021 (10 m, CC BY 4.0), Meta/WRI ağaç boyu (1 m, CC BY 4.0)
uv run --no-project --with numpy,scipy python tools/ortu.py"""
import json, math, os, sys
import numpy as np
from scipy import ndimage as nd
KX, KY, LO, LA = 111320*math.cos(math.radians(41.0005)), 110950, 29.1115, 41.0005
z = np.load('data/ham/wc.npz'); wc, bb = z['a'], z['b']; ny, nx = wc.shape
def oku(x, y): lo, la = LO+x/KX, LA+y/KY; i = int((lo-bb[0])/(bb[2]-bb[0])*nx); j = int((bb[3]-la)/(bb[3]-bb[1])*ny); return int(wc[j, i]) if 0 <= i < nx and 0 <= j < ny else 50
AD = 10; W, H = 242, 212; sat = [[{10: 1, 20: 2, 30: 2, 40: 2, 60: 3}.get(oku(-1200+(i+.5)*AD, -1000+(j+.5)*AD), 0) for i in range(W)] for j in range(H)]
agac = []
if os.path.exists('data/ham/chm.npz'):
    z = np.load('data/ham/chm.npz'); c, bb = z['a'].astype(float), z['b']; ny, nx = c.shape; c = nd.gaussian_filter(np.where(c > 60, 0, c), 1.2); y0, y1 = (math.asinh(math.tan(math.radians(v))) for v in (bb[1], bb[3]))
    tepe = (c == nd.maximum_filter(c, 7)) & (c > 2.6)
    for j, i in zip(*np.nonzero(tepe)):
        la = math.degrees(math.atan(math.sinh(y1-(j+.5)/ny*(y1-y0)))); agac.append([round((bb[0]+(i+.5)/nx*(bb[2]-bb[0])-LO)*KX, 1), round((la-LA)*KY, 1), round(float(c[j, i]), 1)])
json.dump(dict(wc=dict(adim=AD, x=-1200, y=-1000, nx=W, ny=H, v=''.join(str(v) for r in sat for v in r)), agac=agac), open('data/ham/ortu.json', 'w'))
print('ağaç', len(agac))
