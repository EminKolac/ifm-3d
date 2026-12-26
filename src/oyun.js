import * as THREE from 'three';
import { yaris, PARKUR } from './yaris.js';
import { efekt } from './efekt.js';

// Sürüşün oyun yanı: boost, drift ve makas puanı, yarış, takip kamerası, göstergeler. Hiçbiri gerçek veri değildir
const $ = (i) => document.getElementById(i), oku = (k) => { try { return Number(localStorage.getItem(k)) || 0; } catch { return 0; } }, yaz = (k, v) => { try { localStorage.setItem(k, v); } catch { /* gizli pencerede saklanmaz */ } };
export const sureYaz = (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(2).padStart(5, '0')}`;
const sinir = (x, a, b) => Math.max(a, Math.min(b, x)), aci = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export function oyun({ ARAC, Y, T, DIREK, SES, kam, kot, gecis, sakin, m, dil }) {
  const D = ARAC.D, FX = efekt(), YR = yaris(Y, ARAC.zemin, T, ARAC), O = { boost: 60, puan: 0, seri: 0, carpan: 1, sureK: 0, rekor: oku('ifm-puan'), makas: 0, etkin: false }, G = new THREE.Group(); G.add(FX.G, YR.G); G.visible = false;
  let olayT = 0, driftP = 0, sars = 0, yon = 0, geri = 0, yakinlik = 0, bakY = 0, bitisT = 0, sonSira = 0;
  // --- yazılar
  const goster = (yazi, alt = '', sinif = '') => { const e = $('olay'); e.className = sinif; e.firstElementChild.textContent = yazi; e.lastElementChild.textContent = alt; void e.offsetWidth; e.classList.add('ac'); olayT = 1.5; };
  const seriEkle = (p, ad) => { O.seri += p; O.carpan = Math.min(8, O.carpan + (ad ? 1 : 0)); O.sureK = 2.4; if (ad) goster(ad, `+${Math.round(p)}`); };
  const seriBitir = (bozuk) => { if (O.seri > 0) { if (bozuk) goster(m('bozuldu'), '', 'kotu'); else { O.puan += Math.round(O.seri * O.carpan); if (O.puan > O.rekor) { O.rekor = O.puan; yaz('ifm-puan', O.rekor); } } } O.seri = 0; O.carpan = 1; driftP = 0; };
  ARAC.makas = (yan, bag, ayni) => { if (!O.etkin || D.carp) return; const yakin = yan < 2.7, p = (yakin ? 150 : 80) * (ayni ? 1 : 1.8) + bag * 2; O.boost = Math.min(100, O.boost + (yakin ? 12 : 7)); O.makas++; seriEkle(p, m(ayni ? 'makas' : 'karsi')); SES.bip(880, 0.09, 0.08); };
  ARAC.carpti = (e, P) => { FX.kivilcim((D.p.x + P.x) / 2, D.p.y + 0.6, (D.p.z + P.z) / 2, Math.min(26, 6 + e)); if (e > 5) seriBitir(true); };

  // --- devrilen aydınlatma direkleri
  const DV = [], dm = new THREE.Matrix4(), dq = new THREE.Quaternion(), yk = new THREE.Vector3(), bir = new THREE.Vector3(1, 1, 1), dy = new THREE.Quaternion(), Yk = new THREE.Vector3(0, 1, 0);
  const kir = (no, vx, vz) => { const [x, y, z, a] = DIREK.userData.yer[no], l = Math.hypot(vx, vz) || 1; DV.push({ no, x, y, z, a, ek: new THREE.Vector3(vz / l, 0, -vx / l), t: 0.02, w: Math.min(3.4, 0.6 + l * 0.07) }); sars = Math.max(sars, 0.5); SES.vurus(9); FX.kivilcim(x, y + 0.5, z, 16, vx * 0.4, vz * 0.4); return true; };
  const direkAdim = (dt) => { for (const q of DV) { if (q.t >= 1.53) continue; q.w += Math.sin(q.t) * 5 * dt; q.t = Math.min(1.53, q.t + q.w * dt); dq.setFromAxisAngle(q.ek, q.t).multiply(dy.setFromAxisAngle(Yk, q.a)); dm.compose(yk.set(q.x, q.y + 0.1, q.z), dq, bir); for (const i of DIREK.children) { i.setMatrixAt(q.no, dm); i.instanceMatrix.needsUpdate = true; } } };

  // --- yarış menüsü ve sonuç
  const pencere = $('yarisPen'), menu = (sonuc) => {
    const d = dil(); pencere.querySelector('h2').textContent = sonuc ? sonuc.baslik : m('yarisSec'); pencere.querySelector('p').textContent = sonuc ? sonuc.metin : m('yarisAlt'); pencere.querySelector('.liste').replaceChildren(...PARKUR.map((k) => { const r = YR.hazirla(k), b = document.createElement('button'), en = oku('ifm-sure-' + k.id); b.type = 'button'; b.innerHTML = '<b></b><span></span>'; b.firstChild.textContent = k[d]; b.lastChild.textContent = [`${(r.L * k.tur / 1000).toFixed(1).replace('.', d === 'tr' ? ',' : '.')} km`, k.tur > 1 && `${k.tur} ${m('turAd')}`, en && `${m('enIyi')} ${sureYaz(en)}`].filter(Boolean).join(', '); b.onclick = () => { pencere.close(); basla(k); }; return b; })); if (!pencere.open) { pencere.showModal(); pencere.querySelector('h2').focus({ preventScroll: true }); }
  };
  let once = null; const yarisDugme = () => { $('yarisB').textContent = m(YR.D.durum === 'yok' ? 'yaris' : 'birak'); };
  function basla(k) { if (!YR.kur(k, k[dil()])) return; $('ses').setAttribute('aria-pressed', SES.baslat()); once?.(); const b = YR.yer(YR.D.r, 0); T.bosalt(b.x, b.z, 70); sifirla(); O.boost = 60; O.puan = 0; O.makas = 0; sonSira = 4; bitisT = 0; document.body.classList.add('yarisir'); yarisDugme(); tuvalOdak(); }
  const birak = () => { YR.bitir(); document.body.classList.remove('yarisir'); $('sayac').textContent = ''; yarisDugme(); }, tuvalOdak = () => $('sahne').focus({ preventScroll: true });
  $('yarisB').onclick = () => { if (YR.D.durum === 'yok') menu(); else birak(); };

  function sifirla() { FX.sifirla(); seriBitir(false); yon = D.a; geri = 0; yakinlik = 0; bakY = D.p.y; sars = 0; }
  const olay = (e) => {
    if (!e) return; const s = $('sayac');
    if (e.tur === 'say') { s.textContent = e.n || m('basla'); s.classList.remove('vur'); void s.offsetWidth; s.classList.add('vur'); SES.bip(e.n ? 440 : 880, e.n ? 0.18 : 0.5, 0.22); if (!e.n) setTimeout(() => { s.textContent = ''; }, 900); }
    else if (e.tur === 'tur') { goster(e.n === YR.D.p.tur && e.n > 1 ? m('sonTur') : `${m('turAd')} ${e.n}`); SES.bip(660, 0.25); }
    else if (e.tur === 'sira' && Math.abs(e.n - sonSira) && YR.D.sure > 2) { sonSira = e.n; goster(`${e.n}. ${m('siraAd')}`, '', e.iyi ? '' : 'kotu'); if (e.iyi) SES.bip(740, 0.15, 0.1); }
    else if (e.tur === 'bitti') { seriBitir(false); const k = 'ifm-sure-' + YR.D.p.id, en = oku(k), yeni = !en || e.sure < en; if (yeni) yaz(k, e.sure.toFixed(2)); goster(e.sira === 1 ? m('kazandin') : `${e.sira}. ${m('oldun')}`, sureYaz(e.sure)); SES.bip(e.sira === 1 ? 1046 : 523, 0.6, 0.2); bitisT = 3.2; O.sonuc = { baslik: e.sira === 1 ? m('kazandin') : `${e.sira}. ${m('oldun')}`, metin: [`${m('sureAd')} ${sureYaz(e.sure)}${yeni ? `, ${m('yeniRekor')}` : ''}`, `${O.puan.toLocaleString(dil())} ${m('puanAd')}`, `${O.makas} ${m('makas').toLocaleLowerCase(dil())}`].join('. ') + '.' }; }
  };

  // --- her kare
  function adim(dt, z, giris) {   // giris: { gaz, dir, el, boost }
    const say = YR.D.durum === 'say', bitti = YR.D.durum === 'bitti'; let { gaz, dir, el } = giris; if (say) { gaz = dir = 0; el = true; } if (bitti) { gaz = D.v > 12 ? -0.4 : 0; giris = { ...giris, boost: false }; }
    const boost = giris.boost && O.boost > 0 && !say && D.v > 1; if (boost) { O.boost = Math.max(0, O.boost - 21 * dt); gaz = Math.max(gaz, 1); }
    const v0 = D.v; ARAC.adim(dt, gaz, dir, { el, boost }); const hiz = Math.hypot(D.v, D.yan), kay = Math.abs(Math.atan2(D.yan, Math.max(1, D.v))) * 57.3;
    if (D.v > 33) O.boost = Math.min(100, O.boost + 2.6 * dt);
    if (D.drift && kay > 9 && D.yol && !D.hava) { const p = kay * D.v * dt * 0.42; driftP += p; O.seri += p; O.sureK = 2.4; O.boost = Math.min(100, O.boost + 15 * dt); } else if (!D.drift && driftP > 0) { if (driftP > 60) { O.carpan = Math.min(8, O.carpan + 1); goster(m('drift'), `+${Math.round(driftP)}`); } driftP = 0; }
    if (D.inis > 3) { sars = Math.max(sars, Math.min(1, D.inis * 0.09)); SES.vurus(D.inis * 0.7); if (D.inis > 4.5) seriEkle(D.inis * 35, m('ucus')); }
    if (D.carp > 2) { SES.vurus(D.carp); sars = Math.max(sars, Math.min(1.3, D.carp * 0.07)); const s = Math.sin(D.a), c = Math.cos(D.a); if (D.carp > 3) FX.kivilcim(D.p.x + s * 2, D.p.y + 0.5, D.p.z + c * 2, Math.min(24, D.carp * 1.5), s * D.v * 0.4, c * D.v * 0.4); if (D.carp > 6) seriBitir(true); if (navigator.vibrate && !sakin) navigator.vibrate(Math.min(80, D.carp * 6)); }
    if (O.sureK > 0) { O.sureK -= dt; if (O.sureK <= 0) seriBitir(false); }
    if (YR.D.durum !== 'yok') olay(YR.adim(dt, z)); if (bitisT > 0 && (bitisT -= dt) <= 0) { const s = O.sonuc; birak(); menu(s); }
    direkAdim(dt); FX.adim(dt, D, (x, q) => ARAC.zemin(x, q, D.p.y).y); SES.adim(D.v, gaz, true, Math.abs(D.yan) + (D.el && D.v > 8 ? 4 : 0), boost, D.hava > 0); geri += (((D.v - v0) / Math.max(dt, 0.001)) - geri) * Math.min(1, dt * 4); O.b = boost; gosterge(dt, hiz);
  }
  const Hh = $('hiz').querySelector('b'), Bb = $('boostC').firstElementChild, Pp = $('puan'), Yy = $('yarisG').children; let gs = 0;
  function gosterge(dt, hiz) {
    if (olayT > 0 && (olayT -= dt) <= 0) $('olay').classList.remove('ac'); if (gs++ % 3) return; Hh.textContent = Math.round(hiz * 3.6); Bb.style.transform = `scaleX(${(O.boost / 100).toFixed(3)})`; $('boostC').classList.toggle('dolu', O.boost > 25); const a = O.seri > 20 || O.puan > 0; Pp.classList.toggle('ac', a); if (a) { Pp.children[0].textContent = (O.puan + (O.seri > 20 ? 0 : 0)).toLocaleString(dil()); Pp.children[1].textContent = O.seri > 20 ? `${Math.round(O.seri).toLocaleString(dil())} × ${O.carpan}` : ''; Pp.children[2].style.transform = `scaleX(${Math.max(0, O.sureK / 2.4).toFixed(3)})`; }
    if (YR.D.durum !== 'yok') { Yy[0].textContent = `${YR.D.sira}/4`; Yy[1].textContent = sureYaz(YR.D.sure); Yy[2].textContent = YR.D.ters ? m('ters') : YR.D.uzak > 30 ? m('yolaDon') + ' (R)' : YR.D.p.tur > 1 ? `${m('turAd')} ${YR.D.tur}/${YR.D.p.tur}` : `%${Math.round(sinir(YR.D.s / YR.D.r.L, 0, 1) * 100)}`; Yy[2].classList.toggle('kotu', !!YR.D.ters || YR.D.uzak > 30); }
  }
  // --- kamera: hareket yönüne bakar, driftte aracı yandan gösterir; hız ve boost görüşü genişletir
  const hedef = new THREE.Vector3(), bak = new THREE.Vector3();
  function kamera(dt, z, kip, bakis) {
    const dik = innerWidth < innerHeight, uz = dik ? 1.3 : 1, H = sinir(D.v / 62, 0, 1.35), kay = Math.atan2(D.yan, Math.max(4, Math.abs(D.v))); yon += aci(D.a - kay * 0.62 - yon) * (1 - Math.exp(-dt * (D.drift ? 4.2 : 6.5))); const a = (kip === 2 ? D.a : yon) + bakis;
    yakinlik += ((O.b ? 1 : 0) - yakinlik) * (1 - Math.exp(-dt * 3.5)); const ivme = sakin ? 0 : sinir(geri * 0.055, -0.9, 0.9), [ge, yu, il, by] = [[(5.7 + H * 0.7 + ivme + yakinlik * 0.7) * uz, (1.95 - H * 0.25) * uz, 9, 1.45], [13, 6.5, 9, 1], [-0.35, 1.52, 30, 1.2]][kip];
    let g = ge; while (kip < 2 && g > 2.5 && ARAC.bina(D.p.x - Math.sin(a) * g, -(D.p.z - Math.cos(a) * g))) g -= 0.8; bakY += (D.p.y - bakY) * (1 - Math.exp(-dt * 14)); if (Math.abs(bakY - D.p.y) > 1.5) bakY = D.p.y; hedef.set(D.p.x - Math.sin(a) * g, bakY + yu, D.p.z - Math.cos(a) * g); if (kip < 2) hedef.y = Math.max(hedef.y, kot(hedef.x, -hedef.z) + 0.8);
    sars *= Math.exp(-dt * 5); if (!sakin) { const t = z * 0.001, q = sars * 0.22 + Math.max(0, H - 0.55) * 0.02 + yakinlik * 0.018 + (!D.yol && D.v > 6 ? 0.03 : 0); hedef.x += (Math.sin(t * 47) + Math.sin(t * 71.3)) * q * Math.cos(a) * 0.5; hedef.z -= (Math.sin(t * 47) + Math.sin(t * 71.3)) * q * Math.sin(a) * 0.5; hedef.y += (Math.sin(t * 53.7) + Math.sin(t * 83.1)) * q * 0.5; }
    kam.position.copy(hedef); kam.lookAt(bak.set(D.p.x + Math.sin(a) * il, bakY + by + (kip === 2 ? 0.6 : 0), D.p.z + Math.cos(a) * il)); if (!sakin) kam.rotateZ(sinir(D.w * D.v * 0.0011, -0.035, 0.035));
    const fov = (dik ? 66 : 54) + H * 15 + yakinlik * 11; if (Math.abs(kam.fov - fov) > 0.05) { kam.fov += (fov - kam.fov) * Math.min(1, dt * 5); kam.updateProjectionMatrix(); } gecis.b.uniforms.hiz.value = sakin || kip === 2 ? 0 : sinir((H - 0.5) * 0.9, 0, 0.55) + yakinlik * 0.5; FX.olcek(gecis.h.height); return a;
  }
  return { O, YR, G, adim, kamera, kir, menu, basla, birak, sifirla, once: (f) => { once = f; }, ac: (a) => { O.etkin = a; G.visible = a; if (a) { O.boost = 60; O.puan = 0; sifirla(); yarisDugme(); } else { if (YR.D.durum !== 'yok') birak(); if (pencere.open) pencere.close(); gecis.b.uniforms.hiz.value = 0; $('olay').classList.remove('ac'); Pp.classList.remove('ac'); } }, yola: () => { if (YR.D.durum === 'yok' || YR.D.durum === 'bitti') return false; if (YR.D.durum === 'kos') YR.yola(); sifirla(); return true; }, yarisDugme };
}
