import { ccw, dik, pahli } from './geo.js';
import { kafes, kenar } from './ayrinti.js';

const ALT = -7, BEYAZ = '#dcd7cb', KAFES = '#7fae9f', CAM = '#33505f';
// Kare plana oturan küre parçası; dört yan düzlemde kemerle kesilir
export function cami(y, p, C) {
  p = ccw(p); y.prizma(p, ALT, 0.6, { tur: 10, renk: '#4a565a', tohum: 8, taban: ALT, isik: 1.2, cati: '#a8a395' }); y.bant(p, -1.9, 2.5, 0.5, BEYAZ, 1.2); y.korkuluk(p, 0.6, 0.95, 0.4, BEYAZ);
  p.forEach((_, i) => { // alt yapı: beyaz dikmeler, arada dar cam, teras kenarında cam korkuluk ve çalı
    const k = kenar(p, i), n = Math.max(1, Math.round(k.l / 5.2)), w = k.l / n; if (k.l < 6) return;
    for (let j = 0; j <= n; j++) { y.kutu(...k.at(j * w, 0.1), 1.9, 0.9, ALT, -1.9, BEYAZ, k.ac, 1.2); if (j < n) for (const s of [0.4, 0.6]) y.kutu(...k.at((j + s) * w, 0.1), 0.38, 0.7, ALT, -1.9, BEYAZ, k.ac, 1.2); }
    for (let j = 0; j < Math.round(k.l / 2); j++) y.kutu(...k.at((j + 0.5) * k.l / Math.round(k.l / 2), -0.1), k.l / Math.round(k.l / 2) - 0.09, 0.05, 0.95, 1.9, '#a5c1c2', k.ac, 0.3); if (k.l > 14) y.kutu(...k.at(k.l / 2, -1.1), k.l - 5, 1, 0.6, 1.35, '#4c6234', k.ac);
  });
  { const q = [167, -208]; y.prizma(dik(...q, 5.6, 5.6, C.aci), ALT, 5.2, { tur: 9, renk: '#7f9a9b', tohum: 18, taban: ALT, isik: 1 }); y.bant(dik(...q, 5.6, 5.6, C.aci), 5.2, 0.9, 0.5, BEYAZ); y.kutu(q[0] - 3.2 * Math.cos(C.aci * Math.PI / 180), q[1] - 3.2 * Math.sin(C.aci * Math.PI / 180), 0.9, 6.2, ALT, 5.6, BEYAZ, C.aci); }
  const [cx, cy, ac] = [...C.orta, C.aci * Math.PI / 180], S = C.yari, R = S * Math.SQRT2, T = 0.8, N = 40, c = Math.cos(ac), s = Math.sin(ac), Q = (u, h, v) => [cx + u * c - v * s, h, -(cy + u * s + v * c)], top = (u, v) => T + Math.sqrt(Math.max(0, R * R - u * u - v * v)) * 0.98;
  const nor = (u, v) => { const w = Math.sqrt(Math.max(0.001, R * R - u * u - v * v)); return [(u * c - v * s) / R, w / R, -(u * s + v * c) / R]; };
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const u = (i / N * 2 - 1) * S, v = (j / N * 2 - 1) * S, d = 2 * S / N, um = u + d / 2, vm = v + d / 2, a = Math.max(Math.abs(um), Math.abs(vm)) / S, b = Math.min(Math.abs(um), Math.abs(vm)) / S;
    const renk = BEYAZ, z = [0, 1, 1.1], K = [[u, v], [u + d, v], [u + d, v + d], [u, v + d]], P = K.map(([e, f]) => Q(e, top(e, f), f)), M = K.map(([e, f]) => nor(e, f));
    y.ucgen(P[0], P[1], P[2], renk, z, [M[0], M[1], M[2]]); y.ucgen(P[0], P[2], P[3], renk, z, [M[0], M[2], M[3]]);
  }
  for (let h = 2.2; h < R * 0.97; h += 0.95) { // kabuğun yatay panel derzleri
    const r = Math.sqrt(R * R - (h / 0.98) ** 2), n = Math.max(24, Math.round(r * 5)), P = (i) => { const w = i / n * 2 * Math.PI; return [Math.cos(w) * r, Math.sin(w) * r]; }, ic = ([u, v]) => Math.abs(u) <= S && Math.abs(v) <= S;
    for (let i = 0; i < n; i++) { const a = P(i), b = P(i + 1); if (!ic(a) || !ic(b)) continue; const m = nor(...a), f = (q) => Q(q[0], T + h, q[1]).map((v, g) => v + m[g] * 0.05); y.serit(f(a), f(b), [0, 0.035, 0], '#a9a69e'); }
  }
  // yıldız kabuk ile kemer arasındaki mercek camlar (uyduda dört yanda görünür)
  for (let k = 0; k < 4; k++) { const cs = [[1, 0], [0, 1], [-1, 0], [0, -1]][k], n = 40, B = 0.74, nk = (a, b, d) => { const u = (a * cs[0] - b * cs[1]) * S, v = (a * cs[1] + b * cs[0]) * S, m = nor(u, v), p = Q(u, top(u, v), v); return [p.map((q, i) => q + m[i] * d), m]; }, ic = (b) => 0.6 + 0.33 * (b / B) ** 2, F = (a0, a1, b0, b1, a2, a3, d, renk, z, f) => { const P = [nk(a0, b0, d), nk(a1, b0, d), nk(a3, b1, d), nk(a2, b1, d)]; y.ucgen(P[0][0], P[1][0], P[2][0], renk, z, [P[0][1], P[1][1], P[2][1]], f && [f[0], f[1], f[2]]); y.ucgen(P[0][0], P[2][0], P[3][0], renk, z, [P[0][1], P[2][1], P[3][1]], f && [f[0], f[2], f[3]]); };
    for (let i = 0; i < n; i++) { const b0 = (i / n * 2 - 1) * B, b1 = ((i + 1) / n * 2 - 1) * B, D0 = 0.93, L = 2 * B * S; for (let g = 0; g < 4; g++) { const w = (b, t) => ic(b) + (D0 - ic(b)) * t; F(w(b0, g / 4), w(b0, (g + 1) / 4), b0, b1, w(b1, g / 4), w(b1, (g + 1) / 4), 0.07, '#3a4850', [9, 7, 1.2], [[(b0 + B) * S, g, L], [(b0 + B) * S, g + 1, L], [(b1 + B) * S, g + 1, L], [(b1 + B) * S, g, L]]); }
      if (i % 5 === 0 && i) F(ic(b0), D0, b0 - 0.008, b0 + 0.008, ic(b0), D0, 0.16, BEYAZ, [0, 1, 1]); F(ic(b0) - 0.012, ic(b0) + 0.008, b0, b1, ic(b1) - 0.012, ic(b1) + 0.008, 0.18, BEYAZ, [0, 1, 1]); } }
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI / 2, w = (t, h, d) => { const u = t * Math.cos(a) - d * Math.sin(a), v = t * Math.sin(a) + d * Math.cos(a); return Q(u, h, v); }, n = 32, H = (t) => T + Math.sqrt(Math.max(0, S * S - t * t)) * 0.98;
    const F = (a1, b1, c1, d1, renk, z) => { y.dortgen(a1, b1, c1, d1, renk, z); y.dortgen(d1, c1, b1, a1, renk, z); };
    for (let i = 0; i < n; i++) {
      const A = -Math.cos(i / n * Math.PI) * S, B = -Math.cos((i + 1) / n * Math.PI) * S, k0 = 0.93, a0 = A * k0, b0 = B * k0;
      F(w(A, H(A), -S), w(B, H(B), -S), w(B, H(B), -S - 0.9), w(A, H(A), -S - 0.9), BEYAZ, [0, 1, 1]);                         // kemer sırtı
      F(w(A, H(A), -S - 0.9), w(B, H(B), -S - 0.9), w(b0, T + (H(B) - T) * k0, -S - 0.9), w(a0, T + (H(A) - T) * k0, -S - 0.9), BEYAZ, [0, 1, 1]);
      const ha = T + (H(A) - T) * k0, hb = T + (H(B) - T) * k0, e = 7.4; F(w(a0, T, -S + 0.2), w(b0, T, -S + 0.2), w(b0, Math.min(hb, e), -S + 0.2), w(a0, Math.min(ha, e), -S + 0.2), BEYAZ, [0, 1, 1.2]);
      if (ha > e || hb > e) F(w(a0, e, -S + 0.2), w(b0, e, -S + 0.2), w(b0, Math.max(e, hb), -S + 0.2), w(a0, Math.max(e, ha), -S + 0.2), KAFES, [0, 1, 1.8]);
    }
    // alınlıkta yıldız kafes; altında ters ve düz üçgen pencere çiftleri, onlar da kafesli
    kafes(y, (x, h) => w(x, h, -S + 0.02), (x, h) => h > 7.4 && Math.abs(x) < S * 0.92 && h < T + (H(Math.abs(x) / 0.93) - T) * 0.93, [-S, S, 7.4, S + 1], 0.78, 0.075, '#eae6db', [0, 1, 1.2]);
    for (const x of [-8, -4.8, -1.6, 1.6, 4.8, 8]) for (const [m, h0, h1, ters] of [[-0.75, 3.4, 7.2, true], [0.45, 1, 5.6, false]]) {
      const g = (h) => 0.72 * (ters ? (h - h0) : (h1 - h)) / (h1 - h0), X = x + m, u = ters ? h1 : h0, v = ters ? h0 : h1; if (Math.abs(X) > S * 0.86) continue;
      const q = [w(X - 0.8, u, -S + 0.1), w(X + 0.8, u, -S + 0.1), w(X, v, -S + 0.1)]; y.ucgen(...q, '#39504d', [0, 1, 2.5]); y.ucgen(q[2], q[1], q[0], '#39504d', [0, 1, 2.5]);
      kafes(y, (a2, h) => w(a2, h, -S + 0.02), (a2, h) => h > h0 && h < h1 && Math.abs(a2 - X) < g(h), [X - 0.8, X + 0.8, h0, h1], 0.42, 0.05, '#dfe3d8', [0, 1, 1.5]);
    }
    for (const h of [2.6, 4.2, 5.8]) y.serit(w(-S * 0.92, h, -S + 0.06), w(S * 0.92, h, -S + 0.06), [0, 0.03, 0], '#b9b5ab');
  }
  y.prizma(pahli(cx, cy, 0.4, 0.1), T + R * 0.98 - 0.2, T + R + 1.5, { renk: '#c9a23f' }); y.prizma(pahli(cx, cy, 0.8, 0.2), T + R + 0.3, T + R + 0.8, { renk: '#c9a23f', alt: true });
  { const o = T + R + 2.2, H = (w, r, dy) => Q(Math.cos(w) * r, o + dy + Math.sin(w) * r, 0); for (let i = 0; i < 14; i++) { const w0 = (110 + i * 320 / 14) * Math.PI / 180, w1 = (110 + (i + 1) * 320 / 14) * Math.PI / 180, k = (j) => 0.5 + 0.3 * Math.abs(j / 7 - 1), q = [H(w0, 0.75, 0), H(w1, 0.75, 0), H(w1, k(i + 1) , 0), H(w0, k(i), 0)]; y.dortgen(...q, '#c9a23f'); y.dortgen(q[3], q[2], q[1], q[0], '#c9a23f'); } }
  { // uydudaki ikinci, tonoz biçimli beyaz kabuk
    const [a, b, c2, d] = C.onkabuk, n = 24, L = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], e = (p1, p2, t, k = 1) => { const s2 = 0.5 - Math.cos(t * Math.PI) / 2 * k, q = L(p1, p2, s2); return [q[0], 0.6 + 7.4 * Math.sin(t * Math.PI) * k, -q[1]]; }, F = (...q) => { y.dortgen(...q.slice(0, 4), q[4], q[5]); y.dortgen(q[3], q[2], q[1], q[0], q[4], q[5]); };
    const a2 = L(d, a, 1.12), b2 = L(c2, b, 1.12), KB = [0, 1, 1.1];
    for (let i = 0; i < n; i++) { const t = i / n, u = (i + 1) / n; F(e(a2, b2, t), e(a2, b2, u), e(d, c2, u), e(d, c2, t), BEYAZ, KB); F(e(a2, b2, t), e(a2, b2, u), e(a2, b2, u, 0.92), e(a2, b2, t, 0.92), BEYAZ, KB);
      const g = e(a, b, t, 0.93), h = e(a, b, u, 0.93); for (const [y0, y1, r, z] of [[0.6, 3.4, BEYAZ, KB], [3.4, 9, KAFES, [0, 1, 1.8]]]) { const g1 = Math.min(g[1], y1), h1 = Math.min(h[1], y1); if (g1 > y0 || h1 > y0) F([g[0], y0, g[2]], [h[0], y0, h[2]], [h[0], Math.max(y0, h1), h[2]], [g[0], Math.max(y0, g1), g[2]], r, z); } }
    for (let i = 1; i < 14; i++) for (const yon of [1, -1]) { const P = []; for (let g = 0; g <= 9; g++) { const t = i / 14 + yon * g * 0.035, h = 3.4 + g * 0.5; if (t < 0.03 || t > 0.97 || h > e(a, b, t, 0.93)[1]) break; const q = L(a2, b2, 0.5 - Math.cos(t * Math.PI) / 2 * 0.93), w = L(a, b, 0.5 - Math.cos(t * Math.PI) / 2 * 0.93); P.push([w[0] + (q[0] - w[0]) * 0.15, h, -(w[1] + (q[1] - w[1]) * 0.15)]); } if (P.length > 1) y.serit(P[0], P.at(-1), [0, 0.08, 0], BEYAZ, KB); } }
  // ince kare minare: gövdede derz, bir şerefe, dar üst gövde, sivri külah (şantiye ve hava fotoğrafı; toplam boy kayıttan)
  const [mx, my] = C.minare, k = (w) => dik(mx, my, w, w, C.aci), Z = C.minareH; y.prizma(k(3.4), 0, 6, { renk: BEYAZ, isik: 1.4 }); y.bant(k(3.4), 6, 0.3, 0.2, BEYAZ); y.prizma(k(2.3), 6, 23, { renk: '#e0dcd2', isik: 1.4, taban: 0 });
  for (let h = 8; h < 22.5; h += 2.4) y.bant(k(2.3), h, 0.08, 0.05, '#b5b0a5'); for (let i = 0; i < 4; i++) { const a = ac + i * Math.PI / 2; y.kutu(mx + Math.cos(a) * 1.15, my + Math.sin(a) * 1.15, 0.1, 0.45, 9, 21.5, CAM, C.aci + i * 90, 2); }
  for (const [w, h, t] of [[2.8, 22.6, 0.4], [3.4, 23, 0.4], [4, 23.4, 0.45]]) y.prizma(k(w), h, h + t, { renk: BEYAZ, alt: true, isik: 1 }); y.korkuluk(k(4), 23.85, 24.85, 0.15, BEYAZ);
  y.prizma(k(1.6), 23.8, 31, { renk: '#e0dcd2', isik: 1.4 }); y.bant(k(1.6), 30.4, 0.4, 0.3, BEYAZ); y.duvar(k(1.9), 30.8, k(0.08), Z - 1.4, { renk: '#d3cfc6' }); y.prizma(pahli(mx, my, 0.2, 0.05), Z - 1.6, Z, { renk: '#c9a23f' });
}
