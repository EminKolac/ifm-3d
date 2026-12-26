import * as THREE from 'three';
import { ortak } from './cephe.js';
import { araba } from './arabalar.js';

const BOYA = ['#f1f1ef', '#e6e6e6', '#9aa0a6', '#3a3f45', '#1c1e21', '#8c1d1d', '#1f3d66', '#d8a51d', '#f4f4f4', '#6d7278'];

export function trafik(hat, sayi) {
  // yalnız ana yollar; uzunluğa ve şerit sayısına göre dağıtılır
  const H = hat.filter((h) => h.tip <= 4 || (h.tip >= 9 && h.tip <= 12)).map((h) => { const u = [0]; for (let i = 1; i < h.h.length; i++) u.push(u[i - 1] + Math.hypot(h.h[i][0] - h.h[i - 1][0], h.h[i][2] - h.h[i - 1][2])); return { ...h, u, L: u.at(-1), n: Math.max(h.tek ? 1 : 2, Math.floor(h.w / 3.5)) }; }).filter((h) => h.L > 25);
  // uç uca eklenen yolları bağla ki araç yolun sonunda kaybolmasın
  const an = (p) => p[0].toFixed(1) + ',' + p[2].toFixed(1), bas = new Map(); H.forEach((h) => { const k = an(h.h[0]); bas.set(k, [...(bas.get(k) ?? []), h]); });
  const agir = H.map((h) => h.L * h.n * (h.tip === 0 ? 2.4 : 1)), T = agir.reduce((a, b) => a + b, 0), A = [];
  let r = 11; const R = () => ((r = (r * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < sayi; i++) { let x = R() * T, j = 0; while ((x -= agir[j]) > 0 && j < H.length - 1) j++; const h = H[j]; A.push({ h, s: R() * h.L, y: h.tek || R() < 0.5 ? 1 : -1, k: Math.floor(R() * h.n), v: (h.tip === 0 ? 24 : 12) * (0.8 + R() * 0.4), b: R() }); }
  const mal = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.2 }), fm = new THREE.MeshBasicMaterial({ vertexColors: true }), C = new THREE.Color(), G = new THREE.Group();
  fm.onBeforeCompile = (s) => { s.uniforms.uGece = ortak.uGece; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uGece;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= .5 + 9. * uGece;'); };
  const YAKIN = 90, SIFIR = new THREE.Matrix4().makeScale(0, 0, 0);   // 170 m içindekiler tekerlekli ve aynalı çizilir
  const TUR = ['sedan', 'suv', 'minibus'].map((ad, t) => { const L = A.filter((a, i) => (i % 9 < 5 ? 0 : i % 9 < 8 ? 1 : 2) === t), { g, far, sade } = araba(ad), m = new THREE.InstancedMesh(sade, mal, L.length), y = new THREE.InstancedMesh(g, mal, YAKIN), f = new THREE.InstancedMesh(far, fm, L.length); y.receiveShadow = m.receiveShadow = true; y.frustumCulled = false; y.count = 0; m.frustumCulled = f.frustumCulled = false; L.forEach((a, i) => { a.m = m; a.yk = y; a.f_ = f; a.no = i; m.setColorAt(i, a.renk = new THREE.Color(t === 2 && a.b < 0.7 ? '#f0f0ec' : BOYA[Math.floor(a.b * BOYA.length)])); }); y.setColorAt(0, C); G.add(m, y, f); return [m, y, f]; });
  const M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), P = new THREE.Vector3(), buyuk = new THREE.Vector3();
  // yol girişi: şeritteki ilk aracın girişe uzaklığı; yer yoksa gelen araç bekler, gözden uzakta uzun beklerse başka yola taşınır
  const GIR = new Map(), anahtar = (h, k, y) => h.no * 64 + k * 2 + (y > 0 ? 1 : 0), gitti = (a) => (a.y > 0 ? a.s : a.h.L - a.s);
  const tasi = (a, kam) => { for (let d = 0; d < 12; d++) { let x = R() * T, j = 0; while ((x -= agir[j]) > 0 && j < H.length - 1) j++; const h = H[j], s = R() * h.L, y = h.tek || R() < 0.5 ? 1 : -1, k = Math.floor(R() * h.n), n = anahtar(h, k, y); if (h.h.some((q) => Math.hypot(q[0] - kam.x, q[2] - kam.z) < 220) || A.some((q) => q !== a && anahtar(q.h, q.k, q.y) === n && Math.abs(q.s - s) < 14)) continue; Object.assign(a, { h, s, y, k, bek: 0, on: undefined }); return; } };
  const gec = (a, dt, kam) => {
    const s = a.y > 0 ? (bas.get(an(a.h.h.at(-1))) ?? []).filter((h) => h.tek === a.h.tek) : [], L = s.length ? s : [a.h], h = L.find((h) => (GIR.get(anahtar(h, a.k % h.n, a.y)) ?? 99) > 9);
    if (h) { a.k %= h.n; a.h = h; a.s = a.y > 0 ? 0 : h.L; a.bek = 0; GIR.set(anahtar(h, a.k, a.y), 0); return; }
    a.s = a.y > 0 ? a.h.L : 0; a.f = 0; a.bek = (a.bek ?? 0) + dt; if (a.bek > 5 && a.P && a.P.distanceTo(kam) > 220) tasi(a, kam);
  };
  // savrulan araç başkasına değerse ikisi de itilir; arkadan gelen durur. Araç üç daireyle temsil edilir
  const carpis = () => {
    for (const a of A) a.onu = false; const S = A.filter((a) => a.kz && a.P); for (let i = 0; i < S.length && i < 40; i++) { const a = S[i]; for (const b of A) {
      if (b === a || !b.P || Math.abs(a.P.y - b.P.y) > 2.5) continue; const X = a.P.x - b.P.x, Z = a.P.z - b.P.z, m = X * X + Z * Z; if (m > 1600) continue;
      const sb = Math.sin(b.yon), cb = Math.cos(b.yon), on = X * sb + Z * cb; if (!b.kz && on > 0 && on < 8 + b.v * b.f * 1.1 && Math.abs(X * cb - Z * sb) < 2.4) b.onu = true; if (m > 34) continue;
      const sa = Math.sin(a.yon), ca = Math.cos(a.yon); let d = 1.95, nx = 0, nz = 0; for (const p of [-1.35, 0, 1.35]) for (const q of [-1.35, 0, 1.35]) { const x = X + sa * p - sb * q, z = Z + ca * p - cb * q, l = Math.hypot(x, z); if (l < d) { d = l; nx = l > 0.01 ? x / l : -sb; nz = l > 0.01 ? z / l : -cb; } } if (d >= 1.95) continue;
      const k = a.kz; if (!b.kz) { const h = b.v * b.f; b.kz = { x: 0, z: 0, r: 0, vx: sb * h, vz: cb * h, w: 0, t: 0 }; b.f = 0; S.push(b); } const t = b.kz, it = (1.95 - d) / 2; k.x += nx * it; k.z += nz * it; a.P.x += nx * it; a.P.z += nz * it; t.x -= nx * it; t.z -= nz * it; b.P.x -= nx * it; b.P.z -= nz * it;
      const vn = (k.vx - t.vx) * nx + (k.vz - t.vz) * nz; if (vn < 0) { const j = -vn * 0.62; k.vx += nx * j; k.vz += nz * j; t.vx -= nx * j; t.vz -= nz * j; const w = Math.min(2.5, j * 0.12); k.w += w * Math.sign(k.w || 1); t.w -= w * Math.sign(k.w || 1); t.t = 0; }
    } }
  };
  let sira = 0; const E = 4.3, B = 1.82;
  // oyun: sürülen araç; trafik arkasında durur, değince savrulur, yakın geçilince (makas) haber verir
  const adim = (dt, kam, oyun) => {
    // aynı şeritte öndekine yaklaşan yavaşlar
    if (!(sira++ % 4)) { const S = new Map(); GIR.clear(); for (const a of A) { a.sik = false; const k = anahtar(a.h, a.k, a.y), g = gitti(a); if (g < (GIR.get(k) ?? 99)) GIR.set(k, g); if (!S.has(k)) S.set(k, []); S.get(k).push(a); } for (const l of S.values()) if (l.length > 1) { l.sort((p, q) => (p.s - q.s) * p.y); for (let i = 0; i + 1 < l.length; i++) if (Math.abs(l[i + 1].s - l[i].s) < 7.5 + l[i].v * 0.45) l[i].sik = true; } }
    carpis(); for (const q of TUR) q[1].count = 0;
    A.forEach((a, i) => {
      a.f = (a.f ?? 1) + ((a.dur || a.sik || a.onu || a.kz ? 0 : 1) - (a.f ?? 1)) * Math.min(1, dt * 3.5); a.s += a.v * a.f * dt * a.y;
      if (a.s > a.h.L || a.s < 0) gec(a, dt, kam);
      const { h, u } = a.h; let j = 1; while (j < u.length - 1 && u[j] < a.s) j++; const t = (a.s - u[j - 1]) / (u[j] - u[j - 1] || 1), p = h[j - 1], q = h[j];
      Z.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]).normalize().multiplyScalar(a.y); X.set(Z.z, 0, -Z.x).normalize(); Y.crossVectors(Z, X);
      const sw = (a.h.w - 1) / a.h.n, y = a.h.tek ? (a.k + 0.5) * sw - (a.h.w - 1) / 2 : (Math.floor(a.k / 2) + 0.5) * sw;   // sağdan akış
      P.set(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t + 0.06, p[2] + (q[2] - p[2]) * t).addScaledVector(X, -y); M.makeBasis(X, Y, Z).setPosition(P);
      if (a.kz) { const k = a.kz, f = Math.exp(-dt * 1.5); k.t += dt; k.x += k.vx * dt; k.z += k.vz * dt; k.r += k.w * dt; k.vx *= f; k.vz *= f; k.w *= f; P.x += k.x; P.z += k.z; M.makeRotationY(k.r).multiply(M2.makeBasis(X, Y, Z)).setPosition(P); if (k.t > 6 && P.distanceTo(kam) > 90) a.kz = null; }
      a.dur = false; if (oyun && Math.abs(oyun.D.p.y - P.y) < 3) {
        const O = oyun.D.p, ox = O.x - P.x, oz = O.z - P.z; if (ox * ox + oz * oz < 3600) {
          const on = ox * Z.x + oz * Z.z, s = ox * X.x + oz * X.z, yan = Math.abs(s), hs = a.kz ? 0 : a.v * a.f, sa = Math.sin(oyun.D.a), ca = Math.cos(oyun.D.a), ey = Math.abs(sa * X.x + ca * X.z), uz = E + ey * 0.2, en = B + ey * 1.4; if (on > 0 && on < 7 + a.v * 0.9 && yan < 2.2) a.dur = true;
          if (Math.abs(on) < uz && yan < en) { const n = uz - Math.abs(on) < en - yan ? [Z.x * Math.sign(on), Z.z * Math.sign(on)] : [X.x * Math.sign(s), X.z * Math.sign(s)], e = oyun.vur(n[0], n[1], Z.x * hs, Z.z * hs); a.son = 1; if (e > 3) { const k = (a.kz ??= { x: 0, z: 0, r: 0, vx: Z.x * hs, vz: Z.z * hs, w: 0, t: 0 }); a.f = 0; const  g = Math.min(15, e * 0.75); k.vx -= n[0] * g; k.vz -= n[1] * g; k.w += Math.max(-4, Math.min(4, (on * n[0] * X.x + on * n[1] * X.z) * g * 0.12 + (s > 0 ? 0.5 : -0.5))); k.t = 0; oyun.carpti?.(e, P); } }
          // yan yana geçiş anı
          if (a.on !== undefined && a.on * on < 0 && Math.abs(on) < 6 && !(a.son > 0) && !a.kz && yan < 3.9) { const bag = Math.abs(sa * oyun.D.v * Z.x + ca * oyun.D.v * Z.z - hs); if (bag > 9 && oyun.D.v > 16) oyun.makas?.(yan, bag, a.y > 0 === (sa * Z.x + ca * Z.z > 0)); } a.on = on;
        } else a.on = undefined; if (a.son > 0) a.son -= dt; }
      (a.P ??= new THREE.Vector3()).copy(P); a.yon = Math.atan2(Z.x, Z.z) + (a.kz?.r ?? 0);
      if (P.distanceToSquared(kam) < 28900 && a.yk.count < YAKIN) { a.yk.setMatrixAt(a.yk.count, M); a.yk.setColorAt(a.yk.count++, a.renk); a.m.setMatrixAt(a.no, SIFIR); } else a.m.setMatrixAt(a.no, M);
      // uzaktaki farlar bir pikselin altına inmesin
      const b = Math.max(1, Math.min(2.6, P.distanceTo(kam) / 420)); if (b > 1) { M.scale(buyuk.set(b, b, 1)); } a.f_.setMatrixAt(a.no, M);
    });
    for (const q of TUR.flat()) q.instanceMatrix.needsUpdate = true; for (const q of TUR) q[1].instanceColor.needsUpdate = true;
  };
  // yarış rakiplerinin önündeki araç: [ileri uzaklık, yan]
  const onunde = (x, y, z, dx, dz, uz) => { let en = null; for (const a of A) { if (!a.P) continue; const ox = a.P.x - x, oz = a.P.z - z, il = ox * dx + oz * dz; if (il < 1 || il > uz || Math.abs(a.P.y - y) > 3) continue; const ya = oz * dx - ox * dz; if (Math.abs(ya) < 2.6 && (!en || il < en[0])) en = [il, ya]; } return en; };
  // kalkış çizgisini açar: çevredeki araçlar başka yollara taşınır
  const bosalt = (x, z, r) => A.forEach((a, i) => { if (a.P && Math.hypot(a.P.x - x, a.P.z - z) < r) { const b = A[(i * 7 + 31) % A.length]; a.h = b.h; a.k %= b.h.n; a.s = (b.s + b.h.L * 0.5) % b.h.L; a.y = b.y; a.kz = null; a.on = undefined; } });
  return { G, adim, onunde, bosalt, A };
}
