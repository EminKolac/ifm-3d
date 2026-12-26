import * as THREE from 'three';
import { yolGrafi, rota } from './rota.js';
import { govde } from './govde.js';

// Yarış: parkurlar gerçek yol ağından hesaplanır (tek yönlere uyar); rakipler, oklar ve başlangıç takı oyun öğesidir
export const PARKUR = [
  { id: 'kampus', tr: 'Kampüs Turu', en: 'Campus Loop', tur: 2, n: [[-270, 45], [-500, -185], [-440, -492], [0, -180], [180, 60], [80, 258]] },
  { id: 'atasehir', tr: 'Ataşehir Turu', en: 'Ataşehir Loop', tur: 2, n: [[-278, 495], [-420, -50], [-490, 60], [-290, 280], [-590, 630], [-400, 715]] },
  { id: 'buyuk', tr: 'Büyük Tur', en: 'Grand Tour', tur: 1, n: [[-278, 495], [-160, 180], [-500, -185], [-440, -492], [180, 60], [80, 258], [-270, 45], [-420, -50], [-490, 60], [-290, 280], [-590, 630], [-400, 715]] },
];
const RAKIP = [['#8e1b1d', '34 IST 01', 0.9], ['#1c4a78', '34 ATA 34', 0.955], ['#d9d6cf', '34 FM 1453', 1.0]], AZAMI = 60, OK = 22;

export function yaris(Y, zemin, T, oyuncu) {
  const G = new THREE.Group(), D = { durum: 'yok', p: null, R: [], s: 0, tur: 1, sira: 1, sure: 0, say: 0, uzak: 0, guc: 0.915 }; let N = null, tak = null; const v = new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(1, 1, 1), E = new THREE.Euler(0, 0, 0, 'YXZ'), P = new THREE.Vector3(); G.visible = false;
  const okS = new THREE.Shape([[0, 0.9], [1.5, -0.35], [1.5, -0.9], [0, 0.25], [-1.5, -0.9], [-1.5, -0.35]].map((q) => new THREE.Vector2(...q))), okG = new THREE.ShapeGeometry(okS).rotateX(-Math.PI / 2).rotateY(Math.PI);
  const oklar = new THREE.InstancedMesh(okG, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }), OK), renk = new THREE.Color(), YES = new THREE.Color('#55e0a2'), KIR = new THREE.Color('#ff4a2c'); oklar.frustumCulled = false; oklar.renderOrder = 4; G.add(oklar);
  const levhaD = () => { const c = document.createElement('canvas'); c.width = 128; c.height = 128; const t = c.getContext('2d'); t.fillStyle = '#c81f14'; t.fillRect(0, 0, 128, 128); t.fillStyle = '#fff'; t.beginPath(); t.moveTo(30, 14); t.lineTo(62, 14); t.lineTo(100, 64); t.lineTo(62, 114); t.lineTo(30, 114); t.lineTo(68, 64); t.fill(); const d = new THREE.CanvasTexture(c); d.colorSpace = THREE.SRGBColorSpace; return d; };
  const levhalar = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({ map: levhaD(), side: THREE.DoubleSide }), 240); levhalar.frustumCulled = false; G.add(levhalar);
  const mod = (a, n) => ((a % n) + n) % n;
  function hazirla(k) {
    if (k.rota) return k.rota; N ??= yolGrafi(Y.tum); const r = rota(N, k.n); if (!r) return null;
    // hız profili: viraja göre en çok, sonra geriye doğru fren payı
    r.v = r.P.map((q) => Math.min(AZAMI, Math.sqrt(19 / Math.max(1e-3, Math.abs(q.e))))); for (let t = 0; t < 2; t++) for (let i = r.n - 1; i >= 0; i--) r.v[i] = Math.min(r.v[i], Math.sqrt(r.v[(i + 1) % r.n] ** 2 + 2 * 13 * r.adim));
    let y = r.P[0].y; r.P.forEach((q) => { y = q.y = zemin(q.x, q.z, Math.abs(q.y - y) < 3 ? q.y : y).y; }); return (k.rota = r);
  }
  const yer = (r, s, yan = 0) => { const u = mod(s, r.L) / r.adim, i = Math.floor(u), t = u - i, a = r.P[i % r.n], b = r.P[(i + 1) % r.n]; let dx = a.dx + (b.dx - a.dx) * t, dz = a.dz + (b.dz - a.dz) * t; const l = Math.hypot(dx, dz); dx /= l; dz /= l; return { x: a.x + (b.x - a.x) * t - dz * yan, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t + dx * yan, dx, dz, e: a.e, v: r.v[i % r.n], w: a.w }; };
  function takKur(r, ad) {
    if (tak) { tak.removeFromParent(); tak.traverse((o) => { o.geometry?.dispose(); for (const q of [o.material ?? []].flat()) { q.map?.dispose(); q.dispose(); } }); } tak = new THREE.Group(); const q = yer(r, 0), en = Math.max(q.w, 7) + 3, dm = new THREE.MeshStandardMaterial({ color: '#23292e', roughness: 0.5, metalness: 0.4 }); for (const s of [-1, 1]) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.5, 7, 0.5), dm); d.position.set(s * en / 2, 3.5, 0); tak.add(d); }
    const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const t = c.getContext('2d'); t.fillStyle = '#10161d'; t.fillRect(0, 0, 1024, 128); for (let i = 0; i < 64; i++) for (const y of [0, 112]) { t.fillStyle = (i + y / 112) % 2 ? '#fff' : '#111'; t.fillRect(i * 16, y, 16, 16); } t.fillStyle = '#ffb45e'; t.font = '700 70px "Instrument Sans Variable", Arial, sans-serif'; t.textAlign = 'center'; t.textBaseline = 'middle'; t.fillText(ad.toLocaleUpperCase('tr'), 512, 66, 960); const d = new THREE.CanvasTexture(c); d.colorSpace = THREE.SRGBColorSpace; const bm = new THREE.MeshBasicMaterial({ map: d }), b = new THREE.Mesh(new THREE.BoxGeometry(en + 0.5, 1.4, 0.4), [dm, dm, dm, dm, bm, bm]); b.position.y = 6.6; tak.add(b);
    const cz = document.createElement('canvas'); cz.width = 256; cz.height = 32; const u = cz.getContext('2d'); for (let i = 0; i < 32; i++) for (let j = 0; j < 4; j++) { u.fillStyle = (i + j) % 2 ? '#eee' : '#151515'; u.fillRect(i * 8, j * 8, 8, 8); } const cd = new THREE.CanvasTexture(cz); cd.colorSpace = THREE.SRGBColorSpace; const cm = new THREE.Mesh(new THREE.PlaneGeometry(en - 2, 1.6).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: cd, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); cm.position.y = 0.06; tak.add(cm); tak.position.set(q.x, q.y, q.z); tak.rotation.y = Math.atan2(q.dx, q.dz); G.add(tak);
  }
  function levhaKur(r) {   // keskin virajın dışına yön levhaları
    let k = 0; for (let i = 0; i < r.n && k < 240; i += 2) { const q = r.P[i]; if (Math.abs(q.e) < 0.02) continue; const s = Math.sign(q.e), d = q.w / 2 + 1.9, x = q.x + q.dz * s * d, z = q.z - q.dx * s * d; if (Y.agi.degen(x, z, q.y, 0.4, -1)) continue;   // dönüş yönünün tersi
      const y = zemin(x, z, q.y).y; if (Math.abs(y - q.y) > 1.5) continue; const a = Math.atan2(-q.dx, -q.dz); M.makeRotationY(a - s * 0.35); if (s > 0) M.scale(v.set(1, 1, 1)); else M.scale(v.set(-1, 1, 1)); M.setPosition(x, y + 1.15, z); levhalar.setMatrixAt(k++, M); } levhalar.count = k; levhalar.instanceMatrix.needsUpdate = true;
  }
  function rakipler() { if (D.R.length) return; D.R = RAKIP.map(([c, ad, g], i) => { const o = govde(c, ad); o.G.visible = true; o.on.color.multiplyScalar(2); G.add(o.G); return { ...o, g, i, s: 0, yan: 0, v: 0, d: 0, bit: 0, it: 0, don: 0 }; }); }
  function kur(k, ad) {
    const r = hazirla(k); if (!r) return false; rakipler(); D.p = k; D.r = r; D.durum = 'say'; D.say = 3.6; D.sure = 0; D.tur = 1; D.uzak = 0; D.ters = 0; D.sira = 4; takKur(r, ad); levhaKur(r); G.visible = true;
    // iki sıralı kalkış: oyuncu en arkada
    const y = Math.min(2.1, r.P[0].w / 4); D.R.forEach((q, i) => { q.s = -7 - (2 - i) * 7.5; q.yan = i % 2 ? y : -y; q.hy = q.yan; q.v = q.bit = q.it = 0; q.f = q.g; koyR(q, 0); }); const b = yer(r, -30, y); D.s = -30; oyuncu.yerles(b.x, b.y, b.z, Math.atan2(b.dx, b.dz)); return true;
  }
  function koyR(q, dt) {
    const a = yer(D.r, q.s, q.yan), g = zemin(a.x, a.z, a.y).y; q.x = a.x; q.z = a.z; q.y = dt ? q.y + (Math.max(g, a.y - 0.4) - q.y) * (1 - Math.exp(-dt * 14)) : g; q.dx = a.dx; q.dz = a.dz; q.d += (Math.max(-0.3, Math.min(0.3, -a.e * q.v * 0.42)) - q.d) * Math.min(1, dt * 5); const yo = Math.atan2(a.dx, a.dz) + q.d; q.G.position.set(q.x, q.y, q.z); const o = yer(D.r, q.s + 1.4, q.yan), r = yer(D.r, q.s - 1.4, q.yan); q.G.rotation.copy(E.set(Math.atan2(r.y - o.y, 2.8), yo, 0)); q.don += q.v * dt / 0.359; for (const t of q.T) { t.t.rotation.x = q.don; if (t.on) t.d.rotation.y = -q.d * 0.8; }
  }
  function rakipAdim(q, dt, git) {
    const r = D.r, a = yer(r, q.s), fark = D.s - q.s, las = 1 + Math.max(-0.13, Math.min(0.2, fark / 420)); let h = a.v * q.f * las * D.guc; if (!git) h = q.bit ? 14 : 0;
    const o = git && T.onunde(q.x, q.y, q.z, q.dx, q.dz, 14 + q.v * 1.1); const sin_ = Math.max(1.2, a.w / 2 - 1.2); if (o) { const yer_ = q.yan + o[1]; q.hy = yer_ > 0 ? Math.max(-sin_, yer_ - 3) : Math.min(sin_, yer_ + 3); if (Math.abs(o[1]) < 1.9 && o[0] < 6 + q.v * 0.35) h = Math.min(h, 13); } else if (Math.random() < dt * 0.25) q.hy = (Math.random() - 0.5) * 2 * sin_ * 0.8;
    for (const t of D.R) if (t !== q && t.s > q.s && t.s - q.s < 9 && Math.abs(t.yan - q.yan) < 2.1) { h = Math.min(h, t.v * 0.97); q.hy = t.yan > 0 ? -sin_ : sin_; }
    q.v += Math.max(-16 * dt, Math.min((h > q.v ? 8.6 * Math.max(0.08, 1 - (q.v / 74) ** 2) : 16) * dt, h - q.v)); q.v = Math.max(0, q.v); q.it *= Math.exp(-dt * 3); q.yan += (Math.max(-3.4, Math.min(3.4, (q.hy - q.yan) * 1.3)) * Math.min(1, q.v / 9) + q.it) * dt; q.yan = Math.max(-sin_ - 0.8, Math.min(sin_ + 0.8, q.yan)); q.s += q.v * dt; koyR(q, dt);
    // oyuncuyla temas
    const p = oyuncu.D.p, dx = p.x - q.x, dz = p.z - q.z, il = dx * q.dx + dz * q.dz, ya = dz * q.dx - dx * q.dz; if (Math.abs(p.y - q.y) < 2 && Math.abs(il) < 4.5 && Math.abs(ya) < 1.9) { const yan = 4.5 - Math.abs(il) > (1.9 - Math.abs(ya)) * 1.6, n = yan ? [-q.dz * Math.sign(ya), q.dx * Math.sign(ya)] : [q.dx * Math.sign(il), q.dz * Math.sign(il)], e = oyuncu.vur(n[0], n[1], q.dx * q.v, q.dz * q.v); if (yan) q.it -= Math.sign(ya) * Math.min(5, 0.6 + e * 0.7); else q.v = Math.max(0, q.v + (il > 0 ? -1 : 1) * Math.min(8, e * 0.5)); if (e > 2.5) oyuncu.carpti?.(e, q.G.position); }
  }
  // oyuncunun parkurdaki yeri: son bilinen yerin çevresinde aranır, böylece kestirme sayılmaz
  function ilerle() { const r = D.r, p = oyuncu.D.p; let en = 1e9, es = D.s; for (let k = -10; k <= 14; k++) { const i = Math.floor(D.s / r.adim) + k, q = r.P[mod(i, r.n)], dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz) + Math.abs(p.y - q.y) * 0.5; if (d < en) { en = d; es = i * r.adim + dx * q.dx + dz * q.dz; } } D.uzak = en; if (en < 34) D.s = es; const q = r.P[mod(Math.floor(D.s / r.adim), r.n)]; D.ters = Math.sin(oyuncu.D.a) * q.dx + Math.cos(oyuncu.D.a) * q.dz < -0.35 && oyuncu.D.v > 2; }
  function okCiz(z) { const r = D.r, hiz = Math.max(8, oyuncu.D.v), bas = Math.ceil((D.s + 12) / 10) * 10; for (let i = 0; i < OK; i++) { const s = bas + i * 10, q = yer(r, s), onde = Math.sqrt(q.v * q.v + 2 * 15 * Math.max(0, s - D.s)), f = Math.max(0, Math.min(1, (hiz - onde * 1.02) / 7)); P.set(q.x, q.y + 0.42, q.z); const o = yer(r, s + 2); E.set(-0.42 - Math.atan2(o.y - q.y, 2), Math.atan2(q.dx, q.dz), 0); const b = 0.8 * Math.min(1, (OK - i) / 6) * (0.85 + 0.15 * Math.sin(z * 0.008 - i * 0.7)); M.compose(P, Q.setFromEuler(E), S.setScalar(b)); oklar.setMatrixAt(i, M); oklar.setColorAt(i, renk.copy(YES).lerp(KIR, f)); } S.setScalar(1); oklar.instanceMatrix.needsUpdate = oklar.instanceColor.needsUpdate = true; }
  function adim(dt, z) {
    if (D.durum === 'yok') return null; let olay = null; const r = D.r, son = r.L * D.p.tur;
    if (D.durum === 'say') { const o = Math.ceil(D.say); D.say -= dt; const y = Math.ceil(D.say); if (y !== o && y <= 3) olay = { tur: 'say', n: y }; if (D.say <= 0) D.durum = 'kos'; for (const q of D.R) koyR(q, 0); okCiz(z); return olay; }
    if (D.durum === 'kos') { D.sure += dt; ilerle(); const t = Math.max(1, Math.min(D.p.tur, Math.floor(D.s / r.L) + 1)); if (t > D.tur) { D.tur = t; olay = { tur: 'tur', n: t }; } }
    for (const q of D.R) { rakipAdim(q, dt, !q.bit); if (!q.bit && q.s >= son) q.bit = D.sure; } const e = D.sira; if (D.durum === 'kos') { D.sira = 1 + D.R.filter((q) => q.bit || q.s > D.s).length; if (D.sira !== e) olay ??= { tur: 'sira', n: D.sira, iyi: D.sira < e }; if (D.s >= son) { D.durum = 'bitti'; olay = { tur: 'bitti', sira: D.sira, sure: D.sure }; } } okCiz(z); return olay;
  }
  const yola = () => { const b = yer(D.r, Math.max(0, D.s)); oyuncu.yerles(b.x, b.y, b.z, Math.atan2(b.dx, b.dz)); };
  return { G, D, kur, adim, yola, yer, bitir: () => { D.durum = 'yok'; G.visible = false; }, hazirla };
}
