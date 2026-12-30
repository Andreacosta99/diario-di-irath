# Diario di Irath

Diario interattivo D&D di Irath il distratto, paladino draconide: scheda, diario di campagna, storia, lore, party, inventario, incantesimi, dadi 3D, manuale e podcast.

- **Web app:** https://andreacosta99.github.io/diario-di-irath/
- Esiste anche come Space in Muse: le due copie sono identiche e vanno aggiornate insieme.
- I dati modificati nella web app si salvano nel browser del dispositivo; il backup automatico va in `dati/backup.json`.

## Struttura

### Root — la web app pubblicata

| File | A cosa serve |
|---|---|
| `index.html` | Pagina di partenza; richiama i file della versione attuale |
| `app-vNN.js` / `styles-vNN.css` | Codice e grafica della versione NN (il nome cambia a ogni versione per forzare l'aggiornamento sui dispositivi); `app.js`/`styles.css` sono copie uguali |
| `sw.js` | Service worker: funzionamento offline e aggiornamento della web app |
| `manifest.webmanifest`, `assets/icon.svg` | Installazione come app (PWA) |
| `data.js` | Dati di base: scheda, incantesimi, inventario, lore |
| `storia.js` | Storia di Irath (capitoli del Diario) |
| `party-photos.js` | Foto dei compagni di party |
| `assets.js` | Immagini e mappe incorporate |
| `apertura.js` | Video di apertura del grimorio |
| `podcast.js`, `podcast-1.js`, `podcast-2.js` | Audio del podcast «Irath: i diari del drago nero», caricato solo premendo Ascolta |
| `indice-manuale.json` | Indice di ricerca del Manuale del Giocatore 2024 (il PDF resta sul Drive del proprietario, qui non c'è) |
| `srd-pages.js`, `srd-search.js` | Pagine e ricerca dell'SRD 5.2.1 (licenza CC-BY-4.0) |

### `dati/`

- `backup.json` — backup automatico dei dati di gioco salvati dalla web app. Non sovrascriverlo a mano: è la copia più recente della scheda.

### `data/`

- `seed.json` — dati iniziali usati per popolare lo Space.

### `app-source/` — sorgenti dello Space Muse

Il codice originale da cui viene generata la web app:

- `client/src/` — interfaccia: `scheda.tsx` (scheda), `dadi.tsx`/`dadi3d.ts` (dadi 3D), `manuale.tsx` (Manuale e SRD), `podcast.tsx`, `famiglio.tsx`, `contenuti.tsx` (diario/lore/party), `paladin.ts` (regole del paladino), `spell-details.ts` (incantesimi)
- `server/src/` — azioni e contenuti lato server dello Space
- `drizzle/` — struttura del database dello Space
- `DATA-PLAN.md` — note di progetto e cronologia delle versioni

## Come funziona

1. Aprendo il link, `index.html` carica codice, grafica e contenuti; il service worker (`sw.js`) tiene una copia offline.
2. Le modifiche alla scheda si salvano nel browser; con il backup GitHub attivo vengono scritte in `dati/backup.json` e all'apertura la web app avvisa se il backup è più recente dei dati locali.
3. La pagina Manuale cerca nell'indice del Manuale del Giocatore e apre la lettura sul Drive del proprietario; l'SRD si legge direttamente nel Diario.
4. A ogni nuova versione cambiano i nomi `app-vNN.js`/`styles-vNN.css` e la cache in `sw.js`, e i file delle versioni vecchie vengono rimossi.

## v58 — Integrazione libri del Master (30/12/2026)

Passato giovanile di Irath e dettagli narrativi nuovi nei capitoli esistenti,
dossier compagni nelle schede party, con le esclusioni decise da Andrea.
Podcast invariato in questa versione.

## v58 — Cenere fredda visibile anche con dati locali (30/12/2026)

Integrazioni incluse in `storia.js` e seed, migrazione client idempotente che inserisce capitoli mancanti e salva subito lo stato migrato. Podcast invariato.

## v58 — Niente appendice, cenere fredda in testa al Capitolo 1 (30/12/2026)

Appendice e «Ciò che resta da fare» rimossi anche dai dati locali; Capitolo 1 intitolato al giorno della cenere fredda con testo all'inizio. Podcast invariato.

## v59 — Danni con bonus, padronanze, podcast aggiornato (30/12/2026)

Danni armi con Forza +6 (competenza solo a colpire): Bastione 1d10+6 più
attacco bonus del talento Maestro delle Armi su Asta (colpire +9, danni
1d4+6 contundente separati), Astro 1d8+6 + 1d6 freddo, Spezzamontagne
2d6+7, Artigli 1d4+6; alert con scomposizione. Sotto ogni arma proprietà
e padronanza SRD modificabili (Alabarda Doppio fendente, Spada lunga
Fiaccare, Maglio Rovesciamento). Podcast rigenerato dalla storia v58
(16 minuti e 45 secondi) come unico episodio.
