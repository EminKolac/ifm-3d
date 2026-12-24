"""OSM + yükselti -> src/veri.json. Çalıştır: uv run --no-project --with shapely,numpy,pillow python tools/hazirla.py"""
import json, math, random, subprocess, os, heapq
import numpy as np
from PIL import Image, ImageDraw
from shapely.geometry import Polygon, LineString, Point, box
from shapely.ops import unary_union
from shapely import STRtree
LA, LO = 41.0005, 29.1115
KX, KY = 111320 * math.cos(math.radians(LA)), 110950
ALAN = box(-1100, -900, 1180, 1020)
xy = lambda p: ((p['lon'] - LO) * KX, (p['lat'] - LA) * KY)
E = json.load(open('data/ham/osm.json'))['elements']
KAMPUS = {883278828, 922036225, 922036226, 922036227, 922036228, 922036229, 922036232, 1132948418, 1132948419, 1238012472, 1238012473,
          1303755060, 883281924, 883281925, 883281926, 922036223, 1132948420, 1312251985, 1312251986, 1312251998, 1312251999, 1312252000,
          1312252001, 1312252006, 883278829, 883278833, 1312247160}
ZEMIN = {1312251978, 1303755061, 1312251981, 946800954, 1595630505, 1595630506, 828868524}

def sayi(s):
    try: return float(str(s).replace('m', '').split(';')[0])
    except ValueError: return None
def halka(e):
    if e['type'] == 'way': return [e.get('geometry', [])]
    return [m['geometry'] for m in e.get('members', []) if m.get('role') == 'outer' and 'geometry' in m]
def cokgen(g):
    if len(g) < 4: return None
    p = Polygon([xy(q) for q in g]).buffer(0)
    if p.geom_type == 'MultiPolygon': p = max(p.geoms, key=lambda a: a.area)
    return p if p.area > 12 else None
def duz(p, k=10): return [round(v * k) for q in list(p.exterior.coords)[:-1] for v in q]

# --- yükselti (AWS Terrain Tiles, terrarium)
Z = 13
def karo(la, lo):
    n = 2 ** Z; r = math.radians(la)
    return (lo + 180) / 360 * n, (1 - math.asinh(math.tan(r)) / math.pi) / 2 * n
x0, y0 = map(int, karo(41.0145, 29.093)); x1, y1 = map(int, karo(40.988, 29.130))
M = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256))
for ty in range(y0, y1 + 1):
    for tx in range(x0, x1 + 1):
        f = f'data/ham/dem_{Z}_{tx}_{ty}.png'
        if not os.path.exists(f): subprocess.run(['curl', '-sf', '-o', f, f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{tx}/{ty}.png'], check=True)
        a = np.asarray(Image.open(f).convert('RGB')).astype(float)
        M[(ty - y0) * 256:(ty - y0 + 1) * 256, (tx - x0) * 256:(tx - x0 + 1) * 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
def yumusat(a, s):
    r = int(s * 3); k = np.exp(-np.arange(-r, r + 1) ** 2 / (2 * s * s)); k /= k.sum()
    for ax in (0, 1): a = np.apply_along_axis(lambda v: np.convolve(np.pad(v, r, 'edge'), k, 'valid'), ax, a)
    return a
M = yumusat(M, 4)
ADIM, GX, GY, NX, NY = 25, -1200, -1000, 98, 86
H = np.zeros((NY, NX))
for j in range(NY):
    for i in range(NX):
        a, b = karo(LA + (GY + j * ADIM) / KY, LO + (GX + i * ADIM) / KX); a = (a - x0) * 256; b = (b - y0) * 256
        i0, j0 = int(np.clip(a, 0, M.shape[1] - 2)), int(np.clip(b, 0, M.shape[0] - 2)); u, v = min(1, max(0, a - i0)), min(1, max(0, b - j0))
        H[j, i] = (M[j0, i0] * (1 - u) + M[j0, i0 + 1] * u) * (1 - v) + (M[j0 + 1, i0] * (1 - u) + M[j0 + 1, i0 + 1] * u) * v

ad = {e['id']: e for e in E if e['type'] == 'way'}
kam = {i: cokgen(ad[i]['geometry']) for i in KAMPUS | ZEMIN}
BV = json.load(open('src/binalar.json'))            # uydu ölçümü (tools/binalar.py)
ty = BV['bina']['tcmb']['yer']
hepsi = unary_union([Polygon(q).buffer(0) for q in [BV['meydan']['kuzey'], *BV['meydan']['ek']]] + [kam[i] for i in ZEMIN | {1238012473, 1303755060} if i != 828868524] + [Polygon(b['taban']).buffer(3) for b in BV['bina'].values() if 'taban' in b] + [Polygon(k['p']).buffer(2) for k in BV['kaide'].values()]
    + [Point(*BV['bina'][a]['yer']).buffer(32) for a in ('ziraat1', 'ziraat2', 'vakif1', 'vakif2')] + [Polygon([(ty[0] + 70, ty[1]), (ty[0], ty[1] + 70), (ty[0] - 70, ty[1]), (ty[0], ty[1] - 70)])])
g = hepsi.buffer(24, join_style=2).buffer(-20, join_style=2).simplify(1.5)
guverte = max(g.geoms, key=lambda a: a.area) if g.geom_type == 'MultiPolygon' else g
guverte = Polygon(guverte.exterior)
# C bloğunun önündeki taş teras (9 Haz 2025 uydu karesi); güverte dışında kalınca çukur görünüyordu
guverte = unary_union([guverte, Polygon([(-71.6, -176), (-5, -176), (-23, -212), (-26, -210)]).buffer(.05)])
# çevre yolu güverte duvarının içinden geçmesin
YG = dict(primary=10.5, secondary=9, tertiary=8, residential=6.5, unclassified=6.5)
kes = []
for e in E:
    t = e.get('tags', {})
    if t.get('highway') not in YG or 'geometry' not in e or t.get('tunnel') not in (None, 'no') or t.get('covered') == 'yes' or t.get('layer', '0').startswith('-'): continue
    l = LineString([xy(p) for p in e['geometry']]); ic = l.intersection(guverte).length
    if 0 <= ic <= .5 * l.length and l.distance(guverte) < 8: kes.append(l.buffer(YG[t['highway']] / 2 + 1.5))
eski = guverte.area; guverte = guverte.difference(unary_union(kes)).buffer(-2, join_style=2).buffer(2, join_style=2)
guverte = max(guverte.geoms, key=lambda a: a.area) if guverte.geom_type == 'MultiPolygon' else guverte
guverte = Polygon(guverte.exterior).simplify(.4); print('yola taşan güverte', round(eski - guverte.area), 'm2')
print('güverte alanı', round(guverte.area), 'ham yükselti kampüste', round(H[int(1100 / 25), int(1050 / 25)], 1))
KOT = 83.9                                     # meydan kotu; kampüs çevresinde zemin 6,5 m aşağıda
for j in range(NY):
    for i in range(NX):
        d = guverte.distance(Point(GX + i * ADIM, GY + j * ADIM)); w = max(0, min(1, 1 - (d - 40) / 160)); w = w * w * (3 - 2 * w)
        H[j, i] = (H[j, i] - KOT) * (1 - w) - 6.5 * w

yeni = unary_union([Polygon(b['taban']) for b in BV['bina'].values() if 'taban' in b] + [Polygon(k['p']) for k in BV['kaide'].values()])
# --- şehir binaları
random.seed(7); sehir = []; sp = []
for e in E:
    t = e.get('tags', {})
    if 'building' not in t or e['id'] in KAMPUS or e['id'] in ZEMIN or t.get('layer', '0').startswith('-'): continue
    for r in halka(e):
        p = cokgen(r)
        if not p or not ALAN.contains(p.centroid): continue
        if p.intersection(guverte).area > .4 * p.area or p.intersection(yeni).area > 20: continue      # ölçülen binayla çakışan eski çizim
        p = p.simplify(.4); lv = sayi(t.get('building:levels')); h = sayi(t.get('height')) or (lv and lv * 3.2 + 1.5); bilinen = 1 if h else 0
        if not h: h = (4 + random.random() * 3 if p.area < 90 else 12 + random.random() * 6 if p.area < 700 else 11 + random.random() * 8) if t['building'] not in ('roof', 'garage', 'shed') else 4
        sehir.append([round(h * 10), bilinen] + duz(p)); sp.append(p)
print('şehir', len(sehir), 'yüksekliği kayıtlı', sum(s[1] for s in sehir))

# --- yollar: köprüler çizge uzaklığıyla yükselir
GEN = dict(motorway=14.5, trunk=11, primary=10.5, secondary=9, tertiary=8, residential=6.5, unclassified=6.5, living_street=5.5, service=4.5,
           motorway_link=6.5, trunk_link=6, primary_link=6, secondary_link=6, tertiary_link=6, pedestrian=5, footway=2, path=1.6, cycleway=2.2, steps=2.4)
dug = {}; kom = {}; ham = []
for e in E:
    t = e.get('tags', {}); c = t.get('highway')
    if c not in GEN or t.get('tunnel') not in (None, 'no') or t.get('covered') == 'yes' or t.get('layer', '0').startswith('-') or 'geometry' not in e or t.get('area') == 'yes': continue
    q = [xy(p) for p in e['geometry']]
    l = LineString(q)
    if not l.intersects(ALAN) or l.length < 4: continue
    if l.intersection(guverte).length > .5 * l.length: continue
    n = max(1, int(l.length // 14)); q = [l.interpolate(k / n, normalized=True).coords[0] for k in range(n + 1)] if n > len(q) else q
    kp = t.get('bridge') not in (None, 'no'); sn = sayi(t.get('lanes')); w = GEN[c]
    if sn and c in ('motorway', 'trunk', 'primary', 'secondary'): w = sn * 3.5 + 1.2
    an = [(round(a, 1), round(b, 1)) for a, b in q]
    for a, b in zip(an, an[1:]):
        d = math.dist(a, b); kom.setdefault(a, []).append((b, d)); kom.setdefault(b, []).append((a, d))
    if kp:
        for a in an: dug[a] = 0
    ham.append((c, w, an, t.get('oneway') == 'yes' or c == 'motorway', kp))
pq = [(0, a) for a in dug]
while pq:
    d, a = heapq.heappop(pq)
    if d > dug.get(a, 1e9) or d > 120: continue
    for b, u in kom[a]:
        if d + u < dug.get(b, 1e9): dug[b] = d + u; heapq.heappush(pq, (d + u, b))
def yuk(a):
    w = max(0, 1 - dug.get(a, 1e9) / 120); return 6.2 * w * w * (3 - 2 * w)
SIN = list(GEN); yollar = [[SIN.index(c), round(w * 10), int(tek), int(kp)] + [round(v * 10) for a in an for v in (a[0], a[1], yuk(a))] for c, w, an, tek, kp in ham]
print('yol', len(yollar))

# --- yeşil alan ve ağaç
YES = {'landuse': ('grass', 'forest', 'recreation_ground', 'village_green', 'meadow', 'cemetery', 'flowerbed'), 'leisure': ('park', 'garden', 'golf_course', 'pitch'), 'natural': ('wood', 'scrub', 'grassland')}
yes = []
for e in E:
    t = e.get('tags', {}); k = next((k for k, v in YES.items() if t.get(k) in v), None)
    if not k or 'geometry' not in e: continue
    p = cokgen(e['geometry'])
    if not p: continue
    p = p.intersection(ALAN).difference(guverte)
    for q in getattr(p, 'geoms', [p]):
        if q.geom_type == 'Polygon' and q.area > 40: yes.append((Polygon(q.exterior).simplify(.8), t[k]))
eng = STRtree([LineString(an).buffer(w / 2 + 1.5) for c, w, an, *_ in ham] + [p.buffer(2.5) for p in sp] + [guverte.buffer(3)])
OR = json.load(open('data/ham/ortu.json'))          # tools/ortu.py: WorldCover + ağaç boyu (açık veri)
MY = BV['meydan']                                   # elle okunan meydan noktaları (tools/izler.py)
engA = STRtree([LineString(an).buffer(w / 2 + .6) for c, w, an, *_ in ham] + [p.buffer(.8) for p in sp] + [guverte.buffer(2)])
def bos(p): return not len(engA.query(p, predicate='intersects'))
agac = [[*a, 0] for a in OR['agac'] if ALAN.contains(Point(a[:2])) and bos(Point(a[:2]))]
# ağaçlık alanların sınırı elle, içindeki ağaçların yeri üretilir (sabit tohum)
import random; rs = random.Random(7); dolu_ = {}
for a in agac: dolu_.setdefault((a[0] // 6, a[1] // 6), 1)
def serp(p, adim, h0, h1, oran=1):
    x0, y0, x1, y1 = p.bounds; x = x0
    while x < x1:
        y = y0
        while y < y1:
            a, b = x + rs.random() * adim, y + rs.random() * adim; q = Point(a, b)
            if rs.random() < oran and not dolu_.get((a // 6, b // 6)) and p.contains(q) and bos(q): agac.append([round(a, 1), round(b, 1), round(rs.uniform(h0, h1), 1), 1])
            y += adim
        x += adim
for t, q in MY['orman']: serp(Polygon(q).buffer(0).intersection(ALAN), *dict(o=(7, 4.5, 10), f=(9, 2.4, 3.6), c=(13, 2.5, 5))[t])
# konut bahçeleri: yapı çevresindeki yeşil, uyduda görülen genel yoğunlukta
for p in sp:
    if 60 < p.area < 1500: serp(p.buffer(6).difference(p.buffer(1.2)), 6, 3.5, 7.5, .3)
print('ağaç', len(agac), 'üretilen', sum(a[3] for a in agac))
yolk = unary_union([LineString(an).buffer(w / 2 + .3) for c, w, an, *_ in ham if LineString(an).distance(guverte) < 260])
P_ = lambda q: Polygon(q).buffer(0); ayri = lambda u, en: [t for t in getattr(u, 'geoms', [u]) if t.geom_type == 'Polygon' and t.area > en]
cukur = unary_union([P_(q) for q in MY['cukur']]); ic_ = guverte.buffer(-1)
bina_ = unary_union([P_(b['taban']) for b in BV['bina'].values() if 'taban' in b] + [P_(k['p']) for k in BV['kaide'].values()] + [P_(q) for q in MY['pavyon2']] + [P_(q['p']) for q in MY['yapi']] + [P_(q['p']) for q in MY['pavyon']])
bahce = []
for q in map(P_, MY['bahce']):
    bahce += ayri(q.intersection(ic_).difference(cukur.buffer(.4)).difference(bina_.buffer(.3)), 3)
    yes += [(t, 'elle') for t in ayri(q.difference(guverte).difference(yolk), 12)]
bina_ = bina_.union(unary_union([P_(q[0]) for q in MY['duz']])); bahce = [t for q in bahce for t in ayri(q.difference(bina_), 3)]
def deliksiz(p):                                     # dışa aktarımda delik taşınmaz: deliğin ortasından ikiye böl
    if not p.interiors: return [p]
    x = Polygon(p.interiors[0]).centroid.x; a, b, c, d = p.bounds
    return [u for k in (Polygon([(a-1, b-1), (x, b-1), (x, d+1), (a-1, d+1)]), Polygon([(x, b-1), (c+1, b-1), (c+1, d+1), (x, d+1)])) for t in ayri(p.intersection(k), 3) for u in deliksiz(t)]
bahce = [u for q in bahce for u in deliksiz(q)]
asf = [t for q in MY['yol'] for t in ayri(P_(q).intersection(ic_).difference(cukur.buffer(.6)).difference(bina_).difference(unary_union(bahce)), 20)]; asf = [u for q in asf for u in deliksiz(q)]
magac = [a for a in MY['agac'] if guverte.contains(Point(a[:2])) and not bina_.contains(Point(a[:2])) and not cukur.contains(Point(a[:2]))]
agac += [[*a[:3], 0] for a in MY['agac'] if not guverte.contains(Point(a[:2]))]
print('bahçe', len(bahce), 'yol yüzeyi', len(asf), 'meydan ağacı', len(magac), '/', len(MY['agac']), 'avlu güverte içinde', [round(P_(q).intersection(guverte).area / P_(q).area, 2) for q in MY['cukur']], 'pavyon2', [round(P_(q).intersection(guverte).area / P_(q).area, 2) for q in MY['pavyon2']])
print('yeşil', len(yes), 'ağaç', len(agac))
out = dict(dem=dict(adim=ADIM, x=GX, y=GY, nx=NX, ny=NY, h=[round(v * 10) for v in H.ravel()]), guverte=duz(guverte),
           kampus={str(i): duz(p) for i, p in kam.items()}, sehir=sehir, yollar=yollar, yesil=[duz(p) for p, k in yes], agac=[round(v) for q in agac for v in (q[0], q[1], q[2] * 10)], orman=[[t, *duz(Polygon(q))] for t, q in MY['orman']], asfalt=[duz(p.simplify(.6)) for p in asf], ortu={k: OR['wc'][k] for k in ('adim', 'x', 'y', 'nx', 'ny', 'v')}, bahce=[duz(p) for p in bahce], magac=[round(v, 1) for q in magac for v in (*q[:3], q[3] if len(q) > 3 else 1)])
json.dump(out, open('src/veri.json', 'w'), separators=(',', ':'))
W = Image.new('RGB', (1400, 1180), '#ddd'); D = ImageDraw.Draw(W); S = lambda q: ((q[0] + 1100) * .61, (1020 - q[1]) * .61)
for p, _ in yes: D.polygon([S(q) for q in p.exterior.coords], fill='#9c8')
for c, w, an, *_ in ham: D.line([S(q) for q in an], fill='#666' if w > 3 else '#bbb', width=max(1, int(w * .6)))
for p in sp: D.polygon([S(q) for q in p.exterior.coords], fill='#c96')
D.polygon([S(q) for q in guverte.exterior.coords], fill='#fff', outline='red')
for i, p in kam.items():
    if i in KAMPUS: D.polygon([S(q) for q in p.exterior.coords], fill='#47a'); D.text(S(p.centroid.coords[0]), str(i)[-4:], fill='black')
W.save('data/ham/plan.png')
