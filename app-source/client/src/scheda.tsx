import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import {
  BookOpen,
  ChevronDown,
  Dices,
  Flame,
  Moon,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Shield,
  Star,
  Swords,
  TrendingUp,
  X,
} from "lucide-react";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import type { ApiResponse } from "./api";
import { api } from "./api";
import portraitImage from "./assets/irath-ritratto.jpg";
import { InventorySection, MAGIC_CATALOG, TitleSection } from "./contenuti";
import { FamiliarTab } from "./famiglio";
import bgImage from "./assets/scheda-bg.webp";
import {
  CharacterForm,
  Diamond,
  SearchFilterHeading,
  InlineNumber,
  InlineText,
  ListEditor,
  ProfDot,
  SectionHelp,
  SpellsSection,
  type Character,
} from "./editable";
import {
  PALADIN_SPELLS,
  abilityMod,
  computedSaveBonus,
  computedSkillBonus,
  formatXp,
  levelChanges,
  passiveFor,
  progressionFor,
  saveBonusFor,
  saveBreakdownFor,
  signed,
  skillBonusFor,
  skillProficientFor,
  toggleSaveProficiency,
  abilityExtraFor,
  skillProficiencyFromAbility,
  skillRollModeFor,
  toggleSkillProficiency,
  unlockAt,
  xpForLevel,
  weaponAttackFor,
  weaponDamageFor,
  weaponSpecialtyDefault,
  weaponSpecialtyHelp,
} from "./paladin";
import { TopBar, type NavPage } from "./topbar";
import { parseDamageFormula, rollDice3D } from "./dadi3d";

const FIELDS = actionFields<typeof Actions>();

type Diary = ApiResponse<typeof api, "getDiary">;
export type SchedaState = Diary["state"];
type Patch = Partial<Omit<SchedaState, "sketchJson">>;
type TabId = "azioni" | "incantesimi" | "inventario" | "famiglio" | "caratteristiche" | "background" | "note" | "extra" | "riposi";
export type SchedaTabId = TabId;

/* Etichette corte e in linea: tutte le tab stanno in una riga sola, senza
   slide orizzontale (griglia .scheda-tablist in theme.css). Il nome intero
   resta nell'aria-label. */
const TABS: { id: TabId; label: string; ariaLabel?: string }[] = [
  { id: "azioni", label: "Azioni" },
  { id: "incantesimi", label: "Incantesimi" },
  { id: "inventario", label: "Inventario" },
  { id: "famiglio", label: "Famiglio" },
  { id: "caratteristiche", label: "Tratti", ariaLabel: "Caratteristiche e tratti" },
  { id: "background", label: "Background" },
  { id: "note", label: "Note" },
  { id: "extra", label: "Extra", ariaLabel: "Contenuti extra" },
  { id: "riposi", label: "Riposi", ariaLabel: "Riposi: riposo breve e riposo lungo" },
];

const ABILITIES = [
  { key: "str", name: "Forza", short: "FOR" },
  { key: "dex", name: "Destrezza", short: "DES" },
  { key: "con", name: "Costituzione", short: "COS" },
  { key: "int", name: "Intelligenza", short: "INT" },
  { key: "wis", name: "Saggezza", short: "SAG" },
  { key: "cha", name: "Carisma", short: "CAR" },
] as const;
type AbilityKey = (typeof ABILITIES)[number]["key"];

const SKILLS: { name: string; ability: AbilityKey }[] = [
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

const CONDITION_SUGGESTIONS = [
  "Accecato", "Affascinato", "Afferrato", "Assordato", "Avvelenato", "Concentrazione",
  "Inabile", "Incapacitato", "Invisibile", "Paralizzato", "Pietrificato", "Prono",
  "Spaventato", "Stordito", "Trattenuto", "Svenuto",
];

type Roll = {
  label: string;
  die: number;
  dice?: [number, number];
  mode?: "vantaggio" | "svantaggio";
  bonus: number;
  total: number;
  /** Solo tiri di danno: formula e dadi usciti, stesso alert. */
  formula?: string;
  diceValues?: number[];
  breakdown?: string;
};


/** Box con scorrimento interno e slider sempre visibile e trascinabile
 *  (mouse e touch); da tastiera si scorre con la regione focusabile. */
function ScrollBox({
  className = "",
  innerClassName = "",
  label,
  children,
}: {
  className?: string;
  innerClassName?: string;
  label: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = useState<{ top: number; height: number; visible: boolean }>({
    top: 0,
    height: 0,
    visible: false,
  });
  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const { scrollTop, scrollHeight, clientHeight } = el;
    const visible = scrollHeight > clientHeight + 1;
    const trackH = Math.max(0, clientHeight - 8);
    const height = visible ? Math.max(28, (trackH * clientHeight) / scrollHeight) : 0;
    const top = visible ? ((trackH - height) * scrollTop) / (scrollHeight - clientHeight) : 0;
    setThumb((prev) =>
      prev.visible === visible && Math.abs(prev.top - top) < 0.5 && Math.abs(prev.height - height) < 0.5
        ? prev
        : { top, height, visible },
    );
  }, []);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    for (const child of Array.from(el.children)) ro.observe(child);
    el.addEventListener("scroll", update, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", update);
    };
  }, [update, children]);

  const dragThumb = (event: ReactPointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    event.preventDefault();
    event.stopPropagation();
    const startY = event.clientY;
    const startScroll = el.scrollTop;
    const trackH = Math.max(1, el.clientHeight - 8 - thumb.height);
    const range = el.scrollHeight - el.clientHeight;
    const move = (e: PointerEvent) => {
      el.scrollTop = startScroll + ((e.clientY - startY) * range) / trackH;
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };
  const clickTrack = (event: ReactPointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientY - rect.top) / rect.height;
    el.scrollTo({ top: ratio * (el.scrollHeight - el.clientHeight), behavior: "smooth" });
  };

  return (
    <div className={`scrollbox ${className}`}>
      <div ref={ref} className={`box-scroll ${innerClassName}`} tabIndex={0} role="region" aria-label={label}>
        {children}
      </div>
      {thumb.visible && (
        <div className="scrollbox-track" aria-hidden onPointerDown={clickTrack}>
          <div
            className="scrollbox-thumb"
            style={{ top: thumb.top, height: thumb.height }}
            onPointerDown={dragThumb}
          />
        </div>
      )}
    </div>
  );
}

export function SchedaPage({
  state,
  character,
  theme = "pergamena",
  busy,
  saving,
  notice,
  onClearNotice,
  onPatch,
  onShortRest,
  onLongRest,
  onSaveCharacter,
  onSaveFull,
  onGo,
  tab,
  onTabChange,
  notesNode,
  extraNode,
}: {
  state: SchedaState;
  character: Character;
  theme?: string;
  busy: boolean;
  saving: boolean;
  notice: string;
  onClearNotice: () => void;
  onPatch: (patch: Patch) => void;
  onShortRest: () => void;
  onLongRest: () => void;
  onSaveCharacter: (character: Character) => void;
  onSaveFull: (character: Character, hp: { hpCurrent: number; hpMax: number; hpTemp: number }) => void;
  onGo: (page: NavPage) => void;
  tab: TabId;
  onTabChange: (tab: TabId) => void;
  notesNode: ReactNode;
  extraNode: ReactNode;
}) {
  const setTab = onTabChange;
  const [editing, setEditing] = useState(false);
  const [roll, setRoll] = useState<Roll | null>(null);
  const rollSeq = useRef(0);
  // Matita su Competenze e Tiri salvezza: valori corretti a mano (override).
  const [editingSkills, setEditingSkills] = useState(false);
  const [editingSaves, setEditingSaves] = useState(false);
  const [sensesHelp, setSensesHelp] = useState(false);
  const [caOpen, setCaOpen] = useState(false);

  const row = progressionFor(character.level);
  const save = (patch: Partial<Character>) => onSaveCharacter({ ...character, ...patch });
  const toggleIn = (list: string[], value: string) =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

  /* Dadi 3D con fisica reale sopra la scheda: il risultato è la faccia
     che resta sopra e alimenta questo stesso alert, invariato. Se WebGL
     non è disponibile si torna al tiro immediato di prima. */
  const doRoll = (label: string, bonus: number, mode?: "vantaggio" | "svantaggio" | null) => {
    const seq = ++rollSeq.current;
    void (async () => {
      const values = await rollDice3D([{ sides: 20, count: mode ? 2 : 1 }]);
      if (seq !== rollSeq.current) return; // tiro superato: alert solo dell'ultimo
      const first = values?.[0] ?? 1 + Math.floor(Math.random() * 20);
      if (!mode) {
        setRoll({ label, die: first, bonus, total: first + bonus });
        return;
      }
      const second = values?.[1] ?? 1 + Math.floor(Math.random() * 20);
      const die = mode === "vantaggio" ? Math.max(first, second) : Math.min(first, second);
      setRoll({ label, die, dice: [first, second], mode, bonus, total: die + bonus });
    })();
  };

  /* Tiro di danno (armi, Schianto ultraterreno): stessi dadi 3D e stesso
     alert, con formula, dadi usciti, modificatore e totale. */
  const doDamageRoll = (label: string, damageText: string, breakdown?: string) => {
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
      setRoll({
        label,
        die: values[0] ?? 0,
        diceValues: values,
        formula: parsed.formula,
        breakdown: breakdown
          ?.replace("{d10}", String(values[0] ?? 0))
          .replace("{d4}", String(values[1] ?? 0))
          .replace("{sub10}", String((values[0] ?? 0) + parsed.modifier / 2))
          .replace("{sub4}", String((values[1] ?? 0) + parsed.modifier / 2)),
        bonus: parsed.modifier,
        total,
      });
    })();
  };

  const saveBonus = (key: AbilityKey) => saveBonusFor(character, key);
  const skillBonus = (skill: (typeof SKILLS)[number]) => skillBonusFor(character, skill);
  const passive = (skillName: string, key: AbilityKey) => passiveFor(character, skillName, key);
  // Correzione a mano: se il valore torna uguale al calcolato, la correzione sparisce.
  const setSkillOverride = (skill: (typeof SKILLS)[number], value: number) => {
    const next = { ...character.skillOverrides };
    if (value === computedSkillBonus(character, skill)) delete next[skill.name];
    else next[skill.name] = value;
    save({ skillOverrides: next });
  };
  const setSaveOverride = (key: AbilityKey, value: number) => {
    const next = { ...character.saveOverrides };
    if (value === computedSaveBonus(character, key)) delete next[key];
    else next[key] = value;
    save({ saveOverrides: next });
  };
  const skillOverrideCount = Object.keys(character.skillOverrides).length;
  const saveOverrideCount = Object.keys(character.saveOverrides).length;
  // Bonus extra per tiro salvezza (anello): separato, mai applicato da solo.
  const setSaveExtra = (key: AbilityKey, value: number) => {
    const next = { ...character.saveExtraBonus };
    if (value === 0) delete next[key];
    else next[key] = value;
    save({ saveExtraBonus: next });
  };
  const saveExtraCount = Object.keys(character.saveExtraBonus).length;
  // Extra di caratteristica condiviso: stesso valore per tiro salvezza e
  // abilità di quella caratteristica, modificabile da entrambe le matite.
  // (L'extra dell'anello qui sopra resta solo sui tiri salvezza.)
  const setAbilityExtra = (key: AbilityKey, value: number) => {
    const next = { ...character.abilityExtraBonus };
    if (value === 0) delete next[key];
    else next[key] = value;
    const nextCharacter = { ...character, abilityExtraBonus: next };
    save({
      abilityExtraBonus: next,
      passivePerception: passiveFor(nextCharacter, "Percezione", "wis"),
    });
  };
  // Sincronizzazione pallino caratteristica ⇄ abilità collegate, in entrambe
  // le direzioni e per tutte le caratteristiche: accendere il pallino nei
  // tiri salvezza accende le abilità, accendere una singola abilità accende
  // il pallino della caratteristica; una singola abilità si spegne come
  // eccezione senza spegnere la caratteristica.
  // La Percezione passiva salvata segue il valore derivato (10 + Percezione).
  const toggleSaveProf = (key: AbilityKey) => {
    const patch = toggleSaveProficiency(character, key);
    const next = { ...character, ...patch };
    save({ ...patch, passivePerception: passiveFor(next, "Percezione", "wis") });
  };
  const toggleSkillProf = (skill: (typeof SKILLS)[number]) => {
    const patch = toggleSkillProficiency(character, skill);
    const next = { ...character, ...patch };
    save({ ...patch, passivePerception: passiveFor(next, "Percezione", "wis") });
  };
  // Esempi numerici delle formule da manuale, con i valori correnti di Irath.
  const chaSaveParts = saveBreakdownFor(character, "cha");
  const chaSaveExample =
    `d20 ${signed(chaSaveParts.base)}` +
    (chaSaveParts.proficiency ? ` + competenza ${signed(chaSaveParts.proficiency)}` : "") +
    (chaSaveParts.aura ? ` + aura ${signed(chaSaveParts.aura)}` : "") +
    (chaSaveParts.extra ? ` + extra ${signed(chaSaveParts.extra)}` : "") +
    (chaSaveParts.sharedExtra
      ? ` + extra caratteristica ${signed(chaSaveParts.sharedExtra)}`
      : "") +
    ` = d20 ${signed(chaSaveParts.total)}`;
  const ingannoSkill = SKILLS.find((s) => s.name === "Inganno") ?? {
    name: "Inganno",
    ability: "cha" as const,
  };
  const ingannoExample =
    `d20 ${signed(abilityMod(character.abilities.cha))}` +
    (skillProficientFor(character, ingannoSkill)
      ? ` + competenza ${signed(character.proficiencyBonus)}`
      : "") +
    (abilityExtraFor(character, "cha")
      ? ` + extra caratteristica ${signed(abilityExtraFor(character, "cha"))}`
      : "") +
    ` = d20 ${signed(computedSkillBonus(character, ingannoSkill))}`;
  // Editor dell'extra di caratteristica condiviso, uguale nelle due matite.
  const abilityExtraEditor = (
    <div className="mt-2 rounded border border-[#e7e7e7] bg-[#fafafa] px-2.5 py-2">
      <p className="ddb-cond text-center text-[11px] font-bold tracking-[0.05em] text-[#555] uppercase">
        Extra di caratteristica (tiro salvezza + abilità)
      </p>
      <ul className="mt-1.5 grid grid-cols-2 gap-x-3 gap-y-1">
        {ABILITIES.map((a) => (
          <li key={a.key} className="flex items-center gap-1.5 text-[12.5px]">
            <span className="ddb-cond w-8 shrink-0 font-bold">{a.short}</span>
            <InlineNumber
              key={`ability-extra-${a.key}-${abilityExtraFor(character, a.key)}`}
              label={`Extra di ${a.name} condiviso tra tiro salvezza e abilità di ${a.name} (0 = nessuno)`}
              value={abilityExtraFor(character, a.key)}
              min={-20}
              max={40}
              onCommit={(value) => setAbilityExtra(a.key, value)}
              className="!w-11 shrink-0 rounded border border-[#ccc] bg-white px-0.5 py-0.5 text-[13px] font-semibold"
            />
          </li>
        ))}
      </ul>
      <p className="mt-1.5 text-center text-[11.5px] leading-snug text-[#6b6b6b]">
        Es. +1 a Carisma vale per il tiro salvezza Carisma e per Inganno, Intimidire,
        Intrattenere e Persuasione. L'extra dell'anello resta solo sui tiri salvezza.
      </p>
    </div>
  );
  // Badge V/S sulle abilità: ciclo nessuno → V (vantaggio) → S (svantaggio).
  const cycleSkillMode = (skillName: string) => {
    const current = character.skillRollModes[skillName];
    const next = { ...character.skillRollModes };
    if (!current) next[skillName] = "vantaggio";
    else if (current === "vantaggio") next[skillName] = "svantaggio";
    else delete next[skillName];
    save({ skillRollModes: next });
  };

  return (
    <div className="ddb-scope relative min-h-dvh-safe">
      <DiaryBackdrop theme={theme} />

      <div className="relative z-10">
        {/* Barra nera identica in tutte le pagine (vedi topbar.tsx) */}
        <TopBar
          character={character}
          active="irath"
          pageTitle="Scheda"
          onGo={onGo}
          manage={{ expanded: editing, onToggle: () => setEditing((v) => !v) }}
        />

        <main className="sheet-shell px-0 pt-3.5 pb-24">
          {/* Niente striscia scura sotto il banner: il giuramento sta nel
              sottotitolo del banner, i PE nel box Livello qui sotto. */}
          {notice && (
            <div role="status" className="ddb-panel mb-2 flex items-center justify-between gap-3 px-3 py-1.5 text-[14px]">
              <span>{notice}</span>
              <button type="button" aria-label="Chiudi avviso" onClick={onClearNotice} className="flex h-8 w-8 items-center justify-center">
                <X size={16} aria-hidden />
              </button>
            </div>
          )}
          {editing && (
            <div className="ddb-panel mb-2 p-2">
              <CharacterForm
                character={character}
                hp={{ hpCurrent: state.hpCurrent, hpMax: state.hpMax, hpTemp: state.hpTemp }}
                saving={saving}
                onCancel={() => setEditing(false)}
                onSave={(next, hp) => { onSaveFull(next, hp); setEditing(false); }}
              />
            </div>
          )}

          <ExperiencePanel character={character} saving={saving} onSave={save} />

          {character.levelNews && !character.levelNews.dismissed && character.levelNews.toLevel === character.level && (
            <LevelNewsPanel
              character={character}
              state={state}
              saving={saving}
              onSave={save}
              onApplyHp={(next, hp) => onSaveFull(next, hp)}
              onGoFeatures={() => setTab("caratteristiche")}
              onGoSpells={() => setTab("incantesimi")}
            />
          )}

          {/* Prima riga: caratteristiche, competenza, velocità, ispirazione, Punti Ferita */}
          <section aria-label="Caratteristiche e Punti Ferita" className="sheet-top mt-2.5 grid grid-cols-3 gap-x-2.5 gap-y-3 pb-2">
            {ABILITIES.map((a) => {
              const score = character.abilities[a.key];
              const mod = abilityMod(score);
              return (
                <div key={a.key} className="ddb-ability relative flex flex-col px-1 pt-1.5 pb-3.5 text-center">
                  <p className="ddb-label whitespace-nowrap !text-[9px] !tracking-[0.01em]">{a.name}</p>
                  <button
                    type="button"
                    aria-label={`Tira una prova di ${a.name}: 1d20 ${signed(mod)}`}
                    title={`Prova di ${a.name}: tira 1d20 ${signed(mod)}`}
                    onClick={() => doRoll(`Prova di ${a.name}`, mod)}
                    className="ability-mod flex w-full flex-1 items-center justify-center leading-tight font-medium hover:text-[#b42318]"
                  >
                    {signed(mod)}
                  </button>
                  <span className="ability-score absolute -bottom-3 left-1/2 z-10 -translate-x-1/2 rounded-full border-[1.5px] border-[#b42318] bg-white px-1 shadow-[0_1px_3px_rgba(0,0,0,.25)]">
                    <InlineNumber
                      key={score}
                      label={`Punteggio di ${a.name}`}
                      value={score}
                      min={1}
                      max={40}
                      onCommit={(v) => save({ abilities: { ...character.abilities, [a.key]: v } })}
                      className="text-[14px] leading-tight font-bold"
                    />
                  </span>
                </div>
              );
            })}

            <div className="ddb-ability relative flex flex-col px-1 pt-1.5 pb-1.5 text-center">
              <p className="ddb-label flex items-center justify-center gap-0.5 whitespace-nowrap !text-[8.5px] !tracking-[0.01em]">Competenza
                <SectionHelp title="Caratteristiche" items={[
                  { label: "Caratteristiche", text: "Forza, Destrezza, Costituzione, Intelligenza, Saggezza, Carisma: il modificatore si aggiunge a prove, attacchi e tiri salvezza collegati." },
                  { label: "Competenza", text: "bonus +3 al livello 5, aggiunto dove sei competente." },
                  { label: "Velocità", text: "metri che puoi percorrere in un turno." },
                ]} />
              </p>
              <span className="ability-big flex flex-1 items-center justify-center">
                <span aria-hidden className="font-medium">+</span>
                <InlineNumber
                  key={character.proficiencyBonus}
                  label="Bonus di competenza"
                  value={character.proficiencyBonus}
                  min={0}
                  max={20}
                  onCommit={(proficiencyBonus) => save({ proficiencyBonus })}
                  className="text-left leading-tight font-medium"
                />
              </span>
              <p className="ddb-label !text-[10px]">Bonus</p>
            </div>
            <div className="ddb-ability relative flex flex-col px-1 pt-1.5 pb-1.5 text-center">
              <p className="ddb-label !text-[10px]">Camminare</p>
              <span className="ability-speed flex flex-1 items-center">
                <InlineText
                  key={character.speed}
                  label="Velocità"
                  value={character.speed}
                  maxLength={60}
                  onCommit={(speed) => save({ speed })}
                  className="leading-tight font-medium"
                />
              </span>
              <p className="ddb-label !text-[10px]">Velocità</p>
            </div>
            <div className="ddb-ability relative flex flex-col px-1 pt-1.5 pb-1.5 text-center">
              <button
                type="button"
                aria-pressed={character.inspiration}
                aria-label={character.inspiration ? "Ispirazione eroica presente: tocca per spenderla" : "Ispirazione eroica assente: tocca per segnarla"}
                disabled={saving}
                onClick={() => save({ inspiration: !character.inspiration })}
                className="mx-auto flex w-9 flex-1 items-center justify-center disabled:opacity-50"
              >
                <Star
                  size={26}
                  aria-hidden
                  className={character.inspiration ? "fill-[#b42318] text-[#b42318]" : "text-[#c9c9c9]"}
                />
              </button>
              <p className="ddb-label !text-[9.5px] leading-tight">Ispirazione<br />eroica</p>
            </div>

            <HitPoints
              state={state}
              character={character}
              busy={busy}
              saving={saving}
              onPatch={onPatch}
              onSaveCharacter={save}
            />
          </section>

          {/* Striscia compatta CA / iniziativa su telefono */}
          <section aria-label="Classe Armatura e iniziativa" className="ddb-panel mt-1.5 grid grid-cols-3 items-center px-3 py-2 text-center min-[640px]:hidden">
            <div>
              <p className="ddb-label">Iniziativa</p>
              <button type="button" aria-label={`Tira iniziativa: 1d20 ${signed(character.initiative)}`} onClick={() => doRoll("Iniziativa", character.initiative)} className="text-[24px] leading-tight font-medium hover:text-[#b42318]">
                {signed(character.initiative)}
              </button>
            </div>
            <div>
              <p className="ddb-label">Classe Armatura</p>
              <InlineNumber key={`ca-m-${character.armorClass}`} label="Classe Armatura" value={character.armorClass} min={0} max={99} onCommit={(armorClass) => save({ armorClass })} className="!w-16 text-[24px] leading-tight font-bold" />
            </div>
            <div>
              <p className="ddb-label">Dadi Vita</p>
              <InlineText key={`hd-m-${character.hitDice}`} label="Dadi Vita" value={character.hitDice} maxLength={60} onCommit={(hitDice) => save({ hitDice })} className="!w-16 text-[20px] leading-tight font-medium" />
            </div>
          </section>

          {/* Tre colonne come la reference */}
          <div className="sheet-columns mt-1.5 grid items-start gap-3">
            {/* Colonna sinistra */}
            <div className="col-left order-3 grid items-start gap-3">
              <section aria-label="Tiri salvezza" className="ddb-panel w-full min-w-0 px-3 pt-3 pb-2">
                <div className="grid grid-cols-2 gap-x-2 gap-y-2">
                  {ABILITIES.map((a) => {
                    const prof = character.saveProficiencies.includes(a.key);
                    const bonus = saveBonus(a.key);
                    const computed = computedSaveBonus(character, a.key);
                    const overridden = character.saveOverrides[a.key] !== undefined;
                    return (
                      <div key={a.key} className="ddb-pill save-pill flex min-h-10 items-center gap-0.5 py-1 pr-2 pl-1.5">
                        <ProfDot
                          filled={prof}
                          label={`Competenza in ${a.name} (tiro salvezza e abilità collegate): ${prof ? "sì" : "no"}`}
                          disabled={saving}
                          onToggle={() => toggleSaveProf(a.key)}
                        />
                        <span className="ddb-cond save-short font-bold">{a.short}</span>
                        {editingSaves ? (
                          <span className="ml-auto flex shrink-0 items-center gap-0.5">
                            <InlineNumber
                              key={`save-${a.key}-${bonus}`}
                              label={`Valore del tiro salvezza di ${a.name} (calcolato ${signed(computed)})`}
                              value={bonus}
                              min={-20}
                              max={40}
                              onCommit={(value) => setSaveOverride(a.key, value)}
                              className="!w-11 rounded border border-[#b42318] bg-[#faf3f2] px-0.5 py-1 text-[14px] font-semibold"
                            />
                            {overridden && (
                              <button
                                type="button"
                                aria-label={`Ripristina il valore calcolato del tiro salvezza di ${a.name}: ${signed(computed)}`}
                                title={`Ripristina il valore calcolato: ${signed(computed)}`}
                                disabled={saving}
                                onClick={() => setSaveOverride(a.key, computed)}
                                className="flex h-7 w-6 items-center justify-center text-[#b42318] hover:text-[#8f1d14] disabled:opacity-50"
                              >
                                <RotateCcw size={13} aria-hidden />
                              </button>
                            )}
                          </span>
                        ) : (
                          <button
                            type="button"
                            aria-label={`Tira il tiro salvezza di ${a.name}: 1d20 ${signed(bonus)}${overridden ? ` (valore modificato a mano, calcolato ${signed(computed)})` : ""}`}
                            title={`Tiro salvezza di ${a.name}: tira 1d20 ${signed(bonus)}${overridden ? ` · valore modificato a mano (calcolato ${signed(computed)})` : ""}`}
                            onClick={() => doRoll(`Tiro salvezza di ${a.name}`, bonus)}
                            className={`save-bonus ml-auto min-h-8.5 min-w-10 shrink-0 rounded border px-1.5 text-center font-medium whitespace-nowrap hover:border-[#b42318] hover:text-[#b42318] ${overridden ? "border-[#b42318] text-[#b42318]" : "border-[#d9d9d9]"}`}
                          >
                            {signed(bonus)}
                            {overridden && <span aria-hidden className="align-super text-[9px]"> ●</span>}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
                {/* Spiegazione/formula nascosta di default: si vede solo con la matita. */}
                {editingSaves && (
                <p className="mt-2 text-center text-[12px] leading-snug text-[#6b6b6b]">
                  Formula da manuale: tiro salvezza = d20 + modificatore di caratteristica +
                  bonus di competenza (se competente) + altri bonus/malus.
                  <span className="block">
                    Es. Carisma: {chaSaveExample}
                    {saveOverrideCount > 0
                      ? ` · ${saveOverrideCount} ${saveOverrideCount === 1 ? "valore corretto" : "valori corretti"} a mano (●)`
                      : ""}
                  </span>
                  <span className="block">
                    Pallino nero su una caratteristica ⇄ sue abilità competenti (accendere
                    un'abilità accende la caratteristica); una singola abilità si può spegnere
                    come eccezione.
                  </span>
                </p>
                )}
                {editingSaves && (
                  <div className="mt-2 rounded border border-[#e7e7e7] bg-[#fafafa] px-2.5 py-2">
                    <ul className="space-y-1">
                      {ABILITIES.map((a) => {
                        const parts = saveBreakdownFor(character, a.key);
                        const prof = character.saveProficiencies.includes(a.key);
                        return (
                          <li key={a.key} className="flex items-center gap-1.5 text-[12.5px]">
                            <span className="ddb-cond w-8 shrink-0 font-bold">{a.short}</span>
                            <span className="min-w-0 flex-1 text-[#555]">
                              {signed(parts.base)}
                              {prof ? ` + competenza ${signed(parts.proficiency)}` : ""}
                              {parts.aura > 0 ? ` + aura ${signed(parts.aura)}` : ""}
                              {parts.sharedExtra
                                ? ` + extra caratteristica ${signed(parts.sharedExtra)}`
                                : ""}
                              {" + extra TS"}
                            </span>
                            <InlineNumber
                              key={`extra-${a.key}-${parts.extra}`}
                              label={`Bonus extra al solo tiro salvezza di ${a.name} (anello)`}
                              value={parts.extra}
                              min={-20}
                              max={40}
                              onCommit={(value) => setSaveExtra(a.key, value)}
                              className="!w-11 shrink-0 rounded border border-[#ccc] bg-white px-0.5 py-0.5 text-[13px] font-semibold"
                            />
                            <span className="w-10 shrink-0 text-right font-bold">
                              = {signed(saveBonus(a.key))}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                    <div className="mt-2 flex flex-nowrap items-center justify-center gap-1">
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() =>
                          save({
                            saveExtraBonus: { str: 2, dex: 2, con: 2, int: 2, wis: 2, cha: 2 },
                          })
                        }
                        className="ddb-cond inline-flex min-h-9 min-w-0 flex-1 items-center justify-center gap-1.5 border border-[#b42318] px-2 py-1 text-center text-[10.5px] leading-tight font-bold tracking-[0.03em] text-[#b42318] uppercase hover:bg-[#b42318] hover:text-white disabled:opacity-50"
                      >
                        Anello: +2 a tutti i tiri salvezza
                      </button>
                      {saveExtraCount > 0 && (
                        <button
                          type="button"
                          aria-label="Azzera il bonus extra dell'anello"
                          title="Azzera il bonus extra dell'anello"
                          disabled={saving}
                          onClick={() => save({ saveExtraBonus: {} })}
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-sm text-[16px] leading-none text-[#9a9a9a] hover:text-[#b42318] disabled:opacity-50"
                        >
                          <X size={15} aria-hidden />
                        </button>
                      )}
                    </div>
                    <p className="mt-1.5 text-center text-[11.5px] text-[#6b6b6b]">
                      Extra TS = altri bonus/malus del solo tiro salvezza (es. anello +2). Il
                      valore in pillola, se corretto a mano, vince sul calcolato.
                    </p>
                    {abilityExtraEditor}
                  </div>
                )}
                {editingSaves && saveOverrideCount > 0 && (
                  <div className="mt-1.5 text-center">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => save({ saveOverrides: {} })}
                      className="ddb-cond inline-flex min-h-9 items-center gap-1.5 border border-[#ccc] px-3 py-1 text-[11px] font-bold tracking-[0.05em] uppercase hover:border-[#b42318] hover:text-[#b42318] disabled:opacity-50"
                    >
                      <RotateCcw size={12} aria-hidden /> Ripristina tutti i valori calcolati
                    </button>
                  </div>
                )}
                <h2 className="ddb-panel-title mt-1 flex items-center justify-center gap-1.5">
                  Tiri salvezza
                  <button
                    type="button"
                    aria-expanded={editingSaves}
                    aria-label={editingSaves ? "Chiudi la modifica dei valori dei tiri salvezza" : "Modifica i valori dei tiri salvezza con la matita e mostra la spiegazione"}
                    title={editingSaves ? "Fatto" : "Modifica i valori a mano"}
                    onClick={() => setEditingSaves((v) => !v)}
                    className={`flex h-7 w-7 items-center justify-center rounded-sm ${editingSaves ? "bg-[#b42318] text-white" : "text-[#9a9a9a] hover:text-[#b42318]"}`}
                  >
                    <Pencil size={13} aria-hidden />
                  </button>
                  <SectionHelp title="Tiri salvezza" items={[
                    { label: "Tiro salvezza", text: "1d20 + modificatore della caratteristica; se sei competente aggiungi +3. Serve a resistere a incantesimi, trappole ed effetti." },
                    { label: "Pallino", text: "indica la competenza in quel tiro salvezza e nelle abilità collegate." },
                  ]} />
                </h2>
              </section>

              <section aria-label="Sensi" className="ddb-panel w-full min-w-0 px-3 pt-3 pb-2">
                <div className="space-y-1.5">
                  <SenseRow label="Percezione passiva">
                    <InlineNumber
                      key={passive("Percezione", "wis")}
                      label="Percezione passiva (10 + bonus di Percezione; correggerla corregge Percezione a mano)"
                      value={passive("Percezione", "wis")}
                      min={-10}
                      max={50}
                      onCommit={(value) => {
                        const skill = SKILLS.find((s) => s.name === "Percezione") ?? {
                          name: "Percezione",
                          ability: "wis" as const,
                        };
                        const next = { ...character.skillOverrides };
                        if (value - 10 === computedSkillBonus(character, skill))
                          delete next[skill.name];
                        else next[skill.name] = value - 10;
                        save({ skillOverrides: next, passivePerception: value });
                      }}
                      className="!w-10 text-[15px] font-bold"
                    />
                  </SenseRow>
                  <SenseRow label="Indagine passiva">
                    <span className="block w-10 text-center text-[15px] font-bold">{passive("Indagare", "int")}</span>
                  </SenseRow>
                  <SenseRow label="Intuizione passiva">
                    <span className="block w-10 text-center text-[15px] font-bold">{passive("Intuizione", "wis")}</span>
                  </SenseRow>
                </div>
                {character.traits.some((t) => /scurovisione/i.test(t.name)) ? (
                  <p className="mt-2 flex items-center justify-center gap-2 text-center text-[14px] font-bold text-[#242424]">
                    Scurovisione
                    <span className="rounded-full bg-[#b42318] px-2 py-0.5 text-[12px] font-bold text-white">18 m</span>
                  </p>
                ) : (
                  <p className="mt-2 text-center text-[12.5px] text-[#444]">Nessun senso speciale segnato.</p>
                )}
                <h2 className="ddb-panel-title mt-1 flex items-center justify-center gap-1">
                  Sensi
                  <button type="button" aria-label="Spiegazione dei sensi passivi e della scurovisione" aria-expanded={sensesHelp} onClick={() => setSensesHelp((v) => !v)} className="flex h-6 w-6 items-center justify-center rounded-full border border-[#ccc] text-[12px] font-bold text-[#b42318]">?</button>
                </h2>
                {sensesHelp && (
                  <div className="mt-1 space-y-1 text-left text-[12.5px] leading-snug text-[#444]">
                    <p><strong>Percezione passiva:</strong> 10 + bonus di Percezione. Nota cose nascoste senza tirare.</p>
                    <p><strong>Indagine passiva:</strong> 10 + bonus di Indagare. Coglie indizi e dettagli.</p>
                    <p><strong>Intuizione passiva:</strong> 10 + bonus di Intuizione. Legge intenzioni e inganni.</p>
                    <p><strong>Scurovisione 18 m:</strong> al buio vedi in bianco e nero entro 18 m; non attraversa l'oscurità magica.</p>
                  </div>
                )}
              </section>

              <section aria-label="Competenze e formazione" className="ddb-panel training-panel flex w-full min-w-0 flex-col px-3 pt-3 pb-2">
                <ScrollBox className="flex-1" innerClassName="training-scroll" label="Competenze e formazione, contenuto scorrevole">
                <TrainingGroup
                  title="Armature"
                  items={["Armature leggere", "Armature medie", "Armature pesanti", "Scudi"]}
                  character={character}
                  saving={saving}
                  onToggle={(item) => save({ trainingProficiencies: toggleIn(character.trainingProficiencies, item) })}
                />
                <TrainingGroup
                  title="Armi"
                  items={["Armi semplici", "Armi da guerra"]}
                  character={character}
                  saving={saving}
                  onToggle={(item) => save({ trainingProficiencies: toggleIn(character.trainingProficiencies, item) })}
                />
                <TrainingGroup
                  title="Strumenti"
                  items={["Strumenti"]}
                  character={character}
                  saving={saving}
                  onToggle={(item) => save({ trainingProficiencies: toggleIn(character.trainingProficiencies, item) })}
                />
                <LanguagesList
                  languages={character.languages}
                  saving={saving}
                  onSave={(languages) => save({ languages })}
                />
                </ScrollBox>
                <h2 className="ddb-panel-title mt-1">Competenze e formazione</h2>
              </section>
            </div>

            {/* Colonna centrale: abilità */}
            <section aria-label="Competenze" className="ddb-panel col-skills order-1 flex min-h-0 flex-col px-3 pt-2.5 pb-2">
              <div aria-hidden className="skill-row-grid skills-head-row grid grid-cols-[2.1rem_2.3rem_minmax(0,1fr)_3.2rem] items-center border-b border-[#e7e7e7] pb-1">
                <span className="ddb-label whitespace-nowrap !text-[9px]">Prof.</span>
                <span className="ddb-label">Car.</span>
                <span className="ddb-label">Abilità</span>
                <span className="ddb-label text-right">Bonus</span>
              </div>
              <ScrollBox className="flex-1" innerClassName="skills-scroll" label="Elenco delle abilità, scorrevole">
              <ul>
                {SKILLS.map((skill) => {
                  const prof = skillProficientFor(character, skill);
                  const profFromAbility = skillProficiencyFromAbility(character, skill);
                  const abilityName =
                    ABILITIES.find((a) => a.key === skill.ability)?.name ?? "";
                  const bonus = skillBonus(skill);
                  const computed = computedSkillBonus(character, skill);
                  const overridden = character.skillOverrides[skill.name] !== undefined;
                  const rollMode = skillRollModeFor(character, skill.name);
                  const short = ABILITIES.find((a) => a.key === skill.ability)?.short ?? "";
                  return (
                    <li key={skill.name} className="skill-row-grid grid grid-cols-[2.1rem_2.3rem_minmax(0,1fr)_3.2rem] items-center border-b border-[#f0f0f0] last:border-b-0">
                      <ProfDot
                        filled={prof}
                        label={`Competenza in ${skill.name}: ${prof ? "sì" : "no"}${profFromAbility ? `, dal pallino di ${abilityName}; tocca per spegnerla come eccezione` : prof ? "" : `; tocca per accenderla insieme al pallino di ${abilityName} e alle sue abilità`}`}
                        disabled={saving}
                        onToggle={() => toggleSkillProf(skill)}
                      />
                      <span className="ddb-cond skill-car font-semibold text-[#6b6b6b]">{short}</span>
                      <span className="skill-name leading-tight break-words">
                        {skill.name}{" "}
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => cycleSkillMode(skill.name)}
                          aria-label={
                            rollMode === "vantaggio"
                              ? `${skill.name}: vantaggio (V). Tocca per passare a svantaggio`
                              : rollMode === "svantaggio"
                                ? `${skill.name}: svantaggio (S). Tocca per togliere`
                                : `${skill.name}: nessun vantaggio o svantaggio. Tocca per segnare V (vantaggio)`
                          }
                          title={
                            rollMode === "vantaggio"
                              ? "V = vantaggio: il tiro usa 2d20 e tiene il più alto. Tocca per S (svantaggio)"
                              : rollMode === "svantaggio"
                                ? "S = svantaggio: il tiro usa 2d20 e tiene il più basso. Tocca per togliere"
                                : "Segna V (vantaggio) o S (svantaggio) per questa abilità"
                          }
                          className={`ddb-cond inline-flex h-5 min-w-5 items-center justify-center rounded-sm border px-1 align-middle text-[11px] font-bold disabled:opacity-50 ${
                            rollMode === "vantaggio"
                              ? "border-[#2e7d32] bg-[#2e7d32] text-white"
                              : rollMode === "svantaggio"
                                ? "border-[#b42318] bg-[#b42318] text-white"
                                : "border-dashed border-[#c9c9c9] text-[#b5b5b5] hover:border-[#888] hover:text-[#666]"
                          }`}
                        >
                          {rollMode === "vantaggio" ? "V" : rollMode === "svantaggio" ? "S" : "V/S"}
                        </button>
                        {editingSkills && overridden && (
                          <span className="block text-[11px] font-normal text-[#b42318]">
                            calcolato {signed(computed)}{" "}
                            <button
                              type="button"
                              aria-label={`Ripristina il valore calcolato di ${skill.name}: ${signed(computed)}`}
                              title={`Ripristina il valore calcolato: ${signed(computed)}`}
                              disabled={saving}
                              onClick={() => setSkillOverride(skill, computed)}
                              className="inline-flex min-h-6 items-center gap-0.5 align-middle font-semibold underline disabled:opacity-50"
                            >
                              <RotateCcw size={11} aria-hidden /> ripristina
                            </button>
                          </span>
                        )}
                      </span>
                      {editingSkills ? (
                        <InlineNumber
                          key={`skill-${skill.name}-${bonus}`}
                          label={`Valore di ${skill.name} (calcolato ${signed(computed)})`}
                          value={bonus}
                          min={-20}
                          max={40}
                          onCommit={(value) => setSkillOverride(skill, value)}
                          className="skill-bonus !w-full justify-self-end rounded border border-[#b42318] bg-[#faf3f2] px-0.5 py-1 text-[14px] font-semibold"
                        />
                      ) : (
                        <button
                          type="button"
                          aria-label={`Tira una prova di ${skill.name}: ${rollMode ? `2d20 con ${rollMode}` : "1d20"} ${signed(bonus)}${overridden ? ` (valore modificato a mano, calcolato ${signed(computed)})` : ""}`}
                          title={`${skill.name}: tira ${rollMode ? `2d20 con ${rollMode}` : "1d20"} ${signed(bonus)}${overridden ? ` · valore modificato a mano (calcolato ${signed(computed)})` : ""}`}
                          onClick={() => doRoll(skill.name, bonus, rollMode)}
                          className={`skill-bonus min-h-8 justify-self-end rounded border font-medium hover:border-[#b42318] hover:text-[#b42318] ${overridden ? "border-[#b42318] text-[#b42318]" : "border-[#d9d9d9]"}`}
                        >
                          {signed(bonus)}
                          {overridden && <span aria-hidden className="align-super text-[9px]"> ●</span>}
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
              </ScrollBox>
              {/* Spiegazione/formula nascosta di default: si vede solo con la matita. */}
              {editingSkills && (
              <p className="mt-2 text-center text-[12px] leading-snug text-[#6b6b6b]">
                Formula da manuale: prova = d20 + modificatore di caratteristica + bonus di
                competenza (se competente) + altri bonus/malus; competenza doppia/maestria, se
                prevista: bonus di competenza ×2.
                <span className="block">
                  Es. Inganno (Carisma): {ingannoExample} · bonus di competenza{" "}
                  {signed(character.proficiencyBonus)} (suggerito {signed(row.proficiency)} al
                  liv. {character.level})
                  {skillOverrideCount > 0
                    ? ` · ${skillOverrideCount} ${skillOverrideCount === 1 ? "valore corretto" : "valori corretti"} a mano (●)`
                    : ""}
                </span>
                <span className="block">
                  Pallino nero su una caratteristica ⇄ sue abilità competenti: accendere
                  un'abilità accende anche il pallino della caratteristica in Tiri salvezza;
                  una singola abilità si può spegnere come eccezione.
                  {" Matita: il valore scritto vince sul calcolato; V/S = vantaggio/svantaggio."}
                </span>
              </p>
              )}
              {editingSkills && abilityExtraEditor}
              {editingSkills && skillOverrideCount > 0 && (
                <div className="mt-1.5 text-center">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => save({ skillOverrides: {} })}
                    className="ddb-cond inline-flex min-h-9 items-center gap-1.5 border border-[#ccc] px-3 py-1 text-[11px] font-bold tracking-[0.05em] uppercase hover:border-[#b42318] hover:text-[#b42318] disabled:opacity-50"
                  >
                    <RotateCcw size={12} aria-hidden /> Ripristina tutti i valori calcolati
                  </button>
                </div>
              )}
              <h2 className="ddb-panel-title mt-1 flex items-center justify-center gap-1.5">
                Competenze
                <button
                  type="button"
                  aria-expanded={editingSkills}
                  aria-label={editingSkills ? "Chiudi la modifica dei valori delle competenze" : "Modifica i valori delle competenze con la matita e mostra la spiegazione"}
                  title={editingSkills ? "Fatto" : "Modifica i valori a mano"}
                  onClick={() => setEditingSkills((v) => !v)}
                  className={`flex h-7 w-7 items-center justify-center rounded-sm ${editingSkills ? "bg-[#b42318] text-white" : "text-[#9a9a9a] hover:text-[#b42318]"}`}
                >
                  <Pencil size={13} aria-hidden />
                </button>
              <SectionHelp title="Competenze" items={[
                { label: "Competenza", text: "bonus +3 aggiunto a tiri salvezza e abilità in cui sei competente." },
                { label: "Vantaggio / Svantaggio", text: "V: tiri 2d20 e tieni il più alto. S: tiri 2d20 e tieni il più basso." },
                { label: "CA · Iniziativa · Velocità", text: "CA: numero da eguagliare per colpirti. Iniziativa: ordine in combattimento. Velocità: metri per turno." },
              ]} />
              </h2>
            </section>

            {/* Colonna destra */}
            <div className="col-right order-2 flex min-w-0 flex-col gap-3">
              <div className="init-row hidden items-start gap-2.5 min-[640px]:flex">
                <div className="flex flex-col items-center">
                  <p className="ddb-label mb-1 flex h-6 items-center rounded-sm bg-black/45 px-1.5 !text-white">Iniziativa</p>
                  <div className="ddb-hex-wrap h-[clamp(58px,8.4vw,86px)] w-[clamp(62px,9vw,92px)]">
                    <div className="ddb-hex flex flex-col items-center justify-center">
                      <button
                        type="button"
                        aria-label={`Tira iniziativa: 1d20 ${signed(character.initiative)}`}
                        title={`Iniziativa: tira 1d20 ${signed(character.initiative)}`}
                        onClick={() => doRoll("Iniziativa", character.initiative)}
                        className="text-[26px] leading-none font-medium hover:text-[#b42318]"
                      >
                        {signed(character.initiative)}
                      </button>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-center">
                  <p className="ddb-label mb-1 flex h-6 items-center rounded-sm bg-black/45 px-1.5 !text-white">Armatura</p>
                  <div className="relative h-[clamp(58px,8.4vw,86px)] w-[clamp(54px,7.6vw,78px)]">
                    <svg aria-hidden viewBox="0 0 78 86" className="absolute inset-0 h-full w-full">
                      <path d="M39 2 L74 10 V42 C74 63 59 77 39 84 C19 77 4 63 4 42 V10 Z" fill="#fff" stroke="#b42318" strokeWidth="2" />
                    </svg>
                    <div className="absolute inset-x-2 top-2.5 text-center">
                      <InlineNumber key={`ca-${character.armorClass}`} label="Classe Armatura" value={character.armorClass} min={0} max={99} onCommit={(armorClass) => save({ armorClass })} className="text-[30px] leading-none font-bold" />
                      <p className="ddb-label !text-[9px]">Classe</p>
                    </div>
                  </div>
                  <button type="button" aria-expanded={caOpen} aria-label={caOpen ? "Chiudi il box cosa influenza la Classe Armatura" : "Espandi il box cosa influenza la Classe Armatura"} onClick={() => setCaOpen((v) => !v)} className="mt-1 flex h-7 w-[150px] items-center justify-center gap-1 rounded-sm border border-[#d9a49e] bg-white text-[11px] font-bold text-[#8f1d14]">
                    Cosa influenza la CA {caOpen ? "▴" : "▾"}
                  </button>
                  {caOpen && (
                  <textarea
                    key={character.armorNote}
                    aria-label="Cosa influenza la Classe Armatura"
                    defaultValue={character.armorNote}
                    {...FIELDS.updateCharacter.character.armorNote}
                    rows={Math.max(2, Math.ceil((character.armorNote.length || 1) / 22))}
                    onInput={(e) => { const t = e.currentTarget; t.style.height = "auto"; t.style.height = t.scrollHeight + "px"; }}
                    onBlur={(e) => { if (e.target.value !== character.armorNote) save({ armorNote: e.target.value }); }}
                    className="mt-1 w-[150px] resize-none overflow-hidden rounded-sm border border-[#d9a49e] bg-white px-1.5 py-1 text-center text-[11.5px] leading-snug text-[#555]"
                  />
                  )}
                </div>
                <DefensesConditions
                  character={character}
                  saving={saving}
                  onSave={save}
                  onEditDefenses={() => setTab("caratteristiche")}
                />
              </div>
              <div className="min-[640px]:hidden">
                <DefensesConditions
                  character={character}
                  saving={saving}
                  onSave={save}
                  onEditDefenses={() => setTab("caratteristiche")}
                />
              </div>

              {/* Pannello a schede */}
              <section aria-label="Dettagli del personaggio" className="ddb-panel tabs-panel flex min-h-0 min-w-0 flex-col overflow-hidden">
                <div role="tablist" aria-label="Sezioni della scheda" className="scheda-tablist">
                  {TABS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      aria-selected={tab === t.id}
                      aria-label={t.ariaLabel ?? t.label}
                      title={t.ariaLabel ?? t.label}
                      onClick={() => setTab(t.id)}
                      className="ddb-cond scheda-tab"
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <ScrollBox className="flex-1" innerClassName="tab-body p-3" label="Contenuto della sezione selezionata, scorrevole">
                  {tab === "azioni" && (
                    <ActionsTab
                      state={state}
                      character={character}
                      busy={busy}
                      saving={saving}
                      onPatch={onPatch}
                      onSaveCharacter={save}
                      onRoll={doRoll}
                      onDamageRoll={doDamageRoll}
                      onGoFamiliar={() => setTab("famiglio")}
                    />
                  )}
                  {tab === "incantesimi" && (
                    <SpellsTab
                      state={state}
                      character={character}
                      busy={busy}
                      saving={saving}
                      onPatch={onPatch}
                      onSaveCharacter={save}
                      onRoll={doRoll}
                    />
                  )}
                  {tab === "inventario" && (
                    <InventorySection character={character} saving={saving} onSave={save} />
                  )}
                  {tab === "famiglio" && (
                    <FamiliarTab
                      state={state}
                      character={character}
                      busy={busy}
                      saving={saving}
                      onPatch={onPatch}
                      onSaveCharacter={save}
                      onRoll={doRoll}
                      onDamageRoll={doDamageRoll}
                    />
                  )}
                  {tab === "caratteristiche" && (
                    <div className="space-y-2.5">
                      <h3 className="ddb-cond flex items-center gap-1 border-b-2 border-[#e3c7c3] pb-1.5 text-[13px] font-bold tracking-[0.05em] text-[#b42318] uppercase">
                        Caratteristiche e tratti
                      <SectionHelp title="Tratti" items={[
                        { label: "Privilegi di classe", text: "capacità del paladino sbloccate col livello." },
                        { label: "Tratti della specie", text: "capacità del draconide: soffio, scurovisione, volo." },
                        { label: "Talenti", text: "vantaggi speciali scelti o da background, come Sentinella." },
                      ]} />
                      </h3>
                      <div className="grid items-start gap-2.5 md:grid-cols-2">
                        <ListEditor title="Privilegi di classe" items={character.features} nameLabel="Nome del privilegio" detailLabel="Dettagli / note" addLabel="Aggiungi privilegio" emptyText="Nessun privilegio segnato: aggiungi il primo." saving={saving} onChange={(features) => save({ features })} />
                        <ListEditor title="Tratti della specie" items={character.traits} nameLabel="Nome del tratto" detailLabel="Dettagli / usi" addLabel="Aggiungi tratto" emptyText="Nessun tratto segnato: aggiungi il primo." saving={saving} onChange={(traits) => save({ traits })} />
                        <ListEditor title="Talenti" items={character.feats} nameLabel="Nome del talento" detailLabel="Dettagli / note" addLabel="Aggiungi talento" emptyText="Nessun talento segnato: aggiungi il primo." saving={saving} onChange={(feats) => save({ feats })} />
                        <ListEditor title="Resistenze e immunità" items={character.resistances} nameLabel="Resistenza o immunità" detailLabel="Fonte / note" addLabel="Aggiungi resistenza" emptyText="Nessuna resistenza segnata: aggiungi la prima." saving={saving} onChange={(resistances) => save({ resistances })} />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button type="button" onClick={() => setTab("inventario")} className="ddb-cond min-h-9 border border-[#ccc] px-3 py-1 text-[11.5px] font-bold tracking-wide uppercase hover:border-[#b42318] hover:text-[#b42318]">
                          Oggetti magici: in Inventario
                        </button>
                        <button type="button" onClick={() => onGo("extra")} className="ddb-cond min-h-9 border border-[#ccc] px-3 py-1 text-[11.5px] font-bold tracking-wide uppercase hover:border-[#b42318] hover:text-[#b42318]">
                          Progressione 1–20
                        </button>
                        <button type="button" onClick={() => onGo("manuale")} className="ddb-cond inline-flex min-h-9 items-center gap-1.5 border border-[#b42318] px-3 py-1 text-[11.5px] font-bold tracking-wide text-[#b42318] uppercase hover:bg-[#b42318] hover:text-white">
                          <BookOpen size={14} aria-hidden /> Manuale
                        </button>
                      </div>
                    </div>
                  )}
                  {tab === "background" && (
                    <BackgroundTab character={character} saving={saving} onSave={save} onManage={() => setEditing(true)} />
                  )}
                  {tab === "note" && notesNode}
                  {tab === "extra" && (
                    <div className="space-y-2.5">
                      {extraNode}
                      <section
                        aria-label="Web app e backup GitHub"
                        className="rounded-[5px] border border-[#dedede] bg-white px-3 py-2.5"
                      >
                        <h3 className="ddb-label !text-left !text-[11.5px]">
                          Web app e backup GitHub
                        </h3>
                        <p className="mt-1 text-[14.5px] leading-relaxed text-[#333]">
                          La web app per la sessione è su{" "}
                          <a
                            href="https://andreacosta99.github.io/diario-di-irath/"
                            target="_blank"
                            rel="noreferrer"
                            className="font-semibold text-[#b42318] underline"
                          >
                            andreacosta99.github.io/diario-di-irath
                          </a>
                          . Lì, in Extra → «Contenuti extra e backup», puoi incollare una volta il
                          tuo token GitHub (resta solo sul dispositivo): da quel momento ogni
                          modifica si salva da sola anche nel repository pubblico, in{" "}
                          <code>dati/backup.json</code>, e da lì puoi ripristinarla su un altro
                          dispositivo. Qui in Muse i dati si salvano invece nel diario stesso.
                        </p>
                      </section>
                    </div>
                  )}
                  {tab === "riposi" && (
                    <RestTab
                      state={state}
                      character={character}
                      busy={busy}
                      onShortRest={onShortRest}
                      onLongRest={onLongRest}
                    />
                  )}
                </ScrollBox>
              </section>
            </div>
          </div>
        </main>
      </div>

      {roll && (
        <div role="status" className="fixed bottom-safe-offset-4 left-1/2 z-30 flex w-max max-w-[calc(100vw-1rem)] -translate-x-1/2 items-center gap-3 rounded border border-[#b42318] bg-[#262626] px-4 py-2.5 text-white shadow-[0_6px_24px_rgba(0,0,0,.55)]">
          <Dices size={20} aria-hidden className="shrink-0 text-[#e0655a]" />
          <p className="min-w-0 text-[14px] break-words">
            <span className="font-semibold">{roll.label}</span>{" "}
            {roll.formula ? (
              <>
                <span className="text-[#bdbdbd]">
                  {roll.formula} — dadi {(roll.diceValues ?? []).join(" + ")}
                  {roll.breakdown ? ` · ${roll.breakdown}` : ""} =
                </span>{" "}
                <span className="text-[20px] font-bold">{roll.total}</span>
              </>
            ) : (
              <>
                <span className="text-[#bdbdbd]">
                  {roll.dice && roll.mode
                    ? `2d20 (${roll.dice[0]}, ${roll.dice[1]}) con ${roll.mode}, tieni`
                    : "d20"}
                </span>{" "}
                <span className={roll.die === 20 ? "font-bold text-[#8fd18b]" : roll.die === 1 ? "font-bold text-[#e0655a]" : ""}>{roll.die}</span>{" "}
                <span className="text-[#bdbdbd]">{signed(roll.bonus)} =</span>{" "}
                <span className="text-[20px] font-bold">{roll.total}</span>
                {roll.die === 20 && <span className="ml-1 font-semibold text-[#8fd18b]">Critico!</span>}
                {roll.die === 1 && <span className="ml-1 font-semibold text-[#e0655a]">1 naturale</span>}
              </>
            )}
          </p>
          <button type="button" aria-label="Chiudi risultato del tiro" onClick={() => setRoll(null)} className="flex h-8 w-8 shrink-0 items-center justify-center">
            <X size={16} aria-hidden />
          </button>
        </div>
      )}
    </div>
  );
}

/** PE attuali formattati con il punto delle migliaia; tocca per modificarli. */
function XpValue({ xp, saving, onCommit }: { xp: number; saving: boolean; onCommit: (v: number) => void }) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(String(xp));
  if (!editing) {
    return (
      <button
        type="button"
        aria-label={`Punti esperienza attuali: ${formatXp(xp)}. Tocca per modificarli`}
        title="Tocca per modificare i punti esperienza"
        disabled={saving}
        onClick={() => { setText(String(xp)); setEditing(true); }}
        className="border-b border-dotted border-[#c9a49e] text-[24px] leading-tight font-medium hover:text-[#b42318] disabled:opacity-50"
      >
        {formatXp(xp)}
      </button>
    );
  }
  const commit = () => {
    const parsed = Number.parseInt(text.replace(/[^0-9]/g, ""), 10);
    setEditing(false);
    if (!Number.isNaN(parsed)) {
      const clamped = Math.min(9999999, Math.max(0, parsed));
      if (clamped !== xp) onCommit(clamped);
    }
  };
  return (
    <input
      aria-label="Punti esperienza attuali"
      type="number"
      inputMode="numeric"
      min={0}
      max={9999999}
      autoFocus
      value={text}
      onChange={(e) => setText(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }}
      className="h-9 w-28 border border-[#b42318] px-1.5 text-[18px] font-medium outline-none"
    />
  );
}

/** Sezione livello e punti esperienza, in stile scheda digitale. */
function ExperiencePanel({
  character,
  saving,
  onSave,
}: {
  character: Character;
  saving: boolean;
  onSave: (patch: Partial<Character>) => void;
}) {
  const [gain, setGain] = useState("");
  const level = character.level;
  const xp = character.experiencePoints;
  const currentThreshold = xpForLevel(level);
  const nextThreshold = level >= 20 ? null : xpForLevel(level + 1);
  const ready = nextThreshold !== null && xp >= nextThreshold;
  const progress =
    nextThreshold === null
      ? 100
      : Math.min(100, Math.max(0, ((xp - currentThreshold) / (nextThreshold - currentThreshold)) * 100));
  const missing = nextThreshold === null ? 0 : Math.max(0, nextThreshold - xp);
  const nextChanges = level < 20 ? levelChanges(level, level + 1) : null;
  const previewParts: string[] = [];
  if (nextChanges) {
    const headline = nextChanges.features.find(
      (f) => !f.text.startsWith("Slot di") && !f.text.startsWith("Incantesimi di giuramento"),
    );
    if (headline) previewParts.push(headline.text.split(":")[0] ?? headline.text);
    if (nextChanges.proficiency.to !== nextChanges.proficiency.from)
      previewParts.push(`competenza ${signed(nextChanges.proficiency.to)}`);
    if (nextChanges.newSpellLevels.length > 0)
      previewParts.push(`incantesimi di ${nextChanges.newSpellLevels.join("° e ")}° livello`);
    if (nextChanges.prepared.to !== nextChanges.prepared.from)
      previewParts.push(`${nextChanges.prepared.to} preparati`);
    previewParts.push(`Imposizione delle Mani ${nextChanges.layOnHands.to}`);
    if (nextChanges.channel.to !== nextChanges.channel.from)
      previewParts.push(`Incanalare Divinità ${nextChanges.channel.to} usi`);
  }
  const dismissedNews =
    character.levelNews && character.levelNews.dismissed && character.levelNews.toLevel === level
      ? character.levelNews
      : null;

  const applyGain = () => {
    const n = Number.parseInt(gain, 10);
    if (Number.isNaN(n) || n === 0) return;
    onSave({ experiencePoints: Math.min(9999999, Math.max(0, xp + n)) });
    setGain("");
  };

  return (
    <section aria-label="Livello e punti esperienza" className="ddb-panel px-3 py-2.5">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
        <div className="flex items-center gap-2.5">
          <div className="text-center">
            <p className="ddb-label">Livello</p>
            <InlineNumber
              key={level}
              label="Livello del personaggio"
              value={level}
              min={1}
              max={20}
              onCommit={(v) => onSave({ level: v })}
              className="!w-14 text-[34px] leading-none font-bold text-[#b42318]"
            />
          </div>
          <div className="min-w-0">
            <p className="ddb-label">Punti esperienza</p>
            <p className="flex flex-wrap items-baseline gap-x-1.5">
              <XpValue xp={xp} saving={saving} onCommit={(v) => onSave({ experiencePoints: v })} />
              <span className="text-[13.5px] whitespace-nowrap text-[#6b6b6b]">
                {nextThreshold === null
                  ? "PE · livello massimo"
                  : `PE / ${formatXp(nextThreshold)} per il livello ${level + 1}`}
              </span>
            </p>
          </div>
        </div>

        <div className="min-w-44 flex-1">
          <div
            role="progressbar"
            aria-label={
              nextThreshold === null
                ? "Punti esperienza: livello massimo raggiunto"
                : `Avanzamento verso il livello ${level + 1}: ${formatXp(xp)} PE su ${formatXp(nextThreshold)}`
            }
            aria-valuemin={currentThreshold}
            aria-valuemax={nextThreshold ?? xp}
            aria-valuenow={Math.min(xp, nextThreshold ?? xp)}
            className="h-3 overflow-hidden rounded-full border border-[#d9a49e] bg-[#f3e3e0]"
          >
            <div
              className="h-full rounded-full bg-[#b42318] transition-[width] duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-1 text-[12.5px] text-[#555]" role="status">
            {nextThreshold === null
              ? "Hai raggiunto il livello 20, il massimo."
              : ready
                ? `Pronto per il livello ${level + 1}!`
                : `Mancano ${formatXp(missing)} PE al livello ${level + 1} · soglia del livello ${level}: ${formatXp(currentThreshold)} PE`}
          </p>
        </div>

        <form
          className="flex items-end gap-1.5"
          onSubmit={(e) => {
            e.preventDefault();
            applyGain();
          }}
        >
          <div>
            <label htmlFor="xp-gain" className="ddb-label block">+ PE di sessione</label>
            <input
              id="xp-gain"
              aria-label="Punti esperienza da aggiungere"
              type="number"
              inputMode="numeric"
              value={gain}
              onChange={(e) => setGain(e.target.value)}
              placeholder="Es. 450"
              className="mt-0.5 h-9 w-24 border border-[#d9d9d9] px-2 text-center text-[15px] outline-none focus:border-[#b42318]"
            />
          </div>
          <button
            type="submit"
            disabled={saving || !gain.trim() || Number.parseInt(gain, 10) === 0}
            className="ddb-cond min-h-9 border border-[#b42318] px-3 py-1 text-[11.5px] font-bold tracking-wide whitespace-nowrap text-[#b42318] uppercase hover:bg-[#b42318] hover:text-white disabled:opacity-40"
          >
            Aggiungi PE
          </button>
        </form>
      </div>

      {ready && (
        <div className="mt-2.5 flex flex-wrap items-center gap-3 border-t border-[#f0d9d5] pt-2.5" role="status">
          <p className="flex min-w-0 flex-1 items-center gap-2 text-[15px] font-semibold text-[#8f1d14]">
            <TrendingUp size={18} aria-hidden className="shrink-0" />
            Pronto per il livello {level + 1}: hai {formatXp(xp)} PE, la soglia è {formatXp(nextThreshold ?? 0)}.
          </p>
          <button
            type="button"
            disabled={saving}
            onClick={() => onSave({ level: level + 1 })}
            className="ddb-cond min-h-10 bg-[#b42318] px-4 py-1.5 text-[12.5px] font-bold tracking-wide whitespace-nowrap text-white uppercase hover:bg-[#8f1d14] disabled:opacity-50"
          >
            Sali di livello
          </button>
        </div>
      )}

      {(nextChanges || dismissedNews) && (
        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-[#f0d9d5] pt-2">
          {nextChanges && (
            <p className="min-w-0 flex-1 text-[13.5px] text-[#555]">
              <span className="ddb-cond font-bold tracking-[0.04em] text-[#8f1d14] uppercase">
                Al prossimo livello ({level + 1}):
              </span>{" "}
              {previewParts.join(" · ")}
            </p>
          )}
          {dismissedNews && (
            <button
              type="button"
              disabled={saving}
              onClick={() =>
                onSave({ levelNews: { ...dismissedNews, dismissed: false } })
              }
              className="ddb-cond min-h-9 shrink-0 border border-[#b42318] px-3 py-1 text-[11.5px] font-bold tracking-wide whitespace-nowrap text-[#b42318] uppercase hover:bg-[#b42318] hover:text-white disabled:opacity-50"
            >
              Novità del livello {dismissedNews.toLevel}
            </button>
          )}
        </div>
      )}
    </section>
  );
}

/** Pannello «Novità del livello X» dopo un passaggio di livello. */
function LevelNewsPanel({
  character,
  state,
  saving,
  onSave,
  onApplyHp,
  onGoFeatures,
  onGoSpells,
}: {
  character: Character;
  state: SchedaState;
  saving: boolean;
  onSave: (patch: Partial<Character>) => void;
  onApplyHp: (next: Character, hp: { hpCurrent: number; hpMax: number; hpTemp: number }) => void;
  onGoFeatures: () => void;
  onGoSpells: () => void;
}) {
  const news = character.levelNews;
  const [rolled, setRolled] = useState<number | null>(null);
  const [rolledDice, setRolledDice] = useState<number[]>([]);
  if (!news) return null;
  const changes = levelChanges(news.fromLevel, news.toLevel);
  const levelsGained = news.toLevel - news.fromLevel;
  const conMod = abilityMod(character.abilities.con);
  const averageGain = Math.max(levelsGained, (6 + conMod) * levelsGained);
  const chosenGain = rolled ?? averageGain;
  const featureLines = changes.features.filter(
    (f) => !f.text.startsWith("Slot di") && !f.text.startsWith("Incantesimi di giuramento"),
  );
  const slotLines = changes.slots.filter((s) => s.to !== s.from);

  const rollHp = () => {
    void (async () => {
      const dice =
        (await rollDice3D([{ sides: 10, count: levelsGained }])) ??
        Array.from({ length: levelsGained }, () => 1 + Math.floor(Math.random() * 10));
      setRolledDice(dice);
      setRolled(Math.max(levelsGained, dice.reduce((a, b) => a + b, 0) + conMod * levelsGained));
    })();
  };

  const diff = (label: string, from: string, to: string) => (
    <div key={label} className="rounded border border-[#e7e7e7] px-2.5 py-1.5">
      <p className="ddb-label !text-[10px]">{label}</p>
      <p className="text-center text-[15px] font-medium whitespace-nowrap">
        <span className="text-[#9a9a9a]">{from}</span>
        <span aria-hidden className="mx-1 text-[#b42318]">→</span>
        <span className="font-bold">{to}</span>
      </p>
    </div>
  );

  return (
    <section
      aria-label={`Novità del livello ${news.toLevel}`}
      className="ddb-panel mt-3 border-2 px-3.5 py-3"
    >
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="ddb-cond flex flex-wrap items-center gap-2 text-[19px] font-bold tracking-[0.05em] uppercase">
            <TrendingUp size={20} aria-hidden className="text-[#b42318]" />
            Novità del livello {news.toLevel}
          </h2>
          <p className="mt-0.5 text-[14px] text-[#555]">
            {character.name} passa dal livello {news.fromLevel} al livello {news.toLevel}: ecco
            cosa cambia. La sezione resta qui finché non la chiudi.
          </p>
        </div>
        <button
          type="button"
          aria-label={`Chiudi le novità del livello ${news.toLevel}`}
          disabled={saving}
          onClick={() => onSave({ levelNews: { ...news, dismissed: true } })}
          className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#ccc] hover:border-[#b42318] hover:text-[#b42318] disabled:opacity-50"
        >
          <X size={17} aria-hidden />
        </button>
      </div>

      {featureLines.length > 0 && (
        <div className="mt-3">
          <h3 className="ddb-label !text-[11.5px] !text-left">Nuovi privilegi</h3>
          <ul className="mt-1.5 space-y-1.5">
            {featureLines.map((f) => (
              <li key={`${f.level}-${f.text}`} className="flex gap-2 text-[14.5px] leading-snug">
                <span aria-hidden className="mt-0.5 shrink-0 text-[#b42318]">◆</span>
                <span>
                  {levelsGained > 1 && (
                    <span className="ddb-cond mr-1.5 text-[11px] font-bold tracking-wide text-[#8f1d14] uppercase">
                      Liv. {f.level}
                    </span>
                  )}
                  {f.text}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {changes.proficiency.to !== changes.proficiency.from &&
          diff("Bonus di competenza", signed(changes.proficiency.from), signed(changes.proficiency.to))}
        {diff("Incantesimi preparabili", String(changes.prepared.from), String(changes.prepared.to))}
        {slotLines.map((s) =>
          diff(`Slot di ${s.spellLevel}° livello`, String(s.from), String(s.to)),
        )}
        {changes.channel.to !== changes.channel.from &&
          diff("Incanalare Divinità", `${changes.channel.from} usi`, `${changes.channel.to} usi`)}
        {diff("Imposizione delle Mani", `${changes.layOnHands.from} punti`, `${changes.layOnHands.to} punti`)}
        {diff("Dadi Vita", `${news.fromLevel}d10`, `${news.toLevel}d10`)}
      </div>

      {(changes.newSpellLevels.length > 0 || changes.newAlwaysPrepared.length > 0) && (
        <div className="mt-3 space-y-1 text-[14.5px]">
          {changes.newSpellLevels.map((spellLevel) => (
            <p key={spellLevel}>
              <span className="font-bold text-[#8f1d14]">Nuovo livello di incantesimi:</span>{" "}
              ora puoi preparare e lanciare incantesimi di {spellLevel}° livello.
            </p>
          ))}
          {changes.newAlwaysPrepared.length > 0 && (
            <p>
              <span className="font-bold text-[#8f1d14]">Sempre preparati da ora:</span>{" "}
              {changes.newAlwaysPrepared
                .map((s) => `${s.name} (${s.level}°, ${s.source})`)
                .join(" · ")}
              .
            </p>
          )}
        </div>
      )}

      {changes.choices.length > 0 && (
        <div className="mt-3 rounded border border-[#e3c7c3] bg-[#fdf9f8] px-3 py-2">
          <h3 className="ddb-label !text-[11.5px] !text-left !text-[#8f1d14]">Scelte da fare</h3>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-[14.5px] leading-snug">
            {changes.choices.map((choice) => (
              <li key={choice}>{choice}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#f0d9d5] pt-3">
        <div className="min-w-56 flex-1">
          <h3 className="ddb-label !text-[11.5px] !text-left">Punti Ferita del nuovo livello</h3>
          <p className="mt-0.5 text-[14.5px] leading-snug">
            {news.hpApplied ? (
              <>Aumento già applicato ai Punti Ferita massimi (ora {state.hpMax}).</>
            ) : (
              <>
                Media consigliata: <strong>+{averageGain} PF</strong> (6 {signed(conMod)} di
                Costituzione{levelsGained > 1 ? `, per ${levelsGained} livelli` : ""}), oppure
                tira {levelsGained > 1 ? `${levelsGained}d10` : "1d10"} {signed(conMod * levelsGained)}.
                {rolled !== null && (
                  <>
                    {" "}Tiro: {rolledDice.join(" + ")} {signed(conMod * levelsGained)} ={" "}
                    <strong>+{rolled} PF</strong>.
                  </>
                )}
              </>
            )}
          </p>
        </div>
        {!news.hpApplied && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={rollHp}
              className="ddb-cond inline-flex min-h-10 items-center gap-1.5 border border-[#b42318] px-3 py-1.5 text-[12px] font-bold tracking-wide whitespace-nowrap text-[#b42318] uppercase hover:bg-[#faf0ef]"
            >
              <Dices size={15} aria-hidden /> Tira i PF
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() =>
                onApplyHp(
                  { ...character, levelNews: { ...news, hpApplied: true } },
                  {
                    hpMax: Math.min(999, state.hpMax + chosenGain),
                    hpCurrent: Math.min(999, state.hpCurrent + chosenGain),
                    hpTemp: state.hpTemp,
                  },
                )
              }
              className="ddb-cond min-h-10 bg-[#b42318] px-4 py-1.5 text-[12px] font-bold tracking-wide whitespace-nowrap text-white uppercase hover:bg-[#8f1d14] disabled:opacity-50"
            >
              Applica +{chosenGain} PF
            </button>
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onGoFeatures}
          className="ddb-cond min-h-9 border border-[#ccc] px-3 py-1 text-[11.5px] font-bold tracking-wide uppercase hover:border-[#b42318] hover:text-[#b42318]"
        >
          Caratteristiche e tratti
        </button>
        <button
          type="button"
          onClick={onGoSpells}
          className="ddb-cond min-h-9 border border-[#ccc] px-3 py-1 text-[11.5px] font-bold tracking-wide uppercase hover:border-[#b42318] hover:text-[#b42318]"
        >
          Incantesimi
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={() => onSave({ levelNews: { ...news, dismissed: true } })}
          className="ddb-cond min-h-9 border border-[#b42318] px-3 py-1 text-[11.5px] font-bold tracking-wide text-[#b42318] uppercase hover:bg-[#b42318] hover:text-white disabled:opacity-50"
        >
          Ho capito, chiudi
        </button>
      </div>
    </section>
  );
}

/** Tab Riposi: riposo breve e riposo lungo spiegati e funzionanti, con lo
 *  stato attuale delle risorse. Stessi effetti dei vecchi pulsanti. */
function RestTab({
  state,
  character,
  busy,
  onShortRest,
  onLongRest,
}: {
  state: SchedaState;
  character: Character;
  busy: boolean;
  onShortRest: () => void;
  onLongRest: () => void;
}) {
  const [confirmLong, setConfirmLong] = useState(false);
  const row = progressionFor(character.level);
  const conMod = abilityMod(character.abilities.con);
  const slotsNow = [state.slots1, state.slots2, state.slots3, state.slots4, state.slots5];
  const slotsText = row.slots
    .map((max, i) => (max > 0 ? `${i + 1}° ${slotsNow[i] ?? 0}/${max}` : null))
    .filter(Boolean)
    .join(" · ");
  const card = "flex flex-col rounded-[5px] border border-[#dedede] bg-white px-3.5 py-3";
  const status = "mt-2 border-t border-[#f0e2e0] pt-2 text-[13.5px] leading-relaxed text-[#555]";
  return (
    <div className="grid items-start gap-2.5 md:grid-cols-2">
      <div className="md:col-span-2">
        <h3 className="ddb-cond flex items-center gap-1 border-b-2 border-[#e3c7c3] pb-1.5 text-[13px] font-bold tracking-[0.05em] text-[#b42318] uppercase">
          Riposi
        <SectionHelp title="Riposi" items={[
          { label: "Riposo breve", text: "1 ora: spendi Dadi Vita per guarire e recuperi alcune risorse." },
          { label: "Riposo lungo", text: "8 ore: PF pieni, slot e risorse ripristinati, metà Dadi Vita recuperati." },
          { label: "Dadi Vita", text: "dadi da spendere nel riposo breve: dado + Costituzione in PF." },
        ]} />
        </h3>
      </div>
      <section aria-label="Riposo breve" className={card}>
        <h3 className="ddb-cond flex items-center gap-2 text-[15px] font-bold tracking-[0.04em] uppercase">
          <Flame size={17} aria-hidden className="text-[#b42318]" /> Riposo breve
          <span className="text-[12px] font-semibold tracking-normal text-[#6b6b6b] normal-case">1 ora</span>
        </h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-[14.5px] leading-relaxed">
          <li>
            Puoi spendere Dadi Vita ({character.hitDice}): ciascuno restituisce 1d10{" "}
            {signed(conMod)} di Costituzione in Punti Ferita. Segna la guarigione nel box
            Punti Ferita qui sopra.
          </li>
          <li>Recuperi 1 uso di Incanalare Divinità.</li>
          <li>Si ricaricano le cariche degli oggetti che si ripristinano con un riposo breve.</li>
        </ul>
        <p className={status}>
          Ora: PF {state.hpCurrent}/{state.hpMax}
          {state.hpTemp > 0 ? ` (+${state.hpTemp} temporanei)` : ""} · Incanalare Divinità{" "}
          {state.channelDivinity}/{row.channel}
        </p>
        <button
          type="button"
          disabled={busy}
          onClick={onShortRest}
          aria-label="Riposo breve: recuperi 1 uso di Incanalare Divinità e le cariche da riposo breve"
          className="ddb-cond mt-3 inline-flex min-h-10 w-full items-center justify-center gap-1.5 border border-[#b42318] px-3.5 py-2 text-[12px] font-bold tracking-wide text-[#b42318] uppercase hover:bg-[#b42318] hover:text-white disabled:opacity-50"
        >
          <Flame size={14} aria-hidden /> Fai un riposo breve
        </button>
      </section>

      <section aria-label="Riposo lungo" className={card}>
        <h3 className="ddb-cond flex items-center gap-2 text-[15px] font-bold tracking-[0.04em] uppercase">
          <Moon size={17} aria-hidden className="text-[#b42318]" /> Riposo lungo
          <span className="text-[12px] font-semibold tracking-normal text-[#6b6b6b] normal-case">8 ore</span>
        </h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-[14.5px] leading-relaxed">
          <li>Punti Ferita al massimo e Punti Ferita temporanei a zero; recuperi i Dadi Vita spesi.</li>
          <li>
            Slot incantesimo, Imposizione delle Mani e Incanalare Divinità tornano al massimo;
            soffio, lancio gratuito di Punizione divina
            {character.level >= 5 ? " e di Trova cavalcatura" : ""} e cariche degli oggetti
            magici ripristinati.
          </li>
          <li>Successi e fallimenti contro morte azzerati. Al risveglio puoi cambiare gli incantesimi preparati.</li>
        </ul>
        <p className={status}>
          Ora: PF {state.hpCurrent}/{state.hpMax} · Slot {slotsText || "—"} · Imposizione{" "}
          {state.layOnHands}/{5 * character.level} · Incanalare {state.channelDivinity}/{row.channel}
        </p>
        {confirmLong ? (
          <div className="mt-3 border border-[#e3c7c3] bg-[#fdf3f2] px-3 py-2.5">
            <p className="text-[14px] leading-relaxed">
              Confermi il riposo lungo? Punti Ferita, slot e risorse tornano al massimo.
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => { setConfirmLong(false); onLongRest(); }}
                className="ddb-cond min-h-10 bg-[#b42318] px-3.5 py-2 text-[12px] font-bold tracking-wide text-white uppercase hover:bg-[#8f1d14] disabled:opacity-50"
              >
                Conferma riposo
              </button>
              <button
                type="button"
                onClick={() => setConfirmLong(false)}
                className="ddb-cond min-h-10 border border-[#ccc] bg-white px-3.5 py-2 text-[12px] font-bold tracking-wide uppercase"
              >
                Annulla
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            disabled={busy}
            onClick={() => setConfirmLong(true)}
            aria-label="Riposo lungo: ripristina Punti Ferita, slot e risorse"
            className="ddb-cond mt-3 inline-flex min-h-10 w-full items-center justify-center gap-1.5 bg-[#b42318] px-3.5 py-2 text-[12px] font-bold tracking-wide text-white uppercase hover:bg-[#8f1d14] disabled:opacity-50"
          >
            <Moon size={14} aria-hidden /> Fai un riposo lungo
          </button>
        )}
      </section>
    </div>
  );
}

function SenseRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="ddb-pill sense-row flex items-center gap-1 py-0.5 pr-3 pl-1">
      <span className="sense-num flex w-11 shrink-0 justify-center">{children}</span>
      <span className="ddb-cond sense-name font-semibold tracking-[0.04em] uppercase">{label}</span>
    </div>
  );
}

/** Lingue come lista puntata, una per riga: mai tagliate; modifica con campo di testo. */
function LanguagesList({
  languages,
  saving,
  onSave,
}: {
  languages: string;
  saving: boolean;
  onSave: (languages: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const list = languages
    .split(/[,;\n]/)
    .map((l) => l.trim())
    .filter(Boolean);
  return (
    <div className="border-t border-[#e7e7e7] py-2">
      <div className="flex items-center justify-between gap-2">
        <h3 className="ddb-label !text-[11px]">Lingue</h3>
        <button
          type="button"
          aria-expanded={editing}
          aria-label={editing ? "Chiudi la modifica delle lingue" : "Modifica le lingue"}
          disabled={saving}
          onClick={() => setEditing((v) => !v)}
          className="ddb-cond flex min-h-7 items-center gap-1 px-1 text-[10.5px] font-bold tracking-wide text-[#b42318] uppercase hover:underline disabled:opacity-50"
        >
          <Pencil size={12} aria-hidden /> {editing ? "Fatto" : "Modifica"}
        </button>
      </div>
      {list.length === 0 ? (
        <p className="mt-1 text-[13.5px] text-[#6b6b6b]">Nessuna lingua segnata.</p>
      ) : (
        <ul className="mt-1 list-disc space-y-0.5 pl-5">
          {list.map((language) => (
            <li key={language} className="text-[13.5px] leading-snug break-words">
              {language}
            </li>
          ))}
        </ul>
      )}
      {editing && (
        <div className="mt-2">
          <InlineText
            key={languages}
            label="Lingue, separate da virgola"
            value={languages}
            maxLength={400}
            onCommit={onSave}
            align="left"
            className="w-full border border-[#d9d9d9] px-2 py-1.5 text-[14px]"
          />
          <p className="mt-1 text-[12px] text-[#6b6b6b]">
            Scrivi le lingue separate da virgola: compariranno una per riga.
          </p>
        </div>
      )}
    </div>
  );
}

function TrainingGroup({
  title,
  items,
  character,
  saving,
  onToggle,
}: {
  title: string;
  items: string[];
  character: Character;
  saving: boolean;
  onToggle: (item: string) => void;
}) {
  return (
    <div className="border-t border-[#e7e7e7] py-2 first:border-t-0 first:pt-0">
      <h3 className="ddb-label !text-[11px]">{title}</h3>
      <ul className="mt-0.5">
        {items.map((item) => {
          const trained = character.trainingProficiencies.includes(item);
          return (
            <li key={item} className="flex items-center py-0.5">
              <ProfDot
                filled={trained}
                label={`Addestramento: ${item}, ${trained ? "sì" : "no"}`}
                disabled={saving}
                onToggle={() => onToggle(item)}
              />
              <span className={`min-w-0 text-[13.5px] leading-snug break-words ${trained ? "" : "text-[#9a9a9a]"}`}>{item}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Sfondo fantasy a tutto schermo, ben visibile ai margini e negli spazi tra i pannelli. */
export function DiaryBackdrop({ theme = "pergamena" }: { theme?: string }) {
  const filter =
    theme === "cremisi"
      ? "saturate(1.35) hue-rotate(-8deg) brightness(1.02) contrast(1.04)"
      : theme === "nero"
        ? "grayscale(0.5) brightness(0.88) contrast(1.06)"
        : "brightness(1.1) saturate(1.12) contrast(1.03)";
  return (
    <div aria-hidden className="fixed inset-0">
      <img
        src={bgImage}
        alt=""
        className="h-full w-full object-cover object-[50%_30%]"
        style={{ filter }}
      />
      {/* Solo una leggera vignettatura ai bordi: lo sfondo resta protagonista */}
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(15,4,4,.22),transparent_16%,transparent_84%,rgba(15,4,4,.22)),linear-gradient(180deg,rgba(15,4,4,.14),transparent_22%,transparent_78%,rgba(15,4,4,.28))]" />
    </div>
  );
}

function HitPoints({
  state,
  character,
  busy,
  saving,
  onPatch,
  onSaveCharacter,
}: {
  state: SchedaState;
  character: Character;
  busy: boolean;
  saving: boolean;
  onPatch: (patch: Patch) => void;
  onSaveCharacter: (patch: Partial<Character>) => void;
}) {
  const [heal, setHeal] = useState("");
  const [damage, setDamage] = useState("");
  const amount = (text: string) => {
    const n = Number.parseInt(text, 10);
    return Number.isNaN(n) || n < 0 ? 0 : n;
  };
  const applyHeal = () => {
    const n = amount(heal);
    if (n > 0) onPatch({ hpCurrent: Math.min(state.hpMax, state.hpCurrent + n) });
    setHeal("");
  };
  const applyDamage = () => {
    let n = amount(damage);
    if (n > 0) {
      const fromTemp = Math.min(state.hpTemp, n);
      n -= fromTemp;
      onPatch({
        hpTemp: state.hpTemp - fromTemp,
        hpCurrent: Math.max(0, state.hpCurrent - n),
      });
    }
    setDamage("");
  };
  return (
    <section aria-label="Punti Ferita" className="ddb-panel hp-box col-span-3 flex flex-col justify-center gap-1 px-3 py-2 min-[640px]:col-span-1">
      <div className="flex w-full items-center gap-3">
      <div className="hp-controls flex shrink-0 flex-col justify-center gap-2">
        <div className="flex gap-1">
          <input
            aria-label="Quantità di guarigione"
            type="number"
            inputMode="numeric"
            min={0}
            value={heal}
            onChange={(e) => setHeal(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") applyHeal(); }}
            className="h-9 w-11 shrink-0 border border-[#d9d9d9] px-1 text-center text-[15px] outline-none focus:border-[#b42318]"
          />
          <button
            type="button"
            disabled={busy}
            onClick={applyHeal}
            className="ddb-cond min-h-9 min-w-0 flex-1 border border-[#7ba05b] px-1 py-0.5 text-[10.5px] font-bold tracking-[0.02em] whitespace-nowrap text-[#4c7a34] uppercase hover:bg-[#eef5e6] disabled:opacity-50"
          >
            Guarigione
          </button>
        </div>
        <div className="flex gap-1">
          <input
            aria-label="Quantità di danni"
            type="number"
            inputMode="numeric"
            min={0}
            value={damage}
            onChange={(e) => setDamage(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") applyDamage(); }}
            className="h-9 w-11 shrink-0 border border-[#d9d9d9] px-1 text-center text-[15px] outline-none focus:border-[#b42318]"
          />
          <button
            type="button"
            disabled={busy}
            onClick={applyDamage}
            className="ddb-cond min-h-9 min-w-0 flex-1 border border-[#d9a49e] px-1 py-0.5 text-[10.5px] font-bold tracking-[0.02em] whitespace-nowrap text-[#b42318] uppercase hover:bg-[#faf0ef] disabled:opacity-50"
          >
            Danni
          </button>
        </div>
      </div>

      <div className="min-w-0 flex-1">
        <div className="grid grid-cols-[1fr_auto_1fr_1fr] items-end text-center">
          <div>
            <p className="ddb-label hp-label"><span className="max-[1179px]:hidden">Attuali</span><span className="min-[1180px]:hidden">Att.</span></p>
            <InlineNumber key={`hp-${state.hpCurrent}`} label="Punti Ferita attuali" value={state.hpCurrent} min={0} max={999} onCommit={(v) => onPatch({ hpCurrent: Math.min(v, state.hpMax) })} className="hp-num leading-tight font-medium" />
          </div>
          <span aria-hidden className="pb-1 text-[22px] text-[#9a9a9a]">/</span>
          <div>
            <p className="ddb-label hp-label">Max</p>
            <InlineNumber key={`hpmax-${state.hpMax}`} label="Punti Ferita massimi" value={state.hpMax} min={1} max={999} onCommit={(v) => onPatch({ hpMax: v, hpCurrent: Math.min(state.hpCurrent, v) })} className="hp-num leading-tight font-medium" />
          </div>
          <div>
            <p className="ddb-label hp-label">Temp.</p>
            <InlineNumber key={`hptemp-${state.hpTemp}`} label="Punti Ferita temporanei" value={state.hpTemp} min={0} max={999} onCommit={(v) => onPatch({ hpTemp: v })} className="hp-num-temp leading-tight font-medium text-[#555]" />
          </div>
        </div>
        <p className="ddb-cond hp-caption flex items-center justify-center gap-3 text-[12px] font-bold tracking-[0.07em] uppercase">
          Punti Ferita
          <span className="flex items-center gap-1 tracking-normal normal-case">
            Dadi Vita
            <InlineText key={`hd-${character.hitDice}`} label="Dadi Vita" value={character.hitDice} maxLength={60} onCommit={(hitDice) => onSaveCharacter({ hitDice })} className="!w-12 text-[14px] font-bold" />
          </span>
        </p>
      </div>
      </div>
      <div className="flex w-full flex-nowrap items-center justify-between gap-x-2 border-t border-[#e7e7e7] pt-1" aria-label="Tiri contro morte">
        {(["successes", "failures"] as const).map((kind) => {
          const count = character.deathSaves[kind];
          const label = kind === "successes" ? "Successi" : "Fallimenti";
          return (
            <div
              key={kind}
              className="flex min-w-0 items-center gap-1"
              title={`Tiri contro morte: ${label.toLowerCase()} ${count} su 3`}
            >
              <span className={`ddb-cond text-[11.5px] font-bold tracking-[0.05em] whitespace-nowrap uppercase ${kind === "successes" ? "text-[#4c7a34]" : "text-[#b42318]"}`}>
                {label} <span className="text-[#333]">{count}/3</span>
              </span>
              <span className="death-pips flex items-center justify-center">
                {[0, 1, 2].map((i) => {
                  const filled = i < count;
                  return (
                    <Diamond
                      key={i}
                      filled={filled}
                      size={13}
                      label={`${label} contro morte: ${count} su 3, imposta a ${filled && i === count - 1 ? i : i + 1}`}
                      disabled={saving}
                      onToggle={() =>
                        onSaveCharacter({
                          deathSaves: { ...character.deathSaves, [kind]: filled && i === count - 1 ? i : i + 1 },
                        })
                      }
                    />
                  );
                })}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function DefensesConditions({
  character,
  saving,
  onSave,
  onEditDefenses,
}: {
  character: Character;
  saving: boolean;
  onSave: (patch: Partial<Character>) => void;
  onEditDefenses: () => void;
}) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const value = draft.trim();
    if (!value) return;
    if (!character.conditions.some((c) => c.toLowerCase() === value.toLowerCase())) {
      onSave({ conditions: [...character.conditions, value].slice(0, 20) });
    }
    setDraft("");
  };
  return (
    <section aria-label="Difese e condizioni" className="ddb-panel defenses-box grid min-w-0 flex-1 min-[1180px]:grid-cols-2">
      <div className="def-half px-3 py-2">
        <h2 className="ddb-cond flex items-center gap-2 text-[12.5px] font-bold tracking-[0.06em] uppercase">
          Difese
          <button type="button" aria-label="Modifica difese e resistenze" title="Modifica difese e resistenze" onClick={onEditDefenses} className="flex h-7 w-7 items-center justify-center text-[#9a9a9a] hover:text-[#b42318]">
            <Pencil size={13} aria-hidden />
          </button>
          <SectionHelp title="Difese" items={[
            { label: "Resistenza", text: "subisci metà dei danni di quel tipo." },
            { label: "Immunità", text: "non subisci danni o effetti di quel tipo." },
            { label: "Occhio di Lendys", text: "5 danni radiosi in meno subiti; 5 danni necrotici in più subiti." },
          ]} />
        </h2>
        <ScrollBox className="flex-1" innerClassName="def-scroll" label="Elenco difese, scorrevole">
        <ul className="mt-1 space-y-0.5">
          {character.title.prefixEffect && (
            <li className="flex items-baseline gap-1.5 text-[13.5px]">
              <Shield size={13} aria-hidden className="shrink-0 translate-y-0.5 text-[#4c7a34]" />
              <span>
                {character.title.prefixEffect}
                {character.title.prefix && (
                  <span className="text-[#6b6b6b]"> (titolo: {character.title.prefix})</span>
                )}
              </span>
            </li>
          )}
          {character.title.suffixEffect && (
            <li className="flex items-baseline gap-1.5 text-[13.5px]">
              <Shield size={13} aria-hidden className="shrink-0 translate-y-0.5 text-[#b42318]" />
              <span>
                {character.title.suffixEffect}
                {character.title.suffix && (
                  <span className="text-[#6b6b6b]"> (titolo: {character.title.suffix})</span>
                )}
              </span>
            </li>
          )}
        </ul>
        {character.resistances.length === 0 ? (
          <p className="mt-1 text-[13px] text-[#6b6b6b]">Nessuna altra difesa segnata.</p>
        ) : (
          <ul className="mt-1 space-y-0.5">
            {character.resistances.map((r) => (
              <li key={r.id} className="flex items-baseline gap-1.5 text-[13.5px]">
                <Shield size={13} aria-hidden className="shrink-0 translate-y-0.5 text-[#4c7a34]" />
                <span>
                  {r.name}
                  {r.detail && <span className="text-[#6b6b6b]"> ({r.detail})</span>}
                </span>
              </li>
            ))}
          </ul>
        )}
        </ScrollBox>
      </div>
      <div className="def-half border-t border-[#e7e7e7] px-3 py-2 min-[1180px]:border-t-0 min-[1180px]:border-l">
        <h2 className="ddb-cond flex items-center gap-2 text-[12.5px] font-bold tracking-[0.06em] uppercase">Condizioni
        <SectionHelp title="Condizioni" items={[
          { label: "Condizioni", text: "stati come Prono o Spaventato: applica i loro effetti finché restano segnati." },
          { label: "Concentrazione", text: "un solo incantesimo alla volta; subendo danni, TS Costituzione o la perdi." },
        ]} /></h2>
        <ScrollBox className="flex-1" innerClassName="def-scroll" label="Condizioni attive, contenuto scorrevole">
        {character.conditions.length === 0 ? (
          <p className="mt-1 text-[13px] text-[#6b6b6b]">Aggiungi condizioni attive</p>
        ) : (
          <ul className="mt-1.5 flex flex-wrap gap-1.5" aria-label="Condizioni attive">
            {character.conditions.map((condition) => (
              <li key={condition} className="flex items-center gap-1 rounded-full border border-[#d9a49e] bg-[#faf0ef] py-0.5 pr-1 pl-2.5 text-[13px] font-medium text-[#8f1d14]">
                {condition}
                <button
                  type="button"
                  aria-label={`Rimuovi la condizione ${condition}`}
                  disabled={saving}
                  onClick={() => onSave({ conditions: character.conditions.filter((c) => c !== condition) })}
                  className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-[#f3d9d5] disabled:opacity-50"
                >
                  <X size={13} aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
        </ScrollBox>
        <form
          className="mt-2 flex gap-1.5"
          onSubmit={(e) => { e.preventDefault(); add(); }}
        >
          <input
            aria-label="Nuova condizione attiva"
            list="condizioni-suggerite"
            value={draft}
            maxLength={60}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Condizione"
            className="h-9 min-w-0 flex-1 border border-[#d9d9d9] px-2 text-[14px] outline-none focus:border-[#b42318]"
          />
          <datalist id="condizioni-suggerite">
            {CONDITION_SUGGESTIONS.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
          <button type="submit" aria-label="Aggiungi condizione" disabled={saving || !draft.trim()} className="ddb-cond inline-flex min-h-9 shrink-0 items-center gap-1 border border-[#b42318] px-2 py-1 text-[11px] font-bold tracking-wide whitespace-nowrap text-[#b42318] uppercase hover:bg-[#b42318] hover:text-white disabled:opacity-40">
            <Plus size={14} aria-hidden /> <span className="hidden min-[1500px]:inline">Aggiungi</span>
          </button>
        </form>
      </div>
    </section>
  );
}

type ActionFilter = "tutti" | "attacco" | "azione" | "azione bonus" | "reazione" | "altro" | "uso limitato";
const ACTION_FILTERS: { id: ActionFilter; label: string }[] = [
  { id: "tutti", label: "Tutti" },
  { id: "attacco", label: "Attacco" },
  { id: "azione", label: "Azione" },
  { id: "azione bonus", label: "Azione bonus" },
  { id: "reazione", label: "Reazione" },
  { id: "altro", label: "Altro" },
  { id: "uso limitato", label: "Uso limitato" },
];


/** Incantesimi preparati ora (sempre preparati inclusi), una sola fonte per scheda e Incanalare. */
function preparedSpellLabels(character: Character): { key: string; label: string }[] {
  const isAlways = (spell: (typeof PALADIN_SPELLS)[number]) =>
    (spell.oathAt !== undefined && character.level >= spell.oathAt) ||
    (spell.alwaysAt !== undefined && character.level >= spell.alwaysAt);
  return [
    ...PALADIN_SPELLS.filter(
      (spell) =>
        character.level >= unlockAt(spell.level) &&
        (isAlways(spell) || character.preparedSpells.includes(spell.name)),
    ).map((spell) => ({
      key: spell.name,
      label: `${spell.level}° ${spell.name}${isAlways(spell) ? " (SP)" : ""}`,
    })),
    ...character.customSpells
      .filter((spell) => spell.prepared)
      .map((spell) => ({
        key: spell.id,
        label: `${spell.level === 0 ? "Truc." : `${spell.level}°`} ${spell.name}`,
      })),
  ];
}

type ChannelOption = {
  id: string;
  name: string;
  unlockLevel: number;
  action: string;
  target: string;
  duration: string;
  effect: string;
  reminder: string;
};

/**
 * Incanalare Divinità espandibile: cosa può fare Irath, in parole semplici.
 * Opzioni del paladino e del Giuramento di Devozione (regole 2024, riassunti originali).
 * Nessuna opzione «recupera uno slot»: per il paladino 2024 non è prevista.
 */
function ChannelDivinitySection({
  state,
  character,
  busy,
  saving,
  onPatch,
  onSaveCharacter,
}: {
  state: SchedaState;
  character: Character;
  busy: boolean;
  saving: boolean;
  onPatch: (patch: Patch) => void;
  onSaveCharacter: (patch: Partial<Character>) => void;
}) {
  const [open, setOpen] = useState(false);
  const row = progressionFor(character.level);
  const total = row.channel;
  const remaining = Math.min(state.channelDivinity, total);
  const chaMod = abilityMod(character.abilities.cha);
  const prepared = preparedSpellLabels(character);
  const options: ChannelOption[] = [
    {
      id: "percezione-divino",
      name: "Percezione del divino",
      unlockLevel: 3,
      action: "Azione bonus",
      target: "Intorno a te, entro 18 m",
      duration: "10 minuti (o finché sei Incapacitato)",
      effect:
        "Apri la tua consapevolezza al divino: sai dove si trovano celestiali, immondi e non morti entro 18 m e di che tipo sono. Percepisci anche luoghi o oggetti consacrati o profanati magicamente nella stessa area. Utile prima di entrare in una stanza sospetta.",
      reminder: "Percezione del divino attiva: celestiali, immondi e non morti entro 18 m (10 minuti).",
    },
    {
      id: "arma-sacra",
      name: "Arma sacra (Giuramento di Devozione)",
      unlockLevel: 3,
      action: "Quando compi l'azione di Attacco",
      target: "Un'arma da mischia che impugni",
      duration: "10 minuti (termina se l'arma lascia la tua mano o sei Incapacitato)",
      effect: `Consacri l'arma: aggiungi il modificatore di Carisma (${signed(chaMod)}) ai tiri per colpire con quell'arma, che emette luce intensa per 6 m e luce fioca per altri 6 m. I danni dell'arma possono essere radianti invece del tipo normale, a tua scelta a ogni colpo.`,
      reminder: `Arma sacra attiva: ${signed(chaMod)} ai tiri per colpire, luce 6 m + 6 m, danni radianti a scelta (10 minuti).`,
    },
    {
      id: "rimprovero-empio",
      name: "Rimprovero dell'empio (Giuramento di Devozione)",
      unlockLevel: 3,
      action: "Azione di Magia (presenti il simbolo sacro)",
      target: "Immondi e non morti entro 9 m",
      duration: "1 minuto (o finché subiscono danni)",
      effect: `Ogni immondo o non morto entro 9 m deve superare un tiro salvezza su Saggezza (CD ${character.spellSaveDc}) o resta Spaventato per 1 minuto: deve allontanarsi da te il più possibile e, finché ti vede, non può avvicinarsi volontariamente. Se non ha dove fuggire, si difende schivando.`,
      reminder: `Rimprovero dell'empio attivo: immondi/non morti spaventati entro 9 m (CD ${character.spellSaveDc}, 1 minuto).`,
    },
    {
      id: "scacciare-nemici",
      name: "Scacciare i nemici",
      unlockLevel: 9,
      action: "Azione di Magia",
      target: "Creature a tua scelta entro 18 m",
      duration: "1 minuto (o finché subiscono danni)",
      effect: `Pronunci parole di rimprovero divino: ogni creatura scelta entro 18 m deve superare un tiro salvezza su Saggezza (CD ${character.spellSaveDc}) o resta Spaventata per 1 minuto. Finché è spaventata in questo modo la sua velocità è 0 e non può beneficiare di bonus alla velocità.`,
      reminder: `Scacciare i nemici attivo: nemici spaventati e velocità 0 (CD ${character.spellSaveDc}, 1 minuto).`,
    },
  ];

  const useOption = (option: ChannelOption) => {
    if (remaining <= 0) return;
    onPatch({ channelDivinity: remaining - 1 });
    onSaveCharacter({ channelActive: option.reminder });
  };

  return (
    <section aria-label="Incanalare Divinità" className="rounded border border-[#e3c7c3] bg-[#fdf9f8] px-3 py-2.5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <button
          type="button"
          aria-expanded={open}
          aria-label={`${open ? "Chiudi" : "Apri"} la sezione Incanalare Divinità`}
          onClick={() => setOpen((v) => !v)}
          className="flex min-h-10 min-w-0 flex-1 items-center gap-2 text-left"
        >
          <Flame size={18} aria-hidden className="shrink-0 text-[#b42318]" />
          <span className="min-w-0">
            <span className="block text-[16px] leading-tight font-bold">Incanalare Divinità</span>
            <span className="block text-[13px] leading-tight text-[#444]">
              {total === 0
                ? "Si sblocca al livello 3"
                : `${remaining} usi su ${total} · CD incantesimi ${character.spellSaveDc} · riposo breve +1 uso, riposo lungo tutti`}
            </span>
          </span>
          <ChevronDown size={18} aria-hidden className={`shrink-0 text-[#555] transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
        {total > 0 && (
          <Pips
            label="Incanalare Divinità"
            total={total}
            remaining={remaining}
            disabled={busy}
            onSet={(v) => onPatch({ channelDivinity: v })}
          />
        )}
      </div>

      {character.channelActive && (
        <div role="status" className="mt-2 flex flex-wrap items-center gap-2 border border-[#d9a49e] bg-[#faf0ef] px-3 py-2">
          <p className="min-w-0 flex-1 text-[14px] leading-snug">
            <span className="font-bold text-[#8f1d14]">Effetto attivo:</span> {character.channelActive}
          </p>
          <button
            type="button"
            disabled={saving}
            onClick={() => onSaveCharacter({ channelActive: "" })}
            className="ddb-cond min-h-8 shrink-0 border border-[#b42318] px-2.5 py-1 text-[11px] font-bold tracking-wide text-[#b42318] uppercase hover:bg-[#b42318] hover:text-white disabled:opacity-50"
          >
            Termina effetto
          </button>
        </div>
      )}

      {open && (
        <div className="mt-2 space-y-2">
          <p className="text-[14px] leading-relaxed text-[#333]">
            È la riserva di energia divina di Irath: ogni opzione qui sotto consuma{" "}
            <strong>1 uso</strong>. Tocca <strong>Usa</strong> quando la attivi in gioco: l'uso
            viene scalato e resta un promemoria dell'effetto attivo. I rombi qui sopra servono
            per correggere gli usi a mano.
          </p>
          {options.map((option) => {
            const locked = character.level < option.unlockLevel;
            return (
              <article
                key={option.id}
                className={`border px-3 py-2.5 ${locked ? "border-[#e7e7e7] bg-[#fafafa] text-[#666]" : "border-[#dedede] bg-white"}`}
              >
                <div className="flex flex-wrap items-start gap-2">
                  <h4 className="min-w-0 flex-1 text-[15.5px] leading-tight font-bold">
                    {option.name}
                    {locked && (
                      <span className="ml-2 align-middle text-[12px] font-bold tracking-wide text-[#b42318] uppercase">
                        {" — dal livello "}{option.unlockLevel}
                      </span>
                    )}
                  </h4>
                  <button
                    type="button"
                    aria-label={`Usa ${option.name}: consuma 1 uso di Incanalare Divinità`}
                    disabled={locked || busy || remaining <= 0}
                    onClick={() => useOption(option)}
                    className={`ddb-cond min-h-9 shrink-0 px-4 py-1.5 text-[12px] font-bold tracking-wide uppercase ${
                      locked
                        ? "cursor-not-allowed border border-[#bbb] bg-[#e8e8e8] text-[#666]"
                        : "bg-[#b42318] text-white hover:bg-[#8f1d14] disabled:opacity-40"
                    }`}
                  >
                    {locked ? `Dal liv. ${option.unlockLevel}` : "Usa"}
                  </button>
                </div>
                <dl className="mt-1.5 grid gap-x-4 gap-y-1 text-[13.5px] sm:grid-cols-3">
                  <div>
                    <dt className="ddb-label !text-[10.5px] !text-left">Azione richiesta</dt>
                    <dd className="leading-snug">{option.action}</dd>
                  </div>
                  <div>
                    <dt className="ddb-label !text-[10.5px] !text-left">Bersaglio / area</dt>
                    <dd className="leading-snug">{option.target}</dd>
                  </div>
                  <div>
                    <dt className="ddb-label !text-[10.5px] !text-left">Durata</dt>
                    <dd className="leading-snug">{option.duration}</dd>
                  </div>
                </dl>
                <p className="mt-1.5 text-[14px] leading-relaxed">{option.effect}</p>
              </article>
            );
          })}
          {total > 0 && remaining <= 0 && (
            <p role="status" className="text-[14px] font-semibold text-[#8f1d14]">
              Nessun uso rimasto: un riposo breve ne recupera 1, un riposo lungo li ripristina tutti.
            </p>
          )}

          <div className="border border-[#dedede] bg-[#fdf9f8] px-3 py-2.5">
            <h4 className="ddb-label flex items-center gap-1 !text-[11.5px] !text-left">
              Incantesimi preparati ora ({prepared.length})
            <SectionHelp title="Incantesimi" items={[
              { label: "CD incantesimi", text: "8 + competenza + Carisma: il bersaglio deve eguagliarla col tiro salvezza." },
              { label: "Slot", text: "usi per lanciare incantesimi di quel livello; tornano col riposo lungo." },
              { label: "Rituale", text: "lancio più lungo senza consumare lo slot, se l'incantesimo lo permette." },
              { label: "Concentrazione", text: "un solo incantesimo alla volta; subendo danni, TS Costituzione o la perdi." },
            ]} />
            </h4>
            {prepared.length === 0 ? (
              <p className="mt-1 text-[14px] text-[#444]">
                Nessun incantesimo preparato: segnali nella scheda Incantesimi.
              </p>
            ) : (
              <ul className="mt-1.5 flex flex-wrap gap-1.5">
                {prepared.map((spell) => (
                  <li key={spell.key} className="rounded-full border border-[#d9a49e] bg-white px-2.5 py-1 text-[13.5px] font-medium text-[#8f1d14]">
                    {spell.label}
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-1.5 text-[12.5px] text-[#555]">
              SP = sempre preparato (Giuramento o privilegio). Al livello {character.level} prepari{" "}
              {row.prepared} incantesimi più gli SP; gli slot si segnano nella scheda Incantesimi.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

function ActionsTab({
  state,
  character,
  busy,
  saving,
  onPatch,
  onSaveCharacter,
  onRoll,
  onDamageRoll,
  onGoFamiliar,
}: {
  state: SchedaState;
  character: Character;
  busy: boolean;
  saving: boolean;
  onPatch: (patch: Patch) => void;
  onSaveCharacter: (patch: Partial<Character>) => void;
  onRoll: (label: string, bonus: number) => void;
  onDamageRoll: (label: string, damageText: string, breakdown?: string) => void;
  onGoFamiliar: () => void;
}) {
  const [filter, setFilter] = useState<ActionFilter>("tutti");
  const [query, setQuery] = useState("");
  const [managing, setManaging] = useState(false);
  const [openHelp, setOpenHelp] = useState<string | null>(null);
  const [editingSpecialty, setEditingSpecialty] = useState<string | null>(null);
  const [specialtyDraft, setSpecialtyDraft] = useState("");
  const layMax = 5 * character.level;
  const breathDc = 8 + character.proficiencyBonus + abilityMod(character.abilities.con);
  const q = query.trim().toLowerCase();
  const matchesQuery = (text: string) => !q || text.toLowerCase().includes(q);
  const visibleWeapons = character.weapons.filter((weapon) =>
    matchesQuery(
      `${weapon.name} ${weapon.detail} ${weapon.extra} ${weapon.specialty || weaponSpecialtyDefault(weapon.name)} ${weaponSpecialtyHelp(weapon.name).map((h) => `${h.term} ${h.text}`).join(" ")}`,
    ),
  );
  const showWeapons =
    filter === "tutti" || filter === "attacco" || filter === "azione" || Boolean(q);
  const showStandard =
    (filter === "tutti" || filter === "azione" || filter === "altro" || filter === "reazione") &&
    matchesQuery("Azioni in combattimento Attacco Scatto Disimpegno Schivata Afferrare Aiutare Nascondersi Improvvisare Influenzare Magia Prepararsi Cercare Spingere Studiare Utilizzare un oggetto Reazione Attacco di opportunità");
  const resourceVisible = (kind: ActionFilter, text = "") =>
    (filter === "tutti" || filter === "uso limitato" || filter === kind) && matchesQuery(text);
  const showChannel =
    (filter === "tutti" || filter === "uso limitato" || filter === "azione" || filter === "azione bonus") &&
    matchesQuery("Incanalare Divinità Percezione del divino Arma sacra Rimprovero dell'empio Scacciare i nemici Incantesimi preparati");
  const showResources =
    resourceVisible("azione bonus", "Imposizione delle Mani Punizione divina") ||
    resourceVisible("azione", "Soffio d'Acido Fido destriero") ||
    resourceVisible("uso limitato", MAGIC_CATALOG.filter((i) => i.charges).map((i) => `${i.name} ${i.charges?.label ?? ""}`).join(" ")) ||
    showChannel;

  return (
    <div>
      {/* 1 · Armi e attacchi: titolo con lente e imbuto piccoli sulla stessa riga */}
      <SearchFilterHeading
        label="azioni"
        addAction={{ label: "Aggiungi arma", onClick: () => setManaging(true) }}
        forceOpen={Boolean(query)}
        filterActive={filter !== "tutti"}
        className="border-b-2 border-[#e3c7c3] pb-1.5"
        heading={
          <h3 className="text-[14px]">
            <span className="ddb-cond font-bold tracking-[0.05em] text-[#b42318] uppercase">Armi e attacchi</span>
            <span className="text-[#444]"> • Attacchi per azione: {character.level >= 5 ? 2 : 1}</span>
            <SectionHelp title="Azioni" items={[
              { label: "Azione", text: "nel tuo turno: movimento, un'azione, eventuale azione bonus e una reazione per round." },
              { label: "Attacco Extra", text: "dal livello 5 attacchi due volte con l'azione di Attacco." },
              { label: "A colpire / Danni", text: "a colpire 1d20 + Forza + competenza; ai danni solo Forza (competenza no)." },
            ]} />
          </h3>
        }
        trailing={
          <button
            type="button"
            aria-expanded={managing}
            onClick={() => setManaging((v) => !v)}
            className="ddb-cond min-h-8 text-[11px] font-bold tracking-[0.06em] text-[#b42318] uppercase hover:underline"
          >
            Gestisci personalizzato
          </button>
        }
        search={
          <label className="relative min-w-44 flex-1">
            <Search size={15} aria-hidden className="pointer-events-none absolute top-1/2 left-2 -translate-y-1/2 text-[#6b6b6b]" />
            <input
              type="search"
              aria-label="Cerca un'azione o un attacco"
              placeholder="Cerca un'azione o un attacco…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-10 w-full border border-[#999] bg-white pr-2 pl-8 text-[16px] outline-none placeholder:italic placeholder:text-[#6b6b6b] focus:border-[#b42318]"
            />
          </label>
        }
        filters={
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtra le azioni">
            {ACTION_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filter === f.id}
                onClick={() => setFilter(f.id)}
                className={`ddb-cond min-h-8 rounded-sm px-2.5 py-1 text-[11.5px] font-bold tracking-[0.05em] uppercase ${
                  filter === f.id ? "bg-[#b42318] text-white" : "bg-[#eeeeee] text-[#555] hover:bg-[#e2e2e2]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        }
      />

      {managing && (
        <div className="mt-2">
          <ListEditor
            title="Armi e attacchi"
            items={character.weapons}
            nameLabel="Nome dell'arma o attacco"
            detailLabel="Bonus di attacco o CD"
            extraLabel="Danno & tipo / note"
            addLabel="Aggiungi arma"
            emptyText="Nessuna arma segnata: aggiungi la prima."
            saving={saving}
            onChange={(weapons) => onSaveCharacter({ weapons })}
            columns={["Nome", "Bonus att. o CD", "Danno & tipo / note"]}
          />
        </div>
      )}

      {showWeapons && (
        <div className="mt-1">
          <div aria-hidden className="hidden grid-cols-[minmax(0,1.25fr)_4.6rem_3.6rem_minmax(4.4rem,0.75fr)_minmax(0,1.15fr)] gap-2 border-b border-[#e0e0e0] pb-1 @min-[560px]:grid">
            <span className="ddb-label">Attacco</span>
            <span className="ddb-label">Gittata / CD</span>
            <span className="ddb-label">Colpire</span>
            <span className="ddb-label">Danni</span>
            <span className="ddb-label">Note</span>
          </div>
          {character.weapons.length === 0 && (
            <p className="py-2 text-[14px] text-[#6b6b6b]">Nessun attacco segnato: usa «Gestisci personalizzato» per aggiungerne uno.</p>
          )}
          {character.weapons.length > 0 && visibleWeapons.length === 0 && (
            <p className="py-2 text-[14px] text-[#6b6b6b]">Nessun attacco corrisponde a «{query.trim()}».</p>
          )}
          <ul>
            {visibleWeapons.map((weapon) => {
              const attack = weaponAttackFor(character, weapon);
              const bonus = attack?.bonus ?? null;
              const isBreath = /soffio/i.test(weapon.name);
              const dmg = weaponDamageFor(character, weapon);
              const damage = dmg.display;
              const extraNote = weapon.extra.split("·").slice(1).join("·").trim();
              const subtitle = isBreath
                ? "Arma a soffio"
                : bonus === null
                  ? weapon.detail
                  : `Attacco con arma${attack?.breakdown ? ` · ${attack.breakdown}` : ""}`;
              const note = [extraNote, bonus === null && !isBreath ? "" : ""].filter(Boolean).join(" · ");
              const specialtyText = weapon.specialty || weaponSpecialtyDefault(weapon.name);
              const specialtyHelp = weaponSpecialtyHelp(weapon.name);
              const specialtySegments = specialtyText.split("·").map((x) => x.trim()).filter(Boolean);
              const specialtyChips = (
                specialtySegments.length > 1 && !specialtySegments[0]?.includes(",") && !specialtySegments[0]?.startsWith("Padronanza")
                  ? specialtySegments.slice(1)
                  : specialtySegments
              ).flatMap((segment) =>
                segment.startsWith("Padronanza") ? [segment] : segment.split(",").map((x) => x.trim()).filter(Boolean),
              );
              const chips = specialtyChips.length > 0 ? specialtyChips : specialtyHelp.map((h) => h.term);
              const helpForChip = (chip: string) =>
                specialtyHelp.find((h) => chip.toLowerCase().startsWith(h.term.toLowerCase()) || h.term.toLowerCase().startsWith(chip.toLowerCase()));
              return (
                <li key={weapon.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2.5 gap-y-0.5 border-b border-[#f0f0f0] py-2.5 last:border-b-0 @min-[560px]:grid-cols-[minmax(0,1.25fr)_4.6rem_3.6rem_minmax(4.4rem,0.75fr)_minmax(0,1.15fr)]">
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 text-[15px] font-medium">
                      <Swords size={14} aria-hidden className="shrink-0 text-[#b42318]" />
                      <span className="leading-tight">{weapon.name}</span>
                    </p>
                    <p className="pl-5 text-[12px] text-[#6b6b6b]">
                      {subtitle}
                      <span className="@min-[560px]:hidden">
                        {" · "}{isBreath ? `CD ${breathDc} Des.` : bonus !== null ? `Bonus ${signed(bonus)}` : ""}
                        {" · Danni "}
                        {parseDamageFormula(damage) ? (
                          <button
                            type="button"
                            aria-label={`Tira i danni di ${weapon.name}: ${damage}`}
                            onClick={() => onDamageRoll(`Danni: ${weapon.name}`, dmg.formulaText, dmg.breakdown)}
                            className="min-h-0 font-semibold text-[#8f1d14] underline decoration-dotted underline-offset-2"
                          >
                            {damage}
                          </button>
                        ) : (
                          damage
                        )}
                        {note && <> · {note}</>}
                      </span>
                    </p>
                    {(chips.length > 0 || specialtyText) && (
                      <p className="flex flex-wrap items-center gap-1 pl-5">
                        {chips.map((chip) => {
                          const key = `${weapon.id}:${chip}`;
                          const open = openHelp === key;
                          return (
                            <button key={chip} type="button"
                              aria-expanded={open}
                              aria-label={`${open ? "Chiudi" : "Apri"} spiegazione ${chip} di ${weapon.name}`}
                              onClick={() => setOpenHelp(open ? null : key)}
                              className={`min-h-0 rounded-full border px-2 py-0.5 text-[11.5px] font-semibold ${chip.startsWith("Padronanza") ? "border-[#b42318] bg-[#faf0ef] text-[#8f1d14]" : "border-[#d9d9d9] bg-[#fafafa] text-[#444]"}`}>
                              {chip}
                            </button>
                          );
                        })}
                        <button
                          type="button"
                          aria-expanded={editingSpecialty === weapon.id}
                          aria-label={`Modifica proprietà e padronanza di ${weapon.name} con la matita`}
                          title="Modifica proprietà e padronanza"
                          onClick={() => {
                            setSpecialtyDraft(specialtyText);
                            setEditingSpecialty(editingSpecialty === weapon.id ? null : weapon.id);
                          }}
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[#9a9a9a] hover:text-[#b42318]"
                        >
                          <Pencil size={12} aria-hidden />
                        </button>
                      </p>
                    )}
                    {editingSpecialty === weapon.id && (
                      <div className="mt-1 ml-5 rounded border border-[#e3c7c3] bg-[#fdf9f8] p-2">
                        <label className="ddb-label block !text-left" htmlFor={`specialty-${weapon.id}`}>
                          Proprietà e padronanza di {weapon.name}
                        </label>
                        <textarea
                          id={`specialty-${weapon.id}`}
                          value={specialtyDraft}
                          maxLength={300}
                          rows={2}
                          onChange={(e) => setSpecialtyDraft(e.target.value)}
                          className="mt-1 w-full border border-[#d9d9d9] bg-white px-2 py-1.5 text-[14px] outline-none focus:border-[#b42318]"
                        />
                        <div className="mt-1.5 flex gap-1.5">
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => {
                              const v = specialtyDraft.trim().slice(0, 300);
                              if (v !== specialtyText) {
                                onSaveCharacter({
                                  weapons: character.weapons.map((w) =>
                                    w.id === weapon.id ? { ...w, specialty: v } : w,
                                  ),
                                });
                              }
                              setEditingSpecialty(null);
                            }}
                            className="ddb-cond min-h-8 bg-[#b42318] px-3 py-1 text-[11px] font-bold tracking-wide text-white uppercase disabled:opacity-50"
                          >
                            Salva proprietà
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingSpecialty(null)}
                            className="ddb-cond min-h-8 border border-[#ccc] px-3 py-1 text-[11px] font-bold tracking-wide uppercase"
                          >
                            Annulla
                          </button>
                        </div>
                      </div>
                    )}
                    {chips.map((chip) => {
                      const key = `${weapon.id}:${chip}`;
                      if (openHelp !== key) return null;
                      const help = helpForChip(chip);
                      return (
                        <p key={key} className="mt-1 ml-5 rounded border border-[#e7e7e7] bg-[#fafafa] px-2.5 py-2 text-[12.5px] leading-snug text-[#444]">
                          <strong>{help?.term ?? chip}:</strong> {help?.text ?? specialtyText}
                        </p>
                      );
                    })}
                  </div>
                  <span className="hidden text-[13.5px] @min-[560px]:block">
                    {isBreath ? <>CD {breathDc}<span className="block text-[11.5px] text-[#6b6b6b]">Destrezza</span></> : "—"}
                  </span>
                  <span className="hidden @min-[560px]:block">
                    {bonus !== null ? (
                      <button
                        type="button"
                        aria-label={`Tira per colpire con ${weapon.name}: 1d20 ${signed(bonus)}`}
                        title={`Colpire con ${weapon.name}: tira 1d20 ${signed(bonus)}`}
                        onClick={() => onRoll(`Attacco: ${weapon.name}`, bonus)}
                        className="min-h-9 rounded border border-[#d9d9d9] px-2.5 text-[15px] font-medium hover:border-[#b42318] hover:text-[#b42318]"
                      >
                        {signed(bonus)}
                      </button>
                    ) : (
                      <span className="text-[#9a9a9a]">—</span>
                    )}
                  </span>
                  <span className="hidden @min-[560px]:block">
                    {parseDamageFormula(damage) ? (
                      <button
                        type="button"
                        aria-label={`Tira i danni di ${weapon.name}: ${damage}`}
                        title={`Danni di ${weapon.name}: tira ${damage}`}
                        onClick={() => onDamageRoll(`Danni: ${weapon.name}`, dmg.formulaText, dmg.breakdown)}
                        className="inline-block max-w-full rounded border border-[#d9d9d9] bg-[#fafafa] px-2 py-1 text-[13.5px] break-words hover:border-[#b42318] hover:text-[#b42318]"
                      >
                        {damage}
                      </button>
                    ) : (
                      <span className="inline-block max-w-full rounded border border-[#d9d9d9] bg-[#fafafa] px-2 py-1 text-[13.5px] break-words">{damage}</span>
                    )}
                  </span>
                  <span className="hidden text-[12.5px] leading-snug break-words text-[#555] @min-[560px]:block">{note || "—"}</span>
                  {bonus !== null && (
                    <button
                      type="button"
                      aria-label={`Tira per colpire con ${weapon.name}: 1d20 ${signed(bonus)}`}
                      onClick={() => onRoll(`Attacco: ${weapon.name}`, bonus)}
                      className="min-h-9 rounded border border-[#d9d9d9] px-2.5 text-[15px] font-medium hover:border-[#b42318] hover:text-[#b42318] @min-[560px]:hidden"
                    >
                      {signed(bonus)}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* 2 · Risorse e opzioni speciali */}
      {showResources && (
        <section aria-label="Risorse e opzioni speciali" className="mt-5">
          <h3 className="ddb-cond flex items-center gap-1 border-b-2 border-[#e3c7c3] pb-1.5 text-[13px] font-bold tracking-[0.05em] text-[#b42318] uppercase">
            Risorse e opzioni speciali
          <SectionHelp title="Risorse" items={[
            { label: "Imposizione delle Mani", text: "riserva di PF da donare toccando; torna col riposo lungo." },
            { label: "Incanalare Divinità", text: "usi per effetti divini; 1 torna col riposo breve, tutti col lungo." },
            { label: "Punizione Divina", text: "dopo un colpo in mischia, spendi uno slot per danni radiosi extra." },
          ]} />
          </h3>
          <div className="mt-2.5 space-y-2">
        {resourceVisible("azione bonus", "Imposizione delle Mani") && (
          <ResourceRow
            name="Imposizione delle Mani"
            desc={`Riserva di guarigione: tocca una creatura e ripristina Punti Ferita dalla riserva (${layMax} punti al livello ${character.level}).`}
          >
            <span className="text-[18px] font-medium">
              {state.layOnHands}<span className="text-[13px] text-[#6b6b6b]"> / {layMax}</span>
            </span>
            <span className="flex gap-1">
              {[-5, -1, 1, 5].map((delta) => (
                <button
                  key={delta}
                  type="button"
                  aria-label={`${delta < 0 ? "Usa" : "Ripristina"} ${Math.abs(delta)} punti di Imposizione delle Mani`}
                  disabled={busy}
                  onClick={() => onPatch({ layOnHands: Math.min(layMax, Math.max(0, state.layOnHands + delta)) })}
                  className="min-h-8 min-w-9 rounded border border-[#d9d9d9] px-1.5 text-[13px] font-semibold hover:border-[#b42318] hover:text-[#b42318] disabled:opacity-50"
                >
                  {delta > 0 ? `+${delta}` : `−${Math.abs(delta)}`}
                </button>
              ))}
            </span>
          </ResourceRow>
        )}
        {resourceVisible("azione", "Soffio d'Acido") && (
          <ResourceRow
            name="Soffio d'Acido"
            desc={`Sostituisce un attacco: linea di acido, tiro salvezza Destrezza CD ${breathDc}. Usi per riposo lungo.`}
          >
            <Pips
              label="Usi del Soffio d'Acido"
              total={2}
              remaining={Math.min(character.breathUses, 2)}
              disabled={saving}
              onSet={(v) => onSaveCharacter({ breathUses: v })}
            />
          </ResourceRow>
        )}
        {resourceVisible("azione bonus", "Punizione divina") && (
          <ResourceRow
            name="Punizione divina"
            desc="Sempre preparata: 1 lancio gratuito per riposo lungo, poi consuma uno slot."
          >
            <Diamond
              filled={!character.smiteFreeUsed}
              size={14}
              label={character.smiteFreeUsed ? "Lancio gratuito di Punizione divina usato: tocca per ripristinarlo" : "Lancio gratuito di Punizione divina disponibile: tocca per segnarlo usato"}
              disabled={saving}
              onToggle={() => onSaveCharacter({ smiteFreeUsed: !character.smiteFreeUsed })}
            />
            <span className="text-[13px] text-[#555]">{character.smiteFreeUsed ? "usato" : "disponibile"}</span>
          </ResourceRow>
        )}
        {resourceVisible("azione", "Fido destriero") && character.level >= 5 && (
          <ResourceRow
            name="Fido destriero"
            desc={`Trova cavalcatura sempre preparato: ${character.familiar.summoned ? "cavalcatura evocata" : "cavalcatura non evocata"}, PF ${character.familiar.hpCurrent}/${character.familiar.hpMax}. Scheda completa, evocazione e tiri nella tab Famiglio.`}
          >
            <button
              type="button"
              onClick={onGoFamiliar}
              className="ddb-cond min-h-9 border border-[#b42318] px-3 py-1.5 text-[11.5px] font-bold tracking-wide whitespace-nowrap text-[#b42318] uppercase hover:bg-[#b42318] hover:text-white"
            >
              Apri Famiglio
            </button>
          </ResourceRow>
        )}
        {resourceVisible("uso limitato", MAGIC_CATALOG.filter((i) => i.charges).map((i) => `${i.name} ${i.charges?.label ?? ""}`).join(" ")) &&
          MAGIC_CATALOG.filter((item) => item.charges && matchesQuery(`${item.name} ${item.charges.label}`)).map((item) => {
            const charges = item.charges!;
            const maxCharges =
              charges.max === "carisma"
                ? Math.max(1, abilityMod(character.abilities.cha))
                : charges.max;
            const magicState = character.magicItems.find((m) => m.id === item.id);
            const remaining = Math.max(0, maxCharges - (magicState?.chargesUsed ?? 0));
            return (
              <ResourceRow
                key={item.id}
                name={`${item.name} — ${charges.label}`}
                desc={`Cariche dell'oggetto magico: si ricarica con un riposo ${charges.recharge}. Dettagli e sintonia in Inventario.`}
              >
                <Pips
                  label={`Cariche: ${charges.label}`}
                  total={maxCharges}
                  remaining={remaining}
                  disabled={saving}
                  onSet={(v) => {
                    const next = {
                      id: item.id,
                      attuned: magicState?.attuned ?? false,
                      bonusIncluded: magicState?.bonusIncluded ?? false,
                      chargesUsed: maxCharges - v,
                      note: magicState?.note ?? "",
                    };
                    onSaveCharacter({
                      magicItems: magicState
                        ? character.magicItems.map((m) => (m.id === item.id ? next : m))
                        : [...character.magicItems, next],
                    });
                  }}
                />
              </ResourceRow>
            );
          })}
        {showChannel && (
          <ChannelDivinitySection
            state={state}
            character={character}
            busy={busy}
            saving={saving}
            onPatch={onPatch}
            onSaveCharacter={onSaveCharacter}
          />
        )}
          </div>
        </section>
      )}
      {/* 3 · Azioni in combattimento */}
      {showStandard && (
        <section aria-label="Azioni in combattimento" className="mt-5">
          <h3 className="ddb-cond border-b-2 border-[#e3c7c3] pb-1.5 text-[13px] font-bold tracking-[0.05em] text-[#b42318] uppercase">
            Azioni in combattimento
          </h3>
          {filter !== "reazione" && (
            <p className="mt-2 border-l-2 border-[#e0e0e0] pl-2.5 text-[13.5px] leading-relaxed text-[#444]">
              Attacco, Scatto, Disimpegno, Schivata, Afferrare, Aiutare, Nascondersi, Improvvisare,
              Influenzare, Magia, Prepararsi, Cercare, Spingere, Studiare, Utilizzare un oggetto.
            </p>
          )}
          <p className="mt-2 text-[13.5px] leading-relaxed text-[#444]">
            <span className="font-semibold">Reazione — Attacco di opportunità:</span> quando una
            creatura lascia la tua portata, puoi usare la reazione per un attacco in mischia.
          </p>
        </section>
      )}

    </div>
  );
}

function ResourceRow({ name, desc, children }: { name: string; desc: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded border border-[#e7e7e7] bg-white px-3 py-2.5">
      <div className="min-w-0 flex-1 basis-56">
        <p className="text-[14.5px] font-bold">{name}</p>
        <p className="text-[13px] leading-snug text-[#555]">{desc}</p>
      </div>
      <div className="flex items-center gap-2">{children}</div>
    </div>
  );
}

function Pips({
  label,
  total,
  remaining,
  disabled,
  onSet,
}: {
  label: string;
  total: number;
  remaining: number;
  disabled?: boolean;
  onSet: (value: number) => void;
}) {
  return (
    <span className="flex items-center" role="group" aria-label={`${label}: ${remaining} su ${total} rimasti`}>
      {Array.from({ length: total }, (_, i) => {
        const filled = i < remaining;
        return (
          <Diamond
            key={i}
            filled={filled}
            size={13}
            label={`${label}: imposta a ${filled ? i : i + 1} rimasti`}
            disabled={disabled}
            onToggle={() => onSet(filled ? i : i + 1)}
          />
        );
      })}
      <span className="ml-1 text-[13.5px] font-medium">{remaining}/{total}</span>
    </span>
  );
}

function SlotRows({
  state,
  character,
  busy,
  onPatch,
}: {
  state: SchedaState;
  character: Character;
  busy: boolean;
  onPatch: (patch: Patch) => void;
}) {
  const row = progressionFor(character.level);
  const values = [state.slots1, state.slots2, state.slots3, state.slots4, state.slots5];
  const keys = ["slots1", "slots2", "slots3", "slots4", "slots5"] as const;
  const futureTotals = [2, 2, 2, 1, 1];
  return (
    <div className="grid gap-x-6 sm:grid-cols-2">
      {values.map((remaining, i) => {
        const spellLevel = i + 1;
        const total = row.slots[i] ?? 0;
        const locked = total === 0;
        return (
          <div key={spellLevel} className={`flex items-center gap-1 border-b border-[#f0f0f0] py-1 ${locked ? "text-[#9a9a9a]" : ""}`}>
            <p className="min-w-0 flex-1 text-[13.5px]">
              Slot di {spellLevel}° livello
              {locked && <span className="ml-1.5 text-[12px] font-semibold text-[#b42318]">si sbloccano al liv. {unlockAt(spellLevel)}</span>}
            </p>
            {locked ? (
              <span className="flex items-center" aria-label={`Slot di ${spellLevel}° livello: si sbloccano al livello ${unlockAt(spellLevel)}`}>
                {Array.from({ length: futureTotals[i] ?? 1 }, (_, j) => (
                  <Diamond key={j} filled={false} size={13} label={`Slot di ${spellLevel}° livello: si sbloccano al livello ${unlockAt(spellLevel)}`} disabled onToggle={() => undefined} />
                ))}
                <span className="ml-1 text-[13.5px]">—</span>
              </span>
            ) : (
              <Pips
                label={`Slot incantesimo di ${spellLevel}° livello`}
                total={total}
                remaining={Math.min(remaining, total)}
                disabled={busy}
                onSet={(v) => onPatch({ [keys[i] as string]: v } as Patch)}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

function SpellsTab({
  state,
  character,
  busy,
  saving,
  onPatch,
  onSaveCharacter,
  onRoll,
}: {
  state: SchedaState;
  character: Character;
  busy: boolean;
  saving: boolean;
  onPatch: (patch: Patch) => void;
  onSaveCharacter: (patch: Partial<Character>) => void;
  onRoll: (label: string, bonus: number) => void;
}) {
  const chaMod = abilityMod(character.abilities.cha);
  const statBox = "rounded border border-[#dedede] px-2 py-1.5 text-center";
  const row = progressionFor(character.level);
  const isAlways = (spell: (typeof PALADIN_SPELLS)[number]) =>
    (spell.oathAt !== undefined && character.level >= spell.oathAt) ||
    (spell.alwaysAt !== undefined && character.level >= spell.alwaysAt);
  const chosenPrepared =
    PALADIN_SPELLS.filter(
      (s) =>
        character.preparedSpells.includes(s.name) &&
        !isAlways(s) &&
        character.level >= unlockAt(s.level),
    ).length + character.customSpells.filter((s) => s.prepared).length;
  const alwaysPrepared = PALADIN_SPELLS.filter((s) => isAlways(s)).length;
  const slotRemaining = [state.slots1, state.slots2, state.slots3, state.slots4, state.slots5];
  const slotsUsable = row.slots
    .map((total, i) => ({ level: i + 1, total, remaining: Math.min(slotRemaining[i] ?? 0, total) }))
    .filter((s) => s.total > 0);
  const castsRemaining = slotsUsable.reduce((sum, s) => sum + s.remaining, 0);
  const castsTotal = slotsUsable.reduce((sum, s) => sum + s.total, 0);
  const missing = row.prepared - chosenPrepared;
  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className={statBox}>
          <InlineText key={character.spellAbility} label="Caratteristica da incantatore" value={character.spellAbility} maxLength={80} onCommit={(spellAbility) => onSaveCharacter({ spellAbility })} className="text-[18px] font-medium" />
          <p className="ddb-label">Caratteristica da incantatore</p>
        </div>
        <div className={statBox}>
          <p className="text-[22px] leading-tight font-medium">{signed(chaMod)}</p>
          <p className="ddb-label">Modificatore</p>
        </div>
        <div className={statBox}>
          <InlineNumber key={character.spellSaveDc} label="CD tiro salvezza dell'incantesimo" value={character.spellSaveDc} min={0} max={99} onCommit={(spellSaveDc) => onSaveCharacter({ spellSaveDc })} className="text-[22px] leading-tight font-medium" />
          <p className="ddb-label">CD tiro salvezza</p>
        </div>
        <div className={statBox}>
          <button
            type="button"
            aria-label={`Tira attacco con incantesimo: 1d20 ${signed(character.spellAttackBonus)}`}
            title={`Attacco con incantesimo: tira 1d20 ${signed(character.spellAttackBonus)}`}
            onClick={() => onRoll("Attacco con incantesimo", character.spellAttackBonus)}
            className="block w-full text-[22px] leading-tight font-medium hover:text-[#b42318]"
          >
            {signed(character.spellAttackBonus)}
          </button>
          <p className="ddb-label">Bonus di attacco</p>
        </div>
      </div>

      <section
        aria-label="Quanti incantesimi preparare e usare"
        className="rounded border border-[#e3c7c3] bg-[#fdf9f8] px-3 py-2.5"
      >
        <h3 className="ddb-label !text-[11.5px] !text-left">
          Quanti preparare, quanti usare — livello {character.level}
        </h3>
        <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
          <p className="text-[14.5px] leading-relaxed">
            <strong>Da preparare: {row.prepared}</strong> incantesimi a scelta
            {alwaysPrepared > 0 && (
              <>
                {" "}più <strong>{alwaysPrepared} sempre preparati</strong> (Giuramento e
                privilegi, non contano nel numero)
              </>
            )}
            .<br />
            <span role="status" className={missing === 0 ? "font-semibold text-[#4c7a34]" : "font-semibold text-[#8f1d14]"}>
              Scelti ora: {chosenPrepared} su {row.prepared}
              {missing > 0 && ` — te ne ${missing === 1 ? "manca" : "mancano"} ${missing} da preparare`}
              {missing < 0 && ` — ${-missing} oltre il limite, togli ${-missing === 1 ? "un incantesimo" : `${-missing} incantesimi`}`}
              {missing === 0 && " — lista completa"}
            </span>
          </p>
          <p className="text-[14.5px] leading-relaxed">
            <strong>Da usare (slot): {castsRemaining} su {castsTotal}</strong> lanci rimasti
            {slotsUsable.length > 0 && (
              <>
                {" "}({slotsUsable.map((s) => `${s.remaining}/${s.total} di ${s.level}°`).join(" · ")})
              </>
            )}
            . Ogni lancio consuma uno slot del livello dell'incantesimo o superiore; gli slot
            tornano tutti con un riposo lungo.
          </p>
        </div>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#444]">
          Come si calcola, dal manuale (SRD 5.2.1 / regole 2024): il numero di incantesimi
          preparati <strong>non si calcola con una formula sul Carisma</strong>, ma si legge
          nella colonna «Incantesimi preparati» della tabella Privilegi del paladino: al
          livello {character.level} sono <strong>{row.prepared}</strong>
          {character.level === 5 && " (l'esempio del manuale per il 5° livello dice proprio sei incantesimi di 1° e 2° livello in qualsiasi combinazione)"}
          . Il Carisma ({character.abilities.cha}, modificatore {signed(chaMod)}) serve per la
          CD {character.spellSaveDc} e il bonus di attacco {signed(character.spellAttackBonus)},
          non per quanti ne prepari. Attenzione alla vecchia formula delle regole 2014
          (modificatore di Carisma + metà del livello da paladino, arrotondata per difetto):
          per Irath darebbe {signed(chaMod)} + {Math.floor(character.level / 2)} ={" "}
          {Math.max(1, chaMod + Math.floor(character.level / 2))}, ma{" "}
          <strong>non è più la regola in uso</strong>: con il manuale 2024/SRD il numero è
          quello della tabella, cioè {row.prepared}. Dopo un riposo lungo puoi sostituire un
          incantesimo
          preparato con un altro della lista.
        </p>
      </section>

      <section aria-label="Slot incantesimo" className="rounded border border-[#dedede] px-3 py-2">
        <h3 className="ddb-label !text-[11.5px]">Slot incantesimo</h3>
        <SlotRows state={state} character={character} busy={busy} onPatch={onPatch} />
      </section>

      <SpellsSection
        character={character}
        saving={saving}
        onChange={(next) => onSaveCharacter(next)}
      />
    </div>
  );
}

function BackgroundTab({
  character,
  saving,
  onSave,
  onManage,
}: {
  character: Character;
  saving: boolean;
  onSave: (patch: Partial<Character>) => void;
  onManage: () => void;
}) {
  const field = (label: string, node: ReactNode) => (
    <div className="border-b border-[#f0f0f0] py-1.5">
      <p className="ddb-label">{label}</p>
      {node}
    </div>
  );
  const text = (
    label: string,
    value: string,
    maxLength: number,
    commit: (v: string) => void,
  ) => (
    <InlineText key={value} label={label} value={value} maxLength={maxLength} onCommit={commit} align="left" className="text-[16px] font-medium" />
  );
  return (
    <div className="grid items-start gap-4 md:grid-cols-[200px_minmax(0,1fr)]">
      <img
        src={portraitImage}
        alt={`${character.title.full} in armatura, spada luminosa levata e gemma solare nell'orbita`}
        className="w-full max-w-52 border border-[#d9d9d9] object-cover object-[62%_18%]"
      />
      <div className="min-w-0">
        <TitleSection character={character} saving={saving} onSave={onSave} />
        <div className="grid gap-x-6 sm:grid-cols-2">
          {field("Nome del personaggio", text("Nome del personaggio", character.name, 120, (name) => name && onSave({ name })))}
          {field("Specie", text("Specie", character.species, 120, (species) => onSave({ species })))}
          {field("Background", text("Background", character.background, 120, (background) => onSave({ background })))}
          {field("Classe", text("Classe", character.className, 120, (className) => onSave({ className })))}
          {field("Sottoclasse", text("Sottoclasse", character.subclass, 160, (subclass) => onSave({ subclass })))}
          {field("Allineamento", text("Allineamento", character.alignment, 120, (alignment) => onSave({ alignment })))}
          {field("Taglia", text("Taglia", character.size, 60, (size) => onSave({ size })))}
          {field("Divinità", text("Divinità", character.deity, 200, (deity) => onSave({ deity })))}
        </div>
        <div className="mt-3">
          <p className="ddb-label">Aspetto</p>
          <textarea
            {...FIELDS.updateCharacter.character.appearance}
            key={character.appearance}
            aria-label="Aspetto e descrizione"
            title="Aspetto e descrizione — tocca per modificare"
            defaultValue={character.appearance}
            rows={5}
            onBlur={(e) => {
              if (e.target.value !== character.appearance) onSave({ appearance: e.target.value });
            }}
            className="mt-1 w-full resize-y border border-[#dedede] px-2.5 py-2 text-[14.5px] leading-relaxed outline-none focus:border-[#b42318]"
          />
        </div>
        <button
          type="button"
          onClick={onManage}
          className="ddb-cond mt-3 inline-flex min-h-9 items-center gap-1.5 border border-[#b42318] px-3 py-1 text-[12px] font-bold tracking-wide text-[#b42318] uppercase hover:bg-[#b42318] hover:text-white"
        >
          <Pencil size={13} aria-hidden /> Gestisci tutta la scheda
        </button>
      </div>
    </div>
  );
}
