import { ccw, orta } from './geo.js';
import V from './binalar.json' with { type: 'json' };
import * as THREE from 'three';
import { ortak } from './cephe.js';

// 1-5 km arasındaki gerçek binalar, her biri tek kutu. İlk görüntüden sonra yüklenir
export async function uzakSehir(mal) {
  const c = await fetch(import.meta.env.BASE_URL + 'uzak.bin'); if (!c.ok) return new THREE.Group(); const D = new Int16Array(await c.arrayBuffer()), N = D[0], R = D[1], n0 = 2 + N * N, n = (D.length - n0) / 7, al = (k, i) => D[n0 + k * n + i], G = new THREE.Group(), ad = 2 * R / (N - 1);
  const p = [], ix = [], ic = (x, y) => x > -1190 && x < 1215 && y > -990 && y < 1115; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = -R + i * ad, y = -R + j * ad; p.push(x, D[2 + j * N + i] / 10 - (ic(x, y) ? 40 : 1), -y); if (i && j) { const k = j * N + i; ix.push(k - N - 1, k - N, k - 1, k - N, k, k - 1); } }
  const zg = new THREE.BufferGeometry(); zg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); zg.setIndex(ix); zg.computeVertexNormals(); G.add(new THREE.Mesh(zg, new THREE.MeshStandardMaterial({ color: '#7c7f6c', roughness: 1 })));
  const P = new Float32Array(n * 90), NN = new Float32Array(n * 90), F = new Float32Array(n * 90), S = new Float32Array(n * 90), C = new Float32Array(n * 90), t = new THREE.Color(); let o = 0;
  const DV = ['#d3c9b8', '#c6b7a2', '#d2cfc8', '#bfa58f', '#b4b8b9'], CT = ['#a05a44', '#8f8a82', '#9a6a55', '#a29a8c']; const yaz = (a, b, f, s, k) => { P.set(a, o); NN.set(b, o); F.set(f, o); S.set(s, o); C.set([k.r, k.g, k.b], o); o += 3; };
  for (let i = 0; i < n; i++) {
    const x = al(0, i), y = al(1, i), w = al(2, i) / 2, d = al(3, i) / 2, a = al(4, i) / 100, b = al(5, i) / 10, h = al(6, i) / 10, u = Math.cos(a), v = Math.sin(a), q = [[-w, -d], [w, -d], [w, d], [-w, d]].map(([e, f]) => [x + e * u - f * v, -(y + e * v + f * u)]), s = [h > 45 ? 8 : 7, i % 97, 0]; t.set(DV[i % 5]);
    for (let k = 0; k < 4; k++) { const A = q[k], B = q[(k + 1) % 4], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, nn = [-(B[1] - A[1]) / l, 0, (B[0] - A[0]) / l], T = b + h; for (const [r, g, e] of [[A, b, 0], [B, b, l], [B, T, l], [A, b, 0], [B, T, l], [A, T, 0]]) yaz([r[0], g, r[1]], nn, [e, g - b, l], s, t); }
    t.set(h < 22 ? CT[i % 4] : '#8b8780'); for (const k of [0, 1, 2, 0, 2, 3]) yaz([q[k][0], b + h, q[k][1]], [0, 1, 0], [0, 0, 0], [0, 1, 0], t);
  }
  const g = new THREE.BufferGeometry(); for (const [k, v] of [['position', P], ['normal', NN], ['aF', F], ['aS', S], ['color', C]]) g.setAttribute(k, new THREE.BufferAttribute(v, 3)); G.add(new THREE.Mesh(g, mal)); return G;
}

// Aydınlatma direkleri: yol gölgelendiricisindeki ışık havuzlarıyla aynı aralıkta (34 m)
// 39 direğin yeri OSM'de kayıtlı; kalanı temsilî aralıkla dizilir. Başka yolun üstüne düşen direk konmaz
export function direkler(hat, agi, kot, kayit) {
  const Y = []; for (const h of hat) { if (h.tip > 4 && h.tip < 9) continue; let u = 0, s = 17; for (let i = 1; i < h.h.length; i++) { const a = h.h[i - 1], b = h.h[i], l = Math.hypot(b[0] - a[0], b[2] - a[2]); while (s <= u + l) { const t = (s - u) / l, nx = -(b[2] - a[2]) / l, nz = (b[0] - a[0]) / l, k = h.w / 2 + 0.8, X = a[0] + (b[0] - a[0]) * t + nx * k, Z = a[2] + (b[2] - a[2]) * t + nz * k; if (!agi.degen(X, Z, a[1], 0.5, h.no) && !kayit.some((q) => Math.hypot(q[0] - X, -q[1] - Z) < 20)) Y.push([a[0] + (b[0] - a[0]) * t + nx * k, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t + nz * k, Math.atan2(nz, -nx)]); s += 34; } u += l; } }
  for (const [x, y] of kayit) { const q = agi.yakin(x, -y), s = q.s, cx = s.a[0] + (s.b[0] - s.a[0]) * q.t, cz = s.a[2] + (s.b[2] - s.a[2]) * q.t, l = q.d || 1, k = Math.max(q.d, s.w / 2 + 0.8), X = cx + (x - cx) / l * k, Z = cz + (-y - cz) / l * k; Y.push([X, Math.max(kot(X, -Z), q.d < 14 ? q.y - 0.3 : -99), Z, Math.atan2(-(cz - Z), cx - X)]); }
  const kutu = (w, h, d, x, y) => new THREE.BoxGeometry(w, h, d).translate(x, y, 0), dm = new THREE.MeshStandardMaterial({ color: '#6d7378', roughness: 0.6, metalness: 0.4 }), lm = new THREE.MeshBasicMaterial({ color: '#ffb765' });
  lm.onBeforeCompile = (s) => { s.uniforms.uGece = ortak.uGece; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uGece;').replace('#include <color_fragment>', 'diffuseColor.rgb = mix(vec3(.5), diffuseColor.rgb * 7., uGece);'); };
  const G = new THREE.Group(), M = new THREE.Matrix4(); for (const [g, m] of [[kutu(0.16, 9, 0.16, 0, 4.5), dm], [kutu(2.2, 0.12, 0.12, 1.1, 9), dm], [kutu(0.9, 0.12, 0.34, 2.2, 8.9), lm]]) { const i = new THREE.InstancedMesh(g, m, Y.length); Y.forEach(([x, y, z, a], k) => i.setMatrixAt(k, M.makeRotationY(a).setPosition(x, y, z))); G.add(i); }
  G.userData.yer = Y; return G;
}

// Bina adları düz yazıyla; banka logoları kullanılmaz
// Yüz ortası ve yönü bina tabanından hesaplanır; k: tabanın merkeze göre ölçeği
const yuz = (ham, i, dis, k = 1) => { const c = orta(ham), p = ccw(ham.map((q) => [c[0] + (q[0] - c[0]) * k, c[1] + (q[1] - c[1]) * k])), a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / l, (a[0] - b[0]) / l]; return [(a[0] + b[0]) / 2 + n[0] * dis, (a[1] + b[1]) / 2 + n[1] * dis, Math.atan2(n[0], -n[1])]; };
const T = [...[0, 1, 2, 3].map((i) => ['HALKBANK', ...yuz(V.bina.halk1.taban, i, 1.8), V.bina.halk1.h - 3, 22, '#1d3f7a']), ...[0, 1, 2, 3].map((i) => ['VakıfBank', ...yuz(V.kaide.vakif1.p, i, 0.7, 0.95 / 1.12), 16, 19, '#f4f4f0']).filter((t) => Math.sin(t[3]) < 0 && Math.cos(t[3]) > 0)];   // yola bakan yüz
{ const r = -45 * Math.PI / 180; T.push(['Ziraat Bankası', -269 + Math.sin(r) * 18.9, 80 - Math.cos(r) * 18.9, r, 24.5, 10.5, '#f3e3b8']); }
// Halkbank yan binasının ön yüzünde asılı bayrak (Commons, Istanbul Finance Center skyscraper area). Oranlar bayrak kanunundaki ölçülerden; boyu fotoğraftan tahmin
export function bayrak() {
  const E = 9.6, G = 512, c = document.createElement('canvas'); c.width = G; c.height = G * 1.5 * 1.36; const t = c.getContext('2d'); t.fillStyle = '#e30a17'; t.fillRect(0, 0, c.width, c.height);
  // dikey asılış: ay yukarıda, ağzı aşağıya; yıldız altında
  const m = G / 2, daire = (y, r, f) => { t.fillStyle = f; t.beginPath(); t.arc(m, y, r, 0, 7); t.fill(); }, y0 = G * 0.5; daire(y0, G / 4, '#fff'); daire(y0 + G * 0.0625, G * 0.2, '#e30a17');
  const ys = y0 + G * (0.0625 - 0.2 + 1 / 3 + 0.125); t.fillStyle = '#fff'; t.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = G * 0.125 * (i % 2 ? 0.382 : 1); t.lineTo(m + Math.cos(a) * r, ys + Math.sin(a) * r); } t.fill();
  const d = new THREE.CanvasTexture(c); d.colorSpace = THREE.SRGBColorSpace; d.anisotropy = 8; const p = V.kaide.halk1.p, a = p[3], b = p[4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [u[1], -u[0]], yon = n[0] * -1 + n[1] * -1 > 0 ? 1 : -1, boy = E * 2.04;
  // üstten askılı kumaş: aşağı indikçe büyüyen dikey kıvrımlar
  const g = new THREE.PlaneGeometry(E, boy, 40, 24), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), k = 0.5 - P.getY(i) / boy; P.setZ(i, (Math.sin(x * 2.1 + k * 1.4) * 0.22 + Math.sin(x * 0.9 - k * 3) * 0.2) * (0.25 + k)); } g.computeVertexNormals();
  const q = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: d, roughness: 0.9, side: THREE.DoubleSide })); q.position.set(a[0] + u[0] * 14 + n[0] * yon * 1.6, 8 + boy / 2, -(a[1] + u[1] * 14 + n[1] * yon * 1.6)); q.rotation.y = Math.atan2(n[0] * yon, -n[1] * yon); q.castShadow = q.receiveShadow = true; const cubuk = new THREE.Mesh(new THREE.BoxGeometry(E + 0.8, 0.22, 0.22), new THREE.MeshStandardMaterial({ color: '#b9b4a8', roughness: 0.6 })); cubuk.position.y = boy / 2 + 0.1; q.add(cubuk); return q;
}
export function tabelalar(ek = []) {
  const G = new THREE.Group(); for (const [yazi, x, y, r, h, en, renk] of [...T, ...ek]) { const c = document.createElement('canvas'); c.width = 1024; c.height = 192; const t = c.getContext('2d'); t.font = '700 150px "Instrument Sans Variable", Arial'; t.textAlign = 'center'; t.textBaseline = 'middle'; t.fillStyle = renk; t.fillText(yazi, 512, 100, 1000);
    const d = new THREE.CanvasTexture(c); d.colorSpace = THREE.SRGBColorSpace; d.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(en, en * 0.1875), new THREE.MeshStandardMaterial({ map: d, transparent: true, alphaTest: 0.05, roughness: 0.6, emissive: '#fff', emissiveMap: d, emissiveIntensity: 0.25, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.position.set(x, h, -y); m.rotation.y = r; G.add(m); } return G;
}
