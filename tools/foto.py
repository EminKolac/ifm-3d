"""Commons araması, yalnız listeler: python3 tools/foto.py "sorgu" ..."""
import json, subprocess, sys, time, urllib.parse as u
for n, q in enumerate(sys.argv[1:]):
    if n: time.sleep(4)
    p = u.urlencode(dict(action='query', generator='search', gsrsearch=q, gsrnamespace=6, gsrlimit=25, prop='imageinfo', iiprop='url|extmetadata|size', iiurlwidth=1280, format='json'))
    r = subprocess.run(['curl', '-s', '-m', '15', '-A', 'osm-research/1.0 (generic client)', 'https://commons.wikimedia.org/w/api.php?' + p], capture_output=True, text=True).stdout
    try: d = json.loads(r)
    except ValueError: print('==', q, 'HATA (sıfır sonuç değil):', r[:80]); continue
    s = d.get('query', {}).get('pages', {}).values(); print('==', q, len(s))
    for x in s: i = x['imageinfo'][0]; print('  ', x['title'][5:75], '|', i['extmetadata'].get('LicenseShortName', {}).get('value'), '|', i['extmetadata'].get('DateTimeOriginal', {}).get('value', '')[:10], '|', i.get('thumburl', ''))
