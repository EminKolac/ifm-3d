import { ccw, otele } from './geo.js';

// Fotoğraftan işlenen cephe ayrıntıları (kaynak listesi: docs/FOTO_KAYNAKLAR.md). Biçim fotoğraftan, ölçüler tahminidir.
const TASK = '#cbbfb4', KOYU = '#3b3d40', KAFES = '#b3a58c', CERCEVE = '#8f897f';
export const kenar = (p, i) => {
  const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  return { l, u, ac: Math.atan2(u[1], u[0]) * 180 / Math.PI, at: (t, d = 0) => [a[0] + u[0] * t + u[1] * d, a[1] + u[1] * t - u[0] * d] };
};
// Üç yönlü altıgen yıldız kafes. yer(x, h) sahne noktası, ic(x, h) sınırın içi mi
export function kafes(y, yer, ic, [x0, x1, h0, h1], ara, en, renk, s = [0, 1, 1]) {
  const o = [(x0 + x1) / 2, (h0 + h1) / 2], R = Math.hypot(x1 - x0, h1 - h0) / 2, d = Math.min(0.3, ara / 3), k = Math.ceil(R / ara);
  for (const w of [0, Math.PI / 3, 2 * Math.PI / 3]) {
    const c = Math.cos(w), n = Math.sin(w), nok = (j, t) => [o[0] + c * t - n * (j + 0.5) * ara, o[1] + n * t + c * (j + 0.5) * ara];
    for (let j = -k - 1; j <= k; j++) {
      let bas = null;
      for (let t = -R; t <= R + d; t += d) {
        const q = nok(j, t), var_ = t <= R && ic(...q);
        if (var_) bas ??= t;
        else if (bas !== null) {
          const a = nok(j, bas), b = nok(j, t - d);
          if (t - d - bas > d) { const g = yer(a[0] - n, a[1] + c), m = yer(...a); y.serit(m, yer(...b), g.map((v, i) => (v - m[i]) * en), renk, s); }
          bas = null;
        }
      }
    }
  }
}
// Taş kaide: altta kafesli yüksek açıklıklar, ortada alçak pencere sırası, üstte ince kanatlar ve dışa açılan saçak
export function kanatliKaide(y, p, H, { renk = TASK, tohum = 60, giris } = {}) {
  p = ccw(p); const a = H * 0.44, b = H * 0.57;
  y.prizma(p, -7, H, { tur: 10, renk: KOYU, tohum, taban: 0, isik: 0.6 });
  y.bant(p, a, 1.2, 0.9, renk, 0.9); y.bant(p, b, 0.8, 0.8, renk, 0.8); y.bant(p, H - 0.9, 0.9, 1.1, renk); y.bant(p, H, 0.8, 2, renk);
  p.forEach((_, i) => {
    const k = kenar(p, i); if (k.l < 5) return;
    const n = Math.max(1, Math.round(k.l / 6.2)), w = k.l / n;
    for (let j = 0; j <= n; j++) y.kutu(...k.at(j * w, 0.4), 1.35, 1.7, -7, a, renk, k.ac, 1);
    for (let j = 0; j <= n * 2; j++) y.kutu(...k.at(j * w / 2, 0.45), 0.6, 1.6, a + 1.2, H, renk, k.ac, 0.8);
    for (let j = 0; j < n; j++) {
      y.kutu(...k.at((j + 0.5) * w, 0.3), 0.22, 0.4, b + 0.8, H, '#7c746c', k.ac);
      const x0 = j * w + 0.7, x1 = (j + 1) * w - 0.7, yer = (x, h) => { const q = k.at(x, 0.35); return [q[0], h, -q[1]]; };
      if (giris && giris.kenar(k) && Math.abs((j + 0.5) * w - k.l * giris.t) < 9.5) continue;
      kafes(y, yer, (x, h) => x > x0 && x < x1 && h > 6.2 && h < a, [x0, x1, 6.2, a], 1.15, 0.085, KAFES); y.kutu(...k.at((x0 + x1) / 2, 0.35), x1 - x0, 0.4, 5.8, 6.2, '#6f675f', k.ac);
    }
    if (giris && giris.kenar(k)) kapi(y, k, k.l * giris.t, H * 0.62);
  });
}
// Taş çerçeveli büyük giriş: çerçeve, kafesli iç yüz, cam ve saçak
function kapi(y, k, t, h) {
  y.kutu(...k.at(t, 0.9), 13, 1.2, 0, h - 1.6, '#39444c', k.ac, 0.5);
  for (let i = -2; i <= 2; i++) y.kutu(...k.at(t + i * 2.4, 1.6), 0.18, 0.25, 0, h - 1.6, '#20262b', k.ac); for (let z = 3.2; z < h - 2; z += 2.6) y.kutu(...k.at(t, 1.6), 13, 0.25, z, z + 0.16, '#20262b', k.ac);
  for (const s of [-1, 1]) {
    y.kutu(...k.at(t + s * 7.4, 2.2), 1.9, 4.4, 0, h, CERCEVE, k.ac, 1.2);
    const yer = (d, z) => { const q = k.at(t + s * 6.35, d); return [q[0], z, -q[1]]; }; kafes(y, yer, (d, z) => d > 1.7 && d < 4.2 && z > 0.6 && z < h - 1.8, [1.7, 4.2, 0.6, h - 1.8], 0.8, 0.09, KAFES, [0, 1, 2]);
  }
  y.kutu(...k.at(t, 2.2), 16.7, 4.4, h - 1.7, h, CERCEVE, k.ac, 1.2); y.kutu(...k.at(t, 4), 11, 4.6, 4.4, 4.65, '#8ea3a5', k.ac, 1.6);
}
// Üçgen yüzeyli açık renk istinat duvarı: köşeler sırayla öne ve arkaya çıkar
export function yuzluDuvar(y, k, h0, h1, renk) {
  const n = Math.max(1, Math.round(k.l / 3.2)), w = k.l / n, P = (t, h, d) => { const q = k.at(t, d); return [q[0], h, -q[1]]; }, hm = (h0 + h1) / 2, U = (...q) => y.ucgen(...q, renk, [0, 1, 0.8]);
  for (let j = 0; j < n; j++) {
    const a = j * w, b = a + w, c = a + w / 2, o = P(c, hm, 0.85), q = [P(a, h0, 0.3), P(b, h0, 0.3), P(b, h1, 0.3), P(a, h1, 0.3)], s = [P(a, hm, 0.05), P(b, hm, 0.05)];
    U(q[0], q[1], o); U(q[1], s[1], o); U(s[1], q[2], o); U(q[2], q[3], o); U(q[3], s[0], o); U(s[0], q[0], o);
  }
}
// N bloğunun camiye bakan ucundaki koyu yüz ve geometrik süsleme
export function motifliYuz(y, k, en, h0, h1) {
  y.kutu(...k.at(en / 2 - 0.4, 1.2), en, 3.4, h0, h1, '#514d53', k.ac); y.kutu(...k.at(en + 0.2, 1.4), 1.2, 4, h0, h1 + 1.2, '#6a6469', k.ac);
  for (let h = h0 + 3; h < h1; h += 3.6) y.kutu(...k.at(en / 2 - 0.4, 2.9), en, 0.06, h, h + 0.07, '#39363b', k.ac);
  const yer = (x, h) => { const q = k.at(x, 2.97); return [q[0], h, -q[1]]; };
  for (const [x, h, r, f] of [[3.4, h1 - 4.6, 3.1, 0.3], [6.9, h1 - 3.6, 3.1, 0.95], [5.6, h1 - 7.4, 3.1, 0.62]]) for (let i = 0; i < 5; i++) {
    const N = (j) => { const w = f + j * 0.4 * Math.PI; return [Math.max(0.2, Math.min(en - 1, x + Math.cos(w) * r)), Math.min(h1 - 0.3, h + Math.sin(w) * r)]; }, a = N(i), b = N(i + 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.3) continue;
    const m = yer(...a), g = yer(a[0] - (b[1] - a[1]) / l, a[1] + (b[0] - a[0]) / l); y.serit(m, yer(...b), g.map((v, j) => (v - m[j]) * 0.36), '#a9a7aa');
  }
}
// Alçak bordür üstünde cam korkuluk
export function camKorkuluk(y, p, renk = '#e4dfd3') {
  p = ccw(p); y.korkuluk(p, 0, 0.32, -0.4, renk); const o = otele(p, 0.2);
  o.forEach((_, i) => { const k = kenar(o, i), n = Math.max(1, Math.round(k.l / 2)); if (k.l < 0.5) return; for (let j = 0; j < n; j++) y.kutu(...k.at((j + 0.5) * k.l / n), k.l / n - 0.09, 0.05, 0.32, 1.12, '#9fbcbc', k.ac, 0.3); });
}
// Caminin altındaki iki katlı beyaz yapının yüzü: dikmeler, dar camlar, üstte geniş düz bant
export function altCephe(y, k, h0, h1) {
  const n = Math.max(1, Math.round(k.l / 5.2)), w = k.l / n, B = '#e2ddd2'; y.kutu(...k.at(k.l / 2, 0.3), k.l, 0.5, h0, h1, '#46545a', k.ac, 0.8); y.kutu(...k.at(k.l / 2, 0.5), k.l + 0.6, 1.3, h1 - 2, h1 + 0.2, B, k.ac, 1.2);
  for (let j = 0; j <= n; j++) { y.kutu(...k.at(j * w, 0.5), 1.8, 1, h0, h1 - 2, B, k.ac, 1.2); if (j < n) for (const s of [0.4, 0.6]) y.kutu(...k.at((j + s) * w, 0.5), 0.36, 0.8, h0, h1 - 2, B, k.ac, 1.2); }
}
// N bloğunun yola inen camlı kademeleri (hava fotoğrafı; kademe yükseklikleri tahmin)
export function kademe(y, [a, b], n, ust, kat) {
  const yay = (R) => Array.from({ length: 25 }, (_, j) => { const w = (-65 + j * 130 / 24) * Math.PI / 180; return [a + Math.cos(w) * R, b + Math.sin(w) * R]; }), B = '#e4dfd5';
  for (let i = n - 1; i >= 0; i--) {
    const R = 28 + i * 5, h = ust - i * kat, p = ccw([...yay(R), [a, b]]), dis = yay(R);
    y.prizma(p, -7, h, { tur: 10, renk: '#4d5255', tohum: 70 + i, taban: h, isik: 0.6, cati: '#97928a' }); y.bant(p, h - 0.9, 1, 0.7, B, 0.8);
    for (let j = 0; j < 24; j++) { const [q, r] = [dis[j], dis[j + 1]], ac = Math.atan2(r[1] - q[1], r[0] - q[0]) * 180 / Math.PI, l = Math.hypot(r[0] - q[0], r[1] - q[1]); y.kutu(q[0], q[1], 0.9, 0.9, Math.max(-7, h - kat), h - 0.9, B, ac, 0.8); y.kutu((q[0] + r[0]) / 2, (q[1] + r[1]) / 2, l - 0.05, 0.06, h + 0.1, h + 1.15, '#a9c0c0', ac, 0.3); }
  }
}
// VakıfBank'ın altındaki yola bakan koyu, sık dikey kanatlı cephe
export function koyuKanat(y, k, h0, h1) {
  const n = Math.max(1, Math.round(k.l / 0.95)); y.kutu(...k.at(k.l / 2, 0.45), k.l, 0.9, h0, h1, '#2a2b2e', k.ac, 0.4);
  for (let j = 0; j <= n; j++) y.kutu(...k.at(j * k.l / n, 1.15), 0.2, 0.8 + 0.35 * Math.sin(j * 0.35), h0, h1, '#6a5c50', k.ac, 1);
  y.kutu(...k.at(k.l / 2, 0.8), k.l + 0.8, 2.2, h1, h1 + 0.9, '#4a4641', k.ac, 0.6);
}
