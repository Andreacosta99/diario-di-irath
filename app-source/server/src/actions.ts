import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { desc, eq } from "drizzle-orm";
import * as schema from "./schema";
import { INVENTORY_DEFAULT, LORE_ENTRIES, PARTY_ENTRIES, SESSION_ENTRIES, TITLE_DEFAULT } from "./contenuti";

const kindSchema = z.enum(["session", "lore", "party", "note"]);
const themeSchema = z.enum(["pergamena", "cremisi", "nero"]);

const entrySchema = z.object({
  id: z.number(),
  kind: kindSchema,
  title: z.string(),
  dateText: z.string(),
  body: z.string(),
  extra: z.string(),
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
  inventory: z.array(inventoryItemSchema).max(200).default(INVENTORY_DEFAULT),
  magicItems: z.array(magicItemStateSchema).max(40).default([]),
});

type Character = z.infer<typeof characterSchema>;

const item = (id: string, name: string, detail = "", extra = "") => ({ id, name, detail, extra, equipped: false });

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
  armorClass: 19,
  armorNote: "con scudo",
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
    item("w1", "Bastione del Sacrificio Eterno", "+6 (Forza + competenza)", "Danno 1d10 + 1d4 · -2 ai tiri di vista; nemici senza Vantaggio contro Irath/alleati entro 1,5 m; Monolite del Custode 1/riposo lungo"),
    item("w2", "L'Astro di Ghiaccio Ardente", "+6 (Forza + competenza)", "Danno 1d8 + 1d6 freddo · Punizione Divina convertibile in freddo (velocità -3 m); Rancore di Shurruth 1/riposo breve"),
    item("w5", "Spezzamontagne di Granito Primordiale", "+7 (+1 magico, Forza + competenza)", "Danno 2d6 contundenti +1 · Pesante, due mani; critico: TS Forza CD 14 o Prono entro 1,5 m; a due mani +1 CA"),
    item("w3", "Artigli retrattili", "+6 (Forza + competenza)", "Danno 1d4 taglienti"),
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
  preparedSpells: ["Benedizione", "Cura ferite", "Eroismo", "Favore divino"],
  inspiration: false,
  deathSaves: { successes: 0, failures: 0 },
  // Tiri salvezza competenti del paladino: Saggezza e Carisma. Abilità: pallini da segnare a mano.
  saveProficiencies: ["wis", "cha"],
  skillProficiencies: [],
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
  experiencePoints: 11110,
  levelNews: null,
  title: TITLE_DEFAULT,
  inventory: INVENTORY_DEFAULT,
  magicItems: [],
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
    trainingProficiencies: [...new Set(character.trainingProficiencies)],
  };
}

async function loadRow(ctx: Ctx) {
  const db = ctx.db<typeof schema>();
  const rows = await db.select().from(schema.diaryState).where(eq(schema.diaryState.id, 1));
  const row = rows[0];
  if (!row) {
    await db.insert(schema.diaryState).values({ id: 1, ...DEFAULT_STATE, characterJson: "" });
    return { ...DEFAULT_STATE, characterJson: "" };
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
        entries: rows.map((r) => ({
          id: r.id,
          kind: r.kind,
          title: r.title,
          dateText: r.dateText,
          body: r.body,
          extra: r.extra,
          createdAt: r.createdAt.toISOString(),
          updatedAt: r.updatedAt.toISOString(),
        })),
        state: stateFromRow(row),
        character: characterFromRow(row),
      };
    },
  }),

  saveEntry: defineAction({
    description: "Crea o aggiorna una voce del diario: recap di sessione, lore/luogo, personaggio del party o nota libera.",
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
      await db.delete(schema.journalEntries).where(eq(schema.journalEntries.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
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
        deathSaves: { successes: 0, failures: 0 },
        // Cariche degli oggetti magici: riposo lungo ricarica tutto (anche il breve).
        magicItems: character.magicItems.map((m) => ({ ...m, chargesUsed: 0 })),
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
          detail: "+7 (+1 magico, Forza + competenza)",
          extra: "Danno 2d6 contundenti +1 · Pesante, due mani; critico: TS Forza CD 14 o Prono entro 1,5 m; a due mani +1 CA",
        });
        characterUpdated = true;
      }
      // Note aggiornate per Bastione e Astro, senza cancellare modifiche di Andrea.
      for (const weapon of character.weapons) {
        if (/bastione/i.test(weapon.name) && !/monolite/i.test(weapon.extra)) {
          weapon.extra = `${weapon.extra} · -2 ai tiri di vista; nemici senza Vantaggio contro Irath/alleati entro 1,5 m; Monolite del Custode 1/riposo lungo`.slice(0, 600);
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
