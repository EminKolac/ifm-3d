// Son açılan sürümün dosyalarını saklar: sayfa önce ağdan, ağ yoksa saklanandan; öteki dosyalar önce saklanandan
const AD = 'ifm-3d';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('message', (e) => { if (!Array.isArray(e.data)) return; e.waitUntil((async () => { const k = await caches.open(AD), L = new Set(e.data.filter((u) => typeof u === 'string' && new URL(u).origin === location.origin).map((u) => u.split(/[?#]/)[0])); for (const u of L) if (!(await k.match(u))) await k.add(u).catch(() => {}); if (L.size > 2) for (const q of await k.keys()) if (!L.has(q.url)) await k.delete(q); })()); });
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return; const ad = u.origin + u.pathname;
  if (r.mode === 'navigate') { e.respondWith((async () => { const k = await caches.open(AD); try { const y = await fetch(r); if (y.ok) await k.put(ad, y.clone()); return y; } catch { return (await k.match(ad)) ?? Response.error(); } })()); return; }
  if (/\/assets\//.test(u.pathname)) e.respondWith((async () => (await (await caches.open(AD)).match(ad)) ?? fetch(r))()); else e.respondWith(fetch(r).catch(async () => (await (await caches.open(AD)).match(ad)) ?? Response.error()));
});
