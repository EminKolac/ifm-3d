// Canlı siteyi açar, hataları ve eksik dosyaları yazar: node tools/canli.mjs <adres> <çıktı klasörü>
import puppeteer from 'puppeteer-core';
const [, , adres, cikti] = process.argv, b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
for (const [ad, g] of [['masaustu', { width: 1280, height: 800 }], ['telefon', { width: 390, height: 844, isMobile: true, hasTouch: true }]]) {
  const p = await b.newPage(), hata = []; await p.setViewport(g);
  p.on('pageerror', (e) => hata.push(String(e))); p.on('response', (r) => r.status() >= 400 && hata.push(`${r.status()} ${r.url()}`)); p.on('requestfailed', (r) => hata.push(`istek ${r.url()}`));
  const t = Date.now(); await p.goto(adres); await p.waitForFunction(() => performance.getEntriesByName('hazir').length, { timeout: 60000 });
  console.log(ad, `${Date.now() - t} ms`, 'hata', hata.length, hata.slice(0, 5)); await new Promise((r) => setTimeout(r, 2500)); await p.screenshot({ path: `${cikti}/canli-${ad}.jpg`, type: 'jpeg', quality: 85 }); await p.close();
}
await b.close();
