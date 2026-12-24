import { ccw, icinde } from './geo.js';
import { yolUzak } from './cicek.js';

// Kuzeydeki kavşak adaları ve ağaç kuşakları. Sınırlar 9 Haz 2025 uydu karesinden elle okundu (konum doğruluğu 8,5 m);
// tek tek ağaçların yeri ve boyu temsilî, sıra aralığı karedeki fidan dizilerine benzetildi.
const ADA = [
  [[-78, 665], [-40, 641], [10, 608], [24, 591], [18, 582], [5, 586], [-30, 618], [-60, 644]],
  [[42, 566], [55, 559], [80, 509], [110, 456], [113, 450], [86, 450], [82, 483], [62, 522], [42, 549]],
  [[100, 377], [118, 377], [122, 324], [116, 319], [104, 327]],
  [[110, 287], [122, 285], [128, 252], [126, 225], [118, 245]],
  [[-60, 480], [-50, 483], [25, 406], [30, 393], [22, 390], [-20, 423], [-62, 467]],
  [[62, 215], [72, 215], [92, 116], [85, 109], [62, 155]],
].map(ccw);
const KUSAK = [[[[58, 415], [68, 350], [76, 285], [88, 240], [105, 185], [127, 143]], 13], [[[143, 215], [160, 162]], 16], [[[150, 92], [170, 36], [203, -3]], 8], [[[-110, 668], [-60, 602], [-20, 562], [20, 542], [50, 503]], 10], [[[110, 668], [140, 622], [170, 575]], 22], [[[-60, 252], [-30, 225], [5, 217], [25, 245], [36, 270]], 8], [[[18, 318], [26, 291]], 8], [[[-75, 371], [-55, 357]], 6], [[[-32, 388], [-5, 380]], 8], [[[-112, 311], [-98, 295]], 13]];
const rast = (i) => { const s = Math.sin(i * 91.7 + 5.3) * 24634.6345; return s - Math.floor(s); };

export function kuzeyAgaclari(yollar, kot, dolu) {
  const bos = yolUzak(yollar, [[-140, -20, 230, 690]]), L = []; let n = 0;
  const ek = (x, y, h) => { if (bos(x, y) && !dolu(x, y)) L.push([x, kot(x, y) - 0.1, -y, h]); };
  for (const p of ADA) { const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]); for (let y = Math.min(...ys); y < Math.max(...ys); y += 5.2) for (let x = Math.min(...xs) + (Math.round(y / 5.2) % 2) * 2.6; x < Math.max(...xs); x += 5.2) { n++; if (icinde(p, x, y)) ek(x + rast(n) - 0.5, y + rast(n + 0.5) - 0.5, 2.3 + rast(n + 0.2) * 0.8); } }
  for (const [c, en] of KUSAK) for (let i = 0; i + 1 < c.length; i++) { const [a, b] = [c[i], c[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    for (let k = 0; k < l * en / 19; k++) { n++; const s = rast(n) * l, t = (rast(n + 0.4) - 0.5) * en; ek(a[0] + u[0] * s - u[1] * t, a[1] + u[1] * s + u[0] * t, 3.8 + rast(n + 0.7) * 3); } }
  return L;
}
