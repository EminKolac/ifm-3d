import * as THREE from 'three';
import { cift, icinde } from './geo.js';
import { ortak } from './cephe.js';
import { govde } from './govde.js';

// Araçla gezme: yollar OSM hatlarıdır, yükseklik yolun kendi kotundan gelir. Araç temsilîdir, gerçek bir modele benzetilmedi.
const HUCRE = 40, an = (x, z) => `${Math.floor(x / HUCRE)},${Math.floor(z / HUCRE)}`;

// Yol parçaları hücrelere dağıtılır; üst üste geçen yollarda aracın kotuna en yakın olan seçilir
export function yolAgi(hat) {
  const H = new Map(), hepsi = [];
  for (const { h, w, tek, tip } of hat) for (let i = 1; i < h.length; i++) {
    const a = h[i - 1], b = h[i], L = Math.hypot(b[0] - a[0], b[2] - a[2]); if (L < 0.05) continue;
    const s = { a, b, w, tek, tip, L }, n = Math.ceil(L / 15), g = new Set(), r = w / 2 + 2; hepsi.push(s);
    for (let k = 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, z = a[2] + (b[2] - a[2]) * k / n; for (const [u, v] of [[0, 0], [r, r], [r, -r], [-r, r], [-r, -r]]) g.add(an(x + u, z + v)); }
    for (const c of g) { if (!H.has(c)) H.set(c, []); H.get(c).push(s); }
  }
  const yer = (s, x, z) => { const t = Math.max(0, Math.min(1, ((x - s.a[0]) * (s.b[0] - s.a[0]) + (z - s.a[2]) * (s.b[2] - s.a[2])) / (s.L * s.L))); return { t, d: Math.hypot(s.a[0] + (s.b[0] - s.a[0]) * t - x, s.a[2] + (s.b[2] - s.a[2]) * t - z), y: s.a[1] + (s.b[1] - s.a[1]) * t }; };
  const bul = (x, z, y) => { let en = null; for (const s of H.get(an(x, z)) ?? []) { const q = yer(s, x, z), f = Math.abs(q.y - y); if (q.d <= s.w / 2 + 0.4 && f < 3 && (!en || f < en.f)) en = { ...q, f, s }; } return en; };
  const yakin = (x, z, uygun = () => true) => { let en = null; for (const s of hepsi) { if (!uygun(s)) continue; const q = yer(s, x, z); if (!en || q.d < en.d) en = { ...q, s }; } return en; };
  return { bul, yakin };
}

function engeller(veri) {
  const H = new Map();
  for (const d of veri.sehir) { const p = cift(d.slice(2)), xs = p.map((q) => q[0]), ys = p.map((q) => q[1]); for (let i = Math.floor(Math.min(...xs) / HUCRE); i <= Math.floor(Math.max(...xs) / HUCRE); i++) for (let j = Math.floor(Math.min(...ys) / HUCRE); j <= Math.floor(Math.max(...ys) / HUCRE); j++) { const c = `${i},${j}`; if (!H.has(c)) H.set(c, []); H.get(c).push(p); } }
  return (x, y) => (H.get(an(x, y)) ?? []).some((p) => icinde(p, x, y));
}

export function surus(veri, kot, hat, kampusBos) {
  const ag = yolAgi(hat), bina = engeller(veri), guverte = cift(veri.guverte), O = govde(), p = new THREE.Vector3(), D = { p, v: 0, a: 0, d: 0, yol: true, carp: 0 };
  let yunus = 0, yatis = 0, don = 0; const ileri = new THREE.Vector3(), E = new THREE.Euler(0, 0, 0, 'YXZ');
  // zemin: yol varsa yolun kotu, yoksa arazi; güverteye yalnız üst kottaki yoldan girilir
  const zemin = (x, z, y) => { const q = ag.bul(x, z, y); return q ? { y: q.y, yol: true } : { y: icinde(guverte, x, -z) ? 0.05 : kot(x, -z) + 0.05, yol: false }; };
  const gecer = (x, z) => { const q = ag.bul(x, z, p.y), ust = icinde(guverte, x, -z); if (ust && (!q || q.y < -1.5)) return p.y > -1.5 && kampusBos(x, -z); if (q) return true; if (bina(x, -z)) return false; return Math.abs(kot(x, -z) + 0.05 - p.y) < 1.6; };
  const sigar = (x, z, a) => { const s = Math.sin(a), c = Math.cos(a); return [[1.9, 0.75], [1.9, -0.75], [-1.9, 0.75], [-1.9, -0.75]].every(([i, y]) => gecer(x + s * i - c * y, z + c * i + s * y)); };
  function koy(x, z, hedef) {
    const q = ag.yakin(x, z, (s) => s.tip >= 1 && s.tip <= 5 && s.w >= 6 && s.L > 12 && !icinde(guverte, (s.a[0] + s.b[0]) / 2, -(s.a[2] + s.b[2]) / 2)), { a, b, w, tek } = q.s, t = Math.max(0.1, Math.min(0.9, q.t));
    D.a = Math.atan2(b[0] - a[0], b[2] - a[2]); if (!tek && hedef && Math.sin(D.a) * (hedef[0] - x) + Math.cos(D.a) * (hedef[1] - z) < 0) D.a += Math.PI;
    const k = tek ? 0 : w / 4; p.set(a[0] + (b[0] - a[0]) * t - Math.cos(D.a) * k, q.y, a[2] + (b[2] - a[2]) * t + Math.sin(D.a) * k); D.v = D.d = 0; yunus = yatis = 0; ciz(0);
  }
  function ciz(dt) {
    const s = Math.sin(D.a), c = Math.cos(D.a), h = (i, y) => zemin(p.x + s * i - c * y, p.z + c * i + s * y, p.y).y, on = h(1.4, 0), ar = h(-1.4, 0), k = dt ? 1 - Math.exp(-dt * 11) : 1; yunus += (Math.atan2(ar - on, 2.8) - yunus) * k; yatis += (Math.atan2(h(0, 0.8) - h(0, -0.8), 1.6) - D.d * D.v * 0.006 - yatis) * k; p.y += ((on + ar) / 2 - p.y) * k;
    O.G.position.copy(p); O.G.rotation.copy(E.set(yunus, D.a, yatis)); don += D.v * dt / 0.359; for (const q of O.T) { q.t.rotation.x = don; if (q.on) q.d.rotation.y = -D.d; }
  }
  // gaz ve direksiyon -1..1; sağa dönüş artı
  function adim(dt, gaz, dir) {
    const yol = (D.yol = zemin(p.x, p.z, p.y).yol), ust = yol ? 36 : 9, geri = gaz < 0 && D.v < 0.5, iv = gaz > 0 ? (D.v < 0 ? 14 : 7.5 * Math.max(0, 1 - D.v / ust)) : geri ? -4 * Math.max(0, 1 + D.v / 7) : 15 * gaz;
    D.v += iv * Math.abs(gaz || 1) * (gaz ? 1 : 0) * dt; D.v -= D.v * (gaz ? 0.03 : 0.45) * dt; if (!yol && Math.abs(D.v) > 9) D.v -= Math.sign(D.v) * 13 * dt; if (!gaz && Math.abs(D.v) < 0.15) D.v = 0;
    D.d += (dir * 0.56 / (1 + Math.abs(D.v) / 11) - D.d) * Math.min(1, dt * 7); const a = D.a - D.v * Math.tan(D.d) / 2.89 * dt; ileri.set(Math.sin(a), 0, Math.cos(a)); const x = p.x + ileri.x * D.v * dt, z = p.z + ileri.z * D.v * dt; D.carp = 0;
    if (!sigar(p.x, p.z, D.a) || sigar(x, z, a)) { p.x = x; p.z = z; D.a = a; } else if (sigar(x, p.z, D.a)) { p.x = x; D.v *= 1 - 2.5 * dt; } else if (sigar(p.x, z, D.a)) { p.z = z; D.v *= 1 - 2.5 * dt; } else { D.carp = Math.abs(D.v); D.v *= -0.25; }
    ciz(dt); const g = ortak.uGece.value; O.on.color.set('#fff3d8').multiplyScalar(0.8 + 5 * g); O.arka.color.set(gaz < 0 && D.v > 0 ? '#ff2a18' : '#c01810').multiplyScalar(gaz < 0 && D.v > 0 ? 2.2 + 3 * g : 0.9 + 1.8 * g); O.isik.material.opacity = 0.55 * g; O.isik.visible = g > 0.05;
  }
  // trafikteki araca değince geri sekme
  const it = (x, z) => { const l = Math.hypot(p.x - x, p.z - z) || 1, nx = p.x + (p.x - x) / l * 0.12, nz = p.z + (p.z - z) / l * 0.12; if (gecer(nx, nz)) { p.x = nx; p.z = nz; } if ((x - p.x) * Math.sin(D.a) * D.v + (z - p.z) * Math.cos(D.a) * D.v > 0) D.v *= 0.8; };
  return { G: O.G, D, koy, adim, it, ag, bina };
}
