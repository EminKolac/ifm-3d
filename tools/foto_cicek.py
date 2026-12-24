"""VakıfBank önündeki çiçekli çimin yeri (B16). Kamera kulelerden çözülür, çiçek şeritleri arazi kotuna izdüşürülür.
Fotoğraf: https://commons.wikimedia.org/wiki/File:Vak%C4%B1fbank_genel_m%C3%BCd%C3%BCrl%C3%BC%C4%9F%C3%BC.jpg (yalnız ölçüldü, depoda yok). Okumalar 905x1300 karede.
uv run --no-project --with numpy,scipy python tools/foto_cicek.py"""
import json, numpy as np
from scipy.optimize import least_squares
B = json.load(open('src/binalar.json'))['bina']; dm = json.load(open('src/veri.json'))['dem']; W, H = 905, 1300
def kot(x, y):
    i, j = np.clip((x-dm['x'])/dm['adim'], 0, dm['nx']-1.01), np.clip((y-dm['y'])/dm['adim'], 0, dm['ny']-1.01); a, b = int(i), int(j); u, v = i-a, j-b; h = lambda p, q: dm['h'][q*dm['nx']+p]/10
    return (h(a, b)*(1-u)+h(a+1, b)*u)*(1-v)+(h(a, b+1)*(1-u)+h(a+1, b+1)*u)*v
def eks(p):
    yaw, pit = p[3], p[4]; ile = np.array([np.sin(yaw)*np.cos(pit), np.cos(yaw)*np.cos(pit), np.sin(pit)]); sag = np.array([np.cos(yaw), -np.sin(yaw), 0]); return ile, sag, np.cross(sag, ile)
def yans(p, X):
    d = np.asarray(X, float)-p[:3]; ile, sag, ust = eks(p); w = np.maximum(d@ile, 1); a, b = p[6]*(d@sag)/w, -p[6]*(d@ust)/w; c, s = np.cos(p[5]), np.sin(p[5]); return np.stack([W/2+a*c-b*s, H/2+a*s+b*c], -1)
hk = [(*q, B['halk1']['h']) for q in B['halk1']['taban']]; bb = lambda a, h: [(B[a]['yer'][0]+22*np.cos(t), B[a]['yer'][1]+22*np.sin(t), h) for t in np.linspace(0, 6.2, 24)]
def hata(p):
    t = yans(p, [(*B['tcmb']['yer'], B['tcmb']['h'])])[0]; v = yans(p, bb('vakif1', B['vakif1']['h'])); u = yans(p, bb('vakif2', B['vakif2']['h'])); h = yans(p, hk)
    return np.array([t[0]-288, t[1]-388, v[:, 0].mean()-486, v[:, 1].mean()-270, u[:, 0].mean()-630, u[:, 1].mean()-675, h[:, 0].max()-160, (p[2]-kot(p[0], p[1])-1.8)*8])
en = None
for x in (-350, -250, -150, -80):
    for y in (-500, -400, -320, -250):
        for f in (700, 1000, 1400):
            r = least_squares(hata, [x, y, -5, np.arctan2(-60-x, -70-y), .3, 0, f], x_scale=[100, 100, 10, .1, .1, .05, 300], loss='soft_l1', f_scale=8, max_nfev=300)
            if en is None or r.cost < en.cost: en = r
p = en.x; print('kamera', p.round(2), 'uyum', hata(p).round(1), 'en büyük', np.abs(hata(p)).max().round(1))
def yere(u, v):
    a0, b0 = u-W/2, v-H/2; c, s = np.cos(p[5]), np.sin(p[5]); a, b = a0*c+b0*s, -a0*s+b0*c; ile, sag, ust = eks(p); d = ile+sag*a/p[6]-ust*b/p[6]; d /= np.linalg.norm(d)
    for t in np.arange(3, 300, .25):
        q = p[:3]+d*t
        if q[2] < kot(q[0], q[1]): return q.round(1).tolist()
for ad, n in {'sarı-turuncu şerit': [(410, 1055), (520, 1072), (640, 1080), (760, 1066), (900, 1058)], 'beyaz çiçekli şerit': [(370, 1130), (500, 1135), (640, 1142), (800, 1130), (900, 1115)], 'yol kenarı çit': [(150, 1195), (400, 1205), (700, 1225)], 'afiş': [(385, 1000), (900, 1025)], 'sarmaşık': [(20, 1180), (230, 1080)]}.items(): print(ad, [yere(*q) for q in n])
