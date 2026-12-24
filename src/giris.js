import { ccw, dik, icinde } from './geo.js';
import { kenar } from './ayrinti.js';

// Zemin kat girişleri. Kapıların gerçek yeri okunamadı: her yapıda meydana en yakın, önü açık yüze konur (temsilî).
const CAM = '#27323a', PROFIL = '#1d2226', MEYDAN = [-130, 30];
function yuzSec(p, acik, yon) {
  let en = null;
  p.forEach((_, i) => {
    const k = kenar(p, i); if (k.l < 13 || (yon && k.u[1] * yon[0] - k.u[0] * yon[1] < 0.7)) return;
    const t = k.l / 2, onu = yon || [5, 9, 13].every((d) => [-6, 0, 6].every((s) => acik(...k.at(t + s, d)))); if (!onu) return;
    const [a, b] = k.at(t), puan = Math.hypot(a - MEYDAN[0], b - MEYDAN[1]); if (!en || puan < en.puan) en = { k, t, puan };
  });
  return en;
}
// Çerçeve, camlı rüzgârlık, dört kapı kanadı, saçak, paspas ve iki saksı
function portal(y, { k, t }, { renk, en = 11, h = 6.4, sacak = 4.2, saksisiz = false, sac = '#4b5054' }) {
  const kut = (s, d, w, der, a, b, c, isik = 0) => y.kutu(...k.at(t + s, d), w, der, a, b, c, k.ac, isik), Y = en / 2;
  y.prizma(dik(...k.at(t, 1.3), en, 2.4, k.ac), 0, h - 0.7, { tur: 10, renk: CAM, tohum: Math.round(t * 7) % 89, taban: 0, isik: 1.6 });
  for (const s of [-1, 1]) kut(s * (Y + 0.45), 1.5, 0.9, 3, 0, h, renk, 1.4);
  kut(0, 1.5, en + 1.8, 3, h - 0.7, h + 0.5, renk, 1.4);
  kut(0, 2.6 + sacak / 2, en + 0.6, sacak, 3.5, 3.72, sac, 1); kut(0, 2.6 + sacak, en + 0.6, 0.12, 3.42, 3.82, '#c9c5bb', 1);
  for (const s of [-1, 1]) kut(s * (Y - 0.2), 2.4 + sacak, 0.16, 0.16, 0, 3.5, sac);
  for (let i = -2; i <= 2; i++) kut(i * 1.15, 2.58, 0.09, 0.12, 0, 2.6, PROFIL);
  kut(0, 2.58, 4.7, 0.12, 2.6, 2.72, PROFIL); for (const i of [-1.35, -0.95, 0.95, 1.35]) kut(i, 2.7, 0.05, 0.08, 0.85, 1.55, '#d4d2cb');
  kut(0, 4.4, 5, 3, 0, 0.05, '#3d3b39');
  const saksi = saksisiz ? [] : [-1, 1].map((s) => { const c = k.at(t + s * (Y + 2), 4.6); y.kutu(...c, 1.5, 1.5, 0, 0.75, '#d9d5cb', k.ac); return c; });
  return { saksi, engel: [...saksi.map((c) => dik(...c, 1.7, 1.7, k.ac)), dik(...k.at(t, 1.4), en + 2, 3, k.ac)] };
}
export function girisler(y, liste, acik) {
  const sonuc = { cali: [], engel: [], tabela: [], yok: [], adet: 0 };
  for (const [ham, o] of liste) {
    const s = yuzSec(ccw(ham), acik, o.yon); if (!s) { sonuc.yok.push(o.ad); continue; }
    const r = portal(y, s, o), { k, t } = s, h = o.h ?? 6.4, n = [k.u[1], -k.u[0]]; sonuc.adet++; sonuc.engel.push(...r.engel);
    for (const [a, b] of r.saksi) sonuc.cali.push([a, 0.35, -b, 1.7]);
    if (!o.tabelasiz) sonuc.tabela.push([o.ad, ...k.at(t, 3.06), Math.atan2(n[0], -n[1]), h - 0.1, 5.6, o.yazi ?? '#2c2f33']);
  }
  return sonuc;
}
