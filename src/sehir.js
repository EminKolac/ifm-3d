import * as THREE from 'three';
import { Yapi, cift, ccw, icinde, orta, otele } from './geo.js';
import { ortak } from './cephe.js';

export function zeminKur(dem, ek) {
  const { adim, x, y, nx, ny } = dem, H = dem.h.map((v) => v / 10);
  // Izgaranın üçgenleriyle birebir aynı ara değer: yollar zemine tam oturur
  const kot0 = (px, py) => {
    const a = Math.min(nx - 1.001, Math.max(0, (px - x) / adim)), b = Math.min(ny - 1.001, Math.max(0, (py - y) / adim)), i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, k = j * nx + i;
    return u + v <= 1 ? H[k] + (H[k + 1] - H[k]) * u + (H[k + nx] - H[k]) * v : H[k + nx + 1] + (H[k + nx] - H[k + nx + 1]) * (1 - u) + (H[k + 1] - H[k + nx + 1]) * (1 - v);
  }, kot = (px, py) => kot0(px, py) + (ek ? ek.h(px, py) : 0);
  const p = [], uv = [], ix = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { p.push(x + i * adim, H[j * nx + i], -(y + j * adim)); uv.push(i / (nx - 1), j / (ny - 1)); }
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const k = j * nx + i; ix.push(k, k + 1, k + nx, k + 1, k + nx + 1, k + nx); }
  // ufka uzanan etek
  const n0 = p.length / 3, cev = [];
  for (let i = 0; i < nx; i++) cev.push(i); for (let j = 1; j < ny; j++) cev.push(j * nx + nx - 1); for (let i = nx - 2; i >= 0; i--) cev.push((ny - 1) * nx + i); for (let j = ny - 2; j > 0; j--) cev.push(j * nx);
  for (const k of cev) { p.push(p[k * 3] * 1.03, p[k * 3 + 1] - 45, p[k * 3 + 2] * 1.03); uv.push(0.001, 0.001); }
  cev.forEach((k, i) => { const j = (i + 1) % cev.length; ix.push(k, n0 + i, cev[j], cev[j], n0 + i, n0 + j); });
  // arazi verisinin kaçırdığı küçük sırt: aynı doku, daha sık ızgara; yüksekliği 0 olan yerde yüzey çizilmez
  if (ek) { const [x0, y0, x1, y1] = ek.kutu, a = 1.5, w = Math.ceil((x1 - x0) / a), h = Math.ceil((y1 - y0) / a), n = p.length / 3;
    for (let j = 0; j <= h; j++) for (let i = 0; i <= w; i++) { const q = x0 + i * a, r = y0 + j * a, t = ek.h(q, r); p.push(q, kot0(q, r) + t - (t > 0 ? 0 : 0.4), -r); uv.push((q - x) / adim / (nx - 1), (r - y) / adim / (ny - 1)); }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = n + j * (w + 1) + i; if ([0, 1, w + 1, w + 2].some((d) => ek.h(p[(k + d) * 3], -p[(k + d) * 3 + 2]) > 0)) ix.push(k, k + 1, k + w + 1, k + 1, k + w + 2, k + w + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
  return { kot, g };
}

export function zemin(veri, g, boy) {
  const { adim, x, y, nx, ny } = veri.dem, W = (nx - 1) * adim, D = (ny - 1) * adim, c = document.createElement('canvas'); c.width = boy; c.height = Math.round(boy * D / W);
  const t = c.getContext('2d'), s = boy / W, S = (q) => [(q[0] - x) * s, c.height - (q[1] - y) * s];
  t.fillStyle = '#85816e'; t.fillRect(0, 0, c.width, c.height);
  const yol = (p) => { t.beginPath(); p.forEach((q, i) => t[i ? 'lineTo' : 'moveTo'](...S(q))); t.closePath(); };
  { // ESA WorldCover: 10 m hücre; 0 yapılı alan, 1 ağaç, 2 ot ve çalı, 3 çıplak toprak
    const o = veri.ortu, k = document.createElement('canvas'); k.width = o.nx; k.height = o.ny; const q = k.getContext('2d'), R = ['#89846f', '#4f5f38', '#6d7647', '#8f8468'];
    for (let j = 0; j < o.ny; j++) for (let i = 0; i < o.nx; i++) { q.fillStyle = R[+o.v[j * o.nx + i]]; q.fillRect(i, o.ny - 1 - j, 1, 1); }
    t.imageSmoothingEnabled = true; const [a, b] = S([o.x, o.y + o.ny * o.adim]); t.drawImage(k, a, b, o.nx * o.adim * s, o.ny * o.adim * s); }
  for (const [k, ...d] of veri.orman ?? []) { t.fillStyle = { o: '#3f4d2c', f: '#5d6b3c', c: '#6b6a44' }[k]; yol(cift(d)); t.fill(); }
  t.fillStyle = t.strokeStyle = '#a79d8a'; t.lineWidth = s * 15; t.lineJoin = 'round'; yol(cift(veri.guverte)); t.stroke();   // kampüsün çevresindeki kaldırım
  t.fillStyle = '#52663a'; t.strokeStyle = '#5a6b40'; t.lineWidth = s * 3; for (const d of veri.yesil) { yol(cift(d)); t.fill(); t.stroke(); }
  t.fillStyle = '#5f6b42'; for (const b of veri.sehir) { yol(otele(ccw(cift(b.slice(2))), 6)); t.fill(); }
  t.fillStyle = '#9b9382'; for (const b of veri.sehir) { yol(otele(ccw(cift(b.slice(2))), 2.2)); t.fill(); }
  const doku = new THREE.CanvasTexture(c); doku.colorSpace = THREE.SRGBColorSpace; doku.anisotropy = 8;
  const m = new THREE.MeshStandardMaterial({ map: doku, roughness: 1 }); m.onBeforeCompile = (s) => { gurultu(s, 0.34, `float a1 = gn(vW.xz * .017 + 5.), a2 = gn(vW.xz * .11 + 7.), a3 = gn(vW.xz * .6 + 3.), a4 = gn(vW.xz * 2.1 + 13.), yes = smoothstep(-.012, .03, diffuseColor.g - diffuseColor.r), ykn = 1. - smoothstep(.02, .3, w);
      // geniş ve yumuşak geçişler; ince doku yalnız yakında. Kuru alan zeytuni kalır, leke yapmaz
      vec3 ot = mix(vec3(.066, .108, .034), vec3(.1, .13, .046), a1 * .6 + a2 * .4), kuru = mix(vec3(.17, .165, .088), vec3(.235, .212, .135), a1 * .5 + a2 * .5);
      float yapi = smoothstep(.3, .36, diffuseColor.r); vec3 taban = mix(kuru, ot, clamp(yes * .92 + (1. - yes) * smoothstep(.35, .8, a2 * .3 + a1 * .7) * .45, 0., 1.)); diffuseColor.rgb = mix(taban, diffuseColor.rgb, yapi);
      diffuseColor.rgb *= mix(1., .82 + .36 * mix(a3, a4, .5), .35 + .65 * ykn) * (1. + ykn * .45 * (gn(vW.xz * 11.) - .5));`);
    // 10 m'lik örtü hücrelerinin sınırı gürültüyle bükülür
    s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `vec2 bk = (vec2(gn(vW.xz * .06), gn(vW.zx * .06 + 31.)) - .5) * 15. + (vec2(gn(vW.xz * .3), gn(vW.zx * .3 + 9.)) - .5) * 6.; diffuseColor *= texture2D(map, vMapUv + bk * vec2(${(1 / W).toFixed(7)}, ${(1 / D).toFixed(7)}));`); };
  const z = new THREE.Mesh(g, m); z.receiveShadow = true; return z;
}
// Yakından bakınca düz renk kalmasın diye dünya konumuna bağlı ince doku
export function gurultu(s, k, ek = '') {
  s.uniforms.uFar = ortak.uFar; s.uniforms.uFarY = ortak.uFarY;
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix * vec4(position, 1.)).xyz;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; uniform vec4 uFar; uniform float uFarY;
    float gh(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    float gn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(gh(i), gh(i + vec2(1, 0)), f.x), mix(gh(i + vec2(0, 1)), gh(i + vec2(1, 1)), f.x), f.y); }`)
    .replace('#include <map_fragment>', `#include <map_fragment>\n{ float w = fwidth(vW.x) + fwidth(vW.z); float n = .25 + .45 * mix(gn(vW.xz * .7), .5, smoothstep(.4, 1.5, w)) + .3 * mix(gn(vW.xz * 6.), .5, smoothstep(.05, .2, w)); diffuseColor.rgb *= 1. + (n - .5) * ${k.toFixed(2)} * 2.; ${ek} }`)
    // sürülen aracın farı: iki huzme, yola ve çevresindeki zemine düşer
    .replace('#include <aomap_fragment>', `#include <aomap_fragment>
    if (uFar.w > .01) { vec2 fd = vW.xz - uFar.xy, fy = vec2(sin(uFar.z), cos(uFar.z)); float il = dot(fd, fy) - 2.2, ya = fd.x * fy.y - fd.y * fy.x; if (il > 0. && il < 75.) { float en = .55 + il * .17, hz = exp(-pow(abs(ya - .62) / en, 2.)) + exp(-pow(abs(ya + .62) / en, 2.)); reflectedLight.directDiffuse += diffuseColor.rgb * vec3(1., .9, .72) * uFar.w * hz * smoothstep(.0, 3.5, il) * (1. - smoothstep(38., 75., il)) * 5. / (1. + il * .16) * (1. - smoothstep(2., 5., abs(vW.y - uFarY - il * 0.))); } }`);
}

// Çim: toprağın üstünde ince dokulu yüzey
export function cimYuzey(liste) {
  const g = new THREE.ShapeGeometry(liste.map((p) => new THREE.Shape(ccw(p).map((q) => new THREE.Vector2(...q))))); g.rotateX(-Math.PI / 2); const m = new THREE.MeshStandardMaterial({ color: '#56693a', roughness: 1 }); m.onBeforeCompile = (s) => gurultu(s, 0.45);
  const a = new THREE.Mesh(g, m); a.position.y = 0.3; a.receiveShadow = true; return a;
}
export function guverteYuzey(veri, p, koyu = false, delik = [], h = 0.02, renk = '#b8a688', dama = false) {
  const s = new THREE.Shape(ccw(p).map((q) => new THREE.Vector2(...q))); s.holes = delik.map((d) => new THREE.Path([...ccw(d)].reverse().map((q) => new THREE.Vector2(...q)))); const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2);
  const m = new THREE.MeshStandardMaterial({ color: koyu ? '#5f5d59' : renk, roughness: 0.78 }); m.customProgramCacheKey = () => (dama ? 'guverte-dama' : 'guverte');
  m.onBeforeCompile = (s) => { s.uniforms.uGece = ortak.uGece; gurultu(s, 0.12, `
    vec2 d = mat2(.7071, .7071, -.7071, .7071) * vW.xz; vec2 fw = fwidth(d), t = fract(d / vec2(1.2, .6)), e = fw / vec2(1.2, .6);
    vec2 r = smoothstep(vec2(0.), e + .02, t) * smoothstep(vec2(0.), e + .02, 1. - t); float k = 1. - smoothstep(.1, .5, max(fw.x, fw.y));
    diffuseColor.rgb *= mix(1., mix(.8, 1., r.x * r.y) * (.94 + .12 * gh(floor(d / vec2(1.2, .6)))), k);
    diffuseColor.rgb *= .9 + .2 * gh(floor(d / vec2(8.4, 6.)) + 3.);
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.72, .66, .62), step(.86, fract(d.y / 17. + .04)) * ${dama ? '0.' : '.55'});${dama ? 'vec2 dk = vW.xz / vec2(1.2, .6); dk.x += .5 * mod(floor(dk.y), 2.); float dt = gh(floor(dk)); diffuseColor.rgb = mix(vec3(.2, .195, .19), dt < .42 ? vec3(.105, .1, .105) : dt < .68 ? vec3(.2, .19, .185) : vec3(.56, .53, .48), 1. - smoothstep(.35, 1.2, max(fwidth(dk.x), fwidth(dk.y))));' : ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uGece;').replace('#include <emissivemap_fragment>', `{ vec2 d = mat2(.7071, .7071, -.7071, .7071) * vW.xz; vec2 q = (fract(d / 21.) - .5) * 21.; totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .68, .36) * uGece * (.12 + .75 * exp(-dot(q, q) / 38.)); }`); };
  const a = new THREE.Mesh(g, m); a.position.y = koyu ? 0.06 : h; a.receiveShadow = true; return a;
}

const DUVAR = ['#d8cdb8', '#c9b9a0', '#d9d4ca', '#c4a68c', '#b9bdbd', '#cfc3b4', '#b98f78', '#d6c9a6'];
export function sehirYapilari(veri, kot) {
  const y = new Yapi(); let i = 0;
  for (const b of veri.sehir) {
    i++; const h = b[0] / 10, p = ccw(cift(b.slice(2))); if (p.length < 3) continue; const m = orta(p); let t = 1e9, u = -1e9; for (const q of p) { const k = kot(...q); t = Math.min(t, k); u = Math.max(u, k); }
    const r = DUVAR[(i * 7) % DUVAR.length], A = Math.abs(p.reduce((a, q, j) => { const w = p[(j + 1) % p.length]; return a + q[0] * w[1] - w[0] * q[1]; }, 0)) / 2, okul = icinde(p, -30, 320), ofis = !okul && (A > 1500 || (h > 40 && i % 3 === 0));
    const ust = u + h, kiremit = h < 20 && A < 420;
    y.duvar(p, t - 2, p, ust, { tur: h < 5 ? 0 : ofis ? 8 : 7, renk: okul ? '#c9c3b5' : ofis ? '#a9adb0' : r, tohum: i % 97, taban: u });
    if (kiremit && p.length === 4) { const c = otele(p, 0.5); y.duvar(c, ust, c.map((q) => [m[0] + (q[0] - m[0]) * 0.12, m[1] + (q[1] - m[1]) * 0.12]), ust + Math.min(3, Math.sqrt(A) * 0.16), { renk: ['#a4553d', '#96513c', '#b0644a'][i % 3] }); }
    else { y.kapak(p, ust, h < 20 && A < 700 ? ['#a4553d', '#96513c', '#b0644a'][i % 3] : okul ? '#77736a' : ['#8f8a82', '#a29a8c', '#7d7c7a'][i % 3]); if (h > 24) y.kutu(m[0], m[1], 6, 5, ust, ust + 3.2, '#8d8880', (i * 31) % 90); if (A > 1500) (okul ? kademeliCati : genisCati)(y, p, ust, i); }
  }
  return y.bitir();
}

// Büyük çatılar: parapet, ışıklık şeritleri ve havalandırma (düzen temsilî)
function genisCati(y, p, h, i) {
  y.korkuluk(p, h, h + 0.9, 0.5, '#b7b1a6'); let k = 0, L = 0, ac = 0; p.forEach((a, j) => { const b = p[(j + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > L) { L = l; ac = Math.atan2(b[1] - a[1], b[0] - a[0]); } });
  const m = orta(p), c = Math.cos(ac), s = Math.sin(ac), d = ac * 180 / Math.PI, ic = (u, v, w, q) => [[-w, -q], [w, -q], [w, q], [-w, q]].every(([e, f]) => icinde(p, m[0] + (u + e) * c - (v + f) * s, m[1] + (u + e) * s + (v + f) * c));
  for (let u = -90; u <= 90; u += 12) for (let v = -90; v <= 90; v += 9) { if (!ic(u, v, 6, 3.5)) continue; const q = [m[0] + u * c - v * s, m[1] + u * s + v * c], t = (++k * 7 + i) % 11;
    if (Math.abs(Math.round(v / 9)) % 3 === 1) { y.kutu(...q, 9.5, 2.2, h, h + 0.7, '#c3cdce', d); y.kutu(...q, 9, 1.7, h + 0.7, h + 0.78, '#7f979d', d); } else if (t < 4) { y.kutu(...q, 3.4, 2.4, h, h + 1.7, '#a7a8a5', d); y.kutu(...q, 2.4, 1.5, h + 1.7, h + 1.85, '#63676a', d); } else if (t < 6) y.kutu(...q, 7, 0.8, h + 0.3, h + 0.9, '#b9bab6', d); }
}
// TCMB'nin kuzeydoğusundaki okul yapısı: bölmeler, avlular ve duvar çizgileri 9 Haz 2025 uydu karesinden; kot farkları ölçülmedi.
// Kare ile OSM çizimi arasındaki kayma [6,3, 1] m eklenerek giderildi.
function kademeliCati(y, p, h) {
  const K = (q) => ccw(q.map(([a, b]) => [a + 6.3, b + 1])), cizgi = (a, b, w, t, r) => { const [c, d] = [[a[0] + 6.3, a[1] + 1], [b[0] + 6.3, b[1] + 1]]; y.kutu((c[0] + d[0]) / 2, (c[1] + d[1]) / 2, Math.hypot(d[0] - c[0], d[1] - c[1]), w, h, h + t, r, Math.atan2(d[1] - c[1], d[0] - c[0]) * 180 / Math.PI); };
  y.korkuluk(p, h, h + 0.9, 0.6, '#a8a498');
  for (const q of [[[-32, 352], [-7, 341], [-21, 313], [-47, 323]], [[-54.5, 309], [-29.5, 298.6], [-37, 281], [-61, 291]]]) { y.kapak(K(q), h + 0.2, '#5f5d55'); y.korkuluk(K(q), h, h + 0.7, 0.4, '#8f8b80'); }
  for (const q of [[[-31, 357.7], [2.5, 343.7], [-12, 307.6], [-21, 313], [-7, 341], [-32, 352]], [[-48.6, 318], [-27.2, 308.7], [-29.5, 299], [-51, 310]]]) { y.kapak(K(q), h + 0.25, '#aaa599'); y.korkuluk(K(q), h, h + 1.1, 0.4, '#b9b4a8'); }
  for (const [a, b, w] of [[[-30, 369.5], [-65.5, 281], 2.4], [[-51, 350], [-79, 286], 1.4], [[20, 348], [-17, 260], 2.2]]) cizgi(a, b, w, 1.2, '#b1ac9f');
  for (const [a, b] of [[[-29, 297.8], [-20, 292]], [[-32.6, 291], [-22.4, 284.6]], [[-36, 284], [-25.8, 277]]]) cizgi(a, b, 2.6, 0.5, '#3f4244');
  for (let i = 0; i < 6; i++) cizgi([-11 - i * 1.4, 333 - i * 3], [-4.7 - i * 1.4, 330.5 - i * 3], 0.5, 1, '#8d897e');
}
// Ağaç: gövde ve küresel dağılmış yaprak kartları. Yaprak normali taç merkezinden dışa bakar
export function agaclar(yerler, golge, yaprak = 34) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const t = c.getContext('2d'); let r = 5; const R = () => ((r = (r * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 95; i++) { const a = R() * 7, d = Math.sqrt(R()) * 50; t.save(); t.translate(64 + Math.cos(a) * d, 64 + Math.sin(a) * d); t.rotate(R() * 7); const l = 105 + R() * 95; t.fillStyle = `rgb(${l},${l},${l})`; t.beginPath(); t.ellipse(0, 0, 9, 4.2, 0, 0, 7); t.fill(); t.restore(); }
  const doku = new THREE.CanvasTexture(c); doku.colorSpace = THREE.SRGBColorSpace;
  const p = [], n = [], uv = [], ix = [];
  for (let i = 0; i < yaprak; i++) { const y = 1 - 2 * (i + 0.5) / yaprak, a = i * 2.39996, s = Math.sqrt(1 - y * y), rr = 0.62 + R() * 0.38, m = new THREE.Vector3(Math.cos(a) * s * 0.36 * rr, 0.64 + y * 0.32 * rr, Math.sin(a) * s * 0.36 * rr), d = m.clone().sub(new THREE.Vector3(0, 0.56, 0)).normalize();
    const e = new THREE.Vector3(R() - 0.5, R() - 0.5, R() - 0.5).normalize(), u = e.clone().cross(d).normalize().multiplyScalar(yaprak < 20 ? 0.3 : 0.19), v = d.clone().lerp(e, 0.6).cross(u).normalize().multiplyScalar(yaprak < 20 ? 0.3 : 0.19), b = p.length / 3;
    for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p.push(m.x + u.x * x + v.x * z, m.y + u.y * x + v.y * z, m.z + u.z * x + v.z * z); n.push(d.x, d.y, d.z); uv.push((x + 1) / 2, (z + 1) / 2); } ix.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  const yg = new THREE.BufferGeometry(); yg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); yg.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); yg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); yg.setIndex(ix);
  const ym = new THREE.MeshStandardMaterial({ map: doku, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.9 });
  ym.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;', 'float faceDirection = 1.0;').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);'); };
  const gg = new THREE.CylinderGeometry(0.014, 0.026, 0.5, 5); gg.translate(0, 0.25, 0);
  const yap = new THREE.InstancedMesh(yg, ym, yerler.length), gov = new THREE.InstancedMesh(gg, new THREE.MeshStandardMaterial({ color: '#5b4a3a', roughness: 1 }), yerler.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), C = new THREE.Color();
  yerler.forEach(([x, h, z, b, e = 1], i) => { q.setFromAxisAngle(Y, i * 2.4); M.compose(new THREE.Vector3(x, h, z), q, new THREE.Vector3(b * e * (0.85 + (i % 7) * 0.05), b, b * e * (0.85 + (i % 5) * 0.07))); yap.setMatrixAt(i, M); gov.setMatrixAt(i, M); yap.setColorAt(i, C.setHSL(0.235 + ((i * 37) % 100) / 1400, 0.42, 0.36 + ((i * 53) % 100) / 700)); });
  yap.castShadow = golge; yap.receiveShadow = gov.receiveShadow = true; const G = new THREE.Group(); G.add(yap, gov); return G;
}
