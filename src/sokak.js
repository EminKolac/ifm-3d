import * as THREE from 'three';
import { ortak } from './cephe.js';
import { nokta } from './yol.js';

// Sokak eşyası. Yerleri OSM kaydıdır (src/yol.json): durak, ışık, pano, korkuluk, çit, bariyer, dükkân türü, sokak adı. Biçimleri temsilîdir.
const RENK = { ECZANE: '#b3202a', MARKET: '#1f6b3a', BAKKAL: '#1f6b3a', RESTORAN: '#7a2a1c', KAFE: '#4a3022', BÜFE: '#9a5a12', BANKA: '#1d3f6e', POSTANE: '#8a7412', OKUL: '#274a7a', ANAOKULU: '#a0551c' };
const EN = 256, BOY = 40;

class Levha {   // bütün yazılar tek dokuda
  constructor() { this.L = new Map(); this.p = []; this.n = []; this.uv = []; this.ix = []; this.w = []; }
  no(yazi, zemin) { const k = `${zemin}|${yazi}`; if (!this.L.has(k)) this.L.set(k, this.L.size); return this.L.get(k); }
  // o: orta, a: baktığı yön (sahne, z ekseninden x'e), w/h boyut
  ekle(yazi, zemin, o, a, w, h, cift = false) { for (const s of cift ? [1, -1] : [1]) { const b = this.p.length / 3, u = [Math.cos(a) * s, 0, -Math.sin(a) * s], f = [Math.sin(a) * s, 0, Math.cos(a) * s], no = this.no(yazi, zemin); for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { this.p.push(o[0] + u[0] * x * w / 2 + f[0] * 0.035, o[1] + y * h / 2, o[2] + u[2] * x * w / 2 + f[2] * 0.035); this.n.push(...f); this.uv.push((x + 1) / 2, (y + 1) / 2); this.w.push(no); } this.ix.push(b, b + 1, b + 2, b, b + 2, b + 3); } }
  bitir() {
    const S = 8, sat = Math.ceil(this.L.size / S), c = document.createElement('canvas'); c.width = S * EN; c.height = Math.max(1, sat * BOY); const t = c.getContext('2d'); t.textAlign = 'center'; t.textBaseline = 'middle';
    for (const [k, i] of this.L) { const j = k.indexOf('|'), x = (i % S) * EN, y = Math.floor(i / S) * BOY; t.fillStyle = k.slice(0, j); t.fillRect(x, y, EN, BOY); t.fillStyle = '#f6f5f0'; t.font = '600 23px "Instrument Sans", Arial, sans-serif'; t.fillText(k.slice(j + 1), x + EN / 2, y + BOY / 2 + 1, EN - 16); }
    this.w.forEach((i, k) => { this.uv[k * 2] = ((i % S) + 0.006 + this.uv[k * 2] * 0.988) / S; this.uv[k * 2 + 1] = 1 - (Math.floor(i / S) + 0.96 - this.uv[k * 2 + 1] * 0.92) / sat; });
    const g = new THREE.BufferGeometry(); for (const [a, v, s] of [['position', this.p, 3], ['normal', this.n, 3], ['uv', this.uv, 2]]) g.setAttribute(a, new THREE.Float32BufferAttribute(v, s)); g.setIndex(this.ix);
    const d = new THREE.CanvasTexture(c); d.colorSpace = THREE.SRGBColorSpace; d.anisotropy = 8; const m = new THREE.MeshStandardMaterial({ map: d, roughness: 0.5 });
    m.onBeforeCompile = (s) => { s.uniforms.uGece = ortak.uGece; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uGece;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * uGece * 1.1;'); }; return new THREE.Mesh(g, m);
  }
}

class Kati {    // renkli kutular tek geometride; isik > 0 olan yüzler gece parlar
  constructor() { this.p = []; this.n = []; this.c = []; this.i = []; }
  kutu(o, w, h, d, a, renk, isik = 0) {   // o: taban ortası
    const C = new THREE.Color(renk), c = Math.cos(a), s = Math.sin(a), Q = (x, y, z) => [o[0] + x * c + z * s, o[1] + y, o[2] - x * s + z * c], x = w / 2, z = d / 2;
    for (const [n, k] of [[[0, 0, 1], [[-x, 0, z], [x, 0, z], [x, h, z], [-x, h, z]]], [[0, 0, -1], [[x, 0, -z], [-x, 0, -z], [-x, h, -z], [x, h, -z]]], [[1, 0, 0], [[x, 0, z], [x, 0, -z], [x, h, -z], [x, h, z]]], [[-1, 0, 0], [[-x, 0, -z], [-x, 0, z], [-x, h, z], [-x, h, -z]]], [[0, 1, 0], [[-x, h, z], [x, h, z], [x, h, -z], [-x, h, -z]]], [[0, -1, 0], [[-x, 0, -z], [x, 0, -z], [x, 0, z], [-x, 0, z]]]]) { const N = [n[0] * c + n[2] * s, n[1], -n[0] * s + n[2] * c]; for (const j of [0, 1, 2, 0, 2, 3]) { this.p.push(...Q(...k[j])); this.n.push(...N); this.c.push(C.r, C.g, C.b); this.i.push(isik); } }
  }
  // iki nokta arasında eğimli kiriş
  kiris(a, b, h, d, renk) { const L = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, C = new THREE.Color(renk), u = [(b[2] - a[2]) / L * d / 2, -(b[0] - a[0]) / L * d / 2], K = [a, b].map((q) => [[q[0] + u[0], q[1], q[2] + u[1]], [q[0] + u[0], q[1] + h, q[2] + u[1]], [q[0] - u[0], q[1] + h, q[2] - u[1]], [q[0] - u[0], q[1], q[2] - u[1]]]);
    for (const [i, j, n] of [[0, 1, [u[0] * 2 / d, 0, u[1] * 2 / d]], [1, 2, [0, 1, 0]], [2, 3, [-u[0] * 2 / d, 0, -u[1] * 2 / d]]]) for (const q of [K[0][i], K[1][i], K[1][j], K[0][i], K[1][j], K[0][j]]) { this.p.push(...q); this.n.push(...n); this.c.push(C.r, C.g, C.b); this.i.push(0); } }
  bitir() { const g = new THREE.BufferGeometry(); for (const [a, v, s] of [['position', this.p, 3], ['normal', this.n, 3], ['color', this.c, 3], ['isi', this.i, 1]]) g.setAttribute(a, new THREE.Float32BufferAttribute(v, s));
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.15, side: THREE.DoubleSide }); m.onBeforeCompile = (s) => { s.uniforms.uGece = ortak.uGece; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float isi; varying float vI;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvI = isi;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vI; uniform float uGece;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * vI * (.25 + 2.5 * uGece);'); };
    const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; }
}

export function sokak(Y, ek, veri, kot) {
  const L = new Levha(), K = new Kati(), engel = [], lamba = [], DEMIR = '#5b6166', G = new THREE.Group(), T = Y.agi;
  const yer = (x, z) => { const q = T.yakin(x, z, (s) => s.tip <= 7 || s.tip >= 9); return q; };
  // yolun üstünde kalan eşyayı kenara iter: [x, y, z, yola bakış açısı, yol]
  const kenar = (x, z, pay) => { const q = yer(x, z), { a, b, w, L: l, no } = q.s, dx = (b[0] - a[0]) / l, dz = (b[2] - a[2]) / l, cx = a[0] + (b[0] - a[0]) * q.t, cz = a[2] + (b[2] - a[2]) * q.t, s = (x - cx) * -dz + (z - cz) * dx >= 0 ? 1 : -1, u = Math.max(q.d, w / 2 + pay), X = cx - dz * s * u, Z = cz + dx * s * u; return { x: X, z: Z, y: Math.max(kot(X, -Z), u < w / 2 + 3 ? q.y + 0.15 : -99), a: Math.atan2(dz * s, -dx * s), bos: !T.degen(X, Z, q.y, 0.3, no) }; };
  // duraklar
  for (const [x, y, ad] of ek.durak) { const q = kenar(x, -y, 1.5); if (!q.bos) continue; const c = Math.cos(q.a), s = Math.sin(q.a), P = (u, v, h = 0) => [q.x + u * c + v * s, q.y + h, q.z - u * s + v * c];
    for (const u of [-1.9, 1.9]) for (const v of [-0.55, 0.5]) K.kutu(P(u, v), 0.09, 2.45, 0.09, q.a, DEMIR); K.kutu(P(0, 0, 2.45), 4.2, 0.12, 1.55, q.a, '#3c4348'); K.kutu(P(0, -0.55, 0.35), 3.8, 1.75, 0.03, q.a, '#8fa9b0'); K.kutu(P(0, -0.25, 0.42), 2.6, 0.07, 0.36, q.a, '#8a6a4c'); K.kutu(P(0, 0.72, 2.2), 3.9, 0.36, 0.06, q.a, '#1c4f86'); K.kutu(P(1.75, 0, 0.3), 0.08, 1.8, 0.95, q.a, '#dfe6e6', 0.12);
    L.ekle(ad || 'DURAK', '#1c4f86', P(0, 0.755, 2.38), q.a, 3.6, 0.32); engel.push([q.x, q.z, 1.4]); }
  // trafik ışıkları: gidiş yönünün sağında; renkler sırayla değişir
  for (const [no, u] of ek.isik) { const r = Y.tum.find((h) => h.no === no); if (!r) continue; const n = nokta(r.h, Math.min(r.L, Math.max(0, u))), a = Math.atan2(-n.d[0], -n.d[2]), P = [n.p[0] - n.d[2] * (r.w / 2 + 0.7), n.p[1], n.p[2] + n.d[0] * (r.w / 2 + 0.7)]; if (T.degen(P[0], P[2], P[1], 0.2, no)) continue;
    K.kutu(P, 0.14, 3.9, 0.14, a, DEMIR); K.kutu([P[0], P[1] + 2.75, P[2]], 0.34, 1.0, 0.26, a, '#15181a'); lamba.push([P[0] + Math.sin(a) * 0.14, P[1], P[2] + Math.cos(a) * 0.14, a]); engel.push([P[0], P[2], 0.25]); }
  // reklam panoları: içerik kaydı yok, düz iki renkli yüzey
  for (const [x, y, tur] of ek.pano) { const q = kenar(x, -y, 1.6); if (!q.bos) continue; const [w, h, d] = tur ? [1.25, 1.8, 0.5] : [4, 3, 2.2]; for (const s of [-1, 1]) K.kutu([q.x + Math.cos(q.a) * s * w * 0.32, q.y - 0.5, q.z - Math.sin(q.a) * s * w * 0.32], 0.14, d + 0.6, 0.14, q.a, DEMIR); K.kutu([q.x, q.y + d, q.z], w, h, 0.22, q.a, '#2b3136'); const f = 0.115, F = [q.x + Math.sin(q.a) * f, q.z + Math.cos(q.a) * f]; K.kutu([F[0], q.y + d + 0.1, F[1]], w - 0.2, h * 0.42, 0.02, q.a, '#274d5a', 0.8); K.kutu([F[0], q.y + d + 0.1 + h * 0.42, F[1]], w - 0.2, h * 0.5, 0.02, q.a, '#c98d54', 0.8); engel.push([q.x, q.z, 0.8]); }
  // korkuluk, çit, duvar: çizgisi kayıttan; yüksekliği kayıtlı değilse olağan değer
  for (const [tur, h10, ...d] of ek.cit) { if (tur === 3 && !h10) continue; const Q = []; for (let i = 0; i + 3 < d.length; i += 2) { const a = [d[i] / 10, -d[i + 1] / 10], b = [d[i + 2] / 10, -d[i + 3] / 10], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 3)); for (let k = i ? 1 : 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, z = a[1] + (b[1] - a[1]) * k / n, r = T.bul(x, z, kot(x, -z) + 0.5, 0.6); Q.push([x, r ? r.y : kot(x, -z), z, r && r.d < r.s.w / 2 - 0.6]); } }
    for (let i = 1; i < Q.length; i++) { const a = Q[i - 1], b = Q[i]; if (a[3] || b[3]) continue; const yk = (q, h) => [q[0], q[1] + h, q[2]];
      if (tur === 0) { K.kiris(yk(a, 0.48), yk(b, 0.48), 0.31, 0.06, '#a9b0b3'); K.kutu(yk(a, -0.3), 0.1, 1.05, 0.1, 0, '#8b9296'); } else if (tur === 1) { for (const h of [0.25, 0.85, 1.45]) K.kiris(yk(a, h), yk(b, h), 0.05, 0.04, '#59656a'); K.kutu(yk(a, -0.3), 0.07, 1.95, 0.07, 0, '#59656a'); } else K.kiris(yk(a, -0.6), yk(b, -0.6), (h10 / 10 || 1.8) + 0.6, 0.3, '#a39b8d'); engel.push([(a[0] + b[0]) / 2, (a[2] + b[2]) / 2, 0.8], [a[0], a[2], 0.5]); } }
  // bariyerli girişler: kol açık durur ki yol kesilmesin
  for (const [x, y, no] of ek.kapi) { const r = Y.tum.find((h) => h.no === no); if (!r) continue; const q = kenar(x, -y, 0.5); K.kutu([q.x, q.y - 0.2, q.z], 0.4, 1.25, 0.4, q.a, '#c9772c'); for (let i = 0; i < 6; i++) K.kutu([q.x, q.y + 1 + i * 0.5, q.z], 0.09, 0.5, 0.05, q.a, i % 2 ? '#f2f2ee' : '#c02a24'); engel.push([q.x, q.z, 0.35]); }
  // dükkân türleri: adları değil, yalnız ne oldukları
  for (const [x, y, aci, , tur] of ek.tabela) { const a = Math.PI / 2 + aci * Math.PI / 180, z = RENK[tur] ?? '#37424a', h = kot(x, y) + 3.15, X = x + Math.sin(a) * 0.09, Z = -y + Math.cos(a) * 0.09; K.kutu([X, h - 0.36, Z], 3.5, 0.72, 0.16, a, z, 0.35); L.ekle(tur, z, [X + Math.sin(a) * 0.055, h, Z + Math.cos(a) * 0.055], a, 3.3, 0.52); K.kutu([X + Math.sin(a) * 0.03, h - 3.05, Z + Math.cos(a) * 0.03], 3.3, 2.5, 0.06, a, '#39464d', 0.5); K.kutu([X + Math.sin(a) * 0.55, h - 0.5, Z + Math.cos(a) * 0.55], 3.5, 0.06, 1.1, a, z); }
  // sokak adı levhaları: adı kayıtlı iki yolun kavşağında, yola taşmayan ilk köşede
  const dugum = new Map(); for (const r of Y.tum) if (ek.ad[r.no] >= 0 && r.tip >= 2) for (const e of [0, 1]) { const q = e ? r.h.at(-1) : r.h[0], g = r.h.at(e ? -2 : 1), k = `${Math.round(q[0])},${Math.round(q[2])}`; if (!dugum.has(k)) dugum.set(k, { q, L: new Map() }); dugum.get(k).L.set(ek.adlar[ek.ad[r.no]], Math.atan2(g[0] - q[0], g[2] - q[2])); }
  let levha = 0; for (const { q, L: ad } of dugum.values()) { if (ad.size < 2) continue; let P = null; for (const u of [5, 6.5, 8, 10, 12]) { for (let i = 0; i < 12 && !P; i++) { const x = q[0] + Math.cos(i * 0.524 + 0.4) * u, z = q[2] + Math.sin(i * 0.524 + 0.4) * u; if (!T.degen(x, z, q[1], 0.45, -1)) P = [x, Math.max(kot(x, -z), T.bul(x, z, q[1], 2.6) ? q[1] + 0.1 : -99), z]; } if (P) break; } if (!P) continue;
    K.kutu([P[0], P[1] - 0.3, P[2]], 0.07, 3.2, 0.07, 0, '#7d8488'); engel.push([P[0], P[2], 0.2]); let j = 0; for (const [a, ac] of ad) { if (j > 2) break; const y = P[1] + 2.72 - j * 0.32; K.kutu([P[0], y - 0.14, P[2]], 1.56, 0.28, 0.05, ac + Math.PI / 2, '#173f77'); L.ekle(a, '#173f77', [P[0], y, P[2]], ac + Math.PI / 2, 1.5, 0.24, true); j++; levha++; } }
  const isikM = new THREE.InstancedMesh(new THREE.CircleGeometry(0.11, 14), new THREE.MeshBasicMaterial({ color: '#ffffff' }), lamba.length * 3), M = new THREE.Matrix4(), c = new THREE.Color(); lamba.forEach(([x, y, z, a], i) => { for (let k = 0; k < 3; k++) isikM.setMatrixAt(i * 3 + k, M.makeRotationY(a).setPosition(x, y + 3.55 - k * 0.3, z)); });
  let on = -1; const adim = (z) => { const f = Math.floor(z / 1000 % 24); if (f === on) return; on = f; lamba.forEach((_, i) => { const t = (f + (i % 2) * 12) % 24, d = t < 10 ? 2 : t < 12 ? 1 : 0; for (let k = 0; k < 3; k++) isikM.setColorAt(i * 3 + k, c.set(['#ff2a1a', '#ffb01a', '#22e070'][k]).multiplyScalar(k === d ? 2.4 : 0.05)); }); if (isikM.instanceColor) isikM.instanceColor.needsUpdate = true; }; if (lamba.length) adim(0);
  const kb = K.bitir(); G.add(kb, L.bitir(), isikM); G.userData = { ucgen: K.p.length / 9, levha, yazi: L.L.size }; return { G, adim, engel };
}
