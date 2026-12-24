"""Uydu karesinden bina ölçümü (Esri World Imagery, 9 Haz 2025, 0,34 m). Kareler depoda tutulmaz; yalnız okunan köşeler durur.
Çatı köşeleri piksel; 'dip' aynı düşey kenarın çatı ve yer uçları. Yatma/yükseklik oranı K, yüksekliği yayımlanmış kulelerden bulunur.
Kullanım: python tools/uydu_olc.py [kare klasörü -> üstüne çizim]"""
import json, math, sys
LA, LO, KX, KY = 41.0005, 29.1115, 111320*math.cos(math.radians(41.0005)), 110950
KARE = {'A': (29.1110, 41.0010, 0.0045), 'B': (29.1072, 41.0019, 0.0045), 'C': (29.1050, 41.0044, 0.0045), 'D': (29.1078, 41.00352, 0.0036)}
def m(k, p): lo, la, g = KARE[k]; s = g*KX/1036; return ((lo-LO)*KX+p[0]*s, (la-LA)*KY-(p[1]-12)*s)
def px(k, q): lo, la, g = KARE[k]; s = g*KX/1036; return ((q[0]-(lo-LO)*KX)/s, ((la-LA)*KY-q[1])/s+12)
# ad: kare, çatı köşeleri, (çatı ucu, yer ucu, yer ucunun kotu m) , yayımlanmış yükseklik
B = {
 'halk1': ('B', [(340,447),(412,505),(318,627),(243,558)], ((318,627),(515,657),0), 208),
 'halk2': ('D', [(742,733),(828,812),(740,935),(652,825)], ((740,935),(880,975),33), 156),
 'vakif1': ('B', None, ((626,603),None,0), 221), 'vakif2': ('B', None, ((843,450),None,0), 152),
 'ziraat1': ('B', None, ((72,288),None,0), 219.2), 'ziraat2': ('C', None, ((570,825),None,0), 193.5), 'tcmb': ('D', None, ((362,535),None,0), 354),
 'G': ('C', [(118,115),(265,115),(265,220),(118,220)], None, None), 'borsa': ('C', [(310,98),(465,98),(465,208),(310,208)], ((465,208),(555,218),25), None),
 'I': ('C', [(420,263),(578,263),(578,370),(420,370)], ((578,370),(660,378),0), None), 'J': ('C', [(668,387),(737,460),(640,572),(562,497)], ((737,460),(836,472),0), None),
 'F': ('C', [(52,455),(208,455),(208,575),(110,575),(62,520)], None, None), 'E': ('C', [(270,453),(408,453),(408,572),(270,572)], ((408,572),(440,577),30), None),
 'D': ('C', [(430,597),(505,597),(550,640),(435,760),(358,685)], None, None), 'kuveyt': ('D', [(275,385),(355,455),(245,600),(150,512)], None, None),
 'K': ('A', [(250,200),(291,240),(195,345),(135,312)], None, None), 'L': ('A', [(290,315),(392,403),(542,403),(545,470),(375,472),(245,358)], ((545,470),(597,478),0), None),
 'M': ('A', [(638,443),(780,513),(755,575),(613,508)], ((780,513),(820,519),0), None), 'N': ('A', [(788,542),(838,560),(778,690),(625,748),(613,688),(742,642)], None, None),
 'B': ('A', None, ((148,630),(225,638),0), None), 'C': ('A', None, ((332,795),(412,802),0), None),
}
kal = []
for a in ('halk1', 'halk2'):
    k, _, (u, d, z), h = B[a]; p, q = m(k, u), m(k, d); kal.append((math.dist(p, q)/(h-z), (q[0]-p[0])/(h-z), (q[1]-p[1])/(h-z)))
# kalibrasyon yalnız iki Halk kulesiyle; Vakıf ve Ziraat bağımsız sınama
KX_, KY_ = (sum(c[i] for c in kal)/len(kal) for i in (1, 2)); K = math.hypot(KX_, KY_)
if __name__ == '__main__':
    print('oran', [round(c[0], 3) for c in kal], 'ortalama', round(K, 3), 'yön', round(KX_, 3), round(KY_, 3))
    O = json.load(open('src/veri.json'))['kampus']
    def orta(i): a = O[i]; n = len(a)//2; P = [(a[2*j]/10, a[2*j+1]/10) for j in range(n)]; A = sum(P[j][0]*P[(j+1)%n][1]-P[(j+1)%n][0]*P[j][1] for j in range(n)); return tuple(sum((P[j][c]+P[(j+1)%n][c])*(P[j][0]*P[(j+1)%n][1]-P[(j+1)%n][0]*P[j][1]) for j in range(n))/(3*A) for c in (0, 1))
    for a, i in (('vakif1', '922036225'), ('vakif2', '922036226'), ('ziraat1', '1132948418'), ('ziraat2', '1132948419'), ('tcmb', '1238012472'), ('halk1', '883278828'), ('halk2', '922036232')):
        k, c, v, h = B[a]; u = v[0] if c is None else tuple(sum(q[j] for q in c)/len(c) for j in (0, 1)); p = m(k, u); t = (p[0]+KX_*h, p[1]+KY_*h); o = orta(i); print(f'{a:8} taban {t[0]:.0f},{t[1]:.0f}  OSM {o[0]:.0f},{o[1]:.0f}  fark {math.dist(t, o):.0f} m')
    for a, (k, c, v, h) in B.items():
        if v and v[1] and not h: p, q = m(k, v[0]), m(k, v[1]); print(f'{a:6} ölçülen yükseklik {math.dist(p, q)/K+v[2]:.0f} m (± {4*KARE[k][2]*KX/1036/K:.0f})')
    if len(sys.argv) > 1:
        from PIL import Image, ImageDraw
        for k in 'ABCD':
            im = Image.open(f'{sys.argv[1]}/{k}.jpg').convert('RGB'); d = ImageDraw.Draw(im)
            for a, (kk, c, v, h) in B.items():
                if kk != k: continue
                if c: d.line(c+[c[0]], fill='red', width=3); d.text(c[0], a, fill='cyan', font_size=26)
                if v and v[1]: d.line([v[0], v[1]], fill='yellow', width=4)
            im.save(f'{sys.argv[1]}/{k}i.jpg', quality=85)
        W = Image.new('RGB', (2080, 2130)); [W.paste(Image.open(f'{sys.argv[1]}/{k}i.jpg'), ((i % 2)*1042, (i//2)*1066)) for i, k in enumerate('ABCD')]; W.save(sys.argv[1]+'/olc.jpg', quality=85)
        im = Image.open(f'{sys.argv[1]}/A.jpg').crop((270, 490, 680, 860)); im.resize((1640, 1480), Image.LANCZOS).save(sys.argv[1]+'/cami.jpg', quality=88)
