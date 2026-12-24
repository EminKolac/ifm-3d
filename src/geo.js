import * as THREE from 'three';

// Plan düzlemi: x doğu, y kuzey (metre). Sahneye (x, yükseklik, -y) olarak yazılır.
export const cift = (d, k = 0.1) => { const o = []; for (let i = 0; i < d.length; i += 2) o.push([d[i] * k, d[i + 1] * k]); return o; };
export const alan = (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const b = p[(i + 1) % p.length]; a += p[i][0] * b[1] - b[0] * p[i][1]; } return a / 2; };
export const ccw = (p) => (alan(p) < 0 ? [...p].reverse() : p);
export const orta = (p) => { let x = 0, y = 0; for (const q of p) { x += q[0]; y += q[1]; } return [x / p.length, y / p.length]; };
export const icinde = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
// Dikdörtgen: merkez, en, boy, açı (derece)
export const dik = (cx, cy, w, d, aci = 45) => { const c = Math.cos(aci * Math.PI / 180), s = Math.sin(aci * Math.PI / 180); return [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([a, b]) => [cx + a * c - b * s, cy + a * s + b * c]); };
export const pahli = (cx, cy, w, k, aci = 45) => { const h = w / 2, c = Math.cos(aci * Math.PI / 180), s = Math.sin(aci * Math.PI / 180); return [[-h + k, -h], [h - k, -h], [h, -h + k], [h, h - k], [h - k, h], [-h + k, h], [-h, h - k], [-h, -h + k]].map(([a, b]) => [cx + a * c - b * s, cy + a * s + b * c]); };
export const olcekle = (p, k, m = orta(p)) => p.map(([x, y]) => [m[0] + (x - m[0]) * k, m[1] + (y - m[1]) * k]);
// Dışa öteleme (gönyeli)
export function otele(p, d) {
  const n = p.length;
  return p.map((q, i) => {
    const a = p[(i + n - 1) % n], b = p[(i + 1) % n];
    const u = [q[1] - a[1], a[0] - q[0]], v = [b[1] - q[1], q[0] - b[0]], lu = Math.hypot(...u) || 1, lv = Math.hypot(...v) || 1;
    const m = [u[0] / lu + v[0] / lv, u[1] / lu + v[1] / lv], k = (2 * d) / Math.max(0.5, m[0] ** 2 + m[1] ** 2);
    return [q[0] + m[0] * k, q[1] + m[1] * k];
  });
}

const gecici = new THREE.Color();
// Bütün yapılar tek bir geometriye yazılır. s = [cephe türü, tohum, gece aydınlatması]
export class Yapi {
  constructor() { this.p = []; this.n = []; this.c = []; this.f = []; this.s = []; }
  uc(a, b, c, na, nb, nc, fa, fb, fc, renk, s) {
    this.p.push(...a, ...b, ...c); this.n.push(...na, ...nb, ...nc); this.f.push(...fa, ...fb, ...fc);
    gecici.set(renk); for (let i = 0; i < 3; i++) { this.c.push(gecici.r, gecici.g, gecici.b); this.s.push(...s); }
  }
  // İki halka arası duvar. yumusak: küçük açılı köşelerde normal ortalanır
  duvar(h0, y0, h1, y1, { tur = 0, renk = '#ccc', tohum = 1, isik = 0, taban = typeof y0 === 'function' ? 0 : y0, yumusak = false } = {}) {
    const n = h0.length, N = [], s = [tur, tohum, isik], yk = (t, i) => (typeof t === 'function' ? t(i) : t);
    for (let i = 0; i < n; i++) { const a = h0[i], b = h0[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; N.push([(b[1] - a[1]) / l, 0, (b[0] - a[0]) / l]); }
    const kose = (i, j) => { if (!yumusak) return N[i]; const u = N[i], v = N[(j + n) % n]; if (u[0] * v[0] + u[2] * v[2] < 0.72) return u; const x = u[0] + v[0], z = u[2] + v[2], l = Math.hypot(x, z); return [x / l, 0, z / l]; };
    let u = 0;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, l = Math.hypot(h0[j][0] - h0[i][0], h0[j][1] - h0[i][1]); if (l < 0.01) continue;
      const a = [h0[i][0], yk(y0, i), -h0[i][1]], b = [h0[j][0], yk(y0, j), -h0[j][1]], c = [h1[j][0], yk(y1, j), -h1[j][1]], d = [h1[i][0], yk(y1, i), -h1[i][1]], na = kose(i, i - 1), nb = kose(i, i + 1);
      const u0 = yumusak ? u : 0, u1 = u0 + l;
      this.uc(a, b, c, na, nb, nb, [u0, a[1] - taban, u1 - u0], [u1, b[1] - taban, u1 - u0], [u1, c[1] - taban, u1 - u0], renk, s);
      this.uc(a, c, d, na, nb, na, [u0, a[1] - taban, u1 - u0], [u1, c[1] - taban, u1 - u0], [u0, d[1] - taban, u1 - u0], renk, s);
      u = u1;
    }
  }
  kapak(p, y, renk = '#999', alt = false, isik = 0) {
    const v = p.map((q) => new THREE.Vector2(...q)), n = alt ? [0, -1, 0] : [0, 1, 0], yk = (i) => (typeof y === 'function' ? y(i) : y);
    for (const t of THREE.ShapeUtils.triangulateShape(v, [])) {
      const k = alt ? [t[0], t[2], t[1]] : t, q = k.map((i) => [p[i][0], yk(i), -p[i][1]]);
      const yon = (q[1][0] - q[0][0]) * -(q[2][2] - q[0][2]) + (q[1][2] - q[0][2]) * (q[2][0] - q[0][0]);
      if ((yon > 0) === alt) q.reverse();
      this.uc(...q, n, n, n, [0, 0, 0], [0, 0, 0], [0, 0, 0], renk, [0, 1, isik]);
    }
  }
  prizma(p, y0, y1, o = {}) { p = ccw(p); this.duvar(p, y0, p, y1, o); this.kapak(p, y1, o.cati ?? '#8d8b86'); if (o.alt) this.kapak(p, y0, o.renk ?? '#888', true); }
  // Sahne koordinatında serbest üçgen; normal ya verilir ya yüzeyden çıkar. f: cephe koordinatları
  ucgen(a, b, c, renk, s = [0, 1, 0], n, f) { if (!n) { const u = b.map((v, i) => v - a[i]), v = c.map((w, i) => w - a[i]), m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...m); if (l < 1e-7) return; const q = m.map((x) => x / l); n = [q, q, q]; } const z = [0, 0, 0]; this.uc(a, b, c, ...n, ...(f ?? [[0, a[1], 0], [0, b[1], 0], [0, c[1], 0]]), renk, s); return z; }
  dortgen(a, b, c, d, renk, s) { this.ucgen(a, b, c, renk, s); this.ucgen(a, c, d, renk, s); }
  // İki yüzlü ince şerit: a'dan b'ye, w genişlik yönü
  serit(a, b, w, renk, s) { const e = (p, k) => p.map((v, i) => v + w[i] * k), q = [e(a, -1), e(a, 1), e(b, 1), e(b, -1)]; this.dortgen(...q, renk, s); this.dortgen(q[3], q[2], q[1], q[0], renk, s); }
  // Halka biçimli korkuluk: ortası açık
  korkuluk(p, y0, y1, k, renk) { const d = ccw(p), i = otele(d, -k), n = d.length, u = [0, 1, 0], f = [0, 0, 0], s = [0, 1, 0]; this.duvar(d, y0, d, y1, { renk }); this.duvar([...i].reverse(), y0, [...i].reverse(), y1, { renk });
    for (let a = 0; a < n; a++) { const b = (a + 1) % n, q = [d[a], d[b], i[b], i[a]].map(([x, z]) => [x, y1, -z]); this.uc(q[0], q[1], q[2], u, u, u, f, f, f, renk, s); this.uc(q[0], q[2], q[3], u, u, u, f, f, f, renk, s); } }
  // Kat bandı / korniş
  bant(p, y, kal, cik, renk, isik = 0) { const q = otele(ccw(p), cik); this.duvar(q, y, q, y + kal, { renk, isik }); this.kapak(q, y + kal, renk); this.kapak(q, y, renk, true, isik); }
  kutu(cx, cy, w, d, y0, y1, renk, aci = 45, isik = 0) { this.prizma(dik(cx, cy, w, d, aci), y0, y1, { renk, cati: renk, isik }); }
  // Çevre boyunca dikey dilimler. aralik m, en m, derin m
  dilim(p, y0, y1, aralik, en, derin, renk, { bas = 0, isik = 0, kenar } = {}) {
    p = ccw(p);
    p.forEach((a, i) => {
      if (kenar && !kenar(i)) return;
      const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.round((l - bas * 2) / aralik); if (l < aralik * 0.8 || k < 1) return;
      const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], aci = Math.atan2(u[1], u[0]) * 180 / Math.PI;
      for (let j = 0; j <= k; j++) { const t = bas + ((l - bas * 2) * j) / k; this.kutu(a[0] + u[0] * t + u[1] * derin * 0.4, a[1] + u[1] * t - u[0] * derin * 0.4, en, derin, y0, y1, renk, aci, isik); }
    });
  }
  // Basamaklı çatı: n sıra, her sırada gölge veren saçak
  piramit(p, y0, y1, n, renk, { us = 1, son = 0.04, ic = '#2f4a45' } = {}) {
    p = ccw(p); const m = orta(p);
    for (let i = 0; i < n; i++) {
      const k = (t) => son + (1 - son) * (1 - t) ** us, a = olcekle(p, k(i / n), m), b = olcekle(p, k((i + 1) / n), m), y = y0 + ((y1 - y0) * i) / n, h = (y1 - y0) / n;
      this.duvar(olcekle(a, 0.965, m), y, b, y + h, { renk: ic, tur: 0, isik: 0.35 }); this.bant(olcekle(a, 0.97, m), y, h * 0.32, 0.35, renk);
    }
  }
  bitir() {
    const g = new THREE.BufferGeometry(), F = (a, n) => new THREE.BufferAttribute(new Float32Array(a), n);
    g.setAttribute('position', F(this.p, 3)); g.setAttribute('normal', F(this.n, 3)); g.setAttribute('color', F(this.c, 3)); g.setAttribute('aF', F(this.f, 3)); g.setAttribute('aS', F(this.s, 3));
    return g;
  }
}
