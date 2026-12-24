import { meydan } from './meydan.js';
import { Yapi, cift, ccw, icinde, dik, pahli, olcekle, orta, otele } from './geo.js';
import { ziraatKule, ziraatKaide } from './ziraat.js';
import { vakifKule, vakifGiris } from './vakif.js';
import { cami } from './cami.js';
import { girisler } from './giris.js';
import { dolgu } from './dolgu.js';
import { bahceler } from './bahce.js';
import { kanatliKaide, yuzluDuvar, motifliYuz, altCephe, kademe, koyuKanat, kenar } from './ayrinti.js';
import { ofis, koyuCam, alcak, beyaz, balkon, camKule, damlik } from './ofis.js';
import V from './binalar.json' with { type: 'json' };

const TAS = '#cfc4ae', BEJ = '#d9cfba', BRONZ = '#5d5249', BAKIR = '#6f9085', KOYU = '#2b3036', BEYAZ = '#d8d1c3', VIZON = '#aa9d94';
const ALT = -7;                                            // yapılar meydan altındaki yola kadar iner
const B = V.bina;

// Bilgi paneli de aynı dosyadan: yükseklik, türü ve bağlantısı src/binalar.json'da
export const BILGI = Object.entries(B).map(([id, b]) => ({ id, ...b })).concat([{ id: 'cami', ad: 'Finans Merkezi Camii', yer: V.cami.orta.map(Math.round), h: V.cami.minareH, arti: 4, kat: null, tip: 'olcum', url: 'https://www.openstreetmap.org/way/1303755060' }]);

function tcmb(y) {
  const m = B.tcmb.yer, aci = 45, kd = ccw([[68, 0], [0, 68], [-68, 0], [0, -68]].map(([a, b]) => [m[0] + a, m[1] + b]));
  // kaide
  y.prizma(otele(kd, -7), ALT, 26, { tur: 6, renk: TAS, tohum: 3, isik: 1, taban: 0, cati: '#9b958a' });
  y.dilim(otele(kd, -7), 0, 27, 4.1, 0.9, 1.5, TAS, { isik: 1 }); y.bant(otele(kd, -7), 26, 1.2, 1.2, TAS);
  // dört köşe pavyonu ve küçük külahlar
  for (const q of kd) {
    const c = [m[0] + (q[0] - m[0]) * 0.76, m[1] + (q[1] - m[1]) * 0.76], p = pahli(...c, 27, 3, aci);
    y.prizma(p, ALT, 42, { tur: 6, renk: TAS, tohum: q[0], isik: 1.2, taban: 0 }); y.dilim(p, 0, 43, 3.1, 0.75, 1.3, TAS, { bas: 1, isik: 1.2 }); y.bant(p, 42, 1.4, 1.5, TAS);
    const d = pahli(...c, 22, 3, aci); y.prizma(d, 43, 51, { tur: 1, renk: BAKIR, tohum: 5 }); y.dilim(d, 43, 51.5, 2.6, 0.3, 0.7, BAKIR);
    y.piramit(pahli(...c, 25, 4, aci), 51, 75, 11, BAKIR, { us: 1.25, son: 0.06 }); y.piramit(pahli(...c, 2.2, 0.6, aci), 75, 87, 5, BAKIR, { us: 0.8, son: 0.08 });
  }
  // pavyonlarda yüksek kapı açıklıkları; kenar ortalarında giriş saçağı ve iki yanda cam külah
  const yuzler = (p, en, is) => p.forEach((q, i) => { const r = p[(i + 1) % p.length], l = Math.hypot(r[0] - q[0], r[1] - q[1]); if (l > en) { const u = [(r[0] - q[0]) / l, (r[1] - q[1]) / l]; is((t, d) => [q[0] + u[0] * (l / 2 + t) + u[1] * d, q[1] + u[1] * (l / 2 + t) - u[0] * d], Math.atan2(u[1], u[0]) * 180 / Math.PI, l); } });
  for (const q of kd) yuzler(pahli(m[0] + (q[0] - m[0]) * 0.76, m[1] + (q[1] - m[1]) * 0.76, 27, 3, aci), 15, (n, ac) => { for (const t of [-5.4, 0, 5.4]) { y.kutu(...n(t, 0.7), 3.9, 1.6, 0, 13.5, '#23282b', ac); } for (const t of [-8.1, -2.7, 2.7, 8.1]) y.kutu(...n(t, 1.5), 1.5, 1.6, 0, 14.5, TAS, ac, 1.4); y.kutu(...n(0, 1.5), 17.8, 1.7, 13.5, 15, TAS, ac, 1.2); });
  yuzler(otele(kd, -7), 30, (n, ac) => { y.kutu(...n(0, 5), 25, 11, 7, 7.7, '#3f544f', ac, 2.4); y.kutu(...n(0, 5), 25.6, 11.6, 7.7, 8.1, BAKIR, ac); for (const t of [-11, -5.5, 5.5, 11]) y.kutu(...n(t, 9.4), 0.6, 0.6, 0, 7, '#4a5450', ac); for (let t = -10.5; t <= 10.5; t += 3) y.kutu(...n(t, 1.2), 2.5, 0.6, 0.1, 6, '#32433f', ac, 1.5); for (const t of [-13.5, 13.5]) { y.prizma(pahli(...n(t, -3), 7, 1.4, aci), 26, 29, { tur: 1, renk: BAKIR, tohum: 9 }); y.piramit(pahli(...n(t, -3), 6.6, 1.3, aci), 29, 47, 9, BAKIR, { us: 0.95, son: 0.05 }); } });
  // gövde: genişlik uydudan (külah saçağı 47 m, gövde çıkmaları 53 m), kademe kotları iki fotoğrafın ortalaması (docs/FOTO_KAYNAKLAR.md); belirsizlik genişlikte 3 m, kotta 10 m
  const [cx, cy] = m;
  for (const [w, a, b, t] of [[52.5, 24, 97, 11], [51.5, 97, 213, 12]]) {
    const p = pahli(cx, cy, w, 6.5, aci); y.prizma(p, a, b, { tur: 1, renk: '#6d7f78', tohum: t, taban: 24, isik: 0.5 });
    p.forEach((q, i) => {                                 // yüz başına dilim öbekleri; aradaki cam yarık kesintisiz iner
      const r = p[(i + 1) % 8], l = Math.hypot(r[0] - q[0], r[1] - q[1]), u = [(r[0] - q[0]) / l, (r[1] - q[1]) / l], ac = Math.atan2(u[1], u[0]) * 180 / Math.PI;
      const yer = l > 15 ? [0.015, 0.065, 0.115, 0.165, 0.215, 0.265, 0.315, 0.37, 0.63, 0.685, 0.735, 0.785, 0.835, 0.885, 0.935, 0.985] : [0.12, 0.5, 0.88];
      yer.forEach((s, j) => { const g = l > 15 && (j === 7 || j === 8) ? 1.9 : 0.8, d = 1.5; y.kutu(q[0] + u[0] * l * s + u[1] * d * 0.4, q[1] + u[1] * l * s - u[0] * d * 0.4, g, d, a, b + (j % 4 === 3 ? 2 : 0), TAS, ac, 0.8); });
      if (l < 15) for (let h = a + 4.2; h < b; h += 4.2) y.kutu((q[0] + r[0]) / 2 + u[1] * 0.4, (q[1] + r[1]) / 2 - u[0] * 0.4, l * 0.9, 0.9, h, h + 0.5, '#9a917f', ac);
    });
    y.bant(p, b - 1.2, 1.8, 1.1, TAS);
  }
  const ust = pahli(cx, cy, 51, 7, aci); y.prizma(ust, 213, 253, { tur: 1, renk: '#4c6a63', tohum: 13 });
  for (let h = 215; h < 253; h += 2.1) ust.forEach((q, i) => {   // köşelerde koyu yatay saçaklar, ortası cam
    const r = ust[(i + 1) % 8], l = Math.hypot(r[0] - q[0], r[1] - q[1]), u = [(r[0] - q[0]) / l, (r[1] - q[1]) / l], ac = Math.atan2(u[1], u[0]) * 180 / Math.PI;
    for (const [s, w] of l > 15 ? [[0.16, 0.32], [0.84, 0.32]] : [[0.5, 1]]) y.kutu(q[0] + u[0] * l * s + u[1] * 0.5, q[1] + u[1] * l * s - u[0] * 0.5, l * w, 1.5, h, h + 0.55, h % 4.2 < 2.1 ? '#4a4a42' : '#3f544f', ac);
  });
  y.bant(ust, 253, 1.2, 1.6, '#3f544f');
  const cam = pahli(cx, cy, 44.5, 6.5, aci); y.prizma(cam, 254, 273, { tur: 1, renk: BAKIR, tohum: 14, isik: 1 }); y.dilim(cam, 254, 274.5, 2.9, 0.35, 0.9, BAKIR);
  y.piramit(pahli(cx, cy, 46.6, 7, aci), 273, 322, 19, BAKIR, { us: 1.12, son: 0.13 });
  y.piramit(pahli(cx, cy, 6, 1.5, aci), 322, 339, 9, '#4d6f64', { us: 1.7, son: 0.16 });
  y.prizma(pahli(cx, cy, 0.8, 0.2), 338, B.tcmb.h, { renk: '#4d6f64' }); y.prizma(pahli(cx, cy, 1.9, 0.5), 342, 343.4, { renk: '#4d6f64', alt: true });
}

// Yüzler fotoğraflardan: güneydoğu yüzü kuşaklı ve bir ucunda dikey şeritli (dikey), Halkbank'ın kuzeydoğusu kuşaklı, B kulesininki kesintisiz dikey.
// Kuzeybatı yüzleri ve B kulesinin güneybatısı hiçbir karede net değil; dikey varsayıldı.
function halkKule(y, p, H, tohum, cati, kdKusak, dikeyBasta) {
  p = ccw(p); y.prizma(p, ALT, H, { tur: 3, renk: '#2b3a57', tohum, taban: 0, isik: 0.4, cati }); damlik(y, olcekle(p, 0.86), H, tohum, 0, cati);
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], ac = Math.atan2(u[1], u[0]) * 180 / Math.PI, m = (s, d) => [a[0] + u[0] * l * s + u[1] * d, a[1] + u[1] * l * s - u[0] * d];
    for (const s of [0, 1]) y.kutu(...m(s, 0), 3.4, 3.4, ALT, H + 5, BEJ, ac, 1);
    const gd = u[1] > 0 && u[0] > 0, kusak = gd || (kdKusak && u[1] > 0 && u[0] < 0), s0 = gd && dikeyBasta ? 0.28 : 0, s1 = gd && !dikeyBasta ? 0.72 : 1; y.kutu(...m(0.5, 0.2), l, 2.6, kusak ? H - 7 : H - 1, H + 5, BEJ, ac);
    if (gd) { const o = dikeyBasta ? 0.14 : 0.86; for (let k = -2; k <= 2; k++) y.kutu(...m(o + k * 0.045, 0.5), 0.9, 1.5, ALT, H - 6, BEJ, ac); y.kutu(...m(dikeyBasta ? 0.28 : 0.72, 0.4), 1.6, 1.8, ALT, H - 6, BEJ, ac); }
    if (!kusak) for (let s = 1; s < 10; s++) y.kutu(...m(s / 10, 0.3), 0.55, 1.1, ALT, H, '#8b8172', ac, 0.8);
    else for (let h = 6, g = 0; h < H - 8; h += 37, g++) {         // kat grupları arasında geri çekik ara kat
      const son = Math.min(H - 8, h + 32), o = (s0 + s1) / 2, L = l * (s1 - s0) - (gd ? 4 : 7); y.kutu(...m(o, 1), L, 2.2, h, h + 0.8, BEJ, ac); y.kutu(...m(o, 1), L, 2.2, son, son + 0.8, BEJ, ac);
      for (let s = 1; s < 6; s++) y.kutu(...m(s0 + (s1 - s0) * s / 6, 1.1), 0.5, 1.9, h, son, '#6e6a66', ac);
      if (son < H - 8) for (let s = s0 + 0.06; s < s1 - 0.05; s += 0.03) y.kutu(...m(s, 0.5), 0.35, 1, son + 0.8, son + 5, BRONZ, ac);
    }
  });
}

// Halkbank kaidesi (iki Commons fotoğrafından): bej çerçeve içinde boydan dikey cam, altta geri çekik kat ve kalın kolonlar; ölçüler gözle
function halkKaide(y, p, H, cati) {
  p = ccw(p); const A = 9.5, ic = otele(p, -1.6);
  y.prizma(ic, ALT, A, { tur: 1, renk: '#1f2a33', tohum: 33, taban: 0, isik: 0.8 }); y.prizma(p, A, H, { tur: 1, renk: '#24384f', tohum: 30, taban: A, isik: 0.6, cati, alt: true });
  y.bant(p, A - 0.2, 1.5, 0.9, BEJ); y.bant(p, H - 1, 1.9, 0.9, BEJ);
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], ac = Math.atan2(u[1], u[0]) * 180 / Math.PI, m = (t, d) => [a[0] + u[0] * t + u[1] * d, a[1] + u[1] * t - u[0] * d];
    const n = Math.max(1, Math.round(l / 3.9)); if (l < 4) return;
    for (let j = 0; j <= n; j++) {
      y.kutu(...m(l * j / n, 0.35), 0.85, 1.1, A, H, BEJ, ac, 1); if (j % 3 === 0) y.kutu(...m(Math.min(l - 0.8, Math.max(0.8, l * j / n)), -0.8), 1.6, 1.6, ALT, A, BEJ, ac, 1.1);
      if (j < n) y.kutu(...m(l * (j + 0.5) / n, 0.1), 0.16, 0.3, A, H, '#5d6166', ac);
    }
  });
  damlik(y, olcekle(p, 0.62), H, 34, 0, cati);
}
export function kampus(veri, ayrisik = false) {
  const y = new Yapi(), k = Object.fromEntries(Object.entries(veri.kampus).map(([i, d]) => [i, ccw(cift(d))])), K = V.kaide, M = V.meydan, engel = [];
  const g = ccw(cift(veri.guverte)), kg = otele(g, 0.8); y.duvar(g, -10, g, 0, { renk: '#b8b0a2', isik: 0.7, taban: -10 }); y.dilim(g, -10, -1.2, 5.8, 0.5, 0.35, '#c6beb0'); y.dilim(g, -10, -1.2, 2.9, 0.07, 0.12, '#8f887c'); for (const h of [-6.6, -3.9]) y.bant(g, h, 0.07, 0.06, '#8f887c'); { // yola bakan güverte yüzünde dükkân açıklıkları (güneybatı cephesi fotoğraflarda görünüyor)
    const o = otele(g, 0.25); g.forEach((a, i) => { const b = g[(i + 1) % g.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / l, (a[0] - b[0]) / l], x = (a[0] + b[0]) / 2; if (l < 9 || n[0] * -0.7 + n[1] * -0.7 < 0.8 || x < -300 || x > -40) return; const p = [o[i], o[(i + 1) % g.length]], q = [p[0], p[1], [p[1][0] - n[0] * 0.2, p[1][1] - n[1] * 0.2], [p[0][0] - n[0] * 0.2, p[0][1] - n[1] * 0.2]]; y.duvar(q, -6.2, q, -1.6, { tur: 10, renk: '#cfc8bb', tohum: 93, taban: -6.2, isik: 0.6 }); y.dilim(q, -6.5, -1.2, 5.4, 1, 0.6, '#d8d1c4', { kenar: (j) => j === 0 }); }); }
  g.forEach((_, i) => { const k = kenar(g, i), [a, b] = k.at(k.l / 2); if (k.l > 8 && a < -375 && b < 260 && k.u[1] < -0.3) yuzluDuvar(y, k, -8, -1.2, '#e2ddd2'); if (k.l > 6 && a > 118 && a < 182 && b < -205) altCephe(y, k, -8, 0.3); if (k.l > 8 && a > -156 && a < -78 && b < -140) koyuKanat(y, k, -8, -1.2); });   // E/F önündeki üçgen yüzeyli duvar
  y.duvar(kg, -1.2, kg, -0.2, { renk: '#d3ccbf' }); y.duvar(kg, -0.2, g, 0, { renk: '#d3ccbf' }); y.korkuluk(g, 0, 1.05, 0.45, '#c9c2b5');
  const C_ = (i) => { y.esya = B[i].esya; return B[i].cati; };   // sıradaki çatının uydudan okunan donanımı
  const tasi = (p, m) => { const o = orta(p); return p.map((q) => [q[0] - o[0] + m[0], q[1] - o[1] + m[1]]); }, t = (id) => ccw(B[id].taban), u = (id) => B[id].h - 3.1, e = (p) => { engel.push(ccw(p)); return p; };   // OSM biçimi, ölçülen yer
  tcmb(y); e(dik(...B.tcmb.yer, 100, 100, 45));
  const z1 = e(tasi(k[1132948418], B.ziraat1.yer)), z2 = e(tasi(k[1132948419], B.ziraat2.yer)), sirt = ([a, b], l) => l.map(([u, v]) => [a + u, b + v]);
  ziraatKule(y, z1, B.ziraat1.h - 11.6, 21, sirt(B.ziraat1.yer, [[15.5, -20.5], [-12.5, 21.5]]), C_('ziraat1')); ziraatKule(y, z2, B.ziraat2.h - 11.6, 22, sirt(B.ziraat2.yer, [[15, -20.5], [-13, 21.5]]), C_('ziraat2'));
  ziraatKaide(y, e(K.ziraat.p), K.ziraat.h, [B.ziraat1.yer[0] - 35, B.ziraat1.yer[1] + 52, 40, 28], [B.ziraat1.yer[0] - 6, B.ziraat1.yer[1] + 40]); e(dik(B.ziraat1.yer[0] - 20, B.ziraat1.yer[1] + 46, 66, 28, -45));
  halkKule(y, e(t('halk1')), B.halk1.h - 5, 31, C_('halk1'), true, true); halkKule(y, e(t('halk2')), B.halk2.h - 5, 32, C_('halk2'), false, false); for (const i of ['halk1', 'halk2']) halkKaide(y, e(K[i].p), K[i].h, C_(i));
  vakifKule(y, e(tasi(k[922036225], B.vakif1.yer)), B.vakif1.h - 1.5, 41, C_('vakif1')); vakifKule(y, e(tasi(k[922036226], B.vakif2.yer)), B.vakif2.h - 1.5, 42, C_('vakif2')); for (const i of ['vakif1', 'vakif2']) vakifGiris(y, olcekle(e(ccw(K[i].p)), 1 / 1.12));
  for (const [i, r, n] of [['G', '#a4968d', 58], ['borsa', '#b7aca6', 56]]) ofis(y, e(K[i].p), u(i), { ust: C_(i), renk: r, tohum: n, kaide: K[i].h, govde: t(i) });
  { // Borsa'nın batı yüzü beyaz panel (CTBUH/Turner fotoğrafları)
    const q = otele(t('borsa'), 0.7), bati = (i) => { const a = q[i], b = q[(i + 1) % q.length]; return b[1] - a[1] < -0.9 * Math.hypot(b[0] - a[0], b[1] - a[1]); }, z = K.borsa.h + 4.6, T = B.borsa.h - 9.1;
    q.forEach((a, i) => { if (!bati(i)) return; const b = q[(i + 1) % q.length], c = [(a[0] + b[0]) / 2 + 3, (a[1] + b[1]) / 2], l = Math.abs(a[1] - b[1]); y.prizma(dik(...c, 6, l, 0), z, T, { tur: 5, renk: '#e8e6e0', tohum: 57, taban: z }); }); y.dilim(q, z, T, 5.8, 0.8, 1, '#eeece6', { kenar: bati }); }
  ofis(y, e(otele(t('I'), 2)), u('I'), { ust: C_('I'), renk: '#998e88', tohum: 54, govde: t('I') }); ofis(y, e(otele(t('J'), 2)), u('J'), { ust: C_('J'), renk: '#8b7a72', tohum: 50, yarik: true, govde: t('J') }); ofis(y, e(otele(t('kuveyt'), 4)), u('kuveyt'), { ust: C_('kuveyt'), renk: '#a08e86', kaideRenk: '#85776f', tohum: 52, kaide: 17, govde: t('kuveyt') });
  for (const i of ['EF', 'D', 'EFkopru']) { const p = ccw(e(K[i].p)); kanatliKaide(y, p, K[i].h, { giris: i === 'EF' && { kenar: (k) => k.l > 120, t: 0.6 } }); damlik(y, olcekle(p, 0.93), K[i].h + 0.8, 60, 14, '#c2b299'); } for (const [i, n] of [['D', 61], ['E', 62], ['F', 63]]) camKule(y, t(i), 30, u(i), n, C_(i), ayrisik ? { E: 'tas', F: 'bronz' }[i] : undefined);
  ofis(y, e(t('K')), u('K'), { ust: C_('K'), renk: BEYAZ, tohum: 84, cati: BEYAZ, govde: otele(t('K'), -1.2) }); alcak(y, e(K.K.p), K.K.h, { renk: BEYAZ, tohum: 86 });
  ofis(y, e(t('L')), u('L'), { ust: C_('L'), renk: '#d9d2c6', tohum: 74, serit: true, kaide: 16 }); koyuCam(y, e(t('M')), B.M.h - 4.2, 80, C_('M')); beyaz(y, e(t('N')), B.N.h - 11.6, 78, 8, C_('N')); { const p = t('N'), i = p.findIndex((_, j) => { const [a, b] = kenar(p, j).at(kenar(p, j).l / 2); return a < 200 && b > -210 && b < -200; }); motifliYuz(y, kenar(p, i), 12.5, 4.6, B.N.h - 6); }
  ofis(y, e(k[1238012473]), u('B'), { ust: C_('B'), renk: '#6f6a66', kaideRenk: '#d8d3c8', tohum: 72, tur: 8, cati: '#d9d6cf' }); balkon(y, e(t('C')), B.C.h - 4, 76, C_('C')); cami(y, k[1303755060], V.cami); e(dik(...V.cami.orta, 24, 24, V.cami.aci));
  const my = meydan(y, veri, M, e), bh = bahceler(y, [['EF', ['E', 'F']], ['D', ['D']]].map(([i, q]) => [ccw(K[i].p), K[i].h + 0.8, q.map(t)]), my.cali); bh.engel.forEach(e); my.avluAgac.push(...bh.agac);
  for (const [t, q, h] of M.dam) { const p = ccw(q), m = orta(p); if (t === 'c') { y.prizma(p, h - 1.2, h, { renk: '#d9d6cd', cati: '#d9d6cd' }); const c = olcekle(p, 0.92); y.duvar(c, h, olcekle(c, 0.03, m), h + 4.2, { tur: 9, renk: '#8fa6a6', tohum: 95, taban: h, isik: 0.6 }); } else { y.prizma(p, h, h + (t === 's' ? 0.35 : 0.7), { renk: '#cfc7b6', cati: t === 's' ? '#cfc7b6' : '#56693a' }); if (t === 's') y.kapak(olcekle(p, 0.86), h + 0.37, '#4f7f86'); else { const [a, b, c, d] = p, l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 1.8)); for (let i = 0; i < n; i++) { const k = (i + 0.5) / n; my.cali.push([(a[0] + d[0]) / 2 + (b[0] - a[0]) * k, h + 0.1, -((a[1] + d[1]) / 2 + (b[1] - a[1]) * k), 1.5 + (i % 3) * 0.35]); } } } }
  for (const q of M.yapi) { const p = e(ccw(q.p)); y.prizma(p, 0, q.h, { tur: 10, renk: '#a8a294', tohum: 92, taban: 0, cati: '#b9b2a4' }); y.bant(p, q.h, 0.3, 0.5, BEYAZ); }
  { const [a, b, r] = M.kubbe, c = (s) => Array.from({ length: 20 }, (_, i) => [a + Math.cos(i / 10 * Math.PI) * r * s, b + Math.sin(i / 10 * Math.PI) * r * s]); e(c(1)); for (let i = 0; i < 6; i++) { const u = i / 12 * Math.PI, v = (i + 1) / 12 * Math.PI; y.duvar(c(Math.cos(u)), r * 0.7 * Math.sin(u), c(Math.max(0.1, Math.cos(v))), r * 0.7 * Math.sin(v), { tur: 9, renk: BEYAZ, tohum: 90, taban: 0, isik: 0.4 }); } }
  kademe(y, M.amfi, 5, 11, 3.6); { const [a, b] = M.amfi; e(Array.from({ length: 13 }, (_, j) => { const w = (-65 + j * 130 / 12) * Math.PI / 180; return [a + Math.cos(w) * 48, b + Math.sin(w) * 48]; }).concat([[a, b]])); }
  // girişler: her yapıda bir tane, adıyla (banka logosu yok)
  const G = (id, ham, renk, o = {}) => [ham, { ad: B[id].ad, renk, ...o }], acik = (a, b) => icinde(g, a, b) && ![...engel, ...my.bahce].some((p) => icinde(p, a, b));
  const gr = girisler(y, [G('G', K.G.p, '#a4968d'), G('borsa', K.borsa.p, '#c9c2ba'), G('I', otele(t('I'), 2), '#998e88'), G('J', otele(t('J'), 2), '#8b7a72'), G('kuveyt', otele(t('kuveyt'), 4), '#85776f'), G('E', K.EF.p, '#cbbfb4', { ad: 'E · F Blok' }), G('D', K.D.p, '#cbbfb4'), G('K', K.K.p, BEYAZ), G('L', t('L'), '#d9d2c6'), G('M', t('M'), '#cdc3ba'), G('N', t('N'), BEYAZ), G('B', k[1238012473], '#d8d3c8'), G('C', t('C'), '#cbc0b8'), G('halk1', K.halk1.p, BEJ, { h: 9, en: 16 }), G('halk2', K.halk2.p, BEJ, { h: 9, en: 16, ad: 'Halk Kuleleri' }),
    G('ziraat1', dik(B.ziraat1.yer[0] - 6, B.ziraat1.yer[1] + 40, 26, 30, -45), '#8d8983', { yon: [-0.707, -0.707], tabelasiz: true, en: 14, h: 7, saksisiz: true }), G('ziraat2', dik(B.ziraat1.yer[0] - 6, B.ziraat1.yer[1] + 40, 26, 30, -45), '#8d8983', { yon: [0.707, 0.707], tabelasiz: true, saksisiz: true }),
    ...['vakif1', 'vakif2'].flatMap((i) => [[-0.707, 0.707], [0.707, -0.707]].map((yon) => G(i, olcekle(ccw(K[i].p), 0.66 / 1.12), '#7d8a92', { yon, h: 4.9, en: 10, sacak: 1.6, tabelasiz: true, saksisiz: true })))], acik);
  engel.push(...gr.engel.map(ccw)); my.cali.push(...gr.cali);
  const dl = dolgu(y); engel.push(...dl.engel.map(ccw)); my.cali.push(...dl.cali); my.avluAgac.push(...dl.agac);
  return { yapi: y, engel, giris: gr, dolgu: dl, guverte: g, avlu: olcekle(ccw(k[1303755060]), 0.985), ...my };
}
