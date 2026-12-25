// Sürülen aracı altı açıdan çeker: CIKTI=klasör node tools/arac_bak.mjs (vite 5199 açıkken)
import p from 'puppeteer-core';
const b = await p.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal'] });
const s = await b.newPage(); s.on('console', (m) => ['error','warn'].includes(m.type()) && console.log(m.text().slice(0, 700))); s.on('pageerror', (e) => console.log('HATA', e.message)); await s.setViewport({ width: 960, height: 600 });
let i = 0; for (const q of ['a=38&y=1.5','a=90&y=0.9&r=10','a=0&y=0.9&r=8','a=180&y=1.1&r=8','a=215&y=2&r=9','a=-40&y=4.5&r=9']) { await s.goto('http://localhost:5199/tools/arac.html?' + q); await s.waitForFunction('window.HAZIR', { timeout: 15000 }).catch((e) => console.log('bekleme', e.message)); await s.screenshot({ path: `${process.env.CIKTI}/a${++i}.png` }); } console.log('üçgen', await s.evaluate('window.UCGEN')); await b.close();
