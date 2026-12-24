import { camKorkuluk, kenar } from './ayrinti.js';
import { ccw, cift, olcekle, orta, otele } from './geo.js';

export const DIP = -5.2;                                   // avlu tabanı: bir kat aşağı, derinlik ölçülmedi
const TAS = '#b9b1a3', DUVAR = '#ddd8cc', KOYU = '#4a4744', CIT = '#4c6234', AHSAP = '#8f5636', KUL = '#7c7a73';

// Çarşı yapısı: iki kanat, düz geniş saçak, ortada duvardan çatıya çıkan açık renkli çizgiler
function pavyon(y, q, p) {
  const [k, d, , b] = q.p, o = orta(q.p), L = Math.hypot(d[0] - k[0], d[1] - k[1]), W = Math.hypot(b[0] - k[0], b[1] - k[1]), u = [(d[0] - k[0]) / L, (d[1] - k[1]) / L], ac = Math.atan2(u[1], u[0]) * 180 / Math.PI, yer = (s, t) => [o[0] + u[0] * s - u[1] * t, o[1] + u[1] * s + u[0] * t];
  const ic = otele(p, -1.9); y.prizma(ic, 0, 4.4, { tur: 10, renk: KOYU, tohum: 91, taban: 0, isik: 0.7 }); y.dilim(ic, 0, 4.4, 9.3, 2.1, 0.35, '#b9b1a7', { isik: 0.6 }); y.dilim(ic, 0, 4.4, 3.1, 0.22, 0.4, '#4d4a48');
  // ince turuncu ahşap çıta öbekleri ve iki kademeli gri saçak
  ic.forEach((_, i) => { const k = kenar(ic, i); for (let t = 4.6; t < k.l - 2; t += 9.3) for (let c = 0; c < 5; c++) y.kutu(...k.at(t - 1.1 + c * 0.55, 0.35), 0.2, 0.5, 0, 4.4, AHSAP, k.ac, 0.8); });
  y.kapak(p, 4.38, '#a58a6c', true, 1.2); y.bant(p, 4.4, 0.22, 0, '#8f908d'); y.bant(otele(p, -0.7), 4.62, 0.12, 0, '#4b4c4c'); y.bant(otele(p, -0.35), 4.74, 0.24, 0, '#9b9c99'); y.kapak(otele(p, -0.35), 4.99, KUL);
  if (q.cam) for (const s of [-L / 4 - 0.3, L / 4 + 0.3]) { const en = L * 0.41, boy = W * 0.86; y.kutu(...yer(s, 0), en, boy, 4.9, 5.4, '#d9d8d2', ac); for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) y.kutu(...yer(s + (i - 1.5) * en / 4.2, (j - 2) * boy / 5.2), en / 5.8, boy / 7, 5.3, 5.46, '#8b9a8c', ac); }
  for (let i = 0; i < q.n; i++) { const s = (i - (q.n - 1) / 2) * 2.3; y.kutu(...yer(s, 0), 1.05, W - 0.5, 4.9, 5.4, '#e4e3df', ac); for (const v of [-1, 1]) y.kutu(...yer(s, v * (W / 2 - 1.2)), 1.05, 0.5, 0, 4.9, '#d6d3cb', ac); }
}
// Alt kata açılan avlu: içe bakan açık renk duvar, korkuluk duvarı, kademeli çit
function avlu(y, p) {
  // beyaz parapet kuşağı, altında geri çekik ışıklı çarşı ve traverten ayaklar (SP Architects fotoğrafları; derinlikler tahmin)
  const ters = [...p].reverse(), ic = otele(p, 3.2), icTers = [...ic].reverse(), BAS = -1.9; y.duvar(ters, BAS, ters, 0.05, { renk: '#dcd6c9', isik: 0.8 }); camKorkuluk(y, p);
  y.duvar(icTers, DIP, icTers, BAS, { tur: 10, renk: '#8a7458', tohum: 98, taban: DIP, isik: 1.6 }); y.kapak(ic, DIP - 0.03, '#a98f70'); y.duvar(p, BAS, ic, BAS + 0.02, { renk: '#b08a5c', isik: 1.6 });
  p.forEach((_, i) => { const k = kenar(p, i), n = Math.round(k.l / 6.5); y.kutu(...k.at(k.l / 2, -0.06), k.l, 0.1, BAS, BAS + 0.14, '#c69a55', k.ac, 2); for (let q = 0; q < n; q++) y.kutu(...k.at((q + 0.5) * k.l / n, 0.9), 1.1, 1.1, DIP, BAS, '#a58c6c', k.ac, 1.6); });
  p.forEach((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 9) return; const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], ac = Math.atan2(u[1], u[0]) * 180 / Math.PI; y.kutu((a[0] + b[0]) / 2 + u[1] * 0.95, (a[1] + b[1]) / 2 - u[0] * 0.95, l - 1.6, 0.8, 0, 0.7, CIT, ac); });
}
function kemerSirasi(y, p, i) {
  const a = p[i], b = p[(i + 1) % p.length], c = orta(p), L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], N = 4, S = 14, H = 2.4, ac = Math.atan2(u[1], u[0]) * 180 / Math.PI;
  const nok = (k, h) => { const s = (k / (N * S) - 0.5) * L; return [c[0] + u[0] * s, 0.25 + Math.abs(Math.sin(k / S * Math.PI)) ** 0.8 * H + h, -(c[1] + u[1] * s)]; }, w = [-u[1] * 0.75, 0, -u[0] * 0.75];
  y.kutu(c[0], c[1], L, 3.4, 0, 0.18, '#3f5230', ac); y.kutu(c[0], c[1], L, 1.1, 0.18, 0.26, '#39464a', ac);
  for (let k = 0; k < N * S; k++) { const q = nok(k, 0), r = nok(k + 1, 0); y.serit(nok(k, 0.2), nok(k + 1, 0.2), w, '#ece9e0', [0, 1, 0]); for (const v of [-1, 1]) y.serit([q[0] + w[0] * v, q[1], q[2] + w[2] * v], [r[0] + w[0] * v, r[1], r[2] + w[2] * v], [0, 0.2, 0], '#dcd8cd', [0, 1, 0]); }
}
function semsiye(y, x, z) { const c = (r) => Array.from({ length: 8 }, (_, i) => [x + Math.cos(i / 4 * Math.PI) * r, z + Math.sin(i / 4 * Math.PI) * r]); y.kutu(x, z, 0.07, 0.07, 0, 2.7, '#6b625a'); y.duvar(c(1.15), 2.3, c(0.06), 2.8, { renk: '#8a6a55', isik: 0.5 }); y.kapak(c(1.15), 2.3, '#6f5444', true); y.prizma(c(0.4), 0.7, 0.75, { renk: '#d8d2c6', cati: '#d8d2c6' }); for (const s of [-1, 1]) y.kutu(x + s * 0.75, z, 0.42, 0.42, 0, 0.45, '#8d8378'); }

export function meydan(y, veri, M, e) {
  for (const q of M.pavyon) pavyon(y, q, e(ccw(q.p)));
  for (const q of M.pavyon2) { const p = e(ccw(q)), ic = olcekle(p, 0.88); y.prizma(ic, 0, 3.9, { tur: 10, renk: KOYU, tohum: 94, taban: 0, isik: 0.5 }); y.dilim(ic, 0, 3.9, 5, 1.6, 0.35, '#b5aa9d', { isik: 0.6 }); y.bant(p, 3.9, 0.5, 0, '#96958f'); y.kapak(olcekle(p, 0.8), 4.44, '#777a78'); }
  for (const [q, h, c] of M.duz) { const p = e(ccw(q)); y.prizma(p, 0, h, { renk: DUVAR, cati: c }); y.bant(p, h, 0.12, 0.05, '#e9e6de'); y.kapak(olcekle(p, 0.96), h + 0.13, c); }
  const cukur = M.cukur.map((q) => e(ccw(q))), bahce = veri.bahce.map((b) => ccw(cift(b))), cali = [], avluAgac = []; cukur.forEach((p) => avlu(y, p));
  M.ada.forEach(([x, z, r, t], i) => { const c = (k) => Array.from({ length: 14 }, (_, j) => { const w = j / 7 * Math.PI, s = r * k * (1 + 0.18 * Math.cos(2 * w + i)); return [x + Math.cos(w) * s, z + Math.sin(w) * s]; }); y.prizma(c(1), DIP, DIP + 0.75, { renk: '#d8cbb6', cati: '#6b7d48', isik: 1 }); if (t) avluAgac.push([x, DIP + 0.3, -z, 4.6 + (i % 4) * 0.4]); for (let j = 0; j < 4; j++) { const w = j * 1.7 + i; cali.push([x + Math.cos(w) * r * 0.6, DIP + 0.15, -(z + Math.sin(w) * r * 0.6), 1.5 + (j % 3) * 0.25]); } });
  // Halkbank önündeki dalgalı beyaz kemerler: uyduda sekiz ince şerit, SP GeneralView ve Commons karesinde kemer. Yükseklik (2,4 m) tahmin
  const boyEn = (p) => { const l = p.map((a, i) => { const b = p[(i + 1) % p.length]; return Math.hypot(b[0] - a[0], b[1] - a[1]); }), u = Math.max(...l); return [u, Math.min(...l), l.indexOf(u)]; };
  const kemerler = bahce.filter((p) => { const m = orta(p), [u, k] = boyEn(p); return m[0] > -180 && m[0] < -140 && m[1] > -115 && m[1] < -80 && u > 30 && u / k > 12; }); kemerler.forEach((p) => kemerSirasi(y, p, boyEn(p)[2]));
  // çimler: taş bordür, kenarda alçak çalılar
  bahce.forEach((p, i) => { if (kemerler.includes(p)) return; y.prizma(p, 0, 0.28, { renk: TAS, cati: '#56693a' }); const m = orta(p); let A = 0; p.forEach((a, j) => { const b = p[(j + 1) % p.length]; A += (a[0] * b[1] - b[0] * a[1]) / 2; }); if (A > 420) return;
    olcekle(p, 0.8, m).forEach((a, j, q) => { const b = q[(j + 1) % q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(l / 1.7); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n; cali.push([a[0] + (b[0] - a[0]) * t, -0.35, -(a[1] + (b[1] - a[1]) * t), 1.3 + ((i + j + k) % 4) * 0.2]); } }); });
  // orta ağaç sırasının iki yanında kesintili alçak çit
  M.sira.forEach((a, i) => { const b = M.sira[i + 1]; if (!b) return; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > 6) return; const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], ac = Math.atan2(u[1], u[0]) * 180 / Math.PI; for (const s of [-1.25, 1.25]) y.kutu((a[0] + b[0]) / 2 - u[1] * s, (a[1] + b[1]) / 2 + u[0] * s, l, 0.7, 0, 0.6, CIT, ac); });
  for (let i = 0; i < veri.magac.length; i += 4) y.kutu(veri.magac[i], veri.magac[i + 1], 1.5, 1.5, 0, 0.75, '#d9d5cb', 45);   // ağaçlar beyaz kare saksıda (saksı biçimi fotoğraftan)
  // ağaç sırasının iki yanında açık taş yürüyüş yolu ve mor-gri kenar şeridi
  M.sira.forEach((a, i) => { const b = M.sira[i + 1]; if (!b) return; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > 6) return; const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], ac = Math.atan2(u[1], u[0]) * 180 / Math.PI; for (const [s, en, c] of [[2.7, 1.8, '#a99f8e'], [3.85, 0.5, '#5f5250'], [-2.7, 1.8, '#a99f8e'], [-3.85, 0.5, '#5f5250']]) y.kutu((a[0] + b[0]) / 2 - u[1] * s, (a[1] + b[1]) / 2 + u[0] * s, l + 0.05, en, 0, 0.1, c, ac); });
  M.semsiye.forEach(([a, b]) => { semsiye(y, a, b); e([[a - 0.9, b - 0.6], [a + 0.9, b - 0.6], [a + 0.9, b + 0.6], [a - 0.9, b + 0.6]]); });
  return { cukur, bahce, cali, avluAgac };
}
