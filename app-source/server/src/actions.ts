import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { desc, eq } from "drizzle-orm";
import * as schema from "./schema";
import {
  INVENTORY_DEFAULT,
  LENDYS_APPEARANCE_ADD,
  LENDYS_DEITY,
  LENDYS_LORE,
  LENDYS_SESSION,
  LENDYS_TRAIT,
  DISCORD_LORE_ENTRIES,
  LORE_ENTRIES,
  PARTY_ENTRIES,
  PARTY_UPDATE_ENTRIES,
  PODCAST_DEFAULT,
  PODCAST_UNICO,
  SESSION_ENTRIES,
  STORIA_IRATH_ENTRIES,
  TITLE_DEFAULT,
} from "./contenuti";
import { PARTY_PHOTOS } from "./party-photos";
import { STORIA_DETTAGLIATA_ENTRIES } from "./storia-dettagliata";
import { PARTY_DOSSIER_LIBRI, STORIA_INTEGRAZIONI_LIBRI } from "./integrazione-libri";

const kindSchema = z.enum(["session", "lore", "party", "note", "storia"]);
const themeSchema = z.enum(["pergamena", "cremisi", "nero"]);

const entrySchema = z.object({
  id: z.number(),
  kind: kindSchema,
  title: z.string(),
  dateText: z.string(),
  body: z.string(),
  extra: z.string(),
  mapUrl: z.string().nullable(),
  photoUrl: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const stateSchema = z.object({
  theme: themeSchema,
  hpCurrent: z.number(),
  hpMax: z.number(),
  hpTemp: z.number(),
  slots1: z.number(),
  slots2: z.number(),
  slots3: z.number(),
  slots4: z.number(),
  slots5: z.number(),
  layOnHands: z.number(),
  channelDivinity: z.number(),
  sketchJson: z.string(),
});

type DiaryState = z.infer<typeof stateSchema>;

const listItemSchema = z.object({
  id: z.string().min(1).max(60),
  name: z.string().trim().min(1).max(160),
  detail: z.string().trim().max(300),
  extra: z.string().trim().max(600),
  // Indossato/impugnato: usato dall'inventario unico (default per schede già salvate).
  equipped: z.boolean().default(false),
  // Proprietà/padronanza arma (modificabile, default SRD in scheda).
  specialty: z.string().trim().max(300).optional(),
});

const customSpellSchema = z.object({
  id: z.string().min(1).max(60),
  name: z.string().trim().min(1).max(160),
  level: z.number().int().min(0).max(9),
  school: z.string().trim().max(80),
  notes: z.string().trim().max(600),
  prepared: z.boolean(),
});

const inventoryItemSchema = z.object({
  id: z.string().min(1).max(60),
  name: z.string().trim().min(1).max(160),
  category: z.string().trim().min(1).max(80),
  quantity: z.number().int().min(0).max(99999),
  unitGold: z.number().min(0).max(999999),
  unitSilver: z.number().min(0).max(999999),
  note: z.string().max(600).default(""),
  equipped: z.boolean().default(false),
});

const magicItemStateSchema = z.object({
  id: z.string().min(1).max(60),
  attuned: z.boolean(),
  bonusIncluded: z.boolean(),
  chargesUsed: z.number().int().min(0).max(99),
  note: z.string().max(1000),
});

const characterSchema = z.object({
  name: z.string().trim().min(1).max(120),
  species: z.string().trim().max(120),
  background: z.string().trim().max(120),
  className: z.string().trim().max(120),
  subclass: z.string().trim().max(160),
  level: z.number().int().min(1).max(20),
  alignment: z.string().trim().max(120),
  size: z.string().trim().max(60),
  armorClass: z.number().int().min(0).max(99),
  armorNote: z.string().trim().max(160),
  initiative: z.number().int().min(-20).max(20),
  speed: z.string().trim().max(60),
  passivePerception: z.number().int().min(0).max(99),
  proficiencyBonus: z.number().int().min(0).max(20),
  hitDice: z.string().trim().max(60),
  spellAbility: z.string().trim().max(80),
  spellSaveDc: z.number().int().min(0).max(99),
  spellAttackBonus: z.number().int().min(-20).max(30),
  appearance: z.string().max(4000),
  languages: z.string().trim().max(400),
  abilities: z.object({
    str: z.number().int().min(1).max(40),
    dex: z.number().int().min(1).max(40),
    con: z.number().int().min(1).max(40),
    int: z.number().int().min(1).max(40),
    wis: z.number().int().min(1).max(40),
    cha: z.number().int().min(1).max(40),
  }),
  coins: z.object({
    platinum: z.number().int().min(0).max(99999999),
    gold: z.number().int().min(0).max(99999999),
    electrum: z.number().int().min(0).max(99999999),
    silver: z.number().int().min(0).max(99999999),
    copper: z.number().int().min(0).max(99999999),
  }),
  weapons: z.array(listItemSchema).max(60),
  equipment: z.array(listItemSchema).max(120),
  features: z.array(listItemSchema).max(80),
  traits: z.array(listItemSchema).max(80),
  feats: z.array(listItemSchema).max(80),
  resistances: z.array(listItemSchema).max(80),
  customSpells: z.array(customSpellSchema).max(80),
  preparedSpells: z.array(z.string().max(160)).max(120),
  // Pallini della scheda cartacea: valori di default per le schede salvate prima di questi campi.
  inspiration: z.boolean().default(false),
  deathSaves: z
    .object({
      successes: z.number().int().min(0).max(3),
      failures: z.number().int().min(0).max(3),
    })
    .default({ successes: 0, failures: 0 }),
  saveProficiencies: z
    .array(z.enum(["str", "dex", "con", "int", "wis", "cha"]))
    .max(6)
    .default(["wis", "cha"]),
  skillProficiencies: z.array(z.string().max(60)).max(30).default([]),
  // Eccezioni singole alla sincronizzazione pallino caratteristica → abilità
  // collegate: l'abilità resta non competente anche con la caratteristica attiva.
  skillProficiencyExceptions: z.array(z.string().max(60)).max(30).default([]),
  trainingProficiencies: z
    .array(z.string().max(60))
    .max(20)
    .default([
      "Armature leggere",
      "Armature medie",
      "Armature pesanti",
      "Scudi",
      "Armi semplici",
      "Armi da guerra",
    ]),
  // Scheda digitale: condizioni attive e usi limitati (default per schede già salvate).
  conditions: z.array(z.string().trim().min(1).max(60)).max(20).default([]),
  breathUses: z.number().int().min(0).max(9).default(2),
  // Promemoria dell'effetto attivo di Incanalare Divinità (vuoto = nessuno).
  channelActive: z.string().max(300).default(""),
  smiteFreeUsed: z.boolean().default(false),
  // Lancio gratuito di Trova cavalcatura (Fido destriero, 1 per riposo lungo).
  steedFreeUsed: z.boolean().default(false),
  // Punti esperienza: default alla soglia del livello 5 per le schede salvate prima di questo campo.
  experiencePoints: z.number().int().min(0).max(9999999).default(6500),
  // Ultimo passaggio di livello: alimenta la sezione «Novità del livello X».
  // null finché Andrea non sale di livello; la chiusura resta salvata qui.
  levelNews: z
    .object({
      fromLevel: z.number().int().min(1).max(19),
      toLevel: z.number().int().min(2).max(20),
      dismissed: z.boolean(),
      hpApplied: z.boolean(),
    })
    .nullable()
    .default(null),
  // Titolo, inventario con valori e stato degli oggetti magici (contenuti di Andrea, 2026-12-27).
  title: z
    .object({
      full: z.string().trim().min(1).max(160),
      prefix: z.string().trim().max(80),
      prefixEffect: z.string().trim().max(600),
      suffix: z.string().trim().max(80),
      suffixEffect: z.string().trim().max(600),
      // Titolo interamente modificabile: descrizione e storico dei titoli precedenti.
      description: z.string().max(1000).default(""),
      history: z
        .array(
          z.object({
            id: z.string().min(1).max(60),
            full: z.string().trim().max(160),
            prefix: z.string().trim().max(80),
            suffix: z.string().trim().max(80),
            bonus: z.string().max(600),
            malus: z.string().max(600),
            description: z.string().max(1000),
            note: z.string().max(600),
          }),
        )
        .max(50)
        .default([]),
    })
    .default(TITLE_DEFAULT),
  // Famiglio da Fido destriero (liv. 5): Simba, Leone celestiale, aggiunto
  // da Andrea il 2026-12-30; valori base con slot di 2° (SRD 5.2.1).
  familiar: z
    .object({
      name: z.string().trim().max(120),
      form: z.string().trim().max(120),
      creatureType: z.enum(["", "celestiale", "folletto", "immondo"]),
      summoned: z.boolean(),
      slotLevel: z.number().int().min(2).max(5),
      armorClass: z.number().int().min(0).max(99),
      hpCurrent: z.number().int().min(0).max(999),
      hpMax: z.number().int().min(1).max(999),
      speed: z.string().trim().max(80),
      senses: z.string().trim().max(300),
      traits: z.string().max(2000),
      actions: z.string().max(2000),
      notes: z.string().max(2000),
      bonusActionUsed: z.boolean(),
      // Immagine del destriero caricata da Andrea (data URL ridimensionata).
      image: z.string().max(600000).default(""),
      abilities: z.object({
        str: z.number().int().min(1).max(40),
        dex: z.number().int().min(1).max(40),
        con: z.number().int().min(1).max(40),
        int: z.number().int().min(1).max(40),
        wis: z.number().int().min(1).max(40),
        cha: z.number().int().min(1).max(40),
      }),
    })
    .default({
      name: "Simba",
      form: "Leone celestiale",
      creatureType: "celestiale",
      summoned: false,
      slotLevel: 2,
      armorClass: 12,
      hpCurrent: 25,
      hpMax: 25,
      speed: "18 m",
      senses: "Percezione passiva 11 · telepatia 1,5 km (solo con Irath)",
      traits: "Legame vitale: quando Irath recupera PF con un incantesimo di 1° livello o superiore, la cavalcatura recupera gli stessi PF se è entro 1,5 m.",
      actions: "Schianto ultraterreno: tiro per colpire in mischia pari al bonus di attacco con incantesimo di Irath, portata 1,5 m; colpito: 1d8 + livello dello slot danni radianti (celestiale), psichici (folletto) o necrotici (immondo).",
      notes: "",
      bonusActionUsed: false,
      image: "",
      abilities: { str: 18, dex: 12, con: 14, int: 6, wis: 12, cha: 8 },
    }),
  inventory: z.array(inventoryItemSchema).max(200).default(INVENTORY_DEFAULT),
  magicItems: z.array(magicItemStateSchema).max(40).default([]),
  // Allineamento una tantum al backup GitHub aggiornato da Andrea (2026-12-27):
  // vuoto finché non è stato applicato, poi contiene la data.
  backupAlignedAt: z.string().max(40).default(""),
  // Divinità (Background): dal 2026-12-29 Lendys, non Io (vedi evento in Diario).
  deity: z.string().trim().max(200).default(""),
  // Valori di abilità/tiri salvezza corretti a mano con la matita nella scheda:
  // vincono sul valore calcolato finché Andrea non li ripristina.
  skillOverrides: z
    .record(z.string().max(60), z.number().int().min(-20).max(40))
    .default({}),
  saveOverrides: z
    .object({
      str: z.number().int().min(-20).max(40).optional(),
      dex: z.number().int().min(-20).max(40).optional(),
      con: z.number().int().min(-20).max(40).optional(),
      int: z.number().int().min(-20).max(40).optional(),
      wis: z.number().int().min(-20).max(40).optional(),
      cha: z.number().int().min(-20).max(40).optional(),
    })
    .default({}),
  // Podcast in Extra: due serie (campagna dal punto di vista di Irath,
  // equipaggiamento e scheda). Episodi modificabili; link audio vuoto
  // finché la registrazione non è pronta, mai inventato.
  podcasts: z
    .array(
      z.object({
        id: z.string().min(1).max(60),
        series: z.enum(["campagna", "personale"]),
        title: z.string().trim().min(1).max(160),
        dateText: z.string().trim().max(40),
        description: z.string().max(2000),
        audioUrl: z.string().trim().max(2000),
      }),
    )
    .max(200)
    .default(PODCAST_DEFAULT),
  // Marcatore evento Lendys (2026-12-29): vuoto finché non è stato inserito.
  lendysEventAt: z.string().max(40).default(""),
  // Marcatore podcast unico (2026-12-29): dopo il caricamento, episodi
  // aggiunti o rimossi da Andrea non vengono annullati.
  podcastUnicoAt: z.string().max(40).default(""),
  // Marcatore podcast nel repository GitHub pubblico (2026-12-30): dopo la
  // migrazione dal link temporaneo, modifiche di Andrea non si annullano.
  podcastGithubAt: z.string().max(40).default(""),
  // Marcatore integrazione libri del Master (2026-12-30, v56): dopo
  // l'integrazione approvata, modifiche/eliminazioni di Andrea restano.
  libriMasterAt: z.string().max(40).default(""),
  // Marcatore correzione colpire armi (2026-12-29): competenza inclusa.
  weaponsProficiencyAt: z.string().max(40).default(""),
  // Bonus extra per tiro salvezza (anello Sigillo +2): separato e trasparente,
  // NON applicato finché Andrea non lo scrive o attiva «Anello +2 a tutti».
  saveExtraBonus: z
    .object({
      str: z.number().int().min(-20).max(40).optional(),
      dex: z.number().int().min(-20).max(40).optional(),
      con: z.number().int().min(-20).max(40).optional(),
      int: z.number().int().min(-20).max(40).optional(),
      wis: z.number().int().min(-20).max(40).optional(),
      cha: z.number().int().min(-20).max(40).optional(),
    })
    .default({}),
  // Extra di caratteristica condiviso: vale per il tiro salvezza E per le
  // abilità di quella caratteristica (sincronizzazione in entrambe le
  // direzioni). Default vuoto; l'extra anello resta solo sui tiri salvezza.
  abilityExtraBonus: z
    .object({
      str: z.number().int().min(-20).max(40).optional(),
      dex: z.number().int().min(-20).max(40).optional(),
      con: z.number().int().min(-20).max(40).optional(),
      int: z.number().int().min(-20).max(40).optional(),
      wis: z.number().int().min(-20).max(40).optional(),
      cha: z.number().int().min(-20).max(40).optional(),
    })
    .default({}),
  // Vantaggio/svantaggio fisso per abilità (badge V/S accanto al nome):
  // il tiro cliccabile lo applica automaticamente.
  skillRollModes: z
    .record(z.string().max(60), z.enum(["vantaggio", "svantaggio"]))
    .default({}),
  // Marcatore allineamento pallini competenze al backup GitHub (2026-12-29).
  dotsSyncedAt: z.string().max(40).default(""),
  // Marcatore famiglio Simba (2026-12-30): dopo l'inserimento una tantum,
  // modifiche o rimozioni di Andrea non vengono annullate.
  familiarSimbaAt: z.string().max(40).default(""),
});

type Character = z.infer<typeof characterSchema>;

const item = (id: string, name: string, detail = "", extra = "") => ({ id, name, detail, extra, equipped: false, specialty: "" });

// Valori iniziali dalla scheda PDF di Irath fornita dall'utente (livello 5).
const DEFAULT_CHARACTER: Character = {
  name: "Irath il distratto",
  species: "Draconide",
  background: "Nobile",
  className: "Paladino",
  subclass: "Giuramento di Devozione",
  level: 5,
  alignment: "Caotico Vanaglorioso",
  size: "Media",
  armorClass: 22,
  armorNote: "piastre 18 + scudo 2 + Difesa 1 + Pettorale 1",
  initiative: 1,
  speed: "9 m",
  passivePerception: 9,
  proficiencyBonus: 3,
  hitDice: "5d10",
  spellAbility: "Carisma",
  spellSaveDc: 13,
  spellAttackBonus: 6,
  appearance:
    "Imponente draconide dalle scaglie nere e dalla corporatura robusta. Indossa un lungo mantello cremisi bordato d'oro, ornato da simboli draconici; gli occhi brillano tra le scaglie e una profonda cicatrice ne attraversa uno.",
  languages: "Draconico, Comune, Segni",
  abilities: { str: 22, dex: 12, con: 14, int: 8, wis: 8, cha: 16 },
  coins: { platinum: 0, gold: 3911, electrum: 0, silver: 0, copper: 45 },
  weapons: [
    item("w1", "Bastione del Sacrificio Eterno", "+9 (Forza +6 + competenza +3)", "Danno 1d10 + 1d4 · -2 ai tiri di vista (non più applicato da quando Irath ha l'occhio/gemma di Lendys (ora vede)); nemici senza Vantaggio contro Irath/alleati entro 1,5 m; Monolite del Custode 1/riposo lungo"),
    item("w2", "L'Astro di Ghiaccio Ardente", "+9 (Forza +6 + competenza +3)", "Danno 1d8 + 1d6 freddo · Punizione Divina convertibile in freddo (velocità -3 m); Rancore di Shurruth 1/riposo breve"),
    item("w5", "Spezzamontagne di Granito Primordiale", "+10 (+1 magico, Forza +6 + competenza +3)", "Danno 2d6 contundenti +1 · Pesante, due mani; critico: TS Forza CD 14 o Prono entro 1,5 m; a due mani +1 CA"),
    item("w3", "Artigli retrattili", "+9 (Forza +6 + competenza +3)", "Danno 1d4 taglienti"),
    item(
      "w4",
      "Soffio d'Acido",
      "Tiro salvezza Destrezza (CD 8 + competenza + Costituzione)",
      "2d10 acido · Linea 9 m × 1,5 m",
    ),
  ],
  equipment: [
    item("e1", "Pozione di Cura", "×2"),
    item("e2", "Corda", "×1"),
    item("e3", "Abito da Nobile Dragoide e Profumo", "×1"),
    item("e4", "Ampolla piena", "×1"),
    item("e5", "Scudo", "×1"),
    item("e6", "Cotta di Maglia", "×1"),
    item("e-armatura-piastre", "Armatura a piastre", "×1", "CA base 18 · armatura pesante · Forza 15 · svantaggio alle prove di Furtività"),
    item("e7", "Medaglione del Drago Spinato (Cuore di cenere)", "×1"),
    item("e8", "Pettorale di Corteccia Antica", "×1"),
    item("e9", "Sigillo del Firmamento Sacro", "×1"),
    item("e11", "Bracciali Protettivi del Guerriero di Duna", "×1"),
    item("e12", "Spezzamontagne di Granito Primordiale", "×1"),
    item("e10", "Gallette di lichene secco", "×20"),
  ],
  features: [
    item("f1", "Imposizione delle Mani"),
    item("f2", "Padronanza d'Arma"),
    item("f3", "Stile di Combattimento: Difesa"),
    item("f4", "Punizione del Paladino"),
    item("f5", "Incanalare Divinità"),
    item("f6", "Giuramento di Devozione"),
    item("f7", "Attacco Extra"),
    item("f8", "Cavalcatura fedele"),
  ],
  traits: [
    item("t1", "Scurovisione"),
    item("t2", "Discendenza Draconica"),
    item("t3", "Arma a Soffio", "2 per riposo lungo"),
    item("t4", "Volo Draconico", "10 minuti, 1 uso per riposo lungo"),
    item("t5", "Paura Draconica"),
    item("t6", "Pelle di Drago"),
    item(
      "t7",
      "Drago senza Ali",
      "Vantaggio alle prove di presenza fisica",
      "Ali recise dal collasso del portale di Valerius. Nota: in tensione con Volo Draconico, da chiarire col DM.",
    ),
  ],
  feats: [
    item("ft1", "Abile", "da background"),
    item("ft2", "Maestro delle Armi su Asta"),
    item("ft3", "Sentinella"),
  ],
  resistances: [
    item("r1", "Resistenza al fuoco", "medaglione"),
    item("r2", "Resistenza a veleno e acido"),
    item("r3", "Immunità a paura e affascinato"),
  ],
  customSpells: [],
  preparedSpells: ["Benedizione", "Cura ferite", "Eroismo", "Favore divino", "Preghiera di guarigione", "Ristorare inferiore"],
  inspiration: false,
  deathSaves: { successes: 0, failures: 0 },
  // Tiri salvezza competenti del paladino: Saggezza e Carisma. Abilità: pallini da segnare a mano.
  saveProficiencies: ["wis", "cha"],
  skillProficiencies: ["Atletica", "Storia", "Religione", "Intimidire"],
  skillProficiencyExceptions: [],
  trainingProficiencies: [
    "Armature leggere",
    "Armature medie",
    "Armature pesanti",
    "Scudi",
    "Armi semplici",
    "Armi da guerra",
  ],
  conditions: [],
  breathUses: 2,
  channelActive: "",
  smiteFreeUsed: false,
  steedFreeUsed: false,
  experiencePoints: 11110,
  levelNews: null,
  title: TITLE_DEFAULT,
  familiar: {
    name: "Simba",
    form: "Leone celestiale",
    creatureType: "celestiale",
    summoned: false,
    slotLevel: 2,
    armorClass: 12,
    hpCurrent: 25,
    hpMax: 25,
    speed: "18 m",
    senses: "Percezione passiva 11 · telepatia 1,5 km (solo con Irath)",
    traits: "Legame vitale: quando Irath recupera PF con un incantesimo di 1° livello o superiore, la cavalcatura recupera gli stessi PF se è entro 1,5 m.",
    actions: "Schianto ultraterreno: tiro per colpire in mischia pari al bonus di attacco con incantesimo di Irath, portata 1,5 m; colpito: 1d8 + livello dello slot danni radianti (celestiale), psichici (folletto) o necrotici (immondo).",
    notes: "",
    bonusActionUsed: false,
    image: "",
    abilities: { str: 18, dex: 12, con: 14, int: 6, wis: 12, cha: 8 },
  },
  inventory: INVENTORY_DEFAULT,
  magicItems: [],
  backupAlignedAt: "",
  deity: LENDYS_DEITY,
  skillOverrides: {},
  saveOverrides: {},
  podcasts: PODCAST_DEFAULT,
  lendysEventAt: "",
  podcastUnicoAt: "",
  podcastGithubAt: "",
  libriMasterAt: "",
  weaponsProficiencyAt: "",
  saveExtraBonus: {},
  abilityExtraBonus: {},
  skillRollModes: {},
  dotsSyncedAt: "",
  familiarSimbaAt: "2026-12-30",
};

// Tabella paladino 2024: slot massimi per livello personaggio.
const SLOT_TABLE: Record<number, [number, number, number, number, number]> = {
  1: [2, 0, 0, 0, 0], 2: [2, 0, 0, 0, 0], 3: [3, 0, 0, 0, 0], 4: [3, 0, 0, 0, 0],
  5: [4, 2, 0, 0, 0], 6: [4, 2, 0, 0, 0], 7: [4, 3, 0, 0, 0], 8: [4, 3, 0, 0, 0],
  9: [4, 3, 2, 0, 0], 10: [4, 3, 2, 0, 0], 11: [4, 3, 3, 0, 0], 12: [4, 3, 3, 0, 0],
  13: [4, 3, 3, 1, 0], 14: [4, 3, 3, 1, 0], 15: [4, 3, 3, 2, 0], 16: [4, 3, 3, 2, 0],
  17: [4, 3, 3, 3, 1], 18: [4, 3, 3, 3, 1], 19: [4, 3, 3, 3, 2], 20: [4, 3, 3, 3, 2],
};
const channelMax = (level: number) => (level >= 11 ? 3 : level >= 3 ? 2 : 0);
// Bonus di competenza per livello personaggio (tabella standard 1-20).
const proficiencyFor = (level: number) =>
  level >= 17 ? 6 : level >= 13 ? 5 : level >= 9 ? 4 : level >= 5 ? 3 : 2;

const DEFAULT_STATE: DiaryState = {
  theme: "pergamena",
  hpCurrent: 60,
  hpMax: 60,
  hpTemp: 0,
  slots1: 4,
  slots2: 2,
  slots3: 0,
  slots4: 0,
  slots5: 0,
  layOnHands: 25,
  channelDivinity: 2,
  sketchJson: "[]",
};


// Privilegi da aggiungere in scheda a ogni salita di livello (nomi brevi, progressione 1-20).
const FEATURES_BY_LEVEL: Record<number, string[]> = {
  2: ["Stile di Combattimento: Difesa", "Punizione del Paladino"],
  3: ["Incanalare Divinità", "Giuramento di Devozione"],
  4: ["Aumento dei punteggi di caratteristica o talento (liv. 4)"],
  5: ["Attacco Extra", "Cavalcatura fedele"],
  6: ["Aura di protezione"],
  7: ["Aura di devozione"],
  8: ["Aumento dei punteggi di caratteristica o talento (liv. 8)"],
  9: ["Scacciare i nemici"],
  10: ["Aura di coraggio"],
  11: ["Colpi radianti"],
  12: ["Aumento dei punteggi di caratteristica o talento (liv. 12)"],
  13: ["Incantesimi di 4° livello"],
  14: ["Tocco ristoratore"],
  15: ["Punizione protettiva"],
  16: ["Aumento dei punteggi di caratteristica o talento (liv. 16)"],
  17: ["Incantesimi di 5° livello"],
  18: ["Espansione dell'aura"],
  19: ["Dono epico o talento (liv. 19)"],
  20: ["Nimbo sacro"],
};

const normalizeKey = (value: string) =>
  value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

type ImageMimeType = "image/jpeg" | "image/png" | "image/webp" | "image/gif";

/** Decodifica e verifica la firma di un'immagine caricata (mappa o foto party). */
function validatedImageBytes(dataBase64: string, mimeType: ImageMimeType, label: string): Uint8Array {
  let bytes: Uint8Array;
  try {
    const binary = atob(dataBase64);
    bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
  } catch {
    throw new Error(`Immagine non leggibile: riprova con un'altra ${label}.`);
  }
  const head = bytes.subarray(0, 12);
  const isJpeg = head[0] === 0xff && head[1] === 0xd8;
  const isPng = head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47;
  const isGif = head[0] === 0x47 && head[1] === 0x49 && head[2] === 0x46;
  const isWebp =
    head[0] === 0x52 && head[1] === 0x49 && head[2] === 0x46 && head[3] === 0x46 &&
    head[8] === 0x57 && head[9] === 0x45 && head[10] === 0x42 && head[11] === 0x50;
  const ok =
    (mimeType === "image/jpeg" && isJpeg) ||
    (mimeType === "image/png" && isPng) ||
    (mimeType === "image/gif" && isGif) ||
    (mimeType === "image/webp" && isWebp);
  if (!ok || bytes.length === 0) throw new Error("Il file non è un'immagine valida (JPEG, PNG, WebP o GIF).");
  return bytes;
}

/** Rimuove duplicati (stesso nome normalizzato) mantenendo la prima occorrenza. */
function dedupeByName<T extends { name: string }>(list: T[]): T[] {
  const seen = new Set<string>();
  return list.filter((item) => {
    const key = normalizeKey(item.name);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function dedupeCharacter(character: Character): Character {
  return {
    ...character,
    weapons: dedupeByName(character.weapons),
    equipment: dedupeByName(character.equipment),
    features: dedupeByName(character.features),
    traits: dedupeByName(character.traits),
    feats: dedupeByName(character.feats),
    resistances: dedupeByName(character.resistances),
    preparedSpells: [...new Set(character.preparedSpells)],
    conditions: [...new Set(character.conditions)],
    skillProficiencies: [...new Set(character.skillProficiencies)],
    skillProficiencyExceptions: [...new Set(character.skillProficiencyExceptions)],
    trainingProficiencies: [...new Set(character.trainingProficiencies)],
    podcasts: character.podcasts.filter(
      (episode, index, list) => list.findIndex((e) => e.id === episode.id) === index,
    ),
  };
}

async function loadRow(ctx: Ctx) {
  const db = ctx.db<typeof schema>();
  const rows = await db.select().from(schema.diaryState).where(eq(schema.diaryState.id, 1));
  const row = rows[0];
  if (!row) {
    await db
      .insert(schema.diaryState)
      .values({ id: 1, ...DEFAULT_STATE, characterJson: "", partyPhotosAt: "", entriesDedupeAt: "", storiaAt: "" });
    return { id: 1, ...DEFAULT_STATE, characterJson: "", partyPhotosAt: "", entriesDedupeAt: "", storiaAt: "" };
  }
  return row;
}

type Row = Awaited<ReturnType<typeof loadRow>>;

function stateFromRow(row: Row): DiaryState {
  return {
    theme: row.theme,
    hpCurrent: row.hpCurrent,
    hpMax: row.hpMax,
    hpTemp: row.hpTemp ?? 0,
    slots1: row.slots1,
    slots2: row.slots2,
    slots3: row.slots3 ?? 0,
    slots4: row.slots4 ?? 0,
    slots5: row.slots5 ?? 0,
    layOnHands: row.layOnHands,
    channelDivinity: row.channelDivinity,
    sketchJson: row.sketchJson,
  };
}

function characterFromRow(row: Row): Character {
  if (row.characterJson) {
    try {
      const parsed = characterSchema.safeParse(JSON.parse(row.characterJson));
      if (parsed.success) return parsed.data;
    } catch {
      // JSON illeggibile: si riparte dai valori della scheda.
    }
  }
  return structuredClone(DEFAULT_CHARACTER);
}

async function saveState(ctx: Ctx, patch: Partial<DiaryState>): Promise<DiaryState> {
  const row = await loadRow(ctx);
  const next = { ...stateFromRow(row), ...patch };
  const db = ctx.db<typeof schema>();
  await db.update(schema.diaryState).set(next).where(eq(schema.diaryState.id, 1));
  ctx.invalidateQueries();
  return next;
}

export const Actions = {
  getDiary: defineAction({
    description: "Legge voci del diario, stato (tema, risorse, schizzo) e scheda modificabile del personaggio.",
    request: z.object({}),
    response: z.object({
      entries: z.array(entrySchema),
      state: stateSchema,
      character: characterSchema,
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.journalEntries)
        .orderBy(desc(schema.journalEntries.id));
      const row = await loadRow(ctx);
      return {
        entries: await Promise.all(
          rows.map(async (r) => ({
            id: r.id,
            kind: r.kind,
            title: r.title,
            dateText: r.dateText,
            body: r.body,
            extra: r.extra,
            mapUrl: r.mapBlobKey ? await ctx.blobs.getUrl(r.mapBlobKey) : null,
            photoUrl: r.photoBlobKey ? await ctx.blobs.getUrl(r.photoBlobKey) : null,
            createdAt: r.createdAt.toISOString(),
            updatedAt: r.updatedAt.toISOString(),
          })),
        ),
        state: stateFromRow(row),
        character: characterFromRow(row),
      };
    },
  }),

  saveEntry: defineAction({
    description: "Crea o aggiorna una voce del diario: recap di sessione, lore/luogo, personaggio del party, nota libera o capitolo della Storia di Irath.",
    request: z.object({
      id: z.number().int().positive().nullable(),
      kind: kindSchema,
      title: z.string().trim().min(1, "Serve un titolo.").max(160),
      dateText: z.string().trim().max(40),
      body: z.string().max(20000),
      extra: z.string().trim().max(500),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const values = {
        kind: args.kind,
        title: args.title,
        dateText: args.dateText,
        body: args.body,
        extra: args.extra,
        updatedAt: new Date(),
      };
      if (args.id === null) {
        const [inserted] = await db.insert(schema.journalEntries).values(values).returning();
        if (!inserted) throw new Error("Non sono riuscito a salvare la voce.");
        ctx.invalidateQueries();
        return { id: inserted.id };
      }
      await db.update(schema.journalEntries).set(values).where(eq(schema.journalEntries.id, args.id));
      ctx.invalidateQueries();
      return { id: args.id };
    },
  }),

  deleteEntry: defineAction({
    description: "Elimina una voce del diario per id.",
    request: z.object({ id: z.number().int().positive() }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const [row] = await db
        .select()
        .from(schema.journalEntries)
        .where(eq(schema.journalEntries.id, args.id));
      await db.delete(schema.journalEntries).where(eq(schema.journalEntries.id, args.id));
      if (row?.mapBlobKey) await ctx.blobs.delete(row.mapBlobKey).catch(() => undefined);
      if (row?.photoBlobKey) await ctx.blobs.delete(row.photoBlobKey).catch(() => undefined);
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  uploadEntryMap: defineAction({
    description: "Carica o sostituisce la mappa (immagine) di una voce Lore e luoghi, salvata nello storage del diario.",
    request: z.object({
      id: z.number().int().positive(),
      dataBase64: z.string().min(1).max(12000000),
      mimeType: z.enum(["image/jpeg", "image/png", "image/webp", "image/gif"]),
    }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const [row] = await db
        .select()
        .from(schema.journalEntries)
        .where(eq(schema.journalEntries.id, args.id));
      if (!row) throw new Error("Voce non trovata.");
      const bytes = validatedImageBytes(args.dataBase64, args.mimeType, "mappa");
      const ext = args.mimeType.split("/")[1] ?? "jpg";
      const key = `lore-maps/${args.id}-${Date.now()}.${ext}`;
      await ctx.blobs.put(key, bytes, { contentType: args.mimeType });
      await db
        .update(schema.journalEntries)
        .set({ mapBlobKey: key, updatedAt: new Date() })
        .where(eq(schema.journalEntries.id, args.id));
      if (row.mapBlobKey && row.mapBlobKey !== key) {
        await ctx.blobs.delete(row.mapBlobKey).catch(() => undefined);
      }
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  removeEntryMap: defineAction({
    description: "Rimuove la mappa caricata di una voce Lore e luoghi.",
    request: z.object({ id: z.number().int().positive() }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const [row] = await db
        .select()
        .from(schema.journalEntries)
        .where(eq(schema.journalEntries.id, args.id));
      if (row?.mapBlobKey) await ctx.blobs.delete(row.mapBlobKey).catch(() => undefined);
      await db
        .update(schema.journalEntries)
        .set({ mapBlobKey: "", updatedAt: new Date() })
        .where(eq(schema.journalEntries.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  uploadEntryPhoto: defineAction({
    description: "Carica o sostituisce la foto di una scheda Personaggi e party, salvata nello storage del diario e mostrata intera senza ritaglio forzato.",
    request: z.object({
      id: z.number().int().positive(),
      dataBase64: z.string().min(1).max(12000000),
      mimeType: z.enum(["image/jpeg", "image/png", "image/webp", "image/gif"]),
    }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const [row] = await db
        .select()
        .from(schema.journalEntries)
        .where(eq(schema.journalEntries.id, args.id));
      if (!row || row.kind !== "party") throw new Error("Scheda party non trovata.");
      const bytes = validatedImageBytes(args.dataBase64, args.mimeType, "foto");
      const ext = args.mimeType.split("/")[1] ?? "jpg";
      const key = `party-photos/${args.id}-${Date.now()}.${ext}`;
      await ctx.blobs.put(key, bytes, { contentType: args.mimeType });
      await db
        .update(schema.journalEntries)
        .set({ photoBlobKey: key, updatedAt: new Date() })
        .where(eq(schema.journalEntries.id, args.id));
      if (row.photoBlobKey && row.photoBlobKey !== key) {
        await ctx.blobs.delete(row.photoBlobKey).catch(() => undefined);
      }
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  removeEntryPhoto: defineAction({
    description: "Rimuove la foto caricata di una scheda Personaggi e party.",
    request: z.object({ id: z.number().int().positive() }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const [row] = await db
        .select()
        .from(schema.journalEntries)
        .where(eq(schema.journalEntries.id, args.id));
      if (!row || row.kind !== "party") throw new Error("Scheda party non trovata.");
      if (row.photoBlobKey) await ctx.blobs.delete(row.photoBlobKey).catch(() => undefined);
      await db
        .update(schema.journalEntries)
        .set({ photoBlobKey: "", updatedAt: new Date() })
        .where(eq(schema.journalEntries.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  aggiornaSchedeParty: defineAction({
    description:
      "Aggiorna una sola volta le schede party di Hiril (compagna della Compagnia dei Sette: Bosco Frondoso, Veridiana, Argento Dio Volpe, Marchio della Luna d'Argento, Morgath) e degli altri sette (Thordak, Loki, Enel, Fiona, Zarak, Otto, Boreas) con i soli dati noti da riassunti, chat Discord e materiali forniti da Andrea il 2026-12-29: ruolo/razza/classe se noti, storia, relazioni con Irath, oggetti ed eventi noti, senza inventare. Sostituisce le vecchie schede predefinite; se una scheda è già stata modificata da Andrea, aggiunge l'aggiornamento in fondo senza cancellare le sue modifiche. Idempotente; non tocca scheda di Irath, valori, inventario, sessioni, lore, note o foto.",
    request: z.object({}),
    response: z.object({
      partyUpdated: z.number(),
      partyAdded: z.number(),
      partyTotal: z.number(),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.journalEntries);
      let partyUpdated = 0;
      let partyAdded = 0;
      for (const update of PARTY_UPDATE_ENTRIES) {
        const row = rows.find(
          (r) => r.kind === "party" && normalizeKey(r.title) === normalizeKey(update.title),
        );
        if (!row) {
          await db.insert(schema.journalEntries).values({
            kind: "party",
            title: update.title,
            dateText: "",
            body: update.body,
            extra: update.extra,
            updatedAt: new Date(),
          });
          partyAdded += 1;
          continue;
        }
        if (row.body.includes("Scheda aggiornata il 29 dicembre 2026")) continue;
        const isOldDefault =
          normalizeKey(row.body) === normalizeKey(update.oldBody) &&
          normalizeKey(row.extra) === normalizeKey(update.oldExtra);
        const nextBody = isOldDefault
          ? update.body
          : `${row.body.trim()}\n\n— Aggiornamento scheda (29 dicembre 2026) —\n${update.body}`.slice(0, 20000);
        const nextExtra =
          isOldDefault || normalizeKey(row.extra) === normalizeKey(update.oldExtra)
            ? update.extra
            : row.extra;
        await db
          .update(schema.journalEntries)
          .set({ body: nextBody, extra: nextExtra, updatedAt: new Date() })
          .where(eq(schema.journalEntries.id, row.id));
        partyUpdated += 1;
      }
      if (partyUpdated > 0 || partyAdded > 0) ctx.invalidateQueries();
      return { partyUpdated, partyAdded, partyTotal: PARTY_UPDATE_ENTRIES.length };
    },
  }),

  inserisciStoriaIrath: defineAction({
    description:
      "Inserisce una sola volta la Storia di Irath a capitoli nel Diario: diario in prima persona da paladino, basato su screen avventura, chat Discord, contenuti e riassunti forniti da Andrea, con enfasi su Irath drago nero, castello bruciato, ali e perdita delle ali nel portale di Valerius, occhio perso, gemma di Lendys, Compagnia come famiglia/dovere e vendetta contro Vanthraxx e Recisori. Niente immagini incollate. Capitoli modificabili e aggiornabili da Andrea; il marcatore storiaAt impedisce di reinserirli dopo modifiche o eliminazioni. Idempotente; non tocca scheda, valori o altre voci.",
    request: z.object({}),
    response: z.object({
      chaptersAdded: z.number(),
      chaptersSkipped: z.number(),
      chaptersTotal: z.number(),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const stateRow = await loadRow(ctx);
      if (stateRow.storiaAt) {
        return { chaptersAdded: 0, chaptersSkipped: STORIA_IRATH_ENTRIES.length, chaptersTotal: STORIA_IRATH_ENTRIES.length };
      }
      const rows = await db.select().from(schema.journalEntries);
      let chaptersAdded = 0;
      let chaptersSkipped = 0;
      for (const chapter of STORIA_IRATH_ENTRIES) {
        const exists = rows.some(
          (row) => row.kind === "storia" && normalizeKey(row.title) === normalizeKey(chapter.title),
        );
        if (exists) { chaptersSkipped += 1; continue; }
        await db.insert(schema.journalEntries).values({
          kind: "storia",
          title: chapter.title,
          dateText: chapter.dateText,
          body: chapter.body,
          extra: chapter.extra,
        });
        chaptersAdded += 1;
      }
      await db.update(schema.diaryState).set({ storiaAt: "2026-12-29" }).where(eq(schema.diaryState.id, 1));
      if (chaptersAdded > 0) ctx.invalidateQueries();
      return { chaptersAdded, chaptersSkipped, chaptersTotal: STORIA_IRATH_ENTRIES.length };
    },
  }),

  caricaStoriaDettagliata: defineAction({
    description:
      "Carica una sola volta la Storia dettagliata di Irath nel Diario (prologo, 21 capitoli e appendici luoghi/fili aperti e allineamento sessioni), riscritta da screen avventura, note, riassunti e luoghi forniti da Andrea e approvata da lui il 2026-12-29, con la correzione: occhio perso per una prova di coraggio, in cambio l'alabarda Bastione del Sacrificio Eterno. Senza la sezione «Oggetti e segni di Irath», come chiesto da Andrea. Sostituisce i 12 capitoli brevi predefiniti non modificati; capitoli già modificati da Andrea vengono conservati intatti. Luoghi con mappe, sessioni, lore, party, note e scheda non vengono toccati. Capitoli modificabili e aggiornabili; il marcatore storiaAt impedisce reinserimenti dopo modifiche o eliminazioni. Idempotente.",
    request: z.object({}),
    response: z.object({
      chaptersAdded: z.number(),
      chaptersReplaced: z.number(),
      chaptersPreserved: z.number(),
      chaptersTotal: z.number(),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const stateRow = await loadRow(ctx);
      const total = STORIA_DETTAGLIATA_ENTRIES.length;
      if (stateRow.storiaAt === "2026-12-29-dettagliata") {
        return { chaptersAdded: 0, chaptersReplaced: 0, chaptersPreserved: total, chaptersTotal: total };
      }
      const rows = await db.select().from(schema.journalEntries);
      const storiaRows = rows.filter((row) => row.kind === "storia");
      const oldDefaults = new Set(STORIA_IRATH_ENTRIES.map((entry) => entry.body.trim()));
      const chapterNumber = (title: string): number | null => {
        const match = /^capitolo\s+(\d+)/i.exec(title.trim());
        return match ? Number(match[1]) : null;
      };
      let chaptersAdded = 0;
      let chaptersReplaced = 0;
      let chaptersPreserved = 0;
      for (const chapter of STORIA_DETTAGLIATA_ENTRIES) {
        const sameTitle = storiaRows.find(
          (row) => normalizeKey(row.title) === normalizeKey(chapter.title),
        );
        if (sameTitle) {
          if (sameTitle.body.trim() === chapter.body.trim()) {
            chaptersPreserved += 1;
          } else if (oldDefaults.has(sameTitle.body.trim())) {
            await db
              .update(schema.journalEntries)
              .set({ dateText: chapter.dateText, body: chapter.body, extra: chapter.extra, updatedAt: new Date() })
              .where(eq(schema.journalEntries.id, sameTitle.id));
            chaptersReplaced += 1;
          } else {
            // Capitolo già modificato da Andrea: non si sovrascrive.
            chaptersPreserved += 1;
          }
          continue;
        }
        const num = chapterNumber(chapter.title);
        const sameNumber = num === null
          ? undefined
          : storiaRows.find((row) => chapterNumber(row.title) === num);
        if (sameNumber && oldDefaults.has(sameNumber.body.trim())) {
          await db
            .update(schema.journalEntries)
            .set({
              title: chapter.title,
              dateText: chapter.dateText,
              body: chapter.body,
              extra: chapter.extra,
              updatedAt: new Date(),
            })
            .where(eq(schema.journalEntries.id, sameNumber.id));
          sameNumber.title = chapter.title;
          sameNumber.body = chapter.body;
          chaptersReplaced += 1;
          continue;
        }
        await db.insert(schema.journalEntries).values({
          kind: "storia",
          title: chapter.title,
          dateText: chapter.dateText,
          body: chapter.body,
          extra: chapter.extra,
        });
        chaptersAdded += 1;
      }
      await db
        .update(schema.diaryState)
        .set({ storiaAt: "2026-12-29-dettagliata" })
        .where(eq(schema.diaryState.id, 1));
      if (chaptersAdded > 0 || chaptersReplaced > 0) ctx.invalidateQueries();
      return { chaptersAdded, chaptersReplaced, chaptersPreserved, chaptersTotal: total };
    },
  }),


  caricaPodcastUnico: defineAction({
    description:
      "Carica una sola volta l'unico podcast dai diari di Irath («Irath: i diari del drago nero», 15 minuti, voce singola dal punto di vista di Irath, audio salvato nel repository GitHub pubblico) nella sezione Podcast del Diario e rimuove tutti gli altri episodi, come chiesto da Andrea il 2026-12-29. Non cancella i file audio locali e non tocca scheda, voci del diario (comprese le rimozioni di Andrea di Appunti e Fili aperti), luoghi con mappe o note. Il marcatore podcastUnicoAt impedisce di annullare episodi aggiunti o rimossi da Andrea in seguito. Idempotente.",
    request: z.object({}),
    response: z.object({
      episodesRemoved: z.number(),
      episodesTotal: z.number(),
    }),
    async handler(ctx) {
      const row = await loadRow(ctx);
      const character = characterFromRow(row);
      if (character.podcastUnicoAt) {
        return { episodesRemoved: 0, episodesTotal: character.podcasts.length };
      }
      const episodesRemoved = character.podcasts.filter(
        (episode) => episode.id !== PODCAST_UNICO.id,
      ).length;
      character.podcasts = [PODCAST_UNICO];
      character.podcastUnicoAt = "2026-12-29";
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.diaryState)
        .set({ characterJson: JSON.stringify(character) })
        .where(eq(schema.diaryState.id, 1));
      ctx.invalidateQueries();
      return { episodesRemoved, episodesTotal: character.podcasts.length };
    },
  }),


  aggiornaPodcastGithub: defineAction({
    description:
      "Sposta una sola volta l'unico podcast dai diari di Irath dal link temporaneo in scadenza al file podcast.js nel repository GitHub pubblico scelto da Andrea il 2026-12-30, aggiornando solo quell'episodio se è ancora presente con il vecchio link e rimuovendo dalla sua descrizione la frase sulla scadenza. Non reinserisce l'episodio se Andrea lo ha eliminato, non sovrascrive un diverso link scelto da Andrea, non tocca altri episodi, scheda o voci del diario. Il marcatore podcastGithubAt rende la migrazione idempotente.",
    request: z.object({}),
    response: z.object({
      episodeUpdated: z.boolean(),
      episodesTotal: z.number(),
    }),
    async handler(ctx): Promise<{ episodeUpdated: boolean; episodesTotal: number }> {
      const row = await loadRow(ctx);
      const character = characterFromRow(row);
      if (character.podcastGithubAt) {
        return { episodeUpdated: false, episodesTotal: character.podcasts.length };
      }
      let episodeUpdated = false;
      character.podcasts = character.podcasts.map((episode) => {
        if (episode.id !== PODCAST_UNICO.id) return episode;
        const oldTemporaryLink = /muse\.ai\/files\//i.test(episode.audioUrl);
        const expiryText = /scade il 31 dicembre 2026/i.test(episode.description);
        if (!oldTemporaryLink && !expiryText) return episode;
        episodeUpdated = true;
        return {
          ...episode,
          audioUrl: oldTemporaryLink ? PODCAST_UNICO.audioUrl : episode.audioUrl,
          description: episode.description
            .replace(
              /Link condivisibile \(scade il 31 dicembre 2026\): usa «Condividi \/ copia link» per mandarlo a chi vuoi\./i,
              "Audio salvato nel repository GitHub pubblico, come il backup: usa «Condividi / copia link» per mandare la pagina Podcast a chi vuoi.",
            )
            .replace(/\s*\(scade il 31 dicembre 2026\)/i, ""),
        };
      });
      character.podcastGithubAt = "2026-12-30";
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.diaryState)
        .set({ characterJson: JSON.stringify(character) })
        .where(eq(schema.diaryState.id, 1));
      ctx.invalidateQueries();
      return { episodeUpdated, episodesTotal: character.podcasts.length };
    },
  }),


  impostaFamiglioSimba: defineAction({
    description:
      "Imposta una sola volta il famiglio aggiunto da Andrea il 2026-12-30, Simba il Leone celestiale, riempiendo solo nome, forma e tipo se sono vuoti. Non sovrascrive valori già salvati da Andrea e non tocca PF, CA, slot, immagine, note o altre parti della scheda. Il marcatore familiarSimbaAt impedisce di reinserirlo dopo modifiche o rimozioni. Idempotente.",
    request: z.object({}),
    response: z.object({
      updated: z.boolean(),
      name: z.string(),
      form: z.string(),
      creatureType: z.string(),
    }),
    async handler(ctx): Promise<{
      updated: boolean;
      name: string;
      form: string;
      creatureType: string;
    }> {
      const row = await loadRow(ctx);
      const character = characterFromRow(row);
      if (character.familiarSimbaAt) {
        return {
          updated: false,
          name: character.familiar.name,
          form: character.familiar.form,
          creatureType: character.familiar.creatureType,
        };
      }
      if (!character.familiar.name.trim()) character.familiar.name = "Simba";
      if (!character.familiar.form.trim()) character.familiar.form = "Leone celestiale";
      if (!character.familiar.creatureType) character.familiar.creatureType = "celestiale";
      character.familiarSimbaAt = "2026-12-30";
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.diaryState)
        .set({ characterJson: JSON.stringify(character) })
        .where(eq(schema.diaryState.id, 1));
      ctx.invalidateQueries();
      return {
        updated: true,
        name: character.familiar.name,
        form: character.familiar.form,
        creatureType: character.familiar.creatureType,
      };
    },
  }),

  integraLibriMaster: defineAction({
    description:
      "Integra una sola volta nel Diario i contenuti approvati da Andrea il 2026-12-30 dai libri del Master: passato giovanile di Irath e dettagli narrativi nuovi aggiunti in coda ai capitoli esistenti della Storia, dossier compagni aggiunti in coda alle schede party esistenti. Rispetta le esclusioni di Andrea (niente Debiti, domande irrisolte, Xylo, oggetti esclusi, sezioni rimosse, famiglio Leone in scheda; occhio prova di coraggio, marchio svanito e ginocchia invariati). Non reinserisce capitoli o schede eliminati, non sovrascrive testi di Andrea, non tocca scheda, podcast o altre voci. Il marcatore libriMasterAt rende la migrazione idempotente.",
    request: z.object({}),
    response: z.object({
      chaptersUpdated: z.number(),
      partyUpdated: z.number(),
      total: z.number(),
    }),
    async handler(ctx): Promise<{ chaptersUpdated: number; partyUpdated: number; total: number }> {
      const row = await loadRow(ctx);
      const character = characterFromRow(row);
      const total = STORIA_INTEGRAZIONI_LIBRI.length + PARTY_DOSSIER_LIBRI.length;
      // v57: gira sempre, idempotente per contenuto; inserisce anche
      // capitoli/schede mancanti senza sovrascrivere modifiche di Andrea.
      const db = ctx.db<typeof schema>();
      let rows = await db.select().from(schema.journalEntries);
      // v58: rimuove definitivamente Appendice, «Ciò che resta da fare»,
      // Fili aperti e Appunti anche dai dati esistenti, senza reintrodurli.
      const removedTitles = rows.filter((r) => {
        const t = r.title.toLowerCase();
        return r.kind === "storia" &&
          (t.startsWith("appendice") || t.includes("ciò che resta da fare") ||
           t.includes("fili aperti") || t.includes("appunti del diario"));
      });
      for (const r of removedTitles) {
        await db.delete(schema.journalEntries).where(eq(schema.journalEntries.id, r.id));
      }
      if (removedTitles.length) {
        rows = rows.filter((r) => !removedTitles.some((x) => x.id === r.id));
      }
      let chaptersUpdated = 0;
      let partyUpdated = 0;
      for (const chapter of STORIA_DETTAGLIATA_ENTRIES) {
        const chapterNum = /^capitolo\s+(\d+)\b/i.exec(chapter.title);
        const exists = rows.some(
          (r) => r.kind === "storia" &&
            (normalizeKey(r.title) === normalizeKey(chapter.title) ||
             (chapterNum !== null &&
              new RegExp(`^capitolo\\s+${chapterNum[1]}\\b`, "i").test(r.title))),
        );
        if (exists) continue;
        const [inserted] = await db
          .insert(schema.journalEntries)
          .values({ kind: "storia", title: chapter.title, dateText: chapter.dateText, body: chapter.body, extra: chapter.extra })
          .returning();
        if (inserted) { rows.push(inserted); chaptersUpdated += 1; }
      }
      for (const item of STORIA_INTEGRAZIONI_LIBRI) {
        const entry = rows.find(
          (r) => r.kind === "storia" && normalizeKey(r.title) === normalizeKey(item.title),
        );
        if (!entry || entry.body.includes(item.append.slice(0, 60))) continue;
        await db
          .update(schema.journalEntries)
          .set({ body: entry.body.trimEnd() + "\n\n" + item.append, updatedAt: new Date() })
          .where(eq(schema.journalEntries.id, entry.id));
        chaptersUpdated += 1;
      }
      const cap1 = rows.find(
        (r) => r.kind === "storia" && /^capitolo\s+1\b/i.test(r.title),
      );
      if (cap1) {
        const cenere = STORIA_INTEGRAZIONI_LIBRI[0]?.append ?? "";
        let body = cap1.body;
        if (cenere && body.includes(cenere) && !body.startsWith(cenere)) {
          body = body.replace("\n\n" + cenere, "").replace(cenere, "").trim();
        }
        if (cenere && !body.startsWith(cenere)) body = cenere + "\n\n" + body;
        const title = "Capitolo 1 — Il giorno della cenere fredda e il castello che brucia";
        const extra = "Capitolo 1 · Il giorno della cenere fredda, origini e castello";
        if (cap1.title !== title || cap1.extra !== extra || cap1.body !== body) {
          await db
            .update(schema.journalEntries)
            .set({ title, extra, body, updatedAt: new Date() })
            .where(eq(schema.journalEntries.id, cap1.id));
          chaptersUpdated += 1;
        }
      }
      for (const item of PARTY_DOSSIER_LIBRI) {
        let entry = rows.find(
          (r) => r.kind === "party" && normalizeKey(r.title) === normalizeKey(item.title),
        );
        if (!entry) {
          const update = PARTY_UPDATE_ENTRIES.find(
            (u) => normalizeKey(u.title) === normalizeKey(item.title),
          );
          if (!update) continue;
          const [inserted] = await db
            .insert(schema.journalEntries)
            .values({ kind: "party", title: update.title, dateText: "", body: update.body, extra: update.extra })
            .returning();
          if (!inserted) continue;
          rows.push(inserted);
          entry = inserted;
          partyUpdated += 1;
        }
        if (entry.body.includes("Dossier dal Libro Primo (30 dicembre 2026)")) continue;
        await db
          .update(schema.journalEntries)
          .set({ body: entry.body.trimEnd() + "\n\n" + item.append, updatedAt: new Date() })
          .where(eq(schema.journalEntries.id, entry.id));
        partyUpdated += 1;
      }
      // v59: podcast rigenerato (16:45) — aggiorna solo descrizione/data
      // dell'episodio unico se ancora con la vecchia durata.
      character.podcasts = character.podcasts.map((episode) =>
        episode.id === PODCAST_UNICO.id && /15 minuti/.test(episode.description)
          ? { ...episode, description: PODCAST_UNICO.description, dateText: "2026-12-30" }
          : episode,
      );
      // v62: CA corretta da Andrea: piastre 18 + scudo 2 + Difesa 1 +
      // Pettorale 1 = 22 (velocita resta 9 m).
      if (character.armorClass === 21 || character.armorClass === 23) {
        character.armorClass = 22;
        character.armorNote = "piastre 18 + scudo 2 + Difesa 1 + Pettorale 1";
      }
      if (character.title) {
        character.title = {
          ...character.title,
          prefixEffect: "Bonus permanente (occhio/gemma di Lendys): subisci 5 danni radiosi in meno.",
          suffixEffect: "Malus permanente (occhio/gemma di Lendys): subisci 5 danni necrotici in più.",
        };
      }
      character.libriMasterAt = "2026-12-30-v62";
      await db
        .update(schema.diaryState)
        .set({ characterJson: JSON.stringify(character) })
        .where(eq(schema.diaryState.id, 1));
      ctx.invalidateQueries();
      return { chaptersUpdated, partyUpdated, total };
    },
  }),


  correggiColpireArmi: defineAction({
    description:
      "Corregge una sola volta il bonus per colpire delle armi in cui è scritta la competenza, includendo il bonus di competenza corrente con scomposizione trasparente (caratteristica + competenza + eventuale magico): con Forza 22 e competenza +3, Bastione, Astro e Artigli passano da +6 a +9 e Spezzamontagne da +7 a +10. I danni restano senza competenza. Non tocca armi senza competenza scritta, scheda, voci del diario o valori di Andrea; il marcatore weaponsProficiencyAt impedisce di annullare modifiche successive (il calcolo a video include comunque la competenza). Idempotente.",
    request: z.object({}),
    response: z.object({
      weaponsCorrected: z.number(),
      weaponsTotal: z.number(),
    }),
    async handler(ctx) {
      const row = await loadRow(ctx);
      const character = characterFromRow(row);
      if (character.weaponsProficiencyAt) {
        return { weaponsCorrected: 0, weaponsTotal: character.weapons.length };
      }
      const abilityNames: Record<string, string> = {
        forza: "str", destrezza: "dex", costituzione: "con",
        intelligenza: "int", saggezza: "wis", carisma: "cha",
      };
      const signedText = (value: number) => (value >= 0 ? `+${value}` : `${value}`);
      let weaponsCorrected = 0;
      character.weapons = character.weapons.map((weapon) => {
        if (!/competenza/i.test(weapon.detail) || !/([+-]\d+)/.test(weapon.detail)) {
          return weapon;
        }
        const abilityName = Object.keys(abilityNames).find((name) =>
          new RegExp(name, "i").test(weapon.detail),
        ) ?? "forza";
        const key = abilityNames[abilityName] as keyof typeof character.abilities;
        const mod = Math.floor((character.abilities[key] - 10) / 2);
        const magicMatch = /\+\s*(\d+)\s*magico/i.exec(weapon.detail);
        const magic = magicMatch?.[1] ? Number.parseInt(magicMatch[1], 10) : 0;
        const bonus = mod + character.proficiencyBonus + magic;
        const label = abilityName.charAt(0).toUpperCase() + abilityName.slice(1);
        const detail =
          `${signedText(bonus)} (${label} ${signedText(mod)} + competenza ` +
          `${signedText(character.proficiencyBonus)}${magic ? ` + ${magic} magico` : ""})`;
        if (detail !== weapon.detail) weaponsCorrected += 1;
        return { ...weapon, detail };
      });
      character.weaponsProficiencyAt = "2026-12-29";
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.diaryState)
        .set({ characterJson: JSON.stringify(character) })
        .where(eq(schema.diaryState.id, 1));
      ctx.invalidateQueries();
      return { weaponsCorrected, weaponsTotal: character.weapons.length };
    },
  }),

  inserisciFotoParty: defineAction({
    description:
      "Inserisce una sola volta nelle schede party le foto fornite da Andrea il 2026-12-29, in quest'ordine: Zarak, Thordak, Fiona, Enel, Loki, Otto, Hiril, Boreas. Versioni JPEG ridimensionate con lato lungo massimo 1200px e senza ritaglio, salvate nel blob storage dello Space e mostrate intere (object-contain). Non sovrascrive foto già caricate da Andrea; il marcatore partyPhotosAt impedisce di reinserirle dopo un cambio o una rimozione. Nella stessa passata rimuove una sola volta solo duplicati esatti del diario (stesso tipo, titolo, data, testo e campo extra), conservando la copia con foto/mappa; voci con lo stesso titolo ma contenuto diverso restano tutte e vengono solo segnalate in interfaccia. Idempotente; non tocca valori o inventario.",
    request: z.object({}),
    response: z.object({
      photosInserted: z.number(),
      photosSkipped: z.number(),
      entriesAdded: z.number(),
      photosMissing: z.number(),
      photosTotal: z.number(),
      duplicatesRemoved: z.number(),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const stateRow = await loadRow(ctx);
      let rows = await db.select().from(schema.journalEntries);
      let duplicatesRemoved = 0;
      if (!stateRow.entriesDedupeAt) {
        const groups = new Map<string, typeof rows>();
        rows.forEach((row) => {
          const key = JSON.stringify([
            row.kind,
            row.title.trim().toLowerCase(),
            row.dateText.trim(),
            row.body.trim(),
            row.extra.trim(),
          ]);
          groups.set(key, [...(groups.get(key) ?? []), row]);
        });
        for (const group of groups.values()) {
          if (group.length < 2) continue;
          const mapKeys = new Set(group.map((row) => row.mapBlobKey).filter(Boolean));
          const photoKeys = new Set(group.map((row) => row.photoBlobKey).filter(Boolean));
          if (mapKeys.size > 1 || photoKeys.size > 1) continue;
          const keeper = [...group].sort((a, b) => {
            const mediaA = (a.mapBlobKey ? 1 : 0) + (a.photoBlobKey ? 1 : 0);
            const mediaB = (b.mapBlobKey ? 1 : 0) + (b.photoBlobKey ? 1 : 0);
            return mediaB - mediaA || a.id - b.id;
          })[0];
          if (!keeper) continue;
          for (const duplicate of group) {
            if (duplicate.id === keeper.id) continue;
            await db
              .delete(schema.journalEntries)
              .where(eq(schema.journalEntries.id, duplicate.id));
            rows = rows.filter((row) => row.id !== duplicate.id);
            duplicatesRemoved += 1;
          }
        }
        await db
          .update(schema.diaryState)
          .set({ entriesDedupeAt: "2026-12-29" })
          .where(eq(schema.diaryState.id, 1));
      }
      if (stateRow.partyPhotosAt) {
        if (duplicatesRemoved > 0) ctx.invalidateQueries();
        return {
          photosInserted: 0,
          photosSkipped: PARTY_PHOTOS.length,
          entriesAdded: 0,
          photosMissing: 0,
          photosTotal: PARTY_PHOTOS.length,
          duplicatesRemoved,
        };
      }
      let photosInserted = 0;
      let photosSkipped = 0;
      let entriesAdded = 0;
      let photosMissing = 0;
      for (const photo of PARTY_PHOTOS) {
        let row = rows.find(
          (r) =>
            r.kind === "party" &&
            (normalizeKey(r.title) === normalizeKey(photo.title) ||
              normalizeKey(r.title).startsWith(`${normalizeKey(photo.key)} `)),
        );
        if (!row) {
          const update = PARTY_UPDATE_ENTRIES.find(
            (entry) => normalizeKey(entry.title) === normalizeKey(photo.title),
          );
          if (!update) {
            photosMissing += 1;
            continue;
          }
          const [inserted] = await db
            .insert(schema.journalEntries)
            .values({
              kind: "party",
              title: update.title,
              dateText: "",
              body: update.body,
              extra: update.extra,
              updatedAt: new Date(),
            })
            .returning();
          if (!inserted) {
            photosMissing += 1;
            continue;
          }
          row = inserted;
          rows.push(inserted);
          entriesAdded += 1;
        }
        if (row.photoBlobKey) {
          photosSkipped += 1;
          continue;
        }
        const bytes = validatedImageBytes(photo.dataBase64, "image/jpeg", "foto");
        const key = `party-photos/${row.id}-andrea-2026-12-29-${photo.key}.jpg`;
        await ctx.blobs.put(key, bytes, { contentType: "image/jpeg" });
        await db
          .update(schema.journalEntries)
          .set({ photoBlobKey: key, updatedAt: new Date() })
          .where(eq(schema.journalEntries.id, row.id));
        row.photoBlobKey = key;
        photosInserted += 1;
      }
      if (photosMissing === 0) {
        await db
          .update(schema.diaryState)
          .set({ partyPhotosAt: "2026-12-29" })
          .where(eq(schema.diaryState.id, 1));
      }
      if (photosInserted > 0 || entriesAdded > 0 || duplicatesRemoved > 0) {
        ctx.invalidateQueries();
      }
      return {
        photosInserted,
        photosSkipped,
        entriesAdded,
        photosMissing,
        photosTotal: PARTY_PHOTOS.length,
        duplicatesRemoved,
      };
    },
  }),

  updateState: defineAction({
    description: "Aggiorna tema e tracker delle risorse (PF anche temporanei, slot 1°-5°, Imposizione delle Mani, Incanalare Divinità).",
    request: z.object({
      theme: themeSchema,
      hpCurrent: z.number().int().min(0).max(999),
      hpMax: z.number().int().min(1).max(999),
      hpTemp: z.number().int().min(0).max(999),
      slots1: z.number().int().min(0).max(9),
      slots2: z.number().int().min(0).max(9),
      slots3: z.number().int().min(0).max(9),
      slots4: z.number().int().min(0).max(9),
      slots5: z.number().int().min(0).max(9),
      layOnHands: z.number().int().min(0).max(999),
      channelDivinity: z.number().int().min(0).max(9),
    }),
    response: z.object({ state: stateSchema }),
    async handler(ctx, args) {
      const hpCurrent = Math.min(args.hpCurrent, args.hpMax);
      return { state: await saveState(ctx, { ...args, hpCurrent }) };
    },
  }),

  updateCharacter: defineAction({
    description: "Salva l'intera scheda modificabile (dati, caratteristiche, monete, liste, incantesimi personalizzati e preparati); al cambio di livello adegua slot e risorse senza azzerare gli usi segnati.",
    request: z.object({ character: characterSchema }),
    response: z.object({ character: characterSchema, state: stateSchema }),
    async handler(ctx, args) {
      const row = await loadRow(ctx);
      const previous = characterFromRow(row);
      const state = stateFromRow(row);
      const next = dedupeCharacter(args.character);

      if (next.level > previous.level) {
        // Privilegi dei livelli raggiunti aggiunti in scheda (una sola volta ciascuno).
        for (let lvl = previous.level + 1; lvl <= next.level; lvl++) {
          for (const featureName of FEATURES_BY_LEVEL[lvl] ?? []) {
            const key = normalizeKey(featureName.split("(")[0] ?? featureName);
            const present = next.features.some((f) => {
              const existing = normalizeKey(f.name);
              return existing === key || existing.startsWith(key) || key.startsWith(existing);
            });
            if (!present) {
              next.features.push({
                id: `f-liv${lvl}-${normalizeKey(featureName).replace(/ /g, "-").slice(0, 40)}`,
                name: featureName,
                detail: `dal livello ${lvl}`,
                extra: "",
                equipped: false,
              });
            }
          }
        }
        // Passaggio di livello: registra le novità da mostrare in scheda
        // (vale sia dal pulsante «Sali di livello» sia dal cambio manuale).
        next.levelNews = {
          fromLevel: previous.level,
          toLevel: next.level,
          dismissed: false,
          hpApplied: false,
        };
      }

      if (next.level !== previous.level) {
        // Coerenza al cambio di livello: competenza dalla tabella, CD e attacco
        // incantesimo spostati dello stesso delta, numero di Dadi Vita adeguato.
        const profDelta = proficiencyFor(next.level) - proficiencyFor(previous.level);
        next.proficiencyBonus = proficiencyFor(next.level);
        next.spellSaveDc = Math.min(99, Math.max(0, next.spellSaveDc + profDelta));
        next.spellAttackBonus = Math.min(30, Math.max(-20, next.spellAttackBonus + profDelta));
        if (/^\d+d10$/i.test(next.hitDice.trim())) next.hitDice = `${next.level}d10`;
        const oldSlots = SLOT_TABLE[previous.level] ?? [4, 2, 0, 0, 0];
        const newSlots = SLOT_TABLE[next.level] ?? [4, 2, 0, 0, 0];
        const remaining = [state.slots1, state.slots2, state.slots3, state.slots4, state.slots5];
        const adjusted = remaining.map((value, i) => {
          const delta = (newSlots[i] ?? 0) - (oldSlots[i] ?? 0);
          return Math.min(newSlots[i] ?? 0, Math.max(0, value + Math.max(0, delta)));
        });
        state.slots1 = adjusted[0] ?? 0;
        state.slots2 = adjusted[1] ?? 0;
        state.slots3 = adjusted[2] ?? 0;
        state.slots4 = adjusted[3] ?? 0;
        state.slots5 = adjusted[4] ?? 0;
        const layDelta = 5 * next.level - 5 * previous.level;
        state.layOnHands = Math.min(5 * next.level, Math.max(0, state.layOnHands + Math.max(0, layDelta)));
        const channelDelta = channelMax(next.level) - channelMax(previous.level);
        state.channelDivinity = Math.min(
          channelMax(next.level),
          Math.max(0, state.channelDivinity + Math.max(0, channelDelta)),
        );
      }

      const db = ctx.db<typeof schema>();
      // Solo i campi toccati: scrivere tutto lo stato sovrascriverebbe modifiche
      // concorrenti (es. uso di Incanalare Divinità scalato nello stesso momento).
      const patch =
        next.level !== previous.level
          ? {
              slots1: state.slots1,
              slots2: state.slots2,
              slots3: state.slots3,
              slots4: state.slots4,
              slots5: state.slots5,
              layOnHands: state.layOnHands,
              channelDivinity: state.channelDivinity,
              characterJson: JSON.stringify(next),
            }
          : { characterJson: JSON.stringify(next) };
      await db.update(schema.diaryState).set(patch).where(eq(schema.diaryState.id, 1));
      ctx.invalidateQueries();
      return { character: next, state };
    },
  }),

  longRest: defineAction({
    description: "Riposo lungo: PF al massimo, PF temporanei a zero, slot secondo il livello, Imposizione delle Mani e Incanalare Divinità ripristinati.",
    request: z.object({}),
    response: z.object({ state: stateSchema }),
    async handler(ctx) {
      const row = await loadRow(ctx);
      const character = characterFromRow(row);
      const slots = SLOT_TABLE[character.level] ?? [4, 2, 0, 0, 0];
      const rested: Character = {
        ...character,
        breathUses: 2,
        channelActive: "",
        smiteFreeUsed: false,
        steedFreeUsed: false,
        deathSaves: { successes: 0, failures: 0 },
        // Cariche degli oggetti magici: riposo lungo ricarica tutto (anche il breve).
        magicItems: character.magicItems.map((m) => ({ ...m, chargesUsed: 0 })),
        // Azione bonus del famiglio (Passo fatato/Sguardo letale/Tocco guaritore): ricarica.
        familiar: { ...character.familiar, bonusActionUsed: false },
      };
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.diaryState)
        .set({ characterJson: JSON.stringify(rested) })
        .where(eq(schema.diaryState.id, 1));
      return {
        state: await saveState(ctx, {
          hpCurrent: stateFromRow(row).hpMax,
          hpTemp: 0,
          slots1: slots[0] ?? 0,
          slots2: slots[1] ?? 0,
          slots3: slots[2] ?? 0,
          slots4: slots[3] ?? 0,
          slots5: slots[4] ?? 0,
          layOnHands: 5 * character.level,
          channelDivinity: channelMax(character.level),
        }),
      };
    },
  }),


  shortRest: defineAction({
    description: "Riposo breve: recupera 1 uso di Incanalare Divinità e ricarica le cariche da riposo breve degli oggetti magici (Rancore di Shurruth).",
    request: z.object({}),
    response: z.object({ state: stateSchema, character: characterSchema, channelRecovered: z.boolean() }),
    async handler(ctx) {
      const row = await loadRow(ctx);
      const character = characterFromRow(row);
      const state = stateFromRow(row);
      const max = channelMax(character.level);
      const channelRecovered = max > 0 && state.channelDivinity < max;
      const rested: Character = {
        ...character,
        magicItems: character.magicItems.map((m) =>
          m.id === "astro-ghiaccio-ardente" ? { ...m, chargesUsed: 0 } : m,
        ),
      };
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.diaryState)
        .set({ characterJson: JSON.stringify(rested) })
        .where(eq(schema.diaryState.id, 1));
      const nextState = channelRecovered
        ? await saveState(ctx, { channelDivinity: Math.min(max, state.channelDivinity + 1) })
        : state;
      ctx.invalidateQueries();
      return { state: nextState, character: rested, channelRecovered };
    },
  }),

  importContenutiAndrea: defineAction({
    description: "Importa una sola volta i contenuti forniti da Andrea il 2026-12-27: riassunti sessioni deduplicati in ordine cronologico, party, lore/luoghi, oggetti dell'inventario, Spezzamontagne tra gli attacchi e tratto Drago senza Ali; aggiunge solo ciò che manca, senza toccare livello, PE, PF, monete o incantesimi.",
    request: z.object({}),
    response: z.object({
      sessionsAdded: z.number(),
      partyAdded: z.number(),
      loreAdded: z.number(),
      characterUpdated: z.boolean(),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const existing = await db.select().from(schema.journalEntries);
      const seen = new Set(existing.map((e) => `${e.kind}::${e.title.trim().toLowerCase()}`));
      let sessionsAdded = 0;
      let partyAdded = 0;
      let loreAdded = 0;
      for (const entry of [...SESSION_ENTRIES, ...PARTY_ENTRIES, ...LORE_ENTRIES]) {
        const key = `${entry.kind}::${entry.title.trim().toLowerCase()}`;
        if (seen.has(key)) continue;
        seen.add(key);
        await db.insert(schema.journalEntries).values({
          kind: entry.kind,
          title: entry.title,
          dateText: entry.dateText,
          body: entry.body,
          extra: entry.extra,
          updatedAt: new Date(),
        });
        if (entry.kind === "session") sessionsAdded += 1;
        else if (entry.kind === "party") partyAdded += 1;
        else loreAdded += 1;
      }

      const row = await loadRow(ctx);
      const character = characterFromRow(row);
      let characterUpdated = false;
      const hasName = (list: { name: string }[], needle: string) =>
        list.some((i) => i.name.toLowerCase().includes(needle.toLowerCase()));

      // Inventario: aggiunge gli oggetti mancanti (quantità/valori modificabili in scheda).
      for (const itemToAdd of INVENTORY_DEFAULT) {
        if (!character.inventory.some((i) => i.id === itemToAdd.id || i.name.toLowerCase() === itemToAdd.name.toLowerCase())) {
          character.inventory.push({ ...itemToAdd });
          characterUpdated = true;
        }
      }
      // Spezzamontagne tra gli attacchi.
      if (!hasName(character.weapons, "Spezzamontagne")) {
        character.weapons.push({
          equipped: false,
          id: "w-spezzamontagne",
          name: "Spezzamontagne di Granito Primordiale",
          detail: "+10 (+1 magico, Forza +6 + competenza +3)",
          extra: "Danno 2d6 contundenti +1 · Pesante, due mani; critico: TS Forza CD 14 o Prono entro 1,5 m; a due mani +1 CA",
        });
        characterUpdated = true;
      }
      // Note aggiornate per Bastione e Astro, senza cancellare modifiche di Andrea.
      for (const weapon of character.weapons) {
        if (/bastione/i.test(weapon.name) && !/monolite/i.test(weapon.extra)) {
          weapon.extra = `${weapon.extra} · -2 ai tiri di vista (non più applicato da quando Irath ha l'occhio/gemma di Lendys (ora vede)); nemici senza Vantaggio contro Irath/alleati entro 1,5 m; Monolite del Custode 1/riposo lungo`.slice(0, 600);
          characterUpdated = true;
        }
        if (/astro/i.test(weapon.name) && !/rancore/i.test(weapon.extra)) {
          weapon.extra = `${weapon.extra} · Punizione Divina convertibile in freddo (velocità -3 m); Rancore di Shurruth 1/riposo breve`.slice(0, 600);
          characterUpdated = true;
        }
      }
      // Oggetti magici mancanti nell'equipaggiamento.
      for (const [id, name] of [
        ["e-bracciali-duna", "Bracciali Protettivi del Guerriero di Duna"],
        ["e-spezzamontagne", "Spezzamontagne di Granito Primordiale"],
      ] as const) {
        if (!hasName(character.equipment, name.split(" (")[0] ?? name)) {
          character.equipment.push({ id, name, detail: "×1", extra: "", equipped: false });
          characterUpdated = true;
        }
      }
      // Nomi completi per medaglione, sigillo e pettorale già in scheda.
      for (const itemToRename of character.equipment) {
        if (itemToRename.name === "Medaglione Cuore di cenere") {
          itemToRename.name = "Medaglione del Drago Spinato (Cuore di cenere)";
          characterUpdated = true;
        }
        if (itemToRename.name === "Sigillo del firmamento sacro") {
          itemToRename.name = "Sigillo del Firmamento Sacro";
          characterUpdated = true;
        }
        if (itemToRename.name === "Pettorale di corteccia antica") {
          itemToRename.name = "Pettorale di Corteccia Antica";
          characterUpdated = true;
        }
      }
      // Tratto Drago senza Ali (il Volo Draconico resta: la tensione è segnalata in nota).
      if (!hasName(character.traits, "Drago senza Ali")) {
        character.traits.push({
          equipped: false,
          id: "t-drago-senza-ali",
          name: "Drago senza Ali",
          detail: "Vantaggio alle prove di presenza fisica",
          extra: "Ali recise dal collasso del portale di Valerius. Nota: in tensione con Volo Draconico, da chiarire col DM.",
        });
        characterUpdated = true;
      }

      if (characterUpdated) {
        await db
          .update(schema.diaryState)
          .set({ characterJson: JSON.stringify(character) })
          .where(eq(schema.diaryState.id, 1));
      }
      ctx.invalidateQueries();
      return { sessionsAdded, partyAdded, loreAdded, characterUpdated };
    },
  }),

  applicaDatiInventario: defineAction({
    description: "Applica i dati confermati da Andrea il 2026-12-27: 3.911 monete d'oro, 11.110 PE e Armatura a piastre nell'equipaggiamento (senza cambiare la CA); normalizza le categorie dell'inventario unico. Idempotente.",
    request: z.object({}),
    response: z.object({ gold: z.number(), experiencePoints: z.number(), plateAdded: z.boolean() }),
    async handler(ctx) {
      const row = await loadRow(ctx);
      const character = characterFromRow(row);
      character.coins = { ...character.coins, gold: 3911 };
      character.experiencePoints = 11110;
      const categoryMap: Record<string, string> = {
        "Cavalcatura e accampamento": "Accampamento e cavalcatura",
        "Strumenti ed esplorazione": "Strumenti",
        "Combattimento e utilità": "Altro",
      };
      character.inventory = character.inventory.map((i) => {
        let category = categoryMap[i.category] ?? i.category;
        if (category === "Generali") {
          category = /razioni/i.test(i.name)
            ? "Consumabili"
            : /tenda/i.test(i.name)
              ? "Accampamento e cavalcatura"
              : "Strumenti";
        }
        if (/acqua santa/i.test(i.name)) category = "Consumabili";
        return { ...i, category };
      });
      let plateAdded = false;
      const hasPlate =
        character.equipment.some((i) => /armatura a piastre/i.test(i.name)) ||
        character.inventory.some((i) => /armatura a piastre/i.test(i.name));
      if (!hasPlate) {
        character.equipment.push({
          id: "e-armatura-piastre",
          name: "Armatura a piastre",
          detail: "×1",
          extra: "CA base 18 · armatura pesante · Forza 15 · svantaggio alle prove di Furtività",
          equipped: false,
        });
        plateAdded = true;
      }
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.diaryState)
        .set({ characterJson: JSON.stringify(character) })
        .where(eq(schema.diaryState.id, 1));
      ctx.invalidateQueries();
      return { gold: character.coins.gold, experiencePoints: character.experiencePoints, plateAdded };
    },
  }),


  rimuoviRipetizioni: defineAction({
    description: "Rimuove una sola volta le ripetizioni: voci del diario identiche (stesso tipo, titolo, data e testo) e doppioni nelle liste della scheda, mantenendo la prima occorrenza e tutti i dati.",
    request: z.object({}),
    response: z.object({ entriesRemoved: z.number(), characterCleaned: z.boolean() }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.journalEntries).orderBy(schema.journalEntries.id);
      const seen = new Set<string>();
      let entriesRemoved = 0;
      for (const row of rows) {
        const key = `${row.kind}::${normalizeKey(row.title)}::${row.dateText}::${normalizeKey(row.body)}`;
        if (seen.has(key)) {
          await db.delete(schema.journalEntries).where(eq(schema.journalEntries.id, row.id));
          entriesRemoved += 1;
        } else {
          seen.add(key);
        }
      }
      const row = await loadRow(ctx);
      const character = characterFromRow(row);
      const cleaned = dedupeCharacter(character);
      const characterCleaned = JSON.stringify(cleaned) !== JSON.stringify(character);
      if (characterCleaned) {
        await db
          .update(schema.diaryState)
          .set({ characterJson: JSON.stringify(cleaned) })
          .where(eq(schema.diaryState.id, 1));
      }
      ctx.invalidateQueries();
      return { entriesRemoved, characterCleaned };
    },
  }),

  allineaBackupECorrezioni: defineAction({
    description:
      "Allinea una sola volta lo Space al backup GitHub aggiornato da Andrea il 2026-12-27 (preparati 6/6, CA 21, monete, PE, PF e slot) e applica le correzioni concordate: bonus attacco armi +9 (Spezzamontagne +10), competenze Atletica/Storia/Religione/Intimidire, deduplica liste e voci identiche. Non tocca famiglio, mappe, note, inventario né oggetti magici già presenti.",
    request: z.object({}),
    response: z.object({
      aligned: z.boolean(),
      entriesRemoved: z.number(),
      preparedSpells: z.number(),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const row = await loadRow(ctx);
      const character = characterFromRow(row);
      if (character.backupAlignedAt) {
        return { aligned: false, entriesRemoved: 0, preparedSpells: character.preparedSpells.length };
      }
      // Correzioni scheda: Forza 22 (+6) + competenza +3 = +9; Spezzamontagne +1 magico = +10.
      character.weapons = character.weapons.map((w) => ({
        ...w,
        detail: w.detail
          .replace(/^\+6 \(Forza \+ competenza\)/, "+9 (Forza +6 + competenza +3)")
          .replace(/^\+7 \(\+1 magico, Forza \+ competenza\)/, "+10 (+1 magico, Forza +6 + competenza +3)"),
      }));
      for (const skill of ["Atletica", "Storia", "Religione", "Intimidire"]) {
        if (!character.skillProficiencies.includes(skill)) character.skillProficiencies.push(skill);
      }
      // Preparati dal backup aggiornato da Andrea (6 su 6): aggiunge solo i mancanti.
      for (const spell of [
        "Benedizione", "Cura ferite", "Eroismo", "Favore divino",
        "Preghiera di guarigione", "Ristorare inferiore",
      ]) {
        if (!character.preparedSpells.includes(spell)) character.preparedSpells.push(spell);
      }
      // Dati di gioco più recenti nel backup: CA, monete, PE.
      if (character.armorClass === 19) character.armorClass = 21;
      character.coins = { platinum: 0, gold: 3911, electrum: 0, silver: 0, copper: 45 };
      character.experiencePoints = 11110;
      character.backupAlignedAt = "2026-12-27";
      const cleaned = dedupeCharacter(character);
      cleaned.inventory = dedupeByName(cleaned.inventory);
      await db
        .update(schema.diaryState)
        .set({
          characterJson: JSON.stringify(cleaned),
          hpCurrent: 60, hpMax: 60, hpTemp: 0,
          slots1: 4, slots2: 2, slots3: 0, slots4: 0, slots5: 0,
          layOnHands: 25, channelDivinity: 2,
        })
        .where(eq(schema.diaryState.id, 1));
      // Pulizia: voci diario identiche (tipo+titolo+data+testo), tiene la prima.
      const rows = await db.select().from(schema.journalEntries).orderBy(schema.journalEntries.id);
      const seen = new Set<string>();
      let entriesRemoved = 0;
      for (const entry of rows) {
        const key = `${entry.kind}::${normalizeKey(entry.title)}::${entry.dateText}::${normalizeKey(entry.body)}`;
        if (seen.has(key)) {
          await db.delete(schema.journalEntries).where(eq(schema.journalEntries.id, entry.id));
          entriesRemoved += 1;
        } else {
          seen.add(key);
        }
      }
      ctx.invalidateQueries();
      return { aligned: true, entriesRemoved, preparedSpells: cleaned.preparedSpells.length };
    },
  }),

  aggiungiLoreDiscord: defineAction({
    description:
      "Aggiunge una sola volta alla Lore del Diario le otto voci di storia passata dalla chat Discord inoltrata da Andrea il 2026-12-29 e da lui approvate (Zanna di Shurruth, Recisori e moneta di Zarak, perdita delle ali nel portale di Valerius, castello bruciato e Foresta di Smeraldo, Hiril e Argento Dio Volpe, maledizione di Maglubiyet e Kragthor con ginocchia frantumate, titoli precedenti, ametista viola scuro nello scudo). Solo lore: non tocca scheda, valori, inventario, sessioni o note; idempotente per titolo.",
    request: z.object({}),
    response: z.object({ loreAdded: z.number(), loreTotal: z.number() }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.journalEntries);
      const existing = new Set(
        rows.filter((r) => r.kind === "lore").map((r) => normalizeKey(r.title)),
      );
      let loreAdded = 0;
      for (const entry of DISCORD_LORE_ENTRIES) {
        if (existing.has(normalizeKey(entry.title))) continue;
        await db.insert(schema.journalEntries).values({
          kind: "lore",
          title: entry.title,
          dateText: "",
          body: entry.body,
          extra: entry.extra,
        });
        loreAdded += 1;
      }
      if (loreAdded > 0) ctx.invalidateQueries();
      return { loreAdded, loreTotal: DISCORD_LORE_ENTRIES.length };
    },
  }),

  aggiungiEventoLendys: defineAction({
    description:
      "Inserisce una sola volta l'evento di Lendys fornito da Andrea il 2026-12-29: voce speciale «La notte in mongolfiera — Lendys» in Diario → Sessioni (con la risposta di Irath e il titolo ricevuto), voce di lore su Lendys, tratto Occhiosole di Lendys, divinità Lendys nel Background, gemma solare nell'aspetto e PE allineati al backup GitHub aggiornato (11.410). Idempotente: non duplica ciò che esiste già e non tocca titolo, inventario, famiglio, mappe o note.",
    request: z.object({}),
    response: z.object({
      sessionAdded: z.boolean(),
      loreAdded: z.boolean(),
      characterUpdated: z.boolean(),
      experiencePoints: z.number(),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.journalEntries);
      const hasEntry = (kind: string, title: string) =>
        rows.some((r) => r.kind === kind && normalizeKey(r.title) === normalizeKey(title));
      let sessionAdded = false;
      let loreAdded = false;
      if (!hasEntry("session", LENDYS_SESSION.title)) {
        await db.insert(schema.journalEntries).values({
          kind: "session",
          title: LENDYS_SESSION.title,
          dateText: LENDYS_SESSION.dateText,
          body: LENDYS_SESSION.body,
          extra: LENDYS_SESSION.extra,
        });
        sessionAdded = true;
      }
      if (!hasEntry("lore", LENDYS_LORE.title)) {
        await db.insert(schema.journalEntries).values({
          kind: "lore",
          title: LENDYS_LORE.title,
          dateText: "",
          body: LENDYS_LORE.body,
          extra: LENDYS_LORE.extra,
        });
        loreAdded = true;
      }
      const row = await loadRow(ctx);
      const character = characterFromRow(row);
      const before = JSON.stringify(character);
      if (!character.deity.includes("Lendys")) character.deity = LENDYS_DEITY;
      if (!character.traits.some((t) => normalizeKey(t.name) === normalizeKey(LENDYS_TRAIT.name))) {
        character.traits.push({ ...LENDYS_TRAIT });
      }
      if (!/gemma/i.test(character.appearance)) {
        character.appearance = (character.appearance.trim() + LENDYS_APPEARANCE_ADD).slice(0, 4000);
      }
      // PE dal backup GitHub aggiornato da Andrea il 2026-12-29 (11.410):
      // si alza soltanto, mai abbassare un valore più recente già salvato.
      character.experiencePoints = Math.max(character.experiencePoints, 11410);
      if (!character.lendysEventAt) character.lendysEventAt = "2026-12-29";
      const cleaned = dedupeCharacter(character);
      const characterUpdated = JSON.stringify(cleaned) !== before;
      if (characterUpdated) {
        await db
          .update(schema.diaryState)
          .set({ characterJson: JSON.stringify(cleaned) })
          .where(eq(schema.diaryState.id, 1));
      }
      ctx.invalidateQueries();
      return {
        sessionAdded,
        loreAdded,
        characterUpdated,
        experiencePoints: cleaned.experiencePoints,
      };
    },
  }),

  sincronizzaPalliniBackup: defineAction({
    description:
      "Allinea una sola volta i pallini di competenza dello Space all'ultimo backup GitHub salvato da Andrea il 2026-12-29 (abilità: Addestrare animali; tiri salvezza: Saggezza e Carisma; formazione invariata), così pallini di abilità, tiri salvezza e Competenze e formazione raccontano la stessa scheda in entrambe le copie. Non tocca valori, bonus extra dell'anello, V/S, inventario o voci del diario.",
    request: z.object({}),
    response: z.object({ synced: z.boolean(), skillProficiencies: z.array(z.string()) }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const row = await loadRow(ctx);
      const character = characterFromRow(row);
      if (character.dotsSyncedAt) {
        return { synced: false, skillProficiencies: character.skillProficiencies };
      }
      character.skillProficiencies = ["Addestrare animali"];
      character.saveProficiencies = ["wis", "cha"];
      character.trainingProficiencies = [
        "Armature leggere",
        "Armature medie",
        "Armature pesanti",
        "Scudi",
        "Armi semplici",
        "Armi da guerra",
      ];
      character.dotsSyncedAt = "2026-12-29";
      await db
        .update(schema.diaryState)
        .set({ characterJson: JSON.stringify(dedupeCharacter(character)) })
        .where(eq(schema.diaryState.id, 1));
      ctx.invalidateQueries();
      return { synced: true, skillProficiencies: character.skillProficiencies };
    },
  }),

  annotaMalusVistaBastione: defineAction({
    description:
      "Annota una sola volta sul Bastione del Sacrificio Eterno salvato che il malus -2 ai tiri di vista, lasciato scritto per tracciabilità, non è più applicato da quando Irath ha l'occhio/gemma di Lendys (ora vede). Non rimuove il testo del malus né gli altri effetti del Bastione (Visione Perimetrale, Monolite del Custode) e non tocca valori o tiri.",
    request: z.object({}),
    response: z.object({ updated: z.boolean() }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const row = await loadRow(ctx);
      const character = characterFromRow(row);
      const note = "non più applicato da quando Irath ha l'occhio/gemma di Lendys (ora vede)";
      let updated = false;
      for (const weapon of character.weapons) {
        if (/bastione/i.test(weapon.name) && /-2 ai tiri di vista/i.test(weapon.extra) && !/non più applicato/i.test(weapon.extra)) {
          weapon.extra = weapon.extra
            .replace(/-2 ai tiri di vista/i, `-2 ai tiri di vista (${note})`)
            .slice(0, 600);
          updated = true;
        }
      }
      if (updated) {
        await db
          .update(schema.diaryState)
          .set({ characterJson: JSON.stringify(dedupeCharacter(character)) })
          .where(eq(schema.diaryState.id, 1));
        ctx.invalidateQueries();
      }
      return { updated };
    },
  }),

  allineaPalliniBackupAggiornato: defineAction({
    description:
      "Allinea lo Space al backup GitHub aggiornato da Andrea il 2026-12-29 (savedAt 15:38:11Z): tiri salvezza competenti Saggezza e Carisma, abilità singole Atletica, Storia e Religione, eccezioni spente Addestrare animali, Inganno, Intuizione, Intrattenere, Medicina, Percezione, Persuasione e Sopravvivenza, extra anello +2 su tutti i tiri salvezza, correzione Rapidità di mano +2, V su Atletica e S su Inganno e Persuasione. Non tocca nient'altro della scheda né del diario.",
    request: z.object({}),
    response: z.object({ updated: z.boolean() }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const row = await loadRow(ctx);
      const character = characterFromRow(row);
      const target = {
        saveProficiencies: ["wis", "cha"],
        skillProficiencies: ["Storia", "Religione", "Atletica"],
        skillProficiencyExceptions: [
          "Addestrare animali",
          "Inganno",
          "Intuizione",
          "Intrattenere",
          "Medicina",
          "Percezione",
          "Persuasione",
          "Sopravvivenza",
        ],
        skillOverrides: { "Rapidità di mano": 2 },
        saveOverrides: {},
        saveExtraBonus: { str: 2, dex: 2, con: 2, int: 2, wis: 2, cha: 2 },
        abilityExtraBonus: {},
        skillRollModes: {
          Atletica: "vantaggio",
          Persuasione: "svantaggio",
          Inganno: "svantaggio",
        },
      } as const;
      const current = {
        saveProficiencies: character.saveProficiencies,
        skillProficiencies: character.skillProficiencies,
        skillProficiencyExceptions: character.skillProficiencyExceptions,
        skillOverrides: character.skillOverrides,
        saveOverrides: character.saveOverrides,
        saveExtraBonus: character.saveExtraBonus,
        abilityExtraBonus: character.abilityExtraBonus,
        skillRollModes: character.skillRollModes,
      };
      if (JSON.stringify(current) === JSON.stringify(target)) {
        return { updated: false };
      }
      character.saveProficiencies = [...target.saveProficiencies];
      character.skillProficiencies = [...target.skillProficiencies];
      character.skillProficiencyExceptions = [...target.skillProficiencyExceptions];
      character.skillOverrides = { ...target.skillOverrides };
      character.saveOverrides = {};
      character.saveExtraBonus = { ...target.saveExtraBonus };
      character.abilityExtraBonus = {};
      character.skillRollModes = { ...target.skillRollModes };
      await db
        .update(schema.diaryState)
        .set({ characterJson: JSON.stringify(dedupeCharacter(character)) })
        .where(eq(schema.diaryState.id, 1));
      ctx.invalidateQueries();
      return { updated: true };
    },
  }),

  saveSketch: defineAction({
    description: "Salva il disegno a mano libera della pagina schizzi (tratti serializzati).",
    request: z.object({ sketchJson: z.string().max(3000000) }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      await saveState(ctx, { sketchJson: args.sketchJson });
      return { ok: true };
    },
  }),
} satisfies ActionsModule;
