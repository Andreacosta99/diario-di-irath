// Descrizioni degli oggetti dell'inventario, basate sul manuale condiviso da Andrea
// (SRD 5.2.1 italiano, CC-BY-4.0, capitolo Equipaggiamento; Manuale del Giocatore 2024
// come riferimento). Testi originali in italiano: cosa fa l'oggetto, come si usa,
// azione richiesta, numeri/effetti, peso e valore di listino quando il manuale li indica.
// La ricerca è per nome normalizzato, con alias per le varianti in scheda
// (es. «Pozione di Cura» = pozione di guarigione). Gli oggetti magici di campagna
// hanno le loro schede in contenuti.tsx (MAGIC_CATALOG).

export type ItemDescription = {
  title: string;
  type: string;
  desc: string;
  uso: string;
  facts: string;
};

const DESCRIPTIONS: Record<string, ItemDescription> = {
  "razioni giornaliere": {
    "title": "Razioni giornaliere",
    "type": "Consumabile · cibo da viaggio",
    "desc": "Cibo conservabile per una giornata di viaggio: carne secca, frutta secca, gallette e frutta a guscio. Una razione copre il fabbisogno alimentare di un giorno; restare senza cibo espone ai rischi del digiuno e della malnutrizione. Con 100 razioni Irath ha scorte per mesi, ma ogni razione pesa circa 1 kg: in totale sono circa 100 kg, da trasportare su cavalcatura o in accampamento, non sulle spalle.",
    "uso": "Si consuma durante la giornata o al riposo; nessuna azione richiesta in combattimento. Segna −1 alla quantità per ogni giorno di viaggio.",
    "facts": "Peso circa 1 kg l'una · valore di listino 5 ma (0,5 mo)"
  },
  "razioni": {
    "title": "Razioni giornaliere",
    "type": "Consumabile · cibo da viaggio",
    "desc": "Cibo conservabile per una giornata di viaggio: carne secca, frutta secca, gallette e frutta a guscio. Una razione copre il fabbisogno alimentare di un giorno; restare senza cibo espone ai rischi del digiuno e della malnutrizione. Con 100 razioni Irath ha scorte per mesi, ma ogni razione pesa circa 1 kg: in totale sono circa 100 kg, da trasportare su cavalcatura o in accampamento, non sulle spalle.",
    "uso": "Si consuma durante la giornata o al riposo; nessuna azione richiesta in combattimento. Segna −1 alla quantità per ogni giorno di viaggio.",
    "facts": "Peso circa 1 kg l'una · valore di listino 5 ma (0,5 mo)"
  },
  "tenda 2 persone": {
    "title": "Tenda (2 persone)",
    "type": "Accampamento · riparo",
    "desc": "Tenda da campo in cui possono dormire al massimo due creature di taglia Piccola o Media. Ripara da pioggia, vento e sguardi indiscreti durante i riposi lunghi all'aperto; non offre protezione reale da freddo estremo o attacchi, quindi va combinata con giaciglio e coperta e montata in un posto difendibile.",
    "uso": "Montaggio e smontaggio fuori combattimento, in pochi minuti; pioli e tiranti si fissano con il martello. Utile anche come riparo improvvisato per feriti o prigionieri.",
    "facts": "Peso 10 kg · valore di listino 2 mo"
  },
  "tenda": {
    "title": "Tenda (2 persone)",
    "type": "Accampamento · riparo",
    "desc": "Tenda da campo in cui possono dormire al massimo due creature di taglia Piccola o Media. Ripara da pioggia, vento e sguardi indiscreti durante i riposi lunghi all'aperto; non offre protezione reale da freddo estremo o attacchi, quindi va combinata con giaciglio e coperta e montata in un posto difendibile.",
    "uso": "Montaggio e smontaggio fuori combattimento, in pochi minuti; pioli e tiranti si fissano con il martello. Utile anche come riparo improvvisato per feriti o prigionieri.",
    "facts": "Peso 10 kg · valore di listino 2 mo"
  },
  "strumenti da fabbro": {
    "title": "Strumenti da fabbro",
    "type": "Strumenti da artigiano · caratteristica: Forza",
    "desc": "Set completo da forgia: martelli, pinze, scalpelli e attrezzi per lavorare il metallo. Con competenza negli strumenti si aggiunge il bonus di competenza alle prove che li usano (e vantaggio se si ha anche competenza nell'abilità della prova). Servono per creare e riparare armi da mischia, armature medie e pesanti, triboli, spuntoni di ferro, catene, piedi di porco, rampini, sfere metalliche e pentole di ferro: insieme al carbone e agli scarti metallici permettono a Irath di mantenere e riparare il proprio equipaggiamento.",
    "uso": "Azione di Utilizzo per forzare l'apertura di una porta o di un contenitore: prova di Forza con CD 20. Creazione e riparazioni richiedono tempo, una forgia o almeno un fuoco adeguato e materiali.",
    "facts": "Peso 4 kg · valore di listino 20 mo"
  },
  "paio di borse da sella": {
    "title": "Paio di borse da sella",
    "type": "Cavalcatura · trasporto",
    "desc": "Due borse appese ai fianchi della sella, una per lato, per trasportare provviste e attrezzi sulla cavalcatura senza caricarli sulle spalle. Sono il posto naturale per razioni, otre, acciarino e piccoli strumenti: il peso lo porta l'animale, che ha una capacità di trasporto molto superiore a quella di un personaggio. Vanno bilanciate tra i due lati e chiuse bene prima di galoppare o combattere in sella.",
    "uso": "Si fissano alla sella da galoppo; riporre o prendere un oggetto dalle borse in combattimento richiede in genere l'azione di Utilizzo, a discrezione del DM.",
    "facts": "Valore di listino 4 mo · peso non indicato nel manuale SRD"
  },
  "borse da sella": {
    "title": "Paio di borse da sella",
    "type": "Cavalcatura · trasporto",
    "desc": "Due borse appese ai fianchi della sella, una per lato, per trasportare provviste e attrezzi sulla cavalcatura senza caricarli sulle spalle. Sono il posto naturale per razioni, otre, acciarino e piccoli strumenti: il peso lo porta l'animale, che ha una capacità di trasporto molto superiore a quella di un personaggio. Vanno bilanciate tra i due lati e chiuse bene prima di galoppare o combattere in sella.",
    "uso": "Si fissano alla sella da galoppo; riporre o prendere un oggetto dalle borse in combattimento richiede in genere l'azione di Utilizzo, a discrezione del DM.",
    "facts": "Valore di listino 4 mo · peso non indicato nel manuale SRD"
  },
  "sella da galoppo": {
    "title": "Sella da galoppo",
    "type": "Cavalcatura · finimenti",
    "desc": "Sella leggera da viaggio e da corsa, completa di morso, briglia, redini e finimenti necessari per cavalcare. È pensata per la velocità e i lunghi spostamenti: a differenza della sella militare non conferisce vantaggio alle prove per non farsi disarcionare, e per creature acquatiche o volanti servirebbe una sella esotica. A essa si agganciano le borse da sella.",
    "uso": "Si monta sulla cavalcatura fuori combattimento; salire e scendere di sella costa metà del movimento, secondo le regole di combattimento in sella.",
    "facts": "Peso 12,5 kg · valore di listino 10 mo"
  },
  "sella": {
    "title": "Sella da galoppo",
    "type": "Cavalcatura · finimenti",
    "desc": "Sella leggera da viaggio e da corsa, completa di morso, briglia, redini e finimenti necessari per cavalcare. È pensata per la velocità e i lunghi spostamenti: a differenza della sella militare non conferisce vantaggio alle prove per non farsi disarcionare, e per creature acquatiche o volanti servirebbe una sella esotica. A essa si agganciano le borse da sella.",
    "uso": "Si monta sulla cavalcatura fuori combattimento; salire e scendere di sella costa metà del movimento, secondo le regole di combattimento in sella.",
    "facts": "Peso 12,5 kg · valore di listino 10 mo"
  },
  "giaciglio": {
    "title": "Giaciglio",
    "type": "Accampamento · riposo",
    "desc": "Sacco a pelo imbottito in cui può dormire una creatura di taglia Piccola o Media. Chi dorme nel giaciglio supera automaticamente i tiri salvezza contro il freddo estremo: nelle notti gelide della Distesa di Glacis è la differenza tra un riposo lungo tranquillo e una notte di sofferenza. Si arrotola e si lega allo zaino o alla sella.",
    "uso": "Si stende al momento del riposo, meglio dentro la tenda; nessuna azione in combattimento.",
    "facts": "Peso 3,5 kg · valore di listino 1 mo"
  },
  "coperta": {
    "title": "Coperta",
    "type": "Accampamento · riposo",
    "desc": "Coperta pesante da viaggio. Finché Irath vi è avvolto, ha vantaggio ai tiri salvezza contro il freddo estremo; combinata con il giaciglio (che quei tiri li fa superare automaticamente) rende le notti all'aperto molto più sicure. Torna utile anche per coprire un ferito, avvolgere oggetti fragili o improvvisare una barella con due pali.",
    "uso": "Si usa durante il riposo o per proteggere qualcuno dal freddo; nessuna azione richiesta.",
    "facts": "Peso 1,5 kg · valore di listino 5 ma"
  },
  "otre per l acqua": {
    "title": "Otre per l'acqua",
    "type": "Accampamento · contenitore",
    "desc": "Contenitore flessibile in pelle con capacità di 2 litri, abbastanza per la razione d'acqua giornaliera di una persona. Bere troppo poco espone al rischio di disidratazione, soprattutto nel deserto di Solis: l'otre va riempito a ogni fonte e tenuto nelle borse da sella o a portata di mano.",
    "uso": "Bere è gratuito fuori combattimento; in combattimento prendere e usare un oggetto del genere richiede in genere l'azione di Utilizzo.",
    "facts": "Peso 2,5 kg da pieno · valore di listino 2 ma"
  },
  "otre": {
    "title": "Otre per l'acqua",
    "type": "Accampamento · contenitore",
    "desc": "Contenitore flessibile in pelle con capacità di 2 litri, abbastanza per la razione d'acqua giornaliera di una persona. Bere troppo poco espone al rischio di disidratazione, soprattutto nel deserto di Solis: l'otre va riempito a ogni fonte e tenuto nelle borse da sella o a portata di mano.",
    "uso": "Bere è gratuito fuori combattimento; in combattimento prendere e usare un oggetto del genere richiede in genere l'azione di Utilizzo.",
    "facts": "Peso 2,5 kg da pieno · valore di listino 2 ma"
  },
  "acciarino e pietra focaia": {
    "title": "Acciarino e pietra focaia",
    "type": "Accampamento · fuoco",
    "desc": "Piccolo contenitore per accendere il fuoco: acciarino, pietra focaia e materiale combustibile, di solito stracci essiccati e bagnati d'olio. È lo strumento base per falò, torce e lampade a ogni accampamento, e per dare fuoco a materiale infiammabile quando serve un diversivo o un'arma improvvisata.",
    "uso": "Azione bonus per accendere una candela, una lampada, una lanterna, una torcia o altro materiale infiammabile; accendere un fuoco di altro tipo richiede 1 minuto.",
    "facts": "Peso 0,5 kg · valore di listino 5 ma"
  },
  "acciarino con pietra focaia": {
    "title": "Acciarino e pietra focaia",
    "type": "Accampamento · fuoco",
    "desc": "Piccolo contenitore per accendere il fuoco: acciarino, pietra focaia e materiale combustibile, di solito stracci essiccati e bagnati d'olio. È lo strumento base per falò, torce e lampade a ogni accampamento, e per dare fuoco a materiale infiammabile quando serve un diversivo o un'arma improvvisata.",
    "uso": "Azione bonus per accendere una candela, una lampada, una lanterna, una torcia o altro materiale infiammabile; accendere un fuoco di altro tipo richiede 1 minuto.",
    "facts": "Peso 0,5 kg · valore di listino 5 ma"
  },
  "acciarino": {
    "title": "Acciarino e pietra focaia",
    "type": "Accampamento · fuoco",
    "desc": "Piccolo contenitore per accendere il fuoco: acciarino, pietra focaia e materiale combustibile, di solito stracci essiccati e bagnati d'olio. È lo strumento base per falò, torce e lampade a ogni accampamento, e per dare fuoco a materiale infiammabile quando serve un diversivo o un'arma improvvisata.",
    "uso": "Azione bonus per accendere una candela, una lampada, una lanterna, una torcia o altro materiale infiammabile; accendere un fuoco di altro tipo richiede 1 minuto.",
    "facts": "Peso 0,5 kg · valore di listino 5 ma"
  },
  "rampino": {
    "title": "Rampino",
    "type": "Strumenti · scalata",
    "desc": "Gancio di ferro a più punte da lanciare verso una ringhiera, una sporgenza o un altro appiglio. Legato a una corda diventa una via di scalata per mura, scogliere e tetti; può anche agganciare oggetti lontani o trascinare qualcosa verso di sé.",
    "uso": "Azione di Utilizzo per lanciarlo verso un appiglio entro 15 metri: prova di Destrezza (Acrobazia) CD 13 perché faccia presa. Poi ci si arrampica lungo la corda legata al gancio.",
    "facts": "Peso 2 kg · valore di listino 2 mo"
  },
  "piede di porco": {
    "title": "Piede di porco",
    "type": "Strumenti · leva",
    "desc": "Barra di ferro con estremità a leva, pensata per forzare porte, casse, coperchi e grate. Usandolo, Irath ha vantaggio alle prove di Forza in cui è possibile applicare la sua leva: è lo strumento classico per aprire ciò che è chiuso, incastrato o inchiodato, anche se raramente in silenzio.",
    "uso": "Si impugna a due mani e si fa leva: vantaggio alla prova di Forza pertinente; in combattimento forzare qualcosa richiede in genere l'azione di Utilizzo.",
    "facts": "Peso 2,5 kg · valore di listino 2 mo"
  },
  "carbone e scarti metallici per la forgia": {
    "title": "Carbone e scarti metallici (per la forgia)",
    "type": "Strumenti · materiali da artigiano",
    "desc": "Combustibile e metallo di recupero per lavorare alla forgia con gli strumenti da fabbro: riparare lame e armature, raddrizzare punte, rifare chiodi, spuntoni e piccoli pezzi di ricambio. Non è un oggetto del manuale con regole proprie: è materiale di consumo, e quanto basta per un lavoro dipende dal DM e da ciò che Irath vuole creare o riparare.",
    "uso": "Si consuma durante lavori di forgia e riparazione con gli strumenti da fabbro, in tempi di riposo o in una fucina.",
    "facts": "Valore registrato in scheda: 5 mo · peso non indicato"
  },
  "carbone e scarti metallici": {
    "title": "Carbone e scarti metallici (per la forgia)",
    "type": "Strumenti · materiali da artigiano",
    "desc": "Combustibile e metallo di recupero per lavorare alla forgia con gli strumenti da fabbro: riparare lame e armature, raddrizzare punte, rifare chiodi, spuntoni e piccoli pezzi di ricambio. Non è un oggetto del manuale con regole proprie: è materiale di consumo, e quanto basta per un lavoro dipende dal DM e da ciò che Irath vuole creare o riparare.",
    "uso": "Si consuma durante lavori di forgia e riparazione con gli strumenti da fabbro, in tempi di riposo o in una fucina.",
    "facts": "Valore registrato in scheda: 5 mo · peso non indicato"
  },
  "carbone": {
    "title": "Carbone e scarti metallici (per la forgia)",
    "type": "Strumenti · materiali da artigiano",
    "desc": "Combustibile e metallo di recupero per lavorare alla forgia con gli strumenti da fabbro: riparare lame e armature, raddrizzare punte, rifare chiodi, spuntoni e piccoli pezzi di ricambio. Non è un oggetto del manuale con regole proprie: è materiale di consumo, e quanto basta per un lavoro dipende dal DM e da ciò che Irath vuole creare o riparare.",
    "uso": "Si consuma durante lavori di forgia e riparazione con gli strumenti da fabbro, in tempi di riposo o in una fucina.",
    "facts": "Valore registrato in scheda: 5 mo · peso non indicato"
  },
  "specchio d acciaio": {
    "title": "Specchio d'acciaio",
    "type": "Strumenti · esplorazione",
    "desc": "Specchio portatile in acciaio lucidato, infrangibile a differenza del vetro. Serve per la cura della persona, ma in avventura è soprattutto uno strumento di esplorazione: sbirciare dietro gli angoli e oltre le porte senza esporsi, controllare sopra la testa o dietro le spalle, e riflettere la luce del sole per inviare segnali a distanza.",
    "uso": "Si impugna in una mano; usarlo per osservare con cautela è parte dell'esplorazione, in combattimento può richiedere l'azione di Utilizzo a discrezione del DM.",
    "facts": "Peso 0,25 kg · valore di listino 5 mo"
  },
  "specchio": {
    "title": "Specchio d'acciaio",
    "type": "Strumenti · esplorazione",
    "desc": "Specchio portatile in acciaio lucidato, infrangibile a differenza del vetro. Serve per la cura della persona, ma in avventura è soprattutto uno strumento di esplorazione: sbirciare dietro gli angoli e oltre le porte senza esporsi, controllare sopra la testa o dietro le spalle, e riflettere la luce del sole per inviare segnali a distanza.",
    "uso": "Si impugna in una mano; usarlo per osservare con cautela è parte dell'esplorazione, in combattimento può richiedere l'azione di Utilizzo a discrezione del DM.",
    "facts": "Peso 0,25 kg · valore di listino 5 mo"
  },
  "spuntoni di ferro": {
    "title": "Spuntoni di ferro",
    "type": "Strumenti · fissaggio",
    "desc": "Chiodi di ferro robusti, venduti in gruppi di dieci. Conficcati con un martello nel legno, nel terreno o in materiali simili, servono per bloccare una porta (incuneandola o inchiodandola), fissare una corda o una catena per scalare o calarsi, ancorare la tenda o creare appigli improvvisati.",
    "uso": "Azione di Utilizzo per conficcare uno spuntone con un oggetto contundente come il martello. Irath ne ha 10: segna −1 a ogni spuntone lasciato sul posto.",
    "facts": "Peso 2,5 kg per il gruppo di dieci · valore di listino 1 mo per dieci (0,1 mo l'uno)"
  },
  "spuntoni": {
    "title": "Spuntoni di ferro",
    "type": "Strumenti · fissaggio",
    "desc": "Chiodi di ferro robusti, venduti in gruppi di dieci. Conficcati con un martello nel legno, nel terreno o in materiali simili, servono per bloccare una porta (incuneandola o inchiodandola), fissare una corda o una catena per scalare o calarsi, ancorare la tenda o creare appigli improvvisati.",
    "uso": "Azione di Utilizzo per conficcare uno spuntone con un oggetto contundente come il martello. Irath ne ha 10: segna −1 a ogni spuntone lasciato sul posto.",
    "facts": "Peso 2,5 kg per il gruppo di dieci · valore di listino 1 mo per dieci (0,1 mo l'uno)"
  },
  "martello": {
    "title": "Martello",
    "type": "Strumenti · attrezzo",
    "desc": "Martello da lavoro, compagno inseparabile di spuntoni e pioli da tenda: conficca chiodi e pioli, raddrizza metallo, rompe piccole pietre e aiuta in ogni lavoro da fabbro o da accampamento. Non è un'arma da guerra come il martello da guerra o quello leggero: usato in combattimento sarebbe un'arma improvvisata.",
    "uso": "Si usa insieme agli spuntoni di ferro (azione di Utilizzo per conficcarli) e per i lavori di forgia e accampamento.",
    "facts": "Valore registrato in scheda: 1 mo · ingombro ridotto"
  },
  "paio di manette di ferro": {
    "title": "Paio di manette di ferro",
    "type": "Strumenti · contenimento",
    "desc": "Manette di ferro con la loro chiave, per immobilizzare un prigioniero di taglia Piccola o Media. La creatura ammanettata ha svantaggio ai tiri per colpire; se le manette sono attaccate a una catena o a un gancio fissi in posizione, è anche trattenuta. Senza chiave, la serratura si può scassinare con gli arnesi da scasso (Destrezza, Rapidità di mano, CD 15).",
    "uso": "Azione di Utilizzo e prova di Destrezza (Rapidità di mano) CD 13 per bloccare una creatura non consenziente entro 1,5 metri che sia afferrata, incapacitata o trattenuta. Per liberarsi: Rapidità di mano CD 20 con un'azione, oppure rompere le manette con Forza (Atletica) CD 25.",
    "facts": "Peso 3 kg · valore di listino 2 mo"
  },
  "manette": {
    "title": "Paio di manette di ferro",
    "type": "Strumenti · contenimento",
    "desc": "Manette di ferro con la loro chiave, per immobilizzare un prigioniero di taglia Piccola o Media. La creatura ammanettata ha svantaggio ai tiri per colpire; se le manette sono attaccate a una catena o a un gancio fissi in posizione, è anche trattenuta. Senza chiave, la serratura si può scassinare con gli arnesi da scasso (Destrezza, Rapidità di mano, CD 15).",
    "uso": "Azione di Utilizzo e prova di Destrezza (Rapidità di mano) CD 13 per bloccare una creatura non consenziente entro 1,5 metri che sia afferrata, incapacitata o trattenuta. Per liberarsi: Rapidità di mano CD 20 con un'azione, oppure rompere le manette con Forza (Atletica) CD 25.",
    "facts": "Peso 3 kg · valore di listino 2 mo"
  },
  "ampolla di acqua santa": {
    "title": "Ampolla di acqua santa",
    "type": "Consumabile · arma contro immondi e non morti",
    "desc": "Ampolla di acqua benedetta, arma classica contro immondi e non morti: scagliata contro una di queste creature la brucia con danno radiante. È anche un componente materiale di incantesimi come Benedizione (acqua santa spruzzata), quindi può servire in entrambi i modi. L'ampolla si rompe all'impatto e si consuma.",
    "uso": "Quando Irath compie l'azione di Attacco, può sostituire uno dei suoi attacchi con il lancio dell'ampolla verso una creatura visibile entro 6 metri: tiro salvezza su Destrezza CD 8 + modificatore di Destrezza + bonus di competenza; se è un immondo o un non morto e fallisce, subisce 2d8 danni radiosi. Segna −1 alla quantità dopo l'uso.",
    "facts": "Peso 0,5 kg · valore di listino 25 mo"
  },
  "acqua santa": {
    "title": "Ampolla di acqua santa",
    "type": "Consumabile · arma contro immondi e non morti",
    "desc": "Ampolla di acqua benedetta, arma classica contro immondi e non morti: scagliata contro una di queste creature la brucia con danno radiante. È anche un componente materiale di incantesimi come Benedizione (acqua santa spruzzata), quindi può servire in entrambi i modi. L'ampolla si rompe all'impatto e si consuma.",
    "uso": "Quando Irath compie l'azione di Attacco, può sostituire uno dei suoi attacchi con il lancio dell'ampolla verso una creatura visibile entro 6 metri: tiro salvezza su Destrezza CD 8 + modificatore di Destrezza + bonus di competenza; se è un immondo o un non morto e fallisce, subisce 2d8 danni radiosi. Segna −1 alla quantità dopo l'uso.",
    "facts": "Peso 0,5 kg · valore di listino 25 mo"
  },
  "sacchetto di triboli sfere metalliche": {
    "title": "Sacchetto di triboli / sfere metalliche",
    "type": "Consumabile tattico · ostacolo",
    "desc": "Sacchetto con due classici ostacoli da spargere sul terreno. I triboli sono punte di ferro che feriscono chi li calpesta e ne fermano l'avanzata; le sfere metalliche rendono il pavimento scivoloso e fanno cadere proni chi vi entra. Entrambi coprono un'area e restano efficaci finché non vengono raccolti: ideali per proteggere una porta, una ritirata o il fianco del gruppo. Recuperarli richiede 10 minuti.",
    "uso": "Azione di Utilizzo per spargerli. Triboli: coprono 1,5 metri quadrati entro 1,5 metri; chi entra nell'area per la prima volta in un turno supera un tiro salvezza su Destrezza CD 15 o subisce 1 danno perforante e la sua velocità scende a 0 fino all'inizio del suo turno successivo. Sfere metalliche: coprono 3 metri quadrati entro 3 metri; tiro salvezza su Destrezza CD 10 o la creatura cade prona.",
    "facts": "Peso 1 kg · valore di listino 1 mo (ciascun tipo)"
  },
  "triboli": {
    "title": "Sacchetto di triboli / sfere metalliche",
    "type": "Consumabile tattico · ostacolo",
    "desc": "Sacchetto con due classici ostacoli da spargere sul terreno. I triboli sono punte di ferro che feriscono chi li calpesta e ne fermano l'avanzata; le sfere metalliche rendono il pavimento scivoloso e fanno cadere proni chi vi entra. Entrambi coprono un'area e restano efficaci finché non vengono raccolti: ideali per proteggere una porta, una ritirata o il fianco del gruppo. Recuperarli richiede 10 minuti.",
    "uso": "Azione di Utilizzo per spargerli. Triboli: coprono 1,5 metri quadrati entro 1,5 metri; chi entra nell'area per la prima volta in un turno supera un tiro salvezza su Destrezza CD 15 o subisce 1 danno perforante e la sua velocità scende a 0 fino all'inizio del suo turno successivo. Sfere metalliche: coprono 3 metri quadrati entro 3 metri; tiro salvezza su Destrezza CD 10 o la creatura cade prona.",
    "facts": "Peso 1 kg · valore di listino 1 mo (ciascun tipo)"
  },
  "sfere metalliche": {
    "title": "Sacchetto di triboli / sfere metalliche",
    "type": "Consumabile tattico · ostacolo",
    "desc": "Sacchetto con due classici ostacoli da spargere sul terreno. I triboli sono punte di ferro che feriscono chi li calpesta e ne fermano l'avanzata; le sfere metalliche rendono il pavimento scivoloso e fanno cadere proni chi vi entra. Entrambi coprono un'area e restano efficaci finché non vengono raccolti: ideali per proteggere una porta, una ritirata o il fianco del gruppo. Recuperarli richiede 10 minuti.",
    "uso": "Azione di Utilizzo per spargerli. Triboli: coprono 1,5 metri quadrati entro 1,5 metri; chi entra nell'area per la prima volta in un turno supera un tiro salvezza su Destrezza CD 15 o subisce 1 danno perforante e la sua velocità scende a 0 fino all'inizio del suo turno successivo. Sfere metalliche: coprono 3 metri quadrati entro 3 metri; tiro salvezza su Destrezza CD 10 o la creatura cade prona.",
    "facts": "Peso 1 kg · valore di listino 1 mo (ciascun tipo)"
  },
  "pozione di cura": {
    "title": "Pozione di Cura (guarigione)",
    "type": "Oggetto magico consumabile · guarigione",
    "desc": "Fiala di fluido magico rosso che ripristina i punti ferita di chi la beve. È la cura d'emergenza più rapida a disposizione di Irath: non richiede slot né concentrazione e può rimettere in piedi un alleato a 0 punti ferita. Irath ne ha 2: segna −1 alla quantità a ogni uso.",
    "uso": "Azione bonus per berla o somministrarla a un'altra creatura entro 1,5 metri: chi la beve recupera 2d4 + 2 punti ferita.",
    "facts": "Peso 0,25 kg · valore di listino 50 mo"
  },
  "pozione di guarigione": {
    "title": "Pozione di Cura (guarigione)",
    "type": "Oggetto magico consumabile · guarigione",
    "desc": "Fiala di fluido magico rosso che ripristina i punti ferita di chi la beve. È la cura d'emergenza più rapida a disposizione di Irath: non richiede slot né concentrazione e può rimettere in piedi un alleato a 0 punti ferita. Irath ne ha 2: segna −1 alla quantità a ogni uso.",
    "uso": "Azione bonus per berla o somministrarla a un'altra creatura entro 1,5 metri: chi la beve recupera 2d4 + 2 punti ferita.",
    "facts": "Peso 0,25 kg · valore di listino 50 mo"
  },
  "corda": {
    "title": "Corda",
    "type": "Strumenti · scalata e legatura",
    "desc": "Matassa di corda robusta, di solito circa 15 metri: serve per scalare e calarsi (anche con il rampino), legare prigionieri e carichi, trainare, ancorare e improvvisare ponti o imbracature. Una creatura non consenziente si può legare solo se è afferrata, incapacitata o trattenuta; se le vengono legate le gambe resta trattenuta finché non si libera.",
    "uso": "Azione di Utilizzo per stringere un nodo con prova di Destrezza (Rapidità di mano) CD 10. La corda si può spezzare con Forza (Atletica) CD 20; per liberarsi da una legatura serve Destrezza (Acrobazia) CD 15 con un'azione.",
    "facts": "Peso 2,5 kg · valore di listino 1 mo"
  },
  "abito da nobile dragoide e profumo": {
    "title": "Abito da Nobile Dragoide e Profumo",
    "type": "Background Nobile · abiti eleganti e profumo",
    "desc": "Abiti eleganti in stoffe pregiate con dettagli raffinati, degni del rango di Irath: alcuni eventi e luoghi consentono l'accesso solo a chi li indossa, e a corte fanno la differenza tra essere trattato da nobile o da avventuriero di passaggio. Il profumo, in ampolla da 120 millilitri, completa la presenza: dopo averlo applicato, per 1 ora Irath ha vantaggio alle prove di Carisma (Persuasione) per influenzare un umanoide indifferente entro 1,5 metri.",
    "uso": "Si indossa per occasioni sociali e ufficiali; il profumo si applica prima dell'incontro e il suo effetto dura 1 ora.",
    "facts": "Abiti eleganti: peso 3 kg, valore 15 mo · profumo: valore 5 mo"
  },
  "abito da nobile": {
    "title": "Abito da Nobile Dragoide e Profumo",
    "type": "Background Nobile · abiti eleganti e profumo",
    "desc": "Abiti eleganti in stoffe pregiate con dettagli raffinati, degni del rango di Irath: alcuni eventi e luoghi consentono l'accesso solo a chi li indossa, e a corte fanno la differenza tra essere trattato da nobile o da avventuriero di passaggio. Il profumo, in ampolla da 120 millilitri, completa la presenza: dopo averlo applicato, per 1 ora Irath ha vantaggio alle prove di Carisma (Persuasione) per influenzare un umanoide indifferente entro 1,5 metri.",
    "uso": "Si indossa per occasioni sociali e ufficiali; il profumo si applica prima dell'incontro e il suo effetto dura 1 ora.",
    "facts": "Abiti eleganti: peso 3 kg, valore 15 mo · profumo: valore 5 mo"
  },
  "abiti eleganti": {
    "title": "Abito da Nobile Dragoide e Profumo",
    "type": "Background Nobile · abiti eleganti e profumo",
    "desc": "Abiti eleganti in stoffe pregiate con dettagli raffinati, degni del rango di Irath: alcuni eventi e luoghi consentono l'accesso solo a chi li indossa, e a corte fanno la differenza tra essere trattato da nobile o da avventuriero di passaggio. Il profumo, in ampolla da 120 millilitri, completa la presenza: dopo averlo applicato, per 1 ora Irath ha vantaggio alle prove di Carisma (Persuasione) per influenzare un umanoide indifferente entro 1,5 metri.",
    "uso": "Si indossa per occasioni sociali e ufficiali; il profumo si applica prima dell'incontro e il suo effetto dura 1 ora.",
    "facts": "Abiti eleganti: peso 3 kg, valore 15 mo · profumo: valore 5 mo"
  },
  "profumo": {
    "title": "Abito da Nobile Dragoide e Profumo",
    "type": "Background Nobile · abiti eleganti e profumo",
    "desc": "Abiti eleganti in stoffe pregiate con dettagli raffinati, degni del rango di Irath: alcuni eventi e luoghi consentono l'accesso solo a chi li indossa, e a corte fanno la differenza tra essere trattato da nobile o da avventuriero di passaggio. Il profumo, in ampolla da 120 millilitri, completa la presenza: dopo averlo applicato, per 1 ora Irath ha vantaggio alle prove di Carisma (Persuasione) per influenzare un umanoide indifferente entro 1,5 metri.",
    "uso": "Si indossa per occasioni sociali e ufficiali; il profumo si applica prima dell'incontro e il suo effetto dura 1 ora.",
    "facts": "Abiti eleganti: peso 3 kg, valore 15 mo · profumo: valore 5 mo"
  },
  "ampolla piena": {
    "title": "Ampolla piena",
    "type": "Contenitore · contenuto da verificare",
    "desc": "Ampolla con capacità di 0,5 litri, registrata in scheda come «piena» senza che sia specificato di cosa: il contenuto andrebbe confermato col DM e annotato nelle note dell'oggetto, perché cambia tutto l'uso (olio da bruciare, acqua santa, acido o altro hanno regole diverse). Il contenitore in sé serve per trasportare liquidi e, se scagliato, si rompe all'impatto liberando il contenuto.",
    "uso": "Dipende dal contenuto: annotalo nelle note. Come riferimento, olio, acido e acqua santa si lanciano sostituendo un attacco dell'azione di Attacco, contro un bersaglio entro 6 metri.",
    "facts": "Peso 0,5 kg · ampolla vuota: valore di listino 2 mr"
  },
  "ampolla": {
    "title": "Ampolla piena",
    "type": "Contenitore · contenuto da verificare",
    "desc": "Ampolla con capacità di 0,5 litri, registrata in scheda come «piena» senza che sia specificato di cosa: il contenuto andrebbe confermato col DM e annotato nelle note dell'oggetto, perché cambia tutto l'uso (olio da bruciare, acqua santa, acido o altro hanno regole diverse). Il contenitore in sé serve per trasportare liquidi e, se scagliato, si rompe all'impatto liberando il contenuto.",
    "uso": "Dipende dal contenuto: annotalo nelle note. Come riferimento, olio, acido e acqua santa si lanciano sostituendo un attacco dell'azione di Attacco, contro un bersaglio entro 6 metri.",
    "facts": "Peso 0,5 kg · ampolla vuota: valore di listino 2 mr"
  },
  "scudo": {
    "title": "Scudo",
    "type": "Armi e armature · difesa",
    "desc": "Scudo impugnato in una mano che aumenta la Classe Armatura di +2 finché è impugnato: è già compreso nella CA 19 di Irath («con scudo»). Il beneficio richiede competenza negli scudi, che il paladino possiede; si può impugnare un solo scudo alla volta e la mano che lo regge non può impugnare armi a due mani o svolgere liberamente le componenti somatiche, salvo focus o simboli sacri montati sullo scudo.",
    "uso": "Azione di Utilizzo per indossarlo o toglierlo. Con il maglio Spezzamontagne impugnato a due mani lo scudo va riposto: si perde il +2 alla CA ma si guadagna il +1 dell'arma a due mani.",
    "facts": "Peso 3 kg · valore di listino 10 mo · +2 alla CA"
  },
  "cotta di maglia": {
    "title": "Cotta di Maglia",
    "type": "Armatura pesante",
    "desc": "Armatura pesante di anelli metallici intrecciati: CA base 16, senza aggiungere il modificatore di Destrezza. Richiede Forza 13 (Irath, con Forza 22, la porta senza rallentamenti; sotto quel punteggio la velocità cala di 3 metri) e impone svantaggio alle prove di Destrezza (Furtività). Chi indossa un'armatura pesante senza competenza ha svantaggio alle prove di Forza e Destrezza e non può lanciare incantesimi: il paladino è competente, quindi nessun problema. È l'armatura storica di Irath, ora affiancata dall'armatura a piastre.",
    "uso": "10 minuti per indossarla, 5 minuti per toglierla. Con scudo e stile Difesa: 16 + 2 + 1 = CA 19, la CA attuale in scheda.",
    "facts": "Peso 27,5 kg · valore di listino 75 mo · CA base 16 · Forza 13 · svantaggio a Furtività"
  },
  "gallette di lichene secco": {
    "title": "Gallette di lichene secco",
    "type": "Consumabile · cibo di campagna",
    "desc": "Gallette di lichene essiccato, cibo da viaggio della campagna: dure, leggere e a lunga conservazione, come le gallette comprese nelle razioni giornaliere del manuale. Non hanno regole speciali nel manuale: valgono come provvista commestibile, utile come spuntino, esca o scorta d'emergenza quando le razioni vere scarseggiano. Irath ne ha 20.",
    "uso": "Si mangiano fuori combattimento; segna −1 alla quantità a ogni gallette consumata. Se sostituiscano una razione intera lo decide il DM.",
    "facts": "Peso e valore non indicati nel manuale · oggetto di campagna"
  },
  "gallette": {
    "title": "Gallette di lichene secco",
    "type": "Consumabile · cibo di campagna",
    "desc": "Gallette di lichene essiccato, cibo da viaggio della campagna: dure, leggere e a lunga conservazione, come le gallette comprese nelle razioni giornaliere del manuale. Non hanno regole speciali nel manuale: valgono come provvista commestibile, utile come spuntino, esca o scorta d'emergenza quando le razioni vere scarseggiano. Irath ne ha 20.",
    "uso": "Si mangiano fuori combattimento; segna −1 alla quantità a ogni gallette consumata. Se sostituiscano una razione intera lo decide il DM.",
    "facts": "Peso e valore non indicati nel manuale · oggetto di campagna"
  },
  "armatura a piastre": {
    "title": "Armatura a piastre",
    "type": "Armatura pesante",
    "desc": "La migliore armatura non magica del manuale: piastre d'acciaio sagomate e incernierate che coprono tutto il corpo. CA base 18, senza modificatore di Destrezza; richiede Forza 15 (Irath la supera ampiamente; sotto quel punteggio la velocità cala di 3 metri) e impone svantaggio alle prove di Destrezza (Furtività). Chi la indossa senza competenza in armature pesanti ha svantaggio alle prove di Forza e Destrezza e non può lanciare incantesimi: il paladino è competente.",
    "uso": "10 minuti per indossarla, 5 minuti per toglierla: non è un cambio da fare in combattimento. Calcolo potenziale per Irath: 18 (piastre) + 2 (scudo) + 1 (stile Difesa) + 1 (Pettorale di Corteccia Antica) = CA 22. Segnare «Indossata» in inventario non cambia automaticamente la CA in scheda.",
    "facts": "Peso 32,5 kg · valore di listino 1.500 mo · CA base 18 · Forza 15 · svantaggio a Furtività"
  }
};

export function normalizeItemName(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Descrizione dal manuale per un oggetto dell'inventario, cercata per nome (con alias). */
export function itemDescription(name: string): ItemDescription | null {
  const key = normalizeItemName(name);
  if (DESCRIPTIONS[key]) return DESCRIPTIONS[key];
  // Varianti con suffissi in scheda (es. «Medaglione … (Cuore di cenere)» non serve qui,
  // ma «Tenda (2 persone)» o nomi allungati devono comunque trovare la scheda).
  for (const [alias, description] of Object.entries(DESCRIPTIONS)) {
    if (key.startsWith(alias) || alias.startsWith(key)) return description;
  }
  return null;
}
