"use strict";
/* Diario di Irath — web app statica (GitHub Pages).
   Stessa formattazione e stesse funzionalità dello Space «Diario interattivo D&D»:
   scheda a tre colonne con pannello a schede, diario, manuale SRD, dadi digitali.
   Dati salvati nel browser (localStorage), backup JSON esportabile/importabile. */

const KEY = "diario-irath-v1";
const MANUAL_DRIVE_URL = "https://drive.google.com/file/d/1NRRBVvQsblqrutjZb4b1pYpNNsPFkalF/preview?usp=drivesdk";
/* SRD 5.2.1 italiano (CC-BY-4.0): copia ufficiale D&D Beyond, manuale principale. */
const SRD_URL = "https://media.dndbeyond.com/compendium-images/srd/5.2/IT_SRD_CC_v5.2.1.pdf";
const SRD_TOTAL_PAGES = 405;

const ABILITIES = [
  { key: "str", name: "Forza", short: "FOR" },
  { key: "dex", name: "Destrezza", short: "DES" },
  { key: "con", name: "Costituzione", short: "COS" },
  { key: "int", name: "Intelligenza", short: "INT" },
  { key: "wis", name: "Saggezza", short: "SAG" },
  { key: "cha", name: "Carisma", short: "CAR" },
];
const SKILLS = [
  { name: "Acrobazia", ability: "dex" }, { name: "Addestrare animali", ability: "wis" },
  { name: "Arcano", ability: "int" }, { name: "Atletica", ability: "str" },
  { name: "Furtività", ability: "dex" }, { name: "Indagare", ability: "int" },
  { name: "Inganno", ability: "cha" }, { name: "Intimidire", ability: "cha" },
  { name: "Intuizione", ability: "wis" }, { name: "Intrattenere", ability: "cha" },
  { name: "Medicina", ability: "wis" }, { name: "Natura", ability: "int" },
  { name: "Percezione", ability: "wis" }, { name: "Persuasione", ability: "cha" },
  { name: "Rapidità di mano", ability: "dex" }, { name: "Religione", ability: "int" },
  { name: "Sopravvivenza", ability: "wis" }, { name: "Storia", ability: "int" },
];
const CONDITION_SUGGESTIONS = [
  "Accecato", "Affascinato", "Afferrato", "Assordato", "Avvelenato", "Concentrazione",
  "Inabile", "Incapacitato", "Invisibile", "Paralizzato", "Pietrificato", "Prono",
  "Spaventato", "Stordito", "Trattenuto", "Svenuto",
];
/* Le 5 sezioni dell'indice. Copertina e Indice sono pagine di servizio:
   sessioni/lore/party/note/podcast in Diario, progressione e backup in Extra,
   incantesimi/inventario/famiglio sono schede (tab) della Scheda. */
const PAGES = [
  { id: "diario", title: "Diario" }, { id: "irath", title: "Scheda" },
  { id: "manuale", title: "Manuale" }, { id: "dadi", title: "Dadi" },
  { id: "extra", title: "Extra" },
];
const PAGE_TITLES = {
  copertina: "Copertina", indice: "Indice", diario: "Diario", irath: "Scheda",
  manuale: "Manuale", dadi: "Dadi", extra: "Extra", sessione: "Modalità sessione",
};
const THEMES = [
  { id: "pergamena", name: "Classico", swatch: "linear-gradient(135deg,#efe2bf 55%,#7a1f2b 55%)" },
  { id: "cremisi", name: "Cremisi e oro", swatch: "linear-gradient(135deg,#571c26 55%,#c9a24d 55%)" },
  { id: "nero", name: "Nero draconico", swatch: "linear-gradient(135deg,#17120e 55%,#b13a48 55%)" },
];
/* Etichette corte e in linea: tutte le tab in una riga sola, senza slide
   orizzontale (griglia .tablist in styles.css). Nome intero in aria. */
const SCHEDA_TABS = [
  { id: "azioni", label: "Azioni" }, { id: "incantesimi", label: "Incantesimi" },
  { id: "inventario", label: "Inventario" }, { id: "famiglio", label: "Famiglio" },
  { id: "caratteristiche", label: "Tratti", aria: "Caratteristiche e tratti" },
  { id: "background", label: "Background" }, { id: "note", label: "Note" },
  { id: "extra", label: "Extra", aria: "Contenuti extra" },
  { id: "riposi", label: "Riposi", aria: "Riposi: riposo breve e riposo lungo" },
];
const INVENTORY_CATEGORIES = [
  "Armi e armature", "Oggetti magici", "Consumabili",
  "Accampamento e cavalcatura", "Strumenti", "Altro",
];

/* Dati di riferimento generati dai sorgenti dello Space (paladin.ts, spell-details.ts, contenuti.tsx, manuale.tsx, actions.ts): stessi contenuti, nessuna copia del manuale. */
const PALADIN_SPELLS = [{"name":"Benedizione","level":1,"school":"Ammaliamento","concentration":true,"summary":"Fino a tre alleati aggiungono 1d4 a tiri per colpire e tiri salvezza."},{"name":"Comando","level":1,"school":"Ammaliamento","summary":"Un ordine di una parola che una creatura deve eseguire nel suo turno."},{"name":"Duello obbligato","level":1,"school":"Ammaliamento","concentration":true,"summary":"Sfidi una creatura: svantaggio se attacca altri e non può allontanarsi da te."},{"name":"Cura ferite","level":1,"school":"Abiurazione","summary":"Tocca una creatura e le restituisci punti ferita."},{"name":"Individuazione del bene e del male","level":1,"school":"Divinazione","concentration":true,"summary":"Percepisci celestiali, immondi, non morti e luoghi consacrati o profanati vicini."},{"name":"Individuazione del magico","level":1,"school":"Divinazione","concentration":true,"ritual":true,"summary":"Percepisci la presenza e la scuola della magia intorno a te."},{"name":"Individuazione di veleni e malattie","level":1,"school":"Divinazione","concentration":true,"ritual":true,"summary":"Percepisci veleni, creature velenose e malattie nelle vicinanze."},{"name":"Favore divino","level":1,"school":"Trasmutazione","concentration":true,"summary":"I tuoi attacchi con arma infliggono danni radianti extra."},{"name":"Punizione divina","level":1,"school":"Evocazione","summary":"Dopo un colpo in mischia, riversi energia radiante extra sul bersaglio.","alwaysAt":2,"alwaysNote":"1 lancio gratuito per riposo lungo"},{"name":"Eroismo","level":1,"school":"Ammaliamento","concentration":true,"summary":"Un alleato è immune alla paura e guadagna punti ferita temporanei ogni turno."},{"name":"Protezione dal bene e dal male","level":1,"school":"Abiurazione","concentration":true,"summary":"Protezione da celestiali, elementali, fate, immondi, non morti e aberrazioni.","oathAt":3},{"name":"Purificazione di cibo e bevande","level":1,"school":"Trasmutazione","ritual":true,"summary":"Rendi sicuri cibo e bevande, eliminando veleni e malattie."},{"name":"Punizione rovente","level":1,"school":"Evocazione","concentration":true,"summary":"Il prossimo colpo incendia il bersaglio, che continua a bruciare."},{"name":"Scudo della fede","level":1,"school":"Abiurazione","concentration":true,"summary":"Un campo scintillante concede +2 alla Classe Armatura di una creatura.","oathAt":3},{"name":"Punizione tonante","level":1,"school":"Evocazione","concentration":true,"summary":"Il prossimo colpo tuona, spinge via il bersaglio e può farlo cadere."},{"name":"Punizione iraconda","level":1,"school":"Evocazione","concentration":true,"summary":"Il prossimo colpo infligge danni psichici e può spaventare il bersaglio."},{"name":"Aiuto","level":2,"school":"Abiurazione","summary":"Fino a tre alleati aumentano punti ferita attuali e massimi.","oathAt":5},{"name":"Trova cavalcatura","level":2,"school":"Evocazione","summary":"Evochi uno spirito cavalcatura fedele che ti accompagna in battaglia.","alwaysAt":5,"alwaysNote":"1 lancio gratuito per riposo lungo"},{"name":"Riposo inviolato","level":2,"school":"Necromanzia","ritual":true,"summary":"Un cadavere non può diventare non morto e si decompone più lentamente."},{"name":"Ristorare inferiore","level":2,"school":"Abiurazione","summary":"Tocca una creatura e rimuovi una condizione o una malattia."},{"name":"Localizza oggetto","level":2,"school":"Divinazione","concentration":true,"summary":"Percepisci la direzione di un oggetto conosciuto nelle vicinanze."},{"name":"Arma magica","level":2,"school":"Trasmutazione","concentration":true,"summary":"Un'arma non magica diventa magica con bonus a colpire e danni."},{"name":"Preghiera di guarigione","level":2,"school":"Abiurazione","summary":"Guarigione lenta ma per più alleati insieme, fuori dal combattimento."},{"name":"Protezione dal veleno","level":2,"school":"Abiurazione","concentration":true,"summary":"Neutralizza un veleno e concede vantaggio e resistenza ai veleni."},{"name":"Punizione luminosa","level":2,"school":"Evocazione","concentration":true,"summary":"Il prossimo colpo avvolge il bersaglio di luce: niente invisibilità, vantaggio per colpirlo."},{"name":"Vincolo protettivo","level":2,"school":"Abiurazione","summary":"Ti leghi a un alleato: bonus a CA e salvezze, ma condividi i suoi danni."},{"name":"Zona di verità","level":2,"school":"Ammaliamento","summary":"In una sfera nessuno può mentire consapevolmente.","oathAt":5},{"name":"Aura di vitalità","level":3,"school":"Abiurazione","concentration":true,"summary":"Un'aura curativa: ogni turno puoi guarire una creatura al suo interno."},{"name":"Punizione accecante","level":3,"school":"Evocazione","concentration":true,"summary":"Il prossimo colpo esplode di luce e può accecare il bersaglio."},{"name":"Creare cibo e acqua","level":3,"school":"Evocazione","summary":"Crei cibo e acqua sufficienti per un gruppo per un giorno."},{"name":"Manto del crociato","level":3,"school":"Evocazione","concentration":true,"summary":"Tu e gli alleati vicini infliggete danni radianti extra con le armi."},{"name":"Luce diurna","level":3,"school":"Evocazione","summary":"Una sfera di luce intensa come il sole che dissolve l'oscurità magica."},{"name":"Dissolvi magie","level":3,"school":"Abiurazione","summary":"Poni fine a un effetto magico su una creatura, un oggetto o un'area.","oathAt":9},{"name":"Arma elementale","level":3,"school":"Trasmutazione","concentration":true,"summary":"Un'arma diventa magica e infligge danni elementali extra."},{"name":"Cerchio magico","level":3,"school":"Abiurazione","summary":"Un cilindro che tiene fuori (o dentro) creature di tipi scelti."},{"name":"Rimuovi maledizione","level":3,"school":"Abiurazione","summary":"Tocca una creatura o un oggetto e rimuovi tutte le maledizioni."},{"name":"Rianimare","level":3,"school":"Necromanzia","summary":"Riporti in vita una creatura morta da pochissimo tempo."},{"name":"Faro di speranza","level":3,"school":"Abiurazione","concentration":true,"summary":"Gli alleati hanno vantaggio a salvezze di Saggezza e contro la morte, e ricevono cure massime.","oathAt":9},{"name":"Aura di vita","level":4,"school":"Abiurazione","concentration":true,"summary":"Nell'aura: resistenza ai danni necrotici e nessuno può perdere punti ferita massimi."},{"name":"Aura di purezza","level":4,"school":"Abiurazione","concentration":true,"summary":"Nell'aura: niente malattie, resistenza ai veleni e vantaggio contro varie condizioni."},{"name":"Esilio","level":4,"school":"Abiurazione","concentration":true,"summary":"Bandisci una creatura su un altro piano finché mantieni la concentrazione."},{"name":"Protezione dalla morte","level":4,"school":"Necromanzia","summary":"La prima volta che il bersaglio scenderebbe a 0 PF, resta a 1."},{"name":"Localizza creatura","level":4,"school":"Divinazione","concentration":true,"summary":"Percepisci la direzione di una creatura conosciuta nelle vicinanze."},{"name":"Punizione stordente","level":4,"school":"Evocazione","concentration":true,"summary":"Il prossimo colpo può stordire il bersaglio."},{"name":"Libertà di movimento","level":4,"school":"Abiurazione","summary":"Il bersaglio si muove senza impedimenti e sfugge a trattenute e paralisi magiche.","oathAt":13},{"name":"Guardiano della fede","level":4,"school":"Evocazione","summary":"Un guardiano spettrale colpisce i nemici che si avvicinano troppo.","oathAt":13},{"name":"Punizione esiliante","level":5,"school":"Evocazione","concentration":true,"summary":"Il prossimo colpo può bandire il bersaglio su un altro piano."},{"name":"Cerchio di potere","level":5,"school":"Abiurazione","concentration":true,"summary":"Nell'aura, gli alleati hanno vantaggio alle salvezze contro incantesimi e ne dimezzano gli effetti."},{"name":"Onda distruttiva","level":5,"school":"Evocazione","summary":"Un'onda di energia divina travolge e fa cadere i nemici intorno a te."},{"name":"Dissolvi il bene e il male","level":5,"school":"Abiurazione","concentration":true,"summary":"Protezione da celestiali, fate, immondi, non morti e aberrazioni, con potere di bandirli."},{"name":"Costrizione","level":5,"school":"Ammaliamento","concentration":true,"summary":"Imponi un compito o un divieto a una creatura per giorni, con danni se disobbedisce."},{"name":"Ristorare superiore","level":5,"school":"Abiurazione","summary":"Rimuovi affaticamento, una condizione grave, una maledizione o una riduzione di caratteristica."},{"name":"Rianimare i morti","level":5,"school":"Necromanzia","summary":"Riporti in vita una creatura morta da giorni, se l'anima è libera e volenterosa."},{"name":"Evoca celestiale","level":5,"school":"Evocazione","concentration":true,"summary":"Evochi uno spirito celestiale che combatte al tuo fianco."},{"name":"Comunione","level":5,"school":"Divinazione","ritual":true,"summary":"Poni tre domande a cui la tua divinità risponde sì o no.","oathAt":17},{"name":"Colpo infuocato","level":5,"school":"Evocazione","summary":"Una colonna di fuoco divino e radiante piomba sui nemici.","oathAt":17}];
const PROGRESSION = [{"level":1,"proficiency":2,"prepared":2,"slots":[2,0,0,0,0],"channel":0,"features":["Imposizione delle Mani (riserva di 5 × livello)","Incantesimi (Carisma)","Padronanza d'Arma (2 armi)"]},{"level":2,"proficiency":2,"prepared":3,"slots":[2,0,0,0,0],"channel":0,"features":["Stile di Combattimento","Punizione del Paladino: Punizione divina sempre preparata, 1 lancio gratuito per riposo lungo"]},{"level":3,"proficiency":2,"prepared":4,"slots":[3,0,0,0,0],"channel":2,"features":["Incanalare Divinità (2 usi, 1 recuperato con riposo breve): Percezione del divino","Sottoclasse — Giuramento di Devozione: Arma consacrata","Incantesimi di giuramento: Protezione dal bene e dal male, Scudo della fede"]},{"level":4,"proficiency":2,"prepared":5,"slots":[3,0,0,0,0],"channel":2,"features":["Aumento dei punteggi di caratteristica o talento"]},{"level":5,"proficiency":3,"prepared":6,"slots":[4,2,0,0,0],"channel":2,"features":["Attacco Extra","Cavalcatura fedele: Trova cavalcatura sempre preparato, 1 lancio gratuito per riposo lungo","Incantesimi di giuramento: Aiuto, Zona di verità","Slot di 2° livello"]},{"level":6,"proficiency":3,"prepared":6,"slots":[4,2,0,0,0],"channel":2,"features":["Aura di protezione (3 m): tu e gli alleati nell'aura aggiungete il tuo modificatore di Carisma ai tiri salvezza"]},{"level":7,"proficiency":3,"prepared":7,"slots":[4,3,0,0,0],"channel":2,"features":["Devozione — Aura di devozione: immunità all'affascinato per te e gli alleati nell'aura"]},{"level":8,"proficiency":3,"prepared":7,"slots":[4,3,0,0,0],"channel":2,"features":["Aumento dei punteggi di caratteristica o talento"]},{"level":9,"proficiency":4,"prepared":9,"slots":[4,3,2,0,0],"channel":2,"features":["Scacciare i nemici (Incanalare Divinità): i nemici vicini restano spaventati","Incantesimi di giuramento: Faro di speranza, Dissolvi magie","Slot di 3° livello"]},{"level":10,"proficiency":4,"prepared":9,"slots":[4,3,2,0,0],"channel":2,"features":["Aura di coraggio: immunità allo spaventato per te e gli alleati nell'aura"]},{"level":11,"proficiency":4,"prepared":10,"slots":[4,3,3,0,0],"channel":3,"features":["Colpi radianti: +1d8 danni radianti con le armi in mischia","Incanalare Divinità: 3 usi"]},{"level":12,"proficiency":4,"prepared":10,"slots":[4,3,3,0,0],"channel":3,"features":["Aumento dei punteggi di caratteristica o talento"]},{"level":13,"proficiency":5,"prepared":11,"slots":[4,3,3,1,0],"channel":3,"features":["Slot di 4° livello","Incantesimi di giuramento: Libertà di movimento, Guardiano della fede"]},{"level":14,"proficiency":5,"prepared":11,"slots":[4,3,3,1,0],"channel":3,"features":["Tocco ristoratore: con Imposizione delle Mani rimuovi anche condizioni"]},{"level":15,"proficiency":5,"prepared":12,"slots":[4,3,3,2,0],"channel":3,"features":["Devozione — Punizione protettiva: quando lanci Punizione divina, tu e gli alleati nell'aura avete copertura parziale"]},{"level":16,"proficiency":5,"prepared":12,"slots":[4,3,3,2,0],"channel":3,"features":["Aumento dei punteggi di caratteristica o talento"]},{"level":17,"proficiency":6,"prepared":14,"slots":[4,3,3,3,1],"channel":3,"features":["Slot di 5° livello","Incantesimi di giuramento: Comunione, Colpo infuocato"]},{"level":18,"proficiency":6,"prepared":14,"slots":[4,3,3,3,1],"channel":3,"features":["Espansione dell'aura: le tue aure arrivano a 9 m"]},{"level":19,"proficiency":6,"prepared":15,"slots":[4,3,3,3,2],"channel":3,"features":["Dono epico o talento"]},{"level":20,"proficiency":6,"prepared":15,"slots":[4,3,3,3,2],"channel":3,"features":["Devozione — Nimbo sacro: forma radiosa con volo, luce solare e danni radianti ai nemici vicini"]}];
const XP_THRESHOLDS = [0,300,900,2700,6500,14000,23000,34000,48000,64000,85000,100000,120000,140000,165000,195000,225000,265000,305000,355000];
const SPELL_DETAILS = {"Benedizione":{"castingTime":"Azione","range":"9 m","components":"V, S, M (acqua santa spruzzata)","duration":"Concentrazione, fino a 1 minuto","save":"—","effect":"Scegli fino a tre creature entro gittata. Finché dura l'incantesimo, ogni bersaglio aggiunge 1d4 al risultato dei suoi tiri per colpire e dei suoi tiri salvezza. Il dado si tira insieme al tiro e si somma: può trasformare un fallimento in successo. Se perdi la concentrazione, il beneficio finisce per tutti.","upcast":"Con uno slot di livello superiore puoi benedire una creatura in più per ogni livello dello slot oltre il 1°."},"Comando":{"castingTime":"Azione","range":"18 m","components":"V","duration":"Istantanea","save":"Saggezza","effect":"Pronunci un ordine di una sola parola a una creatura entro gittata che può sentirti. Se fallisce il tiro salvezza su Saggezza, nel suo turno successivo deve eseguire l'ordine. Gli ordini tipici: «Avvicinati» (si muove verso di te per la via più breve, fermandosi a 1,5 m), «Lascia» (lascia cadere ciò che impugna e termina il turno), «Fuggi» (spende il turno per allontanarsi da te con l'azione Scatto), «Prostrati» (cade prona e termina il turno), «Fermati» (non si muove e non compie azioni). L'incantesimo non ha effetto sui non morti, su chi non capisce la tua lingua, e un ordine direttamente dannoso per la creatura viene ignorato.","upcast":"Con uno slot di livello superiore puoi colpire una creatura in più per ogni livello oltre il 1°; tutti i bersagli devono trovarsi entro 9 m l'uno dall'altro."},"Duello obbligato":{"castingTime":"Azione bonus","range":"9 m","components":"V","duration":"Concentrazione, fino a 1 minuto","save":"Saggezza","effect":"Sfidi a duello una creatura entro gittata: se fallisce il tiro salvezza su Saggezza, per la durata ha svantaggio ai tiri per colpire contro chiunque non sia te e non può allontanarsi volontariamente da te oltre 9 m. L'incantesimo termina se attacchi un'altra creatura, lanci un incantesimo dannoso su un altro bersaglio, un tuo alleato infligge danni alla creatura sfidata o tu ti allontani oltre 9 m da lei.","upcast":"Nessun potenziamento con slot di livello superiore: l'effetto resta lo stesso."},"Cura ferite":{"castingTime":"Azione","range":"Tocco","components":"V, S","duration":"Istantanea","save":"—","effect":"Una creatura che tocchi recupera punti ferita pari a 2d8 + il tuo modificatore di Carisma. È la cura di emergenza classica: immediata e senza tiro salvezza, ma devi arrivare a toccare il bersaglio, quindi in mischia rischi di esporti. Riporta in piedi un alleato a 0 punti ferita.","upcast":"Con uno slot di livello superiore la guarigione aumenta di 2d8 per ogni livello dello slot oltre il 1° (4d8 con slot di 2°, 6d8 con slot di 3°, e così via, sempre più il modificatore di Carisma)."},"Individuazione del bene e del male":{"castingTime":"Azione","range":"Sé","components":"V, S","duration":"Concentrazione, fino a 10 minuti","save":"—","effect":"Per la durata percepisci la presenza e la posizione di aberrazioni, celestiali, elementali, fate, immondi e non morti entro 9 m da te. Percepisci anche se un luogo o un oggetto entro 9 m è stato consacrato o profanato magicamente. L'incantesimo non penetra la maggior parte delle barriere: è bloccato da 30 cm di pietra, 2,5 cm di metallo comune, una lamina di piombo o 90 cm di legno o terra.","upcast":"Nessun potenziamento con slot di livello superiore: l'effetto resta lo stesso."},"Individuazione del magico":{"castingTime":"Azione (rituale possibile)","range":"Sé","components":"V, S","duration":"Concentrazione, fino a 10 minuti","save":"—","effect":"Per la durata percepisci la presenza di effetti magici entro 9 m da te. Con un'azione puoi concentrarti su una creatura o un oggetto visibile entro gittata e vederne la debole aura magica, scoprendo anche la scuola di magia dell'effetto, se ne ha una. Come le altre individuazioni, è bloccato da 30 cm di pietra, 2,5 cm di metallo, una lamina di piombo o 90 cm di legno o terra. Come rituale richiede 10 minuti in più ma non consuma lo slot.","upcast":"Nessun potenziamento con slot di livello superiore: l'effetto resta lo stesso."},"Individuazione di veleni e malattie":{"castingTime":"Azione (rituale possibile)","range":"Sé","components":"V, S, M (una foglia di tasso)","duration":"Concentrazione, fino a 10 minuti","save":"—","effect":"Per la durata percepisci la posizione di veleni, creature velenose e malattie entro 9 m da te, e ne identifichi il tipo. Utile prima di mangiare, bere o aprire contenitori sospetti. È bloccato da 30 cm di pietra, 2,5 cm di metallo, una lamina di piombo o 90 cm di legno o terra. Come rituale richiede 10 minuti in più ma non consuma lo slot.","upcast":"Nessun potenziamento con slot di livello superiore: l'effetto resta lo stesso."},"Favore divino":{"castingTime":"Azione bonus","range":"Sé","components":"V, S","duration":"Concentrazione, fino a 1 minuto","save":"—","effect":"La tua arma si carica di energia divina: finché mantieni la concentrazione, i tuoi attacchi con arma che colpiscono infliggono 1d4 danni radianti extra. Si applica a ogni colpo andato a segno, quindi con Attacco Extra rende il doppio. I danni radianti sono raramente resistiti e particolarmente efficaci contro non morti e immondi.","upcast":"Con uno slot di livello superiore i danni radianti extra aumentano di 1d4 per ogni due livelli dello slot oltre il 1°."},"Punizione divina":{"castingTime":"Azione bonus, subito dopo aver colpito con un attacco in mischia con arma o senz'armi","range":"Sé","components":"V","duration":"Istantanea","save":"— (colpisce automaticamente dopo il colpo)","effect":"Quando il tuo attacco in mischia va a segno, riversi energia radiante nel bersaglio: subisce 2d8 danni radianti extra. Se il bersaglio è un immondo o un non morto, i danni extra salgono a 3d8. Poiché la lanci dopo aver visto il tiro per colpire, è perfetta da spendere su un colpo critico, dove anche i dadi della punizione raddoppiano. Dal livello 2 è sempre preparata e puoi lanciarla una volta per riposo lungo senza consumare uno slot; in ogni turno puoi comunque consumare un solo slot per lanciare incantesimi.","upcast":"Con uno slot di livello superiore i danni radianti aumentano di 1d8 per ogni livello dello slot oltre il 1° (3d8 con slot di 2°, 4d8 con slot di 3°, ecc.), più 1d8 ulteriore contro immondi e non morti."},"Eroismo":{"castingTime":"Azione","range":"Tocco","components":"V, S","duration":"Concentrazione, fino a 1 minuto","save":"—","effect":"Una creatura consenziente che tocchi è pervasa da coraggio: per la durata è immune alla condizione spaventato e all'inizio di ognuno dei suoi turni guadagna punti ferita temporanei pari al tuo modificatore di Carisma. I punti temporanei si rinnovano ogni turno (non si sommano tra loro: tieni il valore più alto), quindi assorbono danni turno dopo turno finché mantieni la concentrazione.","upcast":"Con uno slot di livello superiore puoi colpire una creatura in più per ogni livello dello slot oltre il 1°."},"Protezione dal bene e dal male":{"castingTime":"Azione","range":"Tocco","components":"V, S, M (acqua santa o polvere d'argento e ferro, consumata)","duration":"Concentrazione, fino a 10 minuti","save":"—","effect":"Una creatura consenziente che tocchi è protetta da aberrazioni, celestiali, elementali, fate, immondi e non morti: queste creature hanno svantaggio ai tiri per colpire contro di lei e non possono affascinarla, spaventarla o possederla. Se il bersaglio è già affascinato, spaventato o posseduto da una di queste creature, ha vantaggio a ogni nuovo tiro salvezza contro l'effetto. Incantesimo di giuramento: sempre preparato dal livello 3.","upcast":"Nessun potenziamento con slot di livello superiore: l'effetto resta lo stesso."},"Purificazione di cibo e bevande":{"castingTime":"Azione (rituale possibile)","range":"1,5 m","components":"V, S","duration":"Istantanea","save":"—","effect":"Tutto il cibo e le bevande non magici entro una sfera di 1,5 m di raggio centrata su un punto entro gittata vengono purificati: veleni e malattie presenti vengono rimossi e resi innocui. Non rende commestibile ciò che è naturalmente disgustoso o marcio, ma elimina le insidie aggiunte. Come rituale richiede 10 minuti in più ma non consuma lo slot.","upcast":"Nessun potenziamento con slot di livello superiore: l'effetto resta lo stesso."},"Punizione rovente":{"castingTime":"Azione bonus","range":"Sé","components":"V","duration":"Concentrazione, fino a 1 minuto","save":"Costituzione (per spegnere le fiamme)","effect":"Il prossimo attacco in mischia con arma che colpisce prima che l'incantesimo finisca infligge 1d6 danni da fuoco extra e dà fuoco al bersaglio. All'inizio di ognuno dei suoi turni, la creatura in fiamme tira un tiro salvezza su Costituzione: se fallisce subisce 1d6 danni da fuoco, se riesce l'incantesimo termina. La creatura in fiamme, o chi le sta accanto, può usare un'azione per spegnere le fiamme e porre fine all'effetto.","upcast":"Con uno slot di livello superiore i danni da fuoco, sia quelli iniziali sia quelli a inizio turno, aumentano di 1d6 per ogni livello dello slot oltre il 1°."},"Scudo della fede":{"castingTime":"Azione bonus","range":"18 m","components":"V, S, M (una piccola pergamena con un testo sacro)","duration":"Concentrazione, fino a 10 minuti","save":"—","effect":"Un campo scintillante avvolge una creatura a tua scelta entro gittata e le concede +2 alla Classe Armatura per la durata. Puoi lanciarlo su te stesso (con la tua CA salirebbe a 21) o proteggere un alleato esposto. Dura fino a 10 minuti, quindi copre un intero combattimento, ma richiede concentrazione: ogni danno che subisci può farlo cadere.","upcast":"Nessun potenziamento con slot di livello superiore: l'effetto resta lo stesso."},"Punizione tonante":{"castingTime":"Azione bonus","range":"Sé","components":"V","duration":"Concentrazione, fino a 1 minuto","save":"Forza (per non essere spinto e cadere)","effect":"Il prossimo attacco in mischia con arma che colpisce prima che l'incantesimo finisca tuona: infligge 2d6 danni da tuono extra e il bersaglio deve superare un tiro salvezza su Forza, altrimenti viene spinto di 3 m lontano da te e cade prono. Il tuono è udibile fino a 90 m, quindi non è un incantesimo discreto. Ottimo per allontanare un nemico da un alleato fragile o gettarlo giù da un dirupo.","upcast":"Con uno slot di livello superiore i danni da tuono aumentano di 1d6 per ogni livello dello slot oltre il 1°."},"Punizione iraconda":{"castingTime":"Azione bonus","range":"Sé","components":"V","duration":"Concentrazione, fino a 1 minuto","save":"Saggezza (per non essere spaventato)","effect":"Il prossimo attacco in mischia con arma che colpisce prima che l'incantesimo finisca infligge 1d6 danni psichici extra. Se il bersaglio fallisce il tiro salvezza su Saggezza, resta spaventato da te finché dura l'incantesimo: ha svantaggio a prove e attacchi finché ti vede e non può avvicinarsi volontariamente. La creatura spaventata può usare la sua azione per una prova di Saggezza contro la tua CD: se riesce, l'effetto termina.","upcast":"Con uno slot di livello superiore i danni psichici aumentano di 1d6 per ogni livello dello slot oltre il 1°."},"Aiuto":{"castingTime":"Azione","range":"9 m","components":"V, S, M (una striscia di stoffa bianca)","duration":"8 ore","save":"—","effect":"La tua preghiera rafforza fino a tre creature entro gittata: i loro punti ferita massimi e quelli attuali aumentano entrambi di 5 per la durata. Non è una cura temporanea: sono veri punti ferita in più, quindi l'alleato può anche essere guarito fino al nuovo massimo. Dura 8 ore senza concentrazione: ideale da lanciare a inizio giornata. Incantesimo di giuramento: sempre preparato dal livello 5.","upcast":"Con uno slot di livello superiore l'aumento dei punti ferita cresce di 5 per ogni livello dello slot oltre il 2° (10 con slot di 3°, 15 con slot di 4°, ecc.)."},"Trova cavalcatura":{"castingTime":"Azione","range":"9 m","components":"V, S","duration":"Istantanea (la cavalcatura resta finché non scende a 0 PF o la congedi)","save":"—","effect":"Evochi uno spirito che assume la forma di una cavalcatura fedele e intelligente — per esempio un cavallo da guerra o un'altra creatura adatta a essere cavalcata — e che appare in uno spazio libero entro gittata. Scegli se lo spirito è celestiale, fata o immondo. La cavalcatura obbedisce ai tuoi comandi, potete comunicare telepaticamente entro 1,6 km, e combatte al tuo fianco con le sue statistiche (che migliorano con slot più potenti). Quando scende a 0 punti ferita scompare, senza morire davvero; puoi congedarla con un'azione e non puoi averne più di una alla volta. Dal livello 5 è sempre preparato e puoi lanciarlo una volta per riposo lungo senza consumare uno slot.","upcast":"Con uno slot di livello superiore la cavalcatura è più robusta e letale: le sue statistiche (punti ferita, attacchi e difese) crescono in base al livello dello slot usato."},"Riposo inviolato":{"castingTime":"Azione (rituale possibile)","range":"Tocco","components":"V, S, M (un pizzico di sale e una moneta di rame su ciascun occhio del cadavere, consumati)","duration":"10 giorni","save":"—","effect":"Tocchi un cadavere o altri resti mortali: per 10 giorni il corpo è protetto dalla decomposizione e non può diventare un non morto in alcun modo. Inoltre, i giorni trascorsi sotto questo incantesimo non contano nel limite di tempo degli incantesimi che riportano in vita, come Rianimare i morti: puoi conservare un compagno caduto finché non trovi chi può resuscitarlo. Come rituale richiede 10 minuti in più ma non consuma lo slot.","upcast":"Nessun potenziamento con slot di livello superiore: l'effetto resta lo stesso."},"Ristorare inferiore":{"castingTime":"Azione bonus","range":"Tocco","components":"V, S","duration":"Istantanea","save":"—","effect":"Tocchi una creatura e poni fine a una condizione che la affligge, a tua scelta tra accecato, assordato, paralizzato e avvelenato. È lo strumento giusto per liberare un alleato paralizzato da un ghoul o avvelenato, senza spendere la tua azione principale. Non ripristina punti ferita e rimuove una sola condizione per lancio.","upcast":"Nessun potenziamento con slot di livello superiore: l'effetto resta lo stesso."},"Localizza oggetto":{"castingTime":"Azione","range":"Sé","components":"V, S, M (un bastoncino biforcuto)","duration":"Concentrazione, fino a 10 minuti","save":"—","effect":"Descrivi o nomini un oggetto che ti è familiare: se si trova entro 300 m da te, percepisci la direzione in cui si trova; se l'oggetto è in movimento, percepisci la direzione del movimento. In alternativa puoi cercare il tipo di oggetto più vicino (per esempio una scala, un'arma o un gioiello) entro gittata. L'incantesimo non può localizzare un oggetto se tra te e lui c'è una lastra di piombo, anche sottile.","upcast":"Nessun potenziamento con slot di livello superiore: l'effetto resta lo stesso."},"Arma magica":{"castingTime":"Azione bonus","range":"Tocco","components":"V, S","duration":"Concentrazione, fino a 1 ora","save":"—","effect":"Tocchi un'arma non magica: diventa un'arma magica con bonus +1 ai tiri per colpire e ai danni per la durata. Essendo magica, supera le resistenze e immunità ai danni delle armi non magiche di molte creature. Non funziona su un'arma già magica.","upcast":"Con uno slot di 3° o 4° livello il bonus sale a +2; con uno slot di 5° livello resta +2 per te (il +3 richiede slot di 6°, fuori dalla portata del paladino)."},"Preghiera di guarigione":{"castingTime":"10 minuti","range":"9 m","components":"V","duration":"Istantanea","save":"—","effect":"Dopo una lunga preghiera, fino a cinque creature consenzienti entro gittata recuperano punti ferita pari a 2d8 + il tuo modificatore di Carisma e ottengono anche i benefici di un riposo breve, senza doverlo completare. Una creatura non può beneficiare di nuovo di questo incantesimo finché non completa un riposo lungo. È guarigione di gruppo fuori dal combattimento, non una cura d'emergenza.","upcast":"Con uno slot di livello superiore la guarigione aumenta di 1d8 per ogni livello dello slot oltre il 2°."},"Protezione dal veleno":{"castingTime":"Azione","range":"Tocco","components":"V, S","duration":"Concentrazione, fino a 1 ora","save":"—","effect":"Tocchi una creatura: un veleno che la sta affliggendo viene neutralizzato. Per la durata, inoltre, il bersaglio ha vantaggio ai tiri salvezza per evitare o porre fine alla condizione avvelenato e ha resistenza ai danni da veleno (ne subisce la metà). Utile prima di affrontare creature velenose o trappole note.","upcast":"Nessun potenziamento con slot di livello superiore: l'effetto resta lo stesso."},"Punizione luminosa":{"castingTime":"Azione bonus","range":"Sé","components":"V","duration":"Concentrazione, fino a 1 minuto","save":"—","effect":"Il prossimo attacco in mischia con arma che colpisce prima che l'incantesimo finisca infligge 2d6 danni radianti extra e avvolge il bersaglio in luce scintillante: per la durata emette luce fioca in un raggio di 1,5 m, non può beneficiare dell'invisibilità e i tiri per colpire contro di lui hanno vantaggio. Perfetta contro nemici invisibili o difficili da colpire, perché aiuta tutto il party.","upcast":"Con uno slot di livello superiore i danni radianti aumentano di 1d6 per ogni livello dello slot oltre il 2°."},"Vincolo protettivo":{"castingTime":"Azione","range":"Tocco","components":"V, S, M (una coppia di anelli di platino del valore di almeno 50 mo ciascuno, indossati da te e dal bersaglio per la durata)","duration":"1 ora","save":"—","effect":"Ti leghi magicamente a una creatura consenziente che tocchi: finché siete entro 18 m l'uno dall'altro, il bersaglio ha +1 alla Classe Armatura, +1 ai tiri salvezza e resistenza a tutti i danni. Il prezzo: ogni volta che il bersaglio subisce danni, tu subisci gli stessi danni. L'incantesimo termina se la distanza supera 18 m, se scendi a 0 punti ferita o se lo lanci di nuovo. Non richiede concentrazione.","upcast":"Nessun potenziamento con slot di livello superiore: l'effetto resta lo stesso."},"Zona di verità":{"castingTime":"Azione","range":"18 m","components":"V, S","duration":"Concentrazione, fino a 10 minuti","save":"Carisma","effect":"Crei una sfera magica di 4,5 m di raggio centrata su un punto entro gittata. Una creatura che entra nella zona per la prima volta in un turno o vi inizia il turno deve superare un tiro salvezza su Carisma: se fallisce, finché resta nella zona non può mentire deliberatamente; tu sai se ogni creatura ha superato o fallito il tiro. Le creature colpite sono consapevoli dell'incantesimo e possono tacere o rispondere in modo evasivo, ma non dire il falso. Incantesimo di giuramento: sempre preparato dal livello 5.","upcast":"Nessun potenziamento con slot di livello superiore: l'effetto resta lo stesso."},"Aura di vitalità":{"castingTime":"Azione","range":"Sé (aura di 9 m di raggio)","components":"V, S","duration":"Concentrazione, fino a 1 minuto","save":"—","effect":"Un'aura curativa emana da te in un raggio di 9 m e si muove con te. Finché dura, con un'azione bonus puoi far recuperare 2d6 punti ferita a una creatura nell'aura, incluso te stesso. In un minuto sono fino a dieci cure da 2d6 con un solo slot: è una delle guarigioni più efficienti del paladino, purché tu mantenga la concentrazione restando vicino agli alleati.","upcast":"Con uno slot di livello superiore la guarigione di ogni azione bonus aumenta di 1d6 per ogni livello dello slot oltre il 3°."},"Punizione accecante":{"castingTime":"Azione bonus","range":"Sé","components":"V","duration":"Concentrazione, fino a 1 minuto","save":"Costituzione (per non essere accecato)","effect":"Il prossimo attacco in mischia con arma che colpisce prima che l'incantesimo finisca esplode in luce: infligge 3d8 danni radianti extra e il bersaglio deve superare un tiro salvezza su Costituzione, altrimenti resta accecato finché dura l'incantesimo. Una creatura accecata fallisce automaticamente le prove basate sulla vista, ha svantaggio ai tiri per colpire e gli attacchi contro di lei hanno vantaggio. Alla fine di ognuno dei suoi turni ripete il tiro salvezza: se riesce, la cecità termina.","upcast":"Con uno slot di livello superiore i danni radianti aumentano di 1d8 per ogni livello dello slot oltre il 3°."},"Creare cibo e acqua":{"castingTime":"Azione","range":"9 m","components":"V, S","duration":"Istantanea","save":"—","effect":"Crei circa 45 kg di cibo e 115 litri d'acqua in contenitori o su una superficie libera entro gittata: abbastanza per nutrire quindici umanoidi o cinque cavalli per un giorno. Il cibo è semplice e insipido ma nutriente, e si guasta se non viene mangiato entro 24 ore; l'acqua è pulita e non si guasta.","upcast":"Nessun potenziamento con slot di livello superiore: l'effetto resta lo stesso."},"Manto del crociato":{"castingTime":"Azione","range":"Sé (aura di 9 m di raggio)","components":"V","duration":"Concentrazione, fino a 1 minuto","save":"—","effect":"Potere divino emana da te in un'aura di 9 m di raggio che si muove con te: finché dura, tu e ogni creatura amichevole nell'aura infliggete 1d4 danni radianti extra con gli attacchi con arma che colpiscono. Più alleati in mischia ci sono intorno a te, più questo incantesimo rende.","upcast":"Nessun potenziamento con slot di livello superiore: l'effetto resta lo stesso."},"Luce diurna":{"castingTime":"Azione","range":"18 m","components":"V, S","duration":"1 ora","save":"—","effect":"Una sfera di 18 m di raggio centrata su un punto entro gittata si riempie di luce intensa, con luce fioca per altri 18 m oltre. Se scegli come centro un oggetto che tieni o che non è indossato o trasportato da nessuno, la luce emana dall'oggetto e si muove con lui; coprirlo con qualcosa di opaco blocca la luce. Se la sfera si sovrappone a un'area di oscurità creata da un incantesimo di 3° livello o inferiore, quell'oscurità viene dissolta.","upcast":"Nessun potenziamento con slot di livello superiore: l'effetto resta lo stesso."},"Dissolvi magie":{"castingTime":"Azione","range":"36 m","components":"V, S","duration":"Istantanea","save":"— (prova di caratteristica per effetti più potenti)","effect":"Scegli una creatura, un oggetto o un effetto magico entro gittata: ogni incantesimo di 3° livello o inferiore su quel bersaglio termina. Per ogni incantesimo di livello superiore al 3°, fai una prova di Carisma con CD pari a 10 + il livello dell'incantesimo: se riesci, anche quell'incantesimo termina. È lo strumento per liberare un alleato da un controllo mentale o spegnere le difese magiche di un nemico.","upcast":"Con uno slot di livello superiore termini automaticamente anche gli incantesimi di livello pari o inferiore a quello dello slot usato, senza prova."},"Arma elementale":{"castingTime":"Azione","range":"Tocco","components":"V, S","duration":"Concentrazione, fino a 1 ora","save":"—","effect":"Tocchi un'arma non magica e la infondi di energia elementale: diventa un'arma magica con +1 ai tiri per colpire e ai danni e infligge 1d4 danni extra di un tipo che scegli tra acido, freddo, fuoco, fulmine e tuono. Essendo magica, supera resistenze e immunità ai danni non magici. Non funziona su un'arma già magica.","upcast":"Con uno slot di 5° livello il bonus sale a +2 e i danni elementali extra a 2d4 (con slot di 4° livello resta +1 e 1d4)."},"Cerchio magico":{"castingTime":"1 minuto","range":"3 m","components":"V, S, M (acqua santa o polvere d'argento e ferro del valore di almeno 100 mo, consumata)","duration":"1 ora","save":"—","effect":"Tracci un cilindro magico di 3 m di raggio e 6 m di altezza centrato su un punto del pavimento entro gittata, scegliendo uno o più tipi tra aberrazioni, celestiali, elementali, fate, immondi e non morti. Le creature di quei tipi non possono entrare volontariamente nel cilindro, hanno svantaggio ai tiri per colpire contro chi vi si trova dentro e non possono affascinare, spaventare o possedere chi è all'interno. Puoi invece tracciarlo al contrario, per imprigionare una creatura di quei tipi all'interno con le stesse restrizioni rivolte verso l'esterno.","upcast":"Con uno slot di livello superiore la durata aumenta di 1 ora per ogni livello dello slot oltre il 3°."},"Rimuovi maledizione":{"castingTime":"Azione","range":"Tocco","components":"V, S","duration":"Istantanea","save":"—","effect":"Tocchi una creatura o un oggetto: tutte le maledizioni che lo affliggono terminano. Se l'oggetto è un oggetto magico maledetto, la sua maledizione resta, ma il legame (sintonia) del proprietario si spezza e l'oggetto può essere rimosso o gettato via.","upcast":"Nessun potenziamento con slot di livello superiore: l'effetto resta lo stesso."},"Rianimare":{"castingTime":"Azione","range":"Tocco","components":"V, S, M (diamanti del valore di almeno 300 mo, consumati)","duration":"Istantanea","save":"—","effect":"Tocchi una creatura morta da non più di 1 minuto: ritorna in vita con 1 punto ferita. Non ripristina parti del corpo mancanti e non riporta in vita chi è morto di vecchiaia. Devi agire in fretta: passato il minuto serve un incantesimo più potente, come Rianimare i morti.","upcast":"Nessun potenziamento con slot di livello superiore: l'effetto resta lo stesso."},"Faro di speranza":{"castingTime":"Azione","range":"9 m","components":"V, S","duration":"Concentrazione, fino a 1 minuto","save":"—","effect":"Scegli quante creature vuoi entro gittata: per la durata hanno vantaggio ai tiri salvezza su Saggezza e ai tiri salvezza contro morte, e ogni guarigione che ricevono ripristina il massimo possibile di punti ferita (i dadi di cura contano sempre come il loro valore massimo). Si combina benissimo con Aura di vitalità e con le cure degli alleati. Incantesimo di giuramento: sempre preparato dal livello 9.","upcast":"Nessun potenziamento con slot di livello superiore: l'effetto resta lo stesso."},"Aura di vita":{"castingTime":"Azione","range":"Sé (aura di 9 m di raggio)","components":"V","duration":"Concentrazione, fino a 10 minuti","save":"—","effect":"Un'aura protettiva emana da te in un raggio di 9 m e si muove con te. Finché dura, le creature non ostili nell'aura hanno resistenza ai danni necrotici e i loro punti ferita massimi non possono essere ridotti. Inoltre, una creatura non ostile a 0 punti ferita nell'aura recupera 1 punto ferita all'inizio del suo turno: in pratica gli alleati caduti vicino a te si rialzano da soli finché mantieni la concentrazione.","upcast":"Nessun potenziamento con slot di livello superiore: l'effetto resta lo stesso."},"Aura di purezza":{"castingTime":"Azione","range":"Sé (aura di 9 m di raggio)","components":"V","duration":"Concentrazione, fino a 10 minuti","save":"—","effect":"Un'aura purificante emana da te in un raggio di 9 m e si muove con te. Finché dura, le creature non ostili nell'aura non possono contrarre malattie, hanno resistenza ai danni da veleno e vantaggio ai tiri salvezza per evitare o porre fine alle condizioni accecato, affascinato, assordato, spaventato, paralizzato, avvelenato e stordito.","upcast":"Nessun potenziamento con slot di livello superiore: l'effetto resta lo stesso."},"Esilio":{"castingTime":"Azione","range":"18 m","components":"V, S, M (un oggetto sgradito al bersaglio)","duration":"Concentrazione, fino a 1 minuto","save":"Carisma","effect":"Tenti di bandire una creatura entro gittata su un altro piano: se fallisce il tiro salvezza su Carisma, viene bandita. Se è originaria del piano in cui ti trovi, finisce in un semipiano innocuo dove è incapacitata; quando l'incantesimo finisce ricompare nello spazio che occupava (o nel più vicino libero). Se invece è originaria di un altro piano, viene rimandata a casa: se mantieni la concentrazione per l'intero minuto, non ritorna. Se perdi la concentrazione prima, ricompare subito.","upcast":"Con uno slot di livello superiore puoi colpire una creatura in più per ogni livello dello slot oltre il 4°."},"Protezione dalla morte":{"castingTime":"Azione","range":"Tocco","components":"V, S","duration":"8 ore","save":"—","effect":"Tocchi una creatura e la proteggi dalla morte: la prima volta che scenderebbe a 0 punti ferita, resta invece a 1 punto ferita e l'incantesimo termina. Se un effetto la ucciderebbe istantaneamente senza infliggere danni, quell'effetto viene negato e l'incantesimo termina. Dura 8 ore senza concentrazione: da lanciare su te stesso o su un alleato fragile a inizio giornata.","upcast":"Nessun potenziamento con slot di livello superiore: l'effetto resta lo stesso."},"Localizza creatura":{"castingTime":"Azione","range":"Sé","components":"V, S, M (un po' di pelo di segugio)","duration":"Concentrazione, fino a 1 ora","save":"—","effect":"Descrivi o nomini una creatura che ti è familiare: se si trova entro 300 m da te, percepisci la direzione in cui si trova; se è in movimento, percepisci la direzione del movimento. Puoi cercare anche una creatura di un tipo specifico (per esempio un umano o un unicorno) purché ne abbia vista una da vicino, entro l'ultimo anno: in quel caso percepisci la creatura di quel tipo più vicina. L'incantesimo non può localizzare una creatura se acqua corrente larga almeno 3 m separa te da lei.","upcast":"Nessun potenziamento con slot di livello superiore: l'effetto resta lo stesso."},"Punizione stordente":{"castingTime":"Azione bonus","range":"Sé","components":"V","duration":"Concentrazione, fino a 1 minuto","save":"Saggezza (per evitare l'effetto)","effect":"Il prossimo attacco in mischia con arma che colpisce prima che l'incantesimo finisca infligge 4d6 danni psichici extra e stordisce la mente del bersaglio: se fallisce il tiro salvezza su Saggezza, fino alla fine del suo turno successivo ha svantaggio ai tiri per colpire e alle prove di caratteristica e non può usare reazioni. Se supera il tiro, subisce solo i danni.","upcast":"Con uno slot di livello superiore i danni psichici aumentano di 1d6 per ogni livello dello slot oltre il 4°."},"Libertà di movimento":{"castingTime":"Azione","range":"Tocco","components":"V, S, M (una cinghia di cuoio legata al braccio o a un'altra appendice)","duration":"1 ora","save":"—","effect":"Tocchi una creatura consenziente: per la durata il suo movimento non è impedito dal terreno difficile e incantesimi ed effetti magici non possono ridurre la sua velocità né paralizzarla o trattenerla. Può spendere 1,5 m di movimento per sfuggire automaticamente a restrizioni non magiche, come manette o la presa di una creatura. Sott'acqua si muove e attacca senza le consuete penalità. Incantesimo di giuramento: sempre preparato dal livello 13.","upcast":"Nessun potenziamento con slot di livello superiore: l'effetto resta lo stesso."},"Guardiano della fede":{"castingTime":"Azione","range":"9 m","components":"V","duration":"8 ore","save":"Destrezza (per dimezzare i danni)","effect":"Un grande guardiano spettrale appare in uno spazio libero a tua scelta entro gittata e vi resta per la durata, senza bisogno di concentrazione. Ogni creatura ostile che si muove per la prima volta in un turno entro 3 m dal guardiano, o vi termina il turno, deve superare un tiro salvezza su Destrezza: se fallisce subisce 20 danni radianti, se riesce la metà. Dopo aver inflitto complessivamente 60 danni, il guardiano scompare. Ottimo per presidiare una porta o un corridoio. Incantesimo di giuramento: sempre preparato dal livello 13.","upcast":"Nessun potenziamento con slot di livello superiore: l'effetto resta lo stesso."},"Punizione esiliante":{"castingTime":"Azione bonus","range":"Sé","components":"V","duration":"Concentrazione, fino a 1 minuto","save":"— (esilio automatico sotto i 50 PF)","effect":"Il prossimo attacco in mischia con arma che colpisce prima che l'incantesimo finisca infligge 5d10 danni da forza extra. Se il bersaglio ha 50 punti ferita o meno dopo il colpo, viene bandito su un semipiano innocuo finché dura l'incantesimo, senza tiro salvezza; quando l'incantesimo termina ricompare nello spazio che occupava o nel più vicino libero. In pratica rimuove dal combattimento un nemico già ferito.","upcast":"Con uno slot di livello superiore i danni da forza aumentano di 1d10 per ogni livello dello slot oltre il 5° (il paladino arriva al massimo agli slot di 5°, quindi per te resta 5d10)."},"Cerchio di potere":{"castingTime":"Azione","range":"Sé (sfera di 9 m di raggio)","components":"V","duration":"Concentrazione, fino a 10 minuti","save":"—","effect":"Energia divina ti circonda in una sfera di 9 m di raggio che si muove con te. Finché dura, le creature amichevoli nella sfera hanno vantaggio ai tiri salvezza contro incantesimi e altri effetti magici. Inoltre, se un effetto permette un tiro salvezza per subire solo metà danni, chi è nella sfera e supera il tiro non subisce danni, e chi lo fallisce ne subisce solo la metà. È la difesa definitiva del party contro i grandi incantesimi ad area.","upcast":"Nessun potenziamento con slot di livello superiore: l'effetto resta lo stesso."},"Onda distruttiva":{"castingTime":"Azione","range":"Sé (raggio di 9 m)","components":"V","duration":"Istantanea","save":"Costituzione (per dimezzare e non cadere)","effect":"Colpisci il suolo liberando un'onda di energia divina: ogni creatura a tua scelta entro 9 m da te deve superare un tiro salvezza su Costituzione. Chi fallisce subisce 5d6 danni da tuono più 5d6 danni radianti o necrotici (scegli tu il tipo quando lanci) e cade prono; chi riesce subisce la metà dei danni e resta in piedi. Puoi risparmiare gli alleati, quindi è sicura da usare in mezzo alla mischia.","upcast":"Nessun potenziamento con slot di livello superiore: l'effetto resta lo stesso."},"Dissolvi il bene e il male":{"castingTime":"Azione","range":"Sé","components":"V, S, M (acqua santa o polvere d'argento e ferro)","duration":"Concentrazione, fino a 1 minuto","save":"Carisma (per l'esilio); attacco con incantesimo (per spezzare un incantamento)","effect":"Per la durata, aberrazioni, celestiali, elementali, fate, immondi e non morti hanno svantaggio ai tiri per colpire contro di te e non possono affascinarti, spaventarti o possederti. Inoltre puoi porre fine all'incantesimo in uno di due modi: con un'azione, tocchi una creatura affascinata, spaventata o posseduta da una di queste creature con un attacco con incantesimo in mischia per spezzare l'effetto che la controlla; oppure, con un'azione, forzi una creatura di quei tipi originaria di un altro piano entro 1,5 m a un tiro salvezza su Carisma: se fallisce viene bandita sul suo piano d'origine. In entrambi i casi l'incantesimo termina.","upcast":"Nessun potenziamento con slot di livello superiore: l'effetto resta lo stesso."},"Costrizione":{"castingTime":"1 minuto","range":"18 m","components":"V","duration":"30 giorni","save":"Saggezza","effect":"Imponi a una creatura entro gittata un compito da svolgere o un divieto da rispettare, descritto in modo chiaro: se fallisce il tiro salvezza su Saggezza, resta affascinata da te finché dura l'incantesimo e deve obbedire. Ogni volta che agisce in modo contrario al comando subisce 5d10 danni psichici, al massimo una volta al giorno. Un comando evidentemente suicida viene ignorato. L'incantesimo termina se il compito viene completato, e può essere rimosso da Rimuovi maledizione, Ristorare superiore o Desiderio.","upcast":"Con uno slot di livello superiore la durata si allunga enormemente: un anno con slot di 6°, dieci anni con slot di 7°, fino a diventare permanente con slot di 9° (oltre la portata del paladino, che si ferma agli slot di 5°)."},"Ristorare superiore":{"castingTime":"Azione bonus","range":"Tocco","components":"V, S, M (polvere di diamante del valore di almeno 100 mo, consumata)","duration":"Istantanea","save":"—","effect":"Tocchi una creatura e rimuovi uno di questi effetti, a tua scelta: un livello di affaticamento; la condizione affascinato o pietrificato; una maledizione, incluso il legame con un oggetto magico maledetto; una riduzione di un punteggio di caratteristica; una riduzione dei punti ferita massimi. È la versione potente di Ristorare inferiore, per i danni che altrimenti durerebbero giorni.","upcast":"Nessun potenziamento con slot di livello superiore: l'effetto resta lo stesso."},"Rianimare i morti":{"castingTime":"1 ora","range":"Tocco","components":"V, S, M (un diamante del valore di almeno 500 mo, consumato)","duration":"Istantanea","save":"—","effect":"Riporti in vita una creatura morta da non più di 10 giorni, purché la sua anima sia libera e consenziente a tornare. Ritorna con 1 punto ferita; veleni e malattie non magiche vengono neutralizzati e le ferite mortali si chiudono, ma le parti del corpo mancanti non vengono ripristinate, quindi il corpo deve essere sostanzialmente integro. Tornare dalla morte lascia il segno: per alcuni giorni la creatura ha una penalità di −4 a tiri per colpire, tiri salvezza e prove di caratteristica, che diminuisce di 1 dopo ogni riposo lungo. Non funziona sui non morti.","upcast":"Nessun potenziamento con slot di livello superiore: l'effetto resta lo stesso."},"Evoca celestiale":{"castingTime":"Azione","range":"27 m","components":"V, S, M (una reliquia del valore di almeno 500 mo)","duration":"Concentrazione, fino a 1 ora","save":"— (lo spirito usa i tuoi bonus)","effect":"Evochi uno spirito celestiale in uno spazio libero entro gittata, scegliendone la forma: Vendicatore, un guerriero alato che colpisce con armi radianti anche a distanza, o Difensore, più resistente e capace di proteggere e sostenere gli alleati. Lo spirito è amichevole verso te e i tuoi compagni, agisce nel tuo turno subito dopo di te, obbedisce ai tuoi comandi verbali e usa la tua CD e il tuo bonus di attacco con incantesimo per le sue capacità. Scompare quando scende a 0 punti ferita o perdi la concentrazione. Le sue statistiche crescono con il livello dello slot usato.","upcast":"Con uno slot di livello superiore lo spirito celestiale è più potente: punti ferita, danni e difese aumentano in base al livello dello slot (per te, al massimo slot di 5°)."},"Comunione":{"castingTime":"1 minuto (rituale possibile)","range":"Sé","components":"V, S, M (incenso e una fiala di acqua santa o profana)","duration":"Istantanea","save":"—","effect":"Entri in contatto con la tua divinità o un suo messaggero e poni fino a tre domande a cui si può rispondere con un sì o un no. Ricevi risposte corrette, ma gli esseri divini non sono onniscienti: «incerto» è una risposta possibile, e a volte la risposta è una breve frase quando un sì o un no risulterebbe fuorviante. Se lanci di nuovo l'incantesimo prima di un riposo lungo, c'è una probabilità crescente (25% per ogni lancio extra) di non ricevere risposta. Come rituale richiede 10 minuti in più ma non consuma lo slot. Incantesimo di giuramento: sempre preparato dal livello 17.","upcast":"Nessun potenziamento con slot di livello superiore: l'effetto resta lo stesso."},"Colpo infuocato":{"castingTime":"Azione","range":"18 m","components":"V, S, M (un pizzico di zolfo)","duration":"Istantanea","save":"Destrezza (per dimezzare)","effect":"Una colonna di fuoco divino piomba su un punto entro gittata: ogni creatura in un cilindro di 3 m di raggio e 12 m di altezza deve superare un tiro salvezza su Destrezza. Chi fallisce subisce 5d6 danni da fuoco più 5d6 danni radianti; chi riesce subisce la metà. Il fuoco incendia gli oggetti infiammabili nell'area che non vengono indossati o trasportati. Metà dei danni è radiante, quindi colpisce anche creature resistenti al fuoco. Incantesimo di giuramento: sempre preparato dal livello 17.","upcast":"Con uno slot di livello superiore i danni aumentano di 1d6 per ogni livello dello slot oltre il 5°, da assegnare al fuoco o al radiante (il paladino si ferma agli slot di 5°, quindi per te resta 5d6 + 5d6)."}};
const MAGIC_CATALOG = [{"id":"spezzamontagne","name":"Spezzamontagne di Granito Primordiale","kind":"Oggetto magico","typeLine":"Arma magica · Maglio a due mani (arma da mischia da guerra) · 2d6 danni contundenti · Pesante, Due Mani","rarity":"Raro","attunement":"Richiede sintonizzazione","description":"Imponente maglio cerimoniale forgiato in granito scuro e ossidiana, inciso con rune naniche che pulsano di una fredda luce dorata. Testa pesante e finiture in ferro grezzo: apparteneva al Re di Pietra. È anche nella tabella degli attacchi.","bonuses":["Impatto Sismico: +1 ai tiri per colpire e ai tiri per i danni con quest'arma.","Al colpo critico l'impatto scuote il terreno: il bersaglio e ogni creatura di taglia Media o inferiore entro 1,5 m devono superare un tiro salvezza su Forza CD 14 o cadere Prone.","Stasera della Montagna: impugnato a due mani, la pelle si indurisce come pietra grezza: +1 alla Classe Armatura e Vantaggio ai tiri salvezza contro effetti che spingono o fanno cadere Prono."],"maluses":["Peso dell'Etiandio: velocità ridotta di 1,5 m finché il maglio è impugnato o portato in spalla.","Prove di Destrezza (Acrobazia e Furtività) con Svantaggio mentre l'arma è sintonizzata, per il tintinnio litico e l'ingombro."]},{"id":"sigillo-firmamento","name":"Sigillo del Firmamento Sacro","kind":"Oggetto magico","typeLine":"Anello / gioiello · Sintonizzato con Irath","rarity":"Leggendario","attunement":"Richiede sintonizzazione da parte di un Paladino","defaultAttuned":true,"description":"Anello maestoso in titanio dorato e platino sacro: diamanti e zaffiri ricreano la mappa di una costellazione antica e sul castone risplende un grande diamante stellare a nove sfaccettature, come il cuore di una stella nascente. Emana calore confortante per i puri di cuore e un'aura di maestà cosmica.","bonuses":["Volontà della Stella Guida: +2 al Carisma e +2 alla Forza.","Grazia del Giudizio Celestiale: +2 a tutti i tiri salvezza.","Pilastro della Supernova Divina: Irath leva la mano inanellata e una colonna di luce cosmica larga 12 m piove su di lui e sull'area circostante. Tutte le creature nell'area subiscono 5d8 danni radiosi + 3d8 danni da fuoco; tiro salvezza su Costituzione (CD 8 + competenza + modificatore di Carisma) per dimezzare. In caso di fallimento: accecate per 1 minuto e Prone, e i residui luminosi impediscono di diventare invisibili."],"maluses":[],"charges":{"label":"Pilastro della Supernova Divina (usi al giorno = mod. Carisma)","max":"carisma","recharge":"lungo"}},{"id":"bracciali-duna","name":"Bracciali Protettivi del Guerriero di Duna","kind":"Oggetto magico","typeLine":"Paramani in metallo brunito · Edizione La Compagnia dei Sette","rarity":"Non comune","attunement":"Sintonizzazione non indicata","description":"Robusti paramani in metallo brunito progettati per deviare i colpi di striscio durante i duelli corpo a corpo.","bonuses":["Esplorazione: +1 alle prove di Destrezza (Rapidità di Mano) per manipolare meccanismi o disinnescare trappole semplici.","Combattimento: +1 ai tiri per colpire con attacchi disarmati o armi leggere in mischia."],"maluses":[]},{"id":"pettorale-corteccia","name":"Pettorale di Corteccia Antica","kind":"Oggetto magico","typeLine":"Protezione toracica in legno fossile e metallo brunito · Edizione La Compagnia dei Sette","rarity":"Raro","attunement":"Sintonizzazione non indicata","description":"Robusta protezione toracica modellata su legno fossile e metallo brunito, rigida e resistente agli urti dei predatori silvani.","bonuses":["+1 alla Classe Armatura.","+1 ai tiri salvezza su Costituzione."],"maluses":[]},{"id":"bastione-sacrificio","name":"Bastione del Sacrificio Eterno","kind":"Oggetto magico","typeLine":"Alabarda in basalto con occhio scolpito e incastonato","rarity":"Oggetto unico della campagna","attunement":"Sintonizzazione non indicata","description":"Alabarda intagliata in un pezzo unico di solido basalto, dalla lucentezza scura e compatta. Sulla sommità un occhio scolpito e incastonato guarda costantemente in ogni direzione, infondendo vigile protezione.","bonuses":["Visione Perimetrale: i nemici non possono ottenere Vantaggio ai tiri per colpire contro Irath o gli alleati entro 1,5 m da lui.","Monolite del Custode (azione bonus, 1 carica per riposo lungo): piantando il calcio di basalto nel terreno, l'occhio si chiude e si crea una barriera invisibile di raggio 3 m per 3 round. Gli alleati nella zona riducono di 1d6 i danni da attacchi a distanza e magici. Termina se l'alabarda viene rimossa dal suolo."],"maluses":["-2 permanente a tutti i tiri relativi alla vista — non più applicato da quando Irath ha l'occhio/gemma di Lendys (ora vede).","Durante il Monolite del Custode Irath è immobile: non può attaccare, muoversi o compiere reazioni."],"charges":{"label":"Monolite del Custode","max":1,"recharge":"lungo"}},{"id":"astro-ghiaccio-ardente","name":"L'Astro di Ghiaccio Ardente","kind":"Oggetto magico","typeLine":"Arma magica · Base spada lunga · Fiamme azzurre spettrali che sottraggono calore","rarity":"Oggetto unico della campagna","attunement":"Sintonizzazione non indicata","description":"Le fiamme che emana sono di un azzurro spettrale e, invece di emettere calore, sottraggono energia all'ambiente circostante.","bonuses":["Condanna del Gelo Fatidico: gli attacchi a segno infliggono 1d6 danni extra da freddo. Con Punizione Divina puoi convertire tutto il danno radiante in danno da freddo: la velocità del bersaglio è ridotta di 3 m fino all'inizio del tuo prossimo turno.","Aura della Cripta Solare: luce fioca in un raggio di 6 m; Irath e gli alleati in questa luce hanno Vantaggio ai tiri salvezza contro l'essere spaventati.","Rancore di Shurruth (1 per riposo breve): colpendo una creatura, esplosione di fiamme fredde; il bersaglio deve superare un tiro salvezza su Costituzione o essere Incapacitato fino alla fine del suo turno successivo."],"maluses":["Fame d'Essenza: entrando in combattimento e sguainando l'arma, 1d4 danni necrotici che non possono essere ridotti in alcun modo.","Luminosità Traditrice: Svantaggio alle prove di Furtività basate sulla vista e niente beneficio della copertura dell'oscurità mentre l'arma è impugnata."],"charges":{"label":"Rancore di Shurruth","max":1,"recharge":"breve"}},{"id":"medaglione-drago-spinato","name":"Medaglione del Drago Spinato","kind":"Oggetto magico","typeLine":"Medaglione · Cuore di Cenere","rarity":"Oggetto unico della campagna","attunement":"Sintonizzazione non indicata","description":"Il Cuore di Cenere pulsa di un calore confortante, impermeabile al calore estremo: è l'amuleto della sacra stirpe dei Draghi Spinati, ritrovato nello scrigno di famiglia.","bonuses":["Resistenza ai danni da fuoco.","Risolutezza Ancestrale: ignora completamente gli effetti di paura o charme di origine magica."],"maluses":["Peso della Stirpe: non può ritirarsi o fuggire da un combattimento finché non ha inferto almeno un colpo o subito una ferita significativa.","Presenza Intimidatoria: Svantaggio a Persuasione e Inganno; voce e portamento trasudano una superiorità che irrita o mette in soggezione."]},{"id":"drago-senza-ali","name":"Drago senza Ali","kind":"Tratto speciale","typeLine":"Tratto di lore/carattere","rarity":"Tratto di campagna","attunement":null,"description":"Le ali da drago di Irath sono state recise dal collasso planare del portale di Valerius, lasciando cicatrici fresche marchiate dal fuoco. Un drago senza ali è un simbolo potente.","bonuses":["Vantaggio in tutte le prove di caratteristica in cui conta la sua presenza fisica (es. Carisma / Intimidazione / Persuasione)."],"maluses":[],"defaultNote":"Nota: questo tratto entra in tensione con il Volo Draconico ancora in scheda (10 minuti, 1 uso per riposo lungo). Nulla è stato rimosso: da chiarire col DM quale vale."}];
/* Descrizioni inventario dal manuale condiviso (SRD 5.2.1 italiano): testi originali,
   ricerca per nome normalizzato con alias. Generato insieme a oggetti-descrizioni.ts dello Space. */
const ITEM_DESCRIPTIONS = {"razioni giornaliere": {"title": "Razioni giornaliere", "type": "Consumabile · cibo da viaggio", "desc": "Cibo conservabile per una giornata di viaggio: carne secca, frutta secca, gallette e frutta a guscio. Una razione copre il fabbisogno alimentare di un giorno; restare senza cibo espone ai rischi del digiuno e della malnutrizione. Con 100 razioni Irath ha scorte per mesi, ma ogni razione pesa circa 1 kg: in totale sono circa 100 kg, da trasportare su cavalcatura o in accampamento, non sulle spalle.", "uso": "Si consuma durante la giornata o al riposo; nessuna azione richiesta in combattimento. Segna −1 alla quantità per ogni giorno di viaggio.", "facts": "Peso circa 1 kg l'una · valore di listino 5 ma (0,5 mo)"}, "razioni": {"title": "Razioni giornaliere", "type": "Consumabile · cibo da viaggio", "desc": "Cibo conservabile per una giornata di viaggio: carne secca, frutta secca, gallette e frutta a guscio. Una razione copre il fabbisogno alimentare di un giorno; restare senza cibo espone ai rischi del digiuno e della malnutrizione. Con 100 razioni Irath ha scorte per mesi, ma ogni razione pesa circa 1 kg: in totale sono circa 100 kg, da trasportare su cavalcatura o in accampamento, non sulle spalle.", "uso": "Si consuma durante la giornata o al riposo; nessuna azione richiesta in combattimento. Segna −1 alla quantità per ogni giorno di viaggio.", "facts": "Peso circa 1 kg l'una · valore di listino 5 ma (0,5 mo)"}, "tenda 2 persone": {"title": "Tenda (2 persone)", "type": "Accampamento · riparo", "desc": "Tenda da campo in cui possono dormire al massimo due creature di taglia Piccola o Media. Ripara da pioggia, vento e sguardi indiscreti durante i riposi lunghi all'aperto; non offre protezione reale da freddo estremo o attacchi, quindi va combinata con giaciglio e coperta e montata in un posto difendibile.", "uso": "Montaggio e smontaggio fuori combattimento, in pochi minuti; pioli e tiranti si fissano con il martello. Utile anche come riparo improvvisato per feriti o prigionieri.", "facts": "Peso 10 kg · valore di listino 2 mo"}, "tenda": {"title": "Tenda (2 persone)", "type": "Accampamento · riparo", "desc": "Tenda da campo in cui possono dormire al massimo due creature di taglia Piccola o Media. Ripara da pioggia, vento e sguardi indiscreti durante i riposi lunghi all'aperto; non offre protezione reale da freddo estremo o attacchi, quindi va combinata con giaciglio e coperta e montata in un posto difendibile.", "uso": "Montaggio e smontaggio fuori combattimento, in pochi minuti; pioli e tiranti si fissano con il martello. Utile anche come riparo improvvisato per feriti o prigionieri.", "facts": "Peso 10 kg · valore di listino 2 mo"}, "strumenti da fabbro": {"title": "Strumenti da fabbro", "type": "Strumenti da artigiano · caratteristica: Forza", "desc": "Set completo da forgia: martelli, pinze, scalpelli e attrezzi per lavorare il metallo. Con competenza negli strumenti si aggiunge il bonus di competenza alle prove che li usano (e vantaggio se si ha anche competenza nell'abilità della prova). Servono per creare e riparare armi da mischia, armature medie e pesanti, triboli, spuntoni di ferro, catene, piedi di porco, rampini, sfere metalliche e pentole di ferro: insieme al carbone e agli scarti metallici permettono a Irath di mantenere e riparare il proprio equipaggiamento.", "uso": "Azione di Utilizzo per forzare l'apertura di una porta o di un contenitore: prova di Forza con CD 20. Creazione e riparazioni richiedono tempo, una forgia o almeno un fuoco adeguato e materiali.", "facts": "Peso 4 kg · valore di listino 20 mo"}, "paio di borse da sella": {"title": "Paio di borse da sella", "type": "Cavalcatura · trasporto", "desc": "Due borse appese ai fianchi della sella, una per lato, per trasportare provviste e attrezzi sulla cavalcatura senza caricarli sulle spalle. Sono il posto naturale per razioni, otre, acciarino e piccoli strumenti: il peso lo porta l'animale, che ha una capacità di trasporto molto superiore a quella di un personaggio. Vanno bilanciate tra i due lati e chiuse bene prima di galoppare o combattere in sella.", "uso": "Si fissano alla sella da galoppo; riporre o prendere un oggetto dalle borse in combattimento richiede in genere l'azione di Utilizzo, a discrezione del DM.", "facts": "Valore di listino 4 mo · peso non indicato nel manuale SRD"}, "borse da sella": {"title": "Paio di borse da sella", "type": "Cavalcatura · trasporto", "desc": "Due borse appese ai fianchi della sella, una per lato, per trasportare provviste e attrezzi sulla cavalcatura senza caricarli sulle spalle. Sono il posto naturale per razioni, otre, acciarino e piccoli strumenti: il peso lo porta l'animale, che ha una capacità di trasporto molto superiore a quella di un personaggio. Vanno bilanciate tra i due lati e chiuse bene prima di galoppare o combattere in sella.", "uso": "Si fissano alla sella da galoppo; riporre o prendere un oggetto dalle borse in combattimento richiede in genere l'azione di Utilizzo, a discrezione del DM.", "facts": "Valore di listino 4 mo · peso non indicato nel manuale SRD"}, "sella da galoppo": {"title": "Sella da galoppo", "type": "Cavalcatura · finimenti", "desc": "Sella leggera da viaggio e da corsa, completa di morso, briglia, redini e finimenti necessari per cavalcare. È pensata per la velocità e i lunghi spostamenti: a differenza della sella militare non conferisce vantaggio alle prove per non farsi disarcionare, e per creature acquatiche o volanti servirebbe una sella esotica. A essa si agganciano le borse da sella.", "uso": "Si monta sulla cavalcatura fuori combattimento; salire e scendere di sella costa metà del movimento, secondo le regole di combattimento in sella.", "facts": "Peso 12,5 kg · valore di listino 10 mo"}, "sella": {"title": "Sella da galoppo", "type": "Cavalcatura · finimenti", "desc": "Sella leggera da viaggio e da corsa, completa di morso, briglia, redini e finimenti necessari per cavalcare. È pensata per la velocità e i lunghi spostamenti: a differenza della sella militare non conferisce vantaggio alle prove per non farsi disarcionare, e per creature acquatiche o volanti servirebbe una sella esotica. A essa si agganciano le borse da sella.", "uso": "Si monta sulla cavalcatura fuori combattimento; salire e scendere di sella costa metà del movimento, secondo le regole di combattimento in sella.", "facts": "Peso 12,5 kg · valore di listino 10 mo"}, "giaciglio": {"title": "Giaciglio", "type": "Accampamento · riposo", "desc": "Sacco a pelo imbottito in cui può dormire una creatura di taglia Piccola o Media. Chi dorme nel giaciglio supera automaticamente i tiri salvezza contro il freddo estremo: nelle notti gelide della Distesa di Glacis è la differenza tra un riposo lungo tranquillo e una notte di sofferenza. Si arrotola e si lega allo zaino o alla sella.", "uso": "Si stende al momento del riposo, meglio dentro la tenda; nessuna azione in combattimento.", "facts": "Peso 3,5 kg · valore di listino 1 mo"}, "coperta": {"title": "Coperta", "type": "Accampamento · riposo", "desc": "Coperta pesante da viaggio. Finché Irath vi è avvolto, ha vantaggio ai tiri salvezza contro il freddo estremo; combinata con il giaciglio (che quei tiri li fa superare automaticamente) rende le notti all'aperto molto più sicure. Torna utile anche per coprire un ferito, avvolgere oggetti fragili o improvvisare una barella con due pali.", "uso": "Si usa durante il riposo o per proteggere qualcuno dal freddo; nessuna azione richiesta.", "facts": "Peso 1,5 kg · valore di listino 5 ma"}, "otre per l acqua": {"title": "Otre per l'acqua", "type": "Accampamento · contenitore", "desc": "Contenitore flessibile in pelle con capacità di 2 litri, abbastanza per la razione d'acqua giornaliera di una persona. Bere troppo poco espone al rischio di disidratazione, soprattutto nel deserto di Solis: l'otre va riempito a ogni fonte e tenuto nelle borse da sella o a portata di mano.", "uso": "Bere è gratuito fuori combattimento; in combattimento prendere e usare un oggetto del genere richiede in genere l'azione di Utilizzo.", "facts": "Peso 2,5 kg da pieno · valore di listino 2 ma"}, "otre": {"title": "Otre per l'acqua", "type": "Accampamento · contenitore", "desc": "Contenitore flessibile in pelle con capacità di 2 litri, abbastanza per la razione d'acqua giornaliera di una persona. Bere troppo poco espone al rischio di disidratazione, soprattutto nel deserto di Solis: l'otre va riempito a ogni fonte e tenuto nelle borse da sella o a portata di mano.", "uso": "Bere è gratuito fuori combattimento; in combattimento prendere e usare un oggetto del genere richiede in genere l'azione di Utilizzo.", "facts": "Peso 2,5 kg da pieno · valore di listino 2 ma"}, "acciarino e pietra focaia": {"title": "Acciarino e pietra focaia", "type": "Accampamento · fuoco", "desc": "Piccolo contenitore per accendere il fuoco: acciarino, pietra focaia e materiale combustibile, di solito stracci essiccati e bagnati d'olio. È lo strumento base per falò, torce e lampade a ogni accampamento, e per dare fuoco a materiale infiammabile quando serve un diversivo o un'arma improvvisata.", "uso": "Azione bonus per accendere una candela, una lampada, una lanterna, una torcia o altro materiale infiammabile; accendere un fuoco di altro tipo richiede 1 minuto.", "facts": "Peso 0,5 kg · valore di listino 5 ma"}, "acciarino con pietra focaia": {"title": "Acciarino e pietra focaia", "type": "Accampamento · fuoco", "desc": "Piccolo contenitore per accendere il fuoco: acciarino, pietra focaia e materiale combustibile, di solito stracci essiccati e bagnati d'olio. È lo strumento base per falò, torce e lampade a ogni accampamento, e per dare fuoco a materiale infiammabile quando serve un diversivo o un'arma improvvisata.", "uso": "Azione bonus per accendere una candela, una lampada, una lanterna, una torcia o altro materiale infiammabile; accendere un fuoco di altro tipo richiede 1 minuto.", "facts": "Peso 0,5 kg · valore di listino 5 ma"}, "acciarino": {"title": "Acciarino e pietra focaia", "type": "Accampamento · fuoco", "desc": "Piccolo contenitore per accendere il fuoco: acciarino, pietra focaia e materiale combustibile, di solito stracci essiccati e bagnati d'olio. È lo strumento base per falò, torce e lampade a ogni accampamento, e per dare fuoco a materiale infiammabile quando serve un diversivo o un'arma improvvisata.", "uso": "Azione bonus per accendere una candela, una lampada, una lanterna, una torcia o altro materiale infiammabile; accendere un fuoco di altro tipo richiede 1 minuto.", "facts": "Peso 0,5 kg · valore di listino 5 ma"}, "rampino": {"title": "Rampino", "type": "Strumenti · scalata", "desc": "Gancio di ferro a più punte da lanciare verso una ringhiera, una sporgenza o un altro appiglio. Legato a una corda diventa una via di scalata per mura, scogliere e tetti; può anche agganciare oggetti lontani o trascinare qualcosa verso di sé.", "uso": "Azione di Utilizzo per lanciarlo verso un appiglio entro 15 metri: prova di Destrezza (Acrobazia) CD 13 perché faccia presa. Poi ci si arrampica lungo la corda legata al gancio.", "facts": "Peso 2 kg · valore di listino 2 mo"}, "piede di porco": {"title": "Piede di porco", "type": "Strumenti · leva", "desc": "Barra di ferro con estremità a leva, pensata per forzare porte, casse, coperchi e grate. Usandolo, Irath ha vantaggio alle prove di Forza in cui è possibile applicare la sua leva: è lo strumento classico per aprire ciò che è chiuso, incastrato o inchiodato, anche se raramente in silenzio.", "uso": "Si impugna a due mani e si fa leva: vantaggio alla prova di Forza pertinente; in combattimento forzare qualcosa richiede in genere l'azione di Utilizzo.", "facts": "Peso 2,5 kg · valore di listino 2 mo"}, "carbone e scarti metallici per la forgia": {"title": "Carbone e scarti metallici (per la forgia)", "type": "Strumenti · materiali da artigiano", "desc": "Combustibile e metallo di recupero per lavorare alla forgia con gli strumenti da fabbro: riparare lame e armature, raddrizzare punte, rifare chiodi, spuntoni e piccoli pezzi di ricambio. Non è un oggetto del manuale con regole proprie: è materiale di consumo, e quanto basta per un lavoro dipende dal DM e da ciò che Irath vuole creare o riparare.", "uso": "Si consuma durante lavori di forgia e riparazione con gli strumenti da fabbro, in tempi di riposo o in una fucina.", "facts": "Valore registrato in scheda: 5 mo · peso non indicato"}, "carbone e scarti metallici": {"title": "Carbone e scarti metallici (per la forgia)", "type": "Strumenti · materiali da artigiano", "desc": "Combustibile e metallo di recupero per lavorare alla forgia con gli strumenti da fabbro: riparare lame e armature, raddrizzare punte, rifare chiodi, spuntoni e piccoli pezzi di ricambio. Non è un oggetto del manuale con regole proprie: è materiale di consumo, e quanto basta per un lavoro dipende dal DM e da ciò che Irath vuole creare o riparare.", "uso": "Si consuma durante lavori di forgia e riparazione con gli strumenti da fabbro, in tempi di riposo o in una fucina.", "facts": "Valore registrato in scheda: 5 mo · peso non indicato"}, "carbone": {"title": "Carbone e scarti metallici (per la forgia)", "type": "Strumenti · materiali da artigiano", "desc": "Combustibile e metallo di recupero per lavorare alla forgia con gli strumenti da fabbro: riparare lame e armature, raddrizzare punte, rifare chiodi, spuntoni e piccoli pezzi di ricambio. Non è un oggetto del manuale con regole proprie: è materiale di consumo, e quanto basta per un lavoro dipende dal DM e da ciò che Irath vuole creare o riparare.", "uso": "Si consuma durante lavori di forgia e riparazione con gli strumenti da fabbro, in tempi di riposo o in una fucina.", "facts": "Valore registrato in scheda: 5 mo · peso non indicato"}, "specchio d acciaio": {"title": "Specchio d'acciaio", "type": "Strumenti · esplorazione", "desc": "Specchio portatile in acciaio lucidato, infrangibile a differenza del vetro. Serve per la cura della persona, ma in avventura è soprattutto uno strumento di esplorazione: sbirciare dietro gli angoli e oltre le porte senza esporsi, controllare sopra la testa o dietro le spalle, e riflettere la luce del sole per inviare segnali a distanza.", "uso": "Si impugna in una mano; usarlo per osservare con cautela è parte dell'esplorazione, in combattimento può richiedere l'azione di Utilizzo a discrezione del DM.", "facts": "Peso 0,25 kg · valore di listino 5 mo"}, "specchio": {"title": "Specchio d'acciaio", "type": "Strumenti · esplorazione", "desc": "Specchio portatile in acciaio lucidato, infrangibile a differenza del vetro. Serve per la cura della persona, ma in avventura è soprattutto uno strumento di esplorazione: sbirciare dietro gli angoli e oltre le porte senza esporsi, controllare sopra la testa o dietro le spalle, e riflettere la luce del sole per inviare segnali a distanza.", "uso": "Si impugna in una mano; usarlo per osservare con cautela è parte dell'esplorazione, in combattimento può richiedere l'azione di Utilizzo a discrezione del DM.", "facts": "Peso 0,25 kg · valore di listino 5 mo"}, "spuntoni di ferro": {"title": "Spuntoni di ferro", "type": "Strumenti · fissaggio", "desc": "Chiodi di ferro robusti, venduti in gruppi di dieci. Conficcati con un martello nel legno, nel terreno o in materiali simili, servono per bloccare una porta (incuneandola o inchiodandola), fissare una corda o una catena per scalare o calarsi, ancorare la tenda o creare appigli improvvisati.", "uso": "Azione di Utilizzo per conficcare uno spuntone con un oggetto contundente come il martello. Irath ne ha 10: segna −1 a ogni spuntone lasciato sul posto.", "facts": "Peso 2,5 kg per il gruppo di dieci · valore di listino 1 mo per dieci (0,1 mo l'uno)"}, "spuntoni": {"title": "Spuntoni di ferro", "type": "Strumenti · fissaggio", "desc": "Chiodi di ferro robusti, venduti in gruppi di dieci. Conficcati con un martello nel legno, nel terreno o in materiali simili, servono per bloccare una porta (incuneandola o inchiodandola), fissare una corda o una catena per scalare o calarsi, ancorare la tenda o creare appigli improvvisati.", "uso": "Azione di Utilizzo per conficcare uno spuntone con un oggetto contundente come il martello. Irath ne ha 10: segna −1 a ogni spuntone lasciato sul posto.", "facts": "Peso 2,5 kg per il gruppo di dieci · valore di listino 1 mo per dieci (0,1 mo l'uno)"}, "martello": {"title": "Martello", "type": "Strumenti · attrezzo", "desc": "Martello da lavoro, compagno inseparabile di spuntoni e pioli da tenda: conficca chiodi e pioli, raddrizza metallo, rompe piccole pietre e aiuta in ogni lavoro da fabbro o da accampamento. Non è un'arma da guerra come il martello da guerra o quello leggero: usato in combattimento sarebbe un'arma improvvisata.", "uso": "Si usa insieme agli spuntoni di ferro (azione di Utilizzo per conficcarli) e per i lavori di forgia e accampamento.", "facts": "Valore registrato in scheda: 1 mo · ingombro ridotto"}, "paio di manette di ferro": {"title": "Paio di manette di ferro", "type": "Strumenti · contenimento", "desc": "Manette di ferro con la loro chiave, per immobilizzare un prigioniero di taglia Piccola o Media. La creatura ammanettata ha svantaggio ai tiri per colpire; se le manette sono attaccate a una catena o a un gancio fissi in posizione, è anche trattenuta. Senza chiave, la serratura si può scassinare con gli arnesi da scasso (Destrezza, Rapidità di mano, CD 15).", "uso": "Azione di Utilizzo e prova di Destrezza (Rapidità di mano) CD 13 per bloccare una creatura non consenziente entro 1,5 metri che sia afferrata, incapacitata o trattenuta. Per liberarsi: Rapidità di mano CD 20 con un'azione, oppure rompere le manette con Forza (Atletica) CD 25.", "facts": "Peso 3 kg · valore di listino 2 mo"}, "manette": {"title": "Paio di manette di ferro", "type": "Strumenti · contenimento", "desc": "Manette di ferro con la loro chiave, per immobilizzare un prigioniero di taglia Piccola o Media. La creatura ammanettata ha svantaggio ai tiri per colpire; se le manette sono attaccate a una catena o a un gancio fissi in posizione, è anche trattenuta. Senza chiave, la serratura si può scassinare con gli arnesi da scasso (Destrezza, Rapidità di mano, CD 15).", "uso": "Azione di Utilizzo e prova di Destrezza (Rapidità di mano) CD 13 per bloccare una creatura non consenziente entro 1,5 metri che sia afferrata, incapacitata o trattenuta. Per liberarsi: Rapidità di mano CD 20 con un'azione, oppure rompere le manette con Forza (Atletica) CD 25.", "facts": "Peso 3 kg · valore di listino 2 mo"}, "ampolla di acqua santa": {"title": "Ampolla di acqua santa", "type": "Consumabile · arma contro immondi e non morti", "desc": "Ampolla di acqua benedetta, arma classica contro immondi e non morti: scagliata contro una di queste creature la brucia con danno radiante. È anche un componente materiale di incantesimi come Benedizione (acqua santa spruzzata), quindi può servire in entrambi i modi. L'ampolla si rompe all'impatto e si consuma.", "uso": "Quando Irath compie l'azione di Attacco, può sostituire uno dei suoi attacchi con il lancio dell'ampolla verso una creatura visibile entro 6 metri: tiro salvezza su Destrezza CD 8 + modificatore di Destrezza + bonus di competenza; se è un immondo o un non morto e fallisce, subisce 2d8 danni radiosi. Segna −1 alla quantità dopo l'uso.", "facts": "Peso 0,5 kg · valore di listino 25 mo"}, "acqua santa": {"title": "Ampolla di acqua santa", "type": "Consumabile · arma contro immondi e non morti", "desc": "Ampolla di acqua benedetta, arma classica contro immondi e non morti: scagliata contro una di queste creature la brucia con danno radiante. È anche un componente materiale di incantesimi come Benedizione (acqua santa spruzzata), quindi può servire in entrambi i modi. L'ampolla si rompe all'impatto e si consuma.", "uso": "Quando Irath compie l'azione di Attacco, può sostituire uno dei suoi attacchi con il lancio dell'ampolla verso una creatura visibile entro 6 metri: tiro salvezza su Destrezza CD 8 + modificatore di Destrezza + bonus di competenza; se è un immondo o un non morto e fallisce, subisce 2d8 danni radiosi. Segna −1 alla quantità dopo l'uso.", "facts": "Peso 0,5 kg · valore di listino 25 mo"}, "sacchetto di triboli sfere metalliche": {"title": "Sacchetto di triboli / sfere metalliche", "type": "Consumabile tattico · ostacolo", "desc": "Sacchetto con due classici ostacoli da spargere sul terreno. I triboli sono punte di ferro che feriscono chi li calpesta e ne fermano l'avanzata; le sfere metalliche rendono il pavimento scivoloso e fanno cadere proni chi vi entra. Entrambi coprono un'area e restano efficaci finché non vengono raccolti: ideali per proteggere una porta, una ritirata o il fianco del gruppo. Recuperarli richiede 10 minuti.", "uso": "Azione di Utilizzo per spargerli. Triboli: coprono 1,5 metri quadrati entro 1,5 metri; chi entra nell'area per la prima volta in un turno supera un tiro salvezza su Destrezza CD 15 o subisce 1 danno perforante e la sua velocità scende a 0 fino all'inizio del suo turno successivo. Sfere metalliche: coprono 3 metri quadrati entro 3 metri; tiro salvezza su Destrezza CD 10 o la creatura cade prona.", "facts": "Peso 1 kg · valore di listino 1 mo (ciascun tipo)"}, "triboli": {"title": "Sacchetto di triboli / sfere metalliche", "type": "Consumabile tattico · ostacolo", "desc": "Sacchetto con due classici ostacoli da spargere sul terreno. I triboli sono punte di ferro che feriscono chi li calpesta e ne fermano l'avanzata; le sfere metalliche rendono il pavimento scivoloso e fanno cadere proni chi vi entra. Entrambi coprono un'area e restano efficaci finché non vengono raccolti: ideali per proteggere una porta, una ritirata o il fianco del gruppo. Recuperarli richiede 10 minuti.", "uso": "Azione di Utilizzo per spargerli. Triboli: coprono 1,5 metri quadrati entro 1,5 metri; chi entra nell'area per la prima volta in un turno supera un tiro salvezza su Destrezza CD 15 o subisce 1 danno perforante e la sua velocità scende a 0 fino all'inizio del suo turno successivo. Sfere metalliche: coprono 3 metri quadrati entro 3 metri; tiro salvezza su Destrezza CD 10 o la creatura cade prona.", "facts": "Peso 1 kg · valore di listino 1 mo (ciascun tipo)"}, "sfere metalliche": {"title": "Sacchetto di triboli / sfere metalliche", "type": "Consumabile tattico · ostacolo", "desc": "Sacchetto con due classici ostacoli da spargere sul terreno. I triboli sono punte di ferro che feriscono chi li calpesta e ne fermano l'avanzata; le sfere metalliche rendono il pavimento scivoloso e fanno cadere proni chi vi entra. Entrambi coprono un'area e restano efficaci finché non vengono raccolti: ideali per proteggere una porta, una ritirata o il fianco del gruppo. Recuperarli richiede 10 minuti.", "uso": "Azione di Utilizzo per spargerli. Triboli: coprono 1,5 metri quadrati entro 1,5 metri; chi entra nell'area per la prima volta in un turno supera un tiro salvezza su Destrezza CD 15 o subisce 1 danno perforante e la sua velocità scende a 0 fino all'inizio del suo turno successivo. Sfere metalliche: coprono 3 metri quadrati entro 3 metri; tiro salvezza su Destrezza CD 10 o la creatura cade prona.", "facts": "Peso 1 kg · valore di listino 1 mo (ciascun tipo)"}, "pozione di cura": {"title": "Pozione di Cura (guarigione)", "type": "Oggetto magico consumabile · guarigione", "desc": "Fiala di fluido magico rosso che ripristina i punti ferita di chi la beve. È la cura d'emergenza più rapida a disposizione di Irath: non richiede slot né concentrazione e può rimettere in piedi un alleato a 0 punti ferita. Irath ne ha 2: segna −1 alla quantità a ogni uso.", "uso": "Azione bonus per berla o somministrarla a un'altra creatura entro 1,5 metri: chi la beve recupera 2d4 + 2 punti ferita.", "facts": "Peso 0,25 kg · valore di listino 50 mo"}, "pozione di guarigione": {"title": "Pozione di Cura (guarigione)", "type": "Oggetto magico consumabile · guarigione", "desc": "Fiala di fluido magico rosso che ripristina i punti ferita di chi la beve. È la cura d'emergenza più rapida a disposizione di Irath: non richiede slot né concentrazione e può rimettere in piedi un alleato a 0 punti ferita. Irath ne ha 2: segna −1 alla quantità a ogni uso.", "uso": "Azione bonus per berla o somministrarla a un'altra creatura entro 1,5 metri: chi la beve recupera 2d4 + 2 punti ferita.", "facts": "Peso 0,25 kg · valore di listino 50 mo"}, "corda": {"title": "Corda", "type": "Strumenti · scalata e legatura", "desc": "Matassa di corda robusta, di solito circa 15 metri: serve per scalare e calarsi (anche con il rampino), legare prigionieri e carichi, trainare, ancorare e improvvisare ponti o imbracature. Una creatura non consenziente si può legare solo se è afferrata, incapacitata o trattenuta; se le vengono legate le gambe resta trattenuta finché non si libera.", "uso": "Azione di Utilizzo per stringere un nodo con prova di Destrezza (Rapidità di mano) CD 10. La corda si può spezzare con Forza (Atletica) CD 20; per liberarsi da una legatura serve Destrezza (Acrobazia) CD 15 con un'azione.", "facts": "Peso 2,5 kg · valore di listino 1 mo"}, "abito da nobile dragoide e profumo": {"title": "Abito da Nobile Dragoide e Profumo", "type": "Background Nobile · abiti eleganti e profumo", "desc": "Abiti eleganti in stoffe pregiate con dettagli raffinati, degni del rango di Irath: alcuni eventi e luoghi consentono l'accesso solo a chi li indossa, e a corte fanno la differenza tra essere trattato da nobile o da avventuriero di passaggio. Il profumo, in ampolla da 120 millilitri, completa la presenza: dopo averlo applicato, per 1 ora Irath ha vantaggio alle prove di Carisma (Persuasione) per influenzare un umanoide indifferente entro 1,5 metri.", "uso": "Si indossa per occasioni sociali e ufficiali; il profumo si applica prima dell'incontro e il suo effetto dura 1 ora.", "facts": "Abiti eleganti: peso 3 kg, valore 15 mo · profumo: valore 5 mo"}, "abito da nobile": {"title": "Abito da Nobile Dragoide e Profumo", "type": "Background Nobile · abiti eleganti e profumo", "desc": "Abiti eleganti in stoffe pregiate con dettagli raffinati, degni del rango di Irath: alcuni eventi e luoghi consentono l'accesso solo a chi li indossa, e a corte fanno la differenza tra essere trattato da nobile o da avventuriero di passaggio. Il profumo, in ampolla da 120 millilitri, completa la presenza: dopo averlo applicato, per 1 ora Irath ha vantaggio alle prove di Carisma (Persuasione) per influenzare un umanoide indifferente entro 1,5 metri.", "uso": "Si indossa per occasioni sociali e ufficiali; il profumo si applica prima dell'incontro e il suo effetto dura 1 ora.", "facts": "Abiti eleganti: peso 3 kg, valore 15 mo · profumo: valore 5 mo"}, "abiti eleganti": {"title": "Abito da Nobile Dragoide e Profumo", "type": "Background Nobile · abiti eleganti e profumo", "desc": "Abiti eleganti in stoffe pregiate con dettagli raffinati, degni del rango di Irath: alcuni eventi e luoghi consentono l'accesso solo a chi li indossa, e a corte fanno la differenza tra essere trattato da nobile o da avventuriero di passaggio. Il profumo, in ampolla da 120 millilitri, completa la presenza: dopo averlo applicato, per 1 ora Irath ha vantaggio alle prove di Carisma (Persuasione) per influenzare un umanoide indifferente entro 1,5 metri.", "uso": "Si indossa per occasioni sociali e ufficiali; il profumo si applica prima dell'incontro e il suo effetto dura 1 ora.", "facts": "Abiti eleganti: peso 3 kg, valore 15 mo · profumo: valore 5 mo"}, "profumo": {"title": "Abito da Nobile Dragoide e Profumo", "type": "Background Nobile · abiti eleganti e profumo", "desc": "Abiti eleganti in stoffe pregiate con dettagli raffinati, degni del rango di Irath: alcuni eventi e luoghi consentono l'accesso solo a chi li indossa, e a corte fanno la differenza tra essere trattato da nobile o da avventuriero di passaggio. Il profumo, in ampolla da 120 millilitri, completa la presenza: dopo averlo applicato, per 1 ora Irath ha vantaggio alle prove di Carisma (Persuasione) per influenzare un umanoide indifferente entro 1,5 metri.", "uso": "Si indossa per occasioni sociali e ufficiali; il profumo si applica prima dell'incontro e il suo effetto dura 1 ora.", "facts": "Abiti eleganti: peso 3 kg, valore 15 mo · profumo: valore 5 mo"}, "ampolla piena": {"title": "Ampolla piena", "type": "Contenitore · contenuto da verificare", "desc": "Ampolla con capacità di 0,5 litri, registrata in scheda come «piena» senza che sia specificato di cosa: il contenuto andrebbe confermato col DM e annotato nelle note dell'oggetto, perché cambia tutto l'uso (olio da bruciare, acqua santa, acido o altro hanno regole diverse). Il contenitore in sé serve per trasportare liquidi e, se scagliato, si rompe all'impatto liberando il contenuto.", "uso": "Dipende dal contenuto: annotalo nelle note. Come riferimento, olio, acido e acqua santa si lanciano sostituendo un attacco dell'azione di Attacco, contro un bersaglio entro 6 metri.", "facts": "Peso 0,5 kg · ampolla vuota: valore di listino 2 mr"}, "ampolla": {"title": "Ampolla piena", "type": "Contenitore · contenuto da verificare", "desc": "Ampolla con capacità di 0,5 litri, registrata in scheda come «piena» senza che sia specificato di cosa: il contenuto andrebbe confermato col DM e annotato nelle note dell'oggetto, perché cambia tutto l'uso (olio da bruciare, acqua santa, acido o altro hanno regole diverse). Il contenitore in sé serve per trasportare liquidi e, se scagliato, si rompe all'impatto liberando il contenuto.", "uso": "Dipende dal contenuto: annotalo nelle note. Come riferimento, olio, acido e acqua santa si lanciano sostituendo un attacco dell'azione di Attacco, contro un bersaglio entro 6 metri.", "facts": "Peso 0,5 kg · ampolla vuota: valore di listino 2 mr"}, "scudo": {"title": "Scudo", "type": "Armi e armature · difesa", "desc": "Scudo impugnato in una mano che aumenta la Classe Armatura di +2 finché è impugnato: è già compreso nella CA 19 di Irath («con scudo»). Il beneficio richiede competenza negli scudi, che il paladino possiede; si può impugnare un solo scudo alla volta e la mano che lo regge non può impugnare armi a due mani o svolgere liberamente le componenti somatiche, salvo focus o simboli sacri montati sullo scudo.", "uso": "Azione di Utilizzo per indossarlo o toglierlo. Con il maglio Spezzamontagne impugnato a due mani lo scudo va riposto: si perde il +2 alla CA ma si guadagna il +1 dell'arma a due mani.", "facts": "Peso 3 kg · valore di listino 10 mo · +2 alla CA"}, "cotta di maglia": {"title": "Cotta di Maglia", "type": "Armatura pesante", "desc": "Armatura pesante di anelli metallici intrecciati: CA base 16, senza aggiungere il modificatore di Destrezza. Richiede Forza 13 (Irath, con Forza 22, la porta senza rallentamenti; sotto quel punteggio la velocità cala di 3 metri) e impone svantaggio alle prove di Destrezza (Furtività). Chi indossa un'armatura pesante senza competenza ha svantaggio alle prove di Forza e Destrezza e non può lanciare incantesimi: il paladino è competente, quindi nessun problema. È l'armatura storica di Irath, ora affiancata dall'armatura a piastre.", "uso": "10 minuti per indossarla, 5 minuti per toglierla. Con scudo e stile Difesa: 16 + 2 + 1 = CA 19, la CA attuale in scheda.", "facts": "Peso 27,5 kg · valore di listino 75 mo · CA base 16 · Forza 13 · svantaggio a Furtività"}, "gallette di lichene secco": {"title": "Gallette di lichene secco", "type": "Consumabile · cibo di campagna", "desc": "Gallette di lichene essiccato, cibo da viaggio della campagna: dure, leggere e a lunga conservazione, come le gallette comprese nelle razioni giornaliere del manuale. Non hanno regole speciali nel manuale: valgono come provvista commestibile, utile come spuntino, esca o scorta d'emergenza quando le razioni vere scarseggiano. Irath ne ha 20.", "uso": "Si mangiano fuori combattimento; segna −1 alla quantità a ogni gallette consumata. Se sostituiscano una razione intera lo decide il DM.", "facts": "Peso e valore non indicati nel manuale · oggetto di campagna"}, "gallette": {"title": "Gallette di lichene secco", "type": "Consumabile · cibo di campagna", "desc": "Gallette di lichene essiccato, cibo da viaggio della campagna: dure, leggere e a lunga conservazione, come le gallette comprese nelle razioni giornaliere del manuale. Non hanno regole speciali nel manuale: valgono come provvista commestibile, utile come spuntino, esca o scorta d'emergenza quando le razioni vere scarseggiano. Irath ne ha 20.", "uso": "Si mangiano fuori combattimento; segna −1 alla quantità a ogni gallette consumata. Se sostituiscano una razione intera lo decide il DM.", "facts": "Peso e valore non indicati nel manuale · oggetto di campagna"}, "armatura a piastre": {"title": "Armatura a piastre", "type": "Armatura pesante", "desc": "La migliore armatura non magica del manuale: piastre d'acciaio sagomate e incernierate che coprono tutto il corpo. CA base 18, senza modificatore di Destrezza; richiede Forza 15 (Irath la supera ampiamente; sotto quel punteggio la velocità cala di 3 metri) e impone svantaggio alle prove di Destrezza (Furtività). Chi la indossa senza competenza in armature pesanti ha svantaggio alle prove di Forza e Destrezza e non può lanciare incantesimi: il paladino è competente.", "uso": "10 minuti per indossarla, 5 minuti per toglierla: non è un cambio da fare in combattimento. Calcolo potenziale per Irath: 18 (piastre) + 2 (scudo) + 1 (stile Difesa) + 1 (Pettorale di Corteccia Antica) = CA 22. Segnare «Indossata» in inventario non cambia automaticamente la CA in scheda.", "facts": "Peso 32,5 kg · valore di listino 1.500 mo · CA base 18 · Forza 15 · svantaggio a Furtività"}};
const MAGIC_USAGE = {"spezzamontagne": "Si impugna a due mani come arma da mischia da guerra (è anche nella tabella degli attacchi): +10 per colpire (Forza +6 + competenza +3 + 1 magico), 2d6 + 1 danni contundenti (danni senza competenza). Con lo scudo riposto si perde il suo +2 alla CA ma l'arma a due mani dà +1 alla CA. Sintonizzazione richiesta per i suoi effetti.", "sigillo-firmamento": "Anello sintonizzato: i bonus a Carisma, Forza e tiri salvezza sono permanenti finché è indossato e sintonizzato. Il Pilastro della Supernova Divina si attiva levando la mano inanellata, con usi al giorno pari al modificatore di Carisma (cariche qui sotto, ricarica a riposo lungo).", "bracciali-duna": "Si indossano ai polsi: i bonus a Rapidità di Mano e ai tiri per colpire disarmato o con armi leggere sono passivi, senza azioni o cariche.", "pettorale-corteccia": "Si indossa sul torso, sopra o sotto l'armatura secondo il DM: +1 alla CA e +1 ai tiri salvezza su Costituzione, passivi e senza cariche. È compreso nel calcolo potenziale CA 22 con l'armatura a piastre.", "bastione-sacrificio": "Alabarda da impugnare in combattimento (tabella degli attacchi): la Visione Perimetrale è passiva. Il Monolite del Custode è un'azione bonus, 1 carica per riposo lungo (carica qui sotto): pianti il calcio nel terreno e resti immobile per 3 round mentre la barriera protegge gli alleati.", "astro-ghiaccio-ardente": "Spada da impugnare in combattimento (tabella degli attacchi): +1d6 danni da freddo a segno e aura di luce fioca passivi. Il Rancore di Shurruth si attiva colpendo una creatura, 1 volta per riposo breve (carica qui sotto).", "medaglione-drago-spinato": "Si indossa al collo: resistenza al fuoco e immunità a paura e charme magici sono passive, senza azioni o cariche. Attenzione ai malus: niente ritirata prima di aver colpito o subito una ferita significativa, e svantaggio a Persuasione e Inganno.", "drago-senza-ali": "Tratto permanente di campagna: il vantaggio alle prove di presenza fisica è sempre attivo, senza azioni o cariche."};
function itemDescription(name) {
  const key = normalizeKey(name);
  if (ITEM_DESCRIPTIONS[key]) return ITEM_DESCRIPTIONS[key];
  for (const alias of Object.keys(ITEM_DESCRIPTIONS)) {
    if (key.startsWith(alias) || alias.startsWith(key)) return ITEM_DESCRIPTIONS[alias];
  }
  return null;
}
function descriptionText(name) {
  const d = itemDescription(name);
  return d ? d.desc + "\nCome si usa: " + d.uso + "\n" + d.facts : "";
}
const SRD_BOOKMARKS = [{"name":"Combattimento","page":14},{"name":"Condizioni","page":206},{"name":"Paladino","page":70},{"name":"Giuramento di Devozione","page":73},{"name":"Incantesimi","page":118},{"name":"Descrizioni degli incantesimi","page":121},{"name":"Equipaggiamento","page":101},{"name":"Riposi","page":213},{"name":"Danni, PF e tiri contro morte","page":18}];
const SRD_CHAPTERS = [{"name":"Informazioni legali e attribuzione","page":1},{"name":"Come si gioca","page":5},{"name":"Prove con d20, vantaggio/svantaggio, competenza","page":6},{"name":"Azioni, azioni bonus e reazioni","page":10},{"name":"Esplorazione, visione, pericoli e viaggio","page":12},{"name":"Combattimento","page":14},{"name":"Danni e guarigione, PF, tiri contro morte","page":18},{"name":"Creazione del personaggio e avanzamento","page":21},{"name":"Classi","page":32},{"name":"Paladino","page":70},{"name":"Lista degli incantesimi da paladino","page":73},{"name":"Giuramento di Devozione","page":73},{"name":"Origini dei personaggi (background e specie)","page":93},{"name":"Dragonide","page":94},{"name":"Talenti","page":98},{"name":"Equipaggiamento: monete, armi, armature","page":101},{"name":"Equipaggiamento d'avventura","page":107},{"name":"Cavalcature, veicoli, vitto e alloggio","page":113},{"name":"Incantesimi: lanciarli e prepararli","page":118},{"name":"Descrizioni degli incantesimi A–Z","page":121},{"name":"Glossario delle regole (condizioni, riposi…)","page":202},{"name":"Strumenti di gioco","page":220},{"name":"Oggetti magici","page":232},{"name":"Oggetti magici A–Z","page":237},{"name":"Mostri","page":289},{"name":"Mostri A–Z","page":294},{"name":"Animali","page":385}];
const MANUAL_SECTIONS = [{"id":"azioni","title":"Azioni in combattimento","intro":"Nel tuo turno hai movimento, un'azione, un'eventuale azione bonus e una reazione per round.","items":[{"name":"Attacco","text":"Attacchi con un'arma o disarmato. Irath, dal livello 5, attacca due volte con questa azione (Attacco Extra). L'arma a soffio può sostituire uno dei due attacchi."},{"name":"Scatto","text":"Guadagni movimento extra pari alla tua velocità per questo turno."},{"name":"Disimpegno","text":"Il tuo movimento non provoca attacchi di opportunità per il resto del turno."},{"name":"Schivata","text":"Fino all'inizio del tuo prossimo turno, gli attacchi contro di te hanno svantaggio (se vedi l'attaccante) e hai vantaggio ai tiri salvezza su Destrezza. Si perde se sei Incapacitato o la velocità diventa 0."},{"name":"Afferrare / Spingere","text":"Prova di Atletica (Forza) o Acrobazia (Destrezza) contro la CD di afferrare/spingere del bersaglio: 8 + modificatore di Forza + bonus di competenza. Afferrare rende il bersaglio Afferrato; spingere lo fa cadere Prono o lo allontana di 1,5 m."},{"name":"Aiutare","text":"Un alleato ha vantaggio alla prossima prova di caratteristica o al prossimo attacco contro una creatura entro 1,5 m da te, prima del tuo prossimo turno."},{"name":"Nascondersi","text":"Prova di Furtività (Destrezza) CD 15: se riesci sei Invisibile finché non vieni scoperto, fai rumore, attacchi o lanci un incantesimo con componente verbale."},{"name":"Influenzare","text":"Prova di Carisma (o Saggezza con Addestrare animali) per convincere una creatura a fare qualcosa, in base al suo atteggiamento."},{"name":"Magia","text":"Lanci un incantesimo con tempo di lancio di un'azione, o usi un privilegio che richiede l'azione di Magia (es. Rimprovero dell'empio)."},{"name":"Prepararsi","text":"Scegli una circostanza e l'azione (o il movimento) da compiere con la reazione quando si verifica."},{"name":"Cercare / Studiare","text":"Cercare: prova di Saggezza (Percezione, Intuizione, Medicina o Sopravvivenza). Studiare: prova di Intelligenza (Arcano, Storia, Indagare, Natura o Religione) per ricordare o dedurre informazioni."},{"name":"Utilizzare un oggetto","text":"Usi un oggetto che richiede un'azione, come bere una pozione o attivare un oggetto magico che lo richiede."},{"name":"Attacco di opportunità (reazione)","text":"Quando una creatura che vedi esce dalla tua portata, puoi usare la reazione per un attacco in mischia contro di lei."},{"name":"Copertura","text":"Mezza copertura: +2 a CA e tiri salvezza su Destrezza. Tre quarti: +5. Copertura totale: non puoi essere bersagliato direttamente."}]},{"id":"condizioni","title":"Condizioni","intro":"Gli effetti principali, in breve. Le condizioni attive di Irath si segnano in scheda, in Difese e condizioni.","items":[{"name":"Accecato","text":"Non vedi: fallisci le prove basate sulla vista, attacchi contro di te con vantaggio, i tuoi attacchi con svantaggio."},{"name":"Affascinato","text":"Non puoi attaccare chi ti ha affascinato né bersagliarlo con effetti dannosi; quella creatura ha vantaggio alle prove sociali con te."},{"name":"Afferrato","text":"Velocità 0; svantaggio agli attacchi contro chiunque tranne chi ti afferra. Finisce se chi afferra è Incapacitato o vieni spostato fuori portata."},{"name":"Assordato","text":"Non senti e fallisci le prove basate sull'udito."},{"name":"Avvelenato","text":"Svantaggio ai tiri per colpire e alle prove di caratteristica."},{"name":"Inabile","text":"Non puoi compiere azioni, azioni bonus o reazioni."},{"name":"Incapacitato","text":"Non puoi compiere azioni, azioni bonus o reazioni; concentrazione interrotta; non puoi parlare; svantaggio all'iniziativa."},{"name":"Invisibile","text":"Non puoi essere visto senza magia o sensi speciali: attacchi contro di te con svantaggio, i tuoi con vantaggio, e sei considerato in copertura totale per essere bersagliato."},{"name":"Paralizzato","text":"Incapacitato, velocità 0, fallisci i tiri salvezza su Forza e Destrezza; attacchi contro di te con vantaggio e, da entro 1,5 m, sono critici automatici."},{"name":"Pietrificato","text":"Trasformato in sostanza inanimata: Incapacitato, velocità 0, resistenza a tutti i danni, immunità a veleno e malattie, non invecchia."},{"name":"Prono","text":"Movimento solo strisciando (o rialzandosi con metà movimento); svantaggio ai tuoi attacchi; attacchi contro di te con vantaggio da entro 1,5 m, con svantaggio da più lontano."},{"name":"Spaventato","text":"Svantaggio a prove e attacchi mentre vedi la fonte della paura; non puoi avvicinarti volontariamente a essa."},{"name":"Stordito","text":"Incapacitato, velocità 0, fallisci i tiri salvezza su Forza e Destrezza; attacchi contro di te con vantaggio."},{"name":"Trattenuto","text":"Velocità 0; attacchi contro di te con vantaggio, i tuoi con svantaggio; svantaggio ai tiri salvezza su Destrezza."},{"name":"Svenuto","text":"Incapacitato e Prono, lasci cadere ciò che impugni; attacchi contro di te con vantaggio e, da entro 1,5 m, critici automatici. A 0 PF inizi i tiri contro morte."},{"name":"Affaticamento","text":"Livelli da 1 a 6: ogni livello dà −2 a prove, attacchi e CD degli incantesimi e −1,5 m di velocità; al livello 6 muori. Un riposo lungo ne rimuove 1."},{"name":"Concentrazione","text":"Se subisci danni mentre mantieni un incantesimo a concentrazione: tiro salvezza su Costituzione, CD 10 o metà dei danni subiti (il maggiore). Solo un incantesimo a concentrazione alla volta."}]},{"id":"riposi","title":"Riposi, PF e tiri contro morte","intro":"Cosa si recupera e quando, per Irath.","items":[{"name":"Riposo breve (1 ora)","text":"Puoi spendere Dadi Vita (1d10 + modificatore di Costituzione ciascuno) per recuperare PF. Irath recupera anche 1 uso di Incanalare Divinità e le cariche da riposo breve (Rancore di Shurruth)."},{"name":"Riposo lungo (8 ore)","text":"PF al massimo, PF temporanei a zero, tutti gli slot incantesimo, Imposizione delle Mani, Incanalare Divinità, soffio, Punizione gratuita e cariche degli oggetti magici ripristinati; recuperi i Dadi Vita spesi. In scheda lo trovi nella tab Riposi."},{"name":"PF temporanei","text":"Assorbono i danni prima dei PF veri; non si sommano tra loro (tieni il valore più alto) e non guariscono."},{"name":"A 0 PF: tiri contro morte","text":"All'inizio di ogni tuo turno tira 1d20 senza bonus: 10+ è un successo, sotto 10 un fallimento. 3 successi: stabile. 3 fallimenti: morto. 20 naturale: torni a 1 PF. 1 naturale: due fallimenti. Subire danni a 0 PF è un fallimento (due se critico). I pallini Successi/Fallimenti sono nel box Punti Ferita della scheda."},{"name":"Danni massicci","text":"Se un colpo ti porta a 0 PF e i danni restanti eguagliano o superano i tuoi PF massimi, muori sul colpo."},{"name":"Guarigione a 0 PF","text":"Qualsiasi guarigione ti riporta cosciente e azzera successi e fallimenti. Imposizione delle Mani può spendere anche solo 1 punto per stabilizzare."}]},{"id":"incanalare","title":"Incanalare Divinità (paladino)","intro":"La riserva di energia divina: 2 usi dal livello 3, 3 dal livello 11. Riposo breve +1 uso, riposo lungo tutti.","items":[{"name":"Percezione del divino (liv. 3)","text":"Azione bonus: per 10 minuti sai dove sono celestiali, immondi e non morti entro 18 m e percepisci luoghi/oggetti consacrati o profanati."},{"name":"Arma sacra (Devozione, liv. 3)","text":"Quando compi l'azione di Attacco, consacri un'arma da mischia per 10 minuti: +modificatore di Carisma ai tiri per colpire, luce intensa 6 m e fioca altri 6 m, danni radianti a scelta."},{"name":"Rimprovero dell'empio (Devozione, liv. 3)","text":"Azione di Magia: immondi e non morti entro 9 m, tiro salvezza su Saggezza contro la tua CD o Spaventati per 1 minuto e costretti ad allontanarsi."},{"name":"Scacciare i nemici (liv. 9)","text":"Azione di Magia: creature scelte entro 18 m, tiro salvezza su Saggezza o Spaventate per 1 minuto con velocità 0."},{"name":"In scheda","text":"Nella scheda Azioni, la sezione Incanalare Divinità spiega ogni opzione e il pulsante Usa consuma un uso e lascia il promemoria dell'effetto attivo."}]},{"id":"paladino","title":"Paladino: promemoria rapidi","intro":"I privilegi che usi più spesso in sessione.","items":[{"name":"Imposizione delle Mani","text":"Riserva di 5 × livello punti: azione bonus, tocchi una creatura e ripristini PF dalla riserva. Spendendo 5 punti rimuovi anche la condizione Avvelenato. Dal livello 14 (Tocco ristoratore) rimuovi anche altre condizioni."},{"name":"Punizione divina","text":"Sempre preparata dal livello 2, con 1 lancio gratuito per riposo lungo: subito dopo un colpo in mischia, azione bonus, 2d8 danni radianti extra (+1d8 per ogni slot sopra il 1°; +1d8 contro immondi e non morti)."},{"name":"Aura di protezione (liv. 6)","text":"Tu e gli alleati entro 3 m (9 m dal livello 18) aggiungete il tuo modificatore di Carisma (minimo +1) ai tiri salvezza, finché sei cosciente."},{"name":"Preparare incantesimi","text":"Dopo un riposo lungo puoi cambiare gli incantesimi preparati. Il numero dipende dal livello (vedi Progressione); quelli del Giuramento e dei privilegi sono sempre preparati e non contano nel numero."},{"name":"Cavalcatura fedele (liv. 5)","text":"Trova cavalcatura sempre preparato, con 1 lancio gratuito per riposo lungo."}]}];
const FEATURES_BY_LEVEL = {"2":["Stile di Combattimento: Difesa","Punizione del Paladino"],"3":["Incanalare Divinità","Giuramento di Devozione"],"4":["Aumento dei punteggi di caratteristica o talento (liv. 4)"],"5":["Attacco Extra","Cavalcatura fedele"],"6":["Aura di protezione"],"7":["Aura di devozione"],"8":["Aumento dei punteggi di caratteristica o talento (liv. 8)"],"9":["Scacciare i nemici"],"10":["Aura di coraggio"],"11":["Colpi radianti"],"12":["Aumento dei punteggi di caratteristica o talento (liv. 12)"],"13":["Incantesimi di 4° livello"],"14":["Tocco ristoratore"],"15":["Punizione protettiva"],"16":["Aumento dei punteggi di caratteristica o talento (liv. 16)"],"17":["Incantesimi di 5° livello"],"18":["Espansione dell'aura"],"19":["Dono epico o talento (liv. 19)"],"20":["Nimbo sacro"]};


/* ---------- Icone (SVG in linea, tratto sottile come nello Space) ---------- */
const ICON_PATHS = {
  list: '<path d="M10 6h11M10 12h11M10 18h11M4 6h1v4M4 10h2M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"/>',
  book: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
  dices: '<rect width="12" height="12" x="2" y="10" rx="2"/><path d="m17.92 14 3.5-3.5a2.12 2.12 0 0 0 0-3L14 4"/><path d="M6 18h.01M10 14h.01M15 6h.01M18 9h.01"/>',
  flame: '<path d="M12 22c4 0 7-2.7 7-6.5 0-3-2-5.5-3.5-7C14 6.8 13 5 13 2c-3 2-5 4.8-5 8-1-.7-1.7-1.7-2-3-1.2 1.5-2 3.4-2 5.5C4 17.5 7.5 22 12 22z"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
  star: '<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15M10 11v6M14 11v6"/>',
  pencil: '<path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  funnel: '<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  chevL: '<path d="m15 18-6-6 6-6"/>',
  chevR: '<path d="m9 18 6-6-6-6"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  gem: '<path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20M12 21L8 9l2.5-6M12 21l4-12-2.5-6"/>',
  sparkles: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z"/>',
  heart: '<path d="M19.5 12.6 12 20l-7.5-7.4A5 5 0 1 1 12 6.2a5 5 0 1 1 7.5 6.4z"/>',
  feather: '<path d="M12.67 19a2 2 0 0 0 1.416-.588l6.154-6.154a6 6 0 0 0-8.49-8.49L5.596 9.924A2 2 0 0 0 5.008 11.34V18a1 1 0 0 0 1 1z"/><path d="m16 8-9.04 9.06"/><path d="M17.5 15H9"/>',
  external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3"/>',
  bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
  swords: '<path d="M4 4l11 11M15 4l5 5-9.5 9.5a2.1 2.1 0 0 1-3-3zM4 15l5 5M14 4l6 6M20 14l-6 6"/>',
  trend: '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
  notebook: '<path d="M5 3h14v18H5zM9 3v18M13 8h4M13 12h4"/>',
  pen: '<path d="m12 19 7-7 3 3-7 7-3-3zM18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/>',
  eraser: '<path d="m7 21-4.3-4.3a2.4 2.4 0 0 1 0-3.4l9.6-9.6a2.4 2.4 0 0 1 3.4 0l5.6 5.6a2.4 2.4 0 0 1 0 3.4L13 21M22 21H7"/>',
  rotate: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/>',
  headphones: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="7" rx="1.5"/><rect x="17" y="14" width="4" height="7" rx="1.5"/><path d="M21 19a4 4 0 0 1-4 3h-3"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
  play: '<polygon points="6 4 20 12 6 20 6 4"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
};
function icon(name, size) {
  const s = size || 16;
  return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICON_PATHS[name] || "") + "</svg>";
}

/* ---------- Utilità ---------- */
function clone(x) { return JSON.parse(JSON.stringify(x)); }
function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function abilityMod(score) { return Math.floor((score - 10) / 2); }
function signed(n) { return n >= 0 ? "+" + n : "−" + Math.abs(n); }
function fmt(n) { return String(Math.trunc(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
function clampInt(v, min, max, fallback) {
  const n = Number.parseInt(v, 10);
  if (Number.isNaN(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}
function newId(prefix) {
  return prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
}
function normalizeKey(value) {
  return String(value).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ").trim();
}
function progressionFor(level) {
  return PROGRESSION[Math.min(20, Math.max(1, level)) - 1] || PROGRESSION[4];
}
function xpForLevel(level) { return XP_THRESHOLDS[Math.min(20, Math.max(1, level)) - 1] || 0; }
function unlockAt(spellLevel) { return [1, 1, 5, 9, 13, 17][spellLevel] || 1; }
function isAlwaysPrepared(spell, level) {
  return (spell.oathAt !== undefined && level >= spell.oathAt) ||
    (spell.alwaysAt !== undefined && level >= spell.alwaysAt);
}
function parseBonus(detail) {
  const m = /([+-]\d+)/.exec(detail || "");
  return m ? Number.parseInt(m[1], 10) : null;
}
/* Bonus per colpire con un'arma, scomposto in modo trasparente: se nel
   dettaglio è scritta la competenza, il bonus si calcola dai valori
   correnti (caratteristica + competenza + eventuale magico), così la
   competenza +3 non manca dal totale anche con testi vecchi da backup
   (+6/+7): Forza +6 + competenza +3 = +9, Spezzamontagne +1 magico = +10.
   I danni non includono la competenza. Senza «competenza» nel dettaglio
   vale il numero scritto a mano da Andrea. */
function weaponAttackFor(c, weapon) {
  const written = parseBonus(weapon.detail);
  if (written === null) return null;
  if (!/competenza/i.test(weapon.detail || "")) return { bonus: written, breakdown: "" };
  const ability = ABILITIES.find((a) => new RegExp(a.name, "i").test(weapon.detail)) || ABILITIES[0];
  const mod = abilityMod(c.abilities[ability.key]);
  const magicMatch = /\+\s*(\d+)\s*magico/i.exec(weapon.detail);
  const magic = magicMatch ? Number.parseInt(magicMatch[1], 10) : 0;
  return {
    bonus: mod + c.proficiencyBonus + magic,
    breakdown: ability.name + " " + signed(mod) + " + competenza " + signed(c.proficiencyBonus) +
      (magic ? " + " + magic + " magico" : ""),
  };
}
/* Danno arma con bonus: dado + caratteristica (Forza +6) + magico;
   competenza mai ai danni. Astro 1d8+6 +1d6 freddo; Bastione 1d10+6
   (1d4 talento = attacco bonus separato); Spezzamontagne 2d6+7. */
function weaponDamageFor(c, weapon) {
  const raw = (weapon.extra.replace(/^danno\s*/i, "").split("·")[0] || "").trim() || "—";
  if (/soffio/i.test(weapon.name)) return { display: raw, formulaText: raw, breakdown: "nessun bonus ai danni" };
  const dice = [...raw.matchAll(/(\d*)\s*d\s*(100|20|12|10|8|6|4)\b/gi)].map((m) => (m[1] || "1") + "d" + m[2]);
  if (!dice.length) return { display: raw, formulaText: raw, breakdown: "" };
  const ability = ABILITIES.find((a) => new RegExp(a.name, "i").test(weapon.detail)) || ABILITIES[0];
  const mod = abilityMod(c.abilities[ability.key]);
  const magicMatch = /\+\s*(\d+)\s*magico/i.exec(weapon.detail);
  const magic = magicMatch ? Number.parseInt(magicMatch[1], 10) : 0;
  const totalMod = mod + magic;
  if (/bastione/i.test(weapon.name)) {
    return {
      display: "1d10" + signed(mod) + " tagliente · 1d4" + signed(mod) + " contundente",
      formulaText: "1d10 + 1d4 + " + mod * 2,
      breakdown: "tagliente {d10} " + signed(mod) + " = {sub10} · contundente {d4} " +
        signed(mod) + " = {sub4} · competenza non ai danni",
    };
  }
  const mainDice = dice;
  const cold = /freddo/i.test(raw) && mainDice.length > 1;
  const display = cold
    ? mainDice[0] + signed(totalMod) + " + " + mainDice.slice(1).join(" + ") + " freddo"
    : mainDice.join(" + ") + (totalMod !== 0 ? signed(totalMod) : "");
  const formulaText = mainDice.join(" + ") +
    (totalMod !== 0 ? " " + (totalMod > 0 ? "+" : "-") + " " + Math.abs(totalMod) : "");
  const breakdown = ability.name + " " + signed(mod) + (magic ? " + " + magic + " magico" : "") +
    (cold ? " · dado freddo separato" : "") + " · competenza non ai danni";
  return { display, formulaText, breakdown };
}
function weaponSpecialtyHelp(name) {
  if (/bastione|alabarda/i.test(name)) return [
    ["Pesante", "Svantaggio ai tiri per colpire se la Forza è inferiore a 13 (Irath ha 22: nessun problema)."],
    ["Due mani", "Serve impugnarla con entrambe le mani per attaccare."],
    ["Portata", "+1,5 m alla portata: colpisci e fai attacchi di opportunità fino a 3 m."],
    ["Padronanza: Doppio fendente", "Se colpisci una creatura, puoi fare un altro attacco con la stessa arma contro un'altra creatura entro 1,5 m dalla prima e a portata; se va a segno, niente modificatore di caratteristica ai danni (salvo se negativo). Una volta per turno. Usabile solo se hai scelto l'alabarda con Padronanza d'armi."],
  ];
  if (/astro|spada lunga/i.test(name)) return [
    ["Versatile (1d8/1d10)", "A una mano fa 1d8, a due mani 1d10 (più Forza +6 in entrambi i casi)."],
    ["Padronanza: Fiaccare", "Se colpisci una creatura, avrà svantaggio al prossimo tiro per colpire prima dell'inizio del tuo prossimo turno. Usabile solo se hai scelto la spada lunga con Padronanza d'armi."],
  ];
  if (/spezzamontagne|maglio/i.test(name)) return [
    ["Pesante", "Svantaggio ai tiri per colpire se la Forza è inferiore a 13 (Irath ha 22: nessun problema)."],
    ["Due mani", "Serve impugnarlo con entrambe le mani per attaccare."],
    ["Padronanza: Rovesciamento", "Se colpisci una creatura, puoi costringerla a un tiro salvezza su Costituzione CD 17 (8 + Forza +6 + competenza +3): se fallisce, cade prona. Usabile solo se hai scelto il maglio con Padronanza d'armi."],
  ];
  if (/artigli/i.test(name)) return [
    ["Attacco senz'armi", "Colpisci con gli artigli retrattili: 1d4 + Forza +6 taglienti. Nessuna proprietà di padronanza."],
  ];
  if (/soffio/i.test(name)) return [
    ["Arma a soffio", "Linea di acido 9 m × 1,5 m: tiro salvezza su Destrezza CD 13, 2d10 danni da acido se fallisce. Nessuna proprietà di padronanza."],
  ];
  return [];
}
function weaponSpecialtyDefault(name) {
  if (/bastione|alabarda/i.test(name)) return "Alabarda · Pesante, Due mani, Portata 3 m · Padronanza: Doppio fendente";
  if (/astro|spada lunga/i.test(name)) return "Spada lunga · Versatile (1d8/1d10) · Padronanza: Fiaccare";
  if (/spezzamontagne|maglio/i.test(name)) return "Maglio · Pesante, Due mani · Padronanza: Rovesciamento";
  if (/artigli/i.test(name)) return "Attacco senz'armi · nessuna padronanza";
  if (/soffio/i.test(name)) return "Arma a soffio · nessuna padronanza";
  return "";
}
/* Correzione una tantum del testo salvato (2026-12-29): riscrive il
   dettaglio delle armi competenti con totale e scomposizione corretti.
   Marcatore weaponsProficiencyAt letto solo dai dati salvati: dopo,
   modifiche di Andrea non vengono annullate. Danni invariati. */
/* Famiglio aggiunto da Andrea il 2026-12-30: Simba, Leone celestiale.
   Inserimento una tantum: riempie solo nome/forma/tipo vuoti e non
   sovrascrive valori salvati da Andrea; il marcatore, letto solo dai
   dati salvati, impedisce di reinserirlo se modifica o svuota i campi. */
function applyFamiliarSimba(character) {
  if (character.familiarSimbaAt) return;
  if (!character.familiar || typeof character.familiar !== "object") character.familiar = defaultFamiliar();
  if (!String(character.familiar.name || "").trim()) character.familiar.name = "Simba";
  if (!String(character.familiar.form || "").trim()) character.familiar.form = "Leone celestiale";
  if (!String(character.familiar.creatureType || "").trim()) character.familiar.creatureType = "celestiale";
  character.familiarSimbaAt = "2026-12-30";
}
function applyWeaponsProficiency(character) {
  if (character.weaponsProficiencyAt) return;
  character.weapons = (character.weapons || []).map((weapon) => {
    const attack = weaponAttackFor(character, weapon);
    if (!attack || !attack.breakdown) return weapon;
    return Object.assign({}, weapon, {
      detail: signed(attack.bonus) + " (" + attack.breakdown + ")",
    });
  });
  character.weaponsProficiencyAt = "2026-12-29";
}

/* ---------- Stato: seed, salvataggio locale, compatibilità backup ---------- */
const RESOURCE_KEYS = ["theme", "hpCurrent", "hpMax", "hpTemp", "slots1", "slots2", "slots3",
  "slots4", "slots5", "layOnHands", "channelDivinity", "sketchJson"];

function defaultFamiliar() {
  return {
    name: "Simba", form: "Leone celestiale", creatureType: "celestiale", summoned: false, slotLevel: 2,
    armorClass: 12, hpCurrent: 25, hpMax: 25, speed: "18 m",
    senses: "Percezione passiva 11 · telepatia 1,5 km (solo con Irath)",
    traits: "Legame vitale: quando Irath recupera PF con un incantesimo di 1° livello o superiore, la cavalcatura recupera gli stessi PF se è entro 1,5 m.",
    actions: "Schianto ultraterreno: tiro per colpire in mischia pari al bonus di attacco con incantesimo di Irath, portata 1,5 m; colpito: 1d8 + livello dello slot danni radianti (celestiale), psichici (folletto) o necrotici (immondo).",
    notes: "", bonusActionUsed: false, image: "",
    abilities: { str: 18, dex: 12, con: 14, int: 6, wis: 12, cha: 8 },
  };
}
/* ---------- Evento Lendys e podcast (2026-12-29) ----------
   Stessi contenuti dello Space: evento fornito da Andrea, inserito una sola
   volta in normalizeState (marcatore lendysEventAt), e le due serie podcast
   in Diario. I link audio sono quelli condivisibili forniti da Andrea
   (scadono il 31/12/2026); nessun link inventato. */
const LENDYS_SESSION = {
  title: "La notte in mongolfiera — Lendys",
  dateText: "2026-12-29",
  body: "La notte è immobile sopra il cielo aperto, interrotta soltanto dal fruscio grave e regolare del bruciatore che tiene in quota la mongolfiera. Le nuvole scorrono sotto di voi come un mare d’argento pallido, mentre sopra le vostre teste la volta celeste si distende limpida, carica di stelle fredde e silenziose.\nDalla battaglia allo scavo archeologico qualcosa in te è cambiato per sempre. Quel giorno hai scelto di legare il tuo braccio, il tuo scudo e il tuo giuramento a un’entità superiore, rivolgendo ogni tua preghiera al Supremo Drago, Io, il Creatore di tutte le stirpi draconiche. Ogni colpo sferrato con furia sacra, ogni ferita incassata per proteggere i tuoi compagni, ogni vittoria strappata con le unghie e con i denti l’hai offerta a lui, convinto che quel fuoco che ti arde dentro fosse la risposta del Padre dei Draghi.\nMa Io tace da decenni. Il suo sguardo è remoto, distante dal sangue e dalla polvere dei mortali.\nA raccogliere le tue invocazioni, silenzioso e implacabile come una bilancia che non concede sconti, è stato qualcun altro: Lendys, la Scaglia della Giustizia, l’Equilibratore, Colui che Pesa le Vite. Dalle geometrie perfette di Mechanus, il giudice severo della stirpe draconica ha osservato il tuo cammino. Non ha visto un semplice guerriero devoto: ha visto un arbitro nato, qualcuno disposto a farsi scudo per gli innocenti ma anche lama per chi spezza l’ordine e l’equilibrio.\nTi affacci oltre il bordo della cesta di vimini, lasciando che l’aria gelida dell’alta quota ti sfiori le scaglie nere. Alzi lo sguardo verso il firmamento... e la noti.\nUna stella cadente solca l’oscurità. All’inizio sembra una scia sottile come tante, ma in un battito di ciglia ti accorgi che non sta attraversando il cielo: sta puntando dritta verso di te, precipitando a una velocità innaturale, silenziosa come una sentenza già scritta.\nNon hai neppure il tempo di alzare un braccio o di gridare.\nUn impatto secco, rovente eppure preciso ti colpisce in pieno volto — esattamente nell’orbita vuota dell’occhio mancante. La forza dell’urto ti solleva di peso e ti scaraventa dall’altra parte della cesta, facendoti crollare pesantemente seduto sul pavimento di legno, mentre la mongolfiera oscilla appena nel vento notturno.\nSconcertato, con il cuore che martella contro le costole e un ronzio metallico nelle orecchie, sbatti le palpebre. Qualcosa non torna. La vista è doppia, strana, quasi abbagliante, e per un istante il tuo cervello fatica a comprendere ciò che sta succedendo.\nPoi lo capisci. Stai vedendo anche dall’occhio che avevi perduto.\nCon la mano tremante ti porti le dita al volto. Dove prima sentivi soltanto il bordo scavato e vuoto della cicatrice, ora le tue artigliate sfiorano una superficie dura, liscia e coriacea, incassata nell’orbita come se fosse sempre stata lì. Senza fiatare, sfili di qualche centimetro la lama della tua spada per sfruttarne il riflesso lucido sotto la luce delle stelle.\nCiò che ti guarda indietro dall’acciaio ti mozza il fiato: al posto del vuoto ora brilla una pietra sfaccettata, luminosa e gialla come un frammento di sole, immobile e viva nella tua orbita.\nNon conosci il potere né il prezzo di ciò che ti ha appena marchiato. Colto dall’istinto di proteggere te stesso e i tuoi compagni da un’energia che non controlli, afferri una benda e la stringi attorno al capo, coprendo completamente la gemma dorata.\nNel preciso istante in cui l’oscurità cala su quell’occhio, il rumore del vento e del bruciatore sembra svanire. Accanto a te, immobile nello spazio stretto della cesta, si materializza la figura traslucida di un draconide dalle scaglie d’argento antico, opaco e segnato dal tempo. Non porta ornamenti vani, ma l’aura solenne di chi pesa ogni respiro e ogni colpa.\nSolleva un dito davanti al muso, facendoti segno di restare calmo e in silenzio, poi si china verso di te. La sua voce non risuona nell’aria, ma direttamente dentro le tue ossa, fredda e limpida come una lama in equilibrio sulla punta di un ago:\n\"Le tue preghiere sono giunte a me. Il tuo senso di giustizia è giunto a me. La tua determinazione nel salvare gli innocenti è giunta a me.\"\n\"Io non sono colui che credevi di invocare, Irath. Ma ho pesato le tue azioni, e la bilancia non mente. Ora, se accetti di diventare il mio più fedele servitore, ti garantisco che avrai le armi per ottemperare a tutto questo — partendo dal tuo stesso sguardo.\"\n\"Ogni qual volta coprirai quell’occhio con un velo, esso ti permetterà di vedere automaticamente la giustizia e le falsità celate nel mondo, così come ti concederà di parlare con il tuo Dio ogni volta che ne avrai necessità.\"\n\"Accetta, e rimarrò. Rifiuta, e scomparirò.\"\n\nRisposta di Irath: «Accetto Se questo è il prezzo per proteggere chi non può difendersi, lo prendo Fa' che il mio sguardo veda ciò che va protetto e ciò che va spezzato»\n\nDopo la risposta ha ricevuto il titolo: Irath, Occhiosole di Lendys.",
  extra: "«Accetto. Se questo è il prezzo per proteggere chi non può difendersi, lo prendo.» La gemma solare nell'orbita, il velo sull'occhio e il titolo Occhiosole di Lendys.",
};
const LENDYS_LORE = {
  title: "Lendys, la Scaglia della Giustizia",
  extra: "Figura · Divinità draconica — Mechanus",
  body: "Lendys è la Scaglia della Giustizia, l'Equilibratore, Colui che Pesa le Vite: il giudice severo della stirpe draconica, dalle geometrie perfette di Mechanus.\n\nIrath rivolgeva le sue preghiere a Io, il Supremo Drago, ma Io tace da decenni: a raccoglierle, in silenzio, è stato Lendys. Nella notte in mongolfiera prima della prossima sessione, una stella cadente ha colpito Irath nell'orbita vuota dell'occhio perduto, lasciandovi una gemma sfaccettata e luminosa come un frammento di sole. Coprendo l'occhio con un velo, Irath vede automaticamente la giustizia e le falsità celate nel mondo e può parlare con Lendys ogni volta che ne ha necessità.\n\nIrath ha accettato di diventare il suo più fedele servitore — «Fa' che il mio sguardo veda ciò che va protetto e ciò che va spezzato» — e ha ricevuto il titolo di Occhiosole di Lendys.",
};
const LENDYS_TRAIT = {
  id: "tratto-occhiosole-lendys",
  name: "Occhiosole di Lendys",
  detail: "Gemma solare nell'orbita dell'occhio perduto. Coprendo l'occhio con un velo, Irath vede automaticamente la giustizia e le falsità celate nel mondo e può parlare con Lendys ogni volta che ne ha necessità.",
  extra: "Dono di Lendys · notte in mongolfiera, 29 dicembre 2026",
  equipped: false,
};
const LENDYS_DEITY = "Lendys, la Scaglia della Giustizia (le preghiere non andavano a Io: le ha raccolte Lendys)";
const LENDYS_APPEARANCE_ADD = " Nell'orbita dell'occhio perduto brilla ora una gemma sfaccettata, gialla come un frammento di sole: la tiene coperta con un velo.";
/* Lore dalla chat Discord inoltrata da Andrea il 2026-12-29, voci
   approvate («Sì, aggiungi alla lore le voci proposte»): solo lore,
   nessun valore di scheda toccato. Inserite una sola volta da
   normalizeState (marcatore loreDiscordAt). */
const DISCORD_LORE = [
  { title: "Zanna di Shurruth", extra: "Oggetto · Pugnale — incubo a Sonno del Drago", body: "Pugnale ricavato dalla zanna di Shurruth, l'alto drago rosso. Dopo l'assedio e i duelli nelle grotte di Micosina, dormendo a Sonno del Drago Irath ha avuto un incubo: volava sopra foreste e montagne di cristalli neri, sotto un unico occhio ciclopico di oscurità planare, davanti a una sagoma immensa a forma di drago — non carne e ossa, ma una lacerazione nella realtà, ali come veli di nulla che strappano la magia dall'aria. Nel sogno il pugnale vibrava e la zanna, un tempo calda e bianca, diventava vitrea e trasparente, venata di luce viola ametista, sibilandogli in testa: «La zanna cerca il suo cuore o il suo vuoto». Brandendolo, si avvinghiava alla sua mano con dolore immane mentre il mostro d'ombra spalancava le fauci. Svegliatosi madido di sudore, Irath ha scoperto che anche da sveglio, avvicinando la mano, dall'elsa fuoriescono filamenti violacei che cercano di avvinghiarlo.\n\nPoteri (da VARYANON, 7 aprile 2026): Morso del Traditore — impugnando il pugnale, +1d4 danni extra da forza, che salgono a 2d6 se il bersaglio è un draconide. Sifone Arcano — se Irath subisce un danno magico, il pugnale incamera metà dei danni ricevuti e nel prossimo attacco con il pugnale può usare quel potere come danno extra. Sentinella Draconica — vantaggio in tutte le prove di Percezione e niente imboscate, grazie alle vibrazioni in presenza di nemici.\n\nRischi: Fame Termica — il pugnale assorbe il calore corporeo; dopo ogni scontro TS Costituzione CD 14 o svantaggio ad Atletica e Sopravvivenza per 1 ora per i brividi. Erosione del Giuramento — il pugnale odia la luce divina: a ogni uso del Potere Divino, TS Carisma CD 13 o niente Imposizione delle Mani fino a dopo un riposo breve. Brama Oscura — a ogni colpo critico col pugnale, TS Saggezza CD 13 o per un turno vede i compagni come ombre informi e deve attaccare il bersaglio più vicino, amico o nemico. Una volta ancorato alla mano, il pugnale non si stacca finché in un riposo breve o lungo Irath non prega Bahamut di liberarlo.\n\nFonte: chat Discord con VARYANON inoltrata da Andrea il 29 dicembre 2026." },
  { title: "I Recisori e la moneta di Zarak", extra: "Figura · Ammazza Draghi — Sigillo dei Recisori", body: "La «moneta» di Zarak porta incisa una testa di drago mozzata: è il Sigillo dei Recisori, l'infame stirpe degli Ammazza Draghi. Quando Irath l'ha riconosciuta (18 aprile 2026), ha ritratto la mano come se l'oggetto bruciasse, lasciandolo cadere nel fango: quel metallo, per lui, è stato temprato nel sangue dei suoi simili e benedetto dal giuramento di chi ha dedicato la vita a estinguere il suo popolo.\n\nDa quel momento Irath guarda Zarak con sospetto: non è stato lui a uccidere i draconidi, ma è imparentato con uno dei Recisori — il padre portava la morte alata sull'elmo — e per Irath il tradimento sembra ereditario. Il «portafortuna» di Zarak è diventato un muro tra loro. VARYANON ha però lasciato una porta aperta: in futuro potranno riavvicinarsi, se Zarak rinnegherà il suo passato… o no.\n\nLo stesso simbolo — testa recisa di drago — è ricomparso sulla tunica corazzata dello stregone dell'incubo del castello bruciato, legato alla Foresta di Smeraldo.\n\nFonte: chat Discord con VARYANON inoltrata da Andrea il 29 dicembre 2026." },
  { title: "La perdita delle ali (portale di Valerius)", extra: "Evento · Drago senza Ali", body: "Irath si è svegliato con un senso di leggerezza sbagliato, quasi nauseante. D'istinto ha provato a distendere le ali per darsi la spinta e scuotersi di dosso la polvere del crollo — ma non è successo nulla: dietro le spalle solo un vuoto freddo. Le sue ali da drago non ci sono più: al loro posto due cicatrici fresche, tese, marchiate dal fuoco del portale di Valerius. Le ali sono rimaste intrappolate nel collasso planare, recise di netto dall'energia del varco mentre si chiudeva sopra il gruppo. Irath è vivo, ma il cielo gli è stato strappato via.\n\nUn drago senza ali è un simbolo potente: da allora Irath ha vantaggio in tutte le prove di caratteristica in cui conta la sua presenza fisica (Carisma, Intimidazione, Persuasione…). È l'origine del tratto Drago senza Ali in scheda — che resta in tensione col Volo Draconico ancora presente: da chiarire col DM quale vale.\n\nFonte: chat Discord con VARYANON inoltrata da Andrea il 29 dicembre 2026." },
  { title: "Il castello bruciato e la Foresta di Smeraldo", extra: "Evento · Incubo / ricordo — lo stregone e il drago di fiamme", body: "All'accampamento di Kaelen, allontanandosi dai focolari, Irath è stato avvolto da una nebbia che sapeva di legno bruciato, pietra calcina e carne bruciata: le ombre degli alberi sono diventate le torri del suo castello in fiamme, con le grida della famiglia che invocava il suo nome. Senza ali — perse nel portale di Valerius — era doppiamente impotente.\n\nNella memoria, a sorvolare le torri sputando morte c'era un mastodontico drago; nella visione la verità è mutata: quella creatura non era carne e squame, ma un gigantesco drago magico di fiamme pure, evocato e lanciato contro la sua casa da uno stregone fermo in cima a una collina, la cui sagoma rideva nel vento. Sulla sua tunica corazzata, un dettaglio araldico agghiacciante: il simbolo di una testa recisa di drago, pulsante di luce nefasta — lo stesso Sigillo dei Recisori della moneta di Zarak. Al risveglio, ai piedi di Irath l'erba era ridotta in cenere nera in un cerchio perfetto.\n\nIl giorno dopo, un ciottolo verdastro gli ha dato l'illuminazione: quel simbolo è legato alla Foresta di Smeraldo, posto tanto bello quanto pericoloso. La strage della sua famiglia non fu opera di un drago vero, ma di uno stregone.\n\nFonte: chat Discord con VARYANON inoltrata da Andrea il 29 dicembre 2026." },
  { title: "Hiril e Argento, il Dio Volpe", extra: "Figura · Bosco Frondoso, Veridiana — Marchio della Luna d'Argento", body: "Hiril è cresciuta nel Bosco Frondoso, foresta antica che lambisce le mura di Veridiana, la grande città degli elfi. I genitori erano custodi di un piccolo santuario di Silvanus, ma nel bosco tutti veneravano un'entità più antica e locale: Argento, il Dio Volpe, spirito stesso della foresta, dal manto che brillava tra i rami nelle notti di luna piena.\n\nNell'anno della Cometa di Sangue, il druido anziano Morgath lesse i segni: una profezia antica si stava avverando. Vanthraxx, il Drago del Vuoto, entità di pura oscurità, sta per risvegliarsi e il suo primo obiettivo è Argento: se il Dio Volpe verrà divorato, la foresta morirà e l'oscurità si estenderà su tutto l'universo. Solo un eletto, scelto dal Dio stesso e segnato dal Marchio della Luna d'Argento, potrà cercare il modo di salvare Argento e fermare Vanthraxx.\n\nQuella notte Hiril sognò Argento rannicchiata ai piedi della Grande Quercia, con cerbiatti, conigli e uccelli terrorizzati dietro di lei e l'oscurità a forma di drago immenso sopra di loro: «Aiutami, piccola custode…». Al risveglio, sulla guancia destra le era apparso un segno luminoso: una mezzaluna stilizzata circondata da una costellazione di piccole stelle, brillante come diamanti purissimi — il Marchio della Luna d'Argento. Morgath le affidò la sua collana, un antico amuleto di diaspro, e la mandò a Veridiana: nei grandi archivi e nelle biblioteche proibite avrebbe trovato i primi indizi su come affrontare l'ombra.\n\nFonte: background di Hiril inoltrato da Andrea il 29 dicembre 2026 (chat Discord con VARYANON)." },
  { title: "La maledizione di Maglubiyet e Kragthor", extra: "Evento · Arena di Zahar — ginocchia frantumate", body: "Quando la lama di Irath ha staccato la testa del goblin, il sangue non si è sparso a terra: sfrigolando contro l'acciaio, si è impresso su palmo e polso come un tatuaggio spettrale — un occhio stilizzato sormontato da una mezzaluna aguzza. Maglubiyet aveva notato l'atto e marchiato Irath come «spezzatore indegno» delle sue prede: svantaggio alle prove di Carisma con i goblinoidi, goblin che lo notano sempre per primi e lo bersagliano con priorità, spasmi gelidi e guarigioni indebolite.\n\nLa maledizione è poi evoluta nel Giogo del Sangue Infame, attiva in tre situazioni: contro nemici indifesi o prigionieri (lama che si ribella: svantaggio a colpire e danno dimezzato), quando Irath invoca i poteri del giuramento (TS Carisma o Saggezza CD 13 o metà del danno della Punizione Divina gli si riflette addosso) e in presenza di goblinoidi o su campi di battaglia (i goblinoidi perdono ogni timore e hanno +1 a colpire contro di lui). Per spezzarla: un duello d'onore leale contro un campione goblinoidi, o un tributo di armi su un altare della guerra giusta.\n\nLa Regina Zulma gli ha indicato la via: l'arena clandestina nei bassifondi di Zahar, il cui campione era Kragthor, goblin gigante alto quasi tre metri. Quest offline (novembre 2026): superate le tre prove preliminari — la Fossa degli Spezzagambe (Atletica 29, con un 20 naturale), il Labirinto di Lame e Gas (23) e l'Imboscata degli Sgherri (Percezione 16: sorpreso alle spalle, −10 PF) — Irath ha affrontato Kragthor in tre fasi e lo ha atterrato lealmente, con un fendente netto e privo di crudeltà gratuita. Il fumo nerastro e la ruggine oleosa sono evaporati: debito di sangue estinto, marchio svanito per sempre.\n\nMa la libertà non è stata gratuita. Nel duello Kragthor lo ha afferrato per le gambe e sbattuto al suolo, quasi spezzandogli i legamenti e frantumandogli le rotule: Le Catene di Zahar (Ginocchia Frantumate) sono un malus permanente — velocità di movimento ridotta del 30% (da 9 metri a 6), scatto forzato che infligge 1d6 danni da sforzo alle gambe, svantaggio alle prove di Atletica per saltare o arrampicarsi. Quando piove o affronta una marcia faticosa, le ginocchia pulsano di un dolore sordo.\n\nFonte: chat Discord con VARYANON inoltrata da Andrea il 29 dicembre 2026." },
  { title: "Titoli precedenti di Irath", extra: "Titoli · Spezzacatene della Cenere Viva, Scagliavelata della Giustizia", body: "Prima di Occhiosole di Lendys, Irath ha portato altri due titoli, ognuno con un bonus e un malus permanenti e leggeri.\n\nSpezzacatene della Cenere Viva (8 dicembre 2026), ottenuto rivivendo cinque prove della sua giovinezza — il Giorno della Cenere Fredda, la Promessa Sussurrata tra i Vicoli, il Banchetto delle Maschere Sottili, l'Ultima Notte Prima del Bivio e il Respiro Sotto la Pioggia. Bonus Spezzacatene: +1 alle prove di Forza (Atletica) o ai tiri salvezza per liberarsi da intralcio/costrizione. Malus della Cenere Viva: −1 alle prove di Destrezza (Furtività) o ai tiri per agire con discrezione quando la tensione sale — la brace sotto la cenere non è mai davvero spenta.\n\nScagliavelata della Giustizia (16 dicembre 2026), ricevuto nella notte in mongolfiera dopo aver accettato Lendys: richiama le scaglie nere e la benda/velo che cela la gemma solare. Bonus Occhio Dietro il Velo: +1 ai tiri di Saggezza (Intuizione) per cogliere falsità, doppi fini o intenti celati. Malus Rigore della Sentenza: −1 ai tiri di Carisma (Persuasione) per ammorbidire una posizione, patteggiare o appellarsi alla compassione.\n\nIl 18 dicembre 2026 il titolo è stato sostituito da Irath, Occhiosole di Lendys (riduzione di 5 al danno radioso subito; malus sul danno necrotico/oscuro subito), che è il titolo attuale in scheda.\n\nFonte: chat Discord con VARYANON inoltrata da Andrea il 29 dicembre 2026." },
  { title: "Ametista viola scuro nello scudo", extra: "Oggetto · Incastonata il 23 dicembre 2026", body: "Il 23 dicembre 2026 Irath ha incastonato l'ametista viola scuro nel suo scudo. La pietra era tra gli oggetti annotati da ottobre (insieme alla Cintura della forza del gigante delle colline); l'incastonatura è l'ultimo gesto registrato prima della Distesa di Glacis e dell'isola di Oros Vulk. Che effetto abbia la pietra nello scudo non è ancora stato dichiarato dal Master.\n\nFonte: chat Discord con VARYANON inoltrata da Andrea il 29 dicembre 2026." },
];
/* Schede party aggiornate il 2026-12-29 su richiesta di Andrea: Hiril è
   compagna della Compagnia (non semplice alleata) e le schede degli altri
   sette riportano solo dati noti da riassunti, chat Discord e materiali
   forniti da Andrea. Ruolo/razza/classe solo se noti; campi modificabili.
   Inserimento una tantum in normalizeState (marcatore partySchedeAt):
   sostituisce le vecchie schede predefinite e, se Andrea ha già modificato
   una scheda, aggiunge l'aggiornamento in fondo senza cancellare le sue
   modifiche. Le foto party (photoDataUrl) non vengono mai toccate. */
const PARTY_UPDATES = [
  {
    "body": "Ruolo e identità\nCompagna della Compagnia dei Sette e druida. È il Guardiano della Volpe Argentata, scelta da Argento, il Dio Volpe. Razza e altri dati di scheda non sono noti dai materiali disponibili.\n\nStoria nota\nHiril è cresciuta nel Bosco Frondoso, foresta antica che lambisce le mura di Veridiana, la grande città degli elfi. I genitori erano custodi di un piccolo santuario dedicato a Silvanus, ma nel bosco tutti veneravano un'entità più antica e locale: Argento, spirito stesso della foresta. Da bambina imparava le erbe curative dalla madre e il linguaggio degli animali dal padre.\n\nNell'anno della Cometa di Sangue, il druido anziano Morgath lesse i segni di una profezia: Vanthraxx, il Drago del Vuoto, sta per risvegliarsi e il suo primo obiettivo è Argento; se il Dio Volpe verrà divorato, la foresta morirà e l'oscurità si estenderà ovunque. Quella notte Hiril sognò Argento rannicchiata ai piedi della Grande Quercia, con gli animali terrorizzati dietro di lei e l'oscurità a forma di drago sopra di loro: «Aiutami, piccola custode…». Al risveglio, sulla guancia destra le era apparso il Marchio della Luna d'Argento: una mezzaluna stilizzata circondata da piccole stelle, luminosa come diamanti purissimi. Morgath le affidò la sua collana, un antico amuleto di diaspro, e la mandò a Veridiana per cercare nei grandi archivi e nelle biblioteche proibite i primi indizi su come salvare Argento e fermare Vanthraxx.\n\nEventi e oggetti noti\nA Veridiana ha aiutato la Compagnia ad accedere al piano commerciale e borghese e ha tenuto per sé il Condotto dei Sospiri. Negli Archivi Proibiti il gruppo ha cercato di salvarla dal Guardiano Errante. Nella foresta corrotta ha ucciso la viverna psichica con il randello incantato, ottenendo un premio/maledizione non ancora chiarito. Il suo ritardo ha complicato la fuga dall'élite goblin nel Deserto di Solis; nel Tempio Dimenticato era con Zarak e il libro, e a Zahar ha rubato l'effige reale nel mausoleo insieme a Loki. Oggetti noti: collana-amuleto di diaspro di Morgath e randello incantato.\n\nRelazione con Irath\nÈ una compagna della Compagnia e condivide con Irath la lotta contro Vanthraxx. Nei materiali disponibili non è descritto un legame personale più specifico: questo campo resta modificabile.\n\nScheda aggiornata il 29 dicembre 2026 dai riassunti e dai materiali forniti da Andrea; tutti i campi restano modificabili.",
    "extra": "Compagnia dei Sette · Druida — Guardiano della Volpe Argentata",
    "oldBody": "Druida incontrata a Veridiana: ha aiutato il gruppo ad accedere al piano commerciale e borghese, tenuto per sé il Condotto dei Sospiri e ucciso la viverna psichica col randello incantato, ottenendo premio/maledizione.",
    "oldExtra": "Alleata del gruppo · Druida",
    "title": "Hiril"
  },
  {
    "body": "Ruolo e identità\nCompagno della Compagnia dei Sette. Razza, classe e altri dati di scheda non sono noti dai materiali disponibili.\n\nStoria nota\nAll'inizio della campagna restava aperta la domanda se Runara lo avesse curato e avesse parlato con Loki delle sue origini. Dopo il collasso del portale di Valerius, Thordak si è coperto con un sacco di iuta. Ha subito le conseguenze del contratto di Thistle e, grazie a Sibilus, avrebbe dovuto ricevere una spada magica: esito e proprietà non sono chiariti nei riassunti.\n\nIl suo passato familiare è legato all'Alto Elfo Narfam: la famiglia di Thordak ne nascondeva da generazioni l'omicidio. Insieme a Otto e Loki ha spezzato la maledizione e liberato Narfam; durante la fuga dal crollo Bram e Relic sono rimasti indietro. Quando il Giullare ha rivelato la sua vera essenza, Vorath, Divoratore degli Echi, Thordak ha sacrificato l'elsa di Narfam: Vorath è stata ridotta in polvere. In precedenza era stato rapito dal Giullare nei sotterranei di Skryfall.\n\nEventi e oggetti noti\nContratto di Thistle e sue conseguenze; possibile spada magica promessa tramite Sibilus; elsa di Narfam, sacrificata contro Vorath.\n\nRelazione con Irath\nCompagno della Compagnia: insieme a Irath ha affrontato e sconfitto Vorath, con Irath che sfogava la rabbia e Thordak che compiva il sacrificio dell'elsa. Altri dettagli personali non sono noti.\n\nScheda aggiornata il 29 dicembre 2026 dai riassunti forniti da Andrea; tutti i campi restano modificabili.",
    "extra": "Compagnia dei Sette · Razza e classe non note",
    "oldBody": "La sua famiglia nascondeva da generazioni l'omicidio dell'Alto Elfo Narfam; ha sacrificato l'elsa di Narfam per ridurre Vorath in polvere. Runara doveva curarlo. Dopo il portale di Valerius si è coperto con un sacco di iuta.",
    "oldExtra": "Compagnia dei Sette",
    "title": "Thordak"
  },
  {
    "body": "Ruolo e identità\nCompagno della Compagnia dei Sette. Era un aasimar ed è diventato demoniaco nello spirito e nella forma; classe e altri dati di scheda non sono noti. Chi sia davvero e perché sia così temuto resta una domanda aperta fin dalle prime sessioni.\n\nStoria nota\nA Sonno del Drago qualcuno lo ha attaccato e Runara doveva parlargli delle sue origini. Nella Guglia del Tuono Eterno ha fatto esplodere il Mastro Bibliotecario con la sua ferocia necrotica. Ha sconfitto Khaz-Mud il FangoForgia alla porta di Ossidiana del Cuore della Montagna, già in forma demoniaca, e con Otto e Thordak ha spezzato la maledizione di Narfam. Ha ritrovato Relic Naso d'Oro, suo fidato compagno, poi rivelatosi sicario del clan dei Ratti della Piaga.\n\nA Veridiana, allucinato dall'oro insieme a Otto, non ha visto la corruzione della Casa d'Aste; durante la fuga dagli Archivi Proibiti ha alleggerito Zarak. Con Otto ha sconfitto i quasit invisibili nella foresta corrotta. Dopo la battaglia per la Foresta di Smeraldo era sparito; è tornato ferito nel Deserto di Solis, ma aveva salvato Relic. Con Irath e Zarak ha posto fine al regno psicologico di Morrigan. A Zahar è stato risucchiato in un anello maledetto a forma di teschio, ha salvato gli Accademici con Enel e Fiona e ha rubato l'effige reale con Hiril. Allo scavo ha decapitato il generale orco Vrakov.\n\nEventi e oggetti noti\nTrasformazione demoniaca; anello maledetto a forma di teschio; legame con Relic Naso d'Oro, poi traditore del gruppo.\n\nRelazione con Irath\nCompagno della Compagnia, ma quasi un opposto morale: VARYANON ha descritto Irath come onesto, contrario ai sotterfugi e fedele alle regole, «esattamente l'esatto opposto di Loki». Hanno comunque combattuto fianco a fianco, per esempio contro Morrigan.\n\nScheda aggiornata il 29 dicembre 2026 dai riassunti e dalla chat Discord forniti da Andrea; tutti i campi restano modificabili.",
    "extra": "Compagnia dei Sette · Aasimar diventato demoniaco — classe non nota",
    "oldBody": "Un tempo aasimar, ora demoniaco nello spirito e nella forma; chi è davvero e perché è così temuto resta una domanda aperta. Ha fatto esplodere il Mastro Bibliotecario con la ferocia necrotica e decapitato Vrakov. Il suo fidato Relic si è rivelato un sicario.",
    "oldExtra": "Compagnia dei Sette",
    "title": "Loki"
  },
  {
    "body": "Ruolo e identità\nCompagno della Compagnia dei Sette. Razza, classe e altri dati di scheda non sono noti dai materiali disponibili; nei riassunti usa radici e poteri legati alla natura, senza che la classe sia dichiarata.\n\nStoria nota\nSul Soffio del Vento ha trovato la via di fuga quando l'acqua sospesa dalla Stasi idrica ha travolto il gruppo. A Skryfall ha stritolato Arthas l'Eterno con le radici. Ha scoperto che suo fratello è morto lasciandogli un messaggio criptico, il cui contenuto resta da chiarire. Nei sotterranei ha rotto la valvola del boiler, facendo salire la pressione e muovere il golem colossale.\n\nA Veridiana è diventato un eroe popolare uccidendo un capitano corrotto. Nel Tempio Dimenticato era con Fiona tra le spezie mentre il gruppo cercava le tre chiavi; a Zahar ha salvato gli Accademici con Loki e Fiona, ottenendo la pergamena contro le difese necrotiche di Malik. Allo scavo, Relic lo ha sequestrato attraverso il portale di Tesla. Nella stanza congelata, Auromsol lo ha inglobato insieme a Otto prima di essere ridotto in poltiglia.\n\nEventi e oggetti noti\nMessaggio criptico del fratello morto; sequestro da parte di Relic; inglobamento in Auromsol. Nella chat Discord, Irath rimuginava su un simbolo mostratogli da Enel, poi collegato alla Foresta di Smeraldo.\n\nRelazione con Irath\nCompagno della Compagnia; nessun legame personale più specifico è descritto nei materiali disponibili.\n\nScheda aggiornata il 29 dicembre 2026 dai riassunti e dalla chat Discord forniti da Andrea; tutti i campi restano modificabili.",
    "extra": "Compagnia dei Sette · Razza e classe non note",
    "oldBody": "Ha trovato la via di fuga dal Soffio del Vento, stritolato Arthas con le radici e ucciso un capitano corrotto a Veridiana diventando un eroe popolare. Suo fratello è morto lasciandogli un messaggio criptico. Sequestrato da Relic attraverso il portale di Tesla.",
    "oldExtra": "Compagnia dei Sette",
    "title": "Enel"
  },
  {
    "body": "Ruolo e identità\nCompagna della Compagnia dei Sette. Razza, classe e altri dati di scheda non sono noti dai materiali disponibili.\n\nStoria nota\nNella grotta psichica è stata attirata da un relitto con uno scrigno oscuro; nella stessa impresa un pezzo del Crogiolo dei Sette Fuochi, manufatto Thay creduto perduto, è stato recuperato da Kaelen. Nei sotterranei di Skryfall, Vane l'Alchimista le ha regalato il Cuore di Aethelgard per rimontare l'Alambicco delle Ere. Dopo la fuga dalle prigioni di Veridiana è tornata con un'armatura ancestrale.\n\nA Zahar era sparita; è tornata integra nel corpo ma devastata nella mente, prima della caduta nel Tempio Dimenticato, dove era con Enel tra le spezie. Quando Otto si è risvegliato diavolesco pronunciando il nome Bael, nei suoi occhi c'era terrore: un segreto che potrebbe incrinare il party. Ha salvato gli Accademici con Loki ed Enel. Nella stanza congelata dello scavo ha estratto la Sfera della Luce Perenne da Auromsol. Sull'isola di Oros Vulk, la sua statuetta è inspiegabilmente agitata.\n\nEventi e oggetti noti\nCuore di Aethelgard e Alambicco delle Ere; armatura ancestrale; statuetta agitata a Oros Vulk; sparizione a Zahar e ritorno con la mente devastata; reazione di terrore al nome Bael.\n\nRelazione con Irath\nCompagna della Compagnia; nessun legame personale più specifico è descritto nei materiali disponibili.\n\nScheda aggiornata il 29 dicembre 2026 dai riassunti forniti da Andrea; tutti i campi restano modificabili.",
    "extra": "Compagnia dei Sette · Razza e classe non note",
    "oldBody": "Attirata da un relitto con scrigno oscuro; ha recuperato un pezzo del Crogiolo dei Sette Fuochi e rimontato l'Alambicco delle Ere con il Cuore di Aethelgard. Ha estratto la Sfera della Luce Perenne da Auromsol. La sua statuetta è inspiegabilmente agitata a Oros Vulk.",
    "oldExtra": "Compagnia dei Sette",
    "title": "Fiona"
  },
  {
    "body": "Ruolo e identità\nCompagno della Compagnia dei Sette, mezzelfo/drow e figlio di un semidio. Classe e altri dati di scheda non sono noti dai materiali disponibili.\n\nStoria nota\nAlle Vette di Aethelgard ha fatto tiro a bersaglio con Irath che russava. Il suo tubo si è rivelato un sifone dell'anima: ha assorbito l'anima di Arthas fondendola con la Lancia dei Recisi. A Veridiana ha scoperto traffici loschi ed è morto; durante la fuga dalle prigioni sembrava perduto e Loki lo ha alleggerito. Negli Archivi Proibiti ha scoperto di essere figlio di un semidio: Lolth contrasta Shar, che vorrebbe il suo sangue per Vanthraxx. Zarak ha vinto ed è uscito con una spada ancestrale.\n\nCon Irath e Loki ha posto fine al regno psicologico di Morrigan; nel Tempio Dimenticato era con Hiril e il libro. A Zahar ha dato il colpo finale al Gran Visir Malik, dopo che il Warlock aveva sacrificato il corpo liberando Hazram l'Arido. Allo scavo, lui e Loki hanno pagato gli errori nelle sale di traduzione dei glifi e tra gli Specchi di luce lunare.\n\nEventi e oggetti noti\n«Moneta» con testa di drago mozzata, in realtà Sigillo dei Recisori e suo portafortuna; tubo-sifone dell'anima; Lancia dei Recisi fusa con l'anima di Arthas; spada ancestrale; sangue conteso da Lolth e Shar.\n\nRelazione con Irath\nIl punto più delicato del party: riconoscendo il Sigillo dei Recisori, Irath ha capito che Zarak è imparentato con gli Ammazza Draghi — il padre portava la morte alata sull'elmo — e da allora lo guarda con sospetto, pesando ogni sua parola. Non è stato Zarak a uccidere i draconidi, ma per Irath il tradimento sembra ereditario e il portafortuna è diventato un muro tra loro. VARYANON ha lasciato aperta la possibilità di un riavvicinamento se Zarak rinnegherà il suo passato… o no.\n\nScheda aggiornata il 29 dicembre 2026 dai riassunti e dalla chat Discord forniti da Andrea; tutti i campi restano modificabili.",
    "extra": "Compagnia dei Sette · Mezzelfo/drow, figlio di un semidio — classe non nota",
    "oldBody": "Figlio di un semidio: Lolth contrasta Shar, che vorrebbe il suo sangue per Vanthraxx. Il suo sifone dell'anima ha assorbito l'anima di Arthas fondendola con la Lancia dei Recisi; è uscito dalla Torre con una spada ancestrale. Ha dato il colpo finale a Malik.",
    "oldExtra": "Compagnia dei Sette",
    "title": "Zarak"
  },
  {
    "body": "Ruolo e identità\nCompagno della Compagnia dei Sette e warlock. Il suo Patrono è un diavolo di Azmodan; razza e altri dati di scheda non sono noti dai materiali disponibili.\n\nStoria nota\nNei sotterranei di Skryfall ha trovato uno scheletro ingabbiato suo amico. Ha potenziato la Scheggia del Vuoto in un circolo mistico e ha distrutto Vaelin, consigliere traditore di Skryfall, ricevendo un oggetto magico unico e l'informazione sulla prossima destinazione, Veridiana. Con Thordak e Loki ha spezzato la maledizione di Narfam. A Veridiana, allucinato dall'oro insieme a Loki, non ha visto la corruzione della Casa d'Aste; nella foresta corrotta ha sconfitto i quasit invisibili con Loki, ha visto i compagni pietrificati e una bacchetta che lo chiamava, e avrebbe voluto disintegrare Thistle.\n\nAll'oasi di Morrigan, la sua pietra nascondeva un'entità oltre il pensabile e l'altare si muoveva al comando del suo Patrono. Ha conquistato in parte la fiducia del Patrono ottenendo i Guanti della Tarasca Astrale. Nel Tempio Dimenticato era incosciente e trasportato da Irath; si è risvegliato diavolesco pronunciando il nome Bael, con terrore negli occhi di Fiona. Contro il Capitano delle Guardie di Sabbia ha ribaltato la situazione e con Irath ha ottenuto la parola d'ordine del palazzo. Nella stanza congelata, Auromsol lo ha inglobato insieme a Enel.\n\nEventi e oggetti noti\nScheggia del Vuoto potenziata; pietra con un'entità oltre il pensabile; Guanti della Tarasca Astrale; oggetto magico unico ricevuto dopo Vaelin, non descritto; nome Bael pronunciato al risveglio.\n\nRelazione con Irath\nCompagno della Compagnia: Irath lo ha trasportato incosciente nel Tempio Dimenticato e insieme hanno ottenuto la parola d'ordine per entrare nel palazzo di Zahar.\n\nScheda aggiornata il 29 dicembre 2026 dai riassunti forniti da Andrea; tutti i campi restano modificabili.",
    "extra": "Compagnia dei Sette · Warlock — Patrono: un diavolo di Azmodan",
    "oldBody": "Warlock: ha distrutto Vaelin, potenziato la Scheggia del Vuoto e ottenuto i Guanti della Tarasca Astrale dal suo Patrono, un diavolo di Azmodan. Si è risvegliato pronunciando il nome Bael. La sua pietra nasconde un'entità oltre il pensabile.",
    "oldExtra": "Compagnia dei Sette · Warlock",
    "title": "Otto"
  },
  {
    "body": "Ruolo e identità\nAlleato che segue la Compagnia dei Sette. Maestoso draconide bianco corazzato, detto la Lancia d'Alabastro, generale della Confederazione dei regni del Nord, proveniente da Picco d'Inverno. Classe e altri dati di scheda non sono noti dai materiali disponibili.\n\nStoria nota\nÈ arrivato a Zahar tra gli emissari dopo che Zulma è diventata regina e ha chiesto di continuare a seguire il gruppo in nome del regno di Zahar. Da allora viaggia con la Compagnia: era con loro all'accampamento dello scavo conquistato dalle forze di Vanthraxx e li ha seguiti verso la Distesa di Glacis in mongolfiera, per dieci giorni e dieci notti di volo, fino all'isola di Oros Vulk.\n\nEventi e oggetti noti\nTitolo di Lancia d'Alabastro e grado di generale della Confederazione dei regni del Nord; mandato a seguire il gruppo in nome di Zahar. Oggetti personali non noti.\n\nRelazione con Irath\nCompagno di viaggio e alleato della Compagnia; entrambi draconidi, Irath nero e Boreas bianco. Nei materiali disponibili non è descritto un legame personale più specifico.\n\nScheda aggiornata il 29 dicembre 2026 dai riassunti forniti da Andrea; tutti i campi restano modificabili.",
    "extra": "Alleato che segue la Compagnia · Draconide bianco corazzato, generale del Nord",
    "oldBody": "Maestoso draconide bianco corazzato, generale della Confederazione dei regni del Nord, da Picco d'Inverno. Presentato dalla Regina Zulma, ha chiesto di continuare a seguire il gruppo in nome del regno di Zahar.",
    "oldExtra": "Alleato del gruppo",
    "title": "Boreas, la Lancia d'Alabastro"
  }
];
function updatePartyEntries(entries, character) {
  if (character.partySchedeAt) return;
  let nextId = entries.reduce((max, e) => Math.max(max, e.id || 0), 0) + 1;
  PARTY_UPDATES.forEach((update) => {
    const entry = entries.find((e) =>
      e.kind === "party" && normalizeKey(e.title) === normalizeKey(update.title));
    if (!entry) {
      entries.push({ id: nextId++, kind: "party", title: update.title,
        dateText: "", body: update.body, extra: update.extra,
        mapDataUrl: "", photoDataUrl: "", createdAt: "", updatedAt: "" });
      return;
    }
    if (String(entry.body || "").includes("Scheda aggiornata il 29 dicembre 2026")) return;
    const isOldDefault =
      normalizeKey(entry.body) === normalizeKey(update.oldBody) &&
      normalizeKey(entry.extra) === normalizeKey(update.oldExtra);
    entry.body = isOldDefault
      ? update.body
      : (String(entry.body || "").trim() +
        "\n\n— Aggiornamento scheda (29 dicembre 2026) —\n" + update.body).slice(0, 20000);
    if (isOldDefault || normalizeKey(entry.extra) === normalizeKey(update.oldExtra)) {
      entry.extra = update.extra;
    }
    entry.updatedAt = new Date().toISOString();
  });
  character.partySchedeAt = "2026-12-29";
}
/* Foto party fornite da Andrea il 2026-12-29 (Zarak, Thordak, Fiona, Enel,
   Loki, Otto, Hiril, Boreas): party-photos.js contiene JPEG ridimensionate
   con lato lungo massimo 1200px, senza ritaglio. Inserimento una tantum in
   normalizeState (marcatore partyPhotosAt): photoDataUrl viene salvata nel
   browser e inclusa nel backup JSON/GitHub; una foto già caricata da Andrea
   non viene sovrascritta e, dopo l'inserimento, cambi/rimozioni restano. */
function insertPartyPhotos(entries, character) {
  if (character.partyPhotosAt) return;
  const photos = Array.isArray(window.IRATH_PARTY_PHOTOS)
    ? window.IRATH_PARTY_PHOTOS.filter((photo) => photo && photo.title &&
      typeof photo.photoDataUrl === "string" &&
      photo.photoDataUrl.startsWith("data:image/"))
    : [];
  if (!photos.length) return;
  let missing = 0;
  photos.forEach((photo) => {
    let entry = entries.find((e) =>
      e.kind === "party" &&
      (normalizeKey(e.title) === normalizeKey(photo.title) ||
        normalizeKey(e.title).startsWith(normalizeKey(photo.title).split(" ")[0] + " ")));
    if (!entry) {
      const update = PARTY_UPDATES.find((item) =>
        normalizeKey(item.title) === normalizeKey(photo.title));
      if (!update) { missing += 1; return; }
      entry = { id: entries.reduce((max, e) => Math.max(max, e.id || 0), 0) + 1,
        kind: "party", title: update.title, dateText: "", body: update.body,
        extra: update.extra, mapDataUrl: "", photoDataUrl: "",
        createdAt: "", updatedAt: "" };
      entries.push(entry);
    }
    if (!entry.photoDataUrl) {
      entry.photoDataUrl = photo.photoDataUrl;
      entry.updatedAt = new Date().toISOString();
    }
  });
  if (!missing) character.partyPhotosAt = "2026-12-29";
}
/* Pulizia una tantum dei duplicati esatti (2026-12-29): stesso tipo, titolo,
   data, testo e campo extra. Conserva la copia con foto/mappa; se le copie
   hanno foto o mappe diverse non cancella nulla. Voci con lo stesso titolo ma
   contenuto diverso restano tutte e vengono solo segnalate in interfaccia. */
function dedupeExactEntries(entries, character) {
  if (character.entriesDedupeAt) return entries;
  const groups = new Map();
  entries.forEach((entry) => {
    const key = JSON.stringify([
      entry.kind,
      String(entry.title || "").trim().toLowerCase(),
      String(entry.dateText || "").trim(),
      String(entry.body || "").trim(),
      String(entry.extra || "").trim(),
    ]);
    groups.set(key, (groups.get(key) || []).concat([entry]));
  });
  const removeIds = new Set();
  groups.forEach((group) => {
    if (group.length < 2) return;
    const mapUrls = new Set(group.map((e) => e.mapDataUrl).filter(Boolean));
    const photoUrls = new Set(group.map((e) => e.photoDataUrl).filter(Boolean));
    if (mapUrls.size > 1 || photoUrls.size > 1) return;
    const keeper = group.slice().sort((a, b) => {
      const mediaA = (a.mapDataUrl ? 1 : 0) + (a.photoDataUrl ? 1 : 0);
      const mediaB = (b.mapDataUrl ? 1 : 0) + (b.photoDataUrl ? 1 : 0);
      return mediaB - mediaA || a.id - b.id;
    })[0];
    group.forEach((entry) => { if (entry.id !== keeper.id) removeIds.add(entry.id); });
  });
  character.entriesDedupeAt = "2026-12-29";
  return entries.filter((entry) => !removeIds.has(entry.id));
}
function insertDiscordLore(entries, character) {
  if (character.loreDiscordAt) return;
  const hasEntry = (title) => entries.some((e) =>
    e.kind === "lore" && normalizeKey(e.title) === normalizeKey(title));
  let nextId = entries.reduce((max, e) => Math.max(max, e.id || 0), 0) + 1;
  DISCORD_LORE.forEach((lore) => {
    if (!hasEntry(lore.title)) {
      entries.push({ id: nextId++, kind: "lore", title: lore.title,
        dateText: "", body: lore.body, extra: lore.extra,
        mapDataUrl: "", createdAt: "", updatedAt: "" });
    }
  });
  character.loreDiscordAt = "2026-12-29";
}
/* Storia dettagliata di Irath (2026-12-29, storia.js): prologo, 21 capitoli
   e appendici approvati da Andrea, inseriti una sola volta nel Diario
   (marcatore storiaDettagliataAt). Correzione: occhio perso per una prova
   di coraggio, in cambio l'alabarda Bastione. Niente sezione «Oggetti e
   segni di Irath»; luoghi con mappe, sessioni, lore, party e note non si
   toccano. Capitoli modificabili; modifiche/eliminazioni rispettate. */
function insertStoriaDettagliata(entries, character) {
  if (character.storiaDettagliataAt) return;
  const chapters = Array.isArray(window.STORIA_IRATH) ? window.STORIA_IRATH : [];
  const hasEntry = (title) => entries.some((e) =>
    e.kind === "storia" && normalizeKey(e.title) === normalizeKey(title));
  let nextId = entries.reduce((max, e) => Math.max(max, e.id || 0), 0) + 1;
  chapters.forEach((chapter) => {
    if (!hasEntry(chapter.title)) {
      entries.push({ id: nextId++, kind: "storia", title: chapter.title,
        dateText: chapter.dateText || "", body: chapter.body,
        extra: chapter.extra || "", mapDataUrl: "", photoDataUrl: "",
        createdAt: "", updatedAt: "" });
    }
  });
  if (chapters.length) character.storiaDettagliataAt = "2026-12-29";
}
function storiaRank(entry) {
  const text = String(entry.extra || "") + " " + String(entry.title || "");
  if (/prologo/i.test(text)) return 0;
  const match = /capitolo\s+(\d+)/i.exec(text);
  if (match) return Number(match[1]);
  if (/allineamento/i.test(text)) return 902;
  if (/appendice/i.test(text)) return 901;
  return 999;
}
const PODCAST_SERIES = [
  { id: "campagna", title: "Campagna — dal punto di vista di Irath",
   
    empty: "Nessun episodio ancora: aggiungi il primo recap della campagna." },
];
const PODCAST_UNICO = {"id": "pod-campagna-diari-drago-nero", "series": "campagna", "title": "Irath: i diari del drago nero", "dateText": "2026-12-29", "description": "Unico podcast dai diari di Irath: 16 minuti e 45 secondi, voce singola dal punto di vista di Irath, dal giorno della cenere fredda e dal castello bruciato e le ali perdute alla notte in mongolfiera con Lendys. Occhio perso per una prova di coraggio, in cambio l'alabarda Bastione del Sacrificio Eterno. Audio salvato nel repository GitHub pubblico, come il backup: usa «Condividi / copia link» per mandare la pagina Podcast a chi vuoi.", "audioUrl": "https://andreacosta99.github.io/diario-di-irath/podcast.js"};
/* Unico podcast dai diari di Irath (2026-12-29, approvato da Andrea).
   Dal 2026-12-30, su sua scelta, l'audio sta nel repository GitHub
   pubblico come il backup: podcast.js (MP3 ricompresso) si carica solo
   quando Andrea preme Ascolta. Gli episodi precedenti sono rimossi dal
   diario, i file locali restano. */
const PODCAST_DEFAULT = [PODCAST_UNICO];
/* Podcast unico (2026-12-29): sostituisce tutti gli episodi con «Irath: i
   diari del drago nero» una sola volta (marcatore podcastUnicoAt); dopo,
   episodi aggiunti o rimossi da Andrea non vengono annullati. Non tocca
   voci del diario, luoghi con mappe o le rimozioni di Andrea. */
function applyPodcastUnico(character) {
  if (character.podcastUnicoAt) return;
  character.podcasts = [clone(PODCAST_UNICO)];
  character.podcastUnicoAt = "2026-12-29";
}
/* Podcast nel repository pubblico (2026-12-30): sposta una sola volta
   l'episodio unico dal link temporaneo in scadenza a podcast.js, solo se
   è ancora presente con quel link. Non lo reinserisce se Andrea lo ha
   eliminato e non sovrascrive un diverso link scelto da lui. */
function applyPodcastGithub(character) {
  if (character.podcastGithubAt) return;
  character.podcasts = (character.podcasts || []).map((episode) => {
    if (!episode || episode.id !== PODCAST_UNICO.id) return episode;
    const oldTemporaryLink = /muse\.ai\/files\//i.test(episode.audioUrl || "");
    const expiryText = /scade il 31 dicembre 2026/i.test(episode.description || "");
    if (!oldTemporaryLink && !expiryText) return episode;
    return Object.assign({}, episode, {
      audioUrl: oldTemporaryLink ? PODCAST_UNICO.audioUrl : episode.audioUrl,
      description: String(episode.description || "")
        .replace(/Link condivisibile \(scade il 31 dicembre 2026\): usa «Condividi \/ copia link» per mandarlo a chi vuoi\./i,
          "Audio salvato nel repository GitHub pubblico, come il backup: usa «Condividi / copia link» per mandare la pagina Podcast a chi vuoi.")
        .replace(/\s*\(scade il 31 dicembre 2026\)/i, ""),
    });
  });
  character.podcastGithubAt = "2026-12-30";
}
/* Podcast rigenerato v59 (16:45): aggiorna descrizione/data episodio
   unico se ancora con vecchia durata; non reinserisce se eliminato. */
function applyPodcastV59(character) {
  character.podcasts = (character.podcasts || []).map((episode) =>
    episode && episode.id === PODCAST_UNICO.id && /15 minuti/.test(episode.description || "")
      ? Object.assign({}, episode, { description: PODCAST_UNICO.description, dateText: "2026-12-30" })
      : episode);
}
/* Integrazione libri del Master (2026-12-30, v56, approvata da Andrea dopo
   lettura delle differenze): passato giovanile di Irath e dettagli nuovi in
   coda ai capitoli esistenti, dossier compagni in coda alle schede party.
   Esclusioni tassative: niente Debiti, domande irrisolte, Xylo, oggetti
   esclusi, sezioni rimosse, famiglio Leone in scheda; occhio prova di
   coraggio, marchio svanito e ginocchia invariati; bracciali Guerriero di
   Duna. Podcast non toccato. Marcatore libriMasterAt, idempotente. */
const STORIA_INTEGRAZIONI_LIBRI = [{"title": "Capitolo 1 — Il giorno della cenere fredda e il castello che brucia", "append": "Prima del castello bruciato, però, c'era già stato il giorno della cenere fredda. Ero giovane, non ancora paladino, quando un luogo della comunità prese fuoco e la gente restò intrappolata tra fumo e travi cadute. Mi gettai dentro e reggendo l'urto con il corpo lasciai passare gli altri. Li salvai, ma quella notte capii una cosa che il giuramento avrebbe poi reso legge: salvare qualcuno non restituisce la pace, la sposta. La sposta su chi resta, su chi deve ricominciare, su chi ha visto la morte da vicino e deve imparare a dormire di nuovo.\n\nPoi ci fu la promessa sussurrata tra i vicoli. Un amico di giovinezza mi confidò un segreto pericoloso, una colpa che poteva rovinarlo. Non lo coprii e non lo denunciai: lo affrontai, gli strappai una confessione e pretesi che fosse lui stesso a ripagare. La misericordia, imparai, non è cancellare la colpa degli altri. È restare accanto a chi deve rimediare, anche quando sarebbe più facile voltarsi dall'altra parte.\n\nAl banchetto delle maschere sottili vidi l'altra faccia della nobiltà: notabili cortesi, sorrisi perfetti, parole gentili come lame pulite, e sotto quella cortesia una freddezza precisa verso i draconidi neri. Da allora diffido delle cortesie che umiliano, di chi ti fa posto a tavola solo per ricordarti che non è la tua tavola.\n\nL'ultima notte prima del bivio scelsi di lasciare la vita ordinaria e la casa. Presi la chiave, pochi oggetti, il profumo e abiti dignitosi: non per vanità, ma perché un drago che parte deve portare con sé la prova di chi era, anche quando non sa ancora chi diventerà.\n\nE porto anche la brace della Cenere Viva. Quando la tensione sale, quella brace si riaccende e tradisce la mia presenza: chi mi cerca sente che sono vicino prima di vedermi. È un titolo e un avvertimento insieme. Un drago che non può nascondersi deve imparare a stare alla luce senza abbassare lo sguardo."}, {"title": "Capitolo 3 — Runara, la Fonte e l'artiglio di Shurruth", "append": "L'orsogufo, quel giorno, non morì: si ritirò ferito, e l'artiglio di Shurruth restò tra radici e pietre, come se la foresta stessa non volesse toccarlo. Avvertii i compagni di non prenderlo a mani nude. Shurruth non era un semplice drago antico: era un drago elementale soggiogato da Vanthraxx, e la sua zanna cercava ancora un cuore o un vuoto in cui piantarsi."}, {"title": "Capitolo 4 — La lettera di Loki, il gufo-orso e la cascata", "append": "Ripensando a quei giorni capisco anche un'altra cosa: l'attacco a Loki non fu casuale. Era preciso, mirato, come se qualcuno sapesse esattamente chi colpire e quando. Loki sparisce per proteggere gli altri, ma quella volta era lui il bersaglio disegnato sulla mappa di qualcun altro."}, {"title": "Capitolo 5 — Le Grotte di Micosina e salvare Loki", "append": "Nelle Grotte di Micosina i cristalli neri non riflettevano la luce: la bevevano. Ogni torcia sembrava più debole, ogni incantesimo luminoso più corto, come se la caverna avesse fame di chiarore. È un dettaglio che ricordo bene, perché un paladino senza luce deve affidarsi alla voce dei compagni."}, {"title": "Capitolo 7 — Soffio del Vento: rituale, mimic e fantasmi", "append": "La moneta tornò a pesare tra noi nella radura, lontano dalla nave. La guardai cadere nel fango e dissi a Zarak quello che pensavo davvero: «Quella non è una moneta, mezzelfo. È un trofeo». Lui non la raccolse subito. In quel silenzio capii la mia autocritica più dura: condannare Zarak per il sangue che porta mi renderebbe uguale ai Recisori, che uccidono i draconidi per ciò che sono e non per ciò che fanno. Il muro tra noi non è solo la moneta. È anche il suo silenzio, e forse la mia paura di tendergli la mano troppo presto.\n\nAll'osservatorio Zarak tirò fuori dalla borsa da erborista quella stessa moneta e ricordò il simbolo visto nella parte interna dell'elmo di suo padre. Mi chiese aiuto perché seguo la via del paladino come suo padre, e intanto modellava un lungo ramo per una punta di lancia trovata sul fondo marino. Un mezzelfo, un drago nero, una moneta nel fango e una lancia da ricostruire: la compagnia è anche questo, pezzi di passato che cercano una forma nuova.\n\nDevo confessare anche la benedizione misurata male. Una volta credetti una benedizione più ampia e più duratura di quanto fosse davvero, e i compagni si mossero fidandosi della mia parola. Nessuno morì per questo, ma la lezione restò: serve precisione anche nella preghiera. Chi promette protezione deve sapere esattamente quanto può proteggere."}, {"title": "Capitolo 8 — Vanthraxx, Valerius e la perdita delle ali", "append": "Quando mi svegliai senza ali, la prima sensazione fu una leggerezza sbagliata. Il corpo cercava ancora il cielo: un arto fantasma di cielo, muscoli che si tendevano per aprire ali che non c'erano più. Da allora ho cercato armi lunghe e scudi, modi per allungare il braccio e coprire gli altri da terra. Avevo chiesto un'alabarda per proteggere da più lontano, sapendo che sarebbe arrivata non senza prezzo: un uomo senza ali cerca sempre un modo per allungare il braccio. E quando riconobbi il Bastione, capii la frase che da allora mi guida: un drago che non può volare deve decidere dove piantare i piedi."}, {"title": "Capitolo 9 — Vette di Aethelgard, alveare e Ape Regina", "append": "A Kaelen restano altri dettagli che non voglio perdere: le briciole, Zarak che fingeva di dormire, la nebbia bassa sull'accampamento. Dopo la visione del castello bruciato, intorno a me restò un cerchio di cenere nera perfetto, come se il fuoco del passato avesse disegnato un confine sul terreno. Fu Enel a mostrarmi il simbolo della Foresta di Smeraldo e a collegarlo a ciò che avevo visto. Il passato non mi inseguiva soltanto: mi lasciava segni da leggere."}, {"title": "Capitolo 10 — Grotta psichica, Crogiolo dei Sette Fuochi e Skyfall", "append": "Nella grotta psichica i nostri sensi erano sparpagliati tra gli eroi: uno vedeva, uno udiva in ritardo, uno sentiva il tatto di cose lontane. Il Tessitore non ci attaccava solo con i fili, ma con percezioni e pensieri mescolati, costringendoci a fidarci delle voci degli altri più che dei nostri occhi.\n\nIn quei luoghi incontrammo anche i Fantasmi rossi di Thay, presenze che portavano con sé l'odore di una magia antica e crudele. Il Crogiolo dei Sette Fuochi non era un semplice manufatto perduto: era un pezzo di Thay che continuava a chiamare chi lo aveva creato."}, {"title": "Capitolo 11 — Guglia del Tuono Eterno, biblioteche e Giullare", "append": "Vane, l'alchimista dei sotterranei, era un nano: mani esperte, occhi stanchi, e la calma di chi ha visto troppi esperimenti finire male per stupirsi ancora. Nei suoi laboratori la compagnia imparò che anche la conoscenza, senza misura, diventa una trappola con le provette."}, {"title": "Capitolo 13 — Foresta corrotta, viverna e battaglia per la Foresta di Smeraldo", "append": "Il riposo nella casetta sull'albero, nella Foresta di Smeraldo, fu come avere ali prestate per una notte: stare in alto, guardare le foglie, dividere gallette di lichene secco e razioni come fossero un banchetto. Chi divide il poco che ha non è povero. È già ricco di compagni."}, {"title": "Capitolo 14 — Deserto di Solis, Silt-Glow e maledizione di Maglubiyet", "append": "Devo scrivere anche la parte che mi condanna: il goblin che decapitai nel deserto era indifeso. Non stava combattendo, non poteva difendersi, e la distinzione tra nemico e prigioniero non mi assolve. Il marchio di Maglubiyet nacque da quella crudeltà, e anche se il marchio è svanito per sempre, la memoria di quel gesto resta mia. Un paladino non cancella le proprie colpe: le porta come pietre in tasca, per ricordarsi il peso di ogni lama."}, {"title": "Capitolo 15 — Oasi di Morrigan, acqua necrotica e Terrore Spettrale Draconico", "append": "All'oasi Otto capì prima di tutti che quel luogo ci stava disponendo, come pedine su una scacchiera invisibile: ognuno al posto giusto per essere separato dagli altri e colpito nella paura più personale. Fu il suo «Basta» a incrinare il miraggio. Morrigan combatteva dividendo la compagnia con paure su misura; Otto rispose restando Otto, testardo e impossibile da disporre.\n\nE Zik-Zat non era un nome qualunque: era un membro della famiglia degli ZZ, e quel dettaglio dice molto di Zahar, dove anche i nomi portano clan, debiti e protezioni invisibili."}, {"title": "Capitolo 17 — Tre attacchi, Malik, Zulma regina e Boreas", "append": "A Zahar non ci furono solo missioni e tradimenti: ci furono anche sicari assoldati dagli ex soldati di Malik, uomini che avevano perso un padrone e cercavano vendetta a pagamento. E il duello con Kragthor nell'arena va ricordato in fasi, come si ricorda una tempesta: l'affondo iniziale, la breccia aperta nella sua guardia, il fendente d'onore, e la presa terribile con cui Kragthor mi frantumò le rotule durante il duello. Il marchio di Maglubiyet svanì, le ginocchia restarono rotte. Proteggere prima di vendicare: questa è la frase che porto fuori da Zahar, insieme al dolore che torna con la pioggia e con le marce lunghe."}, {"title": "Capitolo 18 — Scavo, Vrakov, Relic e Auromsol", "append": "La Sfera della Luce Perenne, quando Fiona la estrasse da Auromsol, si autoproteggeva al contatto con l'aria glaciale: il ghiaccio si richiuse intorno a lei come una mano che non vuole lasciare andare ciò che custodisce. Non era solo un artefatto da recuperare. Era una luce che aveva imparato a difendersi dal freddo e dagli uomini."}];
const PARTY_DOSSIER_LIBRI = [{"title": "Zarak", "append": "Dossier dal Libro Primo (30 dicembre 2026)\nMezzelfo drow. Sua madre fuggì già incinta; il vero padre è Garagos, dio dato per morto dopo lo scontro con Tempus, mentre l'uomo creduto padre, generale dei Recisi, era solo il salvatore della madre. Zarak ha ucciso l'assassina del padrastro e della madre. Shar vuole sacrificarlo a Vanthraxx, Lolth lo protegge per un fine ignoto; è stato contattato e si è alleato con Vhaeraun, con nuovi poteri e un retaggio maledetto. La spada ancestrale è «figlia del sangue della grande sacerdotessa che aveva ucciso sua madre». Suo padre era un paladino; Zarak porta borsa da erborista e strumenti da intagliatore. Resta il legame con i Recisori Ammazza Draghi e la moneta con la testa recisa: per Irath il giudizio su Zarak deve pesare le sue scelte, non solo il suo sangue."}, {"title": "Otto", "append": "Dossier dal Libro Primo (30 dicembre 2026)\nHalfling contadino. La sua pietra senziente è un sigillo arcano di contenimento: dentro c'è Bael, duca di Minauros, terzo strato dei Nove Inferi, vassallo di Mammon. La Scheggia del Vuoto è collegata alla pietra e al sigillo. All'oasi Otto ha percepito che il luogo stava disponendo i compagni e il suo «Basta» ha incrinato il miraggio di Morrigan."}, {"title": "Enel", "append": "Dossier dal Libro Primo (30 dicembre 2026)\nPartito da una fattoria, fratello di Raiden. Ranger e guerriero errante permeato di magia primordiale, marchiato da Talona che lo vuole morto. La sua famiglia si è rivelata una messinscena; un fratellastro o amico creduto morto è nelle mani dello schiavista Calimshan, verso le Piane di Vulcania. Enel ha chiesto a Eldath di intercedere con Selûne. Resta anche la versione già nota nel Diario del fratello morto con messaggio criptico: le due versioni vanno chiarite in sessione."}, {"title": "Fiona", "append": "Dossier dal Libro Primo (30 dicembre 2026)\nMaga della Compagnia. La sua statuetta orribile causava incubi a chi le stava vicino e ora impaurisce lei più di prima; il suo cambiamento è legato a quanto accaduto a Zahar, tra sparizione, Tempio Dimenticato e ritorno con la mente devastata. A Oros Vulk la statuetta era inspiegabilmente agitata."}, {"title": "Loki", "append": "Dossier dal Libro Primo (30 dicembre 2026)\nLadro aasimar diventato inconsciamente stregone tiefling. Ha cercato il Supremo Ao e Cyric è interceduto per Ao mostrandogli verità e visioni macabre. Il suo sangue draconico si è risvegliato bevendo un distillato purificato del proprio sangue, creato con il sacrificio del Distillatore delle Ere di Fiona. Resta il dubbio se sia il distruttore di draghi e boia di bambini elfi delle visioni o il Loki che si rifiuta di inginocchiarsi agli dèi. Porta un pugnale dai poteri inimmaginabili ottenuto nel tunnel antico sotterraneo. Come Irath, ha perduto le ali."}, {"title": "Hiril", "append": "Dossier dal Libro Primo (30 dicembre 2026)\nAlta elfa druida, tatuaggio a luna crescente color argento sul viso. È partita per salvare il dio volpe della sua tribù nell'enclave di smeraldo e nasconde qualcosa di strano. Nel Diario resta Guardiano della Volpe Argentata contro Vanthraxx, compagna stabile della compagnia fino a Glacis."}, {"title": "Boreas, la Lancia d'Alabastro", "append": "Dossier dal Libro Primo (30 dicembre 2026)\nDraconide bianco alto due metri, emissario e lasciapassare in persona della regina Zulma verso lo scavo. Ha chiesto di seguire il gruppo per terminare la missione con l'apertura del blocco di ghiaccio della Sfera della Luce Perenne. Generale della Confederazione dei regni del Nord, da Picco d'Inverno."}, {"title": "Thordak", "append": "Dossier dal Libro Primo (30 dicembre 2026)\nChierico nano, ferite metalliche come segno distintivo. Il Libro Primo lo dà con destino ignoto dopo la scorta a Veridiana, ma nel Diario resta compagno della Compagnia dei Sette: la sua assenza nella Parte Quarta del Libro va chiarita in sessione, senza cancellare ciò che la compagnia ha vissuto con lui."}];
function applyLibriMaster(entries, character) {
  /* v58: gira sempre, idempotente per contenuto. Rimuove definitivamente
     Appendice, «Ciò che resta da fare», Fili aperti e Appunti anche dai dati
     locali già salvati, senza reintrodurli. Inserisce i capitoli assenti da
     storia.js e garantisce la cenere fredda all'inizio del Capitolo 1,
     preservando le modifiche di Andrea. */
  for (let i = entries.length - 1; i >= 0; i--) {
    const t = String(entries[i].title || "").toLowerCase();
    if (entries[i].kind === "storia" &&
        (t.startsWith("appendice") || t.includes("ciò che resta da fare") ||
         t.includes("fili aperti") || t.includes("appunti del diario"))) {
      entries.splice(i, 1);
    }
  }
  const chapters = Array.isArray(window.STORIA_IRATH) ? window.STORIA_IRATH : [];
  let nextId = entries.reduce((max, e) => Math.max(max, e.id || 0), 0) + 1;
  chapters.forEach((chapter) => {
    const chapterNum = /^capitolo\s+(\d+)\b/i.exec(chapter.title);
    const exists = entries.some((e) =>
      e.kind === "storia" &&
      (normalizeKey(e.title) === normalizeKey(chapter.title) ||
       (chapterNum && new RegExp("^capitolo\\s+" + chapterNum[1] + "\\b", "i").test(String(e.title || "")))));
    if (!exists) {
      entries.push({ id: nextId++, kind: "storia", title: chapter.title,
        dateText: chapter.dateText || "", body: chapter.body,
        extra: chapter.extra || "", mapDataUrl: "", photoDataUrl: "",
        createdAt: "", updatedAt: new Date().toISOString() });
    }
  });
  STORIA_INTEGRAZIONI_LIBRI.forEach((item) => {
    const entry = entries.find((e) =>
      e.kind === "storia" && normalizeKey(e.title) === normalizeKey(item.title));
    if (!entry || String(entry.body || "").includes(item.append.slice(0, 60))) return;
    entry.body = String(entry.body || "").trimEnd() + "\n\n" + item.append;
    entry.updatedAt = new Date().toISOString();
  });
  const cap1 = entries.find((e) =>
    e.kind === "storia" && /^capitolo\s+1\b/i.test(String(e.title || "")));
  if (cap1) {
    const cenere = STORIA_INTEGRAZIONI_LIBRI[0].append;
    let body = String(cap1.body || "");
    if (body.includes(cenere) && !body.startsWith(cenere)) {
      body = body.replace("\n\n" + cenere, "").replace(cenere, "").trim();
    }
    if (!body.startsWith(cenere)) body = cenere + "\n\n" + body;
    cap1.title = "Capitolo 1 — Il giorno della cenere fredda e il castello che brucia";
    cap1.extra = "Capitolo 1 · Il giorno della cenere fredda, origini e castello";
    if (cap1.body !== body) { cap1.body = body; cap1.updatedAt = new Date().toISOString(); }
  }
  PARTY_DOSSIER_LIBRI.forEach((item) => {
    let entry = entries.find((e) =>
      e.kind === "party" && normalizeKey(e.title) === normalizeKey(item.title));
    if (!entry) {
      const update = PARTY_UPDATES.find((u) =>
        normalizeKey(u.title) === normalizeKey(item.title));
      if (!update) return;
      entry = { id: nextId++, kind: "party", title: update.title,
        dateText: "", body: update.body, extra: update.extra,
        mapDataUrl: "", photoDataUrl: "", createdAt: "",
        updatedAt: new Date().toISOString() };
      entries.push(entry);
    }
    if (String(entry.body || "").includes("Dossier dal Libro Primo (30 dicembre 2026)")) return;
    entry.body = String(entry.body || "").trimEnd() + "\n\n" + item.append;
    entry.updatedAt = new Date().toISOString();
  });
  character.libriMasterAt = "2026-12-30-v58";
}
function normalizeState(raw) {
  const seed = clone(window.IRATH_SEED);
  if (!seed.character.familiar) seed.character.familiar = defaultFamiliar();
  const base = { character: seed.character, entries: seed.entries, state: seed.state };
  if (!raw || typeof raw !== "object" || !raw.character || !Array.isArray(raw.entries)) {
    base.entries = dedupeExactEntries(base.entries, base.character);
    insertDiscordLore(base.entries, base.character);
    insertStoriaDettagliata(base.entries, base.character);
    applyLibriMaster(base.entries, base.character);
    applyPodcastUnico(base.character);
    applyPodcastGithub(base.character);
    applyPodcastV59(base.character);
    applyWeaponsProficiency(base.character);
    applyFamiliarSimba(base.character);
    updatePartyEntries(base.entries, base.character);
    insertPartyPhotos(base.entries, base.character);
    return base;
  }
  const character = Object.assign({}, seed.character, raw.character);
  character.abilities = Object.assign({}, seed.character.abilities, raw.character.abilities || {});
  character.coins = Object.assign({}, seed.character.coins, raw.character.coins || {});
  character.deathSaves = Object.assign({ successes: 0, failures: 0 }, raw.character.deathSaves || {});
  character.title = Object.assign({}, seed.character.title, raw.character.title || {});
  character.familiar = Object.assign({}, defaultFamiliar(), raw.character.familiar || {});
  character.familiar.abilities = Object.assign({}, defaultFamiliar().abilities,
    (raw.character.familiar || {}).abilities || {});
  if (!Array.isArray(character.title.history)) character.title.history = [];
  ["weapons", "equipment", "features", "traits", "feats", "resistances", "customSpells",
   "preparedSpells", "saveProficiencies", "skillProficiencies",
   "skillProficiencyExceptions", "trainingProficiencies",
   "conditions", "inventory", "magicItems"].forEach((k) => {
    if (!Array.isArray(character[k])) character[k] = clone(seed.character[k] || []);
  });
  /* Descrizioni dal manuale: aggiunte per nome agli oggetti che non ne hanno
     una, senza sovrascrivere descrizioni o modifiche già presenti sul dispositivo. */
  ["inventory", "equipment"].forEach((k) => {
    character[k] = character[k].map((item) => {
      if (item && typeof item === "object" && !item.description) {
        const text = descriptionText(item.name || "");
        if (text) return Object.assign({}, item, { description: text });
      }
      return item;
    });
  });
  if (typeof character.familiar.image !== "string" ||
      (character.familiar.image && !character.familiar.image.startsWith("data:image/"))) {
    character.familiar.image = "";
  }
  if (typeof character.steedFreeUsed !== "boolean") character.steedFreeUsed = false;
  if (typeof character.smiteFreeUsed !== "boolean") character.smiteFreeUsed = false;
  /* Divinità, valori corretti a mano (matita) e podcast: default per i dati
     salvati prima di questi campi, senza toccare ciò che Andrea ha già. */
  if (typeof character.deity !== "string") character.deity = "";
  if (!character.skillOverrides || typeof character.skillOverrides !== "object" ||
      Array.isArray(character.skillOverrides)) character.skillOverrides = {};
  if (!character.saveOverrides || typeof character.saveOverrides !== "object" ||
      Array.isArray(character.saveOverrides)) character.saveOverrides = {};
  if (!Array.isArray(character.podcasts)) character.podcasts = clone(PODCAST_DEFAULT);
  /* Bonus extra tiri salvezza (es. anello +2, NON applicato finché Andrea
     non lo attiva), V/S sulle abilità e marcatore pallini: default vuoti,
     senza sovrascrivere i pallini già salvati da Andrea sul dispositivo. */
  if (!character.saveExtraBonus || typeof character.saveExtraBonus !== "object" ||
      Array.isArray(character.saveExtraBonus)) character.saveExtraBonus = {};
  Object.keys(character.saveExtraBonus).forEach((k) => {
    if (typeof character.saveExtraBonus[k] !== "number" || !character.saveExtraBonus[k])
      delete character.saveExtraBonus[k];
  });
  /* Extra di caratteristica condiviso (tiro salvezza + abilita di quella
     caratteristica, entrambe le direzioni): default vuoto per i dati gia
     salvati; l'extra anello resta solo sui tiri salvezza. */
  if (!character.abilityExtraBonus || typeof character.abilityExtraBonus !== "object" ||
      Array.isArray(character.abilityExtraBonus)) character.abilityExtraBonus = {};
  Object.keys(character.abilityExtraBonus).forEach((k) => {
    if (typeof character.abilityExtraBonus[k] !== "number" || !character.abilityExtraBonus[k])
      delete character.abilityExtraBonus[k];
  });
  /* Bastione: il -2 alla vista resta scritto per tracciabilita, annotato
     come non piu applicato da quando Irath ha l'occhio/gemma di Lendys. */
  if (Array.isArray(character.weapons)) {
    character.weapons = character.weapons.map((w) => {
      if (w && /bastione/i.test(w.name || "") && /-2 ai tiri di vista/i.test(w.extra || "") &&
          !/non più applicato/i.test(w.extra || "")) {
        return Object.assign({}, w, { extra: String(w.extra).replace(
          /-2 ai tiri di vista/i,
          "-2 ai tiri di vista (non più applicato da quando Irath ha l'occhio/gemma di Lendys (ora vede))") });
      }
      return w;
    });
  }
  if (!character.skillRollModes || typeof character.skillRollModes !== "object" ||
      Array.isArray(character.skillRollModes)) character.skillRollModes = {};
  Object.keys(character.skillRollModes).forEach((k) => {
    if (character.skillRollModes[k] !== "vantaggio" && character.skillRollModes[k] !== "svantaggio")
      delete character.skillRollModes[k];
  });
  character.dotsSyncedAt = typeof raw.character.dotsSyncedAt === "string" && raw.character.dotsSyncedAt
    ? raw.character.dotsSyncedAt : "2026-12-29";
  /* Il marcatore dell'evento vale solo se è nei dati salvati: quello del seed
     non deve bloccare l'inserimento per chi ha già un diario sul dispositivo. */
  character.lendysEventAt = typeof raw.character.lendysEventAt === "string"
    ? raw.character.lendysEventAt : "";
  character.loreDiscordAt = typeof raw.character.loreDiscordAt === "string"
    ? raw.character.loreDiscordAt : "";
  character.partySchedeAt = typeof raw.character.partySchedeAt === "string"
    ? raw.character.partySchedeAt : "";
  character.partyPhotosAt = typeof raw.character.partyPhotosAt === "string"
    ? raw.character.partyPhotosAt : "";
  character.entriesDedupeAt = typeof raw.character.entriesDedupeAt === "string"
    ? raw.character.entriesDedupeAt : "";
  character.storiaDettagliataAt = typeof raw.character.storiaDettagliataAt === "string"
    ? raw.character.storiaDettagliataAt : "";
  character.podcastUnicoAt = typeof raw.character.podcastUnicoAt === "string"
    ? raw.character.podcastUnicoAt : "";
  character.podcastGithubAt = typeof raw.character.podcastGithubAt === "string"
    ? raw.character.podcastGithubAt : "";
  character.libriMasterAt = typeof raw.character.libriMasterAt === "string"
    ? raw.character.libriMasterAt : "";
  character.weaponsProficiencyAt = typeof raw.character.weaponsProficiencyAt === "string"
    ? raw.character.weaponsProficiencyAt : "";
  character.familiarSimbaAt = typeof raw.character.familiarSimbaAt === "string"
    ? raw.character.familiarSimbaAt : "";
  character.podcasts = character.podcasts
    .filter((e) => e && typeof e === "object" && e.title)
    .map((e, i) => ({
      id: typeof e.id === "string" && e.id ? e.id : "pod-" + (i + 1),
      series: e.series === "personale" ? "personale" : "campagna",
      title: String(e.title).slice(0, 160),
      dateText: String(e.dateText || "").slice(0, 40),
      description: String(e.description || "").slice(0, 2000),
      audioUrl: String(e.audioUrl || "").slice(0, 2000),
    }));
  /* Allineamento una tantum al backup aggiornato da Andrea (2026-12-27) e
     correzioni concordate. Il marcatore backupAlignedAt impedisce di
     riapplicarle: modifiche successive di Andrea non vengono mai annullate. */
  if (!character.backupAlignedAt) {
    character.weapons = character.weapons.map((w) => Object.assign({}, w, {
      detail: String(w.detail || "")
        .replace(/^\+6 \(Forza \+ competenza\)/, "+9 (Forza +6 + competenza +3)")
        .replace(/^\+7 \(\+1 magico, Forza \+ competenza\)/, "+10 (+1 magico, Forza +6 + competenza +3)"),
    }));
    ["Atletica", "Storia", "Religione", "Intimidire"].forEach((skill) => {
      if (!character.skillProficiencies.includes(skill)) character.skillProficiencies.push(skill);
    });
    ["Benedizione", "Cura ferite", "Eroismo", "Favore divino",
     "Preghiera di guarigione", "Ristorare inferiore"].forEach((spell) => {
      if (!character.preparedSpells.includes(spell)) character.preparedSpells.push(spell);
    });
    if (character.armorClass === 19) character.armorClass = 21;
    character.backupAlignedAt = "2026-12-27";
  }
  const resources = Object.assign({}, seed.state, raw.state || {});
  /* La prima versione web salvava alcune risorse anche al livello superiore:
     se sono numeri validi sono le più recenti e vincono. */
  RESOURCE_KEYS.forEach((k) => {
    if (k === "theme" || k === "sketchJson") {
      if (typeof raw[k] === "string" && raw[k]) resources[k] = raw[k];
    } else if (typeof raw[k] === "number" && Number.isFinite(raw[k])) {
      resources[k] = raw[k];
    }
  });
  let entries = raw.entries.map((e, i) => ({
    id: typeof e.id === "number" ? e.id : i + 1,
    kind: ["session", "lore", "party", "note", "storia"].includes(e.kind) ? e.kind : "note",
    title: String(e.title || ""), dateText: String(e.dateText || ""),
    body: String(e.body || ""), extra: String(e.extra || ""),
    mapDataUrl: typeof e.mapDataUrl === "string" && e.mapDataUrl.startsWith("data:image/")
      ? e.mapDataUrl : "",
    photoDataUrl: e.kind === "party" && typeof e.photoDataUrl === "string" &&
      e.photoDataUrl.startsWith("data:image/") ? e.photoDataUrl : "",
    createdAt: e.createdAt || "", updatedAt: e.updatedAt || "",
  }));
  entries = dedupeExactEntries(entries, character);
  /* Evento Lendys (2026-12-29): inserito una sola volta (marcatore
     lendysEventAt) — voce speciale in Diario → Sessioni, lore, tratto,
     divinità, gemma nell'aspetto e PE del backup aggiornato (11.410, solo
     in salita). Titolo, inventario, famiglio, mappe e note non si toccano;
     se Andrea ripristina un backup precedente all'evento, viene reinserito. */
  if (!character.lendysEventAt) {
    const hasEntry = (kind, title) => entries.some((e) =>
      e.kind === kind && normalizeKey(e.title) === normalizeKey(title));
    let nextId = entries.reduce((max, e) => Math.max(max, e.id || 0), 0) + 1;
    if (!hasEntry("session", LENDYS_SESSION.title)) {
      entries.push({ id: nextId++, kind: "session", title: LENDYS_SESSION.title,
        dateText: LENDYS_SESSION.dateText, body: LENDYS_SESSION.body,
        extra: LENDYS_SESSION.extra, mapDataUrl: "", createdAt: "", updatedAt: "" });
    }
    if (!hasEntry("lore", LENDYS_LORE.title)) {
      entries.push({ id: nextId++, kind: "lore", title: LENDYS_LORE.title,
        dateText: "", body: LENDYS_LORE.body, extra: LENDYS_LORE.extra,
        mapDataUrl: "", createdAt: "", updatedAt: "" });
    }
    if (!String(character.deity || "").includes("Lendys")) character.deity = LENDYS_DEITY;
    if (!character.traits.some((t) => normalizeKey(t.name) === normalizeKey(LENDYS_TRAIT.name))) {
      character.traits.push(clone(LENDYS_TRAIT));
    }
    if (!/gemma/i.test(character.appearance || "")) {
      character.appearance = (String(character.appearance || "").trim() + LENDYS_APPEARANCE_ADD).slice(0, 4000);
    }
    character.experiencePoints = Math.max(character.experiencePoints || 0, 11410);
    character.lendysEventAt = "2026-12-29";
  }
  insertDiscordLore(entries, character);
  insertStoriaDettagliata(entries, character);
  applyLibriMaster(entries, character);
  applyPodcastUnico(character);
  applyPodcastGithub(character);
  applyPodcastV59(character);
  if (character.title) {
    character.title.prefixEffect = "Bonus permanente (occhio/gemma di Lendys): subisci 5 danni radiosi in meno.";
    character.title.suffixEffect = "Malus permanente (occhio/gemma di Lendys): subisci 5 danni necrotici in più.";
  }
  if (character.armorClass === 21 || character.armorClass === 23) {
    character.armorClass = 22;
    character.armorNote = "piastre 18 + scudo 2 + Difesa 1 + Pettorale 1";
  }
  applyWeaponsProficiency(character);
  applyFamiliarSimba(character);
  updatePartyEntries(entries, character);
  insertPartyPhotos(entries, character);
  return { character, entries, state: resources };
}
function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return normalizeState(JSON.parse(raw));
  } catch (e) { /* si riparte dai dati iniziali */ }
  return normalizeState(null);
}
let state = loadState();
/* v58: salva subito lo stato migrato (cenere fredda inclusa) nel browser,
   così entra anche nel backup automatico e non si perde al ripristino. */
try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* niente */ }
const MODIFIED_KEY = "diario-irath-modified-at";
function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    try { localStorage.setItem(MODIFIED_KEY, new Date().toISOString()); } catch (e) { /* niente */ }
    ui.saveStatus = "Salvato in questo browser alle " +
      new Date().toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" }) + ".";
    scheduleGithubBackup();
    return true;
  } catch (e) {
    ui.saveStatus = "Salvataggio nel browser non riuscito: esporta un backup JSON.";
    return false;
  }
}
function C() { return state.character; }
function R() { return state.state; }

/* ---------- Interfaccia: stato di sessione (non salvato) ---------- */
const ui = {
  page: "irath", tab: "azioni", notice: "", saveStatus: "Dati salvati in questo browser.",
  diarioSection: "sessioni", extraSection: "progressione",
  loreType: "", loreArea: "", loreOnlyMaps: false, mapConfirmRemove: null, photoConfirmRemove: null,
  mapViewer: null,
  editingManage: false, manageDraft: null, manageHp: null, manageError: "",
  confirmRest: false, roll: null,
  actionFilter: "tutti", actionQuery: "", managingWeapons: false, editingSpecialty: null, specialtyDraft: "", channelOpen: true,
  healText: "", damageText: "", xpGain: "", conditionDraft: "",
  spellQuery: "", spellFilter: "tutti", openSpell: null,
  customEditing: null, customDraft: null, customError: "", customConfirmDelete: null,
  invFilter: "Tutti", invQuery: "", invOpen: null, invAdding: false,
  invDraft: { name: "", category: "Altro", quantity: "1", gold: "", silver: "", note: "" },
  invError: "", invConfirmDelete: null,
  listEditing: null, listDraft: null, listError: "",
  listConfirmDelete: null, titleConfirmDelete: null,
  entryQuery: { session: "", lore: "", party: "", note: "", storia: "" }, entryEditing: null, entryDraft: null, entryError: "", entryConfirmDelete: null,
  entrySort: { lore: "consigliato", party: "consigliato", note: "consigliato", storia: "consigliato" },
  partyFilter: "", noteTag: "", entryExpanded: {},
  notesTab: "note", sketchTool: "pen", sketchColor: "#2b2016", sketchWidth: 4,
  sketchStrokes: null, sketchStatus: "", sketchConfirmClear: false,
  manualQuery: "", manualQueryApplied: "", manualPage: 14, manualPageDraft: "14",
  manualChaptersOpen: false, manualOpenSections: {}, manualSpellsOpen: false, quickOpen: false,
  srdOpen: false, phbOpen: false, srdPagesState: "idle",
  diceMod: 0, diceMode: "normale",
  dicePool: { 4: 0, 6: 0, 8: 0, 10: 0, 12: 0, 20: 1, 100: 0 },
  diceResult: null, diceHistory: [], diceRolling: false, diceFace: 20,
  resetConfirm: false, levelHpRoll: null, installAvailable: false, _focus: null,
  ghTokenDraft: "", ghRestoreInfo: "",
  xpEditing: false, languagesEditing: false, familiarNotice: "", srdSearchState: "idle",
  sessionRollMode: "normale", sessionSpellOpen: null, sessionSlotChoice: {}, castMsg: "",
  entryDraftIsNewSession: false,
  editingSkills: false, editingSaves: false,
  podcastDraft: null, podcastError: "", podcastConfirmDelete: null, podcastShareStatus: {},
  podcastLoaded: {}, podcastLoading: {}, podcastAudioError: {},
};
let deferredInstall = null;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault(); deferredInstall = e; render();
});

/* ---------- Salvataggi con le stesse regole dello Space ---------- */
function dedupeByName(list) {
  const seen = new Set();
  return list.filter((item) => {
    const key = normalizeKey(item.name || "");
    if (!key || seen.has(key)) return false;
    seen.add(key); return true;
  });
}
function dedupeCharacter(character) {
  character.weapons = dedupeByName(character.weapons);
  character.equipment = dedupeByName(character.equipment);
  character.features = dedupeByName(character.features);
  character.traits = dedupeByName(character.traits);
  character.feats = dedupeByName(character.feats);
  character.resistances = dedupeByName(character.resistances);
  character.preparedSpells = Array.from(new Set(character.preparedSpells));
  character.conditions = Array.from(new Set(character.conditions));
  character.skillProficiencies = Array.from(new Set(character.skillProficiencies));
  if (!Array.isArray(character.skillProficiencyExceptions)) character.skillProficiencyExceptions = [];
  character.skillProficiencyExceptions = Array.from(new Set(character.skillProficiencyExceptions));
  character.trainingProficiencies = Array.from(new Set(character.trainingProficiencies));
  return character;
}
function saveCharacter(next, opts) {
  opts = opts || {};
  const previous = C();
  next = dedupeCharacter(clone(next));
  if (next.level > previous.level) {
    for (let lvl = previous.level + 1; lvl <= next.level; lvl++) {
      (FEATURES_BY_LEVEL[lvl] || []).forEach((featureName) => {
        const key = normalizeKey(featureName.split("(")[0]);
        const present = next.features.some((f) => {
          const existing = normalizeKey(f.name);
          return existing === key || existing.startsWith(key) || key.startsWith(existing);
        });
        if (!present) {
          next.features.push({
            id: "f-liv" + lvl + "-" + normalizeKey(featureName).replace(/ /g, "-").slice(0, 40),
            name: featureName, detail: "dal livello " + lvl, extra: "", equipped: false,
          });
        }
      });
    }
    next.levelNews = { fromLevel: previous.level, toLevel: next.level, dismissed: false, hpApplied: false };
    ui.levelNewsRolled = null; ui.levelNewsDice = [];
  }
  if (next.level !== previous.level) {
    const oldRow = progressionFor(previous.level);
    const newRow = progressionFor(next.level);
    const profDelta = newRow.proficiency - oldRow.proficiency;
    next.proficiencyBonus = newRow.proficiency;
    next.spellSaveDc = Math.min(99, Math.max(0, next.spellSaveDc + profDelta));
    next.spellAttackBonus = Math.min(30, Math.max(-20, next.spellAttackBonus + profDelta));
    if (/^\d+d10$/i.test(String(next.hitDice).trim())) next.hitDice = next.level + "d10";
    const r = R();
    const remaining = [r.slots1, r.slots2, r.slots3, r.slots4, r.slots5];
    const adjusted = remaining.map((value, i) => {
      const delta = (newRow.slots[i] || 0) - (oldRow.slots[i] || 0);
      return Math.min(newRow.slots[i] || 0, Math.max(0, value + Math.max(0, delta)));
    });
    r.slots1 = adjusted[0]; r.slots2 = adjusted[1]; r.slots3 = adjusted[2];
    r.slots4 = adjusted[3]; r.slots5 = adjusted[4];
    const layDelta = 5 * next.level - 5 * previous.level;
    r.layOnHands = Math.min(5 * next.level, Math.max(0, r.layOnHands + Math.max(0, layDelta)));
    const channelDelta = newRow.channel - oldRow.channel;
    r.channelDivinity = Math.min(newRow.channel, Math.max(0, r.channelDivinity + Math.max(0, channelDelta)));
  }
  state.character = next;
  if (opts.hp) {
    R().hpMax = opts.hp.hpMax;
    R().hpCurrent = Math.min(opts.hp.hpCurrent, opts.hp.hpMax);
    R().hpTemp = opts.hp.hpTemp;
  }
  persist();
  if (opts.notice !== null) ui.notice = opts.notice || "Scheda salvata nel diario.";
  render();
}
function savePatch(patch, opts) { saveCharacter(Object.assign({}, C(), patch), opts); }
function patchResources(patch) {
  Object.assign(R(), patch);
  persist(); render();
}
/* ---------- Dadi 3D con fisica reale sopra la scheda (2026-12-29) ----------
   Stesso motore dello Space (client/src/dadi3d.ts in app-source/): overlay
   trasparente ancorato ai bordi visibili della pagina, pareti fisiche
   interne (i dadi non escono dalla scheda), dadi neri con pattern
   draconico a scaglie morbide e numeri bianchi incisi nelle facce.
   v32: dadi piu grandi, vista dall'alto, faccia sopra evidenziata in oro.
   v33: forme da set vero (d10 trapezoedro), spigoli smussati, pattern visibile.
   v34: metodo repo Luca: camera prospettica, luce diffusa/speculare/rim,
   numeri maschera alpha sull'inraggio, ombra di contatto, rotolamento coerente.
   v35: metallo nero con draghi bianchi in rilievo, numeri gotici, overlay
   persistente riusato per tiri rapidi senza accumulo.
   Il risultato e la faccia che resta sopra e alimenta gli alert esistenti,
   invariati. Nessuna libreria esterna: WebGL e fisica propri, offline ok.
   Senza WebGL o con "riduci movimento" restituisce null: tiro immediato. */
const { rollDice3D, parseDamageFormula } = (() => {
var clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
var entropyPool = new Uint32Array(64);
var entropyAt = entropyPool.length;
function rand01() {
  try {
    if (typeof crypto !== "undefined" && crypto.getRandomValues) {
      if (entropyAt >= entropyPool.length) {
        crypto.getRandomValues(entropyPool);
        entropyAt = 0;
      }
      return (entropyPool[entropyAt++] ?? 0) / 4294967296;
    }
  } catch {}
  return Math.random();
}
var rand = (lo, hi) => lo + rand01() * (hi - lo);
var vAdd = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
var vSub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
var vScale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
var vDot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
var vCross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0]
];
var vLen = (a) => Math.hypot(a[0], a[1], a[2]) || 1;
var vNorm = (a) => vScale(a, 1 / vLen(a));
var qMul = (a, b) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]
];
var qNorm = (q) => {
  const l = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
  return [q[0] / l, q[1] / l, q[2] / l, q[3] / l];
};
function qRotate(q, v) {
  const [x, y, z, w] = q;
  const uv = vCross([x, y, z], v);
  const uuv = vCross([x, y, z], uv);
  return vAdd(v, vAdd(vScale(uv, 2 * w), vScale(uuv, 2)));
}
function qFromAxisAngle(axis, angle) {
  const s = Math.sin(angle / 2);
  const a = vNorm(axis);
  return [a[0] * s, a[1] * s, a[2] * s, Math.cos(angle / 2)];
}
function qFromTo(from, to) {
  const f = vNorm(from);
  const t = vNorm(to);
  const d = clamp(vDot(f, t), -1, 1);
  if (d > 0.99999)
    return [0, 0, 0, 1];
  if (d < -0.99999) {
    const axis = Math.abs(f[0]) < 0.9 ? vCross(f, [1, 0, 0]) : vCross(f, [0, 0, 1]);
    return qFromAxisAngle(axis, Math.PI);
  }
  const axis = vCross(f, t);
  return qNorm([axis[0], axis[1], axis[2], 1 + d]);
}
function qSlerp(a, b, t) {
  let [bx, by, bz, bw] = b;
  let dot = a[0] * bx + a[1] * by + a[2] * bz + a[3] * bw;
  if (dot < 0) {
    bx = -bx;
    by = -by;
    bz = -bz;
    bw = -bw;
    dot = -dot;
  }
  if (dot > 0.9995) {
    return qNorm([
      a[0] + (bx - a[0]) * t,
      a[1] + (by - a[1]) * t,
      a[2] + (bz - a[2]) * t,
      a[3] + (bw - a[3]) * t
    ]);
  }
  const theta = Math.acos(clamp(dot, -1, 1));
  const sin = Math.sin(theta) || 1;
  const wa = Math.sin((1 - t) * theta) / sin;
  const wb = Math.sin(t * theta) / sin;
  return [
    a[0] * wa + bx * wb,
    a[1] * wa + by * wb,
    a[2] * wa + bz * wb,
    a[3] * wa + bw * wb
  ];
}
function randomQuat() {
  const u1 = rand01();
  const u2 = rand01() * Math.PI * 2;
  const u3 = rand01() * Math.PI * 2;
  const a = Math.sqrt(1 - u1);
  const b = Math.sqrt(u1);
  return [a * Math.sin(u2), a * Math.cos(u2), b * Math.sin(u3), b * Math.cos(u3)];
}
var PHI = (1 + Math.sqrt(5)) / 2;
function baseVertices(sides) {
  const raw = [];
  if (sides === 4) {
    raw.push([1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]);
  } else if (sides === 6) {
    for (const x of [-1, 1])
      for (const y of [-1, 1])
        for (const z of [-1, 1])
          raw.push([x, y, z]);
  } else if (sides === 8) {
    raw.push([1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]);
  } else if (sides === 12) {
    for (const x of [-1, 1])
      for (const y of [-1, 1])
        for (const z of [-1, 1])
          raw.push([x, y, z]);
    for (const s1 of [-1, 1])
      for (const s2 of [-1, 1]) {
        raw.push([0, s1 * PHI, s2 / PHI]);
        raw.push([s1 / PHI, 0, s2 * PHI]);
        raw.push([s2 * PHI, s1 / PHI, 0]);
      }
  } else if (sides === 20) {
    for (const s1 of [-1, 1])
      for (const s2 of [-1, 1]) {
        raw.push([0, s1, s2 * PHI]);
        raw.push([s1, s2 * PHI, 0]);
        raw.push([s2 * PHI, 0, s1]);
      }
  } else if (sides === 10) {
    raw.push([0, 1.18, 0], [0, -1.18, 0]);
    for (let i = 0;i < 10; i++) {
      const a = i * Math.PI / 5;
      raw.push([Math.cos(a), i % 2 === 0 ? 0.1246 : -0.1246, Math.sin(a)]);
    }
  }
  const maxR = Math.max(...raw.map((v) => vLen(v)), 0.0001);
  return raw.map((v) => vScale(v, 1 / maxR));
}
function faceDirections(sides) {
  if (sides === 4)
    return baseVertices(4).map((v) => vScale(v, -1));
  if (sides === 6)
    return baseVertices(8);
  if (sides === 8)
    return baseVertices(6);
  if (sides === 12)
    return baseVertices(20);
  if (sides === 20)
    return baseVertices(12);
  return [];
}
function makeFace(vertices, verts, normal, upHint) {
  const n = vNorm(normal);
  const ref = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [0, 0, -1];
  let uAxis = vNorm(vCross(ref, n));
  let vAxis = vCross(n, uAxis);
  const centroid = verts.map((i) => vertices[i]).reduce((acc, p) => vAdd(acc, p), [0, 0, 0]);
  const c = vScale(centroid, 1 / verts.length);
  const sorted = [...verts].sort((ia, ib) => {
    const pa = vSub(vertices[ia], c);
    const pb = vSub(vertices[ib], c);
    return Math.atan2(vDot(pa, vAxis), vDot(pa, uAxis)) - Math.atan2(vDot(pb, vAxis), vDot(pb, uAxis));
  });
  let newell = [0, 0, 0];
  for (let i = 0;i < sorted.length; i++) {
    const p = vertices[sorted[i]];
    const q = vertices[sorted[(i + 1) % sorted.length]];
    newell = vAdd(newell, [
      (p[1] - q[1]) * (p[2] + q[2]),
      (p[2] - q[2]) * (p[0] + q[0]),
      (p[0] - q[0]) * (p[1] + q[1])
    ]);
  }
  if (vDot(newell, n) < 0)
    sorted.reverse();
  const trueNormal = vLen(newell) > 0.0001 ? vNorm(newell) : n;
  const nn = vDot(trueNormal, n) < 0 ? vScale(trueNormal, -1) : trueNormal;
  const hint = upHint ?? ref;
  const projected = vSub(hint, vScale(nn, vDot(hint, nn)));
  if (vLen(projected) > 0.05) {
    vAxis = vNorm(projected);
    uAxis = vCross(vAxis, nn);
  } else {
    uAxis = vNorm(vCross(ref, nn));
    vAxis = vCross(nn, uAxis);
  }
  return { normal: nn, verts: sorted, uAxis, vAxis, value: 0, label: "" };
}
function buildGeometry(sides, tens) {
  const vertices = baseVertices(sides);
  let faces = [];
  if (sides === 10) {
    const ring = (i) => 2 + (i % 10 + 10) % 10;
    for (let k = 0;k < 5; k++) {
      const upper = [0, ring(2 * k), ring(2 * k + 1), ring(2 * k + 2)];
      const lower = [1, ring(2 * k + 1), ring(2 * k + 2), ring(2 * k + 3)];
      for (const verts of [upper, lower]) {
        const c = verts.map((i) => vertices[i]).reduce((acc, p) => vAdd(acc, p), [0, 0, 0]);
        const apex = vertices[verts[0]];
        faces.push(makeFace(vertices, verts, c, apex));
      }
    }
  } else {
    faces = faceDirections(sides).map((dir) => {
      const dots = vertices.map((v) => vDot(v, dir));
      const max = Math.max(...dots);
      const verts = vertices.map((_, i) => i).filter((i) => dots[i] > max - 0.001);
      return makeFace(vertices, verts, dir);
    });
  }
  const assigned = new Array(faces.length).fill(false);
  let low = 1;
  for (let i = 0;i < faces.length; i++) {
    if (assigned[i])
      continue;
    const fi = faces[i];
    let opp = -1;
    let best = 1;
    for (let j = 0;j < faces.length; j++) {
      if (j === i || assigned[j])
        continue;
      const d = vDot(fi.normal, faces[j].normal);
      if (d < best) {
        best = d;
        opp = j;
      }
    }
    fi.value = low;
    assigned[i] = true;
    if (opp >= 0) {
      faces[opp].value = sides + 1 - low;
      assigned[opp] = true;
    }
    low += 1;
  }
  for (const face of faces) {
    if (tens) {
      const t = (face.value - 1) * 10;
      face.value = t;
      face.label = String(t).padStart(2, "0");
    } else if (sides === 10) {
      face.label = String(face.value % 10);
    } else {
      face.label = String(face.value);
    }
  }
  return { sides, vertices, faces, vertexValues: [1, 2, 3, 4] };
}
function drawScalePattern(ctx, size) {
  const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.08, size / 2, size / 2, size * 0.72);
  grad.addColorStop(0, "#2b2d33");
  grad.addColorStop(0.55, "#141519");
  grad.addColorStop(1, "#060607");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const r = size * 0.16;
  const stepX = r * 1.28;
  const stepY = r * 0.82;
  ctx.save();
  ctx.lineCap = "round";
  for (let row = -1;row * stepY < size + r; row++) {
    const offset = row % 2 === 0 ? 0 : stepX / 2;
    for (let col = -1;col * stepX < size + r; col++) {
      const cx = col * stepX + offset;
      const cy = row * stepY;
      ctx.beginPath();
      ctx.arc(cx, cy, r, Math.PI * 0.08, Math.PI * 0.92);
      ctx.strokeStyle = "rgba(155,160,178,0.035)";
      ctx.lineWidth = size * 0.035;
      ctx.shadowColor = "rgba(0,0,0,0.40)";
      ctx.shadowBlur = size * 0.03;
      ctx.shadowOffsetY = size * 0.012;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.94, Math.PI * 0.14, Math.PI * 0.86);
      ctx.strokeStyle = "rgba(255,255,255,0.05)";
      ctx.lineWidth = size * 0.012;
      ctx.shadowBlur = size * 0.018;
      ctx.shadowOffsetY = 0;
      ctx.stroke();
    }
  }
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = "rgba(176,116,72,0.0)";
  ctx.lineWidth = size * 0.008;
  ctx.shadowColor = "rgba(176,116,72,0.25)";
  ctx.shadowBlur = size * 0.02;
  for (let i = 0;i < 3; i++) {
    ctx.beginPath();
    const y = size * (0.22 + i * 0.27);
    ctx.moveTo(-size * 0.05, y);
    ctx.bezierCurveTo(size * 0.3, y - size * 0.09, size * 0.62, y + size * 0.09, size * 1.05, y - size * 0.04);
    ctx.stroke();
  }
  ctx.restore();
}
function drawDragonRelief(ctx, cell, seed, edgePts = [], sides = 20) {
  const fit = 0.45;
  const yStretch = sides === 8 || sides === 10 ? 1.22 : 1;
  const cx = cell * 0.5;
  const cy = cell * 0.54;
  const ringR = cell * 0.285 * fit;
  const segR = cell * 0.082 * fit;
  const draw = (fill, voidColor) => {
    ctx.fillStyle = fill;
    ctx.strokeStyle = fill;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = cell * 0.058 * fit;
    ctx.beginPath();
    ctx.ellipse(cx, cy, ringR, ringR * yStretch, 0, Math.PI * -0.42, Math.PI * 1.38);
    ctx.stroke();
    const segs = sides === 4 || sides === 8 || sides === 20 ? 7 : 9;
    for (let i = 0;i < segs; i++) {
      const ang = Math.PI * (-0.38 + i / (segs - 1) * 1.76);
      const x = cx + Math.cos(ang) * ringR;
      const y = cy + Math.sin(ang) * ringR * yStretch;
      const ux = Math.cos(ang);
      const uy = Math.sin(ang);
      ctx.beginPath();
      ctx.moveTo(x - uy * segR * 0.55, y + ux * segR * 0.55);
      ctx.lineTo(x + ux * segR * 1.75, y + uy * segR * 1.75);
      ctx.lineTo(x + uy * segR * 0.55, y - ux * segR * 0.55);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y, segR, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = voidColor;
      ctx.beginPath();
      ctx.arc(x, y, segR * 0.62, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(x, y, segR * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    const hx = cell * 0.5;
    const hy = cy - ringR * yStretch - cell * 0.045 * fit;
    ctx.beginPath();
    ctx.moveTo(hx - cell * 0.155 * fit, hy - cell * 0.055 * fit);
    ctx.lineTo(hx - cell * 0.105 * fit, hy - cell * 0.115 * fit);
    ctx.lineTo(hx - cell * 0.075 * fit, hy - cell * 0.045 * fit);
    ctx.lineTo(hx - cell * 0.03 * fit, hy - cell * 0.135 * fit);
    ctx.lineTo(hx + cell * 0.005 * fit, hy - cell * 0.055 * fit);
    ctx.lineTo(hx + cell * 0.075 * fit, hy - cell * 0.125 * fit);
    ctx.lineTo(hx + cell * 0.085 * fit, hy - cell * 0.04 * fit);
    ctx.lineTo(hx + cell * 0.15 * fit, hy - cell * 0.085 * fit);
    ctx.lineTo(hx + cell * 0.125 * fit, hy + cell * 0.01 * fit);
    ctx.lineTo(hx + cell * 0.165 * fit, hy + cell * 0.045 * fit);
    ctx.lineTo(hx + cell * 0.095 * fit, hy + cell * 0.075 * fit);
    ctx.lineTo(hx + cell * 0.02 * fit, hy + cell * 0.085 * fit);
    ctx.lineTo(hx - cell * 0.015 * fit, hy + cell * 0.185 * fit);
    ctx.lineTo(hx - cell * 0.055 * fit, hy + cell * 0.105 * fit);
    ctx.lineTo(hx - cell * 0.105 * fit, hy + cell * 0.125 * fit);
    ctx.lineTo(hx - cell * 0.085 * fit, hy + cell * 0.045 * fit);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = voidColor;
    for (const [tx, ty, dir] of [
      [-0.145, -0.03, 1],
      [-0.115, -0.018, 1],
      [-0.085, -0.006, 1],
      [-0.095, 0.095, -1],
      [-0.07, 0.075, -1]
    ]) {
      ctx.beginPath();
      ctx.moveTo(hx + cell * tx * fit, hy + cell * ty * fit);
      ctx.lineTo(hx + cell * (tx + 0.016) * fit, hy + cell * (ty + dir * 0.038) * fit);
      ctx.lineTo(hx + cell * (tx + 0.032) * fit, hy + cell * ty);
      ctx.closePath();
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(hx + cell * 0.035 * fit, hy - cell * 0.005 * fit, cell * 0.046 * fit, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(hx + cell * 0.035 * fit, hy - cell * 0.005 * fit, cell * 0.021 * fit, 0, Math.PI * 2);
    ctx.fill();
  };
  ctx.save();
  ctx.translate(cell / 2, cell / 2);
  ctx.rotate(seed % 2 * Math.PI);
  ctx.translate(-cell / 2, -cell / 2);
  ctx.save();
  ctx.translate(cell * 0.01, cell * 0.014);
  draw("rgba(0,0,0,0.9)", "rgba(0,0,0,0.9)");
  ctx.restore();
  const white = ctx.createLinearGradient(0, 0, cell, cell);
  white.addColorStop(0, "#ffffff");
  white.addColorStop(0.55, "#eef1f6");
  white.addColorStop(1, "#c3ccd9");
  ctx.save();
  ctx.globalAlpha = 0.45;
  draw(white, "#0a0a0c");
  ctx.restore();
  ctx.restore();
}
function drawNumber(ctx, label, x, y, fontPx, angle = 0, mode = "mask") {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.font = `400 ${fontPx}px "Pirata One", "Cinzel", Georgia, serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if (mode === "shadow") {
    ctx.fillStyle = "rgba(0,0,0,0.85)";
    ctx.fillText(label, 0, fontPx * 0.05);
  } else {
    ctx.fillStyle = "#ffffff";
    ctx.fillText(label, 0, 0);
    if (label === "6" || label === "9" || label === "60" || label === "90") {
      const w = ctx.measureText(label).width;
      ctx.fillRect(-w / 2, fontPx * 0.46, w, Math.max(3, fontPx * 0.055));
    }
  }
  ctx.restore();
}
function buildAtlas(geo) {
  const cell = 256;
  const colsRaw = Math.ceil(Math.sqrt(geo.faces.length));
  const rowsRaw = Math.ceil(geo.faces.length / colsRaw);
  const cols = 1 << Math.ceil(Math.log2(colsRaw));
  const rows = 1 << Math.ceil(Math.log2(rowsRaw));
  const canvas = document.createElement("canvas");
  canvas.width = cols * cell;
  canvas.height = rows * cell;
  const mask = document.createElement("canvas");
  mask.width = canvas.width;
  mask.height = canvas.height;
  const ctx = canvas.getContext("2d");
  const mctx = mask.getContext("2d");
  if (!ctx || !mctx)
    return { canvas, mask, cols, rows };
  geo.faces.forEach((face, fi) => {
    const ox = fi % cols * cell;
    const oy = Math.floor(fi / cols) * cell;
    ctx.save();
    ctx.translate(ox, oy);
    ctx.beginPath();
    ctx.rect(0, 0, cell, cell);
    ctx.clip();
    drawScalePattern(ctx, cell);
    drawDragonRelief(ctx, cell, fi + geo.sides * 7, face.verts.map((vi) => faceUv(geo, face, vi)), geo.sides);
    const veil = ctx.createRadialGradient(cell / 2, cell / 2, cell * 0.04, cell / 2, cell / 2, cell * 0.42);
    veil.addColorStop(0, "rgba(0,0,0,0.18)");
    veil.addColorStop(0.62, "rgba(0,0,0,0.08)");
    veil.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = veil;
    ctx.fillRect(0, 0, cell, cell);
    mctx.save();
    mctx.translate(ox, oy);
    mctx.beginPath();
    mctx.rect(0, 0, cell, cell);
    mctx.clip();
    if (geo.sides === 4) {
      const pts = face.verts.map((vi) => faceUv(geo, face, vi));
      face.verts.forEach((vi, k) => {
        const p = pts[k];
        const x = cell * (0.5 + (p[0] - 0.5) * 0.62);
        const y = cell * (0.5 + (p[1] - 0.5) * 0.62);
        const angle = Math.atan2(y - cell / 2, x - cell / 2) + Math.PI / 2;
        const label = String(geo.vertexValues[vi] ?? 1);
        drawNumber(ctx, label, x, y, cell * 0.36, angle, "shadow");
        drawNumber(mctx, label, x, y, cell * 0.36, angle, "mask");
      });
    } else {
      const centroid = vScale(face.verts.map((i) => geo.vertices[i]).reduce((acc, v) => vAdd(acc, v), [0, 0, 0]), 1 / face.verts.length);
      let fr = 0.0001;
      for (const i of face.verts) {
        fr = Math.max(fr, vLen(vSub(geo.vertices[i], centroid)));
      }
      let inr = fr;
      for (let k = 0;k < face.verts.length; k++) {
        const a = geo.vertices[face.verts[k]];
        const b = geo.vertices[face.verts[(k + 1) % face.verts.length]];
        const e = vSub(b, a);
        inr = Math.min(inr, vLen(vCross(vSub(centroid, a), e)) / (vLen(e) || 1));
      }
      const avail = cell * 0.488 * (inr / fr);
      const cap = face.label.length > 1 ? cell * 0.47 : cell * 0.6;
      const fontPx = Math.min(cap, avail * 1.55 / (face.label.length > 1 ? 1.25 : 1));
      drawNumber(ctx, face.label, cell / 2, cell / 2, fontPx, 0, "shadow");
      drawNumber(mctx, face.label, cell / 2, cell / 2, fontPx, 0, "mask");
    }
    mctx.restore();
    ctx.restore();
  });
  return { canvas, mask, cols, rows };
}
function faceUv(geo, face, vertexIndex) {
  const p = geo.vertices[vertexIndex];
  const centroid = face.verts.map((i) => geo.vertices[i]).reduce((acc, v) => vAdd(acc, v), [0, 0, 0]);
  const c = vScale(centroid, 1 / face.verts.length);
  let maxR = 0.0001;
  for (const i of face.verts) {
    const d = vSub(geo.vertices[i], c);
    maxR = Math.max(maxR, Math.hypot(vDot(d, face.uAxis), vDot(d, face.vAxis)));
  }
  const d = vSub(p, c);
  const scale = 0.44 / maxR;
  return [0.5 + vDot(d, face.uAxis) * scale, 0.5 - vDot(d, face.vAxis) * scale];
}
var VERT = `
attribute vec3 aPos;
attribute vec3 aNormal;
attribute vec2 aUv;
uniform vec2 uRect;
uniform vec3 uOffset;
uniform vec4 uQuat;
uniform float uScale;
varying vec3 vNormal;
varying float vWorldY;
varying vec2 vUv;
vec3 qrot(vec4 q, vec3 v) {
  return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v);
}
void main() {
  vec3 world = uOffset + qrot(uQuat, aPos) * uScale;
  vec3 n = qrot(uQuat, aNormal);
  float dist = max(uRect.y, 420.0) * 1.65;
  float tilt = 0.58;
  vec3 center = vec3(uRect.x * 0.5, 0.0, uRect.y * 0.5);
  vec3 eye = center + vec3(0.0, dist * cos(tilt), dist * sin(tilt));
  vec3 f = normalize(center - eye);
  vec3 r = normalize(cross(f, vec3(0.0, 1.0, 0.0)));
  vec3 u = cross(r, f);
  vec3 d = world - eye;
  float xv = dot(d, r);
  float yv = dot(d, u);
  float zv = dot(d, f);
  float focal = (uRect.y * 0.5) / tan(0.2967);
  float sx = uRect.x * 0.5 + focal * xv / zv;
  float sy = uRect.y * 0.5 - focal * yv / zv;
  vNormal = vec3(dot(n, r), dot(n, u), -dot(n, f));
  vWorldY = n.y;
  vUv = aUv;
  float depth = clamp((zv - dist) / dist, -0.9, 0.9);
  gl_Position = vec4(sx / uRect.x * 2.0 - 1.0, 1.0 - sy / uRect.y * 2.0, depth, 1.0);
}`;
var FRAG = `
precision mediump float;
uniform sampler2D uTex;
uniform sampler2D uMask;
uniform float uAlpha;
uniform float uFlat;
uniform vec3 uFlatColor;
uniform float uSettled;
varying vec3 vNormal;
varying float vWorldY;
varying vec2 vUv;
void main() {
  if (uFlat > 0.5) {
    gl_FragColor = vec4(uFlatColor, uAlpha);
    return;
  }
  vec3 n = normalize(vNormal);
  vec3 ld = normalize(vec3(-0.42, 0.72, 0.62));
  float dif = max(dot(n, ld), 0.0);
  float spec = pow(max(dot(reflect(-ld, n), vec3(0.0, 0.0, 1.0)), 0.0), 42.0) * 0.22;
  float rim = pow(1.0 - max(n.z, 0.0), 3.0) * 0.16;
  vec4 tex = texture2D(uTex, vUv);
  vec3 color = tex.rgb * (0.48 + 0.78 * dif) + spec + rim * vec3(1.0, 0.92, 0.80);
  // Numero crema dalla maschera alpha, mescolato dopo la luce.
  float mask = texture2D(uMask, vUv).a;
  color = mix(color, vec3(1.0, 0.99, 0.96) * (0.92 + 0.08 * dif), smoothstep(0.25, 0.75, mask));
  // A riposo la faccia sopra resta piena e luminosa, le altre si attenuano.
  if (uSettled > 0.5 && vWorldY < 0.85) color *= 0.70;
  gl_FragColor = vec4(color, tex.a * uAlpha);
}`;
function compileShader(gl, type, src) {
  const sh = gl.createShader(type);
  if (!sh)
    return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

class Renderer {
  gl;
  program;
  loc;
  uni;
  diceCache = new Map;
  constructor(canvas) {
    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      depth: true,
      premultipliedAlpha: false
    });
    if (!gl)
      throw new Error("webgl");
    this.gl = gl;
    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG);
    const program = gl.createProgram();
    if (!vs || !fs || !program)
      throw new Error("shader");
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw new Error("link");
    this.program = program;
    this.loc = {
      aPos: gl.getAttribLocation(program, "aPos"),
      aNormal: gl.getAttribLocation(program, "aNormal"),
      aUv: gl.getAttribLocation(program, "aUv")
    };
    this.uni = {};
    for (const name of ["uRect", "uOffset", "uQuat", "uScale", "uTex", "uMask", "uAlpha", "uFlat", "uFlatColor", "uSettled"]) {
      this.uni[name] = gl.getUniformLocation(program, name);
    }
  }
  makeBuffer(data) {
    const gl = this.gl;
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return buf;
  }
  makeTexture(canvas, mipmap) {
    const gl = this.gl;
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (mipmap) {
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      const ext = gl.getExtension("EXT_texture_filter_anisotropic");
      if (ext) {
        gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
      }
    } else {
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    }
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return tex;
  }
  dieFor(sides, tens) {
    const key = `${sides}${tens ? "t" : ""}`;
    const cached = this.diceCache.get(key);
    if (cached)
      return cached;
    const geo = buildGeometry(sides, tens);
    const atlas = buildAtlas(geo);
    const positions = [];
    const normals = [];
    const uvs = [];
    const edges = [];
    const inset = 1;
    const corners = new Map;
    const centroidOf = (face) => vScale(face.verts.map((i) => geo.vertices[i]).reduce((acc, v) => vAdd(acc, v), [0, 0, 0]), 1 / face.verts.length);
    const cornerOf = (fi, vi) => {
      const key = `${fi}:${vi}`;
      const hit = corners.get(key);
      if (hit)
        return hit;
      const face = geo.faces[fi];
      const c = centroidOf(face);
      const p = geo.vertices[vi];
      const pos = vAdd(c, vScale(vSub(p, c), inset));
      const cellU = fi % atlas.cols / atlas.cols;
      const cellV = Math.floor(fi / atlas.cols) / atlas.rows;
      const [u, v] = faceUv(geo, face, vi);
      const corner = {
        pos,
        uv: [cellU + u / atlas.cols, cellV + v / atlas.rows],
        face
      };
      corners.set(key, corner);
      return corner;
    };
    const pushTri = (a, b, c, normal) => {
      const cross = vCross(vSub(b.pos, a.pos), vSub(c.pos, a.pos));
      const tri = vDot(cross, normal) < 0 ? [a, c, b] : [a, b, c];
      for (const corner of tri) {
        positions.push(corner.pos[0], corner.pos[1], corner.pos[2]);
        normals.push(normal[0], normal[1], normal[2]);
        uvs.push(corner.uv[0], corner.uv[1]);
      }
    };
    geo.faces.forEach((face, fi) => {
      for (let k = 1;k + 1 < face.verts.length; k++) {
        pushTri(cornerOf(fi, face.verts[0]), cornerOf(fi, face.verts[k]), cornerOf(fi, face.verts[k + 1]), face.normal);
      }
      for (let k = 0;k < face.verts.length; k++) {
        const a = geo.vertices[face.verts[k]];
        const b = geo.vertices[face.verts[(k + 1) % face.verts.length]];
        edges.push(a[0], a[1], a[2], b[0], b[1], b[2]);
      }
    });
    const edgeFaces = new Map;
    geo.faces.forEach((face, fi) => {
      for (let k = 0;k < face.verts.length; k++) {
        const a = face.verts[k];
        const b = face.verts[(k + 1) % face.verts.length];
        const key = a < b ? `${a}-${b}` : `${b}-${a}`;
        const list = edgeFaces.get(key) ?? [];
        list.push({ fi, a, b });
        edgeFaces.set(key, list);
      }
    });
    for (const list of edgeFaces.values()) {
      if (list.length !== 2)
        continue;
      const [e1, e2] = list;
      const a1 = cornerOf(e1.fi, e1.a);
      const b1 = cornerOf(e1.fi, e1.b);
      const a2 = cornerOf(e2.fi, e2.a);
      const b2 = cornerOf(e2.fi, e2.b);
      const n = vNorm(vAdd(a1.face.normal, a2.face.normal));
      pushTri(a1, b1, b2, n);
      pushTri(a1, b2, a2, n);
    }
    geo.vertices.forEach((vertex, vi) => {
      const around = [];
      geo.faces.forEach((face, fi) => {
        if (face.verts.includes(vi))
          around.push(cornerOf(fi, vi));
      });
      if (around.length < 3)
        return;
      const axis = vNorm(vertex);
      const ref = Math.abs(axis[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
      const u = vNorm(vCross(ref, axis));
      const v = vCross(axis, u);
      around.sort((p, q) => Math.atan2(vDot(vSub(p.pos, vertex), v), vDot(vSub(p.pos, vertex), u)) - Math.atan2(vDot(vSub(q.pos, vertex), v), vDot(vSub(q.pos, vertex), u)));
      for (let k = 1;k + 1 < around.length; k++) {
        pushTri(around[0], around[k], around[k + 1], axis);
      }
    });
    const core = [];
    geo.faces.forEach((face) => {
      for (let k = 1;k + 1 < face.verts.length; k++) {
        for (const vi of [face.verts[0], face.verts[k], face.verts[k + 1]]) {
          const v = geo.vertices[vi];
          core.push(v[0], v[1], v[2]);
        }
      }
    });
    const die = {
      geo,
      texture: this.makeTexture(atlas.canvas, true),
      maskTexture: this.makeTexture(atlas.mask, true),
      posBuf: this.makeBuffer(new Float32Array(positions)),
      normBuf: this.makeBuffer(new Float32Array(normals)),
      uvBuf: this.makeBuffer(new Float32Array(uvs)),
      edgeBuf: this.makeBuffer(new Float32Array(edges)),
      coreBuf: this.makeBuffer(new Float32Array(core)),
      vertCount: positions.length / 3,
      edgeCount: edges.length / 3,
      coreCount: core.length / 3
    };
    this.diceCache.set(key, die);
    return die;
  }
  bindAttribs(pos, norm, uv) {
    const gl = this.gl;
    const bind = (loc, buf, size) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    };
    bind(this.loc.aPos, pos, 3);
    bind(this.loc.aNormal, norm, 3);
    bind(this.loc.aUv, uv, 2);
  }
  draw(bodies, rectW, rectH, alpha, settled = false) {
    const gl = this.gl;
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.program);
    gl.uniform2f(this.uni.uRect, rectW, rectH);
    gl.uniform1i(this.uni.uTex, 0);
    gl.uniform1f(this.uni.uSettled, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform1i(this.uni.uMask, 1);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.enable(gl.CULL_FACE);
    gl.frontFace(gl.CCW);
    gl.cullFace(gl.BACK);
    for (const body of bodies) {
      const die = body.glDie;
      gl.uniform3f(this.uni.uOffset, body.pos[0], body.pos[1], body.pos[2]);
      gl.uniform4f(this.uni.uQuat, body.quat[0], body.quat[1], body.quat[2], body.quat[3]);
      gl.uniform1f(this.uni.uScale, body.radius * body.displayScale);
      gl.uniform1f(this.uni.uAlpha, alpha);
      gl.uniform1f(this.uni.uFlat, 0);
      gl.uniform1f(this.uni.uSettled, settled && die.geo.sides !== 4 ? 1 : 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, die.texture);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, die.maskTexture);
      gl.uniform1f(this.uni.uFlat, 0);
      this.bindAttribs(die.posBuf, die.normBuf, die.uvBuf);
      gl.drawArrays(gl.TRIANGLES, 0, die.vertCount);
      gl.uniform1f(this.uni.uSettled, 0);
      gl.uniform1f(this.uni.uFlat, 1);
      gl.uniform3f(this.uni.uFlatColor, 0.35, 0.3, 0.26);
      gl.uniform1f(this.uni.uAlpha, alpha * 0.16);
      gl.bindBuffer(gl.ARRAY_BUFFER, die.edgeBuf);
      gl.vertexAttribPointer(this.loc.aPos, 3, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.LINES, 0, die.edgeCount);
    }
    gl.disable(gl.CULL_FACE);
  }
  dispose() {
    const gl = this.gl;
    for (const die of this.diceCache.values()) {
      gl.deleteTexture(die.texture);
      gl.deleteTexture(die.maskTexture);
      gl.deleteBuffer(die.posBuf);
      gl.deleteBuffer(die.normBuf);
      gl.deleteBuffer(die.uvBuf);
      gl.deleteBuffer(die.edgeBuf);
    }
    const ext = gl.getExtension("WEBGL_lose_context");
    if (ext)
      ext.loseContext();
  }
}
function restHeight(body) {
  let minY = Infinity;
  for (const v of body.glDie.geo.vertices) {
    const y = qRotate(body.quat, v)[1];
    if (y < minY)
      minY = y;
  }
  return -minY * body.radius;
}
function topFace(body) {
  let best = body.glDie.geo.faces[0];
  let bestY = -Infinity;
  for (const face of body.glDie.geo.faces) {
    const y = qRotate(body.quat, face.normal)[1];
    if (y > bestY) {
      bestY = y;
      best = face;
    }
  }
  return { face: best, normalY: bestY };
}
function readValue(body) {
  const geo = body.glDie.geo;
  if (geo.sides === 4) {
    let best = 0;
    let bestY = -Infinity;
    geo.vertices.forEach((v, i) => {
      const y = qRotate(body.quat, v)[1];
      if (y > bestY) {
        bestY = y;
        best = i;
      }
    });
    return geo.vertexValues[best] ?? 1;
  }
  return topFace(body).face.value;
}
function settleQuat(body) {
  const geo = body.glDie.geo;
  if (geo.sides === 4) {
    let bottom = geo.faces[0];
    let bestY = Infinity;
    for (const face of geo.faces) {
      const y = qRotate(body.quat, face.normal)[1];
      if (y < bestY) {
        bestY = y;
        bottom = face;
      }
    }
    const align = qFromTo(qRotate(body.quat, bottom.normal), [0, -1, 0]);
    let q = qNorm(qMul(align, body.quat));
    let front = geo.faces[0];
    let bestZ = -Infinity;
    for (const face of geo.faces) {
      if (face === bottom)
        continue;
      const n = qRotate(q, face.normal);
      if (n[2] > bestZ) {
        bestZ = n[2];
        front = face;
      }
    }
    const fn = qRotate(q, front.normal);
    const yaw = Math.atan2(fn[0], fn[2]);
    q = qNorm(qMul(qFromAxisAngle([0, 1, 0], -yaw), q));
    return q;
  }
  const { face } = topFace(body);
  const align = qFromTo(qRotate(body.quat, face.normal), [0, 1, 0]);
  let q = qNorm(qMul(align, body.quat));
  const vWorld = qRotate(q, face.vAxis);
  const yaw = Math.atan2(vWorld[0], -vWorld[2]);
  q = qNorm(qMul(qFromAxisAngle([0, 1, 0], yaw), q));
  return q;
}
function isStable(body) {
  if (body.glDie.geo.sides === 4) {
    let bestY = Infinity;
    for (const face of body.glDie.geo.faces) {
      bestY = Math.min(bestY, qRotate(body.quat, face.normal)[1]);
    }
    return bestY < -0.96;
  }
  return topFace(body).normalY > 0.96;
}
var GRAVITY = 2500;
function stepBody(body, dt, arena) {
  body.vel[1] -= GRAVITY * dt;
  body.pos = vAdd(body.pos, vScale(body.vel, dt));
  const w = body.angVel;
  const wLen = vLen(w);
  if (wLen > 0.0001) {
    const dq = qFromAxisAngle(w, wLen * dt);
    body.quat = qNorm(qMul(dq, body.quat));
  }
  const r = body.radius * 1.42;
  if (body.pos[0] < arena.minX + r) {
    body.pos[0] = arena.minX + r;
    if (body.vel[0] < 0) {
      body.vel[0] = -body.vel[0] * 0.55;
      body.angVel = vAdd(vScale(body.angVel, 0.85), [rand(-2, 2), rand(-1.5, 1.5), rand(-2, 2)]);
    }
  } else if (body.pos[0] > arena.maxX - r) {
    body.pos[0] = arena.maxX - r;
    if (body.vel[0] > 0) {
      body.vel[0] = -body.vel[0] * 0.55;
      body.angVel = vAdd(vScale(body.angVel, 0.85), [rand(-2, 2), rand(-1.5, 1.5), rand(-2, 2)]);
    }
  }
  if (body.pos[2] < arena.minZ + r) {
    body.pos[2] = arena.minZ + r;
    if (body.vel[2] < 0) {
      body.vel[2] = -body.vel[2] * 0.55;
      body.angVel = vAdd(vScale(body.angVel, 0.85), [rand(-2, 2), rand(-1.5, 1.5), rand(-2, 2)]);
    }
  } else if (body.pos[2] > arena.maxZ - r) {
    body.pos[2] = arena.maxZ - r;
    if (body.vel[2] > 0) {
      body.vel[2] = -body.vel[2] * 0.55;
      body.angVel = vAdd(vScale(body.angVel, 0.85), [rand(-2, 2), rand(-1.5, 1.5), rand(-2, 2)]);
    }
  }
  const maxY = (body.pos[2] - arena.topLocal - 8 - body.radius * 1.1) / 0.95;
  if (body.pos[1] > maxY) {
    body.pos[1] = Math.max(restHeight(body), maxY);
    if (body.vel[1] > 0)
      body.vel[1] = 0;
  }
  const rest = restHeight(body);
  if (body.pos[1] <= rest + 0.5) {
    body.pos[1] = rest;
    if (body.vel[1] < -110) {
      body.vel[1] = -body.vel[1] * 0.45;
      body.vel[0] *= 0.78;
      body.vel[2] *= 0.78;
      const kick = vScale(vCross([0, 1, 0], body.vel), 0.3 / body.radius);
      body.angVel = vAdd(vScale(body.angVel, 0.72), kick);
    } else {
      body.vel[1] = 0;
      const speed = Math.hypot(body.vel[0], body.vel[2]);
      if (speed > 0) {
        const ns = Math.max(0, speed - 7 * body.radius * dt);
        body.vel[0] *= ns / speed;
        body.vel[2] *= ns / speed;
      }
      if (speed > 55) {
        const rollW = vScale(vCross([0, 1, 0], body.vel), 1 / body.radius);
        body.angVel = vAdd(vScale(body.angVel, 0.65), vScale(rollW, 0.35));
      } else {
        body.angVel = vScale(body.angVel, Math.exp(-6 * dt));
        const target = settleQuat(body);
        body.quat = qSlerp(body.quat, target, clamp(dt * 7, 0, 1));
        body.pos[1] = restHeight(body);
      }
    }
  }
}
function collideBodies(bodies) {
  for (let i = 0;i < bodies.length; i++) {
    for (let j = i + 1;j < bodies.length; j++) {
      const a = bodies[i];
      const b = bodies[j];
      const delta = vSub(b.pos, a.pos);
      const dist = vLen(delta);
      const minDist = (a.radius + b.radius) * 0.92;
      if (dist >= minDist || dist < 0.001)
        continue;
      const n = vScale(delta, 1 / dist);
      const push = (minDist - dist) / 2;
      a.pos = vSub(a.pos, vScale(n, push));
      b.pos = vAdd(b.pos, vScale(n, push));
      const rel = vDot(vSub(b.vel, a.vel), n);
      if (rel < 0) {
        const impulse = -(1 + 0.5) * rel / 2;
        a.vel = vSub(a.vel, vScale(n, impulse));
        b.vel = vAdd(b.vel, vScale(n, impulse));
        a.angVel = vAdd(a.angVel, [rand(-2.4, 2.4), rand(-1.6, 1.6), rand(-2.4, 2.4)]);
        b.angVel = vAdd(b.angVel, [rand(-2.4, 2.4), rand(-1.6, 1.6), rand(-2.4, 2.4)]);
      }
    }
  }
}
var active = null;
function sheetRect() {
  const main = document.querySelector("main");
  const rect = main ? main.getBoundingClientRect() : new DOMRect(0, 0, window.innerWidth, window.innerHeight);
  const header = document.querySelector("header");
  const headerBottom = header ? Math.max(0, header.getBoundingClientRect().bottom) : 0;
  return { rect, headerBottom };
}
function rollDice3D(specs) {
  const totalDice = specs.reduce((acc, s) => acc + s.count, 0);
  if (totalDice <= 0)
    return Promise.resolve([]);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return Promise.resolve(null);
  }
  if (active) {
    const prev = active;
    active = null;
    prev.finish(valuesOf(prev.bodies, prev.groupCount));
    prev.cleanup();
  }
  return new Promise((resolve) => {
    let settled = false;
    const finish = (values) => {
      if (settled)
        return;
      settled = true;
      resolve(values);
    };
    try {
      startRoll(specs, finish);
    } catch {
      finish(null);
    }
  });
}
function valuesOf(bodies, groupCount) {
  const values = new Array(groupCount).fill(0);
  for (const body of bodies) {
    values[body.group] = (values[body.group] ?? 0) + readValue(body);
  }
  return values.map((v) => v === 0 ? 100 : v);
}
function projectPoint(p, rectW, rectH) {
  const dist = Math.max(rectH, 420) * 1.65;
  const tilt = 0.58;
  const center = [rectW * 0.5, 0, rectH * 0.5];
  const eye = [center[0], dist * Math.cos(tilt), center[2] + dist * Math.sin(tilt)];
  const f = vNorm(vSub(center, eye));
  const r = vNorm(vCross(f, [0, 1, 0]));
  const u = vCross(r, f);
  const d = vSub(p, eye);
  const focal = rectH * 0.5 / Math.tan(0.2967);
  const zv = vDot(d, f) || 1;
  return [rectW * 0.5 + focal * vDot(d, r) / zv, rectH * 0.5 - focal * vDot(d, u) / zv];
}
var shadowSprite = null;
function drawContactShadows(shadow, bodies, rectW, rectH, dpr, alpha) {
  const ctx = shadow.getContext("2d");
  if (!ctx)
    return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, rectW, rectH);
  if (alpha <= 0)
    return;
  if (!shadowSprite) {
    shadowSprite = document.createElement("canvas");
    shadowSprite.width = shadowSprite.height = 256;
    const sc = shadowSprite.getContext("2d");
    if (sc) {
      const gr = sc.createRadialGradient(128, 128, 8, 128, 128, 128);
      gr.addColorStop(0, "rgba(15,9,4,0.85)");
      gr.addColorStop(0.55, "rgba(15,9,4,0.45)");
      gr.addColorStop(1, "rgba(15,9,4,0)");
      sc.fillStyle = gr;
      sc.fillRect(0, 0, 256, 256);
    }
  }
  ctx.save();
  for (const body of bodies) {
    const lift = Math.min(2.2, body.pos[1] / body.radius);
    const ground = projectPoint([body.pos[0], 0, body.pos[2]], rectW, rectH);
    const R = body.radius * body.displayScale;
    const sx = ground[0] + R * (0.07 + lift * 0.16);
    const sy = ground[1] + R * (0.42 + lift * 0.1);
    const sr = R * (0.95 + lift * 0.3);
    const core = Math.exp(-lift * 2.6);
    ctx.globalAlpha = alpha * Math.max(0.12, 0.55 + core * 0.35 - lift * 0.14);
    const hh = sr * (0.3 + lift * 0.04);
    ctx.drawImage(shadowSprite, sx - sr, sy - hh, sr * 2, hh * 2);
    if (core > 0.05) {
      ctx.globalAlpha = alpha * 0.45 * core;
      const cr = R * 0.62;
      ctx.drawImage(shadowSprite, sx - cr, sy - cr * 0.3, cr * 2, cr * 0.6);
    }
  }
  ctx.restore();
}
function drawTopHighlight(ring, bodies, rectW, rectH, dpr, alpha) {
  const ctx = ring.getContext("2d");
  if (!ctx)
    return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, rectW, rectH);
  if (alpha <= 0)
    return;
  const project = (p) => projectPoint(p, rectW, rectH);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.lineJoin = "round";
  for (const body of bodies) {
    const geo = body.glDie.geo;
    const scale = body.radius * body.displayScale;
    ctx.beginPath();
    if (geo.sides === 4) {
      const pts = geo.vertices.map((v) => project(vAdd(body.pos, vScale(qRotate(body.quat, v), scale))));
      const sorted = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
      const lower = [];
      for (const pt of sorted) {
        while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], pt) <= 0)
          lower.pop();
        lower.push(pt);
      }
      const upper = [];
      for (let i = sorted.length - 1;i >= 0; i--) {
        const pt = sorted[i];
        while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], pt) <= 0)
          upper.pop();
        upper.push(pt);
      }
      const hull = [...lower.slice(0, -1), ...upper.slice(0, -1)];
      hull.forEach(([x, y], k) => {
        if (k === 0)
          ctx.moveTo(x, y);
        else
          ctx.lineTo(x, y);
      });
      ctx.closePath();
    } else {
      const { face } = topFace(body);
      face.verts.forEach((vi, k) => {
        const world = vAdd(body.pos, vScale(qRotate(body.quat, geo.vertices[vi]), scale));
        const [x, y] = project(world);
        if (k === 0)
          ctx.moveTo(x, y);
        else
          ctx.lineTo(x, y);
      });
      ctx.closePath();
    }
  }
  ctx.restore();
}
var overlay = null;
function getOverlay(rect, keepRaf = false) {
  if (!overlay) {
    const container = document.createElement("div");
    container.setAttribute("aria-hidden", "true");
    container.style.cssText = "position:fixed;left:0;top:0;pointer-events:none;z-index:25;overflow:hidden;will-change:transform,opacity;";
    const mk = (absolute) => {
      const c = document.createElement("canvas");
      c.style.cssText = `${absolute ? "position:absolute;left:0;top:0;" : ""}display:block;`;
      container.appendChild(c);
      return c;
    };
    const shadow = mk(true);
    const canvas = mk(false);
    const ring = mk(true);
    document.body.appendChild(container);
    let renderer;
    try {
      renderer = new Renderer(canvas);
    } catch {
      container.remove();
      return null;
    }
    overlay = { container, canvas, shadow, ring, renderer, raf: 0, dprScale: 1, slowFrames: 0 };
  }
  if (!keepRaf) {
    cancelAnimationFrame(overlay.raf);
    overlay.raf = 0;
    for (const c of [overlay.shadow, overlay.ring]) {
      c.getContext("2d")?.clearRect(0, 0, c.width, c.height);
    }
    const gl = overlay.renderer.gl;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  }
  const dpr = Math.min(1.75, window.devicePixelRatio || 1) * overlay.dprScale;
  overlay.container.style.width = `${rect.width}px`;
  overlay.container.style.height = `${rect.height}px`;
  overlay.container.style.display = "block";
  overlay.container.style.opacity = "1";
  for (const c of [overlay.shadow, overlay.canvas, overlay.ring]) {
    const w = Math.round(rect.width * dpr);
    const h = Math.round(rect.height * dpr);
    if (c.width !== w || c.height !== h) {
      c.width = w;
      c.height = h;
    }
    c.style.width = `${rect.width}px`;
    c.style.height = `${rect.height}px`;
  }
  return overlay;
}
function startRoll(specs, finish) {
  const { rect, headerBottom } = sheetRect();
  const visLeft = clamp(rect.left, 0, window.innerWidth);
  const visRight = clamp(rect.right, 0, window.innerWidth);
  const visTop = clamp(Math.max(rect.top, headerBottom), 0, window.innerHeight);
  const visBottom = clamp(rect.bottom, 0, window.innerHeight);
  const visW = visRight - visLeft;
  const visH = visBottom - visTop;
  if (visW < 160 || visH < 200) {
    finish(null);
    return;
  }
  const localLeft = visLeft - rect.left;
  const localTop = visTop - rect.top;
  const localRight = visRight - rect.left;
  const localBottom = visBottom - rect.top;
  const planned = [];
  let group = 0;
  for (const spec of specs) {
    for (let i = 0;i < spec.count; i++) {
      if (spec.sides === 100) {
        planned.push({ sides: 10, tens: true, group });
        planned.push({ sides: 10, tens: false, group });
      } else {
        planned.push({ sides: spec.sides, tens: false, group });
      }
      group += 1;
    }
  }
  const groupCount = group;
  let diameter = clamp(Math.min(visW, visH) * 0.27, 86, 152);
  if (planned.length > 4)
    diameter *= Math.max(0.55, Math.sqrt(4 / planned.length));
  diameter = Math.min(diameter, visW * 0.42, visH * 0.36);
  const radius = diameter / 2;
  const margin = 12;
  let headroom = diameter * 1.55;
  let alertZone = 82;
  const needed = margin * 2 + diameter + headroom + alertZone;
  if (needed > visH) {
    const excess = needed - visH;
    const cutHead = Math.min(excess * 0.6, headroom - diameter * 0.7);
    headroom -= Math.max(0, cutHead);
    alertZone = Math.max(10, alertZone - Math.max(0, excess - Math.max(0, cutHead)));
  }
  const arena = {
    minX: localLeft + margin,
    maxX: localRight - margin,
    minZ: localTop + margin + headroom,
    maxZ: localBottom - margin - alertZone,
    topLocal: localTop + margin
  };
  if (arena.maxZ - arena.minZ < diameter * 1.1) {
    arena.minZ = localTop + margin + diameter * 0.8;
    arena.maxZ = localBottom - margin;
  }
  const ov = getOverlay(rect);
  if (!ov) {
    finish(null);
    return;
  }
  const { container, shadow, ring, renderer } = ov;
  const dpr = Math.min(1.75, window.devicePixelRatio || 1) * ov.dprScale;
  const sizeFactor = {
    4: 0.98,
    6: 1.12,
    8: 1,
    10: 1,
    12: 0.98,
    20: 1.02
  };
  const bodies = planned.map((plan, i) => {
    const glDie = renderer.dieFor(plan.sides, plan.tens);
    const bodyRadius = radius * (sizeFactor[plan.sides] ?? 1);
    const cols = Math.ceil(Math.sqrt(planned.length));
    const col = i % cols;
    const row = Math.floor(i / cols);
    const spawnW = Math.min(arena.maxX - arena.minX - diameter, cols * diameter * 1.15);
    const x = (arena.minX + arena.maxX) / 2 - spawnW / 2 + (col + 0.5) * (spawnW / cols) + rand(-diameter * 0.3, diameter * 0.3);
    const z = arena.minZ + radius + row * diameter * 0.9 + rand(-diameter * 0.25, Math.max(diameter * 0.35, (arena.maxZ - arena.minZ) * 0.22));
    const throwAngle = rand(0, Math.PI * 2);
    const throwSpeed = rand(240, 560);
    const body = {
      glDie,
      group: plan.group,
      tens: plan.tens,
      radius: bodyRadius,
      pos: [
        clamp(x, arena.minX + bodyRadius * 1.42, arena.maxX - bodyRadius * 1.42),
        diameter * rand(0.7, 1.7),
        clamp(z, arena.minZ + bodyRadius * 1.42, arena.maxZ - bodyRadius * 1.42)
      ],
      vel: [
        Math.cos(throwAngle) * throwSpeed * 0.8 + ((arena.minX + arena.maxX) / 2 - x) * rand(0.15, 0.55),
        rand(150, 480),
        Math.sin(throwAngle) * throwSpeed
      ],
      quat: randomQuat(),
      angVel: [rand(-14, 14), rand(-9, 9), rand(-14, 14)],
      settledFor: 0,
      value: 0,
      displayScale: 1
    };
    return body;
  });
  let last = performance.now();
  let simTime = 0;
  let resolved = false;
  let fadeStart = 0;
  const startedAt = performance.now();
  const cleanup = () => {
    cancelAnimationFrame(ov.raf);
    ov.raf = 0;
    container.style.display = "none";
    if (active && active.bodies === bodies)
      active = null;
  };
  active = { finish, bodies, groupCount, cleanup };
  const frame = (now) => {
    ov.raf = requestAnimationFrame(frame);
    const rawDt = (now - last) / 1000;
    const dt = clamp(rawDt, 0, 1 / 30);
    last = now;
    if (rawDt > 0.024 && ov.dprScale > 0.65) {
      if (++ov.slowFrames >= 24) {
        ov.slowFrames = 0;
        ov.dprScale *= 0.8;
        getOverlay(rect, true);
      }
    } else if (ov.slowFrames > 0) {
      ov.slowFrames -= 1;
    }
    const { rect: r2, headerBottom: hb2 } = sheetRect();
    container.style.transform = `translate(${r2.left}px, ${r2.top}px)`;
    const clipTop = clamp(Math.max(hb2, 0) - r2.top, 0, r2.height);
    const clipBottom = clamp(r2.bottom - window.innerHeight, 0, r2.height);
    const clipLeft = clamp(-r2.left, 0, r2.width);
    const clipRight = clamp(r2.right - window.innerWidth, 0, r2.width);
    container.style.clipPath = `inset(${clipTop}px ${clipRight}px ${clipBottom}px ${clipLeft}px)`;
    if (!resolved) {
      simTime += dt;
      const sub = Math.max(1, Math.round(dt / (1 / 240)));
      const h = dt / sub;
      for (let s = 0;s < sub; s++) {
        for (const body of bodies)
          stepBody(body, h, arena);
        collideBodies(bodies);
      }
      let allSettled = true;
      for (const body of bodies) {
        const speed = Math.hypot(body.vel[0], body.vel[2]);
        const onFloor = body.vel[1] === 0 && body.pos[1] <= restHeight(body) + 1.5;
        if (onFloor && speed < 26 && vLen(body.angVel) < 1.6 && isStable(body)) {
          body.settledFor += dt;
        } else if (onFloor && speed < 7 && simTime > 1.6) {
          body.settledFor += dt;
        } else {
          body.settledFor = 0;
        }
        if (body.settledFor < 0.22)
          allSettled = false;
      }
      const timedOut = simTime > 5.2 || now - startedAt > 9000;
      if (allSettled && simTime > 0.9 || timedOut) {
        for (const body of bodies) {
          body.quat = settleQuat(body);
          body.pos[1] = restHeight(body);
          body.vel = [0, 0, 0];
          body.angVel = [0, 0, 0];
          body.value = readValue(body);
        }
        resolved = true;
        fadeStart = now + 1800;
        if (active && active.bodies === bodies)
          active = null;
        finish(valuesOf(bodies, groupCount));
      }
    }
    let alpha = 1;
    if (resolved && now > fadeStart) {
      alpha = clamp(1 - (now - fadeStart) / 700, 0, 1);
      if (alpha <= 0) {
        cleanup();
        return;
      }
    }
    container.style.opacity = String(alpha);
    if (resolved) {
      for (const body of bodies) {
        body.displayScale += (1.16 - body.displayScale) * clamp(dt * 6, 0, 1);
        const r = body.radius * body.displayScale * 1.38;
        body.pos[0] = clamp(body.pos[0], arena.minX + r, arena.maxX - r);
        body.pos[2] = clamp(body.pos[2], arena.minZ + r, arena.maxZ - r);
        body.pos[1] = restHeight(body) * body.displayScale;
      }
    }
    renderer.draw(bodies, rect.width, rect.height, 1, resolved);
    drawContactShadows(shadow, bodies, rect.width, rect.height, dpr, alpha);
    drawTopHighlight(ring, bodies, rect.width, rect.height, dpr, resolved ? alpha : 0);
  };
  ov.raf = requestAnimationFrame(frame);
}
function parseDamageFormula(text) {
  const diceRe = /(\d*)\s*d\s*(100|20|12|10|8|6|4)\b/gi;
  const specs = [];
  const parts = [];
  let match;
  let lastEnd = 0;
  let modifier = 0;
  let found = false;
  while ((match = diceRe.exec(text)) !== null) {
    const count = match[1] ? Number.parseInt(match[1], 10) : 1;
    const sides = Number.parseInt(match[2], 10);
    if (count < 1 || count > 20)
      continue;
    const between = text.slice(lastEnd, match.index);
    if (found && /-/.test(between))
      continue;
    specs.push({ sides, count });
    parts.push(`${count}d${sides}`);
    found = true;
    lastEnd = match.index + match[0].length;
  }
  if (!found)
    return null;
  const tail = text.slice(lastEnd);
  const modMatch = /([+-])\s*(\d+)\b/.exec(tail.slice(0, 32));
  if (modMatch) {
    modifier = Number.parseInt(modMatch[2], 10) * (modMatch[1] === "-" ? -1 : 1);
  }
  const formula = parts.join(" + ") + (modifier !== 0 ? ` ${modifier > 0 ? "+" : "−"} ${Math.abs(modifier)}` : "");
  return { specs, modifier, formula };
}

return { rollDice3D, parseDamageFormula };
})();
function doRoll(label, bonus, mode) {
  const adv = mode === "vantaggio" || mode === "svantaggio";
  const seq = (ui.rollSeq = (ui.rollSeq || 0) + 1);
  rollDice3D([{ sides: 20, count: adv ? 2 : 1 }]).then((values) => {
    if (seq !== ui.rollSeq) return;
    const first = values && values[0] !== undefined ? values[0] : 1 + Math.floor(Math.random() * 20);
    if (adv) {
      const second = values && values[1] !== undefined ? values[1] : 1 + Math.floor(Math.random() * 20);
      const die = mode === "vantaggio" ? Math.max(first, second) : Math.min(first, second);
      ui.roll = { label, die, dice: [first, second], mode, bonus, total: die + bonus };
    } else {
      ui.roll = { label, die: first, bonus, total: first + bonus };
    }
    render();
  });
}
/* Tiro di danno (armi, Schianto ultraterreno): stessi dadi 3D e stesso
   alert, con formula, dadi usciti, modificatore e totale. */
function doDamageRoll(label, damageText, breakdown) {
  const parsed = parseDamageFormula(damageText);
  if (!parsed) return;
  const seq = (ui.rollSeq = (ui.rollSeq || 0) + 1);
  rollDice3D(parsed.specs).then((values) => {
    if (seq !== ui.rollSeq) return;
    const dice = values || parsed.specs.flatMap((spec) =>
      Array.from({ length: spec.count }, () => 1 + Math.floor(Math.random() * spec.sides)));
    const total = dice.reduce((a, b) => a + b, 0) + parsed.modifier;
    ui.roll = {
      label, die: dice[0] || 0, diceValues: dice, formula: parsed.formula,
      breakdown: String(breakdown || "")
        .replace("{d10}", dice[0] || 0).replace("{d4}", dice[1] || 0)
        .replace("{sub10}", (dice[0] || 0) + parsed.modifier / 2)
        .replace("{sub4}", (dice[1] || 0) + parsed.modifier / 2),
      bonus: parsed.modifier, total,
    };
    render();
  });
}
function shortRest() {
  const c = C();
  const max = progressionFor(c.level).channel;
  if (max === 0) { ui.notice = "Incanalare Divinità si sblocca al livello 3."; render(); return; }
  const recovered = R().channelDivinity < max;
  R().channelDivinity = Math.min(max, R().channelDivinity + 1);
  c.magicItems = c.magicItems.map((m) =>
    m.id === "astro-ghiaccio-ardente" ? Object.assign({}, m, { chargesUsed: 0 }) : m);
  persist();
  ui.notice = recovered
    ? "Riposo breve completato: recuperato 1 uso di Incanalare Divinità e ricaricate le cariche da riposo breve."
    : "Riposo breve completato: cariche da riposo breve ricaricate (Incanalare Divinità già al massimo).";
  render();
}
function longRest() {
  const c = C();
  const row = progressionFor(c.level);
  R().hpCurrent = R().hpMax; R().hpTemp = 0;
  R().slots1 = row.slots[0]; R().slots2 = row.slots[1]; R().slots3 = row.slots[2];
  R().slots4 = row.slots[3]; R().slots5 = row.slots[4];
  R().layOnHands = 5 * c.level; R().channelDivinity = row.channel;
  c.breathUses = 2; c.channelActive = ""; c.smiteFreeUsed = false; c.steedFreeUsed = false;
  c.deathSaves = { successes: 0, failures: 0 };
  c.magicItems = c.magicItems.map((m) => Object.assign({}, m, { chargesUsed: 0 }));
  if (c.familiar) c.familiar.bonusActionUsed = false;
  ui.confirmRest = false;
  persist();
  ui.notice = "Riposo lungo completato: risorse ripristinate.";
  render();
}
function levelChanges(fromLevel, toLevel) {
  const from = progressionFor(fromLevel), to = progressionFor(toLevel);
  const gained = [];
  for (let l = fromLevel + 1; l <= toLevel; l++) gained.push(l);
  const features = [];
  gained.forEach((level) => progressionFor(level).features.forEach((text) => features.push({ level, text })));
  const choices = [];
  gained.forEach((level) => {
    if (level === 2) choices.push("Scegli lo Stile di Combattimento (se non lo hai già segnato tra i privilegi).");
    if (level === 3) choices.push("Conferma il Giuramento di Devozione e segna le opzioni di Incanalare Divinità del giuramento.");
    if ([4, 8, 12, 16].includes(level)) choices.push("Livello " + level + ": scegli tra aumento dei punteggi di caratteristica (+2 a una, o +1 a due) oppure un talento, e segna la scelta in scheda.");
    if (level === 19) choices.push("Livello 19: scegli un Dono epico (o un altro talento) e segnalo in scheda.");
  });
  if (to.prepared > from.prepared) {
    choices.push("Ora prepari " + to.prepared + " incantesimi invece di " + from.prepared +
      ": scegli " + (to.prepared - from.prepared === 1 ? "il nuovo incantesimo" : "i " + (to.prepared - from.prepared) + " nuovi incantesimi") +
      " da preparare nella scheda Incantesimi.");
  }
  return {
    features, choices,
    newSpellLevels: [1, 2, 3, 4, 5].filter((sl) => gained.includes(unlockAt(sl))),
    newAlwaysPrepared: PALADIN_SPELLS.filter((s) =>
      (s.oathAt !== undefined && gained.includes(s.oathAt)) ||
      (s.alwaysAt !== undefined && gained.includes(s.alwaysAt)))
      .map((s) => ({ name: s.name, level: s.level,
        source: s.oathAt !== undefined && gained.includes(s.oathAt) ? "Giuramento di Devozione" : "privilegio di classe" })),
    proficiency: { from: from.proficiency, to: to.proficiency },
    prepared: { from: from.prepared, to: to.prepared },
    slots: [1, 2, 3, 4, 5].map((sl) => ({ spellLevel: sl, from: from.slots[sl - 1] || 0, to: to.slots[sl - 1] || 0 })),
    channel: { from: from.channel, to: to.channel },
    layOnHands: { from: 5 * fromLevel, to: 5 * toLevel },
  };
}

/* ---------- Componenti condivisi ---------- */
function diamond(filled, label, act, arg, size, disabled) {
  const s = size || 15;
  return '<button type="button" class="diamond-btn" aria-pressed="' + filled + '" aria-label="' + esc(label) +
    '" data-act="' + act + '" data-arg="' + esc(arg) + '"' + (disabled ? " disabled" : "") +
    '><span class="diamond' + (filled ? " filled" : "") + '" style="width:' + s + "px;height:" + s + 'px"></span></button>';
}
function pips(label, total, remaining, act) {
  let h = '<span class="pips" role="group" aria-label="' + esc(label + ": " + remaining + " su " + total + " rimasti") + '">';
  for (let i = 0; i < total; i++) {
    const filled = i < remaining;
    h += diamond(filled, label + ": imposta a " + (filled ? i : i + 1) + " rimasti", act, String(filled ? i : i + 1), 13, false);
  }
  return h + '<span class="count">' + remaining + "/" + total + "</span></span>";
}
function profDot(filled, label, act, arg) {
  return '<button type="button" class="prof-dot" aria-pressed="' + filled + '" aria-label="' + esc(label) +
    '" data-act="' + act + '" data-arg="' + esc(arg) + '"><span></span></button>';
}
function inlineNumber(label, value, min, max, commit, cls) {
  return '<input class="inline ' + (cls || "") + '" aria-label="' + esc(label) + '" title="' + esc(label) +
    ' — tocca per modificare" type="number" inputmode="numeric" min="' + min + '" max="' + max +
    '" value="' + value + '" data-commit="' + esc(commit) + '">';
}
function inlineText(label, value, maxLength, commit, cls, left) {
  return '<input class="inline' + (left ? " left" : "") + " " + (cls || "") + '" aria-label="' + esc(label) +
    '" title="' + esc(label) + ' — tocca per modificare" type="text" maxlength="' + maxLength +
    '" value="' + esc(value) + '" data-commit="' + esc(commit) + '">';
}
function noticeHtml() {
  if (!ui.notice) return "";
  return '<div role="status" class="panel notice"><span>' + esc(ui.notice) +
    '</span><button type="button" class="icon-btn" aria-label="Chiudi avviso" data-act="clear-notice">' +
    icon("x", 16) + "</button></div>";
}
function rollToastHtml() {
  if (!ui.roll) return "";
  const r = ui.roll;
  if (r.formula) {
    return '<div role="status" class="roll-toast">' + icon("dices", 20) + "<p><strong>" + esc(r.label) +
      '</strong> <span class="dim2">' + esc(r.formula) + " — dadi " + (r.diceValues || []).join(" + ") +
      (r.breakdown ? " · " + esc(r.breakdown) : "") + ' =</span> <span class="total">' + r.total + "</span>" +
      '</p><button type="button" aria-label="Chiudi risultato del tiro" data-act="clear-roll">' + icon("x", 16) + "</button></div>";
  }
  const diceText = r.dice
    ? '2d20 (' + r.dice.join(", ") + ") con " + r.mode + ", tieni " + r.die
    : "d20 " + r.die;
  return '<div role="status" class="roll-toast">' + icon("dices", 20) + "<p><strong>" + esc(r.label) +
    '</strong> <span class="dim2">' + diceText + '</span> <span class="' + (r.die === 20 ? "crit" : r.die === 1 ? "fumble" : "") +
    '"></span> <span class="dim2">' + signed(r.bonus) + ' =</span> <span class="total">' + r.total + "</span>" +
    (r.die === 20 ? '<span class="crit"> Critico!</span>' : "") +
    (r.die === 1 ? '<span class="fumble"> 1 naturale</span>' : "") +
    '</p><button type="button" aria-label="Chiudi risultato del tiro" data-act="clear-roll">' + icon("x", 16) + "</button></div>";
}
function darkBtn(act, arg, label, inner, plain) {
  return '<button type="button" class="dark-btn' + (plain ? " plain" : "") + '" aria-label="' + esc(label) +
    '" title="' + esc(label) + '" data-act="' + act + '" data-arg="' + esc(arg || "") + '">' + inner + "</button>";
}
function avatarButton(extraClass) {
  const c = C();
  return '<button type="button" class="avatar-btn' + (extraClass || "") +
    '" aria-label="Apri la scheda di Irath" title="Apri la scheda di Irath" data-act="go" data-arg="irath">' +
    '<img class="avatar" src="' + window.IRATH_ASSETS.avatar + '" alt="Icona di ' + esc(c.title.full) +
    ': volto draconide con gemma solare nell\'orbita"></button>';
}
/* Barra nera identica in tutte le pagine: Diario, Scheda, Manuale, Dadi,
   Extra e Indice sempre ultimo sulla destra. La Modalità sessione NON è qui:
   si raggiunge solo dall'Indice. In Scheda, accanto al nome, la matita
   «Gestisci»; i riposi stanno nella tab Riposi del pannello a schede. */
const NAV_ITEMS = [
  { id: "diario", label: "Diario", aria: "Diario: sessioni, lore, party e note", icon: "feather" },
  { id: "irath", label: "Scheda", aria: "Scheda del personaggio", icon: "shield" },
  { id: "manuale", label: "Manuale", aria: "Manuale consultabile", icon: "book" },
  { id: "dadi", label: "Dadi", aria: "Dadi", icon: "dices" },
  { id: "extra", label: "Extra", aria: "Extra: progressione e backup", icon: "trend" },
  { id: "indice", label: "Indice", aria: "Indice del diario", icon: "list" },
];
function topBar() {
  const c = C();
  const currentTitle = PAGE_TITLES[ui.page] || "Diario di Irath";
  const manageIcon = ui.page === "irath"
    ? '<button type="button" class="manage-icon-btn' + (ui.editingManage ? " active" : "") +
      '" aria-expanded="' + ui.editingManage + '" aria-label="' +
      (ui.editingManage ? "Chiudi il modulo Gestisci scheda" : "Gestisci scheda: modifica i dati del personaggio") +
      '" title="Gestisci scheda" data-act="toggle-manage">' + icon("pencil", 16) + "</button>"
    : "";
  return '<header class="topbar"><div class="topbar-inner">' +
    '<div class="avatar-title-wrap' + (manageIcon ? " has-manage" : "") + '">' +
    '<button type="button" class="avatar-title-btn" aria-label="Apri la scheda di Irath" title="Apri la scheda di Irath" data-act="go" data-arg="irath">' +
    '<img class="avatar" src="' + window.IRATH_ASSETS.avatar + '" alt="Icona di ' + esc(c.title.full) + '">' +
    '<span class="title-wrap"><span class="title-line"><span class="char-title">' + esc(c.title.full) + "</span></span>" +
    '<span class="subtitle"><span class="wide">' + esc(c.name) + " · " +
    esc(c.className) + " " + esc(c.species) + " · Livello " + c.level +
    (c.subclass ? " · " + esc(c.subclass) : "") + "</span>" +
    '<span class="narrow">' + esc(currentTitle) +
    (c.subclass ? " · " + esc(c.subclass) : "") + "</span>" +
    "</span></span></button>" +
    manageIcon + "</div>" +
    '<nav class="topnav pages" aria-label="Pagine del diario">' +
    NAV_ITEMS.map((item) => {
      const active = ui.page === item.id;
      return '<button type="button" class="dark-btn' + (active ? " active" : "") + '"' +
        (active ? ' aria-current="page"' : "") +
        ' aria-label="' + esc(item.aria) + '" title="' + esc(item.aria) +
        '" data-act="go" data-arg="' + item.id + '">' +
        icon(item.icon, 15) + "<span>" + item.label + "</span></button>";
    }).join("") +
    "</nav></div></header>";
}
function schedaTopbar() { return topBar(); }
function pageTopbar() { return topBar(); }
function pageFooter() {
  const idx = PAGES.findIndex((p) => p.id === ui.page);
  const prev = idx > 0 ? PAGES[idx - 1] : null;
  const next = idx >= 0 && idx < PAGES.length - 1 ? PAGES[idx + 1] : null;
  let h = '<footer class="page-footer">';
  h += prev
    ? '<button type="button" class="dark-btn plain" data-act="go" data-arg="' + prev.id + '">' + icon("chevL", 15) + "<span>" + esc(prev.title) + "</span></button>"
    : '<button type="button" class="dark-btn plain" disabled>' + icon("chevL", 15) + "<span>Inizio</span></button>";
  if (ui.page !== "indice" && ui.page !== "copertina") {
    h += '<button type="button" class="dark-btn plain" data-act="go" data-arg="indice">Torna all\'indice</button>';
  }
  h += next
    ? '<button type="button" class="dark-btn plain" data-act="go" data-arg="' + next.id + '"><span>' + esc(next.title) + "</span>" + icon("chevR", 15) + "</button>"
    : '<button type="button" class="dark-btn plain" disabled><span>Fine</span>' + icon("chevR", 15) + "</button>";
  return h + "</footer>";
}
function backupPanel() {
  return '<details class="backup-box"><summary class="section-title" style="cursor:pointer">Web app e backup ▾</summary>' +
    '<p role="status">' + esc(ui.saveStatus) + " Le modifiche si salvano da sole in questo browser; " +
    "esporta un backup JSON per spostarle tra telefono e computer o conservarne una copia.</p>" +
    '<div class="backup-actions">' +
    (deferredInstall ? '<button type="button" class="btn btn-red" data-act="install">Installa app</button>' : "") +
    '<button type="button" class="btn btn-red" data-act="export-pdf">Export PDF scheda</button>' +
    '<button type="button" class="btn" data-act="export">Esporta backup JSON</button>' +
    '<button type="button" class="btn" data-act="aggiorna-app">Aggiorna app (svuota cache, dati intatti)</button>' +
    '<label class="btn file-btn">Importa backup JSON<input type="file" id="import-file" accept="application/json,.json" hidden data-import></label>' +
    (ui.resetConfirm
      ? '<span class="confirm-inline"><span class="q">Ripristinare i dati iniziali? Le modifiche in questo browser andranno perse.</span>' +
        '<button type="button" class="btn btn-red" data-act="reset-confirm">Sì, ripristina</button>' +
        '<button type="button" class="btn" data-act="reset-cancel">Annulla</button></span>'
      : '<button type="button" class="btn" data-act="reset">Ripristina dati iniziali</button>') +
    "</div>" +
    "<p><strong>Aggiungi alla schermata Home:</strong> su Android/Chrome tocca «Installa app» " +
    "(o menu ⋮ → Installa app). Su iPhone/Safari: Condividi → «Aggiungi alla schermata Home». " +
    "Dopo la prima apertura funziona anche offline in sessione; il manuale SRD collegato richiede rete.</p>" +
    "</details>" + githubBackupPanel();
}

/* ---------- Backup automatico su GitHub (repository pubblico) ----------
   Il token resta SOLO nel localStorage di questo dispositivo: non è mai nel
   codice né nel repository. Con il token presente, a ogni salvataggio locale
   (debounce ~5 secondi) la web app scrive dati/backup.json nel repository
   pubblico Andreacosta99/diario-di-irath tramite l'API GitHub. Il ripristino
   legge lo stesso file pubblico, anche senza token. */
const GH_REPO = "Andreacosta99/diario-di-irath";
const GH_PATH = "dati/backup.json";
const GH_TOKEN_KEY = "diario-irath-gh-token";
const GH_PENDING_KEY = "diario-irath-gh-pending";
const GH_LAST_KEY = "diario-irath-gh-last";
let ghTimer = null;
let ghBusy = false;
let ghPendingRestore = null;
let ghStatus = "";
function ghToken() {
  try { return localStorage.getItem(GH_TOKEN_KEY) || ""; } catch (e) { return ""; }
}
function ghTime(iso) {
  const d = iso ? new Date(iso) : new Date();
  return d.toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" });
}
function ghStatusText() {
  if (ghStatus) return ghStatus;
  if (!ghToken()) return "Backup GitHub: non attivo (nessun token su questo dispositivo).";
  let last = "";
  try { last = localStorage.getItem(GH_LAST_KEY) || ""; } catch (e) { /* niente */ }
  let pending = false;
  try { pending = localStorage.getItem(GH_PENDING_KEY) === "1"; } catch (e) { /* niente */ }
  if (pending) return "Backup GitHub: in sospeso, riprovo appena possibile.";
  return last ? "Backup GitHub: salvato " + ghTime(last) + "."
    : "Backup GitHub: attivo, il prossimo salvataggio va anche su GitHub.";
}
function ghSetStatus(text) {
  ghStatus = text;
  render();
}
function ghMarkPending(pending) {
  try {
    if (pending) localStorage.setItem(GH_PENDING_KEY, "1");
    else localStorage.removeItem(GH_PENDING_KEY);
  } catch (e) { /* niente */ }
}
function scheduleGithubBackup() {
  if (!ghToken()) return;
  ghMarkPending(true);
  if (ghTimer) window.clearTimeout(ghTimer);
  ghTimer = window.setTimeout(() => { ghTimer = null; githubBackupNow(false); }, 5000);
}
function ghHeaders(withToken) {
  const headers = { "Accept": "application/vnd.github+json" };
  const token = ghToken();
  if (withToken && token) headers["Authorization"] = "Bearer " + token;
  return headers;
}
function ghApiUrl() {
  return "https://api.github.com/repos/" + GH_REPO + "/contents/" + GH_PATH;
}
function ghEncode(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  bytes.forEach((b) => { binary += String.fromCharCode(b); });
  return btoa(binary);
}
function ghDecode(base64) {
  const binary = atob(String(base64).replace(/\s/g, ""));
  const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}
async function ghCurrentSha() {
  const res = await fetch(ghApiUrl(), { headers: ghHeaders(true), cache: "no-store" });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("GitHub ha risposto " + res.status);
  const data = await res.json();
  return data && data.sha ? data.sha : null;
}
async function githubBackupNow(manual) {
  if (ghBusy) return;
  if (!ghToken()) {
    if (manual) ghSetStatus("Backup GitHub: prima incolla il token qui sotto e salvalo.");
    return;
  }
  if (!navigator.onLine) {
    ghMarkPending(true);
    ghSetStatus("Backup GitHub: in sospeso (offline), riprovo alla riconnessione.");
    return;
  }
  ghBusy = true;
  ghSetStatus("Backup GitHub: in corso…");
  try {
    const payload = JSON.stringify(Object.assign({}, state, { savedAt: new Date().toISOString() }), null, 2);
    const stamp = new Date().toLocaleString("it-IT", {
      day: "2-digit", month: "2-digit", year: "numeric",
      hour: "2-digit", minute: "2-digit",
    });
    let sha = await ghCurrentSha();
    for (let attempt = 0; attempt < 2; attempt++) {
      const body = {
        message: "Backup automatico diario di Irath — " + stamp,
        content: ghEncode(payload),
      };
      if (sha) body.sha = sha;
      const res = await fetch(ghApiUrl(), {
        method: "PUT",
        headers: Object.assign({ "Content-Type": "application/json" }, ghHeaders(true)),
        body: JSON.stringify(body),
      });
      if (res.ok) {
        ghMarkPending(false);
        try { localStorage.setItem(GH_LAST_KEY, new Date().toISOString()); } catch (e) { /* niente */ }
        ghBusy = false;
        ghSetStatus("Backup GitHub: salvato " + ghTime() + ".");
        return;
      }
      if ((res.status === 409 || res.status === 422) && attempt === 0) {
        sha = await ghCurrentSha();
        continue;
      }
      const detail = res.status === 401 || res.status === 403
        ? "token non valido o senza permesso Contents in scrittura su questo repository"
        : "GitHub ha risposto " + res.status;
      throw new Error(detail);
    }
  } catch (e) {
    ghMarkPending(true);
    ghBusy = false;
    const offline = !navigator.onLine || e instanceof TypeError;
    ghSetStatus(offline
      ? "Backup GitHub: in sospeso (offline), riprovo alla riconnessione."
      : "Backup GitHub: errore — " + (e && e.message ? e.message : "riprovo al prossimo salvataggio") + ".");
  }
}
/* Lettura backup GitHub (correzione 2026-12-29): sopra 1 MB l'API Contents
   restituisce content vuoto ed encoding "none" (il backup con storia e foto
   party è ~1,6 MB), e JSON.parse("") dava «Unexpected end of JSON input».
   Si legge quindi il file grezzo (Accept raw, valido fino a 100 MB), con
   ripieghi su download_url e sul contenuto base64 per i backup piccoli.
   Errori sempre in italiano chiaro; i dati locali non vengono toccati. */
function ghParseBackupText(text) {
  if (!text || !String(text).trim()) {
    throw new Error("il backup su GitHub è arrivato vuoto: i dati su questo " +
      "dispositivo non sono stati toccati, riprova tra qualche minuto");
  }
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (e) {
    throw new Error("il backup su GitHub è incompleto o danneggiato: i dati " +
      "su questo dispositivo non sono stati toccati. Salva prima una copia " +
      "con «Salva ora su GitHub» oppure riprova tra qualche minuto");
  }
  if (!parsed || typeof parsed !== "object" || !parsed.character ||
      !Array.isArray(parsed.entries)) {
    throw new Error("il file su GitHub non è un backup valido del diario: " +
      "i dati su questo dispositivo non sono stati toccati");
  }
  return parsed;
}
async function githubFetchBackup() {
  const token = ghToken();
  const rawHeaders = { "Accept": "application/vnd.github.raw+json" };
  if (token) rawHeaders["Authorization"] = "Bearer " + token;
  const rawRes = await fetch(ghApiUrl(), { headers: rawHeaders, cache: "no-store" });
  if (rawRes.status === 404) {
    throw new Error("su GitHub non c'è ancora nessun backup (dati/backup.json)");
  }
  if (rawRes.ok) {
    const text = await rawRes.text();
    if (text && text.trim()) return ghParseBackupText(text);
  }
  /* Ripiego: metadati Contents, poi download_url o contenuto base64. */
  const res = await fetch(ghApiUrl(), { headers: ghHeaders(true), cache: "no-store" });
  if (res.status === 404) {
    throw new Error("su GitHub non c'è ancora nessun backup (dati/backup.json)");
  }
  if (!res.ok) {
    throw new Error("GitHub ha risposto " + res.status +
      ": i dati su questo dispositivo non sono stati toccati, riprova tra qualche minuto");
  }
  const data = await res.json();
  if (data && data.content) return ghParseBackupText(ghDecode(data.content));
  if (data && data.download_url) {
    const dl = await fetch(data.download_url, { cache: "no-store" });
    if (dl.ok) return ghParseBackupText(await dl.text());
  }
  throw new Error("non sono riuscito a leggere il backup da GitHub: i dati " +
    "su questo dispositivo non sono stati toccati, riprova tra qualche minuto");
}
async function githubPrepareRestore() {
  if (ghBusy) return;
  ghBusy = true;
  ghSetStatus("Backup GitHub: leggo l'ultimo backup da GitHub…");
  try {
    ghPendingRestore = await githubFetchBackup();
    const name = ghPendingRestore.character && ghPendingRestore.character.title
      ? ghPendingRestore.character.title.full : "Irath";
    const level = ghPendingRestore.character ? ghPendingRestore.character.level : "?";
    const entries = Array.isArray(ghPendingRestore.entries) ? ghPendingRestore.entries.length : 0;
    ui.ghRestoreInfo = "Backup trovato su GitHub: " + name + ", livello " + level +
      ", " + entries + " voci di diario. Ripristinarlo sostituisce i dati di questo dispositivo.";
    ghBusy = false;
    ghSetStatus(ghStatusText().replace(/^Backup GitHub: leggo.*$/, "Backup GitHub: backup letto, conferma il ripristino qui sotto."));
  } catch (e) {
    ghPendingRestore = null;
    ui.ghRestoreInfo = "";
    ghBusy = false;
    const detail = e && e.message && !/unexpected|json|syntax|network|fetch/i.test(e.message)
      ? e.message
      : "lettura del backup non riuscita: i dati su questo dispositivo non " +
        "sono stati toccati, controlla la connessione e riprova";
    ghSetStatus("Backup GitHub: errore — " + detail + ".");
  }
}
/* Controllo sincronizzazione all'apertura: se il backup su GitHub è più
   recente dei dati su questo dispositivo (savedAt nel file, oppure contenuto
   diverso da quello già visto per i backup vecchi senza savedAt), avvisa e
   offre il ripristino con un tocco. Non sovrascrive mai da solo. */
const GH_SEEN_KEY = "diario-irath-gh-seen";
let ghSyncData = null;
let ghSyncInfo = "";
function ghContentHash(data) {
  const text = JSON.stringify({ character: data.character, entries: data.entries, state: data.state });
  let hash = 5381;
  for (let i = 0; i < text.length; i++) hash = ((hash << 5) + hash + text.charCodeAt(i)) >>> 0;
  return String(hash);
}
async function checkGithubSync() {
  if (!navigator.onLine || ghBusy) return;
  try {
    const backup = await githubFetchBackup();
    const localHash = ghContentHash(state);
    const backupHash = ghContentHash(backup);
    if (backupHash === localHash) return;
    let seen = "";
    try { seen = localStorage.getItem(GH_SEEN_KEY) || ""; } catch (e) { /* niente */ }
    if (seen === backupHash) return;
    let modified = "";
    try { modified = localStorage.getItem(MODIFIED_KEY) || ""; } catch (e) { /* niente */ }
    const savedAt = typeof backup.savedAt === "string" ? backup.savedAt : "";
    if (savedAt && modified && savedAt <= modified) return;
    ghSyncData = backup;
    ghSyncInfo = savedAt
      ? "Su GitHub c'è un backup più recente (" +
        new Date(savedAt).toLocaleString("it-IT", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) +
        ") rispetto ai dati su questo dispositivo."
      : "Il backup su GitHub è diverso dai dati su questo dispositivo (potrebbe essere più recente).";
    render();
  } catch (e) { /* offline o nessun backup: nessun avviso */ }
}
function ghSyncBannerHtml() {
  if (!ghSyncData) return "";
  return '<div role="status" class="panel notice sync-banner"><span>' + esc(ghSyncInfo) +
    ' Ripristinarlo sostituisce i dati di questo dispositivo; poi il backup automatico continua come prima.</span>' +
    '<span class="sync-actions">' +
    '<button type="button" class="btn btn-red" data-act="gh-sync-restore">Ripristina da GitHub</button>' +
    '<button type="button" class="btn" data-act="gh-sync-dismiss">Ignora</button></span></div>';
}
function githubApplyRestore() {
  if (!ghPendingRestore) return;
  state = normalizeState(ghPendingRestore);
  ghPendingRestore = null;
  ui.ghRestoreInfo = "";
  ui.sketchStrokes = null;
  ui.notice = "Backup ripristinato da GitHub: scheda e diario aggiornati.";
  persist();
  render();
}
window.addEventListener("online", () => {
  let pending = false;
  try { pending = localStorage.getItem(GH_PENDING_KEY) === "1"; } catch (e) { /* niente */ }
  if (pending && ghToken()) githubBackupNow(false);
});
function githubBackupPanel() {
  const hasToken = Boolean(ghToken());
  let h = '<details class="backup-box gh-box"><summary class="section-title" style="cursor:pointer">Backup GitHub ▾</summary>' +
    '<p role="status" class="gh-status">' + esc(ghStatusText()) + "</p>" +
    "<p>Con il token salvato su questo dispositivo, ogni modifica si salva da sola anche nel " +
    "repository pubblico <strong>" + GH_REPO + "</strong>, nel file <code>" + GH_PATH + "</code> " +
    "(sono solo dati di gioco, visibili a tutti). Da lì puoi ripristinare l'ultima copia su un " +
    "altro dispositivo, anche senza token. Il token resta solo in questo browser: non è mai " +
    "nel codice né nel repository.</p>" +
    "<p><strong>Sincronizzazione:</strong> all'apertura la web app controlla il backup su GitHub e, " +
    "se è più recente dei dati su questo dispositivo, ti avvisa e ti offre il ripristino con un tocco; " +
    "dopo il ripristino il backup automatico continua come prima.</p>";
  if (!hasToken) {
    h += "<p><strong>Per creare il token:</strong> su GitHub vai in Settings → Developer settings → " +
      "Fine-grained tokens → Generate new token; scegli <em>Only select repositories</em> → " +
      GH_REPO + "; in <em>Repository permissions</em> imposta <em>Contents: Read and write</em>; " +
      "genera e incolla qui il token.</p>" +
      '<div class="gh-token-row"><label class="field-label" for="gh-token">Token GitHub (fine-grained)</label>' +
      '<input class="field" id="gh-token" type="password" autocomplete="off" ' +
      'aria-label="Token GitHub fine-grained" placeholder="github_pat_…" value="' +
      esc(ui.ghTokenDraft) + '" data-draft="ghTokenDraft"></div>';
  }
  h += '<div class="backup-actions">';
  if (!hasToken) {
    h += '<button type="button" class="btn btn-red" data-act="gh-save-token">Salva token su questo dispositivo</button>';
  } else {
    h += '<button type="button" class="btn btn-red" data-act="gh-save-now">Salva ora su GitHub</button>' +
      '<button type="button" class="btn" data-act="gh-remove-token">Rimuovi token</button>';
  }
  h += '<button type="button" class="btn" data-act="gh-restore">Ripristina da GitHub</button></div>';
  if (ui.ghRestoreInfo) {
    h += '<div class="confirm-inline gh-confirm"><span class="q">' + esc(ui.ghRestoreInfo) + "</span>" +
      '<button type="button" class="btn btn-red" data-act="gh-restore-confirm">Sì, ripristina</button>' +
      '<button type="button" class="btn" data-act="gh-restore-cancel">Annulla</button></div>';
  }
  return h + "</details>";
}
function ornament() {
  return '<div class="ornament" aria-hidden="true"><span class="line"></span><span class="diamond-mark">◆</span><span class="line"></span></div>';
}
function chapterHeading(title, intro, oneLine) {
  return '<div class="chapter-head"><h1>' + esc(title) + "</h1>" +
    (intro ? '<p class="' + (oneLine ? "intro-oneline" : "") + '">' + esc(intro) + "</p>" : "") + ornament() + "</div>";
}

/* ---------- Scheda: livello/PE e novità di livello ---------- */
function xpPanel() {
  const c = C();
  const level = c.level, xp = c.experiencePoints;
  const current = xpForLevel(level);
  const next = level >= 20 ? null : xpForLevel(level + 1);
  const ready = next !== null && xp >= next;
  const progress = next === null ? 100 : Math.min(100, Math.max(0, (xp - current) / (next - current) * 100));
  const missing = next === null ? 0 : Math.max(0, next - xp);
  let preview = "";
  if (level < 20) {
    const changes = levelChanges(level, level + 1);
    const parts = [];
    const headline = changes.features.find((f) =>
      !f.text.startsWith("Slot di") && !f.text.startsWith("Incantesimi di giuramento"));
    if (headline) parts.push(headline.text.split(":")[0]);
    if (changes.proficiency.to !== changes.proficiency.from) parts.push("competenza " + signed(changes.proficiency.to));
    if (changes.newSpellLevels.length) parts.push("incantesimi di " + changes.newSpellLevels.join("° e ") + "° livello");
    if (changes.prepared.to !== changes.prepared.from) parts.push(changes.prepared.to + " preparati");
    parts.push("Imposizione delle Mani " + changes.layOnHands.to);
    if (changes.channel.to !== changes.channel.from) parts.push("Incanalare Divinità " + changes.channel.to + " usi");
    preview = parts.join(" · ");
  }
  const dismissed = c.levelNews && c.levelNews.dismissed && c.levelNews.toLevel === level ? c.levelNews : null;
  let h = '<section class="panel xp-panel" aria-label="Livello e punti esperienza"><div class="xp-flex">' +
    '<div class="xp-level"><div class="lvl"><p class="label">Livello</p>' +
    inlineNumber("Livello del personaggio", level, 1, 20, "level") + "</div>" +
    '<div><p class="label">Punti esperienza</p><p style="margin:0;display:flex;flex-wrap:wrap;align-items:baseline;column-gap:6px">' +
    (ui.xpEditing
      ? '<input class="xp-input" aria-label="Punti esperienza attuali" type="number" inputmode="numeric" min="0" max="9999999" value="' + xp + '" data-commit="xp" data-autofocus>'
      : '<button type="button" class="xp-value" aria-label="Punti esperienza attuali: ' + fmt(xp) +
        '. Tocca per modificarli" title="Tocca per modificare i punti esperienza" data-act="xp-edit">' + fmt(xp) + "</button>") +
    '<span class="small muted nowrap">' + (next === null ? "PE · livello massimo"
      : "PE / " + fmt(next) + " per il livello " + (level + 1)) + "</span></p></div></div>" +
    '<div class="xp-progress"><div class="progress" role="progressbar" aria-label="' +
    esc(next === null ? "Punti esperienza: livello massimo raggiunto"
      : "Avanzamento verso il livello " + (level + 1) + ": " + fmt(xp) + " PE su " + fmt(next)) +
    '" aria-valuemin="' + current + '" aria-valuemax="' + (next === null ? xp : next) +
    '" aria-valuenow="' + Math.min(xp, next === null ? xp : next) + '"><div style="width:' + progress + '%"></div></div>' +
    '<p class="xp-note" role="status">' + (next === null ? "Hai raggiunto il livello 20, il massimo."
      : ready ? "Pronto per il livello " + (level + 1) + "!"
      : "Mancano " + fmt(missing) + " PE al livello " + (level + 1) + " · soglia del livello " + level + ": " + fmt(current) + " PE") +
    "</p></div>" +
    '<form class="xp-gain" data-form="xp-gain"><div><label class="label" for="xp-gain">+ PE di sessione</label>' +
    '<input id="xp-gain" aria-label="Punti esperienza da aggiungere" type="number" inputmode="numeric" ' +
    'placeholder="Es. 450" value="' + esc(ui.xpGain) + '" data-draft="xpGain"></div>' +
    '<button type="submit" class="btn btn-outline-red">Aggiungi PE</button></form></div>';
  if (ready) {
    h += '<div class="xp-ready" role="status"><p>' + icon("trend", 18) + " Pronto per il livello " + (level + 1) +
      ": hai " + fmt(xp) + " PE, la soglia è " + fmt(next) + ".</p>" +
      '<button type="button" class="btn btn-red btn-big" data-act="level-up">Sali di livello</button></div>';
  }
  if (level < 20 || dismissed) {
    h += '<div class="xp-next">';
    if (level < 20) {
      h += '<p><span class="cond bold" style="letter-spacing:.04em;color:var(--red-dark);text-transform:uppercase">' +
        "Al prossimo livello (" + (level + 1) + "):</span> " + esc(preview) + "</p>";
    }
    if (dismissed) {
      h += '<button type="button" class="btn btn-outline-red" data-act="level-news-reopen">Novità del livello ' +
        dismissed.toLevel + "</button>";
    }
    h += "</div>";
  }
  return h + "</section>";
}
function levelNewsPanel() {
  const c = C();
  const news = c.levelNews;
  if (!news || news.dismissed || news.toLevel !== c.level) return "";
  const changes = levelChanges(news.fromLevel, news.toLevel);
  const gained = news.toLevel - news.fromLevel;
  const conMod = abilityMod(c.abilities.con);
  const averageGain = Math.max(gained, (6 + conMod) * gained);
  const chosenGain = ui.levelNewsRolled === null ? averageGain : ui.levelNewsRolled;
  const featureLines = changes.features.filter((f) =>
    !f.text.startsWith("Slot di") && !f.text.startsWith("Incantesimi di giuramento"));
  const slotLines = changes.slots.filter((s) => s.to !== s.from);
  const diff = (label, from, to) =>
    '<div class="diff-box"><p class="label">' + esc(label) + '</p><p class="vals" style="margin:0">' +
    '<span style="color:#9a9a9a">' + esc(from) + '</span><span aria-hidden="true" style="margin:0 4px;color:var(--red)">→</span>' +
    "<strong>" + esc(to) + "</strong></p></div>";
  let h = '<section class="panel level-news" aria-label="Novità del livello ' + news.toLevel + '">' +
    '<div style="display:flex;align-items:flex-start;gap:12px"><div style="flex:1;min-width:0">' +
    "<h2>" + icon("trend", 20) + " Novità del livello " + news.toLevel + "</h2>" +
    '<p class="small" style="margin:2px 0 0;color:#555">' + esc(c.name) + " passa dal livello " + news.fromLevel +
    " al livello " + news.toLevel + ": ecco cosa cambia. La sezione resta qui finché non la chiudi.</p></div>" +
    '<button type="button" class="icon-btn" style="border:1px solid #ccc;width:36px;height:36px" aria-label="Chiudi le novità del livello ' +
    news.toLevel + '" data-act="level-news-close">' + icon("x", 17) + "</button></div>";
  if (featureLines.length) {
    h += '<div style="margin-top:12px"><h3 class="label" style="font-size:11.5px">Nuovi privilegi</h3>' +
      '<ul style="list-style:none;margin:6px 0 0;padding:0;display:flex;flex-direction:column;gap:6px">' +
      featureLines.map((f) => '<li style="display:flex;gap:8px;font-size:14.5px;line-height:1.4">' +
        '<span aria-hidden="true" style="color:var(--red)">◆</span><span>' +
        (gained > 1 ? '<span class="cond bold" style="margin-right:6px;font-size:11px;letter-spacing:.04em;color:var(--red-dark);text-transform:uppercase">Liv. ' + f.level + "</span>" : "") +
        esc(f.text) + "</span></li>").join("") + "</ul></div>";
  }
  h += '<div class="diff-grid">';
  if (changes.proficiency.to !== changes.proficiency.from)
    h += diff("Bonus di competenza", signed(changes.proficiency.from), signed(changes.proficiency.to));
  h += diff("Incantesimi preparabili", String(changes.prepared.from), String(changes.prepared.to));
  slotLines.forEach((s) => { h += diff("Slot di " + s.spellLevel + "° livello", String(s.from), String(s.to)); });
  if (changes.channel.to !== changes.channel.from)
    h += diff("Incanalare Divinità", changes.channel.from + " usi", changes.channel.to + " usi");
  h += diff("Imposizione delle Mani", changes.layOnHands.from + " punti", changes.layOnHands.to + " punti");
  h += diff("Dadi Vita", news.fromLevel + "d10", news.toLevel + "d10");
  h += "</div>";
  if (changes.newSpellLevels.length || changes.newAlwaysPrepared.length) {
    h += '<div style="margin-top:12px;font-size:14.5px">';
    changes.newSpellLevels.forEach((sl) => {
      h += '<p style="margin:4px 0"><strong class="darkred">Nuovo livello di incantesimi:</strong> ora puoi preparare e lanciare incantesimi di ' + sl + "° livello.</p>";
    });
    if (changes.newAlwaysPrepared.length) {
      h += '<p style="margin:4px 0"><strong class="darkred">Sempre preparati da ora:</strong> ' +
        changes.newAlwaysPrepared.map((s) => esc(s.name) + " (" + s.level + "°, " + esc(s.source) + ")").join(" · ") + ".</p>";
    }
    h += "</div>";
  }
  if (changes.choices.length) {
    h += '<div class="choices-box"><h3 class="label" style="font-size:11.5px;color:var(--red-dark)">Scelte da fare</h3>' +
      '<ul style="margin:4px 0 0;padding-left:20px;font-size:14.5px;line-height:1.45">' +
      changes.choices.map((choice) => "<li>" + esc(choice) + "</li>").join("") + "</ul></div>";
  }
  h += '<div style="margin-top:12px;display:flex;flex-wrap:wrap;align-items:center;column-gap:16px;row-gap:8px;border-top:1px solid #f0d9d5;padding-top:12px">' +
    '<div style="flex:1;min-width:224px"><h3 class="label" style="font-size:11.5px">Punti Ferita del nuovo livello</h3>' +
    '<p style="margin:2px 0 0;font-size:14.5px;line-height:1.45">' +
    (news.hpApplied
      ? "Aumento già applicato ai Punti Ferita massimi (ora " + R().hpMax + ")."
      : "Media consigliata: <strong>+" + averageGain + " PF</strong> (6 " + signed(conMod) + " di Costituzione" +
        (gained > 1 ? ", per " + gained + " livelli" : "") + "), oppure tira " +
        (gained > 1 ? gained + "d10" : "1d10") + " " + signed(conMod * gained) + "." +
        (ui.levelNewsRolled !== null
          ? " Tiro: " + ui.levelNewsDice.join(" + ") + " " + signed(conMod * gained) + " = <strong>+" + ui.levelNewsRolled + " PF</strong>."
          : "")) +
    "</p></div>";
  if (!news.hpApplied) {
    h += '<div style="display:flex;flex-wrap:wrap;gap:8px">' +
      '<button type="button" class="btn btn-outline-red btn-big" data-act="level-news-roll">' + icon("dices", 15) + " Tira i PF</button>" +
      '<button type="button" class="btn btn-red btn-big" data-act="level-news-apply-hp" data-arg="' + chosenGain + '">Applica +' + chosenGain + " PF</button></div>";
  }
  h += "</div>";
  h += '<div class="tab-links">' +
    '<button type="button" class="btn" data-act="tab" data-arg="caratteristiche">Caratteristiche e tratti</button>' +
    '<button type="button" class="btn" data-act="tab" data-arg="incantesimi">Incantesimi</button>' +
    '<button type="button" class="btn btn-outline-red" data-act="level-news-close">Ho capito, chiudi</button></div>';
  return h + "</section>";
}

/* ---------- Scheda: prima riga e tre colonne ---------- */
function hitPointsPanel() {
  const c = C(), r = R();
  const deathCol = (kind, label, cls) => {
    const count = c.deathSaves[kind];
    let pipsHtml = "";
    for (let i = 0; i < 3; i++) {
      const filled = i < count;
      pipsHtml += diamond(filled,
        label + " contro morte: " + count + " su 3, imposta a " + (filled && i === count - 1 ? i : i + 1),
        "death-save", kind + ":" + i, 16, false);
    }
    return '<div class="death-col" title="Tiri contro morte: ' + label.toLowerCase() + " " + count + ' su 3">' +
      '<span class="lab ' + cls + '">' + label + " <span>" + count + "/3</span></span>" +
      '<span class="pips">' + pipsHtml + "</span></div>";
  };
  return '<section class="panel hp-panel" aria-label="Punti Ferita"><div class="hp-main">' +
    '<div class="hp-controls">' +
    '<div class="row"><input aria-label="Quantità di guarigione" type="number" inputmode="numeric" min="0" value="' +
    esc(ui.healText) + '" data-draft="healText" data-enter="heal">' +
    '<button type="button" class="heal" data-act="heal">Guarigione</button></div>' +
    '<div class="row"><input aria-label="Quantità di danni" type="number" inputmode="numeric" min="0" value="' +
    esc(ui.damageText) + '" data-draft="damageText" data-enter="damage">' +
    '<button type="button" class="dmg" data-act="damage">Danni</button></div></div>' +
    '<div class="hp-numbers"><div class="hp-grid">' +
    '<div><p class="label"><span class="att-full">Attuali</span><span class="att-short">Att.</span></p>' + inlineNumber("Punti Ferita attuali", r.hpCurrent, 0, 999, "hp-current") + "</div>" +
    '<span class="slash" aria-hidden="true">/</span>' +
    '<div><p class="label">Max</p>' + inlineNumber("Punti Ferita massimi", r.hpMax, 1, 999, "hp-max") + "</div>" +
    '<div class="temp"><p class="label">Temp.</p>' + inlineNumber("Punti Ferita temporanei", r.hpTemp, 0, 999, "hp-temp") + "</div></div>" +
    '<p class="hp-caption">Punti Ferita <span class="dice">Dadi Vita ' +
    inlineText("Dadi Vita", c.hitDice, 60, "hit-dice") + "</span></p></div></div>" +
    '<div class="death-grid" aria-label="Tiri contro morte">' +
    deathCol("successes", "Successi", "green") + deathCol("failures", "Fallimenti", "red") +
    "</div></section>";
}
function abilitiesRow() {
  const c = C();
  let h = '<section class="abilities" aria-label="Caratteristiche e Punti Ferita">';
  ABILITIES.forEach((a) => {
    const score = c.abilities[a.key];
    const mod = abilityMod(score);
    h += '<div class="ability"><p class="label">' + a.name + "</p>" +
      '<button type="button" class="mod" aria-label="Tira una prova di ' + a.name + ": 1d20 " + signed(mod) +
      '" title="Prova di ' + a.name + ": tira 1d20 " + signed(mod) + '" data-act="roll" data-arg="' +
      esc("Prova di " + a.name) + '" data-bonus="' + mod + '">' + signed(mod) + "</button>" +
      '<span class="score">' + inlineNumber("Punteggio di " + a.name, score, 1, 40, "ability:" + a.key) + "</span></div>";
  });
  h += '<div class="ability flat"><p class="label">Competenza' + sectionHelp("Caratteristiche", [["Caratteristiche","Forza, Destrezza, Costituzione, Intelligenza, Saggezza, Carisma: il modificatore si aggiunge a prove, attacchi e tiri salvezza collegati."],["Competenza","bonus +3 al livello 5, aggiunto dove sei competente."],["Velocità","metri che puoi percorrere in un turno."]]) + '</p>' +
    '<span class="big"><span aria-hidden="true" style="font-size:22px">+</span>' +
    inlineNumber("Bonus di competenza", c.proficiencyBonus, 0, 20, "proficiency") + "</span>" +
    '<p class="label" style="font-size:10px">Bonus</p></div>';
  h += '<div class="ability flat"><p class="label" style="font-size:10px">Camminare</p>' +
    '<span class="speed">' + inlineText("Velocità", c.speed, 60, "speed") + "</span>" +
    '<p class="label" style="font-size:10px">Velocità</p></div>';
  h += '<div class="ability flat">' +
    '<button type="button" class="star' + (c.inspiration ? " on" : "") + '" aria-pressed="' + c.inspiration +
    '" aria-label="' + (c.inspiration ? "Ispirazione eroica presente: tocca per spenderla" : "Ispirazione eroica assente: tocca per segnarla") +
    '" data-act="inspiration">' + icon("star", 26) + "</button>" +
    '<p class="label" style="font-size:9.5px;line-height:1.3">Ispirazione<br>eroica</p></div>';
  h += hitPointsPanel();
  return h + "</section>";
}
function auraBonus() { return C().level >= 6 ? Math.max(1, abilityMod(C().abilities.cha)) : 0; }
/* Valori calcolati e correzioni a mano con la matita (skillOverrides /
   saveOverrides): la correzione vince sul calcolato in scheda e tiri
   rapidi, finché Andrea non la ripristina. Il bonus extra dei tiri
   salvezza (saveExtraBonus, es. anello +2) è separato e trasparente:
   non è incluso finché Andrea non lo scrive o lo attiva. */
function abilityExtra(key) { return (C().abilityExtraBonus || {})[key] || 0; }
function saveBreakdown(key) {
  const c = C();
  const base = abilityMod(c.abilities[key]);
  const proficiency = c.saveProficiencies.includes(key) ? c.proficiencyBonus : 0;
  const aura = auraBonus();
  const extra = (c.saveExtraBonus || {})[key] || 0;
  const sharedExtra = abilityExtra(key);
  return { base, proficiency, aura, extra, sharedExtra,
    total: base + proficiency + aura + extra + sharedExtra };
}
function computedSaveBonus(key) { return saveBreakdown(key).total; }
function skillRollMode(name) {
  const mode = (C().skillRollModes || {})[name];
  return mode === "vantaggio" || mode === "svantaggio" ? mode : null;
}
function setSaveExtra(key, value) {
  const next = Object.assign({}, C().saveExtraBonus || {});
  if (!value) delete next[key]; else next[key] = value;
  savePatch({ saveExtraBonus: next });
}
/* Extra di caratteristica condiviso: stesso valore per tiro salvezza e
   abilita, modificabile da entrambe le matite. */
function setAbilityExtra(key, value) {
  const next = Object.assign({}, C().abilityExtraBonus || {});
  if (!value) delete next[key]; else next[key] = value;
  const patch = { abilityExtraBonus: next };
  patch.passivePerception = passivePerceptionFor(Object.assign({}, C(), patch));
  savePatch(patch);
}
function abilityExtraEditor() {
  return '<div class="save-breakdown" aria-label="Extra di caratteristica condiviso">' +
    '<p class="side-note" style="text-align:center;font-weight:700">Extra di caratteristica (tiro salvezza + abilità)</p>' +
    ABILITIES.map((a) =>
      '<div class="save-break-row"><span class="sb-name">' + a.short + "</span>" +
      '<span class="sb-parts">extra condiviso</span>' +
      inlineNumber("Extra di " + a.name + " condiviso tra tiro salvezza e abilità di " + a.name + " (0 = nessuno)",
        abilityExtra(a.key), -20, 40, "ability-extra:" + a.key, "override-input sb-extra") +
      "</div>").join("") +
    '<p class="side-note" style="margin-top:6px;text-align:center">Es. +1 a Carisma vale per il tiro ' +
    'salvezza Carisma e per Inganno, Intimidire, Intrattenere e Persuasione. ' +
    "L'extra dell'anello resta solo sui tiri salvezza.</p></div>";
}
function saveBonus(key) {
  const override = (C().saveOverrides || {})[key];
  return typeof override === "number" ? override : computedSaveBonus(key);
}
/* Sincronizzazione pallino caratteristica -> abilita collegate (tutte le
   caratteristiche): pallino nero nei tiri salvezza => abilita di quella
   caratteristica competenti (es. Carisma => Inganno, Intimidire,
   Intrattenere, Persuasione); spegnendolo si rimuove. Le abilita segnate
   singolarmente restano, e una singola abilita si spegne come eccezione
   (skillProficiencyExceptions) senza rompere la sincronizzazione. */
function skillProficientFor(c, skill) {
  if ((c.skillProficiencyExceptions || []).includes(skill.name)) return false;
  return c.skillProficiencies.includes(skill.name) ||
    c.saveProficiencies.includes(skill.ability);
}
function skillProficient(skill) { return skillProficientFor(C(), skill); }
function skillProficiencyFromAbility(skill) {
  const c = C();
  return c.saveProficiencies.includes(skill.ability) &&
    !(c.skillProficiencyExceptions || []).includes(skill.name);
}
function toggleSaveProficiencyPatch(key) {
  const c = C();
  const abilitySkillNames = SKILLS.filter((s) => s.ability === key).map((s) => s.name);
  return {
    saveProficiencies: c.saveProficiencies.includes(key)
      ? c.saveProficiencies.filter((k) => k !== key)
      : c.saveProficiencies.concat([key]),
    skillProficiencies: c.skillProficiencies.filter((n) => !abilitySkillNames.includes(n)),
  };
}
/* Bidirezionale: accendere un'abilita con la caratteristica spenta accende
   anche il pallino della caratteristica (tiro salvezza + abilita sorelle);
   spegnere una singola abilita la segna come eccezione e lascia acceso il
   pallino della caratteristica. */
function toggleSkillProficiencyPatch(skill) {
  const c = C();
  const exceptions = (c.skillProficiencyExceptions || []).filter((n) => n !== skill.name);
  const saveOn = c.saveProficiencies.includes(skill.ability);
  if (skillProficient(skill)) {
    if (saveOn) exceptions.push(skill.name);
    return { saveProficiencies: c.saveProficiencies.slice(),
      skillProficiencies: c.skillProficiencies.filter((n) => n !== skill.name),
      skillProficiencyExceptions: exceptions };
  }
  if (saveOn) {
    return { saveProficiencies: c.saveProficiencies.slice(),
      skillProficiencies: c.skillProficiencies.filter((n) => n !== skill.name),
      skillProficiencyExceptions: exceptions };
  }
  const abilitySkillNames = SKILLS.filter((s) => s.ability === skill.ability).map((s) => s.name);
  return { saveProficiencies: c.saveProficiencies.concat([skill.ability]),
    skillProficiencies: c.skillProficiencies.filter((n) => !abilitySkillNames.includes(n)),
    skillProficiencyExceptions: exceptions };
}
function computedSkillBonusFor(c, skill) {
  return abilityMod(c.abilities[skill.ability]) +
    (skillProficientFor(c, skill) ? c.proficiencyBonus : 0) +
    ((c.abilityExtraBonus || {})[skill.ability] || 0);
}
function computedSkillBonus(skill) { return computedSkillBonusFor(C(), skill); }
function passivePerceptionFor(c) {
  const override = (c.skillOverrides || {})["Percezione"];
  return 10 + (typeof override === "number" ? override
    : computedSkillBonusFor(c, { name: "Percezione", ability: "wis" }));
}
/* Esempi numerici delle formule da manuale, con i valori correnti. */
function chaSaveExample() {
  const b = saveBreakdown("cha");
  return "d20 " + signed(b.base) +
    (b.proficiency ? " + competenza " + signed(b.proficiency) : "") +
    (b.aura ? " + aura " + signed(b.aura) : "") +
    (b.extra ? " + extra " + signed(b.extra) : "") +
    (b.sharedExtra ? " + extra caratteristica " + signed(b.sharedExtra) : "") +
    " = d20 " + signed(b.total);
}
function ingannoExample() {
  const skill = SKILLS.find((x) => x.name === "Inganno") || { name: "Inganno", ability: "cha" };
  return "d20 " + signed(abilityMod(C().abilities.cha)) +
    (skillProficient(skill) ? " + competenza " + signed(C().proficiencyBonus) : "") +
    (abilityExtra("cha") ? " + extra caratteristica " + signed(abilityExtra("cha")) : "") +
    " = d20 " + signed(computedSkillBonus(skill));
}
function skillBonus(skill) {
  const override = (C().skillOverrides || {})[skill.name];
  return typeof override === "number" ? override : computedSkillBonus(skill);
}
function passive(skillName, key) {
  return 10 + skillBonus({ name: skillName, ability: key });
}
function setSkillOverride(skill, value) {
  const next = Object.assign({}, C().skillOverrides || {});
  if (value === computedSkillBonus(skill)) delete next[skill.name];
  else next[skill.name] = value;
  savePatch({ skillOverrides: next });
}
function setSaveOverride(key, value) {
  const next = Object.assign({}, C().saveOverrides || {});
  if (value === computedSaveBonus(key)) delete next[key];
  else next[key] = value;
  savePatch({ saveOverrides: next });
}
function leftColumn() {
  const c = C();
  let h = '<div class="col-left">';
  const saveOverrideCount = Object.keys(c.saveOverrides || {}).length;
  h += '<section class="panel side-panel" aria-label="Tiri salvezza"><div class="saves-grid">';
  ABILITIES.forEach((a) => {
    const prof = c.saveProficiencies.includes(a.key);
    const bonus = saveBonus(a.key);
    const computed = computedSaveBonus(a.key);
    const overridden = typeof (c.saveOverrides || {})[a.key] === "number";
    h += '<div class="save-pill">' +
      profDot(prof, "Competenza in " + a.name + " (tiro salvezza e abilità collegate): " + (prof ? "sì" : "no"), "save-prof", a.key) +
      '<span class="short">' + a.short + "</span>";
    if (ui.editingSaves) {
      h += '<span class="override-edit">' +
        inlineNumber("Valore del tiro salvezza di " + a.name + " (calcolato " + signed(computed) + ")",
          bonus, -20, 40, "save-override:" + a.key, "override-input") +
        (overridden
          ? '<button type="button" class="override-reset" aria-label="Ripristina il valore calcolato del tiro salvezza di ' +
            a.name + ": " + signed(computed) + '" title="Ripristina il valore calcolato: ' + signed(computed) +
            '" data-act="save-override-reset" data-arg="' + a.key + '">' + icon("rotate", 13) + "</button>"
          : "") + "</span>";
    } else {
      h += '<button type="button" class="bonus-btn' + (overridden ? " overridden" : "") +
        '" aria-label="Tira il tiro salvezza di ' + a.name + ": 1d20 " + signed(bonus) +
        (overridden ? " (valore modificato a mano, calcolato " + signed(computed) + ")" : "") +
        '" title="Tiro salvezza di ' + a.name + ": tira 1d20 " + signed(bonus) +
        (overridden ? " · valore modificato a mano (calcolato " + signed(computed) + ")" : "") +
        '" data-act="roll" data-arg="' + esc("Tiro salvezza di " + a.name) +
        '" data-bonus="' + bonus + '">' + signed(bonus) +
        (overridden ? '<span class="override-dot" aria-hidden="true">●</span>' : "") + "</button>";
    }
    h += "</div>";
  });
  h += "</div>";
  const saveExtraCount = Object.keys(c.saveExtraBonus || {}).length;
  if (ui.editingSaves) {
    h += '<div class="save-breakdown" aria-label="Scomposizione dei tiri salvezza">' +
      ABILITIES.map((a) => {
        const b = saveBreakdown(a.key);
        return '<div class="save-break-row"><span class="sb-name">' + a.short + "</span>" +
          '<span class="sb-parts">base ' + signed(b.base) +
          (b.proficiency ? " · competenza " + signed(b.proficiency) : "") +
          (b.aura ? " · aura " + signed(b.aura) : "") +
          (b.sharedExtra ? " · extra caratteristica " + signed(b.sharedExtra) : "") +
          ' · extra TS</span>' +
          inlineNumber("Bonus extra del solo tiro salvezza di " + a.name + " (es. anello +2; 0 = non applicato)",
            b.extra, -20, 20, "save-extra:" + a.key, "override-input sb-extra") +
          '<span class="sb-total">= ' + signed(b.total) + "</span></div>";
      }).join("") +
      '<div class="save-extra-btns">' +
      '<button type="button" class="btn" data-act="ring-apply-all">Anello: +2 a tutti i tiri salvezza</button>' +
      (saveExtraCount > 0
        ? '<button type="button" class="save-extra-clear" aria-label="Azzera il bonus extra dell\'anello" ' +
          'title="Azzera il bonus extra dell\'anello" data-act="save-extra-clear">' + icon("x", 15) + "</button>" : "") +
      '</div><p class="side-note" style="margin-top:6px">Extra TS = altri bonus/malus del solo tiro ' +
      'salvezza (es. anello +2). Il valore in pillola, se corretto a mano, vince sul calcolato.</p>' +
      abilityExtraEditor() + "</div>";
  }
  /* Spiegazione/formula nascosta di default: si vede solo con la matita. */
  if (ui.editingSaves) h += '<p class="side-note formula-note">Formula da manuale: tiro salvezza = d20 + modificatore di ' +
    'caratteristica + bonus di competenza (se competente) + altri bonus/malus.' +
    '<span>Es. Carisma: ' + chaSaveExample() +
    (saveOverrideCount > 0
      ? " · " + saveOverrideCount + (saveOverrideCount === 1 ? " valore corretto" : " valori corretti") + " a mano (●)"
      : "") + "</span>" +
    '<span>Pallino nero su una caratteristica ⇄ sue abilità competenti (accendere un\'abilità ' +
    'accende la caratteristica); una singola abilità si può spegnere come eccezione.</span></p>';
  if (ui.editingSaves && saveOverrideCount > 0) {
    h += '<div class="override-reset-all"><button type="button" class="btn" data-act="save-overrides-reset-all">' +
      icon("rotate", 12) + " Ripristina tutti i valori calcolati</button></div>";
  }
  h += '<h2 class="panel-title">Tiri salvezza ' +
    '<button type="button" class="pencil-btn' + (ui.editingSaves ? " on" : "") +
    '" aria-expanded="' + ui.editingSaves + '" aria-label="' +
    (ui.editingSaves ? "Chiudi la modifica dei valori dei tiri salvezza" : "Modifica i valori dei tiri salvezza con la matita e mostra la spiegazione") +
    '" title="' + (ui.editingSaves ? "Fatto" : "Modifica i valori a mano") +
    '" data-act="saves-edit">' + icon("pencil", 13) + "</button>" + sectionHelp("Tiri salvezza", [["Tiro salvezza","1d20 + modificatore della caratteristica; se sei competente aggiungi +3. Serve a resistere a incantesimi, trappole ed effetti."],["Pallino","indica la competenza in quel tiro salvezza e nelle abilità collegate."]]) + "</h2></section>";
  const senseRow = (label, inner) =>
    '<div class="sense-row"><span class="num">' + inner + '</span><span class="name">' + label + "</span></div>";
  h += '<section class="panel side-panel" aria-label="Sensi">' +
    senseRow("Percezione passiva", inlineNumber("Percezione passiva (10 + bonus di Percezione; correggerla corregge Percezione a mano)", passive("Percezione", "wis"), -10, 50, "passive-perception")) +
    senseRow("Indagine passiva", String(passive("Indagare", "int"))) +
    senseRow("Intuizione passiva", String(passive("Intuizione", "wis"))) +
    (c.traits.some((t) => /scurovisione/i.test(t.name))
      ? '<p style="margin-top:8px;text-align:center;font-size:14px;font-weight:700">Scurovisione <span style="background:#b42318;color:#fff;border-radius:999px;padding:2px 8px;font-size:12px">18 m</span></p>'
      : '<p class="side-note" style="font-size:12.5px;color:#444">Nessun senso speciale segnato.</p>') +
    '<h2 class="panel-title">Sensi <button type="button" aria-label="Spiegazione dei sensi passivi e della scurovisione" aria-expanded="' + !!ui.sensesHelp + '" data-act="senses-help" style="width:24px;height:24px;border-radius:999px;border:1px solid #ccc;color:#b42318;font-weight:700">?</button></h2>' +
    (ui.sensesHelp ? '<div style="font-size:12.5px;line-height:1.45;color:#444;text-align:left"><p><strong>Percezione passiva:</strong> 10 + bonus di Percezione. Nota cose nascoste senza tirare.</p><p><strong>Indagine passiva:</strong> 10 + bonus di Indagare. Coglie indizi e dettagli.</p><p><strong>Intuizione passiva:</strong> 10 + bonus di Intuizione. Legge intenzioni e inganni.</p><p><strong>Scurovisione 18 m:</strong> al buio vedi in bianco e nero entro 18 m; non attraversa l\'oscurità magica.</p></div>' : "") +
    '</section>';
  const trainingGroup = (title, items) =>
    '<div class="training"><h3 class="label" style="font-size:11px">' + title + "</h3><ul>" +
    items.map((item) => {
      const trained = c.trainingProficiencies.includes(item);
      return '<li class="' + (trained ? "" : "off") + '">' +
        profDot(trained, "Addestramento: " + item + ", " + (trained ? "sì" : "no"), "training", item) +
        "<span>" + esc(item) + "</span></li>";
    }).join("") + "</ul></div>";
  h += '<section class="panel side-panel training-panel" aria-label="Competenze e formazione">' +
    '<div class="box-scroll training-scroll" tabindex="0" role="region" aria-label="Competenze e formazione, contenuto scorrevole" data-scroll-key="training">' +
    trainingGroup("Armature", ["Armature leggere", "Armature medie", "Armature pesanti", "Scudi"]) +
    trainingGroup("Armi", ["Armi semplici", "Armi da guerra"]) +
    trainingGroup("Strumenti", ["Strumenti"]) +
    languagesBox(c) + "</div>" +
    '<h2 class="panel-title">Competenze e formazione</h2></section>';
  return h + "</div>";
}

function sectionHelp(title, items) {
  const open = ui.sectionHelp === title;
  return '<button type="button" aria-label="Spiegazione della sezione ' + esc(title) + '" aria-expanded="' + open + '" data-act="section-help" data-arg="' + esc(title) + '" style="margin-left:4px;width:24px;height:24px;border-radius:999px;border:1px solid #ccc;color:#b42318;font-weight:700;vertical-align:middle">?</button>' +
    (open ? '<span style="display:block;margin-top:6px;flex-basis:100%;font-size:13.5px;font-weight:400;text-transform:none;letter-spacing:normal;line-height:1.55;color:#444;text-align:left">' +
      items.map((i) => '<span style="display:block"><strong>' + esc(i[0]) + ':</strong> ' + esc(i[1]) + '</span>').join("") + '</span>' : "");
}
function languagesBox(c) {
  const list = String(c.languages || "").split(/[,;\n]/).map((l) => l.trim()).filter(Boolean);
  let h = '<div class="lang-box"><div class="lang-head"><h3 class="label" style="font-size:11px">Lingue</h3>' +
    '<button type="button" class="lang-edit" aria-expanded="' + ui.languagesEditing +
    '" aria-label="' + (ui.languagesEditing ? "Chiudi la modifica delle lingue" : "Modifica le lingue") +
    '" data-act="languages-edit">' + icon("pencil", 12) + " " + (ui.languagesEditing ? "Fatto" : "Modifica") + "</button></div>";
  h += list.length === 0
    ? '<p class="lang-empty">Nessuna lingua segnata.</p>'
    : '<ul class="lang-list">' + list.map((l) => "<li>" + esc(l) + "</li>").join("") + "</ul>";
  if (ui.languagesEditing) {
    h += '<div class="lang-form">' + inlineText("Lingue, separate da virgola", c.languages, 400, "languages", "lang-input", true) +
      '<p class="lang-hint">Scrivi le lingue separate da virgola: compariranno una per riga.</p></div>';
  }
  return h + "</div>";
}
function skillsColumn() {
  const c = C();
  const row = progressionFor(c.level);
  let h = '<section class="panel col-skills" aria-label="Competenze">' +
    '<div class="skills-head" aria-hidden="true"><span class="label">Prof.</span><span class="label">Car.</span>' +
    '<span class="label">Abilità</span><span class="label right">Bonus</span></div>' +
    '<ul class="box-scroll skills-scroll" tabindex="0" role="region" aria-label="Elenco delle abilità, scorrevole" data-scroll-key="skills">';
  const skillOverrideCount = Object.keys(c.skillOverrides || {}).length;
  SKILLS.forEach((skill) => {
    const prof = skillProficient(skill);
    const profFromAbility = skillProficiencyFromAbility(skill);
    const abilityName = (ABILITIES.find((a) => a.key === skill.ability) || {}).name || "";
    const bonus = skillBonus(skill);
    const computed = computedSkillBonus(skill);
    const overridden = typeof (c.skillOverrides || {})[skill.name] === "number";
    const mode = skillRollMode(skill.name);
    const short = (ABILITIES.find((a) => a.key === skill.ability) || {}).short || "";
    h += '<li class="skill-row">' +
      profDot(prof, "Competenza in " + skill.name + ": " + (prof ? "sì" : "no") +
        (profFromAbility ? ", dal pallino di " + abilityName + "; tocca per spegnerla come eccezione"
          : prof ? "" : "; tocca per accenderla insieme al pallino di " + abilityName + " e alle sue abilità"), "skill-prof", skill.name) +
      '<span class="car">' + short + '</span><span class="name">' + esc(skill.name) +
      (ui.editingSkills && overridden
        ? '<span class="override-note">calcolato ' + signed(computed) +
          ' <button type="button" class="override-restore" aria-label="Ripristina il valore calcolato di ' +
          esc(skill.name) + ": " + signed(computed) + '" title="Ripristina il valore calcolato: ' +
          signed(computed) + '" data-act="skill-override-reset" data-arg="' + esc(skill.name) + '">' +
          icon("rotate", 11) + " ripristina</button></span>"
        : "") + "</span>" +
      '<button type="button" class="vs-badge' + (mode ? " " + mode : " none") +
      '" aria-label="' + esc(skill.name) + ": " +
      (mode ? "tiro con " + mode + " (2d20). Tocca per cambiare" : "tiro normale. Tocca per segnare vantaggio (V) o svantaggio (S)") +
      '" title="' + (mode ? "Vantaggio/svantaggio: " + mode + " — tocca per cambiare" : "Segna V (vantaggio) o S (svantaggio)") +
      '" data-act="skill-mode-cycle" data-arg="' + esc(skill.name) + '">' +
      (mode === "vantaggio" ? "V" : mode === "svantaggio" ? "S" : "V/S") + "</button>";
    if (ui.editingSkills) {
      h += inlineNumber("Valore di " + skill.name + " (calcolato " + signed(computed) + ")",
        bonus, -20, 40, "skill-override:" + skill.name, "override-input skill-override-input");
    } else {
      h += '<button type="button" class="bonus-btn' + (overridden ? " overridden" : "") +
        '" aria-label="Tira una prova di ' + esc(skill.name) + ": " +
        (mode ? "2d20 con " + mode : "1d20") + " " + signed(bonus) +
        (overridden ? " (valore modificato a mano, calcolato " + signed(computed) + ")" : "") +
        '" title="' + esc(skill.name) + ": tira " + (mode ? "2d20 con " + mode : "1d20") + " " + signed(bonus) +
        (overridden ? " · valore modificato a mano (calcolato " + signed(computed) + ")" : "") +
        '" data-act="roll" data-arg="' + esc(skill.name) + '" data-bonus="' + bonus + '"' +
        (mode ? ' data-roll-mode="' + mode + '"' : "") + ">" +
        signed(bonus) + (overridden ? '<span class="override-dot" aria-hidden="true">●</span>' : "") +
        "</button>";
    }
    h += "</li>";
  });
  h += "</ul>";
  if (ui.editingSkills) h += '<p class="side-note formula-note">Formula da manuale: prova = d20 + modificatore di ' +
    'caratteristica + bonus di competenza (se competente) + altri bonus/malus; competenza ' +
    'doppia/maestria, se prevista: bonus di competenza ×2.' +
    '<span>Es. Inganno (Carisma): ' + ingannoExample() + " · bonus di competenza " +
    signed(c.proficiencyBonus) + " (suggerito " + signed(row.proficiency) + " al liv. " + c.level + ")" +
    (skillOverrideCount > 0
      ? " · " + skillOverrideCount + (skillOverrideCount === 1 ? " valore corretto" : " valori corretti") + " a mano (●)"
      : "") + "</span>" +
    '<span>Pallino nero su una caratteristica ⇄ sue abilità competenti: accendere un\'abilità ' +
    'accende anche il pallino della caratteristica in Tiri salvezza; una singola abilità si può ' +
    'spegnere come eccezione.' +
    " Matita: il valore scritto vince sul calcolato; V/S = vantaggio/svantaggio." +
    "</span></p>";
  if (ui.editingSkills) h += abilityExtraEditor();
  if (ui.editingSkills && skillOverrideCount > 0) {
    h += '<div class="override-reset-all"><button type="button" class="btn" data-act="skill-overrides-reset-all">' +
      icon("rotate", 12) + " Ripristina tutti i valori calcolati</button></div>";
  }
  h += '<h2 class="panel-title">Competenze ' +
    '<button type="button" class="pencil-btn' + (ui.editingSkills ? " on" : "") +
    '" aria-expanded="' + ui.editingSkills + '" aria-label="' +
    (ui.editingSkills ? "Chiudi la modifica dei valori delle competenze" : "Modifica i valori delle competenze con la matita e mostra la spiegazione") +
    '" title="' + (ui.editingSkills ? "Fatto" : "Modifica i valori a mano") +
    '" data-act="skills-edit">' + icon("pencil", 13) + "</button>" + sectionHelp("Competenze", [["Competenza","bonus +3 aggiunto a tiri salvezza e abilità in cui sei competente."],["Vantaggio / Svantaggio","V: tiri 2d20 e tieni il più alto. S: tiri 2d20 e tieni il più basso."],["CA · Iniziativa · Velocità","CA: numero da eguagliare per colpirti. Iniziativa: ordine in combattimento. Velocità: metri per turno."]]) + "</h2></section>";
  return h;
}
/* Lente e imbuto piccoli (32px) sulla stessa riga del titolo, come nello
   Space: la lente apre la ricerca sotto, l'imbuto apre filtri e ordine.
   Entrambi chiusi di default. */
function plusBtn(act, arg, label) {
  return '<button type="button" class="sf-btn sf-plus" title="' + esc(label) + '" aria-label="' + esc(label) +
    '" data-act="' + act + '"' + (arg ? ' data-arg="' + esc(arg) + '"' : "") + '>' + icon("plus", 16) + "</button>";
}
function sfButtons(id, label, forceOpen, active, hideTools, addHtml, filtersAlwaysOpen) {
  if (hideTools) return "";
  const searchOpen = forceOpen || (ui.openSearch && ui.openSearch[id]);
  const filterOpen = ui.openFilters && ui.openFilters[id];
  return '<span class="sf-tools">' +
    '<button type="button" title="Cerca" class="sf-btn' + (searchOpen ? " active" : "") +
    '" aria-expanded="' + !!searchOpen + '" aria-label="' + (searchOpen ? "Chiudi" : "Apri") +
    ' ricerca: ' + label + '" data-act="search-toggle" data-arg="' + id + '">' + icon("search", 15) + "</button>" +
    (filtersAlwaysOpen ? "" :
      '<button type="button" title="Filtri e ordine" class="sf-btn' + (filterOpen || active ? " active" : "") +
      '" aria-expanded="' + !!filterOpen + '" aria-label="' + (filterOpen ? "Chiudi" : "Apri") +
      ' filtri e ordine: ' + label + '" data-act="filter-toggle" data-arg="' + id + '">' + icon("funnel", 15) +
      (active ? '<span class="sf-dot" aria-hidden="true"></span>' : "") + "</button>") +
    (addHtml || "") + "</span>";
}
function sfPanels(id, label, forceOpen, searchInner, filterInner, hideTools, filtersAlwaysOpen) {
  if (hideTools) return "";
  const searchOpen = forceOpen || (ui.openSearch && ui.openSearch[id]);
  const filterOpen = filtersAlwaysOpen || (ui.openFilters && ui.openFilters[id]);
  return (searchOpen ? '<div class="sf-panel">' + searchInner + "</div>" : "") +
    (filterOpen ? '<div class="filter-panel" aria-label="Filtri e ordine: ' + esc(label) + '">' + filterInner + "</div>" : "");
}
function searchFilterHeading(id, label, heading, searchInner, filterInner, opts) {
  const o = opts || {};
  return '<div class="sf-head' + (o.className ? " " + o.className : "") + '">' +
    '<div class="sf-row' + (o.center ? " sf-center" : "") + '">' + heading +
    sfButtons(id, label, o.forceOpen, o.active, o.hideTools, o.add, o.filtersAlwaysOpen) + (o.trailing || "") + "</div>" +
    sfPanels(id, label, o.forceOpen, searchInner, filterInner, o.hideTools, o.filtersAlwaysOpen) + "</div>";
}
function defensesPanel() {
  const c = C();
  let h = '<section class="panel defenses" aria-label="Difese e condizioni"><div class="half">' +
    '<h2>Difese <button type="button" class="icon-btn" style="width:28px;height:28px;color:#9a9a9a" ' +
    'aria-label="Modifica difese e resistenze" title="Modifica difese e resistenze" data-act="tab" data-arg="caratteristiche">' +
    icon("pencil", 13) + '</button>' + sectionHelp("Difese", [["Resistenza","subisci metà dei danni di quel tipo."],["Immunità","non subisci danni o effetti di quel tipo."],["Occhio di Lendys","5 danni radiosi in meno subiti; 5 danni necrotici in più subiti."]]) + '</h2><div class="box-scroll def-scroll" tabindex="0" role="region" aria-label="Elenco difese, scorrevole" data-scroll-key="defenses"><ul>';
  if (c.title.prefixEffect) {
    h += '<li><span style="color:var(--green)">' + icon("shield", 13) + "</span><span>" + esc(c.title.prefixEffect) +
      (c.title.prefix ? ' <span class="muted">(titolo: ' + esc(c.title.prefix) + ")</span>" : "") + "</span></li>";
  }
  if (c.title.suffixEffect) {
    h += '<li><span class="red">' + icon("shield", 13) + "</span><span>" + esc(c.title.suffixEffect) +
      (c.title.suffix ? ' <span class="muted">(titolo: ' + esc(c.title.suffix) + ")</span>" : "") + "</span></li>";
  }
  h += "</ul>";
  if (c.resistances.length === 0) {
    h += '<p class="small muted" style="margin:4px 0 0">Nessuna altra difesa segnata.</p>';
  } else {
    h += "<ul>" + c.resistances.map((r) =>
      '<li><span style="color:var(--green)">' + icon("shield", 13) + "</span><span>" + esc(r.name) +
      (r.detail ? ' <span class="muted">(' + esc(r.detail) + ")</span>" : "") + "</span></li>").join("") + "</ul>";
  }
  h += '</div></div><div class="half"><h2>Condizioni ' + sectionHelp("Condizioni", [["Condizioni","stati come Prono o Spaventato: applica i loro effetti finché restano segnati."],["Concentrazione","un solo incantesimo alla volta; subendo danni, TS Costituzione o la perdi."]]) + '</h2>' +
    '<div class="box-scroll def-scroll" tabindex="0" role="region" aria-label="Condizioni attive, contenuto scorrevole" data-scroll-key="conditions">';
  if (c.conditions.length === 0) {
    h += '<p class="small muted" style="margin:4px 0 0">Aggiungi condizioni attive</p>';
  } else {
    h += '<ul class="cond-chips" aria-label="Condizioni attive">' + c.conditions.map((condition) =>
      '<li class="cond-chip">' + esc(condition) +
      '<button type="button" aria-label="Rimuovi la condizione ' + esc(condition) +
      '" data-act="condition-remove" data-arg="' + esc(condition) + '">' + icon("x", 13) + "</button></li>").join("") + "</ul>";
  }
  h += '</div><form class="cond-form" data-form="condition">' +
    '<input aria-label="Nuova condizione attiva" list="condizioni-suggerite" maxlength="60" placeholder="Condizione" value="' +
    esc(ui.conditionDraft) + '" data-draft="conditionDraft">' +
    '<datalist id="condizioni-suggerite">' +
    CONDITION_SUGGESTIONS.map((s) => '<option value="' + esc(s) + '"></option>').join("") + "</datalist>" +
    '<button type="submit" class="btn btn-outline-red" aria-label="Aggiungi condizione">' + icon("plus", 14) + "</button></form>";
  return h + "</div></section>";
}
function initiativeArmor() {
  const c = C();
  return '<div class="hex-col"><p class="label dark-label">Iniziativa</p>' +
    '<div class="hex-wrap"><div class="hex">' +
    '<button type="button" aria-label="Tira iniziativa: 1d20 ' + signed(c.initiative) +
    '" title="Iniziativa: tira 1d20 ' + signed(c.initiative) + '" data-act="roll" data-arg="Iniziativa" data-bonus="' +
    c.initiative + '">' + signed(c.initiative) + "</button></div></div></div>" +
    '<div class="shield-col"><p class="label dark-label">Armatura</p>' +
    '<div class="shield"><svg aria-hidden="true" viewBox="0 0 78 86"><path d="M39 2 L74 10 V42 C74 63 59 77 39 84 C19 77 4 63 4 42 V10 Z" fill="#fff" stroke="#b42318" stroke-width="2"/></svg>' +
    '<div class="inner">' + inlineNumber("Classe Armatura", c.armorClass, 0, 99, "armor-class") +
    '<p class="label">Classe</p></div></div>' +
    '<button type="button" aria-expanded="' + (ui.caOpen === true) + '" aria-label="Espandi o chiudi il box cosa influenza la Classe Armatura" data-act="ca-toggle" style="margin-top:4px;width:150px;height:28px;border:1px solid #d9a49e;border-radius:3px;background:#fff;font-size:11px;font-weight:700;color:#8f1d14">Cosa influenza la CA ' + (ui.caOpen === true ? "▴" : "▾") + '</button>' +
    (ui.caOpen === true ? '<textarea aria-label="Cosa influenza la Classe Armatura" data-field="armor-note" oninput="this.style.height=\'auto\';this.style.height=this.scrollHeight+\'px\'" maxlength="500" rows="' + Math.max(2, Math.ceil((c.armorNote.length || 1) / 22)) + '" style="margin-top:4px;width:150px;resize:none;overflow:hidden;border:1px solid #d9a49e;border-radius:3px;background:#fff;padding:4px 6px;text-align:center;font-size:11.5px;line-height:1.35;color:#555">' + esc(c.armorNote) + '</textarea>' : '') + '</div>';
}

/* ---------- Scheda: tab Azioni e Incanalare Divinità ---------- */
function preparedSpellLabels() {
  const c = C();
  const labels = PALADIN_SPELLS.filter((spell) =>
    c.level >= unlockAt(spell.level) &&
    (isAlwaysPrepared(spell, c.level) || c.preparedSpells.includes(spell.name)))
    .map((spell) => ({ key: spell.name, label: spell.level + "° " + spell.name + (isAlwaysPrepared(spell, c.level) ? " (SP)" : "") }));
  c.customSpells.filter((s) => s.prepared).forEach((s) =>
    labels.push({ key: s.id, label: (s.level === 0 ? "Truc." : s.level + "°") + " " + s.name }));
  return labels;
}
function channelOptions() {
  const c = C();
  const chaMod = abilityMod(c.abilities.cha);
  return [
    { id: "percezione-divino", name: "Percezione del divino", unlockLevel: 3,
      action: "Azione bonus", target: "Intorno a te, entro 18 m",
      duration: "10 minuti (o finché sei Incapacitato)",
      effect: "Apri la tua consapevolezza al divino: sai dove si trovano celestiali, immondi e non morti entro 18 m e di che tipo sono. Percepisci anche luoghi o oggetti consacrati o profanati magicamente nella stessa area. Utile prima di entrare in una stanza sospetta.",
      reminder: "Percezione del divino attiva: celestiali, immondi e non morti entro 18 m (10 minuti)." },
    { id: "arma-sacra", name: "Arma sacra (Giuramento di Devozione)", unlockLevel: 3,
      action: "Quando compi l'azione di Attacco", target: "Un'arma da mischia che impugni",
      duration: "10 minuti (termina se l'arma lascia la tua mano o sei Incapacitato)",
      effect: "Consacri l'arma: aggiungi il modificatore di Carisma (" + signed(chaMod) + ") ai tiri per colpire con quell'arma, che emette luce intensa per 6 m e luce fioca per altri 6 m. I danni dell'arma possono essere radianti invece del tipo normale, a tua scelta a ogni colpo.",
      reminder: "Arma sacra attiva: " + signed(chaMod) + " ai tiri per colpire, luce 6 m + 6 m, danni radianti a scelta (10 minuti)." },
    { id: "rimprovero-empio", name: "Rimprovero dell'empio (Giuramento di Devozione)", unlockLevel: 3,
      action: "Azione di Magia (presenti il simbolo sacro)", target: "Immondi e non morti entro 9 m",
      duration: "1 minuto (o finché subiscono danni)",
      effect: "Ogni immondo o non morto entro 9 m deve superare un tiro salvezza su Saggezza (CD " + c.spellSaveDc + ") o resta Spaventato per 1 minuto: deve allontanarsi da te il più possibile e, finché ti vede, non può avvicinarsi volontariamente. Se non ha dove fuggire, si difende schivando.",
      reminder: "Rimprovero dell'empio attivo: immondi/non morti spaventati entro 9 m (CD " + c.spellSaveDc + ", 1 minuto)." },
    { id: "scacciare-nemici", name: "Scacciare i nemici", unlockLevel: 9,
      action: "Azione di Magia", target: "Creature a tua scelta entro 18 m",
      duration: "1 minuto (o finché subiscono danni)",
      effect: "Pronunci parole di rimprovero divino: ogni creatura scelta entro 18 m deve superare un tiro salvezza su Saggezza (CD " + c.spellSaveDc + ") o resta Spaventata per 1 minuto. Finché è spaventata in questo modo la sua velocità è 0 e non può beneficiare di bonus alla velocità.",
      reminder: "Scacciare i nemici attivo: nemici spaventati e velocità 0 (CD " + c.spellSaveDc + ", 1 minuto)." },
  ];
}
function channelSection() {
  const c = C(), r = R();
  const row = progressionFor(c.level);
  const total = row.channel;
  const remaining = Math.min(r.channelDivinity, total);
  const prepared = preparedSpellLabels();
  let h = '<section class="channel" aria-label="Incanalare Divinità"><div class="channel-head">' +
    '<button type="button" class="channel-toggle" aria-expanded="' + ui.channelOpen +
    '" aria-label="' + (ui.channelOpen ? "Chiudi" : "Apri") + ' la sezione Incanalare Divinità" data-act="channel-toggle">' +
    icon("flame", 18) + '<span style="min-width:0"><span class="name">Incanalare Divinità</span>' +
    '<span class="sub">' + (total === 0 ? "Si sblocca al livello 3"
      : remaining + " usi su " + total + " · CD incantesimi " + c.spellSaveDc + " · riposo breve +1 uso, riposo lungo tutti") +
    '</span></span><span class="chev' + (ui.channelOpen ? " open" : "") + '">' + icon("chevron", 18) + "</span></button>";
  if (total > 0) h += pips("Incanalare Divinità", total, remaining, "channel-set");
  h += "</div>";
  if (c.channelActive) {
    h += '<div class="active-effect" role="status"><p><strong class="darkred">Effetto attivo:</strong> ' +
      esc(c.channelActive) + '</p><button type="button" class="btn btn-outline-red" data-act="channel-end">Termina effetto</button></div>';
  }
  if (ui.channelOpen) {
    h += '<div class="channel-body"><p>È la riserva di energia divina di Irath: ogni opzione qui sotto consuma ' +
      "<strong>1 uso</strong>. Tocca <strong>Usa</strong> quando la attivi in gioco: l'uso viene scalato e resta " +
      "un promemoria dell'effetto attivo. I rombi qui sopra servono per correggere gli usi a mano.</p>";
    channelOptions().forEach((option) => {
      const locked = c.level < option.unlockLevel;
      h += '<article class="channel-option' + (locked ? " locked" : "") + '"><div class="head"><h4>' +
        esc(option.name) + (locked ? '<span class="lock">— dal livello ' + option.unlockLevel + "</span>" : "") + "</h4>" +
        '<button type="button" class="btn ' + (locked ? "" : "btn-red") + '" aria-label="Usa ' + esc(option.name) +
        ': consuma 1 uso di Incanalare Divinità" data-act="channel-use" data-arg="' + option.id + '"' +
        (locked || remaining <= 0 ? " disabled" : "") + ">" + (locked ? "Dal liv. " + option.unlockLevel : "Usa") + "</button></div>" +
        '<dl class="channel-meta">' +
        "<div><dt>Azione richiesta</dt><dd>" + esc(option.action) + "</dd></div>" +
        "<div><dt>Bersaglio / area</dt><dd>" + esc(option.target) + "</dd></div>" +
        "<div><dt>Durata</dt><dd>" + esc(option.duration) + "</dd></div></dl>" +
        '<p class="effect">' + esc(option.effect) + "</p></article>";
    });
    if (total > 0 && remaining <= 0) {
      h += '<p role="status" class="bold darkred" style="margin:0;font-size:14px">Nessun uso rimasto: un riposo breve ne recupera 1, un riposo lungo li ripristina tutti.</p>';
    }
    h += '<div class="prepared-box"><h4 class="label" style="font-size:11.5px;display:flex;align-items:center;gap:4px">Incantesimi preparati ora (' + prepared.length + ")" + sectionHelp("Incantesimi", [["CD incantesimi","8 + competenza + Carisma: il bersaglio deve eguagliarla col tiro salvezza."],["Slot","usi per lanciare incantesimi di quel livello; tornano col riposo lungo."],["Rituale","lancio più lungo senza consumare lo slot, se l'incantesimo lo permette."],["Concentrazione","un solo incantesimo alla volta; subendo danni, TS Costituzione o la perdi."]]) + "</h4>";
    if (prepared.length === 0) {
      h += '<p style="margin:4px 0 0;font-size:14px;color:#444">Nessun incantesimo preparato: segnali nella scheda Incantesimi.</p>';
    } else {
      h += "<ul>" + prepared.map((s) => '<li class="pill">' + esc(s.label) + "</li>").join("") + "</ul>";
    }
    h += '<p class="small" style="margin:6px 0 0;color:#555">SP = sempre preparato (Giuramento o privilegio). Al livello ' +
      c.level + " prepari " + row.prepared + " incantesimi più gli SP; gli slot si segnano nella scheda Incantesimi.</p></div>";
    h += "</div>";
  }
  return h + "</section>";
}
function resourceRow(name, desc, controls) {
  return '<div class="resource-row"><div class="info"><p class="name">' + esc(name) +
    '</p><p class="desc">' + esc(desc) + '</p></div><div class="controls">' + controls + "</div></div>";
}
function actionsTab() {
  const c = C(), r = R();
  const filter = ui.actionFilter;
  const layMax = 5 * c.level;
  const breathDc = 8 + c.proficiencyBonus + abilityMod(c.abilities.con);
  const q = (ui.actionQuery || "").trim().toLowerCase();
  const matchesQuery = (text) => !q || String(text).toLowerCase().includes(q);
  const visibleWeapons = c.weapons.filter((weapon) => matchesQuery(
    weapon.name + " " + weapon.detail + " " + weapon.extra + " " +
    (weapon.specialty || weaponSpecialtyDefault(weapon.name)) + " " +
    weaponSpecialtyHelp(weapon.name).map((h) => h[0] + " " + h[1]).join(" ")));
  const showWeapons = filter === "tutti" || filter === "attacco" || filter === "azione" || !!q;
  const showStandard = (filter === "tutti" || filter === "azione" || filter === "altro" || filter === "reazione") &&
    matchesQuery("Azioni in combattimento Attacco Scatto Disimpegno Schivata Afferrare Aiutare Nascondersi Improvvisare Influenzare Magia Prepararsi Cercare Spingere Studiare Utilizzare un oggetto Reazione Attacco di opportunità");
  const resourceVisible = (kind, text) =>
    (filter === "tutti" || filter === "uso limitato" || filter === kind) && matchesQuery(text || "");
  const showChannel = (filter === "tutti" || filter === "uso limitato" || filter === "azione" || filter === "azione bonus") &&
    matchesQuery("Incanalare Divinità Percezione del divino Arma sacra Rimprovero dell'empio Scacciare i nemici Incantesimi preparati");
  const showResources = resourceVisible("azione bonus", "Imposizione delle Mani Punizione divina") ||
    resourceVisible("azione", "Soffio d'Acido Fido destriero") ||
    resourceVisible("uso limitato", MAGIC_CATALOG.filter((i) => i.charges).map((i) => i.name + " " + (i.charges.label || "")).join(" ")) ||
    showChannel;
  const filters = [["tutti", "Tutti"], ["attacco", "Attacco"], ["azione", "Azione"],
    ["azione bonus", "Azione bonus"], ["reazione", "Reazione"], ["altro", "Altro"],
    ["uso limitato", "Uso limitato"]];
  let h = "<div>" + searchFilterHeading("azioni", "azioni",
    '<h3 class="actions-title"><span class="kind">Armi e attacchi</span><span style="color:#444"> • Attacchi per azione: ' +
      (c.level >= 5 ? 2 : 1) + "</span>" +
      sectionHelp("Azioni", [["Azione","nel tuo turno: movimento, un'azione, eventuale azione bonus e una reazione per round."],["Attacco Extra","dal livello 5 attacchi due volte con l'azione di Attacco."],["A colpire / Danni","a colpire 1d20 + Forza + competenza; ai danni solo Forza (competenza no)."]]) +
      "</h3>",
    '<label class="search-wrap" style="flex:1;min-width:176px">' + icon("search", 15) +
      '<input class="search-input" type="search" aria-label="Cerca un\'azione o un attacco" placeholder="Cerca un\'azione o un attacco…" value="' +
      esc(ui.actionQuery || "") + '" data-search="actionQuery"></label>',
    '<div class="chip-row" role="group" aria-label="Filtra le azioni">' +
      filters.map(([id, label]) => '<button type="button" class="chip' + (filter === id ? " active" : "") +
        '" aria-pressed="' + (filter === id) + '" data-act="action-filter" data-arg="' + id + '">' + label + "</button>").join("") +
      "</div>",
    { forceOpen: !!ui.actionQuery, filtersAlwaysOpen: true, active: filter !== "tutti", className: "actions-head", add: plusBtn("manage-weapons", "", "Aggiungi arma"),
      trailing: '<button type="button" class="manage-link" aria-expanded="' + ui.managingWeapons +
        '" data-act="manage-weapons">Gestisci personalizzato</button>' });
  if (ui.managingWeapons) {
    h += '<div style="margin-top:8px">' + listEditor("weapons", "Armi e attacchi", c.weapons,
      "Nome dell'arma o attacco", "Bonus di attacco o CD", "Danno & tipo / note",
      "Aggiungi arma", "Nessuna arma segnata: aggiungi la prima.",
      ["Nome", "Bonus att. o CD", "Danno & tipo / note"]) + "</div>";
  }
  if (showWeapons) {
    h += '<div class="weapons-head" aria-hidden="true"><span class="label">Attacco</span>' +
      '<span class="label">Gittata / CD</span><span class="label">Colpire</span>' +
      '<span class="label">Danni</span><span class="label">Note</span></div>';
    if (c.weapons.length === 0) {
      h += '<p class="small muted" style="padding:8px 0">Nessun attacco segnato: usa «Gestisci personalizzato» per aggiungerne uno.</p>';
    }
    if (c.weapons.length > 0 && visibleWeapons.length === 0) {
      h += '<p class="small muted" style="padding:8px 0">Nessun attacco corrisponde a «' + esc((ui.actionQuery || "").trim()) + '».</p>';
    }
    h += '<ul class="weapon-list">' + visibleWeapons.map((weapon) => {
      const attack = weaponAttackFor(c, weapon);
      const bonus = attack ? attack.bonus : null;
      const isBreath = /soffio/i.test(weapon.name);
      const dmg = weaponDamageFor(c, weapon);
      const damage = dmg.display;
      const note = weapon.extra.split("·").slice(1).join("·").trim();
      const subtitle = isBreath ? "Arma a soffio" : bonus === null ? weapon.detail
        : "Attacco con arma" + (attack.breakdown ? " · " + attack.breakdown : "");
      const rollBtn = bonus !== null
        ? '<button type="button" class="bonus-btn" aria-label="Tira per colpire con ' + esc(weapon.name) + ": 1d20 " + signed(bonus) +
          '" title="Colpire con ' + esc(weapon.name) + ": tira 1d20 " + signed(bonus) + '" data-act="roll" data-arg="' +
          esc("Attacco: " + weapon.name) + '" data-bonus="' + bonus + '">' + signed(bonus) + "</button>"
        : '<span style="color:#9a9a9a">—</span>';
      const damageBtn = parseDamageFormula(damage)
        ? '<button type="button" class="damage-box" aria-label="Tira i danni di ' + esc(weapon.name) + ": " + esc(damage) +
          '" title="Danni di ' + esc(weapon.name) + ": tira " + esc(damage) + '" data-act="damage-roll" data-arg="' +
          esc("Danni: " + weapon.name) + '" data-damage="' + esc(dmg.formulaText) +
          '" data-breakdown="' + esc(dmg.breakdown) + '">' + esc(damage) + "</button>"
        : '<span class="damage-box">' + esc(damage) + "</span>";
      const damageMobile = parseDamageFormula(damage)
        ? '<button type="button" class="damage-link" aria-label="Tira i danni di ' + esc(weapon.name) + ": " + esc(damage) +
          '" data-act="damage-roll" data-arg="' + esc("Danni: " + weapon.name) +
          '" data-damage="' + esc(dmg.formulaText) + '" data-breakdown="' + esc(dmg.breakdown) + '">' + esc(damage) + "</button>"
        : esc(damage);
      return '<li class="weapon-row"><div style="min-width:0">' +
        '<p class="weapon-name">' + icon("swords", 14) + "<span>" + esc(weapon.name) + "</span></p>" +
        '<p class="weapon-sub">' + esc(subtitle) + '<span class="mobile-extra"> · ' +
        (isBreath ? "CD " + breathDc + " Des." : bonus !== null ? "Bonus " + signed(bonus) : "") +
        " · Danni " + damageMobile + (note ? " · " + esc(note) : "") + "</span></p>" +
        (() => {
          const specialtyText = weapon.specialty || weaponSpecialtyDefault(weapon.name);
          const help = weaponSpecialtyHelp(weapon.name);
          const segments = specialtyText.split("·").map((x) => x.trim()).filter(Boolean);
          const chipSource = segments.length > 1 && !segments[0].includes(",") &&
            !segments[0].startsWith("Padronanza") ? segments.slice(1) : segments;
          let chips = chipSource.flatMap((segment) => segment.startsWith("Padronanza")
            ? [segment] : segment.split(",").map((x) => x.trim()).filter(Boolean));
          if (!chips.length) chips = help.map((h) => h[0]);
          const helpFor = (chip) => help.find((h) =>
            chip.toLowerCase().startsWith(h[0].toLowerCase()) ||
            h[0].toLowerCase().startsWith(chip.toLowerCase()));
          let out = "";
          if (chips.length || specialtyText) {
            out += '<p class="weapon-sub weapon-chips">' + chips.map((chip) => {
              const key = weapon.id + ":" + chip;
              const open = ui.openHelp === key;
              return '<button type="button" class="weapon-chip' + (chip.startsWith("Padronanza") ? " mastery" : "") +
                '" aria-expanded="' + open + '" aria-label="' + (open ? "Chiudi" : "Apri") +
                " spiegazione " + esc(chip) + " di " + esc(weapon.name) +
                '" data-act="weapon-help" data-arg="' + esc(key) + '">' + esc(chip) + "</button>";
            }).join(" ") +
            ' <button type="button" class="weapon-pencil" aria-expanded="' + (ui.editingSpecialty === weapon.id) +
            '" aria-label="Modifica proprietà e padronanza di ' + esc(weapon.name) + ' con la matita"' +
            ' title="Modifica proprietà e padronanza" data-act="weapon-specialty-edit" data-arg="' +
            esc(weapon.id) + '">' + icon("pencil", 12) + "</button></p>";
          }
          if (ui.editingSpecialty === weapon.id) {
            out += '<div class="weapon-specialty-editor"><label class="label" for="specialty-' + esc(weapon.id) +
              '">Proprietà e padronanza di ' + esc(weapon.name) + "</label>" +
              '<textarea id="specialty-' + esc(weapon.id) + '" rows="2" maxlength="300" data-draft="specialtyDraft">' +
              esc(ui.specialtyDraft) + "</textarea>" +
              '<div class="weapon-specialty-actions">' +
              '<button type="button" class="btn btn-red" data-act="weapon-specialty-save" data-arg="' +
              esc(weapon.id) + '">Salva proprietà</button>' +
              '<button type="button" class="btn" data-act="weapon-specialty-cancel">Annulla</button></div></div>';
          }
          chips.forEach((chip) => {
            if (ui.openHelp !== weapon.id + ":" + chip) return;
            const found = helpFor(chip);
            out += '<p class="weapon-help"><strong>' + esc(found ? found[0] : chip) + ":</strong> " +
              esc(found ? found[1] : specialtyText) + "</p>";
          });
          return out;
        })() +
        "</div>" +
        '<span class="weapon-cell">' + (isBreath ? "CD " + breathDc + '<span class="sub">Destrezza</span>' : "—") + "</span>" +
        '<span class="weapon-cell">' + rollBtn + "</span>" +
        '<span class="weapon-cell">' + damageBtn + "</span>" +
        '<span class="weapon-note">' + esc(note || "—") + "</span>" +
        (bonus !== null ? '<span class="weapon-roll-mobile">' + rollBtn + "</span>" : "") +
        "</li>";
    }).join("") + "</ul>";
  }
  if (showResources) {
    h += '<section class="actions-section" aria-label="Risorse e opzioni speciali">' +
      '<h3 class="actions-section-title">Risorse e opzioni speciali' + sectionHelp("Risorse", [["Imposizione delle Mani","riserva di PF da donare toccando; torna col riposo lungo."],["Incanalare Divinità","usi per effetti divini; 1 torna col riposo breve, tutti col lungo."],["Punizione Divina","dopo un colpo in mischia, spendi uno slot per danni radiosi extra."]]) + '</h3><div class="resources-list">';
  }
  if (resourceVisible("azione bonus", "Imposizione delle Mani")) {
    h += resourceRow("Imposizione delle Mani",
      "Riserva di guarigione: tocca una creatura e ripristina Punti Ferita dalla riserva (" + layMax + " punti al livello " + c.level + ").",
      '<span style="font-size:18px;font-weight:500">' + r.layOnHands +
      '<span class="small muted"> / ' + layMax + '</span></span><span style="display:flex;gap:4px">' +
      [-5, -1, 1, 5].map((delta) =>
        '<button type="button" class="lay-btn" aria-label="' + (delta < 0 ? "Usa" : "Ripristina") + " " +
        Math.abs(delta) + ' punti di Imposizione delle Mani" data-act="lay" data-arg="' + delta + '">' +
        (delta > 0 ? "+" + delta : "−" + Math.abs(delta)) + "</button>").join("") + "</span>");
  }
  if (resourceVisible("azione", "Soffio d'Acido")) {
    h += resourceRow("Soffio d'Acido",
      "Sostituisce un attacco: linea di acido, tiro salvezza Destrezza CD " + breathDc + ". Usi per riposo lungo.",
      pips("Usi del Soffio d'Acido", 2, Math.min(c.breathUses, 2), "breath-set"));
  }
  if (resourceVisible("azione bonus", "Punizione divina")) {
    h += resourceRow("Punizione divina",
      "Sempre preparata: 1 lancio gratuito per riposo lungo, poi consuma uno slot.",
      diamond(!c.smiteFreeUsed, c.smiteFreeUsed
        ? "Lancio gratuito di Punizione divina usato: tocca per ripristinarlo"
        : "Lancio gratuito di Punizione divina disponibile: tocca per segnarlo usato",
        "smite-free", "", 14, false) +
      '<span class="small" style="color:#555">' + (c.smiteFreeUsed ? "usato" : "disponibile") + "</span>");
  }
  if (resourceVisible("azione", "Fido destriero") && c.level >= 5) {
    const fam = c.familiar || defaultFamiliar();
    h += resourceRow("Fido destriero",
      "Trova cavalcatura sempre preparato: " + (fam.summoned ? "cavalcatura evocata" : "cavalcatura non evocata") +
      ", PF " + fam.hpCurrent + "/" + fam.hpMax + ". Scheda completa, evocazione e tiri nella tab Famiglio.",
      '<button type="button" class="btn btn-outline-red" data-act="tab" data-arg="famiglio">Apri Famiglio</button>');
  }
  if (resourceVisible("uso limitato", MAGIC_CATALOG.filter((i) => i.charges).map((i) => i.name + " " + (i.charges.label || "")).join(" "))) {
    MAGIC_CATALOG.filter((item) => item.charges && matchesQuery(item.name + " " + (item.charges.label || ""))).forEach((item) => {
      const maxCharges = item.charges.max === "carisma"
        ? Math.max(1, abilityMod(c.abilities.cha)) : item.charges.max;
      const st = magicStateFor(item);
      const remaining = Math.max(0, maxCharges - st.chargesUsed);
      let controls = '<span class="pips" role="group" aria-label="' +
        esc("Cariche: " + item.charges.label + ": " + remaining + " su " + maxCharges + " rimaste") + '">';
      for (let i = 0; i < maxCharges; i++) {
        const filled = i < remaining;
        controls += diamond(filled,
          "Cariche: " + item.charges.label + ": imposta a " + (filled ? i : i + 1) + " rimaste",
          "magic-charges", item.id + ":" + (maxCharges - (filled ? i : i + 1)), 13, false);
      }
      controls += '<span class="count">' + remaining + "/" + maxCharges + "</span></span>";
      h += resourceRow(item.name + " — " + item.charges.label,
        "Cariche dell'oggetto magico: si ricarica con un riposo " + item.charges.recharge +
        ". Dettagli e sintonia in Inventario.", controls);
    });
  }
  if (showChannel) h += channelSection();
  if (showResources) h += "</div></section>";
  if (showStandard) {
    h += '<section class="actions-section" aria-label="Azioni in combattimento">' +
      '<h3 class="actions-section-title">Azioni in combattimento</h3>';
    if (filter !== "reazione") {
      h += '<p class="standard-list">Attacco, Scatto, Disimpegno, Schivata, Afferrare, Aiutare, Nascondersi, Improvvisare, ' +
        "Influenzare, Magia, Prepararsi, Cercare, Spingere, Studiare, Utilizzare un oggetto.</p>";
    }
    h += '<p class="reaction-note"><strong>Reazione — Attacco di opportunità:</strong> quando una creatura lascia la tua portata, puoi usare la reazione per un attacco in mischia.</p></section>';
  }
  return h + "</div>";
}

/* ---------- Scheda: tab Incantesimi ---------- */
function slotRows() {
  const c = C(), r = R();
  const row = progressionFor(c.level);
  const values = [r.slots1, r.slots2, r.slots3, r.slots4, r.slots5];
  const futureTotals = [2, 2, 2, 1, 1];
  let h = '<div class="slot-grid">';
  values.forEach((remaining, i) => {
    const spellLevel = i + 1;
    const total = row.slots[i] || 0;
    const locked = total === 0;
    h += '<div class="slot-row' + (locked ? " locked" : "") + '"><p>Slot di ' + spellLevel + "° livello" +
      (locked ? '<span class="unlock">si sbloccano al liv. ' + unlockAt(spellLevel) + "</span>" : "") + "</p>";
    if (locked) {
      h += '<span class="pips" aria-label="Slot di ' + spellLevel + "° livello: si sbloccano al livello " + unlockAt(spellLevel) + '">';
      for (let j = 0; j < (futureTotals[i] || 1); j++) {
        h += diamond(false, "Slot di " + spellLevel + "° livello: si sbloccano al livello " + unlockAt(spellLevel),
          "noop", "", 13, true);
      }
      h += '<span class="count">—</span></span>';
    } else {
      h += pips("Slot incantesimo di " + spellLevel + "° livello", total, Math.min(remaining, total), "slot-set:" + spellLevel);
    }
    h += "</div>";
  });
  return h + "</div>";
}
function spellRow(spell) {
  const c = C();
  const locked = c.level < unlockAt(spell.level);
  const always = isAlwaysPrepared(spell, c.level);
  const prepared = c.preparedSpells.includes(spell.name);
  const isPrepared = always || prepared;
  const open = ui.openSpell === spell.name;
  const detail = SPELL_DETAILS[spell.name];
  const flags = [spell.concentration ? "C" : "", spell.ritual ? "R" : ""].filter(Boolean).join(" · ");
  const tags = [];
  if (spell.oathAt !== undefined) tags.push("Giuramento di Devozione, sempre preparato dal liv. " + spell.oathAt);
  if (spell.alwaysAt !== undefined) tags.push("Sempre preparato dal liv. " + spell.alwaysAt +
    (spell.alwaysNote ? " (" + spell.alwaysNote + ")" : ""));
  if (locked) tags.push("Si sblocca al livello " + unlockAt(spell.level) + " da paladino");
  let h = '<li class="spell-row' + (locked ? " locked" : "") + '"><div class="grid">' +
    diamond(isPrepared && !locked,
      always ? spell.name + ": sempre preparato"
        : locked ? spell.name + ": si sblocca al livello " + unlockAt(spell.level) + " da paladino"
        : prepared ? "Togli " + spell.name + " dai preparati" : "Prepara " + spell.name,
      "spell-prep", spell.name, 13, locked || always) +
    '<div style="min-width:0"><button type="button" class="spell-name-btn" aria-expanded="' + open +
    '" aria-label="' + (open ? "Chiudi" : "Apri") + " la scheda completa di " + esc(spell.name) +
    '" data-act="spell-open" data-arg="' + esc(spell.name) + '">' +
    '<span class="name' + (isPrepared && !locked ? " prep" : "") + '">' + esc(spell.name) +
    (always ? '<span class="sp">sempre preparato</span>' : "") + "</span>" +
    '<span class="' + (open ? "open" : "") + '" style="display:inline-flex;transition:transform .15s;' +
    (open ? "transform:rotate(180deg)" : "") + '">' + icon("chevron", 16) + "</span></button>" +
    '<p class="spell-mobile">' + esc(spell.school) +
    (flags ? " · " + (flags === "C" ? "Concentrazione" : flags === "R" ? "Rituale" : "Concentrazione · Rituale") : "") +
    " — " + esc(spell.summary) +
    (tags.length ? '<span class="tags">' + esc(tags.join(" · ")) + "</span>" : "") + "</p></div>" +
    '<span class="spell-school">' + esc(spell.school) + "</span>" +
    '<span class="spell-cr">' + esc(flags || "—") + "</span>" +
    '<span class="spell-notes">' + esc(spell.summary) +
    (tags.length ? '<span class="tags">' + esc(tags.join(" · ")) + "</span>" : "") + "</span></div>";
  if (open && detail) {
    const meta = [
      ["Livello e scuola", spell.level + "° livello · " + spell.school],
      ["Tempo di lancio", detail.castingTime], ["Gittata", detail.range],
      ["Componenti", detail.components], ["Durata", detail.duration],
      ["Tiro salvezza / attacco", detail.save],
    ];
    h += '<div class="spell-detail"><p class="head">' + esc(spell.name) +
      '<span class="meta">' + spell.level + "° livello · " + esc(spell.school) +
      (spell.concentration ? " · Concentrazione" : "") + (spell.ritual ? " · Rituale" : "") + "</span></p><dl>" +
      meta.map(([label, value]) => "<div><dt>" + esc(label) + "</dt><dd>" + esc(value) + "</dd></div>").join("") +
      '</dl><p class="effect">' + esc(detail.effect) + '</p>' +
      '<p class="upcast"><strong>Con uno slot superiore: </strong>' + esc(detail.upcast) + "</p>" +
      (tags.length ? '<p class="tags">' + esc(tags.join(" · ")) + "</p>" : "") + "</div>";
  }
  return h + "</li>";
}
function customSpellsSection() {
  const c = C();
  const spells = c.customSpells;
  let h = '<div style="margin-top:24px"><h3 class="label" style="font-size:12px;border-bottom:1px solid var(--red);padding-bottom:2px">' +
    "Incantesimi personalizzati " + (ui.customEditing === null ? plusBtn("custom-add", "", "Aggiungi incantesimo") : "") + "</h3>" +
    '<p class="small" style="margin:4px 0 0;font-style:italic;color:#555">Incantesimi homebrew o concessi dal DM: segna il rombo per prepararli.</p>';
  if (ui.customEditing !== null && ui.customDraft) {
    const d = ui.customDraft;
    h += '<form class="inline-form" data-form="custom-spell"><div class="form-grid two">' +
      '<div><label class="field-label" for="custom-spell-name">Nome</label>' +
      '<input class="field" id="custom-spell-name" aria-label="Nome dell\'incantesimo personalizzato" maxlength="160" value="' +
      esc(d.name) + '" data-draft="customDraft.name"></div>' +
      '<div><label class="field-label" for="custom-spell-level">Livello (0 = trucchetto)</label>' +
      '<input class="field" id="custom-spell-level" aria-label="Livello dell\'incantesimo personalizzato" type="number" inputmode="numeric" min="0" max="9" value="' +
      esc(d.level) + '" data-draft="customDraft.level"></div>' +
      '<div><label class="field-label" for="custom-spell-school">Scuola</label>' +
      '<input class="field" id="custom-spell-school" aria-label="Scuola dell\'incantesimo personalizzato" maxlength="80" value="' +
      esc(d.school) + '" data-draft="customDraft.school"></div>' +
      '<div><label class="field-label" for="custom-spell-notes">Effetto / note</label>' +
      '<input class="field" id="custom-spell-notes" aria-label="Effetto e note dell\'incantesimo personalizzato" maxlength="600" value="' +
      esc(d.notes) + '" data-draft="customDraft.notes"></div></div>' +
      '<label style="margin-top:12px;display:flex;min-height:40px;align-items:center;gap:10px;font-size:16px;font-weight:600">' +
      '<input type="checkbox" style="width:20px;height:20px;accent-color:var(--red)" ' + (d.prepared ? "checked" : "") +
      ' data-draft-check="customDraft.prepared"> Preparato</label>' +
      (ui.customError ? '<p class="form-error" role="alert">' + esc(ui.customError) + "</p>" : "") +
      '<div class="save-bar"><button type="submit" class="btn btn-red">' + icon("check", 15) + " Salva</button>" +
      '<button type="button" class="btn" data-act="custom-cancel">' + icon("x", 14) + " Annulla</button></div></form>";
  }
  if (spells.length === 0 && ui.customEditing === null) {
    h += '<p class="small" style="margin:4px 0 0;font-style:italic;color:#555">Nessun incantesimo personalizzato ancora.</p>';
  }
  h += '<ul class="spell-list">' + spells.map((spell) =>
    '<li class="spell-row"><div style="display:flex;align-items:center;gap:4px">' +
    diamond(spell.prepared, spell.prepared ? "Togli " + spell.name + " dai preparati" : "Prepara " + spell.name,
      "custom-prep", spell.id, 13, false) +
    '<p style="flex:1;min-width:0;margin:0;line-height:1.4">' +
    '<span style="font-size:15px;font-weight:600' + (spell.prepared ? ";color:var(--red)" : "") + '">' + esc(spell.name) + "</span>" +
    '<span class="small muted"> · ' + (spell.level === 0 ? "trucchetto" : spell.level + "° livello") +
    (spell.school ? " · " + esc(spell.school) : "") + " · personalizzato</span>" +
    (spell.notes ? '<span class="small muted" style="display:block">' + esc(spell.notes) + "</span>" : "") + "</p>" +
    '<button type="button" class="ghost-btn" aria-label="Modifica ' + esc(spell.name) + '" title="Modifica ' + esc(spell.name) +
    '" data-act="custom-edit" data-arg="' + esc(spell.id) + '">' + icon("pencil", 14) + "</button>" +
    '<button type="button" class="ghost-btn" aria-label="Elimina ' + esc(spell.name) + '" title="Elimina ' + esc(spell.name) +
    '" data-act="custom-delete" data-arg="' + esc(spell.id) + '">' + icon("trash", 14) + "</button></div>" +
    (ui.customConfirmDelete === spell.id
      ? '<div class="confirm-inline" style="padding-left:32px"><span class="q">Eliminare «' + esc(spell.name) + '»?</span>' +
        '<button type="button" class="btn btn-red" data-act="custom-delete-confirm" data-arg="' + esc(spell.id) + '">Sì, elimina</button>' +
        '<button type="button" class="btn" data-act="custom-delete-cancel">Annulla</button></div>'
      : "") + "</li>").join("") + "</ul>";
  if (ui.customEditing === null) {

  }
  return h + "</div>";
}
function spellsSection() {
  const c = C();
  const row = progressionFor(c.level);
  const preparedSet = new Set(c.preparedSpells);
  const manualPrepared = PALADIN_SPELLS.filter((s) =>
    preparedSet.has(s.name) && !isAlwaysPrepared(s, c.level) && c.level >= unlockAt(s.level)).length;
  const customPrepared = c.customSpells.filter((s) => s.prepared).length;
  const alwaysCount = PALADIN_SPELLS.filter((s) => isAlwaysPrepared(s, c.level)).length;
  const matches = (spell) => {
    const locked = c.level < unlockAt(spell.level);
    const always = isAlwaysPrepared(spell, c.level);
    if (ui.spellQuery.trim()) {
      const q = ui.spellQuery.trim().toLowerCase();
      const detail = SPELL_DETAILS[spell.name];
      const haystack = (spell.name + " " + spell.school + " " + spell.summary + " " +
        (detail ? detail.effect : "")).toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    if (ui.spellFilter === "preparati") return always || preparedSet.has(spell.name);
    if (ui.spellFilter === "sbloccati") return !locked;
    if (ui.spellFilter === "bloccati") return locked;
    if (ui.spellFilter === "giuramento") return spell.oathAt !== undefined;
    return true;
  };
  const filters = [["tutti", "Tutti"], ["preparati", "Preparati"], ["sbloccati", "Sbloccati"],
    ["bloccati", "Da sbloccare"], ["giuramento", "Giuramento"]];
  let h = '<section class="pbox" aria-label="Incantesimi del paladino" style="margin-top:10px">' +
    searchFilterHeading("incantesimi", "incantesimi",
      '<h2 class="plabel spells-all-title" style="font-size:12px;margin:0"><span>Tutti gli incantesimi del paladino</span>' +
        sectionHelp("Tutti gli incantesimi del paladino", [["Tutti gli incantesimi del paladino",
          "Sempre tutti visibili: quelli da sbloccare sono in grigio, con il livello a cui si aprono. Al livello " + c.level +
          " prepari " + row.prepared + " incantesimi a scelta (colonna «Incantesimi preparati» della tabella del paladino nel manuale, più gli sempre preparati che non contano nel numero), slot " +
          (row.slots.filter((slot) => slot > 0).join(" / ") || "—") +
          ". Segna il rombo per preparare e tocca il nome di un incantesimo per aprirne la scheda completa: tempo, gittata, componenti, durata, effetto nel dettaglio e potenziamento con slot superiori."]]) + "</h2>",
      '<label class="search-wrap" style="flex:1;min-width:176px">' + icon("search", 15) +
        '<input class="spell-search" type="search" aria-label="Cerca un incantesimo" placeholder="Cerca un incantesimo…" value="' +
        esc(ui.spellQuery) + '" data-search="spellQuery"></label>',
      '<div class="spell-filters" role="group" aria-label="Filtra gli incantesimi">' +
        filters.map(([id, label]) => '<button type="button" class="spell-filter' + (ui.spellFilter === id ? " active" : "") +
          '" aria-pressed="' + (ui.spellFilter === id) + '" data-act="spell-filter" data-arg="' + id + '">' + label + "</button>").join("") +
        "</div>",
      { center: true, forceOpen: !!ui.spellQuery, filtersAlwaysOpen: true, active: ui.spellFilter !== "tutti" }) +
    '<p class="spells-count" role="status">Preparati da te: ' + (manualPrepared + customPrepared) + " / " + row.prepared +
    '<span class="muted" style="font-weight:400"> · Sempre preparati: ' + alwaysCount + "</span>" +
    (manualPrepared + customPrepared > row.prepared
      ? '<span style="display:block;font-size:14px;font-weight:400;font-style:italic;color:var(--red)">Oltre il numero per il livello ' +
        c.level + ": in gioco il limite è " + row.prepared + ", togli " + (manualPrepared + customPrepared - row.prepared) +
        (manualPrepared + customPrepared - row.prepared === 1 ? " incantesimo" : " incantesimi") + ".</span>"
      : manualPrepared + customPrepared < row.prepared
        ? '<span style="display:block;font-size:14px;font-weight:400;font-style:italic;color:var(--red)">Te ne ' +
          (row.prepared - manualPrepared - customPrepared === 1 ? "manca" : "mancano") + " " +
          (row.prepared - manualPrepared - customPrepared) + " da preparare per completare la lista del livello " + c.level + ".</span>"
        : "") + "</p>" +
  "";
  let anyVisible = false;
  [1, 2, 3, 4, 5].forEach((spellLevel) => {
    const spells = PALADIN_SPELLS.filter((s) => s.level === spellLevel && matches(s));
    if (!spells.length) return;
    anyVisible = true;
    const lockedGroup = c.level < unlockAt(spellLevel);
    h += '<div class="spell-group"><h3><span class="t">Incantesimi di ' + spellLevel + '° livello</span>' +
      '<span class="note' + (lockedGroup ? " locked" : "") + '">' +
      (lockedGroup ? "si sbloccano al livello " + unlockAt(spellLevel) + " da paladino"
        : "sbloccati dal livello " + unlockAt(spellLevel)) + "</span></h3>" +
      '<div class="spell-head" aria-hidden="true"><span class="label c" title="Preparato">Prep.</span>' +
      '<span class="label">Nome</span><span class="label">Scuola</span><span class="label c">C / R</span>' +
      '<span class="label">Note</span></div><ul class="spell-list">' +
      spells.map(spellRow).join("") + "</ul></div>";
  });
  if (!anyVisible) {
    h += '<p class="center muted" style="margin-top:16px;font-size:15px;font-style:italic">Nessun incantesimo corrisponde alla ricerca.</p>';
  }
  h += customSpellsSection();
  return h + "</section>";
}
function spellSummary() {
  const c = C(), r = R();
  const row = progressionFor(c.level);
  const chaMod = abilityMod(c.abilities.cha);
  const preparedSet = new Set(c.preparedSpells);
  const chosen = PALADIN_SPELLS.filter((s) =>
    preparedSet.has(s.name) && !isAlwaysPrepared(s, c.level) && c.level >= unlockAt(s.level)).length +
    c.customSpells.filter((s) => s.prepared).length;
  const alwaysCount = PALADIN_SPELLS.filter((s) => isAlwaysPrepared(s, c.level)).length;
  const remaining = [r.slots1, r.slots2, r.slots3, r.slots4, r.slots5];
  const usable = row.slots.map((total, i) => ({ level: i + 1, total, left: Math.min(remaining[i] || 0, total) }))
    .filter((s) => s.total > 0);
  const castsLeft = usable.reduce((sum, s) => sum + s.left, 0);
  const castsTotal = usable.reduce((sum, s) => sum + s.total, 0);
  const missing = row.prepared - chosen;
  const status = missing > 0
    ? "Scelti ora: " + chosen + " su " + row.prepared + " — te ne " + (missing === 1 ? "manca" : "mancano") + " " + missing + " da preparare"
    : missing < 0
      ? "Scelti ora: " + chosen + " su " + row.prepared + " — " + (-missing) + " oltre il limite, togli " +
        (-missing === 1 ? "un incantesimo" : (-missing) + " incantesimi")
      : "Scelti ora: " + chosen + " su " + row.prepared + " — lista completa";
  return '<section class="spell-summary" aria-label="Quanti incantesimi preparare e usare">' +
    '<h3 class="label spell-summary-title" style="font-size:11.5px"><span class="spell-summary-name">Quanti preparare, quanti usare — livello ' + c.level + "</span>" +
    sectionHelp("Quanti preparare, quanti usare", [
      ["Da preparare", row.prepared + " incantesimi a scelta" +
        (alwaysCount > 0 ? " più " + alwaysCount + " sempre preparati (Giuramento e privilegi, non contano nel numero)" : "") +
        ". " + status + "."],
      ["Da usare (slot)", castsLeft + " su " + castsTotal + " lanci rimasti" +
        (usable.length ? " (" + usable.map((s) => s.left + "/" + s.total + " di " + s.level + "°").join(" · ") + ")" : "") +
        ". Ogni lancio consuma uno slot del livello dell'incantesimo o superiore; gli slot tornano tutti con un riposo lungo."],
      ["Come si calcola", "Dal manuale (SRD 5.2.1 / regole 2024): il numero di incantesimi preparati non si calcola con una formula sul Carisma, ma si legge nella colonna «Incantesimi preparati» della tabella Privilegi del paladino: al livello " +
        c.level + " sono " + row.prepared +
        (c.level === 5 ? " (l'esempio del manuale per il 5° livello dice proprio sei incantesimi di 1° e 2° livello in qualsiasi combinazione)" : "") +
        ". Il Carisma (" + c.abilities.cha + ", modificatore " + signed(chaMod) + ") serve per la CD " + c.spellSaveDc +
        " e il bonus di attacco " + signed(c.spellAttackBonus) + ", non per quanti ne prepari. " +
        "Attenzione alla vecchia formula delle regole 2014 (modificatore di Carisma + metà del livello da paladino, arrotondata per difetto): per Irath darebbe " +
        signed(chaMod) + " + " + Math.floor(c.level / 2) + " = " + Math.max(1, chaMod + Math.floor(c.level / 2)) +
        ", ma non è più la regola in uso: con il manuale 2024/SRD il numero è quello della tabella, cioè " + row.prepared + ". " +
        "Dopo un riposo lungo puoi sostituire un incantesimo preparato con un altro della lista."],
    ]) + "</h3></section>";
}
function spellsTab() {
  const c = C();
  const chaMod = abilityMod(c.abilities.cha);
  return '<div><div class="spell-stats">' +
    '<div class="stat-box">' + inlineText("Caratteristica da incantatore", c.spellAbility, 80, "spell-ability") +
    '<p class="label">Caratteristica da incantatore</p></div>' +
    '<div class="stat-box"><p class="val" style="margin:0">' + signed(chaMod) + '</p><p class="label">Modificatore</p></div>' +
    '<div class="stat-box">' + inlineNumber("CD tiro salvezza dell'incantesimo", c.spellSaveDc, 0, 99, "spell-dc", "num") +
    '<p class="label">CD tiro salvezza</p></div>' +
    '<div class="stat-box"><button type="button" class="val" aria-label="Tira attacco con incantesimo: 1d20 ' +
    signed(c.spellAttackBonus) + '" title="Attacco con incantesimo: tira 1d20 ' + signed(c.spellAttackBonus) +
    '" data-act="roll" data-arg="Attacco con incantesimo" data-bonus="' + c.spellAttackBonus + '">' +
    signed(c.spellAttackBonus) + '</button><p class="label">Bonus di attacco</p></div></div>' +
    spellSummary() +
    '<section class="slots-box" aria-label="Slot incantesimo"><h3 class="label">Slot incantesimo</h3>' +
    slotRows() + "</section>" + spellsSection() + "</div>";
}

/* ---------- Liste modificabili (privilegi, tratti, talenti, resistenze, armi) ---------- */
function listEditor(listKey, title, items, nameLabel, detailLabel, extraLabel, addLabel, emptyText, columns) {
  const editing = ui.listEditing && ui.listEditing.listKey === listKey ? ui.listEditing : null;
  let h = '<section class="pbox list-box" aria-label="' + esc(title) + '"><h3 class="plabel" style="display:flex;align-items:center;justify-content:center;gap:8px">' + esc(title) +
    (editing === null ? plusBtn("list-add", listKey, addLabel) : "") + "</h3>";
  if (columns && items.length) {
    h += '<div aria-hidden="true" style="margin-top:6px;display:none" class="list-cols-head"></div>';
  }
  if (editing !== null) {
    const d = ui.listDraft;
    h += '<form class="inline-form" data-form="list" data-arg="' + listKey + '"><div style="display:flex;flex-direction:column;gap:10px">' +
      '<div><label class="field-label" for="' + listKey + '-name">' + esc(nameLabel) + "</label>" +
      '<input class="field" id="' + listKey + '-name" aria-label="' + esc(nameLabel) + '" maxlength="160" value="' +
      esc(d.name) + '" data-draft="listDraft.name"></div>' +
      (detailLabel ? '<div><label class="field-label" for="' + listKey + '-detail">' + esc(detailLabel) + "</label>" +
        '<input class="field" id="' + listKey + '-detail" aria-label="' + esc(detailLabel) + '" maxlength="300" value="' +
        esc(d.detail) + '" data-draft="listDraft.detail"></div>' : "") +
      (extraLabel ? '<div><label class="field-label" for="' + listKey + '-extra">' + esc(extraLabel) + "</label>" +
        '<input class="field" id="' + listKey + '-extra" aria-label="' + esc(extraLabel) + '" maxlength="600" value="' +
        esc(d.extra) + '" data-draft="listDraft.extra"></div>' : "") +
      "</div>" +
      (ui.listError ? '<p class="form-error" role="alert">' + esc(ui.listError) + "</p>" : "") +
      '<div class="save-bar"><button type="submit" class="btn btn-red">' + icon("check", 15) + " Salva</button>" +
      '<button type="button" class="btn" data-act="list-cancel" data-arg="' + listKey + '">' + icon("x", 14) + " Annulla</button></div></form>";
  }
  if (items.length === 0 && editing === null) {
    h += '<p class="small muted" style="margin:4px 0 0;font-style:italic">' + esc(emptyText) + "</p>";
  }
  h += "<ul>" + items.map((item) =>
    '<li class="list-row"><div class="main"><p class="text"><span class="name">' + esc(item.name) + "</span>" +
    (item.detail ? '<span class="detail"> · ' + esc(item.detail) + "</span>" : "") +
    (item.extra ? '<span class="extra">' + esc(item.extra) + "</span>" : "") + "</p>" +
    '<button type="button" class="ghost-btn" aria-label="Modifica ' + esc(item.name) + '" title="Modifica ' + esc(item.name) +
    '" data-act="list-edit" data-arg="' + listKey + ":" + esc(item.id) + '">' + icon("pencil", 14) + "</button>" +
    '<button type="button" class="ghost-btn" aria-label="Elimina ' + esc(item.name) + '" title="Elimina ' + esc(item.name) +
    '" data-act="list-delete" data-arg="' + listKey + ":" + esc(item.id) + '">' + icon("trash", 14) + "</button></div>" +
    (ui.listConfirmDelete === listKey + ":" + item.id
      ? '<div class="confirm-inline"><span class="q">Eliminare «' + esc(item.name) + '»?</span>' +
        '<button type="button" class="btn btn-red" data-act="list-delete-confirm" data-arg="' + listKey + ":" + esc(item.id) + '">Sì, elimina</button>' +
        '<button type="button" class="btn" data-act="list-delete-cancel">Annulla</button></div>'
      : "") + "</li>").join("") + "</ul>";
  return h + "</section>";
}
function featuresTab() {
  const c = C();
  return '<div><h3 class="actions-section-title">Caratteristiche e tratti' + sectionHelp("Tratti", [["Privilegi di classe","capacità del paladino sbloccate col livello."],["Tratti della specie","capacità del draconide: soffio, scurovisione, volo."],["Talenti","vantaggi speciali scelti o da background, come Sentinella."]]) + '</h3><div class="features-grid">' +
    listEditor("features", "Privilegi di classe", c.features, "Nome del privilegio", "Dettagli / note", null,
      "Aggiungi privilegio", "Nessun privilegio segnato: aggiungi il primo.") +
    listEditor("traits", "Tratti della specie", c.traits, "Nome del tratto", "Dettagli / usi", null,
      "Aggiungi tratto", "Nessun tratto segnato: aggiungi il primo.") +
    listEditor("feats", "Talenti", c.feats, "Nome del talento", "Dettagli / note", null,
      "Aggiungi talento", "Nessun talento segnato: aggiungi il primo.") +
    listEditor("resistances", "Resistenze e immunità", c.resistances, "Resistenza o immunità", "Fonte / note", null,
      "Aggiungi resistenza", "Nessuna resistenza segnata: aggiungi la prima.") +
    "</div></div>";
}

/* ---------- Scheda: tab Inventario (unico, con oggetti magici) ---------- */
function canonicalCategory(item) {
  const c = item.category;
  if (INVENTORY_CATEGORIES.includes(c)) return c;
  if (c === "Cavalcatura e accampamento") return "Accampamento e cavalcatura";
  if (c === "Strumenti ed esplorazione") return "Strumenti";
  if (/acqua santa|razioni/i.test(item.name)) return "Consumabili";
  if (c === "Generali") return /tenda/i.test(item.name) ? "Accampamento e cavalcatura" : "Strumenti";
  return "Altro";
}
function equipmentCategory(item) {
  if (/scudo|cotta|armatura|piastre|elmo/i.test(item.name)) return "Armi e armature";
  if (/pozione|gallette|razioni|acqua santa/i.test(item.name)) return "Consumabili";
  if (/corda|rampino|martello/i.test(item.name)) return "Strumenti";
  return "Altro";
}
function magicStateFor(item) {
  return C().magicItems.find((m) => m.id === item.id) || {
    id: item.id, attuned: item.defaultAttuned || false, bonusIncluded: true,
    chargesUsed: 0, note: item.defaultNote || "",
  };
}
function updateMagic(item, patch) {
  const next = Object.assign({}, magicStateFor(item), patch);
  const exists = C().magicItems.some((m) => m.id === item.id);
  savePatch({ magicItems: exists
    ? C().magicItems.map((m) => (m.id === item.id ? next : m))
    : C().magicItems.concat([next]) });
}
function inventoryRows() {
  const c = C();
  const magicItems = MAGIC_CATALOG.filter((i) => i.kind === "Oggetto magico");
  const magicNames = magicItems.map((i) => normalizeKey(i.name));
  const inventoryNames = new Set(c.inventory.map((i) => normalizeKey(i.name)));
  const isMagicDuplicate = (name) => {
    const n = normalizeKey(name);
    return magicNames.some((m) => n === m || n.startsWith(m) || m.startsWith(n));
  };
  const rows = []
    .concat(c.inventory.map((item) => ({ key: "inv-" + item.id, source: "inventory", item, category: canonicalCategory(item) })))
    .concat(c.equipment
      .filter((item) => !isMagicDuplicate(item.name) && !inventoryNames.has(normalizeKey(item.name)))
      .map((item) => ({ key: "eq-" + item.id, source: "equipment", item, category: equipmentCategory(item) })))
    .concat(magicItems.map((item) => ({ key: "magic-" + item.id, source: "magic", item, category: "Oggetti magici" })));
  const order = new Map(INVENTORY_CATEGORIES.map((cat, i) => [cat, i]));
  return rows.sort((a, b) =>
    (order.get(a.category) - order.get(b.category)) ||
    a.item.name.localeCompare(b.item.name, "it"));
}
function rowQuantity(row) {
  if (row.source === "inventory") return row.item.quantity;
  if (row.source === "equipment") {
    const m = row.item.detail.match(/(\d+)/);
    return m ? Number.parseInt(m[1], 10) : 1;
  }
  return 1;
}
function fmtMoney(value) {
  const rounded = Math.round(value * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded)
    : rounded.toFixed(2).replace(/0$/, "").replace(".", ",");
}
function switchToggle(label, pressed, act, arg) {
  return '<button type="button" class="switch" aria-pressed="' + pressed + '" data-act="' + act +
    '" data-arg="' + esc(arg) + '"><span class="track"><span class="knob"></span></span>' +
    esc(label) + ': <span class="yn">' + (pressed ? "sì" : "no") + "</span></button>";
}
function magicDetail(item) {
  const c = C();
  const st = magicStateFor(item);
  const chaMod = abilityMod(c.abilities.cha);
  const maxCharges = item.charges
    ? (item.charges.max === "carisma" ? Math.max(1, chaMod) : item.charges.max) : 0;
  const remaining = Math.max(0, maxCharges - st.chargesUsed);
  let h = '<div class="magic-detail"><p class="type">' + esc(item.typeLine) + "</p>" +
    '<p class="rarity">Rarità: ' + esc(item.rarity) + (item.attunement ? " · " + esc(item.attunement) : "") + "</p>" +
    '<p class="desc">' + esc(item.description) + "</p>" +
    (MAGIC_USAGE[item.id]
      ? '<p class="desc"><strong>Come si usa:</strong> ' + esc(MAGIC_USAGE[item.id]) + "</p>"
      : "");
  if (item.bonuses.length) {
    h += '<h4 class="bonus">Bonus ed effetti</h4><ul>' +
      item.bonuses.map((b) => "<li>" + esc(b) + "</li>").join("") + "</ul>";
  }
  if (item.maluses.length) {
    h += '<h4 class="malus">Malus</h4><ul>' +
      item.maluses.map((m) => "<li>" + esc(m) + "</li>").join("") + "</ul>";
  }
  if (item.charges) {
    let pipsHtml = '<span class="pips" role="group" aria-label="' + esc(item.charges.label) + ": " +
      remaining + " su " + maxCharges + ' rimaste">';
    for (let i = 0; i < maxCharges; i++) {
      const filled = i < remaining;
      pipsHtml += diamond(filled,
        item.charges.label + ": imposta a " + (filled ? i : i + 1) + " rimaste",
        "magic-charges", item.id + ":" + (maxCharges - (filled ? i : i + 1)), 14, false);
    }
    pipsHtml += '<span class="count" style="font-weight:600">' + remaining + "/" + maxCharges + "</span></span>";
    h += '<div class="charges-row"><p class="info"><strong>' + esc(item.charges.label) + "</strong>" +
      '<span class="sub">Si ricarica con un riposo ' + item.charges.recharge +
      (item.charges.max === "carisma" ? " · modificatore di Carisma " + signed(chaMod) : "") + ".</span></p>" +
      pipsHtml + "</div>";
  }
  h += '<div class="toggle-row">' +
    (item.attunement ? switchToggle("Sintonizzato", st.attuned, "magic-attuned", item.id) : "") +
    switchToggle("Bonus già incluso nella scheda", st.bonusIncluded, "magic-bonus", item.id) + "</div>";
  h += '<div style="margin-top:6px"><label class="field-label" for="magic-note-' + item.id + '">Nota</label>' +
    '<textarea class="field" id="magic-note-' + item.id + '" aria-label="Nota su ' + esc(item.name) +
    '" title="Nota — tocca per modificare" maxlength="1000" rows="' + (st.note.length > 90 ? 3 : 2) +
    '" placeholder="Appunti su questo oggetto…" data-commit="magic-note:' + item.id + '">' +
    esc(st.note) + "</textarea></div>";
  return h + "</div>";
}
function inventoryTab() {
  const c = C();
  const coins = c.coins;
  const chaMod = abilityMod(c.abilities.cha);
  const rows = inventoryRows();
  const q = ui.invQuery.trim().toLowerCase();
  const visible = rows.filter((row) => {
    if (ui.invFilter !== "Tutti" && row.category !== ui.invFilter) return false;
    if (!q) return true;
    const d = itemDescription(row.item.name);
    const haystack = (row.item.name + " " + row.category + " " +
      (d ? d.title + " " + d.desc + " " + d.uso : "")).toLowerCase();
    return haystack.includes(q);
  });
  const countFor = (cat) => cat === "Tutti" ? rows.length : rows.filter((r) => r.category === cat).length;
  const visibleGroups = INVENTORY_CATEGORIES.map((category) => ({
    category,
    rows: visible.filter((row) => row.category === category),
  })).filter((group) => group.rows.length > 0);
  const coin = (key, abbr, label, prominent) =>
    '<label class="coin' + (prominent ? " prominent" : "") + '"><span class="abbr">' + abbr + "</span>" +
    '<input aria-label="' + esc(label) + '" title="' + esc(label) + ' — tocca per modificare" type="text" inputmode="numeric" value="' +
    fmt(coins[key]) + '" data-commit="coin:' + key + '"></label>';
  let h = '<section class="inventory" aria-label="Inventario">' +
    searchFilterHeading("inventario", "inventario",
      '<h2 class="inventory-title">Inventario' +
        sectionHelp("Inventario", [["Inventario","tutto ciò che porti: armi, armature, oggetti magici e consumabili."],["Sintonizzazione","alcuni oggetti magici vanno sintonizzati per usarne i poteri (massimo 3)."],["Monete","10 monete d'argento = 1 d'oro; 10 di rame = 1 d'argento."]]) +
        "</h2>",
      '<div class="inv-toolbar" style="flex:1"><label class="search-wrap">' + icon("search", 15) +
        '<input class="search-input" type="search" aria-label="Cerca un oggetto nell\'inventario" placeholder="Cerca un oggetto…" value="' +
        esc(ui.invQuery) + '" data-search="invQuery"></label></div>', 
      '<div class="inv-filters" role="group" aria-label="Filtra l\'inventario per categoria">' +
        ["Tutti"].concat(INVENTORY_CATEGORIES).map((cat) =>
          '<button type="button" class="inv-filter' + (ui.invFilter === cat ? " active" : "") +
          '" aria-pressed="' + (ui.invFilter === cat) + '" data-act="inv-filter" data-arg="' + esc(cat) + '">' +
          esc(cat) + ' <span class="n">(' + countFor(cat) + ")</span></button>").join("") + "</div>",
      { forceOpen: !!ui.invQuery, filtersAlwaysOpen: true, active: ui.invFilter !== "Tutti", add: plusBtn("inv-add", "", "Aggiungi oggetto") }) +
    '<section class="coins" aria-label="Monete"><div class="coins-gold">' +
    coin("gold", "MO", "Monete d'oro", true) +
    '<span class="gold-label">monete d\'oro</span></div><div class="others">' +
    '<div>' + coin("platinum", "MP", "Monete di platino") + '<p class="coin-name">Platino</p></div>' +
    '<div>' + coin("electrum", "ME", "Monete di electrum") + '<p class="coin-name">Electrum</p></div>' +
    '<div>' + coin("silver", "MA", "Monete d'argento") + '<p class="coin-name">Argento</p></div>' +
    '<div>' + coin("copper", "MR", "Monete di rame") + '<p class="coin-name">Rame</p></div>' +
    "</div></section>" +
    '<p class="inv-summary" role="status"><span>Oggetti mostrati: <strong>' + visible.length + "</strong> di " + rows.length +
    '</span><span class="inv-summary-cat">' + esc(ui.invFilter === "Tutti" ? "Tutte le categorie" : ui.invFilter) + "</span></p>";
  if (visible.length === 0) {
    h += '<p class="center muted" style="padding:16px 0;font-size:14.5px">Nessun oggetto' +
      (ui.invFilter !== "Tutti" ? " in «" + esc(ui.invFilter) + "»" : "") +
      (q ? " per «" + esc(ui.invQuery.trim()) + "»" : "") + ".</p>";
  }
  h += '<div class="inv-groups">' + visibleGroups.map((group) =>
    '<section class="inv-group" aria-label="' + esc(group.category) + '">' +
    '<h3 class="inv-group-title"><span>' + esc(group.category) + '</span><span class="inv-group-count">' +
    group.rows.length + (group.rows.length === 1 ? " oggetto" : " oggetti") + "</span></h3>" +
    '<ul class="inv-list">' + group.rows.map((row, rowIndex) => {
    const name = row.item.name;
    const quantity = rowQuantity(row);
    const isPlate = /armatura a piastre/i.test(name);
    const description = row.source === "magic" ? null : itemDescription(name);
    const open = ui.invOpen === row.key;
    const magicState = row.source === "magic" ? magicStateFor(row.item) : null;
    const maxCharges = row.source === "magic" && row.item.charges
      ? (row.item.charges.max === "carisma" ? Math.max(1, chaMod) : row.item.charges.max) : 0;
    const noteValue = row.source === "inventory" ? row.item.note
      : row.source === "equipment" ? row.item.extra : (magicState ? magicState.note : "");
    let rowHtml = '<li class="inv-row' + (rowIndex % 2 === 1 ? " alt" : "") + '"><div class="inv-flex">';
    rowHtml += '<div class="inv-name-wrap">' +
      (row.source === "magic" ? '<span class="gem">' + icon("gem", 15) + "</span>" : "") +
      '<div class="inv-name-col">';
    if (row.source === "magic") {
      rowHtml += '<button type="button" class="inv-name-btn" aria-expanded="' + open +
        '" aria-label="' + (open ? "Chiudi" : "Apri") + " la scheda di " + esc(name) +
        '" data-act="inv-open" data-arg="' + row.key + '"><span class="inv-item-name">' + esc(name) + "</span>" +
        '<span style="display:inline-flex;transition:transform .15s;' + (open ? "transform:rotate(180deg)" : "") + '">' +
        icon("chevron", 16) + "</span></button>";
    } else {
      rowHtml += '<span class="inv-name-edit">' +
        inlineText("Nome dell'oggetto " + name, name, 160,
          "inv-name:" + row.source + ":" + row.item.id, "inv-item-name", true) +
        '<button type="button" class="icon-btn" aria-expanded="' + open +
        '" aria-label="' + (open ? "Chiudi" : "Apri") + " la descrizione di " + esc(name) +
        '" title="Descrizione dal manuale: ' + esc(name) + '" data-act="inv-open" data-arg="' +
        row.key + '"><span style="display:inline-flex;transition:transform .15s;' +
        (open ? "transform:rotate(180deg)" : "") + '">' + icon("chevron", 17) + "</span></button></span>";
    }
    const detailText = [
      row.source === "magic" ? row.item.rarity : "",
      row.source === "magic" && row.item.charges && magicState
        ? "cariche " + Math.max(0, maxCharges - magicState.chargesUsed) + "/" + maxCharges : "",
      isPlate ? "CA base 18 · pesante · Forza 15" : "",
    ].filter(Boolean).join(" · ");
    if (detailText) rowHtml += '<span class="inv-cat">' + esc(detailText) + "</span>";
    rowHtml += "</div></div>";
    rowHtml += '<div class="inv-qty"><span class="label">Quantità</span>' +
      (row.source === "magic"
        ? '<span style="font-size:16px;font-weight:700;color:#1a1a1a">×1</span>'
        : '<span class="qty-box">' +
          '<button type="button" aria-label="Diminuisci la quantità di ' + esc(name) + '" data-act="inv-qty" data-arg="' +
          row.source + ":" + row.item.id + ':-1"' + (quantity <= 0 ? " disabled" : "") + ">" + icon("minus", 14) + "</button>" +
          inlineNumber("Quantità di " + name, quantity, 0, 99999, "inv-qty-value:" + row.source + ":" + row.item.id) +
          '<button type="button" aria-label="Aumenta la quantità di ' + esc(name) + '" data-act="inv-qty" data-arg="' +
          row.source + ":" + row.item.id + ':1">' + icon("plus", 14) + "</button></span>") + "</div>";
    rowHtml += '<div class="inv-value"><span class="label">Valore unitario</span>' +
      (row.source === "inventory"
        ? '<span style="display:inline-flex;align-items:center">' +
          '<span class="decimal"><input aria-label="Valore unitario in monete d\'oro di ' + esc(name) +
          '" title="Valore unitario in monete d\'oro di ' + esc(name) + ' — tocca per modificare" type="text" inputmode="decimal" value="' +
          fmtMoney(row.item.unitGold) + '" data-commit="inv-gold:' + row.item.id + '"><span class="suffix">mo</span></span>' +
          '<span class="decimal"><input aria-label="Valore unitario in monete d\'argento di ' + esc(name) +
          '" title="Valore unitario in monete d\'argento di ' + esc(name) + ' — tocca per modificare" type="text" inputmode="decimal" value="' +
          fmtMoney(row.item.unitSilver) + '" data-commit="inv-silver:' + row.item.id + '"><span class="suffix">ma</span></span></span>'
        : '<span style="font-size:15px;font-weight:600;color:#555">—</span>') + "</div>";
    rowHtml += '<div class="inv-state">';
    if (row.source === "magic") {
      rowHtml += row.item.attunement && magicState
        ? '<button type="button" class="state-toggle' + (magicState.attuned ? " on" : "") +
          '" aria-pressed="' + magicState.attuned + '" aria-label="Sintonizzato" data-act="magic-attuned" data-arg="' +
          row.item.id + '">' + (magicState.attuned ? icon("check", 12) : "") + "Sintonizzato</button>"
        : '<span style="font-size:15px;font-weight:600;color:#555">—</span>';
    } else {
      rowHtml += '<button type="button" class="state-toggle' + (row.item.equipped ? " on" : "") +
        '" aria-pressed="' + row.item.equipped + '" aria-label="' + (isPlate ? "Indossata" : "Indossato") +
        '" data-act="inv-equipped" data-arg="' + row.source + ":" + row.item.id + '">' +
        (row.item.equipped ? icon("check", 12) : "") + (isPlate ? "Indossata" : "Indossato") + "</button>";
    }
    rowHtml += "</div>";
    rowHtml += '<div class="inv-note"><span class="label inv-note-label">Note</span>' +
      (row.source === "magic"
        ? '<span class="magic-note" title="' + esc(noteValue) + '">' + esc(noteValue || "Scheda completa: tocca il nome") + "</span>"
        : '<textarea aria-label="Note su ' + esc(name) + '" title="Note — tocca per modificare" maxlength="600" rows="2" placeholder="Note…" data-commit="inv-note:' + row.source + ":" + row.item.id + '">' +
          esc(noteValue) + "</textarea>") + "</div>";
    rowHtml += '<div class="inv-delete">' +
      (row.source !== "magic"
        ? '<button type="button" aria-label="Elimina ' + esc(name) + ' dall\'inventario" title="Elimina ' + esc(name) +
          '" data-act="inv-delete" data-arg="' + row.key + '">' + icon("trash", 17) + "</button>"
        : "") + "</div></div>";
    if (ui.invConfirmDelete === row.key && row.source !== "magic") {
      rowHtml += '<div class="confirm-inline"><span class="q">Eliminare «' + esc(name) + '»?</span>' +
        '<button type="button" class="btn btn-red" data-act="inv-delete-confirm" data-arg="' +
        row.source + ":" + row.item.id + '">Sì, elimina</button>' +
        '<button type="button" class="btn" data-act="inv-delete-cancel">Annulla</button></div>';
    }
    if (open && row.source === "magic") rowHtml += magicDetail(row.item);
    if (open && row.source !== "magic") {
      if (description) {
        rowHtml += '<div class="magic-detail"><p class="type">' + esc(description.type) + "</p>" +
          '<p class="desc">' + esc(description.desc) + "</p>" +
          '<p class="desc"><strong>Come si usa:</strong> ' + esc(description.uso) + "</p>" +
          '<p class="small muted" style="margin-top:8px">' + esc(description.facts) +
          " · Descrizione dal manuale SRD 5.2.1</p>" +
          (isPlate
            ? '<p class="small muted">La CA in scheda resta ' + c.armorClass +
              (c.armorNote ? " (" + esc(c.armorNote) + ")" : "") +
              ": segnare «Indossata» non la cambia automaticamente.</p>"
            : "") + "</div>";
      } else {
        rowHtml += '<div class="magic-detail"><p class="desc" style="margin-top:0">' +
          "Nessuna descrizione dal manuale per «" + esc(name) + "»: è un oggetto aggiunto a mano. " +
          "Scrivi cosa fa e come si usa nel campo Note di questa riga.</p></div>";
      }
    }
    return rowHtml + "</li>";
    }).join("") + "</ul></section>").join("") + "</div>";
  if (ui.invAdding) {
    const d = ui.invDraft;
    h += '<form class="inline-form" data-form="inventory-add" style="margin-top:12px"><div class="form-grid two">' +
      '<div><label class="field-label" for="inv-new-name">Nome dell\'oggetto</label>' +
      '<input class="field" id="inv-new-name" aria-label="Nome del nuovo oggetto" maxlength="160" value="' +
      esc(d.name) + '" data-draft="invDraft.name"></div>' +
      '<div><label class="field-label" for="inv-new-category">Categoria</label>' +
      '<select class="field" id="inv-new-category" aria-label="Categoria del nuovo oggetto" data-draft="invDraft.category">' +
      INVENTORY_CATEGORIES.map((cat) => '<option value="' + esc(cat) + '"' +
        (d.category === cat ? " selected" : "") + ">" + esc(cat) + "</option>").join("") + "</select></div>" +
      '<div><label class="field-label" for="inv-new-qty">Quantità</label>' +
      '<input class="field" id="inv-new-qty" aria-label="Quantità del nuovo oggetto" type="number" inputmode="numeric" min="0" max="99999" value="' +
      esc(d.quantity) + '" data-draft="invDraft.quantity"></div>' +
      '<div class="form-grid two" style="gap:8px">' +
      '<div><label class="field-label" for="inv-new-gold">Valore unitario (mo)</label>' +
      '<input class="field" id="inv-new-gold" aria-label="Valore unitario in monete d\'oro" type="text" inputmode="decimal" placeholder="0" value="' +
      esc(d.gold) + '" data-draft="invDraft.gold"></div>' +
      '<div><label class="field-label" for="inv-new-silver">Valore unitario (ma)</label>' +
      '<input class="field" id="inv-new-silver" aria-label="Valore unitario in monete d\'argento" type="text" inputmode="decimal" placeholder="0" value="' +
      esc(d.silver) + '" data-draft="invDraft.silver"></div></div>' +
      '<div style="grid-column:1/-1"><label class="field-label" for="inv-new-note">Note</label>' +
      '<input class="field" id="inv-new-note" aria-label="Note sul nuovo oggetto" maxlength="600" value="' +
      esc(d.note) + '" data-draft="invDraft.note"></div></div>' +
      (ui.invError ? '<p class="form-error" role="alert">' + esc(ui.invError) + "</p>" : "") +
      '<div class="save-bar"><button type="submit" class="btn btn-red">' + icon("check", 14) + " Aggiungi all'inventario</button>" +
      '<button type="button" class="btn" data-act="inv-add-cancel">' + icon("x", 14) + " Annulla</button></div></form>";
  } else {

  }
  return h + "</section>";
}

/* ---------- Scheda: tab Background e titolo ---------- */
function titleField(label, value, commit, rows, placeholder) {
  const cls = "field";
  return '<div><span class="field-label">' + esc(label) + "</span>" +
    (rows
      ? '<textarea class="' + cls + '" aria-label="' + esc(label) + '" title="' + esc(label) +
        ' — tocca per modificare" rows="' + rows + '" placeholder="' + esc(placeholder || "") +
        '" data-commit="' + esc(commit) + '">' + esc(value) + "</textarea>"
      : '<input class="' + cls + '" aria-label="' + esc(label) + '" title="' + esc(label) +
        ' — tocca per modificare" placeholder="' + esc(placeholder || "") + '" value="' + esc(value) +
        '" data-commit="' + esc(commit) + '">') + "</div>";
}
function titleSection() {
  const title = C().title;
  let h = '<section class="title-section" aria-label="Titolo di Irath"><h3>Titolo</h3>' +
    inlineText("Titolo completo", title.full, 160, "title:full", "title-full", true) +
    '<div class="title-grid">' +
    titleField("Affisso (prefisso)", title.prefix, "title:prefix") +
    titleField("Suffisso", title.suffix, "title:suffix") +
    titleField("Bonus" + (title.prefix ? " (" + title.prefix + ")" : ""), title.prefixEffect, "title:prefixEffect", 3) +
    titleField("Malus" + (title.suffix ? " (" + title.suffix + ")" : ""), title.suffixEffect, "title:suffixEffect", 3) +
    "</div>" +
    '<div style="margin-top:10px">' +
    titleField("Descrizione del titolo", title.description, "title:description", 2, "Origine e significato del titolo…") +
    "</div>" +
    '<div class="title-history"><div class="head"><h4 class="label" style="font-size:11px">Storico dei titoli' +
    (title.history.length ? " (" + title.history.length + ")" : "") + "</h4>" +
    '<button type="button" class="btn" data-act="title-archive">' + icon("plus", 13) + " Archivia il titolo attuale</button></div>";
  if (title.history.length === 0) {
    h += '<p class="small muted" style="margin:4px 0 0">Nessun titolo precedente: quando il titolo cambia, archivia qui quello attuale.</p>';
  } else {
    h += "<ul>" + title.history.map((entry) =>
      "<li><div style=\"display:flex;flex-wrap:wrap;align-items:center;gap:8px\">" +
      '<span style="flex:1;min-width:0;font-size:15px;font-weight:600">' + esc(entry.full || "Titolo senza nome") + "</span>" +
      '<button type="button" class="btn btn-outline-red" data-act="title-use" data-arg="' + esc(entry.id) + '">Usa questo titolo</button>' +
      '<button type="button" class="ghost-btn" aria-label="Elimina dallo storico il titolo ' + esc(entry.full || "senza nome") +
      '" title="Elimina dallo storico" data-act="title-delete" data-arg="' + esc(entry.id) + '">' + icon("trash", 14) + "</button></div>" +
      (ui.titleConfirmDelete === entry.id
        ? '<div class="confirm-inline"><span class="q">Eliminare «' + esc(entry.full || "questo titolo") + '» dallo storico?</span>' +
          '<button type="button" class="btn btn-red" data-act="title-delete-confirm" data-arg="' + esc(entry.id) + '">Sì, elimina</button>' +
          '<button type="button" class="btn" data-act="title-delete-cancel">Annulla</button></div>'
        : "") +
      '<div class="title-grid" style="margin-top:6px">' +
      titleField("Titolo completo (storico)", entry.full, "title-history:" + entry.id + ":full") +
      titleField("Nota (storico)", entry.note, "title-history:" + entry.id + ":note", 0, "Quando e perché è cambiato…") +
      titleField("Affisso (storico)", entry.prefix, "title-history:" + entry.id + ":prefix") +
      titleField("Suffisso (storico)", entry.suffix, "title-history:" + entry.id + ":suffix") +
      titleField("Bonus (storico)", entry.bonus, "title-history:" + entry.id + ":bonus", 2) +
      titleField("Malus (storico)", entry.malus, "title-history:" + entry.id + ":malus", 2) +
      "</div>" +
      '<div style="margin-top:8px">' +
      titleField("Descrizione (storico)", entry.description, "title-history:" + entry.id + ":description", 2) +
      "</div></li>").join("") + "</ul>";
  }
  return h + "</div></section>";
}
function backgroundTab() {
  const c = C();
  const field = (label, commit, value, maxLength) =>
    '<div class="bg-field"><p class="label">' + esc(label) + "</p>" +
    inlineText(label, value, maxLength, commit, "", true) + "</div>";
  return '<div class="background-grid">' +
    '<img class="portrait" src="' + window.IRATH_ASSETS.ritratto + '" alt="' + esc(c.title.full) +
    ' in armatura, spada luminosa levata e gemma solare nell\'orbita">' +
    '<div style="min-width:0">' + titleSection() +
    '<div class="bg-fields" style="margin-top:8px">' +
    field("Nome del personaggio", "bg:name", c.name, 120) +
    field("Specie", "bg:species", c.species, 120) +
    field("Background", "bg:background", c.background, 120) +
    field("Classe", "bg:className", c.className, 120) +
    field("Sottoclasse", "bg:subclass", c.subclass, 160) +
    field("Allineamento", "bg:alignment", c.alignment, 120) +
    field("Taglia", "bg:size", c.size, 60) +
    field("Divinità", "bg:deity", c.deity || "", 200) +
    "</div>" +
    '<div style="margin-top:12px"><p class="label">Aspetto</p>' +
    '<textarea class="field" aria-label="Aspetto e descrizione" title="Aspetto e descrizione — tocca per modificare" rows="5" maxlength="4000" data-commit="appearance">' +
    esc(c.appearance) + "</textarea></div>" +
    '<button type="button" class="btn btn-outline-red" style="margin-top:12px" data-act="open-manage">' +
    icon("pencil", 13) + " Gestisci tutta la scheda</button>" +
    "</div></div>";
}
/* ---------- Famiglio: Fido destriero (Trova cavalcatura, liv. 5) ---------- */
const FAMILIAR_BONUS = {
  celestiale: { name: "Tocco guaritore",
    text: "Azione bonus (ricarica dopo un riposo lungo): una creatura entro 1,5 m recupera 2d8 + livello dello slot PF." },
  folletto: { name: "Passo fatato",
    text: "Azione bonus (ricarica dopo un riposo lungo): la cavalcatura si teletrasporta con il cavaliere in uno spazio libero entro 18 m." },
  immondo: { name: "Sguardo letale",
    text: "Azione bonus (ricarica dopo un riposo lungo): una creatura entro 18 m che la cavalcatura vede tira su Saggezza contro la CD incantesimi di Irath o è Spaventata fino alla fine del suo prossimo turno." },
};
const FAMILIAR_FORMS = [
  { form: "Cavallo da guerra", speed: "18 m" },
  { form: "Cavallo da tiro", speed: "12 m" },
  { form: "Alce", speed: "18 m" },
  { form: "Cammello", speed: "15 m" },
  { form: "Lupo feroce", speed: "15 m" },
  { form: "Orso bruno", speed: "12 m" },
];
function familiarTab() {
  const c = C(), r = R();
  const fam = c.familiar || defaultFamiliar();
  const slots = [r.slots1, r.slots2, r.slots3, r.slots4, r.slots5];
  const bonus = FAMILIAR_BONUS[fam.creatureType];
  const displayName = fam.name.trim() || "Cavalcatura ultraterrena";
  const field = (label, inner) => '<div><p class="label" style="font-size:11px">' + label + "</p>" + inner + "</div>";
  let h = '<div class="familiar">';
  h += '<section class="fam-state" aria-label="Stato del famiglio"><h3>' + icon("sparkles", 17) +
    " Fido destriero — " + esc(displayName) + sectionHelp("Famiglio", [["Fido destriero","evocazione del paladino dal livello 5: 1 lancio gratuito per riposo lungo, poi consuma uno slot."],["Valori","CA 10 + livello dello slot; PF 5 + 10 per livello dello slot."]]) +
    ' <span class="fam-badge' + (fam.summoned ? " on" : "") + '">' +
    (fam.summoned ? "Evocato" : "Non evocato") + "</span></h3>" +
    '<p>Dal livello 5 da paladino, <strong>Trova cavalcatura</strong> (2° livello) è ' +
    "<strong>sempre preparato</strong> (privilegio Fido destriero, SRD 5.2.1). " +
    "Nome, forma e tipo restano modificabili qui sotto.</p>" +
    '<div class="fam-controls"><label class="fam-slot">Slot per evocarla ' +
    '<select aria-label="Livello dello slot usato per evocare la cavalcatura" data-commit="familiar-slot">' +
    [2, 3, 4, 5].map((lvl) => '<option value="' + lvl + '"' + (fam.slotLevel === lvl ? " selected" : "") +
      ">" + lvl + "° livello (" + (slots[lvl - 1] || 0) + " rimasti)</option>").join("") +
    "</select></label>" +
    (fam.summoned
      ? '<button type="button" class="btn btn-outline-red" data-act="familiar-dismiss">Segna scomparsa</button>'
      : '<button type="button" class="btn btn-red" data-act="familiar-summon">Evoca (consuma lo slot)</button>') +
    '<button type="button" class="btn" data-act="familiar-base">Valori base slot ' + fam.slotLevel + "°</button></div>" +
    (ui.familiarNotice ? '<p role="status" class="fam-notice">' + esc(ui.familiarNotice) + "</p>" : "") +
    "</section>";

  h += '<section class="fam-sheet" aria-label="Scheda del destriero">' +
    '<p class="label" style="font-size:11px">Forma a scelta rapida</p><div class="chip-row" style="margin:6px 0">' +
    FAMILIAR_FORMS.map((preset) =>
      '<button type="button" class="chip' + (fam.form === preset.form ? " active" : "") +
      '" aria-pressed="' + (fam.form === preset.form) + '" data-act="familiar-form" data-arg="' +
      esc(preset.form) + '">' + esc(preset.form) + "</button>").join("") + "</div>" +
    '<p class="small muted">L\'aspetto è a scelta; CA (10 + slot) e PF (5 + 10 × slot) sono quelli della cavalcatura ultraterrena.</p>' +
    '<div class="fam-image-row">' +
    (fam.image
      ? '<img class="fam-image" src="' + fam.image + '" alt="Immagine di ' + esc(displayName) + '">'
      : '<p class="small muted">Nessuna immagine del destriero: caricala dal dispositivo.</p>') +
    '<span class="sessione-btns"><label class="btn btn-outline-red file-btn">' +
    (fam.image ? "Sostituisci immagine" : "Carica immagine") +
    '<input type="file" accept="image/*" aria-label="Carica l\'immagine del destriero" hidden data-familiar-file></label>' +
    (fam.image ? '<button type="button" class="btn" data-act="familiar-image-remove">Rimuovi immagine</button>' : "") +
    "</span></div>" +
    '<div class="fam-grid3">' +
    field("Nome", inlineText("Nome del destriero", fam.name, 120, "familiar-name", "fam-input", true)) +
    field("Forma scelta", inlineText("Forma del destriero, per esempio cavallo o lupo feroce", fam.form, 120, "familiar-form", "fam-input", true)) +
    '<div><label class="label" style="font-size:11px" for="fam-type">Tipo di creatura</label>' +
    '<select id="fam-type" aria-label="Tipo di creatura del destriero" data-commit="familiar-type">' +
    '<option value=""' + (fam.creatureType === "" ? " selected" : "") + ">Da scegliere</option>" +
    ["celestiale", "folletto", "immondo"].map((t) =>
      '<option value="' + t + '"' + (fam.creatureType === t ? " selected" : "") + ">" +
      t.charAt(0).toUpperCase() + t.slice(1) + "</option>").join("") +
    "</select></div></div>";

  h += '<div class="fam-grid4">' +
    '<div class="stat-box">' + inlineNumber("Classe Armatura del destriero", fam.armorClass, 0, 99, "familiar-ca", "fam-big") +
    '<p class="label">Classe Armatura</p></div>' +
    '<div class="stat-box"><p class="fam-hp">' +
    inlineNumber("Punti Ferita attuali del destriero", fam.hpCurrent, 0, 999, "familiar-hp", "fam-big") +
    '<span aria-hidden="true" style="color:#9a9a9a">/</span>' +
    inlineNumber("Punti Ferita massimi del destriero", fam.hpMax, 1, 999, "familiar-hpmax", "fam-mid") +
    '</p><p class="label">' + icon("heart", 12) + ' Punti Ferita</p><span class="fam-hp-btns">' +
    [-5, -1, 1, 5].map((d) => '<button type="button" class="lay-btn" aria-label="' +
      (d < 0 ? "Danni " : "Guarigione ") + Math.abs(d) + ' PF al destriero" data-act="familiar-hp-delta" data-arg="' +
      d + '">' + (d > 0 ? "+" + d : "−" + Math.abs(d)) + "</button>").join("") +
    "</span></div>" +
    '<div class="stat-box">' + inlineText("Velocità del destriero", fam.speed, 80, "familiar-speed", "fam-speed") +
    '<p class="label">Velocità</p></div>' +
    '<div class="stat-box"><button type="button" class="fam-init" aria-label="Tira iniziativa del destriero: 1d20 ' +
    signed(c.initiative) + ', stessa iniziativa di Irath" data-act="roll" data-arg="' +
    esc("Iniziativa: " + displayName) + '" data-bonus="' + c.initiative + '">' +
    icon("dices", 16) + " " + signed(c.initiative) + '</button><p class="label">Iniziativa (come Irath)</p></div></div>';

  h += '<div class="fam-abilities">' + ABILITIES.map((a) => {
    const score = fam.abilities[a.key];
    const mod = abilityMod(score);
    return '<div class="stat-box"><p class="label" style="font-size:10px">' + a.name + "</p>" +
      '<button type="button" class="fam-mod" aria-label="Tira una prova di ' + a.name +
      " del destriero: 1d20 " + signed(mod) + '" data-act="roll" data-arg="' +
      esc(displayName + ": prova di " + a.name) + '" data-bonus="' + mod + '">' + signed(mod) + "</button>" +
      inlineNumber("Punteggio di " + a.name + " del destriero", score, 1, 40, "familiar-ability:" + a.key, "fam-score") +
      "</div>";
  }).join("") + "</div>";

  h += '<div style="margin-top:12px"><p class="label" style="font-size:11px">Sensi e legame telepatico</p>' +
    inlineText("Sensi del destriero e legame telepatico", fam.senses, 300, "familiar-senses", "fam-input", true) + "</div>";

  const area = (label, key, value) =>
    '<div><label class="label" style="font-size:11px" for="fam-' + key + '">' + label + "</label>" +
    '<textarea class="field fam-area" id="fam-' + key + '" aria-label="' + label +
    '" maxlength="2000" rows="3" data-commit="familiar-' + key + '">' + esc(value) + "</textarea></div>";
  h += '<div class="fam-areas">' + area("Tratti", "traits", fam.traits) +
    area("Azioni e attacchi", "actions", fam.actions) + "</div>";

  h += '<div class="fam-bonus"><div class="info"><p class="name">' +
    (bonus ? "Azione bonus: " + bonus.name : "Azione bonus speciale") + '</p><p class="desc">' +
    esc(bonus ? bonus.text :
      "Scegli il tipo di creatura: celestiale, folletto e immondo hanno un'azione bonus diversa, che si ricarica dopo un riposo lungo.") +
    "</p></div>" +
    diamond(!fam.bonusActionUsed, fam.bonusActionUsed
      ? "Azione bonus del famiglio usata: tocca per ripristinarla"
      : "Azione bonus del famiglio disponibile: tocca per segnarla usata",
      "familiar-bonus", "", 14, false) +
    '<span class="small" style="color:#555">' + (fam.bonusActionUsed ? "usata" : "disponibile") + "</span>" +
    '<span class="small" style="color:#555">' + icon("moon", 13) + " ricarica: riposo lungo</span></div>";

  h += '<div style="margin-top:12px">' + area("Note sul destriero", "notes", fam.notes) + "</div></section>";

  h += '<section class="fam-rules" aria-label="Regole di Fido destriero">' +
    '<h3 class="actions-section-title">Come funziona (riassunto)</h3><ul>' +
    "<li><strong>Evocazione:</strong> azione, gittata 9 m, componenti V e S. Appare in uno spazio libero entro gittata come animale Grande a tua scelta; se ne hai già una evocata, la nuova la sostituisce. Non più di una alla volta.</li>" +
    "<li><strong>Valori base:</strong> CA 10 + livello dello slot, PF 5 + 10 per livello dello slot, velocità 18 m (volo 18 m solo con slot di 4° livello o superiore).</li>" +
    "<li><strong>Legame:</strong> telepatia entro 1,5 km solo con te; obbedisce ai tuoi comandi ed è un alleato per te e per i tuoi compagni.</li>" +
    "<li><strong>Combattimento:</strong> stessa iniziativa di Irath; in sella la guidi come cavalcatura controllata. Se Irath è Incapacitato, agisce subito dopo di lui, indipendente, proteggendolo.</li>" +
    "<li><strong>Scomparsa:</strong> a 0 PF o se Irath muore, scompare lasciando gli oggetti che indossava o trasportava. Richiamarla richiede un nuovo lancio: puoi scegliere la stessa cavalcatura o una diversa.</li>" +
    "<li><strong>Schianto ultraterreno:</strong> colpisce con il bonus di attacco con incantesimo di Irath (" +
    signed(c.spellAttackBonus) + "), portata 1,5 m, danni 1d8 + livello dello slot del tipo legato alla creatura scelta.</li></ul>" +
    '<button type="button" class="btn btn-outline-red" aria-label="Tira per colpire con lo Schianto ultraterreno del destriero: 1d20 ' +
    signed(c.spellAttackBonus) + '" data-act="roll" data-arg="' + esc("Schianto ultraterreno: " + displayName) +
    '" data-bonus="' + c.spellAttackBonus + '">' + icon("dices", 14) +
    " Tira Schianto ultraterreno " + signed(c.spellAttackBonus) + "</button>" +
    '<button type="button" class="btn" style="margin-left:8px" aria-label="Tira i danni dello Schianto ultraterreno del destriero: 1d8 + ' +
    fam.slotLevel + '" data-act="damage-roll" data-arg="' + esc("Danni Schianto ultraterreno: " + displayName) +
    '" data-damage="1d8 + ' + fam.slotLevel + '">' + icon("dices", 14) +
    " Danni 1d8 + " + fam.slotLevel + "</button></section>";
  return h + "</div>";
}
function saveFamiliar(patch, notice) {
  const fam = Object.assign({}, C().familiar || defaultFamiliar(), patch);
  if (notice !== undefined) ui.familiarNotice = notice;
  savePatch({ familiar: fam });
}

/* Tab Riposi: riposo breve e riposo lungo spiegati e funzionanti, con lo
   stato attuale delle risorse. Stessi effetti dei vecchi pulsanti. */
function restsTab() {
  const c = C(), r = R();
  const row = progressionFor(c.level);
  const conMod = abilityMod(c.abilities.con);
  const slotsNow = [r.slots1, r.slots2, r.slots3, r.slots4, r.slots5];
  const slotsText = row.slots
    .map((max, i) => (max > 0 ? (i + 1) + "° " + (slotsNow[i] || 0) + "/" + max : null))
    .filter(Boolean).join(" · ");
  let h = '<div class="rest-grid rests-grid">';
  h += '<h3 class="actions-section-title rests-head">Riposi' + sectionHelp("Riposi", [["Riposo breve","1 ora: spendi Dadi Vita per guarire e recuperi alcune risorse."],["Riposo lungo","8 ore: PF pieni, slot e risorse ripristinati, metà Dadi Vita recuperati."],["Dadi Vita","dadi da spendere nel riposo breve: dado + Costituzione in PF."]]) + '</h3><section class="rest-card" aria-label="Riposo breve">' +
    '<h3 class="rest-title">' + icon("flame", 17) + ' Riposo breve <span class="rest-dur">1 ora</span></h3>' +
    '<ul class="rest-list">' +
    "<li>Puoi spendere Dadi Vita (" + esc(c.hitDice) + "): ciascuno restituisce 1d10 " +
    signed(conMod) + " di Costituzione in Punti Ferita. Segna la guarigione nel box Punti Ferita qui sopra.</li>" +
    "<li>Recuperi 1 uso di Incanalare Divinità.</li>" +
    "<li>Si ricaricano le cariche degli oggetti che si ripristinano con un riposo breve.</li></ul>" +
    '<p class="rest-status">Ora: PF ' + r.hpCurrent + "/" + r.hpMax +
    (r.hpTemp > 0 ? " (+" + r.hpTemp + " temporanei)" : "") +
    " · Incanalare Divinità " + r.channelDivinity + "/" + row.channel + "</p>" +
    '<button type="button" class="btn btn-outline-red rest-btn" data-act="short-rest" ' +
    'aria-label="Riposo breve: recuperi 1 uso di Incanalare Divinità e le cariche da riposo breve">' +
    icon("flame", 14) + " Fai un riposo breve</button></section>";
  h += '<section class="rest-card" aria-label="Riposo lungo">' +
    '<h3 class="rest-title">' + icon("moon", 17) + ' Riposo lungo <span class="rest-dur">8 ore</span></h3>' +
    '<ul class="rest-list">' +
    "<li>Punti Ferita al massimo e Punti Ferita temporanei a zero; recuperi i Dadi Vita spesi.</li>" +
    "<li>Slot incantesimo, Imposizione delle Mani e Incanalare Divinità tornano al massimo; " +
    "soffio, lancio gratuito di Punizione divina" +
    (c.level >= 5 ? " e di Trova cavalcatura" : "") +
    " e cariche degli oggetti magici ripristinati.</li>" +
    "<li>Successi e fallimenti contro morte azzerati. Al risveglio puoi cambiare gli incantesimi preparati.</li></ul>" +
    '<p class="rest-status">Ora: PF ' + r.hpCurrent + "/" + r.hpMax + " · Slot " + (slotsText || "—") +
    " · Imposizione " + r.layOnHands + "/" + (5 * c.level) +
    " · Incanalare " + r.channelDivinity + "/" + row.channel + "</p>";
  if (ui.confirmRest) {
    h += '<div class="rest-confirm"><p>Confermi il riposo lungo? Punti Ferita, slot e risorse tornano al massimo.</p>' +
      '<div class="rest-confirm-btns">' +
      '<button type="button" class="btn btn-red" data-act="long-rest">Conferma riposo</button>' +
      '<button type="button" class="btn" data-act="confirm-long-rest-cancel">Annulla</button></div></div>';
  } else {
    h += '<button type="button" class="btn btn-red rest-btn" data-act="confirm-long-rest" ' +
      'aria-label="Riposo lungo: ripristina Punti Ferita, slot e risorse">' +
      icon("moon", 14) + " Fai un riposo lungo</button>";
  }
  return h + "</section></div>";
}
function extraTab() {
  return "<div>" + backupPanel() + "</div>";
}

/* ---------- Modulo «Gestisci»: scheda completa modificabile ---------- */
function manageForm() {
  const d = ui.manageDraft, hp = ui.manageHp;
  if (!d || !hp) return "";
  const suggested = progressionFor(clampInt(d.level, 1, 20, C().level));
  const chaMod = abilityMod(clampInt(d.abilities.cha, 1, 40, 10));
  const text = (label, key) =>
    '<div><label class="field-label" for="char-' + key + '">' + esc(label) + "</label>" +
    '<input class="field" id="char-' + key + '" aria-label="' + esc(label) + '" value="' + esc(d[key]) +
    '" data-draft="manageDraft.' + key + '"></div>';
  const number = (label, path, value, min, max, hint) =>
    '<div><label class="field-label">' + esc(label) + "</label>" +
    '<input class="field" aria-label="' + esc(label) + '" type="number" inputmode="numeric" min="' + min +
    '" max="' + max + '" value="' + esc(value) + '" data-draft="' + path + '">' +
    (hint ? '<p class="hint">' + esc(hint) + "</p>" : "") + "</div>";
  let h = '<form class="pbox manage-form" data-form="manage"><h2>Modifica la scheda</h2>' +
    '<p class="small muted" style="margin:4px 0 0;font-style:italic">Ogni campo è modificabile. Cambiando il livello si aggiornano da soli incantesimi sbloccati, slot, preparati suggeriti e risorse, senza cancellare ciò che hai già segnato.</p>' +
    '<div class="form-grid two" style="margin-top:20px">' +
    text("Nome", "name") +
    number("Livello da paladino", "manageDraft.level", d.level, 1, 20,
      "Al livello " + suggested.level + ": competenza " + signed(suggested.proficiency) + ", " +
      suggested.prepared + " incantesimi preparati, slot " +
      (suggested.slots.filter((s) => s > 0).join("/") || "—") + ".") +
    number("Punti esperienza (PE)", "manageDraft.experiencePoints", d.experiencePoints, 0, 9999999,
      suggested.level >= 20 ? "Livello massimo raggiunto."
        : "Per il livello " + (suggested.level + 1) + " servono " + fmt(xpForLevel(suggested.level + 1)) + " PE.") +
    text("Specie", "species") + text("Background", "background") + text("Classe", "className") +
    text("Sottoclasse / Giuramento", "subclass") + text("Allineamento", "alignment") + text("Taglia", "size") +
    "</div><h3>Caratteristiche</h3>" +
    '<p class="small muted" style="margin:0;font-style:italic">Il modificatore si ricalcola da solo dal punteggio.</p>' +
    '<div class="form-grid abilities-form" style="margin-top:12px">' +
    ABILITIES.map((a) => number(a.name + " (" + a.short + ")", "manageDraft.abilities." + a.key,
      d.abilities[a.key], 1, 40,
      "Modificatore " + signed(abilityMod(clampInt(d.abilities[a.key], 1, 40, 10))))).join("") +
    "</div><h3>Combattimento e incantesimi</h3>" +
    '<div class="form-grid two" style="margin-top:12px">' +
    number("Classe Armatura (CA)", "manageDraft.armorClass", d.armorClass, 0, 99) +
    text("Nota sulla CA", "armorNote") +
    number("Iniziativa", "manageDraft.initiative", d.initiative, -20, 20) +
    text("Velocità", "speed") +
    '<div><span class="label">Percezione passiva (10 + Percezione)</span>' +
    '<p class="input-like" aria-label="Percezione passiva calcolata: ' + passivePerceptionFor(d) + '">' +
    passivePerceptionFor(d) + "</p>" +
    '<p class="small muted" style="font-style:italic">Si calcola da sola; per correggerla usa la matita in Competenze su Percezione.</p></div>' +
    number("Bonus di competenza", "manageDraft.proficiencyBonus", d.proficiencyBonus, 0, 20,
      "Suggerito al livello " + suggested.level + ": " + signed(suggested.proficiency)) +
    text("Dadi Vita", "hitDice") + text("Caratteristica da incantatore", "spellAbility") +
    number("CD tiro salvezza incantesimi", "manageDraft.spellSaveDc", d.spellSaveDc, 0, 99,
      "Formula: 8 + competenza + Carisma = " + (8 + clampInt(d.proficiencyBonus, 0, 20, 0) + chaMod)) +
    number("Bonus attacco incantesimi", "manageDraft.spellAttackBonus", d.spellAttackBonus, -20, 30,
      "Formula: competenza + Carisma = " + signed(clampInt(d.proficiencyBonus, 0, 20, 0) + chaMod)) +
    "</div><h3>Punti Ferita</h3>" +
    '<div class="form-grid hp-form" style="margin-top:12px">' +
    number("PF attuali", "manageHp.hpCurrent", hp.hpCurrent, 0, 999) +
    number("PF massimi", "manageHp.hpMax", hp.hpMax, 1, 999) +
    number("PF temporanei", "manageHp.hpTemp", hp.hpTemp, 0, 999) +
    '</div><div style="margin-top:24px;display:flex;flex-direction:column;gap:16px">' +
    '<div><label class="field-label" for="char-appearance">Aspetto e descrizione</label>' +
    '<textarea class="field" id="char-appearance" aria-label="Aspetto e descrizione" rows="4" maxlength="4000" data-draft="manageDraft.appearance">' +
    esc(d.appearance) + "</textarea></div>" +
    text("Lingue", "languages") + "</div>" +
    (ui.manageError ? '<p class="form-error" role="alert">' + esc(ui.manageError) + "</p>" : "") +
    '<div class="save-bar"><button type="submit" class="btn btn-red">' + icon("check", 15) + " Salva la scheda</button>" +
    '<button type="button" class="btn" data-act="toggle-manage">' + icon("x", 14) + " Annulla</button></div></form>";
  return h;
}
function schedaPage() {
  const c = C();
  /* Niente striscia scura sotto il banner: il giuramento sta nel sottotitolo
     del banner, i PE nel box Livello qui sotto. */
  let h = schedaTopbar() + '<main class="page-wrap scheda-wrap">' + ghSyncBannerHtml() + noticeHtml();
  if (ui.editingManage) h += '<div class="panel manage-panel">' + manageForm() + "</div>";
  h += xpPanel() + levelNewsPanel() + abilitiesRow();
  h += '<section class="panel mobile-strip" aria-label="Classe Armatura e iniziativa">' +
    '<div><p class="label">Iniziativa</p><button type="button" class="val" aria-label="Tira iniziativa: 1d20 ' +
    signed(c.initiative) + '" data-act="roll" data-arg="Iniziativa" data-bonus="' + c.initiative + '">' +
    signed(c.initiative) + "</button></div>" +
    '<div><p class="label">Classe Armatura</p>' + inlineNumber("Classe Armatura", c.armorClass, 0, 99, "armor-class") + "</div>" +
    '<div><p class="label">Dadi Vita</p>' + inlineText("Dadi Vita", c.hitDice, 60, "hit-dice", "hd") + "</div></section>";
  let tabBody = "";
  if (ui.tab === "azioni") tabBody = actionsTab();
  else if (ui.tab === "incantesimi") tabBody = spellsTab();
  else if (ui.tab === "inventario") tabBody = inventoryTab();
  else if (ui.tab === "famiglio") tabBody = familiarTab();
  else if (ui.tab === "caratteristiche") tabBody = featuresTab();
  else if (ui.tab === "background") tabBody = backgroundTab();
  else if (ui.tab === "note") tabBody = notesSection();
  else if (ui.tab === "extra") tabBody = extraTab();
  else if (ui.tab === "riposi") tabBody = restsTab();
  h += '<div class="columns">' + leftColumn() + skillsColumn() +
    '<div class="col-right">' +
    '<div class="init-ca">' + initiativeArmor() + defensesPanel() + "</div>" +
    '<div class="init-ca-mobile">' + defensesPanel() + "</div>" +
    '<section class="panel tabs-panel" aria-label="Dettagli del personaggio">' +
    '<div class="tablist-wrap"><div class="tablist" role="tablist" aria-label="Sezioni della scheda" data-scroll-key="tablist">' +
    SCHEDA_TABS.map((t) => '<button type="button" class="tab' +
      (ui.tab === t.id ? " active" : "") + '" role="tab" aria-selected="' + (ui.tab === t.id) +
      '" aria-label="' + esc(t.aria || t.label) + '" title="' + esc(t.aria || t.label) +
      '" data-act="tab" data-arg="' + t.id + '">' + esc(t.label) + "</button>").join("") +
    '</div></div><div class="tab-body box-scroll" tabindex="0" role="region" aria-label="Contenuto della sezione selezionata, scorrevole" data-scroll-key="tab-' + ui.tab + '">' + tabBody + "</div></section></div></div>";
  return h + "</main>" + rollToastHtml();
}

/* ---------- Pagine del diario: copertina, indice, voci, note e schizzi ---------- */
/* Nuova sessione: apre il recap di oggi già impostato (titolo, data e
   modello) SENZA salvarlo. La voce nasce nel diario solo quando Andrea
   scrive qualcosa e preme «Salva nel diario»; annullando o cambiando
   pagina non resta nessuna sessione vuota. */
function sessionContentIsEmpty(body, extra) {
  const stripped = String(body || "")
    .replace(/^(Luoghi|Eventi|Bottino|PE guadagnati|Domande aperte)\s*:/gim, "")
    .trim();
  return stripped === "" && String(extra || "").trim() === "";
}
function newSession() {
  const today = new Date();
  const iso = today.toISOString().slice(0, 10);
  const label = today.toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" });
  ui.entryEditing = { kind: "session", id: null };
  ui.entryDraft = {
    title: "Sessione del " + label, dateText: iso,
    body: ["Luoghi: ", "", "Eventi: ", "", "Bottino: ", "", "PE guadagnati: ", "",
      "Domande aperte: "].join("\n"),
    extra: "",
  };
  ui.entryError = "";
  ui.entryDraftIsNewSession = true;
  ui.diarioSection = "sessioni";
  goPage("diario");
}

/* Modalità sessione (rimossa per ora il 2026-12-29, codice conservato per
   poterla riattivare; i recap del Diario non sono toccati): PF, slot e risorse,
   statistiche per i tiri, attacchi, tutti gli incantesimi usabili con
   lancio che consuma lo slot, condizioni e dadi digitali completi.
   Stessi dati salvati della scheda. */
/* Incantesimi effettivamente usabili: preparati scelti, sempre preparati di
   Giuramento/privilegio (Punizione divina, Fido destriero) e personalizzati. */
function usableSpells() {
  const c = C();
  const prepared = new Set(c.preparedSpells);
  const list = [];
  PALADIN_SPELLS.forEach((spell) => {
    const oath = spell.oathAt !== undefined && c.level >= spell.oathAt;
    const always = spell.alwaysAt !== undefined && c.level >= spell.alwaysAt;
    const chosen = prepared.has(spell.name);
    if (!chosen && !oath && !always) return;
    const sources = [];
    if (chosen) sources.push("Preparato");
    if (oath) sources.push("Giuramento di Devozione");
    if (always) sources.push(spell.name === "Trova cavalcatura" ? "Fido destriero" : "Punizione del Paladino");
    list.push({
      name: spell.name, level: spell.level, school: spell.school,
      summary: spell.summary, source: sources.join(" · "),
      concentration: !!spell.concentration, ritual: !!spell.ritual,
      detail: SPELL_DETAILS[spell.name] || null,
      freeCast: spell.name === "Punizione divina" ? "smite"
        : spell.name === "Trova cavalcatura" ? "steed" : "",
    });
  });
  c.customSpells.filter((s) => s.prepared).forEach((spell) => {
    list.push({
      name: spell.name, level: spell.level, school: spell.school,
      summary: spell.notes, source: "Personalizzato",
      concentration: false, ritual: false, detail: null, freeCast: "",
    });
  });
  return list.sort((a, b) => a.level - b.level || a.name.localeCompare(b.name, "it"));
}
function sessionSlotOptions(spell) {
  const row = progressionFor(C().level);
  return [1, 2, 3, 4, 5].filter((lvl) => lvl >= spell.level && (row.slots[lvl - 1] || 0) > 0);
}
function sessionSlotFor(spell) {
  const r = R();
  const remaining = [r.slots1, r.slots2, r.slots3, r.slots4, r.slots5];
  const options = sessionSlotOptions(spell);
  const chosen = ui.sessionSlotChoice[spell.name];
  if (chosen && options.includes(chosen)) return chosen;
  return options.find((lvl) => (remaining[lvl - 1] || 0) > 0) || options[0] || spell.level;
}
function castSessionSpell(name, how) {
  const c = C(), r = R();
  const spell = usableSpells().find((s) => s.name === name);
  if (!spell) return;
  const notes = [];
  if (how === "slot") {
    const lvl = sessionSlotFor(spell);
    const key = "slots" + lvl;
    if ((r[key] || 0) <= 0) {
      ui.castMsg = "Nessuno slot di " + lvl + "° livello rimasto per " + spell.name +
        ": scegli un altro slot o fai un riposo lungo.";
      render(); return;
    }
    r[key] = r[key] - 1;
    notes.push("con uno slot di " + lvl + "° livello (ne restano " + r[key] + ")");
  } else if (how === "free") {
    if (spell.freeCast === "smite") {
      if (c.smiteFreeUsed) { ui.castMsg = "Lancio gratuito di Punizione divina già usato: si ripristina con un riposo lungo."; render(); return; }
      c.smiteFreeUsed = true;
    } else if (spell.freeCast === "steed") {
      if (c.steedFreeUsed) { ui.castMsg = "Lancio gratuito di Trova cavalcatura già usato: si ripristina con un riposo lungo."; render(); return; }
      c.steedFreeUsed = true;
    } else return;
    notes.push("con il lancio gratuito (1 per riposo lungo, nessuno slot consumato)");
  } else if (how === "ritual") {
    notes.push("come rituale, senza consumare slot");
  } else {
    notes.push("come trucchetto, senza slot");
  }
  if (spell.concentration) notes.push("Richiede concentrazione.");
  if (spell.name === "Trova cavalcatura") {
    const fam = c.familiar || defaultFamiliar();
    fam.summoned = true;
    if (!(fam.hpCurrent > 0)) fam.hpCurrent = fam.hpMax;
    c.familiar = fam;
    notes.push("Destriero evocato: la sua scheda è nella tab Famiglio.");
  }
  ui.castMsg = "Lanciato " + spell.name + " " + notes.join(" ");
  persist();
  render();
}
function sessionePage() {
  const c = C(), r = R();
  const row = progressionFor(c.level);
  const slots = [r.slots1, r.slots2, r.slots3, r.slots4, r.slots5];
  const layMax = 5 * c.level;
  const missing = Math.max(0, row.prepared - c.preparedSpells.length);
  const aura = c.level >= 6 ? Math.max(1, abilityMod(c.abilities.cha)) : 0;
  const spells = usableSpells();
  const spellLevels = Array.from(new Set(spells.map((s) => s.level))).sort((a, b) => a - b);
  const rollBtn = (label, bonus, inner, cls) =>
    '<button type="button" class="' + (cls || "stat-btn") + '" aria-label="Tira ' + esc(label) +
    ": 1d20 " + signed(bonus) + '" data-act="roll" data-arg="' + esc(label) +
    '" data-bonus="' + bonus + '" data-roll-mode="session">' + inner + "</button>";
  const profMark = (proficient) =>
    '<span aria-hidden="true" class="prof-mark' + (proficient ? " on" : "") + '"></span>';

  let h = '<div class="sessione">' + chapterHeading("Modalità sessione",
    "PF, slot, statistiche, attacchi, incantesimi usabili e dadi in una schermata. Ogni modifica si salva da sola.") +
    '<div class="sessione-actions">' +
    '<button type="button" class="btn btn-outline-red" data-act="short-rest">Riposo breve</button>' +
    '<button type="button" class="btn btn-red" data-act="confirm-long-rest">Riposo lungo</button>' +
    '<button type="button" class="btn" title="Apre il recap di oggi da compilare: si salva solo quando scrivi e salvi" data-act="new-session">' +
    icon("notebook", 14) + ' Nuova sessione</button></div>';
  if (ui.confirmRest) {
    h += '<div class="panel confirm-rest"><p>Riposo lungo: Punti Ferita al massimo, temporanei a zero, slot, Imposizione delle Mani e Incanalare Divinità ripristinati.</p>' +
      '<button type="button" class="btn btn-red" data-act="long-rest">Conferma riposo</button>' +
      '<button type="button" class="btn" data-act="confirm-long-rest-cancel">Annulla</button></div>';
  }
  h += '<div class="sessione-grid">';
  /* PF e condizioni */
  h += '<section class="sessione-box" aria-label="Punti Ferita e difese"><h2 class="section-title left">' +
    icon("heart", 13) + ' Punti Ferita</h2>' +
    '<p class="sessione-hp"><strong>' + r.hpCurrent + '</strong><span class="muted"> / ' + r.hpMax + "</span>" +
    (r.hpTemp > 0 ? ' <span class="red-strong">+' + r.hpTemp + " temporanei</span>" : "") +
    '<span class="sessione-ca">' + icon("shield", 15) + " CA " + c.armorClass +
    ' <span class="muted">· Iniziativa ' + signed(c.initiative) + "</span></span></p>" +
    '<div class="sessione-btns">' +
    [-10, -5, -1, 1, 5, 10].map((d) =>
      '<button type="button" class="lay-btn" aria-label="' + (d < 0 ? "Danni " : "Guarigione ") +
      Math.abs(d) + ' PF" data-act="hp-delta" data-arg="' + d + '">' +
      (d > 0 ? "+" + d : "−" + Math.abs(d)) + "</button>").join("") +
    '<button type="button" class="btn" data-act="hp-temp-add">+5 PF temp.</button>' +
    (r.hpTemp > 0 ? '<button type="button" class="btn" data-act="hp-temp-clear">Azzera temp.</button>' : "") +
    "</div>" +
    '<h3 class="section-title left" style="margin-top:14px">Condizioni attive</h3>';
  if (c.conditions.length) {
    h += '<ul class="cond-chips" aria-label="Condizioni attive">' + c.conditions.map((condition) =>
      '<li class="cond-chip">' + esc(condition) +
      '<button type="button" aria-label="Rimuovi la condizione ' + esc(condition) +
      '" data-act="condition-remove" data-arg="' + esc(condition) + '">' + icon("x", 13) + "</button></li>").join("") + "</ul>";
  } else {
    h += '<p class="muted">Nessuna condizione attiva.</p>';
  }
  h += '<form class="cond-form" data-form="condition">' +
    '<input class="field" aria-label="Aggiungi una condizione" list="condizioni-suggerite" maxlength="60" ' +
    'placeholder="Aggiungi condizione…" value="' + esc(ui.conditionDraft) + '" data-draft="conditionDraft">' +
    '<datalist id="condizioni-suggerite">' +
    CONDITION_SUGGESTIONS.map((x) => '<option value="' + esc(x) + '">').join("") + "</datalist>" +
    '<button type="submit" class="btn btn-red">Aggiungi</button></form></section>';
  /* Slot e risorse */
  h += '<section class="sessione-box" aria-label="Slot e risorse"><h2 class="section-title left">' +
    icon("sparkles", 13) + ' Slot e risorse</h2><ul class="sessione-rows">';
  slots.forEach((remaining, i) => {
    const total = row.slots[i] || 0;
    if (!total) return;
    h += '<li><span>Slot ' + (i + 1) + '° livello <span class="muted">(' + remaining + "/" + total + ")</span></span>" +
      pips("Slot incantesimo di " + (i + 1) + "° livello", total, Math.min(remaining, total), "slot-set:" + (i + 1)) + "</li>";
  });
  if (row.channel > 0) {
    h += '<li><span>Incanalare Divinità <span class="muted">(' + r.channelDivinity + "/" + row.channel + ")</span></span>" +
      pips("Incanalare Divinità", row.channel, Math.min(r.channelDivinity, row.channel), "channel-set") + "</li>";
  }
  h += '<li><span>Imposizione delle Mani <span class="muted">(' + r.layOnHands + "/" + layMax + ' PF)</span></span>' +
    '<span class="sessione-btns">' +
    [-10, -5, -1, 1, 5].map((d) =>
      '<button type="button" class="lay-btn" aria-label="' + (d < 0 ? "Usa " : "Recupera ") +
      Math.abs(d) + ' PF di Imposizione delle Mani" data-act="lay" data-arg="' + d + '">' +
      (d > 0 ? "+" + d : "−" + Math.abs(d)) + "</button>").join("") +
    "</span></li></ul>" +
    '<p class="small muted">Tocca un rombo per usare o ripristinare slot e Incanalare. Tutto si salva da solo.</p></section>';
  h += "</div>";

  /* Statistiche per i tiri */
  /* Stessi valori della scheda, correzioni a mano (matita) incluse. */
  h += '<section class="sessione-box" aria-label="Statistiche per i tiri">' +
    '<div class="sessione-head-row"><h2 class="section-title left">Statistiche per i tiri — tocca per tirare 1d20</h2>' +
    '<div class="dice-modes" role="group" aria-label="Vantaggio o svantaggio per i tiri di questa schermata">' +
    [["normale", "Normale"], ["vantaggio", "Vantaggio"], ["svantaggio", "Svantaggio"]].map(([value, text]) =>
      '<button type="button" class="chip' + (ui.sessionRollMode === value ? " active" : "") +
      '" aria-pressed="' + (ui.sessionRollMode === value) + '" data-act="session-roll-mode" data-arg="' +
      value + '">' + text + "</button>").join("") +
    "</div></div>" +
    '<ul class="stat-chips" aria-label="Valori chiave">' +
    '<li class="stat-chip strong">' + icon("shield", 15) + " CA " + c.armorClass +
    (c.armorNote ? ' <span class="muted">(' + esc(c.armorNote) + ")</span>" : "") + "</li>" +
    "<li>" + rollBtn("Iniziativa", c.initiative,
      '<span>Iniziativa</span><span class="stat-bonus">' + signed(c.initiative) + "</span>", "stat-btn chip-btn") + "</li>" +
    '<li class="stat-chip">Velocità ' + esc(c.speed) + "</li>" +
    '<li class="stat-chip">Competenza ' + signed(c.proficiencyBonus) + "</li>" +
    '<li class="stat-chip">Percezione passiva ' + passive("Percezione", "wis") + "</li>" +
    '<li class="stat-chip">Indagine passiva ' + passive("Indagare", "int") +
    " · Intuizione passiva " + passive("Intuizione", "wis") + "</li>" +
    '<li class="stat-chip strong">CD incantesimi ' + c.spellSaveDc + "</li>" +
    "<li>" + rollBtn("Attacco con incantesimo", c.spellAttackBonus,
      '<span>Attacco incantesimo</span><span class="stat-bonus">' + signed(c.spellAttackBonus) + "</span>",
      "stat-btn chip-btn") + "</li></ul>" +
    '<h3 class="section-title left" style="margin-top:14px">Caratteristiche (prove)</h3>' +
    '<div class="stat-grid abilities">' +
    ABILITIES.map((a) => {
      const score = c.abilities[a.key];
      const mod = abilityMod(score);
      return rollBtn("Prova di " + a.name, mod,
        '<span class="label">' + a.name + '</span><span class="stat-big">' + signed(mod) +
        '</span><span class="small muted">punteggio ' + score + "</span>", "stat-btn ability-btn");
    }).join("") + "</div>" +
    '<h3 class="section-title left" style="margin-top:14px">Tiri salvezza' +
    (aura > 0 ? " (Aura di protezione " + signed(aura) + " inclusa)" : "") + "</h3>" +
    '<div class="stat-grid saves">' +
    ABILITIES.map((a) => {
      const proficient = c.saveProficiencies.includes(a.key);
      const bonus = saveBonus(a.key);
      return rollBtn("Tiro salvezza di " + a.name, bonus,
        '<span class="stat-name">' + profMark(proficient) + a.short + '</span>' +
        '<span class="stat-bonus">' + signed(bonus) + "</span>");
    }).join("") + "</div>" +
    '<h3 class="section-title left" style="margin-top:14px">Abilità</h3>' +
    '<div class="stat-grid skills">' +
    SKILLS.map((skill) => {
      const proficient = skillProficient(skill);
      const bonus = skillBonus(skill);
      const short = (ABILITIES.find((a) => a.key === skill.ability) || {}).short || "";
      return rollBtn("Prova di " + skill.name, bonus,
        '<span class="stat-name">' + profMark(proficient) + esc(skill.name) +
        ' <span class="stat-car">' + short + '</span></span>' +
        '<span class="stat-bonus">' + signed(bonus) + "</span>");
    }).join("") + "</div>" +
    '<p class="small muted">Il rombo pieno indica la competenza. Vantaggio e svantaggio qui sopra valgono per caratteristiche, tiri salvezza, abilità e attacchi di questa schermata.</p></section>';

  /* Attacchi */
  h += '<section class="sessione-box" aria-label="Attacchi"><h2 class="section-title left">Attacchi — tocca per tirare 1d20</h2>' +
    '<ul class="sessione-attacks two-col">';
  c.weapons.forEach((w) => {
    const attack = weaponAttackFor(c, w);
    const bonus = attack ? attack.bonus : null;
    const dmg = weaponDamageFor(c, w);
    const damage = dmg.display;
    h += '<li class="sessione-attack-row"><button type="button" class="sessione-attack"' +
      (bonus === null ? " disabled" : ' data-act="roll" data-arg="' + esc(w.name) + '" data-bonus="' + bonus + '" data-roll-mode="session"') +
      ' aria-label="' + (bonus === null ? esc(w.name + ": " + w.detail)
        : "Tira per colpire con " + esc(w.name) + ", bonus " + signed(bonus)) + '">' +
      '<span class="texts"><span class="t">' + esc(w.name) + '</span><span class="d">' + esc(w.extra) + "</span></span>" +
      '<span class="sessione-bonus">' + (bonus === null ? esc((w.detail.match(/CD\s*\d+/) || [w.detail])[0]) : signed(bonus)) + "</span></button>" +
      (parseDamageFormula(damage)
        ? '<button type="button" class="damage-box" aria-label="Tira i danni di ' + esc(w.name) + ": " + esc(damage) +
          '" data-act="damage-roll" data-arg="' + esc("Danni: " + w.name) +
          '" data-damage="' + esc(dmg.formulaText) + '" data-breakdown="' + esc(dmg.breakdown) + '">' + esc(damage) + "</button>"
        : "") + "</li>";
  });
  h += "</ul></section>";

  /* Tutti gli incantesimi usabili */
  h += '<section class="sessione-box" aria-label="Incantesimi usabili"><h2 class="section-title left">' +
    icon("sparkles", 13) + " Incantesimi usabili (" + spells.length + ") — preparati " +
    c.preparedSpells.length + "/" + row.prepared + " più sempre preparati</h2>" +
    '<p class="small muted">CD incantesimi ' + c.spellSaveDc + " · attacco incantesimo " +
    signed(c.spellAttackBonus) + ". «Lancia» consuma lo slot scelto (puoi potenziarlo con uno slot più alto); " +
    "i lanci gratuiti di Punizione divina e Trova cavalcatura sono segnati a parte.</p>";
  if (missing > 0) {
    h += '<p role="status" class="sessione-warn">Ti ' + (missing === 1 ? "manca" : "mancano") + " " + missing +
      " " + (missing === 1 ? "incantesimo" : "incantesimi") + ' da preparare: ' +
      '<button type="button" class="link-btn" data-act="go-tab" data-arg="incantesimi">scegli nella scheda Incantesimi</button>.</p>';
  }
  if (spells.length === 0) {
    h += '<p class="muted">Nessun incantesimo preparato: ' +
      '<button type="button" class="link-btn" data-act="go-tab" data-arg="incantesimi">preparali nella scheda Incantesimi</button>.</p>';
  }
  spellLevels.forEach((level) => {
    h += '<h3 class="spell-level-title">' +
      (level === 0 ? "Trucchetti" : "Incantesimi di " + level + "° livello") +
      (level > 0 && (row.slots[level - 1] || 0) > 0
        ? " · slot rimasti " + (slots[level - 1] || 0) + "/" + row.slots[level - 1] : "") +
      '</h3><ul class="spell-cards">';
    spells.filter((s) => s.level === level).forEach((spell) => {
      const open = ui.sessionSpellOpen === spell.name;
      const options = sessionSlotOptions(spell);
      const selected = sessionSlotFor(spell);
      const flags = [spell.concentration ? "Concentrazione" : "", spell.ritual ? "Rituale" : ""]
        .filter(Boolean).join(" · ");
      const freeAvailable = (spell.freeCast === "smite" && !c.smiteFreeUsed) ||
        (spell.freeCast === "steed" && !c.steedFreeUsed);
      h += '<li class="spell-card"><div class="spell-card-head"><div class="texts">' +
        '<p class="spell-name">' + esc(spell.name) +
        '<span class="spell-lvl">' + (spell.level === 0 ? "trucchetto" : spell.level + "° liv.") + "</span></p>" +
        '<p class="spell-source">' + esc(spell.source) +
        (spell.school ? " · " + esc(spell.school) : "") +
        (flags ? " · " + flags : "") + "</p></div>" +
        '<button type="button" class="btn" aria-expanded="' + open + '" aria-label="' +
        (open ? "Chiudi" : "Apri") + " i dettagli di " + esc(spell.name) +
        '" data-act="session-spell-open" data-arg="' + esc(spell.name) + '">Dettagli ' +
        icon("chevron", 13) + "</button></div>" +
        (spell.summary ? '<p class="spell-summary">' + esc(spell.summary) + "</p>" : "") +
        '<div class="spell-cast">';
      if (spell.level === 0) {
        h += '<button type="button" class="btn btn-red" aria-label="Lancia ' + esc(spell.name) +
          ' (trucchetto, senza slot)" data-act="session-cast" data-arg="' + esc(spell.name) +
          '" data-how="cantrip">Lancia</button>';
      } else {
        h += '<span class="small muted bold">Slot:</span>' + options.map((lvl) => {
          const remaining = slots[lvl - 1] || 0;
          return '<button type="button" class="slot-choice' + (selected === lvl ? " active" : "") +
            (remaining <= 0 ? " empty" : "") + '" aria-pressed="' + (selected === lvl) +
            '" aria-label="Usa uno slot di ' + lvl + "° livello per " + esc(spell.name) +
            " (" + remaining + ' rimasti)" data-act="session-slot" data-arg="' + esc(spell.name) +
            '" data-lvl="' + lvl + '">' + lvl + "° (" + remaining + ")</button>";
        }).join("") +
          '<button type="button" class="btn btn-red" aria-label="Lancia ' + esc(spell.name) +
          " con uno slot di " + selected + '° livello" data-act="session-cast" data-arg="' +
          esc(spell.name) + '" data-how="slot">Lancia</button>';
      }
      if (spell.freeCast) {
        h += '<button type="button" class="btn btn-outline-red" ' + (freeAvailable ? "" : "disabled ") +
          'aria-label="' + (freeAvailable
            ? "Lancia " + esc(spell.name) + " gratis, senza consumare slot (1 per riposo lungo)"
            : "Lancio gratuito di " + esc(spell.name) + " già usato: si ripristina con un riposo lungo") +
          '" data-act="session-cast" data-arg="' + esc(spell.name) + '" data-how="free">' +
          (freeAvailable ? "Lancia gratis" : "Gratis usato") + "</button>";
      }
      if (spell.ritual) {
        h += '<button type="button" class="btn" aria-label="Lancia ' + esc(spell.name) +
          ' come rituale, senza consumare slot" data-act="session-cast" data-arg="' +
          esc(spell.name) + '" data-how="ritual">Rituale</button>';
      }
      h += "</div>";
      if (open && spell.detail) {
        const d = spell.detail;
        h += '<dl class="spell-detail-list">' +
          [["Tempo di lancio", d.castingTime], ["Gittata", d.range],
           ["Componenti", d.components], ["Durata", d.duration],
           ["Tiro salvezza / attacco", d.save], ["Effetto", d.effect],
           ["Con slot superiore", d.upcast]].map(([label, value]) =>
            "<div><dt>" + label + "</dt><dd>" + esc(value) + "</dd></div>").join("") + "</dl>";
      } else if (open) {
        h += '<p class="small muted spell-detail-list">Incantesimo personalizzato: i dettagli sono nelle note qui sopra e nella scheda Incantesimi.</p>';
      }
      h += "</li>";
    });
    h += "</ul>";
  });
  h += "</section>";

  /* Dadi digitali completi, senza uscire dalla modalità sessione */
  h += '<section class="sessione-box" aria-label="Dadi digitali"><h2 class="section-title left">' +
    icon("dices", 13) + " Dadi digitali</h2>" + dicePage(true) + "</section>";

  if (ui.castMsg) {
    h += '<div role="status" class="cast-toast">' + icon("sparkles", 17) +
      "<p>" + esc(ui.castMsg) + '</p><button type="button" aria-label="Chiudi avviso di lancio" ' +
      'data-act="clear-cast">' + icon("x", 16) + "</button></div>";
  }
  return h + "</div>";
}

function coverPage() {
  const c = C();
  return '<div class="cover"><button type="button" class="cover-img-btn" aria-label="Apri la scheda di Irath" title="Apri la scheda di Irath" data-act="go" data-arg="irath">' +
    '<img src="' + window.IRATH_ASSETS.ritratto + '" alt="' + esc(c.title.full) +
    ', draconide in armatura con spada luminosa e gemma solare nell\'orbita"></button>' +
    "<h1>" + esc(c.title.full) + "</h1><p>" + esc(c.name) + " · " + esc(c.className) + " " + esc(c.species) +
    " di " + c.level + "° livello — diario di campagna di Andrea: cronache, lore e appunti del paladino draconide.</p>" +
    '<button type="button" class="btn btn-red btn-big" style="margin-top:16px" data-act="go" data-arg="indice">' +
    icon("book", 19) + " Apri il diario</button></div>";
}
function indexPage() {
  const c = C(), r = R();
  const count = (kind) => state.entries.filter((e) => e.kind === kind).length;
  const maps = state.entries.filter((e) => e.kind === "lore" && (e.mapDataUrl || bundledMapFor(e.title))).length;
  // Indice: soltanto le 5 sezioni. Il resto vive dentro Diario, Scheda ed Extra.
  const chapters = [
    { page: "diario", icon: "feather", title: "Diario",
      detail: "Storia di Irath a capitoli (" + count("storia") + "), sessioni e recap (" +
        count("session") + "), lore e luoghi (" + count("lore") +
        (maps ? ", " + maps + " con mappa" : "") + "), personaggi e party (" + count("party") +
        "), note e schizzi (" + count("note") + "), podcast della campagna" },
    { page: "irath", icon: "shield", title: "Scheda",
      detail: c.title.full + " · " + c.name + " · " + c.species + " · " + c.className +
        " di " + c.level + "° livello — azioni, incantesimi, inventario, famiglio, tratti, background, note ed extra" },
    { page: "manuale", icon: "book", title: "Manuale",
      detail: "SRD 5.2.1 in italiano da leggere qui, con ricerca, segnalibri e indice per capitoli, più regole rapide e Manuale del Giocatore 2024 su Drive" },
    { page: "dadi", icon: "dices", title: "Dadi",
      detail: "Dadi d4, d6, d8, d10, d12, d20 e d100 con vantaggio, modificatori e tiri rapidi" },
    { page: "extra", icon: "trend", title: "Extra",
      detail: "Progressione del paladino 1–20 (ora livello " + c.level + "), contenuti extra, backup JSON e backup GitHub" },
  ];
  const roman = ["I", "II", "III", "IV", "V"];
  const slots = [r.slots1, r.slots2, r.slots3, r.slots4, r.slots5]
    .map((n, i) => (progressionFor(c.level).slots[i] || 0) > 0 ? n + "×" + (i + 1) + "°" : null)
    .filter(Boolean).join(" · ");
  let h = chapterHeading("Indice") +
    '<nav aria-label="Sezioni del diario"><ol class="index-list">' +
    chapters.map((chapter, i) =>
      '<li><button type="button" class="index-btn" data-act="go" data-arg="' + chapter.page + '">' +
      '<span class="index-icon" aria-hidden="true">' + icon(chapter.icon, 20) + '</span>' +
      '<span class="texts"><span class="t">' + esc(chapter.title) +
      ' <span class="roman">' + roman[i] + '</span></span><span class="d">' + esc(chapter.detail) + '</span></span>' +
      icon("chevR", 20) + "</button></li>").join("") + "</ol></nav>" + ornament() +
    '<div><h2 class="section-title">Sfondo del diario</h2><div class="theme-grid" role="group" aria-label="Tema del diario">' +
    THEMES.map((t) =>
      '<button type="button" class="theme-btn' + (r.theme === t.id ? " active" : "") + '" aria-pressed="' +
      (r.theme === t.id) + '" data-act="theme" data-arg="' + t.id + '">' +
      '<span class="swatch" aria-hidden="true" style="background:' + t.swatch + '"></span>' +
      '<span class="name">' + esc(t.name) + "</span>" +
      (r.theme === t.id ? '<span class="inuse">' + icon("check", 13) + " in uso</span>" : "") + "</button>").join("") +
    "</div></div>" +
"";
  return h;
}
function sectionTabs(act, label, value, options) {
  return '<div class="notes-tabs section-tabs" role="group" aria-label="' + esc(label) + '">' +
    options.map(([id, text]) =>
      '<button type="button" class="chip' + (value === id ? " active" : "") +
      '" aria-pressed="' + (value === id) + '" data-act="' + act + '" data-arg="' + id + '">' +
      esc(text) + "</button>").join("") + "</div>";
}
function diarioPage() {
  let body = "";
  if (ui.diarioSection === "storia") body = entrySection("storia", false);
  else if (ui.diarioSection === "lore") body = entrySection("lore", false);
  else if (ui.diarioSection === "party") body = entrySection("party", false);
  else if (ui.diarioSection === "note") body = notesSection();
  else if (ui.diarioSection === "podcast") body = podcastSection();
  else body = entrySection("session", false);
  const quick = "";
  return "<div>" + chapterHeading("Diario") +
    sectionTabs("diario-section", "Sezioni del diario", ui.diarioSection, [
      ["storia", "Storia di Irath"], ["sessioni", "Sessioni e recap"], ["lore", "Lore e luoghi"],
      ["party", "Personaggi e party"], ["note", "Note e schizzi"], ["podcast", "Podcast"],
    ]) + quick + body + "</div>";
}
/* ---------- Podcast in Diario: due serie, episodi modificabili ---------- */
function podcastPlayable(url) { return /^https?:\/\/\S+$/i.test(String(url || "").trim()); }
const PODCAST_PAGE_URL = "https://andreacosta99.github.io/diario-di-irath/?v=62#podcast";
function podcastIsGithub(episode) {
  return /\/podcast\.js(?:[?#].*)?$/i.test(String(episode.audioUrl || "").trim());
}
let podcastAudioPromise = null;
function loadGithubPodcastAudio() {
  if (window.PODCAST_IRATH) return Promise.resolve(window.PODCAST_IRATH);
  if (podcastAudioPromise) return podcastAudioPromise;
  podcastAudioPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "podcast.js";
    script.async = true;
    script.onload = () => {
      if (window.PODCAST_IRATH) resolve(window.PODCAST_IRATH);
      else if (window.PODCAST_IRATH_READY) {
        window.PODCAST_IRATH_READY.then(resolve).catch(() => {
          podcastAudioPromise = null;
          reject(new Error("audio non caricato dalle parti podcast"));
        });
      } else { podcastAudioPromise = null; script.remove(); reject(new Error("audio mancante")); }
    };
    script.onerror = () => {
      podcastAudioPromise = null; script.remove();
      reject(new Error("caricamento podcast fallito"));
    };
    document.head.appendChild(script);
  });
  return podcastAudioPromise;
}
function prepareGithubPodcast(episode) {
  if (!episode || ui.podcastLoaded[episode.id] || ui.podcastLoading[episode.id]) return;
  ui.podcastLoading[episode.id] = true;
  ui.podcastAudioError[episode.id] = "";
  render();
  loadGithubPodcastAudio()
    .then((src) => { ui.podcastLoaded[episode.id] = src; })
    .catch(() => {
      ui.podcastAudioError[episode.id] = "Audio non caricato: controlla la connessione e riprova.";
    })
    .finally(() => { ui.podcastLoading[episode.id] = false; render(); });
}
function podcastFormHtml() {
  const d = ui.podcastDraft;
  if (!d) return "";
  const series = PODCAST_SERIES.find((x) => x.id === d.series) || PODCAST_SERIES[0];
  return '<form class="inline-form podcast-form" data-form="podcast">' +
    '<h3 class="podcast-form-title">' + (d.id ? "Modifica episodio" : "Nuovo episodio") +
    " · " + esc(series.title) + "</h3>" +
    '<div class="form-grid podcast-grid">' +
    '<div><label class="label" for="pod-title">Titolo</label>' +
    '<input class="field" id="pod-title" aria-label="Titolo dell\'episodio" maxlength="160" ' +
    'placeholder="Es. Recap: la notte in mongolfiera" value="' + esc(d.title) + '" data-draft="podcastDraft.title"></div>' +
    '<div><label class="label" for="pod-date">Data</label>' +
    '<input class="field" id="pod-date" type="date" aria-label="Data dell\'episodio" value="' +
    (/^\d{4}-\d{2}-\d{2}$/.test(d.dateText) ? d.dateText : "") + '" data-draft="podcastDraft.dateText"></div></div>' +
    '<div style="margin-top:10px"><label class="label" for="pod-desc">Descrizione</label>' +
    '<textarea class="field" id="pod-desc" aria-label="Descrizione dell\'episodio" maxlength="2000" rows="3" ' +
    'placeholder="Di cosa parla l\'episodio, cosa ricordare, quando ascoltarlo…" data-draft="podcastDraft.description">' +
    esc(d.description) + "</textarea></div>" +
    '<div style="margin-top:10px"><label class="label" for="pod-url">Link audio (MP3)</label>' +
    '<input class="field" id="pod-url" type="url" inputmode="url" aria-label="Link audio dell\'episodio" maxlength="2000" ' +
    'placeholder="https://…/episodio.mp3 — vuoto finché la registrazione non è pronta" value="' +
    esc(d.audioUrl) + '" data-draft="podcastDraft.audioUrl"></div>' +
    (ui.podcastError ? '<p role="alert" class="podcast-error">' + esc(ui.podcastError) + "</p>" : "") +
    '<div class="podcast-actions">' +
    '<button type="submit" class="btn btn-red">' + icon("check", 14) + " Salva episodio</button>" +
    '<button type="button" class="btn" data-act="podcast-cancel">' + icon("x", 14) + " Annulla</button></div></form>";
}
function podcastSection() {
  const c = C();
  let h = '<div class="podcast-wrap">';
  PODCAST_SERIES.forEach((series) => {
    const episodes = (c.podcasts || []).filter((e) => e.series === series.id).slice()
      .sort((a, b) => String(b.dateText || "").localeCompare(String(a.dateText || "")));
    h += '<section aria-label="Podcast: ' + esc(series.title) + '" class="podcast-series">' +
      '<h2 class="podcast-series-title" style="margin-top:32px">' + icon("headphones", 18) + " " + esc(series.title) + " " +
      plusBtn("podcast-add", series.id, "Aggiungi episodio alla serie: " + series.title) + "</h2>" +
"";
    if (episodes.length === 0) {
      h += '<p class="podcast-empty">' + esc(series.empty) + "</p>";
    }
    h += '<ul class="podcast-list">' + episodes.map((episode) => {
      let item = '<li class="podcast-card"><div class="podcast-head">' +
        '<h3>' + esc(episode.title) + "</h3>" +
        (episode.dateText ? '<span class="podcast-date">' + esc(formatEntryDate(episode.dateText)) + "</span>" : "") +
        "</div>" +
        (episode.description ? '<p class="podcast-desc">' + esc(episode.description) + "</p>" : "");
      if (podcastPlayable(episode.audioUrl)) {
        if (podcastIsGithub(episode) && !ui.podcastLoaded[episode.id]) {
          item += '<div class="podcast-actions"><button type="button" class="btn btn-red" ' +
            (ui.podcastLoading[episode.id] ? "disabled " : "") +
            'aria-label="Ascolta: ' + esc(episode.title) + '" data-act="podcast-play" data-arg="' +
            esc(episode.id) + '">' + icon("play", 15) + " " +
            (ui.podcastLoading[episode.id] ? "Carico l'audio…" : "Ascolta l'episodio") +
            "</button></div>" +
            (ui.podcastAudioError[episode.id]
              ? '<p role="alert" class="podcast-error">' + esc(ui.podcastAudioError[episode.id]) + "</p>"
              : "");
        } else {
          item += '<audio controls ' + (podcastIsGithub(episode) ? 'autoplay preload="auto" ' : 'preload="none" ') +
            'src="' + esc(podcastIsGithub(episode) ? ui.podcastLoaded[episode.id] : episode.audioUrl.trim()) +
            '" aria-label="Ascolta: ' + esc(episode.title) + '" class="podcast-player"></audio>';
        }
        item +=
          '<div class="podcast-actions">' +
          '<button type="button" class="btn btn-red" aria-label="Condividi o copia il link di: ' +
          esc(episode.title) + '" data-act="podcast-share" data-arg="' + esc(episode.id) + '">' +
          icon("share", 14) + " Condividi / copia link</button>" +
          '<a href="' + esc(podcastIsGithub(episode) ? PODCAST_PAGE_URL : episode.audioUrl.trim()) +
          '" target="_blank" rel="noreferrer" class="podcast-open">' +
          (podcastIsGithub(episode) ? "Apri pagina Podcast" : "Apri l'audio") + "</a></div>" +
          (ui.podcastShareStatus[episode.id]
            ? '<p role="status" class="podcast-share-status">' + esc(ui.podcastShareStatus[episode.id]) + "</p>"
            : "");
      } else {
        item += '<p class="podcast-pending">Audio in arrivo: incolla il link con ' +
          "«Modifica episodio» quando la registrazione è pronta.</p>";
      }
      item += '<div class="podcast-actions podcast-card-actions">' +
        '<button type="button" class="btn" aria-label="Modifica episodio: ' + esc(episode.title) +
        '" data-act="podcast-edit" data-arg="' + esc(episode.id) + '">' +
        icon("pencil", 13) + " Modifica episodio</button>";
      if (ui.podcastConfirmDelete === episode.id) {
        item += '<span class="confirm-inline"><span class="q">Eliminare «' + esc(episode.title) + '»?</span>' +
          '<button type="button" class="btn btn-red" data-act="podcast-delete-confirm" data-arg="' +
          esc(episode.id) + '">Sì, elimina</button>' +
          '<button type="button" class="btn" data-act="podcast-delete-cancel">Annulla</button></span>';
      } else {
        item += '<button type="button" class="btn" aria-label="Elimina episodio: ' + esc(episode.title) +
          '" data-act="podcast-delete" data-arg="' + esc(episode.id) + '">' +
          icon("trash", 13) + " Elimina</button>";
      }
      item += "</div>";
      if (ui.podcastDraft && ui.podcastDraft.id === episode.id) item += podcastFormHtml();
      return item + "</li>";
    }).join("") + "</ul>";
    if (ui.podcastDraft && !ui.podcastDraft.id && ui.podcastDraft.series === series.id) {
      h += podcastFormHtml();
    }
    h += "</section>";
  });
  return h + "</div>";
}
function extraPage() {
  const body = ui.extraSection === "backup"
    ? "<div>" + backupPanel() + "</div>"
    : progressionPage();
  return "<div>" + chapterHeading("Extra") +
    sectionTabs("extra-section", "Sezioni extra", ui.extraSection, [
      ["progressione", "Progressione del Paladino"],
      ["backup", "Contenuti extra e backup"],
    ]) + body + "</div>";
}
const ENTRY_CONFIG = {
  storia: { heading: "Storia di Irath",
    emptyTitle: "La storia è ancora da scrivere",
    emptyText: "Aggiungi il primo capitolo della storia di Irath, dal castello bruciato alla gemma di Lendys.",
    addLabel: "Aggiungi il primo capitolo", titleLabel: "Titolo del capitolo",
    titlePlaceholder: "Es. Capitolo 22 — Dopo Oros Vulk", extraLabel: "Capitolo e periodo",
    extraPlaceholder: "Es. Capitolo 22 · Gennaio 2027",
    bodyLabel: "Capitolo", bodyPlaceholder: "Scrivi come Irath, in prima persona…",
    showDate: true, dateAsText: true },
  session: { heading: "Sessioni e recap",
    emptyTitle: "Nessuna sessione ancora raccontata",
    emptyText: "Quando la prossima sessione finisce, scrivi qui il recap: cosa è successo, chi avete incontrato e il momento che non vuoi dimenticare.",
    addLabel: "Scrivi la prima sessione", titleLabel: "Titolo della sessione",
    titlePlaceholder: "Es. La discesa nella cripta", extraLabel: "Momenti memorabili",
    extraPlaceholder: "La frase, il tiro di dado o la scena da ricordare…", extraAsBlock: true,
    bodyLabel: "Recap", bodyPlaceholder: "Racconta la sessione…", showDate: true, chronological: true },
  lore: { heading: "Lore e luoghi",
    emptyTitle: "Le mappe sono ancora bianche",
    emptyText: "Aggiungi il primo luogo o frammento di lore che il party ha scoperto, così non andrà perduto tra una sessione e l'altra.",
    addLabel: "Aggiungi la prima voce di lore", titleLabel: "Nome del luogo o della voce",
    titlePlaceholder: "Es. La torre sommersa", extraLabel: "Tipo e area",
    extraPlaceholder: "Es. Luogo · Deserto di Solis — oppure Fazione, Figura, Evento…",
    bodyLabel: "Descrizione", bodyPlaceholder: "Cosa sapete di questo luogo o di questa storia…" },
  party: { heading: "Personaggi e party",
    emptyTitle: "Irath viaggia ancora da solo, su queste pagine",
    emptyText: "Aggiungi i compagni del party e i personaggi importanti incontrati in campagna.",
    addLabel: "Aggiungi il primo personaggio", titleLabel: "Nome del personaggio",
    titlePlaceholder: "Es. Nome del compagno", extraLabel: "Ruolo, razza o classe",
    extraPlaceholder: "Es. Compagnia dei Sette · Druida — oppure locandiere, rivale…",
    bodyLabel: "Scheda: storia, relazioni, oggetti ed eventi",
    bodyPlaceholder: "Storia nota, relazione con Irath, oggetti ed eventi importanti…" },
  note: { heading: "Note scritte",
    emptyTitle: "Nessuna nota ancora",
    emptyText: "Scrivi qui idee, indizi, nomi da ricordare e tutto ciò che non deve andare perduto tra una sessione e l'altra.",
    addLabel: "Scrivi la prima nota", titleLabel: "Titolo della nota",
    titlePlaceholder: "Es. Indizi sulla cripta", extraLabel: "Categoria o tag",
    extraPlaceholder: "Es. Indizi, Da fare, Nomi…", bodyLabel: "Nota", bodyPlaceholder: "Scrivi liberamente…" },
};
function formatEntryDate(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || "");
  if (!m) return value || "";
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
    .toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" });
}
/* Tipo e area di una voce Lore si leggono da «Tipo · Area» nel campo tipo. */
function loreParts(entry) {
  const parts = String(entry.extra || "").split(/[·|]/).map((x) => x.trim()).filter(Boolean);
  return { type: parts[0] || "", area: parts.slice(1).join(" · ") };
}
/* Ottimizzazione Diario (2026-12-29): ricerca senza accenti e multi-parola,
   ordine consigliato con gruppi, filtri party/note, testi lunghi espandibili
   e segnalazione dei possibili duplicati senza cancellare contenuti diversi. */
function entryMatchesQuery(entry, query) {
  const terms = normalizeKey(query).split(" ").filter(Boolean);
  if (!terms.length) return true;
  const haystack = normalizeKey(
    entry.title + " " + entry.extra + " " + entry.body + " " + entry.dateText);
  return terms.every((term) => haystack.includes(term));
}
function entryUpdatedTime(entry) {
  const time = Date.parse(entry.updatedAt || entry.createdAt || "");
  return Number.isFinite(time) ? time : 0;
}
function partyRank(entry) {
  const title = normalizeKey(entry.title);
  const extra = normalizeKey(entry.extra);
  if (title.startsWith("irath")) return 0;
  const known = { thordak: 1, loki: 2, enel: 3, fiona: 4, zarak: 5, otto: 6, hiril: 7 };
  const first = title.split(" ")[0] || "";
  if (known[first] !== undefined) return known[first];
  if (title.startsWith("boreas")) return 90;
  if (extra.includes("compagnia dei sette")) return 20;
  if (extra.includes("alleat")) return 80;
  return 50;
}
function isCompagniaEntry(entry) { return partyRank(entry) <= 20; }
function loreTypeRank(type) {
  const key = normalizeKey(type);
  if (key.startsWith("luog")) return 0;
  if (key.startsWith("figur")) return 1;
  if (key.startsWith("event")) return 2;
  if (key.startsWith("oggett")) return 3;
  if (key.startsWith("fazion")) return 4;
  if (key.startsWith("titol")) return 5;
  return type ? 6 : 7;
}
function loreGroupLabel(type) {
  const key = normalizeKey(type);
  if (key.startsWith("luog")) return "Luoghi";
  if (key.startsWith("figur")) return "Figure";
  if (key.startsWith("event")) return "Eventi";
  if (key.startsWith("oggett")) return "Oggetti";
  if (key.startsWith("fazion")) return "Fazioni";
  if (key.startsWith("titol")) return "Titoli";
  return type || "Altre voci";
}
function noteTags(entry) {
  return String(entry.extra || "").split(/[,;]/).map((tag) => tag.trim()).filter(Boolean);
}
function entryBodyPreview(body) {
  const text = String(body || "");
  if (text.length <= 760) return text;
  const cut = text.slice(0, 620);
  const paragraph = cut.lastIndexOf("\n\n");
  const space = cut.lastIndexOf(" ");
  const end = paragraph > 320 ? paragraph : space > 320 ? space : 620;
  return cut.slice(0, end).trim() + "…";
}
/* Mappe illustrate originali per i luoghi chiave (2026-12-27): mostrate finché
   Andrea non carica una sua mappa, che ha sempre precedenza. */
const BUNDLED_MAPS = [
  { match: /sonno del drago/i, src: (window.IRATH_MAPS||{}).sonno||"", caption: "Mappa illustrata di Sonno del Drago" },
  { match: /veridiana|foresta di smeraldo/i, src: (window.IRATH_MAPS||{}).veridiana||"", caption: "Mappa illustrata di Veridiana e della Foresta di Smeraldo" },
  { match: /^zahar$/i, src: (window.IRATH_MAPS||{}).zahar||"", caption: "Mappa illustrata di Zahar" },
  { match: /distesa di glacis|oros vulk/i, src: (window.IRATH_MAPS||{}).glacis||"", caption: "Mappa illustrata della Distesa di Glacis e di Oros Vulk" },
];
function bundledMapFor(title) {
  return BUNDLED_MAPS.find((m) => m.match.test(title || ""));
}
function loreMapHtml(entry) {
  const bundled = entry.mapDataUrl ? null : bundledMapFor(entry.title);
  if (entry.mapDataUrl || bundled) {
    const src = entry.mapDataUrl || bundled.src;
    return '<div class="lore-map">' +
      '<button type="button" class="lore-map-thumb" aria-label="Ingrandisci la mappa di ' + esc(entry.title) +
      '" data-act="map-open" data-arg="' + entry.id + '">' +
      '<img src="' + src + '" alt="' + esc(bundled ? bundled.caption : "Mappa di " + entry.title) + '" loading="lazy"></button>' +
      '<div class="actions">' +
      '<button type="button" class="btn btn-red" data-act="map-open" data-arg="' + entry.id + '">' +
      icon("map", 14) + " Ingrandisci mappa</button>" +
      (bundled ? '<span class="small muted">' + esc(bundled.caption) + ': carica la tua mappa per sostituirla.</span>' : "") +
      '<label class="btn file-btn">' + (bundled ? "Carica la tua mappa" : "Sostituisci mappa") +
      '<input type="file" accept="image/*" aria-label="Sostituisci la mappa di ' + esc(entry.title) +
      '" hidden data-map-file="' + entry.id + '"></label>' +
      (bundled ? "" : ui.mapConfirmRemove === entry.id
        ? '<span class="confirm-inline"><span class="q">Rimuovere la mappa di «' + esc(entry.title) + '»?</span>' +
          '<button type="button" class="btn btn-red" data-act="map-remove-confirm" data-arg="' + entry.id + '">Sì, rimuovi</button>' +
          '<button type="button" class="btn" data-act="map-remove-cancel">Annulla</button></span>'
        : '<button type="button" class="btn" data-act="map-remove" data-arg="' + entry.id + '">' +
          icon("trash", 14) + " Rimuovi mappa</button>") +
      "</div></div>";
  }
  return '<div class="lore-map"><div class="actions">' +
    '<label class="btn btn-outline-red file-btn">' + icon("map", 15) + " Carica mappa" +
    '<input type="file" accept="image/*" aria-label="Carica una mappa per ' + esc(entry.title) +
    '" hidden data-map-file="' + entry.id + '"></label>' +
    '<span class="small muted">Immagine dal dispositivo: viene ridimensionata, salvata in questo browser e inclusa nel backup JSON/GitHub.</span>' +
    "</div></div>";
}
function partyPhotoHtml(entry) {
  const photo = entry.photoDataUrl || "";
  let h = '<div class="party-photo">';
  h += '<div class="actions">' +
    '<label class="btn btn-outline-red file-btn">' + icon("image", 15) + " " +
    (photo ? "Cambia foto" : "Carica foto") +
    '<input type="file" accept="image/*" aria-label="' +
    (photo ? "Cambia" : "Carica") + ' la foto di ' + esc(entry.title) +
    '" hidden data-photo-file="' + entry.id + '"></label>';
  if (photo) {
    h += ui.photoConfirmRemove === entry.id
      ? '<span class="confirm-inline"><span class="q">Rimuovere la foto di «' + esc(entry.title) + '»?</span>' +
        '<button type="button" class="btn btn-red" data-act="photo-remove-confirm" data-arg="' + entry.id + '">Sì, rimuovi</button>' +
        '<button type="button" class="btn" data-act="photo-remove-cancel">Annulla</button></span>'
      : '<button type="button" class="btn" data-act="photo-remove" data-arg="' + entry.id + '">' +
        icon("trash", 14) + " Rimuovi foto</button>";
  }
  h += '<span class="small muted">' + (photo
    ? "Foto accanto al nome, stesso formato per tutti."
    : "Aggiungi una foto: comparirà accanto al nome.") +
    "</span></div></div>";
  return h;
}
function entrySection(kind, withHeading) {
  const cfg = ENTRY_CONFIG[kind];
  const entries = state.entries.filter((e) => e.kind === kind);
  const query = ui.entryQuery[kind] || "";
  const sort = (kind === "session" || kind === "storia") ? "consigliato" : (ui.entrySort[kind] || "consigliato");
  const countBy = (values) => {
    const counts = new Map();
    values.filter(Boolean).forEach((value) => counts.set(value, (counts.get(value) || 0) + 1));
    return Array.from(counts.entries()).sort((a, b) => a[0].localeCompare(b[0], "it"));
  };
  const loreTypes = kind === "lore" ? countBy(entries.map((e) => loreParts(e).type)) : [];
  const loreAreas = kind === "lore" ? countBy(entries.map((e) => loreParts(e).area)) : [];
  const noteTagOptions = kind === "note"
    ? countBy(entries.flatMap((e) => noteTags(e))) : [];
  const duplicateTitleCounts = new Map();
  entries.forEach((entry) => {
    const key = normalizeKey(entry.title);
    if (key) duplicateTitleCounts.set(key, (duplicateTitleCounts.get(key) || 0) + 1);
  });
  const duplicateTitles = Array.from(duplicateTitleCounts.entries())
    .filter(([, count]) => count > 1)
    .map(([key, count]) => ({
      title: (entries.find((e) => normalizeKey(e.title) === key) || {}).title || key,
      count,
    }))
    .sort((a, b) => a.title.localeCompare(b.title, "it"));
  const isDuplicateTitle = (entry) =>
    (duplicateTitleCounts.get(normalizeKey(entry.title)) || 0) > 1;

  let visible = entries.filter((e) => entryMatchesQuery(e, query));
  if (kind === "lore") {
    if (ui.loreType) visible = visible.filter((e) => loreParts(e).type === ui.loreType);
    if (ui.loreArea) visible = visible.filter((e) => loreParts(e).area === ui.loreArea);
    if (ui.loreOnlyMaps) visible = visible.filter((e) => e.mapDataUrl || bundledMapFor(e.title));
  }
  if (kind === "party") {
    if (ui.partyFilter === "compagnia") visible = visible.filter(isCompagniaEntry);
    if (ui.partyFilter === "alleati") visible = visible.filter((e) => !isCompagniaEntry(e));
    if (ui.partyFilter === "foto") visible = visible.filter((e) => e.photoDataUrl);
    if (ui.partyFilter === "senza-foto") visible = visible.filter((e) => !e.photoDataUrl);
  }
  if (kind === "note" && ui.noteTag) {
    visible = visible.filter((e) => noteTags(e).some((tag) =>
      normalizeKey(tag) === normalizeKey(ui.noteTag)));
  }
  visible = visible.slice().sort((a, b) => {
    if (cfg.chronological) {
      const ka = /^\d{4}-\d{2}-\d{2}$/.test(a.dateText) ? a.dateText : "";
      const kb = /^\d{4}-\d{2}-\d{2}$/.test(b.dateText) ? b.dateText : "";
      return ka.localeCompare(kb) || a.id - b.id;
    }
    if (sort === "titolo") return a.title.localeCompare(b.title, "it") || a.id - b.id;
    if (sort === "recenti") return entryUpdatedTime(b) - entryUpdatedTime(a) || b.id - a.id;
    if (sort === "vecchie") return entryUpdatedTime(a) - entryUpdatedTime(b) || a.id - b.id;
    if (kind === "lore") {
      const typeA = loreParts(a).type;
      const typeB = loreParts(b).type;
      return loreTypeRank(typeA) - loreTypeRank(typeB) ||
        typeA.localeCompare(typeB, "it") ||
        a.title.localeCompare(b.title, "it") || a.id - b.id;
    }
    if (kind === "party") {
      return partyRank(a) - partyRank(b) ||
        a.title.localeCompare(b.title, "it") || a.id - b.id;
    }
    if (kind === "storia") {
      return storiaRank(a) - storiaRank(b) || a.id - b.id;
    }
    if (kind === "note") {
      const tagA = noteTags(a)[0] || "";
      const tagB = noteTags(b)[0] || "";
      return (tagA ? 0 : 1) - (tagB ? 0 : 1) ||
        tagA.localeCompare(tagB, "it") ||
        entryUpdatedTime(b) - entryUpdatedTime(a) || b.id - a.id;
    }
    return a.id - b.id;
  });
  const grouped = (() => {
    if (cfg.chronological || sort !== "consigliato" || kind === "session" || kind === "storia") {
      return [{ label: "", entries: visible }];
    }
    const groups = new Map();
    visible.forEach((entry) => {
      const label = kind === "lore"
        ? loreGroupLabel(loreParts(entry).type)
        : kind === "party"
          ? (isCompagniaEntry(entry) ? "Compagnia dei Sette" : "Alleati e altri personaggi")
          : (noteTags(entry)[0] || "Senza categoria");
      groups.set(label, (groups.get(label) || []).concat([entry]));
    });
    const result = Array.from(groups.entries()).map(([label, groupEntries]) =>
      ({ label, entries: groupEntries }));
    if (kind === "note" && result.length === 1 && result[0].label === "Senza categoria") {
      return [{ label: "", entries: visible }];
    }
    return result;
  })();
  const hasActiveFilters = Boolean(query.trim() || ui.loreType || ui.loreArea ||
    ui.loreOnlyMaps || ui.partyFilter || ui.noteTag || sort !== "consigliato");
  const editing = ui.entryEditing && ui.entryEditing.kind === kind ? ui.entryEditing : null;
  let h = "<div>";
  {
    let sh = '<label class="search-wrap" style="flex:1;min-width:200px">' + icon("search", 15) +
      '<input class="search-input" type="search" aria-label="' +
      (kind === "storia" ? "Cerca nei capitoli della storia" :
        kind === "session" ? "Cerca nei riassunti delle sessioni" :
        kind === "lore" ? "Cerca in lore e luoghi" :
        kind === "party" ? "Cerca nei personaggi e party" : "Cerca nelle note") +
      '" placeholder="' +
      (kind === "storia" ? "Cerca nei capitoli (luogo, nome, evento)…" :
        kind === "session" ? "Cerca nei riassunti (luogo, nome, evento)…" :
        kind === "lore" ? "Cerca un luogo, una figura, un evento…" :
        kind === "party" ? "Cerca un compagno, ruolo, oggetto…" :
        "Cerca nelle note (titolo, categoria, testo)…") +
      '" value="' + esc(query) + '" data-search="entryQuery.' + kind + '"></label>';
    {
      let fh = '<div class="lore-filter-row">';
      if (kind === "lore") {
        fh += '<label class="lore-filter">Tipo <select aria-label="Filtra per tipo" data-lore-filter="loreType">' +
          '<option value="">Tutti i tipi (' + entries.length + ')</option>' +
          loreTypes.map(([t, count]) => '<option value="' + esc(t) + '"' +
            (ui.loreType === t ? " selected" : "") + ">" + esc(t) + " (" + count + ")</option>").join("") +
          "</select></label>" +
          (loreAreas.length
            ? '<label class="lore-filter">Area <select aria-label="Filtra per area o regione" data-lore-filter="loreArea">' +
              '<option value="">Tutte le aree</option>' +
              loreAreas.map(([a, count]) => '<option value="' + esc(a) + '"' +
                (ui.loreArea === a ? " selected" : "") + ">" + esc(a) + " (" + count + ")</option>").join("") +
              "</select></label>"
            : "") +
          '<label class="lore-filter lore-check"><input type="checkbox" data-lore-filter="loreOnlyMaps"' +
          (ui.loreOnlyMaps ? " checked" : "") + "> Solo con mappa</label>";
      }
      if (kind === "party") {
        fh += '<label class="lore-filter">Gruppo <select aria-label="Filtra personaggi per gruppo" data-entry-filter="party:partyFilter">' +
          '<option value=""' + (!ui.partyFilter ? " selected" : "") + ">Tutti (" + entries.length + ")</option>" +
          '<option value="compagnia"' + (ui.partyFilter === "compagnia" ? " selected" : "") +
            ">Compagnia dei Sette (" + entries.filter(isCompagniaEntry).length + ")</option>" +
          '<option value="alleati"' + (ui.partyFilter === "alleati" ? " selected" : "") +
            ">Alleati e altri (" + entries.filter((e) => !isCompagniaEntry(e)).length + ")</option>" +
          '<option value="foto"' + (ui.partyFilter === "foto" ? " selected" : "") +
            ">Con foto (" + entries.filter((e) => e.photoDataUrl).length + ")</option>" +
          '<option value="senza-foto"' + (ui.partyFilter === "senza-foto" ? " selected" : "") +
            ">Senza foto (" + entries.filter((e) => !e.photoDataUrl).length + ")</option>" +
          "</select></label>";
      }
      if (kind === "note" && noteTagOptions.length) {
        fh += '<label class="lore-filter">Categoria <select aria-label="Filtra note per categoria o tag" data-entry-filter="note:noteTag">' +
          '<option value=""' + (!ui.noteTag ? " selected" : "") + ">Tutte (" + entries.length + ")</option>" +
          noteTagOptions.map(([tag, count]) => '<option value="' + esc(tag) + '"' +
            (ui.noteTag === tag ? " selected" : "") + ">" + esc(tag) + " (" + count + ")</option>").join("") +
          "</select></label>";
      }
      fh += '<label class="lore-filter">Ordine <select aria-label="Ordina le voci" data-entry-filter="' +
        kind + ':sort">' +
        [["consigliato", "Consigliato"], ["titolo", "Titolo A–Z"],
         ["recenti", "Più recenti"], ["vecchie", "Più vecchie"]]
          .map(([value, label]) => '<option value="' + value + '"' +
            (sort === value ? " selected" : "") + ">" + label + "</option>").join("") +
        "</select></label>" +
        (hasActiveFilters
          ? '<button type="button" class="btn" data-act="entry-filters-reset" data-arg="' +
            kind + '">Azzera filtri</button>'
          : "") +
        "</div>";
      h += '<div class="chapter-head">' +
        searchFilterHeading("diario-" + kind, cfg.heading || "voci del diario",
          "<h1>" + esc(cfg.heading || "") + "</h1>", sh, fh,
          { center: true, forceOpen: !!query, active: hasActiveFilters, hideTools: !!editing,
            add: editing ? "" : plusBtn("entry-add", kind, entries.length === 0 ? cfg.addLabel : kind === "storia" ? "Aggiungi un capitolo" : kind === "session" ? "Nuova sessione" : "Aggiungi una voce") }) +
        (cfg.intro ? "<p>" + esc(cfg.intro) + "</p>" : "") + ornament() + "</div>";
    }
    if (!editing) {
    if (duplicateTitles.length) {
      h += '<p class="duplicate-warning" role="status">Possibili duplicati: ' +
        duplicateTitles.map((d) => esc(d.title) + " (" + d.count + " voci)").join(", ") +
        ". Non ho cancellato nulla: confronta le voci con lo stesso titolo ed elimina solo quella in più, se serve.</p>";
    }
    }
  }
  if (editing && ui.entryDraft) {
    const d = ui.entryDraft;
    h += '<form class="entry-form" data-form="entry" data-arg="' + kind + '"><h2>' +
      esc(editing.id === null
        ? (ui.entryDraftIsNewSession && kind === "session"
          ? "Nuova sessione — recap da compilare" : cfg.addLabel)
        : "Modifica la voce") + '</h2><div class="fields">' +
      '<div><label class="field-label" for="' + kind + '-title">' + esc(cfg.titleLabel) + "</label>" +
      '<input class="field" id="' + kind + '-title" maxlength="160" placeholder="' + esc(cfg.titlePlaceholder) +
      '" value="' + esc(d.title) + '" data-draft="entryDraft.title"></div>' +
      (cfg.showDate
        ? '<div><label class="field-label" for="' + kind + '-date">' +
          (cfg.dateAsText ? "Periodo" : "Data della sessione") + '</label>' +
          '<input class="field" id="' + kind + '-date" type="' + (cfg.dateAsText ? "text" : "date") +
          '" style="max-width:224px"' + (cfg.dateAsText ? ' placeholder="Es. Gennaio 2027"' : "") +
          ' value="' + esc(d.dateText) + '" data-draft="entryDraft.dateText"></div>'
        : "") +
      (cfg.extraLabel && !cfg.extraAsBlock
        ? '<div><label class="field-label" for="' + kind + '-extra">' + esc(cfg.extraLabel) + "</label>" +
          '<input class="field" id="' + kind + '-extra" maxlength="500" placeholder="' + esc(cfg.extraPlaceholder) +
          '" value="' + esc(d.extra) + '" data-draft="entryDraft.extra"></div>'
        : "") +
      '<div><label class="field-label" for="' + kind + '-body">' + esc(cfg.bodyLabel) + "</label>" +
      '<textarea class="field" id="' + kind + '-body" maxlength="20000" rows="7" placeholder="' +
      esc(cfg.bodyPlaceholder) + '" data-draft="entryDraft.body">' + esc(d.body) + "</textarea></div>" +
      (cfg.extraLabel && cfg.extraAsBlock
        ? '<div><label class="field-label" for="' + kind + '-extra">' + esc(cfg.extraLabel) + "</label>" +
          '<textarea class="field" id="' + kind + '-extra" maxlength="500" rows="3" placeholder="' +
          esc(cfg.extraPlaceholder) + '" data-draft="entryDraft.extra">' + esc(d.extra) + "</textarea></div>"
        : "") +
      "</div>" +
      (ui.entryError ? '<p class="form-error" role="alert">' + esc(ui.entryError) + "</p>" : "") +
      '<div class="save-bar"><button type="submit" class="btn btn-red btn-big">' + icon("check", 16) + " Salva nel diario</button>" +
      '<button type="button" class="btn btn-big" data-act="entry-cancel">Annulla</button></div></form>';
  }
  if (entries.length === 0 && !editing) {
    h += '<div class="empty-state">' + icon("feather", 28) + "<h2>" + esc(cfg.emptyTitle) + "</h2><p>" +
      esc(cfg.emptyText) + "</p></div>";
  }
  if (entries.length > 0 && visible.length === 0 && !editing) {
    h += '<p class="center muted" style="padding:24px 0;font-size:15px">' +
      "Nessuna voce corrisponde a ricerca e filtri.</p>";
  }
  const articleHtml = (entry) => {
    const updated = kind === "note" && entryUpdatedTime(entry)
      ? "Aggiornata il " + new Date(entryUpdatedTime(entry)).toLocaleDateString("it-IT",
          { day: "numeric", month: "long", year: "numeric" })
      : "";
    const metaParts = [
      entry.dateText ? formatEntryDate(entry.dateText) : kind === "session" ? "Prima del 25 marzo 2026" : "",
      entry.extra && !cfg.extraAsBlock ? entry.extra : "",
      updated,
    ].filter(Boolean);
    const expanded = Boolean(ui.entryExpanded[entry.id]);
    const bodyHtml = entry.body
      ? '<p class="body">' + esc(expanded || query.trim() ? entry.body : entryBodyPreview(entry.body)) + "</p>" +
        (entry.body.length > 770 && !query.trim()
          ? '<button type="button" class="btn entry-read-more" aria-expanded="' + expanded +
            '" aria-label="' + (expanded ? "Mostra meno" : "Leggi tutto") + ": " + esc(entry.title) +
            '" data-act="entry-toggle-body" data-arg="' + entry.id + '">' +
            (expanded ? "Mostra meno" : "Leggi tutto") + "</button>"
          : "")
      : "";
    return '<article class="entry entry-box"><h2>' +
      (kind === "party" && (entry.photoDataUrl || /^irath/i.test(entry.title))
        ? '<img class="avatar" src="' + (entry.photoDataUrl || window.IRATH_ASSETS.avatar) + '" alt="Foto di ' + esc(entry.title) + '">'
        : "") +
      "<span>" + esc(entry.title) + "</span>" +
      (isDuplicateTitle(entry) ? '<span class="duplicate-badge">Possibile duplicato</span>' : "") +
      "</h2>" +
      (metaParts.length ? '<p class="meta">' + esc(metaParts.join(" · ")) + "</p>" : "") +
      (kind === "party" ? partyPhotoHtml(entry) : "") +
      bodyHtml +
      (entry.extra && cfg.extraAsBlock
        ? '<div class="moments"><h3>Momenti memorabili</h3><p>' + esc(entry.extra) + "</p></div>"
        : "") +
      (kind === "lore" ? loreMapHtml(entry) : "") +
      '<div class="actions"><button type="button" class="btn" data-act="entry-edit" data-arg="' + entry.id + '">' +
      icon("pencil", 14) + " Modifica</button>" +
      (ui.entryConfirmDelete === entry.id
        ? '<span class="confirm-inline"><span class="q">Eliminare davvero «' + esc(entry.title) + '»?</span>' +
          '<button type="button" class="btn btn-red" data-act="entry-delete-confirm" data-arg="' + entry.id + '">Sì, elimina</button>' +
          '<button type="button" class="btn" data-act="entry-delete-cancel">Annulla</button></span>'
        : '<button type="button" class="btn" data-act="entry-delete" data-arg="' + entry.id + '">' +
          icon("trash", 14) + " Elimina</button>") +
      "</div></article>";
  };
  h += '<div class="entry-groups">' + grouped.map((group) =>
    '<section class="entry-group"' +
    (group.label ? ' aria-label="' + esc(group.label) + '"' : "") + ">" +
    (group.label
      ? '<h3 class="entry-group-title">' + esc(group.label) +
"</h3>"
      : "") +
    '<div class="entries">' + group.entries.map(articleHtml).join("") + "</div></section>"
  ).join("") + "</div></div>";
  return h;
}
function sketchSection() {
  const colors = [["Inchiostro", "#2b2016"], ["Cremisi", "#8e2434"], ["Oro", "#96702c"], ["Grigio", "#6b6b6b"]];
  const widths = [["Sottile", 2], ["Media", 4], ["Spessa", 8]];
  const strokes = ui.sketchStrokes || [];
  return '<div><div class="sketch-tools">' +
    '<button type="button" class="chip' + (ui.sketchTool === "pen" ? " active" : "") +
    '" aria-pressed="' + (ui.sketchTool === "pen") + '" data-act="sketch-tool" data-arg="pen">' +
    icon("pen", 15) + " Penna</button>" +
    '<button type="button" class="chip' + (ui.sketchTool === "eraser" ? " active" : "") +
    '" aria-pressed="' + (ui.sketchTool === "eraser") + '" data-act="sketch-tool" data-arg="eraser">' +
    icon("eraser", 15) + " Gomma</button>" +
    '<div class="sketch-colors" role="group" aria-label="Colore dell\'inchiostro">' +
    colors.map(([name, value]) =>
      '<button type="button" class="' + (ui.sketchColor === value ? "active" : "") +
      '" aria-label="Inchiostro ' + name + '" aria-pressed="' + (ui.sketchColor === value) +
      '" style="background:' + value + '" data-act="sketch-color" data-arg="' + value + '"></button>').join("") +
    '</div><div style="display:flex;gap:6px" role="group" aria-label="Spessore del tratto">' +
    widths.map(([name, value]) =>
      '<button type="button" class="chip' + (ui.sketchWidth === value ? " active" : "") +
      '" aria-label="Penna ' + name.toLowerCase() + '" aria-pressed="' + (ui.sketchWidth === value) +
      '" data-act="sketch-width" data-arg="' + value + '">' + name + "</button>").join("") +
    '</div></div><div class="sketch-wrap"><canvas id="sketch-canvas" role="img" ' +
    'aria-label="Pagina schizzi: disegna con il dito o con il mouse"></canvas></div>' +
    '<div class="sketch-actions">' +
    '<button type="button" class="btn btn-red" data-act="sketch-save">' + icon("check", 15) + " Salva schizzo</button>" +
    '<button type="button" class="btn" data-act="sketch-undo"' + (strokes.length === 0 ? " disabled" : "") + ">" +
    icon("rotate", 15) + " Annulla ultimo tratto</button>" +
    (ui.sketchConfirmClear
      ? '<span class="confirm-inline"><span class="q">Cancellare tutto lo schizzo?</span>' +
        '<button type="button" class="btn btn-red" data-act="sketch-clear-confirm">Sì, cancella</button>' +
        '<button type="button" class="btn" data-act="sketch-clear-cancel">Annulla</button></span>'
      : '<button type="button" class="btn" data-act="sketch-clear"' + (strokes.length === 0 ? " disabled" : "") + ">" +
        icon("trash", 15) + " Cancella tutto</button>") +
    (ui.sketchStatus ? '<span role="status" class="small muted">' + esc(ui.sketchStatus) + "</span>" : "") +
    '</div><p class="small muted" style="margin-top:10px">Disegna con il dito o con il mouse: lo schizzo si salva da solo quando sollevi la penna.</p></div>';
}
function notesSection() {
  return "<div>" + (ui.notesTab === "schizzi"
      ? chapterHeading("Note e schizzi") : "") +
    '<div class="notes-tabs" role="group" aria-label="Note scritte o schizzi">' +
    '<button type="button" class="chip' + (ui.notesTab === "note" ? " active" : "") +
    '" aria-pressed="' + (ui.notesTab === "note") + '" data-act="notes-tab" data-arg="note">' +
    icon("notebook", 16) + " Note scritte</button>" +
    '<button type="button" class="chip' + (ui.notesTab === "schizzi" ? " active" : "") +
    '" aria-pressed="' + (ui.notesTab === "schizzi") + '" data-act="notes-tab" data-arg="schizzi">' +
    icon("pen", 16) + " Pagina schizzi</button></div>" +
    (ui.notesTab === "note" ? entrySection("note", false) : sketchSection()) + "</div>";
}

/* ---------- Pagina Manuale (SRD 5.2.1 italiano) ---------- */
function normalizeSearchText(value) {
  return String(value || "").toLowerCase().normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ").trim();
}
function ensureSrdSearchIndex() {
  if (window.SRD_SEARCH_INDEX || ui.srdSearchState === "loading" || ui.srdSearchState === "error") return;
  ui.srdSearchState = "loading";
  const script = document.createElement("script");
  script.src = "srd-search.js";
  script.onload = () => { ui.srdSearchState = "ready"; render(); };
  script.onerror = () => { ui.srdSearchState = "error"; render(); };
  document.head.appendChild(script);
}
/* Testo SRD pagina per pagina (srd-pages.js, estratto dal PDF ufficiale):
   caricato solo aprendo la sezione SRD. Safari ignora #page nell'iframe e
   mostrava sempre pagina 1: il visore è testo, non dipende dal PDF. */
function ensureSrdPages() {
  if (window.SRD_PAGES || ui.srdPagesState === "loading" || ui.srdPagesState === "error") return;
  ui.srdPagesState = "loading";
  const script = document.createElement("script");
  script.src = "srd-pages.js";
  script.onload = () => { ui.srdPagesState = "ready"; render(); };
  script.onerror = () => { ui.srdPagesState = "error"; render(); };
  document.head.appendChild(script);
}
function srdPageHtml() {
  if (!window.SRD_PAGES) {
    return ui.srdPagesState === "error"
      ? '<p role="alert" class="srd-status srd-error">Testo SRD non caricato: usa «PDF ufficiale a tutto schermo» qui sopra.</p>'
      : '<p role="status" class="srd-status">Carico il testo dell\'SRD…</p>';
  }
  const blocks = window.SRD_PAGES[ui.manualPage - 1] || [];
  return '<div class="srd-page-text">' + blocks.map(([type, text], index) => {
    if (type === "h") {
      return '<h3 class="srd-h' + (index === 0 ? " srd-h-first" : "") + '">' + esc(text) + "</h3>";
    }
    if (type === "l") {
      return '<div class="srd-lines">' + String(text).split("\n").map((line) =>
        "<p>" + esc(line) + "</p>").join("") + "</div>";
    }
    if (type === "r") return '<p class="srd-row">' + esc(text) + "</p>";
    return '<p class="srd-p">' + esc(text) + "</p>";
  }).join("") + "</div>";
}
function scrollToSrdSection() {
  window.setTimeout(() => {
    const section = document.querySelector(".srd-section");
    if (section) section.scrollIntoView({ behavior: "smooth", block: "start" });
    const content = document.querySelector(".srd-content");
    if (content) content.scrollTop = 0;
  }, 60);
}
function searchSrd(query) {
  const index = window.SRD_SEARCH_INDEX;
  if (!index) return null;
  const phrase = normalizeSearchText(query).slice(0, 120);
  /* Query lunghe o ripetute: termini unici, max 8, ricerca sempre rapida. */
  const queryTerms = Array.from(new Set(phrase.split(" ").filter((t) => t.length >= 3)))
    .slice(0, 8).map((t) => t.slice(0, 40));
  if (queryTerms.length === 0) return { results: [], totalPages: 0 };
  const scores = new Map();
  const add = (page, points, term) => {
    const entry = scores.get(page) || { score: 0, matched: new Set() };
    entry.score += points;
    if (term) entry.matched.add(term);
    scores.set(page, entry);
  };
  queryTerms.forEach((queryTerm) => {
    let exactPages = [];
    const prefixPages = new Set();
    index.terms.forEach((term, i) => {
      if (term === queryTerm) exactPages = index.pages[i] || [];
      else if (term.startsWith(queryTerm)) {
        (index.pages[i] || []).forEach((page) => prefixPages.add(page));
      }
    });
    exactPages.forEach((page) => add(page, 4, queryTerm));
    prefixPages.forEach((page) => { if (!exactPages.includes(page)) add(page, 1.5, queryTerm); });
  });
  SRD_BOOKMARKS.forEach((b) => {
    const name = normalizeSearchText(b.name);
    if (name === phrase || name.includes(phrase)) add(b.page, 60);
    else if (queryTerms.some((t) => name.split(" ").includes(t))) add(b.page, 18);
  });
  SRD_CHAPTERS.forEach((ch) => {
    const name = normalizeSearchText(ch.name);
    if (name === phrase || name.startsWith(phrase)) add(ch.page, 55);
    else if (name.includes(phrase)) add(ch.page, 35);
    else if (queryTerms.some((t) => name.split(" ").includes(t))) add(ch.page, 14);
  });
  const chapterFor = (page) => {
    let current = "";
    SRD_CHAPTERS.forEach((ch) => { if (ch.page <= page) current = ch.name; });
    return current;
  };
  const results = Array.from(scores.entries())
    .map(([page, entry]) => ({
      page, score: entry.score - (page <= 4 ? 25 : 0),
      context: chapterFor(page), matched: Array.from(entry.matched),
    }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || a.page - b.page);
  return { results: results.slice(0, 12), totalPages: results.length };
}
function shortManualQuery() {
  const q = ui.manualQueryApplied.trim();
  return q.length > 42 ? q.slice(0, 42) + "…" : q;
}
function srdSearchResultsHtml() {
  const query = ui.manualQueryApplied.trim();
  if (query.length < 3) return "";
  ensureSrdSearchIndex();
  const found = searchSrd(query);
  let h = '<div class="srd-results" aria-label="Risultati della ricerca nell\'SRD">';
  if (!found) {
    h += '<p role="status">' + (ui.srdSearchState === "error"
      ? "Indice di ricerca non caricato: riprova, oppure usa segnalibri e indice dei capitoli qui sotto."
      : "Carico l'indice di ricerca dell'SRD…") + "</p>";
  } else if (found.results.length === 0) {
    h += '<p role="status">Nessuna pagina dell\'SRD contiene «' + esc(shortManualQuery()) + "».</p>";
  } else {
    h += '<p role="status">«' + esc(shortManualQuery()) + "» compare in " + found.totalPages +
      " pagine dell'SRD: tocca un risultato per aprirlo nel visore.</p><ul>" +
      found.results.map((result) =>
        '<li><button type="button" class="srd-result" aria-label="Apri pagina ' + result.page +
        " dell'SRD nel visore: " + esc(result.context) + '" data-act="manual-page" data-arg="' + result.page + '">' +
        '<span class="pg">Pag. ' + result.page + '</span><span class="ctx"><span class="t">' +
        esc(result.context || "SRD 5.2.1") + '</span><span class="d">' +
        (result.matched.length > 0 ? "Contiene: " + esc(result.matched.join(", "))
          : "Capitolo o segnalibro corrispondente") +
        '</span></span></button>' +
        '<a class="srd-result-ext" href="' + SRD_URL + "#page=" + result.page +
        '" target="_blank" rel="noreferrer" aria-label="Apri pagina ' + result.page +
        ' dell\'SRD a tutto schermo">' + icon("external", 15) + "</a></li>").join("") + "</ul>";
  }
  return h + "</div>";
}

/* ---------- Manuale del Giocatore 2024 (copia Drive di Andrea) ----------
   Il PDF resta sul Drive di Andrea: qui c'e solo l'indice parola->pagine,
   nessun estratto di testo. Lettura a tutto schermo su Drive alla pagina. */
const PHB_PARTS = [
  { from: 1, to: 49, id: "1lz-nEXYNX4esTjthklc6A4gqlBrkQHWT" },
  { from: 50, to: 98, id: "1G8dWMEiUKm663ereHTpC77zXU6PBE3di" },
  { from: 99, to: 147, id: "1B7SCDhkleD2fPQJROqPNi5kiY4u04ZZP" },
  { from: 148, to: 196, id: "1brVYiFp5cHVhX9XmfbuW8Egtd1xOOF-j" },
  { from: 197, to: 245, id: "119rA-TsDNHw3oAvc5t_Dad6rhWhvUFtO" },
  { from: 246, to: 294, id: "183EWrXZr9CZbt209BeWiHBXR_Po-g_1L" },
  { from: 295, to: 343, id: "1Kln6mLmoszuD75ZjPAjw7rK7NPqyAd5H" },
  { from: 344, to: 390, id: "1n7S3UZY-EZSfsXgKIs1lGL2ZrpVkbJ0_" },
];
function phbUrl(page) {
  const part = PHB_PARTS.find((x) => page >= x.from && page <= x.to) || PHB_PARTS[0];
  return "https://drive.google.com/file/d/" + part.id + "/view?usp=drivesdk#page=" + (page - part.from + 1);
}
const PHB_CHAPTERS = [
  { name: "Capitolo 1 · Giocare a D&D", page: 10 },
  { name: "Capitolo 2 · Creazione del personaggio", page: 36 },
  { name: "Capitolo 3 · Classi (Paladino a pag. 134)", page: 52 },
  { name: "Capitolo 4 · Origini del personaggio", page: 180 },
  { name: "Capitolo 5 · Talenti", page: 202 },
  { name: "Capitolo 6 · Equipaggiamento", page: 216 },
  { name: "Capitolo 7 · Incantesimi", page: 238 },
];
const PHB_BOOKMARKS = [
  { name: "Combattimento", page: 26 },
  { name: "Condizioni e riposi", page: 31 },
  { name: "Paladino", page: 134 },
  { name: "Giuramento di Devozione", page: 138 },
  { name: "Equipaggiamento", page: 216 },
  { name: "Incantesimi", page: 238 },
];
function ensurePhbIndex() {
  if (ui.phbIndex || ui.phbState === "loading" || ui.phbState === "error") return;
  ui.phbState = "loading";
  fetch("indice-manuale.json").then((r) => { if (!r.ok) throw new Error("indice"); return r.json(); })
    .then((data) => { ui.phbIndex = data; ui.phbState = "ready"; render(); })
    .catch(() => { ui.phbState = "error"; render(); });
}
function searchPhb(query) {
  const data = ui.phbIndex;
  if (!data) return null;
  const terms = Array.from(new Set(normalizeSearchText(query).split(" ").filter((t) => t.length >= 3))).slice(0, 8);
  if (!terms.length) return { results: [], total: 0 };
  let pages = null;
  for (const term of terms) {
    const found = new Set();
    for (const word of Object.keys(data.index)) {
      if (word === term || word.startsWith(term)) data.index[word].forEach((pg) => found.add(pg));
    }
    pages = pages === null ? found : new Set(Array.from(pages).filter((pg) => found.has(pg)));
    if (!pages.size) break;
  }
  const sorted = Array.from(pages || []).sort((a, b) => a - b);
  return { total: sorted.length, results: sorted.slice(0, 20).map((page) => ({
    page, title: String((data.titles || [])[page - 1] || "").replace(/\s+/g, " ").trim().slice(0, 70),
  })) };
}
function phbSectionHtml() {
  const query = ui.manualQueryApplied.trim();
  const open = ui.phbOpen || query.length >= 3;
  let h = '<section class="srd-section" aria-label="Manuale del Giocatore 2024">' +
    '<button type="button" class="srd-toggle" aria-expanded="' + open +
    '" aria-label="' + (ui.phbOpen ? "Chiudi la sezione Manuale del Giocatore 2024" : "Apri la sezione Manuale del Giocatore 2024") +
    '" data-act="manual-phb-toggle">' + icon("book", 20) +
    '<span class="srd-toggle-text"><span class="srd-toggle-title">Manuale del Giocatore 2024</span>' +
    '<span class="srd-toggle-sub">' + (ui.phbOpen
      ? "Il tuo manuale su Drive, in 8 parti. Tocca per chiudere."
      : "Tocca per aprirlo: parti su Drive, capitoli e segnalibri.") +
    '</span></span><span class="srd-chevron' + (ui.phbOpen ? " open" : "") + '">' +
    icon("chevron", 20) + "</span></button>" +
    (open ? '<div class="srd-body">' : "");
  if (!open) return h + "</section>";
  h +=
    '<p class="small muted" style="margin:4px 0 8px">Il tuo manuale, dal tuo Drive: cerca qui sopra e tocca un risultato per aprirlo a tutto schermo nella parte giusta del manuale. Serve essere collegato al tuo account Google nel browser: le 8 parti sono private sul tuo Drive. Se Drive apre la prima pagina della parte, scorri fino alla pagina indicata sul segnalibro.</p>' +
    '<div class="bookmarks" aria-label="Parti del manuale su Drive">' + PHB_PARTS.map((part, i) =>
      '<a class="bookmark" href="' + phbUrl(part.from) + '" target="_blank" rel="noreferrer">Parte ' + (i + 1) + ' · pag. ' + part.from + '–' + part.to + '</a>').join("") + '</div>' +
    '<div class="manual-actions"><a class="btn btn-red" href="' + phbUrl(1) + '" target="_blank" rel="noreferrer">' +
    icon("book", 15) + " Leggi a tutto schermo</a></div>" +
    '<div class="bookmarks">' + PHB_CHAPTERS.map((ch) =>
      '<a class="bookmark" href="' + phbUrl(ch.page) + '" target="_blank" rel="noreferrer">' +
      esc(ch.name) + '<span class="p">pag. ' + ch.page + "</span></a>").join("") + "</div>" +
    '<p class="label" style="text-align:left;margin:12px 0 4px">Segnalibri rapidi · Manuale del Giocatore</p>' +
    '<div class="bookmarks">' + PHB_BOOKMARKS.map((b) =>
      '<a class="bookmark" href="' + phbUrl(b.page) + '" target="_blank" rel="noreferrer">' +
      esc(b.name) + '<span class="p">pag. ' + b.page + "</span></a>").join("") + "</div>";
  if (query.length >= 3) {
    ensurePhbIndex();
    const found = searchPhb(query);
    h += '<div class="srd-results" aria-label="Risultati nel Manuale del Giocatore 2024">';
    if (!found) h += '<p role="status">' + (ui.phbState === "error"
      ? "Indice del manuale non caricato: riprova tra un attimo." : "Carico l'indice del manuale…") + "</p>";
    else if (!found.results.length) h += '<p role="status">Nessuna pagina del Manuale del Giocatore contiene «' + esc(shortManualQuery()) + "».</p>";
    else h += '<p role="status">«' + esc(shortManualQuery()) + "» compare in " + found.total +
      ' pagine del Manuale del Giocatore: tocca per leggere su Drive.</p><ul>' +
      found.results.map((r) =>
        '<li><a class="srd-result" href="' + phbUrl(r.page) + '" target="_blank" rel="noreferrer" ' +
        'aria-label="Apri pagina ' + r.page + ' del Manuale del Giocatore su Drive">' +
        '<span class="pg">Pag. ' + r.page + '</span><span class="ctx"><span class="t">' +
        esc(r.title || "Manuale del Giocatore 2024") + "</span></span></a></li>").join("") + "</ul>";
    h += "</div>";
  }
  return h + "</div></section>";
}
function manualPage() {
  const c = C();
  const prog = progressionFor(c.level);
  const prepared = preparedSpellLabels();
  /* La ricerca usa la query "applicata" dopo il debounce: digitando, il
     visore PDF non si ricarica a ogni lettera (era il blocco segnalato). */
  const q = ui.manualQueryApplied.trim().toLowerCase();
  if (ui.srdOpen) ensureSrdPages();
  const matchingChapters = q
    ? SRD_CHAPTERS.filter((ch) => ch.name.toLowerCase().includes(q))
    : SRD_CHAPTERS;
  const matchingSections = MANUAL_SECTIONS.map((section) => ({
    section,
    entries: q ? section.items.filter((e) =>
      (e.name + " " + e.text + " " + section.title).toLowerCase().includes(q)) : section.items,
  })).filter(({ entries }) => entries.length > 0);
  const matchingSpells = q
    ? PALADIN_SPELLS.filter((s) => s.name.toLowerCase().includes(q)) : [];
  let h = '<div class="manual"><div class="chapter-head">' +
    searchFilterHeading("manuale", "manuale", "<h1>Manuale" + sectionHelp("Manuale", [
      ["Manuale principale", "Manuale del Giocatore 2024 dal tuo Drive, con ricerca per pagine qui sotto."],
      ["SRD 5.2.1", "SRD 5.2.1 in italiano (System Reference Document), da leggere qui dentro come testo, pagina per pagina, nella sezione chiudibile qui sotto, con segnalibri, indice per capitoli e PDF ufficiale a tutto schermo."],
      ["Regole e incantesimi", "Poi trovi le regole che servono a Irath e l'elenco dei suoi incantesimi. Per la consultazione completa resta anche il Manuale del Giocatore 2024 nel tuo Google Drive."],
      ["Irath", "Livello " + c.level + ": CD incantesimi " + c.spellSaveDc + ", attacco con incantesimo " + signed(c.spellAttackBonus) + ", " + prog.prepared + " incantesimi preparabili, slot " + prog.slots.filter((n) => n > 0).join(" / ") + "."],
    ]) + "</h1>",
      '<div class="manual-search" style="flex:1"><label class="search-wrap">' + icon("search", 15) +
        '<input class="search-input" type="search" aria-label="Cerca nel testo SRD, indice, nelle regole rapide e negli incantesimi da paladino" placeholder="Cerca nel manuale (es. paladino, condizioni, incantesimi)…" maxlength="80" value="' +
        esc(ui.manualQuery) + '" data-search="manualQuery"></label>' +
        (q ? '<p class="count" role="status">' + matchingChapters.length + " capitoli, " +
          matchingSections.reduce((n, x) => n + x.entries.length, 0) + " regole, " + matchingSpells.length +
          " incantesimi per «" + esc(shortManualQuery()) + "» nelle sezioni qui sotto.</p>" : "") +
        "</div>",
      '<button type="button" class="btn" aria-pressed="' + !!ui.srdOpen + '" data-act="manual-srd-toggle">' +
        (ui.srdOpen ? "Nascondi" : "Mostra") + " SRD 5.2.1</button>",
      { center: true, forceOpen: !!ui.manualQuery, active: !!ui.srdOpen }) +
    ornament() + "</div>" +
    '<div class="manual-stats">' +
    '<span>Irath: paladino di <strong>' + c.level + "° livello</strong></span>" +
    '<span>CD incantesimi <strong>' + c.spellSaveDc + "</strong></span>" +
    '<span>Attacco incantesimi <strong>' + signed(c.spellAttackBonus) + "</strong></span>" +
    '<span>Preparati: <strong>' + prepared.length + " su " + prog.prepared + "</strong></span>" +
    '<span>Slot del livello: <strong>' +
    esc(prog.slots.map((n, i) => (n > 0 ? n + "×" + (i + 1) + "°" : null)).filter(Boolean).join(" · ") || "nessuno") +
    "</strong></span></div>" +
    '<div class="manual-actions">' +
    '<a class="btn" href="' + phbUrl(1) + '" target="_blank" rel="noreferrer">' +
    icon("book", 15) + " Manuale del Giocatore 2024 su Drive</a>" +
    '<button type="button" class="btn" data-act="go" data-arg="irath">Torna alla scheda</button>' +
    '<button type="button" class="btn" data-act="go-extra-progressione">Progressione 1–20</button></div>' +
'' + srdSearchResultsHtml() +
     '<section class="srd-section" aria-label="SRD 5.2.1">' +
    '<button type="button" class="srd-toggle" aria-expanded="' + ui.srdOpen +
    '" aria-label="' + (ui.srdOpen ? "Chiudi la sezione SRD 5.2.1" : "Apri la sezione SRD 5.2.1") +
    '" data-act="manual-srd-toggle">' + icon("book", 20) +
    '<span class="srd-toggle-text"><span class="srd-toggle-title">SRD 5.2.1</span>' +
    '<span class="srd-toggle-sub">' + (ui.srdOpen
      ? "Testo leggibile qui dentro, pagina " + ui.manualPage + " di " + SRD_TOTAL_PAGES + ". Tocca per chiudere."
      : "Tocca per aprirlo: segnalibri, testo pagina per pagina e PDF ufficiale.") +
    '</span></span><span class="srd-chevron' + (ui.srdOpen ? " open" : "") + '">' +
    icon("chevron", 20) + "</span></button>" +
    (ui.srdOpen
      ? '<div class="srd-body">' +
        '<p class="label" style="text-align:center;margin:0 0 4px">Segnalibri rapidi SRD</p>' +
        '<div class="bookmarks">' +
        SRD_BOOKMARKS.map((b) =>
          '<button type="button" class="bookmark' + (ui.manualPage === b.page ? " active" : "") +
          '" aria-label="Vai a ' + esc(b.name) + ", pagina " + b.page + " dell'SRD" + '"' +
          (ui.manualPage === b.page ? ' aria-current="page"' : "") +
          ' data-act="manual-page" data-arg="' + b.page + '">' +
          esc(b.name) + '<span class="p">pag. ' + b.page + "</span></button>").join("") +
        "</div>" +
        '<div class="srd-viewer"><div class="srd-controls">' +
        '<button type="button" class="btn" data-act="manual-page" data-arg="' + (ui.manualPage - 1) +
        '" aria-label="Pagina precedente dell\'SRD"' + (ui.manualPage <= 1 ? " disabled" : "") + ">‹ Prec.</button>" +
        '<form class="page-form" data-form="manual-page"><label>Pagina ' +
        '<input aria-label="Numero di pagina dell\'SRD" type="number" inputmode="numeric" min="1" max="' +
        SRD_TOTAL_PAGES + '" value="' + esc(ui.manualPageDraft) + '" data-draft="manualPageDraft"></label>' +
        "<span>di " + SRD_TOTAL_PAGES + '</span><button type="submit" class="btn btn-outline-red">Vai alla pagina</button></form>' +
        '<button type="button" class="btn" data-act="manual-page" data-arg="' + (ui.manualPage + 1) +
        '" aria-label="Pagina successiva dell\'SRD"' + (ui.manualPage >= SRD_TOTAL_PAGES ? " disabled" : "") + ">Succ. ›</button>" +
        '<a class="btn btn-red" href="' + SRD_URL + "#page=" + ui.manualPage +
        '" target="_blank" rel="noreferrer" aria-label="Apri il PDF ufficiale SRD a tutto schermo, pagina ' +
        ui.manualPage + '">' + icon("external", 15) + " PDF ufficiale a tutto schermo</a></div>" +
        '<div class="srd-content box-scroll" aria-label="Testo della pagina ' + ui.manualPage +
        " dell'SRD 5.2.1" + '">' +
        '<p class="label srd-page-label">SRD 5.2.1 · Pagina ' + ui.manualPage + " di " + SRD_TOTAL_PAGES + "</p>" +
        srdPageHtml() + "</div>" +
        '<div class="srd-controls srd-controls-bottom">' +
        '<button type="button" class="btn" data-act="manual-page" data-arg="' + (ui.manualPage - 1) +
        '" aria-label="Pagina precedente dell\'SRD"' + (ui.manualPage <= 1 ? " disabled" : "") +
        ">‹ Pagina " + Math.max(1, ui.manualPage - 1) + "</button>" +
        '<span class="srd-page-count">Pagina ' + ui.manualPage + " di " + SRD_TOTAL_PAGES + "</span>" +
        '<button type="button" class="btn" data-act="manual-page" data-arg="' + (ui.manualPage + 1) +
        '" aria-label="Pagina successiva dell\'SRD"' + (ui.manualPage >= SRD_TOTAL_PAGES ? " disabled" : "") +
        ">Pagina " + Math.min(SRD_TOTAL_PAGES, ui.manualPage + 1) + " ›</button></div></div>" +
        '<section aria-label="Indice dei capitoli dell\'SRD" class="srd-chapters">' +
        '<button type="button" class="chapter-toggle" aria-expanded="' + (ui.manualChaptersOpen || !!q) +
        '" aria-label="Apri o chiudi l\'indice dei capitoli dell\'SRD" data-act="manual-chapters">' +
        '<span class="srd-chapters-title">Indice dell\'SRD per capitoli</span>' +
        '<span class="srd-chevron' + ((ui.manualChaptersOpen || q) ? " open" : "") + '">' +
        icon("chevron", 18) + "</span></button>" +
        ((ui.manualChaptersOpen || q)
          ? (matchingChapters.length === 0
              ? '<p class="small muted">Nessun capitolo corrisponde a «' + esc(shortManualQuery()) + "».</p>"
              : '<ol class="chapter-list">' + matchingChapters.map((ch) =>
                  '<li><button type="button" class="chapter-row' + (ui.manualPage === ch.page ? " active" : "") +
                  '" aria-label="Apri ' + esc(ch.name) + " a pagina " + ch.page + " dell'SRD" + '"' +
                  (ui.manualPage === ch.page ? ' aria-current="page"' : "") +
                  ' data-act="manual-page" data-arg="' + ch.page + '"><span class="t">' + esc(ch.name) +
                  '</span><span class="p">pag. ' + ch.page + "</span></button></li>").join("") + "</ol>")
          : "") +
        "</section></div>"
      : "") +
    "</section>" + phbSectionHtml() +
    '<section aria-label="Regole rapide per Irath">' +
    '<button type="button" class="rules-head" aria-expanded="' + (ui.manualQuickOpen || !!q) +
    '" aria-label="' + (ui.manualQuickOpen ? "Chiudi" : "Apri") + ' la sezione Regole rapide per Irath" data-act="manual-quick">' +
    '<span><span class="t">Regole rapide per Irath</span></span>' +
    '<span style="display:inline-flex;flex:none;transition:transform .15s;' +
    ((ui.manualQuickOpen || q) ? "transform:rotate(180deg)" : "") + '">' + icon("chevron", 16) + "</span></button>" +
    ((ui.manualQuickOpen || q) ? (matchingSections.length === 0
      ? '<p class="small muted">Nessuna regola rapida corrisponde a «' + esc(shortManualQuery()) + "».</p>"
      : matchingSections.map(({ section, entries }) => {
          const open = !!q || !!ui.manualOpenSections[section.id];
          return '<div class="rules-group"><button type="button" class="rules-head" aria-expanded="' + open +
            '" data-act="manual-section" data-arg="' + section.id + '"><span><span class="t">' + esc(section.title) +
            '</span><span class="d">' + esc(section.intro) + '</span></span><span style="display:inline-flex;flex:none;transition:transform .15s;' +
            (open ? "transform:rotate(180deg)" : "") + '">' + icon("chevron", 16) + "</span></button>" +
            (open ? '<div class="rules-body">' + entries.map((e) =>
              "<div><h3>" + esc(e.name) + "</h3><p>" + esc(e.text) + "</p></div>").join("") + "</div>" : "") +
            "</div>";
        }).join("")) : "") +
    "</section>" +
    '<section aria-label="Incantesimi da paladino nel manuale">' +
    '<button type="button" class="rules-head" aria-expanded="' + (ui.manualSpellsOpen || !!q) +
    '" aria-label="' + (ui.manualSpellsOpen ? "Chiudi" : "Apri") + ' la sezione Incantesimi da paladino" data-act="manual-spells">' +
    '<span><span class="t">Incantesimi da paladino (1°–5° livello)</span>' +
    '<span class="d">Tocca per ' + (ui.manualSpellsOpen ? "chiudere" : "aprire") + " l'elenco.</span></span>" +
    '<span style="display:inline-flex;flex:none;transition:transform .15s;' +
    ((ui.manualSpellsOpen || q) ? "transform:rotate(180deg)" : "") + '">' + icon("chevron", 16) + "</span></button>" +
    ((ui.manualSpellsOpen || q)
      ? '<div class="rules-body"><p class="small muted" style="margin:4px 0 8px">Quelli futuri sono in grigio, come nella scheda. Il dettaglio completo e il rombo «Preparato» sono nella tab Incantesimi della scheda.</p>' +
    [1, 2, 3, 4, 5].map((lvl) => {
      const spells = PALADIN_SPELLS.filter((s) => s.level === lvl && (!q || s.name.toLowerCase().includes(q)));
      if (spells.length === 0) return "";
      return '<h3 class="label" style="text-align:left;font-size:12px;margin:14px 0 4px">Incantesimi di ' + lvl + "° livello</h3>" +
        '<ul class="manual-spells">' + spells.map((s) => {
          const locked = c.level < unlockAt(s.level);
          const always = isAlwaysPrepared(s, c.level);
          return '<li class="' + (locked ? "locked" : "") + '"><span class="name">' + esc(s.name) + "</span>" +
            '<span class="meta">' + esc(s.school) +
            (always ? ' · <span style="color:#b42318;font-weight:600">sempre preparato</span>' : "") +
            (locked ? " · dal livello " + unlockAt(s.level) : "") + "</span></li>";
        }).join("") + "</ul>";
    }).join("") +
    (q && matchingSpells.length === 0
      ? '<p class="small muted">Nessun incantesimo corrisponde a «' + esc(shortManualQuery()) + "».</p>" : "") +
    "</div>" : "") +
    "</section>" +
    '<footer class="attribution">Questo lavoro include materiale tratto dal System Reference Document 5.2.1 ' +
    "(\"SRD 5.2.1\") di Wizards of the Coast LLC, disponibile all'indirizzo " +
    '<a href="https://www.dndbeyond.com/srd" target="_blank" rel="noreferrer">https://www.dndbeyond.com/srd</a>. ' +
    'L\'SRD 5.2.1 è concesso in licenza con Creative Commons Attribution 4.0 International ' +
    '(<a href="https://creativecommons.org/licenses/by/4.0/legalcode" target="_blank" rel="noreferrer">CC-BY-4.0</a>). ' +
    'I testi delle regole rapide sono riassunti originali scritti per questo diario.</footer></div>';
  return h;
}

/* ---------- Pagina Progressione del Paladino ---------- */
function progressionPage() {
  const c = C();
  return "<div>" +
    chapterHeading("Progressione del Paladino") +
    '<table class="prog-table" aria-label="Progressione del paladino dal livello 1 al 20">' +
    "<colgroup>" +
    [7, 10, 9, 9, 17, 9, 39].map((w) => '<col style="width:' + w + '%">').join("") +
    "</colgroup><thead><tr>" +
    [["Liv.", "Liv."], ["PE richiesti", "PE"], ["Competenza", "Comp."],
     ["Preparati", "Prep."], ["Slot 1°–5°", "Slot"], ["Incanalare", "Incan."]]
      .map(([full, short]) => '<th scope="col"><span class="prog-h-full">' + esc(full) +
        '</span><span class="prog-h-short">' + esc(short) + "</span></th>").join("") +
    '<th scope="col" class="prog-feats-head">Privilegi</th></tr></thead><tbody>' +
    PROGRESSION.map((row) => {
      const current = row.level === c.level, future = row.level > c.level;
      const feats = row.features.concat(row.level > 1
        ? ["Imposizione delle Mani: riserva di " + 5 * row.level + " punti"] : []);
      return '<tr class="' + (current ? "prog-current" : future ? "prog-locked" : "") + '"' +
        (current ? ' aria-current="true"' : "") + ">" +
        '<td class="prog-lvl">' + row.level +
        (current ? '<span class="prog-tag">attuale</span>' : "") + "</td>" +
        "<td>" + fmt(xpForLevel(row.level)) + "</td>" +
        "<td>" + signed(row.proficiency) + "</td><td>" + row.prepared + "</td>" +
        '<td class="prog-slots">' +
        row.slots.map((s) => (s === 0 ? "—" : s)).join("/") + "</td>" +
        "<td>" + (row.channel === 0 ? "—" : row.channel + " usi") + "</td>" +
        '<td class="prog-feats"><ul>' +
        feats.map((f) => "<li>" + esc(f) + "</li>").join("") +
        "</ul></td></tr>";
    }).join("") + "</tbody></table>" +
    '<p class="small muted" style="margin-top:12px;text-align:center;font-style:italic">' +
    "Per cambiare livello tocca il numero del livello sulla scheda di Irath: " +
    "sblocchi, slot e preparati si aggiornano da soli.</p></div>";
}

/* ---------- Pagina Dadi digitali ---------- */
const DICE_SIDES = [4, 6, 8, 10, 12, 20, 100];
function dieShape(sides, size, filled) {
  size = size || 54;
  const stroke = filled ? "#b42318" : "#9a9a9a";
  const fill = filled ? "#faf0ef" : "#ffffff";
  const inner = filled ? "rgba(180,35,24,.45)" : "rgba(120,120,120,.55)";
  let body = "";
  if (sides === 4) body = '<polygon points="50,6 94,88 6,88" fill="' + fill + '" stroke="' + stroke + '" stroke-width="3" stroke-linejoin="round"/><path d="M50 6 L50 62 M50 62 L6 88 M50 62 L94 88" fill="none" stroke="' + inner + '" stroke-width="2"/>';
  else if (sides === 6) body = '<rect x="12" y="12" width="76" height="76" rx="14" fill="' + fill + '" stroke="' + stroke + '" stroke-width="3"/><rect x="24" y="24" width="52" height="52" rx="9" fill="none" stroke="' + inner + '" stroke-width="2"/>';
  else if (sides === 8) body = '<polygon points="50,2 84,50 50,98 16,50" fill="' + fill + '" stroke="' + stroke + '" stroke-width="3" stroke-linejoin="round"/><path d="M16 50 H84 M50 2 L38 50 L50 98 M50 2 L62 50 L50 98" fill="none" stroke="' + inner + '" stroke-width="2"/>';
  else if (sides === 10) body = '<polygon points="50,4 88,34 50,96 12,34" fill="' + fill + '" stroke="' + stroke + '" stroke-width="3" stroke-linejoin="round"/><path d="M12 34 H88 M50 4 L34 34 L50 96 M50 4 L66 34 L50 96" fill="none" stroke="' + inner + '" stroke-width="2"/>';
  else if (sides === 12) body = '<polygon points="50,5 93,36 77,88 23,88 7,36" fill="' + fill + '" stroke="' + stroke + '" stroke-width="3" stroke-linejoin="round"/><polygon points="50,26 72,42 64,68 36,68 28,42" fill="none" stroke="' + inner + '" stroke-width="2"/>';
  else body = '<polygon points="50,3 91,26 91,74 50,97 9,74 9,26" fill="' + fill + '" stroke="' + stroke + '" stroke-width="3" stroke-linejoin="round"/><polygon points="50,24 74,66 26,66" fill="none" stroke="' + inner + '" stroke-width="2" stroke-linejoin="round"/><path d="M50 3 V24 M9 74 L26 66 M91 74 L74 66" stroke="' + inner + '" stroke-width="2"/>';
  return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 100 100" aria-hidden="true">' + body + "</svg>";
}
function dicePage(embedded) {
  const c = C();
  const result = ui.diceResult;
  /* Un'unica area di lancio: il pool di forme (di partenza 1d20).
     Niente sezioni doppie. */
  const poolSpecs = DICE_SIDES.filter((sd) => ui.dicePool[sd] > 0)
    .map((sd) => ({ sides: sd, count: ui.dicePool[sd] }));
  const poolTotal = poolSpecs.reduce((a, sp) => a + sp.count, 0);
  const poolFormula = poolSpecs.map((sp) => sp.count + "d" + sp.sides).join(" + ");
  const singleD20 = poolTotal === 1 && ui.dicePool[20] === 1;
  const mode = singleD20 ? ui.diceMode : "normale";
  const advantageActive = singleD20 && mode !== "normale";
  const aura = c.level >= 6 ? Math.max(1, abilityMod(c.abilities.cha)) : 0;
  /* Tiri rapidi con gli stessi bonus della scheda: armi con competenza
     inclusa e scomposizione, abilita con competenza e badge V/S, tiri
     salvezza con competenza e anello solo sui TS (saveBonus). */
  const quickGroups = [
    { title: "Armi", items: c.weapons.flatMap((w) => {
      const attack = weaponAttackFor(c, w);
      const dmg = weaponDamageFor(c, w);
      const parsed = parseDamageFormula(dmg.formulaText);
      const items = [];
      if (attack !== null) items.push({
        label: "Attacco: " + w.name.split(" (")[0],
        bonus: attack.bonus, hint: attack.breakdown,
      });
      if (parsed) items.push({
        label: "Danni: " + w.name.split(" (")[0], bonus: parsed.modifier,
        hint: dmg.breakdown, damage: dmg,
      });
      return items;
    }) },
    { title: "Tiri salvezza", items: ABILITIES.map((a) => ({
      label: "TS " + a.name, bonus: saveBonus(a.key),
    })) },
    { title: "Abilità", items: SKILLS.map((skill) => {
      const rollMode = skillRollMode(skill.name);
      return {
        label: skill.name + (rollMode === "vantaggio" ? " (V)" : rollMode === "svantaggio" ? " (S)" : ""),
        bonus: skillBonus(skill),
        mode: rollMode || ui.diceMode,
      };
    }) },
    { title: "Incantesimi e iniziativa", items: [
      { label: "Iniziativa", bonus: c.initiative },
      { label: "Attacco incantesimi", bonus: c.spellAttackBonus },
    ] },
  ];
  const quick = quickGroups.flatMap((g) => g.items);
  let h = '<div class="dice-page">' +
    (embedded ? "" : chapterHeading("Dadi")) +
    '<div class="pool-box pool-main"><p class="label pool-title">Dadi da lanciare — forme diverse insieme</p>' +
    '<div class="pool-grid">' +
    DICE_SIDES.map((sd) =>
      '<div class="pool-cell' + (ui.dicePool[sd] > 0 ? " active" : "") + '">' +
      '<span class="pool-die">' + dieShape(sd, 34, ui.dicePool[sd] > 0) +
      '<span class="name">d' + sd + "</span></span>" +
      '<span class="stepper pool-stepper">' +
      '<button type="button" aria-label="Un d' + sd + ' in meno" data-act="dice-pool" data-arg="' + sd + '" data-delta="-1"' +
      (ui.dicePool[sd] <= 0 ? " disabled" : "") + '><span aria-hidden="true" class="pool-sign">−</span></button>' +
      '<span class="value" aria-label="d' + sd + " da lanciare: " + ui.dicePool[sd] + '">' + ui.dicePool[sd] + "</span>" +
      '<button type="button" aria-label="Un d' + sd + ' in più" data-act="dice-pool" data-arg="' + sd + '" data-delta="1"' +
      (poolTotal >= 20 ? " disabled" : "") + '><span aria-hidden="true" class="pool-sign">+</span></button></span></div>').join("") +
    '<div class="pool-cell pool-count">' + poolTotal + "/20 dadi</div></div>" +
    '<p class="pool-formula" aria-live="polite">' +
    (poolTotal === 0
      ? '<span class="muted">Aggiungi i dadi con i + : es. 2d10 + 1d4.</span>'
      : "<strong>" + (advantageActive ? "d20 " + mode : poolFormula) + "</strong>" +
        (ui.diceMod ? " " + signed(ui.diceMod) : "")) + "</p>" +
    (poolTotal >= 20
      ? '<p class="pool-limit">Massimo 20 dadi, così restano grandi e leggibili.</p>' : "") +
    '<div class="dice-controls"><div class="dice-control"><span class="label">Modificatore</span><span class="stepper">' +
    '<button type="button" aria-label="Diminuisci il modificatore" data-act="dice-mod" data-arg="-1">' + icon("minus", 15) + "</button>" +
    '<span class="value">' + signed(ui.diceMod) + "</span>" +
    '<button type="button" aria-label="Aumenta il modificatore" data-act="dice-mod" data-arg="1">' + icon("plus", 15) + "</button></span></div>" +
    '<div class="dice-control"><span class="label">Vantaggio / svantaggio (1d20)</span><div class="dice-modes" role="group" aria-label="Vantaggio o svantaggio">' +
    [["normale", "Normale"], ["vantaggio", "Vantaggio"], ["svantaggio", "Svantaggio"]].map(([value, label]) =>
      '<button type="button" class="chip' + (mode === value ? " active" : "") + '" aria-pressed="' +
      (mode === value) + '"' + (!singleD20 && value !== "normale" ? " disabled" : "") +
      ' data-act="dice-mode" data-arg="' + value + '">' + label + "</button>").join("") +
    "</div>" +
    (!singleD20
      ? '<p class="small muted" style="margin:4px 0 0">Vantaggio e svantaggio valgono solo con un solo d20.</p>'
      : advantageActive
        ? '<p class="small muted" style="margin:4px 0 0">Si tirano 2d20 e si tiene il ' +
          (mode === "vantaggio" ? "più alto" : "più basso") + ".</p>"
        : "") +
    "</div></div>" +
    '<div class="pool-actions"><button type="button" class="btn btn-red btn-big" data-act="dice-pool-roll"' +
    (ui.diceRolling || poolTotal === 0 ? " disabled" : "") + ">" + icon("dices", 20) +
    (ui.diceRolling ? " I dadi rotolano…"
      : " Lancia" + (poolTotal ? " " + (advantageActive ? "d20 " + mode : poolFormula) +
          (ui.diceMod ? " " + signed(ui.diceMod) : "") : "")) +
    '</button><button type="button" class="btn" data-act="dice-pool-clear"' +
    (poolTotal === 0 ? " disabled" : "") + ">" + icon("trash", 14) + " Svuota</button></div></div>";
  if (ui.diceRolling || result) {
    h += '<div class="dice-result" role="status" aria-label="Risultato del tiro">';
    if (ui.diceRolling) {
      h += '<p class="detail">I dadi stanno rotolando sulla pagina: il risultato arriva appena si fermano.</p>';
    } else if (result) {
      h += '<div class="dice-shapes">' +
        result.rolls.map((roll, i) => {
          const chipSides = result.pool
            ? result.pool.flatMap((g) => g.values.map(() => g.sides))[i] : result.sides;
          const discarded = result.discarded.includes(i);
          return '<span class="die-shape d' + chipSides + (result.keptIndex === i ? " kept" : "") +
          (discarded ? " discarded" : "") + '">' +
          dieShape(chipSides, 44, false) + '<span class="num">' + roll + "</span>" +
          '<span class="pool-chip-label">d' + chipSides + "</span></span>";
        }).join("") +
        "</div>" +
        '<p class="total' + (result.sides === 20 && result.kept === 20 ? " crit" : "") +
        (result.sides === 20 && result.kept === 1 ? " fumble" : "") + '">' + result.total + "</p>" +
        '<p class="detail">' + esc(result.label) + " — " +
        (result.mode && result.mode !== "normale"
          ? "tenuto il " + result.kept + " (" + result.mode + "), scartato l'altro dado"
          : result.pool
            ? result.pool.map((g) => g.values.length + "d" + g.sides +
                " (" + g.values.join(", ") + ")").join(" + ")
            : "dadi: " + result.rolls.join(", ")) +
        (result.mod ? " " + signed(result.mod) : "") + " = " + result.total + "</p>" +
        (result.sides === 20 && result.kept === 20
          ? '<p class="crit-note">20 naturale: colpo critico!</p>' : "") +
        (result.sides === 20 && result.kept === 1
          ? '<p class="fumble-note">1 naturale.</p>' : "");
    }
    h += "</div>";
  }
  h += '<section aria-label="Tiri rapidi">' +
    '<button type="button" class="rules-head" aria-expanded="' + ui.quickOpen +
    '" aria-label="' + (ui.quickOpen ? "Chiudi" : "Apri") + ' la sezione Tiri rapidi" data-act="dice-quick-toggle">' +
    '<span><span class="t">TIRI RAPIDI</span>' +
    '<span class="d">Armi, tiri salvezza, abilità, incantesimi e iniziativa. Tocca per ' +
    (ui.quickOpen ? "chiudere" : "aprire") + '.</span></span>' +
    '<span style="display:inline-flex;flex:none;transition:transform .15s;' +
    (ui.quickOpen ? "transform:rotate(180deg)" : "") + '">' + icon("chevron", 16) + "</span></button>" +
    (ui.quickOpen
      ? '<p class="small muted" style="margin:4px 0 0">Un tocco tira 1d20 con il bonus della scheda' +
        (singleD20 && mode !== "normale" ? " (con " + mode + ")" : "") + ".</p>" +
        quickGroups.map((group) =>
          '<h3 class="label" style="text-align:left;font-size:12px;margin:12px 0 4px;color:#8f1d14">' +
          esc(group.title) + '</h3><div class="quick-rolls">' +
          group.items.map((q) => { const i = quick.indexOf(q); return '<button type="button" class="quick-roll" aria-label="Tira ' + esc(q.label) + ": " +
      (q.damage ? esc(q.damage.display) : "1d20 " + signed(q.bonus)) +
      (q.hint ? " (" + esc(q.hint) + ")" : "") +
      '" title="' + esc(q.hint || "") + '" data-act="dice-quick" data-arg="' + i + '" data-label="' + esc(q.label) +
      '" data-bonus="' + q.bonus + '" data-mode="' + esc(q.mode || "") + '"' +
      (q.damage ? ' data-damage="' + esc(q.damage.formulaText) + '" data-breakdown="' + esc(q.damage.breakdown) + '"' : "") + '>' +
      '<span class="name">' + esc(q.label) + '</span><span class="bonus">' +
      (q.damage ? esc(q.damage.display) : signed(q.bonus)) + "</span></button>"; }).join("") +
          "</div>").join("")
      : "") +
    "</section>" +
    '<section aria-label="Cronologia dei tiri"><div class="history-head"><h2 class="section-title">Cronologia</h2>' +
    (ui.diceHistory.length
      ? '<button type="button" class="btn" data-act="dice-clear">' + icon("trash", 14) + " Svuota</button>" : "") +
    "</div>" +
    (ui.diceHistory.length === 0
      ? '<p class="small muted" style="margin:6px 0 0">Nessun tiro ancora in questa sessione.</p>'
      : '<ul class="dice-history">' + ui.diceHistory.map((entry) =>
          "<li><span>" + esc(entry.label) + "</span>" +
          '<span class="rolls">' + (entry.pool
            ? entry.pool.map((g) => g.values.length + "d" + g.sides +
                " (" + g.values.join(", ") + ")").join(" + ")
            : "dadi: " + entry.rolls.join(", ")) +
          (entry.mod ? " " + signed(entry.mod) : "") + "</span>" +
          '<span class="total">' + entry.total + "</span></li>").join("") + "</ul>") +
    "</section></div>";
  return h;
}
/* Lancio unico della pagina Dadi: pool di forme insieme in 3D sopra la
   pagina; vantaggio/svantaggio solo con 1d20 (2d20, tieni alto/basso);
   d100 conta come un dado nel totale (decine + unità). */
function throwLaunch(specs, mod, mode, label) {
  const totalDice = specs.reduce((a, sp) => a + sp.count, 0);
  if (totalDice === 0 || totalDice > 20) return;
  const useMode = specs.length === 1 && specs[0].sides === 20 && specs[0].count === 1
    ? mode : "normale";
  const throwSpecs = useMode !== "normale" ? [{ sides: 20, count: 2 }] : specs;
  const formula = useMode !== "normale"
    ? "d20 " + useMode
    : specs.map((sp) => sp.count + "d" + sp.sides).join(" + ");
  const seq = (ui.rollSeq = (ui.rollSeq || 0) + 1);
  ui.diceRolling = true;
  ui.diceResult = null;
  render();
  rollDice3D(throwSpecs).then((values) => {
    if (seq !== ui.rollSeq) return;
    const rolls = values || throwSpecs.flatMap((sp) =>
      Array.from({ length: sp.count }, () => {
        try {
          const buf = new Uint32Array(1);
          crypto.getRandomValues(buf);
          return 1 + (buf[0] % sp.sides);
        } catch {
          return 1 + Math.floor(Math.random() * sp.sides);
        }
      }));
    let at = 0;
    const pool = throwSpecs.map((sp) => {
      const vals = rolls.slice(at, at + sp.count);
      at += sp.count;
      return { sides: sp.sides, values: vals };
    });
    let kept = rolls.reduce((a, b) => a + b, 0), keptIndex = -1, discarded = [];
    if (useMode !== "normale") {
      keptIndex = useMode === "vantaggio"
        ? (rolls[0] >= rolls[1] ? 0 : 1) : (rolls[0] <= rolls[1] ? 0 : 1);
      kept = rolls[keptIndex];
      discarded = [keptIndex === 0 ? 1 : 0];
    }
    const entry = {
      label: label || "Tiro libero",
      sides: specs.length === 1 ? specs[0].sides : 0,
      rolls, mod, kept, keptIndex, discarded, mode: useMode,
      total: kept + mod, pool,
    };
    ui.diceRolling = false;
    ui.diceResult = entry;
    ui.roll = {
      label: entry.label,
      formula: formula + (useMode !== "normale" ? ", tieni " + kept : ""),
      diceValues: rolls, bonus: mod, total: entry.total,
    };
    ui.diceHistory = [entry].concat(ui.diceHistory).slice(0, 60);
    render();
  });
}
function throwPool() {
  const specs = DICE_SIDES.filter((sd) => ui.dicePool[sd] > 0)
    .map((sd) => ({ sides: sd, count: ui.dicePool[sd] }));
  const singleD20 = specs.length === 1 && specs[0].sides === 20 && specs[0].count === 1;
  throwLaunch(specs, ui.diceMod, singleD20 ? ui.diceMode : "normale");
}

/* ---------- Render principale ---------- */
function render() {
  document.body.dataset.theme = R().theme;
  const backdrop = document.getElementById("backdrop-img");
  if (backdrop && !backdrop.src) backdrop.src = window.IRATH_ASSETS.bg;
  const app = document.getElementById("app");
  let h;
  if (ui.page === "irath") {
    h = schedaPage();
  } else {
    let body = "";
    if (ui.page === "copertina") body = coverPage();
    else if (ui.page === "indice") body = indexPage();
    else if (ui.page === "diario") body = diarioPage();
    else if (ui.page === "manuale") body = manualPage();
    else if (ui.page === "extra") body = extraPage();
    else if (ui.page === "dadi") body = dicePage();
    else if (ui.page === "sessione") body = indexPage(); /* Modalità sessione rimossa per ora (2026-12-29): sessionePage resta nel codice, reversibile. */
    h = pageTopbar() + '<main class="page-wrap">' + ghSyncBannerHtml() + '<div class="page-panel page-optimized">' + noticeHtml() + body +
      "</div>" + pageFooter() + "</main>" + rollToastHtml();
  }
  /* Preserva la posizione: aprendo un menu espandibile (o salvando) la pagina
     non deve tornare in cima. goPage() azzera prima lo scroll, quindi il
     cambio pagina continua a partire dall'alto. */
  const winScroll = { x: window.scrollX, y: window.scrollY };
  const savedScroll = {};
  app.querySelectorAll("[data-scroll-key]").forEach((el) => {
    savedScroll[el.dataset.scrollKey] = [el.scrollTop, el.scrollLeft];
  });
  app.innerHTML = h + mapViewerHtml();
  /* Prima i wrapper degli slider, poi il ripristino: spostare un box nel
     wrapper azzera il suo scrollTop, quindi ripristinare prima non serviva. */
  initScrollBoxes(app);
  app.querySelectorAll("[data-scroll-key]").forEach((el) => {
    const pos = savedScroll[el.dataset.scrollKey];
    if (pos) { el.scrollTop = pos[0]; el.scrollLeft = pos[1]; }
  });
  if (Math.abs(window.scrollY - winScroll.y) > 1 || Math.abs(window.scrollX - winScroll.x) > 1) {
    window.scrollTo(winScroll.x, winScroll.y);
  }
  requestAnimationFrame(() => {
    if (Math.abs(window.scrollY - winScroll.y) > 1) window.scrollTo(winScroll.x, winScroll.y);
    app.querySelectorAll("[data-scroll-key]").forEach((el) => {
      const pos = savedScroll[el.dataset.scrollKey];
      if (pos && Math.abs(el.scrollTop - pos[0]) > 1) el.scrollTop = pos[0];
    });
  });
  initMapViewer(app);
  initSketchCanvas();
  if (ui.xpEditing) {
    const input = document.getElementById("xp-input");
    if (input) { input.focus(); input.select(); }
  }
  if (ui._focus) {
    const el = app.querySelector('[data-search="' + ui._focus.path + '"]');
    if (el) {
      el.focus();
      try { el.setSelectionRange(ui._focus.start, ui._focus.end); } catch (e) { /* ricerca */ }
    }
    ui._focus = null;
  }
}
function goPage(page) {
  // Vecchi nomi pagina ricondotti alle 5 sezioni.
  if (page === "sessioni" || page === "lore" || page === "party" || page === "note") {
    ui.diarioSection = page;
    page = "diario";
  } else if (page === "progressione") {
    ui.extraSection = "progressione";
    page = "extra";
  }
  ui.page = page;
  ui.notice = "";
  ui.castMsg = "";
  /* La bozza «Nuova sessione» non sopravvive al cambio pagina: se Andrea
     lascia il Diario senza salvare, nessuna sessione vuota resta. */
  if (page !== "diario" && ui.entryDraftIsNewSession) {
    ui.entryEditing = null; ui.entryDraft = null; ui.entryDraftIsNewSession = false;
  }
  if (page === "diario" && ui.diarioSection === "note") ensureSketchLoaded();
  window.scrollTo(0, 0);
  render();
}

/* ---------- Visore mappa a tutto schermo (zoom + pan) ---------- */
function mapViewerHtml() {
  if (!ui.mapViewer) return "";
  const entry = state.entries.find((e) => e.id === ui.mapViewer.id);
  const bundled = entry && !entry.mapDataUrl ? bundledMapFor(entry.title) : null;
  if (!entry || (!entry.mapDataUrl && !bundled)) return "";
  const mapSrc = entry.mapDataUrl || bundled.src;
  const v = ui.mapViewer;
  return '<div class="map-viewer" role="dialog" aria-modal="true" aria-label="Mappa di ' + esc(entry.title) + ' a tutto schermo">' +
    '<div class="map-viewer-bar"><p class="map-viewer-title">Mappa · ' + esc(entry.title) + "</p>" +
    '<button type="button" class="map-viewer-btn" aria-label="Riduci zoom mappa" data-act="map-zoom-out">' + icon("minus", 18) + "</button>" +
    '<span class="map-viewer-pct" aria-live="polite">' + Math.round(v.scale * 100) + "%</span>" +
    '<button type="button" class="map-viewer-btn" aria-label="Aumenta zoom mappa" data-act="map-zoom-in">' + icon("plus", 18) + "</button>" +
    '<button type="button" class="map-viewer-btn wide" aria-label="Azzera zoom mappa" data-act="map-zoom-reset">Adatta</button>' +
    '<button type="button" class="map-viewer-btn close" aria-label="Chiudi mappa" data-act="map-close">' + icon("x", 19) + "</button></div>" +
    '<div class="map-viewer-stage" id="map-viewer-stage">' +
    '<img src="' + mapSrc + '" alt="Mappa di ' + esc(entry.title) + '" draggable="false" ' +
    'style="transform:translate(' + v.x + "px," + v.y + "px) scale(" + v.scale + ');cursor:' +
    (v.scale > 1 ? "grab" : "zoom-in") + '"></div>' +
    '<p class="map-viewer-hint">Pizzica o usa +/− per ingrandire, trascina per spostare la mappa, doppio tocco per zoom rapido.</p></div>';
}
function mapZoom(factor) {
  if (!ui.mapViewer) return;
  const v = ui.mapViewer;
  v.scale = Math.min(8, Math.max(1, v.scale * factor));
  if (v.scale === 1) { v.x = 0; v.y = 0; }
  render();
}
function initMapViewer(root) {
  const stage = root.querySelector("#map-viewer-stage");
  if (!stage || !ui.mapViewer) return;
  const pointers = new Map();
  let pinchDist = null;
  stage.addEventListener("wheel", (event) => {
    event.preventDefault();
    mapZoom(event.deltaY < 0 ? 1.15 : 1 / 1.15);
  }, { passive: false });
  stage.addEventListener("pointerdown", (event) => {
    stage.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size === 2) {
      const [a, b] = Array.from(pointers.values());
      pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
    }
  });
  stage.addEventListener("pointermove", (event) => {
    const prev = pointers.get(event.pointerId);
    if (!prev || !ui.mapViewer) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size === 2) {
      const [a, b] = Array.from(pointers.values());
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinchDist) {
        const v = ui.mapViewer;
        v.scale = Math.min(8, Math.max(1, v.scale * (dist / pinchDist)));
        if (v.scale === 1) { v.x = 0; v.y = 0; }
        const img = stage.querySelector("img");
        if (img) img.style.transform = "translate(" + v.x + "px," + v.y + "px) scale(" + v.scale + ")";
        const pct = root.querySelector(".map-viewer-pct");
        if (pct) pct.textContent = Math.round(v.scale * 100) + "%";
      }
      pinchDist = dist;
    } else if (ui.mapViewer.scale > 1) {
      const v = ui.mapViewer;
      v.x += event.clientX - prev.x;
      v.y += event.clientY - prev.y;
      const img = stage.querySelector("img");
      if (img) img.style.transform = "translate(" + v.x + "px," + v.y + "px) scale(" + v.scale + ")";
    }
  });
  const end = (event) => {
    pointers.delete(event.pointerId);
    pinchDist = null;
  };
  stage.addEventListener("pointerup", end);
  stage.addEventListener("pointercancel", end);
  stage.addEventListener("dblclick", () => {
    if (ui.mapViewer) mapZoom(ui.mapViewer.scale > 1 ? 1 / ui.mapViewer.scale : 2);
  });
}

/* Carica una mappa: ridimensiona (lato lungo max 1600px, JPEG) finché sta
   comoda nel localStorage e nel backup JSON/GitHub. */
async function uploadFamiliarImage(file) {
  if (!file.type.startsWith("image/")) {
    ui.familiarNotice = "Il file scelto non è un'immagine.";
    render();
    return;
  }
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 800 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    saveFamiliar({ image: canvas.toDataURL("image/jpeg", 0.82) }, "Immagine del destriero salvata.");
  } catch (e) {
    ui.familiarNotice = "Non sono riuscito a caricare l'immagine. Prova con un'altra foto.";
    render();
  }
}
async function uploadLoreMap(id, file) {
  const entry = state.entries.find((e) => e.id === id);
  if (!entry) return;
  if (!file.type.startsWith("image/")) {
    ui.notice = "Il file scelto non è un'immagine: mappa non caricata.";
    render();
    return;
  }
  try {
    const bitmap = await createImageBitmap(file);
    let dataUrl = "";
    for (const [maxSide, quality] of [[1600, 0.82], [1280, 0.75], [1024, 0.68], [800, 0.6]]) {
      const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      dataUrl = canvas.toDataURL("image/jpeg", quality);
      if (dataUrl.length < 900000) break;
    }
    bitmap.close();
    const previous = entry.mapDataUrl;
    entry.mapDataUrl = dataUrl;
    entry.updatedAt = new Date().toISOString();
    if (!persist()) {
      entry.mapDataUrl = previous;
      ui.notice = "Mappa troppo grande per lo spazio del browser: prova un'immagine più leggera o rimuovi altre mappe.";
    } else {
      ui.notice = "Mappa di «" + entry.title + "» salvata (ridimensionata, inclusa nel backup JSON/GitHub).";
    }
  } catch (e) {
    ui.notice = "Non sono riuscito a leggere l'immagine scelta: mappa non caricata.";
  }
  render();
}

/* Carica la foto di una scheda party: ridimensiona (lato lungo max 1200px,
   JPEG) senza ritagliare, così resta intera e sta comoda nel localStorage
   e nel backup JSON/GitHub. */
async function uploadPartyPhoto(id, file) {
  const entry = state.entries.find((e) => e.id === id && e.kind === "party");
  if (!entry) return;
  if (!file.type.startsWith("image/")) {
    ui.notice = "Il file scelto non è un'immagine: foto non caricata.";
    render();
    return;
  }
  try {
    const bitmap = await createImageBitmap(file);
    let dataUrl = "";
    for (const [maxSide, quality] of [[1200, 0.85], [1024, 0.78], [800, 0.7], [640, 0.62]]) {
      const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      dataUrl = canvas.toDataURL("image/jpeg", quality);
      if (dataUrl.length < 650000) break;
    }
    bitmap.close();
    const previous = entry.photoDataUrl || "";
    entry.photoDataUrl = dataUrl;
    entry.updatedAt = new Date().toISOString();
    if (!persist()) {
      entry.photoDataUrl = previous;
      ui.notice = "Foto troppo grande per lo spazio del browser: prova un'immagine più leggera o rimuovi altre foto/mappe.";
    } else {
      ui.notice = "Foto di «" + entry.title + "» salvata (intera, ridimensionata, inclusa nel backup JSON/GitHub).";
    }
  } catch (e) {
    ui.notice = "Non sono riuscito a leggere l'immagine scelta: foto non caricata.";
  }
  render();
}

/* ---------- Slider sempre visibile per i box scorrevoli ---------- */
function initScrollBoxes(root) {
  root.querySelectorAll(".box-scroll").forEach((el) => {
    if (el.parentElement && el.parentElement.classList.contains("scrollbox")) return;
    const wrap = document.createElement("div");
    wrap.className = "scrollbox";
    el.parentNode.insertBefore(wrap, el);
    wrap.appendChild(el);
    const track = document.createElement("div");
    track.className = "scrollbox-track";
    track.setAttribute("aria-hidden", "true");
    const thumb = document.createElement("div");
    thumb.className = "scrollbox-thumb";
    track.appendChild(thumb);
    wrap.appendChild(track);
    const update = () => {
      const visible = el.scrollHeight > el.clientHeight + 1;
      track.style.display = visible ? "" : "none";
      if (!visible) return;
      const trackH = Math.max(0, el.clientHeight - 8);
      const h = Math.max(28, (trackH * el.clientHeight) / el.scrollHeight);
      const top = ((trackH - h) * el.scrollTop) / (el.scrollHeight - el.clientHeight);
      thumb.style.height = h + "px";
      thumb.style.top = top + "px";
    };
    el.addEventListener("scroll", update, { passive: true });
    if (window.ResizeObserver) {
      const ro = new ResizeObserver(update);
      ro.observe(el);
      Array.from(el.children).forEach((child) => ro.observe(child));
    }
    thumb.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      event.stopPropagation();
      const startY = event.clientY;
      const startScroll = el.scrollTop;
      const trackH = Math.max(1, el.clientHeight - 8 - thumb.offsetHeight);
      const range = el.scrollHeight - el.clientHeight;
      const move = (e) => { el.scrollTop = startScroll + ((e.clientY - startY) * range) / trackH; };
      const up = () => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
      };
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
    });
    track.addEventListener("pointerdown", (event) => {
      if (event.target === thumb) return;
      const rect = track.getBoundingClientRect();
      const ratio = (event.clientY - rect.top) / rect.height;
      el.scrollTo({ top: ratio * (el.scrollHeight - el.clientHeight), behavior: "smooth" });
    });
    update();
  });
}

/* ---------- Schizzi a mano libera ---------- */
function ensureSketchLoaded() {
  if (ui.sketchStrokes !== null) return;
  try {
    const parsed = JSON.parse(R().sketchJson || "[]");
    ui.sketchStrokes = Array.isArray(parsed) ? parsed : [];
  } catch (e) { ui.sketchStrokes = []; }
}
function persistSketch(status) {
  R().sketchJson = JSON.stringify(ui.sketchStrokes || []);
  persist();
  ui.sketchStatus = status || "Schizzo salvato nel diario.";
}
function drawSketch(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const stroke of ui.sketchStrokes || []) {
    if (!stroke.points || stroke.points.length === 0) continue;
    ctx.save();
    ctx.globalCompositeOperation = stroke.tool === "eraser" ? "destination-out" : "source-over";
    ctx.strokeStyle = stroke.color;
    ctx.fillStyle = stroke.color;
    ctx.lineWidth = stroke.width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const pts = stroke.points.map(([x, y]) => [x * canvas.width, y * canvas.height]);
    if (pts.length === 1) {
      ctx.beginPath();
      ctx.arc(pts[0][0], pts[0][1], stroke.width / 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke();
    }
    ctx.restore();
  }
}
function initSketchCanvas() {
  const canvas = document.getElementById("sketch-canvas");
  if (!canvas) return;
  ensureSketchLoaded();
  const fit = () => {
    const w = canvas.clientWidth || canvas.parentElement.clientWidth || 600;
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== 440) canvas.height = 440;
    drawSketch(canvas);
  };
  fit();
  let current = null;
  const point = (event) => {
    const rect = canvas.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)),
      Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height)),
    ];
  };
  canvas.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    canvas.setPointerCapture(event.pointerId);
    current = { tool: ui.sketchTool, color: ui.sketchColor, width: ui.sketchWidth, points: [point(event)] };
    ui.sketchStrokes.push(current);
    drawSketch(canvas);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!current) return;
    current.points.push(point(event));
    drawSketch(canvas);
  });
  const finish = () => {
    if (!current) return;
    current = null;
    persistSketch();
    render();
  };
  canvas.addEventListener("pointerup", finish);
  canvas.addEventListener("pointercancel", finish);
}

/* ---------- Backup, importazione, installazione ---------- */

/* Export PDF scheda: PDF generato in locale dai dati correnti. */
function pdfEscape(text) {
  return String(text).replace(/[àá]/g, "a").replace(/[èé]/g, "e")
    .replace(/[ìí]/g, "i").replace(/[òó]/g, "o").replace(/[ùú]/g, "u")
    .replace(/·/g, "-").replace(/—/g, "-").replace(/«|»/g, '"')
    .replace(/’/g, "'").replace(/−/g, "-").replace(/[^\x20-\x7E]/g, "")
    .replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}
function exportSchedaPdf() {
  const c = C(), r = R();
  const lines = [];
  const add = (t) => {
    let line = t || "";
    while (line.length > 92) {
      let cut = line.lastIndexOf(" ", 92);
      if (cut < 20) cut = 92;
      lines.push(line.slice(0, cut));
      line = "  " + line.slice(cut).trim();
    }
    lines.push(line);
  };
  add(c.title.full);
  add(c.name + " - " + c.species + " " + c.className + " livello " + c.level +
    (c.subclass ? " - " + c.subclass : "") + " - Background " + c.background);
  add("PE " + c.experiencePoints + " - Allineamento " + c.alignment + " - Taglia " + c.size);
  add("");
  add("CA " + c.armorClass + " (" + c.armorNote + ") - PF " + r.hpCurrent + "/" + r.hpMax +
    (r.hpTemp ? " (+" + r.hpTemp + " temp)" : "") + " - Velocita " + c.speed +
    " - Iniziativa " + signed(c.initiative) + " - Competenza " + signed(c.proficiencyBonus));
  add("Dadi Vita " + c.hitDice + " - Percezione passiva " + c.passivePerception +
    " - CD incantesimi " + c.spellSaveDc + " - Attacco incantesimi " + signed(c.spellAttackBonus));
  add(""); add("CARATTERISTICHE");
  ABILITIES.forEach((a) => add(a.name + ": " + c.abilities[a.key] + " (" +
    signed(abilityMod(c.abilities[a.key])) + ") - Tiro salvezza " + signed(saveBonus(a.key))));
  add(""); add("ABILITA");
  SKILLS.forEach((skill) => add(skill.name + ": " + signed(skillBonus(skill))));
  add(""); add("ARMI E ATTACCHI");
  c.weapons.forEach((w) => {
    const attack = weaponAttackFor(c, w);
    const dmg = weaponDamageFor(c, w);
    add(w.name + ": colpire " + (attack ? signed(attack.bonus) : w.detail) + " - danni " + dmg.display);
    add("  " + (w.specialty || weaponSpecialtyDefault(w.name)));
    if (w.extra) add("  " + w.extra);
  });
  add(""); add("RISORSE");
  add("Slot incantesimo: 1o " + r.slots1 + " - 2o " + r.slots2 + " - 3o " + r.slots3 +
    " - 4o " + r.slots4 + " - 5o " + r.slots5);
  add("Imposizione delle Mani " + r.layOnHands + " - Incanalare Divinita " +
    r.channelDivinity + " - Soffio " + c.breathUses + " usi");
  add(""); add("INCANTESIMI PREPARATI");
  add(c.preparedSpells.join(", ") || "Nessuno");
  add(""); add("DIFESE E RESISTENZE");
  if (c.title && c.title.prefixEffect) add(c.title.prefixEffect);
  if (c.title && c.title.suffixEffect) add(c.title.suffixEffect);
  c.resistances.forEach((x) => add(x.name + (x.detail ? " (" + x.detail + ")" : "")));
  if (c.conditions && c.conditions.length) add("Condizioni: " + c.conditions.join(", "));
  add(""); add("TRATTI E TALENTI");
  c.features.concat(c.traits, c.feats).forEach((t) =>
    add(t.name + (t.detail ? " - " + t.detail : "")));
  add(""); add("INVENTARIO ESSENZIALE");
  c.equipment.forEach((item) => add(item.name + (item.detail ? " " + item.detail : "")));
  add("Monete: " + c.coins.gold + " mo, " + c.coins.silver + " ma, " + c.coins.copper +
    " mr, " + c.coins.platinum + " mp, " + c.coins.electrum + " me");
  add(""); add("Lingue: " + c.languages);
  const perPage = 52, pages = [];
  for (let i = 0; i < lines.length; i += perPage) pages.push(lines.slice(i, i + perPage));
  const objects = [], pageIds = [];
  pages.forEach((pageLines, index) => {
    const contentId = 4 + index * 2, pageId = contentId + 1;
    pageIds.push(pageId);
    const stream = ["BT /F1 11 Tf 42 800 Td 14 TL"].concat(
      pageLines.map((line, i) =>
        (i === 0 && index === 0 ? "/F1 16 Tf " : "") + "(" + pdfEscape(line) + ") Tj T*" +
        (i === 0 && index === 0 ? " /F1 11 Tf" : "")),
      ["ET"]).join("\n");
    objects[contentId] = "<< /Length " + stream.length + " >>\nstream\n" + stream + "\nendstream";
    objects[pageId] = "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] " +
      "/Resources << /Font << /F1 3 0 R >> >> /Contents " + contentId + " 0 R >>";
  });
  objects[1] = "<< /Type /Catalog /Pages 2 0 R >>";
  objects[2] = "<< /Type /Pages /Kids [" + pageIds.map((id) => id + " 0 R").join(" ") +
    "] /Count " + pageIds.length + " >>";
  objects[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>";
  let pdf = "%PDF-1.4\n";
  const offsets = [];
  for (let id = 1; id < objects.length; id++) {
    offsets[id] = pdf.length;
    pdf += id + " 0 obj\n" + objects[id] + "\nendobj\n";
  }
  const xref = pdf.length;
  pdf += "xref\n0 " + objects.length + "\n0000000000 65535 f \n";
  for (let id = 1; id < objects.length; id++) {
    pdf += String(offsets[id]).padStart(10, "0") + " 00000 n \n";
  }
  pdf += "trailer\n<< /Size " + objects.length + " /Root 1 0 R >>\nstartxref\n" + xref + "\n%%EOF";
  const blob = new Blob([pdf], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "scheda-irath.pdf";
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  ui.notice = "PDF della scheda esportato: scheda-irath.pdf.";
  render();
}
function exportBackup() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "diario-irath-backup.json";
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  ui.notice = "Backup esportato: diario-irath-backup.json.";
  render();
}
function importBackup(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      if (!parsed || typeof parsed !== "object" || !parsed.character) throw new Error("formato");
      state = normalizeState(parsed);
      ui.sketchStrokes = null;
      ui.notice = "Backup importato: scheda e diario ripristinati.";
      persist();
    } catch (e) {
      ui.notice = "Il file scelto non è un backup valido del diario: niente è stato cambiato.";
    }
    render();
  };
  reader.onerror = () => {
    ui.notice = "Non sono riuscito a leggere il file scelto.";
    render();
  };
  reader.readAsText(file);
}

/* ---------- Commit dei campi inline (data-commit) ---------- */
function parseItInt(text) {
  const cleaned = String(text).replace(/[.\s]/g, "").replace(",", ".");
  const value = Number.parseFloat(cleaned);
  return Number.isFinite(value) ? Math.round(value) : NaN;
}
function parseDecimal(text) {
  const value = Number.parseFloat(String(text).replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(value) ? Math.round(value * 100) / 100 : NaN;
}
function updateListItem(listKey, id, patch) {
  savePatch({ [listKey]: C()[listKey].map((i) => (i.id === id ? Object.assign({}, i, patch) : i)) });
}
function handleCommit(commit, el) {
  const c = C(), r = R();
  const value = el.value;
  const parts = commit.split(":");
  const head = parts[0];
  if (head === "weapon-specialty") {
    const wid = parts.slice(1).join(":");
    savePatch({ weapons: c.weapons.map((w) =>
      w.id === wid ? Object.assign({}, w, { specialty: value.trim().slice(0, 300) }) : w) });
  } else if (head === "level") {
    const level = clampInt(parseItInt(value), 1, 20, c.level);
    if (level !== c.level) saveCharacter(Object.assign({}, c, { level }));
    else render();
  } else if (head === "xp") {
    ui.xpEditing = false;
    const xp = clampInt(parseItInt(value), 0, 9999999, c.experiencePoints);
    if (xp !== c.experiencePoints) savePatch({ experiencePoints: xp });
    else render();
  } else if (head === "hp-current" || head === "hp-max" || head === "hp-temp") {
    const hpMax = head === "hp-max" ? clampInt(parseItInt(value), 1, 999, r.hpMax) : r.hpMax;
    const hpCurrent = head === "hp-current"
      ? Math.min(clampInt(parseItInt(value), 0, 999, r.hpCurrent), hpMax)
      : Math.min(r.hpCurrent, hpMax);
    const hpTemp = head === "hp-temp" ? clampInt(parseItInt(value), 0, 999, r.hpTemp) : r.hpTemp;
    patchResources({ hpCurrent, hpMax, hpTemp }, "Punti Ferita salvati nel diario.");
  } else if (head === "hit-dice") {
    if (value.trim()) savePatch({ hitDice: value.trim().slice(0, 60) }); else render();
  } else if (head === "ability") {
    const key = parts[1];
    savePatch({ abilities: Object.assign({}, c.abilities, {
      [key]: clampInt(parseItInt(value), 1, 40, c.abilities[key]) }) });
  } else if (head === "proficiency") {
    savePatch({ proficiencyBonus: clampInt(parseItInt(value), 0, 20, c.proficiencyBonus) });
  } else if (head === "speed") {
    if (value.trim()) savePatch({ speed: value.trim().slice(0, 60) }); else render();
  } else if (head === "save-extra") {
    setSaveExtra(parts[1], clampInt(parseItInt(value), -20, 20, 0));
  } else if (head === "ability-extra") {
    setAbilityExtra(parts[1], clampInt(parseItInt(value), -20, 40, 0));
  } else if (head === "passive-perception") {
    const skill = { name: "Percezione", ability: "wis" };
    const next = Object.assign({}, c.skillOverrides || {});
    const passiveValue = clampInt(parseItInt(value), -10, 50, passive("Percezione", "wis"));
    if (passiveValue - 10 === computedSkillBonus(skill)) delete next[skill.name];
    else next[skill.name] = passiveValue - 10;
    savePatch({ skillOverrides: next, passivePerception: passiveValue });
  } else if (head === "languages") {
    savePatch({ languages: value.trim().slice(0, 400) });
  } else if (head.startsWith("familiar-")) {
    const fam = c.familiar || defaultFamiliar();
    const field = head.slice("familiar-".length);
    if (field === "name" || field === "form") saveFamiliar({ [field]: value.trim().slice(0, 120) });
    else if (field === "type") saveFamiliar({ creatureType: ["celestiale", "folletto", "immondo"].includes(value) ? value : "" });
    else if (field === "slot") saveFamiliar({ slotLevel: clampInt(parseItInt(value), 2, 5, 2) });
    else if (field === "ca") saveFamiliar({ armorClass: clampInt(parseItInt(value), 0, 99, fam.armorClass) });
    else if (field === "hp") {
      const hpCurrent = Math.min(fam.hpMax, clampInt(parseItInt(value), 0, 999, fam.hpCurrent));
      saveFamiliar({ hpCurrent, summoned: hpCurrent > 0 ? fam.summoned : false });
    }
    else if (field === "hpmax") {
      const hpMax = clampInt(parseItInt(value), 1, 999, fam.hpMax);
      saveFamiliar({ hpMax, hpCurrent: Math.min(fam.hpCurrent, hpMax) });
    }
    else if (field === "speed") { if (value.trim()) saveFamiliar({ speed: value.trim().slice(0, 80) }); else render(); }
    else if (field === "senses") saveFamiliar({ senses: value.trim().slice(0, 300) });
    else if (field === "traits" || field === "actions" || field === "notes") {
      saveFamiliar({ [field]: value.slice(0, 2000) });
    }
    else if (field === "ability") {
      const key = parts[1];
      saveFamiliar({ abilities: Object.assign({}, fam.abilities,
        { [key]: clampInt(parseItInt(value), 1, 40, fam.abilities[key]) }) });
    } else render();
  } else if (head === "armor-class") {
    savePatch({ armorClass: clampInt(parseItInt(value), 0, 99, c.armorClass) });
  } else if (head === "armor-note") {
    savePatch({ armorNote: value.trim().slice(0, 160) });
  } else if (head === "spell-ability") {
    if (value.trim()) savePatch({ spellAbility: value.trim().slice(0, 80) }); else render();
  } else if (head === "spell-dc") {
    savePatch({ spellSaveDc: clampInt(parseItInt(value), 0, 99, c.spellSaveDc) });
  } else if (head === "weapon-name" || head === "weapon-detail" || head === "weapon-extra") {
    const field = head === "weapon-name" ? "name" : head === "weapon-detail" ? "detail" : "extra";
    const text = value.trim().slice(0, field === "extra" ? 600 : field === "name" ? 160 : 300);
    if (field === "name" && !text) { render(); return; }
    updateListItem("weapons", parts[1], { [field]: text });
  } else if (head === "coin") {
    savePatch({ coins: Object.assign({}, c.coins, {
      [parts[1]]: clampInt(parseItInt(value), 0, 99999999, c.coins[parts[1]]) }) });
  } else if (head === "inv-name") {
    const listKey = parts[1] === "inventory" ? "inventory" : "equipment";
    const text = value.trim().slice(0, 160);
    if (!text) { render(); return; }
    updateListItem(listKey, parts[2], { name: text });
  } else if (head === "inv-qty-value") {
    setRowQuantity(parts[1], parts[2], clampInt(parseItInt(value), 0, 99999, 0));
  } else if (head === "inv-gold" || head === "inv-silver") {
    const field = head === "inv-gold" ? "unitGold" : "unitSilver";
    const item = c.inventory.find((i) => i.id === parts[1]);
    const parsed = parseDecimal(value);
    updateListItem("inventory", parts[1],
      { [field]: Number.isFinite(parsed) ? Math.min(999999, Math.max(0, parsed)) : (item ? item[field] : 0) });
  } else if (head === "inv-note") {
    if (parts[1] === "inventory") updateListItem("inventory", parts[2], { note: value.slice(0, 600) });
    else updateListItem("equipment", parts[2], { extra: value.trim().slice(0, 600) });
  } else if (head === "magic-note") {
    const item = MAGIC_CATALOG.find((i) => i.id === parts[1]);
    if (item) updateMagic(item, { note: value.slice(0, 1000) });
  } else if (head === "title") {
    const field = parts[1];
    const text = field === "description" ? value.slice(0, 1000) : value.trim();
    if (field === "full" && !text) { render(); return; }
    savePatch({ title: Object.assign({}, c.title, { [field]: text }) });
  } else if (head === "title-history") {
    const field = parts[2];
    const text = field === "description" ? value.slice(0, 1000)
      : field === "note" || field === "bonus" || field === "malus" ? value.slice(0, 600)
      : value.trim();
    savePatch({ title: Object.assign({}, c.title, {
      history: c.title.history.map((entry) =>
        entry.id === parts[1] ? Object.assign({}, entry, { [field]: text }) : entry) }) });
  } else if (head === "skill-override") {
    const skill = SKILLS.find((x) => x.name === parts.slice(1).join(":"));
    if (skill) setSkillOverride(skill, clampInt(parseItInt(value), -20, 40, skillBonus(skill)));
    else render();
  } else if (head === "save-override") {
    setSaveOverride(parts[1], clampInt(parseItInt(value), -20, 40, saveBonus(parts[1])));
  } else if (head === "bg") {
    const field = parts[1];
    const text = value.trim();
    if (field === "name" && !text) { render(); return; }
    savePatch({ [field]: text });
  } else if (head === "appearance") {
    savePatch({ appearance: value.slice(0, 4000) });
  }
}
function setRowQuantity(source, id, quantity) {
  const qty = clampInt(quantity, 0, 99999, 0);
  if (source === "inventory") updateListItem("inventory", id, { quantity: qty });
  else {
    const item = C().equipment.find((i) => i.id === id);
    if (!item) return;
    const detail = /\d+/.test(item.detail)
      ? item.detail.replace(/\d+/, String(qty)) : "×" + qty;
    updateListItem("equipment", id, { detail });
  }
}
function setDraft(path, value) {
  const parts = path.split(".");
  let target = ui;
  for (let i = 0; i < parts.length - 1; i++) {
    if (!target[parts[i]]) target[parts[i]] = {};
    target = target[parts[i]];
  }
  target[parts[parts.length - 1]] = value;
}

/* ---------- Azioni (data-act) ---------- */
function healOrDamage(kind) {
  const r = R();
  const amount = clampInt(parseItInt(kind === "heal" ? ui.healText : ui.damageText), 0, 999, 0);
  if (amount <= 0) { render(); return; }
  if (kind === "heal") {
    ui.healText = "";
    patchResources({ hpCurrent: Math.min(r.hpMax, r.hpCurrent + amount) },
      "Guarigione di " + amount + " PF applicata.");
  } else {
    ui.damageText = "";
    const absorbed = Math.min(r.hpTemp, amount);
    patchResources({
      hpTemp: r.hpTemp - absorbed,
      hpCurrent: Math.max(0, r.hpCurrent - (amount - absorbed)),
    }, amount + " danni applicati" + (absorbed ? " (" + absorbed + " assorbiti dai PF temporanei)" : "") + ".");
  }
}
function openManage() {
  ui.manageDraft = clone(C());
  const r = R();
  ui.manageHp = { hpCurrent: r.hpCurrent, hpMax: r.hpMax, hpTemp: r.hpTemp };
  ui.manageError = "";
  ui.editingManage = true;
}
function sharePodcast(episode) {
  const url = podcastIsGithub(episode) ? PODCAST_PAGE_URL : String(episode.audioUrl || "").trim();
  const done = (text) => { ui.podcastShareStatus[episode.id] = text; render(); };
  const copy = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url)
        .then(() => done("Link copiato: incollalo dove vuoi."))
        .catch(() => done("Copia il link a mano: " + url));
    } else {
      done("Copia il link a mano: " + url);
    }
  };
  if (navigator.share) {
    navigator.share({ title: episode.title, text: episode.title, url })
      .then(() => done("Link condiviso."))
      .catch(copy);
  } else {
    copy();
  }
}
function handleAction(act, arg, el) {
  const c = C(), r = R();
  if (act === "noop") return;
  if (act === "clear-notice") { ui.notice = ""; render(); }
  else if (act === "clear-roll") { ui.roll = null; render(); }
  else if (act === "senses-help") { ui.sensesHelp = !ui.sensesHelp; render(); }
  else if (act === "ca-toggle") { ui.caOpen = ui.caOpen !== true; render(); }
  else if (act === "section-help") { ui.sectionHelp = ui.sectionHelp === arg ? "" : arg; render(); }
  else if (act === "go") goPage(arg);
  else if (act === "go-tab") { ui.tab = arg; goPage("irath"); }
  else if (act === "go-extra-progressione") { ui.extraSection = "progressione"; goPage("extra"); }
  else if (act === "diario-section") {
    ui.diarioSection = arg;
    if (arg === "note") ensureSketchLoaded();
    render();
  }
  else if (act === "extra-section") { ui.extraSection = arg; render(); }
  else if (act === "lore-filters-reset" || act === "entry-filters-reset") {
    const kind = act === "entry-filters-reset" ? arg : "lore";
    ui.entryQuery[kind] = "";
    if (kind === "lore") { ui.loreType = ""; ui.loreArea = ""; ui.loreOnlyMaps = false; }
    if (kind === "party") ui.partyFilter = "";
    if (kind === "note") ui.noteTag = "";
    if (ui.entrySort[kind]) ui.entrySort[kind] = "consigliato";
    render();
  }
  else if (act === "entry-toggle-body") {
    const id = Number(arg);
    ui.entryExpanded[id] = !ui.entryExpanded[id];
    render();
  }
  else if (act === "map-open") { ui.mapViewer = { id: Number(arg), scale: 1, x: 0, y: 0 }; render(); }
  else if (act === "map-close") { ui.mapViewer = null; render(); }
  else if (act === "map-zoom-in") mapZoom(1.4);
  else if (act === "map-zoom-out") mapZoom(1 / 1.4);
  else if (act === "map-zoom-reset") {
    if (ui.mapViewer) { ui.mapViewer.scale = 1; ui.mapViewer.x = 0; ui.mapViewer.y = 0; }
    render();
  }
  else if (act === "map-remove") { ui.mapConfirmRemove = Number(arg); render(); }
  else if (act === "map-remove-cancel") { ui.mapConfirmRemove = null; render(); }
  else if (act === "map-remove-confirm") {
    const entry = state.entries.find((e) => e.id === Number(arg));
    if (entry) {
      entry.mapDataUrl = "";
      entry.updatedAt = new Date().toISOString();
      persist();
      ui.notice = "Mappa rimossa.";
    }
    ui.mapConfirmRemove = null;
    render();
  }
  else if (act === "photo-remove") { ui.photoConfirmRemove = Number(arg); render(); }
  else if (act === "photo-remove-cancel") { ui.photoConfirmRemove = null; render(); }
  else if (act === "photo-remove-confirm") {
    const entry = state.entries.find((e) => e.id === Number(arg) && e.kind === "party");
    if (entry) {
      entry.photoDataUrl = "";
      entry.updatedAt = new Date().toISOString();
      persist();
      ui.notice = "Foto rimossa dalla scheda party.";
    }
    ui.photoConfirmRemove = null;
    render();
  }
  else if (act === "languages-edit") { ui.languagesEditing = !ui.languagesEditing; render(); }
  else if (act === "toggle-manage") {
    if (ui.editingManage) { ui.editingManage = false; ui.manageDraft = null; ui.manageHp = null; }
    else openManage();
    render();
  }
  else if (act === "open-manage") { openManage(); window.scrollTo(0, 0); render(); }
  else if (act === "short-rest") shortRest();
  else if (act === "confirm-long-rest") { ui.confirmRest = true; render(); }
  else if (act === "confirm-long-rest-cancel") { ui.confirmRest = false; render(); }
  else if (act === "long-rest") { ui.confirmRest = false; longRest(); }
  else if (act === "theme") patchResources({ theme: arg }, "Sfondo del diario aggiornato.");
  else if (act === "install") {
    if (deferredInstall) {
      deferredInstall.prompt();
      deferredInstall.userChoice.then(() => { deferredInstall = null; ui.installAvailable = false; render(); });
    }
  }
  else if (act === "export") exportBackup();
  else if (act === "export-pdf") exportSchedaPdf();
  else if (act === "gh-save-token") {
    const token = (ui.ghTokenDraft || "").trim();
    if (!token) {
      ghSetStatus("Backup GitHub: incolla prima il token nel campo qui sopra.");
      return;
    }
    try { localStorage.setItem(GH_TOKEN_KEY, token); } catch (e) { /* niente */ }
    ui.ghTokenDraft = "";
    ghStatus = "";
    ui.notice = "Token GitHub salvato su questo dispositivo: avvio il primo backup.";
    render();
    githubBackupNow(true);
  }
  else if (act === "gh-remove-token") {
    try {
      localStorage.removeItem(GH_TOKEN_KEY);
      localStorage.removeItem(GH_PENDING_KEY);
    } catch (e) { /* niente */ }
    if (ghTimer) { window.clearTimeout(ghTimer); ghTimer = null; }
    ghStatus = "";
    ui.notice = "Token GitHub rimosso da questo dispositivo.";
    render();
  }
  else if (act === "gh-save-now") githubBackupNow(true);
  else if (act === "gh-restore") githubPrepareRestore();
  else if (act === "gh-restore-confirm") githubApplyRestore();
  else if (act === "gh-sync-restore") {
    if (!ghSyncData) return;
    try { localStorage.setItem(GH_SEEN_KEY, ghContentHash(ghSyncData)); } catch (e) { /* niente */ }
    ghPendingRestore = ghSyncData;
    ghSyncData = null; ghSyncInfo = "";
    githubApplyRestore();
  }
  else if (act === "gh-sync-dismiss") {
    if (ghSyncData) {
      try { localStorage.setItem(GH_SEEN_KEY, ghContentHash(ghSyncData)); } catch (e) { /* niente */ }
    }
    ghSyncData = null; ghSyncInfo = "";
    render();
  }
  else if (act === "new-session") newSession();
  else if (act === "hp-delta") {
    const delta = Number(arg) || 0;
    if (delta < 0 && r.hpTemp > 0) {
      const absorbed = Math.min(r.hpTemp, -delta);
      patchResources({ hpTemp: r.hpTemp - absorbed,
        hpCurrent: Math.max(0, r.hpCurrent + delta + absorbed) });
    } else {
      patchResources({ hpCurrent: Math.min(r.hpMax, Math.max(0, r.hpCurrent + delta)) });
    }
  }
  else if (act === "hp-temp-add") patchResources({ hpTemp: r.hpTemp + 5 });
  else if (act === "hp-temp-clear") patchResources({ hpTemp: 0 });
  else if (act === "channel-set") {
    patchResources({ channelDivinity: clampInt(Number(arg), 0, 9, r.channelDivinity) });
  }
  else if (act === "die-roll") {
    const sides = Number(arg) || 20;
    rollDice3D([{ sides, count: 1 }]).then((values) => {
      const die = values && values[0] !== undefined ? values[0] : 1 + Math.floor(Math.random() * sides);
      ui.roll = { label: "1d" + sides, die, bonus: 0, total: die };
      render();
    });
  }
  else if (act === "gh-restore-cancel") {
    ghPendingRestore = null;
    ui.ghRestoreInfo = "";
    render();
  }
  else if (act === "import") {
    const input = document.getElementById("import-file");
    if (input) input.click();
  }
  else if (act === "reset") { ui.resetConfirm = true; render(); }
  else if (act === "reset-cancel") { ui.resetConfirm = false; render(); }
  else if (act === "reset-confirm") {
    state = normalizeState(clone(window.IRATH_SEED));
    ui.resetConfirm = false;
    ui.sketchStrokes = null;
    ui.notice = "Diario riportato ai dati iniziali di Irath.";
    persist();
    render();
  }
  else if (act === "xp-edit") { ui.xpEditing = true; render(); }
  else if (act === "level-up") {
    if (c.level < 20) saveCharacter(Object.assign({}, c, { level: c.level + 1 }));
  }
  else if (act === "level-news-reopen") {
    if (c.levelNews) savePatch({ levelNews: Object.assign({}, c.levelNews, { dismissed: false }) });
  }
  else if (act === "level-news-close") {
    if (c.levelNews) savePatch({ levelNews: Object.assign({}, c.levelNews, { dismissed: true }) });
  }
  else if (act === "level-news-roll") {
    rollDice3D([{ sides: 10, count: 1 }]).then((values) => {
      ui.levelHpRoll = values && values[0] !== undefined ? values[0] : 1 + Math.floor(Math.random() * 10);
      render();
    });
  }
  else if (act === "level-news-apply-hp") {
    if (!c.levelNews || c.levelNews.hpApplied) return;
    const gain = arg === "media" ? 6 + abilityMod(c.abilities.con)
      : (ui.levelHpRoll || 0) + abilityMod(c.abilities.con);
    if (gain <= 0) return;
    ui.levelHpRoll = null;
    const next = Object.assign({}, c, {
      levelNews: Object.assign({}, c.levelNews, { hpApplied: true }),
    });
    saveCharacter(next, {
      hp: { hpCurrent: r.hpCurrent + gain, hpMax: r.hpMax + gain, hpTemp: r.hpTemp },
      notice: "PF massimi aumentati di " + gain + ": ora " + (r.hpMax + gain) + ".",
    });
  }
  else if (act === "heal") healOrDamage("heal");
  else if (act === "damage") healOrDamage("damage");
  else if (act === "death-save") {
    const [kind, indexText] = arg.split(":");
    const index = Number(indexText);
    const current = c.deathSaves[kind];
    const next = current === index + 1 ? index : index + 1;
    savePatch({ deathSaves: Object.assign({}, c.deathSaves, { [kind]: next }) },
      kind === "successes" ? "Successi contro morte: " + next + "/3." : "Fallimenti contro morte: " + next + "/3.");
  }
  else if (act === "roll") {
    doRoll(arg, Number(el.dataset.bonus) || 0,
      el.dataset.rollMode === "vantaggio" || el.dataset.rollMode === "svantaggio"
        ? el.dataset.rollMode
        : el.dataset.rollMode === "session" ? ui.sessionRollMode : "normale");
  }
  else if (act === "weapon-help") { ui.openHelp = ui.openHelp === arg ? null : arg; render(); }
  else if (act === "weapon-specialty-edit") {
    const weapon = c.weapons.find((w) => w.id === arg);
    ui.specialtyDraft = weapon ? (weapon.specialty || weaponSpecialtyDefault(weapon.name)) : "";
    ui.editingSpecialty = ui.editingSpecialty === arg ? null : arg;
    render();
  }
  else if (act === "weapon-specialty-cancel") { ui.editingSpecialty = null; render(); }
  else if (act === "weapon-specialty-save") {
    const value = String(ui.specialtyDraft || "").trim().slice(0, 300);
    ui.editingSpecialty = null;
    savePatch({ weapons: c.weapons.map((w) =>
      w.id === arg ? Object.assign({}, w, { specialty: value }) : w) });
  }
  else if (act === "damage-roll") { doDamageRoll(arg, el.dataset.damage || "", el.dataset.breakdown || ""); }
  else if (act === "session-roll-mode") { ui.sessionRollMode = arg; render(); }
  else if (act === "session-spell-open") {
    ui.sessionSpellOpen = ui.sessionSpellOpen === arg ? null : arg; render();
  }
  else if (act === "session-slot") {
    ui.sessionSlotChoice[arg] = Number(el.dataset.lvl) || 1; render();
  }
  else if (act === "session-cast") castSessionSpell(arg, el.dataset.how || "slot");
  else if (act === "clear-cast") { ui.castMsg = ""; render(); }
  else if (act === "inspiration") {
    savePatch({ inspiration: !c.inspiration },
      c.inspiration ? "Ispirazione spesa." : "Ispirazione segnata: Irath è ispirato.");
  }
  else if (act === "save-prof") {
    const patch = toggleSaveProficiencyPatch(arg);
    patch.passivePerception = passivePerceptionFor(Object.assign({}, c, patch));
    savePatch(patch);
  }
  else if (act === "skill-prof") {
    const skill = SKILLS.find((x) => x.name === arg);
    if (skill) {
      const patch = toggleSkillProficiencyPatch(skill);
      patch.passivePerception = passivePerceptionFor(Object.assign({}, c, patch));
      savePatch(patch);
    }
  }
  else if (act === "skills-edit") { ui.editingSkills = !ui.editingSkills; render(); }
  else if (act === "saves-edit") { ui.editingSaves = !ui.editingSaves; render(); }
  else if (act === "skill-override-reset") {
    const skill = SKILLS.find((x) => x.name === arg);
    if (skill) setSkillOverride(skill, computedSkillBonus(skill));
  }
  else if (act === "save-override-reset") setSaveOverride(arg, computedSaveBonus(arg));
  else if (act === "skill-overrides-reset-all") savePatch({ skillOverrides: {} }, "Valori delle competenze ripristinati a quelli calcolati.");
  else if (act === "save-overrides-reset-all") savePatch({ saveOverrides: {} }, "Valori dei tiri salvezza ripristinati a quelli calcolati.");
  else if (act === "ring-apply-all") {
    const next = {};
    ABILITIES.forEach((a) => { next[a.key] = 2; });
    savePatch({ saveExtraBonus: next }, "Bonus extra +2 attivo su tutti i tiri salvezza (anello).");
  }
  else if (act === "save-extra-clear") savePatch({ saveExtraBonus: {} }, "Bonus extra dei tiri salvezza azzerato.");
  else if (act === "skill-mode-cycle") {
    const next = Object.assign({}, c.skillRollModes || {});
    const current = next[arg];
    if (!current) next[arg] = "vantaggio";
    else if (current === "vantaggio") next[arg] = "svantaggio";
    else delete next[arg];
    savePatch({ skillRollModes: next },
      arg + ": " + (next[arg] ? "tiro con " + next[arg] + " (2d20)" : "tiro normale") + ".");
  }
  else if (act === "podcast-add") {
    ui.podcastDraft = { id: null, series: arg === "personale" ? "personale" : "campagna",
      title: "", dateText: new Date().toISOString().slice(0, 10), description: "", audioUrl: "" };
    ui.podcastError = ""; ui.podcastConfirmDelete = null; render();
  }
  else if (act === "podcast-edit") {
    const episode = (c.podcasts || []).find((e) => e.id === arg);
    if (episode) {
      ui.podcastDraft = Object.assign({}, episode);
      ui.podcastError = ""; ui.podcastConfirmDelete = null; render();
    }
  }
  else if (act === "podcast-cancel") { ui.podcastDraft = null; ui.podcastError = ""; render(); }
  else if (act === "podcast-delete") { ui.podcastConfirmDelete = arg; render(); }
  else if (act === "podcast-delete-cancel") { ui.podcastConfirmDelete = null; render(); }
  else if (act === "podcast-delete-confirm") {
    ui.podcastConfirmDelete = null;
    if (ui.podcastDraft && ui.podcastDraft.id === arg) ui.podcastDraft = null;
    savePatch({ podcasts: (c.podcasts || []).filter((e) => e.id !== arg) }, "Episodio eliminato.");
  }
  else if (act === "podcast-play") {
    const episode = (c.podcasts || []).find((e) => e.id === arg);
    if (episode) prepareGithubPodcast(episode);
  }
  else if (act === "podcast-share") {
    const episode = (c.podcasts || []).find((e) => e.id === arg);
    if (episode) sharePodcast(episode);
  }
  else if (act === "training") {
    const has = c.trainingProficiencies.includes(arg);
    savePatch({ trainingProficiencies: has
      ? c.trainingProficiencies.filter((n) => n !== arg) : c.trainingProficiencies.concat([arg]) });
  }
  else if (act === "tab") { ui.tab = arg; if (arg === "note") ensureSketchLoaded(); render(); }
  else if (act === "condition-remove") {
    savePatch({ conditions: c.conditions.filter((x) => x !== arg) }, "Condizione rimossa: " + arg + ".");
  }
  else if (act === "action-filter") { ui.actionFilter = arg; render(); }
  else if (act === "manage-weapons") { ui.managingWeapons = !ui.managingWeapons; render(); }
  else if (act === "lay") {
    const max = 5 * c.level;
    const next = clampInt(r.layOnHands + Number(arg), 0, max, r.layOnHands);
    if (next !== r.layOnHands) {
      patchResources({ layOnHands: next }, "Imposizione delle Mani: " + next + "/" + max + " PF.");
    }
  }
  else if (act === "channel-toggle") { ui.channelOpen = !ui.channelOpen; render(); }
  else if (act === "channel-use") {
    const option = channelOptions().find((o) => o.id === arg);
    if (!option || r.channelDivinity <= 0) return;
    const next = Object.assign({}, c, { channelActive: option.activeEffect });
    state.character = next;
    R().channelDivinity = Math.max(0, r.channelDivinity - 1);
    ui.notice = "Incanalare Divinità usato: " + option.name + ". Usi rimasti: " + R().channelDivinity + ".";
    persist();
    render();
  }
  else if (act === "channel-end") {
    savePatch({ channelActive: "" }, "Effetto di Incanalare Divinità terminato.");
  }
  else if (act === "breath-set") {
    savePatch({ breathUses: clampInt(Number(arg), 0, 9, c.breathUses) },
      "Soffio d'Acido: " + arg + "/2 usi rimasti.");
  }
  else if (act === "smite-free") {
    savePatch({ smiteFreeUsed: !c.smiteFreeUsed },
      c.smiteFreeUsed ? "Punizione gratuita di nuovo disponibile." : "Punizione gratuita usata per oggi.");
  }
  else if (act.startsWith("slot-set:")) {
    const lvl = Number(act.split(":")[1]);
    patchResources({ ["slots" + lvl]: clampInt(Number(arg), 0, 9, 0) },
      "Slot di " + lvl + "° livello: " + arg + " rimasti.");
  }
  else if (act === "spell-prep") {
    const spell = PALADIN_SPELLS.find((s) => s.name === arg);
    if (!spell || c.level < unlockAt(spell.level) || isAlwaysPrepared(spell, c.level)) return;
    const has = c.preparedSpells.includes(arg);
    savePatch({ preparedSpells: has
      ? c.preparedSpells.filter((n) => n !== arg) : c.preparedSpells.concat([arg]) },
      has ? arg + " non più preparato." : arg + " preparato.");
  }
  else if (act === "spell-open") { ui.openSpell = ui.openSpell === arg ? null : arg; render(); }
  else if (act === "spell-filter") { ui.spellFilter = arg; render(); }
  else if (act === "custom-prep") {
    savePatch({ customSpells: c.customSpells.map((s) =>
      s.id === arg ? Object.assign({}, s, { prepared: !s.prepared }) : s) });
  }
  else if (act === "custom-add") {
    ui.customEditing = { id: null };
    ui.customDraft = { name: "", level: "1", school: "", notes: "", prepared: true };
    ui.customError = "";
    render();
  }
  else if (act === "custom-edit") {
    const spell = c.customSpells.find((s) => s.id === arg);
    if (!spell) return;
    ui.customEditing = { id: arg };
    ui.customDraft = { name: spell.name, level: String(spell.level), school: spell.school,
      notes: spell.notes, prepared: spell.prepared };
    ui.customError = "";
    render();
  }
  else if (act === "custom-cancel") { ui.customEditing = null; ui.customDraft = null; render(); }
  else if (act === "custom-delete") { ui.customConfirmDelete = arg; render(); }
  else if (act === "custom-delete-cancel") { ui.customConfirmDelete = null; render(); }
  else if (act === "custom-delete-confirm") {
    ui.customConfirmDelete = null;
    savePatch({ customSpells: c.customSpells.filter((s) => s.id !== arg) }, "Incantesimo personalizzato eliminato.");
  }
  else if (act === "list-add") {
    ui.listEditing = { listKey: arg, id: null };
    ui.listDraft = { name: "", detail: "", extra: "" };
    ui.listError = "";
    render();
  }
  else if (act === "list-edit") {
    const [listKey, id] = arg.split(":");
    const item = c[listKey].find((i) => i.id === id);
    if (!item) return;
    ui.listEditing = { listKey, id };
    ui.listDraft = { name: item.name, detail: item.detail, extra: item.extra };
    ui.listError = "";
    render();
  }
  else if (act === "list-cancel") { ui.listEditing = null; ui.listDraft = null; render(); }
  else if (act === "list-delete") { ui.listConfirmDelete = arg; render(); }
  else if (act === "list-delete-cancel") { ui.listConfirmDelete = null; render(); }
  else if (act === "list-delete-confirm") {
    const [listKey, id] = arg.split(":");
    ui.listConfirmDelete = null;
    savePatch({ [listKey]: c[listKey].filter((i) => i.id !== id) }, "Voce eliminata dalla scheda.");
  }
  else if (act === "aggiorna-app") {
    (async () => {
      try { if ("caches" in window) { const keys = await caches.keys(); await Promise.all(keys.map((k) => caches.delete(k))); } } catch (e) {}
      try { if ("serviceWorker" in navigator) { const regs = await navigator.serviceWorker.getRegistrations(); await Promise.all(regs.map((r) => r.unregister())); } } catch (e) {}
      window.location.href = window.location.pathname + "?v=74&aggiorna=" + Date.now();
    })();
  }
  else if (act === "search-toggle") { ui.openSearch = ui.openSearch || {}; ui.openSearch[arg] = !ui.openSearch[arg]; render(); }
  else if (act === "filter-toggle") { ui.openFilters = ui.openFilters || {}; ui.openFilters[arg] = !ui.openFilters[arg]; render(); }
  else if (act === "inv-filter") { ui.invFilter = arg; render(); }
  else if (act === "inv-open") { ui.invOpen = ui.invOpen === arg ? null : arg; render(); }
  else if (act === "inv-delete") { ui.invConfirmDelete = arg; render(); }
  else if (act === "inv-delete-cancel") { ui.invConfirmDelete = null; render(); }
  else if (act === "inv-delete-confirm") {
    const [source, id] = arg.split(":");
    const listKey = source === "inventory" ? "inventory" : "equipment";
    ui.invConfirmDelete = null;
    savePatch({ [listKey]: c[listKey].filter((i) => i.id !== id) }, "Oggetto eliminato dall'inventario.");
  }
  else if (act === "inv-add") {
    ui.invAdding = true;
    ui.invDraft = { name: "", category: "Altro", quantity: "1", gold: "", silver: "", note: "" };
    ui.invError = "";
    render();
  }
  else if (act === "inv-add-cancel") { ui.invAdding = false; render(); }
  else if (act === "inv-qty") {
    const [source, id, delta] = arg.split(":");
    const row = inventoryRows().find((x) => x.source === source && x.item.id === id);
    if (row) setRowQuantity(source, id, rowQuantity(row) + Number(delta));
  }
  else if (act === "inv-equipped") {
    const [source, id] = arg.split(":");
    const listKey = source === "inventory" ? "inventory" : "equipment";
    const item = c[listKey].find((i) => i.id === id);
    if (item) updateListItem(listKey, id, { equipped: !item.equipped });
  }
  else if (act === "magic-attuned" || act === "magic-bonus") {
    const item = MAGIC_CATALOG.find((i) => i.id === arg);
    if (!item) return;
    const st = magicStateFor(item);
    updateMagic(item, act === "magic-attuned"
      ? { attuned: !st.attuned } : { bonusIncluded: !st.bonusIncluded });
  }
  else if (act === "magic-charges") {
    const [id, used] = arg.split(":");
    const item = MAGIC_CATALOG.find((i) => i.id === id);
    if (item) updateMagic(item, { chargesUsed: clampInt(Number(used), 0, 99, 0) });
  }
  else if (act === "title-archive") {
    const t = c.title;
    const entry = { id: newId("titolo"), full: t.full, prefix: t.prefix, suffix: t.suffix,
      bonus: t.prefixEffect, malus: t.suffixEffect, description: t.description, note: "" };
    savePatch({ title: Object.assign({}, t, { history: [entry].concat(t.history) }) },
      "Titolo attuale archiviato nello storico.");
  }
  else if (act === "title-use") {
    const entry = c.title.history.find((e) => e.id === arg);
    if (!entry) return;
    savePatch({ title: Object.assign({}, c.title, {
      full: entry.full || c.title.full, prefix: entry.prefix, suffix: entry.suffix,
      prefixEffect: entry.bonus, suffixEffect: entry.malus, description: entry.description,
    }) }, "Titolo ripristinato dallo storico: " + (entry.full || c.title.full) + ".");
  }
  else if (act === "title-delete") { ui.titleConfirmDelete = arg; render(); }
  else if (act === "title-delete-cancel") { ui.titleConfirmDelete = null; render(); }
  else if (act === "title-delete-confirm") {
    ui.titleConfirmDelete = null;
    savePatch({ title: Object.assign({}, c.title, {
      history: c.title.history.filter((e) => e.id !== arg) }) }, "Titolo eliminato dallo storico.");
  }
  else if (act === "entry-add") {
    ui.entryEditing = { kind: arg, id: null };
    ui.entryDraft = { title: "", dateText: "", body: "", extra: "" };
    ui.entryError = "";
    ui.entryDraftIsNewSession = false;
    render();
  }
  else if (act === "entry-edit") {
    const entry = state.entries.find((e) => e.id === Number(arg));
    if (!entry) return;
    ui.entryEditing = { kind: entry.kind, id: entry.id };
    ui.entryDraft = { title: entry.title, dateText: entry.dateText, body: entry.body, extra: entry.extra };
    ui.entryError = "";
    ui.entryDraftIsNewSession = false;
    render();
  }
  else if (act === "entry-cancel") {
    ui.entryEditing = null; ui.entryDraft = null; ui.entryDraftIsNewSession = false; render();
  }
  else if (act === "entry-delete") { ui.entryConfirmDelete = Number(arg); render(); }
  else if (act === "entry-delete-cancel") { ui.entryConfirmDelete = null; render(); }
  else if (act === "entry-delete-confirm") {
    state.entries = state.entries.filter((e) => e.id !== Number(arg));
    ui.entryConfirmDelete = null;
    ui.notice = "Voce eliminata dal diario.";
    persist();
    render();
  }
  else if (act === "notes-tab") {
    ui.notesTab = arg;
    if (arg === "schizzi") ensureSketchLoaded();
    render();
  }
  else if (act === "sketch-tool") { ui.sketchTool = arg; render(); }
  else if (act === "sketch-color") { ui.sketchColor = arg; ui.sketchTool = "pen"; render(); }
  else if (act === "sketch-width") { ui.sketchWidth = Number(arg); render(); }
  else if (act === "sketch-save") { persistSketch(); render(); }
  else if (act === "sketch-undo") {
    ensureSketchLoaded();
    ui.sketchStrokes.pop();
    persistSketch("Ultimo tratto annullato.");
    render();
  }
  else if (act === "sketch-clear") { ui.sketchConfirmClear = true; render(); }
  else if (act === "sketch-clear-cancel") { ui.sketchConfirmClear = false; render(); }
  else if (act === "sketch-clear-confirm") {
    ui.sketchStrokes = [];
    ui.sketchConfirmClear = false;
    persistSketch("Pagina schizzi cancellata.");
    render();
  }
  else if (act === "familiar-summon") {
    const fam = c.familiar || defaultFamiliar();
    const slotKeys = ["slots1", "slots2", "slots3", "slots4", "slots5"];
    const available = R()[slotKeys[fam.slotLevel - 1]] || 0;
    if (available <= 0) {
      ui.familiarNotice = "Nessuno slot di " + fam.slotLevel + "° livello rimasto: scegli un altro slot o fai un riposo lungo.";
      render();
    } else {
      R()[slotKeys[fam.slotLevel - 1]] = available - 1;
      saveFamiliar({ summoned: true, hpCurrent: fam.hpCurrent > 0 ? fam.hpCurrent : fam.hpMax },
        (fam.name.trim() || "Cavalcatura ultraterrena") + " evocato con uno slot di " + fam.slotLevel + "° livello (slot consumato).");
    }
  }
  else if (act === "familiar-form") {
    const preset = FAMILIAR_FORMS.find((f) => f.form === arg);
    if (preset) {
      const fam = c.familiar || defaultFamiliar();
      saveFamiliar({ form: preset.form, speed: preset.speed },
        "Forma «" + preset.form + "» scelta (velocità " + preset.speed + "). CA e PF restano quelli da slot: CA " +
        (10 + fam.slotLevel) + ", PF " + (5 + 10 * fam.slotLevel) + ".");
    }
  }
  else if (act === "familiar-image-remove") {
    saveFamiliar({ image: "" }, "Immagine del destriero rimossa.");
  }
  else if (act === "familiar-dismiss") {
    const fam = c.familiar || defaultFamiliar();
    saveFamiliar({ summoned: false },
      (fam.name.trim() || "Cavalcatura ultraterrena") + " è scomparso. Per richiamarlo serve un nuovo lancio.");
  }
  else if (act === "familiar-base") {
    const fam = c.familiar || defaultFamiliar();
    const hpMax = 5 + 10 * fam.slotLevel;
    saveFamiliar({ armorClass: 10 + fam.slotLevel, hpMax, hpCurrent: hpMax,
      speed: fam.slotLevel >= 4 ? "18 m, volo 18 m" : "18 m" },
      "Valori base con slot di " + fam.slotLevel + "° livello applicati: CA " + (10 + fam.slotLevel) + ", PF " + hpMax + ".");
  }
  else if (act === "familiar-hp-delta") {
    const fam = c.familiar || defaultFamiliar();
    const hpCurrent = Math.min(fam.hpMax, Math.max(0, fam.hpCurrent + Number(arg)));
    saveFamiliar({ hpCurrent, summoned: hpCurrent > 0 ? fam.summoned : false },
      hpCurrent === 0 ? (fam.name.trim() || "Cavalcatura ultraterrena") + " scende a 0 PF e scompare (non muore davvero)." : "");
  }
  else if (act === "familiar-bonus") {
    const fam = c.familiar || defaultFamiliar();
    saveFamiliar({ bonusActionUsed: !fam.bonusActionUsed });
  }
  else if (act === "manual-phb-toggle") { ui.phbOpen = !ui.phbOpen; render(); }
  else if (act === "manual-srd-toggle") {
    ui.srdOpen = !ui.srdOpen;
    if (ui.srdOpen) ensureSrdPages();
    render();
  }
  else if (act === "manual-page") {
    ui.manualPage = clampInt(Number(arg), 1, SRD_TOTAL_PAGES, 1);
    ui.manualPageDraft = String(ui.manualPage);
    ui.srdOpen = true;
    ensureSrdPages();
    render();
    scrollToSrdSection();
  }
  else if (act === "manual-chapters") { ui.manualChaptersOpen = !ui.manualChaptersOpen; render(); }
  else if (act === "manual-spells") { ui.manualSpellsOpen = !ui.manualSpellsOpen; render(); }
  else if (act === "manual-quick") { ui.manualQuickOpen = !ui.manualQuickOpen; render(); }
  else if (act === "dice-quick-toggle") { ui.quickOpen = !ui.quickOpen; render(); }
  else if (act === "manual-section") {
    ui.manualOpenSections[arg] = !ui.manualOpenSections[arg];
    render();
  }
  else if (act === "dice-mod") { ui.diceMod = clampInt(ui.diceMod + Number(arg), -99, 99, 0); render(); }
  else if (act === "dice-mode") { ui.diceMode = arg; render(); }
  else if (act === "dice-quick" && el.dataset.damage) {
    const parsed = parseDamageFormula(el.dataset.damage);
    if (parsed) throwLaunch(parsed.specs, parsed.modifier, "normale",
      el.dataset.label + " — " + parsed.formula +
      (el.dataset.breakdown ? " · " + el.dataset.breakdown : ""));
  }
  else if (act === "dice-quick") {
    const quickMode = el.dataset.mode === "vantaggio" || el.dataset.mode === "svantaggio"
      ? el.dataset.mode : ui.diceMode;
    ui.dicePool = { 4: 0, 6: 0, 8: 0, 10: 0, 12: 0, 20: 1, 100: 0 };
    ui.diceMod = Number(el.dataset.bonus) || 0;
    ui.diceMode = quickMode;
    throwLaunch([{ sides: 20, count: 1 }], ui.diceMod, quickMode,
      el.dataset.label + " — 1d20 " + signed(ui.diceMod) +
      (quickMode === "vantaggio" ? " con vantaggio" : quickMode === "svantaggio" ? " con svantaggio" : ""));
  }
  else if (act === "dice-pool") {
    const sd = Number(arg), delta = Number(el.dataset.delta) || 0;
    const tot = DICE_SIDES.reduce((a, x) => a + ui.dicePool[x], 0);
    if (delta > 0 && tot >= 20) { render(); return; }
    ui.dicePool[sd] = Math.max(0, (ui.dicePool[sd] || 0) + delta);
    const tot2 = DICE_SIDES.reduce((x, y) => x + ui.dicePool[y], 0);
    if (!(tot2 === 1 && ui.dicePool[20] === 1)) ui.diceMode = "normale";
    render();
  }
  else if (act === "dice-pool-clear") {
    ui.dicePool = { 4: 0, 6: 0, 8: 0, 10: 0, 12: 0, 20: 0, 100: 0 };
    render();
  }
  else if (act === "dice-pool-roll") { throwPool(); }
  else if (act === "dice-clear") { ui.diceHistory = []; ui.diceResult = null; render(); }
}

/* ---------- Form (data-form) ---------- */
function handleForm(form, arg) {
  const c = C(), r = R();
  if (form === "xp-gain") {
    const gain = clampInt(parseItInt(ui.xpGain), 0, 9999999, 0);
    if (gain <= 0) { render(); return; }
    ui.xpGain = "";
    const total = c.experiencePoints + gain;
    const nextLevel = c.level < 20 ? xpForLevel(c.level + 1) : null;
    savePatch({ experiencePoints: total },
      "+" + fmt(gain) + " PE aggiunti: ora " + fmt(total) + " PE" +
      (nextLevel && total >= nextLevel ? " — puoi salire al livello " + (c.level + 1) + "!" : "."));
  } else if (form === "condition") {
    const name = ui.conditionDraft.trim().slice(0, 60);
    if (!name) { render(); return; }
    ui.conditionDraft = "";
    if (c.conditions.some((x) => x.toLowerCase() === name.toLowerCase())) { render(); return; }
    savePatch({ conditions: c.conditions.concat([name]) }, "Condizione segnata: " + name + ".");
  } else if (form === "custom-spell") {
    const d = ui.customDraft;
    if (!d || !d.name.trim()) { ui.customError = "Serve il nome dell'incantesimo."; render(); return; }
    const spell = { id: ui.customEditing && ui.customEditing.id ? ui.customEditing.id : newId("custom"),
      name: d.name.trim().slice(0, 160), level: clampInt(parseItInt(d.level), 0, 9, 1),
      school: d.school.trim().slice(0, 80), notes: d.notes.trim().slice(0, 600),
      prepared: !!d.prepared };
    const exists = c.customSpells.some((s) => s.id === spell.id);
    ui.customEditing = null; ui.customDraft = null; ui.customError = "";
    savePatch({ customSpells: exists
      ? c.customSpells.map((s) => (s.id === spell.id ? spell : s))
      : c.customSpells.concat([spell]) }, "Incantesimo personalizzato salvato: " + spell.name + ".");
  } else if (form === "list") {
    const listKey = arg, d = ui.listDraft;
    if (!d || !d.name.trim()) { ui.listError = "Serve un nome."; render(); return; }
    const editingId = ui.listEditing && ui.listEditing.id;
    const existing = editingId ? c[listKey].find((i) => i.id === editingId) : null;
    const item = { id: editingId || newId(listKey), name: d.name.trim().slice(0, 160),
      detail: d.detail.trim().slice(0, 300), extra: d.extra.trim().slice(0, 600),
      equipped: existing ? !!existing.equipped : false };
    ui.listEditing = null; ui.listDraft = null; ui.listError = "";
    savePatch({ [listKey]: existing
      ? c[listKey].map((i) => (i.id === item.id ? item : i))
      : c[listKey].concat([item]) }, "Scheda salvata nel diario.");
  } else if (form === "inventory-add") {
    const d = ui.invDraft;
    if (!d.name.trim()) { ui.invError = "Serve il nome dell'oggetto."; render(); return; }
    const item = { id: newId("inv"), name: d.name.trim().slice(0, 160),
      category: INVENTORY_CATEGORIES.includes(d.category) ? d.category : "Altro",
      quantity: clampInt(parseItInt(d.quantity), 0, 99999, 1),
      unitGold: Math.min(999999, Math.max(0, parseDecimal(d.gold) || 0)),
      unitSilver: Math.min(999999, Math.max(0, parseDecimal(d.silver) || 0)),
      note: d.note.slice(0, 600), equipped: false };
    ui.invAdding = false; ui.invError = "";
    ui.invFilter = "Tutti"; ui.invQuery = "";
    savePatch({ inventory: c.inventory.concat([item]) }, "Oggetto aggiunto all'inventario: " + item.name + ".");
  } else if (form === "podcast") {
    const d = ui.podcastDraft;
    if (!d || !String(d.title).trim()) {
      ui.podcastError = "Serve un titolo per salvare l'episodio."; render(); return;
    }
    const audioUrl = String(d.audioUrl || "").trim();
    if (audioUrl && !podcastPlayable(audioUrl)) {
      ui.podcastError = "Il link audio deve iniziare con http:// o https:// (oppure lascialo vuoto finché la registrazione non è pronta).";
      render(); return;
    }
    const episode = { id: d.id || newId("pod"),
      series: d.series === "personale" ? "personale" : "campagna",
      title: String(d.title).trim().slice(0, 160),
      dateText: String(d.dateText || "").trim().slice(0, 40),
      description: String(d.description || "").slice(0, 2000),
      audioUrl: audioUrl.slice(0, 2000) };
    ui.podcastDraft = null; ui.podcastError = "";
    savePatch({ podcasts: d.id
      ? (c.podcasts || []).map((e) => (e.id === episode.id ? episode : e))
      : (c.podcasts || []).concat([episode]) }, "Episodio salvato: " + episode.title + ".");
  } else if (form === "manage") {
    const d = ui.manageDraft, hp = ui.manageHp;
    if (!d || !String(d.name).trim()) {
      ui.manageError = "Serve il nome del personaggio."; render(); return;
    }
    const num = (value, min, max, fallback) => clampInt(parseItInt(value), min, max, fallback);
    const next = Object.assign({}, d, {
      name: String(d.name).trim().slice(0, 120),
      species: String(d.species).trim().slice(0, 120),
      background: String(d.background).trim().slice(0, 120),
      className: String(d.className).trim().slice(0, 120),
      subclass: String(d.subclass).trim().slice(0, 160),
      alignment: String(d.alignment).trim().slice(0, 120),
      size: String(d.size).trim().slice(0, 60),
      level: num(d.level, 1, 20, c.level),
      experiencePoints: num(d.experiencePoints, 0, 9999999, c.experiencePoints),
      armorClass: num(d.armorClass, 0, 99, c.armorClass),
      armorNote: String(d.armorNote).trim().slice(0, 160),
      initiative: num(d.initiative, -20, 20, c.initiative),
      speed: String(d.speed).trim().slice(0, 60) || c.speed,
      passivePerception: passivePerceptionFor(d),
      proficiencyBonus: num(d.proficiencyBonus, 0, 20, c.proficiencyBonus),
      hitDice: String(d.hitDice).trim().slice(0, 60) || c.hitDice,
      spellAbility: String(d.spellAbility).trim().slice(0, 80) || c.spellAbility,
      spellSaveDc: num(d.spellSaveDc, 0, 99, c.spellSaveDc),
      spellAttackBonus: num(d.spellAttackBonus, -20, 30, c.spellAttackBonus),
      appearance: String(d.appearance).slice(0, 4000),
      languages: String(d.languages).trim().slice(0, 400),
      abilities: {
        str: num(d.abilities.str, 1, 40, c.abilities.str),
        dex: num(d.abilities.dex, 1, 40, c.abilities.dex),
        con: num(d.abilities.con, 1, 40, c.abilities.con),
        int: num(d.abilities.int, 1, 40, c.abilities.int),
        wis: num(d.abilities.wis, 1, 40, c.abilities.wis),
        cha: num(d.abilities.cha, 1, 40, c.abilities.cha),
      },
    });
    const hpMax = num(hp.hpMax, 1, 999, r.hpMax);
    ui.editingManage = false; ui.manageDraft = null; ui.manageHp = null; ui.manageError = "";
    saveCharacter(next, { hp: {
      hpCurrent: Math.min(num(hp.hpCurrent, 0, 999, r.hpCurrent), hpMax),
      hpMax, hpTemp: num(hp.hpTemp, 0, 999, r.hpTemp) } });
  } else if (form === "entry") {
    const d = ui.entryDraft;
    if (!d || !d.title.trim()) { ui.entryError = "Serve un titolo."; render(); return; }
    const editingId = ui.entryEditing && ui.entryEditing.id !== null ? ui.entryEditing.id : null;
    const originalEntry = editingId === null ? null :
      state.entries.find((e) => e.id === editingId);
    if ((arg === "lore" || arg === "party") &&
        normalizeKey(d.title) !== normalizeKey(originalEntry ? originalEntry.title : "") &&
        state.entries.some((e) => e.kind === arg && e.id !== editingId &&
          normalizeKey(e.title) === normalizeKey(d.title))) {
      ui.entryError = "Esiste già una voce «" + d.title.trim() +
        "» in questa sezione: modifica quella oppure cambia titolo, così non creiamo duplicati.";
      render(); return;
    }
    if (arg === "session" && sessionContentIsEmpty(d.body, d.extra)) {
      ui.entryError = "Il recap è ancora vuoto: scrivi almeno qualcosa (luoghi, eventi, bottino…) oppure premi Annulla: nessuna sessione vuota verrà salvata.";
      render(); return;
    }
    const values = { kind: arg, title: d.title.trim().slice(0, 160),
      dateText: (d.dateText || "").trim().slice(0, 40),
      body: d.body.slice(0, 20000), extra: d.extra.trim().slice(0, 500) };
    if (ui.entryEditing && ui.entryEditing.id !== null) {
      const id = ui.entryEditing.id;
      state.entries = state.entries.map((e) =>
        e.id === id ? Object.assign({}, e, values, { updatedAt: new Date().toISOString() }) : e);
    } else {
      const nextId = state.entries.reduce((max, e) => Math.max(max, e.id), 0) + 1;
      const now = new Date().toISOString();
      state.entries = [{ id: nextId, createdAt: now, updatedAt: now, mapDataUrl: "", photoDataUrl: "", ...values }].concat(state.entries);
    }
    ui.entryEditing = null; ui.entryDraft = null; ui.entryError = "";
    ui.entryDraftIsNewSession = false;
    ui.notice = "Voce salvata nel diario.";
    persist();
    render();
  } else if (form === "manual-page") {
    ui.manualPage = clampInt(parseItInt(ui.manualPageDraft), 1, SRD_TOTAL_PAGES, ui.manualPage);
    ui.manualPageDraft = String(ui.manualPage);
    ui.srdOpen = true;
    ensureSrdPages();
    render();
    scrollToSrdSection();
  }
}

/* ---------- Eventi delegati ---------- */
document.addEventListener("click", (event) => {
  const el = event.target.closest("[data-act]");
  if (!el || el.disabled) return;
  handleAction(el.dataset.act, el.dataset.arg || "", el);
});
document.addEventListener("change", (event) => {
  const el = event.target;
  if (el.id === "import-file" && el.files && el.files[0]) {
    importBackup(el.files[0]);
    el.value = "";
    return;
  }
  if (el.dataset && el.dataset.mapFile && el.files && el.files[0]) {
    uploadLoreMap(Number(el.dataset.mapFile), el.files[0]);
    el.value = "";
    return;
  }
  if (el.dataset && el.dataset.photoFile && el.files && el.files[0]) {
    uploadPartyPhoto(Number(el.dataset.photoFile), el.files[0]);
    el.value = "";
    return;
  }
  if (el.dataset && el.dataset.familiarFile !== undefined && el.files && el.files[0]) {
    uploadFamiliarImage(el.files[0]);
    el.value = "";
    return;
  }
  if (el.dataset && el.dataset.loreFilter) {
    const key = el.dataset.loreFilter;
    ui[key] = el.type === "checkbox" ? el.checked : el.value;
    render();
    return;
  }
  if (el.dataset && el.dataset.entryFilter) {
    const parts = String(el.dataset.entryFilter).split(":");
    const kind = parts[0], key = parts[1];
    if (key === "sort") ui.entrySort[kind] = el.value;
    else ui[key] = el.value;
    render();
    return;
  }
  if (el.dataset && el.dataset.commit) { handleCommit(el.dataset.commit, el); return; }
  if (el.dataset && el.dataset.draftCheck) { setDraft(el.dataset.draftCheck, el.checked); return; }
});
/* Suggerimenti del modulo Gestisci aggiornati all'uscita dal campo, senza
   ricostruire il modulo quando il fuoco passa a un suo pulsante (Salva). */
document.addEventListener("focusout", (event) => {
  const el = event.target;
  if (!el.dataset || !el.dataset.draft) return;
  if (!el.dataset.draft.startsWith("manageDraft") && !el.dataset.draft.startsWith("manageHp")) return;
  const form = el.closest("form");
  if (form && event.relatedTarget && form.contains(event.relatedTarget)) return;
  if (ui.editingManage) render();
});
document.addEventListener("input", (event) => {
  const el = event.target;
  if (!el.dataset) return;
  if (el.dataset.search) {
    if (el.dataset.search === "manualQuery") {
      /* Niente render a ogni lettera: la ricerca parte dopo 250 ms di pausa,
         così query lunghe o digitazione rapida non bloccano la pagina. */
      ui.manualQuery = el.value.slice(0, 80);
      clearTimeout(ui._manualTimer);
      ui._manualTimer = setTimeout(() => {
        ui.manualQueryApplied = ui.manualQuery;
        const input = document.querySelector('[data-search="manualQuery"]');
        if (input) ui._focus = { path: "manualQuery", start: input.selectionStart, end: input.selectionEnd };
        render();
      }, 250);
      return;
    }
    setDraft(el.dataset.search, el.value);
    ui._focus = { path: el.dataset.search, start: el.selectionStart, end: el.selectionEnd };
    render();
  } else if (el.dataset.draft) {
    setDraft(el.dataset.draft, el.value);
  }
});
document.addEventListener("submit", (event) => {
  const form = event.target.closest("[data-form]");
  if (!form) return;
  event.preventDefault();
  handleForm(form.dataset.form, form.dataset.arg || "");
});
document.addEventListener("keydown", (event) => {
  const el = event.target;
  if (event.key === "Enter" && el.dataset && el.dataset.enter) {
    event.preventDefault();
    healOrDamage(el.dataset.enter);
  } else if (event.key === "Enter" && el.classList && el.classList.contains("sheet-inline")) {
    event.preventDefault();
    el.blur();
  } else if (event.key === "Escape" && ui.mapViewer) {
    ui.mapViewer = null;
    render();
  } else if (event.key === "Escape" && ui.xpEditing && el.id === "xp-input") {
    ui.xpEditing = false;
    render();
  }
});

/* ---------- Avvio ---------- */
/* Se le foto party sono appena state inserite nei dati in memoria, salvale
   subito nel browser: così entrano anche nel backup automatico GitHub e il
   controllo di sincronizzazione non le scambia per un backup più recente. */
try {
  const savedRaw = JSON.parse(localStorage.getItem(KEY) || "null");
  if ((state.character.partyPhotosAt &&
      !(savedRaw && savedRaw.character && savedRaw.character.partyPhotosAt)) ||
      (state.character.entriesDedupeAt &&
      !(savedRaw && savedRaw.character && savedRaw.character.entriesDedupeAt)) ||
      (state.character.storiaDettagliataAt &&
      !(savedRaw && savedRaw.character && savedRaw.character.storiaDettagliataAt)) ||
      (state.character.podcastUnicoAt &&
      !(savedRaw && savedRaw.character && savedRaw.character.podcastUnicoAt)) ||
      (state.character.podcastGithubAt &&
      !(savedRaw && savedRaw.character && savedRaw.character.podcastGithubAt)) ||
      (state.character.weaponsProficiencyAt &&
      !(savedRaw && savedRaw.character && savedRaw.character.weaponsProficiencyAt)) ||
      (state.character.familiarSimbaAt &&
      !(savedRaw && savedRaw.character && savedRaw.character.familiarSimbaAt))) {
    persist();
  }
} catch (e) { /* le foto restano visibili e si salvano alla prossima modifica */ }
/* Link condiviso della pagina Podcast: ?v=62#podcast apre Diario → Podcast. */
function applyPodcastHash() {
  if (window.location.hash === "#podcast") {
    ui.page = "diario";
    ui.diarioSection = "podcast";
  }
}
applyPodcastHash();
window.addEventListener("hashchange", () => { applyPodcastHash(); render(); });
render();
window.setTimeout(checkGithubSync, 900);
(function checkAppVersion() {
  try {
    fetch("index.html?cb=" + Date.now(), { cache: "no-store" }).then((r) => r.text()).then((html) => {
      const m = html.match(/app-v(\d+)\.js/);
      if (m && Number(m[1]) > 80 && !sessionStorage.getItem("app-updated-" + m[1])) {
        sessionStorage.setItem("app-updated-" + m[1], "1");
        window.location.href = window.location.pathname + "?v=" + m[1];
      }
    }).catch(() => {});
  } catch (e) {}
})();
if ("serviceWorker" in navigator) {
  let swReloaded = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (swReloaded || sessionStorage.getItem("sw-reloaded-v80")) return;
    swReloaded = true;
    sessionStorage.setItem("sw-reloaded-v80", "1");
    window.location.reload();
  });
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js?v=74", { updateViaCache: "none" })
      .then((reg) => reg.update())
      .catch(() => { /* offline non disponibile */ });
  });
}
