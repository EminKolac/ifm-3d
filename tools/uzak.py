"""Uzak şehir: her bina en küçük dikdörtgenine indirilir -> public/uzak.bin (int16: x,y,en,boy,açı*100,taban*10,yükseklik*10) ve kaba arazi.
uv run --no-project --with numpy,pillow python tools/uzak.py"""
import json, math, os, subprocess, numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
LA, LO = 41.0005, 29.1115; KX, KY = 111320 * math.cos(math.radians(LA)), 110950; rs = np.random.default_rng(3); gor = set(); B = []
for k in (1, 2, 3, 4):
    for e in json.load(open(f'data/ham/uzak_{k}.json'))['elements']:
        if e['id'] in gor or len(e.get('geometry', [])) < 4: continue
        gor.add(e['id']); p = np.array([((q['lon'] - LO) * KX, (q['lat'] - LA) * KY) for q in e['geometry']][:-1]); c = p.mean(0)
        if (-1100 < c[0] < 1180 and -900 < c[1] < 1020) or np.hypot(*c) > 5200: continue
        d = np.roll(p, -1, 0) - p; i = np.argmax((d ** 2).sum(1)); a = math.atan2(d[i][1], d[i][0]); R = np.array([[math.cos(a), math.sin(a)], [-math.sin(a), math.cos(a)]]); q = p @ R.T; lo, hi = q.min(0), q.max(0); w, h = hi - lo
        A = abs(np.dot(p[:, 0], np.roll(p[:, 1], 1)) - np.dot(p[:, 1], np.roll(p[:, 0], 1))) / 2
        if A < 90: continue
        s = math.sqrt(A / (w * h)); m = (lo + hi) / 2 @ R; t = e['tags']
        def f(v):
            try: return float(str(v).replace('m', '').split(';')[0])
            except ValueError: return None
        H = f(t.get('height')) or ((f(t.get('building:levels')) or 0) * 3.2 + 1.5 if t.get('building:levels') else rs.uniform(11, 19)); B.append((m[0], m[1], w * s, h * s, a * 100, H * 10, A * H))
B.sort(key=lambda b: -b[6]); B = B[:26000]
Z = 11
def karo(la, lo): n = 2 ** Z; r = math.radians(la); return (lo + 180) / 360 * n, (1 - math.asinh(math.tan(r)) / math.pi) / 2 * n
R = 7000; N = 57; x0, y0 = map(int, karo(LA + R / KY, LO - R / KX)); x1, y1 = map(int, karo(LA - R / KY, LO + R / KX)); ks = [(x, y) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)]
def al(k):
    f = f'data/ham/dem_{Z}_{k[0]}_{k[1]}.png'
    if not os.path.exists(f): subprocess.run(['curl', '-sf', '-m', '30', '-o', f, f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{k[0]}/{k[1]}.png'], check=True)
list(ThreadPoolExecutor(3).map(al, ks)); M = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256))
for x, y in ks: a = np.asarray(Image.open(f'data/ham/dem_{Z}_{x}_{y}.png').convert('RGB')).astype(float); M[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
def kot(x, y): a, b = karo(LA + y / KY, LO + x / KX); i, j = int((a - x0) * 256), int((b - y0) * 256); return max(0, M[max(0, j - 1):j + 2, max(0, i - 1):i + 2].mean()) - 83.9
ad = 2 * R / (N - 1); G = [[kot(-R + i * ad, -R + j * ad) for i in range(N)] for j in range(N)]
def ara(x, y): a, b = (x + R) / ad, (y + R) / ad; i, j = int(a), int(b); u, v = a - i, b - j; return (G[j][i] * (1 - u) + G[j][i + 1] * u) * (1 - v) + (G[j + 1][i] * (1 - u) + G[j + 1][i + 1] * u) * v
bas = np.array([N, R] + [round(v * 10) for r in G for v in r], '<i2'); V = np.array([[b[0], b[1], b[2], b[3], b[4], ara(b[0], b[1]) * 10 - 40, b[5] + 40] for b in B]).round().astype('<i2')
V = V[np.lexsort((V[:, 1] // 400, V[:, 0] // 400))]; os.makedirs('public', exist_ok=True); open('public/uzak.bin', 'wb').write(bas.tobytes() + V.T.tobytes()); print('bina', len(V), 'bayt', bas.nbytes + V.nbytes)
