import { useRef, useState } from "react";
import {
  ChevronDown,
  Dices,
  Heart,
  Moon,
  NotebookPen,
  Shield,
  Sparkles,
  Sun,
  Swords,
  X,
} from "lucide-react";
import type { Character } from "./editable";
import {
  ABILITIES,
  PALADIN_SPELLS,
  SKILLS,
  abilityMod,
  passiveFor,
  progressionFor,
  saveBonusFor,
  signed,
  skillBonusFor,
  skillProficientFor,
  skillRollModeFor,
  type AbilityKey,
  weaponAttackFor,
} from "./paladin";
import { SPELL_DETAILS, type SpellDetail } from "./spell-details";
import { DicePage } from "./dadi";
import { parseDamageFormula, rollDice3D } from "./dadi3d";
import type { SchedaState } from "./scheda";

type Patch = Partial<Omit<SchedaState, "sketchJson">>;
type RollMode = "normale" | "vantaggio" | "svantaggio";

const CONDIZIONI = [
  "Accecato", "Affascinato", "Afferrato", "Assordato", "Avvelenato", "Concentrazione",
  "Inabile", "Incapacitato", "Invisibile", "Paralizzato", "Pietrificato", "Prono",
  "Spaventato", "Stordito", "Trattenuto",
];

function Pips({
  label,
  current,
  max,
  disabled,
  onSet,
}: {
  label: string;
  current: number;
  max: number;
  disabled: boolean;
  onSet: (value: number) => void;
}) {
  return (
    <span className="inline-flex items-center gap-2.5 pr-1" role="group" aria-label={label}>
      {Array.from({ length: max }, (_, i) => (
        <button
          key={i}
          type="button"
          disabled={disabled}
          aria-label={`${label}: ${i < current ? "disponibile" : "usato"} (${i + 1} di ${max}). Tocca per ${i < current ? "usarlo" : "ripristinarlo"}`}
          aria-pressed={i < current}
          onClick={() => onSet(i < current ? i : i + 1)}
          className={`h-5 min-h-0 w-5 shrink-0 rotate-45 border-2 transition-colors disabled:opacity-50 ${
            i < current ? "border-[#8f1d14] bg-[#b42318]" : "border-[#c9a49e] bg-white hover:bg-[#faf0ef]"
          }`}
        />
      ))}
    </span>
  );
}

/** Incantesimo effettivamente usabile in sessione: preparato scelto, sempre
 *  preparato di Giuramento/privilegio (Punizione divina, Fido destriero) o
 *  personalizzato preparato. */
type UsableSpell = {
  name: string;
  level: number; // 0 = trucchetto personalizzato
  school: string;
  summary: string;
  source: string;
  concentration: boolean;
  ritual: boolean;
  detail?: SpellDetail;
  freeCast?: "smite" | "steed";
};

function usableSpells(character: Character): UsableSpell[] {
  const prepared = new Set(character.preparedSpells);
  const list: UsableSpell[] = [];
  for (const spell of PALADIN_SPELLS) {
    const oath = spell.oathAt !== undefined && character.level >= spell.oathAt;
    const always = spell.alwaysAt !== undefined && character.level >= spell.alwaysAt;
    const chosen = prepared.has(spell.name);
    if (!chosen && !oath && !always) continue;
    const sources: string[] = [];
    if (chosen) sources.push("Preparato");
    if (oath) sources.push("Giuramento di Devozione");
    if (always) {
      sources.push(spell.name === "Trova cavalcatura" ? "Fido destriero" : "Punizione del Paladino");
    }
    list.push({
      name: spell.name,
      level: spell.level,
      school: spell.school,
      summary: spell.summary,
      source: sources.join(" · "),
      concentration: spell.concentration ?? false,
      ritual: spell.ritual ?? false,
      detail: SPELL_DETAILS[spell.name],
      freeCast:
        spell.name === "Punizione divina"
          ? "smite"
          : spell.name === "Trova cavalcatura"
            ? "steed"
            : undefined,
    });
  }
  for (const spell of character.customSpells) {
    if (!spell.prepared) continue;
    list.push({
      name: spell.name,
      level: spell.level,
      school: spell.school,
      summary: spell.notes,
      source: "Personalizzato",
      concentration: false,
      ritual: false,
    });
  }
  return list.sort((a, b) => a.level - b.level || a.name.localeCompare(b.name, "it"));
}

/** Modalità sessione (raggiungibile solo dall'Indice): tutto il necessario
 *  per giocare in una schermata — PF, slot e risorse, statistiche per i
 *  tiri, attacchi, tutti gli incantesimi usabili con lancio che consuma lo
 *  slot, condizioni e dadi digitali completi. Stessi dati salvati della scheda. */
export function SessionePage({
  state,
  character,
  busy,
  saving,
  onPatch,
  onSaveCharacter,
  onShortRest,
  onLongRest,
  onNewSession,
  onGoIncantesimi,
}: {
  state: SchedaState;
  character: Character;
  busy: boolean;
  saving: boolean;
  onPatch: (patch: Patch) => void;
  onSaveCharacter: (patch: Partial<Character>) => void;
  onShortRest: () => void;
  onLongRest: () => void;
  onNewSession: () => void;
  onGoIncantesimi: () => void;
}) {
  const [roll, setRoll] = useState("");
  const rollSeq = useRef(0);
  const [castMsg, setCastMsg] = useState("");
  const [condition, setCondition] = useState("");
  const [rollMode, setRollMode] = useState<RollMode>("normale");
  const [openSpell, setOpenSpell] = useState<string | null>(null);
  const [chosenSlot, setChosenSlot] = useState<Record<string, number>>({});
  const prog = progressionFor(character.level);
  const slots = [state.slots1, state.slots2, state.slots3, state.slots4, state.slots5];
  const slotKeys = ["slots1", "slots2", "slots3", "slots4", "slots5"] as const;
  const layMax = character.level * 5;
  const preparedMax = prog.prepared;
  const missing = Math.max(0, preparedMax - character.preparedSpells.length);
  const auraBonus = character.level >= 6 ? Math.max(1, abilityMod(character.abilities.cha)) : 0;
  const spells = usableSpells(character);
  const spellLevels = [...new Set(spells.map((s) => s.level))].sort((a, b) => a - b);

  /* Dadi 3D con fisica reale sopra la pagina; stesso avviso di sempre. */
  const d20 = (label: string, bonus: number, forcedMode?: "vantaggio" | "svantaggio" | null) => {
    // Il V/S fisso dell'abilità vince sul modo generale scelto qui sopra.
    const mode = forcedMode ?? rollMode;
    const seq = ++rollSeq.current;
    void (async () => {
      const values = await rollDice3D([{ sides: 20, count: mode === "normale" ? 1 : 2 }]);
      if (seq !== rollSeq.current) return;
      const first = values?.[0] ?? 1 + Math.floor(Math.random() * 20);
      if (mode === "normale") {
        const crit = first === 20 ? " — 20 naturale!" : first === 1 ? " — 1 naturale!" : "";
        setRoll(`${label}: 1d20 (${first}) ${signed(bonus)} = ${first + bonus}${crit}`);
        return;
      }
      const second = values?.[1] ?? 1 + Math.floor(Math.random() * 20);
      const kept = mode === "vantaggio" ? Math.max(first, second) : Math.min(first, second);
      const crit = kept === 20 ? " — 20 naturale!" : kept === 1 ? " — 1 naturale!" : "";
      setRoll(
        `${label} (${mode}): 2d20 (${first}, ${second}) tieni ${kept} ${signed(bonus)} = ${kept + bonus}${crit}`,
      );
    })();
  };
  const damageRoll = (label: string, damageText: string) => {
    const parsed = parseDamageFormula(damageText);
    if (!parsed) return;
    const seq = ++rollSeq.current;
    void (async () => {
      const values =
        (await rollDice3D(parsed.specs)) ??
        parsed.specs.flatMap((spec) =>
          Array.from({ length: spec.count }, () => 1 + Math.floor(Math.random() * spec.sides)),
        );
      if (seq !== rollSeq.current) return;
      const total = values.reduce((a, b) => a + b, 0) + parsed.modifier;
      setRoll(
        `${label}: ${parsed.formula} (${values.join(", ")})${parsed.modifier !== 0 ? ` ${signed(parsed.modifier)}` : ""} = ${total}`,
      );
    })();
  };
  const setHp = (delta: number) => {
    if (delta < 0 && state.hpTemp > 0) {
      const absorbed = Math.min(state.hpTemp, -delta);
      onPatch({
        hpTemp: state.hpTemp - absorbed,
        hpCurrent: Math.max(0, state.hpCurrent + delta + absorbed),
      });
      return;
    }
    onPatch({ hpCurrent: Math.min(state.hpMax, Math.max(0, state.hpCurrent + delta)) });
  };

  // Stessi valori della scheda, correzioni a mano (matita) incluse.
  const saveBonus = (key: AbilityKey) => saveBonusFor(character, key);
  const skillBonus = (skill: (typeof SKILLS)[number]) => skillBonusFor(character, skill);
  const passiveSense = (skillName: string, key: AbilityKey) =>
    passiveFor(character, skillName, key);

  /** Livelli di slot con cui si può lanciare l'incantesimo (anche potenziato). */
  const slotOptions = (spell: UsableSpell) =>
    [1, 2, 3, 4, 5].filter((lvl) => lvl >= spell.level && (prog.slots[lvl - 1] ?? 0) > 0);
  const defaultSlot = (spell: UsableSpell) => {
    const options = slotOptions(spell);
    return options.find((lvl) => (slots[lvl - 1] ?? 0) > 0) ?? options[0] ?? spell.level;
  };
  const slotFor = (spell: UsableSpell) => chosenSlot[spell.name] ?? defaultSlot(spell);

  const afterCast = (spell: UsableSpell, how: string) => {
    const notes: string[] = [];
    if (spell.concentration) notes.push("Richiede concentrazione.");
    if (spell.name === "Trova cavalcatura") {
      onSaveCharacter({
        familiar: {
          ...character.familiar,
          summoned: true,
          hpCurrent: character.familiar.hpCurrent > 0 ? character.familiar.hpCurrent : character.familiar.hpMax,
        },
      });
      notes.push("Destriero evocato: la sua scheda è nella tab Famiglio.");
    }
    setCastMsg(`Lanciato ${spell.name} ${how}.${notes.length ? ` ${notes.join(" ")}` : ""}`);
  };
  const castWithSlot = (spell: UsableSpell) => {
    const lvl = slotFor(spell);
    const remaining = slots[lvl - 1] ?? 0;
    if (remaining <= 0) {
      setCastMsg(
        `Nessuno slot di ${lvl}° livello rimasto per ${spell.name}: scegli un altro slot o fai un riposo lungo.`,
      );
      return;
    }
    onPatch({ [slotKeys[lvl - 1] as string]: remaining - 1 } as Patch);
    afterCast(spell, `con uno slot di ${lvl}° livello (ne restano ${remaining - 1})`);
  };
  const castFree = (spell: UsableSpell) => {
    if (spell.freeCast === "smite") onSaveCharacter({ smiteFreeUsed: true });
    if (spell.freeCast === "steed") onSaveCharacter({ steedFreeUsed: true });
    afterCast(spell, "con il lancio gratuito (1 per riposo lungo, nessuno slot consumato)");
  };
  const freeAvailable = (spell: UsableSpell) =>
    (spell.freeCast === "smite" && !character.smiteFreeUsed) ||
    (spell.freeCast === "steed" && !character.steedFreeUsed);

  const box = "rounded-[5px] border border-[#dedede] bg-white px-3.5 py-3";
  const title = "ddb-label !text-left !text-[12px]";
  const statBtn =
    "flex min-h-11 items-center justify-between gap-2 rounded border border-[#dedede] bg-white px-2.5 py-1.5 text-left hover:border-[#b42318]";

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <h1 className="ddb-cond flex items-center gap-2 text-[20px] font-bold tracking-[0.05em] uppercase">
            <Swords size={20} aria-hidden className="text-[#b42318]" /> Modalità sessione
          </h1>
          <p className="mt-0.5 text-[13.5px] text-[#6b6b6b]">
            PF, slot, statistiche, attacchi, incantesimi usabili e dadi in una schermata.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={onShortRest}
            className="ddb-cond inline-flex min-h-10 items-center gap-1.5 border border-[#b42318] px-3.5 py-2 text-[12px] font-bold tracking-wide text-[#b42318] uppercase hover:bg-[#b42318] hover:text-white disabled:opacity-50"
          >
            <Moon size={14} aria-hidden /> Riposo breve
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onLongRest}
            className="ddb-cond inline-flex min-h-10 items-center gap-1.5 bg-[#b42318] px-3.5 py-2 text-[12px] font-bold tracking-wide text-white uppercase hover:bg-[#8f1d14] disabled:opacity-50"
          >
            <Sun size={14} aria-hidden /> Riposo lungo
          </button>
          <button
            type="button"
            onClick={onNewSession}
            title="Apre il recap di oggi da compilare: si salva solo quando scrivi e salvi"
            className="ddb-cond inline-flex min-h-10 items-center gap-1.5 border border-[#ccc] px-3.5 py-2 text-[12px] font-bold tracking-wide uppercase hover:border-[#b42318] hover:text-[#b42318]"
          >
            <NotebookPen size={14} aria-hidden /> Nuova sessione
          </button>
        </div>
      </div>

      {roll && (
        <div role="status" className="flex items-center justify-between gap-3 rounded-[5px] border border-[#b42318] bg-[#fdf3f2] px-3.5 py-2.5">
          <p className="text-[17px] font-bold text-[#8f1d14]">
            <Dices size={17} aria-hidden className="mr-1.5 inline" />
            {roll}
          </p>
          <button type="button" aria-label="Chiudi risultato del tiro" onClick={() => setRoll("")} className="flex h-8 w-8 shrink-0 items-center justify-center">
            <X size={16} aria-hidden />
          </button>
        </div>
      )}
      {castMsg && (
        <div role="status" className="flex items-center justify-between gap-3 rounded-[5px] border border-[#b42318] bg-[#fdf3f2] px-3.5 py-2.5">
          <p className="text-[15.5px] font-semibold text-[#8f1d14]">
            <Sparkles size={16} aria-hidden className="mr-1.5 inline" />
            {castMsg}
          </p>
          <button type="button" aria-label="Chiudi avviso di lancio" onClick={() => setCastMsg("")} className="flex h-8 w-8 shrink-0 items-center justify-center">
            <X size={16} aria-hidden />
          </button>
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-2">
        <section aria-label="Punti Ferita e difese" className={box}>
          <h2 className={title}>
            <Heart size={13} aria-hidden className="mr-1 inline text-[#b42318]" /> Punti Ferita
          </h2>
          <p className="mt-1 flex flex-wrap items-baseline gap-x-3">
            <span className="text-[38px] leading-none font-bold">
              {state.hpCurrent}
              <span className="text-[20px] font-medium text-[#6b6b6b]"> / {state.hpMax}</span>
            </span>
            {state.hpTemp > 0 && <span className="text-[15px] font-semibold text-[#8f1d14]">+{state.hpTemp} temporanei</span>}
            <span className="ml-auto inline-flex items-center gap-1.5 text-[15px] font-semibold">
              <Shield size={16} aria-hidden className="text-[#b42318]" /> CA {character.armorClass}
              <span className="font-normal text-[#6b6b6b]">· Iniziativa {signed(character.initiative)}</span>
            </span>
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {[-10, -5, -1, 1, 5, 10].map((delta) => (
              <button
                key={delta}
                type="button"
                disabled={busy}
                aria-label={`${delta < 0 ? "Danni" : "Guarigione"} ${Math.abs(delta)} PF`}
                onClick={() => setHp(delta)}
                className={`min-h-10 min-w-12 rounded border px-2 text-[15px] font-bold disabled:opacity-50 ${
                  delta < 0
                    ? "border-[#e3c7c3] text-[#8f1d14] hover:border-[#b42318]"
                    : "border-[#cfe0c0] text-[#4c7a34] hover:border-[#7aa95c]"
                }`}
              >
                {delta > 0 ? `+${delta}` : `−${Math.abs(delta)}`}
              </button>
            ))}
            <button
              type="button"
              disabled={busy}
              onClick={() => onPatch({ hpTemp: state.hpTemp + 5 })}
              className="min-h-10 rounded border border-[#dedede] px-2.5 text-[13.5px] font-semibold hover:border-[#b42318] disabled:opacity-50"
            >
              +5 PF temp.
            </button>
            {state.hpTemp > 0 && (
              <button
                type="button"
                disabled={busy}
                onClick={() => onPatch({ hpTemp: 0 })}
                className="min-h-10 rounded border border-[#dedede] px-2.5 text-[13.5px] font-semibold hover:border-[#b42318] disabled:opacity-50"
              >
                Azzera temp.
              </button>
            )}
          </div>
          <div className="mt-3">
            <h3 className={title}>Condizioni attive</h3>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              {character.conditions.map((c) => (
                <button
                  key={c}
                  type="button"
                  disabled={saving}
                  aria-label={`Rimuovi la condizione ${c}`}
                  onClick={() =>
                    onSaveCharacter({ conditions: character.conditions.filter((x) => x !== c) })
                  }
                  className="inline-flex min-h-9 items-center gap-1 rounded-full bg-[#b42318] px-3 py-1 text-[13.5px] font-semibold text-white disabled:opacity-50"
                >
                  {c} <X size={13} aria-hidden />
                </button>
              ))}
              {character.conditions.length === 0 && (
                <span className="text-[14px] text-[#6b6b6b]">Nessuna condizione attiva.</span>
              )}
            </div>
            <div className="mt-2 flex gap-1.5">
              <input
                aria-label="Aggiungi una condizione"
                list="sessione-condizioni"
                value={condition}
                maxLength={60}
                placeholder="Aggiungi condizione…"
                onChange={(e) => setCondition(e.target.value)}
                className="min-h-10 min-w-0 flex-1 border border-[#d9d9d9] bg-white px-2.5 text-[15px] outline-none focus:border-[#b42318]"
              />
              <datalist id="sessione-condizioni">
                {CONDIZIONI.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
              <button
                type="button"
                disabled={saving || !condition.trim()}
                onClick={() => {
                  const value = condition.trim();
                  if (value && !character.conditions.includes(value)) {
                    onSaveCharacter({ conditions: [...character.conditions, value] });
                  }
                  setCondition("");
                }}
                className="ddb-cond min-h-10 bg-[#b42318] px-4 text-[12px] font-bold tracking-wide text-white uppercase hover:bg-[#8f1d14] disabled:opacity-50"
              >
                Aggiungi
              </button>
            </div>
          </div>
        </section>

        <section aria-label="Slot e risorse" className={box}>
          <h2 className={title}>
            <Sparkles size={13} aria-hidden className="mr-1 inline text-[#b42318]" /> Slot e risorse
          </h2>
          <ul className="mt-2 space-y-2.5">
            {slots.map((current, i) =>
              (prog.slots[i] ?? 0) > 0 ? (
                <li key={i} className="flex items-center justify-between gap-3">
                  <span className="text-[15px] font-semibold">
                    Slot {i + 1}° livello{" "}
                    <span className="font-normal text-[#6b6b6b]">
                      ({current}/{prog.slots[i]})
                    </span>
                  </span>
                  <Pips
                    label={`Slot di ${i + 1}° livello`}
                    current={current}
                    max={prog.slots[i] ?? 0}
                    disabled={busy}
                    onSet={(value) => onPatch({ [slotKeys[i] as string]: value } as Patch)}
                  />
                </li>
              ) : null,
            )}
            {prog.channel > 0 && (
              <li className="flex items-center justify-between gap-3 border-t border-[#f0e2e0] pt-2.5">
                <span className="text-[15px] font-semibold">
                  Incanalare Divinità{" "}
                  <span className="font-normal text-[#6b6b6b]">
                    ({state.channelDivinity}/{prog.channel})
                  </span>
                </span>
                <Pips
                  label="Usi di Incanalare Divinità"
                  current={state.channelDivinity}
                  max={prog.channel}
                  disabled={busy}
                  onSet={(value) => onPatch({ channelDivinity: value })}
                />
              </li>
            )}
            <li className="flex flex-wrap items-center justify-between gap-3 border-t border-[#f0e2e0] pt-2.5">
              <span className="text-[15px] font-semibold">
                Imposizione delle Mani{" "}
                <span className="font-normal text-[#6b6b6b]">
                  ({state.layOnHands}/{layMax} PF)
                </span>
              </span>
              <span className="inline-flex gap-1.5">
                {[-10, -5, -1, 1, 5].map((delta) => (
                  <button
                    key={delta}
                    type="button"
                    disabled={busy}
                    aria-label={`${delta < 0 ? "Usa" : "Recupera"} ${Math.abs(delta)} PF di Imposizione delle Mani`}
                    onClick={() =>
                      onPatch({ layOnHands: Math.min(layMax, Math.max(0, state.layOnHands + delta)) })
                    }
                    className="min-h-9 min-w-10 rounded border border-[#dedede] px-1.5 text-[14px] font-bold hover:border-[#b42318] disabled:opacity-50"
                  >
                    {delta > 0 ? `+${delta}` : `−${Math.abs(delta)}`}
                  </button>
                ))}
              </span>
            </li>
          </ul>
          <p className="mt-2.5 text-[13px] text-[#6b6b6b]">
            Tocca un rombo per usare o ripristinare slot e Incanalare. Tutto si salva da solo.
          </p>
        </section>
      </div>

      {/* Statistiche per i tiri: tutto cliccabile, con vantaggio/svantaggio */}
      <section aria-label="Statistiche per i tiri" className={box}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className={title}>Statistiche per i tiri — tocca per tirare 1d20</h2>
          <div className="flex gap-1" role="group" aria-label="Vantaggio o svantaggio per i tiri di questa schermata">
            {(
              [
                ["normale", "Normale"],
                ["vantaggio", "Vantaggio"],
                ["svantaggio", "Svantaggio"],
              ] as [RollMode, string][]
            ).map(([value, text]) => (
              <button
                key={value}
                type="button"
                aria-pressed={rollMode === value}
                onClick={() => setRollMode(value)}
                className={`ddb-cond min-h-9 rounded-sm px-2.5 py-1.5 text-[11.5px] font-bold tracking-[0.04em] uppercase ${
                  rollMode === value ? "bg-[#b42318] text-white" : "bg-[#eeeeee] text-[#555] hover:bg-[#e2e2e2]"
                }`}
              >
                {text}
              </button>
            ))}
          </div>
        </div>

        <ul className="mt-2.5 flex flex-wrap gap-1.5" aria-label="Valori chiave">
          <li className="inline-flex min-h-10 items-center gap-1.5 rounded border border-[#e3c7c3] bg-[#fdf9f8] px-3 text-[14px] font-semibold">
            <Shield size={15} aria-hidden className="text-[#b42318]" /> CA {character.armorClass}
            {character.armorNote ? <span className="font-normal text-[#6b6b6b]">({character.armorNote})</span> : null}
          </li>
          <li>
            <button type="button" onClick={() => d20("Iniziativa", character.initiative)} aria-label={`Tira iniziativa: 1d20 ${signed(character.initiative)}`} className={`${statBtn} !min-h-10`}>
              <span className="text-[14px] font-semibold">Iniziativa</span>
              <span className="text-[15px] font-bold text-[#8f1d14]">{signed(character.initiative)}</span>
            </button>
          </li>
          <li className="inline-flex min-h-10 items-center rounded border border-[#dedede] bg-white px-3 text-[14px] font-semibold">
            Velocità {character.speed}
          </li>
          <li className="inline-flex min-h-10 items-center rounded border border-[#dedede] bg-white px-3 text-[14px] font-semibold">
            Competenza {signed(character.proficiencyBonus)}
          </li>
          <li className="inline-flex min-h-10 items-center rounded border border-[#dedede] bg-white px-3 text-[14px] font-semibold">
            Percezione passiva {passiveSense("Percezione", "wis")}
          </li>
          <li className="inline-flex min-h-10 items-center rounded border border-[#dedede] bg-white px-3 text-[14px] font-semibold">
            Indagine passiva {passiveSense("Indagare", "int")} · Intuizione passiva {passiveSense("Intuizione", "wis")}
          </li>
          <li className="inline-flex min-h-10 items-center rounded border border-[#e3c7c3] bg-[#fdf9f8] px-3 text-[14px] font-semibold">
            CD incantesimi {character.spellSaveDc}
          </li>
          <li>
            <button type="button" onClick={() => d20("Attacco con incantesimo", character.spellAttackBonus)} aria-label={`Tira attacco con incantesimo: 1d20 ${signed(character.spellAttackBonus)}`} className={`${statBtn} !min-h-10`}>
              <span className="text-[14px] font-semibold">Attacco incantesimo</span>
              <span className="text-[15px] font-bold text-[#8f1d14]">{signed(character.spellAttackBonus)}</span>
            </button>
          </li>
        </ul>

        <h3 className={`${title} mt-3.5`}>Caratteristiche (prove)</h3>
        <div className="mt-1.5 grid grid-cols-3 gap-1.5 min-[820px]:grid-cols-6">
          {ABILITIES.map((a) => {
            const score = character.abilities[a.key];
            const mod = abilityMod(score);
            return (
              <button
                key={a.key}
                type="button"
                aria-label={`Tira una prova di ${a.name}: 1d20 ${signed(mod)}`}
                onClick={() => d20(`Prova di ${a.name}`, mod)}
                className="rounded border border-[#dedede] bg-white px-2 py-2 text-center hover:border-[#b42318]"
              >
                <span className="ddb-label block !text-[10px]">{a.name}</span>
                <span className="block text-[22px] leading-tight font-bold">{signed(mod)}</span>
                <span className="block text-[12.5px] text-[#6b6b6b]">punteggio {score}</span>
              </button>
            );
          })}
        </div>

        <h3 className={`${title} mt-3.5`}>
          Tiri salvezza{auraBonus > 0 ? ` (Aura di protezione ${signed(auraBonus)} inclusa)` : ""}
        </h3>
        <div className="mt-1.5 grid grid-cols-2 gap-1.5 min-[640px]:grid-cols-3 min-[1024px]:grid-cols-6">
          {ABILITIES.map((a) => {
            const bonus = saveBonus(a.key);
            const proficient = character.saveProficiencies.includes(a.key);
            return (
              <button
                key={a.key}
                type="button"
                aria-label={`Tira il tiro salvezza di ${a.name}: 1d20 ${signed(bonus)}${proficient ? ", con competenza" : ""}`}
                onClick={() => d20(`Tiro salvezza di ${a.name}`, bonus)}
                className={statBtn}
              >
                <span className="flex min-w-0 items-center gap-1.5 text-[13.5px] font-semibold">
                  <span aria-hidden className={`h-2.5 w-2.5 shrink-0 rotate-45 border ${proficient ? "border-[#8f1d14] bg-[#b42318]" : "border-[#c9a49e] bg-white"}`} />
                  <span className="truncate">{a.short}</span>
                </span>
                <span className="text-[15px] font-bold text-[#8f1d14]">{signed(bonus)}</span>
              </button>
            );
          })}
        </div>

        <h3 className={`${title} mt-3.5`}>Abilità</h3>
        <div className="mt-1.5 grid grid-cols-1 gap-1.5 min-[560px]:grid-cols-2 min-[1024px]:grid-cols-3">
          {SKILLS.map((skill) => {
            const bonus = skillBonus(skill);
            const proficient = skillProficientFor(character, skill);
            const mode = skillRollModeFor(character, skill.name);
            const short = ABILITIES.find((a) => a.key === skill.ability)?.short ?? "";
            return (
              <button
                key={skill.name}
                type="button"
                aria-label={`Tira una prova di ${skill.name}: ${mode ? `2d20 con ${mode}` : "1d20"} ${signed(bonus)}${proficient ? ", con competenza" : ""}`}
                onClick={() => d20(`Prova di ${skill.name}`, bonus, mode)}
                className={statBtn}
              >
                <span className="flex min-w-0 items-center gap-1.5 text-[14px] font-medium">
                  <span aria-hidden className={`h-2.5 w-2.5 shrink-0 rotate-45 border ${proficient ? "border-[#8f1d14] bg-[#b42318]" : "border-[#c9a49e] bg-white"}`} />
                  <span className="truncate">{skill.name}</span>
                  {mode && (
                    <span
                      aria-hidden
                      className={`ddb-cond inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-sm px-1 text-[11px] font-bold text-white ${mode === "vantaggio" ? "bg-[#2e7d32]" : "bg-[#b42318]"}`}
                    >
                      {mode === "vantaggio" ? "V" : "S"}
                    </span>
                  )}
                  <span className="shrink-0 text-[11.5px] font-bold tracking-wide text-[#9a9a9a]">{short}</span>
                </span>
                <span className="text-[15px] font-bold text-[#8f1d14]">{signed(bonus)}</span>
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-[13px] text-[#6b6b6b]">
          Il rombo pieno indica la competenza. Vantaggio e svantaggio qui sopra valgono per
          caratteristiche, tiri salvezza, abilità e attacchi di questa schermata; il badge
          V/S di un'abilità (dalla scheda) vince sul modo generale per quella prova.
        </p>
      </section>

      <section aria-label="Attacchi" className={box}>
        <h2 className={title}>Attacchi — tocca per tirare 1d20</h2>
        <ul className="mt-1.5 grid gap-x-6 min-[820px]:grid-cols-2">
          {character.weapons.map((weapon) => {
            const attack = weaponAttackFor(character, weapon);
            const bonus = attack?.bonus ?? null;
            const damage = weapon.extra.replace(/^danno\s*/i, "").split("·")[0]?.trim() || "";
            return (
              <li key={weapon.id} className="flex items-center gap-2 border-b border-[#f0e2e0] last:border-b-0 min-[820px]:[&:nth-last-child(2)]:border-b-0">
                <button
                  type="button"
                  disabled={bonus === null}
                  aria-label={
                    bonus === null
                      ? `${weapon.name}: ${weapon.detail}`
                      : `Tira per colpire con ${weapon.name}, bonus ${signed(bonus)}`
                  }
                  onClick={() => bonus !== null && d20(weapon.name, bonus)}
                  className="flex min-w-0 flex-1 items-center gap-3 py-2 text-left disabled:cursor-default"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15.5px] font-semibold">{weapon.name}</span>
                    <span className="block text-[13px] text-[#6b6b6b]">{weapon.extra}</span>
                  </span>
                  <span className="max-w-28 shrink-0 rounded border border-[#e3c7c3] bg-[#fdf9f8] px-2.5 py-1 text-right text-[15px] font-bold break-words text-[#8f1d14]">
                    {bonus === null
                      ? (weapon.detail.match(/CD\s*\d+/)?.[0] ?? weapon.detail)
                      : signed(bonus)}
                  </span>
                </button>
                {parseDamageFormula(damage) && (
                  <button
                    type="button"
                    aria-label={`Tira i danni di ${weapon.name}: ${damage}`}
                    onClick={() => damageRoll(`Danni: ${weapon.name}`, damage)}
                    className="shrink-0 rounded border border-[#d9d9d9] bg-[#fafafa] px-2 py-1 text-[13px] break-words hover:border-[#b42318] hover:text-[#b42318]"
                  >
                    {damage}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {/* Tutti gli incantesimi usabili: preparati + sempre preparati */}
      <section aria-label="Incantesimi usabili" className={box}>
        <h2 className={title}>
          <Sparkles size={13} aria-hidden className="mr-1 inline text-[#b42318]" />
          Incantesimi usabili ({spells.length}) — preparati {character.preparedSpells.length}/{preparedMax} più sempre preparati
        </h2>
        <p className="mt-1 text-[13.5px] text-[#6b6b6b]">
          CD incantesimi {character.spellSaveDc} · attacco incantesimo {signed(character.spellAttackBonus)}.
          «Lancia» consuma lo slot scelto (puoi potenziarlo con uno slot più alto); i lanci
          gratuiti di Punizione divina e Trova cavalcatura sono segnati a parte.
        </p>
        {missing > 0 && (
          <p role="status" className="mt-2 rounded border border-[#e8c87a] bg-[#fdf6e0] px-2.5 py-2 text-[14px] font-semibold text-[#7a5a00]">
            Ti {missing === 1 ? "manca" : "mancano"} {missing}{" "}
            {missing === 1 ? "incantesimo" : "incantesimi"} da preparare:{" "}
            <button type="button" onClick={onGoIncantesimi} className="underline">
              scegli nella scheda Incantesimi
            </button>
            .
          </p>
        )}
        {spells.length === 0 && (
          <p className="mt-2 text-[14.5px] text-[#6b6b6b]">
            Nessun incantesimo preparato:{" "}
            <button type="button" onClick={onGoIncantesimi} className="font-semibold text-[#b42318] underline">
              preparali nella scheda Incantesimi
            </button>
            .
          </p>
        )}
        {spellLevels.map((level) => (
          <div key={level} className="mt-3.5">
            <h3 className="ddb-label !text-left !text-[11.5px] !text-[#b42318]">
              {level === 0 ? "Trucchetti" : `Incantesimi di ${level}° livello`}
              {level > 0 && (prog.slots[level - 1] ?? 0) > 0
                ? ` · slot rimasti ${slots[level - 1] ?? 0}/${prog.slots[level - 1]}`
                : ""}
            </h3>
            <ul className="mt-1.5 grid gap-2 min-[820px]:grid-cols-2">
              {spells
                .filter((s) => s.level === level)
                .map((spell) => {
                  const open = openSpell === spell.name;
                  const options = slotOptions(spell);
                  const selected = slotFor(spell);
                  const flags = [
                    spell.concentration ? "Concentrazione" : "",
                    spell.ritual ? "Rituale" : "",
                  ].filter(Boolean);
                  return (
                    <li key={spell.name} className="rounded border border-[#e7e7e7] bg-white px-3 py-2.5">
                      <div className="flex items-start gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="text-[15.5px] leading-snug font-semibold">
                            {spell.name}
                            <span className="ml-2 align-middle text-[11px] font-bold tracking-[0.06em] text-[#b42318] uppercase">
                              {spell.level === 0 ? "trucchetto" : `${spell.level}° liv.`}
                            </span>
                          </p>
                          <p className="mt-0.5 text-[12.5px] font-semibold tracking-wide text-[#6b6b6b] uppercase">
                            {spell.source}
                            {spell.school ? ` · ${spell.school}` : ""}
                            {flags.length ? ` · ${flags.join(" · ")}` : ""}
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-expanded={open}
                          aria-label={`${open ? "Chiudi" : "Apri"} i dettagli di ${spell.name}`}
                          onClick={() => setOpenSpell(open ? null : spell.name)}
                          className="ddb-cond inline-flex min-h-9 shrink-0 items-center gap-1 border border-[#ccc] px-2.5 py-1 text-[11px] font-bold tracking-wide uppercase hover:border-[#b42318] hover:text-[#b42318]"
                        >
                          Dettagli
                          <ChevronDown size={13} aria-hidden className={open ? "rotate-180" : ""} />
                        </button>
                      </div>
                      {spell.summary && (
                        <p className="mt-1 text-[13.5px] leading-relaxed text-[#444]">{spell.summary}</p>
                      )}
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        {spell.level === 0 ? (
                          <button
                            type="button"
                            disabled={busy || saving}
                            aria-label={`Lancia ${spell.name} (trucchetto, senza slot)`}
                            onClick={() => afterCast(spell, "come trucchetto, senza slot")}
                            className="ddb-cond min-h-10 bg-[#b42318] px-4 py-2 text-[12px] font-bold tracking-wide text-white uppercase hover:bg-[#8f1d14] disabled:opacity-50"
                          >
                            Lancia
                          </button>
                        ) : (
                          <>
                            <span className="text-[12.5px] font-semibold text-[#6b6b6b]">Slot:</span>
                            {options.map((lvl) => {
                              const remaining = slots[lvl - 1] ?? 0;
                              return (
                                <button
                                  key={lvl}
                                  type="button"
                                  aria-pressed={selected === lvl}
                                  aria-label={`Usa uno slot di ${lvl}° livello per ${spell.name} (${remaining} rimasti)`}
                                  onClick={() => setChosenSlot((prev) => ({ ...prev, [spell.name]: lvl }))}
                                  className={`min-h-10 min-w-11 rounded border px-2 text-[13.5px] font-bold ${
                                    selected === lvl
                                      ? "border-[#b42318] bg-[#b42318] text-white"
                                      : remaining > 0
                                        ? "border-[#dedede] bg-white hover:border-[#b42318]"
                                        : "border-[#e7e7e7] bg-[#f4f4f4] text-[#b5b5b5]"
                                  }`}
                                >
                                  {lvl}° ({remaining})
                                </button>
                              );
                            })}
                            <button
                              type="button"
                              disabled={busy || saving}
                              aria-label={`Lancia ${spell.name} con uno slot di ${selected}° livello`}
                              onClick={() => castWithSlot(spell)}
                              className="ddb-cond min-h-10 bg-[#b42318] px-4 py-2 text-[12px] font-bold tracking-wide text-white uppercase hover:bg-[#8f1d14] disabled:opacity-50"
                            >
                              Lancia
                            </button>
                          </>
                        )}
                        {spell.freeCast && (
                          <button
                            type="button"
                            disabled={busy || saving || !freeAvailable(spell)}
                            aria-label={
                              freeAvailable(spell)
                                ? `Lancia ${spell.name} gratis, senza consumare slot (1 per riposo lungo)`
                                : `Lancio gratuito di ${spell.name} già usato: si ripristina con un riposo lungo`
                            }
                            onClick={() => castFree(spell)}
                            className="ddb-cond min-h-10 border border-[#b42318] px-3 py-2 text-[11.5px] font-bold tracking-wide text-[#b42318] uppercase hover:bg-[#b42318] hover:text-white disabled:border-[#ccc] disabled:text-[#b5b5b5] disabled:hover:bg-transparent"
                          >
                            {freeAvailable(spell) ? "Lancia gratis" : "Gratis usato"}
                          </button>
                        )}
                        {spell.ritual && (
                          <button
                            type="button"
                            disabled={busy || saving}
                            aria-label={`Lancia ${spell.name} come rituale, senza consumare slot`}
                            onClick={() => afterCast(spell, "come rituale, senza consumare slot")}
                            className="ddb-cond min-h-10 border border-[#ccc] px-3 py-2 text-[11.5px] font-bold tracking-wide uppercase hover:border-[#b42318] hover:text-[#b42318] disabled:opacity-50"
                          >
                            Rituale
                          </button>
                        )}
                      </div>
                      {open && spell.detail && (
                        <dl className="mt-2.5 space-y-1.5 border-t border-[#f0e2e0] pt-2.5 text-[13.5px] leading-relaxed">
                          {(
                            [
                              ["Tempo di lancio", spell.detail.castingTime],
                              ["Gittata", spell.detail.range],
                              ["Componenti", spell.detail.components],
                              ["Durata", spell.detail.duration],
                              ["Tiro salvezza / attacco", spell.detail.save],
                              ["Effetto", spell.detail.effect],
                              ["Con slot superiore", spell.detail.upcast],
                            ] as [string, string][]
                          ).map(([label, value]) => (
                            <div key={label}>
                              <dt className="ddb-label !text-left !text-[10.5px]">{label}</dt>
                              <dd className="text-[#333]">{value}</dd>
                            </div>
                          ))}
                        </dl>
                      )}
                      {open && !spell.detail && (
                        <p className="mt-2.5 border-t border-[#f0e2e0] pt-2.5 text-[13.5px] text-[#6b6b6b]">
                          Incantesimo personalizzato: i dettagli sono nelle note qui sopra e nella
                          scheda Incantesimi.
                        </p>
                      )}
                    </li>
                  );
                })}
            </ul>
          </div>
        ))}
      </section>

      {/* Dadi digitali completi, senza uscire dalla modalità sessione */}
      <section aria-label="Dadi digitali" className={box}>
        <h2 className={`${title} mb-2.5`}>
          <Dices size={13} aria-hidden className="mr-1 inline text-[#b42318]" /> Dadi digitali
        </h2>
        <DicePage character={character} embedded />
      </section>
    </div>
  );
}
