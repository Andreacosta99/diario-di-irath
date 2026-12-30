// Integrazione approvata da Andrea il 2026-12-30 dai libri del Master
// («Il peso delle ali recise» e Libro Primo «I Signori degli Otto Destini»),
// dopo lettura delle differenze. SOLO: passato giovanile di Irath, dettagli
// narrativi nuovi nei capitoli esistenti e dossier compagni nelle schede
// party. Esclusioni tassative di Andrea: niente Debiti, domande irrisolte,
// Xylo/Fiona, pettorale di Veridiana, ampolla, pozione, ascia bipenne,
// cotta di maglia; bracciali restano Guerriero di Duna; niente sezione
// Oggetti e segni/Appunti/Fili aperti; famiglio Leone non in scheda; occhio
// resta prova di coraggio in cambio dell'alabarda; marchio svanito e
// ginocchia restano; numeri del Sigillo invariati. Podcast non toccato:
// lo rigenera il parent solo dal diario di Irath, come prima.
export type IntegrazioneLibri = { title: string; append: string };

export const STORIA_INTEGRAZIONI_LIBRI: IntegrazioneLibri[] = [
  {
    "title": "Capitolo 1 — Il giorno della cenere fredda e il castello che brucia",
    "append": "Prima del castello bruciato, però, c'era già stato il giorno della cenere fredda. Ero giovane, non ancora paladino, quando un luogo della comunità prese fuoco e la gente restò intrappolata tra fumo e travi cadute. Mi gettai dentro e reggendo l'urto con il corpo lasciai passare gli altri. Li salvai, ma quella notte capii una cosa che il giuramento avrebbe poi reso legge: salvare qualcuno non restituisce la pace, la sposta. La sposta su chi resta, su chi deve ricominciare, su chi ha visto la morte da vicino e deve imparare a dormire di nuovo.\n\nPoi ci fu la promessa sussurrata tra i vicoli. Un amico di giovinezza mi confidò un segreto pericoloso, una colpa che poteva rovinarlo. Non lo coprii e non lo denunciai: lo affrontai, gli strappai una confessione e pretesi che fosse lui stesso a ripagare. La misericordia, imparai, non è cancellare la colpa degli altri. È restare accanto a chi deve rimediare, anche quando sarebbe più facile voltarsi dall'altra parte.\n\nAl banchetto delle maschere sottili vidi l'altra faccia della nobiltà: notabili cortesi, sorrisi perfetti, parole gentili come lame pulite, e sotto quella cortesia una freddezza precisa verso i draconidi neri. Da allora diffido delle cortesie che umiliano, di chi ti fa posto a tavola solo per ricordarti che non è la tua tavola.\n\nL'ultima notte prima del bivio scelsi di lasciare la vita ordinaria e la casa. Presi la chiave, pochi oggetti, il profumo e abiti dignitosi: non per vanità, ma perché un drago che parte deve portare con sé la prova di chi era, anche quando non sa ancora chi diventerà.\n\nE porto anche la brace della Cenere Viva. Quando la tensione sale, quella brace si riaccende e tradisce la mia presenza: chi mi cerca sente che sono vicino prima di vedermi. È un titolo e un avvertimento insieme. Un drago che non può nascondersi deve imparare a stare alla luce senza abbassare lo sguardo."
  },
  {
    "title": "Capitolo 3 — Runara, la Fonte e l'artiglio di Shurruth",
    "append": "L'orsogufo, quel giorno, non morì: si ritirò ferito, e l'artiglio di Shurruth restò tra radici e pietre, come se la foresta stessa non volesse toccarlo. Avvertii i compagni di non prenderlo a mani nude. Shurruth non era un semplice drago antico: era un drago elementale soggiogato da Vanthraxx, e la sua zanna cercava ancora un cuore o un vuoto in cui piantarsi."
  },
  {
    "title": "Capitolo 4 — La lettera di Loki, il gufo-orso e la cascata",
    "append": "Ripensando a quei giorni capisco anche un'altra cosa: l'attacco a Loki non fu casuale. Era preciso, mirato, come se qualcuno sapesse esattamente chi colpire e quando. Loki sparisce per proteggere gli altri, ma quella volta era lui il bersaglio disegnato sulla mappa di qualcun altro."
  },
  {
    "title": "Capitolo 5 — Le Grotte di Micosina e salvare Loki",
    "append": "Nelle Grotte di Micosina i cristalli neri non riflettevano la luce: la bevevano. Ogni torcia sembrava più debole, ogni incantesimo luminoso più corto, come se la caverna avesse fame di chiarore. È un dettaglio che ricordo bene, perché un paladino senza luce deve affidarsi alla voce dei compagni."
  },
  {
    "title": "Capitolo 7 — Soffio del Vento: rituale, mimic e fantasmi",
    "append": "La moneta tornò a pesare tra noi nella radura, lontano dalla nave. La guardai cadere nel fango e dissi a Zarak quello che pensavo davvero: «Quella non è una moneta, mezzelfo. È un trofeo». Lui non la raccolse subito. In quel silenzio capii la mia autocritica più dura: condannare Zarak per il sangue che porta mi renderebbe uguale ai Recisori, che uccidono i draconidi per ciò che sono e non per ciò che fanno. Il muro tra noi non è solo la moneta. È anche il suo silenzio, e forse la mia paura di tendergli la mano troppo presto.\n\nAll'osservatorio Zarak tirò fuori dalla borsa da erborista quella stessa moneta e ricordò il simbolo visto nella parte interna dell'elmo di suo padre. Mi chiese aiuto perché seguo la via del paladino come suo padre, e intanto modellava un lungo ramo per una punta di lancia trovata sul fondo marino. Un mezzelfo, un drago nero, una moneta nel fango e una lancia da ricostruire: la compagnia è anche questo, pezzi di passato che cercano una forma nuova.\n\nDevo confessare anche la benedizione misurata male. Una volta credetti una benedizione più ampia e più duratura di quanto fosse davvero, e i compagni si mossero fidandosi della mia parola. Nessuno morì per questo, ma la lezione restò: serve precisione anche nella preghiera. Chi promette protezione deve sapere esattamente quanto può proteggere."
  },
  {
    "title": "Capitolo 8 — Vanthraxx, Valerius e la perdita delle ali",
    "append": "Quando mi svegliai senza ali, la prima sensazione fu una leggerezza sbagliata. Il corpo cercava ancora il cielo: un arto fantasma di cielo, muscoli che si tendevano per aprire ali che non c'erano più. Da allora ho cercato armi lunghe e scudi, modi per allungare il braccio e coprire gli altri da terra. Avevo chiesto un'alabarda per proteggere da più lontano, sapendo che sarebbe arrivata non senza prezzo: un uomo senza ali cerca sempre un modo per allungare il braccio. E quando riconobbi il Bastione, capii la frase che da allora mi guida: un drago che non può volare deve decidere dove piantare i piedi."
  },
  {
    "title": "Capitolo 9 — Vette di Aethelgard, alveare e Ape Regina",
    "append": "A Kaelen restano altri dettagli che non voglio perdere: le briciole, Zarak che fingeva di dormire, la nebbia bassa sull'accampamento. Dopo la visione del castello bruciato, intorno a me restò un cerchio di cenere nera perfetto, come se il fuoco del passato avesse disegnato un confine sul terreno. Fu Enel a mostrarmi il simbolo della Foresta di Smeraldo e a collegarlo a ciò che avevo visto. Il passato non mi inseguiva soltanto: mi lasciava segni da leggere."
  },
  {
    "title": "Capitolo 10 — Grotta psichica, Crogiolo dei Sette Fuochi e Skyfall",
    "append": "Nella grotta psichica i nostri sensi erano sparpagliati tra gli eroi: uno vedeva, uno udiva in ritardo, uno sentiva il tatto di cose lontane. Il Tessitore non ci attaccava solo con i fili, ma con percezioni e pensieri mescolati, costringendoci a fidarci delle voci degli altri più che dei nostri occhi.\n\nIn quei luoghi incontrammo anche i Fantasmi rossi di Thay, presenze che portavano con sé l'odore di una magia antica e crudele. Il Crogiolo dei Sette Fuochi non era un semplice manufatto perduto: era un pezzo di Thay che continuava a chiamare chi lo aveva creato."
  },
  {
    "title": "Capitolo 11 — Guglia del Tuono Eterno, biblioteche e Giullare",
    "append": "Vane, l'alchimista dei sotterranei, era un nano: mani esperte, occhi stanchi, e la calma di chi ha visto troppi esperimenti finire male per stupirsi ancora. Nei suoi laboratori la compagnia imparò che anche la conoscenza, senza misura, diventa una trappola con le provette."
  },
  {
    "title": "Capitolo 13 — Foresta corrotta, viverna e battaglia per la Foresta di Smeraldo",
    "append": "Il riposo nella casetta sull'albero, nella Foresta di Smeraldo, fu come avere ali prestate per una notte: stare in alto, guardare le foglie, dividere gallette di lichene secco e razioni come fossero un banchetto. Chi divide il poco che ha non è povero. È già ricco di compagni."
  },
  {
    "title": "Capitolo 14 — Deserto di Solis, Silt-Glow e maledizione di Maglubiyet",
    "append": "Devo scrivere anche la parte che mi condanna: il goblin che decapitai nel deserto era indifeso. Non stava combattendo, non poteva difendersi, e la distinzione tra nemico e prigioniero non mi assolve. Il marchio di Maglubiyet nacque da quella crudeltà, e anche se il marchio è svanito per sempre, la memoria di quel gesto resta mia. Un paladino non cancella le proprie colpe: le porta come pietre in tasca, per ricordarsi il peso di ogni lama."
  },
  {
    "title": "Capitolo 15 — Oasi di Morrigan, acqua necrotica e Terrore Spettrale Draconico",
    "append": "All'oasi Otto capì prima di tutti che quel luogo ci stava disponendo, come pedine su una scacchiera invisibile: ognuno al posto giusto per essere separato dagli altri e colpito nella paura più personale. Fu il suo «Basta» a incrinare il miraggio. Morrigan combatteva dividendo la compagnia con paure su misura; Otto rispose restando Otto, testardo e impossibile da disporre.\n\nE Zik-Zat non era un nome qualunque: era un membro della famiglia degli ZZ, e quel dettaglio dice molto di Zahar, dove anche i nomi portano clan, debiti e protezioni invisibili."
  },
  {
    "title": "Capitolo 17 — Tre attacchi, Malik, Zulma regina e Boreas",
    "append": "A Zahar non ci furono solo missioni e tradimenti: ci furono anche sicari assoldati dagli ex soldati di Malik, uomini che avevano perso un padrone e cercavano vendetta a pagamento. E il duello con Kragthor nell'arena va ricordato in fasi, come si ricorda una tempesta: l'affondo iniziale, la breccia aperta nella sua guardia, il fendente d'onore, e la presa terribile con cui Kragthor mi frantumò le rotule durante il duello. Il marchio di Maglubiyet svanì, le ginocchia restarono rotte. Proteggere prima di vendicare: questa è la frase che porto fuori da Zahar, insieme al dolore che torna con la pioggia e con le marce lunghe."
  },
  {
    "title": "Capitolo 18 — Scavo, Vrakov, Relic e Auromsol",
    "append": "La Sfera della Luce Perenne, quando Fiona la estrasse da Auromsol, si autoproteggeva al contatto con l'aria glaciale: il ghiaccio si richiuse intorno a lei come una mano che non vuole lasciare andare ciò che custodisce. Non era solo un artefatto da recuperare. Era una luce che aveva imparato a difendersi dal freddo e dagli uomini."
  }
];

export const PARTY_DOSSIER_LIBRI: IntegrazioneLibri[] = [
  {
    "title": "Zarak",
    "append": "Dossier dal Libro Primo (30 dicembre 2026)\nMezzelfo drow. Sua madre fuggì già incinta; il vero padre è Garagos, dio dato per morto dopo lo scontro con Tempus, mentre l'uomo creduto padre, generale dei Recisi, era solo il salvatore della madre. Zarak ha ucciso l'assassina del padrastro e della madre. Shar vuole sacrificarlo a Vanthraxx, Lolth lo protegge per un fine ignoto; è stato contattato e si è alleato con Vhaeraun, con nuovi poteri e un retaggio maledetto. La spada ancestrale è «figlia del sangue della grande sacerdotessa che aveva ucciso sua madre». Suo padre era un paladino; Zarak porta borsa da erborista e strumenti da intagliatore. Resta il legame con i Recisori Ammazza Draghi e la moneta con la testa recisa: per Irath il giudizio su Zarak deve pesare le sue scelte, non solo il suo sangue."
  },
  {
    "title": "Otto",
    "append": "Dossier dal Libro Primo (30 dicembre 2026)\nHalfling contadino. La sua pietra senziente è un sigillo arcano di contenimento: dentro c'è Bael, duca di Minauros, terzo strato dei Nove Inferi, vassallo di Mammon. La Scheggia del Vuoto è collegata alla pietra e al sigillo. All'oasi Otto ha percepito che il luogo stava disponendo i compagni e il suo «Basta» ha incrinato il miraggio di Morrigan."
  },
  {
    "title": "Enel",
    "append": "Dossier dal Libro Primo (30 dicembre 2026)\nPartito da una fattoria, fratello di Raiden. Ranger e guerriero errante permeato di magia primordiale, marchiato da Talona che lo vuole morto. La sua famiglia si è rivelata una messinscena; un fratellastro o amico creduto morto è nelle mani dello schiavista Calimshan, verso le Piane di Vulcania. Enel ha chiesto a Eldath di intercedere con Selûne. Resta anche la versione già nota nel Diario del fratello morto con messaggio criptico: le due versioni vanno chiarite in sessione."
  },
  {
    "title": "Fiona",
    "append": "Dossier dal Libro Primo (30 dicembre 2026)\nMaga della Compagnia. La sua statuetta orribile causava incubi a chi le stava vicino e ora impaurisce lei più di prima; il suo cambiamento è legato a quanto accaduto a Zahar, tra sparizione, Tempio Dimenticato e ritorno con la mente devastata. A Oros Vulk la statuetta era inspiegabilmente agitata."
  },
  {
    "title": "Loki",
    "append": "Dossier dal Libro Primo (30 dicembre 2026)\nLadro aasimar diventato inconsciamente stregone tiefling. Ha cercato il Supremo Ao e Cyric è interceduto per Ao mostrandogli verità e visioni macabre. Il suo sangue draconico si è risvegliato bevendo un distillato purificato del proprio sangue, creato con il sacrificio del Distillatore delle Ere di Fiona. Resta il dubbio se sia il distruttore di draghi e boia di bambini elfi delle visioni o il Loki che si rifiuta di inginocchiarsi agli dèi. Porta un pugnale dai poteri inimmaginabili ottenuto nel tunnel antico sotterraneo. Come Irath, ha perduto le ali."
  },
  {
    "title": "Hiril",
    "append": "Dossier dal Libro Primo (30 dicembre 2026)\nAlta elfa druida, tatuaggio a luna crescente color argento sul viso. È partita per salvare il dio volpe della sua tribù nell'enclave di smeraldo e nasconde qualcosa di strano. Nel Diario resta Guardiano della Volpe Argentata contro Vanthraxx, compagna stabile della compagnia fino a Glacis."
  },
  {
    "title": "Boreas, la Lancia d'Alabastro",
    "append": "Dossier dal Libro Primo (30 dicembre 2026)\nDraconide bianco alto due metri, emissario e lasciapassare in persona della regina Zulma verso lo scavo. Ha chiesto di seguire il gruppo per terminare la missione con l'apertura del blocco di ghiaccio della Sfera della Luce Perenne. Generale della Confederazione dei regni del Nord, da Picco d'Inverno."
  },
  {
    "title": "Thordak",
    "append": "Dossier dal Libro Primo (30 dicembre 2026)\nChierico nano, ferite metalliche come segno distintivo. Il Libro Primo lo dà con destino ignoto dopo la scorta a Veridiana, ma nel Diario resta compagno della Compagnia dei Sette: la sua assenza nella Parte Quarta del Libro va chiarita in sessione, senza cancellare ciò che la compagnia ha vissuto con lui."
  }
];
