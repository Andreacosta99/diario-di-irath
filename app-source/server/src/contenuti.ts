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
  kind: "session" | "lore" | "party";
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

export const PARTY_ENTRIES: ImportEntry[] = [
  party(
    "Irath, Occhiosole di Lendys",
    "Compagnia dei Sette · Paladino draconide",
    "Paladino draconide, Giuramento di Devozione. Ha perso le ali nel collasso del portale di Valerius (Drago senza Ali) e porta la gemma solare nell'orbita: Occhiosole di Lendys. Ha aperto con la chiave del suo castello in fiamme lo scrigno di famiglia con l'amuleto della sacra stirpe dei Draghi Spinati.",
  ),
  party(
    "Thordak",
    "Compagnia dei Sette",
    "La sua famiglia nascondeva da generazioni l'omicidio dell'Alto Elfo Narfam; ha sacrificato l'elsa di Narfam per ridurre Vorath in polvere. Runara doveva curarlo. Dopo il portale di Valerius si è coperto con un sacco di iuta.",
  ),
  party(
    "Loki",
    "Compagnia dei Sette",
    "Un tempo aasimar, ora demoniaco nello spirito e nella forma; chi è davvero e perché è così temuto resta una domanda aperta. Ha fatto esplodere il Mastro Bibliotecario con la ferocia necrotica e decapitato Vrakov. Il suo fidato Relic si è rivelato un sicario.",
  ),
  party(
    "Enel",
    "Compagnia dei Sette",
    "Ha trovato la via di fuga dal Soffio del Vento, stritolato Arthas con le radici e ucciso un capitano corrotto a Veridiana diventando un eroe popolare. Suo fratello è morto lasciandogli un messaggio criptico. Sequestrato da Relic attraverso il portale di Tesla.",
  ),
  party(
    "Fiona",
    "Compagnia dei Sette",
    "Attirata da un relitto con scrigno oscuro; ha recuperato un pezzo del Crogiolo dei Sette Fuochi e rimontato l'Alambicco delle Ere con il Cuore di Aethelgard. Ha estratto la Sfera della Luce Perenne da Auromsol. La sua statuetta è inspiegabilmente agitata a Oros Vulk.",
  ),
  party(
    "Zarak",
    "Compagnia dei Sette",
    "Figlio di un semidio: Lolth contrasta Shar, che vorrebbe il suo sangue per Vanthraxx. Il suo sifone dell'anima ha assorbito l'anima di Arthas fondendola con la Lancia dei Recisi; è uscito dalla Torre con una spada ancestrale. Ha dato il colpo finale a Malik.",
  ),
  party(
    "Otto",
    "Compagnia dei Sette · Warlock",
    "Warlock: ha distrutto Vaelin, potenziato la Scheggia del Vuoto e ottenuto i Guanti della Tarasca Astrale dal suo Patrono, un diavolo di Azmodan. Si è risvegliato pronunciando il nome Bael. La sua pietra nasconde un'entità oltre il pensabile.",
  ),
  party(
    "Hiril",
    "Alleata del gruppo · Druida",
    "Druida incontrata a Veridiana: ha aiutato il gruppo ad accedere al piano commerciale e borghese, tenuto per sé il Condotto dei Sospiri e ucciso la viverna psichica col randello incantato, ottenendo premio/maledizione.",
  ),
  party(
    "Boreas, la Lancia d'Alabastro",
    "Alleato del gruppo",
    "Maestoso draconide bianco corazzato, generale della Confederazione dei regni del Nord, da Picco d'Inverno. Presentato dalla Regina Zulma, ha chiesto di continuare a seguire il gruppo in nome del regno di Zahar.",
  ),
];

const lore = (title: string, extra: string, body: string): ImportEntry => ({
  kind: "lore",
  title,
  dateText: "",
  body,
  extra,
});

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
];
