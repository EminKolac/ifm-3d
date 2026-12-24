import { dik } from './geo.js';
import D from './dolgu.json' with { type: 'json' };

// Temsilî dolgu (yerler tools/dolgu.mjs ile boş alana göre seçilir, gerçek düzen değildir)
const TAS = '#d3ccbf', AHSAP = '#8a5f42', CIM = '#56693a';
const bos = typeof location !== 'undefined' && location.search.includes('dolgusuz');
export function dolgu(y) {
  const cali = [], agac = [], engel = [], ada = bos ? [] : D.ada; let kafe = 0;
  ada.forEach(([a, b, t], i) => {
    const w = 45 * Math.PI / 180, yer = (u, v) => [a + Math.cos(w) * u - Math.sin(w) * v, b + Math.sin(w) * u + Math.cos(w) * v];
    if (t) {                                                     // oturma düzeni: dört masa, alçak saksı sınırı
      kafe++;
      for (const [u, v] of [[-1.9, -1.5], [1.9, -1.5], [-1.9, 1.5], [1.9, 1.5]]) {
        const c = yer(u, v), s = (r) => Array.from({ length: 8 }, (_, j) => [c[0] + Math.cos(j / 4 * Math.PI) * r, c[1] + Math.sin(j / 4 * Math.PI) * r]);
        y.kutu(...c, 0.08, 0.08, 0, 2.6, '#5d5a56'); y.duvar(s(1.35), 2.3, s(0.06), 2.8, { renk: '#d9cdb6', isik: 0.5 }); y.kapak(s(1.35), 2.3, '#b5a88f', true); y.prizma(s(0.42), 0.7, 0.75, { renk: '#d8d2c6', cati: '#d8d2c6' });
        for (const [e, f] of [[0.8, 0], [-0.8, 0], [0, 0.8], [0, -0.8]]) { const q = yer(u + e, v + f); y.kutu(...q, 0.42, 0.42, 0, 0.45, '#6f655c'); }
      }
      for (const s of [-1, 1]) { const c = yer(s * 3.9, 0); y.kutu(...c, 0.7, 5.4, 0, 0.6, TAS); y.kutu(...c, 0.5, 5.2, 0.6, 1.05, '#4c6234'); }
      engel.push(dik(a, b, 8.6, 5.6, 45)); return;
    }
    const L = i % 2 ? 6.4 : 4.4, W = i % 3 ? 2.6 : 3.4; y.kutu(a, b, L, W, 0, 0.45, TAS); y.kutu(a, b, L - 0.5, W - 0.5, 0.45, 0.55, CIM);
    for (const s of [-1, 1]) for (const d of [-0.16, 0.16]) y.kutu(...yer(0, s * (W / 2 + 0.3) + d), L * 0.7, 0.26, 0.38, 0.46, AHSAP);
    for (const s of [-1, 1]) y.kutu(...yer(0, s * (W / 2 + 0.3)), L * 0.62, 0.4, 0, 0.38, '#5a5c5c');
    agac.push([a, 0.4, -b, 4.6 + (i % 5) * 0.45, 0.8]); for (const s of [-1, 1]) { const c = yer(s * L * 0.33, 0); cali.push([c[0], 0.1, -c[1], 1.5 + (i % 3) * 0.2]); }
    engel.push(dik(a, b, L + 0.2, W + 1.3, 45));
  });
  return { cali, agac, engel, kafe };
}
export const yamac = bos ? [] : D.cali;
