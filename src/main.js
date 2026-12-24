import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import './stil.css';
import veri from './veri.json';
import { cepheMalzemesi } from './cephe.js';
import { kampus, BILGI } from './kampus.js';
import { zeminKur, zemin, guverteYuzey, cimYuzey, sehirYapilari, yollar, agaclar } from './sehir.js';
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

const $ = (i) => document.getElementById(i), tuval = $('sahne'), dar = matchMedia('(pointer:coarse)').matches || innerWidth < 760, sakin = matchMedia('(prefers-reduced-motion:reduce)').matches;
const r = new THREE.WebGLRenderer({ canvas: tuval, antialias: false, powerPreference: 'high-performance' }); r.toneMapping = THREE.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
const sahne = new THREE.Scene(), kam = new THREE.PerspectiveCamera(45, 1, 2, 12000), kon = new OrbitControls(kam, tuval); Object.assign(kon, { enableDamping: true, dampingFactor: 0.08, zoomToCursor: true, minDistance: 8, maxDistance: 1900, maxPolarAngle: 1.62 });

tuval.tabIndex = 0; kon.listenToKeyEvents(tuval); // ok tuşlarıyla kaydırma
const { kot, g: zg } = zeminKur(veri.dem, sirt(veri.yollar)), mal = cepheMalzemesi(), ayrisik = new URLSearchParams(location.search).get('surum') === 'ayrisik', K = kampus(veri, ayrisik), ag = (g, m = mal) => { const a = new THREE.Mesh(g, m); a.castShadow = a.receiveShadow = true; sahne.add(a); return a; };
cicekler(K.yapi, veri, kot); const kampusMesh = ag(K.yapi.bitir()); ag(sehirYapilari(veri, kot)); sahne.add(zemin(veri, zg, dar ? 2048 : 4096), guverteYuzey(veri, K.guverte, false, K.cukur), ...K.cukur.map((d) => guverteYuzey(veri, d, false, [], DIP, '#b0967a')), cimYuzey(K.bahce), guverteYuzey(veri, K.avlu, false, [], 0.64, '#8e8a7e'), guverteYuzey(veri, [[-541, 299], [-519, 299], [-519, 320], [-541, 320]], false, [], 0.09, '#b0a798', true), agaclar(K.cali, true), ...veri.asfalt.map((d) => guverteYuzey(veri, cift(d), true)));
const Y = yollar(veri, kot); sahne.add(Y.y, Y.gecit); ag(Y.kopru);
const yer = []; for (let i = 0; i < veri.agac.length; i += 3) { const [x, y, h] = [veri.agac[i], veri.agac[i + 1], veri.agac[i + 2] / 10]; yer.push([x, kot(x, y) - 0.1, -y, Math.max(3.4, h * 1.15)]); } for (let i = 0; i < veri.magac.length; i += 4) yer.push([veri.magac[i], 0.2, -veri.magac[i + 1], veri.magac[i + 2] * (0.94 + ((i * 7) % 20) / 160), veri.magac[i + 3] < 0.7 ? 0.86 : veri.magac[i + 3]]); yer.push(...K.avluAgac); for (let i = 0; i < yamac.length; i += 2) { const [x, y] = [yamac[i], yamac[i + 1]]; yer.push([x, kot(x, y) - 0.5 - (i % 3) * 0.2, -y, 1.5 + 4.6 * ((((i / 2) * 37) % 101) / 100) ** 2.2, 1.25]); }
{ const bina = veri.sehir.map((b) => cift(b.slice(2))).filter((p) => p.some(([x, y]) => x > -170 && x < 250 && y > -40 && y < 710)); yer.push(...kuzeyAgaclari(veri.yollar, kot, (x, y) => bina.some((p) => icinde(p, x, y)))); }
{ const yakin = yer.filter((q) => Math.hypot(q[0] + 100, q[2] + 50) < 420), uzak = yer.filter((q) => Math.hypot(q[0] + 100, q[2] + 50) >= 420); sahne.add(agaclar(yakin, true), agaclar(uzak, !dar, 11)); } const T = trafik(Y.hat, dar ? 320 : 760); sahne.add(T.G);
sahne.add(direkler(Y.hat), tabelalar(K.giris.tabela), bayrak());
const isik = new Isik(r, sahne, dar); isik.gizli = [T.G];

const bes = new EffectComposer(r), gecis = new SahneGecisi(sahne, kam, dar ? 2 : 4), par = new UnrealBloomPass(new THREE.Vector2(2, 2), 0.3, 0.5, 1.4); bes.addPass(gecis); bes.addPass(par); bes.addPass(new OutputPass());
let pr = Math.min(devicePixelRatio, dar ? 1.25 : 1.5); const enPr = pr;
function boyut() { const w = innerWidth, h = innerHeight; r.setPixelRatio(pr); r.setSize(w, h, false); bes.setPixelRatio(pr); bes.setSize(w, h); kam.aspect = w / h; kam.fov = w < h ? 62 : 45; kam.updateProjectionMatrix(); } addEventListener('resize', boyut);

// --- dil
let dil = localStorage.getItem('dil') ?? 'tr', secili = null;
const m = (k) => METIN[dil][k];
function dilYaz() { document.documentElement.lang = dil; document.querySelectorAll('[data-t]').forEach((e) => { e.textContent = m(e.dataset.t); }); $('surum').textContent = m(ayrisik ? 's_ayrisik' : 's_gercek'); $('surum').title = m('s_ip'); $('surum').setAttribute('aria-pressed', ayrisik); $('dil').textContent = dil === 'tr' ? 'EN' : 'TR'; $('sk').setAttribute('aria-label', m('saat')); [...$('yerler').children].forEach((b, i) => { b.textContent = YERLER[i][dil]; }); if (yurur) $('yuru').textContent = m('don'); if (secili) bilgi(secili); }
$('dil').onclick = () => { dil = dil === 'tr' ? 'en' : 'tr'; localStorage.setItem('dil', dil); dilYaz(); };
$('hak').onclick = () => $('pencere').showModal();
// iki sürüm: gerçek (varsayılan) ve ayrışık (E ve F blokları temsilî cepheli); seçim adreste durur, sayfa yeniden kurulur
$('surum').onclick = () => { const u = new URL(location.href); if (ayrisik) u.searchParams.delete('surum'); else u.searchParams.set('surum', 'ayrisik'); location.assign(u); };

// --- saat
let saat = 17.1, bekle = 0, akis = false;
function saatYaz(s, tam) { saat = (s + 24) % 24; isik.ayarla(saat, tam); par.strength = 0.05 + 0.17 * isik.gece; par.threshold = 3 - 2.1 * isik.gece; $('sk').value = saat; const d = Math.round(saat * 60) % 1440; $('so').textContent = `${String(Math.floor(d / 60)).padStart(2, '0')}:${String(d % 60).padStart(2, '0')}`; }
$('sk').oninput = (e) => { saatYaz(+e.target.value, false); bekle = performance.now(); }; $('sk').onchange = () => { saatYaz(saat, true); bekle = 0; };
$('akis').onclick = () => { akis = !akis; $('akis').setAttribute('aria-pressed', akis); if (!akis) isik.yansit(); };

// --- görünümler
let ucus = null, tur = false, turS = 0;
function git(y, an) { const e = new THREE.Vector3(...y.goz), h = new THREE.Vector3(...y.hedef); if (innerWidth < innerHeight) e.sub(h).multiplyScalar(1.25).add(h); if (yurur) yuru(false); if (y.saat !== undefined && an !== 'tur') saatYaz(y.saat, true);
  if (an === true || sakin) { kam.position.copy(e); kon.target.copy(h); ucus = null; } else ucus = { t: 0, a: kam.position.clone(), b: kon.target.clone(), e, h, s: Math.min(4, 1.6 + kam.position.distanceTo(e) / 500), k: Math.min(140, kam.position.distanceTo(e) * 0.22) }; }
YERLER.forEach((y) => { const b = document.createElement('button'); b.onclick = () => { turKapat(); git(y); isaret(b); history.replaceState(null, '', '#' + y.id); }; $('yerler').append(b); });
const isaret = (b) => [...$('yerler').children].forEach((c) => c.setAttribute('aria-current', c === b));
function turKapat() { tur = false; $('tur').setAttribute('aria-pressed', false); }
$('tur').onclick = () => { tur = !tur; if (yurur) yuru(false); $('tur').setAttribute('aria-pressed', tur); turS = 0; ucus = null; }; tuval.addEventListener('pointerdown', () => { turKapat(); ucus = null; });

// --- bilgi
const etiket = BILGI.filter((b) => !/Blok$/.test(b.ad)).map((b) => { const e = document.createElement('button'); e.textContent = b.ad; e.onclick = () => bilgi(b); $('adlar').append(e); return { b, e, p: new THREE.Vector3(b.yer[0], b.h + 6, -b.yer[1]) }; });
$('ad').onclick = () => $('ad').setAttribute('aria-pressed', !$('adlar').classList.toggle('yok'));
function bilgi(b) { secili = b; const k = $('bilgi'); k.hidden = !b; if (!b) return; k.querySelector('h2').textContent = b.ad; k.querySelector('.m').textContent = `${m('veri')} ${m('t_' + b.tip)}`; const sat = [[m('yuk'), `${b.h} m${b.arti ? ` ±${b.arti}` : ''}`]]; if (b.kat) sat.push([m('kat'), b.kat]); k.querySelector('dl').replaceChildren(...sat.flatMap(([a, c]) => [Object.assign(document.createElement('dt'), { textContent: a }), Object.assign(document.createElement('dd'), { textContent: c })])); const l = k.querySelector('a'); l.href = b.url; l.textContent = m('kaynak'); }
$('kapat').onclick = () => bilgi(null);
const isin = new THREE.Raycaster(); let bas = null; tuval.addEventListener('pointerdown', (e) => { bas = [e.clientX, e.clientY]; });
tuval.addEventListener('pointerup', (e) => { if (!bas || Math.hypot(e.clientX - bas[0], e.clientY - bas[1]) > 5 || yurur) return; isin.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), kam); const v = isin.intersectObject(kampusMesh)[0]; const b = v && BILGI.map((q) => [q, Math.hypot(q.yer[0] - v.point.x, q.yer[1] + v.point.z)]).filter(([q, d]) => d < 48).sort((a, c) => a[1] - c[1])[0]; bilgi(b && v.point.y > 1 ? b[0] : null); });

// --- yürüyüş
const bosMu = (x, y) => icinde(K.guverte, x, y) && !K.engel.some((p) => icinde(p, x, y));
const HALK = insanlar((x, y) => bosMu(x, y) && !K.bahce.some((p) => icinde(p, x, y)), K.guverte, dar ? 140 : 420); sahne.add(HALK.G, mobilya((x, y) => bosMu(x, y) && !K.bahce.some((p) => icinde(p, x, y)) && !veri.asfalt.some((d) => icinde(cift(d), x, y)), K.guverte)); isik.gizli.push(HALK.G);
// başlangıç: meydanın kuzeybatı ucunda, ağaçlara en uzak boş nokta
const basla = (() => { let en = -1, o = [-222, 74]; for (let x = -240; x < -185; x += 3) for (let y = 40; y < 100; y += 3) { let acik = true; for (let i = 0; i < 60 && acik; i += 3) acik = bosMu(x + i * 0.707, y - i * 0.707); if (!acik) continue; let d = 99; for (let i = 0; i < veri.magac.length; i += 4) { const a = veri.magac[i] - x, b = veri.magac[i + 1] - y, ileri = (a - b) * 0.707; if (ileri > -3 && ileri < 40) d = Math.min(d, Math.abs(a + b) * 0.707 + ileri * 0.12); } if (d > en) { en = d; o = [x, y]; } } return o; })();
let goz = 1.7, yurur = false, sap = 0, egim = 0; const tus = new Set(), P = new THREE.Vector2(), dokun = new Map();
function yuru(a) { yurur = a; kon.enabled = !a; $('yuru').textContent = a ? m('don') : m('yuru'); $('ipucu').textContent = a ? m(dar ? 'ipD' : 'ip') : ''; document.body.classList.toggle('yurur', a); if (a) { turKapat(); ucus = null; bilgi(null); P.set(...basla); if (!bosMu(P.x, P.y)) ara: for (let d = 5; d < 200; d += 5) for (let k = 0; k < 12; k++) { const x = -90 + Math.cos(k / 6 * Math.PI) * d, y = 20 + Math.sin(k / 6 * Math.PI) * d; if (bosMu(x, y)) { P.set(x, y); break ara; } } sap = -2.36; egim = 0.2; goz = 1.7; setTimeout(() => { if (yurur) $('ipucu').textContent = ''; }, 6000); } else { const e = kam.position; kon.target.set(e.x - Math.sin(sap) * 60, 30, e.z - Math.cos(sap) * 60); e.set(e.x + Math.sin(sap) * 120, 110, e.z + Math.cos(sap) * 120); } }
$('yuru').onclick = () => yuru(!yurur); addEventListener('keydown', (e) => { if (e.key === 'Escape' && yurur) yuru(false); if (e.target.tagName !== 'INPUT') { tus.add(e.code); if (yurur && /Arrow|Space/.test(e.code)) e.preventDefault(); } }); addEventListener('keyup', (e) => tus.delete(e.code)); addEventListener('blur', () => tus.clear());
tuval.addEventListener('pointerdown', (e) => { if (yurur) { tuval.setPointerCapture(e.pointerId); dokun.set(e.pointerId, [e.clientX, e.clientY, e.clientX, e.clientY, e.pointerType === 'touch' && e.clientX < innerWidth / 2]); } });
tuval.addEventListener('pointermove', (e) => { const d = dokun.get(e.pointerId); if (!d) return; if (!d[4]) { sap += (e.clientX - d[2]) * 0.004; egim = Math.max(-1.3, Math.min(1.45, egim + (e.clientY - d[3]) * 0.004)); } d[2] = e.clientX; d[3] = e.clientY; }); for (const o of ['pointerup', 'pointercancel']) tuval.addEventListener(o, (e) => dokun.delete(e.pointerId));
function yuruAdim(dt) { const b = (a, c) => (tus.has(a) || tus.has(c) ? 1 : 0); let i = b('KeyW', 'ArrowUp') - b('KeyS', 'ArrowDown'), s = b('KeyD', 'ArrowRight') - b('KeyA', 'ArrowLeft'); for (const d of dokun.values()) if (d[4]) { i = Math.max(-1, Math.min(1, (d[1] - d[3]) / 50)); s = Math.max(-1, Math.min(1, (d[2] - d[0]) / 50)); }
  const h = (tus.has('ShiftLeft') ? 9 : 3.6) * dt, l = Math.max(1, Math.hypot(i, s)), dx = (-Math.sin(sap) * i + Math.cos(sap) * s) / l * h, dz = (-Math.cos(sap) * i - Math.sin(sap) * s) / l * h; const ol = (x, y) => [[0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]].every(([a, c]) => bosMu(x + a, y + c)); if (ol(P.x + dx, P.y)) P.x += dx; if (ol(P.x, P.y - dz)) P.y -= dz;
  const ht = K.bahce.some((p) => icinde(p, P.x, P.y)) ? 2.25 : 1.7; goz += (ht - goz) * Math.min(1, dt * 9); kam.position.set(P.x, goz, -P.y); kam.rotation.set(egim, sap, 0, 'YXZ'); }

// --- döngü
const v = new THREE.Vector3(); let once = 0, ort = 16, say = 0, ilkKare = 0; const yum = (t) => t * t * t * (t * (6 * t - 15) + 10);
// Ad, öndeki bir binanın arkasında kalıyorsa gösterilmez (bina: 20 m yarıçaplı silindir)
function arkada(b, p) { const c = kam.position, dx = p.x - c.x, dz = p.z - c.z, L = dx * dx + dz * dz; return BILGI.some((q) => { if (q === b) return false; const t = ((q.yer[0] - c.x) * dx + (-q.yer[1] - c.z) * dz) / L; return t > 0.02 && t < 0.97 && Math.hypot(c.x + dx * t - q.yer[0], c.z + dz * t + q.yer[1]) < 20 && c.y + (p.y - c.y) * t < q.h; }); }
function adlar() { if ($('adlar').classList.contains('yok')) return; const dolu = []; for (const { b, e, p } of etiket) { v.copy(p).project(kam); const x = (v.x * 0.5 + 0.5) * innerWidth, y = (0.5 - v.y * 0.5) * innerHeight, g = v.z < 1 && x > 40 && x < innerWidth - 60 && y > 60 && y < innerHeight - 90 && !dolu.some((q) => Math.abs(q[0] - x) < 110 && Math.abs(q[1] - y) < 26) && kam.position.distanceTo(p) < 1700 && !arkada(b, p); e.style.visibility = g ? 'visible' : 'hidden'; if (g) { dolu.push([x, y]); e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; } } }
function kare(z) {
  requestAnimationFrame(kare); const dt = Math.min(0.05, (z - once) / 1000 || 0.016), ms = z - once; once = z;
  if (ms < 200) { ort = ort * 0.95 + ms * 0.05; if (++say > 90) { if (ort > 26 && pr > 0.75) { pr = Math.max(0.75, pr * 0.85); boyut(); say = 0; } else if (ort < 14 && pr < enPr) { pr = Math.min(enPr, pr * 1.1); boyut(); say = 0; } } }
  if (akis) saatYaz(saat + dt * 0.45, Math.floor(z / 700) !== Math.floor((z - ms) / 700)); if (bekle && z - bekle > 250) { isik.yansit(); bekle = 0; }
  if (yurur) yuruAdim(dt); else { if (ucus) { const u = ucus; u.t = Math.min(1, u.t + dt / u.s); const t = yum(u.t); kam.position.lerpVectors(u.a, u.e, t); kam.position.y += Math.sin(Math.PI * t) * u.k; kon.target.lerpVectors(u.b, u.h, t); if (u.t === 1) ucus = null; } else if (tur) { turS += dt; const a = 2.5 + turS * 0.05, R = 560 - 160 * Math.sin(turS * 0.07); v.set(-120 + Math.cos(a) * R, 130 + 95 * Math.sin(turS * 0.09), -70 + Math.sin(a) * R); kam.position.lerp(v, 1 - Math.exp(-dt * 0.9)); kon.target.lerp(v.set(-120, 85, -70), 1 - Math.exp(-dt * 0.9)); } kon.update(); const t = kot(kam.position.x, -kam.position.z) + 2; if (kam.position.y < t) kam.position.y = t; }
  const n = yurur ? 0.3 : Math.max(0.8, Math.min(12, kam.position.distanceTo(kon.target) * 0.02)); if (Math.abs(kam.near - n) > n * 0.1) { kam.near = n; kam.updateProjectionMatrix(); }
  if (!sakin) { T.adim(dt, kam.position); HALK.adim(dt); } r.info.reset(); bes.render(); adlar(); if (++ilkKare === 2) { $('yukle').classList.add('bitti'); performance.mark('hazir'); }
}
performance.mark('kuruldu'); dilYaz(); boyut(); T.adim(0, kam.position); const ilk = YERLER.find((y) => '#' + y.id === location.hash) ?? YERLER[0]; saatYaz(ilk.saat ?? 17.1, true); git(ilk, true); isaret($('yerler').children[YERLER.indexOf(ilk)]); requestAnimationFrame(kare);
uzakSehir(mal).then((g) => { sahne.add(g); isik.yansit(); });
r.info.autoReset = false;
window.IFM = { ayrisik, YERLER, K, veri, kot, ac: (i) => { const y = YERLER.find((q) => q.id === i); saatYaz(y.saat, true); git(y, true); document.body.classList.add('bos'); }, r, kam, kon, saatYaz, git, yuru, P, bosMu, bilgi: () => ({ ms: +ort.toFixed(1), pr, ucgen: r.info.render.triangles }) };
