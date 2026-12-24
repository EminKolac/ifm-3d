import { esyaCiz } from './cati.js';
import { ccw, dik, olcekle, orta, otele } from './geo.js';

const ALT = -7, KOYU = '#3a3d44', TAC = '#a3a8ad', GUMUS = '#8b9096', BRONZ = '#8d7f71', CERCEVE = '#8d8983';
export function ziraatKule(y, p, H, tohum, omurga, cati) {
  p = ccw(p); const m = orta(p), n = 24, kes = (t) => olcekle(p, 0.82 + 0.22 * t ** 1.6, m), at = (h) => kes((h - ALT) / (H - ALT));
  for (let i = 0; i < n; i++) y.duvar(kes(i / n), ALT + (H - ALT) * i / n, kes((i + 1) / n), ALT + (H - ALT) * (i + 1) / n, { tur: 2, renk: KOYU, tohum, taban: 0, yumusak: true });
  // her katta çift çizgi: kalın koyu bant ve altında ince profil
  for (let h = 4.1; h < H - 1.5; h += 4.1) { const q = otele(at(h), 0.55), r = otele(at(h), 0.1); y.duvar(q, h, q, h + 0.42, { renk: GUMUS, yumusak: true }); y.kapak(q, h + 0.42, GUMUS); y.kapak(q, h, KOYU, true); y.duvar(otele(r, 0.2), h - 0.75, otele(r, 0.2), h - 0.6, { renk: KOYU, yumusak: true }); }
  // yuvarlatılmış eğik taç: önce dışa, sonra içe döner
  const u = kes(1), eg = (k) => (i) => H + k + 6 * ((u[i][0] - m[0]) * 0.55 - (u[i][1] - m[1]) * 0.83) / 30;
  const h0 = otele(u, 0.5), h1 = otele(u, 1), h2 = otele(u, 0.4), h3 = otele(u, -1.6);
  y.duvar(u, H - 0.8, h0, H - 0.3, { renk: TAC, yumusak: true }); y.duvar(h0, H - 0.3, h1, eg(3.5), { renk: TAC, yumusak: true }); y.duvar(h1, eg(3.5), h2, eg(5.2), { renk: TAC, yumusak: true }); y.duvar(h2, eg(5.2), h3, eg(5.9), { renk: '#70747b', yumusak: true }); y.duvar([...h3].reverse(), H + 0.6, [...h3].reverse(), (i) => eg(5.9)(h3.length - 1 - i), { renk: '#8b8e90' }); y.kapak(h3, H + 0.6, cati); if (y.esya) { esyaCiz(y, h3, H + 0.6, y.esya); y.esya = null; }
  // cepheden ayrı duran koyu panjurlu omurga, tepeye varmadan biter
  for (const [a, b] of omurga) {                       // gövdeye bitişik, onunla birlikte dışa açılan ince panjurlu yüzgeç
    const l = Math.hypot(a - m[0], b - m[1]), v = [(a - m[0]) / l, (b - m[1]) / l], ac = Math.atan2(v[1], v[0]) * 180 / Math.PI, T = H * 0.9, sinir = (h) => Math.max(...at(h).map((q) => (q[0] - m[0]) * v[0] + (q[1] - m[1]) * v[1])), yer = (h, d) => [m[0] + v[0] * (sinir(h) + d), m[1] + v[1] * (sinir(h) + d)];
    for (let h = ALT; h < T; h += 4.1) { const u = Math.min(T, h + 4.1); y.kutu(...yer(h, 0.4), 3.6, 3.2, h, u, '#555a61', ac); y.kutu(...yer(h, 0.4), 4, 3.5, u - 0.4, u, GUMUS, ac); }
    for (let h = ALT; h < T; h += 4.1) for (const s of [-1, 1]) { const c = yer(h, 2.2); y.kutu(c[0] - v[1] * s * 1.6, c[1] + v[0] * s * 1.6, 0.35, 0.4, h, Math.min(T + 1.5, h + 4.1), TAC, ac); } }
}

// Süper elips: köşeleri yuvarlak dikdörtgen plan. s = 1..n dilim, ölçek k
const plan = (cx, cy, w, d, k = 1, N = 96, ac = -45) => {
  const c = Math.cos(ac * Math.PI / 180), s = Math.sin(ac * Math.PI / 180), U = (v) => Math.sign(v) * Math.abs(v) ** 0.42, M = 720, h = [], u = [0];
  for (let i = 0; i <= M; i++) { const a = i / M * 2 * Math.PI; h.push([U(Math.cos(a)) * w / 2 * k, U(Math.sin(a)) * d / 2 * k]); if (i) u.push(u[i - 1] + Math.hypot(h[i][0] - h[i - 1][0], h[i][1] - h[i - 1][1])); }
  let q = 0; return Array.from({ length: N }, (_, i) => { const L = u[M] * i / N; while (u[q + 1] < L) q++; const t = (L - u[q]) / (u[q + 1] - u[q] || 1), x = h[q][0] + (h[q + 1][0] - h[q][0]) * t, z = h[q][1] + (h[q + 1][1] - h[q][1]) * t; return [cx + x * c - z * s, cy + x * s + z * c]; });   // eşit aralıklı noktalar
};

function fici(y, cx, cy, w, d, tohum) {
  const Y0 = 10, N = 96, e = [0.707, -0.707], ust = (q) => 29 - 3.6 * ((q[0] - cx) * e[0] + (q[1] - cy) * e[1]) / (w / 2), siskin = (t) => 1 + 0.055 * Math.sin(Math.PI * (0.15 + 0.8 * t)), K = 6;
  // zemin: çekme cam, koyu ayaklar ve kemerli üst köşeler
  const z = plan(cx, cy, w, d, 0.93); y.duvar(z, ALT, z, Y0, { tur: 10, renk: KOYU, tohum, taban: 0, yumusak: true, isik: 0.6 }); const ay = plan(cx, cy, w, d, 0.97, 28);
  ay.forEach((q, i) => { const r = ay[(i + 1) % 28], ac = Math.atan2(r[1] - q[1], r[0] - q[0]) * 180 / Math.PI, l = Math.hypot(r[0] - q[0], r[1] - q[1]); y.kutu(...q, 0.9, 1.1, ALT, Y0, '#4a4642', ac); y.kutu((q[0] + r[0]) / 2, (q[1] + r[1]) / 2, l, 0.8, Y0 - 1, Y0, '#4a4642', ac); for (const s of [0.14, 0.86]) y.kutu(q[0] + (r[0] - q[0]) * s, q[1] + (r[1] - q[1]) * s, l * 0.16, 0.7, Y0 - 1.8, Y0 - 1, '#4a4642', ac); });
  y.kapak(plan(cx, cy, w, d, 1.02), Y0, '#6b6761', true, 1.2);
  // cam gövde ve ona sarılan bronz kafes
  const hal = (t, k = 1) => plan(cx, cy, w, d, siskin(t) * k, N), yuk = (t) => (i) => Y0 + 0.4 + (ust(hal(0)[i]) - Y0) * t;
  for (let i = 0; i < K; i++) y.duvar(hal(i / K, 0.95), yuk(i / K), hal((i + 1) / K, 0.95), yuk((i + 1) / K), { tur: 2, renk: '#4a4641', tohum, taban: 0, yumusak: true });
  const F = 132, sira = Array.from({ length: K + 1 }, (_, i) => plan(cx, cy, w, d, siskin(i / K), F)), duz = plan(cx, cy, w, d, 1, F); for (let f = 0; f < F; f++) { const kalin = f % 12 === 0, P = []; for (let i = 0; i <= K; i++) { const t = i / K, q = sira[i][f], q0 = duz[f]; P.push([q[0], Y0 + 0.4 + (ust(q0) - Y0) * t, -q[1]]); }
    const l = Math.hypot(P[0][0] - cx, -P[0][2] - cy), n = [(P[0][0] - cx) / l, 0, -(-P[0][2] - cy) / l], T = [-n[2], 0, n[0]], g = kalin ? 0.42 : 0.2; for (let i = 0; i < K; i++) { y.serit(P[i], P[i + 1], T.map((v) => v * g), kalin ? CERCEVE : BRONZ, [0, 1, 1.5]); y.serit(P[i], P[i + 1], n.map((v) => v * 0.45), kalin ? CERCEVE : '#6b6056', [0, 1, 1.5]); } }
  // metal çerçeve: altta düz, üstte eğimle inen kalın profil
  for (const [t, k0, h] of [[0, 1.02, 0.9], [1, 1.02, 1]]) { const a = hal(t, k0), b = hal(t, k0 + 0.035), c = hal(t, 0.9), alt = (i) => yuk(t)(i) - h / 2, us = (i) => yuk(t)(i) + h / 2; y.duvar(a, alt, b, yuk(t), { renk: CERCEVE, yumusak: true, isik: 0.6 }); y.duvar(b, yuk(t), a, us, { renk: '#a19d97', yumusak: true }); if (t) { y.duvar(a, us, c, us, { renk: '#97938c' }); y.kapak(c, us, '#85817a'); } else y.kapak(a, alt, CERCEVE, true, 1); }
}
// Meydan tarafındaki kıvrımlı kaide; dış çizgisi uydu karesinden okundu
function kurdele(y, ham, H) {
  let p = ccw(ham); for (let t = 0; t < 2; t++) p = p.flatMap((a, i) => { const b = p[(i + 1) % p.length]; return [[a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]]; });
  const u = [0]; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; u.push(u[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }); const L = u[p.length], N = Math.round(L / 1.1); let k = 0;
  const q = Array.from({ length: N }, (_, i) => { const s = L * i / N; while (u[k + 1] < s) k++; const t = (s - u[k]) / (u[k + 1] - u[k] || 1), a = p[k], b = p[(k + 1) % p.length]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; });
  const Y0 = 10, K = 4, dis = (t) => otele(q, 1.3 * Math.sin(Math.PI * (0.15 + 0.8 * t))), h = (t) => Y0 + (H - Y0) * t; y.duvar(otele(q, -1.6), ALT, otele(q, -1.6), Y0, { tur: 10, renk: KOYU, tohum: 25, taban: 0, yumusak: true, isik: 0.6 });
  for (let i = 0; i < K; i++) y.duvar(otele(dis(i / K), -0.9), h(i / K), otele(dis((i + 1) / K), -0.9), h((i + 1) / K), { tur: 2, renk: '#4a4641', tohum: 26, taban: 0, yumusak: true });
  const S = Array.from({ length: K + 1 }, (_, i) => dis(i / K)); for (let f = 0; f < N; f++) { const kalin = f % 10 === 0, a = q[(f + N - 1) % N], b = q[(f + 1) % N], l = Math.hypot(b[0] - a[0], b[1] - a[1]), T = [(b[0] - a[0]) / l, 0, -(b[1] - a[1]) / l], g = kalin ? 0.4 : 0.18; for (let i = 0; i < K; i++) { const A = [S[i][f][0], h(i / K), -S[i][f][1]], B = [S[i + 1][f][0], h((i + 1) / K), -S[i + 1][f][1]]; y.serit(A, B, T.map((v) => v * g), kalin ? CERCEVE : BRONZ, [0, 1, 1.5]); y.serit(A, B, [-T[2] * 0.4, 0, T[0] * 0.4], kalin ? CERCEVE : '#6b6056', [0, 1, 1.5]); } if (f % 6 === 0) y.kutu(q[f][0], q[f][1], 0.9, 0.9, ALT, Y0, '#4a4642', Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI); }
  for (const [t, z] of [[0, Y0], [1, H]]) { const a = otele(S[t * K], 0.5), c = otele(S[t * K], 1); y.duvar(a, z - 0.6, c, z, { renk: CERCEVE, yumusak: true, isik: 0.6 }); y.duvar(c, z, a, z + 0.7, { renk: '#a19d97', yumusak: true }); if (t) y.kapak(a, z + 0.7, '#a9a499'); else y.kapak(a, z - 0.6, CERCEVE, true, 1); }
}
// b: batı fıçısının merkezi, c: cam bağlantının merkezi
export function ziraatKaide(y, serit, H, bati, c) {
  kurdele(y, serit, H); fici(y, ...bati, 24);
  const b = dik(...c, 26, 30, -45); y.prizma(b, ALT, 21, { tur: 10, renk: KOYU, tohum: 27, taban: 0, isik: 0.8 }); y.prizma(otele(b, 0.6), 21, 28, { renk: '#4b4d51', cati: '#77746e' }); y.bant(b, 28, 0.6, 1.2, TAC); for (let h = 4.6; h < 20; h += 4.6) y.bant(b, h, 0.25, 0.5, '#5b5e64');
}
