import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { icinde } from './geo.js';

const parca = (g, x, y, z, renk) => { g = g.toNonIndexed(); g.translate(x, y, z); const c = new THREE.Color(renk), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };
// Canlılık: yürüyen insanlar. Gerçek kişi ya da sayım verisi değildir; yalnız boş taş zeminde dolaşırlar
export function insanlar(bosMu, alan, sayi) {
  let r = 17; const R = () => ((r = (r * 16807) % 2147483647) / 2147483647), xs = alan.map((q) => q[0]), ys = alan.map((q) => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const acik = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / 1.2); for (let i = 0; i <= n; i++) if (!bosMu(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };
  const K = []; for (let d = 0; d < sayi * 60 && K.length < sayi; d++) { const a = [x0 + R() * (x1 - x0), y0 + R() * (y1 - y0)]; if (!icinde(alan, ...a) || !bosMu(...a)) continue; const w = (R() < 0.7 ? -45 + (R() < 0.5 ? 0 : 90) + (R() - 0.5) * 16 : R() * 360) * Math.PI / 180, l = 14 + R() * 45, b = [a[0] + Math.cos(w) * l, a[1] + Math.sin(w) * l]; if (acik(a, b)) { const n = R() < 0.35 ? 2 : 1; for (let i = 0; i < n; i++) K.push({ a, b, l, w, t: R() * 0 + (d % 97) / 97 * l * 2, v: 1.05 + (d % 7) * 0.07, y: (i - 0.5) * (n - 1) * 0.75, boy: 0.94 + R() * 0.12, r: Math.floor(R() * 9) }); } }
  const govde = mergeGeometries([parca(new THREE.CylinderGeometry(0.19, 0.15, 0.62, 7), 0, 1.13, 0, '#ffffff'), parca(new THREE.SphereGeometry(0.19, 7, 4), 0, 1.42, 0, '#ffffff'), parca(new THREE.CylinderGeometry(0.05, 0.045, 0.58, 5), 0.235, 1.12, 0.02, '#e8e8e8'), parca(new THREE.CylinderGeometry(0.05, 0.045, 0.58, 5), -0.235, 1.12, -0.02, '#e8e8e8')]);
  const bas = mergeGeometries([parca(new THREE.SphereGeometry(0.115, 8, 6), 0, 1.62, 0, '#c99b7c'), parca(new THREE.SphereGeometry(0.122, 8, 5, 0, 6.3, 0, 1.5), 0, 1.645, -0.015, '#33261f')]), bacak = parca(new THREE.CylinderGeometry(0.085, 0.06, 0.86, 6), 0, -0.42, 0, '#2b2f38');
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), P = [govde, bas, bacak, bacak].map((g) => { const m = new THREE.InstancedMesh(g, mat, K.length); m.frustumCulled = false; m.castShadow = true; return m; }), C = new THREE.Color(), RENK = ['#2d3a4d', '#6b7f95', '#d9d5cb', '#5a4a40', '#8d3b35', '#3f4a3d', '#1f2226', '#b7a486', '#4f6d86'];
  K.forEach((k, i) => P[0].setColorAt(i, C.set(RENK[k.r]))); const M = new THREE.Matrix4(), D = new THREE.Matrix4(), T = new THREE.Matrix4();
  const adim = (dt) => { K.forEach((k, i) => { k.t = (k.t + k.v * dt) % (k.l * 2); const g = k.t < k.l, s = (g ? k.t : 2 * k.l - k.t) / k.l, u = Math.cos(k.w), v = Math.sin(k.w); M.makeRotationY(k.w + (g ? Math.PI / 2 : -Math.PI / 2)).scale(new THREE.Vector3(k.boy, k.boy, k.boy)).setPosition(k.a[0] + (k.b[0] - k.a[0]) * s - v * k.y, 0.03, -(k.a[1] + (k.b[1] - k.a[1]) * s + u * k.y)); P[0].setMatrixAt(i, M); P[1].setMatrixAt(i, M); const q = Math.sin(k.t * 4.4) * 0.42; for (const [j, x, z] of [[2, 0.085, q], [3, -0.085, -q]]) { D.makeRotationX(z).setPosition(x, 0.86, 0); P[j].setMatrixAt(i, T.multiplyMatrices(M, D)); } }); P.forEach((m) => { m.instanceMatrix.needsUpdate = true; }); };
  const G = new THREE.Group(); G.add(...P); adim(0); return { G, adim, sayi: K.length };
}

// Bank ve direkler temsilîdir; gerçek yerleri okunamadı. Yalnız geniş boş zemine, 21 m'lik düzene konur
export function mobilya(bosMu, alan) {
  const xs = alan.map((q) => q[0]), ys = alan.map((q) => q[1]), D = [], B = [], k = Math.SQRT1_2, N = 21, genis = (x, y, r) => { for (let i = 0; i < 12; i++) if (!bosMu(x + Math.cos(i * Math.PI / 6) * r, y + Math.sin(i * Math.PI / 6) * r)) return false; return bosMu(x, y); };
  for (let i = -30; i < 30; i++) for (let j = -30; j < 30; j++) { const x = (i - j) * N * k, y = (i + j) * N * k; if (x < Math.min(...xs) || x > Math.max(...xs) || y < Math.min(...ys) || y > Math.max(...ys) || !genis(x, y, 2.4)) continue; const cevre = genis(x, y, 11); if (!cevre || (i + j) % 2 === 0) D.push([x, y]); if (!cevre && genis(x + 3.4 * k, y + 3.4 * k, 1.6)) B.push([x + 3.4 * k, y + 3.4 * k, (i + j) % 2 ? Math.PI / 4 : -Math.PI / 4]); }
  const kt = (w, h, d, x, y, z, c) => parca(new THREE.BoxGeometry(w, h, d), x, y, z, c), G = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }), M = new THREE.Matrix4();
  const direk = mergeGeometries([kt(0.42, 0.25, 0.42, 0, 0.12, 0, '#4a4e52'), kt(0.15, 5.2, 0.15, 0, 2.7, 0, '#3b4045'), kt(0.24, 0.9, 0.24, 0, 4.7, 0, '#e9e2cf'), kt(0.32, 0.08, 0.32, 0, 5.2, 0, '#3b4045')]), bank = mergeGeometries([...[-0.2, 0, 0.2].map((z) => kt(2.2, 0.07, 0.17, 0, 0.45, z, '#8a5f42')), kt(0.12, 0.42, 0.55, -0.85, 0.21, 0, '#5a5c5c'), kt(0.12, 0.42, 0.55, 0.85, 0.21, 0, '#5a5c5c')]);
  for (const [g, L] of [[direk, D], [bank, B]]) { const m = new THREE.InstancedMesh(g, mat, L.length); L.forEach(([x, y, a = 0], i) => m.setMatrixAt(i, M.makeRotationY(a).setPosition(x, 0.02, -y))); m.castShadow = m.receiveShadow = true; G.add(m); }
  G.userData.direk = D; return G;
}
