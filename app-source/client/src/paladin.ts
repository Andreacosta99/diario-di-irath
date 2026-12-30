// Dati di riferimento del paladino (Manuale del Giocatore 2024, indicato dall'utente):
// solo nomi, livelli e riassunti brevi in parole originali, nessuna descrizione copiata.

export type Spell = {
  name: string;
  level: number; // livello dell'incantesimo 1-5
  school: string;
  concentration?: boolean;
  ritual?: boolean;
  summary: string;
  oathAt?: number; // livello da paladino in cui il Giuramento di Devozione lo rende sempre preparato
  alwaysAt?: number; // livello da paladino da cui è sempre preparato (privilegio di classe)
  alwaysNote?: string;
};

/** Livello da paladino in cui si sblocca un livello di incantesimo. */
export function unlockAt(spellLevel: number): number {
  return [1, 1, 5, 9, 13, 17][spellLevel] ?? 1;
}

export const PALADIN_SPELLS: Spell[] = [
  // 1° livello — dal paladino 1
  { name: "Benedizione", level: 1, school: "Ammaliamento", concentration: true, summary: "Fino a tre alleati aggiungono 1d4 a tiri per colpire e tiri salvezza." },
  { name: "Comando", level: 1, school: "Ammaliamento", summary: "Un ordine di una parola che una creatura deve eseguire nel suo turno." },
  { name: "Duello obbligato", level: 1, school: "Ammaliamento", concentration: true, summary: "Sfidi una creatura: svantaggio se attacca altri e non può allontanarsi da te." },
  { name: "Cura ferite", level: 1, school: "Abiurazione", summary: "Tocca una creatura e le restituisci punti ferita." },
  { name: "Individuazione del bene e del male", level: 1, school: "Divinazione", concentration: true, summary: "Percepisci celestiali, immondi, non morti e luoghi consacrati o profanati vicini." },
  { name: "Individuazione del magico", level: 1, school: "Divinazione", concentration: true, ritual: true, summary: "Percepisci la presenza e la scuola della magia intorno a te." },
  { name: "Individuazione di veleni e malattie", level: 1, school: "Divinazione", concentration: true, ritual: true, summary: "Percepisci veleni, creature velenose e malattie nelle vicinanze." },
  { name: "Favore divino", level: 1, school: "Trasmutazione", concentration: true, summary: "I tuoi attacchi con arma infliggono danni radianti extra." },
  { name: "Punizione divina", level: 1, school: "Evocazione", summary: "Dopo un colpo in mischia, riversi energia radiante extra sul bersaglio.", alwaysAt: 2, alwaysNote: "1 lancio gratuito per riposo lungo" },
  { name: "Eroismo", level: 1, school: "Ammaliamento", concentration: true, summary: "Un alleato è immune alla paura e guadagna punti ferita temporanei ogni turno." },
  { name: "Protezione dal bene e dal male", level: 1, school: "Abiurazione", concentration: true, summary: "Protezione da celestiali, elementali, fate, immondi, non morti e aberrazioni.", oathAt: 3 },
  { name: "Purificazione di cibo e bevande", level: 1, school: "Trasmutazione", ritual: true, summary: "Rendi sicuri cibo e bevande, eliminando veleni e malattie." },
  { name: "Punizione rovente", level: 1, school: "Evocazione", concentration: true, summary: "Il prossimo colpo incendia il bersaglio, che continua a bruciare." },
  { name: "Scudo della fede", level: 1, school: "Abiurazione", concentration: true, summary: "Un campo scintillante concede +2 alla Classe Armatura di una creatura.", oathAt: 3 },
  { name: "Punizione tonante", level: 1, school: "Evocazione", concentration: true, summary: "Il prossimo colpo tuona, spinge via il bersaglio e può farlo cadere." },
  { name: "Punizione iraconda", level: 1, school: "Evocazione", concentration: true, summary: "Il prossimo colpo infligge danni psichici e può spaventare il bersaglio." },
  // 2° livello — dal paladino 5
  { name: "Aiuto", level: 2, school: "Abiurazione", summary: "Fino a tre alleati aumentano punti ferita attuali e massimi.", oathAt: 5 },
  { name: "Trova cavalcatura", level: 2, school: "Evocazione", summary: "Evochi uno spirito cavalcatura fedele che ti accompagna in battaglia.", alwaysAt: 5, alwaysNote: "1 lancio gratuito per riposo lungo" },
  { name: "Riposo inviolato", level: 2, school: "Necromanzia", ritual: true, summary: "Un cadavere non può diventare non morto e si decompone più lentamente." },
  { name: "Ristorare inferiore", level: 2, school: "Abiurazione", summary: "Tocca una creatura e rimuovi una condizione o una malattia." },
  { name: "Localizza oggetto", level: 2, school: "Divinazione", concentration: true, summary: "Percepisci la direzione di un oggetto conosciuto nelle vicinanze." },
  { name: "Arma magica", level: 2, school: "Trasmutazione", concentration: true, summary: "Un'arma non magica diventa magica con bonus a colpire e danni." },
  { name: "Preghiera di guarigione", level: 2, school: "Abiurazione", summary: "Guarigione lenta ma per più alleati insieme, fuori dal combattimento." },
  { name: "Protezione dal veleno", level: 2, school: "Abiurazione", concentration: true, summary: "Neutralizza un veleno e concede vantaggio e resistenza ai veleni." },
  { name: "Punizione luminosa", level: 2, school: "Evocazione", concentration: true, summary: "Il prossimo colpo avvolge il bersaglio di luce: niente invisibilità, vantaggio per colpirlo." },
  { name: "Vincolo protettivo", level: 2, school: "Abiurazione", summary: "Ti leghi a un alleato: bonus a CA e salvezze, ma condividi i suoi danni." },
  { name: "Zona di verità", level: 2, school: "Ammaliamento", summary: "In una sfera nessuno può mentire consapevolmente.", oathAt: 5 },
  // 3° livello — dal paladino 9
  { name: "Aura di vitalità", level: 3, school: "Abiurazione", concentration: true, summary: "Un'aura curativa: ogni turno puoi guarire una creatura al suo interno." },
  { name: "Punizione accecante", level: 3, school: "Evocazione", concentration: true, summary: "Il prossimo colpo esplode di luce e può accecare il bersaglio." },
  { name: "Creare cibo e acqua", level: 3, school: "Evocazione", summary: "Crei cibo e acqua sufficienti per un gruppo per un giorno." },
  { name: "Manto del crociato", level: 3, school: "Evocazione", concentration: true, summary: "Tu e gli alleati vicini infliggete danni radianti extra con le armi." },
  { name: "Luce diurna", level: 3, school: "Evocazione", summary: "Una sfera di luce intensa come il sole che dissolve l'oscurità magica." },
  { name: "Dissolvi magie", level: 3, school: "Abiurazione", summary: "Poni fine a un effetto magico su una creatura, un oggetto o un'area.", oathAt: 9 },
  { name: "Arma elementale", level: 3, school: "Trasmutazione", concentration: true, summary: "Un'arma diventa magica e infligge danni elementali extra." },
  { name: "Cerchio magico", level: 3, school: "Abiurazione", summary: "Un cilindro che tiene fuori (o dentro) creature di tipi scelti." },
  { name: "Rimuovi maledizione", level: 3, school: "Abiurazione", summary: "Tocca una creatura o un oggetto e rimuovi tutte le maledizioni." },
  { name: "Rianimare", level: 3, school: "Necromanzia", summary: "Riporti in vita una creatura morta da pochissimo tempo." },
  { name: "Faro di speranza", level: 3, school: "Abiurazione", concentration: true, summary: "Gli alleati hanno vantaggio a salvezze di Saggezza e contro la morte, e ricevono cure massime.", oathAt: 9 },
  // 4° livello — dal paladino 13
  { name: "Aura di vita", level: 4, school: "Abiurazione", concentration: true, summary: "Nell'aura: resistenza ai danni necrotici e nessuno può perdere punti ferita massimi." },
  { name: "Aura di purezza", level: 4, school: "Abiurazione", concentration: true, summary: "Nell'aura: niente malattie, resistenza ai veleni e vantaggio contro varie condizioni." },
  { name: "Esilio", level: 4, school: "Abiurazione", concentration: true, summary: "Bandisci una creatura su un altro piano finché mantieni la concentrazione." },
  { name: "Protezione dalla morte", level: 4, school: "Necromanzia", summary: "La prima volta che il bersaglio scenderebbe a 0 PF, resta a 1." },
  { name: "Localizza creatura", level: 4, school: "Divinazione", concentration: true, summary: "Percepisci la direzione di una creatura conosciuta nelle vicinanze." },
  { name: "Punizione stordente", level: 4, school: "Evocazione", concentration: true, summary: "Il prossimo colpo può stordire il bersaglio." },
  { name: "Libertà di movimento", level: 4, school: "Abiurazione", summary: "Il bersaglio si muove senza impedimenti e sfugge a trattenute e paralisi magiche.", oathAt: 13 },
  { name: "Guardiano della fede", level: 4, school: "Evocazione", summary: "Un guardiano spettrale colpisce i nemici che si avvicinano troppo.", oathAt: 13 },
  // 5° livello — dal paladino 17
  { name: "Punizione esiliante", level: 5, school: "Evocazione", concentration: true, summary: "Il prossimo colpo può bandire il bersaglio su un altro piano." },
  { name: "Cerchio di potere", level: 5, school: "Abiurazione", concentration: true, summary: "Nell'aura, gli alleati hanno vantaggio alle salvezze contro incantesimi e ne dimezzano gli effetti." },
  { name: "Onda distruttiva", level: 5, school: "Evocazione", summary: "Un'onda di energia divina travolge e fa cadere i nemici intorno a te." },
  { name: "Dissolvi il bene e il male", level: 5, school: "Abiurazione", concentration: true, summary: "Protezione da celestiali, fate, immondi, non morti e aberrazioni, con potere di bandirli." },
  { name: "Costrizione", level: 5, school: "Ammaliamento", concentration: true, summary: "Imponi un compito o un divieto a una creatura per giorni, con danni se disobbedisce." },
  { name: "Ristorare superiore", level: 5, school: "Abiurazione", summary: "Rimuovi affaticamento, una condizione grave, una maledizione o una riduzione di caratteristica." },
  { name: "Rianimare i morti", level: 5, school: "Necromanzia", summary: "Riporti in vita una creatura morta da giorni, se l'anima è libera e volenterosa." },
  { name: "Evoca celestiale", level: 5, school: "Evocazione", concentration: true, summary: "Evochi uno spirito celestiale che combatte al tuo fianco." },
  { name: "Comunione", level: 5, school: "Divinazione", ritual: true, summary: "Poni tre domande a cui la tua divinità risponde sì o no.", oathAt: 17 },
  { name: "Colpo infuocato", level: 5, school: "Evocazione", summary: "Una colonna di fuoco divino e radiante piomba sui nemici.", oathAt: 17 },
];

export type ProgressionRow = {
  level: number;
  proficiency: number;
  prepared: number;
  slots: [number, number, number, number, number];
  channel: number; // usi di Incanalare Divinità (0 = non ancora)
  features: string[];
};

export const PROGRESSION: ProgressionRow[] = [
  { level: 1, proficiency: 2, prepared: 2, slots: [2, 0, 0, 0, 0], channel: 0, features: ["Imposizione delle Mani (riserva di 5 × livello)", "Incantesimi (Carisma)", "Padronanza d'Arma (2 armi)"] },
  { level: 2, proficiency: 2, prepared: 3, slots: [2, 0, 0, 0, 0], channel: 0, features: ["Stile di Combattimento", "Punizione del Paladino: Punizione divina sempre preparata, 1 lancio gratuito per riposo lungo"] },
  { level: 3, proficiency: 2, prepared: 4, slots: [3, 0, 0, 0, 0], channel: 2, features: ["Incanalare Divinità (2 usi, 1 recuperato con riposo breve): Percezione del divino", "Sottoclasse — Giuramento di Devozione: Arma consacrata", "Incantesimi di giuramento: Protezione dal bene e dal male, Scudo della fede"] },
  { level: 4, proficiency: 2, prepared: 5, slots: [3, 0, 0, 0, 0], channel: 2, features: ["Aumento dei punteggi di caratteristica o talento"] },
  { level: 5, proficiency: 3, prepared: 6, slots: [4, 2, 0, 0, 0], channel: 2, features: ["Attacco Extra", "Cavalcatura fedele: Trova cavalcatura sempre preparato, 1 lancio gratuito per riposo lungo", "Incantesimi di giuramento: Aiuto, Zona di verità", "Slot di 2° livello"] },
  { level: 6, proficiency: 3, prepared: 6, slots: [4, 2, 0, 0, 0], channel: 2, features: ["Aura di protezione (3 m): tu e gli alleati nell'aura aggiungete il tuo modificatore di Carisma ai tiri salvezza"] },
  { level: 7, proficiency: 3, prepared: 7, slots: [4, 3, 0, 0, 0], channel: 2, features: ["Devozione — Aura di devozione: immunità all'affascinato per te e gli alleati nell'aura"] },
  { level: 8, proficiency: 3, prepared: 7, slots: [4, 3, 0, 0, 0], channel: 2, features: ["Aumento dei punteggi di caratteristica o talento"] },
  { level: 9, proficiency: 4, prepared: 9, slots: [4, 3, 2, 0, 0], channel: 2, features: ["Scacciare i nemici (Incanalare Divinità): i nemici vicini restano spaventati", "Incantesimi di giuramento: Faro di speranza, Dissolvi magie", "Slot di 3° livello"] },
  { level: 10, proficiency: 4, prepared: 9, slots: [4, 3, 2, 0, 0], channel: 2, features: ["Aura di coraggio: immunità allo spaventato per te e gli alleati nell'aura"] },
  { level: 11, proficiency: 4, prepared: 10, slots: [4, 3, 3, 0, 0], channel: 3, features: ["Colpi radianti: +1d8 danni radianti con le armi in mischia", "Incanalare Divinità: 3 usi"] },
  { level: 12, proficiency: 4, prepared: 10, slots: [4, 3, 3, 0, 0], channel: 3, features: ["Aumento dei punteggi di caratteristica o talento"] },
  { level: 13, proficiency: 5, prepared: 11, slots: [4, 3, 3, 1, 0], channel: 3, features: ["Slot di 4° livello", "Incantesimi di giuramento: Libertà di movimento, Guardiano della fede"] },
  { level: 14, proficiency: 5, prepared: 11, slots: [4, 3, 3, 1, 0], channel: 3, features: ["Tocco ristoratore: con Imposizione delle Mani rimuovi anche condizioni"] },
  { level: 15, proficiency: 5, prepared: 12, slots: [4, 3, 3, 2, 0], channel: 3, features: ["Devozione — Punizione protettiva: quando lanci Punizione divina, tu e gli alleati nell'aura avete copertura parziale"] },
  { level: 16, proficiency: 5, prepared: 12, slots: [4, 3, 3, 2, 0], channel: 3, features: ["Aumento dei punteggi di caratteristica o talento"] },
  { level: 17, proficiency: 6, prepared: 14, slots: [4, 3, 3, 3, 1], channel: 3, features: ["Slot di 5° livello", "Incantesimi di giuramento: Comunione, Colpo infuocato"] },
  { level: 18, proficiency: 6, prepared: 14, slots: [4, 3, 3, 3, 1], channel: 3, features: ["Espansione dell'aura: le tue aure arrivano a 9 m"] },
  { level: 19, proficiency: 6, prepared: 15, slots: [4, 3, 3, 3, 2], channel: 3, features: ["Dono epico o talento"] },
  { level: 20, proficiency: 6, prepared: 15, slots: [4, 3, 3, 3, 2], channel: 3, features: ["Devozione — Nimbo sacro: forma radiosa con volo, luce solare e danni radianti ai nemici vicini"] },
];

/** Soglie standard di punti esperienza per livello (indice 0 = livello 1). */
export const XP_THRESHOLDS = [
  0, 300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000,
  85000, 100000, 120000, 140000, 165000, 195000, 225000, 265000, 305000, 355000,
] as const;

/** PE necessari per raggiungere un livello (1-20). */
export function xpForLevel(level: number): number {
  return XP_THRESHOLDS[Math.min(20, Math.max(1, level)) - 1] ?? 0;
}

export function formatXp(value: number): string {
  return String(Math.trunc(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function progressionFor(level: number): ProgressionRow {
  return PROGRESSION[Math.min(20, Math.max(1, level)) - 1] ?? PROGRESSION[4]!;
}

export type LevelChanges = {
  fromLevel: number;
  toLevel: number;
  /** Privilegi nuovi (classe e Giuramento di Devozione), livello per livello. */
  features: { level: number; text: string }[];
  /** Scelte da fare ai livelli raggiunti (talento, stile, sottoclasse…). */
  choices: string[];
  /** Livelli di incantesimo appena sbloccati (es. [3] al paladino 9). */
  newSpellLevels: number[];
  /** Incantesimi sempre preparati appena ottenuti (giuramento o privilegio). */
  newAlwaysPrepared: { name: string; level: number; source: string }[];
  proficiency: { from: number; to: number };
  prepared: { from: number; to: number };
  slots: { spellLevel: number; from: number; to: number }[];
  channel: { from: number; to: number };
  layOnHands: { from: number; to: number };
};

/** Cosa cambia passando da un livello da paladino a uno superiore. */
export function levelChanges(fromLevel: number, toLevel: number): LevelChanges {
  const from = progressionFor(fromLevel);
  const to = progressionFor(toLevel);
  const gained: number[] = [];
  for (let l = fromLevel + 1; l <= toLevel; l++) gained.push(l);

  const features = gained.flatMap((level) =>
    progressionFor(level).features.map((text) => ({ level, text })),
  );

  const choices: string[] = [];
  for (const level of gained) {
    if (level === 2)
      choices.push("Scegli lo Stile di Combattimento (se non lo hai già segnato tra i privilegi).");
    if (level === 3)
      choices.push("Conferma il Giuramento di Devozione e segna le opzioni di Incanalare Divinità del giuramento.");
    if ([4, 8, 12, 16].includes(level))
      choices.push(
        `Livello ${level}: scegli tra aumento dei punteggi di caratteristica (+2 a una, o +1 a due) oppure un talento, e segna la scelta in scheda.`,
      );
    if (level === 19)
      choices.push("Livello 19: scegli un Dono epico (o un altro talento) e segnalo in scheda.");
  }
  if (to.prepared > from.prepared)
    choices.push(
      `Ora prepari ${to.prepared} incantesimi invece di ${from.prepared}: scegli ${to.prepared - from.prepared === 1 ? "il nuovo incantesimo" : `i ${to.prepared - from.prepared} nuovi incantesimi`} da preparare nella scheda Incantesimi.`,
    );

  const newSpellLevels = [1, 2, 3, 4, 5].filter((spellLevel) =>
    gained.includes(unlockAt(spellLevel)),
  );
  const newAlwaysPrepared = PALADIN_SPELLS.filter(
    (s) =>
      (s.oathAt !== undefined && gained.includes(s.oathAt)) ||
      (s.alwaysAt !== undefined && gained.includes(s.alwaysAt)),
  ).map((s) => ({
    name: s.name,
    level: s.level,
    source:
      s.oathAt !== undefined && gained.includes(s.oathAt)
        ? "Giuramento di Devozione"
        : "privilegio di classe",
  }));

  return {
    fromLevel,
    toLevel,
    features,
    choices,
    newSpellLevels,
    newAlwaysPrepared,
    proficiency: { from: from.proficiency, to: to.proficiency },
    prepared: { from: from.prepared, to: to.prepared },
    slots: [1, 2, 3, 4, 5].map((spellLevel) => ({
      spellLevel,
      from: from.slots[spellLevel - 1] ?? 0,
      to: to.slots[spellLevel - 1] ?? 0,
    })),
    channel: { from: from.channel, to: to.channel },
    layOnHands: { from: 5 * fromLevel, to: 5 * toLevel },
  };
}

export function abilityMod(score: number): number {
  return Math.floor((score - 10) / 2);
}

export function signed(value: number): string {
  return value >= 0 ? `+${value}` : `−${Math.abs(value)}`;
}

/** Caratteristiche e abilità (nomi italiani della scheda 2024). */
export const ABILITIES = [
  { key: "str", name: "Forza", short: "FOR" },
  { key: "dex", name: "Destrezza", short: "DES" },
  { key: "con", name: "Costituzione", short: "COS" },
  { key: "int", name: "Intelligenza", short: "INT" },
  { key: "wis", name: "Saggezza", short: "SAG" },
  { key: "cha", name: "Carisma", short: "CAR" },
] as const;
export type AbilityKey = (typeof ABILITIES)[number]["key"];

export const SKILLS: { name: string; ability: AbilityKey }[] = [
  { name: "Acrobazia", ability: "dex" },
  { name: "Addestrare animali", ability: "wis" },
  { name: "Arcano", ability: "int" },
  { name: "Atletica", ability: "str" },
  { name: "Furtività", ability: "dex" },
  { name: "Indagare", ability: "int" },
  { name: "Inganno", ability: "cha" },
  { name: "Intimidire", ability: "cha" },
  { name: "Intuizione", ability: "wis" },
  { name: "Intrattenere", ability: "cha" },
  { name: "Medicina", ability: "wis" },
  { name: "Natura", ability: "int" },
  { name: "Percezione", ability: "wis" },
  { name: "Persuasione", ability: "cha" },
  { name: "Rapidità di mano", ability: "dex" },
  { name: "Religione", ability: "int" },
  { name: "Sopravvivenza", ability: "wis" },
  { name: "Storia", ability: "int" },
];

/* ---------- Bonus di abilità e tiri salvezza ----------
   Valore calcolato: modificatore di caratteristica + bonus di competenza
   se competente (+ Aura di protezione sui tiri salvezza dal livello 6).
   Andrea può correggere ogni valore a mano con la matita nella scheda:
   la correzione (skillOverrides/saveOverrides) vince sul calcolato in
   scheda, Modalità sessione e tiri rapidi, finché non la ripristina. */
export type BonusSource = {
  abilities: Record<AbilityKey, number>;
  proficiencyBonus: number;
  level: number;
  saveProficiencies: readonly string[];
  skillProficiencies: readonly string[];
  /* Eccezioni singole alla sincronizzazione caratteristica → abilità:
     un'abilità qui elencata resta non competente anche se il pallino della
     sua caratteristica (nei tiri salvezza) è attivo. */
  skillProficiencyExceptions?: readonly string[];
  skillOverrides?: Record<string, number>;
  saveOverrides?: Partial<Record<AbilityKey, number>>;
  /* Bonus extra per tiro salvezza (es. anello Sigillo +2): separato e
     trasparente, NON applicato finché Andrea non lo scrive/attiva.
     Vale SOLO per i tiri salvezza, come l'oggetto che lo concede. */
  saveExtraBonus?: Partial<Record<AbilityKey, number>>;
  /* Extra di caratteristica condiviso: vale per il tiro salvezza E per
     tutte le abilità di quella caratteristica, in entrambe le direzioni
     (scritto dalla matita Tiri salvezza o dalla matita Competenze è lo
     stesso valore). Default vuoto: nessun +1 aggiunto di nascosto. */
  abilityExtraBonus?: Partial<Record<AbilityKey, number>>;
  /* Vantaggio/svantaggio fisso per abilità (badge V/S accanto al nome). */
  skillRollModes?: Record<string, "vantaggio" | "svantaggio">;
};

export function auraBonusFor(character: BonusSource): number {
  return character.level >= 6 ? Math.max(1, abilityMod(character.abilities.cha)) : 0;
}

export function computedSaveBonus(character: BonusSource, key: AbilityKey): number {
  return saveBreakdownFor(character, key).total;
}

/** Extra di caratteristica condiviso tra tiro salvezza e abilità. */
export function abilityExtraFor(character: BonusSource, key: AbilityKey): number {
  return character.abilityExtraBonus?.[key] ?? 0;
}

/** Scomposizione trasparente del tiro salvezza: caratteristica + competenza
 *  (solo se il pallino è attivo) + Aura di protezione + bonus extra scritto
 *  a mano (anello). Il bonus extra è 0 finché Andrea non lo attiva. */
export function saveBreakdownFor(
  character: BonusSource,
  key: AbilityKey,
): {
  base: number;
  proficiency: number;
  aura: number;
  extra: number;
  sharedExtra: number;
  total: number;
} {
  const base = abilityMod(character.abilities[key]);
  const proficiency = character.saveProficiencies.includes(key)
    ? character.proficiencyBonus
    : 0;
  const aura = auraBonusFor(character);
  const extra = character.saveExtraBonus?.[key] ?? 0;
  const sharedExtra = abilityExtraFor(character, key);
  return {
    base,
    proficiency,
    aura,
    extra,
    sharedExtra,
    total: base + proficiency + aura + extra + sharedExtra,
  };
}

/** Modo di tiro fisso di un'abilità: "vantaggio", "svantaggio" o null. */
export function skillRollModeFor(
  character: BonusSource,
  skillName: string,
): "vantaggio" | "svantaggio" | null {
  return character.skillRollModes?.[skillName] ?? null;
}

export function saveBonusFor(character: BonusSource, key: AbilityKey): number {
  return character.saveOverrides?.[key] ?? computedSaveBonus(character, key);
}

/** Competenza effettiva in un'abilità (sincronizzazione voluta da Andrea):
 *  pallino nero su una caratteristica nei tiri salvezza ⇒ tutte le abilità
 *  di quella caratteristica sono competenti (es. Carisma ⇒ Inganno,
 *  Intimidire, Intrattenere, Persuasione), e viceversa spegnendolo.
 *  Restano competenti anche le abilità segnate singolarmente, e una singola
 *  abilità si può spegnere come eccezione senza rompere la sincronizzazione. */
export function skillProficientFor(
  character: BonusSource,
  skill: { name: string; ability: AbilityKey },
): boolean {
  if (character.skillProficiencyExceptions?.includes(skill.name)) return false;
  return (
    character.skillProficiencies.includes(skill.name) ||
    character.saveProficiencies.includes(skill.ability)
  );
}

/** true se la competenza dell'abilità viene dal pallino della caratteristica. */
export function skillProficiencyFromAbility(
  character: BonusSource,
  skill: { name: string; ability: AbilityKey },
): boolean {
  return (
    character.saveProficiencies.includes(skill.ability) &&
    !character.skillProficiencyExceptions?.includes(skill.name)
  );
}

/** Tocca il pallino di una caratteristica (nei tiri salvezza): accenderlo
 *  rende competenti il tiro salvezza e tutte le abilità collegate (salvo le
 *  eccezioni singole già segnate); spegnerlo spegne anche le abilità di
 *  quella caratteristica segnate singolarmente, così i due lati restano
 *  coerenti. Le eccezioni restano memorizzate e tornano se riaccendi. */
export function toggleSaveProficiency(
  character: BonusSource,
  key: AbilityKey,
): { saveProficiencies: AbilityKey[]; skillProficiencies: string[] } {
  const abilitySkillNames = new Set(
    SKILLS.filter((s) => s.ability === key).map((s) => s.name),
  );
  const skillProficiencies = character.skillProficiencies.filter(
    (n) => !abilitySkillNames.has(n),
  );
  const saveProficiencies = character.saveProficiencies.includes(key)
    ? (character.saveProficiencies.filter((k) => k !== key) as AbilityKey[])
    : ([...character.saveProficiencies, key] as AbilityKey[]);
  return { saveProficiencies, skillProficiencies };
}

/** Tocca il pallino di una singola abilità, sincronizzazione in entrambe
 *  le direzioni:
 *  - accendere un'abilità con la caratteristica spenta accende anche il
 *    pallino della caratteristica (tiro salvezza + abilità sorelle);
 *  - spegnere una singola abilità la segna come eccezione e lascia acceso
 *    il pallino della caratteristica (eccezione spegnibile a mano);
 *  - riaccenderla toglie l'eccezione. */
export function toggleSkillProficiency(
  character: BonusSource,
  skill: { name: string; ability: AbilityKey },
): {
  saveProficiencies: AbilityKey[];
  skillProficiencies: string[];
  skillProficiencyExceptions: string[];
} {
  const exceptions = (character.skillProficiencyExceptions ?? []).filter(
    (n) => n !== skill.name,
  );
  const saveOn = character.saveProficiencies.includes(skill.ability);
  if (skillProficientFor(character, skill)) {
    if (saveOn) exceptions.push(skill.name);
    return {
      saveProficiencies: [...character.saveProficiencies] as AbilityKey[],
      skillProficiencies: character.skillProficiencies.filter((n) => n !== skill.name),
      skillProficiencyExceptions: exceptions,
    };
  }
  if (saveOn) {
    return {
      saveProficiencies: [...character.saveProficiencies] as AbilityKey[],
      skillProficiencies: character.skillProficiencies.filter((n) => n !== skill.name),
      skillProficiencyExceptions: exceptions,
    };
  }
  // Direzione inversa: l'abilità accende la caratteristica e le sorelle.
  const abilitySkillNames = new Set(
    SKILLS.filter((s) => s.ability === skill.ability).map((s) => s.name),
  );
  return {
    saveProficiencies: [...character.saveProficiencies, skill.ability] as AbilityKey[],
    skillProficiencies: character.skillProficiencies.filter(
      (n) => !abilitySkillNames.has(n),
    ),
    skillProficiencyExceptions: exceptions,
  };
}

export function computedSkillBonus(
  character: BonusSource,
  skill: { name: string; ability: AbilityKey },
): number {
  return (
    abilityMod(character.abilities[skill.ability]) +
    (skillProficientFor(character, skill) ? character.proficiencyBonus : 0) +
    abilityExtraFor(character, skill.ability)
  );
}

export function skillBonusFor(
  character: BonusSource,
  skill: { name: string; ability: AbilityKey },
): number {
  return character.skillOverrides?.[skill.name] ?? computedSkillBonus(character, skill);
}

/** Senso passivo: 10 + bonus dell'abilità (con eventuale correzione a mano). */
/** Bonus per colpire con un'arma, scomposto in modo trasparente.
 *  Se nel dettaglio dell'arma è scritta la competenza (es. «+6 (Forza +
 *  competenza)»), il bonus si calcola dai valori correnti: modificatore di
 *  caratteristica + bonus di competenza + eventuale bonus magico scritto
 *  («+1 magico»). Così la competenza +3 non può mancare dal totale anche
 *  se il testo salvato è vecchio (backup ripristinato con +6/+7): Forza
 *  +6 + competenza +3 = +9, Spezzamontagne +1 magico = +10. I danni non
 *  includono la competenza. Senza la parola «competenza» nel dettaglio
 *  vale il numero scritto a mano da Andrea. */
export function weaponAttackFor(
  character: BonusSource,
  weapon: { name: string; detail: string },
): { bonus: number; breakdown: string } | null {
  const match = /([+-]\d+)/.exec(weapon.detail);
  if (!match?.[1]) return null;
  const written = Number.parseInt(match[1], 10);
  if (!/competenza/i.test(weapon.detail)) return { bonus: written, breakdown: "" };
  const ability = ABILITIES.find((a) =>
    new RegExp(a.name, "i").test(weapon.detail),
  ) ?? ABILITIES[0];
  const mod = abilityMod(character.abilities[ability.key]);
  const magicMatch = /\+\s*(\d+)\s*magico/i.exec(weapon.detail);
  const magic = magicMatch?.[1] ? Number.parseInt(magicMatch[1], 10) : 0;
  const bonus = mod + character.proficiencyBonus + magic;
  const breakdown =
    `${ability.name} ${signed(mod)} + competenza ${signed(character.proficiencyBonus)}` +
    (magic ? ` + ${magic} magico` : "");
  return { bonus, breakdown };
}

export function passiveFor(
  character: BonusSource,
  skillName: string,
  key: AbilityKey,
): number {
  return 10 + skillBonusFor(character, { name: skillName, ability: key });
}

/** Danno di un'arma con bonus, scomposto: dado + modificatore di
 *  caratteristica (Forza +6 per Irath) + eventuale bonus magico.
 *  La competenza NON va ai danni. Astro: 1d8+6 più 1d6 freddo separato.
 *  Bastione: 1d10+6; il 1d4 del talento Maestro delle Armi su Asta è un
 *  attacco separato in azione bonus, non sommato al danno principale.
 *  Spezzamontagne: 2d6+7 (+6 Forza, +1 magico). Soffio: nessun bonus. */
export function weaponDamageFor(
  character: BonusSource,
  weapon: { name: string; detail: string; extra: string },
): { display: string; formulaText: string; breakdown: string } {
  const raw = weapon.extra.replace(/^danno\s*/i, "").split("·")[0]?.trim() || "—";
  if (/soffio/i.test(weapon.name)) {
    return { display: raw, formulaText: raw, breakdown: "nessun bonus ai danni" };
  }
  const dice = [...raw.matchAll(/(\d*)\s*d\s*(100|20|12|10|8|6|4)\b/gi)].map(
    (m) => `${m[1] || "1"}d${m[2]}`,
  );
  if (!dice.length) return { display: raw, formulaText: raw, breakdown: "" };
  const ability = ABILITIES.find((a) => new RegExp(a.name, "i").test(weapon.detail)) ?? ABILITIES[0];
  const mod = abilityMod(character.abilities[ability.key]);
  const magicMatch = /\+\s*(\d+)\s*magico/i.exec(weapon.detail);
  const magic = magicMatch?.[1] ? Number.parseInt(magicMatch[1], 10) : 0;
  const totalMod = mod + magic;
  const isBastione = /bastione/i.test(weapon.name);
  if (isBastione) {
    // Andrea lancia i due dadi insieme: tagliente + contundente (talento),
    // ognuno con Forza, subtotali separati nell'alert.
    return {
      display: `1d10${signed(mod)} tagliente · 1d4${signed(mod)} contundente`,
      formulaText: `1d10 + 1d4 + ${mod * 2}`,
      breakdown: `tagliente {d10} ${signed(mod)} = {sub10} · contundente {d4} ${signed(mod)} = {sub4} · competenza non ai danni`,
    };
  }
  const mainDice = dice;
  const cold = /freddo/i.test(raw) && mainDice.length > 1;
  const display = cold
    ? `${mainDice[0]}${signed(totalMod)} + ${mainDice.slice(1).join(" + ")} freddo`
    : `${mainDice.join(" + ")}${totalMod !== 0 ? signed(totalMod) : ""}`;
  const formulaText = `${mainDice.join(" + ")}${totalMod !== 0 ? ` ${totalMod > 0 ? "+" : "-"} ${Math.abs(totalMod)}` : ""}`;
  const breakdown =
    `${ability.name} ${signed(mod)}` +
    (magic ? ` + ${magic} magico` : "") +
    (cold ? " · dado freddo separato" : "") +
    " · competenza non ai danni";
  return { display, formulaText, breakdown };
}

/** Proprietà + padronanza SRD 5.2.1 (italiano) per le armi di Irath.
 *  Padronanza utilizzabile solo se scelta con Padronanza d'armi (paladino:
 *  due tipi di armi): qui è etichetta modificabile, non attiva su tutte. */
export function weaponSpecialtyDefault(name: string): string {
  if (/bastione|alabarda/i.test(name))
    return "Alabarda · Pesante, Due mani, Portata 3 m · Padronanza: Doppio fendente";
  if (/astro|spada lunga/i.test(name))
    return "Spada lunga · Versatile (1d8/1d10) · Padronanza: Fiaccare";
  if (/spezzamontagne|maglio/i.test(name))
    return "Maglio · Pesante, Due mani · Padronanza: Rovesciamento";
  if (/artigli/i.test(name)) return "Attacco senz'armi · nessuna padronanza";
  if (/soffio/i.test(name)) return "Arma a soffio · nessuna padronanza";
  return "";
}

/** Spiegazioni brevi (parole nostre, regole SRD 5.2.1 pp. 102-103)
 *  delle proprietà e padronanze di ogni arma di Irath. */
export function weaponSpecialtyHelp(name: string): { term: string; text: string }[] {
  if (/bastione|alabarda/i.test(name)) return [
    { term: "Pesante", text: "Svantaggio ai tiri per colpire se la Forza è inferiore a 13 (Irath ha 22: nessun problema)." },
    { term: "Due mani", text: "Serve impugnarla con entrambe le mani per attaccare." },
    { term: "Portata", text: "+1,5 m alla portata: colpisci e fai attacchi di opportunità fino a 3 m." },
    { term: "Padronanza: Doppio fendente", text: "Se colpisci una creatura, puoi fare un altro attacco con la stessa arma contro un'altra creatura entro 1,5 m dalla prima e a portata; se va a segno, niente modificatore di caratteristica ai danni (salvo se negativo). Una volta per turno. Usabile solo se hai scelto l'alabarda con Padronanza d'armi." },
  ];
  if (/astro|spada lunga/i.test(name)) return [
    { term: "Versatile (1d8/1d10)", text: "A una mano fa 1d8, a due mani 1d10 (più Forza +6 in entrambi i casi)." },
    { term: "Padronanza: Fiaccare", text: "Se colpisci una creatura, avrà svantaggio al prossimo tiro per colpire prima dell'inizio del tuo prossimo turno. Usabile solo se hai scelto la spada lunga con Padronanza d'armi." },
  ];
  if (/spezzamontagne|maglio/i.test(name)) return [
    { term: "Pesante", text: "Svantaggio ai tiri per colpire se la Forza è inferiore a 13 (Irath ha 22: nessun problema)." },
    { term: "Due mani", text: "Serve impugnarlo con entrambe le mani per attaccare." },
    { term: "Padronanza: Rovesciamento", text: "Se colpisci una creatura, puoi costringerla a un tiro salvezza su Costituzione CD 17 (8 + Forza +6 + competenza +3): se fallisce, cade prona. Usabile solo se hai scelto il maglio con Padronanza d'armi." },
  ];
  if (/artigli/i.test(name)) return [
    { term: "Attacco senz'armi", text: "Colpisci con gli artigli retrattili: 1d4 + Forza +6 taglienti. Nessuna proprietà di padronanza." },
  ];
  if (/soffio/i.test(name)) return [
    { term: "Arma a soffio", text: "Linea di acido 9 m × 1,5 m: tiro salvezza su Destrezza CD 13, 2d10 danni da acido se fallisce. Nessuna proprietà di padronanza." },
  ];
  return [];
}
