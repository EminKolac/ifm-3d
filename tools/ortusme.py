"""OSM yol ve bina çizgilerini uydu karelerinin üstüne çizer: konum sınaması"""
import json, sys
sys.path.insert(0, 'tools'); from uydu_olc import px, KARE, LA, LO, KX, KY
from PIL import Image, ImageDraw
E = json.load(open('data/ham/osm.json'))['elements']; S = sys.argv[1]; W = Image.new('RGB', (2080, 1062))
for n, k in enumerate(sys.argv[2:4]):
    im = Image.open(f'{S}/{k}.jpg').convert('RGB'); d = ImageDraw.Draw(im)
    for e in E:
        t = e.get('tags', {}); g = e.get('geometry')
        if not g or e['type'] != 'way': continue
        c = 'yellow' if t.get('highway') in ('motorway','trunk','primary','secondary','tertiary','motorway_link','trunk_link','primary_link','secondary_link','residential','service','unclassified','tertiary_link') else 'red' if 'building' in t or 'building:part' in t else None
        if c: d.line([px(k, ((q['lon']-LO)*KX, (q['lat']-LA)*KY)) for q in g], fill=c, width=3)
    W.paste(im, (n*1042, 0))
W.save(S+'/ort.jpg', quality=86)
