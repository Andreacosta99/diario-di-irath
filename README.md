# Diario di Irath

Web app della campagna D&D di Andrea: scheda di **Irath, Occhiosole di Lendys**
(draconide paladino, Giuramento di Devozione), inventario, incantesimi da paladino,
diario delle sessioni, lore, party, manuale SRD 5.2.1 in italiano e dadi digitali.

Ha la **stessa formattazione e tutte le funzionalità** dello Space Muse
«Diario interattivo D&D»: sfondo fantasy illustrato, barra antracite, box in
stile scheda digitale D&D Beyond allineati, scheda a tre colonne con pannello
a schede (Azioni, Incantesimi, Inventario, Caratteristiche e tratti,
Background, Note, Contenuti extra), campi modificabili e salvati ovunque,
livello/PE aggiornabile dal livello 1 al 20 con sezione «Novità» alla salita,
tracker PF con successi/fallimenti contro morte, riposi breve/lungo, tiri d20
cliccabili, Incanalare Divinità espandibile, tutti i 56 incantesimi da
paladino con dettaglio completo (futuri in grigio), inventario unico di 33
oggetti, ognuno espandibile con la descrizione dal manuale SRD (cosa fa,
come si usa, azione richiesta, peso e valore) e oggetti magici con cariche, diario con 33 sessioni,
party, lore, note e schizzi, progressione del paladino 1–20 e dadi digitali.
In **Diario → Podcast** ci sono le due serie audio (campagna dal punto di vista
di Irath; equipaggiamento e scheda) con episodi modificabili, player e pulsante
«Condividi / copia link». Dalla **v55** l'unico episodio dai diari,
«Irath: i diari del drago nero», sta in questo repository pubblico come il
backup: `podcast.js` carica in sequenza `podcast-1.js` e `podcast-2.js`
(MP3 ricompresso 48 kbps mono in data URI, diviso in due parti perché il
file unico supera il limite di caricamento GitHub) solo premendo Ascolta; la condivisione manda alla pagina stabile
https://andreacosta99.github.io/diario-di-irath/?v=55#podcast. I valori di competenze e tiri salvezza si correggono
a mano con la **matita** accanto ai titoli «Competenze» e «Tiri salvezza»
(ripristino dei valori calcolati incluso). Il **pallino nero su una
caratteristica** nei tiri salvezza accende in automatico le abilità collegate
di quella caratteristica (tutte le caratteristiche: es. Carisma ⇒ Inganno,
Intimidire, Intrattenere, Persuasione), spegnendolo le rimuove, e una singola
abilità si può spegnere come eccezione. Sotto Tiri salvezza e Competenze c'è la
**formula da manuale** con esempio numerico (tiro salvezza/prova = d20 +
modificatore di caratteristica + bonus di competenza se competente + altri
bonus/malus). Il bonus extra dei tiri salvezza (es. anello +2) è separato e
trasparente — non incluso finché non lo attivi con «Anello: +2 a tutti i tiri
salvezza», e si azzera con la piccola **×** accanto — e accanto a ogni abilità il badge
**V/S** segna vantaggio/svantaggio (il tiro diventa 2d20). La ricerca del
Manuale usa un debounce: query lunghe o digitazione rapida non bloccano più
la pagina. La **Modalità sessione è rimossa per ora** (i recap del Diario
restano tutti). Nel Diario, dopo Oros Vulk, c'è la
voce speciale «La notte in mongolfiera — Lendys» con la risposta di Irath e il
titolo Occhiosole di Lendys.

È pensata per essere usata **in sessione dal telefono**, come app installabile,
senza server: si pubblica su **GitHub Pages** e funziona anche offline dopo la
prima apertura.

## Repository e indirizzo online

- Repository GitHub: **Andreacosta99/diario-di-irath**
  (https://github.com/Andreacosta99/diario-di-irath)
- Web app su GitHub Pages: **https://andreacosta99.github.io/diario-di-irath/**

Per pubblicare o aggiornare: carica nel repository **tutto il contenuto di
questa cartella** (`index.html` deve stare nella radice del repository,
le immagini sono incorporate in `assets.js`/`assets/icon.svg` e il manuale SRD è collegato alla copia ufficiale) e in **Settings → Pages**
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
Il Manuale del Giocatore 2024 si legge dal Drive di Andrea. L'SRD secondario
si legge nel Diario come testo pagina per pagina (`srd-pages.js`, caricato
solo aprendo la sezione) e il PDF ufficiale resta apribile a tutto schermo.

## Dati, salvataggio e backup

- I dati iniziali (scheda, 33 riassunti di sessione, party, lore) sono in
  `data/seed.json` e incorporati in `data.js`.
- Le modifiche fatte nell'app (PF, livello/PE, quantità inventario, incantesimi
  preparati, note, tiri contro morte, usi di Incanalare Divinità…) si salvano
  automaticamente nel browser del dispositivo (`localStorage`).
- Nell'**Indice** (e in **Contenuti extra** della scheda) trovi **Esporta backup JSON** e **Importa backup JSON**:
  usali per spostare i dati tra telefono e computer o per conservarne una copia.
  «Ripristina dati iniziali» riporta tutto allo stato di partenza.

### Backup automatico su GitHub

Nella sezione **Backup GitHub** (Indice o Contenuti extra) puoi incollare una
volta un **token GitHub fine-grained** limitato a questo repository
(Settings → Developer settings → Fine-grained tokens → *Only select
repositories* → `Andreacosta99/diario-di-irath` → *Contents: Read and write*).
Il token resta **solo nel browser del dispositivo** (`localStorage`): non è
mai nel codice né nel repository, e puoi rimuoverlo in qualsiasi momento con
**Rimuovi token**.

Con il token presente, a ogni modifica la web app salva da sola (dopo ~5
secondi) il backup completo in **`dati/backup.json`** in questo repository
pubblico, con un commit datato: sono solo dati di gioco, visibili a tutti.
L'indicatore «Backup GitHub: salvato HH:MM / in corso / errore» mostra lo
stato; offline il backup resta in sospeso e riparte alla riconnessione.
**Salva ora su GitHub** forza un salvataggio immediato; **Ripristina da
GitHub** legge `dati/backup.json` (anche senza token, è pubblico) e, dopo
conferma, sostituisce i dati del dispositivo: è il modo per ritrovare la
scheda su un altro telefono o computer.

> Attenzione: senza token, i dati salvati vivono nel browser di quel
> dispositivo. Se cambi telefono o cancelli i dati del browser, importa
> l'ultimo backup JSON o ripristina da GitHub.

## Struttura del progetto

| Percorso | Cosa contiene |
| --- | --- |
| `index.html` | Pagina principale della web app (PWA) |
| `styles.css` | Stile identico allo Space: sfondo fantasy, barra antracite, box D&D Beyond |
| `app.js` | Logica: scheda, inventario con descrizioni dal manuale, incantesimi, diario, manuale SRD, dadi, backup JSON e backup automatico GitHub |
| `dati/backup.json` | Backup automatico dei dati di gioco, scritto dalla web app (compare al primo salvataggio con token) |
| `srd-pages.js` | Testo SRD 5.2.1 in italiano pagina per pagina (405 pagine), caricato solo aprendo la sezione SRD |
| `podcast.js`, `podcast-1.js`, `podcast-2.js` | Unico podcast dai diari di Irath, MP3 ricompresso in data URI diviso in due parti, caricato solo premendo Ascolta |
| `data.js` | Dati iniziali di Irath e elenco incantesimi, incorporati |
| `storia.js` | Storia dettagliata di Irath (prologo, 21 capitoli e appendici luoghi/fili aperti e allineamento sessioni), inserita una sola volta in Diario → Storia di Irath e modificabile; senza la sezione «Oggetti e segni di Irath», luoghi con mappe mantenuti |
| `party-photos.js` | Foto party fornite da Andrea (Zarak, Thordak, Fiona, Enel, Loki, Otto, Hiril, Boreas), JPEG ridimensionate senza ritaglio e inserite una sola volta nelle schede |
| `data/seed.json` | Gli stessi dati iniziali in JSON, leggibili e riutilizzabili |
| `manifest.webmanifest` | Manifest PWA («Diario di Irath», icone, tema) |
| `sw.js` | Service worker per l'uso offline (cache `diario-irath-v55`, network-first: online arriva subito la versione nuova) |
| `assets.js`, `assets/icon.svg` | Icona, ritratto e sfondo fantasy incorporati come data URI |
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

La pagina **Manuale** usa come riferimento principale il **Manuale del
Giocatore 2024** dal Drive di Andrea (8 parti, lettura senza download).
Sotto, l'**SRD 5.2.1 · riferimento secondario** è una sezione chiudibile:
segnalibri rapidi, testo leggibile pagina per pagina con precedente/
successiva e «vai a pagina», indice per capitoli, ricerca nel testo e
pulsante per il PDF ufficiale a tutto schermo. Il visore non usa più
l'iframe con `#page`, che Safari ignorava mostrando pagina 1.

Quest'opera include materiale tratto dal System Reference Document 5.2.1
("SRD 5.2.1") di Wizards of the Coast LLC, disponibile all'indirizzo
https://www.dndbeyond.com/srd. Il SRD 5.2.1 è concesso in licenza ai sensi
della licenza di attribuzione 4.0 Internazionale di Creative Commons,
disponibile all'indirizzo https://creativecommons.org/licenses/by/4.0/legalcode.
