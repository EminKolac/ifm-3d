import * as THREE from 'three';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

// Trafikteki araç biçimleri: temsilî sedan, SUV ve minibüs. Kesit: [z, alt, bel, tavan, gövde yarı eni, tavan yarı eni]; ön +z
const TIP = {
  sedan: { K: [[-2.25, 0.42, 0.86, 0.86, 0.76, 0.7], [-2.1, 0.3, 0.98, 0.98, 0.86, 0.74], [-1.55, 0.24, 1.0, 1.04, 0.89, 0.68], [-0.95, 0.22, 0.98, 1.42, 0.9, 0.6], [0.1, 0.22, 0.95, 1.45, 0.9, 0.6], [0.95, 0.22, 0.93, 0.99, 0.9, 0.7], [1.6, 0.25, 0.85, 0.86, 0.88, 0.72], [2.1, 0.32, 0.72, 0.72, 0.8, 0.66], [2.24, 0.42, 0.58, 0.58, 0.68, 0.6]], cam: [2, 5], tavan: [3, 4], dingil: 1.35, r: 0.32, on: [0.6, 0.64, 2.17], ar: [0.62, 0.82, -2.2] },
  suv: { K: [[-2.2, 0.5, 1.05, 1.05, 0.8, 0.72], [-2.1, 0.36, 1.08, 1.12, 0.9, 0.72], [-1.75, 0.3, 1.08, 1.58, 0.93, 0.66], [-0.8, 0.28, 1.05, 1.68, 0.94, 0.66], [0.15, 0.28, 1.03, 1.65, 0.94, 0.65], [0.95, 0.28, 1.02, 1.08, 0.94, 0.74], [1.7, 0.32, 0.98, 0.99, 0.92, 0.76], [2.1, 0.4, 0.86, 0.86, 0.84, 0.7], [2.22, 0.5, 0.7, 0.7, 0.72, 0.62]], cam: [1, 5], tavan: [2, 4], dingil: 1.33, r: 0.37, on: [0.64, 0.82, 2.12], ar: [0.68, 0.98, -2.16] },
  minibus: { K: [[-2.75, 0.5, 1.15, 2.1, 0.92, 0.84], [-2.65, 0.36, 1.15, 2.25, 0.97, 0.86], [-0.8, 0.32, 1.12, 2.3, 0.98, 0.86], [1.0, 0.32, 1.1, 2.24, 0.98, 0.84], [1.85, 0.32, 1.1, 1.2, 0.97, 0.8], [2.4, 0.38, 0.98, 1.0, 0.92, 0.76], [2.65, 0.5, 0.75, 0.75, 0.8, 0.7]], cam: [0, 4], tavan: [0, 3], dingil: 1.7, r: 0.36, on: [0.7, 0.72, 2.56], ar: [0.8, 1.0, -2.74] },
};
const boya = (g, renk) => { const c = new THREE.Color(renk), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };
const kutu = (w, h, d, x, y, z, renk) => boya(new THREE.BoxGeometry(w, h, d).toNonIndexed().translate(x, y, z), renk);

export function araba(ad) {
  const { K, cam, tavan, dingil, r, on, ar } = TIP[ad], p = [], c = [], B = new THREE.Color('#ffffff'), C = new THREE.Color('#10161c'), A = new THREE.Color('#17191b');
  // yarım kesit: etek, gövde ortası, bel, tavan kenarı, tavan ortası
  const kes = ([z, a, b, t, g, u]) => [[g * 0.9, a, z], [g, a + (b - a) * 0.45, z], [g * 0.965, b, z], [u, t - 0.02, z], [0, t + 0.03, z]];
  const dort = (a, b, d, e, renk) => { for (const q of [a, b, d, a, d, e]) { p.push(...q); c.push(renk.r, renk.g, renk.b); } }, S = K.map(kes), ay = (q) => [-q[0], q[1], q[2]];
  for (let i = 0; i + 1 < S.length; i++) for (let j = 0; j < 4; j++) { const kabin = i >= cam[0] && i < cam[1], ust = i >= tavan[0] && i < tavan[1], renk = j === 0 && K[i][1] < 0.3 && ad === 'suv' ? A : j === 2 && kabin ? C : j === 3 && kabin && !ust ? C : B; dort(S[i][j], S[i][j + 1], S[i + 1][j + 1], S[i + 1][j], renk); dort(ay(S[i + 1][j]), ay(S[i + 1][j + 1]), ay(S[i][j + 1]), ay(S[i][j]), renk); }
  for (const [s, y] of [[S[0], 1], [S.at(-1), 0]]) for (let j = 0; j < 4; j++) { const q = [ay(s[j]), ay(s[j + 1]), s[j + 1], s[j]], renk = ad === 'minibus' && y && j === 2 ? C : B; if (y) dort(...q, renk); else dort(...[...q].reverse(), renk); }
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g = toCreasedNormals(g, 0.62);
  const sade = g.clone();   // uzaktan: yalnız gövde
  const en = K[2][4], P = [g, kutu(en * 1.5, 0.3, dingil * 2, 0, 0.42, 0, '#0c0d0e')], z1 = K.at(-1)[0], z0 = K[0][0];
  for (const s of [-1, 1]) { for (const z of [dingil, -dingil]) { P.push(boya(new THREE.CylinderGeometry(r + 0.05, r + 0.05, 0.02, 14).toNonIndexed().rotateZ(Math.PI / 2).translate(s * (en - 0.005), r + 0.02, z), '#0a0b0c'), boya(new THREE.CylinderGeometry(r, r, 0.22, 14).toNonIndexed().rotateZ(Math.PI / 2).translate(s * (en - 0.09), r, z), '#141516'), boya(new THREE.CylinderGeometry(r * 0.64, r * 0.64, 0.23, 10).toNonIndexed().rotateZ(Math.PI / 2).translate(s * (en - 0.09), r, z), '#8d9297')); } P.push(kutu(0.18, 0.12, 0.12, s * (en + 0.06), K[3][2] + 0.08, ad === 'minibus' ? 1.45 : 0.62, '#ffffff')); }
  P.push(kutu(0.52, 0.11, 0.03, 0, 0.5, z1 + 0.01, '#e8eaea'), kutu(0.52, 0.11, 0.03, 0, ad === 'sedan' ? 0.62 : 0.72, z0 - 0.01, '#e8eaea'), kutu(en * 1.1, 0.13, 0.05, 0, K.at(-1)[2] - 0.02, z1 - 0.03, '#101214'));
  const far = mergeGeometries([-1, 1].flatMap((s) => [kutu(0.36, 0.13, 0.14, s * on[0], on[1], on[2] - 0.05, '#fff1d0'), kutu(ad === 'minibus' ? 0.14 : 0.36, ad === 'minibus' ? 0.4 : 0.13, 0.12, s * ar[0], ar[1], ar[2] + 0.02, '#ff1a0a')]));
  return { sade, g: mergeGeometries(P.map((q) => (q.index ? q.toNonIndexed() : q))), far };
}
