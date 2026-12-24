import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ortak } from './cephe.js';

const kutu = (w, h, d, x, y, z, renk, ust = 1) => { const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * ust); p.setZ(i, p.getZ(i) * (ust < 1 ? ust * 0.92 : 1)); } g.translate(x, y, z); g.computeVertexNormals(); const c = new THREE.Color(renk), a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };
const BOYA = ['#f1f1ef', '#e6e6e6', '#9aa0a6', '#3a3f45', '#1c1e21', '#8c1d1d', '#1f3d66', '#d8a51d', '#f4f4f4', '#6d7278'];

export function trafik(hat, sayi) {
  // yalnız ana yollar; uzunluğa ve şerit sayısına göre dağıtılır
  const H = hat.filter((h) => h.tip <= 4 || (h.tip >= 9 && h.tip <= 12)).map((h) => { const u = [0]; for (let i = 1; i < h.h.length; i++) u.push(u[i - 1] + Math.hypot(h.h[i][0] - h.h[i - 1][0], h.h[i][2] - h.h[i - 1][2])); return { ...h, u, L: u.at(-1), n: Math.max(h.tek ? 1 : 2, Math.floor(h.w / 3.5)) }; }).filter((h) => h.L > 25);
  // uç uca eklenen yolları bağla ki araç yolun sonunda kaybolmasın
  const an = (p) => p[0].toFixed(1) + ',' + p[2].toFixed(1), bas = new Map(); H.forEach((h) => { const k = an(h.h[0]); bas.set(k, [...(bas.get(k) ?? []), h]); });
  const agir = H.map((h) => h.L * h.n * (h.tip === 0 ? 2.4 : 1)), T = agir.reduce((a, b) => a + b, 0), A = [];
  let r = 11; const R = () => ((r = (r * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < sayi; i++) { let x = R() * T, j = 0; while ((x -= agir[j]) > 0 && j < H.length - 1) j++; const h = H[j]; A.push({ h, s: R() * h.L, y: h.tek || R() < 0.5 ? 1 : -1, k: Math.floor(R() * h.n), v: (h.tip === 0 ? 24 : 12) * (0.8 + R() * 0.4), b: R() }); }
  const govde = mergeGeometries([kutu(1.8, 0.62, 4.4, 0, 0.62, 0, '#ffffff'), kutu(1.68, 0.62, 2.5, 0, 1.22, -0.15, '#1a2027', 0.8), kutu(1.35, 0.05, 1.75, 0, 1.54, -0.15, '#ffffff'), kutu(1.9, 0.5, 0.62, 0, 0.32, 1.35, '#111'), kutu(1.9, 0.5, 0.62, 0, 0.32, -1.35, '#111')]);
  const m = new THREE.InstancedMesh(govde, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.25 }), sayi); m.receiveShadow = true; m.frustumCulled = false;
  const far = mergeGeometries([kutu(1.5, 0.22, 0.1, 0, 0.72, 2.22, '#fff1d0'), kutu(1.6, 0.2, 0.1, 0, 0.78, -2.22, '#ff1a0a')]), fm = new THREE.MeshBasicMaterial({ vertexColors: true });
  fm.onBeforeCompile = (s) => { s.uniforms.uGece = ortak.uGece; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uGece;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= .35 + 9. * uGece;'); };
  const f = new THREE.InstancedMesh(far, fm, sayi); f.frustumCulled = false;
  const C = new THREE.Color(); A.forEach((a, i) => m.setColorAt(i, C.set(BOYA[Math.floor(a.b * BOYA.length)])));
  const M = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), P = new THREE.Vector3(), buyuk = new THREE.Vector3();
  const adim = (dt, kam, oyun) => {   // oyun: sürülen araç; trafik arkasında durur, değerse haber verir
    A.forEach((a, i) => {
      a.f = (a.f ?? 1) + ((a.dur ? 0 : 1) - (a.f ?? 1)) * Math.min(1, dt * 3.5); a.s += a.v * a.f * dt * a.y;
      if (a.s > a.h.L || a.s < 0) { const s = a.y > 0 ? (bas.get(an(a.h.h.at(-1))) ?? []).filter((h) => h.tek === a.h.tek) : []; if (s.length) { a.s -= a.h.L; a.h = s[i % s.length]; a.k %= a.h.n; if (a.s > a.h.L) a.s = 0; } else a.s = a.y > 0 ? 0 : a.h.L; }
      const { h, u } = a.h; let j = 1; while (j < u.length - 1 && u[j] < a.s) j++; const t = (a.s - u[j - 1]) / (u[j] - u[j - 1] || 1), p = h[j - 1], q = h[j];
      Z.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]).normalize().multiplyScalar(a.y); X.set(Z.z, 0, -Z.x).normalize(); Y.crossVectors(Z, X);
      const sw = (a.h.w - 1) / a.h.n, y = a.h.tek ? (a.k + 0.5) * sw - (a.h.w - 1) / 2 : (Math.floor(a.k / 2) + 0.5) * sw;   // sağdan akış
      P.set(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t + 0.06, p[2] + (q[2] - p[2]) * t).addScaledVector(X, -y); M.makeBasis(X, Y, Z).setPosition(P); m.setMatrixAt(i, M);
      a.dur = false; if (oyun && Math.abs(oyun.p.y - P.y) < 3) { const ox = oyun.p.x - P.x, oz = oyun.p.z - P.z, on = ox * Z.x + oz * Z.z, yan = Math.abs(ox * X.x + oz * X.z); if (on > 0 && on < 7 + a.v * 0.9 && yan < 2.2) a.dur = true; if (Math.abs(on) < 4.2 && yan < 1.8) oyun.it(P.x, P.z); }
      // uzaktaki farlar bir pikselin altına inmesin
      const b = Math.max(1, Math.min(2.6, P.distanceTo(kam) / 420)); if (b > 1) { M.scale(buyuk.set(b, b, 1)); } f.setMatrixAt(i, M);
    });
    m.instanceMatrix.needsUpdate = f.instanceMatrix.needsUpdate = true;
  };
  const G = new THREE.Group(); G.add(m, f); return { G, adim };
}
