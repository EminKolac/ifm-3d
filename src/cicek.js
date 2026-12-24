// Çiçek şeritleri. VakıfBank önündeki yamaç: Commons "Vakıfbank genel müdürlüğü" (2024-08-11); kamerası kulelerden çözüldü (tools/foto_cicek.py, sapma 18 px).
// Batı kapısı: SP Architects Cover. Şeritlerin sırası ve rengi fotoğraftan, metre cinsinden yeri ve eni tahmin.
const YESIL = ['#34451f', '#3d5128', '#4a5e30'], SICAK = ['#a07a2a', '#a8842f', '#9a5a34', '#8c4a34', '#3d5128', '#4a5e30'], BEYAZ = ['#bdbaa8', '#3d5128', '#4a5e30', '#566a38', '#34451f'], KARISIK = ['#7e2b29', '#8c3530', '#a3822c', '#3d5128', '#4a5e30'], SARI = ['#96792a', '#8a7a30', '#5a6a30'];
const rast = (i) => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

// Otoyol kenarı boyunca (a noktasından b noktasına), kenardan n metre içeride: [baş, son, n, en, boy, renkler]
const KENAR = [[-82.8, -284.1], [-35.6, -315.6]], YAMAC = [[-60, 50, 6.5, 1.4, 0.8, YESIL], [-44, 46, 14, 2.6, 0.8, BEYAZ], [-40, -8, 21, 1.8, 0.55, SICAK], [-4, 44, 22, 1.8, 0.55, SICAK]];
// Batı kapısı: kuzey-güney sıralar [x, y0, y1, en, boy, renkler]
const KAPI = [[-586.5, 288, 303, 1.4, 0.8, SARI], [-589.5, 288, 301, 2.6, 0.5, KARISIK], [-593, 291, 303, 2.6, 0.5, KARISIK], [-596.6, 294, 306, 1.4, 0.8, YESIL], [-596.6, 309, 322, 1.4, 0.8, SARI], [-600, 301, 322, 2.4, 0.6, YESIL]];

// Fotoğrafta çim kampüse doğru yükseliyor; arazi verisi (kaba ızgara) bunu göstermiyor. Tepe yüksekliği (3,2 m) tahmin.
const ks = (a, b, t) => { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
export function sirt(yollar) {
  const [[ax, ay], [bx, by]] = KENAR, L = Math.hypot(bx - ax, by - ay), u = [(bx - ax) / L, (by - ay) / L], bos = yolUzak(yollar), bellek = new Map();
  const h = (x, y) => { const s = (x - ax) * u[0] + (y - ay) * u[1], d = -(x - ax) * u[1] + (y - ay) * u[0]; if (s < -62 || s > 74 || d < 4 || d > 31) return 0;
    const k = `${Math.round(x * 2)},${Math.round(y * 2)}`; if (!bellek.has(k)) bellek.set(k, bos(x, y)); return bellek.get(k) ? 3.2 * ks(4, 25, d) * (1 - ks(26, 31, d)) * ks(-62, -34, s) * (1 - ks(48, 74, s)) : 0; };
  return { h, kutu: [-140, -325, 0, -225] };
}
// kutular: [x0, y0, x1, y1]; yalnız bu alanlara giren yol parçaları tutulur (bütün şehri taramak açılışı 1,5 sn uzatıyordu)
const ALAN = [[-150, -335, 10, -215], [-610, 278, -576, 332]], PAY = 15;
export function yolUzak(yollar, alan = ALAN) {
  const S = []; for (const r of yollar) for (let i = 4; i + 4 < r.length; i += 3) { const [a, b, c, d] = [r[i] / 10, r[i + 1] / 10, r[i + 3] / 10, r[i + 4] / 10];
    if (alan.some(([x0, y0, x1, y1]) => Math.max(a, c) > x0 - PAY && Math.min(a, c) < x1 + PAY && Math.max(b, d) > y0 - PAY && Math.min(b, d) < y1 + PAY)) S.push([a, b, c, d, r[1] / 20 + 1.2]); }
  return (x, y) => S.every(([a, b, c, d, e]) => { const u = c - a, v = d - b, t = Math.max(0, Math.min(1, ((x - a) * u + (y - b) * v) / (u * u + v * v || 1))); return Math.hypot(x - a - u * t, y - b - v * t) > e; });
}
function serit(y, nokta, l, en, boy, renk, kot, bos, no) {
  let n = 0; for (let s = 0; s < l; s += 0.44) for (let q = -en / 2; q < en / 2; q += 0.46) {
    const i = no * 9973 + n++, [a, b] = nokta(s + rast(i) * 0.4, q + rast(i + 1) * 0.4 + Math.sin(s * 0.16 + no) * 0.7); if (!bos(a, b)) continue;
    const z = kot(a, b), w = 0.3 + rast(i + 2) * 0.32, h = boy * (0.6 + rast(i + 3) * 0.55); y.kutu(a, b, w, w, z - 0.25, z + h, renk[Math.floor(rast(i + 4) * renk.length)], rast(i + 5) * 90);
  }
  return n;
}
export function cicekler(y, veri, kot) {
  const bos = yolUzak(veri.yollar), [[ax, ay], [bx, by]] = KENAR, L = Math.hypot(bx - ax, by - ay), u = [(bx - ax) / L, (by - ay) / L], v = [-u[1], u[0]];
  YAMAC.forEach(([s0, s1, d, en, boy, renk], i) => serit(y, (s, q) => [ax + u[0] * (s0 + s) + v[0] * (d + q), ay + u[1] * (s0 + s) + v[1] * (d + q)], s1 - s0, en, boy, renk, kot, bos, i + 1));
  KAPI.forEach(([x, y0, y1, en, boy, renk], i) => serit(y, (s, q) => [x + q, y0 + s], y1 - y0, en, boy, renk, kot, bos, i + 11));
}
