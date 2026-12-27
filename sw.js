/* Diario di Irath — service worker: web app installabile e offline per la sessione.
   v10: scroll preservato aprendo gli espandibili, indice a 5 sezioni (Diario, Scheda,
   Manuale, Dadi, Extra), Indice sempre a destra, Irath cliccabile verso la Scheda,
   filtri e mappe caricabili in Lore e luoghi.
   Network-first per l'app shell: online arriva subito la versione nuova,
   offline si usa la cache. Le chiamate all'API GitHub vanno sempre in rete. */
const CACHE = "diario-irath-v10";
const ASSETS = [
  ".", "index.html", "styles.css", "app.js", "data.js",
  "manifest.webmanifest", "assets.js", "srd-search.js", "assets/icon.svg"
];
/* Il manuale SRD è collegato alla copia ufficiale D&D Beyond e richiede rete. */
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => Promise.all(ASSETS.map((asset) =>
        fetch(asset, { cache: "reload" }).then((response) => {
          if (response.status === 200) return cache.put(asset, response);
          return undefined;
        }).catch(() => undefined)
      )))
      .then(() => self.skipWaiting())
  );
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
  if (url.origin !== self.location.origin) return; // SRD D&D Beyond, Drive, font: sempre rete
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response.status === 200) { // niente risposte parziali (206) in cache
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() => caches.match(event.request, { ignoreSearch: true })
        .then((cached) => cached || caches.match("index.html")))
  );
});
