// Modeli, fotoğraftan çözülen kamerayla çizer: node tools/foto_esle.mjs x,y,z,yaw,pit,rol,f çıktı.png  (foto_kuzey.py çıktısı, 1920 px karede; plan koordinatı)
import puppeteer from 'puppeteer-core';
const [x, y, z, yaw, pit, , f] = process.argv[2].split(',').map(Number), b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] }), p = await b.newPage();
await p.setViewport({ width: 1280, height: 1280 }); await p.goto(process.env.ADRES ?? 'http://localhost:5199/'); await p.waitForFunction(() => performance.getEntriesByName('hazir').length, { timeout: 30000 });
await p.evaluate(({ x, y, z, yaw, pit, f }) => {
  IFM.ac('kus'); IFM.saatYaz(12, true); const k = IFM.kam, r = 400; document.querySelectorAll('body > :not(canvas)').forEach((e) => { if (!e.querySelector('canvas')) e.style.visibility = 'hidden'; });
  const kur = () => { k.position.set(x, z, -y); k.up.set(0, 1, 0); k.lookAt(x + r * Math.sin(yaw) * Math.cos(pit), z + r * Math.sin(pit), -(y + r * Math.cos(yaw) * Math.cos(pit))); k.fov = 2 * Math.atan(960 / f) * 180 / Math.PI; k.aspect = 1; k.updateProjectionMatrix(); };
  IFM.kon.enabled = false; IFM.kon.update = () => { kur(); return true; }; kur();
}, { x, y, z, yaw, pit, f });
await new Promise((r) => setTimeout(r, 900)); console.log(await p.evaluate(() => IFM.kam.position.toArray().map((v) => +v.toFixed(1)))); await p.screenshot({ path: process.argv[3] }); await b.close();
