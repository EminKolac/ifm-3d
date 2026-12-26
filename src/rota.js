// Yarış parkuru: OSM yol ağında, tek yönlere uyarak verilen noktalardan geçen en kısa yol
const an = (p) => `${Math.round(p[0] * 10)},${Math.round(p[2] * 10)}`;

export function yolGrafi(tum) {
  const N = new Map(), dugum = (p) => { const k = an(p); let d = N.get(k); if (!d) N.set(k, (d = { k, p, cik: [] })); return d; };
  for (const r of tum) { if (r.tip === 8 || r.w < 5) continue; for (let i = 1; i < r.h.length; i++) { const a = dugum(r.h[i - 1]), b = dugum(r.h[i]), L = Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]); if (L < 0.01) continue; const e = { a, b, L, r }; a.cik.push(e); if (!r.tek) b.cik.push({ a: b, b: a, L, r }); } }
  return N;
}

// noktalar: [x, z]. Geri dönüş yasak, keskin dönüş pahalı
export function rota(N, noktalar, kapali = true) {
  const D = [...N.values()].filter((d) => d.cik.length), yakin = ([x, z]) => D.reduce((m, d) => { const l = Math.hypot(d.p[0] - x, d.p[2] - z); return l < m.l ? { l, d } : m; }, { l: 1e9 }).d, H = noktalar.map(yakin); if (kapali) H.push(H[0]);
  const yol = []; let onceki = null;
  for (let i = 1; i < H.length; i++) {
    const bitti = new Set(), Q = []; const it = (q) => { let k = Q.length; Q.push(q); while (k) { const u = (k - 1) >> 1; if (Q[u].c <= q.c) break; Q[k] = Q[u]; k = u; } Q[k] = q; }, al = () => { const b = Q[0], s = Q.pop(); if (Q.length) { let k = 0; for (;;) { let j = 2 * k + 1; if (j >= Q.length) break; if (j + 1 < Q.length && Q[j + 1].c < Q[j].c) j++; if (Q[j].c >= s.c) break; Q[k] = Q[j]; k = j; } Q[k] = s; } return b; };
    const uzat = (e, g, c) => { for (const f of e ? e.b.cik : H[i - 1].cik) { if (e && f.b === e.a) continue; const don = e ? ((e.b.p[0] - e.a.p[0]) * (f.b.p[0] - f.a.p[0]) + (e.b.p[2] - e.a.p[2]) * (f.b.p[2] - f.a.p[2])) / (e.L * f.L) : 1; if (!bitti.has(f)) it({ e: f, g, c: c + f.L * (f.r.tip === 5 || f.r.tip === 7 ? 1.7 : 1) + (don < -0.3 ? 900 : don < 0.4 ? 30 : 0) }); } };
    uzat(onceki, null, 0); let son = null; while (Q.length) { const q = al(); if (bitti.has(q.e)) continue; bitti.add(q.e); if (q.e.b === H[i]) { son = q; break; } uzat(q.e, q, q.c); } if (!son) return null;
    const b = []; for (let q = son; q; q = q.g) b.push(q.e); yol.push(...b.reverse()); onceki = yol.at(-1);
  }
  return duzle(yol, kapali);
}

// 4 m arayla örnekler; iki yönlü yolda sağ şeride kaydırılır, köşeler yumuşatılır
function duzle(yol, kapali) {
  const L = yol.reduce((s, e) => s + e.L, 0), n = Math.round(L / 4), P = []; let j = 0, g = 0;
  for (let i = 0; i < n; i++) { const u = L * i / n; while (g + yol[j].L < u && j < yol.length - 1) { g += yol[j].L; j++; } const { a, b, L: l, r } = yol[j], t = Math.min(1, (u - g) / l), dx = (b.p[0] - a.p[0]) / l, dz = (b.p[2] - a.p[2]) / l, k = r.tek ? 0 : r.w / 4; P.push({ x: a.p[0] + dx * l * t - dz * k, y: a.p[1] + (b.p[1] - a.p[1]) * t, z: a.p[2] + dz * l * t + dx * k, w: r.tek ? r.w : r.w / 2, no: r.no, dx, dz }); }
  const ara = (i) => (kapali ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))]);
  for (let t = 0; t < 3; t++) { const Q = P.map((p, i) => { const a = ara(i - 1), b = ara(i + 1); return [(a.x + p.x * 2 + b.x) / 4, (a.z + p.z * 2 + b.z) / 4]; }); Q.forEach(([x, z], i) => { P[i].x = x; P[i].z = z; }); }
  P.forEach((p, i) => { const a = ara(i - 1), b = ara(i + 1), l = Math.hypot(b.x - a.x, b.z - a.z) || 1; p.dx = (b.x - a.x) / l; p.dz = (b.z - a.z) / l; });
  P.forEach((p, i) => { let e = 0; for (let k = -2; k < 2; k++) { const a = ara(i + k), b = ara(i + k + 1); e += Math.atan2(a.dx * b.dz - a.dz * b.dx, a.dx * b.dx + a.dz * b.dz); } p.e = e / 16; });   // eğrilik, 1/m
  return { P, L, n, adim: L / n, kapali, ara };
}
