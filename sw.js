/* Diario di Irath — service worker: web app installabile e offline per la sessione.
   v31: dadi 3D con fisica reale sopra la scheda/pagina corrente (overlay
   trasparente, pareti interne: i dadi non escono dalla scheda), neri con
   pattern draconico a scaglie morbide e numeri bianchi incisi nelle facce;
   alert esistenti invariati, alimentati dalla faccia che resta sopra.
   Tutti i tiri: armi, competenze V/S, tiri salvezza, sezione Dadi
   d4-d100 (d100 = decine+unita), danni delle armi e dello Schianto
   ultraterreno ora tirabili, PF di livello. Motore WebGL+fisica proprio,
   nessuna libreria esterna (offline ok); senza WebGL tiro immediato.
   v30: competenza inclusa nel colpire con le armi (Bastione/Astro/Artigli
   +9 = Forza +6 + competenza +3, Spezzamontagne +10 col +1 magico, danni
   senza competenza), scomposizione trasparente in Scheda → Azioni;
   tiri rapidi Dadi completi: armi, abilità con badge V/S, tiri salvezza
   con anello solo sui TS. Correzione una tantum marcatore
   weaponsProficiencyAt, idempotente anche dopo ripristino backup vecchio.
   v29: riparato il ripristino da GitHub («Unexpected end of JSON input»):
   sopra 1 MB l'API Contents restituisce content vuoto (backup ~1,6 MB con
   storia e foto party); ora il backup si legge grezzo (Accept raw) con
   ripieghi download_url/base64 ed errori in italiano chiaro, senza
   toccare i dati locali in caso di errore.
   v28: unico podcast dai diari di Irath in Diario → Podcast («Irath: i
   diari del drago nero», 15 minuti, link condivisibile in scadenza
   31/12/2026), tutti gli altri episodi rimossi dal diario una sola volta
   (marcatore podcastUnicoAt); file locali non cancellati, rimozioni di
   Andrea (Appunti/Fili aperti) rispettate.
   v27: Storia dettagliata di Irath nel Diario (Diario → Storia di Irath):
   prologo, 21 capitoli e appendici luoghi/fili aperti e allineamento
   sessioni da storia.js, inseriti una sola volta (marcatore
   storiaDettagliataAt) e modificabili; correzione occhio perso per prova
   di coraggio in cambio dell'alabarda Bastione; niente sezione «Oggetti e
   segni di Irath»; luoghi con mappe esistenti mantenuti.
   v26: foto party fornite da Andrea inserite nelle schede di Zarak, Thordak,
   Fiona, Enel, Loki, Otto, Hiril e Boreas (party-photos.js, JPEG ridimensionate
   lato lungo max 1200px senza ritaglio; inserimento una tantum come
   photoDataUrl salvata nel browser e nel backup JSON/GitHub, anteprima intera,
   cambi/rimozioni di Andrea rispettati). Stesso round: Diario ottimizzato
   (lore raggruppata Luoghi/Figure/Eventi/Oggetti/Fazioni/Titoli, party con
   Irath e Compagnia dei Sette prima e Boreas/alleati dopo, note per categoria
   o tag, ricerca senza accenti e multi-parola, filtri con conteggi, ordine
   Consigliato/Titolo/Più recenti/Più vecchie, testi lunghi con Leggi tutto,
   duplicati esatti rimossi una sola volta e possibili duplicati segnalati
   senza cancellare contenuti diversi).
   v25: schede party aggiornate (Hiril compagna della Compagnia e altri sette
   con dati noti, senza inventare) e foto caricabili per ogni scheda party
   (upload/cambia/rimuovi, anteprima intera senza ritaglio forzato, salvata
   nel browser e nel backup JSON/GitHub).
   v24: lore dalla chat Discord (8 voci di storia passata approvate da Andrea).
   v23: apertura grimorio nitida su PC/tablet, niente scorrimento laterale.
   v22: apertura grimorio in qualita 720p con poster e dissolvenza pulita.
   v21: animazione di apertura grimorio (video muto una volta per sessione,
   tap per saltare, apertura.js con video compresso incorporato).
   v20: scritte di spiegazione/formule di Tiri salvezza e Competenze nascoste
   di default (box compatti), visibili premendo la matita; Podcast spostati
   da Extra a Diario; tabella Progressione del Paladino rifatta allineata
   senza slide orizzontale (PE/Incanalare corretti, riga attuale evidenziata).
   v19: sincronizzazione bidirezionale tiri salvezza <-> competenze (pallino
   caratteristica e abilita si accendono a vicenda, eccezione singola
   spegnibile a mano resta), extra di caratteristica condiviso tra tiro
   salvezza e abilita (extra anello +2 resta solo sui tiri salvezza),
   malus -2 vista del Bastione lasciato scritto ma annotato come non piu
   applicato da quando Irath ha l'occhio/gemma di Lendys.
   v18: pallino nero su una caratteristica (tiri salvezza) sincronizzato con
   le abilita collegate di tutte le caratteristiche (eccezione singola
   possibile), formule da manuale con esempio numerico sotto Tiri salvezza e
   Competenze, piccola x per azzerare il bonus extra dell'anello.
   v17: bonus extra tiri salvezza trasparente (anello +2 attivabile, non
   incluso di default), competenza automatica dai pallini, badge V/S sulle
   abilità con tiro 2d20, ricerca Manuale con debounce (niente blocchi con
   query lunghe), Modalità sessione rimossa per ora (recap intatti).
   v16: sezione Podcast in Extra (campagna dal punto di vista di Irath e
   equipaggiamento/scheda, episodi modificabili con player e condivisione),
   valori di competenze e tiri salvezza modificabili con la matita, evento
   di Lendys nel Diario (gemma solare, divinità Lendys, titolo Occhiosole).
   v15: rimossa la striscia scura sotto il banner (giuramento nel sottotitolo
   del banner, PE nel box Livello).
   v14: box di nuovo opachi come prima, Gestisci come matita accanto al nome
   nel banner, riposo breve e lungo nella nuova tab Riposi della scheda,
   tab corte (Tratti, Extra) tutte in una riga senza slide orizzontale.
   v13: barra nera identica in tutte le pagine (Diario, Scheda, Manuale, Dadi,
   Extra, Indice a destra), Modalità sessione solo dall'Indice con tutti gli
   incantesimi usabili, statistiche per i tiri e dadi completi, Nuova
   sessione senza voci vuote.
   v11: Modalità sessione, Nuova sessione con modello recap, sincronizzazione
   GitHub all'apertura (avviso se il backup è più recente), correzioni scheda
   (+9 armi, competenze, preparati 6/6), famiglio con forme rapide e immagine,
   mappe illustrate per Sonno del Drago, Veridiana, Zahar, Glacis/Oros Vulk.
   Network-first per l'app shell: online arriva subito la versione nuova,
   offline si usa la cache. Le chiamate all'API GitHub vanno sempre in rete. */
const CACHE = "diario-irath-v63";
const ASSETS = [
  ".", "index.html", "styles-v63.css", "app-v63.js", "data.js?v=62", "party-photos.js?v=47", "storia.js?v=62",
  "manifest.webmanifest", "assets.js?v=47", "srd-search.js", "apertura.js?v=47", "assets/icon.svg",
];
/* v58: podcast.js e srd-pages.js NON sono precaricati: si scaricano solo
   premendo Ascolta / aprendo la sezione SRD, poi restano in cache runtime
   per l'uso offline. Il PDF SRD ufficiale richiede rete. */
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
  const fresh = /\.(?:html|js|css)$/.test(url.pathname) || url.pathname.endsWith("/");
  event.respondWith(
    fetch(event.request, fresh ? { cache: "no-store" } : undefined)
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
