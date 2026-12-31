// Netværk først, gemt kopi hvis der ikke er forbindelse. Kald til Google (data) går altid udenom.
// cache: 'no-cache' spørger serveren hver gang, så en ny version vises med det samme i stedet for efter op til 10 minutter.
const C = 'traening-v41';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'index.html', 'manifest.json', 'icon-192.png']))); });
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // En navigations-anmodning kan ikke kopieres med nye indstillinger, så den bygges ud fra adressen
  const req = e.request.mode === 'navigate' ? new Request(u.href, { cache: 'no-cache' }) : new Request(e.request, { cache: 'no-cache' });
  e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./'))));
});
