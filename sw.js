// Pıtpo Etkinlikleri — bir kez açılınca internetsiz çalışır. Sürüm, uygulama.py tarafından yazılır.
const AD = 'pitpo-a7a041ddfe';
const TEMEL = ['./', 'manifest.webmanifest', 'ikon-192.png', 'ikon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(AD).then(c => c.addAll(TEMEL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('pitpo-') && x !== AD).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  // önce ağ (yeni şarkılar hemen gelsin), 4 sn'de gelmezse ya da internet yoksa saklanan kopya
  e.respondWith(caches.open(AD).then(async c => {
    const kopya = await c.match(r, { ignoreSearch: r.mode === 'navigate' });
    const ag = fetch(r).then(y => { if (y.ok) c.put(r, y.clone()); return y; });
    if (!kopya) return ag;
    ag.catch(() => {});
    return Promise.race([ag.catch(() => kopya), new Promise(f => setTimeout(() => f(kopya), 4000))]);
  }));
});
