"""Doğu bloklarının fotoğrafla sınanması (B20). Kamera yalnız kulelerden çözülür; B, C, K, L, M, N hesaba katılmaz.
Fotoğraf: SP Architects, GeneralView2 (depoda yok, yerel yolu ver). Okumalar 1469 px genişliğe göre.
uv run --no-project --with numpy,scipy,pillow python tools/foto_dogu.py foto.jpg çıktı.jpg"""
import json, sys, numpy as np
from scipy.optimize import least_squares
from PIL import Image, ImageDraw
V = json.load(open('src/binalar.json')); B = V['bina']; K = json.load(open('src/veri.json'))['kampus']; W, H = 1469, 1100; SIL = False
def tab(a):
    ham = {'vakif1': '922036225', 'vakif2': '922036226', 'ziraat1': '1132948418', 'ziraat2': '1132948419', 'B': '1238012473'}
    if a == 'tcmb': c = B[a]['yer']; return [(c[0]+29*np.cos(t), c[1]+29*np.sin(t)) for t in np.linspace(0, 6.1, 16)]
    if B[a].get('taban'): return B[a]['taban']
    d = K[ham[a]]; p = np.array(d, float).reshape(-1, 2)/10; return p if a == 'B' else p-p.mean(0)+B[a]['yer']
def yans(p, X):
    x, y, z, yaw, pit, rol, f, kx, ky = p; d = np.asarray(X, float)-[x, y, z]; ile = np.array([np.sin(yaw)*np.cos(pit), np.cos(yaw)*np.cos(pit), np.sin(pit)]); sag = np.array([np.cos(yaw), -np.sin(yaw), 0]); ust = np.cross(sag, ile); w = np.maximum(d@ile, 1)
    if SIL: a, b = f*np.arctan2(d@sag, w), -f*(d@ust)/np.hypot(d@sag, w)
    else: a, b = f*(d@sag)/w, -f*(d@ust)/w
    return np.stack([W/2+kx+a*np.cos(rol)-b*np.sin(rol), H/2+ky+a*np.sin(rol)+b*np.cos(rol)], -1)
def kutu(p, a, h=None): q = yans(p, [(*t, h or B[a]['h']) for t in tab(a)]); return q[:, 0].min(), q[:, 0].max(), q[:, 1].min()
def hata(p):
    t = yans(p, [(*B['tcmb']['yer'], B['tcmb']['h'])])[0]; v1, h1, h2, z1, z2 = (kutu(p, a) for a in ('vakif1', 'halk1', 'halk2', 'ziraat1', 'ziraat2')); g = kutu(p, 'tcmb', 236)
    return np.array([t[0]-863, t[1]-75, v1[0]-503, v1[1]-608, v1[2]-246, h1[0]-460, h1[2]-265, h2[1]-866, h2[2]-345, z1[1]-630, z1[2]-290, z2[1]-716, z2[2]-342, g[0]-822, g[1]-902, H/2+p[8]+p[6]*np.tan(p[4])-490, p[4]*2000])   # ufuk çizgisi; düşeyler fotoğrafta paralel, yani eğim 0 ve kadraj kaydırılmış (kx, ky)
en = None
for SIL in (False, True):
    ye = None
    for x in (250, 350, 450, 600):
        for y in (-700, -550, -400, -300):
            for f in (800, 1100, 1500):
                r = least_squares(hata, [x, y, 60, np.arctan2(-60-x, 0-y), 0, 0, f, 0, 0], x_scale=[100, 100, 30, .1, .1, .02, 300, 100, 100], loss='soft_l1', f_scale=8, max_nfev=300)
                if ye is None or r.cost < ye[0].cost: ye = (r, SIL)
    print('silindirik' if SIL else 'düz', 'kamera', ye[0].x.round(2), 'uyum px', hata(ye[0].x).round(0))
    if en is None or ye[0].cost < en[0].cost: en = ye
p, SIL = en[0].x, en[1]; enb = np.abs(hata(p)).max(); print('en büyük kule sapması', round(enb, 1), 'px;', 'kamera GEÇERLİ' if enb < 10 else 'kamera GEÇERSİZ, blok satırları sayılmaz')
GOZ = {'B': (370, 577, 434), 'C': (241, 388, 509), 'K': (682, 828, 393), 'L': (663, 830, 475), 'M': (776, 950, 530), 'N': (471, 950, 595)}   # fotoğrafta okunan sol, sağ, üst
im = Image.open(sys.argv[1]).convert('RGB').resize((W, H)); d = ImageDraw.Draw(im)
for a, (x0, x1, y0) in GOZ.items():
    q = kutu(p, a); m = (q[0]+q[1])/2; o = (x0+x1)/2; yak = min(GOZ, key=lambda k: np.hypot(m-(GOZ[k][0]+GOZ[k][1])/2, q[2]-GOZ[k][2])); ok = abs(m-o) < (x1-x0)/2 and yak == a
    print('GEÇTİ' if ok else 'KALDI', a, f'foto {x0}-{x1} üst {y0}; model {q[0]:.0f}-{q[1]:.0f} üst {q[2]:.0f}; sapma {m-o:+.0f} px, {q[2]-y0:+.0f} px; en yakın {yak}')
for a in B:
    t = [tuple(v) for v in yans(p, [(*u, B[a]['h']) for u in tab(a)])]; d.line(t+[t[0]], fill='cyan' if a in GOZ else 'red', width=3); d.text(t[0], a, fill='yellow', font_size=22)
im.save(sys.argv[2], quality=88)
