// Contenuti forniti da Andrea il 2026-12-27 (workspace/dnd-irath/contenuti-andrea-2026-12-27.md):
// titolo, oggetti dell'inventario, riassunti sessioni (deduplicati), party e lore.
// L'importazione è idempotente: aggiunge solo ciò che manca, senza toccare i dati esistenti.

export const TITLE_DEFAULT = {
  full: "Irath, Occhiosole di Lendys",
  prefix: "Occhiosole",
  prefixEffect:
    "Bonus permanente: riduzione di 5 al danno radioso subito. La gemma solare nell'orbita assorbe e canalizza parte della luce divina senza lasciarlo accecato.",
  suffix: "di Lendys",
  suffixEffect:
    "Malus permanente: +5 al danno necrotico/oscuro subito. Il legame rigido e luminoso con la bilancia del culto espone le sue difese quando l'oscurità non è giudicata, ma corrompe.",
  description: "",
  history: [] as {
    id: string;
    full: string;
    prefix: string;
    suffix: string;
    bonus: string;
    malus: string;
    description: string;
    note: string;
  }[],
};

export type InventoryItem = {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unitGold: number;
  unitSilver: number;
  note: string;
  equipped: boolean;
};

const inv = (
  id: string,
  name: string,
  category: string,
  quantity: number,
  unitGold: number,
  unitSilver = 0,
): InventoryItem => ({ id, name, category, quantity, unitGold, unitSilver, note: "", equipped: false });

// Valore unitario: le razioni costano 0,5 mo l'una (50 mo per 100),
// gli spuntoni 0,1 mo l'uno (1 mo per 10). Totale: 132 mo e 12 ma.
export const INVENTORY_DEFAULT: InventoryItem[] = [
  inv("inv-razioni", "Razioni giornaliere", "Consumabili", 100, 0.5),
  inv("inv-tenda", "Tenda (2 persone)", "Accampamento e cavalcatura", 1, 2),
  inv("inv-fabbro", "Strumenti da fabbro", "Strumenti", 1, 20),
  inv("inv-borse-sella", "Paio di borse da sella", "Accampamento e cavalcatura", 1, 4),
  inv("inv-sella", "Sella da galoppo", "Accampamento e cavalcatura", 1, 10),
  inv("inv-giaciglio", "Giaciglio", "Accampamento e cavalcatura", 1, 1),
  inv("inv-coperta", "Coperta", "Accampamento e cavalcatura", 1, 0, 5),
  inv("inv-otre", "Otre per l'acqua", "Accampamento e cavalcatura", 1, 0, 2),
  inv("inv-acciarino", "Acciarino e pietra focaia", "Accampamento e cavalcatura", 1, 0, 5),
  inv("inv-rampino", "Rampino", "Strumenti", 1, 2),
  inv("inv-piede-porco", "Piede di porco", "Strumenti", 1, 2),
  inv("inv-carbone", "Carbone e scarti metallici (per la forgia)", "Strumenti", 1, 5),
  inv("inv-specchio", "Specchio d'acciaio", "Strumenti", 1, 5),
  inv("inv-spuntoni", "Spuntoni di ferro", "Strumenti", 10, 0.1),
  inv("inv-martello", "Martello", "Strumenti", 1, 1),
  inv("inv-manette", "Paio di manette di ferro", "Strumenti", 1, 2),
  inv("inv-acqua-santa", "Ampolla di acqua santa", "Consumabili", 1, 25),
  inv("inv-triboli", "Sacchetto di triboli / sfere metalliche", "Altro", 1, 2),
];

export type ImportEntry = {
  kind: "session" | "lore" | "party" | "storia";
  title: string;
  dateText: string;
  body: string;
  extra: string;
};

const session = (dateText: string, title: string, body: string): ImportEntry => ({
  kind: "session",
  title,
  dateText,
  body: dateText ? `${body}\n\n— Riassunto di VARYANON` : body,
  extra: "",
});

// Riassunti in ordine cronologico, una sola volta (Andrea li aveva incollati due volte).
export const SESSION_ENTRIES: ImportEntry[] = [
  session(
    "",
    "Domande aperte: Runara, Loki e la Fonte",
    "Runara, Varnhox e Tarak: chi sarà l'intruso? Da dove arrivano gli zombi marinai e chi ha attirato la loro aura maledetta? Chi è davvero Loki e perché è così temuto? Cosa nasconde la Fonte delle Acque Sorgive che Runara ha detto di cercare? L'incontro con l'orsogufo ha portato al ritrovamento di un ninnolo arcano potente: un artiglio dell'alto drago rosso Shurruth. Runara aveva previsto l'arrivo alle sorgenti curative per spingere il gruppo a eliminare la maledizione sull'artiglio? Shurruth è ancora vivo, e dov'è? Runara avrà curato Thordak e parlato con Loki delle sue origini? Dove condurranno le centinaia di caverne in riva al laghetto? Quali sono i veri piani di Runara per il gruppo?",
  ),
  session(
    "2026-03-25",
    "Le Grotte di Micosina",
    "La scoperta delle Grotte di Micosina ha aperto un mondo arcano e maledetto. Shurruth, dato per disperso, rivive sotto l'isola di Sonno del Drago. A chi apparteneva la nave incagliata vicino alle grotte? Cosa collegava maledizione dei funghi viola, cristalli neri e nave? Perché Runara ha sconsigliato la strada maestra e chi ha attaccato l'aasimar Loki?",
  ),
  session(
    "2026-04-03",
    "Assedio di Sonno del Drago",
    "Assedio estenuante e sanguinoso; i coboldi sono grati per essere stati salvati. Varnoth è sconvolta dai suoi vecchi soldati risorti che hanno attaccato la città; Tarak piange l'orto di piante magiche distrutto dall'esercito di non morti. Runara, in veste reale, indica la strada verso la conoscenza del male che attanaglia l'Isola dei Draghi delle Tempeste e i Reami Dimenticati. La nave Soffio del Vento nasconde più di quanto sembri.",
  ),
  session(
    "2026-04-10",
    "Soffio del Vento: il rituale",
    "La nave è lo scenario di un rituale oscuro di una setta draconica sconosciuta. Superate trappole e Mimic, sul ponte principale resti di un rituale di tracciamento e sottomissione draconica; spiriti non aggressivi della ciurma, calici di sangue, candele gelide, ombre draconiche, formule arcane. Sala da pranzo con trappola velenosa, alloggi e botola per il ponte inferiore.",
  ),
  session(
    "2026-04-15",
    "Ponte inferiore e negromante",
    "Acqua fino alla vita e corpi putridi; trovata la chiave, distrutti scheletri e spettri, il gruppo raggiunge il centro del rituale. Irath comprende la natura del rituale grazie alle origini draconiche; risolto l'enigma delle ampolle e spezzato il sigillo, un antico negromante difende l'oggetto principale del rituale. Quasi sconfitto, apre un portale e fa sparire la cassa. L'acqua sospesa dalla Stasi idrica travolge il gruppo; Enel trova la fuga. Riposo breve ai piedi dell'osservatorio sulla scogliera; visione di un Drago Minore reietto. Bisogna fermare il rituale.",
  ),
  session(
    "2026-04-24",
    "Vanthraxx",
    "Il nome Vanthraxx risuona nelle menti: chi o cosa è, perché voleva il potere di Shurruth, come ha soggiogato un drago elementale? Shugar e Valerius erano burattini di qualcosa di più grande. Il portale collassato di Valerius catapulta il gruppo in un luogo ostile e ignoto a tutti tranne uno, che lo conosce perché lì sono nati i suoi poteri.",
  ),
  session(
    "2026-05-22",
    "Vette di Aethelgard",
    "Conseguenze del portale: Thordak si copre con un sacco di iuta, Irath perde parte del lignaggio ma ne esce più forte. Segugi Ombra, Api Regine ammaliatrici, formiche corazzate e vespe giganti sulle Vette di Aethelgard. Arriva il Capitano Kaelen con una missione suicida, poi Thistle, halfling infido che vende merci strane. Zarak fa tiro a bersaglio con Irath che russa.",
  ),
  session(
    "2026-06-05",
    "Grotta psichica e Crogiolo dei Sette Fuochi",
    "Nottata agitata all'accampamento; grotta psichica e lotta contro se stessi. Sconfitto il Tessitore, Thordak subisce le conseguenze del contratto di Thistle e grazie a Sibilus avrà una spada magica. Fiona è attirata da un relitto con scrigno oscuro. Un pezzo del Crogiolo dei Sette Fuochi, manufatto Thay creduto perduto, viene recuperato da Kaelen. Thistle sparisce cancellando la sua presenza con un incantesimo mnemonico. Si prospetta la porta verso il regno di Skyfall.",
  ),
  session(
    "2026-06-19",
    "Skryfall, il Guardiano del Ponte e Arthas",
    "Salvataggio del re Skryfall: assemblamento e contenimento della Bobina. Un'entità oscura cerca una nuova casa e il sospetto di tradimento incrina la fiducia. Il Guardiano del Ponte, Golem di Pietra Runica Nanica, sbarra il passaggio verso la Guglia del Tuono Eterno. Un'esplosione porta nel Sancta Sanctorum di Valerius, braccio destro di Vanthraxx; Tesla crea portali interdimensionali senza controllarli del tutto. Arthas l'Eterno, generale dei Recisi corrotto dal vuoto, mette alla prova il gruppo; Enel lo stritola con le radici. Statua leonina, lapide, scrigno, cerchio alchemico e il corpo di Arthas restano un enigma.",
  ),
  session(
    "2026-06-24",
    "Sifone dell'anima e amuleto",
    "Il tubo di Zarak è un sifone dell'anima: ha assorbito l'anima di Arthas fondendola con la Lancia dei Recisi. Irath apre con la chiave del suo castello in fiamme uno scrigno di famiglia: amuleto della sacra stirpe dei Draghi Spinati. Otto potenzia la Scheggia del Vuoto in un circolo mistico. Enel scopre che il fratello è morto lasciando un messaggio criptico. Loki ritrova Relic Naso d'Oro.",
  ),
  session(
    "2026-06-24",
    "Castello della Guglia del Tuono Eterno",
    "Atrio dei trofei vandalizzato dai mercenari di Vanthraxx; passaggio dimensionale nel mosaico non sigillato. Nella sala delle biblioteche ci si fida solo di chi è accanto; prove, battaglie ed enigmi fino al Mastro Bibliotecario, megacostrutto di inchiostro, pagine e ingranaggi, esploso grazie alla ferocia necrotica di Loki. Sala del trono custodita dal Giullare di corte, ingannato da Vanthraxx, che svela paure e nemesi degli eroi.",
  ),
  session(
    "2026-07-06",
    "Il Giullare",
    "Lotta contro incubi e nemesi; il Giullare, battuto ma non sconfitto, scompare nelle segrete della Guglia del Tuono Eterno e già pregusta la vendetta. Gli eroi si catapultano nell'oscurità per salvare Skryfall.",
  ),
  session(
    "2026-07-10",
    "Sotterranei e Vane l'Alchimista",
    "Scala a chiocciola, bernoccoli e scambi d'abiti; corridoi presidiati dalle truppe di Vanthraxx. Camera della tortura con ragni d'ombra, scheletro ingabbiato amico di Otto, botola in un cunicolo. Laboratorio di Vane, alchimista di corte maledetto a cercare la pozione del Cuore di Aethelgard; in pace, regala il Cuore a Fiona per rimontare l'Alambicco delle Ere. Poi due camere, tre colossi non morti e un golem gigantesco su piastra a pressione con liquido verde. Enel rompe la valvola del boiler: pressione alle stelle, il golem si muove.",
  ),
  session(
    "2026-07-16",
    "Golem, Cripta Solenne e Veridiana",
    "Golem colossale, Custodi di Ferro e Giullare che rapisce Thordak; autodistruzione del golem e varco acido. Cripta Solenne di entità forse superiori agli dei: tributi, addii e trasformazioni. Vaelin, consigliere traditore di Skryfall, viene distrutto dal warlock Otto, premiato con un oggetto magico unico e un'informazione: prossima destinazione Veridiana, capitale della Foresta di Smeraldo, attraverso il Cammino di Narfam. Guida il minatore Bram, luce dell'elsa della spada di Narfam; Vermi della Terra e Falene della Morte fino alla porta di Ossidiana del Cuore della Montagna, guardata da Khaz-Mud il FangoForgia, sconfitto da Loki ora demoniaco. Rumori nella roccia: qualcuno li segue.",
  ),
  session(
    "2026-07-31",
    "Cuore di Narfam e Vorath",
    "La famiglia di Thordak nascondeva l'omicidio dell'Alto Elfo Narfam; Otto, Loki e Thordak spezzano la maledizione e liberano Narfam. Nella fuga dal crollo, Bram e Relic restano indietro. Il Giullare rivela la sua essenza: Vorath, Divoratore degli Echi. Irath sfoga la rabbia e Thordak sacrifica l'elsa di Narfam: Vorath ridotta in polvere. Lance runiche e un ufficiale scortano il gruppo a Veridiana, nei quartieri malfamati; storie parallele verso l'Arcanista Anziano e Vilfronda.",
  ),
  session(
    "2026-08-07",
    "Veridiana e Magister Thaladar",
    "Veridiana, capitale della Foresta di Smeraldo: Fondaco del Lamento, bassifondi criminali, aiuto della druida Hiril per accedere al piano commerciale e borghese. Dove non c'è furto e forza bruta ci saranno astuzia, inganno e perfidia. Magister Thaladar sa più di quanto mostra.",
  ),
  session(
    "2026-08-14",
    "Conseguenze a Veridiana",
    "Irath gioca al gatto e al topo con le guardie per aver risparmiato una vita; Hiril tiene per sé il Condotto dei Sospiri; Zarak scopre traffici loschi e muore; Loki e Otto, allucinati dall'oro, non vedono la corruzione della Casa d'Aste; Enel diventa eroe popolare uccidendo un capitano corrotto.",
  ),
  session(
    "2026-08-28",
    "Archivi Proibiti e fuga dalla Torre",
    "Fuga dalle prigioni, Zarak sembrava perduto, Fiona torna con armatura ancestrale, Loki alleggerisce Zarak. Negli Archivi Proibiti si cerca di salvare Hiril dal Guardiano Errante e trovare Vilfronda; Irath prende a pugni gli scaffali. Nel tomo proibito una mappa e qualcosa rinchiuso da tempo. Zarak scopre di essere figlio di un semidio: Lolth contrasta Shar, che vuole il suo sangue per Vanthraxx. Zarak vince ed esce con una spada ancestrale. Fuga dal condotto di scarico; fuori città un goblin su mulo a sei zampe che rutta bolle di sapone va ascoltato.",
  ),
  session(
    "2026-09-02",
    "Foresta corrotta e viverna psichica",
    "Comodità di Zuk-Zut alle spalle; foresta oscura corrotta da Talona, quasit invisibili sconfitti da Loki e Otto. Caverna della viverna psichica che usava Thistle come burattino; Hiril la uccide col randello incantato e ottiene premio/maledizione. Otto vede i compagni pietrificati e una bacchetta che lo chiama. Caverna in crollo, Thistle sulle spalle di Irath, Otto vorrebbe disintegrarlo.",
  ),
  session(
    "2026-09-14",
    "Battaglia per la Foresta di Smeraldo",
    "Albero gigantesco, folletti agguerriti, esercito di Vanthraxx con cisterne magiche. Battaglia estenuante con alleati improbabili e ritorni in vita; la speranza vince. Vanthraxx è attivo su più fronti: uno scavo nel Deserto di Solis può nascondere verità scottanti. Loki è sparito.",
  ),
  session(
    "2026-09-18",
    "Deserto di Solis e Silt-Glow",
    "Loki torna ferito ma ha salvato Relic; il Djinn Thistle è un nemico invisibile. Scorpioni delle dune e capo branco Skarabak fatti esplodere. Scout goblin catturato, torturato e ucciso da Irath. Villaggio Silt-Glow in uno scheletro primordiale; capo tribù Krix-Krix, cieco dai poteri psichici, sconfitto; mappa recuperata e anello ancestrale donato a Irath. Fuga inseguita dall'élite goblin dopo il ritardo di Hiril.",
  ),
  session(
    "2026-09-24",
    "Oasi di Morrigan",
    "Verso Zahar, grande città del deserto. Oasi lussureggiante e oscura: bagno per Fiona, Zarak e Otto, Irath cerca di togliersi il marchio maledetto. Svelato il miraggio: sciacalli e Bestie Distorcenti, poi Morrigan, sacerdotessa necromante millenaria. Irath, Loki e Zarak pongono fine al suo regno psicologico. La pietra di Otto nasconde un'entità oltre il pensabile; l'altare si muove al comando del suo Patrono.",
  ),
  session(
    "2026-10-01",
    "Zahar e coprifuoco",
    "Otto conquista in parte la fiducia del Patrono, un diavolo di Azmodan, e ottiene i Guanti della Tarasca Astrale. Riposo e rifornimenti da Zik-Zat. A Zahar, da una taverna alle fogne: lucertoloni, quasi morte, botola d'uscita e coprifuoco da eludere.",
  ),
  session(
    "2026-10-09",
    "Codici e Signore dei Corvi",
    "Topi fantasma, spezierie sigillate dalla necromanzia, bische clandestine e colossi zuccosi a Zahar. Codici dei depositi inferiori del palazzo reale; sigillo necromantico del Gran Visir in un antico tempio; Wraith e il risveglio del Signore dei Corvi. Fiona è sparita.",
  ),
  session(
    "2026-10-14",
    "Tempio Dimenticato",
    "Fiona torna integra nel corpo ma devastata nella mente; spettri e corvi sconfitti, esplosione necrotica e caduta nel Tempio Dimenticato. Reliquia di Zulma da purificare; cappella chiusa da serratura a tre chiavi, costrutti sconfitti, gruppo diviso: Loki e Irath con brocche d'acqua benedetta, Enel e Fiona tra spezie, Zarak e Hiril col libro. Chiavi trovate, sorprese in arrivo. Otto incosciente trasportato da Irath.",
  ),
  session(
    "2026-10-23",
    "Bael",
    "Otto si risveglia diavolesco e pronuncia il nome Bael; terrore negli occhi di Fiona. Segreti che potrebbero incrinare il party. Nella sala del trono qualcosa di enorme li mette alla prova.",
  ),
  session(
    "2026-10-28",
    "Re Elthandio e resistenza di Zulma",
    "Re Elthandio mette alla prova gli eroi; Loki risucchiato in un anello maledetto a forma di teschio. Colosso sconfitto, reliquia purificata, imboscata delle Guardie di Sabbia e Capitano troppo potente; Otto ribalta la situazione. Riposo nell'accampamento della resistenza di Zulma: la spia ha tre incarichi.",
  ),
  session(
    "2026-11-09",
    "Tre attacchi simultanei",
    "Irath e Otto ottengono la parola d'ordine del palazzo; Loki, Enel e Fiona salvano gli Accademici e ottengono la pergamena contro le difese necrotiche di Malik; Hiril e Loki rubano l'effige reale nel mausoleo. Riposo prima dell'assalto al palazzo.",
  ),
  session(
    "2026-11-11",
    "Gran Visir Malik e Regina Zulma",
    "Ingresso al palazzo con parola d'ordine, pergamena e sigillo reale. Malik trae potere da un patto con un diavolo minore; il Warlock sacrifica il corpo liberando Hazram l'Arido. Colpo finale di Zarak. Zulma diventa regina di Zahar, settimane di festeggiamenti, emissari e Boreas la Lancia d'Alabastro da Picco d'Inverno. Lasciapassare per lo scavo: da settimane nessuna notizia dall'accampamento.",
  ),
  session(
    "2026-11-18",
    "Accampamento dello scavo e Vrakov",
    "Boreas, draconide bianco corazzato, segue il gruppo. L'accampamento dello scavo è conquistato dalle forze di Vanthraxx; il generale orco Vrakov li scopre. Battaglia snervante, Loki decapita Vrakov. Nello scavo: sale di traduzione glifi, ponti su pece bollente, lame di pietra, Specchi di luce lunare, statua di divinità sconosciuta e monito criptico. Zarak e Loki pagano gli errori.",
  ),
  session(
    "2026-12-04",
    "Tradimento di Relic",
    "Statua di dea sconosciuta, spettri, e il tradimento di Relic, sicario del clan dei Ratti della Piaga, che sequestra Enel attraverso il portale di Tesla. Mefit ed elementali della terra fino alla stanza del giudizio dell'Homunculus: sacrificio, preghiera e doni permettono il passaggio.",
  ),
  session(
    "2026-12-16",
    "Auromsol e Sfera della Luce Perenne",
    "Stanza congelata con il cubo Auromsol, che inglobò la Sfera della Luce Perenne. Maghi di Vanthraxx in ritirata risvegliano Auromsol, che ingloba Enel e Otto e spruzza acido. Fiona estrae la Sfera; Auromsol ridotto in poltiglia. La Sfera si protegge con uno scudo di ghiaccio magico perenne, apribile solo con una formula alchemica dei tempi morti. Zulma ringrazia, rifornimento al Suq e dono di due mongolfiere. Boreas segue il gruppo verso la Distesa di Glacis: dieci giorni e dieci notti di volo.",
  ),
  session(
    "2026-12-23",
    "Isola di Oros Vulk",
    "Le mongolfiere si sgonfiano sulla Distesa di Glacis; raptor modificati tendono una trappola nella gola dell'isola di Oros Vulk, tra frecce, alabarde e geyser velenosi. I raptor giacciono esanimi davanti alla foresta primordiale. La statuetta di Fiona è inspiegabilmente agitata.",
  ),
];

const party = (title: string, extra: string, body: string): ImportEntry => ({
  kind: "party",
  title,
  dateText: "",
  body,
  extra,
});

/* Schede party aggiornate il 2026-12-29 su richiesta di Andrea: Hiril è
   compagna della Compagnia (non semplice alleata) e le schede degli altri
   sette riportano solo dati noti da riassunti, chat Discord e materiali
   forniti da Andrea. Ruolo/razza/classe solo se noti; campi modificabili.
   PARTY_UPDATE_ENTRIES serve all'azione aggiornaSchedeParty: sostituisce
   le vecchie schede predefinite e, se Andrea ha già modificato una scheda,
   aggiunge l'aggiornamento in fondo senza cancellare le sue modifiche. */
export type PartyUpdateEntry = {
  title: string;
  extra: string;
  body: string;
  oldExtra: string;
  oldBody: string;
};

export const PARTY_UPDATE_ENTRIES: PartyUpdateEntry[] = [
  {
    title: "Hiril",
    extra: "Compagnia dei Sette · Druida — Guardiano della Volpe Argentata",
    body: "Ruolo e identità\nCompagna della Compagnia dei Sette e druida. È il Guardiano della Volpe Argentata, scelta da Argento, il Dio Volpe. Razza e altri dati di scheda non sono noti dai materiali disponibili.\n\nStoria nota\nHiril è cresciuta nel Bosco Frondoso, foresta antica che lambisce le mura di Veridiana, la grande città degli elfi. I genitori erano custodi di un piccolo santuario dedicato a Silvanus, ma nel bosco tutti veneravano un'entità più antica e locale: Argento, spirito stesso della foresta. Da bambina imparava le erbe curative dalla madre e il linguaggio degli animali dal padre.\n\nNell'anno della Cometa di Sangue, il druido anziano Morgath lesse i segni di una profezia: Vanthraxx, il Drago del Vuoto, sta per risvegliarsi e il suo primo obiettivo è Argento; se il Dio Volpe verrà divorato, la foresta morirà e l'oscurità si estenderà ovunque. Quella notte Hiril sognò Argento rannicchiata ai piedi della Grande Quercia, con gli animali terrorizzati dietro di lei e l'oscurità a forma di drago sopra di loro: «Aiutami, piccola custode…». Al risveglio, sulla guancia destra le era apparso il Marchio della Luna d'Argento: una mezzaluna stilizzata circondata da piccole stelle, luminosa come diamanti purissimi. Morgath le affidò la sua collana, un antico amuleto di diaspro, e la mandò a Veridiana per cercare nei grandi archivi e nelle biblioteche proibite i primi indizi su come salvare Argento e fermare Vanthraxx.\n\nEventi e oggetti noti\nA Veridiana ha aiutato la Compagnia ad accedere al piano commerciale e borghese e ha tenuto per sé il Condotto dei Sospiri. Negli Archivi Proibiti il gruppo ha cercato di salvarla dal Guardiano Errante. Nella foresta corrotta ha ucciso la viverna psichica con il randello incantato, ottenendo un premio/maledizione non ancora chiarito. Il suo ritardo ha complicato la fuga dall'élite goblin nel Deserto di Solis; nel Tempio Dimenticato era con Zarak e il libro, e a Zahar ha rubato l'effige reale nel mausoleo insieme a Loki. Oggetti noti: collana-amuleto di diaspro di Morgath e randello incantato.\n\nRelazione con Irath\nÈ una compagna della Compagnia e condivide con Irath la lotta contro Vanthraxx. Nei materiali disponibili non è descritto un legame personale più specifico: questo campo resta modificabile.\n\nScheda aggiornata il 29 dicembre 2026 dai riassunti e dai materiali forniti da Andrea; tutti i campi restano modificabili.",
    oldExtra: "Alleata del gruppo · Druida",
    oldBody: "Druida incontrata a Veridiana: ha aiutato il gruppo ad accedere al piano commerciale e borghese, tenuto per sé il Condotto dei Sospiri e ucciso la viverna psichica col randello incantato, ottenendo premio/maledizione.",
  },
  {
    title: "Thordak",
    extra: "Compagnia dei Sette · Razza e classe non note",
    body: "Ruolo e identità\nCompagno della Compagnia dei Sette. Razza, classe e altri dati di scheda non sono noti dai materiali disponibili.\n\nStoria nota\nAll'inizio della campagna restava aperta la domanda se Runara lo avesse curato e avesse parlato con Loki delle sue origini. Dopo il collasso del portale di Valerius, Thordak si è coperto con un sacco di iuta. Ha subito le conseguenze del contratto di Thistle e, grazie a Sibilus, avrebbe dovuto ricevere una spada magica: esito e proprietà non sono chiariti nei riassunti.\n\nIl suo passato familiare è legato all'Alto Elfo Narfam: la famiglia di Thordak ne nascondeva da generazioni l'omicidio. Insieme a Otto e Loki ha spezzato la maledizione e liberato Narfam; durante la fuga dal crollo Bram e Relic sono rimasti indietro. Quando il Giullare ha rivelato la sua vera essenza, Vorath, Divoratore degli Echi, Thordak ha sacrificato l'elsa di Narfam: Vorath è stata ridotta in polvere. In precedenza era stato rapito dal Giullare nei sotterranei di Skryfall.\n\nEventi e oggetti noti\nContratto di Thistle e sue conseguenze; possibile spada magica promessa tramite Sibilus; elsa di Narfam, sacrificata contro Vorath.\n\nRelazione con Irath\nCompagno della Compagnia: insieme a Irath ha affrontato e sconfitto Vorath, con Irath che sfogava la rabbia e Thordak che compiva il sacrificio dell'elsa. Altri dettagli personali non sono noti.\n\nScheda aggiornata il 29 dicembre 2026 dai riassunti forniti da Andrea; tutti i campi restano modificabili.",
    oldExtra: "Compagnia dei Sette",
    oldBody: "La sua famiglia nascondeva da generazioni l'omicidio dell'Alto Elfo Narfam; ha sacrificato l'elsa di Narfam per ridurre Vorath in polvere. Runara doveva curarlo. Dopo il portale di Valerius si è coperto con un sacco di iuta.",
  },
  {
    title: "Loki",
    extra: "Compagnia dei Sette · Aasimar diventato demoniaco — classe non nota",
    body: "Ruolo e identità\nCompagno della Compagnia dei Sette. Era un aasimar ed è diventato demoniaco nello spirito e nella forma; classe e altri dati di scheda non sono noti. Chi sia davvero e perché sia così temuto resta una domanda aperta fin dalle prime sessioni.\n\nStoria nota\nA Sonno del Drago qualcuno lo ha attaccato e Runara doveva parlargli delle sue origini. Nella Guglia del Tuono Eterno ha fatto esplodere il Mastro Bibliotecario con la sua ferocia necrotica. Ha sconfitto Khaz-Mud il FangoForgia alla porta di Ossidiana del Cuore della Montagna, già in forma demoniaca, e con Otto e Thordak ha spezzato la maledizione di Narfam. Ha ritrovato Relic Naso d'Oro, suo fidato compagno, poi rivelatosi sicario del clan dei Ratti della Piaga.\n\nA Veridiana, allucinato dall'oro insieme a Otto, non ha visto la corruzione della Casa d'Aste; durante la fuga dagli Archivi Proibiti ha alleggerito Zarak. Con Otto ha sconfitto i quasit invisibili nella foresta corrotta. Dopo la battaglia per la Foresta di Smeraldo era sparito; è tornato ferito nel Deserto di Solis, ma aveva salvato Relic. Con Irath e Zarak ha posto fine al regno psicologico di Morrigan. A Zahar è stato risucchiato in un anello maledetto a forma di teschio, ha salvato gli Accademici con Enel e Fiona e ha rubato l'effige reale con Hiril. Allo scavo ha decapitato il generale orco Vrakov.\n\nEventi e oggetti noti\nTrasformazione demoniaca; anello maledetto a forma di teschio; legame con Relic Naso d'Oro, poi traditore del gruppo.\n\nRelazione con Irath\nCompagno della Compagnia, ma quasi un opposto morale: VARYANON ha descritto Irath come onesto, contrario ai sotterfugi e fedele alle regole, «esattamente l'esatto opposto di Loki». Hanno comunque combattuto fianco a fianco, per esempio contro Morrigan.\n\nScheda aggiornata il 29 dicembre 2026 dai riassunti e dalla chat Discord forniti da Andrea; tutti i campi restano modificabili.",
    oldExtra: "Compagnia dei Sette",
    oldBody: "Un tempo aasimar, ora demoniaco nello spirito e nella forma; chi è davvero e perché è così temuto resta una domanda aperta. Ha fatto esplodere il Mastro Bibliotecario con la ferocia necrotica e decapitato Vrakov. Il suo fidato Relic si è rivelato un sicario.",
  },
  {
    title: "Enel",
    extra: "Compagnia dei Sette · Razza e classe non note",
    body: "Ruolo e identità\nCompagno della Compagnia dei Sette. Razza, classe e altri dati di scheda non sono noti dai materiali disponibili; nei riassunti usa radici e poteri legati alla natura, senza che la classe sia dichiarata.\n\nStoria nota\nSul Soffio del Vento ha trovato la via di fuga quando l'acqua sospesa dalla Stasi idrica ha travolto il gruppo. A Skryfall ha stritolato Arthas l'Eterno con le radici. Ha scoperto che suo fratello è morto lasciandogli un messaggio criptico, il cui contenuto resta da chiarire. Nei sotterranei ha rotto la valvola del boiler, facendo salire la pressione e muovere il golem colossale.\n\nA Veridiana è diventato un eroe popolare uccidendo un capitano corrotto. Nel Tempio Dimenticato era con Fiona tra le spezie mentre il gruppo cercava le tre chiavi; a Zahar ha salvato gli Accademici con Loki e Fiona, ottenendo la pergamena contro le difese necrotiche di Malik. Allo scavo, Relic lo ha sequestrato attraverso il portale di Tesla. Nella stanza congelata, Auromsol lo ha inglobato insieme a Otto prima di essere ridotto in poltiglia.\n\nEventi e oggetti noti\nMessaggio criptico del fratello morto; sequestro da parte di Relic; inglobamento in Auromsol. Nella chat Discord, Irath rimuginava su un simbolo mostratogli da Enel, poi collegato alla Foresta di Smeraldo.\n\nRelazione con Irath\nCompagno della Compagnia; nessun legame personale più specifico è descritto nei materiali disponibili.\n\nScheda aggiornata il 29 dicembre 2026 dai riassunti e dalla chat Discord forniti da Andrea; tutti i campi restano modificabili.",
    oldExtra: "Compagnia dei Sette",
    oldBody: "Ha trovato la via di fuga dal Soffio del Vento, stritolato Arthas con le radici e ucciso un capitano corrotto a Veridiana diventando un eroe popolare. Suo fratello è morto lasciandogli un messaggio criptico. Sequestrato da Relic attraverso il portale di Tesla.",
  },
  {
    title: "Fiona",
    extra: "Compagnia dei Sette · Razza e classe non note",
    body: "Ruolo e identità\nCompagna della Compagnia dei Sette. Razza, classe e altri dati di scheda non sono noti dai materiali disponibili.\n\nStoria nota\nNella grotta psichica è stata attirata da un relitto con uno scrigno oscuro; nella stessa impresa un pezzo del Crogiolo dei Sette Fuochi, manufatto Thay creduto perduto, è stato recuperato da Kaelen. Nei sotterranei di Skryfall, Vane l'Alchimista le ha regalato il Cuore di Aethelgard per rimontare l'Alambicco delle Ere. Dopo la fuga dalle prigioni di Veridiana è tornata con un'armatura ancestrale.\n\nA Zahar era sparita; è tornata integra nel corpo ma devastata nella mente, prima della caduta nel Tempio Dimenticato, dove era con Enel tra le spezie. Quando Otto si è risvegliato diavolesco pronunciando il nome Bael, nei suoi occhi c'era terrore: un segreto che potrebbe incrinare il party. Ha salvato gli Accademici con Loki ed Enel. Nella stanza congelata dello scavo ha estratto la Sfera della Luce Perenne da Auromsol. Sull'isola di Oros Vulk, la sua statuetta è inspiegabilmente agitata.\n\nEventi e oggetti noti\nCuore di Aethelgard e Alambicco delle Ere; armatura ancestrale; statuetta agitata a Oros Vulk; sparizione a Zahar e ritorno con la mente devastata; reazione di terrore al nome Bael.\n\nRelazione con Irath\nCompagna della Compagnia; nessun legame personale più specifico è descritto nei materiali disponibili.\n\nScheda aggiornata il 29 dicembre 2026 dai riassunti forniti da Andrea; tutti i campi restano modificabili.",
    oldExtra: "Compagnia dei Sette",
    oldBody: "Attirata da un relitto con scrigno oscuro; ha recuperato un pezzo del Crogiolo dei Sette Fuochi e rimontato l'Alambicco delle Ere con il Cuore di Aethelgard. Ha estratto la Sfera della Luce Perenne da Auromsol. La sua statuetta è inspiegabilmente agitata a Oros Vulk.",
  },
  {
    title: "Zarak",
    extra: "Compagnia dei Sette · Mezzelfo/drow, figlio di un semidio — classe non nota",
    body: "Ruolo e identità\nCompagno della Compagnia dei Sette, mezzelfo/drow e figlio di un semidio. Classe e altri dati di scheda non sono noti dai materiali disponibili.\n\nStoria nota\nAlle Vette di Aethelgard ha fatto tiro a bersaglio con Irath che russava. Il suo tubo si è rivelato un sifone dell'anima: ha assorbito l'anima di Arthas fondendola con la Lancia dei Recisi. A Veridiana ha scoperto traffici loschi ed è morto; durante la fuga dalle prigioni sembrava perduto e Loki lo ha alleggerito. Negli Archivi Proibiti ha scoperto di essere figlio di un semidio: Lolth contrasta Shar, che vorrebbe il suo sangue per Vanthraxx. Zarak ha vinto ed è uscito con una spada ancestrale.\n\nCon Irath e Loki ha posto fine al regno psicologico di Morrigan; nel Tempio Dimenticato era con Hiril e il libro. A Zahar ha dato il colpo finale al Gran Visir Malik, dopo che il Warlock aveva sacrificato il corpo liberando Hazram l'Arido. Allo scavo, lui e Loki hanno pagato gli errori nelle sale di traduzione dei glifi e tra gli Specchi di luce lunare.\n\nEventi e oggetti noti\n«Moneta» con testa di drago mozzata, in realtà Sigillo dei Recisori e suo portafortuna; tubo-sifone dell'anima; Lancia dei Recisi fusa con l'anima di Arthas; spada ancestrale; sangue conteso da Lolth e Shar.\n\nRelazione con Irath\nIl punto più delicato del party: riconoscendo il Sigillo dei Recisori, Irath ha capito che Zarak è imparentato con gli Ammazza Draghi — il padre portava la morte alata sull'elmo — e da allora lo guarda con sospetto, pesando ogni sua parola. Non è stato Zarak a uccidere i draconidi, ma per Irath il tradimento sembra ereditario e il portafortuna è diventato un muro tra loro. VARYANON ha lasciato aperta la possibilità di un riavvicinamento se Zarak rinnegherà il suo passato… o no.\n\nScheda aggiornata il 29 dicembre 2026 dai riassunti e dalla chat Discord forniti da Andrea; tutti i campi restano modificabili.",
    oldExtra: "Compagnia dei Sette",
    oldBody: "Figlio di un semidio: Lolth contrasta Shar, che vorrebbe il suo sangue per Vanthraxx. Il suo sifone dell'anima ha assorbito l'anima di Arthas fondendola con la Lancia dei Recisi; è uscito dalla Torre con una spada ancestrale. Ha dato il colpo finale a Malik.",
  },
  {
    title: "Otto",
    extra: "Compagnia dei Sette · Warlock — Patrono: un diavolo di Azmodan",
    body: "Ruolo e identità\nCompagno della Compagnia dei Sette e warlock. Il suo Patrono è un diavolo di Azmodan; razza e altri dati di scheda non sono noti dai materiali disponibili.\n\nStoria nota\nNei sotterranei di Skryfall ha trovato uno scheletro ingabbiato suo amico. Ha potenziato la Scheggia del Vuoto in un circolo mistico e ha distrutto Vaelin, consigliere traditore di Skryfall, ricevendo un oggetto magico unico e l'informazione sulla prossima destinazione, Veridiana. Con Thordak e Loki ha spezzato la maledizione di Narfam. A Veridiana, allucinato dall'oro insieme a Loki, non ha visto la corruzione della Casa d'Aste; nella foresta corrotta ha sconfitto i quasit invisibili con Loki, ha visto i compagni pietrificati e una bacchetta che lo chiamava, e avrebbe voluto disintegrare Thistle.\n\nAll'oasi di Morrigan, la sua pietra nascondeva un'entità oltre il pensabile e l'altare si muoveva al comando del suo Patrono. Ha conquistato in parte la fiducia del Patrono ottenendo i Guanti della Tarasca Astrale. Nel Tempio Dimenticato era incosciente e trasportato da Irath; si è risvegliato diavolesco pronunciando il nome Bael, con terrore negli occhi di Fiona. Contro il Capitano delle Guardie di Sabbia ha ribaltato la situazione e con Irath ha ottenuto la parola d'ordine del palazzo. Nella stanza congelata, Auromsol lo ha inglobato insieme a Enel.\n\nEventi e oggetti noti\nScheggia del Vuoto potenziata; pietra con un'entità oltre il pensabile; Guanti della Tarasca Astrale; oggetto magico unico ricevuto dopo Vaelin, non descritto; nome Bael pronunciato al risveglio.\n\nRelazione con Irath\nCompagno della Compagnia: Irath lo ha trasportato incosciente nel Tempio Dimenticato e insieme hanno ottenuto la parola d'ordine per entrare nel palazzo di Zahar.\n\nScheda aggiornata il 29 dicembre 2026 dai riassunti forniti da Andrea; tutti i campi restano modificabili.",
    oldExtra: "Compagnia dei Sette · Warlock",
    oldBody: "Warlock: ha distrutto Vaelin, potenziato la Scheggia del Vuoto e ottenuto i Guanti della Tarasca Astrale dal suo Patrono, un diavolo di Azmodan. Si è risvegliato pronunciando il nome Bael. La sua pietra nasconde un'entità oltre il pensabile.",
  },
  {
    title: "Boreas, la Lancia d'Alabastro",
    extra: "Alleato che segue la Compagnia · Draconide bianco corazzato, generale del Nord",
    body: "Ruolo e identità\nAlleato che segue la Compagnia dei Sette. Maestoso draconide bianco corazzato, detto la Lancia d'Alabastro, generale della Confederazione dei regni del Nord, proveniente da Picco d'Inverno. Classe e altri dati di scheda non sono noti dai materiali disponibili.\n\nStoria nota\nÈ arrivato a Zahar tra gli emissari dopo che Zulma è diventata regina e ha chiesto di continuare a seguire il gruppo in nome del regno di Zahar. Da allora viaggia con la Compagnia: era con loro all'accampamento dello scavo conquistato dalle forze di Vanthraxx e li ha seguiti verso la Distesa di Glacis in mongolfiera, per dieci giorni e dieci notti di volo, fino all'isola di Oros Vulk.\n\nEventi e oggetti noti\nTitolo di Lancia d'Alabastro e grado di generale della Confederazione dei regni del Nord; mandato a seguire il gruppo in nome di Zahar. Oggetti personali non noti.\n\nRelazione con Irath\nCompagno di viaggio e alleato della Compagnia; entrambi draconidi, Irath nero e Boreas bianco. Nei materiali disponibili non è descritto un legame personale più specifico.\n\nScheda aggiornata il 29 dicembre 2026 dai riassunti forniti da Andrea; tutti i campi restano modificabili.",
    oldExtra: "Alleato del gruppo",
    oldBody: "Maestoso draconide bianco corazzato, generale della Confederazione dei regni del Nord, da Picco d'Inverno. Presentato dalla Regina Zulma, ha chiesto di continuare a seguire il gruppo in nome del regno di Zahar.",
  },
];

export const PARTY_ENTRIES: ImportEntry[] = [
  party(
    "Irath, Occhiosole di Lendys",
    "Compagnia dei Sette · Paladino draconide",
    "Paladino draconide, Giuramento di Devozione. Ha perso le ali nel collasso del portale di Valerius (Drago senza Ali) e porta la gemma solare nell'orbita: Occhiosole di Lendys. Ha aperto con la chiave del suo castello in fiamme lo scrigno di famiglia con l'amuleto della sacra stirpe dei Draghi Spinati.",
  ),
  party(
    "Thordak",
    "Compagnia dei Sette · Razza e classe non note",
    "Ruolo e identità\nCompagno della Compagnia dei Sette. Razza, classe e altri dati di scheda non sono noti dai materiali disponibili.\n\nStoria nota\nAll'inizio della campagna restava aperta la domanda se Runara lo avesse curato e avesse parlato con Loki delle sue origini. Dopo il collasso del portale di Valerius, Thordak si è coperto con un sacco di iuta. Ha subito le conseguenze del contratto di Thistle e, grazie a Sibilus, avrebbe dovuto ricevere una spada magica: esito e proprietà non sono chiariti nei riassunti.\n\nIl suo passato familiare è legato all'Alto Elfo Narfam: la famiglia di Thordak ne nascondeva da generazioni l'omicidio. Insieme a Otto e Loki ha spezzato la maledizione e liberato Narfam; durante la fuga dal crollo Bram e Relic sono rimasti indietro. Quando il Giullare ha rivelato la sua vera essenza, Vorath, Divoratore degli Echi, Thordak ha sacrificato l'elsa di Narfam: Vorath è stata ridotta in polvere. In precedenza era stato rapito dal Giullare nei sotterranei di Skryfall.\n\nEventi e oggetti noti\nContratto di Thistle e sue conseguenze; possibile spada magica promessa tramite Sibilus; elsa di Narfam, sacrificata contro Vorath.\n\nRelazione con Irath\nCompagno della Compagnia: insieme a Irath ha affrontato e sconfitto Vorath, con Irath che sfogava la rabbia e Thordak che compiva il sacrificio dell'elsa. Altri dettagli personali non sono noti.\n\nScheda aggiornata il 29 dicembre 2026 dai riassunti forniti da Andrea; tutti i campi restano modificabili.",
  ),
  party(
    "Loki",
    "Compagnia dei Sette · Aasimar diventato demoniaco — classe non nota",
    "Ruolo e identità\nCompagno della Compagnia dei Sette. Era un aasimar ed è diventato demoniaco nello spirito e nella forma; classe e altri dati di scheda non sono noti. Chi sia davvero e perché sia così temuto resta una domanda aperta fin dalle prime sessioni.\n\nStoria nota\nA Sonno del Drago qualcuno lo ha attaccato e Runara doveva parlargli delle sue origini. Nella Guglia del Tuono Eterno ha fatto esplodere il Mastro Bibliotecario con la sua ferocia necrotica. Ha sconfitto Khaz-Mud il FangoForgia alla porta di Ossidiana del Cuore della Montagna, già in forma demoniaca, e con Otto e Thordak ha spezzato la maledizione di Narfam. Ha ritrovato Relic Naso d'Oro, suo fidato compagno, poi rivelatosi sicario del clan dei Ratti della Piaga.\n\nA Veridiana, allucinato dall'oro insieme a Otto, non ha visto la corruzione della Casa d'Aste; durante la fuga dagli Archivi Proibiti ha alleggerito Zarak. Con Otto ha sconfitto i quasit invisibili nella foresta corrotta. Dopo la battaglia per la Foresta di Smeraldo era sparito; è tornato ferito nel Deserto di Solis, ma aveva salvato Relic. Con Irath e Zarak ha posto fine al regno psicologico di Morrigan. A Zahar è stato risucchiato in un anello maledetto a forma di teschio, ha salvato gli Accademici con Enel e Fiona e ha rubato l'effige reale con Hiril. Allo scavo ha decapitato il generale orco Vrakov.\n\nEventi e oggetti noti\nTrasformazione demoniaca; anello maledetto a forma di teschio; legame con Relic Naso d'Oro, poi traditore del gruppo.\n\nRelazione con Irath\nCompagno della Compagnia, ma quasi un opposto morale: VARYANON ha descritto Irath come onesto, contrario ai sotterfugi e fedele alle regole, «esattamente l'esatto opposto di Loki». Hanno comunque combattuto fianco a fianco, per esempio contro Morrigan.\n\nScheda aggiornata il 29 dicembre 2026 dai riassunti e dalla chat Discord forniti da Andrea; tutti i campi restano modificabili.",
  ),
  party(
    "Enel",
    "Compagnia dei Sette · Razza e classe non note",
    "Ruolo e identità\nCompagno della Compagnia dei Sette. Razza, classe e altri dati di scheda non sono noti dai materiali disponibili; nei riassunti usa radici e poteri legati alla natura, senza che la classe sia dichiarata.\n\nStoria nota\nSul Soffio del Vento ha trovato la via di fuga quando l'acqua sospesa dalla Stasi idrica ha travolto il gruppo. A Skryfall ha stritolato Arthas l'Eterno con le radici. Ha scoperto che suo fratello è morto lasciandogli un messaggio criptico, il cui contenuto resta da chiarire. Nei sotterranei ha rotto la valvola del boiler, facendo salire la pressione e muovere il golem colossale.\n\nA Veridiana è diventato un eroe popolare uccidendo un capitano corrotto. Nel Tempio Dimenticato era con Fiona tra le spezie mentre il gruppo cercava le tre chiavi; a Zahar ha salvato gli Accademici con Loki e Fiona, ottenendo la pergamena contro le difese necrotiche di Malik. Allo scavo, Relic lo ha sequestrato attraverso il portale di Tesla. Nella stanza congelata, Auromsol lo ha inglobato insieme a Otto prima di essere ridotto in poltiglia.\n\nEventi e oggetti noti\nMessaggio criptico del fratello morto; sequestro da parte di Relic; inglobamento in Auromsol. Nella chat Discord, Irath rimuginava su un simbolo mostratogli da Enel, poi collegato alla Foresta di Smeraldo.\n\nRelazione con Irath\nCompagno della Compagnia; nessun legame personale più specifico è descritto nei materiali disponibili.\n\nScheda aggiornata il 29 dicembre 2026 dai riassunti e dalla chat Discord forniti da Andrea; tutti i campi restano modificabili.",
  ),
  party(
    "Fiona",
    "Compagnia dei Sette · Razza e classe non note",
    "Ruolo e identità\nCompagna della Compagnia dei Sette. Razza, classe e altri dati di scheda non sono noti dai materiali disponibili.\n\nStoria nota\nNella grotta psichica è stata attirata da un relitto con uno scrigno oscuro; nella stessa impresa un pezzo del Crogiolo dei Sette Fuochi, manufatto Thay creduto perduto, è stato recuperato da Kaelen. Nei sotterranei di Skryfall, Vane l'Alchimista le ha regalato il Cuore di Aethelgard per rimontare l'Alambicco delle Ere. Dopo la fuga dalle prigioni di Veridiana è tornata con un'armatura ancestrale.\n\nA Zahar era sparita; è tornata integra nel corpo ma devastata nella mente, prima della caduta nel Tempio Dimenticato, dove era con Enel tra le spezie. Quando Otto si è risvegliato diavolesco pronunciando il nome Bael, nei suoi occhi c'era terrore: un segreto che potrebbe incrinare il party. Ha salvato gli Accademici con Loki ed Enel. Nella stanza congelata dello scavo ha estratto la Sfera della Luce Perenne da Auromsol. Sull'isola di Oros Vulk, la sua statuetta è inspiegabilmente agitata.\n\nEventi e oggetti noti\nCuore di Aethelgard e Alambicco delle Ere; armatura ancestrale; statuetta agitata a Oros Vulk; sparizione a Zahar e ritorno con la mente devastata; reazione di terrore al nome Bael.\n\nRelazione con Irath\nCompagna della Compagnia; nessun legame personale più specifico è descritto nei materiali disponibili.\n\nScheda aggiornata il 29 dicembre 2026 dai riassunti forniti da Andrea; tutti i campi restano modificabili.",
  ),
  party(
    "Zarak",
    "Compagnia dei Sette · Mezzelfo/drow, figlio di un semidio — classe non nota",
    "Ruolo e identità\nCompagno della Compagnia dei Sette, mezzelfo/drow e figlio di un semidio. Classe e altri dati di scheda non sono noti dai materiali disponibili.\n\nStoria nota\nAlle Vette di Aethelgard ha fatto tiro a bersaglio con Irath che russava. Il suo tubo si è rivelato un sifone dell'anima: ha assorbito l'anima di Arthas fondendola con la Lancia dei Recisi. A Veridiana ha scoperto traffici loschi ed è morto; durante la fuga dalle prigioni sembrava perduto e Loki lo ha alleggerito. Negli Archivi Proibiti ha scoperto di essere figlio di un semidio: Lolth contrasta Shar, che vorrebbe il suo sangue per Vanthraxx. Zarak ha vinto ed è uscito con una spada ancestrale.\n\nCon Irath e Loki ha posto fine al regno psicologico di Morrigan; nel Tempio Dimenticato era con Hiril e il libro. A Zahar ha dato il colpo finale al Gran Visir Malik, dopo che il Warlock aveva sacrificato il corpo liberando Hazram l'Arido. Allo scavo, lui e Loki hanno pagato gli errori nelle sale di traduzione dei glifi e tra gli Specchi di luce lunare.\n\nEventi e oggetti noti\n«Moneta» con testa di drago mozzata, in realtà Sigillo dei Recisori e suo portafortuna; tubo-sifone dell'anima; Lancia dei Recisi fusa con l'anima di Arthas; spada ancestrale; sangue conteso da Lolth e Shar.\n\nRelazione con Irath\nIl punto più delicato del party: riconoscendo il Sigillo dei Recisori, Irath ha capito che Zarak è imparentato con gli Ammazza Draghi — il padre portava la morte alata sull'elmo — e da allora lo guarda con sospetto, pesando ogni sua parola. Non è stato Zarak a uccidere i draconidi, ma per Irath il tradimento sembra ereditario e il portafortuna è diventato un muro tra loro. VARYANON ha lasciato aperta la possibilità di un riavvicinamento se Zarak rinnegherà il suo passato… o no.\n\nScheda aggiornata il 29 dicembre 2026 dai riassunti e dalla chat Discord forniti da Andrea; tutti i campi restano modificabili.",
  ),
  party(
    "Otto",
    "Compagnia dei Sette · Warlock — Patrono: un diavolo di Azmodan",
    "Ruolo e identità\nCompagno della Compagnia dei Sette e warlock. Il suo Patrono è un diavolo di Azmodan; razza e altri dati di scheda non sono noti dai materiali disponibili.\n\nStoria nota\nNei sotterranei di Skryfall ha trovato uno scheletro ingabbiato suo amico. Ha potenziato la Scheggia del Vuoto in un circolo mistico e ha distrutto Vaelin, consigliere traditore di Skryfall, ricevendo un oggetto magico unico e l'informazione sulla prossima destinazione, Veridiana. Con Thordak e Loki ha spezzato la maledizione di Narfam. A Veridiana, allucinato dall'oro insieme a Loki, non ha visto la corruzione della Casa d'Aste; nella foresta corrotta ha sconfitto i quasit invisibili con Loki, ha visto i compagni pietrificati e una bacchetta che lo chiamava, e avrebbe voluto disintegrare Thistle.\n\nAll'oasi di Morrigan, la sua pietra nascondeva un'entità oltre il pensabile e l'altare si muoveva al comando del suo Patrono. Ha conquistato in parte la fiducia del Patrono ottenendo i Guanti della Tarasca Astrale. Nel Tempio Dimenticato era incosciente e trasportato da Irath; si è risvegliato diavolesco pronunciando il nome Bael, con terrore negli occhi di Fiona. Contro il Capitano delle Guardie di Sabbia ha ribaltato la situazione e con Irath ha ottenuto la parola d'ordine del palazzo. Nella stanza congelata, Auromsol lo ha inglobato insieme a Enel.\n\nEventi e oggetti noti\nScheggia del Vuoto potenziata; pietra con un'entità oltre il pensabile; Guanti della Tarasca Astrale; oggetto magico unico ricevuto dopo Vaelin, non descritto; nome Bael pronunciato al risveglio.\n\nRelazione con Irath\nCompagno della Compagnia: Irath lo ha trasportato incosciente nel Tempio Dimenticato e insieme hanno ottenuto la parola d'ordine per entrare nel palazzo di Zahar.\n\nScheda aggiornata il 29 dicembre 2026 dai riassunti forniti da Andrea; tutti i campi restano modificabili.",
  ),
  party(
    "Hiril",
    "Compagnia dei Sette · Druida — Guardiano della Volpe Argentata",
    "Ruolo e identità\nCompagna della Compagnia dei Sette e druida. È il Guardiano della Volpe Argentata, scelta da Argento, il Dio Volpe. Razza e altri dati di scheda non sono noti dai materiali disponibili.\n\nStoria nota\nHiril è cresciuta nel Bosco Frondoso, foresta antica che lambisce le mura di Veridiana, la grande città degli elfi. I genitori erano custodi di un piccolo santuario dedicato a Silvanus, ma nel bosco tutti veneravano un'entità più antica e locale: Argento, spirito stesso della foresta. Da bambina imparava le erbe curative dalla madre e il linguaggio degli animali dal padre.\n\nNell'anno della Cometa di Sangue, il druido anziano Morgath lesse i segni di una profezia: Vanthraxx, il Drago del Vuoto, sta per risvegliarsi e il suo primo obiettivo è Argento; se il Dio Volpe verrà divorato, la foresta morirà e l'oscurità si estenderà ovunque. Quella notte Hiril sognò Argento rannicchiata ai piedi della Grande Quercia, con gli animali terrorizzati dietro di lei e l'oscurità a forma di drago sopra di loro: «Aiutami, piccola custode…». Al risveglio, sulla guancia destra le era apparso il Marchio della Luna d'Argento: una mezzaluna stilizzata circondata da piccole stelle, luminosa come diamanti purissimi. Morgath le affidò la sua collana, un antico amuleto di diaspro, e la mandò a Veridiana per cercare nei grandi archivi e nelle biblioteche proibite i primi indizi su come salvare Argento e fermare Vanthraxx.\n\nEventi e oggetti noti\nA Veridiana ha aiutato la Compagnia ad accedere al piano commerciale e borghese e ha tenuto per sé il Condotto dei Sospiri. Negli Archivi Proibiti il gruppo ha cercato di salvarla dal Guardiano Errante. Nella foresta corrotta ha ucciso la viverna psichica con il randello incantato, ottenendo un premio/maledizione non ancora chiarito. Il suo ritardo ha complicato la fuga dall'élite goblin nel Deserto di Solis; nel Tempio Dimenticato era con Zarak e il libro, e a Zahar ha rubato l'effige reale nel mausoleo insieme a Loki. Oggetti noti: collana-amuleto di diaspro di Morgath e randello incantato.\n\nRelazione con Irath\nÈ una compagna della Compagnia e condivide con Irath la lotta contro Vanthraxx. Nei materiali disponibili non è descritto un legame personale più specifico: questo campo resta modificabile.\n\nScheda aggiornata il 29 dicembre 2026 dai riassunti e dai materiali forniti da Andrea; tutti i campi restano modificabili.",
  ),
  party(
    "Boreas, la Lancia d'Alabastro",
    "Alleato che segue la Compagnia · Draconide bianco corazzato, generale del Nord",
    "Ruolo e identità\nAlleato che segue la Compagnia dei Sette. Maestoso draconide bianco corazzato, detto la Lancia d'Alabastro, generale della Confederazione dei regni del Nord, proveniente da Picco d'Inverno. Classe e altri dati di scheda non sono noti dai materiali disponibili.\n\nStoria nota\nÈ arrivato a Zahar tra gli emissari dopo che Zulma è diventata regina e ha chiesto di continuare a seguire il gruppo in nome del regno di Zahar. Da allora viaggia con la Compagnia: era con loro all'accampamento dello scavo conquistato dalle forze di Vanthraxx e li ha seguiti verso la Distesa di Glacis in mongolfiera, per dieci giorni e dieci notti di volo, fino all'isola di Oros Vulk.\n\nEventi e oggetti noti\nTitolo di Lancia d'Alabastro e grado di generale della Confederazione dei regni del Nord; mandato a seguire il gruppo in nome di Zahar. Oggetti personali non noti.\n\nRelazione con Irath\nCompagno di viaggio e alleato della Compagnia; entrambi draconidi, Irath nero e Boreas bianco. Nei materiali disponibili non è descritto un legame personale più specifico.\n\nScheda aggiornata il 29 dicembre 2026 dai riassunti forniti da Andrea; tutti i campi restano modificabili.",
  ),
];

const lore = (title: string, extra: string, body: string): ImportEntry => ({
  kind: "lore",
  title,
  dateText: "",
  body,
  extra,
});

/* ---------- Lore dalla chat Discord (inoltrata da Andrea il 2026-12-29) ----------
   Voci di storia passata proposte da Muse e approvate da Andrea
   («Sì, aggiungi alla lore le voci proposte»): solo lore, nessun valore
   di scheda toccato. L'azione aggiungiLoreDiscord le inserisce una sola
   volta; sono anche in LORE_ENTRIES per le importazioni da zero. */
export const DISCORD_LORE_ENTRIES: ImportEntry[] = [
  lore("Zanna di Shurruth", "Oggetto · Pugnale — incubo a Sonno del Drago", "Pugnale ricavato dalla zanna di Shurruth, l'alto drago rosso. Dopo l'assedio e i duelli nelle grotte di Micosina, dormendo a Sonno del Drago Irath ha avuto un incubo: volava sopra foreste e montagne di cristalli neri, sotto un unico occhio ciclopico di oscurità planare, davanti a una sagoma immensa a forma di drago — non carne e ossa, ma una lacerazione nella realtà, ali come veli di nulla che strappano la magia dall'aria. Nel sogno il pugnale vibrava e la zanna, un tempo calda e bianca, diventava vitrea e trasparente, venata di luce viola ametista, sibilandogli in testa: «La zanna cerca il suo cuore o il suo vuoto». Brandendolo, si avvinghiava alla sua mano con dolore immane mentre il mostro d'ombra spalancava le fauci. Svegliatosi madido di sudore, Irath ha scoperto che anche da sveglio, avvicinando la mano, dall'elsa fuoriescono filamenti violacei che cercano di avvinghiarlo.\n\nPoteri (da VARYANON, 7 aprile 2026): Morso del Traditore — impugnando il pugnale, +1d4 danni extra da forza, che salgono a 2d6 se il bersaglio è un draconide. Sifone Arcano — se Irath subisce un danno magico, il pugnale incamera metà dei danni ricevuti e nel prossimo attacco con il pugnale può usare quel potere come danno extra. Sentinella Draconica — vantaggio in tutte le prove di Percezione e niente imboscate, grazie alle vibrazioni in presenza di nemici.\n\nRischi: Fame Termica — il pugnale assorbe il calore corporeo; dopo ogni scontro TS Costituzione CD 14 o svantaggio ad Atletica e Sopravvivenza per 1 ora per i brividi. Erosione del Giuramento — il pugnale odia la luce divina: a ogni uso del Potere Divino, TS Carisma CD 13 o niente Imposizione delle Mani fino a dopo un riposo breve. Brama Oscura — a ogni colpo critico col pugnale, TS Saggezza CD 13 o per un turno vede i compagni come ombre informi e deve attaccare il bersaglio più vicino, amico o nemico. Una volta ancorato alla mano, il pugnale non si stacca finché in un riposo breve o lungo Irath non prega Bahamut di liberarlo.\n\nFonte: chat Discord con VARYANON inoltrata da Andrea il 29 dicembre 2026."),
  lore("I Recisori e la moneta di Zarak", "Figura · Ammazza Draghi — Sigillo dei Recisori", "La «moneta» di Zarak porta incisa una testa di drago mozzata: è il Sigillo dei Recisori, l'infame stirpe degli Ammazza Draghi. Quando Irath l'ha riconosciuta (18 aprile 2026), ha ritratto la mano come se l'oggetto bruciasse, lasciandolo cadere nel fango: quel metallo, per lui, è stato temprato nel sangue dei suoi simili e benedetto dal giuramento di chi ha dedicato la vita a estinguere il suo popolo.\n\nDa quel momento Irath guarda Zarak con sospetto: non è stato lui a uccidere i draconidi, ma è imparentato con uno dei Recisori — il padre portava la morte alata sull'elmo — e per Irath il tradimento sembra ereditario. Il «portafortuna» di Zarak è diventato un muro tra loro. VARYANON ha però lasciato una porta aperta: in futuro potranno riavvicinarsi, se Zarak rinnegherà il suo passato… o no.\n\nLo stesso simbolo — testa recisa di drago — è ricomparso sulla tunica corazzata dello stregone dell'incubo del castello bruciato, legato alla Foresta di Smeraldo.\n\nFonte: chat Discord con VARYANON inoltrata da Andrea il 29 dicembre 2026."),
  lore("La perdita delle ali (portale di Valerius)", "Evento · Drago senza Ali", "Irath si è svegliato con un senso di leggerezza sbagliato, quasi nauseante. D'istinto ha provato a distendere le ali per darsi la spinta e scuotersi di dosso la polvere del crollo — ma non è successo nulla: dietro le spalle solo un vuoto freddo. Le sue ali da drago non ci sono più: al loro posto due cicatrici fresche, tese, marchiate dal fuoco del portale di Valerius. Le ali sono rimaste intrappolate nel collasso planare, recise di netto dall'energia del varco mentre si chiudeva sopra il gruppo. Irath è vivo, ma il cielo gli è stato strappato via.\n\nUn drago senza ali è un simbolo potente: da allora Irath ha vantaggio in tutte le prove di caratteristica in cui conta la sua presenza fisica (Carisma, Intimidazione, Persuasione…). È l'origine del tratto Drago senza Ali in scheda — che resta in tensione col Volo Draconico ancora presente: da chiarire col DM quale vale.\n\nFonte: chat Discord con VARYANON inoltrata da Andrea il 29 dicembre 2026."),
  lore("Il castello bruciato e la Foresta di Smeraldo", "Evento · Incubo / ricordo — lo stregone e il drago di fiamme", "All'accampamento di Kaelen, allontanandosi dai focolari, Irath è stato avvolto da una nebbia che sapeva di legno bruciato, pietra calcina e carne bruciata: le ombre degli alberi sono diventate le torri del suo castello in fiamme, con le grida della famiglia che invocava il suo nome. Senza ali — perse nel portale di Valerius — era doppiamente impotente.\n\nNella memoria, a sorvolare le torri sputando morte c'era un mastodontico drago; nella visione la verità è mutata: quella creatura non era carne e squame, ma un gigantesco drago magico di fiamme pure, evocato e lanciato contro la sua casa da uno stregone fermo in cima a una collina, la cui sagoma rideva nel vento. Sulla sua tunica corazzata, un dettaglio araldico agghiacciante: il simbolo di una testa recisa di drago, pulsante di luce nefasta — lo stesso Sigillo dei Recisori della moneta di Zarak. Al risveglio, ai piedi di Irath l'erba era ridotta in cenere nera in un cerchio perfetto.\n\nIl giorno dopo, un ciottolo verdastro gli ha dato l'illuminazione: quel simbolo è legato alla Foresta di Smeraldo, posto tanto bello quanto pericoloso. La strage della sua famiglia non fu opera di un drago vero, ma di uno stregone.\n\nFonte: chat Discord con VARYANON inoltrata da Andrea il 29 dicembre 2026."),
  lore("Hiril e Argento, il Dio Volpe", "Figura · Bosco Frondoso, Veridiana — Marchio della Luna d'Argento", "Hiril è cresciuta nel Bosco Frondoso, foresta antica che lambisce le mura di Veridiana, la grande città degli elfi. I genitori erano custodi di un piccolo santuario di Silvanus, ma nel bosco tutti veneravano un'entità più antica e locale: Argento, il Dio Volpe, spirito stesso della foresta, dal manto che brillava tra i rami nelle notti di luna piena.\n\nNell'anno della Cometa di Sangue, il druido anziano Morgath lesse i segni: una profezia antica si stava avverando. Vanthraxx, il Drago del Vuoto, entità di pura oscurità, sta per risvegliarsi e il suo primo obiettivo è Argento: se il Dio Volpe verrà divorato, la foresta morirà e l'oscurità si estenderà su tutto l'universo. Solo un eletto, scelto dal Dio stesso e segnato dal Marchio della Luna d'Argento, potrà cercare il modo di salvare Argento e fermare Vanthraxx.\n\nQuella notte Hiril sognò Argento rannicchiata ai piedi della Grande Quercia, con cerbiatti, conigli e uccelli terrorizzati dietro di lei e l'oscurità a forma di drago immenso sopra di loro: «Aiutami, piccola custode…». Al risveglio, sulla guancia destra le era apparso un segno luminoso: una mezzaluna stilizzata circondata da una costellazione di piccole stelle, brillante come diamanti purissimi — il Marchio della Luna d'Argento. Morgath le affidò la sua collana, un antico amuleto di diaspro, e la mandò a Veridiana: nei grandi archivi e nelle biblioteche proibite avrebbe trovato i primi indizi su come affrontare l'ombra.\n\nFonte: background di Hiril inoltrato da Andrea il 29 dicembre 2026 (chat Discord con VARYANON)."),
  lore("La maledizione di Maglubiyet e Kragthor", "Evento · Arena di Zahar — ginocchia frantumate", "Quando la lama di Irath ha staccato la testa del goblin, il sangue non si è sparso a terra: sfrigolando contro l'acciaio, si è impresso su palmo e polso come un tatuaggio spettrale — un occhio stilizzato sormontato da una mezzaluna aguzza. Maglubiyet aveva notato l'atto e marchiato Irath come «spezzatore indegno» delle sue prede: svantaggio alle prove di Carisma con i goblinoidi, goblin che lo notano sempre per primi e lo bersagliano con priorità, spasmi gelidi e guarigioni indebolite.\n\nLa maledizione è poi evoluta nel Giogo del Sangue Infame, attiva in tre situazioni: contro nemici indifesi o prigionieri (lama che si ribella: svantaggio a colpire e danno dimezzato), quando Irath invoca i poteri del giuramento (TS Carisma o Saggezza CD 13 o metà del danno della Punizione Divina gli si riflette addosso) e in presenza di goblinoidi o su campi di battaglia (i goblinoidi perdono ogni timore e hanno +1 a colpire contro di lui). Per spezzarla: un duello d'onore leale contro un campione goblinoidi, o un tributo di armi su un altare della guerra giusta.\n\nLa Regina Zulma gli ha indicato la via: l'arena clandestina nei bassifondi di Zahar, il cui campione era Kragthor, goblin gigante alto quasi tre metri. Quest offline (novembre 2026): superate le tre prove preliminari — la Fossa degli Spezzagambe (Atletica 29, con un 20 naturale), il Labirinto di Lame e Gas (23) e l'Imboscata degli Sgherri (Percezione 16: sorpreso alle spalle, −10 PF) — Irath ha affrontato Kragthor in tre fasi e lo ha atterrato lealmente, con un fendente netto e privo di crudeltà gratuita. Il fumo nerastro e la ruggine oleosa sono evaporati: debito di sangue estinto, marchio svanito per sempre.\n\nMa la libertà non è stata gratuita. Nel duello Kragthor lo ha afferrato per le gambe e sbattuto al suolo, quasi spezzandogli i legamenti e frantumandogli le rotule: Le Catene di Zahar (Ginocchia Frantumate) sono un malus permanente — velocità di movimento ridotta del 30% (da 9 metri a 6), scatto forzato che infligge 1d6 danni da sforzo alle gambe, svantaggio alle prove di Atletica per saltare o arrampicarsi. Quando piove o affronta una marcia faticosa, le ginocchia pulsano di un dolore sordo.\n\nFonte: chat Discord con VARYANON inoltrata da Andrea il 29 dicembre 2026."),
  lore("Titoli precedenti di Irath", "Titoli · Spezzacatene della Cenere Viva, Scagliavelata della Giustizia", "Prima di Occhiosole di Lendys, Irath ha portato altri due titoli, ognuno con un bonus e un malus permanenti e leggeri.\n\nSpezzacatene della Cenere Viva (8 dicembre 2026), ottenuto rivivendo cinque prove della sua giovinezza — il Giorno della Cenere Fredda, la Promessa Sussurrata tra i Vicoli, il Banchetto delle Maschere Sottili, l'Ultima Notte Prima del Bivio e il Respiro Sotto la Pioggia. Bonus Spezzacatene: +1 alle prove di Forza (Atletica) o ai tiri salvezza per liberarsi da intralcio/costrizione. Malus della Cenere Viva: −1 alle prove di Destrezza (Furtività) o ai tiri per agire con discrezione quando la tensione sale — la brace sotto la cenere non è mai davvero spenta.\n\nScagliavelata della Giustizia (16 dicembre 2026), ricevuto nella notte in mongolfiera dopo aver accettato Lendys: richiama le scaglie nere e la benda/velo che cela la gemma solare. Bonus Occhio Dietro il Velo: +1 ai tiri di Saggezza (Intuizione) per cogliere falsità, doppi fini o intenti celati. Malus Rigore della Sentenza: −1 ai tiri di Carisma (Persuasione) per ammorbidire una posizione, patteggiare o appellarsi alla compassione.\n\nIl 18 dicembre 2026 il titolo è stato sostituito da Irath, Occhiosole di Lendys (riduzione di 5 al danno radioso subito; malus sul danno necrotico/oscuro subito), che è il titolo attuale in scheda.\n\nFonte: chat Discord con VARYANON inoltrata da Andrea il 29 dicembre 2026."),
  lore("Ametista viola scuro nello scudo", "Oggetto · Incastonata il 23 dicembre 2026", "Il 23 dicembre 2026 Irath ha incastonato l'ametista viola scuro nel suo scudo. La pietra era tra gli oggetti annotati da ottobre (insieme alla Cintura della forza del gigante delle colline); l'incastonatura è l'ultimo gesto registrato prima della Distesa di Glacis e dell'isola di Oros Vulk. Che effetto abbia la pietra nello scudo non è ancora stato dichiarato dal Master.\n\nFonte: chat Discord con VARYANON inoltrata da Andrea il 29 dicembre 2026."),
];

export const LORE_ENTRIES: ImportEntry[] = [
  lore("Isola dei Draghi delle Tempeste", "Luogo", "L'isola di Sonno del Drago, attanagliata dal male che Runara indica come minaccia per tutti i Reami Dimenticati."),
  lore("Sonno del Drago", "Luogo", "Città assediata dall'esercito di non morti: i coboldi sono grati per essere stati salvati. Shurruth rivive sotto l'isola."),
  lore("Grotte di Micosina", "Luogo", "Mondo arcano e maledetto: funghi viola, cristalli neri e una nave incagliata sulla costa vicina."),
  lore("Soffio del Vento", "Luogo", "Nave scenario di un rituale oscuro di una setta draconica: tracciamento e sottomissione draconica, spiriti della ciurma, ponte inferiore allagato."),
  lore("Vette di Aethelgard", "Luogo", "Montagne ostili raggiunte dopo il portale di Valerius: Segugi Ombra, Api Regine ammaliatrici, formiche corazzate, vespe giganti."),
  lore("Skyfall/Skryfall e Guglia del Tuono Eterno", "Luogo", "Regno del re Skryfall; il castello della Guglia del Tuono Eterno custodisce atrio dei trofei, biblioteche, sala del trono del Giullare e segrete."),
  lore("Cuore della Montagna", "Luogo", "Profondità oltre la porta di Ossidiana, dal Cammino di Narfam: Khaz-Mud il FangoForgia ne guardava l'entrata."),
  lore("Veridiana e Foresta di Smeraldo", "Luogo", "Capitale della Foresta di Smeraldo: Fondaco del Lamento, bassifondi, Archivi Proibiti e Casa d'Aste corrotta. Battaglia finale per la foresta contro l'esercito di Vanthraxx."),
  lore("Vilfronda", "Luogo", "Meta cercata negli Archivi Proibiti di Veridiana: la mappa era nel tomo proibito."),
  lore("Deserto di Solis", "Luogo", "Dune e vento sferzante: scorpioni delle dune, oasi di Morrigan e uno scavo antico che potrebbe racchiudere verità scottanti."),
  lore("Silt-Glow", "Luogo", "Villaggio goblin creato dentro lo scheletro di una creatura primordiale colossale; capo tribù Krix-Krix."),
  lore("Zahar", "Luogo", "Grande città del deserto: coprifuoco, fogne, palazzo reale e Tempio Dimenticato. Ora regna Zulma, dopo la caduta del Gran Visir Malik."),
  lore("Distesa di Glacis", "Luogo", "Distesa di ghiaccio perenne raggiunta in mongolfiera: permafrost fangosi, geyser velenosi e storie raccapriccianti."),
  lore("Isola di Oros Vulk", "Luogo", "Isola della Distesa di Glacis: gola con raptor modificati e foresta primordiale. La statuetta di Fiona è agitata."),
  lore("Vanthraxx", "Figura", "L'oscuro signore: voleva il potere di Shurruth, ha soggiogato un drago elementale e muove eserciti, mercenari e maghi su più fronti."),
  lore("Runara", "Figura", "In veste reale a Sonno del Drago: ha indicato la Fonte delle Acque Sorgive e la strada verso la conoscenza del male. I suoi veri piani per il gruppo restano una domanda aperta."),
  lore("Shurruth", "Figura", "Alto drago rosso: un suo artiglio è stato ritrovato dopo l'orsogufo; dato per disperso, rivive sotto l'isola di Sonno del Drago."),
  lore("Valerius", "Figura", "Braccio destro di Vanthraxx; il suo portale collassato ha catapultato il gruppo sulle Vette di Aethelgard e reciso le ali di Irath. Il suo Sancta Sanctorum è pieno di alambicchi e librerie."),
  lore("Thistle", "Figura", "Halfling infido dalle merci strane, poi rivelato burattino di una viverna psichica; il Djinn Thistle è un nemico invisibile e insidioso."),
  lore("Giullare / Vorath", "Figura", "Giullare di corte di Skryfall ingannato da Vanthraxx; la sua vera essenza è Vorath, Divoratore degli Echi, ridotto in polvere da Irath e Thordak."),
  lore("Magister Thaladar", "Figura", "A Veridiana sa più di quanto voglia far apparire."),
  lore("Regina Zulma", "Figura", "Erede regnante di Zahar dopo la caduta di Malik: ha concesso il lasciapassare per lo scavo e donato due mongolfiere."),
  lore("Gran Visir Malik", "Figura", "Gran Visir di Zahar: traeva potere da un patto con un diavolo minore, Hazram l'Arido. Ucciso dal colpo finale di Zarak."),
  lore("Bael", "Figura", "Nome pronunciato da Otto al risveglio, con terrore negli occhi di Fiona: segreti che potrebbero incrinare il party."),
  lore("Tesla", "Figura", "Creatore di portali interdimensionali, che ancora non ne controlla perfettamente l'uso."),
  lore("Relic Naso d'Oro", "Figura", "Fidato compagno di Loki, rivelato sicario in incognito del clan dei Ratti della Piaga: ha sequestrato Enel attraverso il portale di Tesla."),
  ...DISCORD_LORE_ENTRIES,
];

/* ---------- Evento Lendys (fornito da Andrea il 2026-12-29) ----------
   Testo integrale in workspace/dnd-irath/evento-lendys-2026-12-29.md.
   L'azione aggiungiEventoLendys lo inserisce una sola volta nel Diario,
   insieme alla voce di lore, al tratto e alla divinità nel Background. */
export const LENDYS_SESSION = {
  title: "La notte in mongolfiera — Lendys",
  dateText: "2026-12-29",
  body: "La notte è immobile sopra il cielo aperto, interrotta soltanto dal fruscio grave e regolare del bruciatore che tiene in quota la mongolfiera. Le nuvole scorrono sotto di voi come un mare d’argento pallido, mentre sopra le vostre teste la volta celeste si distende limpida, carica di stelle fredde e silenziose.\nDalla battaglia allo scavo archeologico qualcosa in te è cambiato per sempre. Quel giorno hai scelto di legare il tuo braccio, il tuo scudo e il tuo giuramento a un’entità superiore, rivolgendo ogni tua preghiera al Supremo Drago, Io, il Creatore di tutte le stirpi draconiche. Ogni colpo sferrato con furia sacra, ogni ferita incassata per proteggere i tuoi compagni, ogni vittoria strappata con le unghie e con i denti l’hai offerta a lui, convinto che quel fuoco che ti arde dentro fosse la risposta del Padre dei Draghi.\nMa Io tace da decenni. Il suo sguardo è remoto, distante dal sangue e dalla polvere dei mortali.\nA raccogliere le tue invocazioni, silenzioso e implacabile come una bilancia che non concede sconti, è stato qualcun altro: Lendys, la Scaglia della Giustizia, l’Equilibratore, Colui che Pesa le Vite. Dalle geometrie perfette di Mechanus, il giudice severo della stirpe draconica ha osservato il tuo cammino. Non ha visto un semplice guerriero devoto: ha visto un arbitro nato, qualcuno disposto a farsi scudo per gli innocenti ma anche lama per chi spezza l’ordine e l’equilibrio.\nTi affacci oltre il bordo della cesta di vimini, lasciando che l’aria gelida dell’alta quota ti sfiori le scaglie nere. Alzi lo sguardo verso il firmamento... e la noti.\nUna stella cadente solca l’oscurità. All’inizio sembra una scia sottile come tante, ma in un battito di ciglia ti accorgi che non sta attraversando il cielo: sta puntando dritta verso di te, precipitando a una velocità innaturale, silenziosa come una sentenza già scritta.\nNon hai neppure il tempo di alzare un braccio o di gridare.\nUn impatto secco, rovente eppure preciso ti colpisce in pieno volto — esattamente nell’orbita vuota dell’occhio mancante. La forza dell’urto ti solleva di peso e ti scaraventa dall’altra parte della cesta, facendoti crollare pesantemente seduto sul pavimento di legno, mentre la mongolfiera oscilla appena nel vento notturno.\nSconcertato, con il cuore che martella contro le costole e un ronzio metallico nelle orecchie, sbatti le palpebre. Qualcosa non torna. La vista è doppia, strana, quasi abbagliante, e per un istante il tuo cervello fatica a comprendere ciò che sta succedendo.\nPoi lo capisci. Stai vedendo anche dall’occhio che avevi perduto.\nCon la mano tremante ti porti le dita al volto. Dove prima sentivi soltanto il bordo scavato e vuoto della cicatrice, ora le tue artigliate sfiorano una superficie dura, liscia e coriacea, incassata nell’orbita come se fosse sempre stata lì. Senza fiatare, sfili di qualche centimetro la lama della tua spada per sfruttarne il riflesso lucido sotto la luce delle stelle.\nCiò che ti guarda indietro dall’acciaio ti mozza il fiato: al posto del vuoto ora brilla una pietra sfaccettata, luminosa e gialla come un frammento di sole, immobile e viva nella tua orbita.\nNon conosci il potere né il prezzo di ciò che ti ha appena marchiato. Colto dall’istinto di proteggere te stesso e i tuoi compagni da un’energia che non controlli, afferri una benda e la stringi attorno al capo, coprendo completamente la gemma dorata.\nNel preciso istante in cui l’oscurità cala su quell’occhio, il rumore del vento e del bruciatore sembra svanire. Accanto a te, immobile nello spazio stretto della cesta, si materializza la figura traslucida di un draconide dalle scaglie d’argento antico, opaco e segnato dal tempo. Non porta ornamenti vani, ma l’aura solenne di chi pesa ogni respiro e ogni colpa.\nSolleva un dito davanti al muso, facendoti segno di restare calmo e in silenzio, poi si china verso di te. La sua voce non risuona nell’aria, ma direttamente dentro le tue ossa, fredda e limpida come una lama in equilibrio sulla punta di un ago:\n\"Le tue preghiere sono giunte a me. Il tuo senso di giustizia è giunto a me. La tua determinazione nel salvare gli innocenti è giunta a me.\"\n\"Io non sono colui che credevi di invocare, Irath. Ma ho pesato le tue azioni, e la bilancia non mente. Ora, se accetti di diventare il mio più fedele servitore, ti garantisco che avrai le armi per ottemperare a tutto questo — partendo dal tuo stesso sguardo.\"\n\"Ogni qual volta coprirai quell’occhio con un velo, esso ti permetterà di vedere automaticamente la giustizia e le falsità celate nel mondo, così come ti concederà di parlare con il tuo Dio ogni volta che ne avrai necessità.\"\n\"Accetta, e rimarrò. Rifiuta, e scomparirò.\"\n\nRisposta di Irath: «Accetto Se questo è il prezzo per proteggere chi non può difendersi, lo prendo Fa' che il mio sguardo veda ciò che va protetto e ciò che va spezzato»\n\nDopo la risposta ha ricevuto il titolo: Irath, Occhiosole di Lendys.",
  extra: "«Accetto. Se questo è il prezzo per proteggere chi non può difendersi, lo prendo.» La gemma solare nell'orbita, il velo sull'occhio e il titolo Occhiosole di Lendys.",
};

export const LENDYS_LORE = {
  title: "Lendys, la Scaglia della Giustizia",
  extra: "Figura · Divinità draconica — Mechanus",
  body: "Lendys è la Scaglia della Giustizia, l'Equilibratore, Colui che Pesa le Vite: il giudice severo della stirpe draconica, dalle geometrie perfette di Mechanus.\n\nIrath rivolgeva le sue preghiere a Io, il Supremo Drago, ma Io tace da decenni: a raccoglierle, in silenzio, è stato Lendys. Nella notte in mongolfiera prima della prossima sessione, una stella cadente ha colpito Irath nell'orbita vuota dell'occhio perduto, lasciandovi una gemma sfaccettata e luminosa come un frammento di sole. Coprendo l'occhio con un velo, Irath vede automaticamente la giustizia e le falsità celate nel mondo e può parlare con Lendys ogni volta che ne ha necessità.\n\nIrath ha accettato di diventare il suo più fedele servitore — «Fa' che il mio sguardo veda ciò che va protetto e ciò che va spezzato» — e ha ricevuto il titolo di Occhiosole di Lendys.",
};

export const LENDYS_TRAIT = {
  id: "tratto-occhiosole-lendys",
  name: "Occhiosole di Lendys",
  detail:
    "Gemma solare nell'orbita dell'occhio perduto. Coprendo l'occhio con un velo, Irath vede automaticamente la giustizia e le falsità celate nel mondo e può parlare con Lendys ogni volta che ne ha necessità.",
  extra: "Dono di Lendys · notte in mongolfiera, 29 dicembre 2026",
  equipped: false,
};

export const LENDYS_DEITY =
  "Lendys, la Scaglia della Giustizia (le preghiere non andavano a Io: le ha raccolte Lendys)";

export const LENDYS_APPEARANCE_ADD =
  " Nell'orbita dell'occhio perduto brilla ora una gemma sfaccettata, gialla come un frammento di sole: la tiene coperta con un velo.";

/* ---------- Podcast (Diario, 2026-12-29; repository pubblico 2026-12-30) ----------
   Unico episodio dai diari di Irath, approvato da Andrea il 2026-12-29
   (16 minuti e 45 secondi, voce singola POV Irath, rigenerato dalla storia v58 il 2026-12-30). Dal 2026-12-30, su scelta di Andrea,
   l'audio sta nel repository GitHub pubblico come il backup dei dati di
   gioco: podcast.js contiene l'MP3 ricompresso e viene caricato solo
   quando Andrea apre Podcast e preme Ascolta. Gli altri episodi sono
   rimossi dal diario; i file locali restano dove sono. */
export type PodcastEpisode = {
  id: string;
  series: "campagna" | "personale";
  title: string;
  dateText: string;
  description: string;
  audioUrl: string;
};

export const PODCAST_UNICO: PodcastEpisode = {
  id: "pod-campagna-diari-drago-nero",
  series: "campagna",
  title: "Irath: i diari del drago nero",
  dateText: "2026-12-29",
  description:
    "Unico podcast dai diari di Irath: 16 minuti e 45 secondi, voce singola dal punto di vista di Irath, dal giorno della cenere fredda e dal castello bruciato e le ali perdute alla notte in mongolfiera con Lendys. Occhio perso per una prova di coraggio, in cambio l'alabarda Bastione del Sacrificio Eterno. Audio salvato nel repository GitHub pubblico, come il backup: usa «Condividi / copia link» per mandare la pagina Podcast a chi vuoi.",
  audioUrl: "https://andreacosta99.github.io/diario-di-irath/podcast.js",
};

// Su richiesta di Andrea (2026-12-29) la sezione Podcast ha un unico
// episodio, dai diari di Irath: gli episodi precedenti sono rimossi dal
// diario (i file locali non vengono cancellati).
export const PODCAST_DEFAULT: PodcastEpisode[] = [PODCAST_UNICO];

// Storia di Irath a capitoli (2026-12-29): diario POV paladino basato su
// screen avventura, chat Discord, contenuti Andrea, evento Lendys e riassunti.
// Niente immagini incollate; capitoli modificabili e aggiornabili da Andrea.
export const STORIA_IRATH_ENTRIES: ImportEntry[] = [
  {
    "title": "Capitolo 1 — Prima delle ali perdute",
    "dateText": "Prima di marzo 2026",
    "extra": "Capitolo 1 · Origini e castello",
    "body": "Scrivo per non dimenticare chi ero prima che il cielo mi venisse strappato via. Sono Irath, draconide nero, nobile per nascita e paladino per giuramento. Ho avuto un castello, una famiglia e ali che mi portavano sopra le torri. Poi il fuoco ha divorato la mia casa e le grida dei miei sono rimaste nelle orecchie più a lungo del fumo.\n\nPer anni ho creduto che a ucciderli fosse stato un drago. La visione arrivata più tardi mi ha mostrato la verità più crudele: non era carne e squame, ma un drago di fiamme pure evocato da uno stregone, con sul petto il simbolo di una testa recisa di drago. Quel segno mi ha portato ai Recisori, gli Ammazza Draghi, e alla Foresta di Smeraldo.\n\nDa allora prego Io, il Padre dei Draghi, e cerco di essere scudo per chi non può difendersi. Ma sotto il giuramento resta anche la vendetta. Non la nascondo a queste pagine: voglio giustizia per la mia casa, e voglio che nessun altro bambino guardi le proprie torri bruciare senza poter volare in aiuto.",
    "kind": "storia"
  },
  {
    "title": "Capitolo 2 — Sonno del Drago e i Sette",
    "dateText": "Marzo 2026",
    "extra": "Capitolo 2 · Sonno del Drago",
    "body": "A Sonno del Drago il destino ci ha gettati insieme senza chiedere permesso. Fiona affrontava non-morti sulla spiaggia, Loki alato faceva scena in taverna, Thordak aveva preso una botta in testa e dimenticava gli incantesimi, Enel era felice tra le sue piantine curative e Otto già dimostrava che far arrabbiare un halfling warlock è una pessima idea.\n\nIo, drago nero con le ali ancora sulle spalle, sono passato dalle stelle alle stalle: in foresta ho quasi rimesso le squame contro goblin e coboldi, mentre Zarak rischiava di bruciarsi la chioma. Poi il gufo-orso, la caverna d'ossa, la piramide umana per salire, il bagnetto sotto la cascata e io faccia a faccia con la bestia a stabilire chi fosse più grosso.\n\nLì è comparso anche l'artiglio di Shurruth. Runara, Loki, la Fonte delle Acque Sorgive: domande aperte ovunque. Non sapevo ancora che quei sei sconosciuti sarebbero diventati la mia Compagnia. Sapevo solo che, quando Thordak restava un guscio vuoto, qualcuno doveva guardargli le spalle.",
    "kind": "storia"
  },
  {
    "title": "Capitolo 3 — Funghi, tentacoli e la battaglia",
    "dateText": "Marzo–aprile 2026",
    "extra": "Capitolo 3 · Micosina e Battaglia",
    "body": "Nelle Grotte di Micosina l'aria sapeva di spore viola e cristalli neri. Dovevamo salvare Loki e la nostra imboscata agli uccelli stigei fungini è fallita anche per colpa mia: Irath il distratto, appunto. Poi tentacoli, funghi senzienti, Enel che faceva il bagnetto nell'acqua viola e qualcuno che doveva pur dare fuoco alle spore.\n\nA Battaglia i coboldi zombie rosicchiavano gli stivali di Enel, Fiona lo colpiva per sbaglio con la sua mira rinomata, Otto scatenava la prima deflagrazione oscura e Thordak curava perfino le pietre. Io ho fatto palestra sollevando un nemico grasso: non è nei precetti del Giuramento di Devozione, ma in quel momento serviva.\n\nLoki è stato salvato dalla generosità di Zarak e da una spora bianca. L'assedio di Sonno del Drago ci ha lasciati stanchi e sanguinanti, con i coboldi grati e Runara a indicarci la strada. La Compagnia dei Sette non era più un caso: era una scelta ripetuta sotto le frecce.",
    "kind": "storia"
  },
  {
    "title": "Capitolo 4 — La nave, la moneta e la Zanna",
    "dateText": "Aprile 2026",
    "extra": "Capitolo 4 · Soffio del Vento",
    "body": "Sul Soffio del Vento abbiamo trovato trappole, un barile mimic che Enel ha toccato con grande coraggio e pessimo tempismo, fantasmi della ciurma, calici di sangue e un rituale di sottomissione draconica. Io ho capito la natura del rituale perché il sangue draconico mi parlava nelle vene. Enel ha steso il negromante con una spinta e la sua fede marziale.\n\nNel tesoro, tra oro e artefatti draconici, Zarak ha preso solo una moneta di rame. Poi ho visto l'incisione: una testa di drago mozzata. Il Sigillo dei Recisori. Suo padre è imparentato con gli Ammazza Draghi. Gli ho detto che quel metallo era stato temprato nel sangue dei miei simili. Da quel giorno ogni sua parola l'ho pesata con sospetto, anche se in battaglia continuava a salvarci.\n\nE la Zanna di Shurruth ha cominciato a sibilarmi in testa: «La zanna cerca il suo cuore o il suo vuoto». Potere contro draconidi, sifone arcano, sentinella nelle imboscate; ma anche fame termica, giuramento eroso e brama oscura. Un'arma che odia la luce divina non è mai solo un'arma.",
    "kind": "storia"
  },
  {
    "title": "Capitolo 5 — Vanthraxx e il cielo strappato",
    "dateText": "Aprile–maggio 2026",
    "extra": "Capitolo 5 · Portale di Valerius",
    "body": "Il nome Vanthraxx ha cominciato a risuonare nelle nostre menti. Chi era, perché voleva il potere di Shurruth, come aveva soggiogato un drago elementale? Shugar e Valerius erano burattini di qualcosa di più grande. Poi il portale di Valerius è collassato e ci ha catapultati altrove.\n\nMi sono svegliato con una leggerezza sbagliata. Ho provato a distendere le ali e non è successo nulla: solo cicatrici fresche marchiate dal fuoco del portale. Le mie ali erano rimaste nel collasso planare, recise di netto. Vivo, sì. Ma il cielo mi era stato strappato via.\n\nSulle Vette di Aethelgard, tra api regine e formiche corazzate, ho spaccato operaie acide e sventrato l'Ape Regina. Thordak si copriva con un sacco di iuta, firmavamo contratti in tenda e Zarak mi lanciava briciole in bocca mentre dormivo. Drago senza Ali: la presenza fisica ora impone rispetto, ma ogni volta che guardo in alto sento il vuoto dietro le spalle.",
    "kind": "storia"
  },
  {
    "title": "Capitolo 6 — Crogiolo, scrigno e Giullare",
    "dateText": "Giugno–luglio 2026",
    "extra": "Capitolo 6 · Skryfall e Guglia del Tuono",
    "body": "Tra grotta psichica, Crogiolo dei Sette Fuochi e Thistle che spariva cancellando la propria presenza, ho aperto con la chiave del mio castello in fiamme uno scrigno di famiglia. Dentro c'era il Medaglione del Drago Spinato, il Cuore di Cenere: resistenza al fuoco, immunità a paura e charme, ma anche compulsione a non ritirarmi e una presenza che rende difficili persuasione e inganno. La mia stirpe non regala nulla gratis.\n\nArthas, generale dei Recisi corrotto dal vuoto, è caduto stritolato dalle radici di Enel; la sua anima è finita nel sifone di Zarak, fusa con la Lancia dei Recisi. Ancora Recisi. Ancora quel segno.\n\nAlla Guglia del Tuono Eterno abbiamo affrontato biblioteche, ragni, bambole e il Giullare che ci mostrava paure e nemesi. Otto ha battuto la sua prima bambola demoniaca, Fiona ha festeggiato il Non Compleanno col Distillatore delle Ere e io ho imparato che la fiducia, in quel castello, andava data solo a chi ti stava accanto. Per fortuna accanto avevo i Sette.",
    "kind": "storia"
  },
  {
    "title": "Capitolo 7 — Acido, occhio destro e nuovo Loki",
    "dateText": "Luglio 2026",
    "extra": "Capitolo 7 · Sotterranei e Cripta Solenne",
    "body": "Nei sotterranei la mia pazienza è saltata e ho tirato un pugno a Enel. Non ne sono fiero: un paladino di Devozione dovrebbe proteggere, non sfogarsi sui compagni. Poi l'acido ha rischiato di sciogliere la morningstar di Shurruth, Fiona ha congelato Enel invece del golem e io ho perso l'occhio destro.\n\nEsame della vista: occhio destro, manca occhio. Detto così fa ridere. Viverlo no. Otto intanto consegnava monete vinte imbrogliando, uccideva l'Abominio e Vaelin veniva distrutto. Loki è tornato senza ali, più demoniaco e più cattivo: io avevo perso ali e occhio, lui aveva perso qualcos'altro.\n\nContro Vorath, il Divoratore degli Echi, ho sfogato la rabbia e Thordak ha sacrificato l'elsa di Narfam. Siamo usciti vivi verso Veridiana. Io con una benda sul volto, Loki con le ombre addosso. Il Giuramento mi chiedeva di essere il suo opposto: onesto, senza sotterfugi. Ci provo. Anche quando fa male.",
    "kind": "storia"
  },
  {
    "title": "Capitolo 8 — Veridiana, Hiril e la spada di Zarak",
    "dateText": "Agosto 2026",
    "extra": "Capitolo 8 · Veridiana e Archivi Proibiti",
    "body": "A Veridiana, capitale della Foresta di Smeraldo, Hiril è diventata compagna della Compagnia. Non un'alleata di passaggio: una dei Sette. Cresciuta nel Bosco Frondoso, scelta da Argento il Dio Volpe, Marchio della Luna d'Argento sulla guancia, collana-amuleto di diaspro di Morgath e profezia su Vanthraxx che vuole divorare Argento.\n\nIo correvo tra i lampi blu in aiuto della gente e giocavo al gatto e al topo con le guardie per aver risparmiato una vita. Otto accarezzava un mastino in carcere. Zarak scopriva traffici loschi e cadeva: Loki lo vegliava ringraziandolo, promettendo di portare con sé ricordi, battute, equipaggiamento e oro. Poi «Tranquilla Hiril ti salvo io», la donna-ragno, il mostro di libri in biblioteca e Otto che colpiva Hiril con la pietra arcobaleno.\n\nNegli Archivi Proibiti Zarak ha scoperto di essere figlio di un semidio: Lolth contrasta Shar, che vuole il suo sangue per Vanthraxx. È uscito con una spada ancestrale. Io continuo a non fidarmi del suo sangue, ma comincio a giudicare le sue scelte. È già un passo.",
    "kind": "storia"
  },
  {
    "title": "Capitolo 9 — Foresta, deserto e il marchio",
    "dateText": "Settembre–ottobre 2026",
    "extra": "Capitolo 9 · Foresta di Smeraldo e Solis",
    "body": "Nella foresta corrotta Hiril ha ucciso la viverna psichica col randello incantato. Nella battaglia per la Foresta di Smeraldo la speranza ha vinto contro l'esercito di Vanthraxx, ma Loki era sparito e poi tornato ferito dopo aver salvato Relic.\n\nNel tesoro di un drago ferito ho donato il mantello a una creatura in caverna: da Caritas a Irathas è un attimo, dicevano. Otto guardava il suo «tesssoro», Hiril era la dose per il mal di testa di un drago viola, Loki riceveva il pugnale ancestrale e Otto la bacchetta ancestrale.\n\nNel Deserto di Solis ho ucciso uno scout goblin catturato e Maglubiyet mi ha marchiato: tatuaggio spettrale, maledizione, ginocchia che avrebbero pagato più tardi. All'oasi di Morrigan, con Loki e Zarak, abbiamo posto fine al regno psicologico della sacerdotessa necromante. Zarak ha baciato Hiril in cripta senza che fosse richiesto; Fiona è tornata col suo «chi coio coio» arcobaleno. La Compagnia è famiglia, ma le famiglie si feriscono anche da sole.",
    "kind": "storia"
  },
  {
    "title": "Capitolo 10 — Zahar, Kragthor e le ginocchia",
    "dateText": "Ottobre–novembre 2026",
    "extra": "Capitolo 10 · Zahar",
    "body": "A Zahar tra coprifuoco, fogne, codici e Signore dei Corvi, Fiona è sparita ed è tornata integra nel corpo ma devastata nella mente. Otto si è risvegliato diavolesco pronunciando il nome Bael e negli occhi di Fiona c'era terrore. Segreti così possono incrinare un party.\n\nIo intanto dovevo liberarmi del marchio di Maglubiyet. Nell'arena clandestina di Zahar ho affrontato prove e poi Kragthor, il goblin gigante, in duello d'onore. Ho vinto lealmente, il marchio è svanito, ma Kragthor mi ha quasi frantumato le ginocchia: velocità ridotta, scatto doloroso, salto e scalata difficili. La libertà, a Zahar, non è mai gratuita.\n\nContro il Gran Visir Malik il colpo finale è stato di Zarak. Zulma è diventata regina, Boreas la Lancia d'Alabastro è arrivato da Picco d'Inverno e Otto è finito appeso a un albero mentre Boreas si dimostrava compagno vero. Armata Brancaleone, sì. Ma ancora in piedi.",
    "kind": "storia"
  },
  {
    "title": "Capitolo 11 — Scavo, tradimento e Auromsol",
    "dateText": "Novembre–dicembre 2026",
    "extra": "Capitolo 11 · Scavo e Oros Vulk",
    "body": "All'accampamento dello scavo le forze di Vanthraxx ci aspettavano. Vrakov ci ha scoperti e Loki lo ha decapitato. Poi glifi, ponti su pece bollente, Specchi di luce lunare e una statua di divinità sconosciuta.\n\nRelic ci ha traditi, sequestrando Enel attraverso il portale di Tesla. Nella stanza congelata Auromsol ha inglobato Enel e Otto e spruzzato acido; Fiona ha estratto la Sfera della Luce Perenne. Zulma ci ha donato due mongolfiere e Boreas ci ha seguiti verso la Distesa di Glacis.\n\nSull'isola di Oros Vulk i raptor modificati ci hanno teso una trappola tra geyser velenosi. La statuetta di Fiona era inspiegabilmente agitata. Io ho incastonato l'ametista viola scuro nello scudo. Non so ancora cosa ci aspetta nella foresta primordiale, ma so perché resto: dovere verso chi non può difendersi, famiglia trovata nei Sette, vendetta contro Vanthraxx e i Recisori. Tre catene, tre ancore.",
    "kind": "storia"
  },
  {
    "title": "Capitolo 12 — Occhiosole di Lendys",
    "dateText": "Dicembre 2026",
    "extra": "Capitolo 12 · La notte in mongolfiera",
    "body": "In mongolfiera, di notte, una stella cadente ha puntato dritta verso di me e mi ha colpito nell'orbita vuota dell'occhio perduto. Quando ho riaperto gli occhi vedevo anche da lì: una gemma solare gialla, sfaccettata e viva, incassata dove c'era il vuoto.\n\nMi sono bendato per proteggere i compagni da un potere che non controllo. Nel buio del velo è apparso Lendys, Scaglia della Giustizia: non Io, a cui avevo rivolto le preghiere, ma il giudice che le aveva raccolte. Con il velo sull'occhio posso vedere giustizia e falsità celate e parlare con lui.\n\n«Accetto. Se questo è il prezzo per proteggere chi non può difendersi, lo prendo. Fa' che il mio sguardo veda ciò che va protetto e ciò che va spezzato.»\n\nOra sono Irath, Occhiosole di Lendys. Ali perdute, occhio perduto, ginocchia frantumate, Compagnia accanto. La storia non è finita: questo diario va aggiornato dopo ogni sessione, capitolo dopo capitolo, finché Vanthraxx e i Recisori non saranno pesati sulla bilancia.",
    "kind": "storia"
  }
];
