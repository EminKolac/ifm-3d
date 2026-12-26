import * as THREE from 'three';
import { cift, icinde } from './geo.js';
import { ortak } from './cephe.js';
import { govde } from './govde.js';

// Araçla gezme: yollar OSM hatlarıdır, yükseklik yolun kendi kotundan gelir. Araç: src/govde.js
const HUCRE = 40, an = (x, z) => `${Math.floor(x / HUCRE)},${Math.floor(z / HUCRE)}`;

export function engeller(veri) {
  const H = new Map();
  for (const d of veri.sehir) { const p = cift(d.slice(2)), xs = p.map((q) => q[0]), ys = p.map((q) => q[1]); for (let i = Math.floor(Math.min(...xs) / HUCRE); i <= Math.floor(Math.max(...xs) / HUCRE); i++) for (let j = Math.floor(Math.min(...ys) / HUCRE); j <= Math.floor(Math.max(...ys) / HUCRE); j++) { const c = `${i},${j}`; if (!H.has(c)) H.set(c, []); H.get(c).push(p); } }
  return (x, y) => (H.get(an(x, y)) ?? []).some((p) => icinde(p, x, y));
}

// Sürüş: hız gövde yönünden bağımsızdır, bu yüzden araç kayabilir. Sayılar oyun için ayarlandı, gerçek aracın verisi değildir
const AZAMI = 62, BOOST = 82, TUTUS = 17, DONME = Math.PI * 2, sin = Math.sin, cos = Math.cos, sinir = (x, a, b) => Math.max(a, Math.min(b, x));

// direk: [x, z, yarıçap, no] listesi. no varsa aydınlatma direğidir: hızlı çarpınca devrilir (kir)
export function surus(veri, kot, ag, bina, kampusBos, direk, kir = () => false) {
  const dik = new Map(); for (const q of direk) { const c = an(q[0], q[1]); if (!dik.has(c)) dik.set(c, []); dik.get(c).push(q); }
  const guverte = cift(veri.guverte), O = govde(), p = new THREE.Vector3(), DUR = { v: 0, yan: 0, w: 0, d: 0, drift: false, dT: 0, carp: 0, hava: 0, inis: 0, boost: false, ivme: 0, vy: 0, el: false }, D = { p, a: 0, yol: true, kirildi: 0, ...DUR };
  let yunus = 0, yatis = 0, egY = 0, egR = 0, don = 0; const E = new THREE.Euler(0, 0, 0, 'YXZ');
  const hucreler = (x, z) => { const o = new Set(); for (const u of [-3, 3]) for (const v of [-3, 3]) o.add(an(x + u, z + v)); return o; };
  // değilen direk ya da ağaç: en az gömülen yüzün yönü geri verilir
  const carpar = (x, z, a) => { const s = sin(a), c = cos(a); for (const h of hucreler(x, z)) for (const q of dik.get(h) ?? []) { if (q.kirik) continue; const dx = q[0] - x, dz = q[1] - z, l = dx * s + dz * c, t = dz * s - dx * c, pl = 2.3 + q[2] - Math.abs(l), pt = 0.88 + q[2] - Math.abs(t); if (pl > 0 && pt > 0) return { q, n: pl < pt ? [-Math.sign(l) * s, -Math.sign(l) * c] : [Math.sign(t) * c, -Math.sign(t) * s] }; } return null; };
  // yolun dışındaki ilk 2,6 metre: yol kotundan araziye yumuşak iniş
  const kenar = (x, z, y) => { const t = kot(x, -z) + 0.05, q = ag.bul(x, z, y, 2.6); if (!q || q.y < t) return t; const e = sinir((q.d - q.s.w / 2 - 0.4) / 2.2, 0, 1); return ag.kotu(x, z, q) * (1 - e) + t * e; };
  // zemin: yol varsa yolun kotu, yoksa arazi; güverteye yalnız üst kottaki yoldan girilir
  const zemin = (x, z, y) => { const q = ag.bul(x, z, y); if (q) return { y: ag.kotu(x, z, q), yol: true }; const ic = icinde(guverte, x, -z), k = ic ? null : ag.bul(x, z, y, 2.2); return k && k.s.tip >= 3 && k.s.tip <= 7 ? { y: Math.max(ag.kotu(x, z, k) + 0.13, kot(x, -z) + 0.05), yol: true } : { y: ic ? 0.05 : kenar(x, z, y), yol: false }; };
  const gecer = (x, z) => { const q = ag.bul(x, z, p.y), ust = icinde(guverte, x, -z); if (ust && (!q || q.y < -1.5)) return p.y > -1.5 && kampusBos(x, -z); if (q) return true; if (bina(x, -z)) return false; return Math.abs(kot(x, -z) + 0.05 - p.y) < 1.6 + Math.min(1.2, D.hava * 3); };
  const KOSE = [[2.25, 0.8], [2.25, -0.8], [-2.25, 0.8], [-2.25, -0.8]], sigar = (x, z, a) => { const s = sin(a), c = cos(a); return KOSE.every(([i, y]) => gecer(x + s * i - c * y, z + c * i + s * y)); };
  // duvarın yönü: değen köşenin çevresinde kapalı kalan tarafın tersi
  const duvar = (x, z, a) => { const s = sin(a), c = cos(a); let nx = 0, nz = 0; for (const [i, y] of KOSE) { const X = x + s * i - c * y, Z = z + c * i + s * y; if (gecer(X, Z)) continue; for (let k = 0; k < 12; k++) { const u = sin(k / 12 * DONME), v = cos(k / 12 * DONME); if (gecer(X + u * 0.9, Z + v * 0.9)) { nx += u; nz += v; } } nx += (x - X) * 0.15; nz += (z - Z) * 0.15; } const l = Math.hypot(nx, nz) || 1; return [nx / l, nz / l]; };

  function yerles(x, y, z, a) { Object.assign(D, DUR); D.a = a; p.set(x, y, z); p.y = zemin(x, z, y).y; yunus = yatis = egY = egR = 0; ciz(0); }
  function koy(x, z, hedef) {
    const q = ag.yakin(x, z, (s) => s.tip >= 1 && s.tip <= 5 && s.w >= 6 && s.L > 12 && !icinde(guverte, (s.a[0] + s.b[0]) / 2, -(s.a[2] + s.b[2]) / 2)), { a, b, w, tek } = q.s, t = sinir(q.t, 0.1, 0.9);
    let y = Math.atan2(b[0] - a[0], b[2] - a[2]); if (!tek && hedef && sin(y) * (hedef[0] - x) + cos(y) * (hedef[1] - z) < 0) y += Math.PI;
    const k = tek ? 0 : w / 4; yerles(a[0] + (b[0] - a[0]) * t - cos(y) * k, q.y, a[2] + (b[2] - a[2]) * t + sin(y) * k, y);
  }
  function ciz(dt) {
    const s = sin(D.a), c = cos(D.a), h = (i, y) => zemin(p.x + s * i - c * y, p.z + c * i + s * y, p.y).y, on = h(1.4, 0), ar = h(-1.4, 0), g = (on + ar) / 2, k = dt ? 1 - Math.exp(-dt * 13) : 1; D.inis = 0;
    if (D.hava) { D.vy -= 24 * dt; p.y += D.vy * dt; D.hava += dt; if (p.y <= g || D.hava > 4) { p.y = Math.max(p.y, g); D.inis = D.hava > 0.18 ? -D.vy : 0; D.hava = 0; D.vy = 0; } }
    else if (dt) { const y = p.y + (g - p.y) * k, serbest = p.y + D.vy * dt - 12 * dt * dt; if (D.v > 17 && D.vy > 0.8 && serbest > g + 0.16) { p.y = serbest; D.hava = dt; } else { D.vy += ((y - p.y) / dt - D.vy) * Math.min(1, dt * 14); p.y = y; } } else p.y = g;
    if (!D.hava) { yunus += (Math.atan2(ar - on, 2.8) - yunus) * k; yatis += (sinir(Math.atan2(h(0, 0.8) - h(0, -0.8), 1.6), -0.2, 0.2) - yatis) * k; }
    // yaylanma: gazda arkaya, frende öne, virajda dışa yatar
    const yk = dt ? 1 - Math.exp(-dt * 7) : 1; egY += (sinir(-D.ivme * 0.0036, -0.045, 0.06) - egY) * yk; egR += (sinir(D.w * D.v * 0.0042, -0.075, 0.075) - egR) * yk;
    O.G.position.copy(p); O.G.rotation.copy(E.set(yunus + egY, D.a, yatis + egR)); don += (D.el && D.v > 2 ? D.v * 0.25 : D.v) * dt / 0.359; for (const q of O.T) { q.t.rotation.x = don; if (q.on) q.d.rotation.y = -D.d - (D.drift ? Math.atan2(D.yan, Math.max(6, D.v)) * 0.7 : 0); }
  }
  // duvara ya da engele değme: hızın duvara bakan bileşeni söner, gerisi sürtünerek sürer
  function sek(n, kuvvet = 1) {
    const s = sin(D.a), c = cos(D.a); let vx = s * D.v - c * D.yan, vz = c * D.v + s * D.yan; const vn = vx * n[0] + vz * n[1]; if (vn >= 0) return 0; const e = -vn; vx += n[0] * e * 1.22 * kuvvet; vz += n[1] * e * 1.22 * kuvvet; const f = 1 - Math.min(0.22, e * 0.014); vx *= f; vz *= f;
    if (D.v > 4 && Math.hypot(vx, vz) > 3) { let k = Math.atan2(vx, vz) - D.a; k = Math.atan2(sin(k), cos(k)); if (Math.abs(k) < 1.1) D.a += k * 0.22; } D.v = vx * sin(D.a) + vz * cos(D.a); D.yan = vz * sin(D.a) - vx * cos(D.a); D.carp = Math.max(D.carp, e); return e;
  }
  function alt(h, gaz, dir, el, boost) {
    const v0 = D.v, ust = D.yol ? (boost ? BOOST : AZAMI) : 25;
    if (!D.hava) {
      if (gaz > 0) D.v += (D.v < 0 ? 22 : (7.9 + (boost ? 9.5 : 0)) * Math.max(0, 1 - Math.max(0, D.v / ust) ** (boost ? 3 : 2)) * (D.drift ? 0.9 : 1)) * gaz * h; else if (gaz < 0) D.v += (D.v > 0.4 ? 21 : -5 * Math.max(0, 1 + D.v / 8)) * (D.v > 0.4 ? gaz : -gaz) * h; else { D.v *= Math.exp(-0.22 * h); if (Math.abs(D.v) < 0.12) D.v = 0; }
      if (el) D.v -= Math.sign(D.v) * Math.min(Math.abs(D.v), (D.drift ? 3.5 : 9) * h); if (D.v > ust) D.v -= (D.v - ust) * (D.yol ? 0.6 : 1.5) * h;
    }
    // direksiyon ve dönme hızı; hızlıyken tutunma sınırlar
    const hiz = Math.abs(D.v); D.d += (dir * 0.58 / (1 + hiz / 12) - D.d) * Math.min(1, h * 9); const kayma = Math.atan2(D.yan, Math.max(1, hiz)); let w = -D.v * Math.tan(D.d) / 2.89; const son = TUTUS / Math.max(6, hiz); w = sinir(w, -son, son);
    if (!D.drift && D.v > 11 && Math.abs(dir) > 0.2 && (el || (gaz < 0 && Math.abs(dir) > 0.6 && D.v > 18))) { D.drift = true; D.dT = 0; }
    if (D.drift) { D.dT += h; w = -dir * (el ? 2.5 : 1.75) - 1.7 * kayma; if (D.v < 6 || (!el && D.dT > 0.25 && Math.abs(kayma) < 0.1 && Math.abs(dir) < 0.5) || (!el && D.dT > 0.6 && gaz <= 0 && Math.abs(kayma) < 0.2)) D.drift = false; }
    if (!D.hava) D.w += (w - D.w) * Math.min(1, h * (D.drift ? 6 : 12)); if (hiz < 0.3) D.w *= 0.8;
    const s0 = sin(D.a), c0 = cos(D.a), vx = s0 * D.v - c0 * D.yan, vz = c0 * D.v + s0 * D.yan, a = D.a + D.w * h, s = sin(a), c = cos(a); D.v = vx * s + vz * c; D.yan = vz * s - vx * c;
    if (!D.hava) { const y0 = D.yan; D.yan *= Math.exp(-(D.drift ? 1.25 : D.yol ? 9 : 5) * h); if (D.v > 2) D.v = Math.sqrt(D.v * D.v + (y0 * y0 - D.yan * D.yan) * (D.drift ? 0.86 : 0.95)); }
    const X = p.x + (s * D.v - c * D.yan) * h, Z = p.z + (c * D.v + s * D.yan) * h, ic = sigar(p.x, p.z, D.a);
    if (ic ? !sigar(X, Z, a) : !gecer(X, Z) && gecer(p.x, p.z)) {   // köşesi sıkışmış araç çıkabilir ama ortası duvardan geçemez
      const n = duvar(X, Z, a); sek(n); const x = p.x + n[0] * 0.05, z = p.z + n[1] * 0.05; if (sigar(x, z, D.a)) { p.x = x; p.z = z; } D.w *= 0.5; }
    else { const q = carpar(X, Z, a); if (q && q.q[3] !== undefined && Math.hypot(D.v, D.yan) > 7 && kir(q.q[3], sin(D.a) * D.v, cos(D.a) * D.v)) { q.q.kirik = true; D.v *= 0.93; D.kirildi++; } else if (q && ((X - p.x) * q.n[0] + (Z - p.z) * q.n[1] < 0)) { sek(q.n); D.a = sigar(p.x, p.z, D.a) ? D.a : a; const x = p.x + q.n[0] * 0.04, z = p.z + q.n[1] * 0.04; if (sigar(x, z, D.a)) { p.x = x; p.z = z; } return; } p.x = X; p.z = Z; D.a = a; }
    D.ivme += ((D.v - v0) / h - D.ivme) * Math.min(1, h * 8);
  }
  // gaz ve direksiyon -1..1; sağa dönüş artı. ek: { el: el freni, boost }
  function adim(dt, gaz, dir, ek = {}) {
    D.carp = 0; D.yol = zemin(p.x, p.z, p.y).yol; D.el = !!ek.el; D.boost = !!ek.boost && D.v > 1; const n = Math.max(1, Math.ceil(Math.max(dt * 120, Math.abs(D.v) * dt / 0.6))); for (let i = 0; i < n; i++) alt(dt / n, gaz, dir, D.el, D.boost);
    ciz(dt); const g = ortak.uGece.value, fren = (gaz < 0 && D.v > 0) || D.el; O.on.color.set('#fff3d8').multiplyScalar(0.8 + 5 * g); O.arka.color.set(fren ? '#ff2a18' : '#c01810').multiplyScalar(fren ? 2.2 + 3 * g : 0.9 + 1.8 * g); ortak.uFar.value.set(p.x, p.z, D.a, g > 0.05 ? g : 0); ortak.uFarY.value = p.y;
  }
  // başka araca değme. n: ondan bize doğru yön, (ox, oz): onun hızı. Çarpma şiddeti (m/s) geri verilir
  function vur(nx, nz, ox, oz) {
    const s = sin(D.a), c = cos(D.a), bx = s * D.v - c * D.yan - ox, bz = c * D.v + s * D.yan - oz, vn = bx * nx + bz * nz, x = p.x + nx * 0.1, z = p.z + nz * 0.1; if (sigar(x, z, D.a)) { p.x = x; p.z = z; } if (vn >= 0) return 0;
    let vx = s * D.v - c * D.yan - nx * vn * 0.62, vz = c * D.v + s * D.yan - nz * vn * 0.62; D.v = vx * s + vz * c; D.yan = vz * s - vx * c; D.carp = Math.max(D.carp, -vn * 0.8); return -vn;
  }
  return { G: O.G, D, sondur: () => { ortak.uFar.value.w = 0; }, koy, yerles, adim, vur, ag, bina, zemin };
}
