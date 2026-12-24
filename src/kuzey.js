import { ccw, icinde } from './geo.js';
import { yolUzak } from './cicek.js';

// Kuzeydeki kavşak adaları ve ağaç kuşakları. Sınırlar 9 Haz 2025 uydu karesinden elle okundu (konum doğruluğu 8,5 m);
// tek tek ağaçların yeri ve boyu temsilî, sıra aralığı karedeki fidan dizilerine benzetildi.
const ADA = [
  [[-78, 608], [-40, 590], [10, 565], [24, 552], [18, 545], [5, 548], [-30, 572], [-60, 592]],
  [[42, 533], [55, 528], [80, 490], [110, 450], [113, 445], [86, 445], [82, 470], [62, 500], [42, 520]],
  [[100, 390], [118, 390], [122, 350], [116, 346], [104, 352]],
  [[110, 322], [122, 320], [128, 295], [126, 275], [118, 290]],
  [[-60, 468], [-50, 470], [25, 412], [30, 402], [22, 400], [-20, 425], [-62, 458]],
  [[62, 205], [72, 205], [92, 130], [85, 125], [62, 160]],
].map(ccw);
const KUSAK = [[[[60, 420], [72, 360], [80, 310], [87, 240], [112, 180], [128, 150]], 13], [[[143, 205], [160, 165]], 16], [[[150, 112], [170, 70], [203, 40]], 8], [[[-110, 610], [-60, 560], [-20, 530], [20, 515], [50, 485]], 10], [[[110, 610], [140, 575], [170, 540]], 22], [[[-60, 295], [-30, 275], [5, 268], [25, 290], [36, 310]], 8], [[[18, 345], [26, 325]], 8], [[[-75, 385], [-55, 375]], 6], [[[-32, 398], [-5, 392]], 8], [[[-112, 340], [-98, 328]], 13]];
const rast = (i) => { const s = Math.sin(i * 91.7 + 5.3) * 24634.6345; return s - Math.floor(s); };

export function kuzeyAgaclari(yollar, kot, dolu) {
  const bos = yolUzak(yollar, [[-140, 20, 230, 630]]), L = []; let n = 0;
  const ek = (x, y, h) => { if (bos(x, y) && !dolu(x, y)) L.push([x, kot(x, y) - 0.1, -y, h]); };
  for (const p of ADA) { const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]); for (let y = Math.min(...ys); y < Math.max(...ys); y += 5.2) for (let x = Math.min(...xs) + (Math.round(y / 5.2) % 2) * 2.6; x < Math.max(...xs); x += 5.2) { n++; if (icinde(p, x, y)) ek(x + rast(n) - 0.5, y + rast(n + 0.5) - 0.5, 2.3 + rast(n + 0.2) * 0.8); } }
  for (const [c, en] of KUSAK) for (let i = 0; i + 1 < c.length; i++) { const [a, b] = [c[i], c[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    for (let k = 0; k < l * en / 19; k++) { n++; const s = rast(n) * l, t = (rast(n + 0.4) - 0.5) * en; ek(a[0] + u[0] * s - u[1] * t, a[1] + u[1] * s + u[0] * t, 3.8 + rast(n + 0.7) * 3); } }
  return L;
}
