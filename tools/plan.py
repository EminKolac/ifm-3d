"""Kampüsün OSM kimlikli planı: hangi bina nerede, ne büyüklükte"""
import json,sys
from PIL import Image, ImageDraw, ImageFont
v=json.load(open('src/veri.json')); K=v['kampus']; f=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf',17)
S=lambda x,y:((x+560)*1.45,(460-y)*1.45); W=Image.new('RGB',(1300,1150),'white'); D=ImageDraw.Draw(W)
def P(a): return [(a[i]/10,a[i+1]/10) for i in range(0,len(a),2)]
D.polygon([S(*q) for q in P(v['guverte'])],fill='#eee',outline='red')
for i,a in K.items():
    p=P(a); n=len(p); A=abs(sum(p[k][0]*p[(k+1)%n][1]-p[(k+1)%n][0]*p[k][1] for k in range(n))/2); cx=sum(q[0] for q in p)/n; cy=sum(q[1] for q in p)/n
    D.polygon([S(*q) for q in p],outline='#147'); D.text(S(cx-25,cy+6),i[-6:],fill='black',font=f); print(i,'merkez',round(cx),round(cy),'taban m2',round(A))
W.save(sys.argv[1])
