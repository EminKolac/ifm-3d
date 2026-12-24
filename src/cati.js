import { dik, icinde, ccw } from './geo.js';

// Uyduda görülen çatı donanımı. Yerleri okundu, yükseklikleri yaklaşık
const BOY = { p: 0.7, f: 2.4, m: 1.7, b: 2.9, a: 0.8, k: 1.4, y: 0.3 };
export function esyaCiz(y, p, h, liste) {
  p = ccw(p);
  for (const [t, x, z, en, boy, ac] of liste) {
    if (!icinde(p, x, z)) continue; const H = BOY[t], r = ac * Math.PI / 180, yer = (u, v) => [x + u * Math.cos(r) - v * Math.sin(r), z + u * Math.sin(r) + v * Math.cos(r)], uzun = en >= boy, L = Math.max(en, boy), W = Math.min(en, boy), at = (u, v) => (uzun ? yer(u, v) : yer(v, u)), kutu = (u, v, l, w, a, b, renk) => y.kutu(...at(u, v), uzun ? l : w, uzun ? w : l, h + a, h + b, renk, ac);
    if (t === 'p') { const n = Math.max(1, Math.round(W / 1.7)); for (let i = 0; i < n; i++) kutu(0, (i + 0.5) * W / n - W / 2, L, W / n * 0.8, 0.35, H, i % 2 ? '#1d2836' : '#223042'); }
    else if (t === 'f') { kutu(0, 0, L, W, 0, H, '#b9bbb6'); const n = Math.max(1, Math.round(L / 3.4)), k = Math.max(1, Math.round(W / 3.4)), c = Math.min(L / n, W / k) * 0.38; for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const o = at((i + 0.5) * L / n - L / 2, (j + 0.5) * W / k - W / 2); y.prizma(Array.from({ length: 8 }, (_, q) => [o[0] + Math.cos(q * Math.PI / 4) * c, o[1] + Math.sin(q * Math.PI / 4) * c]), h + H, h + H + 0.25, { renk: '#8c8f8c', cati: '#2f3437' }); } }
    else if (t === 'm') { const n = Math.max(1, Math.round(L / 2.1)); for (let i = 0; i < n; i++) kutu((i + 0.5) * L / n - L / 2, 0, L / n * 0.72, W * 0.85, 0, H - (i % 3) * 0.25, i % 2 ? '#a3a5a1' : '#868985'); }
    else if (t === 'k') { y.korkuluk(dik(x, z, en, boy, ac), h, h + H, 0.3, '#bdb8ac'); y.kapak(ccw(dik(x, z, en - 0.4, boy - 0.4, ac)), h + 0.06, '#55534d'); const n = Math.max(1, Math.round(L / 4)); for (let i = 0; i < n; i++) kutu((i + 0.5) * L / n - L / 2, (i % 2 - 0.5) * W * 0.25, 2.4, W * 0.4, 0, 1.1 + (i % 3) * 0.2, ['#8f928e', '#a19a8c', '#75797a'][i % 3]); }
    else kutu(0, 0, L, W, 0, H, { b: '#c0b9aa', a: '#aba698', y: '#8a6749' }[t]);
  }
}
