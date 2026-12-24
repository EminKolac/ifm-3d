"""Gerçek fotoğrafla bağımsız sınama. Kamera TCMB ucu + Halk 2 + Halk 1 çatı köşelerinden çözülür; Ziraat ve J blok yalnız sınanır.
uv run --no-project --with numpy,scipy,pillow python tools/foto_dogrula.py çıktı.jpg"""
import json, itertools, sys, numpy as np
from scipy.optimize import least_squares
from PIL import Image, ImageDraw
V = json.load(open('src/binalar.json'))['bina']; C = lambda a: [(*q, V[a]['h']) for q in V[a]['taban']]
def yans(p, X):
    x, y, z, yaw, pit, f = p; d = np.asarray(X, float) - [x, y, z]; ile = np.array([np.sin(yaw)*np.cos(pit), np.cos(yaw)*np.cos(pit), np.sin(pit)]); sag = np.array([np.cos(yaw), -np.sin(yaw), 0]); ust = np.cross(sag, ile); w = d@ile
    return np.stack([640+f*(d@sag)/w, 640-f*(d@ust)/w], -1)
tip = (*V['tcmb']['yer'], 354); H2 = [(222,607),(275,567),(390,597)]; H1 = [(77,650),(103,622),(195,640)]; en = None
for i, j in itertools.product(range(4), range(4)):
    for s in (1, -1):
        c2 = [C('halk2')[(i+s*k) % 4] for k in range(3)]; c1 = [C('halk1')[(j+s*k) % 4] for k in range(3)]; X = [tip]+c2+c1; U = np.array([(604,138)]+H2+H1, float)
        for bx, by in ((400,300),(300,-100),(300,500),(100,700),(600,100)):
            yaw = np.arctan2(-87-bx, 164-by); g = lambda p: np.nan_to_num((yans(p, X)-U).ravel(), nan=1e4, posinf=1e4, neginf=-1e4)
            try: r = least_squares(g, [bx, by, 0, yaw, .3, 1000], x_scale=[100,100,10,.1,.1,300], loss='soft_l1', f_scale=8, max_nfev=200)
            except ValueError: continue
            w = (np.asarray(X)-r.x[:3])@[np.sin(r.x[3])*np.cos(r.x[4]), np.cos(r.x[3])*np.cos(r.x[4]), np.sin(r.x[4])]
            if w.min() > 0 and r.x[5] > 0 and (en is None or r.cost < en[0]): en = (r.cost, r.x, X, U)
# ikinci çözüm: aynı noktalar, kameraya küçük yana yatma payı; eşlemeler sabit
yans1 = yans
def yans2(p, X): q = yans1(p[:6], X)-640; c, s_ = np.cos(p[6]), np.sin(p[6]); return np.stack([640+q[:,0]*c-q[:,1]*s_, 640+q[:,0]*s_+q[:,1]*c], -1)
# kamera göz hizasında: z, arazi kotuna (veri.json yükselti) bağlı; Ziraat 1 yayımlanmış boyuyla yatay/dikey çözüme katılır
dm = json.load(open('src/veri.json'))['dem']
def kot(x, y): i = int(np.clip(round((x-dm['x'])/dm['adim']), 0, dm['nx']-1)); j = int(np.clip(round((y-dm['y'])/dm['adim']), 0, dm['ny']-1)); return dm['h'][j*dm['nx']+i]/10
zz = [(V['ziraat1']['yer'][0]+26*np.cos(k), V['ziraat1']['yer'][1]+26*np.sin(k), V['ziraat1']['h']) for k in np.linspace(0, 6.2, 24)]
def kal(p): q = yans2(p, zz); return np.r_[(yans2(p, en[2])-en[3]).ravel(), q[:,0].min()-386, q[:,0].max()-489, q[:,1].min()-654, (p[2]-kot(p[0], p[1])-1.7)*4]
r2 = min((least_squares(kal, [en[1][0]*k, en[1][1]*k, -6, *en[1][3:], 0], x_scale=[100,100,10,.1,.1,300,.02], loss='soft_l1', f_scale=6, max_nfev=600) for k in (.8, 1, 1.3, 1.6)), key=lambda r: r.cost)
print('yatma derece', round(np.degrees(r2.x[6]), 2), 'kamera', r2.x.round(2), 'uyum px', np.hypot(*(yans2(r2.x, en[2])-en[3]).T).round(1))
# hesaba katılmayan binaların fotoğrafta okunan çatı üstleri (sol x, sağ x, en üst y)
GER = {'D': (720, 810, 873), 'J': (824, 1000, 858), 'I': (1008, 1115, 938), 'borsa': (1128, 1245, 875)}
p = r2.x; yans = yans2
for a, (x0, x1, yy) in GER.items():
    b = V[a]; T = b.get('taban') or [(b['yer'][0]+26*np.cos(k), b['yer'][1]+26*np.sin(k)) for k in np.linspace(0, 6.2, 24)]; f = lambda h: yans2(p, [(*t, h) for t in T]); q = f(b['h']); h = min(np.arange(40, 260, .5), key=lambda h: abs(f(h)[:,1].min()-yy)); print(f"SINAMA {a:8} yatay sapma {q[:,0].mean()-(x0+x1)/2:+.0f} px, dikey {q[:,1].min()-yy:+.0f} px; fotoğraftan okunan boy {h} m, veri {b['h']} m")
print('kamera', p.round(2), 'uyum hatası px', np.hypot(*(yans(p, en[2])-en[3]).T).round(1))
im = Image.open('data/referans/r02.jpg').convert('RGB'); d = ImageDraw.Draw(im)
for a, b in V.items():
    T = b.get('taban') or [(b['yer'][0]+22*np.cos(k), b['yer'][1]+22*np.sin(k)) for k in np.linspace(0, 2*np.pi, 12, endpoint=False)]
    if a == 'tcmb': T = [b['yer']]
    if a in ('vakif1','vakif2','B','C','K','L','M','N'): continue
    q = yans(p, [(*t, b['h']) for t in T]); r = yans(p, [(*t, 0) for t in T]); c = 'red' if a in ('halk1','halk2','tcmb') else 'cyan'
    d.line([tuple(v) for v in q]+[tuple(q[0])], fill=c, width=3); [d.line([tuple(u), tuple(v)], fill=c, width=1) for u, v in zip(q, r)]; d.text(tuple(q[0]), a, fill='yellow', font_size=22); print(a, 'çatı px x', q[:,0].min().round(), q[:,0].max().round(), 'y', q[:,1].min().round())
im.save(sys.argv[1], quality=88)
