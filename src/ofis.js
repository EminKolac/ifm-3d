import { ccw, icinde, olcekle, otele } from './geo.js';
import { esyaCiz } from './cati.js';

const ALT = -7, KOYU = '#4a4640', BEYAZ = '#d8d1c3';
const kenar = (p, i) => { const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { l, ac: Math.atan2(u[1], u[0]) * 180 / Math.PI, at: (t, d = 0) => [a[0] + u[0] * t + u[1] * d, a[1] + u[1] * t - u[0] * d] }; };

// Zemin kat camı ve üst kornişi
export function zeminKat(y, p, renk, tohum) { const g = otele(p, 0.12); y.duvar(g, 0, g, 4.6, { tur: 10, renk: KOYU, tohum, taban: 0, isik: 0.6 }); y.bant(p, 4.6, 0.7, 0.9, renk); }
// Çatı donanımı
export function damlik(y, p, h, t, n0 = 14, ust = '#76746e', tam = olcekle(p, 1.2), alt) {
  y.kapak(ccw(p), h + 0.02, ust); if (y.esya) { const e = y.esya; y.esya = null; esyaCiz(y, tam, h + 0.02, e); if (alt) esyaCiz(y, alt.p, alt.h, e.filter((q) => !icinde(tam, q[1], q[2]))); return; } const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys); let r = t * 97 + 13; const R = () => ((r = (r * 16807) % 2147483647) / 2147483647);
  for (let i = 0, n = 0; i < 70 && n < n0; i++) { const x = a + R() * (b - a), z = c + R() * (d - c); if (![[4, 0], [-4, 0], [0, 4], [0, -4]].every(([u, v]) => icinde(p, x + u, z + v))) continue; n++; y.kutu(x, z, 2 + R() * 4, 1.8 + R() * 3, h, h + 1.2 + R() * 1.8, ['#a9a9a5', '#8f918f', '#bcbab3'][n % 3]); }
}
// Sütunlar üstünde açık teraslı, yüzer çatı
function yuzerCati(y, g, H, renk, ust = renk) { const ic = olcekle(g, 0.86); y.korkuluk(g, H, H + 1.1, 0.35, renk); y.prizma(ic, H, H + 5, { tur: 10, renk: KOYU, tohum: 5, cati: KOYU }); y.dilim(otele(g, -0.8), H, H + 5.2, 7, 0.7, 0.7, renk); y.bant(g, H + 5.2, 1.1, 2.6, renk); y.kapak(otele(g, 2.4), H + 6.33, ust); y.korkuluk(otele(g, 2.4), H + 6.33, H + 7.1, 0.7, renk); damlik(y, olcekle(g, 0.8), H + 6.34, 3, 6, ust, otele(g, 1)); }

// Kaide, geri çekik kat, ızgaralı gövde, yüzer çatı
export function ofis(y, p, H, { renk = '#b9b4aa', kaideRenk = renk, kaide = 20, tohum = 1, tur = 5, genis = 3.4, cati = '#5d5249', yarik = false, serit = false, govde, ust } = {}) {
  p = ccw(p); const g = govde ? ccw(govde) : olcekle(p, 0.93), T = H - 6;
  y.prizma(p, ALT, kaide, { tur: 6, renk: kaideRenk, tohum, taban: 0, isik: 1.1 }); y.dilim(p, 4.6, kaide, genis * 1.7, 1.1, 1.4, kaideRenk, { isik: 1.2 }); y.bant(p, kaide, 1, 1, kaideRenk); zeminKat(y, p, kaideRenk, tohum);
  y.prizma(olcekle(g, 0.93), kaide, kaide + 4.6, { tur: 10, renk: KOYU, tohum: tohum + 2 }); const b = kaide + 4.6; y.prizma(g, b, T, { tur, renk, tohum: tohum + 1, taban: b, alt: true }); y.bant(g, b - 0.2, 0.9, 0.9, renk);
  if (tur === 5) { y.dilim(g, b, T, genis * 1.72, 0.75, 1, renk); for (let h = b + 8; h < T; h += 8) y.bant(g, h, 0.45, 0.55, renk); } else { y.dilim(g, b, T, 6.4, 0.6, 0.8, renk); y.dilim(g, b, T, 2.13, 0.16, 0.35, renk); for (let h = b + 7.2; h < T; h += 7.2) y.bant(g, h, 0.4, 0.5, renk); }
  if (yarik) g.forEach((_, i) => { const k = kenar(g, i); if (k.l < 38) return; y.kutu(...k.at(k.l * 0.34, 0.5), 5.4, 2.2, ALT + 12, T, '#27323a', k.ac); for (let h = b; h < T; h += 4) y.kutu(...k.at(k.l * 0.34, 0.7), 5.4, 2.2, h, h + 0.35, '#46545e', k.ac); });
  if (serit) for (let h = b + 12; h < T - 6; h += 20) { const q = otele(g, 0.5); y.duvar(q, h, q, h + 5, { renk: '#d9d2c5' }); y.dilim(q, h, h + 5, 1.5, 0.5, 0.9, '#efe9dd'); y.bant(q, h + 5, 0.4, 0.8, '#d9d2c5'); y.bant(q, h - 0.4, 0.4, 0.8, '#d9d2c5'); }
  yuzerCati(y, g, T, cati, ust);
}
export function alcak(y, p, H, o = {}) { p = ccw(p); const r = o.renk ?? BEYAZ;
  if (o.giris) p.forEach((_, i) => { const k = kenar(p, i); if (k.l < 30) return; y.kutu(...k.at(k.l / 2, 1), 21, 3, 0, 13, '#262d38', k.ac, 1.5); for (let t = -9; t <= 9; t += 3) y.kutu(...k.at(k.l / 2 + t, 2.6), 0.5, 0.8, 0, 13, '#8b8172', k.ac, 1.5); for (const t of [-11, 11]) y.kutu(...k.at(k.l / 2 + t, 1.6), 2, 4.4, 0, 15, r, k.ac, 1.5); y.kutu(...k.at(k.l / 2, 4.2), 24, 9.6, 13, 14.6, r, k.ac, 1.6); });
  y.prizma(p, ALT, H, { tur: o.tur ?? 5, renk: r, tohum: o.tohum ?? 1, taban: 0, isik: 1 }); y.dilim(p, 4.6, H, o.ara ?? 5.8, o.ara ? 1.3 : 0.9, 1.2, r, { isik: 1 }); if (o.ara) y.bant(p, H * 0.45, 1.3, 0.7, r, 0.8); y.bant(p, H, 1.1, 1.2, r); zeminKat(y, p, r, o.tohum ?? 1); damlik(y, olcekle(p, 0.86), H + 1.1, o.tohum ?? 1); }

// Beyaz panel cephe: üçlü dar pencere öbekleri, gölgeli son kat, üstte geri çekik mor kahve kütle
export function beyaz(y, p, H, tohum, ek, ust) {
  p = ccw(p); y.prizma(p, ALT, H - 5, { tur: 3, renk: '#5b6470', tohum, taban: 0, isik: 0.6 }); zeminKat(y, p, BEYAZ, tohum);
  p.forEach((_, i) => { const k = kenar(p, i); if (k.l < 5) return; const n = Math.max(1, Math.round(k.l / 7.2)), w = k.l / n; for (let j = 0; j <= n; j++) y.kutu(...k.at(j * w, 0.25), 1.7, 1.1, 4.6, H - 5, BEYAZ, k.ac, 0.9); for (let j = 0; j < n; j++) for (const s of [0.36, 0.64]) y.kutu(...k.at((j + s) * w, 0.2), 0.62, 0.7, 5, H - 5, BEYAZ, k.ac, 0.9); });
  for (let h = 9.2; h < H - 5; h += 4.6) y.bant(p, h, h % 9.2 < 1 ? 1.5 : 0.8, 0.6, BEYAZ, 0.4); y.bant(p, H - 5.4, 0.6, 0.9, BEYAZ);
  const g = olcekle(p, 0.93); y.prizma(g, H - 5, H, { tur: 10, renk: '#6b6468', tohum: tohum + 1 }); y.dilim(otele(p, -0.6), H - 5, H, 7.2, 0.6, 0.6, BEYAZ); y.bant(p, H, 1, 2, BEYAZ);
  const u = otele(p, -4); y.prizma(u, H + 1, H + ek, { tur: 8, renk: '#7c7577', tohum: tohum + 2 }); y.dilim(u, H + 1, H + ek, 2.6, 0.35, 0.6, '#7c7577'); y.bant(u, H + ek, 0.9, 1.6, '#7c7577'); y.kapak(otele(ccw(u), 1.4), H + ek + 0.92, ust); y.korkuluk(otele(ccw(u), 1.5), H + ek + 0.9, H + ek + 1.6, 0.5, '#7c7577'); damlik(y, olcekle(u, 0.8), H + ek + 0.93, tohum, 7, ust, otele(u, 1), { p, h: H + 1.02 });
}
// C Blok: turkuaz cam şeritler, taş dikmeler, köşelerde beyaz döşemeli balkonlar, geniş saçak
export function balkon(y, p, H, tohum, ust) {
  p = ccw(p); const g = otele(p, -1.6), TASB = '#cbc0b8', B = '#ebe8e2', T = H - 4.5; y.prizma(g, ALT, T, { tur: 12, renk: '#8d9a9c', tohum, taban: 0.8, isik: 0.4 }); zeminKat(y, p, TASB, tohum); y.bant(p, 5.3, 1.2, 0.3, TASB);
  p.forEach((_, i) => { const k = kenar(p, i); if (k.l < 14) return; const u = k.l > 60 ? 11 : 6; for (let t = u; t <= k.l - u + 0.1; t += (k.l - 2 * u) / Math.max(1, Math.round((k.l - 2 * u) / 8.4))) y.kutu(...k.at(t, -0.7), 2.3, 2.2, 0, T, TASB, k.ac, 0.6);
    for (let h = 8.6; h < T - 1; h += 3.6) for (const t of [u / 2, k.l - u / 2]) { y.kutu(...k.at(t, -0.5), u - 0.6, 3, h, h + 0.32, B, k.ac, 0.5); y.kutu(...k.at(t, 0.9), u - 0.6, 0.12, h + 0.32, h + 1.3, '#a9bfc3', k.ac); }
    for (let h = 8.6; h < T - 1; h += 3.6) y.kutu(...k.at(k.l / 2, -1.45), k.l - 2 * u, 0.5, h, h + 0.4, '#a7aaa8', k.ac); });
  yuzerCati(y, p, H - 5.6, '#8a7b72', ust);
}
// Kaide üstünde cam gövde, kat çizgileri ve beyaz saçak (D, E, F blokları)
export function camKule(y, t, z0, H, tohum, ust) {
  const p = ccw(t), b = z0 + 3.6, T = H - 6; y.prizma(olcekle(p, 0.93), z0, b, { tur: 10, renk: KOYU, tohum: tohum + 3 }); y.bant(p, b - 0.5, 0.9, 1.3, '#dcd9d2'); y.prizma(p, b, T, { tur: 11, renk: '#6d7776', tohum, taban: b });
  for (let h = b + 2.05, n = 0; h < T; h += 2.05, n++) y.bant(p, h, n % 2 ? 0.28 : 0.12, n % 2 ? 0.4 : 0.22, n % 2 ? '#a6aba8' : '#7d8583'); y.dilim(p, b, T, 6, 0.16, 0.3, '#5a6362'); yuzerCati(y, p, T, '#dfdcd6', ust);
}
