import { esyaCiz } from './cati.js';
import { ccw, olcekle, orta } from './geo.js';

const ALT = -7, KOYU = '#33383f', DERZ = '#a39a88';
// Düz üçgen camlardan burulan kule: 16 hat aynı yöne döner, komşu hatların düğümleri yarım adım kayıktır
export function vakifKule(y, p, H, tohum, cati) {
  p = ccw(p); const m = orta(p); let A = 0; p.forEach((q, i) => { const b = p[(i + 1) % p.length]; A += q[0] * b[1] - b[0] * q[1]; }); const r = Math.sqrt(A / 2 / 3.0), N = 16, K = 5, BUR = 1.9;
  const yar = (t) => r * (0.8 + 0.26 * Math.max(0, 1 - t / 0.55) ** 1.3 + 0.21 * Math.max(0, (t - 0.55) / 0.45) ** 1.3);      // oranlar r06 fotoğrafından: tepe/bel 1,3, bel yaklaşık %55 yükseklikte
  const nok = (j, t, d = 0) => { const a = j / N * 2 * Math.PI + BUR * t + 0.2, tek = ((j % 2) + 2) % 2, R = yar(t) * (tek ? 0.95 : 1.035) + d; return [m[0] + Math.cos(a) * R, ALT + (H - ALT) * t + (t >= 1 ? (tek ? -3.5 : 1.5) : 0), -(m[1] + Math.sin(a) * R)]; };
  const T = [Array.from({ length: K + 1 }, (_, i) => i / K), [0, ...Array.from({ length: K }, (_, i) => (i + 0.5) / K), 1]], SAC = '#5b6664';
  const ucg = (a, b, c) => { const u = b.map((v, i) => v - a[i]), v = c.map((w, i) => w - a[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n), k = n.map((q) => q / l), L = Math.hypot(k[0], k[2]), f = (q) => [((q[0] - m[0]) * k[2] - (q[2] + m[1]) * k[0]) / L + 102, q[1], 20.4]; y.uc(a, b, c, k, k, k, f(a), f(b), f(c), SAC, [4, tohum, 0.2]); };
  const teget = (q) => { const x = q[0] - m[0], z = q[2] + m[1], l = Math.hypot(x, z); return [-z / l, 0, x / l]; }, cizgi = (a, b, g, c) => y.serit(a, b, teget(a).map((v) => v * g), c, [0, 1, 0.5]);
  for (let j = 0; j < N; j++) {
    const L = T[j % 2], R = T[(j + 1) % 2]; let a = 0, b = 0;
    while (a < L.length - 1 || b < R.length - 1) {                       // iki hattın düğümlerini sırayla bağla
      const sol = b === R.length - 1 || (a < L.length - 1 && L[a + 1] <= R[b + 1]), P = nok(j, L[a]), Q = nok(j + 1, R[b]);
      if (sol) { ucg(P, Q, nok(j, L[a + 1])); a++; } else { ucg(P, Q, nok(j + 1, R[b + 1])); b++; }
      if (a < L.length - 1 || b < R.length - 1) cizgi(nok(j, L[a], 0.16), nok(j + 1, R[b], 0.16), 0.13, '#2f3a42');
    }
    for (let i = 0; i < L.length - 1; i++) cizgi(nok(j, L[i], 0.2), nok(j, L[i + 1], 0.2), 0.2, DERZ);
  }
  const ust = Array.from({ length: N }, (_, j) => nok(j, 1)).map((q) => [q[0], -q[2]]); y.kapak(ust, H - 4.5, cati); if (y.esya) { esyaCiz(y, ust, H - 4.5, y.esya); y.esya = null; }
}

// Alçak giriş pavyonu: dışa yükselen koyu saçak, üstünde cam kat ve ahşap perde
export function vakifGiris(y, p) {
  p = ccw(p); const ic = olcekle(p, 0.66), dis = olcekle(p, 1.12), n = p.length;
  y.prizma(ic, ALT, 9, { tur: 10, renk: '#23272c', tohum: 44, taban: 0, isik: 0.8 });
  y.duvar(olcekle(p, 0.7), 5.2, dis, 9.6, { renk: '#2b2f35', isik: 0.9, taban: 0 });      // eğik tavan
  for (let i = 0; i < n; i++) { const a = olcekle(p, 0.71), b = dis, j = (i + 1) % n, L = Math.hypot(b[j][0] - b[i][0], b[j][1] - b[i][1]), k = Math.round(L / 2.2); for (let q = 1; q < k; q++) { const t = q / k, u = [a[i][0] + (a[j][0] - a[i][0]) * t, 5.05, -(a[i][1] + (a[j][1] - a[i][1]) * t)], v = [b[i][0] + (b[j][0] - b[i][0]) * t, 9.4, -(b[i][1] + (b[j][1] - b[i][1]) * t)]; y.serit(u, v, [0, 0.35, 0], '#4a4f57', [0, 1, 1.2]); if (q % 3 === 0) { const c = [b[i][0] * 0.12 + a[i][0] * 0.88 + ((b[j][0] - b[i][0]) * 0.12 + (a[j][0] - a[i][0]) * 0.88) * t, b[i][1] * 0.12 + a[i][1] * 0.88 + ((b[j][1] - b[i][1]) * 0.12 + (a[j][1] - a[i][1]) * 0.88) * t]; y.kutu(...c, 0.35, 0.35, 0, 5.9, '#5a6068', 45); } } }
  y.duvar(dis, 9.6, dis, 10.7, { renk: '#4c525a' }); y.kapak(dis, 10.7, '#5a5f64');
  const cam = olcekle(p, 0.95); y.prizma(cam, 10.7, 19.5, { tur: 4, renk: KOYU, tohum: 45, taban: 6.8, isik: 0.5, cati: '#7b7974' }); y.dilim(cam, 10.7, 19.6, 2.2, 0.14, 0.4, '#5d6a75'); y.korkuluk(cam, 19.5, 20.6, 0.3, '#7f95a3');
  y.kapak(olcekle(p, 0.9), 19.56, '#a59f92');
}
