/* Service worker: rende l'app installabile e apribile anche offline (i dati restano quelli salvati). */
const CACHE = 'finanze-v27';
// I file con ?v=N devono avere lo stesso numero usato in index.html (aggiornarli insieme a ogni rilascio)
const SHELL = ['./', 'index.html', 'styles.css?v=34', 'app.js?v=35', 'vendor/chart.umd.min.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png'];
const ATTESA_RETE = 4000; // con rete lenta, dopo 4 secondi si usa la copia salvata

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

async function copiaSalvata(req) {
  return (await caches.match(req)) || (await caches.match(req, { ignoreSearch: true })) ||
    (req.mode === 'navigate' ? caches.match('index.html') : undefined);
}

// Prima la rete (così gli aggiornamenti arrivano subito); se sei offline o la rete non risponde
// entro qualche secondo, la copia salvata.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    // no-cache: chiede sempre al server se il file è cambiato (niente copie vecchie dalla cache del browser)
    const rete = fetch(req, { cache: 'no-cache' }).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    });
    const salvata = await copiaSalvata(req);
    if (!salvata) return rete.catch(() => Response.error());
    const lenta = new Promise(r => setTimeout(() => r(null), ATTESA_RETE));
    const res = await Promise.race([rete.catch(() => null), lenta]);
    return res || salvata;
  })());
});
