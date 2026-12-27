/* Diario di Irath — service worker: app shell offline per la sessione. */
const CACHE = "diario-irath-v2";
const ASSETS = [
  ".", "index.html", "styles.css", "app.js", "data.js",
  "manifest.webmanifest",
  "assets/irath.jpg", "assets/irath-ritratto.jpg",
  "assets/icon-192.png", "assets/icon-512.png", "assets/apple-touch-icon.png"
];
/* Il manuale SRD (manuale/IT_SRD_CC_v5.2.1.pdf, ~8,9 MB) non è precaricato:
   viene messo in cache alla prima apertura, così da allora è consultabile
   anche offline senza rallentare l'installazione dell'app. */
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return; // es. Manuale del Giocatore su Drive: sempre rete
  // Manuale SRD: cache-first senza riscaricarlo a ogni apertura.
  if (url.pathname.endsWith(".pdf")) {
    event.respondWith(
      caches.match(event.request, { ignoreSearch: true }).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((response) => {
          if (response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(event.request, copy));
          }
          return response;
        });
      })
    );
    return;
  }
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((cached) => {
      const network = fetch(event.request).then((response) => {
        if (response.status === 200) { // niente risposte parziali (206) in cache
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(event.request, copy));
        }
        return response;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
