// Sürülen aracı sahnenin içinde çeker: CIKTI=klasör node tools/sahne_arac.mjs [adres]
import p from 'puppeteer-core'; const url = process.argv[2] ?? 'http://localhost:5199/';
const b = await p.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] }), s = await b.newPage(); s.on('pageerror', (e) => console.log('HATA', e.message)); s.on('console', (m) => m.type() === 'error' && console.log(m.text().slice(0, 400)));
await s.setViewport({ width: 1280, height: 800 }); await s.goto(url + '#siluet'); await s.waitForFunction(() => window.IFM?.ARAC, { timeout: 60000 }); await new Promise((r) => setTimeout(r, 3000));
let i = 0; for (const saat of [15, 18.55, 21.5]) for (const yan of [0, 1]) {
  await s.evaluate((h) => { const e = document.querySelector('#sk'); e.value = h; e.oninput({ target: e }); e.onchange(); }, saat); if (!i) await s.click('#sur'); await new Promise((r) => setTimeout(r, 2800));
  if (yan) await s.evaluate(() => { const { ARAC, kam } = IFM, a = ARAC.D.a + 0.65, q = ARAC.D.p, y = kam.updateMatrixWorld; window.ESKI = y; kam.updateMatrixWorld = function (...k) { this.position.set(q.x + Math.sin(a) * 6.5, q.y + 1.5, q.z + Math.cos(a) * 6.5); this.lookAt(q.x, q.y + 0.75, q.z); y.apply(this, k); }; });
  await new Promise((r) => setTimeout(r, 500)); await s.screenshot({ path: `${process.env.CIKTI}/s${++i}.png` }); if (yan) await s.evaluate(() => { delete IFM.kam.updateMatrixWorld; });
}
await b.close();
