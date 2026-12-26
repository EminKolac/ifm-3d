import * as THREE from 'three';
import { Yapi, cift, icinde } from './geo.js';
import { ortak } from './cephe.js';
import { gurultu } from './sehir.js';

// Yollar OSM hatlarıdır. Virajlar yalnız başka yola bağlanmayan köşelerde yuvarlatılır; kavşakta çizgiler kesilir.
const KAL = [0.62, 0.58, 0.54, 0.5, 0.46, 0.42, 0.42, 0.38, 0.32, 0.56, 0.52, 0.51, 0.48, 0.44, 0.42, 0.26, 0.22, 0.2, 0.24, 0.24];   // sınıf büyüdükçe üstte kalır
const HUCRE = 40, hucre = (x, z) => Math.floor(x / HUCRE) * 4096 + Math.floor(z / HUCRE);
const uz = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

// Yol parçaları hücrelere dağıtılır; üst üste geçen yollarda verilen kota en yakın olan seçilir
export function yolAgi(hat, kot) {
  const H = new Map(), hepsi = [];
  for (const { h, w, tek, tip, no } of hat) for (let i = 1; i < h.length; i++) {
    const a = h[i - 1], b = h[i], L = Math.hypot(b[0] - a[0], b[2] - a[2]); if (L < 0.05) continue;
    const s = { a, b, w, tek, tip, L, no }, n = Math.ceil(L / 15), g = new Set(), r = w / 2 + 3.4; hepsi.push(s);
    for (let k = 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, z = a[2] + (b[2] - a[2]) * k / n; for (const [u, v] of [[0, 0], [r, r], [r, -r], [-r, r], [-r, -r]]) g.add(hucre(x + u, z + v)); }
    for (const c of g) { if (!H.has(c)) H.set(c, []); H.get(c).push(s); }
  }
  const yer = (s, x, z) => { const dx = s.b[0] - s.a[0], dz = s.b[2] - s.a[2], t = Math.max(0, Math.min(1, ((x - s.a[0]) * dx + (z - s.a[2]) * dz) / (s.L * s.L))); return { t, d: Math.hypot(s.a[0] + dx * t - x, s.a[2] + dz * t - z), y: s.a[1] + (s.b[1] - s.a[1]) * t }; };
  // ek: yol kenarından ne kadar dışarısı sayılır
  const bul = (x, z, y, ek = 0.4) => { let en = null; for (const s of H.get(hucre(x, z)) ?? []) { const q = yer(s, x, z), f = Math.abs(q.y - y); if (q.d <= s.w / 2 + ek && f < 3 && (!en || f < en.f)) en = { ...q, f, s }; } return en; };
  const degen = (x, z, y, ek, haric) => (H.get(hucre(x, z)) ?? []).some((s) => { if (s.no === haric) return false; const q = yer(s, x, z); return q.d < s.w / 2 + ek && Math.abs(q.y - y) < 3.5; });
  // yolun içi: pay kadar içerde; ust verilirse yalnız ondan üstte çizilen yollar sayılır
  const icinde = (x, z, y, haric, pay, ust) => (H.get(hucre(x, z)) ?? []).some((s) => { if (s.no === haric || s.w <= 5 || (ust && !(s.tip < ust.tip || (s.tip === ust.tip && s.no < ust.no)))) return false; const q = yer(s, x, z); return q.d < s.w / 2 - pay && Math.abs(q.y - y) < 2; });
  const yakin = (x, z, uygun = () => true) => { let en = null; for (const s of hepsi) { if (!uygun(s)) continue; const q = yer(s, x, z); if (!en || q.d < en.d) en = { ...q, s }; } return en; };
  // yol yüzeyinin o noktadaki kotu: kenarlar araziye uyar, köprüde yalnız yukarı çıkar
const kotu = (x, z, q) => { const { a, b, w, L } = q.s, nx = -(b[2] - a[2]) / L, nz = (b[0] - a[0]) / L, cx = a[0] + (b[0] - a[0]) * q.t, cz = a[2] + (b[2] - a[2]) * q.t, y = (x - cx) * nx + (z - cz) * nz, e = Math.sign(y) * w / 2, uc = (p) => { const f = kot(p[0] + nx * e, -(p[2] + nz * e)) - kot(p[0], -p[2]); return p[3] > 0.3 ? Math.max(0, f) : f; }; return q.y + (uc(a) + (uc(b) - uc(a)) * q.t) * Math.min(1, Math.abs(y) / (w / 2)); };
  return { bul, yakin, degen, icinde, kotu };
}

// Yol boyunca u metredeki nokta ve yön
export function nokta(h, u) { let i = 1, g = 0, l = 0; for (; i < h.length; i++) { l = Math.hypot(h[i][0] - h[i - 1][0], h[i][2] - h[i - 1][2]); if (g + l >= u || i === h.length - 1) break; g += l; } const a = h[i - 1], b = h[i], t = Math.max(0, Math.min(1, (u - g) / (l || 1))); return { r: (a[3] ?? 0) + ((b[3] ?? 0) - (a[3] ?? 0)) * t, p: [0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * t), d: [0, 1, 2].map((k) => (b[k] - a[k]) / (l || 1)) }; }
const boyu = (h) => { let L = 0; for (let i = 1; i < h.length; i++) L += Math.hypot(h[i][0] - h[i - 1][0], h[i][2] - h[i - 1][2]); return L; };

const anahtar = (a) => `${Math.round(a[0] * 10)},${Math.round(a[1] * 10)}`;
function dugumler(R) {
  const D = new Map();
  R.forEach((r) => { if (r.tip > 13) return; r.q.forEach((a, i) => { const k = anahtar(a); if (!D.has(k)) D.set(k, []); for (const j of [i - 1, i + 1]) { const b = r.q[j]; if (!b) continue; const l = uz(a, b) || 1; D.get(k).push({ no: r.no, w: r.w, tip: r.tip, d: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }); } }); });
  return D;
}
const cok = (D, a) => { const k = D.get(anahtar(a)); return k && new Set(k.map((e) => e.no)).size > 1; };

function yuvarla(q, D) {
  const o = [q[0]];
  for (let i = 1; i < q.length - 1; i++) {
    const [a, b, c] = [q[i - 1], q[i], q[i + 1]], u = uz(a, b), v = uz(b, c), don = u && v ? ((b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1])) / (u * v) : 1;
    if (don > 0.996 || cok(D, b)) { o.push(b); continue; }
    const t = Math.min(u, v, 26) * 0.48, A = b.map((s, k) => s + (a[k] - s) * t / u), C = b.map((s, k) => s + (c[k] - s) * t / v), n = don > 0.94 ? 3 : 6;
    for (let k = 0; k <= n; k++) { const s = k / n; o.push(b.map((_, m) => (1 - s) ** 2 * A[m] + 2 * s * (1 - s) * b[m] + s * s * C[m])); }
  }
  o.push(q.at(-1)); return o.filter((a, i) => !i || uz(a, o[i - 1]) > 0.05);
}

// Çizgi, başka bir yolun içine düştüğü yerde silinir. Kenar çizgisi her yolda, orta çizgi yalnız üstteki yolda kalır
function cizgiler(r, agi) {
  const N = Math.ceil(r.L / 1.2), O = []; let j = 1, g = 0, l = Math.hypot(r.h[1][0] - r.h[0][0], r.h[1][2] - r.h[0][2]);
  for (let i = 0; i <= N; i++) {
    const u = r.L * i / N; while (g + l < u && j < r.h.length - 1) { g += l; j++; l = Math.hypot(r.h[j][0] - r.h[j - 1][0], r.h[j][2] - r.h[j - 1][2]); }
    const a = r.h[j - 1], b = r.h[j], t = Math.min(1, (u - g) / (l || 1)), x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, z = a[2] + (b[2] - a[2]) * t, k = (r.w / 2 - 0.45) / (l || 1), nx = -(b[2] - a[2]) * k, nz = (b[0] - a[0]) * k, gec = r.gecit.some((v) => Math.abs(v - u) < 2.4);
    O.push([u, gec || agi.icinde(x + nx, z + nz, y, r.no, 0.9) ? 0 : 1, gec || agi.icinde(x - nx, z - nz, y, r.no, 0.9) ? 0 : 1, gec || agi.icinde(x, z, y, r.no, 0.4, r) ? 0 : 1]);
  }
  return O;
}

const yolMalzemesi = () => {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  m.onBeforeCompile = (s) => {
    s.uniforms.uGece = ortak.uGece; gurultu(s, 0.16, `
      float g = vK.x, ax = abs(vU.x), fu = fwidth(vU.x), fv = fwidth(vU.y); vec3 r = mix(vec3(.085, .088, .094), vec3(.42, .38, .33), vK.y);
      if (vK.y < .5 && g > 5.) { float ln = max(2., floor(g / 3.5 + .3)), sw = (g - 1.) / ln, c = (vU.x + (g - 1.) * .5) / sw, d = abs(c - floor(c + .5)) * sw, ic = step(.5, floor(c + .5)) * step(floor(c + .5), ln - .5);
        float yk = 1. - smoothstep(.02, .12, fu), iz = abs(abs(fract(c) - .5) * sw - .78); r *= 1. - .16 * yk * exp(-iz * iz * 9.) * smoothstep(.2, .7, gn(vec2(vU.x * .4, vU.y * .03)));   // teker izi
        float yama = step(.9, gh(vec2(floor(vU.y / 7.3), floor(c) + vK.x))) * step(abs(fract(c) - .5), .36) * step(.15, fract(vU.y / 7.3)) * step(fract(vU.y / 7.3), .62); r *= 1. - .2 * yama * (1. - smoothstep(.05, .4, fu));
        float kes = mix(step(.6, fract(vU.y / 12.)), .4, smoothstep(2., 6., fv)); float orta = step(vK.z, .5) * (1. - step(.6, abs(floor(c + .5) - ln * .5)));
        float ciz = (1. - smoothstep(.07, .07 + fu * 1.2, d)) * ic * mix(kes, 1., orta) * step(.5, vI.z) + (1. - smoothstep(.08, .08 + fu * 1.2, abs(ax - (g * .5 - .45)))) * step(.5, vU.x > 0. ? vI.x : vI.y);
        r = mix(r, vec3(.72), clamp(ciz, 0., 1.) * min(1., .14 / max(fu, .001)) * .85 * (1. - .35 * yk * gn(vW.xz * 5.))); }
      diffuseColor.rgb = r * (1. + (gn(vec2(vU.x * 1.3, vU.y * .05)) - .5) * .25);`);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aK; attribute vec3 aI; varying vec3 vK; varying vec3 vI; varying vec2 vU;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvK = aK; vI = aI; vU = uv;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vK; varying vec3 vI; varying vec2 vU; uniform float uGece;')
      .replace('#include <emissivemap_fragment>', 'if (vK.x > 5.) { float a = (fract(vU.y / 34.) - .5) * 34.; totalEmissiveRadiance += (diffuseColor.rgb + .02) * vec3(1., .62, .28) * uGece * (.35 + 2.2 * exp(-(a * a + vU.x * vU.x * .6) / 90.)); }');
  }; return m;
};

// Aynı düğümden ayrılan iki yol, yüzeyleri üst üste bindiği sürece aynı kotta gider; alttaki yol sonra kendi eğimine iner
function catallar(R, kot) {
  const U = new Map(), boy = (q, k) => kot(q[k][0], q[k][1]) + q[k][2]; for (const r of R) { if (r.tip > 13 || r.w < 5) continue; for (const bas of [true, false]) { const k = anahtar(bas ? r.q[0] : r.q.at(-1)); if (!U.has(k)) U.set(k, []); U.get(k).push({ r, bas }); } }
  const sik = (q) => { const o = [q[0]]; let u = 0; for (let i = 1; i < q.length; i++) { const l = uz(q[i - 1], q[i]), n = u < 60 ? Math.max(1, Math.ceil(l / 3)) : 1; for (let k = 1; k <= n; k++) { const t = k / n, p = [0, 1].map((m) => q[i - 1][m] + (q[i][m] - q[i - 1][m]) * t); o.push(k === n ? [...q[i]] : [...p, boy(q, i - 1) + (boy(q, i) - boy(q, i - 1)) * t - kot(...p)]); } u += l; } return o; };
  const en = (q, x, y) => { let e = null, u = 0; for (let i = 1; i < q.length && u < 60; i++) { const a = q[i - 1], b = q[i], l = uz(a, b) || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / (l * l))), m = Math.hypot(a[0] + (b[0] - a[0]) * t - x, a[1] + (b[1] - a[1]) * t - y); if (!e || m < e.m) e = { m, u: u + l * t, z: boy(q, i - 1) + (boy(q, i) - boy(q, i - 1)) * t }; u += l; } return e; };
  const is = []; for (const L of U.values()) if (L.length > 1) for (const { r, bas } of L) {
    const yon = (e) => (e.bas ? e.r.q : [...e.r.q].reverse()), q = sik(yon({ r, bas })), K = L.filter((e) => e.r !== r).map((e) => ({ q: yon(e), w: e.r.w })); let u = 0, ek = 0, buyuk = 0; const E = q.map((a, i) => { const l = i ? uz(q[i - 1], a) : 0; u += l; ek = Math.max(0, ek - l * 0.1); if (u < 60) for (const k of K) { const e = en(k.q, a[0], a[1]); if (e && e.u > 1 && e.m < (r.w + k.w) / 2) ek = Math.max(ek, Math.min(3, e.z - boy(q, i))); } buyuk = Math.max(buyuk, ek); return ek; });
    if (buyuk > 0.15) { E[0] = 0; if (q.length > 2 && E.at(-1) > 0.02) for (let i = q.length - 1, v = 0; i > 0 && E[i] > v; i--) { E[i] = v; v += uz(q[i], q[i - 1]) * 0.14; } is.push([r, bas, q.map((a, i) => [a[0], a[1], a[2] + E[i]])]); } }
  for (const [r, bas, q] of is) { if (r.catal) continue; r.catal = true; r.q = bas ? q : q.reverse(); }
}

export function yollar(veri, kot, ek) {
  const p = [], n = [], uv = [], k = [], iz = [], ix = [], hat = [], tum = [], kopru = new Yapi();
  const R = veri.yollar.map((d, no) => { const q = []; for (let i = 4; i < d.length; i += 3) q.push([d[i] / 10, d[i + 1] / 10, d[i + 2] / 10]); return { no, tip: d[0], w: d[1] / 10, tek: d[2], kp: d[3], q }; }), D = dugumler(R), GC = new Map();
  for (const [no, u] of ek.gecit) GC.set(no, [...(GC.get(no) ?? []), u]);
  for (const r of R) { r.L0 = 0; for (let i = 1; i < r.q.length; i++) r.L0 += uz(r.q[i - 1], r.q[i]); if (r.tip < 15) r.q = yuvarla(r.q, D); }
  catallar(R, kot);
  for (const r of R) {
    const { no, tip, w, tek, kp, L0 } = r; r.L = 0; for (let i = 1; i < r.q.length; i++) r.L += uz(r.q[i - 1], r.q[i]); r.kal = (KAL[tip] ?? 0.3) + (1 - no / R.length) * 0.036;
    r.gecit = (GC.get(no) ?? []).map((u) => Math.max(3, Math.min(r.L - 3, u * r.L / L0))); r.h = r.q.map((a) => [a[0], kot(a[0], a[1]) + r.kal + a[2], -a[1], a[2]]);
    if (tip <= 13) { const o = { h: r.h, w, tek, tip, no, kp, L: r.L, q: r.q, gecit: r.gecit }; tum.push(o); if (tip <= 6 || tip >= 9) hat.push(o); }
  }
  const agi = yolAgi(tum, kot);
  for (const r of R) {
    const { no, tip, w, tek, kp, kal, h } = r, yaya = tip >= 15 ? 1 : 0, C = w > 5 && tip <= 13 ? cizgiler(r, agi) : null; let q = r.q;
    if (C) { const kes = []; for (let i = 1; i < C.length; i++) if (C[i].some((v, k) => k && v !== C[i - 1][k])) kes.push(C[i - 1][0] + 0.05, C[i][0] - 0.05);   // geçişte ara nokta
      const o = [q[0]]; let u = 0, j = 0; for (let i = 1; i < q.length; i++) { const l = uz(q[i - 1], q[i]); while (j < kes.length && kes[j] < u + l) { const t = (kes[j] - u) / l; if (t > 0.001 && t < 0.999) o.push(q[i].map((v, m) => q[i - 1][m] + (v - q[i - 1][m]) * t)); j++; } o.push(q[i]); u += l; } q = o; }
    const b0 = p.length / 3; let u = 0;
    q.forEach((a, i) => {
      const e = q[Math.max(0, i - 1)], f = q[Math.min(q.length - 1, i + 1)], l = uz(e, f) || 1, nx = (f[1] - e[1]) / l, ny = (e[0] - f[0]) / l; if (i) u += uz(e, a);
      let g = 1; if (i && i < q.length - 1) { const l1 = uz(e, a) || 1; g = Math.min(1.35, 1 / Math.max(0.5, Math.abs(nx * (a[1] - e[1]) / l1 - ny * (a[0] - e[0]) / l1))); }   // köşede genişlik daralmasın
      const kc = kot(a[0], a[1]), z = (s) => (a[2] > 0.3 ? Math.max(kc, kot(a[0] + nx * s, a[1] + ny * s)) : kot(a[0] + nx * s, a[1] + ny * s)) + kal + a[2], c = C ? C[Math.min(C.length - 1, Math.round(u / r.L * (C.length - 1)))].slice(1) : [1, 1, 1];
      for (const s of [w / 2, 0, -w / 2]) { p.push(a[0] + nx * s * g, z(s), -(a[1] + ny * s * g)); n.push(0, 1, 0); uv.push(s, u); k.push(w, yaya, tek); iz.push(...c); }
      if (i) { const c0 = b0 + i * 3; ix.push(c0 - 3, c0, c0 - 2, c0, c0 + 1, c0 - 2, c0 - 2, c0 + 1, c0 - 1, c0 + 1, c0 + 2, c0 - 1); }
    });
    if (kp && !yaya) for (let i = 1; i < q.length; i++) { const a = q[i - 1], b = q[i], l = uz(a, b), ac = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, y0 = Math.min(...[a, b].map((e) => kot(e[0], e[1]) + kal + e[2])), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; kopru.kutu(...c, l + 0.4, w + 0.8, y0 - 1.6, y0 - 0.12, '#a8a297', ac); for (const s of [-1, 1]) kopru.kutu(c[0] - Math.sin(ac * Math.PI / 180) * s * (w / 2 + 0.3), c[1] + Math.cos(ac * Math.PI / 180) * s * (w / 2 + 0.3), l + 0.3, 0.35, y0 - 0.3, y0 + 1, '#bdb7ab', ac); }
  }
  const g = new THREE.BufferGeometry(); for (const [a, v, s] of [['position', p, 3], ['normal', n, 3], ['uv', uv, 2], ['aK', k, 3], ['aI', iz, 3]]) g.setAttribute(a, new THREE.Float32BufferAttribute(v, s)); g.setIndex(ix);
  const y = new THREE.Mesh(g, yolMalzemesi()); y.receiveShadow = true; return { y, hat, tum, agi, gecit: gecitler(hat, D, kot), kopru: kopru.bitir() };
}

// Yaya geçitleri: OSM'de kayıtlı 64 geçit yerinde; kampüse yakın kavşaklarda kaydı olmayan kollara da temsilî eklenir
function gecitler(hat, D, kot) {
  const p = [], ix = [], yer = [];
  const koy = ({ h, w }, u) => {
    const a = nokta(h, u), { d } = a; if (yer.some((q) => Math.hypot(q[0] - a.p[0], q[1] - a.p[2]) < 11)) return; yer.push([a.p[0], a.p[2]]); const n = Math.floor((w - 0.8) / 1);
    for (let j = 0; j < n; j++) { const s = j - (n - 1) / 2, o = p.length / 3; for (const [e, f] of [[-1.6, -0.25], [1.6, -0.25], [1.6, 0.25], [-1.6, 0.25]]) { const b = nokta(h, u + e); const X = b.p[0] - d[2] * (s + f), Z = b.p[2] + d[0] * (s + f), kc = kot(b.p[0], -b.p[2]), k = Math.min(1, w / 2 / (Math.abs(s + f) || 1)); p.push(X, b.p[1] + (kot(b.p[0] + (X - b.p[0]), -Z) - kc) * k + 0.04, Z); } ix.push(o, o + 2, o + 1, o, o + 3, o + 2); }
  };
  for (const r of hat) for (const u of r.gecit) koy(r, u);
  for (const r of hat) if (r.tip >= 3 && r.tip <= 6 && r.w >= 5) for (const uc of [0, 1]) { const a = uc ? r.q.at(-1) : r.q[0], kol = D.get(anahtar(a)) ?? [], hedef = r.w / 2 + 7; if (kol.length < 3 || Math.hypot(a[0] + 100, a[1] - 50) > 700 || r.L < hedef + 6) continue; koy(r, uc ? r.L - hedef : hedef); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setIndex(ix);
  const gm = new THREE.MeshStandardMaterial({ color: '#c9c8c2', roughness: 0.9, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); gm.onBeforeCompile = (q) => { gurultu(q, 0.12, ''); q.uniforms.uGece = ortak.uGece; q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uGece;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .62, .28) * uGece * .6;'); };
  const m = new THREE.Mesh(g, gm); m.receiveShadow = true; m.userData.adet = ix.length / 6; m.userData.yer = yer; return m;
}

// Bordür ve kaldırım. OSM'de kaldırım etiketi 27 yolda var, onlara uyulur; kalanı temsilî: bina olan yanda kaldırım, yoksa yalnız bordür
export function kaldirimlar(Y, veri, ek, bina, kot) {
  const p = [], n = [], uv = [], ix = [], guv = cift(veri.guverte), KES = [[0, 0], [0.04, 0.13], [0.22, 0.15]];
  for (const r of Y.tum) {
    if (r.tip < 2 || r.tip === 8 || r.tip === 9 || r.kp || r.w < 5) continue; const { h, w, no } = r, N = Math.max(2, Math.ceil(r.L / 3.5)), O = []; for (let i = 0; i <= N; i++) O.push(nokta(h, r.L * i / N));
    for (const s of [1, -1]) {
      const et = ek.kal[no], yan = (q, e) => [q.p[0] - q.d[2] * s * (w / 2 + e), q.p[2] + q.d[0] * s * (w / 2 + e)]; let dolu = 0; for (const q of O) if ([5, 11, 18].some((e) => { const [x, z] = yan(q, e); return bina(x, -z); })) dolu++;
      const var_ = et >= 0 ? (s > 0 ? et & 1 : et & 2) : r.tip >= 3 && r.tip <= 7 && dolu > O.length * 0.3, gen = var_ ? 1.9 : 0.02;
      const ok = O.map((q) => { const [x, z] = yan(q, 0.3), [x2, z2] = yan(q, 0.3 + gen); return !Y.agi.degen(x, z, q.p[1], 0.35, no) && !(var_ && Y.agi.degen(x2, z2, q.p[1], 0.2, no)) && !icinde(guv, x, -z) && !icinde(guv, x2, -z2) && !bina(x2, -z2); });
      let u = 0; O.forEach((q, i) => {
        if (i) u += Math.hypot(q.p[0] - O[i - 1].p[0], q.p[2] - O[i - 1].p[2]); if (!ok[i]) return; { const [x, z] = yan(q, 0), kc = kot(q.p[0], -q.p[2]), ke = kot(x, -z); q = { ...q, p: [q.p[0], q.p[1] + (q.r > 0.3 ? Math.max(0, ke - kc) : ke - kc), q.p[2]] }; } const uc = !ok[i - 1] || !ok[i + 1], b = p.length / 3, dis = yan(q, 1.3 + gen), dik = q.r > 0.6 || kot(dis[0], -dis[1]) - q.p[1] < -1, sev = Math.max(-2.6, Math.min(0.1, kot(dis[0], -dis[1]) - 0.06 - q.p[1])), P = [...KES, [0.24 + gen, 0.17], [0.24 + gen, 0.17], dik ? [0.3 + gen, Math.min(-1.5, sev - 0.3)] : [1.3 + gen, sev]];
        P.forEach(([e, y], j) => { const [x, z] = yan(q, e); p.push(x, q.p[1] + (uc && j < 5 ? Math.min(y, 0.02) : y) - (j ? 0 : 0.03), z); const yk = j ? 0 : 0.75; n.push(q.d[2] * s * yk, 1 - yk, -q.d[0] * s * yk); if (dik && j > 3) n.splice(-3, 3, -q.d[2] * s, 0, q.d[0] * s); uv.push(j > 3 ? (dik ? 30 : 10) : e, u); });
        if (i && ok[i - 1]) for (const j of [0, 1, 2, 4]) { const c = b - 6 + j, d = b + j; if (s > 0) ix.push(c, c + 1, d, c + 1, d + 1, d); else ix.push(c, d, c + 1, c + 1, d, d + 1); }
      });
    }
  }
  const g = new THREE.BufferGeometry(); for (const [a, v, s] of [['position', p, 3], ['normal', n, 3], ['uv', uv, 2]]) g.setAttribute(a, new THREE.Float32BufferAttribute(v, s)); g.setIndex(ix);
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.92, side: THREE.DoubleSide }); m.onBeforeCompile = (s) => {
    s.uniforms.uGece = ortak.uGece; gurultu(s, 0.2, `
      float fk = fwidth(vU.x) + fwidth(vU.y), tas = 1. - smoothstep(.25, .3, vU.x); vec2 kr = vec2((vU.x - .24) / .4, vU.y / .4), kd = abs(fract(kr) - .5); float dz = smoothstep(.5, .5 - .04 - fk * 1.5, max(kd.x, kd.y)) , yak = 1. - smoothstep(.08, .3, fk);
      vec3 kal = vec3(.4, .375, .345) * mix(1., mix(.72, .92 + .16 * gh(floor(kr)), dz), yak), bor = vec3(.5, .49, .47) * mix(1., .6 + .4 * smoothstep(0., .02 + fk, abs(fract(vU.y) - .5) * -1. + .5), yak); diffuseColor.rgb = mix(kal, bor, tas); if (vU.x > 20.) diffuseColor.rgb = vec3(.4, .38, .35) * (.85 + .3 * gn(vW.xz * .8)); else if (vU.x > 9.) diffuseColor.rgb = mix(vec3(.1, .125, .045), vec3(.2, .19, .105), gn(vW.xz * .11 + 7.) * .7 + .3 * gn(vW.xz * 2.));`);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vU;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvU = uv;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vU; uniform float uGece;').replace('#include <emissivemap_fragment>', '{ float a = (fract(vU.y / 34.) - .5) * 34.; totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .62, .28) * uGece * (vU.x > 9. ? .3 : 1.) * (.2 + .7 * exp(-a * a / 90.)); }');
  }; const o = new THREE.Mesh(g, m); o.receiveShadow = true; o.userData.ucgen = ix.length / 3; return o;
}
