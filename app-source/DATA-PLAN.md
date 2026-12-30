# Data Plan

## Context provenance
- `Questa é la mia scheda di d&d` + Instagram reel link (verbatim request; concept inspiration only — no proprietary text/design copied, only the general idea of an interactive campaign journal)
- User-supplied character sheet PDF `workspace/user/files/FFAF88F4-7813-468C-858C-C24AB2C96CF6-IRATH scheda.pdf` (7 pages, read visually by main agent; all character stats, weapons, spells, equipment, coins in the artifact come verbatim from this sheet: Irath il distratto, draconide paladino liv. 5, Giuramento di Devozione, CA 19, PF 60, FOR 22/DES 12/COS 14/INT 8/SAG 8/CAR 16, etc.)
- Main-agent verified context message: sections (Copertina, Indice, Irath, Sessioni/Recap, Lore e luoghi, Personaggi e party, Note e schizzi, Equipaggiamento e incantesimi), persistent CRUD, sketch canvas, resource tracker with long rest, 3 themes, empty states with no invented recap/lore/party.
- No recap, lore, places, or party members were supplied: those sections start empty with elegant invitations to add the first entry.

## Tested sources
### User cover image
**Used by**: Copertina page and Irath page (build-time asset, imported by client)
**Test command**: `ls -lh ~/workspace/dnd-irath/irath-cover.png && gm identify ~/workspace/dnd-irath/irath-cover.png`
**Sample output**: `PNG 1240x1755` 3.5MiB; visually verified: Irath in armor on parchment with title IRATH IL DISTRATTO
**Processing**: Copied into `client/src/assets/irath-cover.png`, imported, shown undistorted (object-contain / natural aspect). No remote images.

## Edit 2026-12-26 — paladin reference + fully editable sheet
- User reference: Manuale del Giocatore 2024 in his Drive, https://drive.google.com/file/d/1NRRBVvQsblqrutjZb4b1pYpNNsPFkalF/view?usp=drivesdk (verbatim URL from request). Only spell/feature names, levels and tables are used, with short original Italian summaries written for this artifact — no manual descriptions copied. Verified spell lists (levels 1-5), Oath of Devotion spells, progression 1-20, slot/prepared/channel table supplied in the parent agent's verified-details message.
- Character sheet is now fully editable and persisted (`character_json` on `diary_state`, migration 0003 adds slots3-5, hp_temp, character_json): all scalar fields, abilities (modifier auto), coins, and add/edit/delete lists (weapons, equipment, features, traits, feats, resistances, custom spells), prepared-spell toggles. Initial values remain Irath's sheet data. Level drives locked/dark styling and suggested slots/prepared/channel; level changes adjust remaining resources without wiping used ones.

## Long-term data behavior
- **Refresh policy**: None — no external/live data. All content is user-entered, from the supplied sheet, or the static paladin reference data above.
- **Growth**: User adds session recaps, lore entries, party characters, free notes; sketch strokes, tracker/theme state and the whole editable character sheet persist in DB via server actions.
- **Ordering**: Entries newest-first by creation; sessions show user-entered date text.
- **Time semantics**: Session date is free text/date entered by user; created_at is an instant rendered viewer-local if shown.

## Rejected approaches
- **Tried**: Embedding/scraping the Instagram reel
  **Why rejected**: User asked for something *like* it, not to embed it; main agent instructed to take only the general concept. No embed shipped.
- **Tried**: Seeding example sessions/lore/party
  **Why rejected**: Would invent campaign history Andrea never supplied; empty states instead.

## Edit 2026-12-26 — sheet-style redesign
- Character page redesigned to evoke Andrea's D&D 2024 paper sheet layout (header name + background/class/species/subclass/level grid, ability column with scores/modifiers/saves/skills and proficiency dots, proficiency bonus + heroic inspiration, AC shield, HP, hit dice, death saves, weapons table, class features/species traits/feats, equipment training, portrait/appearance, equipment + coins MR/MA/ME/MO/MP); spell page gets spellcasting header boxes, slot pips and a prepared-spells table. No official assets copied; layout only.
- New persisted character fields inside `character_json` with zod defaults so existing saved sheets parse unchanged: `inspiration`, `deathSaves`, `saveProficiencies` (default Saggezza + Carisma, paladin saves), `skillProficiencies` (default empty — dots left for Andrea to mark, no invented skills), `trainingProficiencies` (default paladin armor/shield/weapon training). Inline editing in the boxes plus the existing full form; all previous data/functions preserved.

## Edit 2026-12-26 — layout fedele alla scheda cartacea
- Andrea: «sembra molto generata con l'AI, ottimizza il layout, sii fedele alla scheda». Riferimenti visivi: `workspace/dnd-irath/scheda-pagina-2.png` (prima pagina compilata), `scheda-pagina-3.png` (incantesimi/aspetto/equipaggiamento/monete), `scheda-pagina-4.png` (note); usati solo come modello di layout/proporzioni, nessuna immagine della scheda incorporata nel prodotto.
- Scheda e incantesimi diventano un foglio unico avorio sempre chiaro (`.paper`, inchiostro su avorio anche con rilegature scure): riquadri rettangolari con bordo sottile, etichette stampate piccole in maiuscolo, valori in font manoscritto (Caveat), griglia densa come la scheda vera (intestazione nome/background/classe/specie/sottoclasse, livello in cerchio, CA a scudo, PF correnti/temporanei/massimi, dadi vita, tiri contro morte a rombi; caratteristiche in due colonne con modificatore in cerchio, pallini e valori sottolineati; armi/privilegi/tratti/talenti in tabelle a filetti; monete MR MA ME MO MP; seconda pagina con caratteristica/modificatore/CD/bonus, slot a rombi, tabella preparati, elenco completo denso con sbloccati in inchiostro e da sbloccare in grigio). Niente gradienti, card flottanti, badge o pulsanti pillola; controlli di modifica quasi invisibili, «Aggiungi» come riga testuale. Tutte le funzioni e i dati salvati invariati; nessuna modifica a schema/azioni.

## Edit 2026-12-27 — reference scheda digitale
- Andrea ha fornito una reference precisa (`workspace/dnd-irath/reference-scheda-ddb.png`, screenshot di una scheda personaggio digitale in stile D&D Beyond) chiedendo che la scheda appaia così. Reference usata solo come modello visivo/strutturale: nessun logo/marchio né asset copiato, componenti ricreati con CSS/SVG propri, etichette in italiano corretto. I dati restano quelli salvati di Irath livello 5 (non quelli livello 1 dello screenshot).
- Nuova scheda: barra superiore antracite con avatar/nome/GESTISCI e pulsanti RIPOSO BREVE (recupera 1 Incanalare Divinità) e RIPOSO LUNGO; sfondo fantasy d'ambiente generato per l'occasione (`client/src/assets/scheda-bg.webp`, biblioteca cremisi, nessuna persona/testo/logo) con stemma SVG originale a sinistra su desktop; pannelli bianchi con bordo rosso; box caratteristiche con modificatore e punteggio in ovale, competenza/velocità/ispirazione/Punti Ferita con guarigione-danni; colonne Tiri salvezza/Sensi/Competenze e formazione, Competenze (18 abilità), Iniziativa esagonale/CA a scudo/Difese-Condizioni e pannello a schede AZIONI/INCANTESIMI/INVENTARIO/CARATTERISTICHE E TRATTI/BACKGROUND/NOTE/CONTENUTI EXTRA che riusano contenuti e funzioni esistenti (incantesimi 1-5 con futuri in grigio, progressione 1-20, diario/sessioni/lore/party/note/schizzi, temi). Tiri 1d20 cliccabili su abilità/tiri salvezza/attacchi/iniziativa con risultato in toast.
- Nuovi campi persistiti dentro `character_json` con default zod (schede salvate invariate): `conditions` (condizioni attive aggiungibili), `breathUses` (usi Soffio d'Acido), `smiteFreeUsed` (lancio gratuito Punizione divina); il riposo lungo li ripristina insieme ai tiri contro morte.

## Edit 2026-12-27 — QA interfaccia, livello/PE, testi completi incantesimi
- Andrea: interfaccia «un po' buggata», sezione livello e punti esperienza, testo completo di tutti gli incantesimi da manuale.
- QA layout desktop/mobile: barra superiore compatta senza duplicazioni, ovali punteggio con spazio verticale dedicato, box PF con tiri contro morte su una riga, tab a capo su mobile e scorrevoli con sfumatura indicativa su desktop, tabella attacchi fluida (colonne solo su pannello largo), campo condizioni leggibile, nomi abilità interi, toast tiro entro lo schermo, pannello a schede più in alto su mobile.
- Livello/PE: nuovo campo `experiencePoints` in `character_json` con default zod 6.500 (soglia livello 5) per le schede già salvate; pannello dedicato con livello modificabile, PE formattati e modificabili, soglia successiva, barra di avanzamento, PE mancanti, campo «+ PE» e pulsante «Sali di livello» (mai automatico) quando la soglia è raggiunta. Soglie standard 1-20 in `paladin.ts`; al cambio di livello il server adegua competenza, CD/attacco incantesimo (delta), Dadi Vita, slot e risorse esistenti. PE anche in Background, modulo Gestisci e tabella progressione.
- Incantesimi: `client/src/spell-details.ts` con scheda completa per tutti i 56 incantesimi da paladino 1°-5° (tempo, gittata, componenti con materiali/costi, durata, concentrazione/rituale, tiro salvezza/attacco, effetto dettagliato con numeri e condizioni, potenziamento con slot superiore), descrizioni originali in italiano basate sulle regole 2024, nessuna copia verbatim del manuale. Riga cliccabile che espande il dettaglio; ricerca anche nel testo dell'effetto; rombo Preparato e grigio dei futuri invariati, testo consultabile anche da bloccati.

## Edit 2026-12-27 — stemma a destra e diario unificato in stile scheda digitale
- Andrea approva la direzione e lo sfondo: proporzioni della scheda mantenute invariate (stessa griglia, box, colonne, pannello a schede).
- Stemma sostituito con un grande scudo araldico originale in SVG sul lato DESTRO dello sfondo (bordo metallico oro/acciaio, campo cremisi scuro, drago alato stilizzato, raggi, rivetti, gemma), dietro i pannelli, senza intercettare clic; ridotto e sfumato su mobile. Nessun logo/asset proprietario copiato.
- Tutto il diario nello stesso stile: sfondo fantasy a tutto schermo, barra superiore antracite con avatar/nome e pulsanti scuri bordati di rosso, pannelli bianchi con bordo rosso, tab e pulsanti rossi/grigi, campi bianchi con focus rosso — applicato a copertina, indice, sessioni/recap, lore e luoghi, party, note libere e schizzi, incantesimi/equipaggiamento, progressione, form di modifica e contenuti extra. Rimossi i resti di stile pergamena/foglio avorio dalle pagine secondarie.
- Il selettore «Sfondo del diario» (ex rilegatura) ora tinge lo sfondo: Classico, Cremisi e oro, Nero draconico; i valori salvati (`pergamena`/`cremisi`/`nero`) restano gli stessi. Dati e funzioni invariati.

## Edit 2026-12-27 — niente stemma, sfondo visibile, novità di livello, dadi digitali
- Andrea: rimuovere lo stemma, sfondo più visibile, proporzioni dei blocchi ottimizzate, sezione novità al salire di livello, pagina dadi digitali per la sessione.
- Stemma SVG eliminato del tutto; sfondo fantasy con luminosità/contrasto aumentati e sola vignettatura leggera ai bordi; contenitore centrato senza margine riservato allo stemma. Prima riga scheda con altezze uniformi (box caratteristiche/competenza/velocità/ispirazione/PF allineati, guarigione/danni compatti in orizzontale), colonne e gap uniformi, pannelli secondari affiancati alle larghezze intermedie.
- Novità di livello: nuovo campo `levelNews` in `character_json` (default null, schede salvate invariate) impostato dal server a ogni aumento di livello (pulsante «Sali di livello» o cambio manuale). Pannello «Novità del livello X» con privilegi nuovi, diff di competenza/preparati/slot/Incanalare/Imposizione/Dadi Vita, nuovo livello di incantesimi, sempre preparati appena ottenuti, scelte da fare e aumento PF suggerito (media 6+mod COS o tiro 1d10+mod COS) applicabile con pulsante, mai automatico. Chiusura salvata e riapribile dalla sezione Livello/PE, che mostra anche l'anteprima «Al prossimo livello: …». Dati ricavati dalla progressione paladino già presente (`levelChanges` in `paladin.ts`).
- Pagina «Dadi digitali» (`client/src/dadi.tsx`), raggiungibile da barra superiore, indice e contenuti extra: d4/d6/d8/d10/d12/d20/d100 con forme SVG riconoscibili, quantità, modificatore, vantaggio/svantaggio sul d20, animazione breve (rispetta prefers-reduced-motion), totale grande, singoli dadi, 20/1 naturale evidenziati, cronologia di sessione con formula e ora e pulsante svuota, tiri rapidi di Irath (iniziativa, attacchi, attacco incantesimo, tiri salvezza) con i bonus salvati correnti. Cronologia solo di sessione, nessun nuovo dato persistito.

## Edit 2026-12-27 — icona, titolo, inventario, oggetti magici, sessioni/party/lore
- Fonte: `workspace/dnd-irath/contenuti-andrea-2026-12-27.md` (materiale fornito da Andrea, deduplicato dal main agent: sessioni incollate due volte importate una sola volta) e icona `workspace/dnd-irath/irath-icona.png` (1024×1024, copiata in `client/src/assets/irath-ritratto.jpg` e ritaglio volto/busto `irath-icona.jpg`, usata in barra superiore, copertina, Background e voce party di Irath).
- Titolo «Irath, Occhiosole di Lendys» in barra, copertina, indice, Background (sezione Titolo modificabile) e Difese (riduzione 5 radioso / +5 necrotico-oscuro).
- Inventario: 18 oggetti in 4 categorie con quantità e valore unitario modificabili e totale calcolato (132 mo e 12 ma dalla somma delle voci elencate; il file indicava 137 mo, ma le singole voci sommano 132). Monete non scalate automaticamente.
- Oggetti magici e tratti: 8 schede espandibili (Spezzamontagne, Sigillo, Bracciali, Pettorale, Bastione, Astro, Medaglione, Drago senza Ali) in Inventario e Caratteristiche, con rarità, sintonizzazione, bonus/malus, interruttore «bonus già incluso nella scheda» (nessuna riapplicazione automatica a caratteristiche/CA/TS), cariche tracciabili (Bastione 1/riposo lungo, Astro 1/riposo breve, Sigillo usi = mod. Carisma/giorno) ricaricate da riposo breve/lungo, nota modificabile (tensione Drago senza Ali / Volo Draconico segnalata, nulla rimosso). Spezzamontagne aggiunto agli attacchi; note di Bastione/Astro aggiornate.
- Importazione idempotente `importContenutiAndrea` (post-submit): 33 riassunti sessioni in ordine cronologico (domande aperte + 25/03/2026 → 23/12/2026 Oros Vulk, autore VARYANON), 9 voci party (Compagnia dei Sette + Hiril e Boreas), 26 voci lore/luoghi e figure derivate solo dai riassunti; ricercabili e modificabili. Nuovi campi in `character_json` con default zod (`title`, `inventory`, `magicItems`): dati salvati precedenti intatti.

## Aggiornamento 2026-12-27 (inventario unico, titolo, icona)
- Inventario unico continuo stile D&D Beyond: equipaggiamento precedente + 18 oggetti comuni + oggetti magici espandibili in una sola lista (deduplicati), filtri per categoria (Armi e armature, Oggetti magici, Consumabili, Accampamento e cavalcatura, Strumenti, Altro), ricerca, conteggio voci, colonne nome/categoria/quantità con +/−/valore unitario/indossato-sintonizzato/note. Rimossa l'intestazione «Inventario · oggetti e valori / Valore totale…». Categorie legacy normalizzate in lettura e dall'azione post-submit.
- Dati confermati da Andrea: 3.911 MO (in evidenza in inventario, altre monete modificabili), 11.110 PE (livello 5, soglia 14.000), Armatura a piastre aggiunta (CA base 18, pesante, Forza 15, svantaggio Furtività, interruttore Indossata, calcolo potenziale 22 con scudo/Difesa/Pettorale; CA in scheda non cambiata automaticamente). Azione idempotente `applicaDatiInventario` come post-submit.
- Titolo interamente modificabile (completo, affisso, suffisso, bonus, malus, descrizione) con storico dei titoli precedenti modificabile/eliminabile/ripristinabile; nuovi campi `title.description`/`title.history` con default zod. Difese leggono bonus/malus dal titolo.
- Icona: nuovo ritaglio più largo da `workspace/dnd-irath/irath-icona.png` (720×720 da +190+0, volto e corna interi) in `irath-icona.jpg`, cornici avatar 48px con `object-position` sul soggetto in alto a destra.

## Edit 2026-12-27 — leggibilità, allineamento, Incanalare, manuale, niente ripetizioni
- Andrea: inventario illegibile, blocchi scheda sfalsati (anche successi/fallimenti), Incanalare Divinità espandibile e chiaro con incantesimi preparati, rimuovere ripetizioni, scheda aggiornabile per tutti i livelli 1-20, manuale consultabile fuori dalla scheda, poi accesso web/GitHub senza perdere nulla (web app PWA installabile su GitHub Pages).
- Inventario ridisegnato: tipografia più grande e contrasto pieno, righe ariose alternate con separatori netti, colonne quantità/valore/stato/note allineate su desktop, nome a tutta larghezza e dettagli sotto su mobile; ricerca e filtri più grandi.
- Blocchi scheda allineati: prima riga a altezze uniformi (caratteristiche/competenza/velocità/ispirazione/PF), iniziativa e CA stessa altezza, successi/fallimenti contro morte in due colonne contenute con pallini grandi e contatore nel box PF.
- Incanalare Divinità: sezione espandibile in Azioni con usi cliccabili, CD, ricarica riposi, opzioni 2024 in parole semplici (Percezione del divino, Arma sacra, Rimprovero dell'empio, Scacciare i nemici dal liv. 9 bloccato prima) con azione/bersaglio/durata/effetto, pulsante Usa che consuma un uso e lascia promemoria dell'effetto attivo salvato (`channelActive`, azzerato dal riposo lungo), più incantesimi preparati ora. Nessuna opzione «recupera slot»: non prevista per il paladino 2024.
- Ripetizioni rimosse: pagina «Incantesimi ed equipaggiamento» duplicata sostituita dalla pagina Manuale; oggetti magici solo in Inventario (non più anche in Caratteristiche); progressione solo nella sua pagina/Manuale; editor armi solo in Azioni; slot solo in Incantesimi; preparati solo nella sezione Incanalare; tab Note con sole note/schizzi (sessioni/lore/party nelle loro pagine); livello/PE/lingue/velocità non più duplicati in Background; selettore sfondo solo nell'indice. Server: deduplica liste a ogni salvataggio e azione idempotente `rimuoviRipetizioni` (post-submit) per voci diario identiche e doppioni in scheda.
- Tutti i livelli 1-20: salita di livello aggiunge in scheda i privilegi dei livelli raggiunti (una volta ciascuno), oltre a competenza/CD/attacco/Dadi Vita/slot/risorse/novità/anteprima già generici; opzioni Incanalare e incantesimi sbloccati in base al livello.
- Manuale fuori dalla scheda: voce Manuale in barra superiore, indice e contenuti extra; apertura del Manuale del Giocatore 2024 dal Drive di Andrea (https://drive.google.com/file/d/1NRRBVvQsblqrutjZb4b1pYpNNsPFkalF/view?usp=drivesdk, URL fornito da Andrea) in nuova scheda e visore incorporato opzionale, più indice rapido ricercabile in riassunti originali (azioni, condizioni, riposi/tiro contro morte, Incanalare, promemoria paladino, tutti gli incantesimi con rimando alle schede complete).
- Progetto web/GitHub preparato in `workspace/dnd-irath/github-project/`: web app statica PWA pubblicabile su GitHub Pages (index.html, manifest «Diario di Irath», icone PNG 192/512 e Apple touch dall'icona di Irath, service worker offline, salvataggio localStorage, esporta/importa backup JSON, istruzioni Aggiungi alla schermata Home), dati esportati in `data/seed.json`/`data.js` (scheda liv. 5, 11.110 PE, 3.911 MO, 68 voci diario), sorgenti completi in `app-source/`, README con istruzioni. Nessun segreto/token. Creazione repository e caricamento su GitHub a cura del main agent.

## Edit 2026-12-27 — manuale SRD 5.2.1 italiano come riferimento principale
- Andrea ha fornito `IT_SRD_CC_v5.2.1.pdf` (SRD 5.2.1 italiano, CC-BY-4.0, 405 pagine, 8,9 MB; copia in `workspace/dnd-irath/manuale-srd-it.pdf`) chiedendo di usarlo come manuale consultabile, e ha creato il repository pubblico Andreacosta99/diario-di-irath per la web app (Pages: https://andreacosta99.github.io/diario-di-irath/).
- Pagina Manuale fuori dalla scheda: SRD principale incorporato come asset (`client/src/assets/IT_SRD_CC_v5.2.1.pdf`), visore PDF integrato (PdfViewer SDK) con salto a pagina, apertura a tutto schermo alla pagina scelta, segnalibri rapidi (combattimento pag. 14, condizioni 206, paladino 70, Giuramento di Devozione 73, incantesimi 118/121, equipaggiamento 101, riposi 213, danni/PF 18), indice per capitoli con rimando a pagina (pagine verificate sull'indice e sul testo del PDF: pagina stampata = pagina PDF), ricerca nell'indice/regole rapide e rimando «Cerca nel PDF» (#search) per la ricerca nel testo completo. Regole rapide e incantesimi restano; Manuale del Giocatore 2024 su Drive declassato a riferimento secondario (solo collegamento, niente più visore Drive).
- Attribuzione CC-BY-4.0 come richiesta a pagina 1 del documento, in pagina Manuale, nel README del progetto GitHub e nella pagina Manuale della PWA.
- Progetto `workspace/dnd-irath/github-project/` aggiornato: PDF copiato in `manuale/IT_SRD_CC_v5.2.1.pdf`, pagina Manuale PWA con visore incorporato/segnalibri/indice/attribuzione, service worker v2 (SRD in cache alla prima apertura, poi offline; niente risposte parziali in cache), README con repository Andreacosta99/diario-di-irath e URL Pages, sorgenti `app-source/` sincronizzati. Dati di Irath invariati.
- Correzione Andrea (stesso aggiornamento): nomi inventario interi su una riga (nome a tutta larghezza con stato/elimina a destra su desktop, dettagli quantità/valore/note sotto compatti; su mobile nome a tutta larghezza e dettagli sotto), verificati i nomi più lunghi a 390px e desktop. Box scheda più fedeli alla reference D&D Beyond fornita da Andrea: pannelli bianchi bordo rosso sottile 1px, angoli quasi squadrati/tagliati sui box caratteristica, intestazioni piccole maiuscole grigie, valori grandi neri, ovali/esagono iniziativa/scudo CA invariati, tab sottolineatura rossa attiva, tabelle righe sottili con intestazioni grigie, pulsanti rossi pieni per azioni principali; niente decorazioni fantasy aggiuntive né gradienti. Stili applicati anche alla PWA in `workspace/dnd-irath/github-project/` (pannelli, box caratteristica/statistiche, intestazioni tabella, nomi inventario nowrap, quantità compatta).

## Edit 2026-12-27 — descrizioni inventario dal manuale + backup GitHub pubblico
- Andrea: «fallo pubblico non è un problema sono solo dati di gioco, inoltre per tutti gli oggetti dell'inventario aggiungi la descrizione dal manuale condiviso».
- Descrizioni: tutti i 33 oggetti dell'inventario unico espandibili toccando la freccia accanto al nome (nomi sempre su una riga, ricerca/filtri invariati, ricerca anche nel testo delle descrizioni). 26 oggetti comuni/equipaggiamento con scheda dal manuale condiviso (`client/src/oggetti-descrizioni.ts`: tipo, cosa fa, come si usa con azione richiesta e numeri/effetti, peso e valore di listino; testi originali in italiano basati su SRD 5.2.1 italiano fornito da Andrea, capitolo Equipaggiamento pagg. 101-114, e Manuale del Giocatore 2024 come riferimento; ricerca per nome normalizzato con alias, es. Pozione di Cura = guarigione 2d4+2 azione bonus, acqua santa 2d8 radiosi, manette CD 13/20/25, triboli/sfere, armature/scudo con CA/forza/furtività/pesi). Oggetti senza regola propria dichiarati onestamente (carbone/scarti, gallette di lichene, ampolla piena con contenuto da confermare col DM). 7 oggetti magici: schede di campagna esistenti mantenute, aggiunta riga «Come si usa» a ciascuna. Oggetti aggiunti a mano senza scheda: messaggio onesto con rimando al campo Note.
- Nota in Contenuti extra dello Space: link alla web app e spiegazione del backup GitHub (token solo sul dispositivo).
- Web app `workspace/dnd-irath/github-project/`: stesse descrizioni in `app.js` (catalogo per nome con alias), righe tutte espandibili, «Come si usa» anche nelle schede magiche; descrizioni aggiunte a `data/seed.json`/`data.js` (26 oggetti) e merge per nome in `normalizeState` per i dati già salvati sul dispositivo (riempie solo descrizioni mancanti, non sovrascrive modifiche locali).
- Backup automatico GitHub pubblico nella web app: sezione «Backup GitHub» (Indice e Contenuti extra) con campo token fine-grained (solo repo Andreacosta99/diario-di-irath, Contents read/write) salvato solo in localStorage del dispositivo, mai nel codice/repo, istruzioni per crearlo, pulsanti Salva ora su GitHub / Ripristina da GitHub (lettura pubblica di `dati/backup.json` anche senza token, conferma prima di sovrascrivere) / Rimuovi token. Con token: a ogni salvataggio locale, debounce ~5 s, PUT `api.github.com/repos/Andreacosta99/diario-di-irath/contents/dati/backup.json` con sha corrente (retry su conflitto), commit datato, indicatore «Backup GitHub: salvato HH:MM / in corso / errore / in sospeso»; offline segna in sospeso e riprova alla riconnessione. Service worker cache v5. Nessun token reale incluso; verificato con mock dell'API GitHub in sandbox.

## Aggiornamento 2026-12-27 — ricerca manuale e Famiglio

- Ricerca nel manuale: indice termine→pagina generato localmente dal testo estratto
  (`pdftotext`) dell'SRD 5.2.1 italiano fornito da Andrea (CC-BY-4.0, stesso PDF già
  in `client/src/assets/IT_SRD_CC_v5.2.1.pdf`): `client/src/srd-search-index.ts`
  (caricato al bisogno) e copia web `srd-search.js`. Nessuna fonte esterna nuova;
  i risultati aprono il visore alla pagina (`#page=`), segnalibri e indice invariati.
- Sezione Famiglio (Fido destriero, liv. 5): regole e valori base riassunti in parole
  originali dall'SRD 5.2.1 (Trova cavalcatura sempre preparato; cavalcatura
  ultraterrena CA 10+slot, PF 5+10×slot). Nome/forma vuoti da compilare, nessuna
  invenzione; stato salvato in `character.familiar` (default per schede esistenti).

## Edit 2026-12-27 — le 7 migliorie (sincronizzazione, sessione, correzioni, famiglio, mappe, recap rapido, pulizia)
- Fonte più recente letta prima di modificare: backup pubblico aggiornato da Andrea https://raw.githubusercontent.com/Andreacosta99/diario-di-irath/main/dati/backup.json (character/entries/state). Dati già lì e rispettati: preparati 6/6 scelti da Andrea (Benedizione, Cura ferite, Eroismo, Favore divino, Preghiera di guarigione, Ristorare inferiore), CA 21, 3.911 MO + 45 MR, 11.110 PE, PF 60/60, slot 4×1°+2×2°, famiglio senza nome/forma (valori slot 2°), nessuna mappa caricata, competenze abilità ancora vuote, armi a +6/+7. In conflitto vince il backup per i dati di gioco; NON sovrascritti: famiglio, mappe, note, inventario, oggetti magici, titolo (testi Space più completi mantenuti), schizzo.
- Allineamento una tantum `allineaBackupECorrezioni` (post-submit, marcatore `backupAlignedAt` in character_json, mai riapplicato): armi +9 (Forza +6 + competenza +3), Spezzamontagne +10; competenze Atletica/Storia/Religione/Intimidire; preparati del backup aggiunti se mancanti; CA 19→21; monete/PE/PF/slot/Imposizione/Incanalare dal backup; deduplica liste e voci diario identiche (in sandbox: 0 voci rimosse, nessun duplicato evidente). Stesse correzioni in web app via normalizeState con marcatore e seed aggiornato.
- Sincronizzazione web app: all'apertura controlla dati/backup.json su GitHub; se più recente dei dati locali (campo `savedAt` aggiunto ai nuovi backup, compatibile con i vecchi che ne sono privi; per quelli confronto contenuto/hash già visto) avvisa con banner e offre ripristino con un tocco, mai automatico; dopo il ripristino il backup automatico continua. Timestamp locale in localStorage separato. Nello Space nota di stato in Extra → backup.
- Modalità sessione (Space `client/src/sessione.tsx`, web app `sessionePage`): PF/temp, CA/iniziativa, slot e Incanalare a rombi, Imposizione, attacchi cliccabili 1d20, preparati con avviso se mancano, condizioni aggiungi/rimuovi, dadi rapidi, riposi; dal banner, Indice ed Extra. Stessi dati salvati della scheda.
- Nuova sessione rapida: pulsante in Diario→Sessioni, Indice, Extra e Modalità sessione; crea recap con data di oggi e modello (luoghi, eventi, bottino, PE, domande aperte).
- Famiglio: nome/forma vuoti nel backup, nessuna invenzione; forme a scelta rapida (cavallo da guerra/tiro, alce, cammello, lupo feroce, orso bruno; CA/PF da slot SRD) e immagine caricabile ridimensionata (`familiar.image`, default vuoto per schede esistenti).
- Mappe luoghi chiave: 4 illustrazioni fantasy originali generate per l'occasione (Sonno del Drago, Veridiana/Foresta di Smeraldo, Zahar, Distesa di Glacis/Oros Vulk), in `client/src/assets/mappa-*.jpg` e `assets/` della web app; mostrate nelle voci Lore corrispondenti finché Andrea non carica una sua mappa, che ha sempre precedenza e non viene mai sovrascritta.
- Web app `workspace/dnd-irath/github-project/`: stesse funzioni, service worker cache v11, sorgenti `app-source/` sincronizzati. `dati/backup.json` NON toccato.
- Punto di ritorno (Andrea, 2026-12-27): copia locale `workspace/dnd-irath/rollback-2026-12-27-1644/` (web app + backup.json) e commit GitHub 16d802a7455302401ec702c45e825bc5c022b750 salvati dal parent; per tornare indietro ripristinare quei file e il backup.json, Space alla versione precedente. Modifiche non distruttive e compatibili con backup vecchi.

## Edit 2026-12-27 — box trasparenti, sessione solo da Indice, barra uniforme
- Box/pannelli con fondo bianco ~88-92% opaco (niente blur, per non appesantire tablet): sfondo fantasy più visibile tra i box, testo sempre leggibile.
- Barra nera identica in tutte le pagine (componente unico `topbar.tsx`): Diario, Scheda, Manuale, Dadi, Extra, Indice sempre a destra; pagina attiva evidenziata senza spostamenti; sotto 820px riga da sei pulsanti con etichette intere. Gestisci e riposi spostati in una riga sotto la barra nella Scheda.
- Modalità sessione raggiungibile solo dall'Indice (rimosse scorciatoie da barra ed Extra). Dentro: PF/condizioni, slot/Incanalare/Imposizione, statistiche cliccabili (valori chiave, caratteristiche, tiri salvezza, abilità, vantaggio/svantaggio), attacchi, tutti gli incantesimi usabili (preparati 6 + sempre preparati di Giuramento, Punizione divina e Trova cavalcatura = 12 al liv. 5) con livello, fonte, scelta slot/potenziamento, lancio che consuma slot, rituale e lanci gratuiti, dettagli espandibili, e dadi digitali completi incorporati.
- Nuovo campo personaggio `steedFreeUsed` (default false, ripristinato dal riposo lungo): lancio gratuito di Trova cavalcatura tracciato come quello di Punizione divina; anche l'evocazione dalla tab Famiglio lo usa prima dello slot. Da rispecchiare nella web app GitHub insieme al resto (cache SW da incrementare, `assets.js` intatto).
- «Nuova sessione» non crea più voci vuote: apre una bozza non salvata (titolo/data/modello); la voce nasce solo salvando con contenuto, il salvataggio di un recap vuoto viene bloccato con avviso, annullare non lascia traccia. Verificato nei dati attuali: nessuna bozza vuota esistente (33 sessioni tutte con contenuto), quindi nessuna rimozione necessaria.

## Edit 2026-12-29 — podcast in Extra, competenze modificabili, evento Lendys
- Fonte più recente letta prima di modificare: backup pubblico aggiornato da Andrea https://raw.githubusercontent.com/Andreacosta99/diario-di-irath/main/dati/backup.json (salvato 2026-12-29T14:20Z): titolo «Irath, Occhiosole di Lendys», 11.410 PE (non perdere), CA 21, PF 60/60, preparati 6/6, 68 voci. Rollback parent in `workspace/dnd-irath/rollback-2026-12-29-1521/`.
- Podcast in Extra (nuova sezione prima di Progressione): due serie volute da Andrea — «Campagna — dal punto di vista di Irath» e «Per me — equipaggiamento e scheda». Episodi in `character.podcasts` (default zod con 3 episodi reali del 29/12/2026 e link condivisibili muse.ai forniti dal parent, in scadenza 31/12/2026: «Irath: la notte in mongolfiera», «Irath: dove eravamo rimasti», «Irath: equipaggiamento e scheda»); titolo/data/descrizione/link modificabili, aggiunta/eliminazione con conferma, player `<audio>` e pulsante «Condividi / copia link» per ogni episodio con link; nessun link inventato, validazione http(s) con errore inline.
- Competenze modificabili con la matita: matita accanto a «Competenze» e «Tiri salvezza» nella scheda; modalità modifica con valori scrivibili, pallini competenza invariati, correzioni salvate in `character.skillOverrides`/`saveOverrides` (default {}), marker ● sui valori modificati, ripristino singolo e di tutti i valori calcolati; i tiri in scheda, Modalità sessione e tiri rapidi Dadi usano le correzioni (helper condivisi in `paladin.ts`); sensi passivi derivano dal bonus corretto.
- Evento Lendys (testo fornito da Andrea, `workspace/dnd-irath/evento-lendys-2026-12-29.md`): azione idempotente `aggiungiEventoLendys` (post-submit) inserisce la voce speciale «La notte in mongolfiera — Lendys» (2026-12-29, dopo Oros Vulk) con risposta di Irath e titolo ricevuto, voce lore «Lendys, la Scaglia della Giustizia», tratto «Occhiosole di Lendys» (velo sull'occhio: giustizia/falsità e parlare con Lendys), campo Divinità nel Background (Lendys, non Io), gemma solare nell'aspetto, PE allineati a 11.410 solo in salita; titolo già presente non duplicato.
- Web app `workspace/dnd-irath/github-project/`: stesse funzioni (normalizeState con marcatore `lendysEventAt` letto solo dai dati salvati, seed aggiornato a 70 voci/11.410 PE), service worker cache v16, sorgenti `app-source/` sincronizzati. `assets.js` e `dati/backup.json` NON toccati; pubblicazione su GitHub a cura del parent con verifica live.

## Round 2026-12-29 (v25 / SW v17): anello +2, V/S, ricerca Manuale, via Modalità sessione

- Richieste di Andrea: anello Sigillo +2 a tutti i tiri salvezza **non**
  aggiunto direttamente sulla scheda; tiri salvezza modificabili con
  competenza aggiunta in automatico dai pallini; pallini abilità/TS/
  formazione sincronizzati; badge **V** (vantaggio) / **S** (svantaggio)
  accanto alle singole abilità. Poi: barra ricerca Manuale che si bugga con
  troppe lettere; rimozione per ora della Modalità sessione.
- Implementazione (entrambe le copie): `saveExtraBonus` separato e
  trasparente (default `{}`, non applicato finché Andrea non lo scrive o
  preme «Anello: +2 a tutti i tiri salvezza»), scomposizione base +
  competenza (pallino) + aura + extra nella matita Tiri salvezza;
  `skillRollModes` con badge V/S ciclabile (nessuno→V→S), tiro 2d20
  automatico; pallini già sincronizzati dai campi salvati condivisi.
- Pallini Space allineati una tantum al backup di Andrea del 2026-12-29
  (azione idempotente `sincronizzaPalliniBackup`, marcatore `dotsSyncedAt`):
  abilità solo «Addestrare animali», TS Saggezza+Carisma. Sul web nessuna
  sovrascrittura (i pallini sul dispositivo sono già i suoi).
- Ricerca Manuale: causa web = iframe PDF ricaricato a ogni lettera
  (`&search=` nell'URL) + render completo; causa Space = ricalcolo a ogni
  lettera. Correzione: debounce 250 ms, query max 80 caratteri, eco
  troncata, termini unici max 8 in `searchSrd`.
- Modalità sessione rimossa per ora: voce Indice e pagina via in entrambe
  le copie, codice conservato (`sessione.tsx` / `sessionePage`) per
  riattivarla; recap del Diario intatti.
- Rollback: `~/workspace/dnd-irath/rollback-2026-12-29-1552/`. Web SW v17;
  file da ricaricare: `app.js`, `styles.css`, `sw.js`, `data.js`,
  `data/seed.json`, `README.md`, `app-source/` (mai `assets.js` né backup).

## Round 2026-12-29 (SW v18): pallino caratteristica → abilità, formule, × anello

- Richieste di Andrea: pallino nero su una caratteristica in cui è competente
  (esempio Carisma) deve aggiornare in automatico anche le abilità collegate
  (Inganno, Intimidire, ecc.), per **tutte** le caratteristiche; al posto del
  testo lungo precedente scrivere la **formula da manuale** nei tiri salvezza
  e fare lo stesso nella sezione Competenze; per azzerare il bonus dell'anello
  una piccola **×**, non un bottone grande.
- Fonte dati: backup GitHub aggiornato da Andrea letto prima di modificare
  (salvato 2026-12-29T15:00Z): 11.410 PE, pallini TS Saggezza+Carisma,
  abilità segnata singolarmente «Addestrare animali», bonus extra anello +2
  già attivo su tutti i tiri salvezza. Rollback precedente:
  `~/workspace/dnd-irath/rollback-2026-12-29-1605/`.
- Implementazione (entrambe le copie): competenza effettiva derivata
  (`skillProficientFor` in `paladin.ts` / `skillProficientFor` in `app.js`):
  pallino caratteristica attivo ⇒ abilità collegate competenti con bonus di
  competenza (Carisma ⇒ Inganno/Intimidire/Intrattenere/Persuasione +6;
  Saggezza ⇒ abilità SAG +2), spegnendolo si rimuove; abilità segnate
  singolarmente restano; una singola abilità si spegne come eccezione
  (`skillProficiencyExceptions`, default `[]`, backup vecchi compatibili) e
  si riaccende togliendo l'eccezione, senza rompere la sincronizzazione.
  Correzioni a mano con la matita (override) invariate e vincenti.
  Percezione passiva derivata 10 + Percezione (= 12), correggibile come
  correzione a mano di Percezione.
- Formule in parole originali sotto Tiri salvezza e Competenze, con esempio
  numerico dinamico: tiro salvezza = d20 + modificatore di caratteristica +
  bonus di competenza (se competente) + altri bonus/malus (es. Carisma con
  anello attivo: d20 +3 + competenza +3 + extra +2 = d20 +8); prova = d20 +
  modificatore di caratteristica + bonus di competenza (se competente) +
  altri bonus/malus, competenza doppia/maestria ×2 se prevista (es. Inganno:
  d20 +3 + competenza +3 = d20 +6). Testo lungo precedente rimosso.
- Azzeramento bonus extra anello: piccola × (28px, aria-label «Azzera il
  bonus extra dell'anello») accanto a «Anello: +2 a tutti i tiri salvezza».
- Web app: SW cache v18, seed con `skillProficiencyExceptions: []` e
  Percezione passiva 12; file da ricaricare: `app.js`, `styles.css`, `sw.js`,
  `data.js`, `data/seed.json`, `README.md`, `app-source/` (mai `assets.js`
  né `dati/backup.json`). Pubblicazione e verifica live a cura del parent.

## Round 2026-12-29 (SW v19): sincronizzazione bidirezionale TS ⇄ competenze, malus vista Bastione annotato

- Richieste di Andrea: collegare in automatico i modificatori di tiri
  salvezza e competenze/abilità («magari sì», con indicazione di quali
  pallini spegnere a mano ed eventuali +1 da aggiungere); Bastione del
  Sacrificio Eterno: il −2 ai tiri di vista non serve più ora che ha
  l'occhio del dio, ma resta scritto nella descrizione dell'arma per
  tracciabilità, annotato «non più applicato da quando Irath ha
  l'occhio/gemma di Lendys (ora vede)», senza applicarlo a tiri/valori e
  senza rimuovere gli altri effetti (Visione Perimetrale, Monolite).
- Implementazione (entrambe le copie): pallino bidirezionale — accendere
  una caratteristica accende tiro salvezza + abilità collegate, accendere
  una singola abilità con la caratteristica spenta accende il pallino
  della caratteristica e le abilità sorelle; spegnere una singola abilità
  resta un'eccezione (`skillProficiencyExceptions`) che non spegne la
  caratteristica e sopravvive a spegnimento/riaccensione della stessa.
  Nuovo `abilityExtraBonus` (default `{}`, backup vecchi compatibili):
  extra di caratteristica condiviso, modificabile da entrambe le matite,
  vale per tiro salvezza e abilità di quella caratteristica (es. +1 CAR ⇒
  TS Carisma e Inganno/Intimidire/Intrattenere/Persuasione). L'extra
  anello +2 (`saveExtraBonus`) resta solo sui tiri salvezza, come da
  oggetto; nessun +1 aggiunto di nascosto. Correzioni a mano singole (●)
  invariate. Dati di Andrea non cambiati oltre la sincronizzazione:
  pallini SAG+CAR e «Addestrare animali» come da suo backup, PE 11.410.
- Bastione: testo del malus mantenuto in catalogo oggetto e nota arma
  con l'annotazione di non applicazione; azione idempotente
  `annotaMalusVistaBastione` (post-submit Space) e annotazione in
  `normalizeState` (web) per i dati già salvati. Il −2 non era applicato
  numericamente ad alcun tiro/valore e continua a non esserlo.
- Da dire ad Andrea (quali spegnere a mano, se vuole la scheda da
  manuale): con SAG+CAR accesi risultano competenti anche Addestrare
  animali, Intuizione, Medicina, Percezione, Sopravvivenza (+2) e
  Inganno, Intimidire, Intrattenere, Persuasione (+6); le competenze
  abilità della sua scheda originale erano Atletica, Storia, Religione,
  Intimidire. Per allinearsi: spegnere come eccezioni le SAG (tranne
  eventuali scelte) e Inganno/Intrattenere/Persuasione; Atletica accesa
  accende anche il TS Forza, Storia/Religione accese accendono il TS
  Intelligenza e le altre abilità INT (Arcano/Indagare/Natura da
  spegnere come eccezioni). Nessun +1 necessario da aggiungere.
- Rollback: `~/workspace/dnd-irath/rollback-2026-12-29-1618/`. Web SW
  v19; file da ricaricare: `app.js`, `sw.js`, `data.js`,
  `data/seed.json`, `README.md`, `app-source/` (mai `assets.js` né
  `dati/backup.json`). Pubblicazione e verifica live a cura del parent.

## Round 2026-12-29 (SW v20): spiegazioni Tiri salvezza/Competenze nascoste

- Andrea ha aggiornato il backup GitHub (Addestrare animali spento,
  pallini corretti a mano): fonte più recente, pallini NON sovrascritti
  in nessuna copia in questo round (solo interfaccia).
- Scritte di spiegazione/formula da manuale sotto Tiri salvezza e
  Competenze nascoste di default in entrambe le copie: box compatti,
  testo visibile solo premendo la matita della sezione (insieme a
  scomposizione, extra anello ed extra di caratteristica). Etichette
  matita aggiornate («…e mostra la spiegazione»).
- Rollback: `~/workspace/dnd-irath/rollback-2026-12-29-1640/`. Web SW
  v20; file da ricaricare: `app.js`, `sw.js`, `README.md`,
  `app-source/` (mai `assets.js`, `data.js`/`data/seed.json` invariati
  in questo round, né `dati/backup.json`). Pubblicazione e verifica
  live a cura del parent.
- Stesso round v20: Podcast spostati da Extra a Diario (Diario → Podcast,
  due serie/player/condividi invariati, rimossi da Extra senza duplicare;
  indice aggiornato) e tabella Progressione del Paladino rifatta come vera
  tabella a colonne proporzionali (Liv./PE/Competenza/Preparati/Slot
  1°–5°/Incanalare/Privilegi), intera e allineata su desktop/tablet/
  telefono senza slide orizzontale, riga del livello attuale evidenziata,
  futuri in grigio. Valori 1–20 verificati sulla tabella SRD 5.2.1 pag. 70
  (competenza, preparati, slot, Incanalare: già corretti); nella web app
  corretti i campi letti dalla tabella (PE da xpForLevel, Incanalare da
  channel: prima PE «NaN» e Incanalare sempre «—», tabella senza stili).
  File web da ricaricare in più: `styles.css`.

- Allineamento Space al backup aggiornato (2026-12-29, savedAt 15:38:11Z, letto da raw.githubusercontent.com/Andreacosta99/diario-di-irath/main/dati/backup.json): azione idempotente `allineaPalliniBackupAggiornato` (post-submit) imposta TS competenti SAG+CAR, abilità singole Atletica/Storia/Religione, eccezioni spente Addestrare animali (bonus -1), Inganno, Intuizione, Intrattenere, Medicina, Percezione, Persuasione, Sopravvivenza, extra anello +2 su tutti i TS, correzione Rapidità di mano +2, V Atletica, S Inganno/Persuasione. Web app invariata, cache resta v20.

- Apertura grimorio (2026-12-29): video approvato da Andrea `grimorio-irath-apertura-senza-ripetizione.mp4` (11 MB, 720p, 8s) compresso muto 960x540 (~595 KB). Space: asset `client/src/assets/grimorio-apertura.mp4`, overlay autoplay muto una volta per sessione, tap per saltare, reduced-motion salta. Web app: `apertura.js` (~794 KB testuale) con video data URI incorporato (push GitHub solo testo), stessa logica; cache v21. Backup/rollback completo v20 prima della modifica: `~/workspace/dnd-irath/rollback-2026-12-29-1725-v20/` (web app + sorgenti Space).
- Apertura grimorio v22 (2026-12-29): Andrea la vedeva sgranata e con qualche scatto; ricompressa da originale 1280x720 crf23 muto (~1,9 MB, prima 960x540 crf28 ~595 KB), poster grimorio immediato, dissolvenza 600ms con pointer-events off, timeout sicurezza 12s web, fallback poster. Backup v21 prima: `~/workspace/dnd-irath/rollback-2026-12-29-1730-v21/`. Cache web v22.
- Apertura grimorio v23 (2026-12-29): telefono perfetto, PC/tablet sgranato e scorrimento laterale; video 1280x720 crf19 (~3,2 MB, originale 720p: niente upscale finto), poster HD 1280, overlay 100dvw/100dvh overflow nascosto, scroll body bloccato durante intro e ripristinato dopo, video absolute inset-0 object-contain. Backup v22 prima: `~/workspace/dnd-irath/rollback-2026-12-29-1738-v22/`. Cache web v23, apertura.js ~4,5 MB testuale.
- Lore dalla chat Discord (2026-12-29): Andrea ha inoltrato l'enorme chat
  Discord con VARYANON chiedendo prima solo un controllo senza modifiche,
  poi «Sì, aggiungi alla lore le voci proposte». Fonte riassunta in
  `~/workspace/dnd-irath/chat-discord-rilevanti-2026-12-29.md`. Otto voci
  aggiunte alla Lore in entrambe le copie, solo lore (nessun valore di
  scheda toccato): Zanna di Shurruth (poteri/rischi, incubo Sonno del
  Drago), I Recisori e la moneta di Zarak, La perdita delle ali (portale
  di Valerius), Il castello bruciato e la Foresta di Smeraldo, Hiril e
  Argento Dio Volpe, La maledizione di Maglubiyet e Kragthor (arena di
  Zahar, ginocchia frantumate), Titoli precedenti (Spezzacatene della
  Cenere Viva, Scagliavelata della Giustizia), Ametista viola scuro nello
  scudo (23/12/2026, effetto non dichiarato). Space: DISCORD_LORE_ENTRIES
  in server/src/contenuti.ts (anche in LORE_ENTRIES) + azione idempotente
  aggiungiLoreDiscord post-submit. Web: DISCORD_LORE in app.js, inserimento
  una tantum in normalizeState con marcatore loreDiscordAt (cancellazioni
  di Andrea rispettate; backup precedente all'evento le reinserisce).
  Backup v23 prima: `~/workspace/dnd-irath/rollback-2026-12-29-1754-v23/`
  (71 MB, web app + sorgenti Space). Cache web v24; file da ricaricare:
  app.js, sw.js, README.md, app-source/ (DATA-PLAN, server/src/contenuti.ts,
  server/src/actions.ts). Mai assets.js né dati/backup.json.

## Round 2026-12-29 (SW v25): schede party aggiornate + foto party
- Andrea: «hiril è la compagna della compagnia aggiorna la sua "scheda" con
  i dati che hai, fai lo stesso con tutti gli altri 7» e poi «permettimi di
  inserire foto anche per loro». Backup prima: rollback completo
  `~/workspace/dnd-irath/rollback-2026-12-29-1802-v24/` (sorgenti Space +
  web app cache v24).
- Schede Personaggi e party aggiornate per Hiril (compagna della Compagnia
  dei Sette, non più «alleata»: Bosco Frondoso, Veridiana, Argento Dio
  Volpe, Marchio della Luna d'Argento, Morgath, collana di diaspro,
  randello incantato) e per Thordak, Loki, Enel, Fiona, Zarak, Otto e
  Boreas, solo con dati noti da riassunti sessioni, chat Discord e
  materiali forniti da Andrea: ruolo/razza/classe solo se noti (Loki
  aasimar diventato demoniaco, Zarak mezzelfo/drow figlio di un semidio,
  Otto warlock, Boreas draconide bianco generale del Nord; per gli altri
  razza/classe dichiarate non note), storia, relazione con Irath, oggetti
  ed eventi noti. Nessun dato inventato. Campi nome/ruolo/testo restano
  modificabili e salvati in entrambe le copie.
- Space: PARTY_UPDATE_ENTRIES in server/src/contenuti.ts (anche in
  PARTY_ENTRIES per import da zero) + azione idempotente
  aggiornaSchedeParty post-submit: sostituisce le vecchie schede
  predefinite; se Andrea ha già modificato una scheda, aggiunge
  l'aggiornamento in fondo senza cancellare le sue modifiche. Foto party:
  migrazione 0005 `photo_blob_key`, azioni uploadEntryPhoto/
  removeEntryPhoto (solo voci party, firma immagine verificata, blob
  storage), anteprima intera object-contain senza ritaglio forzato,
  controlli Carica/Cambia/Rimuovi foto su ogni scheda party.
- Web: PARTY_UPDATES in app.js con inserimento una tantum in
  normalizeState (marcatore partySchedeAt, stesse regole di preservazione),
  seed/data.js aggiornati, foto party come photoDataUrl ridimensionata
  (lato lungo max 1200px, JPEG, senza ritaglio) salvata nel browser e
  inclusa nel backup JSON/GitHub, anteprima intera e controlli
  Carica/Cambia/Rimuovi. Cache web v25; file da ricaricare: app.js,
  styles.css, sw.js, data.js, data/seed.json, README.md, app-source/
  (App.tsx, server/src/actions.ts, server/src/contenuti.ts,
  server/src/schema.ts, drizzle/0005_foto_schede_party.sql,
  drizzle/meta/_journal.json, DATA-PLAN.md). Mai assets.js né
  dati/backup.json. Pubblicazione e verifica live a cura del parent.

## Round 2026-12-29 (SW v26): foto party fornite da Andrea
- Andrea ha inviato 8 immagini con i nomi in quest'ordine: Zarak, Thordak,
  Fiona, Enel, Loki, Otto, Hiril, Boreas. Backup prima: rollback completo
  `~/workspace/dnd-irath/rollback-2026-12-29-1820-v25/` (sorgenti Space +
  web app cache v25; non include database vivo/blob Space).
- Foto ridimensionate in JPEG con lato lungo massimo 1200px, senza ritaglio
  e senza upscale (Boreas resta 333x483): anteprime intere object-contain,
  controlli Carica/Cambia/Rimuovi foto invariati.
- Space: `server/src/party-photos.ts` con le JPEG ridimensionate incorporate,
  migrazione 0006 `party_photos_at`, azione idempotente `inserisciFotoParty`
  post-submit che salva le foto nel blob storage (`party-photos/...`) solo
  nelle schede party senza foto: foto già caricate da Andrea non vengono
  sovrascritte e il marcatore impedisce reinserimenti dopo cambio/rimozione.
- Web: nuovo `party-photos.js` con le stesse JPEG come data URI, caricato da
  `index.html` prima di `app.js` e incluso nella cache SW v26. Inserimento
  una tantum in `normalizeState` (marcatore `partyPhotosAt`) come
  `photoDataUrl`: salvata subito nel browser all'avvio e inclusa nel backup
  JSON/GitHub; foto già presenti non sovrascritte, cambi/rimozioni rispettati.
  Seed/data.js invariati: anche importando un backup precedente le foto
  vengono inserite alla normalizzazione. Cache web v26; file da ricaricare:
  `index.html`, `app.js`, `party-photos.js`, `sw.js`, `README.md`,
  `app-source/` (DATA-PLAN.md, server/src/actions.ts,
  server/src/party-photos.ts, server/src/schema.ts,
  drizzle/0006_marcatore_foto_party_andrea.sql,
  drizzle/0007_marcatore_dedupe_voci_diario.sql, drizzle/meta/_journal.json).
  Mai `assets.js` né `dati/backup.json`. Pubblicazione e verifica live a
  cura del parent.

- Stesso round v26, ottimizzazione Diario richiesta da Andrea («ottimizza
  anche le note se riesci luoghi eccetera»): backup aggiuntivo prima
  `~/workspace/dnd-irath/rollback-2026-12-29-1823-v26-pre-note/`.
  Riordino solo di visualizzazione, senza inventare e senza perdere dati:
  lore raggruppata in Luoghi, Figure, Eventi, Oggetti, Fazioni, Titoli e
  Altre voci (titolo A–Z dentro il gruppo); party con Irath, Thordak, Loki,
  Enel, Fiona, Zarak, Otto, Hiril nella Compagnia dei Sette e Boreas/alleati
  dopo; note raggruppate per categoria/tag (campo extra ora modificabile
  come «Categoria o tag») e più recenti prima dentro il gruppo. Ricerca
  senza accenti e multi-parola su titolo/campo extra/testo/data; filtri con
  conteggi (lore tipo/area/mappa, party gruppo/foto, note categoria) e
  ordine Consigliato/Titolo A–Z/Più recenti/Più vecchie con Azzera filtri.
  Testi lunghi con anteprima e Leggi tutto/Mostra meno (ricerca attiva mostra
  il testo intero). Duplicati: rimossi una sola volta solo duplicati esatti
  (stesso tipo/titolo/data/testo/extra, conservando copia con foto/mappa;
  marcatore entriesDedupeAt, migrazione 0007); stesso titolo con contenuto
  diverso resta tutto, segnalato con avviso e badge «Possibile duplicato»;
  creazione/rinomina lore-party con titolo già presente bloccata con
  spiegazione. File web da ricaricare in più rispetto all'elenco foto:
  `styles.css`; app-source in più: `client/src/App.tsx`. Cache resta v26.

## Round 2026-12-29 (SW v27): Storia dettagliata di Irath caricata nel Diario
- Andrea ha approvato il caricamento della storia dettagliata
  (`~/workspace/dnd-irath/storia-irath-dettagliata.md`, riscritta da screen
  avventura dove si vede Irath drago nero, note, riassunti sessioni e
  luoghi salvati; prima mostrata e corretta in chat) con due condizioni:
  NON mettere la sezione «Oggetti e segni di Irath» con il suo elenco, e
  mantenere i luoghi con le mappe esistenti. Correzione Andrea integrata
  nel Capitolo 11: occhio perso per una prova di coraggio, in cambio
  ricevuta l'alabarda Bastione del Sacrificio Eterno (non acido/golem);
  malus vista del Bastione lasciato scritto per tracciabilità, non più
  applicato dopo l'occhio/gemma di Lendys. Backup prima:
  `~/workspace/dnd-irath/rollback-2026-12-29-1930-v26-pre-storia-dettagliata/`
  (web app v26 + sorgenti Space + testo storia).
- Contenuto caricato in entrambe le copie, Diario → Storia di Irath:
  prologo, 21 capitoli dettagliati (castello bruciato → ali → perdita ali
  portale di Valerius → occhio/alabarda → Veridiana/Hiril → Zahar/Boreas →
  Glacis/Oros Vulk → notte in mongolfiera/Lendys → ciò che resta da fare),
  Appendice Luoghi e fili aperti (luoghi principali, podcast/appunti, fili
  aperti; sezione oggetti rimossa) e Appendice Allineamento con le
  sessioni (32 riassunti datati 25/03–23/12/2026 + domande aperte +
  evento Lendys 29/12, capitolo corrispondente). Capitoli modificabili e
  aggiornabili (titolo, periodo, capitolo/periodo, testo), ricerca nei
  capitoli, ordine prologo → capitoli → appendici. Nel Capitolo 18
  l'elenco oggetti è ridotto a racconto (armatura a piastre, ametista
  nello scudo, Bastione) per rispettare la richiesta.
- Space: `server/src/storia-dettagliata.ts` (24 voci) + azione idempotente
  `caricaStoriaDettagliata` post-submit: sostituisce i 12 capitoli brevi
  predefiniti non modificati, conserva intatti capitoli già modificati da
  Andrea, marcatore `storiaAt = 2026-12-29-dettagliata` contro
  reinserimenti dopo modifiche/eliminazioni. Luoghi con mappe, sessioni,
  lore, party, note e scheda non toccati. Corretti anche tipo
  `DiarioSection` (mancava «storia») e variabile inutilizzata in scheda.
- Web: nuovo `storia.js` (stesse 24 voci) caricato da `index.html` e in
  cache SW v27; sezione Diario → Storia di Irath (prima scheda, come nello
  Space), inserimento una tantum in `normalizeState` con marcatore
  `storiaDettagliataAt` letto solo dai dati salvati, salvataggio immediato
  all'avvio come le foto party; periodo capitolo come testo modificabile.
  Seed/data.js invariati (i capitoli arrivano dalla normalizzazione,
  anche importando un backup precedente). Cache web v27; file da
  ricaricare: `index.html`, `app.js`, `storia.js`, `sw.js`, `README.md`,
  `app-source/` (DATA-PLAN.md, client/src/App.tsx, client/src/scheda.tsx,
  server/src/actions.ts, server/src/contenuti.ts,
  server/src/storia-dettagliata.ts, server/src/schema.ts,
  drizzle/0008_storia_irath_capitoli.sql, drizzle/meta/_journal.json).
  Mai `assets.js` né `dati/backup.json`. Pubblicazione e verifica live a
  cura del parent; link con ?v=27.

## Round 2026-12-29 (SW v28): unico podcast dai diari di Irath
- Andrea: «per la sezione podcast fai un unico podcast con i diari di
  irath», «rimuovi tutti gli altri», poi approvazione dopo l'ascolto:
  «Sì, carica questo unico podcast e rimuovi gli altri, backup prima».
  Episodio: «Irath: i diari del drago nero», 15 minuti e 8 secondi, voce
  singola POV Irath dai diari (`storia-irath-dettagliata.md`, senza
  sezione Oggetti e segni, occhio per prova di coraggio in cambio
  dell'alabarda), file locale
  `workspace/podcasts/irath-i-diari-del-drago-nero-2026-12-29/` (non
  cancellato), link condivisibile muse.ai in scadenza 2026-12-31:
  https://muse.ai/files/705922999279061/1660369328619060/45i9bz6ip4wgpam8ij92hh5k/irath-i-diari-del-drago-nero-2026-12-29.mp3
  Backup prima:
  `~/workspace/dnd-irath/rollback-2026-12-29-1955-v27-pre-podcast-unico/`
  (web app v27 + sorgenti Space).
- Rispettate le rimozioni fatte da Andrea stesso (Appunti del diario e
  Fili aperti): nessuna voce di diario reinserita o toccata in questo
  round; luoghi con mappe, sessioni, lore, party, note e scheda intatti.
- Space: `PODCAST_UNICO` in server/src/contenuti.ts, `PODCAST_DEFAULT`
  ridotto al solo episodio unico, marcatore `podcastUnicoAt` in
  character_json (default vuoto per schede esistenti) e azione idempotente
  `caricaPodcastUnico` post-submit: sostituisce tutti gli episodi con
  l'unico podcast una sola volta; episodi aggiunti/rimossi da Andrea dopo
  non vengono annullati.
- Web: `PODCAST_UNICO`/`PODCAST_DEFAULT` in app.js, `applyPodcastUnico`
  in normalizeState (marcatore letto solo dai dati salvati, salvataggio
  immediato all'avvio), cache SW v28. Seed/data.js invariati (la
  normalizzazione sostituisce gli episodi anche da backup precedente).
  File da ricaricare: `app.js`, `sw.js`, `README.md`, `app-source/`
  (DATA-PLAN.md, server/src/actions.ts, server/src/contenuti.ts). Mai
  `assets.js` né `dati/backup.json`. Pubblicazione e verifica live a cura
  del parent; link con ?v=28, controllo: Diario → Podcast, un solo
  episodio «Irath: i diari del drago nero».

## Round 2026-12-29 (SW v29): riparato ripristino da GitHub
- Andrea: «quando faccio il ripristino da github ho questo errore»
  (screenshot: «Backup GitHub: errore — Unexpected end of JSON input»).
  Backup prima:
  `~/workspace/dnd-irath/rollback-2026-12-29-2045-v28-pre-ripristino-github/`
  (web app v28 + sorgenti Space).
- Diagnosi verificata sul live: `dati/backup.json` è valido (100 voci,
  savedAt 2026-12-29T19:42:15Z, 22 voci storia dopo le rimozioni di
  Andrea, 1 podcast) ma pesa 1.608.337 byte; sopra 1 MB l'API Contents di
  GitHub restituisce `content: ""` ed `encoding: "none"`, quindi
  `JSON.parse(ghDecode(""))` esplodeva. Nessun dato perso: il backup su
  GitHub era integro, era la lettura a essere rotta (anche il controllo
  sincronizzazione all'apertura falliva in silenzio).
- Correzione web app (`githubFetchBackup` in app.js): lettura grezza del
  file con `Accept: application/vnd.github.raw+json` (token se presente,
  valido fino a 100 MB), ripieghi su `download_url` e contenuto base64
  per backup piccoli; parsing con messaggi in italiano chiaro per backup
  vuoto/troncato/non valido, sempre dichiarando che i dati sul
  dispositivo non sono stati toccati; mai più errori tecnici in inglese
  nel pannello Backup GitHub. Verificato contro l'API live senza token:
  backup letto, 100 voci. Space invariato funzionalmente (il ripristino
  GitHub vive nella web app).
- Cache web v29; file da ricaricare: `app.js`, `sw.js`, `README.md`,
  `app-source/` (DATA-PLAN.md). Mai `assets.js` né `dati/backup.json`.
  Pubblicazione e verifica live a cura del parent; link con ?v=29,
  controllo: Extra/Indice → Backup GitHub → Ripristina da GitHub deve
  mostrare «Backup trovato su GitHub» con conferma, senza errore.

## Round 2026-12-29 (SW v30): competenza inclusa nel colpire con le armi
- Andrea: «ma quando colpisco con le armi non si aggiunge la competenza
  essendo io competente nel utilizzo?» poi «sono tutte così correggi»;
  verifica richiesta anche sui tiri della sezione Dadi. Backup prima:
  `~/workspace/dnd-irath/rollback-2026-12-29-2055-v29-pre-armi-competenza/`
  (web app v29 + sorgenti Space).
- Valori verificati nel backup live di Andrea (savedAt
  2026-12-29T19:48:16Z, livello 5, competenza +3, Forza 22, formazione
  armi semplici e da guerra): Bastione, Astro e Artigli mostravano
  «+6 (Forza + competenza)» — etichetta giusta, numero senza competenza;
  Spezzamontagne «+7 (+1 magico, Forza + competenza)». Corretti: +9
  (Forza +6 + competenza +3) e +10 (Forza +6 + competenza +3 + 1 magico).
  Danni invariati, senza competenza (Spezzamontagne 2d6 + 1 magico resta).
  Soffio d'Acido resta tiro salvezza Destrezza, nessun colpire.
- Meccanismo identico nelle due copie: helper `weaponAttackFor` (Space
  `client/src/paladin.ts`, web `app.js`) calcola il colpire dai valori
  correnti quando nel dettaglio è scritta la competenza, con
  scomposizione trasparente mostrata in Scheda → Azioni; usato anche in
  Modalità sessione e nei tiri rapidi Dadi. Senza «competenza» nel
  dettaglio vale il numero scritto a mano. In più correzione una tantum
  del testo salvato con marcatore `weaponsProficiencyAt` (azione Space
  `correggiColpireArmi` post-submit; web `applyWeaponsProficiency` in
  normalizeState, marcatore letto solo dai dati salvati): idempotente,
  non annulla modifiche successive di Andrea, funziona anche dopo un
  ripristino da backup vecchio con +6/+7.
- Sezione Dadi verificata e completata: tiri rapidi con tutte le armi
  (prima solo 4 e il Soffio entrava con bonus 0 nella web), abilità con
  competenza corretta e badge V/S che tira davvero con vantaggio/
  svantaggio (dai dati di Andrea: Atletica V, Persuasione e Inganno S),
  tiri salvezza con competenza e anello Sigillo +2 solo sui TS
  (`saveExtraBonus`, mai su abilità/armi). Corretto anche il testo
  Spezzamontagne negli oggetti magici (+7 → +10 con scomposizione).
- Cache web v30; file da ricaricare: `app.js`, `sw.js`, `README.md`,
  `app-source/` (client/src/paladin.ts, scheda.tsx, dadi.tsx,
  sessione.tsx, contenuti.tsx, server/src/actions.ts, DATA-PLAN.md).
  Mai `assets.js` né `dati/backup.json`. Pubblicazione e verifica live a
  cura del parent; link con ?v=30, controllo: Scheda → Azioni, Bastione/
  Astro/Artigli +9 e Spezzamontagne +10 con scomposizione; Dadi → tiri
  rapidi armi/abilità V-S/TS.

## Round 2026-12-29 (SW v31): dadi 3D con fisica reale sopra la scheda
- Andrea, dopo anteprime approvate: dadi 3D con fisica reale sopra la
  scheda/pagina corrente sempre visibile sotto, neri più grandi e
  definiti, numeri bianchi incisi nelle facce, pattern draconico a
  scaglie con linee morbide (versione prima della semplificazione).
  Critico: alert già presenti sulla scheda mantenuti esattamente come
  sono (scomposizione, modificatori, V/S, critico), niente badge
  «Risultato» dell'anteprima; i dadi NON devono uscire dalla scheda.
  Backup prima: `~/workspace/dnd-irath/rollback-2026-12-29-2312-v30-pre-dadi-3d/`
  (sorgenti Space + web app v30).
- Motore proprio senza librerie esterne (offline/PWA ok, niente CDN):
  Space `client/src/dadi3d.ts`, stesso codice traspirato in `app.js`
  web. WebGL + fisica propria: gravità, rimbalzi sul foglio, attrito,
  rotolamento, collisioni tra dadi e pareti interne ai bordi visibili
  della scheda/pagina (`<main>`) con margine di sicurezza e zona libera
  per l'alert in basso; overlay trasparente ancorato alla scheda (la
  segue allo scroll, ritagliato sotto la barra nera), pointer-events
  none, alert sopra i dadi (z 30 > 25). Risultato non predeterminato:
  faccia che resta sopra a riposo (d4: numero all'apice come quello
  vero; d100 = decine + unità, 00+0 = 100; facce opposte sommano
  lati+1). Numero superiore raddrizzato verso chi guarda a fine tiro.
- Tutti i tiri collegati: caratteristiche, competenze (badge V/S),
  tiri salvezza, iniziativa, armi e attacco con incantesimo, famiglio
  (iniziativa/prove/Schianto), sezione Dadi d4–d100 con quantità/
  modificatore/V-S e tiri rapidi (risultato e cronologia invariati),
  PF di livello (d10), Modalità sessione (dormiente) inclusa. Danni
  ora tirabili: chip danni delle armi (desktop e mobile, formule reali
  tipo «1d10 + 1d4», «2d6 contundenti +1» col modificatore letto anche
  dopo il tipo di danno), Soffio d'Acido 2d10, Schianto ultraterreno
  1d8 + slot; stesso alert con formula, dadi usciti, modificatore e
  totale. Fallback WebGL assente o «riduci movimento»: tiro immediato
  con gli stessi alert/cronologia.
- Verifiche Space (probe telefono + desktop): Atletica vantaggio 2d20
  (2, 18) tieni 18 +9 = 27 con dadi neri leggibili dentro la scheda e
  alert identico; Dadi d100 = 70+2 = 72 dentro la pagina; parsing
  formule danni reali verificato; audit pulito, niente overflow mobile.
- Cache web v31; file da ricaricare: `app.js`, `styles.css`, `sw.js`,
  `README.md`, `app-source/` (client/src/dadi3d.ts nuovo, scheda.tsx,
  dadi.tsx, famiglio.tsx, sessione.tsx, DATA-PLAN.md). Mai `assets.js`
  né `dati/backup.json`. Pubblicazione e verifica live a cura del
  parent; link con ?v=31, controllo: Scheda → Atletica (V) o un'arma,
  dadi neri sulla scheda senza uscire dai bordi e alert come prima;
  Azioni → tocca i danni di un'arma; Dadi → d100.

## Round 2026-12-29 (SW v32): dadi leggibili, faccia sopra evidenziata

Feedback di Andrea da telefono sulla v31: «I dadi però sono illeggibili non si
capisce la faccia che se su nessuno». Backup completo prima:
`~/workspace/dnd-irath/rollback-2026-12-29-2329-v31-pre-leggibilita/`
(sorgenti Space + web app v31).

Correzioni in `client/src/dadi3d.ts` (motore identico specchiato in `app.js`):

- Dadi sensibilmente più grandi: diametro base `clamp(min(visW,visH)*0.27, 86, 152)`
  (telefono ~105px invece di ~78), tetti `visW*0.42` / `visH*0.36`, pareti interne
  invariate: restano dentro la scheda.
- Vista più dall'alto: proiezione `sy = z - y*0.58` (era 0.88), luce di conseguenza.
- Numeri molto più grandi e grassi: peso 800, cifra singola 0.60 cella, doppia 0.47
  (d4 ai vertici 0.34), sempre bianchi incisi nelle facce.
- Pattern draconico molto più tenue (scaglie 0.08, venature 0.045) e velo scuro
  centrale più forte e largo: centro faccia pulito, scaglie soprattutto ai bordi.
- A riposo la faccia sopra è inequivocabile: contorno luminoso oro della faccia
  superiore (canvas 2D sopra il WebGL; d4 cerchio sull'apice), facce laterali
  attenuate a 0.42 (uniform `uSettled`, escluso d4), ingrandimento dolce del dado
  a 1.16 restando dentro i bordi, numero superiore già raddrizzato verso chi guarda
  dalla rotazione attorno all'asse verticale in `settleQuat` (v31, invariata).
- Alert esistenti invariati, fisica reale invariata, fallback invariato.

Verifica telefono (probe, Atletica vantaggio): dadi fermi con facce sopra 20 e 13
contornate in oro, dritte e leggibili a colpo d'occhio senza alert; alert invariato
«Atletica 2d20 (20, 13) con vantaggio, tieni 20 +9 = 29 Critico!»; dadi dentro la
scheda. Audit pulito, nessun overflow mobile.

Web app: motore rigenerato in `app.js` (attenzione: `bun build` senza export
elimina le funzioni per tree-shaking; generare con export e rimuoverlo),
`sw.js` cache `diario-irath-v32`, README aggiornato,
`app-source/client/src/dadi3d.ts` e `app-source/DATA-PLAN.md` copiati.
File da ricaricare su GitHub: `app.js`, `sw.js`, `README.md`, `app-source/`
(mai `assets.js` né `dati/backup.json`). Controllo per Andrea:
`https://andreacosta99.github.io/diario-di-irath/?v=32` → Scheda → Atletica:
la faccia sopra deve leggersi subito, contornata in oro.

## Round 2026-12-29 (SW v33): forme dei dadi da set vero

Andrea: «Gestisci meglio le forme dei dadi» + pattern draconico mantenuto e
visibile su ogni faccia senza sacrificare la leggibilità. Backup prima:
`~/workspace/dnd-irath/rollback-2026-12-29-2335-v32-pre-forme/`.

In `client/src/dadi3d.ts` (motore identico specchiato in `app.js`):

- d10 trapezoedro pentagonale vero: apici a +-1,18, anello r=1 con y=+-0,1246
  alternati; facce ad aquilone perfettamente piane (verificato numericamente:
  planarita ~4,5e-05, facce opposte antiparallele dot=-1, somme opposte 11),
  altezza 1,18x la larghezza come il dado reale, numeri orientati verso l'apice.
- Normalizzazione uniforme per raggio circoscritto (mai vertice per vertice,
  che schiacciava il d10); normali di faccia vere (Newell).
- Spigoli smussati su tutti i dadi: facce piane rientrate verso il centroide
  (d6 0,90, d4 0,93, altri 0,94) e smussi con normale media lungo gli spigoli
  e agli angoli, che prendono la luce come bordi lucidi. Fisica invariata sulla
  geometria vera (altezza di riposo dai vertici reali, pareti interne).
- Dimensioni bilanciate per tipo: fattori d4 0,98, d6 1,12, d8 1,00, d10 1,00,
  d12 0,98, d20 1,02.
- Pattern draconico piu visibile su ogni faccia (scaglie 0,15, riflesso 0,05,
  venature 0,07) con velo scuro centrale mantenuto: numero bianco leggibile.
- d4: numeri ai vertici piu grandi (0,36) e vicini alle punte; lettura apice
  con cerchio oro, coerente con alert.

Verifica telefono (sezione Dadi, ogni forma): d4 apice 4 cerchiato in oro,
d6 cubo smussato faccia sopra 2 = risultato 2, d8 ottaedro 5, d10 aquilone
allungato 0 (=10), d12 dodecaedro 4 = risultato 4, d20 icosaedro 18 contornato
in oro, d100 due d10 60+8 = 68. Pattern visibile sulle facce, numeri bianchi
leggibili, dadi dentro la pagina. Audit pulito, nessun overflow mobile.

Web app: motore rigenerato in `app.js` (export temporaneo anti tree-shaking),
`sw.js` cache `diario-irath-v33`, README aggiornato,
`app-source/client/src/dadi3d.ts` e `app-source/DATA-PLAN.md` copiati.
File da ricaricare su GitHub: `app.js`, `sw.js`, `README.md`, `app-source/`
(mai `assets.js` né `dati/backup.json`). Controllo per Andrea:
`https://andreacosta99.github.io/diario-di-irath/?v=33` → Dadi → prova
d4, d10 e d100: forme da set vero, pattern sulle facce, faccia sopra in oro.

## Round 2026-12-29 (SW v34): realismo metodo repo Luca

Andrea: i dadi «mantengono comunque un aspetto digitale» e ha indicato la
repo condivisa con Luca Marra: https://github.com/Lucamar99/scheda-dnd-interattiva
(copia locale `~/workspace/dnd-irath/repo-luca/app.js`, motore dadi righe
~6250-7100). Backup prima:
`~/workspace/dnd-irath/rollback-2026-12-29-2350-v33-pre-realismo/`.

Metodo della repo adattato in `client/src/dadi3d.ts` (identico in `app.js`),
mantenendo per Irath dadi neri, pattern draconico morbido visibile, numeri
bianchi, faccia sopra contornata in oro, scheda sotto, alert invariati,
dadi mai fuori dalla scheda e risultato dalla fisica reale (nella repo il
risultato e deciso prima e l'orientamento finale lo mostra: qui NO, resta
la faccia che si ferma sopra, come chiesto da Andrea):

- Camera prospettica vera fov ~34 gradi inclinata sul foglio (tilt 0.42),
  al posto della proiezione obliqua piatta; proiezione JS identica per
  contorno oro e ombre.
- Shader luce direzionale diffusa + speculare + rim caldo (valori repo:
  dif 0.34+0.86, spec pow42 x0.22, rim pow3 x0.16).
- Numeri come maschera alpha ancorata al piano di ogni faccia, mescolati
  crema dopo la luce; dimensione sull'inraggio della faccia (repo), cosi
  la cifra sta dentro la faccia senza tagli digitali; ombra incisione
  nella texture materiale col pattern draconico.
- Ombra di contatto morbida su canvas 2D separato sotto i dadi: ellisse
  che segue altezza/rimbalzo con nucleo scuro a contatto (repo).
- Spigoli sottili scuri alpha 0.32 con polygon offset (repo), via il filo
  dorato; contorno oro solo sulla faccia sopra a riposo.
- Moto coerente col rotolamento: attrito lineare costante (7R), omega=v/R
  con blend piu forte a contatto, rimbalzo restituzione 0.45 e velocita
  orizzontale x0.78 all'impatto (repo); margini pareti allargati (1.16R)
  per la magnificazione prospettica ai bordi.

Verifica telefono: Atletica vantaggio, d20 fermi 3 e 8 contornati in oro
con prospettiva, sfumatura di luce e ombra di contatto sulla scheda;
sezione Dadi d100 = 24 (decine 20 + unita 4) con forme ad aquilone e
numeri dentro le facce. Audit pulito, nessun overflow mobile.

Web app: motore rigenerato in `app.js`, `sw.js` cache `diario-irath-v34`,
README aggiornato, `app-source/client/src/dadi3d.ts` e
`app-source/DATA-PLAN.md` copiati. File da ricaricare su GitHub: `app.js`,
`sw.js`, `README.md`, `app-source/` (mai `assets.js` né `dati/backup.json`).
Controllo per Andrea: `https://andreacosta99.github.io/diario-di-irath/?v=34`
→ Scheda → Atletica e Dadi → d100.

## Round 2026-12-29 (SW v35): draghi bianchi su nero + tiri rapidi

Andrea (foto set Wyrmgold oro/draghi rossi): «dadi così però neri con i
draghi bianchi» e «I dadi rimangano se tiro più dadi velocemente potresti
ottimizzare?». Backup prima:
`~/workspace/dnd-irath/rollback-2026-12-29-2358-v34-pre-draghi/`.

Aspetto (`client/src/dadi3d.ts`, identico in `app.js`):
- Metallo nero lucido, draghi bianchi/argento in rilievo su ogni faccia:
  corpo serpentino con pinne dorsali, ala membranosa, testa cornuta, coda
  arricciata e artigli; rilievo con ombra portata e riflesso superiore.
- Tratti di corpo che attraversano il punto medio di ogni spigolo della
  faccia, così il drago prosegue sulla faccia adiacente come nella foto.
- Numeri bianchi gotici (Pirata One, fallback Cinzel/Georgia) grandi al
  centro faccia, dimensione sull'inraggio, faccia sopra contornata in oro.
- Font Pirata One aggiunto a `theme.css` e `index.html` web app.

Ottimizzazione tiri rapidi:
- Overlay persistente riusato: un contenitore, tre canvas, un contesto
  WebGL, buffer/texture in cache; nuovo tiro cancella RAF e pulisce i
  canvas subito, dadi/ombre precedenti rimossi, nessun accumulo DOM.
- DPR massimo 1.75 con riduzione adattiva se i frame restano lenti.
- Guardie di sequenza nei chiamanti (scheda, danni, sezione Dadi,
  sessione dormiente; stessi in `app.js`): alert/risultato/cronologia
  solo dell'ultimo tiro.

Verifica telefono: 10 tiri Atletica rapidi consecutivi, alla fine solo i
2 dadi dell'ultimo tiro (5 e 12 contornati in oro), draghi bianchi visibili
su metallo nero, numeri leggibili, dadi dentro la scheda. Audit pulito.

Web app: motore rigenerato in `app.js` con guardie sequenza, `index.html`
font Pirata One, `sw.js` cache `diario-irath-v35`, README aggiornato,
sorgenti copiate in `app-source/`. File da ricaricare su GitHub: `app.js`,
`index.html`, `sw.js`, `README.md`, `app-source/` (mai `assets.js` né
`dati/backup.json`). Controllo: `https://andreacosta99.github.io/diario-di-irath/?v=35`
→ tira Atletica più volte di fila velocemente.

## Round v36 — Pool misto nella sezione Dadi (2026-12-30)

- Richiesta Andrea (00:10 CET): dalla sezione Dadi lanciare più dadi di forme diverse insieme, es. due d10 e 1 d4.
- Backup completo prima: `~/workspace/dnd-irath/rollback-2026-12-30-0010-v35-pre-pool/` (Space + web app).
- Space `client/src/dadi.tsx`: sezione "Pool misto — forme diverse insieme" sotto il tiro singolo, contatori +/− per d4/d6/d8/d10/d12/d20/d100 con forma e conteggio, riepilogo formula in tempo reale (ordine crescente, es. 1d4 + 2d10), modificatore condiviso con quello sopra, pulsante "Lancia pool <formula>", "Svuota", limite 20 dadi con messaggio chiaro e contatore n/20. Lancio unico `rollDice3D(specs)` con tutte le forme insieme in 3D sopra la pagina; d100 conta come un dado nel totale (decine+unità, 00+0=100). Risultato: totale grande, chip con etichetta forma (D4/D10…), scomposizione per tipo `1d4 (3) + 2d10 (4, 5) = 12`; cronologia con stessa scomposizione. Tiri singoli/rapidi/vantaggio invariati; guardia sequenza: nuovo tiro sostituisce i precedenti anche dal pool.
- Web app specchiata identica: `ui.dicePool`, UI pool in `dicePage`, `throwPool()`, azioni `dice-pool`/`dice-pool-clear`/`dice-pool-roll`, stili pool in `styles.css`, risultato/cronologia con scomposizione e chip forma. Cache service worker `diario-irath-v36`, README aggiornato. `node --check app.js` e `sw.js` ok.
- Verifica telefono (probe): esempio esatto impostato con i + (d10×2, d4×1) → formula 1d4 + 2d10 → lancio: tetraedro apice 3 cerchiato oro + due d10 aquilone 4 e 5 contornati oro, draghi bianchi su nero, dentro la pagina; risultato 12 con chip D4/D10/D10 e scomposizione. Pool più grande 1d4+3d6+2d8+2d10+1d20+1d100 (10 dadi, 11 corpi): tutte le forme riconoscibili e contenute, risultato 132 con scomposizione per tipo e d100=79 contato una volta. Audit pulito, nessun overflow mobile; font Google bloccati solo dal lockdown audit.
- File da ricaricare su GitHub: `app.js`, `styles.css`, `sw.js`, `README.md`, `app-source/` (mai `assets.js` né `dati/backup.json`). Controllo Andrea: link `?v=36` → Dadi → con i + metti 2 su d10 e 1 su d4 → Lancia pool.

## Round v37 — Pagina Dadi senza doppioni, casualità vera, niente cerchi (2026-12-30)

- Richieste Andrea: pagina Dadi con sezioni "doppie" da sistemare; tiri casuali (scritto "causali"); niente cerchi intorno ai dadi/faccia sopra, solo contorno che segue la forma (d4: triangolare, nessun cerchio sull'apice); contorno sempre luminoso con glow oro ben visibile.
- Backup completo prima: `~/workspace/dnd-irath/rollback-2026-12-30-0025-v36-pre-dadi-unica/` (Space + web app).
- Pagina Dadi riorganizzata in entrambe le copie: un'unica area di lancio basata sul pool (contatori +/− per d4/d6/d8/d10/d12/d20/d100, partenza 1d20, formula in tempo reale, modificatore, vantaggio/svantaggio attivo solo con un solo d20 con nota chiara, un pulsante Lancia + Svuota, limite 20), un solo risultato con scomposizione per forma, tiri rapidi di Irath una volta, una sola cronologia. Rimossi selettore singolo, quantità e sezione pool separata (doppioni). I tiri rapidi impostano pool 1d20 + bonus e lanciano.
- Casualità: entropia `crypto.getRandomValues` (pool di 64 valori, ripiego Math.random) per orientamento, posizione, direzione/velocità/altezza di lancio e rotazione di ogni dado; direzione di lancio a tutto giro, jitter di spawn più ampio; nessun seme fisso né sequenza ripetuta; risultato sempre dalla faccia sopra dopo la fisica. Ripiego senza WebGL con crypto in entrambe le copie.
- Evidenziazione: contorno oro luminoso (glow rafforzato, shadowBlur 18) che segue il poligono della faccia superiore; d4 con contorno della silhouette triangolare del tetraedro (inviluppo convesso dei vertici proiettati), cerchio sull'apice rimosso; icona d100 senza cerchio (doppio aquilone). Ombra di contatto invariata.
- Web app specchiata: `dicePage` unica, `throwLaunch`/`throwPool`, azioni vecchie rimosse, motore rigenerato da `dadi3d.ts`, cache `diario-irath-v37`, README aggiornato, `node --check` ok.
- Verifica telefono: pagina Dadi intera senza doppioni (contatori, 1d20 di partenza, modificatore, modo, Lancia/Svuota, risultato, rapidi, cronologia una volta sola); 10 lanci 1d20 ripetuti: 17, 8, 1, 6, 17, 10, 17, 15, 1, 20 (vari, plausibili, critico e 1 naturale segnalati); pool 1d4+2d10: d4 apice 4 con contorno triangolare oro luminoso senza cerchio, d10 1 e 4 con contorno ad aquilone, totale 9. Audit pulito, nessun overflow mobile.
- File da ricaricare su GitHub: `app.js`, `styles.css`, `sw.js`, `README.md`, `app-source/` (mai `assets.js` né `dati/backup.json`). Controllo Andrea: link `?v=37` → Dadi.

## Round v38 — Schermata Dadi ottimizzata (2026-12-30)

- Richiesta Andrea con foto tablet: "Ottimizza la schermata"; dettaglio: etichette d8/d20 sotto le forme risultato piccolissime, tagliate/sovrapposte alla punta.
- Backup completo prima: `~/workspace/dnd-irath/rollback-2026-12-30-0035-v37-pre-ottimizza-dadi/` (Space + web app).
- Layout compatto centrato in entrambe le copie: card dado verticali con icona forma grande, nome e stepper +/− touch comodi, selezionate evidenziate in rosso; griglia 4 colonne compatta su telefono, 7 forme in riga da tablet (768px) in su; su PC tiri rapidi nella colonna destra visibili subito, sotto i 1024px colonna unica con rapidi compattati; modificatore e Normale/Vantaggio/Svantaggio in una riga compatta; formula una sola volta ben visibile; spazi verticali ridotti, cronologia compatta.
- Pool mantenuto dopo il lancio: contatori restano selezionati e Lancia resta attivo per rilanciare lo stesso pool; azzeramento solo con Svuota.
- Risultato: totale grande, chip dado più grandi (58×64 web / h-16 Space) con valore sopra ed etichetta tipo (D8/D20, 11px) sotto con spazio chiaro, nessuna sovrapposizione o taglio; scomposizione una sola volta (rimossa formula duplicata da testata/etichetta risultato in entrambe le copie).
- Web app: CSS pool/result ottimizzato, larghezza pagina Dadi max 1020px centrata, cache `diario-irath-v38`, README aggiornato, `node --check` ok.
- Verifica: desktop 1440 pool 3d8+1d20 lanciato due volte consecutive senza riselezionare (38 poi 36), contatori rimasti 3 e 1, Lancia attivo, chip D8/D8/D8/D20 leggibili, scomposizione unica `3d8 (7, 8, 3) + 1d20 (18) = 36`, dadi con contorno oro luminoso senza cerchi dentro la pagina, tiri rapidi visibili a destra; telefono griglia 4 colonne compatta con tutta l'area di lancio e inizio risultato in una schermata, nessun overflow. Tablet: breakpoint 768px a 7 colonne (viewport tablet dedicato non disponibile nel probe; verificati telefono e desktop).
- File da ricaricare su GitHub: `app.js`, `styles.css`, `sw.js`, `README.md`, `app-source/` (mai `assets.js` né `dati/backup.json`). Controllo Andrea: link `?v=38` → Dadi.

## Round v39 — Dado solido, niente tagli, etichette leggibili (2026-12-30)

- Foto Andrea v38 tablet: etichetta D20 sotto chip ancora minuscola/tagliata; dado con contorni bucati (fessure chiare agli spigoli, silhouette spezzata, draghi quasi invisibili, numeri laterali grigi); layout tablet tagliato ai lati.
- Backup completo prima: `~/workspace/dnd-irath/rollback-2026-12-30-0042-v38-pre-dado-solido/` (Space + web app).
- Dado solido (`dadi3d.ts`, motore web rigenerato): nucleo opaco del poliedro intero disegnato sotto facce rientrate e smussi (scala 0,99), così tra smussi/angoli non si vedono mai fessure o trasparenze; rientro facce ridotto (d6 0,93, d4 0,96, altri 0,965); luce di base più alta (0,48+0,78·diffusa), attenuazione facce laterali a riposo 0,42→0,70, numeri maschera più bianchi (0,92): draghi argento e numeri laterali visibili. Contorno oro luminoso solo faccia sopra, niente cerchi.
- Nessun taglio orizzontale: contenitore Dadi `w-full max-w-full min-w-0 overflow-x-clip box-border`, griglia forme `repeat(4/7, minmax(0,1fr))` in entrambe le copie; web `.dice-page` max-width min(1020px,100%), box-sizing/min-width 0 su card e controlli, controlli con wrap.
- Chip risultato: altezza riservata 68px, etichetta tipo 13px sotto il valore con spazio chiaro in entrambe le copie.
- Cache web `diario-irath-v39`, README aggiornato, `node --check` ok.
- Verifica: desktop lancio 1d20 con ingrandimento del dado — silhouette continua senza buchi, faccia sopra 16 contornata in oro luminoso, numeri laterali 4/20/9/15 bianchi leggibili, draghi argento visibili sulle facce; telefono pagina Dadi intera senza tagli (forme, modificatore, modo, Lancia/Svuota visibili). Viewport tablet dedicato (768/820/1024) non disponibile nel probe: verificati breakpoint e protezioni minmax/box-sizing; conferma finale sul tablet di Andrea.
- File da ricaricare su GitHub: `app.js`, `styles.css`, `sw.js`, `README.md`, `app-source/` (mai `assets.js` né `dati/backup.json`). Controllo Andrea: link `?v=39` → Dadi, da tablet senza zoom.

## Round v40 — dadi buggati, contorno nero, drago vero (2026-12-30)

- Segnalazione Andrea con foto tablet: pool 1 per forma con d4 triangolo nero pieno, d6 lastra, d10 rombo piatto, un dado fuori a sinistra; chip risultato con rettangoli neri pieni non voluti; icone selettore nere piene. Poi: «non vedo il drago stampato sui dadi vedo delle linee puoi fare il drago?» con foto Wyrmgold.
- Causa dadi piatti: il nucleo opaco aggiunto in v39 (scala 0,99, colore piatto) con polygon offset sulle facce texturizzate copriva le facce di d4/d6/d10 (inraggio piccolo). Correzione alla radice: facce intere senza rientro (inset 1), niente nucleo, niente polygon offset, spigoli appena accennati (alpha 0,16, colore caldo) — niente contorno nero, niente fessure.
- Contenimento: margine pareti/spawn 1,16R → 1,42R, clamp a riposo 1,38R: la prospettiva ai bordi non fa più uscire il dado dalla pagina.
- Drago bianco riconoscibile: silhouette piena dentro il cerchio utile della faccia (scala 0,88), testa cornuta con denti/occhio, grande ala membranosa con dita, corpo serpentino unico con contorno scuro, pinne dorsali, zampe con artigli, coda arricciata a freccia. Tolti tratti sugli spigoli e rotazioni a 90° (erano le «linee»), fondo scaglie quasi invisibile, velo centrale per il numero. Orientamento coerente (0/180°).
- Chip risultato chiari: fondo bianco, bordo oro, valore scuro, sagoma del dado delineata + label D rossa 13px. Icone selettore solo contorno (bianco/rosa chiaro, bordo grigio/rosso). Web app: dieShape solo contorno, CSS chip chiaro.
- Backup completo prima: `~/workspace/dnd-irath/rollback-2026-12-30-0010-v39-pre-drago-vero/`.
- Cache web app: `diario-irath-v40`. File da ricaricare su GitHub: `app.js`, `styles.css`, `sw.js`, `README.md`, `app-source/`. Mai `assets.js` né `dati/backup.json`.
- Verifiche probe desktop: pool 1d4+1d6+1d8+1d10+1d12+1d20+1d100 in rotolamento — tutte forme solide 3D con numeri bianchi e drago argento, dentro la pagina; a riposo totale 90 con chip chiari D4…D100 e scomposizione. Singolo 1d20 = 16, chip chiaro. Audit pulito salvo font Google bloccati dal lockdown; nessun overflow mobile. Tablet reale e giudizio finale sul drago: conferma Andrea con link `?v=40`.

## Round v41 — drago intero sulle facce triangolari (2026-12-30)

- Verifica interna su v40: silhouette drago ancora potenzialmente tagliata su d4/d8/d20 e continuità spigoli disattivata (`k < 0`). Non pubblicata così.
- Correzione: scala silhouette 0,72 (punto più lontano ala dist 0,525 dal centro → 0,378, dentro il cerchio utile ~0,40 di ogni faccia), tratti ispessiti per compensare; testa/corna, ala, artigli e coda interamente dentro l'area utile anche triangolare. Continuità spigoli riattivata con artigli pieni curvi che attraversano spigoli alterni e proseguono sulla faccia adiacente, niente linee/graffi.
- Mantenuti fix v40: forme solide senza nucleo nero, chip/icone chiari senza contorno nero, contenimento 1,42R.
- Backup prima: `~/workspace/dnd-irath/rollback-2026-12-30-0020-v40-pre-drago-intero/`. Cache web app `diario-irath-v41`, entrambe le copie aggiornate (motore rigenerato in app.js, node --check OK).
- File da ricaricare su GitHub: `app.js`, `styles.css`, `sw.js`, `README.md`, `app-source/`. Mai `assets.js` né `dati/backup.json`.
- Verifica probe desktop ingrandita: pool 1d4+1d6+1d8+1d10+1d12+1d20+1d100 in rotolamento, tutte forme solide, numeri bianchi, drago argento intero sulle facce con artigli sugli spigoli, dadi dentro la pagina. Audit pulito salvo font Google da lockdown, nessun overflow mobile. Controllo Andrea: link `?v=41` → Dadi, da tablet.

## Round v42 — pattern ad anello di Andrea, niente bordo dorato (2026-12-30)
- Backup: `~/workspace/dnd-irath/rollback-2026-12-30-0027-v41-pre-pattern-anello/`.
- Andrea: «non vorrei neanche il bordo dorato e il drago non sembra un drago» + pattern fornito (drago ad anello, testa in alto, segmenti circolari con punte). Applicato bianco su nero intorno al numero: segmenti con vuoto scuro e punto bianco, punte esterne, testa con muso/denti/cresta/occhio in alto; vecchio drago a spirale rimosso.
- Bordo dorato/glow faccia sopra rimosso del tutto; bordo oro chip risultato → grigio.
- Entrambe copie, cache `diario-irath-v42`, node --check OK. Probe desktop: d20 a riposo 20 critico, pattern segmentato visibile, nessun contorno oro.
- File da ricaricare: `app.js`, `styles.css`, `sw.js`, `README.md`, `app-source/` (mai `assets.js`, mai `dati/backup.json`). Controllo Andrea: `?v=42` da tablet.

## Round v43 — pattern per faccia, forme, risultati senza rettangoli (2026-12-30)
- Backup: `~/workspace/dnd-irath/rollback-2026-12-30-0038-v42-pre-pattern-forme-risultati/`.
- Pattern ad anello scalato entro inraggio per tipo faccia (triangoli 0.60, d6 0.80, d10 0.74, d12 0.92) e ispessito (segmenti/arco più spessi): niente tagli su d4/d8/d12.
- Camera più inclinata (tilt 0.42→0.58, shader+proiezione): d6/d8/d10 mostrano facce laterali, niente lastre frontali.
- Risultati stampati senza rettangoli/box/bordi: solo sagoma forma con numero dentro e label D sotto, sfondo trasparente (Space + web app).
- Entrambe copie, cache `diario-irath-v43`, node --check OK. Probe desktop pool una forma per tipo: totale 54, chip sagoma, pattern visibile, dadi dentro pagina.
- File da ricaricare: `app.js`, `styles.css`, `sw.js`, `README.md`, `app-source/` (mai `assets.js`, mai `dati/backup.json`). Controllo Andrea: `?v=43` da tablet.

## Round v44 — pattern adattato, sagome, risultati e alert sempre visibili (2026-12-30)
- Backup: `~/workspace/dnd-irath/rollback-2026-12-30-0044-v43-pre-pattern-adattato/`.
- Pattern adattato per forma: pochi segmenti grossi (7 su triangoli, 9 altri), anello più grande, allungato a rombo su d8/d10, pieno su d12, velo centrale leggero.
- Sagome risultati come veri dadi dall'alto: d4 triangolo con apice, d8 rombo allungato, d10 aquilone, d12 pentagono, d20/d100 esagono con triangolo interno; numero centrato, label sotto, niente rettangoli.
- Risultati sempre leggibili: area risultati sopra overlay (z-30), dadi svaniscono dopo 1,8s a riposo.
- Alert del tiro anche in sezione Dadi (pool e rapidi): stesso stile scheda, formula/scomposizione/modificatore/totale/critico, sopra i dadi, chiudibile.
- Entrambe copie, cache `diario-irath-v44`, node --check OK. Probe: pool totale 58 con sagome; alert 1d20 visibile in basso (bbox y837/900).
- File da ricaricare: `app.js`, `styles.css`, `sw.js`, `README.md`, `app-source/` (mai `assets.js`, mai `dati/backup.json`). Controllo Andrea: `?v=44` da tablet.

## Round v45 — pattern più piccolo e tenue, layout risultati (2026-12-30)
- Backup: `~/workspace/dnd-irath/rollback-2026-12-30-0052-v44-pre-pattern-piccolo-layout/`.
- Pattern ridotto ~26% (fit ×0.74), segmenti più sottili, alpha 0.72 semitrasparente; numero bianco pieno dominante.
- Numeri risultati centrati otticamente per sagoma (offset d4/d10/d12), sagome allineate in basso, label allineate, spaziatura uniforme, riga centrata.
- Entrambe copie, cache `diario-irath-v45`, node --check OK. Probe pool: dadi dentro pagina senza taglio a destra, totale 94, chip centrati, alert visibile.
- File da ricaricare: `app.js`, `styles.css`, `sw.js`, `README.md`, `app-source/` (mai `assets.js`, mai `dati/backup.json`). Controllo Andrea: `?v=45` da tablet.

## Round v46 — aggiornamento cache web app (2026-12-30)
- Backup: `~/workspace/dnd-irath/rollback-2026-12-30-0059-v45-pre-aggiornamento-cache/`.
- Problema: sul tablet il service worker serviva la copia vecchia perché index.html richiamava app.js/styles.css senza versione (file live GitHub identici ai locali v45).
- Fix: asset versionati `?v=46` in index.html, cache `diario-irath-v46`, network-first no-store per html/js/css con fallback offline, skipWaiting+clients.claim, cancellazione cache vecchie, registrazione `sw.js?v=46` con updateViaCache none + reg.update() e reload una volta a controllerchange.
- File da ricaricare: `index.html`, `app.js`, `styles.css`, `sw.js`, `README.md`, `app-source/` (mai `assets.js` contenuti, mai `dati/backup.json`). Controllo Andrea: link `?v=46`.

## Round v47 — layout tablet anti-taglio + asset rinominati anti-cache (2026-12-30)

- Backup: `~/workspace/dnd-irath/rollback-2026-12-30-0103-v46-pre-layout-tablet/`.
- Foto Andrea (v46): pagina Dadi tablet tagliata a sinistra/destra, card d4/d100 fuori schermo, modificatore tagliato; pattern ancora grande/meno trasparente perché il dispositivo eseguiva app.js vecchio.
- Web app `styles.css`: blocco v47 anti-taglio: `.dice-page` 100%/max min(1020px,100%), overflow-x clip; pool/celle/controlli min-width 0; griglia forme 4 colonne, da 768px 7 colonne minmax(0,1fr); stepper flessibili stretti 640-1024; padding ridotti tablet.
- Etichetta visibile «Versione v47» in fondo alla pagina Dadi (web app e Space) per verifica Andrea.
- Asset rinominati mai in cache: `app-v47.js`, `styles-v47.css` richiamati da index.html e precache SW; cache `diario-irath-v47`; registrazione `sw.js?v=47`. Pattern piccolo/trasparente v45 mantenuto.
- File da ricaricare su GitHub: `index.html`, `app-v47.js`, `styles-v47.css`, `app.js`, `styles.css`, `sw.js`, `README.md`, `app-source/`; mai `dati/backup.json`.
- Controllo Andrea: link `?v=47` → Dadi → etichetta «Versione v47» in fondo, 7 forme intere senza tagli, pattern piccolo e tenue.

## Round v48 — pattern decisamente più piccolo e trasparente (2026-12-30)

- Backup: `~/workspace/dnd-irath/rollback-2026-12-30-0108-v47-pre-pattern-piccolo/`.
- Verifica: online app-v47.js conteneva già fit*0.74 e alpha 0.72; causa pattern ancora grande: `Math.max(fit, 0.62)` ingrossava segmenti/tratti.
- Fix entrambe copie: fit *0.55, alpha pattern 0.45, rimosso pavimento Math.max(fit,0.62) (segmenti proporzionati), numero bianco pieno dominante. Etichetta «Versione v48», asset app-v48.js/styles-v48.css, cache diario-irath-v48, layout tablet v47 mantenuto.
- File da ricaricare: index.html, app-v48.js, styles-v48.css, app.js, styles.css, sw.js, README.md, app-source/; mai dati/backup.json.
- Controllo Andrea: link ?v=48 → Dadi → etichetta «Versione v48», pattern piccolo e tenue.

## Round v49 — proporzioni pattern coerenti, etichette centrate, layout intero (2026-12-30)

- Backup: `~/workspace/dnd-irath/rollback-2026-12-30-0114-v48-pre-proporzioni/`.
- Foto Andrea v48: etichette D spostate rispetto alle sagome, pattern con proporzioni diverse tra dadi, pagina tagliata ai lati.
- Fix entrambe copie: pattern stessa proporzione su tutti i dadi (fit uniforme 0.45, alpha 0.45); etichetta tipo dado blocco a larghezza piena centrato sotto la sagoma, nessun transform/offset residuo; numero centrato; layout tablet fluido (pool 7 colonne minmax(0,1fr) fino a 1024, controlli wrap, niente overflow).
- Etichetta «Versione v49», asset app-v49.js/styles-v49.css, cache diario-irath-v49.
- File da ricaricare: index.html, app-v49.js, styles-v49.css, app.js, styles.css, sw.js, README.md, app-source/; mai dati/backup.json.
- Controllo Andrea: link ?v=49 → Dadi → «Versione v49», una forma per tipo → etichette D centrate sotto le sagome, pagina intera.

## Round v50 — Manuale del Giocatore 2024 dal Drive di Andrea (2026-12-30)

- Backup: `~/workspace/dnd-irath/rollback-2026-12-30-0124-v49-pre-manuale-phb/`.
- Manuale scaricato dal Drive di Andrea (390 pagine, 256 MB) in `workspace/dnd-irath/manuale-drive/`; PDF NON caricato nella repo pubblica. Lettura a tutto schermo apre la copia Drive di Andrea con ancora `#page=N`.
- Indice di ricerca `indice-manuale.json` (472 KB, parola->pagine + titoli pagina, nessun estratto di testo) nel progetto web e nello Space (import pigro alla prima ricerca).
- Pagina Manuale entrambe copie: PHB 2024 principale con pulsante Leggi a tutto schermo, segnalibri capitoli (pagg. 10/36/52/180/202/216/238), ricerca multi-parola con normalizzazione accenti e intersezione pagine, risultati pagina+titolo con click su Drive alla pagina; SRD riferimento secondario.
- Etichetta «Versione v50», asset app-v50.js/styles-v50.css, cache diario-irath-v50.
- File da ricaricare: index.html, app-v50.js, styles-v50.css, app.js, styles.css, sw.js, indice-manuale.json, README.md, app-source/; mai dati/backup.json né il PDF del manuale.
- Controllo Andrea: link ?v=50 → Manuale → cerca «paladino» → risultati con pagine, tocca uno e si apre il tuo Drive alla pagina giusta.

## Round v51 — Manuale pulito: PHB in alto, SRD secondario separato (2026-12-30)

- Backup: `~/workspace/dnd-irath/rollback-2026-12-30-0133-v50-pre-manuale-pulito/`.
- Foto Andrea v50: segnalibri PHB e SRD mescolati, layout spostato/tagliato a destra su tablet.
- Fix entrambe copie: sezione PHB in alto con ricerca, Leggi a tutto schermo, capitoli e segnalibri rapidi tutti PHB su Drive (Combattimento 26, Condizioni e riposi 31, Paladino 134, Giuramento di Devozione 138, Equipaggiamento 216, Incantesimi 238, verificati sull'indice); SRD sotto in sezione «SRD 5.2.1 · riferimento secondario» con segnalibri etichettati SRD; layout Manuale centrato max 860px, segnalibri wrap centrati, niente tagli tablet.
- Etichetta «Versione v51», asset app-v51.js/styles-v51.css, cache diario-irath-v51.
- File da ricaricare: index.html, app-v51.js, styles-v51.css, app.js, styles.css, sw.js, indice-manuale.json, README.md, app-source/; mai dati/backup.json né il PDF.
- Controllo Andrea: link ?v=51 → Manuale → segnalibri Paladino pag. 134 apre il tuo Drive; SRD separato sotto.

## Round v52 — Link anteprima Drive, niente download (2026-12-30)

- Andrea: premendo i segnalibri del Manuale 2024 glielo faceva scaricare di nuovo.
- Fix entrambe copie: URL PHB da `/view` a `/preview` (`https://drive.google.com/file/d/1NRRBVvQsblqrutjZb4b1pYpNNsPFkalF/preview#page=N`) per segnalibri, ricerca e Leggi a tutto schermo; mai link download/export, apre il visore Drive senza scaricare.
- Backup: `~/workspace/dnd-irath/rollback-2026-12-30-0136-v51-pre-preview-drive/`.
- Etichetta «Versione v52», asset app-v52.js/styles-v52.css, cache diario-irath-v52.
- File da ricaricare: index.html, app-v52.js, styles-v52.css, app.js, styles.css, sw.js, indice-manuale.json, README.md, app-source/; mai dati/backup.json né il PDF.
- Controllo Andrea: link ?v=52 → Manuale → Paladino pag. 134: si apre il visore, nessun download.

## Round v53 — Ricarica completa, etichetta anche in Manuale (2026-12-30)

- Andrea non vedeva le modifiche su GitHub; verifica parent: live v52 identico locale, commit 8c8cddedd5.
- Ricarica come v53 stessi contenuti: etichetta «Versione v53» in fondo pagina Dadi e in alto pagina Manuale, entrambe copie; asset nuovi app-v53.js/styles-v53.css, cache diario-irath-v53.
- Backup: `~/workspace/dnd-irath/rollback-2026-12-30-0143-v52-pre-ricarica-v53/`.
- File da ricaricare TUTTI: index.html, app-v53.js, styles-v53.css, app.js, styles.css, sw.js, indice-manuale.json, assets.js, data.js, party-photos.js, storia.js, apertura.js, README.md, app-source/; mai dati/backup.json né il PDF.
- Controllo Andrea: link ?v=53 → Manuale: in alto «Versione v53», segnalibri PHB aprono anteprima Drive senza download.

## Round v54 — Manuale in 8 parti Drive, anteprima funzionante (2026-12-30)

- Causa foto Andrea: Drive rifiuta anteprima file 256 MB («troppo grande») e propone Scarica; anche SRD sotto mostrava pagina legale invece della 14.
- Parent ha diviso il manuale in 8 parti da 49 pagine sul Drive privato di Andrea (1-49, 50-98, 99-147, 148-196, 197-245, 246-294, 295-343, 344-390; fileId in `PHB_PARTS`).
- Entrambe copie: `phbUrl(pagina)` apre la parte giusta in `/preview#page=` pagina interna (es. Paladino 134 → parte 3, pagina 36); usato da capitoli, segnalibri rapidi, risultati ricerca, Leggi a tutto schermo e pulsante Manuale su Drive. Nessun link al file intero.
- Backup: `~/workspace/dnd-irath/rollback-2026-12-30-0155-v53-pre-parti-drive/`.
- Etichetta «Versione v54», asset app-v54.js/styles-v54.css, cache diario-irath-v54.
- File da ricaricare: index.html, app-v54.js, styles-v54.css, app.js, styles.css, sw.js, indice-manuale.json, assets.js, data.js, party-photos.js, storia.js, apertura.js, README.md, app-source/; mai dati/backup.json né il PDF.
- Controllo Andrea: link ?v=54 → Manuale → Paladino pag. 134: si apre l'anteprima della parte 3 alla pagina del Paladino, senza download.

## Round v55 — Podcast nel repository pubblico + SRD testuale (2026-12-30)

- Andrea ha scelto: «Metti il podcast nel repository GitHub pubblico come il backup e aggiorna il Diario». L'unico episodio «Irath: i diari del drago nero» non usa più il link temporaneo in scadenza il 31 dicembre 2026.
- Backup completo prima delle modifiche: `~/workspace/dnd-irath/rollback-2026-12-30-1102-v54-pre-podcast-github-srd/` (sorgenti Space + web app completa, circa 97 MB).
- Podcast: il file unico preparato `podcast.js` conteneva `window.PODCAST_IRATH` come data URI MP3 ricompresso a 48 kbps mono (7.266.436 byte, SHA-256 `57faf95b4407232d9066dbc0724d52f6ac7e6a934f8c068f8f6d1b04f4c27dca`), ma il connettore GitHub lo ha rifiutato con HTTP 413 anche da solo. Stesso audio, senza ricompressione ulteriore: data URI diviso in `podcast-1.js` e `podcast-2.js` (circa 3,63 MB ciascuno) e piccolo `podcast.js` loader che li carica in sequenza e ricompone `window.PODCAST_IRATH` (`window.PODCAST_IRATH_READY`). In entrambe le copie il file si carica in modo lazy solo premendo «Ascolta l'episodio» in Diario → Podcast; poi compare il player con l'audio. Nello Space lo script arriva dall'URL GitHub Pages stabile, nella web app dal percorso relativo `podcast.js`. Condividi/copia link e «Apri pagina Podcast» usano il link stabile `https://andreacosta99.github.io/diario-di-irath/?v=55#podcast`, che apre Diario → Podcast; non viene condiviso il file JavaScript grezzo.
- Migrazione dati idempotente con marcatore `podcastGithubAt`: aggiorna solo l'episodio unico se è ancora presente con il vecchio link temporaneo, rimuove la frase di scadenza dalla descrizione, non lo reinserisce se Andrea lo ha eliminato e non sovrascrive un diverso link scelto da lui. Space: azione `aggiornaPodcastGithub` da eseguire dopo la pubblicazione. Web app: stessa migrazione in `normalizeState`, con salvataggio immediato se il marcatore è nuovo.
- SRD secondario: verificato sul PDF reale che pagina stampata = pagina PDF (405 pagine; Combattimento pag. 14, Paladino pag. 70). Il bug era Safari che ignora `#page=14` nell'iframe e mostra pagina 1 «Informazioni legali». Il visore non dipende più da iframe/PDF: testo SRD estratto pagina per pagina dal PDF locale con `pdftotext -bbox-layout`, ordinato per colonne, con titoli/paragrafi/liste/righe di tabella, deifenazione e correzione artefatti noti. Dati identici nelle due copie: Space `client/src/srd-pages.json` importato lazy, web `srd-pages.js` (`window.SRD_PAGES`) caricato lazy aprendo la sezione.
- UI SRD in entrambe le copie: sezione «SRD 5.2.1 · riferimento secondario» chiudibile/apribile; segnalibri rapidi, pagina precedente/successiva, campo «vai a pagina» 1–405, indicazione pagina corrente, contenuto testuale scorrevole senza tagli su telefono/tablet, indice capitoli chiudibile e pulsante «PDF ufficiale a tutto schermo» verso `https://media.dndbeyond.com/compendium-images/srd/5.2/IT_SRD_CC_v5.2.1.pdf`. Segnalibri, capitoli e risultati ricerca SRD aprono la sezione, impostano la pagina giusta e scorrono al visore. Manuale del Giocatore 2024 in 8 parti Drive invariato.
- Etichetta visibile «Versione v55» in Podcast, Manuale e Dadi, entrambe le copie. Web app: asset nuovi `app-v55.js`/`styles-v55.css` (copie identiche anche come `app.js`/`styles.css`), `index.html` aggiornato, service worker cache `diario-irath-v55`, registrazione `sw.js?v=55`. `podcast.js`/`podcast-1.js`/`podcast-2.js` e `srd-pages.js` non sono precaricati: entrano in cache runtime solo dopo il primo uso.
- File da pubblicare su GitHub: `index.html`, `app-v55.js`, `styles-v55.css`, `app.js`, `styles.css`, `sw.js`, `README.md`, `podcast.js`, `podcast-1.js`, `podcast-2.js`, `srd-pages.js` e i sorgenti modificati in `app-source/` (`client/src/podcast.tsx`, `client/src/manuale.tsx`, `client/src/dadi.tsx`, `client/src/srd-pages.json`, `server/src/contenuti.ts`, `server/src/actions.ts`, `DATA-PLAN.md`). Mai `dati/backup.json`, mai il PDF del Manuale del Giocatore, mai token/credenziali, non `podcast-irath.mp3`.
- Controllo Andrea: link `https://andreacosta99.github.io/diario-di-irath/?v=55` → Diario → Podcast («Versione v55», Ascolta l'episodio) e Manuale → SRD → Combattimento pag. 14 (deve mostrare «Combattimento», non «Informazioni legali») e Paladino pag. 70.

## Round v56 — Integrazione libri del Master (2026-12-30)

- Backup completo v55 prima delle modifiche: `~/workspace/dnd-irath/rollback-2026-12-30-1140-v55-pre-integrazione-libri/` (Space, web app, storia dettagliata).
- Andrea ha letto le differenze (`differenze-diario-master-2026-12-30.md`, `differenze-libro-primo-2026-12-30.md`) e approvato l'integrazione, con esclusioni tassative: niente Debiti, domande irrisolte, Xylo/Fiona, pettorale di Veridiana, ampolla, pozione immunità veleno, ascia bipenne, cotta di maglia; bracciali restano Guerriero di Duna; niente sezione Oggetti e segni/Appunti/Fili aperti; famiglio Leone non in scheda; occhio resta prova di coraggio in cambio dell'alabarda; marchio svanito e ginocchia restano; numeri Sigillo invariati.
- Integrato solo: passato giovanile di Irath (cenere fredda, promessa tra i vicoli, maschere sottili, ultima notte prima del bivio, brace che tradisce la presenza) e dettagli narrativi nuovi nei capitoli esistenti da entrambi i libri (dialogo Zarak/autocritica, Kaelen cerchio di cenere/Enel, arto fantasma ali/Bastione, benedizione misurata male, goblin indifeso, sicari Malik, duello Kragthor in fasi, orsogufo ferito, attacco mirato a Loki, elmo padre Zarak, Shurruth elementale, Fantasmi rossi di Thay, Vane nano, oasi che dispone, famiglia ZZ, Sfera che si autoprotegge nel ghiaccio); dossier compagni Libro Primo in coda alle 8 schede party.
- Meccanismo: append idempotente in coda a capitoli/schede esistenti, marcatore `libriMasterAt`; Space azione `integraLibriMaster` (post_submit), web `applyLibriMaster` in normalizeState. Non reinserisce voci eliminate, non sovrascrive testi di Andrea.
- `storia-irath-dettagliata.md` locale aggiornata con le stesse integrazioni.
- Podcast NON rigenerato/caricato in v56: lo genera il parent solo dal diario di Irath come prima e lo manda ad Andrea prima del caricamento.
- Web v56: asset `app-v56.js`/`styles-v56.css`, cache `diario-irath-v56`, etichetta Versione v56; file v55 rimossi dal repo dopo pubblicazione; mai `dati/backup.json`, mai PDF Manuale.

## Round v57 — Cenere fredda visibile anche con dati locali (2026-12-30)

- Andrea non vedeva «la notte della cenere fredda» nella Storia: `storia.js` web aveva 0 occorrenze e la migrazione v56 dipendeva dai dati già presenti.
- Backup completo v56 prima: `~/workspace/dnd-irath/rollback-2026-12-30-1148-v56-pre-cenere-fredda/`.
- Correzioni: integrazioni incluse nei capitoli di `storia.js` e `server/src/storia-dettagliata.ts`, dossier nel seed `data.js`; migrazione client/server sempre attiva e idempotente per contenuto, inserisce capitoli/schede mancanti senza sovrascrivere modifiche di Andrea; web salva subito lo stato migrato nel browser. Asset/cache/etichetta v57, file v56 rimossi dopo pubblicazione. Podcast invariato, non caricato.

## Round v58 — Niente appendice, cenere fredda in testa (2026-12-30)

- Andrea vedeva di nuovo Appendice e «Ciò che resta da fare» e ancora non la cenere fredda sul dispositivo.
- Backup completo v57 prima: `~/workspace/dnd-irath/rollback-2026-12-30-1154-v57-pre-appendice-cenere/`.
- Rimossi Capitolo 21 «Ciò che resta da fare» e entrambe le Appendici da seed (`storia.js`, `storia-dettagliata.ts`, `data.js`, storia locale); migrazione client/server li elimina anche da dati esistenti/localStorage senza reintrodurli.
- Capitolo 1 rinominato «Il giorno della cenere fredda e il castello che brucia», passato giovanile all'inizio del capitolo (non in coda), migrazione forzata idempotente che lo garantisce preservando modifiche utente. Asset/cache/etichetta v58, file v57 rimossi dopo pubblicazione. Podcast invariato, non caricato.

## v59 (2026-12-30)
Danni armi con Forza +6 (competenza solo a colpire), attacco bonus talento
Maestro delle Armi su Asta separato, proprietà/padronanza SRD 5.2.1
modificabili sotto ogni arma (Alabarda Doppio fendente, Spada lunga
Fiaccare, Maglio Rovesciamento — verificati su srd-pages.json pp.102-103),
podcast rigenerato 16:45 ricompresso 48kbps mono in podcast-1/2.js.
Backup v58: rollback-2026-12-30-1206-v58-pre-danni-bonus.

## Round v68 — Revisione interfacce e icone (2026-12-30)

- Backup v67 prima delle modifiche: `~/workspace/dnd-irath/rollback-2026-12-30-1453-v67-pre-revisione-interfacce/` e copia completa repo `~/workspace/dnd-irath/rollback-2026-12-30-1455-repo-v67-completa/` (105 file).
- Andrea (screenshot web app v67): pagina a tutta larghezza, imbuto grande e solo in Azioni, caselline proprietà arma duplicate/troncate con (?) inutile, (?) sparsi, icone nav incoerenti, lenti mancanti.
- Correzione prima nel sorgente Space, poi rigenerata solo l'interfaccia web (`index.html`, `app.js`/`app-v68.js`, `styles.css`/`styles-v68.css`, `sw.js`, `app-source/`): mai cancellati né modificati `dati/backup.json`, storia, podcast, manuale, assets o seed.
- Hash SHA-256 prima/dopo identici per 24 file protetti locali (data/, manuale/, assets/, data.js, storia.js, podcast*.js, indice-manuale.json, srd-*.js, assets.js, party-photos.js, apertura.js, manifest).
- Pagine centrate davvero: Scheda/barra max 1240px, altre pagine max 1040px, margini di sfondo su PC/tablet (rimossa l'efficacia della regola `.page-wrap{max-width:100%}`).
- Lente e imbuto SVG piccoli (32px, icone Lucide Search/Filter) sulla stessa riga del titolo in Diario Storia/Sessioni/Lore/Party/Note, Scheda Azioni/Incantesimi/Inventario e Manuale; chiusi di default, la lente apre la ricerca sotto, l'imbuto filtri/ordine. Azioni ha ora una ricerca vera.
- Armi: solo chip proprietà/padronanza espandibili singolarmente, modifica con matita (campo `specialty` preservato); rimossa la casellina duplicata e il (?) per arma. (?) solo nelle intestazioni di sezione.
- Icone navigazione coerenti Lucide (Feather, Shield, BookOpen, Dices, TrendingUp, ListOrdered) in entrambe le copie.
- Web v68: asset `app-v68.js`/`styles-v68.css`, cache `diario-irath-v68`, etichetta Versione v68.

## v69 (2026-12-30) — rifiniture richieste da Andrea, stessa procedura v68

Backup completo v68 prima (repo + sorgente Space), hash file protetti
prima/dopo, solo codice interfaccia, screenshot live pagina per pagina.
Diario: intro su una sola linea; rimossa ogni etichetta «Versione v68»
visibile (versione solo nel link ?v=69 e negli asset). Manuale: testo
lungo introduttivo nel (?) accanto al titolo (con dati Irath), SRD 5.2.1
rinominata senza «riferimento secondario» e posta sopra, Manuale del
Giocatore 2024 chiudibile sotto, entrambi chiusi di default (ricerca
apre i risultati). Dadi: rimossa la frase introduttiva, +/− grandi e
chiari per ogni forma. Extra: rimossa intro. Indice: rimossi intro e
riga PF/slot. Asset app-v69.js/styles-v69.css, cache diario-irath-v69.

## v70 (2026-12-30) — rifiniture, stessa procedura approvata

Backup completo v69 prima, hash protetti prima/dopo, solo codice,
screenshot live pagina per pagina, nessuna etichetta Versione.
Diario: via sottotitolo, via testo modello recap (bottone resta), via
contatori voci/ordine cronologico. Manuale: tutte le sezioni
richiudibili e chiuse di default (SRD, Giocatore 2024, regole,
incantesimi; ricerca apre). Pagina «Dadi» (non Dadi digitali): sezione
richiudibile «Tiri rapidi» riordinata Armi, Tiri salvezza, Abilità,
Incantesimi e iniziativa, valori invariati. Extra: via frase
progressione (tabella resta), backup in gruppi richiudibili. Indice:
cinque sezioni in schede leggibili con icone coerenti. Asset
app-v70.js/styles-v70.css, cache diario-irath-v70.
Correzione v71: la verifica live v70 ha trovato i pulsanti Tiri rapidi
vuoti nella web app (return a capo, ASI) e icone Indice non visibili;
corretti e ripubblicati come asset v71 perché GitHub Pages serviva
ancora il vecchio app-v70.js dalla cache. Contenuti v70 invariati.

## v72 — Titoli più in basso, + accanto alla lente (2026-12-30)

- Backup completo v71 prima (`rollback-2026-12-30-1556-repo-v71-completa`, 118 file; Space `rollback-2026-12-30-1556-v71-pre-titoli`), hash file protetti prima/dopo identici, solo codice interfaccia.
- Sottosezioni Diario (Storia/Sessioni/Lore/Party/Note/Podcast): titolo spostato più in basso (`mt-8`/32px), icone lente/imbuto/+ piccole stessa riga titolo; via bottoni testuali Aggiungi/Nuova, sostituiti dal + accanto alla lente con stessa funzione (aria-label completo).
- Stesso pattern dove l'aggiunta esiste: Azioni (+ Aggiungi arma), Inventario (+ Aggiungi oggetto), liste Tratti/Background/Note/Famiglio (ListEditor + accanto al titolo), Incantesimi personalizzati (+ accanto al titolo), Indice/Extra (+ Nuova sessione). Nessun + inventato in Manuale/Dadi.
- Asset/cache v72, nessuna etichetta Versione visibile.

## v75 — Sottotitoli via, cornice esterna via, rifiniture (2026-12-30)

- Backup completo v74 prima (`rollback-2026-12-30-1615-repo-v74-completa`, 124 file; Space `rollback-2026-12-30-1615-v74-pre-rifiniture`), hash protetti identici, solo codice interfaccia.
- Diario: rimossi tutti i sottotitoli descrittivi delle sottosezioni (Storia/Sessioni/Lore/Party/Note/Podcast).
- Via cornice/contenitore rosso esterno che racchiudeva tutti i box in tutte le pagine; restano contorni rossi dei singoli box, fondo pagina bianco opaco leggibile, sfondo visibile ai lati.
- Manuale: «Regole rapide per Irath» chiudibile, chiusa di default (ricerca la apre).
- Dadi: «TIRI RAPIDI» in stampatello. Extra: tabella progressione più compatta. Indice: via bottone Nuova sessione (resta + in Diario).
- Podcast: rimosso intero blocco «Per me — equipaggiamento e scheda»; resta solo serie campagna con «Irath: i diari del drago nero». File audio/repo podcast unico non toccati.
- Asset/cache v75, nessuna etichetta Versione visibile.

## v77 — Quadrato esterno via, Extra pulita, foto party uniformi (2026-12-30)

- Backup completo v76 prima (`rollback-2026-12-30-1629-repo-v76-completa`; Space `rollback-2026-12-30-1629-v76-pre-quadrato`), hash protetti identici, solo codice.
- Rimosso davvero il quadrato rosso esterno intorno alla lista dei box Diario (sezione contenitore senza bordo/clip/padding); contorno rosso solo sui singoli box capitolo/voce.
- Extra: rimossi bottone + Nuova sessione e «Contenuti extra nella scheda»; contenuti/backup/export intatti.
- Personaggi e party: foto compagni stesso formato foto Irath (48×48 accanto al nome, cornice rossa, object-cover), tutte uniformi; foto esistenti non sostituite, carica/cambia/rimuovi resta.
- Asset/cache v77, nessuna etichetta Versione.

## Pulizia vecchie versioni GitHub (2026-12-30)

- Backup completo v77 locale prima (`rollback-2026-12-30-1638-repo-v77-completa`, 130 file).
- Eliminati da GitHub tutti i file vecchie versioni presenti in root: `app-v67.js`…`app-v76.js` e `styles-v67.css`…`styles-v76.css` (20 file; le precedenti v58–v66 non erano più nel repo remoto). Rimossi anche dalle copie locali per non ricaricarli.
- Restano solo v77 attuale (`app-v77.js`, `styles-v77.css`) + `app.js`/`styles.css` + contenuti/dati/podcast/manuale/assets/app-source/README. Nessun cambio interfaccia/versione.

## Round v78–v83 — filtri Scheda, Incantesimi, Inventario, Simba, Tratti, Riposi, pulizia repo (2026-12-30)

- Backup completi prima delle modifiche: `~/workspace/dnd-irath/rollback-2026-12-30-1652-repo-v77-completa-pre-v78/` (92 file) e `~/workspace/dnd-irath/rollback-2026-12-30-1652-v77-pre-v78/`; backup intermedi v78–v82 nelle cartelle `rollback-2026-12-30-1705/1712/1715/1720/1726-*`.
- Solo filtri dentro Scheda (Azioni, Incantesimi, Inventario) sempre aperti; ricerca dietro lente; Diario/Manuale filtri chiusi di default.
- Incantesimi: testi esplicativi solo nei (?) chiusi delle intestazioni, incluso il testo fornito da Andrea per «Tutti gli incantesimi del paladino» (valori dinamici per livello).
- Inventario ristrutturato per gruppi categoria con monete, riepilogo, righe allineate quantità/valore/stato/note; note multilinea alte 144px, verificate interamente leggibili live in v83.
- Famiglio: Simba, Leone celestiale, tipo celestiale; riempimento una tantum solo dei campi vuoti con marcatore, senza sovrascrivere valori di Andrea né reinserire dopo modifiche future. Azione post-submit Space: `impostaFamiglioSimba`.
- Tratti: rimossi bottoni OGGETTI MAGICI: IN INVENTARIO, PROGRESSIONE 1–20, MANUALE. Riposi riallineati (titolo sopra, card affiancate).
- Hash protetti (data/, manuale/, assets/, data.js, storia.js, podcast*.js, indice-manuale.json, srd-*.js, assets.js, party-photos.js, apertura.js, manifest.webmanifest) ricontrollati OK dopo ogni pubblicazione; `dati/backup.json` mai toccato.
- Commit web app: v78 `2f58e21db5da0ee2907a20b0897839b5bc5bb3a7`, v79 `02948031bab3c3134df235d486b4841c9e919fa0`, v80 `5c0c246e3286ec843b78392877e577cefa7e699a`, v81 `3665ef66d356f0d3eb6cc67a2eca6b4a2246dbdc`, v82 `7d23d331dbc5db6d74ba4bcfd1bd9d6e082083a3`, v83 `0007eeaef4d1df52f0e45fa3e504f49bb7505b23`.
- File rimossi dal repository in questo round: app-v77.js, styles-v77.css, app.js, styles.css, app-source/index.html, app-v78.js, styles-v78.css, app-v79.js, styles-v79.css, app-v80.js, styles-v80.css, app-v81.js, styles-v81.css, app-v82.js, styles-v82.css.
- Verifica live desktop 1919×998 su https://andreacosta99.github.io/diario-di-irath/?v=83: filtri Scheda aperti, testi Incantesimi nei (?), Inventario leggibile, Simba presente, Tratti puliti, Riposi allineati, Diario/Manuale filtri chiusi, nessuna etichetta versione, nessun overflow orizzontale. Report in `~/workspace/research_notes/verifica-live-v83-20261230-1626/` e `verifica-live-v83-resti-20261230-1628/`.
