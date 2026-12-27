# Diario di Irath

Web app della campagna D&D di Andrea: scheda di **Irath, Occhiosole di Lendys**
(draconide paladino, Giuramento di Devozione), inventario, incantesimi da paladino,
diario delle sessioni, lore, party, manuale SRD 5.2.1 in italiano e dadi digitali.

È pensata per essere usata **in sessione dal telefono**, come app installabile,
senza server: si pubblica su **GitHub Pages** e funziona anche offline dopo la
prima apertura.

## Repository e indirizzo online

- Repository GitHub: **Andreacosta99/diario-di-irath**
  (https://github.com/Andreacosta99/diario-di-irath)
- Web app su GitHub Pages: **https://andreacosta99.github.io/diario-di-irath/**

Per pubblicare o aggiornare: carica nel repository **tutto il contenuto di
questa cartella** (`index.html` deve stare nella radice del repository,
inclusa la cartella `manuale/` con il PDF dell'SRD) e in **Settings → Pages**
scegli Source **Deploy from a branch**, Branch **main**, cartella **/ (root)**.
Dopo qualche minuto l'app aggiornata è online all'indirizzo qui sopra.

Non serve build: `index.html`, `styles.css`, `app.js` e `data.js` sono già pronti.

## Installarla sul telefono (Aggiungi alla schermata Home)

- **Android / Chrome:** apri l'indirizzo dell'app e tocca **Installa app**
  (pulsante in alto, oppure menu ⋮ → *Installa app*).
- **iPhone / Safari:** apri l'indirizzo, tocca **Condividi** →
  **Aggiungi alla schermata Home**.

L'app si apre a tutto schermo con l'icona di Irath e, grazie al service worker
(`sw.js`), dopo la prima apertura funziona **offline** in sessione.
Il manuale SRD incluso (`manuale/IT_SRD_CC_v5.2.1.pdf`, ~8,9 MB) viene messo
in cache alla prima apertura e da allora è consultabile anche offline.
Il collegamento al Manuale del Giocatore 2024 su Drive richiede invece la rete.

## Dati, salvataggio e backup

- I dati iniziali (scheda, 33 riassunti di sessione, party, lore) sono in
  `data/seed.json` e incorporati in `data.js`.
- Le modifiche fatte nell'app (PF, livello/PE, quantità inventario, incantesimi
  preparati, note, tiri contro morte, usi di Incanalare Divinità…) si salvano
  automaticamente nel browser del dispositivo (`localStorage`).
- In fondo alla pagina trovi **Esporta backup JSON** e **Importa backup JSON**:
  usali per spostare i dati tra telefono e computer o per conservarne una copia.
  «Ripristina dati iniziali» riporta tutto allo stato di partenza.

> Attenzione: i dati salvati vivono nel browser di quel dispositivo. Se cambi
> telefono o cancelli i dati del browser, importa l'ultimo backup JSON.

## Struttura del progetto

| Percorso | Cosa contiene |
| --- | --- |
| `index.html` | Pagina principale della web app (PWA) |
| `styles.css` | Stile in stile scheda digitale (pannelli bianchi, bordi rossi) |
| `app.js` | Logica: scheda, inventario, incantesimi, diario, manuale SRD, dadi, backup |
| `manuale/IT_SRD_CC_v5.2.1.pdf` | SRD 5.2.1 in italiano (405 pagine), manuale consultabile principale |
| `data.js` | Dati iniziali di Irath e elenco incantesimi, incorporati |
| `data/seed.json` | Gli stessi dati iniziali in JSON, leggibili e riutilizzabili |
| `manifest.webmanifest` | Manifest PWA («Diario di Irath», icone, tema) |
| `sw.js` | Service worker per l'uso offline |
| `assets/` | Icona di Irath (192/512 px, Apple touch) e ritratto |
| `app-source/` | Sorgenti completi dell'app originale (client React + server actions + migrazioni), come riferimento |

La cartella `app-source/` è la copia dei sorgenti dell'app Muse da cui questa
versione web è stata esportata: non serve per GitHub Pages e il suo
`package.json` fa riferimento al runtime Muse, quindi non è un progetto
Node autonomo. La versione pubblicabile e funzionante senza server è quella
nella radice.

## Avvio locale (per provare)

```bash
python3 -m http.server 8000
# poi apri http://localhost:8000
```

(Aprire `index.html` con doppio clic funziona per quasi tutto, ma
installazione PWA e offline richiedono HTTPS o `localhost`.)

## Manuale

La pagina **Manuale** usa come riferimento principale l'SRD 5.2.1 in italiano
incluso nel progetto (`manuale/IT_SRD_CC_v5.2.1.pdf`): visore incorporato,
apertura a tutto schermo, segnalibri rapidi (combattimento, condizioni,
paladino, incantesimi, equipaggiamento, riposi…), indice per capitoli con
rimando alla pagina e ricerca nel testo dal visore PDF. Il Manuale del
Giocatore 2024 su Drive resta collegato come riferimento secondario.

Quest'opera include materiale tratto dal System Reference Document 5.2.1
("SRD 5.2.1") di Wizards of the Coast LLC, disponibile all'indirizzo
https://www.dndbeyond.com/srd. Il SRD 5.2.1 è concesso in licenza ai sensi
della licenza di attribuzione 4.0 Internazionale di Creative Commons,
disponibile all'indirizzo https://creativecommons.org/licenses/by/4.0/legalcode.
