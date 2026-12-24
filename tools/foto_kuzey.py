"""Blok eşlemesinin kuzeydoğudan çekilmiş açık lisanslı fotoğrafla sınanması (B20). Kamera yalnız kulelerden çözülür; bloklar hesaba katılmaz.
Fotoğraf: https://commons.wikimedia.org/wiki/File:Finans_Merkezi.jpg (CC BY-SA 4.0, 2024-10-12, 3000x3000; yalnız ölçüldü, depoda yok).
Kural çözümden önce yazıldı: 1920 px genişlikte en büyük kule sapması < 10 px; tam görünen her blokta merkez sapması < yarı genişlik ve en yakın blok kendisi.
uv run --no-project --with numpy,scipy,pillow python tools/foto_kuzey.py foto.jpg çıktı.jpg"""
import json, sys, numpy as np
from scipy.optimize import least_squares
from PIL import Image, ImageDraw
B = json.load(open('src/binalar.json'))['bina']; K = json.load(open('src/veri.json'))['kampus']; W = H = 1920; O = 1920/3000
HAM = {'vakif1': '922036225', 'vakif2': '922036226', 'ziraat1': '1132948418', 'ziraat2': '1132948419', 'B': '1238012473'}
def tab(a):
    if a == 'tcmb': c = B[a]['yer']; return [(c[0]+29*np.cos(t), c[1]+29*np.sin(t)) for t in np.linspace(0, 6.1, 16)]
    if B[a].get('taban'): return B[a]['taban']
    p = np.array(K[HAM[a]], float).reshape(-1, 2)/10; return p if a == 'B' else p-p.mean(0)+B[a]['yer']
def yans(p, X):
    x, y, z, yaw, pit, rol, f = p; d = np.asarray(X, float)-[x, y, z]; ile = np.array([np.sin(yaw)*np.cos(pit), np.cos(yaw)*np.cos(pit), np.sin(pit)]); sag = np.array([np.cos(yaw), -np.sin(yaw), 0]); ust = np.cross(sag, ile); w = np.maximum(d@ile, 1)
    a, b = f*(d@sag)/w, -f*(d@ust)/w; return np.stack([W/2+a*np.cos(rol)-b*np.sin(rol), H/2+a*np.sin(rol)+b*np.cos(rol)], -1)
def kutu(p, a): q = yans(p, [(*t, B[a]['h']) for t in tab(a)]); return q[:, 0].min(), q[:, 0].max(), q[:, 1].min()
# fotoğrafta okunan kule köşeleri (3000 px karede): tepe, sonra her Halkbank kulesinin yakın, sağ ve sol çatı köşesi
OKU = [(1418, 324), (246, 1456), (458, 1501), (177, 1542), (636, 1325), (918, 1397), (521, 1436)]
def nokta(sira): h = lambda a: [(*B[a]['taban'][i], B[a]['h']) for i in sira]; return [(*B['tcmb']['yer'], B['tcmb']['h'])]+h('halk1')+h('halk2')
def hata(p, sira, z): q = yans(p, nokta(sira)); k = kutu(p, z); return np.concatenate([(q-np.array(OKU)*O).ravel(), [k[1]-1147*O, k[2]-1533*O]])
en = None
for sira in ((1, 0, 2), (0, 3, 1)):
    for z in ('ziraat1', 'ziraat2'):
        for x in (50, 200, 350):
            for y in (200, 350, 500):
                for f in (1000, 1400, 1900):
                    r = least_squares(hata, [x, y, 0, np.arctan2(-150-x, 100-y), .3, 0, f], args=(sira, z), x_scale=[100, 100, 20, .1, .1, .05, 300], loss='soft_l1', f_scale=6, max_nfev=300)
                    if en is None or r.cost < en[0].cost: en = (r, sira, z)
r, sira, z = en; p = r.x; u = hata(p, sira, z); enb = np.abs(u).max()
print('kamera', p.round(2), 'yakın köşe', sira, z, '\nuyum px', u.round(1)); print('en büyük kule sapması', round(enb, 1), 'px;', 'kamera GEÇERLİ' if enb < 10 else 'kamera GEÇERSİZ')
GOZ = {k: tuple(v*O for v in q) for k, q in {'J': (1928, 2340, 2012), 'I': (2362, 2617, 2203), 'borsa': (2660, 2915, 2062)}.items()}
SAG = {'D': (1898*O, 2047*O), 'kuveyt': (1922*O, 2180*O)}   # solu TCMB'nin arkasında; yalnız bilgi, sayılmaz
im = Image.open(sys.argv[1]).convert('RGB').resize((W, H)); d = ImageDraw.Draw(im); gec = 0
for a, (x0, x1, y0) in GOZ.items():
    q = kutu(p, a); m, o = (q[0]+q[1])/2, (x0+x1)/2; yak = min(GOZ, key=lambda k: np.hypot(m-(GOZ[k][0]+GOZ[k][1])/2, q[2]-GOZ[k][2])); ok = abs(m-o) < (x1-x0)/2 and yak == a; gec += ok
    print('GEÇTİ' if ok else 'KALDI', a, f'foto {x0:.0f}-{x1:.0f} üst {y0:.0f}; model {q[0]:.0f}-{q[1]:.0f} üst {q[2]:.0f}; sapma {m-o:+.0f}, {q[2]-y0:+.0f} px; en yakın {yak}')
for a, (x1, y0) in SAG.items(): q = kutu(p, a); print('bilgi', a, f'sağ kenar foto {x1:.0f} model {q[1]:.0f}; üst foto {y0:.0f} model {q[2]:.0f}')
print('SONUÇ', gec, '/', len(GOZ), 'blok,', 'GEÇTİ' if gec == len(GOZ) and enb < 10 else 'KALDI')
for a in B:
    t = [tuple(v) for v in yans(p, [(*u, B[a]['h']) for u in tab(a)])]; d.line(t+[t[0]], fill='cyan' if a in GOZ or a in SAG else 'red', width=3); d.text(t[0], a, fill='yellow', font_size=26)
im.save(sys.argv[2], quality=88)
