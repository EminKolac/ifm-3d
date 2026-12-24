import { ccw, dik, icinde, otele } from './geo.js';
import { kenar, yuzluDuvar } from './ayrinti.js';

// Batı ve kuzey kenarındaki bahçeler. Plan çizgileri uydu karesinden elle okundu, biçim SP Architects fotoğraflarından;
// teras ve duvar yükseklikleri ölçülmedi (docs/FOTO_KAYNAKLAR.md).
const BEYAZ = '#e2ddd2', CIM = '#56693a', CIT = '#4c6234', KIRMIZI = '#9c3a35', SARI = '#c2a24a';
const TERAS = [[-524, 245], [-523.5, 232], [-520, 225], [-513, 218], [-503, 213], [-490, 208.5], [-478, 204], [-470, 200], [-478, 211], [-485, 219], [-503, 240], [-511, 250]];
const RAMPA = [[[-541, 252], [-531, 236], [-519, 222.5], [-501, 206], [-482, 189]], [[-527, 226], [-514, 214.5], [-498, 206.5], [-484, 197]]];
const KUZEY = [[-137, 247, -121, 259, 3.6, '#b98f63', 0.35], [-129.5, 239, -112, 252, 3.2, CIM, 0.5], [-125, 233, -106, 247.5, 2.6, '#ded6c6', 1.1], [-131.5, 241.5, -114, 254.5, 1, CIT, 1.1]];
const HAVUZ = [[-264, -6], [-259, -10], [-263, -14], [-254, -17]];

function cizgi(y, [a, b, c, d], en, h0, h1, renk) {
  const l = Math.hypot(c - a, d - b); y.kutu((a + c) / 2, (b + d) / 2, l + en * 0.4, en, h0, h1, renk, Math.atan2(d - b, c - a) * 180 / Math.PI);
}
function teras(y, h, cali) {
  const p = ccw(TERAS), ic = otele(p, -0.7); y.prizma(p, 0, h, { renk: BEYAZ, cati: '#d8d2c6' }); y.prizma(ic, h, h + 0.15, { renk: CIM, cati: CIM });
  p.forEach((_, i) => { const k = kenar(p, i), [a, b] = k.at(k.l / 2, 2); if (k.l > 4 && b < 246 && (a < -505 || b < 212)) yuzluDuvar(y, k, 0, h, BEYAZ); });
  // çiçek öbekleri ve köşesinde küçük ağaç olan kare havuzlar
  for (const [a, b, w, d, ac, r] of [[-519, 236, 4, 2, 70, KIRMIZI], [-516, 226, 5, 2, -45, SARI], [-507, 219, 6, 2.2, -28, KIRMIZI], [-494, 213, 6, 2, -22, KIRMIZI]]) y.kutu(a, b, w, d, h, h + 0.5, r, ac);
  return [[-521, 240], [-520, 231], [-515, 222], [-509, 217], [-501, 215.5], [-493, 211], [-484, 208.5], [-512, 232], [-500, 226]].map(([a, b], i) => { y.kutu(a, b, 1.1, 1.1, h, h + 0.6, BEYAZ, 45); cali.push([a + 2.2, h - 0.4, -b, 1.2 + (i % 3) * 0.2]); return [a, h + 0.4, -b, 3.4 + (i % 3) * 0.3]; });
}
export function bahceler(y, kaideler, cali) {
  const agac = teras(y, 2.2, cali);
  for (const r of RAMPA) for (let i = 0; i + 1 < r.length; i++) cizgi(y, [...r[i], ...r[i + 1]], 0.45, 0, 1.15, BEYAZ);
  for (const [a, b, c, d, en, renk, h] of KUZEY) cizgi(y, [a, b, c, d], en, 0, h, renk);
  y.prizma(dik(-139, 262, 7, 7, 45), 0, 3.6, { tur: 10, renk: '#6b655d', tohum: 97, taban: 0, cati: '#8d897f' }); y.bant(dik(-139, 262, 7, 7, 45), 3.6, 0.45, 0.8, BEYAZ);
  for (const [a, b] of HAVUZ) { y.kutu(a, b, 4.4, 1.6, 0, 0.55, BEYAZ, -50); y.kutu(a, b, 3.8, 1, 0.55, 0.95, CIT, -50); }
  // kaide çatılarının kenarında bitki şeridi (uyduda D'nin güneybatı kenarında, fotoğrafta E/F'de görünüyor)
  for (const [p, h, kuleler] of kaideler) p.forEach((_, i) => {
    const k = kenar(p, i); if (k.l < 24) return;
    for (let t = 6; t < k.l - 6; t += 7) { const q = k.at(t, -3.4); if (!icinde(p, ...q) || kuleler.some((t2) => icinde(otele(ccw(t2), 1.5), ...q))) continue; y.kutu(...q, 5.6, 1.3, h, h + 0.5, BEYAZ, k.ac); y.kutu(...q, 5.2, 0.9, h + 0.5, h + 1.3, CIT, k.ac); }
  });
  return { agac, engel: [ccw(TERAS), dik(-139, 262, 8, 8, 45)] };
}
