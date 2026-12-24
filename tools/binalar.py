"""Uydu ölçümü + yayımlanmış kayıtlar -> src/binalar.json. Çalıştır: python3 tools/binalar.py
Taban = çatı köşesi + yükseklik x yatma oranı. h türü: yayin (yayımlanmış), olcum (uyduda ölçülmüş), kat (resmî kat sayısı x ölçülen kat yüksekliği), zayif (dolaylı)"""
import json, math, sys
sys.path.insert(0, 'tools'); from uydu_olc import m, B, K, KX_, KY_, KARE, KX
IFM = 'https://ifm.gov.tr/office-block'; SC = 'https://www.skyscrapercenter.com/'; UY = 'https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9'
def taban(k, c, h): return [[round(p[0]+KX_*h, 1), round(p[1]+KY_*h, 1)] for p in (m(k, q) for q in c)]
def boy(a): k, c, v, h = B[a]; p, q = m(k, v[0]), m(k, v[1]); return math.dist(p, q)/K+v[2]
olc = {a: boy(a) for a in ('borsa', 'I', 'J', 'E', 'L', 'M', 'B')}
RESMI = dict(I=20, J=25, D=28, E=17, F=17, B=19, C=15, K=23, L=16, M=12, N=9, kuveyt=18)
katm = sum(olc[a]/RESMI[a] for a in ('I', 'J', 'E', 'B'))/4      # dört ölçülen blokta ortalama kat
print('kat yüksekliği', round(katm, 2), {a: round(olc[a]/RESMI[a], 2) for a in ('I', 'J', 'E', 'B')})
Y = {'halk1': (208, 46, SC+'building/halk-bank-headquarters-tower-1/42304'), 'halk2': (156, 34, SC+'building/halk-bank-headquarters-tower-2/42305'), 'vakif1': (221.3, 43, SC+'building/vakif-bank-headquarters-tower-1/42302'), 'vakif2': (151.6, 37, SC+'building/vakif-bank-headquarters-tower-2/42303'), 'ziraat1': (219.2, 46, SC+'building/ziraat-tower-i/30597'), 'ziraat2': (193.5, 40, SC+'building/ziraat-tower-ii/30678'), 'tcmb': (353.9, 62, SC+'building/central-bank-of-the-republic-of-turkiye/41146')}
AD = {'halk1': 'Halkbank Genel Müdürlük', 'halk2': 'Halk Kuleleri B', 'vakif1': 'VakıfBank 1', 'vakif2': 'VakıfBank 2', 'ziraat1': 'Ziraat Kulesi 1', 'ziraat2': 'Ziraat Kulesi 2', 'tcmb': 'TCMB Kulesi', 'borsa': 'Borsa Kulesi', 'kuveyt': 'Kuveyt Türk Kulesi'}
# Çatı rengi: görüntüye bakılarak dört malzeme tonuna ayrıldı; pikselden hesaplanmaz
TON = dict(acik='#b3aea1', orta='#aeaa9e', gri='#918f86', koyu='#666a67')
CATI = {a: TON[t] for t, l in dict(acik='borsa vakif1 vakif2 halk1 halk2 ziraat1 ziraat2 kuveyt E F', orta='C M L K B', gri='D G N', koyu='I J').items() for a in l.split()}
from catilar import esya
out = {}
for a, (k, c, v, _) in B.items():
    if a in Y: h, kat, url = Y[a]; tip = 'yayin'
    elif a in olc: h, kat, url, tip = round(olc[a]), RESMI.get(a), UY, 'olcum'
    elif a == 'F': h, kat, url, tip = round(olc['E']), 17, IFM, 'kat'      # E ile aynı resmî kat sayısı
    elif a == 'G': h, kat, url, tip = 83, None, UY, 'zayif'
    else: h, kat, url, tip = round(RESMI[a]*katm), RESMI[a], IFM, 'kat'
    o = dict(arti={'yayin': 0, 'olcum': 4, 'kat': round(h*.1), 'zayif': 15}[tip], ad=AD.get(a, a+' Blok'), h=h, kat=kat, tip=tip, url=url)
    if a in CATI: o['cati'] = CATI[a]
    if esya(a, h): o['esya'] = esya(a, h)
    if a == 'C': c = [(10, 728), (332, 728), (332, 795), (65, 795)]
    if a == 'B': o['osm'] = '1238012473'
    if c: o['taban'] = taban(k, c, h); t = o['taban']; o['yer'] = [round(sum(q[i] for q in t)/len(t)) for i in (0, 1)]
    else: o['yer'] = [round(x) for x in taban(k, [v[0] if a not in ('B',) else (40, 595)], h)[0]]
    out[a] = o
out['tcmb']['yer'] = [round(x) for x in m('D', (766, 598))]      # dört pavyonun ortası: tepe okumasından kesin
P = lambda k, c, h: dict(p=taban(k, c, h), h=h)
kaide = {
 'G': P('C', [(93,122),(305,122),(305,228),(93,228)], 25), 'borsa': P('C', [(440,98),(655,98),(655,220),(440,220)], 25),
 'EF': P('C', [(62,452),(440,437),(668,640),(638,648),(455,545),(440,575),(100,578)], 30), 'D': P('C', [(365,725),(505,600),(640,648),(455,845)], 30), 'EFkopru': P('C', [(208,480),(270,480),(270,568),(208,568)], 8*3.8),
 'halk1': dict(p=[[-205.9,-8.8],[-184.0,11.3],[-107.0,-62.7],[-135.3,-92.2],[-160.3,-68.2],[-160.3,-61.7]], h=33), 'halk2': P('B', [(920,205),(985,262),(905,340),(843,283)], 33), 'K': P('A', [(170,335),(248,385),(178,440),(118,388)], 45),
 'ziraat': P('B', [(235,-25),(300,10),(328,60),(322,95),(290,130),(262,165),(262,215),(300,255),(350,290),(378,330),(375,365),(350,395),(300,410),(240,400),(215,300),(235,220),(215,170),(240,120),(270,80),(225,20)], round(8*katm)),
 'vakif1': P('B', [(655,665),(800,735),(690,865),(560,770)], 10), 'vakif2': P('A', [(150,8),(300,60),(155,172),(72,95)], 10),
}
g = lambda k, x, y: [round(v, 1) for v in m(k, (x, y))]; kr = lambda x, y: g('A', 270+x/4, 490+y/4)      # kr: caminin yakın karesi
# Merkez bahçe: karenin 2,718 kat büyütülmüş (370,70)-(760,390) kesitinde okunan noktalar
M2 = lambda x, y: g('B', 370+x/2.718, 70+y/2.718)
SIRA = [(153,55),(180,78),(205,100),(225,120),(250,148),(273,172),(297,196),(322,222),(345,247),(398,300),(418,322),(437,341),(487,392),(513,415),(537,437),(562,460),(583,482),(602,500),(652,550),(677,572),(700,597),(725,620),(750,645),(775,668),(798,690),(822,712),(848,740),(872,765),(903,795)]
YATAK_AGAC = [(300,90),(345,130),(165,130),(390,370),(490,280),(600,385),(820,595),(865,650),(770,740),(735,705),(205,185)]
YATAK = [[(100,95),(130,90),(345,280),(330,310),(290,310),(200,240),(125,160)],[(205,20),(235,20),(410,190),(390,235),(230,85)],[(435,280),(485,245),(550,290),(480,325)],[(335,395),(385,335),(435,370),(385,440)],[(415,490),(470,420),(610,540),(575,625),(500,570)],[(525,365),(590,345),(735,465),(660,498)],[(605,610),(645,575),(860,770),(855,815),(760,790),(640,680)],[(700,540),(760,520),(975,705),(985,740),(920,750)]]
import izler as iz
meydan = dict(
 pavyon=iz.PAVYON, cukur=iz.CUKUR, kuzey=iz.KUZEY, ada=iz.ADA, bahce=iz.CIM, agac=iz.AGAC, sira=iz.SIRA, orman=iz.ORMAN, dam=iz.DAM, ek=iz.EK, yol=iz.YOL, semsiye=iz.SEMSIYE, pavyon2=iz.PAVYON2,
 yapi=[dict(p=[kr(*q) for q in [(1015,580),(1055,560),(1125,710),(1085,725)]], h=3)], duz=iz.DUZ,
 kubbe=kr(963, 220)+[round(21*KARE['A'][2]*KX/1036, 1)], amfi=g('A', 832, 640))
cami = dict(orta=kr(990, 950), yari=round(math.dist(kr(825, 885), kr(1050, 780))/2, 1), aci=round(math.degrees(math.atan2(*(lambda a, b: (b[1]-a[1], b[0]-a[0]))(kr(825, 885), kr(1050, 780)))), 1),
 onkabuk=[kr(*q) for q in ((800,770),(975,690),(1005,770),(835,850))], minare=kr(830, 885), minareH=round(math.dist(kr(690, 855), kr(830, 885))/K))
print('cami', cami['orta'], cami['yari'], cami['aci'], 'minare', cami['minareH'])
for a, o in out.items(): print(f"{a:8}{o['h']:>6} m  {str(o['kat']):>5} kat  {o['tip']:6} {o['yer']}")
json.dump(dict(goruntu='Esri World Imagery, 9 Haz 2025, 0,34 m', bina=out, kaide=kaide, meydan=meydan, cami=cami), open('src/binalar.json', 'w'), ensure_ascii=False, separators=(',', ':'))
