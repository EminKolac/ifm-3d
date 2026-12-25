import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { bildir, renk } from './togg.glsl.js';

// Sürülen araç: Togg T10F 4More Kehribar. Uzunluk 4,83 m, genişlik 1,881 m, yükseklik 1,555 m, dingil 2,89 m, lastik 235/50 R19. Ön: +z
// Biçim ve renkler fotoğraftan göz ölçüsüyle; üretici verisi değildir. Kaynaklar: docs/FOTO_KAYNAKLAR.md
const BOY = 2.415, EN = 0.9405, TEKER = 0.359, ON = 1.5, ARKA = -1.39;
const ss = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const kar = (a, b, t) => a + (b - a) * t;

// verilen noktalardan geçen yumuşak eğri: y = f(z), z artan sırada
function egri(n) {
  const eg = n.map((_, i) => { const a = n[Math.max(0, i - 1)], b = n[Math.min(n.length - 1, i + 1)]; return (b[1] - a[1]) / (b[0] - a[0]); });
  return (z) => {
    if (z <= n[0][0]) return n[0][1]; if (z >= n[n.length - 1][0]) return n[n.length - 1][1];
    const i = n.findIndex((p) => p[0] > z) - 1, h = n[i + 1][0] - n[i][0], t = (z - n[i][0]) / h, u = t * t, k = u * t;
    return (2 * k - 3 * u + 1) * n[i][1] + (k - 2 * u + t) * h * eg[i] + (3 * u - 2 * k) * n[i + 1][1] + (k - u) * h * eg[i + 1];
  };
}
const omuz = egri([[-2.415, 1.045], [-2.25, 1.06], [-1.6, 1.035], [-0.6, 0.995], [0.4, 0.99], [1.05, 1.0], [1.6, 0.98], [2.05, 0.925], [2.415, 0.85]]);
const tavan = egri([[-2.3, 1.03], [-2.0, 1.135], [-1.5, 1.325], [-1.0, 1.475], [-0.55, 1.547], [-0.15, 1.552], [0.15, 1.485], [0.6, 1.265], [1.0, 1.06], [1.16, 0.97]]);

// alt gövde: yuvarlatılmış kutunun ızgarası araç biçimine bükülür
function altGovde() {
  const g0 = new THREE.BoxGeometry(2, 2, 2, 36, 26, 90); g0.deleteAttribute('uv'); g0.deleteAttribute('normal');
  const g = mergeVertices(g0, 1e-4), p = g.attributes.position, b = new Float32Array(p.count * 3), Y = [EN, 0.4, BOY], r = 0.085;
  for (let i = 0; i < p.count; i++) {
    const v = [p.getX(i), p.getY(i), p.getZ(i)].map((c, k) => (k < 2 ? Math.sin(c * 1.25) / Math.sin(1.25) : Math.sin(c * 1.1) / Math.sin(1.1)) * Y[k]);
    const m = v.map((c, k) => Math.min(Y[k] - r, Math.max(r - Y[k], c))), d = v.map((c, k) => c - m[k]), u = Math.hypot(...d) || 1, l = Math.max(...d.map(Math.abs));
    const [a, by, c] = m.map((q, k) => (q + d[k] / u * l) / Y[k]), t = (by + 1) / 2, ab = Math.abs(a), on = ss(0.5, 1, c), ar = ss(-0.55, -1, c);
    let z = c * BOY; z -= on * (0.4 * ab ** 2.7 + 0.13 * ss(0.62, 1, t) + 0.12 * ss(0.3, 0, t)); z += ar * (0.24 * ab ** 3 + 0.13 * ss(0.4, 0, t) + 0.035 * ss(0.62, 0.4, t));
    const alt = 0.2 + 0.03 * on + 0.05 * ar, ust = omuz(z) - 0.05 * ab ** 4 * ss(0.9, 1.5, z) + 0.022 * ss(0.5, 0.72, ab) * ss(0.95, 0.8, ab) * ss(1.0, 1.3, z) * ss(2.4, 1.9, z), y = kar(alt, ust, t);
    let w = EN * (1 - 0.055 * on - 0.04 * ar) * (1 - 0.075 * ss(0.62, 1, t) - 0.045 * ss(0.35, 0, t));
    const cam = Math.min(Math.hypot(z - ON, (y - 0.36) * 0.9), Math.hypot(z - ARKA, (y - 0.36) * 0.9)); w += ss(0.62, 0.42, cam) * 0.012 - 0.03 * ss(0.75, 0.35, Math.abs(z - 0.05)) * ss(0.3, 0.42, y) * ss(0.68, 0.5, y);
    p.setXYZ(i, a * w, y, z);
  }
  g.computeVertexNormals(); const n = g.attributes.normal; for (let i = 0; i < p.count; i++) { b[i * 3] = n.getX(i); b[i * 3 + 1] = n.getY(i); b[i * 3 + 2] = n.getZ(i); }
  g.setAttribute('kb', new THREE.BufferAttribute(b, 3)); g.setAttribute('bol', new THREE.BufferAttribute(new Float32Array(p.count), 1)); return g;
}

// kabin: z boyunca kesitler; yan cam (bölge 1) ve üst yüzey (bölge 2)
function kabin() {
  const P = [], B = [], L = [], I = [], NZ = 72;
  const kenar = (z) => tavan(z + 0.2 * ss(-0.5, 0.3, z) - 0.13 * ss(-0.5, -1.2, z)) - 0.04;
  const yari = (z, h) => 0.868 - 0.13 * ss(-1.2, -2.2, z) - 0.4 * Math.max(0, h - 0.97);
  const serit = (n, f, bolge) => { const k = P.length / 3; for (let i = 0; i <= NZ; i++) { const z = kar(1.16, -2.17, i / NZ); for (let j = 0; j <= n; j++) { const [x, y, a, c] = f(z, j / n); P.push(x, y, z); B.push(a, c, 0); L.push(bolge); if (i < NZ && j < n) { const q = k + i * (n + 1) + j; I.push(q, q + 1, q + n + 1, q + 1, q + n + 2, q + n + 1); } } } };
  for (const s of [-1, 1]) serit(10, (z, t) => { const h = kenar(z), v = s < 0 ? t : 1 - t, alt = Math.min(0.93, h - 0.01), y = kar(alt, h, v); return [s * (yari(z, y) + 0.012 * Math.sin(v * Math.PI)), y, h - y, 0]; }, 1);
  serit(24, (z, t) => { const u = t * 2 - 1, h = kenar(z), H = tavan(z); return [u * yari(z, h), h + (H - h) * (1 - Math.abs(u) ** 2.4), u, 0]; }, 2);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('kb', new THREE.Float32BufferAttribute(B, 3)); g.setAttribute('bol', new THREE.Float32BufferAttribute(L, 1)); g.setIndex(I); g.computeVertexNormals(); return g;
}

function boyaMalzemesi(on, arka) {
  const m = new THREE.MeshPhysicalMaterial({ color: '#6f6765', roughness: 0.34, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.04 });
  m.onBeforeCompile = (s) => {
    s.uniforms.uOn = { value: on.color }; s.uniforms.uArka = { value: arka.color };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 kb; attribute float bol; varying vec3 vY; varying vec3 vB; varying float vBol;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvY = position; vB = kb; vBol = bol;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + bildir).replace('#include <color_fragment>', '#include <color_fragment>\n' + renk)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = kp;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = km;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += isi;').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat *= kc;');
  };
  m.customProgramCacheKey = () => 'togg-t10f'; return m;
}

function yazi(w, h, ciz) { const c = document.createElement('canvas'); c.width = w; c.height = h; ciz(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const plaka = () => yazi(1040, 224, (t, w, h) => { t.fillStyle = '#111'; t.fillRect(0, 0, w, h); t.fillStyle = '#eef0ef'; t.beginPath(); t.roundRect(10, 10, w - 20, h - 20, 16); t.fill(); t.fillStyle = '#1c4fa8'; t.beginPath(); t.roundRect(10, 10, 92, h - 20, [16, 0, 0, 16]); t.fill(); t.textAlign = 'center'; t.fillStyle = '#fff'; t.font = '700 54px Arial, sans-serif'; t.fillText('TR', 56, 196); t.fillStyle = '#0c0c0c'; t.font = '700 172px "Arial Narrow", "Roboto Condensed", Arial, sans-serif'; t.fillText('34 IFM 34', 570, 173, 880); });

function tekerlek(bakir) {
  const lastik = new THREE.MeshStandardMaterial({ color: '#0d0e0f', roughness: 0.85 }), jant = new THREE.MeshPhysicalMaterial({ color: '#0b0c0d', roughness: 0.22, metalness: 0.7, clearcoat: 1 }), disk = new THREE.MeshStandardMaterial({ color: '#55585b', roughness: 0.4, metalness: 0.9 });
  const q = new THREE.Group(), R = TEKER, kes = [[0.245, -0.1], [0.262, -0.117], [R - 0.03, -0.117], [R - 0.006, -0.1], [R, -0.075], [R, 0.075], [R - 0.006, 0.1], [R - 0.03, 0.117], [0.262, 0.117], [0.245, 0.1]].map((a) => new THREE.Vector2(...a));
  const don = (g) => g.rotateZ(-Math.PI / 2); q.add(new THREE.Mesh(don(new THREE.LatheGeometry(kes, 48)), lastik));
  const cember = new THREE.Mesh(don(new THREE.LatheGeometry([[0.225, -0.1], [0.215, 0], [0.228, 0.085], [0.25, 0.108], [0.256, 0.104]].map((a) => new THREE.Vector2(...a)), 48)), jant); cember.material.side = THREE.DoubleSide; q.add(cember);
  q.add(new THREE.Mesh(don(new THREE.CylinderGeometry(0.165, 0.165, 0.02, 32)), disk), new THREE.Mesh(don(new THREE.CylinderGeometry(0.05, 0.062, 0.05, 24).translate(0, 0.066, 0)), jant));
  // on çift ince kol: göbekten çembere açılır
  const k = new THREE.Shape(); k.moveTo(-0.017, 0.045); k.lineTo(-0.036, 0.243); k.lineTo(-0.017, 0.248); k.lineTo(-0.002, 0.11); k.lineTo(0.002, 0.11); k.lineTo(0.017, 0.248); k.lineTo(0.036, 0.243); k.lineTo(0.017, 0.045);
  const kg = new THREE.ExtrudeGeometry(k, { depth: 0.018, bevelSize: 0.004, bevelThickness: 0.006, bevelSegments: 2 }).translate(0, 0, 0.07).rotateY(Math.PI / 2), kollar = new THREE.InstancedMesh(kg, jant, 10), M = new THREE.Matrix4();
  for (let i = 0; i < 10; i++) kollar.setMatrixAt(i, M.makeRotationX(i * Math.PI / 5)); kollar.frustumCulled = false; q.add(kollar);
  const am = amblem(0.05, bakir); am.rotation.y = Math.PI / 2; am.position.x = 0.093; q.add(am); return q;
}

// iki ok ucundan oluşan eşkenar dörtgen
function amblem(en, m) {
  const o = new THREE.Group(); for (const s of [-1, 1]) { const f = new THREE.Shape([[0.04, 0.3], [0.5, 0], [0.04, -0.3], [0.04, -0.19], [0.32, 0], [0.04, 0.19]].map(([x, y]) => new THREE.Vector2(x * s, y))); o.add(new THREE.Mesh(new THREE.ExtrudeGeometry(f, { depth: 0.05, bevelEnabled: false }).scale(en, en, en), m)); } return o;
}

export function govde() {
  const G = new THREE.Group(), on = { color: new THREE.Color('#fff3d8') }, arka = { color: new THREE.Color('#c01810') }, boya = boyaMalzemesi(on, arka);
  const siyah = new THREE.MeshStandardMaterial({ color: '#0c0d0e', roughness: 0.75 }), parlak = new THREE.MeshPhysicalMaterial({ color: '#08090a', roughness: 0.2, clearcoat: 1 }), bakir = new THREE.MeshPhysicalMaterial({ color: '#e2935a', roughness: 0.3, metalness: 0.7, clearcoat: 1 });
  const g1 = altGovde(), ab = new THREE.Mesh(g1, boya), kb = new THREE.Mesh(kabin(), boya); G.add(ab, kb);
  const ekle = (g, m, x, y, z) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); G.add(o); return o; };
  // çamurluk içi ve taban
  ekle(new THREE.BoxGeometry(1.2, 0.55, 4.0), siyah, 0, 0.55, 0); ekle(new THREE.BoxGeometry(1.5, 0.1, 1.9), siyah, 0, 0.27, 0.05);
  const kuyu = new THREE.CylinderGeometry(0.408, 0.408, 1.84, 40, 1, true, -0.2, Math.PI + 0.4).rotateZ(Math.PI / 2), km = siyah.clone(); km.side = THREE.DoubleSide; km.color.set('#050606'); for (const z of [ON, ARKA]) ekle(kuyu, km, 0, 0.36, z);
  // parçayı gövdeye oturt: ışın yüzeyi bulur, parça yüzey normaline döner
  const isin = new THREE.Raycaster(); boya.side = THREE.DoubleSide; const otur = (o, bas, yon, pay, dik) => { isin.set(new THREE.Vector3(...bas), new THREE.Vector3(...yon)); const v = isin.intersectObjects([ab, kb])[0]; if (!v) return; const n = v.face.normal.clone(); if (dik) n.set(0, 0, Math.sign(n.z)); o.position.copy(v.point).addScaledVector(n, pay); o.lookAt(o.position.clone().add(n)); G.add(o); };
  const pm = new THREE.MeshStandardMaterial({ map: plaka(), roughness: 0.5 }), yan = new THREE.MeshStandardMaterial({ color: '#0c0d0e', roughness: 0.6 }), lev = () => new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.112, 0.016), [yan, yan, yan, yan, pm, yan]);
  otur(lev(), [0, 0.475, 4], [0, 0, -1], 0.022, true); otur(lev(), [0, 0.455, -4], [0, 0, 1], 0.024, true);
  otur(amblem(0.15, bakir), [0, 3, 2.17], [0, -1, 0], 0.002); otur(amblem(0.13, bakir), [0, 0.975, -4], [0, 0, 1], 0.002);
  const ty = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.06), new THREE.MeshStandardMaterial({ map: yazi(256, 64, (t) => { t.fillStyle = '#fff'; t.font = '600 58px Arial, sans-serif'; t.textBaseline = 'middle'; t.fillText('T10F', 8, 34, 240); }), color: '#c9ccd0', metalness: 0.8, roughness: 0.3, transparent: true, alphaTest: 0.3 })); otur(ty, [-0.0 + 0.5, 0.79, -4], [0, 0, 1], 0.003);
  for (const s of [-1, 1]) {
    for (const z of [0.02, -0.98]) otur(new THREE.Mesh(new THREE.CapsuleGeometry(0.017, 0.15, 4, 10).rotateZ(Math.PI / 2).scale(1, 1, 0.5), boyaKolu), [s * 3, 0.885, z], [-s, 0, 0], 0.001);
    const ay = new THREE.SphereGeometry(1, 28, 18), a = ekle(ay, bakir, s * 0.955, 1.075, 0.66); a.scale.set(0.115, 0.075, 0.075); a.rotation.y = s * 0.16; const b = ekle(ay, parlak, s * 0.95, 1.052, 0.655); b.scale.set(0.117, 0.062, 0.078); b.rotation.y = s * 0.16; ekle(new THREE.BoxGeometry(0.13, 0.025, 0.05), parlak, s * 0.86, 1.0, 0.665);
  }
  boya.side = THREE.FrontSide;
  const T = []; for (const [x, z] of [[0.8, ON], [-0.8, ON], [0.8, ARKA], [-0.8, ARKA]]) { const d = new THREE.Group(), ic = new THREE.Group(), q = tekerlek(bakir); if (x < 0) q.rotation.y = Math.PI; ic.add(q); d.add(ic); d.position.set(x, TEKER, z); G.add(d); T.push({ d, t: ic, on: z > 0 }); }
  // temas gölgesi ve gece yola düşen far ışığı
  const leke = (w, l, ciz, mat) => { const e = document.createElement('canvas'); e.width = e.height = 128; ciz(e.getContext('2d')); const o = new THREE.Mesh(new THREE.PlaneGeometry(w, l).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(e), transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, ...mat })); G.add(o); return o; };
  const golge = leke(2.9, 6.0, (k) => { const g = k.createRadialGradient(64, 64, 22, 64, 64, 63); g.addColorStop(0, 'rgba(0,0,0,.8)'); g.addColorStop(1, 'rgba(0,0,0,0)'); k.fillStyle = g; k.fillRect(0, 0, 128, 128); }, {}); golge.position.y = 0.04;
  const isik = leke(12, 30, (k) => { for (const x of [48, 80]) { const g = k.createRadialGradient(x, 104, 2, x, 74, 54); g.addColorStop(0, 'rgba(255,232,190,.75)'); g.addColorStop(0.5, 'rgba(255,232,190,.2)'); g.addColorStop(1, 'rgba(255,232,190,0)'); k.fillStyle = g; k.fillRect(0, 0, 128, 128); } }, { blending: THREE.AdditiveBlending }); isik.position.set(0, 0.07, 17.1); isik.rotation.y = Math.PI;
  G.visible = false; return { G, T, on, arka, isik };
}
const boyaKolu = new THREE.MeshPhysicalMaterial({ color: '#6f6765', roughness: 0.3, metalness: 0.3, clearcoat: 1 });
