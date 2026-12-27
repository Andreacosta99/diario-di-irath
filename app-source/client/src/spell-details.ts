// Schede dettagliate degli incantesimi da paladino, scritte in parole originali
// sulla base delle regole 2024: meccaniche, numeri e potenziamenti completi,
// senza copiare le descrizioni del manuale.

export type SpellDetail = {
  castingTime: string;
  range: string;
  components: string;
  duration: string;
  save: string; // tiro salvezza o attacco richiesto, "—" se nessuno
  effect: string;
  upcast: string;
};

const NONE = "Nessun potenziamento con slot di livello superiore: l'effetto resta lo stesso.";

export const SPELL_DETAILS: Record<string, SpellDetail> = {
  // ---------- 1° livello ----------
  Benedizione: {
    castingTime: "Azione",
    range: "9 m",
    components: "V, S, M (acqua santa spruzzata)",
    duration: "Concentrazione, fino a 1 minuto",
    save: "—",
    effect:
      "Scegli fino a tre creature entro gittata. Finché dura l'incantesimo, ogni bersaglio aggiunge 1d4 al risultato dei suoi tiri per colpire e dei suoi tiri salvezza. Il dado si tira insieme al tiro e si somma: può trasformare un fallimento in successo. Se perdi la concentrazione, il beneficio finisce per tutti.",
    upcast: "Con uno slot di livello superiore puoi benedire una creatura in più per ogni livello dello slot oltre il 1°.",
  },
  Comando: {
    castingTime: "Azione",
    range: "18 m",
    components: "V",
    duration: "Istantanea",
    save: "Saggezza",
    effect:
      "Pronunci un ordine di una sola parola a una creatura entro gittata che può sentirti. Se fallisce il tiro salvezza su Saggezza, nel suo turno successivo deve eseguire l'ordine. Gli ordini tipici: «Avvicinati» (si muove verso di te per la via più breve, fermandosi a 1,5 m), «Lascia» (lascia cadere ciò che impugna e termina il turno), «Fuggi» (spende il turno per allontanarsi da te con l'azione Scatto), «Prostrati» (cade prona e termina il turno), «Fermati» (non si muove e non compie azioni). L'incantesimo non ha effetto sui non morti, su chi non capisce la tua lingua, e un ordine direttamente dannoso per la creatura viene ignorato.",
    upcast: "Con uno slot di livello superiore puoi colpire una creatura in più per ogni livello oltre il 1°; tutti i bersagli devono trovarsi entro 9 m l'uno dall'altro.",
  },
  "Duello obbligato": {
    castingTime: "Azione bonus",
    range: "9 m",
    components: "V",
    duration: "Concentrazione, fino a 1 minuto",
    save: "Saggezza",
    effect:
      "Sfidi a duello una creatura entro gittata: se fallisce il tiro salvezza su Saggezza, per la durata ha svantaggio ai tiri per colpire contro chiunque non sia te e non può allontanarsi volontariamente da te oltre 9 m. L'incantesimo termina se attacchi un'altra creatura, lanci un incantesimo dannoso su un altro bersaglio, un tuo alleato infligge danni alla creatura sfidata o tu ti allontani oltre 9 m da lei.",
    upcast: NONE,
  },
  "Cura ferite": {
    castingTime: "Azione",
    range: "Tocco",
    components: "V, S",
    duration: "Istantanea",
    save: "—",
    effect:
      "Una creatura che tocchi recupera punti ferita pari a 2d8 + il tuo modificatore di Carisma. È la cura di emergenza classica: immediata e senza tiro salvezza, ma devi arrivare a toccare il bersaglio, quindi in mischia rischi di esporti. Riporta in piedi un alleato a 0 punti ferita.",
    upcast: "Con uno slot di livello superiore la guarigione aumenta di 2d8 per ogni livello dello slot oltre il 1° (4d8 con slot di 2°, 6d8 con slot di 3°, e così via, sempre più il modificatore di Carisma).",
  },
  "Individuazione del bene e del male": {
    castingTime: "Azione",
    range: "Sé",
    components: "V, S",
    duration: "Concentrazione, fino a 10 minuti",
    save: "—",
    effect:
      "Per la durata percepisci la presenza e la posizione di aberrazioni, celestiali, elementali, fate, immondi e non morti entro 9 m da te. Percepisci anche se un luogo o un oggetto entro 9 m è stato consacrato o profanato magicamente. L'incantesimo non penetra la maggior parte delle barriere: è bloccato da 30 cm di pietra, 2,5 cm di metallo comune, una lamina di piombo o 90 cm di legno o terra.",
    upcast: NONE,
  },
  "Individuazione del magico": {
    castingTime: "Azione (rituale possibile)",
    range: "Sé",
    components: "V, S",
    duration: "Concentrazione, fino a 10 minuti",
    save: "—",
    effect:
      "Per la durata percepisci la presenza di effetti magici entro 9 m da te. Con un'azione puoi concentrarti su una creatura o un oggetto visibile entro gittata e vederne la debole aura magica, scoprendo anche la scuola di magia dell'effetto, se ne ha una. Come le altre individuazioni, è bloccato da 30 cm di pietra, 2,5 cm di metallo, una lamina di piombo o 90 cm di legno o terra. Come rituale richiede 10 minuti in più ma non consuma lo slot.",
    upcast: NONE,
  },
  "Individuazione di veleni e malattie": {
    castingTime: "Azione (rituale possibile)",
    range: "Sé",
    components: "V, S, M (una foglia di tasso)",
    duration: "Concentrazione, fino a 10 minuti",
    save: "—",
    effect:
      "Per la durata percepisci la posizione di veleni, creature velenose e malattie entro 9 m da te, e ne identifichi il tipo. Utile prima di mangiare, bere o aprire contenitori sospetti. È bloccato da 30 cm di pietra, 2,5 cm di metallo, una lamina di piombo o 90 cm di legno o terra. Come rituale richiede 10 minuti in più ma non consuma lo slot.",
    upcast: NONE,
  },
  "Favore divino": {
    castingTime: "Azione bonus",
    range: "Sé",
    components: "V, S",
    duration: "Concentrazione, fino a 1 minuto",
    save: "—",
    effect:
      "La tua arma si carica di energia divina: finché mantieni la concentrazione, i tuoi attacchi con arma che colpiscono infliggono 1d4 danni radianti extra. Si applica a ogni colpo andato a segno, quindi con Attacco Extra rende il doppio. I danni radianti sono raramente resistiti e particolarmente efficaci contro non morti e immondi.",
    upcast: "Con uno slot di livello superiore i danni radianti extra aumentano di 1d4 per ogni due livelli dello slot oltre il 1°.",
  },
  "Punizione divina": {
    castingTime: "Azione bonus, subito dopo aver colpito con un attacco in mischia con arma o senz'armi",
    range: "Sé",
    components: "V",
    duration: "Istantanea",
    save: "— (colpisce automaticamente dopo il colpo)",
    effect:
      "Quando il tuo attacco in mischia va a segno, riversi energia radiante nel bersaglio: subisce 2d8 danni radianti extra. Se il bersaglio è un immondo o un non morto, i danni extra salgono a 3d8. Poiché la lanci dopo aver visto il tiro per colpire, è perfetta da spendere su un colpo critico, dove anche i dadi della punizione raddoppiano. Dal livello 2 è sempre preparata e puoi lanciarla una volta per riposo lungo senza consumare uno slot; in ogni turno puoi comunque consumare un solo slot per lanciare incantesimi.",
    upcast: "Con uno slot di livello superiore i danni radianti aumentano di 1d8 per ogni livello dello slot oltre il 1° (3d8 con slot di 2°, 4d8 con slot di 3°, ecc.), più 1d8 ulteriore contro immondi e non morti.",
  },
  Eroismo: {
    castingTime: "Azione",
    range: "Tocco",
    components: "V, S",
    duration: "Concentrazione, fino a 1 minuto",
    save: "—",
    effect:
      "Una creatura consenziente che tocchi è pervasa da coraggio: per la durata è immune alla condizione spaventato e all'inizio di ognuno dei suoi turni guadagna punti ferita temporanei pari al tuo modificatore di Carisma. I punti temporanei si rinnovano ogni turno (non si sommano tra loro: tieni il valore più alto), quindi assorbono danni turno dopo turno finché mantieni la concentrazione.",
    upcast: "Con uno slot di livello superiore puoi colpire una creatura in più per ogni livello dello slot oltre il 1°.",
  },
  "Protezione dal bene e dal male": {
    castingTime: "Azione",
    range: "Tocco",
    components: "V, S, M (acqua santa o polvere d'argento e ferro, consumata)",
    duration: "Concentrazione, fino a 10 minuti",
    save: "—",
    effect:
      "Una creatura consenziente che tocchi è protetta da aberrazioni, celestiali, elementali, fate, immondi e non morti: queste creature hanno svantaggio ai tiri per colpire contro di lei e non possono affascinarla, spaventarla o possederla. Se il bersaglio è già affascinato, spaventato o posseduto da una di queste creature, ha vantaggio a ogni nuovo tiro salvezza contro l'effetto. Incantesimo di giuramento: sempre preparato dal livello 3.",
    upcast: NONE,
  },
  "Purificazione di cibo e bevande": {
    castingTime: "Azione (rituale possibile)",
    range: "1,5 m",
    components: "V, S",
    duration: "Istantanea",
    save: "—",
    effect:
      "Tutto il cibo e le bevande non magici entro una sfera di 1,5 m di raggio centrata su un punto entro gittata vengono purificati: veleni e malattie presenti vengono rimossi e resi innocui. Non rende commestibile ciò che è naturalmente disgustoso o marcio, ma elimina le insidie aggiunte. Come rituale richiede 10 minuti in più ma non consuma lo slot.",
    upcast: NONE,
  },
  "Punizione rovente": {
    castingTime: "Azione bonus",
    range: "Sé",
    components: "V",
    duration: "Concentrazione, fino a 1 minuto",
    save: "Costituzione (per spegnere le fiamme)",
    effect:
      "Il prossimo attacco in mischia con arma che colpisce prima che l'incantesimo finisca infligge 1d6 danni da fuoco extra e dà fuoco al bersaglio. All'inizio di ognuno dei suoi turni, la creatura in fiamme tira un tiro salvezza su Costituzione: se fallisce subisce 1d6 danni da fuoco, se riesce l'incantesimo termina. La creatura in fiamme, o chi le sta accanto, può usare un'azione per spegnere le fiamme e porre fine all'effetto.",
    upcast: "Con uno slot di livello superiore i danni da fuoco, sia quelli iniziali sia quelli a inizio turno, aumentano di 1d6 per ogni livello dello slot oltre il 1°.",
  },
  "Scudo della fede": {
    castingTime: "Azione bonus",
    range: "18 m",
    components: "V, S, M (una piccola pergamena con un testo sacro)",
    duration: "Concentrazione, fino a 10 minuti",
    save: "—",
    effect:
      "Un campo scintillante avvolge una creatura a tua scelta entro gittata e le concede +2 alla Classe Armatura per la durata. Puoi lanciarlo su te stesso (con la tua CA salirebbe a 21) o proteggere un alleato esposto. Dura fino a 10 minuti, quindi copre un intero combattimento, ma richiede concentrazione: ogni danno che subisci può farlo cadere.",
    upcast: NONE,
  },
  "Punizione tonante": {
    castingTime: "Azione bonus",
    range: "Sé",
    components: "V",
    duration: "Concentrazione, fino a 1 minuto",
    save: "Forza (per non essere spinto e cadere)",
    effect:
      "Il prossimo attacco in mischia con arma che colpisce prima che l'incantesimo finisca tuona: infligge 2d6 danni da tuono extra e il bersaglio deve superare un tiro salvezza su Forza, altrimenti viene spinto di 3 m lontano da te e cade prono. Il tuono è udibile fino a 90 m, quindi non è un incantesimo discreto. Ottimo per allontanare un nemico da un alleato fragile o gettarlo giù da un dirupo.",
    upcast: "Con uno slot di livello superiore i danni da tuono aumentano di 1d6 per ogni livello dello slot oltre il 1°.",
  },
  "Punizione iraconda": {
    castingTime: "Azione bonus",
    range: "Sé",
    components: "V",
    duration: "Concentrazione, fino a 1 minuto",
    save: "Saggezza (per non essere spaventato)",
    effect:
      "Il prossimo attacco in mischia con arma che colpisce prima che l'incantesimo finisca infligge 1d6 danni psichici extra. Se il bersaglio fallisce il tiro salvezza su Saggezza, resta spaventato da te finché dura l'incantesimo: ha svantaggio a prove e attacchi finché ti vede e non può avvicinarsi volontariamente. La creatura spaventata può usare la sua azione per una prova di Saggezza contro la tua CD: se riesce, l'effetto termina.",
    upcast: "Con uno slot di livello superiore i danni psichici aumentano di 1d6 per ogni livello dello slot oltre il 1°.",
  },

  // ---------- 2° livello ----------
  Aiuto: {
    castingTime: "Azione",
    range: "9 m",
    components: "V, S, M (una striscia di stoffa bianca)",
    duration: "8 ore",
    save: "—",
    effect:
      "La tua preghiera rafforza fino a tre creature entro gittata: i loro punti ferita massimi e quelli attuali aumentano entrambi di 5 per la durata. Non è una cura temporanea: sono veri punti ferita in più, quindi l'alleato può anche essere guarito fino al nuovo massimo. Dura 8 ore senza concentrazione: ideale da lanciare a inizio giornata. Incantesimo di giuramento: sempre preparato dal livello 5.",
    upcast: "Con uno slot di livello superiore l'aumento dei punti ferita cresce di 5 per ogni livello dello slot oltre il 2° (10 con slot di 3°, 15 con slot di 4°, ecc.).",
  },
  "Trova cavalcatura": {
    castingTime: "Azione",
    range: "9 m",
    components: "V, S",
    duration: "Istantanea (la cavalcatura resta finché non scende a 0 PF o la congedi)",
    save: "—",
    effect:
      "Evochi uno spirito che assume la forma di una cavalcatura fedele e intelligente — per esempio un cavallo da guerra o un'altra creatura adatta a essere cavalcata — e che appare in uno spazio libero entro gittata. Scegli se lo spirito è celestiale, fata o immondo. La cavalcatura obbedisce ai tuoi comandi, potete comunicare telepaticamente entro 1,6 km, e combatte al tuo fianco con le sue statistiche (che migliorano con slot più potenti). Quando scende a 0 punti ferita scompare, senza morire davvero; puoi congedarla con un'azione e non puoi averne più di una alla volta. Dal livello 5 è sempre preparato e puoi lanciarlo una volta per riposo lungo senza consumare uno slot.",
    upcast: "Con uno slot di livello superiore la cavalcatura è più robusta e letale: le sue statistiche (punti ferita, attacchi e difese) crescono in base al livello dello slot usato.",
  },
  "Riposo inviolato": {
    castingTime: "Azione (rituale possibile)",
    range: "Tocco",
    components: "V, S, M (un pizzico di sale e una moneta di rame su ciascun occhio del cadavere, consumati)",
    duration: "10 giorni",
    save: "—",
    effect:
      "Tocchi un cadavere o altri resti mortali: per 10 giorni il corpo è protetto dalla decomposizione e non può diventare un non morto in alcun modo. Inoltre, i giorni trascorsi sotto questo incantesimo non contano nel limite di tempo degli incantesimi che riportano in vita, come Rianimare i morti: puoi conservare un compagno caduto finché non trovi chi può resuscitarlo. Come rituale richiede 10 minuti in più ma non consuma lo slot.",
    upcast: NONE,
  },
  "Ristorare inferiore": {
    castingTime: "Azione bonus",
    range: "Tocco",
    components: "V, S",
    duration: "Istantanea",
    save: "—",
    effect:
      "Tocchi una creatura e poni fine a una condizione che la affligge, a tua scelta tra accecato, assordato, paralizzato e avvelenato. È lo strumento giusto per liberare un alleato paralizzato da un ghoul o avvelenato, senza spendere la tua azione principale. Non ripristina punti ferita e rimuove una sola condizione per lancio.",
    upcast: NONE,
  },
  "Localizza oggetto": {
    castingTime: "Azione",
    range: "Sé",
    components: "V, S, M (un bastoncino biforcuto)",
    duration: "Concentrazione, fino a 10 minuti",
    save: "—",
    effect:
      "Descrivi o nomini un oggetto che ti è familiare: se si trova entro 300 m da te, percepisci la direzione in cui si trova; se l'oggetto è in movimento, percepisci la direzione del movimento. In alternativa puoi cercare il tipo di oggetto più vicino (per esempio una scala, un'arma o un gioiello) entro gittata. L'incantesimo non può localizzare un oggetto se tra te e lui c'è una lastra di piombo, anche sottile.",
    upcast: NONE,
  },
  "Arma magica": {
    castingTime: "Azione bonus",
    range: "Tocco",
    components: "V, S",
    duration: "Concentrazione, fino a 1 ora",
    save: "—",
    effect:
      "Tocchi un'arma non magica: diventa un'arma magica con bonus +1 ai tiri per colpire e ai danni per la durata. Essendo magica, supera le resistenze e immunità ai danni delle armi non magiche di molte creature. Non funziona su un'arma già magica.",
    upcast: "Con uno slot di 3° o 4° livello il bonus sale a +2; con uno slot di 5° livello resta +2 per te (il +3 richiede slot di 6°, fuori dalla portata del paladino).",
  },
  "Preghiera di guarigione": {
    castingTime: "10 minuti",
    range: "9 m",
    components: "V",
    duration: "Istantanea",
    save: "—",
    effect:
      "Dopo una lunga preghiera, fino a cinque creature consenzienti entro gittata recuperano punti ferita pari a 2d8 + il tuo modificatore di Carisma e ottengono anche i benefici di un riposo breve, senza doverlo completare. Una creatura non può beneficiare di nuovo di questo incantesimo finché non completa un riposo lungo. È guarigione di gruppo fuori dal combattimento, non una cura d'emergenza.",
    upcast: "Con uno slot di livello superiore la guarigione aumenta di 1d8 per ogni livello dello slot oltre il 2°.",
  },
  "Protezione dal veleno": {
    castingTime: "Azione",
    range: "Tocco",
    components: "V, S",
    duration: "Concentrazione, fino a 1 ora",
    save: "—",
    effect:
      "Tocchi una creatura: un veleno che la sta affliggendo viene neutralizzato. Per la durata, inoltre, il bersaglio ha vantaggio ai tiri salvezza per evitare o porre fine alla condizione avvelenato e ha resistenza ai danni da veleno (ne subisce la metà). Utile prima di affrontare creature velenose o trappole note.",
    upcast: NONE,
  },
  "Punizione luminosa": {
    castingTime: "Azione bonus",
    range: "Sé",
    components: "V",
    duration: "Concentrazione, fino a 1 minuto",
    save: "—",
    effect:
      "Il prossimo attacco in mischia con arma che colpisce prima che l'incantesimo finisca infligge 2d6 danni radianti extra e avvolge il bersaglio in luce scintillante: per la durata emette luce fioca in un raggio di 1,5 m, non può beneficiare dell'invisibilità e i tiri per colpire contro di lui hanno vantaggio. Perfetta contro nemici invisibili o difficili da colpire, perché aiuta tutto il party.",
    upcast: "Con uno slot di livello superiore i danni radianti aumentano di 1d6 per ogni livello dello slot oltre il 2°.",
  },
  "Vincolo protettivo": {
    castingTime: "Azione",
    range: "Tocco",
    components: "V, S, M (una coppia di anelli di platino del valore di almeno 50 mo ciascuno, indossati da te e dal bersaglio per la durata)",
    duration: "1 ora",
    save: "—",
    effect:
      "Ti leghi magicamente a una creatura consenziente che tocchi: finché siete entro 18 m l'uno dall'altro, il bersaglio ha +1 alla Classe Armatura, +1 ai tiri salvezza e resistenza a tutti i danni. Il prezzo: ogni volta che il bersaglio subisce danni, tu subisci gli stessi danni. L'incantesimo termina se la distanza supera 18 m, se scendi a 0 punti ferita o se lo lanci di nuovo. Non richiede concentrazione.",
    upcast: NONE,
  },
  "Zona di verità": {
    castingTime: "Azione",
    range: "18 m",
    components: "V, S",
    duration: "Concentrazione, fino a 10 minuti",
    save: "Carisma",
    effect:
      "Crei una sfera magica di 4,5 m di raggio centrata su un punto entro gittata. Una creatura che entra nella zona per la prima volta in un turno o vi inizia il turno deve superare un tiro salvezza su Carisma: se fallisce, finché resta nella zona non può mentire deliberatamente; tu sai se ogni creatura ha superato o fallito il tiro. Le creature colpite sono consapevoli dell'incantesimo e possono tacere o rispondere in modo evasivo, ma non dire il falso. Incantesimo di giuramento: sempre preparato dal livello 5.",
    upcast: NONE,
  },

  // ---------- 3° livello ----------
  "Aura di vitalità": {
    castingTime: "Azione",
    range: "Sé (aura di 9 m di raggio)",
    components: "V, S",
    duration: "Concentrazione, fino a 1 minuto",
    save: "—",
    effect:
      "Un'aura curativa emana da te in un raggio di 9 m e si muove con te. Finché dura, con un'azione bonus puoi far recuperare 2d6 punti ferita a una creatura nell'aura, incluso te stesso. In un minuto sono fino a dieci cure da 2d6 con un solo slot: è una delle guarigioni più efficienti del paladino, purché tu mantenga la concentrazione restando vicino agli alleati.",
    upcast: "Con uno slot di livello superiore la guarigione di ogni azione bonus aumenta di 1d6 per ogni livello dello slot oltre il 3°.",
  },
  "Punizione accecante": {
    castingTime: "Azione bonus",
    range: "Sé",
    components: "V",
    duration: "Concentrazione, fino a 1 minuto",
    save: "Costituzione (per non essere accecato)",
    effect:
      "Il prossimo attacco in mischia con arma che colpisce prima che l'incantesimo finisca esplode in luce: infligge 3d8 danni radianti extra e il bersaglio deve superare un tiro salvezza su Costituzione, altrimenti resta accecato finché dura l'incantesimo. Una creatura accecata fallisce automaticamente le prove basate sulla vista, ha svantaggio ai tiri per colpire e gli attacchi contro di lei hanno vantaggio. Alla fine di ognuno dei suoi turni ripete il tiro salvezza: se riesce, la cecità termina.",
    upcast: "Con uno slot di livello superiore i danni radianti aumentano di 1d8 per ogni livello dello slot oltre il 3°.",
  },
  "Creare cibo e acqua": {
    castingTime: "Azione",
    range: "9 m",
    components: "V, S",
    duration: "Istantanea",
    save: "—",
    effect:
      "Crei circa 45 kg di cibo e 115 litri d'acqua in contenitori o su una superficie libera entro gittata: abbastanza per nutrire quindici umanoidi o cinque cavalli per un giorno. Il cibo è semplice e insipido ma nutriente, e si guasta se non viene mangiato entro 24 ore; l'acqua è pulita e non si guasta.",
    upcast: NONE,
  },
  "Manto del crociato": {
    castingTime: "Azione",
    range: "Sé (aura di 9 m di raggio)",
    components: "V",
    duration: "Concentrazione, fino a 1 minuto",
    save: "—",
    effect:
      "Potere divino emana da te in un'aura di 9 m di raggio che si muove con te: finché dura, tu e ogni creatura amichevole nell'aura infliggete 1d4 danni radianti extra con gli attacchi con arma che colpiscono. Più alleati in mischia ci sono intorno a te, più questo incantesimo rende.",
    upcast: NONE,
  },
  "Luce diurna": {
    castingTime: "Azione",
    range: "18 m",
    components: "V, S",
    duration: "1 ora",
    save: "—",
    effect:
      "Una sfera di 18 m di raggio centrata su un punto entro gittata si riempie di luce intensa, con luce fioca per altri 18 m oltre. Se scegli come centro un oggetto che tieni o che non è indossato o trasportato da nessuno, la luce emana dall'oggetto e si muove con lui; coprirlo con qualcosa di opaco blocca la luce. Se la sfera si sovrappone a un'area di oscurità creata da un incantesimo di 3° livello o inferiore, quell'oscurità viene dissolta.",
    upcast: NONE,
  },
  "Dissolvi magie": {
    castingTime: "Azione",
    range: "36 m",
    components: "V, S",
    duration: "Istantanea",
    save: "— (prova di caratteristica per effetti più potenti)",
    effect:
      "Scegli una creatura, un oggetto o un effetto magico entro gittata: ogni incantesimo di 3° livello o inferiore su quel bersaglio termina. Per ogni incantesimo di livello superiore al 3°, fai una prova di Carisma con CD pari a 10 + il livello dell'incantesimo: se riesci, anche quell'incantesimo termina. È lo strumento per liberare un alleato da un controllo mentale o spegnere le difese magiche di un nemico.",
    upcast: "Con uno slot di livello superiore termini automaticamente anche gli incantesimi di livello pari o inferiore a quello dello slot usato, senza prova.",
  },
  "Arma elementale": {
    castingTime: "Azione",
    range: "Tocco",
    components: "V, S",
    duration: "Concentrazione, fino a 1 ora",
    save: "—",
    effect:
      "Tocchi un'arma non magica e la infondi di energia elementale: diventa un'arma magica con +1 ai tiri per colpire e ai danni e infligge 1d4 danni extra di un tipo che scegli tra acido, freddo, fuoco, fulmine e tuono. Essendo magica, supera resistenze e immunità ai danni non magici. Non funziona su un'arma già magica.",
    upcast: "Con uno slot di 5° livello il bonus sale a +2 e i danni elementali extra a 2d4 (con slot di 4° livello resta +1 e 1d4).",
  },
  "Cerchio magico": {
    castingTime: "1 minuto",
    range: "3 m",
    components: "V, S, M (acqua santa o polvere d'argento e ferro del valore di almeno 100 mo, consumata)",
    duration: "1 ora",
    save: "—",
    effect:
      "Tracci un cilindro magico di 3 m di raggio e 6 m di altezza centrato su un punto del pavimento entro gittata, scegliendo uno o più tipi tra aberrazioni, celestiali, elementali, fate, immondi e non morti. Le creature di quei tipi non possono entrare volontariamente nel cilindro, hanno svantaggio ai tiri per colpire contro chi vi si trova dentro e non possono affascinare, spaventare o possedere chi è all'interno. Puoi invece tracciarlo al contrario, per imprigionare una creatura di quei tipi all'interno con le stesse restrizioni rivolte verso l'esterno.",
    upcast: "Con uno slot di livello superiore la durata aumenta di 1 ora per ogni livello dello slot oltre il 3°.",
  },
  "Rimuovi maledizione": {
    castingTime: "Azione",
    range: "Tocco",
    components: "V, S",
    duration: "Istantanea",
    save: "—",
    effect:
      "Tocchi una creatura o un oggetto: tutte le maledizioni che lo affliggono terminano. Se l'oggetto è un oggetto magico maledetto, la sua maledizione resta, ma il legame (sintonia) del proprietario si spezza e l'oggetto può essere rimosso o gettato via.",
    upcast: NONE,
  },
  Rianimare: {
    castingTime: "Azione",
    range: "Tocco",
    components: "V, S, M (diamanti del valore di almeno 300 mo, consumati)",
    duration: "Istantanea",
    save: "—",
    effect:
      "Tocchi una creatura morta da non più di 1 minuto: ritorna in vita con 1 punto ferita. Non ripristina parti del corpo mancanti e non riporta in vita chi è morto di vecchiaia. Devi agire in fretta: passato il minuto serve un incantesimo più potente, come Rianimare i morti.",
    upcast: NONE,
  },
  "Faro di speranza": {
    castingTime: "Azione",
    range: "9 m",
    components: "V, S",
    duration: "Concentrazione, fino a 1 minuto",
    save: "—",
    effect:
      "Scegli quante creature vuoi entro gittata: per la durata hanno vantaggio ai tiri salvezza su Saggezza e ai tiri salvezza contro morte, e ogni guarigione che ricevono ripristina il massimo possibile di punti ferita (i dadi di cura contano sempre come il loro valore massimo). Si combina benissimo con Aura di vitalità e con le cure degli alleati. Incantesimo di giuramento: sempre preparato dal livello 9.",
    upcast: NONE,
  },

  // ---------- 4° livello ----------
  "Aura di vita": {
    castingTime: "Azione",
    range: "Sé (aura di 9 m di raggio)",
    components: "V",
    duration: "Concentrazione, fino a 10 minuti",
    save: "—",
    effect:
      "Un'aura protettiva emana da te in un raggio di 9 m e si muove con te. Finché dura, le creature non ostili nell'aura hanno resistenza ai danni necrotici e i loro punti ferita massimi non possono essere ridotti. Inoltre, una creatura non ostile a 0 punti ferita nell'aura recupera 1 punto ferita all'inizio del suo turno: in pratica gli alleati caduti vicino a te si rialzano da soli finché mantieni la concentrazione.",
    upcast: NONE,
  },
  "Aura di purezza": {
    castingTime: "Azione",
    range: "Sé (aura di 9 m di raggio)",
    components: "V",
    duration: "Concentrazione, fino a 10 minuti",
    save: "—",
    effect:
      "Un'aura purificante emana da te in un raggio di 9 m e si muove con te. Finché dura, le creature non ostili nell'aura non possono contrarre malattie, hanno resistenza ai danni da veleno e vantaggio ai tiri salvezza per evitare o porre fine alle condizioni accecato, affascinato, assordato, spaventato, paralizzato, avvelenato e stordito.",
    upcast: NONE,
  },
  Esilio: {
    castingTime: "Azione",
    range: "18 m",
    components: "V, S, M (un oggetto sgradito al bersaglio)",
    duration: "Concentrazione, fino a 1 minuto",
    save: "Carisma",
    effect:
      "Tenti di bandire una creatura entro gittata su un altro piano: se fallisce il tiro salvezza su Carisma, viene bandita. Se è originaria del piano in cui ti trovi, finisce in un semipiano innocuo dove è incapacitata; quando l'incantesimo finisce ricompare nello spazio che occupava (o nel più vicino libero). Se invece è originaria di un altro piano, viene rimandata a casa: se mantieni la concentrazione per l'intero minuto, non ritorna. Se perdi la concentrazione prima, ricompare subito.",
    upcast: "Con uno slot di livello superiore puoi colpire una creatura in più per ogni livello dello slot oltre il 4°.",
  },
  "Protezione dalla morte": {
    castingTime: "Azione",
    range: "Tocco",
    components: "V, S",
    duration: "8 ore",
    save: "—",
    effect:
      "Tocchi una creatura e la proteggi dalla morte: la prima volta che scenderebbe a 0 punti ferita, resta invece a 1 punto ferita e l'incantesimo termina. Se un effetto la ucciderebbe istantaneamente senza infliggere danni, quell'effetto viene negato e l'incantesimo termina. Dura 8 ore senza concentrazione: da lanciare su te stesso o su un alleato fragile a inizio giornata.",
    upcast: NONE,
  },
  "Localizza creatura": {
    castingTime: "Azione",
    range: "Sé",
    components: "V, S, M (un po' di pelo di segugio)",
    duration: "Concentrazione, fino a 1 ora",
    save: "—",
    effect:
      "Descrivi o nomini una creatura che ti è familiare: se si trova entro 300 m da te, percepisci la direzione in cui si trova; se è in movimento, percepisci la direzione del movimento. Puoi cercare anche una creatura di un tipo specifico (per esempio un umano o un unicorno) purché ne abbia vista una da vicino, entro l'ultimo anno: in quel caso percepisci la creatura di quel tipo più vicina. L'incantesimo non può localizzare una creatura se acqua corrente larga almeno 3 m separa te da lei.",
    upcast: NONE,
  },
  "Punizione stordente": {
    castingTime: "Azione bonus",
    range: "Sé",
    components: "V",
    duration: "Concentrazione, fino a 1 minuto",
    save: "Saggezza (per evitare l'effetto)",
    effect:
      "Il prossimo attacco in mischia con arma che colpisce prima che l'incantesimo finisca infligge 4d6 danni psichici extra e stordisce la mente del bersaglio: se fallisce il tiro salvezza su Saggezza, fino alla fine del suo turno successivo ha svantaggio ai tiri per colpire e alle prove di caratteristica e non può usare reazioni. Se supera il tiro, subisce solo i danni.",
    upcast: "Con uno slot di livello superiore i danni psichici aumentano di 1d6 per ogni livello dello slot oltre il 4°.",
  },
  "Libertà di movimento": {
    castingTime: "Azione",
    range: "Tocco",
    components: "V, S, M (una cinghia di cuoio legata al braccio o a un'altra appendice)",
    duration: "1 ora",
    save: "—",
    effect:
      "Tocchi una creatura consenziente: per la durata il suo movimento non è impedito dal terreno difficile e incantesimi ed effetti magici non possono ridurre la sua velocità né paralizzarla o trattenerla. Può spendere 1,5 m di movimento per sfuggire automaticamente a restrizioni non magiche, come manette o la presa di una creatura. Sott'acqua si muove e attacca senza le consuete penalità. Incantesimo di giuramento: sempre preparato dal livello 13.",
    upcast: NONE,
  },
  "Guardiano della fede": {
    castingTime: "Azione",
    range: "9 m",
    components: "V",
    duration: "8 ore",
    save: "Destrezza (per dimezzare i danni)",
    effect:
      "Un grande guardiano spettrale appare in uno spazio libero a tua scelta entro gittata e vi resta per la durata, senza bisogno di concentrazione. Ogni creatura ostile che si muove per la prima volta in un turno entro 3 m dal guardiano, o vi termina il turno, deve superare un tiro salvezza su Destrezza: se fallisce subisce 20 danni radianti, se riesce la metà. Dopo aver inflitto complessivamente 60 danni, il guardiano scompare. Ottimo per presidiare una porta o un corridoio. Incantesimo di giuramento: sempre preparato dal livello 13.",
    upcast: NONE,
  },

  // ---------- 5° livello ----------
  "Punizione esiliante": {
    castingTime: "Azione bonus",
    range: "Sé",
    components: "V",
    duration: "Concentrazione, fino a 1 minuto",
    save: "— (esilio automatico sotto i 50 PF)",
    effect:
      "Il prossimo attacco in mischia con arma che colpisce prima che l'incantesimo finisca infligge 5d10 danni da forza extra. Se il bersaglio ha 50 punti ferita o meno dopo il colpo, viene bandito su un semipiano innocuo finché dura l'incantesimo, senza tiro salvezza; quando l'incantesimo termina ricompare nello spazio che occupava o nel più vicino libero. In pratica rimuove dal combattimento un nemico già ferito.",
    upcast: "Con uno slot di livello superiore i danni da forza aumentano di 1d10 per ogni livello dello slot oltre il 5° (il paladino arriva al massimo agli slot di 5°, quindi per te resta 5d10).",
  },
  "Cerchio di potere": {
    castingTime: "Azione",
    range: "Sé (sfera di 9 m di raggio)",
    components: "V",
    duration: "Concentrazione, fino a 10 minuti",
    save: "—",
    effect:
      "Energia divina ti circonda in una sfera di 9 m di raggio che si muove con te. Finché dura, le creature amichevoli nella sfera hanno vantaggio ai tiri salvezza contro incantesimi e altri effetti magici. Inoltre, se un effetto permette un tiro salvezza per subire solo metà danni, chi è nella sfera e supera il tiro non subisce danni, e chi lo fallisce ne subisce solo la metà. È la difesa definitiva del party contro i grandi incantesimi ad area.",
    upcast: NONE,
  },
  "Onda distruttiva": {
    castingTime: "Azione",
    range: "Sé (raggio di 9 m)",
    components: "V",
    duration: "Istantanea",
    save: "Costituzione (per dimezzare e non cadere)",
    effect:
      "Colpisci il suolo liberando un'onda di energia divina: ogni creatura a tua scelta entro 9 m da te deve superare un tiro salvezza su Costituzione. Chi fallisce subisce 5d6 danni da tuono più 5d6 danni radianti o necrotici (scegli tu il tipo quando lanci) e cade prono; chi riesce subisce la metà dei danni e resta in piedi. Puoi risparmiare gli alleati, quindi è sicura da usare in mezzo alla mischia.",
    upcast: NONE,
  },
  "Dissolvi il bene e il male": {
    castingTime: "Azione",
    range: "Sé",
    components: "V, S, M (acqua santa o polvere d'argento e ferro)",
    duration: "Concentrazione, fino a 1 minuto",
    save: "Carisma (per l'esilio); attacco con incantesimo (per spezzare un incantamento)",
    effect:
      "Per la durata, aberrazioni, celestiali, elementali, fate, immondi e non morti hanno svantaggio ai tiri per colpire contro di te e non possono affascinarti, spaventarti o possederti. Inoltre puoi porre fine all'incantesimo in uno di due modi: con un'azione, tocchi una creatura affascinata, spaventata o posseduta da una di queste creature con un attacco con incantesimo in mischia per spezzare l'effetto che la controlla; oppure, con un'azione, forzi una creatura di quei tipi originaria di un altro piano entro 1,5 m a un tiro salvezza su Carisma: se fallisce viene bandita sul suo piano d'origine. In entrambi i casi l'incantesimo termina.",
    upcast: NONE,
  },
  Costrizione: {
    castingTime: "1 minuto",
    range: "18 m",
    components: "V",
    duration: "30 giorni",
    save: "Saggezza",
    effect:
      "Imponi a una creatura entro gittata un compito da svolgere o un divieto da rispettare, descritto in modo chiaro: se fallisce il tiro salvezza su Saggezza, resta affascinata da te finché dura l'incantesimo e deve obbedire. Ogni volta che agisce in modo contrario al comando subisce 5d10 danni psichici, al massimo una volta al giorno. Un comando evidentemente suicida viene ignorato. L'incantesimo termina se il compito viene completato, e può essere rimosso da Rimuovi maledizione, Ristorare superiore o Desiderio.",
    upcast: "Con uno slot di livello superiore la durata si allunga enormemente: un anno con slot di 6°, dieci anni con slot di 7°, fino a diventare permanente con slot di 9° (oltre la portata del paladino, che si ferma agli slot di 5°).",
  },
  "Ristorare superiore": {
    castingTime: "Azione bonus",
    range: "Tocco",
    components: "V, S, M (polvere di diamante del valore di almeno 100 mo, consumata)",
    duration: "Istantanea",
    save: "—",
    effect:
      "Tocchi una creatura e rimuovi uno di questi effetti, a tua scelta: un livello di affaticamento; la condizione affascinato o pietrificato; una maledizione, incluso il legame con un oggetto magico maledetto; una riduzione di un punteggio di caratteristica; una riduzione dei punti ferita massimi. È la versione potente di Ristorare inferiore, per i danni che altrimenti durerebbero giorni.",
    upcast: NONE,
  },
  "Rianimare i morti": {
    castingTime: "1 ora",
    range: "Tocco",
    components: "V, S, M (un diamante del valore di almeno 500 mo, consumato)",
    duration: "Istantanea",
    save: "—",
    effect:
      "Riporti in vita una creatura morta da non più di 10 giorni, purché la sua anima sia libera e consenziente a tornare. Ritorna con 1 punto ferita; veleni e malattie non magiche vengono neutralizzati e le ferite mortali si chiudono, ma le parti del corpo mancanti non vengono ripristinate, quindi il corpo deve essere sostanzialmente integro. Tornare dalla morte lascia il segno: per alcuni giorni la creatura ha una penalità di −4 a tiri per colpire, tiri salvezza e prove di caratteristica, che diminuisce di 1 dopo ogni riposo lungo. Non funziona sui non morti.",
    upcast: NONE,
  },
  "Evoca celestiale": {
    castingTime: "Azione",
    range: "27 m",
    components: "V, S, M (una reliquia del valore di almeno 500 mo)",
    duration: "Concentrazione, fino a 1 ora",
    save: "— (lo spirito usa i tuoi bonus)",
    effect:
      "Evochi uno spirito celestiale in uno spazio libero entro gittata, scegliendone la forma: Vendicatore, un guerriero alato che colpisce con armi radianti anche a distanza, o Difensore, più resistente e capace di proteggere e sostenere gli alleati. Lo spirito è amichevole verso te e i tuoi compagni, agisce nel tuo turno subito dopo di te, obbedisce ai tuoi comandi verbali e usa la tua CD e il tuo bonus di attacco con incantesimo per le sue capacità. Scompare quando scende a 0 punti ferita o perdi la concentrazione. Le sue statistiche crescono con il livello dello slot usato.",
    upcast: "Con uno slot di livello superiore lo spirito celestiale è più potente: punti ferita, danni e difese aumentano in base al livello dello slot (per te, al massimo slot di 5°).",
  },
  Comunione: {
    castingTime: "1 minuto (rituale possibile)",
    range: "Sé",
    components: "V, S, M (incenso e una fiala di acqua santa o profana)",
    duration: "Istantanea",
    save: "—",
    effect:
      "Entri in contatto con la tua divinità o un suo messaggero e poni fino a tre domande a cui si può rispondere con un sì o un no. Ricevi risposte corrette, ma gli esseri divini non sono onniscienti: «incerto» è una risposta possibile, e a volte la risposta è una breve frase quando un sì o un no risulterebbe fuorviante. Se lanci di nuovo l'incantesimo prima di un riposo lungo, c'è una probabilità crescente (25% per ogni lancio extra) di non ricevere risposta. Come rituale richiede 10 minuti in più ma non consuma lo slot. Incantesimo di giuramento: sempre preparato dal livello 17.",
    upcast: NONE,
  },
  "Colpo infuocato": {
    castingTime: "Azione",
    range: "18 m",
    components: "V, S, M (un pizzico di zolfo)",
    duration: "Istantanea",
    save: "Destrezza (per dimezzare)",
    effect:
      "Una colonna di fuoco divino piomba su un punto entro gittata: ogni creatura in un cilindro di 3 m di raggio e 12 m di altezza deve superare un tiro salvezza su Destrezza. Chi fallisce subisce 5d6 danni da fuoco più 5d6 danni radianti; chi riesce subisce la metà. Il fuoco incendia gli oggetti infiammabili nell'area che non vengono indossati o trasportati. Metà dei danni è radiante, quindi colpisce anche creature resistenti al fuoco. Incantesimo di giuramento: sempre preparato dal livello 17.",
    upcast: "Con uno slot di livello superiore i danni aumentano di 1d6 per ogni livello dello slot oltre il 5°, da assegnare al fuoco o al radiante (il paladino si ferma agli slot di 5°, quindi per te resta 5d6 + 5d6).",
  },
};
