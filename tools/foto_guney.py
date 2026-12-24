"""Blok eşlemesinin güneyden çekilmiş fotoğrafla sınanması (B20). Kamera yalnız kulelerden çözülür; B, C, K, L, M, N, D hesaba katılmaz.
Fotoğraf: SP Architects, GeneralView, 1920x784 (depoda yok, yerel yolu ver). Geçerlilik: kulelerin en büyük sapması < 10 px.
uv run --no-project --with numpy,scipy,pillow python tools/foto_guney.py foto.jpg çıktı.jpg"""
import json, sys, numpy as np
from scipy.optimize import least_squares
from PIL import Image, ImageDraw
B = json.load(open('src/binalar.json'))['bina']; K = json.load(open('src/veri.json'))['kampus']; W, H = 1920, 784; SIL = False
HAM = {'vakif1': '922036225', 'vakif2': '922036226', 'ziraat1': '1132948418', 'ziraat2': '1132948419', 'B': '1238012473'}
def tab(a):
    if a == 'tcmb': c = B[a]['yer']; return [(c[0]+29*np.cos(t), c[1]+29*np.sin(t)) for t in np.linspace(0, 6.1, 16)]
    if B[a].get('taban'): return B[a]['taban']
    p = np.array(K[HAM[a]], float).reshape(-1, 2)/10; return p if a == 'B' else p-p.mean(0)+B[a]['yer']
def yans(p, X):
    x, y, z, yaw, pit, rol, f, kx, ky = p; d = np.asarray(X, float)-[x, y, z]; ile = np.array([np.sin(yaw)*np.cos(pit), np.cos(yaw)*np.cos(pit), np.sin(pit)]); sag = np.array([np.cos(yaw), -np.sin(yaw), 0]); ust = np.cross(sag, ile); w = np.maximum(d@ile, 1)
    a, b = (f*np.arctan2(d@sag, w), -f*(d@ust)/np.hypot(d@sag, w)) if SIL else (f*(d@sag)/w, -f*(d@ust)/w)
    return np.stack([W/2+kx+a*np.cos(rol)-b*np.sin(rol), H/2+ky+a*np.sin(rol)+b*np.cos(rol)], -1)
def kutu(p, a, h=None): q = yans(p, [(*t, h or B[a]['h']) for t in tab(a)]); return q[:, 0].min(), q[:, 0].max(), q[:, 1].min()
def hata(p):
    t = yans(p, [(*B['tcmb']['yer'], B['tcmb']['h'])])[0]; h1, v1, v2, z1 = (kutu(p, a) for a in ('halk1', 'vakif1', 'vakif2', 'ziraat1')); g = kutu(p, 'tcmb', 200)
    return np.array([t[0]-882, t[1]-116, h1[0]-731, h1[1]-843, h1[2]-211, v1[0]-929, v1[1]-1018, v1[2]-236, v2[1]-1077, v2[2]-361, z1[0]-609, z1[1]-713, z1[2]-225, g[0]-846, g[1]-920, p[7]*.02, p[4]*1000])
en = None
for SIL in (False, True):
    ye = None
    for x in (-500, -350, -200, -50):
        for y in (-900, -700, -500):
            for f in (900, 1300, 1800):
                r = least_squares(hata, [x, y, 80, np.arctan2(-90-x, 0-y), 0, 0, f, 0, 0], x_scale=[100, 100, 30, .1, .1, .02, 300, 100, 100], loss='soft_l1', f_scale=6, max_nfev=300)
                if ye is None or r.cost < ye[0].cost: ye = (r, SIL)
    print('silindirik' if SIL else 'düz', 'kamera', ye[0].x.round(2), 'uyum px', hata(ye[0].x).round(0))
    if en is None or ye[0].cost < en[0].cost: en = ye
p, SIL = en[0].x, en[1]; enb = np.abs(hata(p)[:15]).max(); print('en büyük kule sapması', round(enb, 1), 'px;', 'kamera GEÇERLİ' if enb < 10 else 'kamera GEÇERSİZ')
GOZ = {'B': (1040, 1215, 416), 'C': (1120, 1450, 485), 'K': (1145, 1210, 381), 'L': (1216, 1381, 438), 'M': (1420, 1575, 467), 'N': (1532, 1672, 509), 'D': (565, 620, 359)}
im = Image.open(sys.argv[1]).convert('RGB'); im = im.resize((W, H)); d = ImageDraw.Draw(im); gec = 0
for a, (x0, x1, y0) in GOZ.items():
    q = kutu(p, a); m, o = (q[0]+q[1])/2, (x0+x1)/2; yak = min(GOZ, key=lambda k: np.hypot(m-(GOZ[k][0]+GOZ[k][1])/2, q[2]-GOZ[k][2])); ok = abs(m-o) < (x1-x0)/2 and yak == a; gec += ok
    print('GEÇTİ' if ok else 'KALDI', a, f'foto {x0}-{x1} üst {y0}; model {q[0]:.0f}-{q[1]:.0f} üst {q[2]:.0f}; sapma {m-o:+.0f}, {q[2]-y0:+.0f} px; en yakın {yak}')
print('SONUÇ', gec, '/', len(GOZ), 'blok,', 'B20 GEÇTİ' if gec == len(GOZ) and enb < 10 else 'B20 KALDI')
for a in B:
    t = [tuple(v) for v in yans(p, [(*u, B[a]['h']) for u in tab(a)])]; d.line(t+[t[0]], fill='cyan' if a in GOZ else 'red', width=2); d.text(t[0], a, fill='yellow', font_size=18)
im.save(sys.argv[2], quality=90)
