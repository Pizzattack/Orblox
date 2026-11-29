/* Service worker d'ORBLOX.
   __BUILD__ et __PRECACHE__ sont remplacés par tools/stamp.py (lancé automatiquement par GitHub Actions).
   Sans stamp (test local), le worker fonctionne quand même, avec le cache « dev ». */
const BUILD = '__BUILD__';
const CACHE = 'orblox-' + BUILD;
const PRECACHE = __PRECACHE__;
const CDN = [
  'https://cdnjs.cloudflare.com/ajax/libs/pixi.js/7.4.2/pixi.min.js',
  'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&family=DM+Sans:wght@400;700&display=swap'
];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    // fichiers du jeu : tout ou rien, pour ne jamais mélanger deux versions
    await c.addAll(PRECACHE.map((u) => new Request(u, { cache: 'reload' })));
    // ressources externes : au mieux (opaques), sans bloquer l'installation
    await Promise.all(CDN.map((u) => fetch(u, { mode: 'no-cors' }).then((r) => c.put(u, r)).catch(() => {})));
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => (k.startsWith('gouffre-') || k.startsWith('orblox-')) && k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', (e) => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // jeu : cache d'abord (version cohérente et instantanée) ; la mise à jour passe par le nouveau worker
  if (url.origin === location.origin) {
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      const hit = await c.match(req, { ignoreSearch: true }) || (req.mode === 'navigate' ? await c.match('./index.html') : null);
      if (hit) return hit;
      try { return await fetch(req); } catch (err) { return new Response('Hors ligne', { status: 503 }); }
    })());
    return;
  }
  // CDN (Pixi, polices) : cache d'abord, sinon réseau puis mémorisation
  if (CDN.some((u) => req.url === u) || url.hostname === 'fonts.gstatic.com') {
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      const hit = await c.match(req);
      if (hit) return hit;
      try { const r = await fetch(req); c.put(req, r.clone()); return r; } catch (err) { return Response.error(); }
    })());
  }
});
