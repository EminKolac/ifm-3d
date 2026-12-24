import json,subprocess,sys,urllib.parse as u
def ara(q,n=40):
    p=u.urlencode(dict(action='query',generator='search',gsrsearch=q,gsrnamespace=6,gsrlimit=n,prop='imageinfo',iiprop='url|extmetadata|size',iiurlwidth=1280,format='json'))
    r=subprocess.run(['curl','-s','-A','osm-research/1.0 (generic client)','https://commons.wikimedia.org/w/api.php?'+p],capture_output=True,text=True).stdout
    try:return list(json.loads(r).get('query',{}).get('pages',{}).values())
    except Exception:print('HAM:',r[:200]);return []
g={}
for q in sys.argv[1:]:
    s=ara(q);print('==',q,len(s))
    for p in s:
        if p['title'] in g:continue
        i=p['imageinfo'][0];m=i['extmetadata'];g[p['title']]=dict(url=i.get('thumburl'),sayfa=i['descriptionurl'],lisans=m.get('LicenseShortName',{}).get('value'),yazar=m.get('Artist',{}).get('value'),tarih=m.get('DateTimeOriginal',{}).get('value','')[:10])
        print('  ',p['title'][5:80],'|',g[p['title']]['lisans'],'|',g[p['title']]['tarih'])
json.dump(g,open('data/referans/commons.json','w'),ensure_ascii=False,indent=1)
