import { cift } from './geo.js';

// Yürüyüş ve sürüşte ekrandaki yardımcılar: dokunmatik kol, mini harita, yaklaşınca açılan yapı kartı
const $ = (i) => document.getElementById(i);

export function kol(tuval, etkin) {
  const K = { x: 0, y: 0, id: null }, el = $('kol'), top = el.firstElementChild, R = 52; let o = [0, 0];
  const koy = () => { top.style.transform = `translate(${K.x * R}px,${-K.y * R}px)`; }, birak = () => { K.id = null; K.x = K.y = 0; el.classList.remove('tut'); el.style.left = el.style.top = ''; koy(); };
  const bas = (e) => { if (!etkin() || K.id !== null || e.pointerType === 'mouse' || e.clientX > innerWidth * 0.5) return false; K.id = e.pointerId; o = [Math.max(R + 12, e.clientX), Math.min(innerHeight - R - 12, e.clientY)]; el.style.left = `${o[0]}px`; el.style.top = `${o[1]}px`; el.classList.add('tut'); git(e); return true; };
  const git = (e) => { if (e.pointerId !== K.id) return false; let x = (e.clientX - o[0]) / R, y = (o[1] - e.clientY) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } K.x = l < 0.12 ? 0 : x; K.y = l < 0.12 ? 0 : y; koy(); return true; };
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) tuval.addEventListener(t, (e) => { if (e.pointerId === K.id) birak(); });
  return Object.assign(K, { bas, git, birak });
}

// Basılı tutulan düğme; parmak kayınca da bırakılır
export function basili(id, f) { const e = $(id); e.addEventListener('pointerdown', (q) => { q.preventDefault(); e.setPointerCapture(q.pointerId); e.classList.add('bas'); f(true); }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(t, () => { e.classList.remove('bas'); f(false); }); e.addEventListener('contextmenu', (q) => q.preventDefault()); }

export function harita(veri, hat, yapilar) {
  const el = $('harita'), t = el.getContext('2d'), O = 1.5, Y = 1300, taban = document.createElement('canvas'), oran = Math.min(2, devicePixelRatio), B = 132; el.width = el.height = B * oran; let hazir = false, say = 0, yakin = 1, simdiki = 1; const degis = () => { yakin = yakin === 1 ? 0.45 : yakin < 1 ? 1.9 : 1; };   // tıkla ya da Enter: uzak, yakın, olağan
  el.addEventListener('click', degis); el.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); degis(); } });
  const kur = () => { hazir = true; taban.width = taban.height = Y * 2 / O; const c = taban.getContext('2d'), P = (x, z) => [(x + Y) / O, (z + Y) / O], yol = (p) => { c.beginPath(); p.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](...P(x, -y))); c.closePath(); c.fill(); };
    c.fillStyle = '#1d262d'; c.fillRect(0, 0, taban.width, taban.height); c.fillStyle = '#26382f'; veri.yesil.forEach((d) => yol(cift(d))); c.fillStyle = '#39434a'; veri.sehir.forEach((d) => yol(cift(d.slice(2)))); c.fillStyle = '#57564f'; yol(cift(veri.guverte));
    c.strokeStyle = '#94a0a6'; c.lineCap = c.lineJoin = 'round'; for (const { h, w } of hat) { c.lineWidth = Math.max(1.6, w / O); c.beginPath(); h.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...P(q[0], q[2]))); c.stroke(); } c.fillStyle = '#d9cfb9'; yapilar.forEach(yol); };
  // a: bakış yönü (sahne; z ekseninden x'e). Harita bakılan yön yukarı gelecek biçimde döner
  return (x, z, a, noktalar, rota) => { if (say++ % 2) return; if (!hazir) kur(); const m = B / 2; t.setTransform(oran, 0, 0, oran, 0, 0); t.clearRect(0, 0, B, B); t.save(); t.beginPath(); t.arc(m, m, m - 1, 0, 7); t.clip(); t.fillStyle = '#1d262d'; t.fillRect(0, 0, B, B); t.translate(m, m + 14); t.rotate(a + Math.PI); simdiki += (yakin - simdiki) * 0.18; const k = 0.36 * O * simdiki; t.scale(k, k); t.drawImage(taban, -(x + Y) / O, -(z + Y) / O);
    if (rota) { t.strokeStyle = '#55e0a2'; t.lineWidth = 5 / simdiki; t.lineJoin = 'round'; t.beginPath(); rota.P.forEach((p, i) => { if (i % 3 === 0) t[i ? 'lineTo' : 'moveTo']((p.x - x) / O, (p.z - z) / O); }); t.closePath(); t.stroke(); }
    for (const n of noktalar) { t.fillStyle = n.renk ?? (n.bulundu ? '#8fc4ae' : '#f0b45a'); t.beginPath(); t.arc((n.x - x) / O, (n.z - z) / O, 5.5 / simdiki, 0, 7); t.fill(); } t.restore(); t.fillStyle = '#fff'; t.strokeStyle = '#10161d'; t.lineWidth = 1.5; t.beginPath(); t.moveTo(m, m + 5); t.lineTo(m + 6, m + 20); t.lineTo(m, m + 16.5); t.lineTo(m - 6, m + 20); t.closePath(); t.fill(); t.stroke(); };
}

export function kesif(BILGI, m) {
  let eski = []; try { eski = JSON.parse(localStorage.getItem('ifm-kesif')) ?? []; } catch { /* gizli pencere ya da bozuk kayıt */ }
  const yaz = () => { try { localStorage.setItem('ifm-kesif', JSON.stringify(L.filter((q) => q.bulundu).map((q) => q.b.id))); } catch { /* saklanamaz */ } };
  const L = BILGI.filter((b) => !/Blok$/.test(b.ad)).map((b) => ({ b, x: b.yer[0], z: -b.yer[1], bulundu: eski.includes(b.id) })), k = $('kart'); let son = 0;
  const adim = (x, z, r, simdi) => { if (simdi - son < 2600 || $('ipucu').textContent) return; for (const n of L) { if (n.bulundu || Math.hypot(n.x - x, n.z - z) > r) continue; n.bulundu = true; son = simdi; yaz(); k.querySelector('b').textContent = n.b.ad; k.querySelector('span').textContent = [`${n.b.h} m`, n.b.kat && `${n.b.kat} ${m('kat').toLowerCase()}`, n.b.url && `${m('kay')}: ${new URL(n.b.url).hostname.replace(/^www\./, '')}`].filter(Boolean).join(', '); k.querySelector('i').textContent = `${m('kesif')} ${L.filter((q) => q.bulundu).length} / ${L.length}`; k.classList.add('ac'); clearTimeout(k._z); k._z = setTimeout(() => k.classList.remove('ac'), 4200); break; } };
  return { L, adim, kapat: () => k.classList.remove('ac') };
}
