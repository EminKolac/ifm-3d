"""Yol kenarındaki gerçek kayıtlar (OSM, 25 Ara 2026) -> src/yol.json. Çalıştır: uv run --no-project --with shapely python tools/yol_kenari.py
Yol ve bina geometrisine dokunmaz; onlar data/ham/osm.json ile hazirla.py'den gelir. İşletme adları yazılmaz, yalnız türü alınır."""
import json, math
from shapely.geometry import LineString, Point, Polygon
from shapely import STRtree
LA, LO = 41.0005, 29.1115; KX, KY = 111320 * math.cos(math.radians(LA)), 110950
xy = lambda p: ((p['lon'] - LO) * KX, (p['lat'] - LA) * KY)
V = json.load(open('src/veri.json')); E = json.load(open('data/ham/yol_kenari_osm.json'))['elements']
cift = lambda d: [(d[i] / 10, d[i + 1] / 10) for i in range(0, len(d), 2)]
guv = Polygon(cift(V['guverte'])).buffer(0); ic = lambda x, y: abs(x) < 1090 and abs(y) < 900 and not guv.contains(Point(x, y))
Y = [LineString([(d[i] / 10, d[i + 1] / 10) for i in range(4, len(d), 3)]) for d in V['yollar']]
GEN = 'motorway trunk primary secondary tertiary residential unclassified living_street service motorway_link trunk_link primary_link secondary_link tertiary_link pedestrian footway path cycleway steps'.split()
# yol adı ve kaldırım etiketi: orta noktası çakışan, aynı sınıftan OSM yolu
W = [(e, LineString([xy(p) for p in e['geometry']])) for e in E if e['type'] == 'way' and e.get('tags', {}).get('highway') in GEN and len(e.get('geometry', [])) > 1]; T = STRtree([l for _, l in W])
adlar, ad, kal = [], [], []
for d, l in zip(V['yollar'], Y):
    o = l.interpolate(.5, normalized=True); en = None
    for i in T.query(o.buffer(3)):
        e, k = W[i]
        if GEN.index(e['tags']['highway']) == d[0] and k.distance(o) < 1.5 and (en is None or k.distance(o) < en[0]): en = (k.distance(o), e['tags'], k)
    n = en and en[1].get('name'); adlar += [n] if n and n not in adlar else []
    s = en and en[1].get('sidewalk'); s = {'both': 3, 'right': 1, 'left': 2, 'no': 0}.get(s, -1)
    if s in (1, 2) and en[2].project(Point(l.coords[0])) > en[2].project(Point(l.coords[-1])): s = 3 - s
    ad.append(adlar.index(n) if n else -1); kal.append(s)
ana = [i for i, d in enumerate(V['yollar']) if d[0] <= 13]; TY = STRtree([Y[i] for i in ana])
def yola(x, y, enc=14):
    i = TY.nearest(Point(x, y)); l = Y[ana[i]]; return None if l.distance(Point(x, y)) > enc else (ana[i], round(l.project(Point(x, y)), 1))
N = {k: [] for k in 'durak gecit isik pano direk kapi'.split()}
for e in E:
    t = e.get('tags', {})
    if e['type'] != 'node': continue
    x, y = xy(e); h = t.get('highway'); q = [round(x, 1), round(y, 1)]
    if not ic(x, y): continue
    if h == 'bus_stop' and yola(x, y): N['durak'].append(q + [t.get('name', '')])
    elif h == 'crossing' and t.get('crossing') != 'unmarked' and t.get('crossing:markings') != 'no' and yola(x, y, 2): N['gecit'].append(list(yola(x, y, 2)))
    elif h == 'traffic_signals' and yola(x, y, 6): N['isik'].append(list(yola(x, y, 6)))
    elif h == 'street_lamp': N['direk'].append(q)
    elif t.get('advertising'): N['pano'].append(q + [0 if t['advertising'] == 'billboard' else 1])
    elif t.get('barrier') in ('lift_gate',) and yola(x, y, 5): N['kapi'].append(q + [yola(x, y, 5)[0]])
CT = dict(guard_rail=0, fence=1, wall=2, retaining_wall=3); cit = []
for e in E:
    c = CT.get(e.get('tags', {}).get('barrier'))
    if c is None or e['type'] != 'way': continue
    l = LineString([xy(p) for p in e['geometry']]).simplify(.3); h = e['tags'].get('height')
    try: h = float(h.replace('m', ''))
    except (AttributeError, ValueError): h = 0
    if ic(*l.interpolate(.5, normalized=True).coords[0]): cit.append([c, round(h * 10)] + [round(v * 10) for a in l.coords for v in a])
# dükkân türü: en yakın şehir binasının yola bakan duvarına konur
TUR = {'pharmacy': 'ECZANE', 'restaurant': 'RESTORAN', 'cafe': 'KAFE', 'fast_food': 'BÜFE', 'bank': 'BANKA', 'post_office': 'POSTANE', 'supermarket': 'MARKET', 'convenience': 'BAKKAL', 'bakery': 'FIRIN', 'pastry': 'PASTANE', 'hairdresser': 'KUAFÖR', 'clothes': 'GİYİM', 'books': 'KİTAP', 'butcher': 'KASAP', 'greengrocer': 'MANAV', 'optician': 'OPTİK', 'jewelry': 'KUYUMCU', 'mobile_phone': 'TELEFON', 'florist': 'ÇİÇEKÇİ', 'hardware': 'NALBUR', 'furniture': 'MOBİLYA', 'car_repair': 'OTO SERVİS', 'school': 'OKUL', 'kindergarten': 'ANAOKULU', 'clinic': 'KLİNİK', 'dentist': 'DİŞ HEKİMİ', 'veterinary': 'VETERİNER'}
B = [Polygon(cift(b[2:])).buffer(0) for b in V['sehir']]; TB = STRtree(B); tabela, dolu = [], []
for e in E:
    t = e.get('tags', {}); a = TUR.get(t.get('amenity')) or TUR.get(t.get('shop'))
    if not a: continue
    g = [e] if e['type'] == 'node' else e.get('geometry') or [p for m in e.get('members', []) for p in m.get('geometry', [])]
    if not g: continue
    p = [xy(q) for q in g]; x, y = sum(q[0] for q in p) / len(p), sum(q[1] for q in p) / len(p)
    if not ic(x, y): continue
    i = TB.nearest(Point(x, y))
    if B[i].distance(Point(x, y)) > 6 or B[i].geom_type != 'Polygon': continue
    r = B[i].exterior; c = list(r.coords); yy = Point(x, y); en = None
    for u, v in zip(c, c[1:]):
        L = math.dist(u, v)
        if L < 4.5: continue
        s = LineString([u, v]); k = s.project(yy); k = min(L - 2.2, max(2.2, k)); m = s.interpolate(k); d = m.distance(yy) + .8 * Y[ana[TY.nearest(m)]].distance(m)
        nx, ny = (v[1] - u[1]) / L, (u[0] - v[0]) / L
        if B[i].contains(Point(m.x + nx * .3, m.y + ny * .3)): nx, ny = -nx, -ny
        if en is None or d < en[0]: en = (d, m.x, m.y, math.degrees(math.atan2(ny, nx)))
    if en and all(math.dist(en[1:3], q) > 4.6 for q in dolu): dolu.append(en[1:3]); tabela.append([round(en[1], 1), round(en[2], 1), round(en[3]), i, a])
J = dict(adlar=adlar, ad=ad, kal=kal, **N, cit=cit, tabela=tabela)
json.dump(J, open('src/yol.json', 'w'), default=int, ensure_ascii=False, separators=(',', ':'))
print('adlı yol', sum(a >= 0 for a in ad), '/', len(ad), 'ayrı ad', len(adlar), 'kaldırım etiketi', sum(k >= 0 for k in kal), {k: len(v) for k, v in N.items()}, 'çit', len(cit), 'tabela', len(tabela))
