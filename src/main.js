import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import './stil.css';
import veri from './veri.json';
import { cepheMalzemesi } from './cephe.js';
import { kampus, BILGI } from './kampus.js';
import { zeminKur, zemin, guverteYuzey, cimYuzey, sehirYapilari, agaclar } from './sehir.js';
import { yollar, kaldirimlar } from './yol.js';
import { sokak } from './sokak.js';
import YOL from './yol.json' with { type: 'json' };
import { trafik } from './trafik.js';
import { Isik, SahneGecisi } from './isik.js';
import { icinde, cift } from './geo.js';
import { YERLER, METIN } from './metin.js';
import { DIP } from './meydan.js';
import { insanlar, mobilya } from './yasam.js';
import { yamac } from './dolgu.js';
import { uzakSehir, direkler, tabelalar, bayrak } from './cevre.js';
import { cicekler, sirt } from './cicek.js';
import { kuzeyAgaclari } from './kuzey.js';
import { surus, engeller } from './surus.js';
import { motor } from './ses.js';
import { kol, basili, harita, kesif } from './gezi.js';
import { oyun } from './oyun.js';

const $ = (i) => document.getElementById(i), tuval = $('sahne'), dar = matchMedia('(pointer:coarse)').matches || innerWidth < 760, sakin = matchMedia('(prefers-reduced-motion:reduce)').matches;
const r = new THREE.WebGLRenderer({ canvas: tuval, antialias: false, powerPreference: 'high-performance' }); r.toneMapping = THREE.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
const sahne = new THREE.Scene(), kam = new THREE.PerspectiveCamera(45, 1, 2, 12000), kon = new OrbitControls(kam, tuval); Object.assign(kon, { enableDamping: true, dampingFactor: 0.08, zoomToCursor: true, minDistance: 8, maxDistance: 1900, maxPolarAngle: 1.62 });

tuval.tabIndex = 0; kon.listenToKeyEvents(tuval); // ok tuşlarıyla kaydırma
const { kot, g: zg } = zeminKur(veri.dem, sirt(veri.yollar)), mal = cepheMalzemesi(), ayrisik = new URLSearchParams(location.search).get('surum') === 'ayrisik', K = kampus(veri, ayrisik), ag = (g, m = mal) => { const a = new THREE.Mesh(g, m); a.castShadow = a.receiveShadow = true; sahne.add(a); return a; };
cicekler(K.yapi, veri, kot); const kampusMesh = ag(K.yapi.bitir()); ag(sehirYapilari(veri, kot)); sahne.add(zemin(veri, zg, dar ? 2048 : 4096), guverteYuzey(veri, K.guverte, false, K.cukur), ...K.cukur.map((d) => guverteYuzey(veri, d, false, [], DIP, '#b0967a')), cimYuzey(K.bahce), guverteYuzey(veri, K.avlu, false, [], 0.64, '#8e8a7e'), guverteYuzey(veri, [[-541, 299], [-519, 299], [-519, 320], [-541, 320]], false, [], 0.09, '#b0a798', true), agaclar(K.cali, true), ...veri.asfalt.map((d) => guverteYuzey(veri, cift(d), true)));
const Y = yollar(veri, kot, YOL), BINA = engeller(veri), SOK = sokak(Y, YOL, veri, kot); sahne.add(Y.y, Y.gecit, kaldirimlar(Y, veri, YOL, BINA, kot), SOK.G); ag(Y.kopru);
const yer = []; for (let i = 0; i < veri.agac.length; i += 3) { const [x, y, h] = [veri.agac[i], veri.agac[i + 1], veri.agac[i + 2] / 10]; yer.push([x, kot(x, y) - 0.1, -y, Math.max(3.4, h * 1.15)]); } for (let i = 0; i < veri.magac.length; i += 4) yer.push([veri.magac[i], 0.2, -veri.magac[i + 1], veri.magac[i + 2] * (0.94 + ((i * 7) % 20) / 160), veri.magac[i + 3] < 0.7 ? 0.86 : veri.magac[i + 3]]); yer.push(...K.avluAgac); for (let i = 0; i < yamac.length; i += 2) { const [x, y] = [yamac[i], yamac[i + 1]]; yer.push([x, kot(x, y) - 0.5 - (i % 3) * 0.2, -y, 1.5 + 4.6 * ((((i / 2) * 37) % 101) / 100) ** 2.2, 1.25]); }
{ const bina = veri.sehir.map((b) => cift(b.slice(2))).filter((p) => p.some(([x, y]) => x > -170 && x < 250 && y > -40 && y < 710)); yer.push(...kuzeyAgaclari(veri.yollar, kot, (x, y) => bina.some((p) => icinde(p, x, y)))); }
{ const yakin = yer.filter((q) => Math.hypot(q[0] + 100, q[2] + 50) < 420), uzak = yer.filter((q) => Math.hypot(q[0] + 100, q[2] + 50) >= 420); sahne.add(agaclar(yakin, true), agaclar(uzak, !dar, 11)); } const T = trafik(Y.hat, dar ? 320 : 760); sahne.add(T.G);
const DIREK = direkler(Y.hat, Y.agi, kot, YOL.direk); sahne.add(DIREK, tabelalar(K.giris.tabela), bayrak());
const isik = new Isik(r, sahne, dar); isik.gizli = [T.G];

const bes = new EffectComposer(r), gecis = new SahneGecisi(sahne, kam, dar ? 2 : 4), par = new UnrealBloomPass(new THREE.Vector2(2, 2), 0.3, 0.5, 1.4); bes.addPass(gecis); bes.addPass(par); bes.addPass(new OutputPass());
let pr = Math.min(devicePixelRatio, dar ? 1.25 : 1.5); let enPr = pr, prT = -1e9;   // çözünürlük kare süresine göre iner, yer açılınca geri çıkar; tutmazsa tavan iner
function boyut() { const w = innerWidth, h = innerHeight; r.setPixelRatio(pr); r.setSize(w, h, false); bes.setPixelRatio(pr); bes.setSize(w, h); kam.aspect = w / h; kam.fov = w < h ? 62 : 45; kam.updateProjectionMatrix(); } addEventListener('resize', boyut);

// ekran kartı sıfırlanırsa sahne boş kalmasın: sayfa aynı görünümle bir kez yeniden açılır
tuval.addEventListener('webglcontextlost', () => { const s = Number(sessionStorage.getItem('kayip') ?? 0); if (Date.now() - s > 20000) { sessionStorage.setItem('kayip', Date.now()); setTimeout(() => location.reload(), 800); } });

// --- dil
let dil = localStorage.getItem('dil') ?? 'tr', secili = null;
const m = (k) => METIN[dil][k];
function dilYaz() { document.documentElement.lang = dil; document.querySelectorAll('[data-t]').forEach((e) => { e.textContent = m(e.dataset.t); }); document.querySelectorAll('[data-ad]').forEach((e) => { e.setAttribute('aria-label', m(e.dataset.ad)); }); $('surum').textContent = m(ayrisik ? 's_ayrisik' : 's_gercek'); $('surum').title = m('s_ip'); $('surum').setAttribute('aria-pressed', ayrisik); $('dil').textContent = dil === 'tr' ? 'EN' : 'TR'; $('sk').setAttribute('aria-label', m('saat')); [...$('yerler').children].forEach((b, i) => { b.textContent = YERLER[i][dil]; }); if (yurur) $('yuru').textContent = m('don'); if (surer) $('sur').textContent = m('don'); if (secili) bilgi(secili); if (surer) OYUN.yarisDugme(); else $('yarisB').textContent = m('yaris'); }
$('dil').onclick = () => { dil = dil === 'tr' ? 'en' : 'tr'; localStorage.setItem('dil', dil); dilYaz(); };
$('hak').onclick = () => $('pencere').showModal();
// iki sürüm: gerçek (varsayılan) ve ayrışık (E ve F blokları temsilî cepheli); seçim adreste durur, sayfa yeniden kurulur
$('surum').onclick = () => { const u = new URL(location.href); if (ayrisik) u.searchParams.delete('surum'); else u.searchParams.set('surum', 'ayrisik'); location.assign(u); };

// --- saat
let saat = 17.1, bekle = 0, akis = false;
function saatYaz(s, tam) { saat = (s + 24) % 24; isik.ayarla(saat, tam); par.strength = 0.05 + 0.17 * isik.gece; par.threshold = 3 - 2.1 * isik.gece; $('sk').value = saat; const d = Math.round(saat * 60) % 1440; $('so').textContent = `${String(Math.floor(d / 60)).padStart(2, '0')}:${String(d % 60).padStart(2, '0')}`; }
let saatElle = false; $('sk').oninput = (e) => { saatElle = true; saatYaz(+e.target.value, false); bekle = performance.now(); }; $('sk').onchange = () => { saatYaz(saat, true); bekle = 0; };
$('akis').onclick = () => { akis = !akis; $('akis').setAttribute('aria-pressed', akis); if (!akis) isik.yansit(); };

// --- görünümler
let ucus = null, tur = false, turS = 0;
function git(y, an) { const e = new THREE.Vector3(...y.goz), h = new THREE.Vector3(...y.hedef); if (innerWidth < innerHeight) e.sub(h).multiplyScalar(1.25).add(h); if (yurur) yuru(false); if (surer) sur(false); if (y.saat !== undefined && an !== 'tur') saatYaz(y.saat, true);
  if (an === true || sakin) { kam.position.copy(e); kon.target.copy(h); ucus = null; } else ucus = { t: 0, a: kam.position.clone(), b: kon.target.clone(), e, h, s: Math.min(4, 1.6 + kam.position.distanceTo(e) / 500), k: Math.min(140, kam.position.distanceTo(e) * 0.22) }; }
YERLER.forEach((y) => { const b = document.createElement('button'); b.onclick = () => { turKapat(); git(y); isaret(b); history.replaceState(null, '', '#' + y.id); }; $('yerler').append(b); });
const isaret = (b) => [...$('yerler').children].forEach((c) => c.setAttribute('aria-current', c === b));
function turKapat() { tur = false; $('tur').setAttribute('aria-pressed', false); }
$('tur').onclick = () => { tur = !tur; if (yurur) yuru(false); if (surer) sur(false); $('tur').setAttribute('aria-pressed', tur); turS = 0; ucus = null; }; tuval.addEventListener('pointerdown', () => { turKapat(); ucus = null; });

// --- bilgi
const etiket = BILGI.filter((b) => !/Blok$/.test(b.ad)).map((b) => { const e = document.createElement('button'); e.textContent = b.ad; e.onclick = () => bilgi(b); $('adlar').append(e); return { b, e, p: new THREE.Vector3(b.yer[0], b.h + 6, -b.yer[1]) }; });
$('ad').onclick = () => $('ad').setAttribute('aria-pressed', !$('adlar').classList.toggle('yok'));
function bilgi(b) { secili = b; const k = $('bilgi'); k.hidden = !b; if (!b) return; k.querySelector('h2').textContent = b.ad; k.querySelector('.m').textContent = `${m('veri')} ${m('t_' + b.tip)}`; const sat = [[m('yuk'), `${b.h} m${b.arti ? ` ±${b.arti}` : ''}`]]; if (b.kat) sat.push([m('kat'), b.kat]); k.querySelector('dl').replaceChildren(...sat.flatMap(([a, c]) => [Object.assign(document.createElement('dt'), { textContent: a }), Object.assign(document.createElement('dd'), { textContent: c })])); const l = k.querySelector('a'); l.href = b.url; l.textContent = m('kaynak'); }
$('kapat').onclick = () => bilgi(null);
const isin = new THREE.Raycaster(); let bas = null; tuval.addEventListener('pointerdown', (e) => { bas = [e.clientX, e.clientY]; });
tuval.addEventListener('pointerup', (e) => { if (!bas || Math.hypot(e.clientX - bas[0], e.clientY - bas[1]) > 5 || yurur || surer) return; isin.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), kam); const v = isin.intersectObject(kampusMesh)[0]; const b = v && BILGI.map((q) => [q, Math.hypot(q.yer[0] - v.point.x, q.yer[1] + v.point.z)]).filter(([q, d]) => d < 48).sort((a, c) => a[1] - c[1])[0]; bilgi(b && v.point.y > 1 ? b[0] : null); });

// --- yürüyüş
const bosMu = (x, y) => icinde(K.guverte, x, y) && !K.engel.some((p) => icinde(p, x, y));
const HALK = insanlar((x, y) => bosMu(x, y) && !K.bahce.some((p) => icinde(p, x, y)), K.guverte, dar ? 140 : 420); const MOB = mobilya((x, y) => bosMu(x, y) && !K.bahce.some((p) => icinde(p, x, y)) && !veri.asfalt.some((d) => icinde(cift(d), x, y)), K.guverte); sahne.add(HALK.G, MOB); isik.gizli.push(HALK.G);
// başlangıç: meydanın kuzeybatı ucunda, ağaçlara en uzak boş nokta
const basla = (() => { let en = -1, o = [-222, 74]; for (let x = -240; x < -185; x += 3) for (let y = 40; y < 100; y += 3) { let acik = true; for (let i = 0; i < 60 && acik; i += 3) acik = bosMu(x + i * 0.707, y - i * 0.707); if (!acik) continue; let d = 99; for (let i = 0; i < veri.magac.length; i += 4) { const a = veri.magac[i] - x, b = veri.magac[i + 1] - y, ileri = (a - b) * 0.707; if (ileri > -3 && ileri < 40) d = Math.min(d, Math.abs(a + b) * 0.707 + ileri * 0.12); } for (const [u, w] of MOB.userData.direk) { const a = u - x, b = w - y, ileri = (a - b) * 0.707; if (ileri > -1 && ileri < 26) d = Math.min(d, Math.abs(a + b) * 0.707 * 1.6 + ileri * 0.2); } if (d > en) { en = d; o = [x, y]; } } return o; })();
let goz = 1.7, yurur = false, sap = 0, egim = 0; const tus = new Set(), P = new THREE.Vector2(), dokun = new Map();
// Yer kipine geçişte kamera bulunduğu yerden süzülür
let surer = false, suzme = null, kamKip = 0, bakis = 0, bakT = 0, kosar = false; const pedal = { gaz: false, fren: false, el: false, boost: false }, ARAC = surus(veri, kot, Y.agi, BINA, bosMu, [...yer.map((q) => [q[0], q[2], 0.18]), ...DIREK.userData.yer.map((q, i) => [q[0], q[2], 0.12, i]), ...SOK.engel], (...q) => OYUN.kir(...q)), KOL = kol(tuval, () => yurur || surer), HARITA = harita(veri, Y.hat, K.engel), KESIF = kesif(BILGI, m); const SES = motor(), OYUN = oyun({ ARAC, Y, T, DIREK, SES, kam, kot, gecis, sakin, m, dil: () => dil }); sahne.add(ARAC.G, OYUN.G); isik.gizli.push(ARAC.G, OYUN.G);
$('yan').addEventListener('click', () => { if (surer && !document.querySelector('dialog[open]')) tuval.focus({ preventScroll: true }); });   // boşluk tuşu düğmeye değil araca gitsin
OYUN.once(() => { kamKip = 0; bakis = 0; if (!saatElle) saatYaz(19.05, true); });
const suzul = (s) => { suzme = sakin ? null : { t: 0, s, p: kam.position.clone(), q: kam.quaternion.clone() }; }, kipYaz = () => { document.body.classList.toggle('yurur', yurur); document.body.classList.toggle('surer', surer); KOL.birak(); dokun.clear(); pedal.gaz = pedal.fren = pedal.el = pedal.boost = false; if (!yurur && !surer) KESIF.kapat(); SES.adim(0, 0, false); };
const yukari = (x, z, a) => { suzme = null; kam.up.set(0, 1, 0); const e = new THREE.Vector3(x + Math.sin(a) * 120, 110, z + Math.cos(a) * 120), h = new THREE.Vector3(x - Math.sin(a) * 60, 30, z - Math.cos(a) * 60); if (sakin) { kam.position.copy(e); kon.target.copy(h); } else { const b = kam.getWorldDirection(new THREE.Vector3()).multiplyScalar(60).add(kam.position); ucus = { t: 0, a: kam.position.clone(), b, e, h, s: 1.1, k: 0 }; } };
function sur(a) { if (a && yurur) yuru(false); surer = a; ucus = null; kon.enabled = !a; ARAC.G.visible = a; if (!a) { ARAC.sondur(); OYUN.ac(false); } $('sur').textContent = m(a ? 'don' : 'sur'); $('ipucu').textContent = a ? m(dar ? 'ipSD' : 'ipS') : ''; kipYaz(); if (a) { turKapat(); bilgi(null); ARAC.koy(-296.7, 541.95, [-278, 495]); if (!saatElle) saatYaz(18.55, true); bakis = 0; kamKip = 0; OYUN.ac(true); tuval.focus({ preventScroll: true }); suzul(2.2); setTimeout(() => { if (surer) $('ipucu').textContent = ''; }, 6500); } else { kam.fov = innerWidth < innerHeight ? 62 : 45; kam.updateProjectionMatrix(); yukari(ARAC.D.p.x, ARAC.D.p.z, ARAC.D.a + Math.PI); } }
$('sur').onclick = () => sur(!surer); $('kamera').onclick = () => { kamKip = (kamKip + 1) % 3; }; const yolaDon = () => { if (OYUN.yola()) return; ARAC.koy(ARAC.D.p.x, ARAC.D.p.z, [ARAC.D.p.x + Math.sin(ARAC.D.a) * 50, ARAC.D.p.z + Math.cos(ARAC.D.a) * 50]); OYUN.sifirla(); }; $('yolaDon').onclick = yolaDon; $('kos').onclick = () => { kosar = !kosar; $('kos').setAttribute('aria-pressed', kosar); }; $('ses').onclick = () => $('ses').setAttribute('aria-pressed', SES.degis()); $('gg').onclick = () => { saatElle = true; saatYaz(isik.gece > 0.4 ? 16 : 18.8, true); }; basili('gaz', (b) => { pedal.gaz = b; }); basili('fren', (b) => { pedal.fren = b; }); basili('elfren', (b) => { pedal.el = b; }); basili('boost', (b) => { pedal.boost = b; });
// bulunulan yolun OSM'deki adı; kavşakta titremesin diye kısa süre bekler
let sokNo = -1, sokT = 0; const sokakAdi = (p) => { const q = Y.agi.bul(p.x, p.z, p.y), k = q ? YOL.ad[q.s.no] : -1; if (k === sokNo) { sokT = 0; return; } if (k < 0 && q && sokT++ < 90) return; if (sokT++ < 12) return; sokNo = k; sokT = 0; $('sokak').textContent = k < 0 ? '' : YOL.adlar[k]; };
// Oyun kolu (standart yerleşim): sağ tetik gaz, sol tetik fren, sol çubuk direksiyon, A boost, B ya da sağ omuz drift, Y kamera, X yola dön, menü yarış
let kolOnce = []; const oyunKolu = () => {
  const g = [...(navigator.getGamepads?.() ?? [])].find((q) => q?.connected && q.mapping === 'standard'); if (!g || $('yarisPen').open) return { gaz: 0, dir: 0, el: false, boost: false, titre() {} };
  const d = (i) => g.buttons[i]?.value ?? 0, B = g.buttons.map((q) => q.pressed), yeni = (i) => B[i] && !kolOnce[i], x = g.axes[0] ?? 0, a = Math.abs(x); if (yeni(3)) $('kamera').click(); if (yeni(2)) yolaDon(); if (yeni(9)) $('yarisB').click(); kolOnce = B;
  return { gaz: d(7) - d(6), dir: a < 0.12 ? 0 : Math.sign(x) * ((a - 0.12) / 0.88) ** 1.4, el: !!(B[1] || B[5]), boost: !!B[0], titre: (e) => { if (!sakin) g.vibrationActuator?.playEffect?.('dual-rumble', { duration: 160, strongMagnitude: Math.min(1, e / 14), weakMagnitude: 0.4 })?.catch?.(() => {}); } };
};
function surAdim(dt, z) {
  if ($('yarisPen').open) tus.clear(); const b = (...k) => (k.some((q) => tus.has(q)) ? 1 : 0), sag = pedal.gaz || pedal.boost || (pedal.el && ARAC.D.v > 3), D = ARAC.D;
  const kl = oyunKolu(); OYUN.adim(dt, z, { gaz: sinir(kl.gaz + b('KeyW', 'ArrowUp') - b('KeyS', 'ArrowDown') + (sag ? 1 : 0) - (pedal.fren ? 1 : 0)), dir: sinir(b('KeyD', 'ArrowRight') - b('KeyA', 'ArrowLeft') + KOL.x + kl.dir), el: !!b('Space') || pedal.el || kl.el, boost: !!b('ShiftLeft', 'ShiftRight') || pedal.boost || kl.boost }); if (D.carp > 3) kl.titre(D.carp);
  if (!dokun.size && z - bakT > 900) bakis *= Math.exp(-dt * 2.5); const a = OYUN.kamera(dt, z, kamKip, bakis); ARAC.G.visible = kamKip < 2 || suzme !== null;
  sokakAdi(D.p); const yr = OYUN.YR.D.durum !== 'yok'; HARITA(D.p.x, D.p.z, a, yr ? OYUN.YR.D.R.map((q) => ({ x: q.x, z: q.z, renk: '#ff5a3c' })) : KESIF.L, yr ? OYUN.YR.D.r : null); if (!yr) KESIF.adim(D.p.x, D.p.z, 130, z);
}
const sinir = (x) => Math.max(-1, Math.min(1, x));
function yuru(a) { if (a && surer) sur(false); yurur = a; kon.enabled = !a; $('yuru').textContent = a ? m('don') : m('yuru'); $('ipucu').textContent = a ? m(dar ? 'ipD' : 'ip') : ''; kipYaz(); if (a) { suzul(1.6); turKapat(); ucus = null; bilgi(null); P.set(...basla); if (!bosMu(P.x, P.y)) ara: for (let d = 5; d < 200; d += 5) for (let k = 0; k < 12; k++) { const x = -90 + Math.cos(k / 6 * Math.PI) * d, y = 20 + Math.sin(k / 6 * Math.PI) * d; if (bosMu(x, y)) { P.set(x, y); break ara; } } sap = -2.36; egim = 0.2; goz = 1.7; setTimeout(() => { if (yurur) $('ipucu').textContent = ''; }, 6000); } else yukari(P.x, -P.y, sap); }
$('yuru').onclick = () => yuru(!yurur); addEventListener('keydown', (e) => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) { if (yurur) yuru(false); else if (surer) sur(false); } if (surer && !e.repeat) { if (e.code === 'KeyC') $('kamera').click(); if (e.code === 'KeyR') yolaDon(); if (e.code === 'KeyY') $('yarisB').click(); } if (e.target.tagName !== 'INPUT') { tus.add(e.code); if ((yurur || surer) && /Arrow|Space/.test(e.code)) e.preventDefault(); } }); addEventListener('keyup', (e) => tus.delete(e.code)); addEventListener('blur', () => tus.clear());
tuval.addEventListener('pointerdown', (e) => { if (yurur || surer) { tuval.setPointerCapture(e.pointerId); if (!KOL.bas(e)) dokun.set(e.pointerId, [e.clientX, e.clientY]); } });
tuval.addEventListener('pointermove', (e) => { if (KOL.git(e)) return; const d = dokun.get(e.pointerId); if (!d) return; const k = e.pointerType === 'mouse' ? 0.004 : 0.0062, dx = (e.clientX - d[0]) * k; if (surer) { bakis -= dx; bakT = performance.now(); } else { sap += dx; egim = Math.max(-1.3, Math.min(1.45, egim + (e.clientY - d[1]) * k)); } d[0] = e.clientX; d[1] = e.clientY; }); for (const o of ['pointerup', 'pointercancel']) tuval.addEventListener(o, (e) => dokun.delete(e.pointerId));
let yolX = 0, yolY = 0, faz = 0, sars = 0;
function yuruAdim(dt) { const b = (a, c) => (tus.has(a) || tus.has(c) ? 1 : 0); let i = b('KeyW', 'ArrowUp') - b('KeyS', 'ArrowDown'), s = b('KeyD', 'ArrowRight') - b('KeyA', 'ArrowLeft'); i += KOL.y; s += KOL.x;
  const h = (tus.has('ShiftLeft') || kosar ? 9 : 3.6) * dt, l = Math.max(1, Math.hypot(i, s)), dx = (-Math.sin(sap) * i + Math.cos(sap) * s) / l * h, dz = (-Math.cos(sap) * i - Math.sin(sap) * s) / l * h; const ol = (x, y) => [[0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]].every(([a, c]) => bosMu(x + a, y + c)); if (ol(P.x + dx, P.y)) P.x += dx; if (ol(P.x, P.y - dz)) P.y -= dz;
  const oncekiX = yolX, oncekiY = yolY; yolX = P.x; yolY = P.y; const adimBoy = Math.hypot(yolX - oncekiX, yolY - oncekiY); if (adimBoy < 2) faz += adimBoy * 2.1; sars += ((adimBoy > 0.001 && !sakin ? 1 : 0) - sars) * Math.min(1, dt * 7);
  const ht = K.bahce.some((p) => icinde(p, P.x, P.y)) ? 2.25 : 1.7; goz += (ht - goz) * Math.min(1, dt * 9); kam.position.set(P.x, goz + Math.sin(faz) * 0.035 * sars, -P.y); kam.rotation.set(egim, sap, 0, 'YXZ'); HARITA(P.x, -P.y, sap + Math.PI, KESIF.L); KESIF.adim(P.x, -P.y, 62, performance.now()); }

// --- döngü
const v = new THREE.Vector3(); let once = 0, ort = 16, say = 0, ilkKare = 0; const yum = (t) => t * t * t * (t * (6 * t - 15) + 10);
// Ad, öndeki bir binanın arkasında kalıyorsa gösterilmez (bina: 20 m yarıçaplı silindir)
function arkada(b, p) { const c = kam.position, dx = p.x - c.x, dz = p.z - c.z, L = dx * dx + dz * dz; return BILGI.some((q) => { if (q === b) return false; const t = ((q.yer[0] - c.x) * dx + (-q.yer[1] - c.z) * dz) / L; return t > 0.02 && t < 0.97 && Math.hypot(c.x + dx * t - q.yer[0], c.z + dz * t + q.yer[1]) < 20 && c.y + (p.y - c.y) * t < q.h; }); }
// göz uyumu: yerde alçak güneşe bakınca pozlama kısılır
let uyum = 1; const gozUyum = (dt) => { const e = isik.s.y, h = yurur || surer ? 1 - 0.55 * Math.max(0, kam.getWorldDirection(v).dot(isik.s)) ** 3 * Math.max(0, 1 - Math.abs(e - 0.12) / 0.4) * (e > -0.02 ? 1 : 0) : 1; uyum = yurur || surer ? uyum + (h - uyum) * Math.min(1, dt * 2.5) : 1; r.toneMappingExposure = isik.pozlama * uyum; };
function adlar() { if (yurur || surer || $('adlar').classList.contains('yok')) return; const dolu = []; for (const { b, e, p } of etiket) { v.copy(p).project(kam); const x = (v.x * 0.5 + 0.5) * innerWidth, y = (0.5 - v.y * 0.5) * innerHeight, g = v.z < 1 && x > 40 && x < innerWidth - 60 && y > 60 && y < innerHeight - 90 && !dolu.some((q) => Math.abs(q[0] - x) < 110 && Math.abs(q[1] - y) < 26) && kam.position.distanceTo(p) < 1700 && !arkada(b, p); e.style.visibility = g ? 'visible' : 'hidden'; if (g) { dolu.push([x, y]); e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; } } }
function kare(z) {
  requestAnimationFrame(kare); const dt = Math.min(0.05, (z - once) / 1000 || 0.016), ms = z - once; once = z;
  if (ms < 200) { ort = ort * 0.95 + ms * 0.05; ++say; if (say > 90 && ort > 26 && pr > 0.75) { if (z - prT < 9000) enPr = Math.max(0.75, pr * 0.85); pr = Math.max(0.75, pr * 0.85); boyut(); say = 0; } else if (say > 300 && ort < 18.5 && pr < enPr) { pr = Math.min(enPr, pr * 1.18); prT = z; boyut(); say = 0; } }
  if (akis) saatYaz(saat + dt * 0.45, Math.floor(z / 700) !== Math.floor((z - ms) / 700)); if (bekle && z - bekle > 250) { isik.yansit(); bekle = 0; }
  if (yurur || surer) { if (yurur) yuruAdim(dt); else surAdim(dt, z); if (suzme) { suzme.t = Math.min(1, suzme.t + dt / suzme.s); const t = yum(suzme.t); kam.position.lerpVectors(suzme.p, v.copy(kam.position), t); kam.quaternion.slerpQuaternions(suzme.q, kam.quaternion.clone(), t); if (suzme.t === 1) suzme = null; } } else { if (ucus) { const u = ucus; u.t = Math.min(1, u.t + dt / u.s); const t = yum(u.t); kam.position.lerpVectors(u.a, u.e, t); kam.position.y += Math.sin(Math.PI * t) * u.k; kon.target.lerpVectors(u.b, u.h, t); if (u.t === 1) ucus = null; } else if (tur) { turS += dt; const a = 2.5 + turS * 0.05, R = 560 - 160 * Math.sin(turS * 0.07); v.set(-120 + Math.cos(a) * R, 130 + 95 * Math.sin(turS * 0.09), -70 + Math.sin(a) * R); kam.position.lerp(v, 1 - Math.exp(-dt * 0.9)); kon.target.lerp(v.set(-120, 85, -70), 1 - Math.exp(-dt * 0.9)); } kon.update(); const t = kot(kam.position.x, -kam.position.z) + 2; if (kam.position.y < t) kam.position.y = t; }
  const n = yurur || surer ? 0.3 : Math.max(0.8, Math.min(12, kam.position.distanceTo(kon.target) * 0.02)); if (Math.abs(kam.near - n) > n * 0.1) { kam.near = n; kam.updateProjectionMatrix(); }
  if (!sakin || surer || yurur) { T.adim(dt, kam.position, surer ? ARAC : null); SOK.adim(z); HALK.adim(dt); } r.info.reset(); gozUyum(dt); bes.render(); adlar(); if (++ilkKare === 2) { $('yukle').classList.add('bitti'); performance.mark('hazir'); }
}
performance.mark('kuruldu'); dilYaz(); boyut(); T.adim(0, kam.position); const ilk = YERLER.find((y) => '#' + y.id === location.hash) ?? YERLER[0]; saatYaz(ilk.saat ?? 17.1, true); git(ilk, true); isaret($('yerler').children[YERLER.indexOf(ilk)]); // açılış: meydandan havalanıp silüete çekilir; adres bir görünüm seçiyorsa ya da hareket azaltma açıksa oynamaz
if (!location.hash && !sakin) { const e = kam.position.clone(), h = kon.target.clone(); kam.position.set(-440, 9, -30); kon.target.set(-200, 125, -60); ucus = { t: 0, a: kam.position.clone(), b: kon.target.clone(), e, h, s: 6.5, k: 40 }; } requestAnimationFrame(kare);
uzakSehir(mal).then((g) => { sahne.add(g); isik.yansit(); });
r.info.autoReset = false;
// internetsiz ikinci açılış: sayfanın kullandığı dosyalar tarayıcıda saklanır (yalnız yayında)
if (import.meta.env.PROD && 'serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').then(() => navigator.serviceWorker.ready).then((k) => { const yolla = () => k.active.postMessage([location.origin + location.pathname, ...performance.getEntriesByType('resource').map((q) => q.name).filter((q) => q.startsWith(location.origin))]); yolla(); setTimeout(yolla, 6000); }).catch(() => { /* saklanamazsa site yine çalışır */ });
window.IFM = { ayrisik, DIREK, Y, SOK, OYUN, T, ARAC, KOL, KESIF, sur, YERLER, K, veri, kot, ac: (i) => { const y = YERLER.find((q) => q.id === i); saatYaz(y.saat, true); git(y, true); document.body.classList.add('bos'); }, r, kam, kon, saatYaz, git, yuru, P, bosMu, bilgi: () => ({ ms: +ort.toFixed(1), pr, ucgen: r.info.render.triangles }) };
