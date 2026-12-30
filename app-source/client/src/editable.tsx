import { useState, type ReactNode } from "react";
import { Check, ChevronDown, Filter, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import type { ApiResponse } from "./api";
import { api } from "./api";

const FIELDS = actionFields<typeof Actions>();
import {
  PALADIN_SPELLS,
  PROGRESSION,
  abilityMod,
  formatXp,
  passiveFor,
  progressionFor,
  signed,
  unlockAt,
  xpForLevel,
  type Spell,
} from "./paladin";
import { SPELL_DETAILS } from "./spell-details";

type Diary = ApiResponse<typeof api, "getDiary">;
export type Character = Diary["character"];
export type ListItem = Character["weapons"][number];
export type CustomSpell = Character["customSpells"][number];

export const inputClass =
  "w-full rounded-[3px] border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[16px] text-[var(--text)] placeholder:text-[var(--dim)]/70";
export const labelClass = "plabel block !text-left";

export function newId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function SaveBar({
  saving,
  saveLabel = "Salva",
  onCancel,
}: {
  saving: boolean;
  saveLabel?: string;
  onCancel: () => void;
}) {
  return (
    <div className="mt-4 flex flex-wrap gap-2">
      <button
        type="submit"
        disabled={saving}
        className="inline-flex min-h-10 items-center gap-1.5 rounded-[3px] border border-[var(--accent)] bg-[var(--accent)] px-4 py-1.5 text-[15px] font-bold tracking-wide text-[var(--on-accent)] disabled:opacity-50"
      >
        <Check size={15} aria-hidden /> {saving ? "Salvo…" : saveLabel}
      </button>
      <button
        type="button"
        onClick={onCancel}
        className="inline-flex min-h-10 items-center gap-1.5 rounded-[3px] border border-[var(--border)] px-4 py-1.5 text-[15px] font-semibold"
      >
        <X size={14} aria-hidden /> Annulla
      </button>
    </div>
  );
}

/** Bottone + piccolo accanto al titolo/lente, stessa funzione di «Aggiungi». */
export function PlusButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="search-filter-btn inline-flex h-8 w-8 shrink-0 items-center justify-center border border-[#b42318] bg-[#b42318] text-white hover:bg-[#8f1d14]"
    >
      <Plus size={16} aria-hidden strokeWidth={2.5} />
    </button>
  );
}

function GhostButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="flex h-8 w-8 shrink-0 items-center justify-center text-[var(--dim)] opacity-55 hover:text-[var(--accent)] hover:opacity-100"
    >
      {children}
    </button>
  );
}

/* ---------- Primitivi in stile scheda cartacea ---------- */

export function SheetBox({
  label,
  children,
  className = "",
}: {
  label?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`pbox ${className}`} aria-label={label}>
      {label && <h3 className="plabel">{label}</h3>}
      {children}
    </section>
  );
}

/** Pallino di competenza / uso, come quelli da riempire a matita sulla scheda. */
export function ProfDot({
  filled,
  label,
  disabled,
  onToggle,
}: {
  filled: boolean;
  label: string;
  disabled?: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={filled}
      aria-label={label}
      disabled={disabled}
      onClick={onToggle}
      className="-ml-1 flex h-8 w-7 shrink-0 items-center justify-center disabled:opacity-50"
    >
      <span
        aria-hidden
        className={`block h-[13px] w-[13px] rounded-full border-[1.5px] ${
          filled
            ? "border-[var(--ink,var(--text))] bg-[var(--ink,var(--text))]"
            : "border-[var(--line,var(--border))] bg-transparent"
        }`}
      />
    </button>
  );
}

/** Rombetto da segnare a penna (slot, usi, preparato). */
export function Diamond({
  filled,
  label,
  disabled,
  onToggle,
  size = 15,
}: {
  filled: boolean;
  label: string;
  disabled?: boolean;
  onToggle: () => void;
  size?: number;
}) {
  return (
    <button
      type="button"
      aria-pressed={filled}
      aria-label={label}
      disabled={disabled}
      onClick={onToggle}
      className="flex h-9 w-8 shrink-0 items-center justify-center disabled:opacity-45"
    >
      <span
        aria-hidden
        className={`block rotate-45 border-[1.5px] ${
          filled
            ? "border-[var(--ink,var(--text))] bg-[var(--ink,var(--text))]"
            : "border-[var(--line,var(--border))] bg-transparent"
        }`}
        style={{ width: size, height: size }}
      />
    </button>
  );
}

/** Numero modificabile direttamente nel riquadro: tocca, scrivi, esci per salvare. */
export function InlineNumber({
  label,
  value,
  min,
  max,
  onCommit,
  className = "",
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onCommit: (value: number) => void;
  className?: string;
}) {
  const [text, setText] = useState(String(value));
  const commit = () => {
    const parsed = Number.parseInt(text, 10);
    if (Number.isNaN(parsed)) {
      setText(String(value));
      return;
    }
    const clamped = Math.min(max, Math.max(min, parsed));
    setText(String(clamped));
    if (clamped !== value) onCommit(clamped);
  };
  return (
    <input
      aria-label={label}
      title={`${label} — tocca per modificare`}
      type="number"
      inputMode="numeric"
      min={min}
      max={max}
      value={text}
      onChange={(e) => setText(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") (e.target as HTMLInputElement).blur();
      }}
      className={`sheet-inline ${className}`}
    />
  );
}

/** Testo modificabile direttamente nel riquadro. */
export function InlineText({
  label,
  value,
  maxLength,
  onCommit,
  className = "",
  align = "center",
}: {
  label: string;
  value: string;
  maxLength: number;
  onCommit: (value: string) => void;
  className?: string;
  align?: "center" | "left";
}) {
  const [text, setText] = useState(value);
  const commit = () => {
    const trimmed = text.trim();
    setText(trimmed);
    if (trimmed !== value) onCommit(trimmed);
  };
  return (
    <input
      aria-label={label}
      title={`${label} — tocca per modificare`}
      type="text"
      maxLength={maxLength}
      value={text}
      onChange={(e) => setText(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") (e.target as HTMLInputElement).blur();
      }}
      className={`sheet-inline ${className}`}
      style={{ textAlign: align }}
    />
  );
}

/* ---------- Liste modificabili (armi, equipaggiamento, privilegi…) ---------- */

export function ListEditor({
  title,
  items,
  nameLabel,
  detailLabel,
  extraLabel,
  addLabel,
  emptyText,
  saving,
  onChange,
  columns,
  className = "",
}: {
  title: string;
  items: ListItem[];
  nameLabel: string;
  detailLabel?: string;
  extraLabel?: string;
  addLabel: string;
  emptyText: string;
  saving: boolean;
  onChange: (items: ListItem[]) => void;
  /** Intestazioni di tabella in stile scheda: [nome, dettaglio, extra]. */
  columns?: [string, string, string];
  className?: string;
}) {
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [name, setName] = useState("");
  const [detail, setDetail] = useState("");
  const [extra, setExtra] = useState("");
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const formId = title.replace(/\s+/g, "-").toLowerCase();

  const startNew = () => {
    setEditing("new");
    setName("");
    setDetail("");
    setExtra("");
    setError("");
  };
  const startEdit = (item: ListItem) => {
    setEditing(item.id);
    setName(item.name);
    setDetail(item.detail);
    setExtra(item.extra);
    setError("");
    setConfirmDelete(null);
  };
  const submit = () => {
    if (!name.trim()) {
      setError(`Serve ${nameLabel.toLowerCase()} per salvare.`);
      return;
    }
    const previous = editing === "new" ? undefined : items.find((i) => i.id === editing);
    const value: ListItem = {
      id: editing === "new" ? newId("item") : (editing as string),
      name: name.trim(),
      detail: detail.trim(),
      extra: extra.trim(),
      equipped: previous?.equipped ?? false,
    };
    onChange(
      editing === "new" ? [...items, value] : items.map((i) => (i.id === value.id ? value : i)),
    );
    setEditing(null);
  };

  return (
    <section aria-label={title} className={`pbox ${className}`}>
      <h3 className="plabel flex items-center justify-center gap-2">{title}
        {editing === null && <PlusButton label={addLabel} onClick={startNew} />}
      </h3>

      {columns && items.length > 0 && (
        <div
          aria-hidden
          className="mt-1.5 hidden grid-cols-[1.5fr_1.1fr_1.2fr_4rem] gap-2 border-b border-[var(--line,var(--border))] pb-0.5 sm:grid"
        >
          <span className="plabel !text-left">{columns[0]}</span>
          <span className="plabel !text-left">{columns[1]}</span>
          <span className="plabel !text-left">{columns[2]}</span>
          <span />
        </div>
      )}

      {editing !== null && (
        <form
          className="mt-2 border border-[var(--border)] bg-[var(--surface)]/60 px-3 py-3"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <div className="space-y-2.5">
            <div>
              <label htmlFor={`${formId}-name`} className={labelClass}>{nameLabel}</label>
              <input
                {...FIELDS.updateCharacter.character.weapons.name}
                aria-label={nameLabel}
                id={`${formId}-name`}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={`${inputClass} mt-0.5`}
              />
            </div>
            {detailLabel && (
              <div>
                <label htmlFor={`${formId}-detail`} className={labelClass}>{detailLabel}</label>
                <input
                  {...FIELDS.updateCharacter.character.weapons.detail}
                  aria-label={detailLabel}
                  id={`${formId}-detail`}
                  value={detail}
                  onChange={(e) => setDetail(e.target.value)}
                  className={`${inputClass} mt-0.5`}
                />
              </div>
            )}
            {extraLabel && (
              <div>
                <label htmlFor={`${formId}-extra`} className={labelClass}>{extraLabel}</label>
                <input
                  {...FIELDS.updateCharacter.character.weapons.extra}
                  aria-label={extraLabel}
                  id={`${formId}-extra`}
                  value={extra}
                  onChange={(e) => setExtra(e.target.value)}
                  className={`${inputClass} mt-0.5`}
                />
              </div>
            )}
          </div>
          {error && (
            <p role="alert" className="mt-2 text-[15px] font-semibold text-[var(--accent)]">{error}</p>
          )}
          <SaveBar saving={saving} onCancel={() => setEditing(null)} />
        </form>
      )}

      {items.length === 0 && editing === null && (
        <p className="mt-1 text-[15px] italic text-[var(--dim)]">{emptyText}</p>
      )}

      <ul>
        {items.map((item) => (
          <li key={item.id} className="prow py-1">
            <div className="flex items-center gap-1">
              {columns ? (
                <div className="grid min-w-0 flex-1 grid-cols-1 gap-x-2 sm:grid-cols-[1.5fr_1.1fr_1.2fr] sm:items-baseline">
                  <p className="hand text-[20px] leading-tight">{item.name}</p>
                  <p className="hand text-[18px] leading-tight text-[var(--dim)]">
                    {item.detail || "—"}
                    {item.extra && <span className="sm:hidden"> · {item.extra}</span>}
                  </p>
                  <p className="hand hidden text-[18px] leading-tight text-[var(--dim)] sm:block">
                    {item.extra || "—"}
                  </p>
                </div>
              ) : (
                <p className="min-w-0 flex-1 leading-snug">
                  <span className="hand text-[20px]">{item.name}</span>
                  {item.detail && (
                    <span className="hand text-[18px] text-[var(--dim)]"> · {item.detail}</span>
                  )}
                  {item.extra && (
                    <span className="block text-[14px] text-[var(--dim)]">{item.extra}</span>
                  )}
                </p>
              )}
              <GhostButton label={`Modifica ${item.name}`} onClick={() => startEdit(item)}>
                <Pencil size={14} aria-hidden />
              </GhostButton>
              <GhostButton label={`Elimina ${item.name}`} onClick={() => setConfirmDelete(item.id)}>
                <Trash2 size={14} aria-hidden />
              </GhostButton>
            </div>
            {confirmDelete === item.id && (
              <div className="flex flex-wrap items-center gap-2 py-1">
                <span className="text-[15px] font-semibold">Eliminare «{item.name}»?</span>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDelete(null);
                    onChange(items.filter((i) => i.id !== item.id));
                  }}
                  className="min-h-9 rounded-[3px] border border-[var(--accent)] bg-[var(--accent)] px-3 py-1 text-sm font-bold text-[var(--on-accent)]"
                >
                  Sì, elimina
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(null)}
                  className="min-h-9 rounded-[3px] border border-[var(--border)] px-3 py-1 text-sm font-semibold"
                >
                  Annulla
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>

    </section>
  );
}
/* ---------- Modulo scheda completa ---------- */

type HpValues = { hpCurrent: number; hpMax: number; hpTemp: number };

export function CharacterForm({
  character,
  hp,
  saving,
  onSave,
  onCancel,
}: {
  character: Character;
  hp: HpValues;
  saving: boolean;
  onSave: (character: Character, hp: HpValues) => void;
  onCancel: () => void;
}) {
  const [draft, setDraft] = useState<Character>(() => structuredClone(character));
  const [hpDraft, setHpDraft] = useState<HpValues>(hp);
  const [error, setError] = useState("");

  const set = <K extends keyof Character>(key: K, value: Character[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));
  const setAbility = (key: keyof Character["abilities"], value: number) =>
    setDraft((d) => ({ ...d, abilities: { ...d.abilities, [key]: value } }));

  const text = (
    label: string,
    key: "name" | "species" | "background" | "className" | "subclass" | "alignment" | "size" | "deity" | "armorNote" | "speed" | "hitDice" | "spellAbility" | "languages",
    _maxLength = 160,
  ) => (
    <div>
      <label htmlFor={`char-${key}`} className={labelClass}>{label}</label>
      <input
        {...FIELDS.updateCharacter.character[key]}
        aria-label={label}
        id={`char-${key}`}
        value={draft[key]}
        onChange={(e) => set(key, e.target.value)}
        className={`${inputClass} mt-1`}
      />
    </div>
  );

  const number = (
    label: string,
    value: number,
    onChange: (v: number) => void,
    min: number,
    max: number,
    hint?: string,
  ) => (
    <div>
      <label htmlFor={`char-${label.replace(/\s+/g, "-")}`} className={labelClass}>{label}</label>
      <input
        aria-label={label}
        id={`char-${label.replace(/\s+/g, "-")}`}
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={Number.isNaN(value) ? "" : value}
        onChange={(e) => onChange(e.target.value === "" ? NaN : Number(e.target.value))}
        className={`${inputClass} mt-1`}
      />
      {hint && <p className="mt-1 text-[14px] italic text-[var(--dim)]">{hint}</p>}
    </div>
  );

  const suggested = progressionFor(Number.isNaN(draft.level) ? character.level : draft.level);
  const chaMod = abilityMod(Number.isNaN(draft.abilities.cha) ? 10 : draft.abilities.cha);

  const submit = () => {
    if (!draft.name.trim()) {
      setError("Serve il nome del personaggio.");
      return;
    }
    const numeric: [string, number, number, number][] = [
      ["Livello", draft.level, 1, 20],
      ["Punti esperienza", draft.experiencePoints, 0, 9999999],
      ["Classe Armatura", draft.armorClass, 0, 99],
      ["Iniziativa", draft.initiative, -20, 20],
      ["Bonus di competenza", draft.proficiencyBonus, 0, 20],
      ["CD incantesimi", draft.spellSaveDc, 0, 99],
      ["Attacco incantesimi", draft.spellAttackBonus, -20, 30],
      ["PF attuali", hpDraft.hpCurrent, 0, 999],
      ["PF massimi", hpDraft.hpMax, 1, 999],
      ["PF temporanei", hpDraft.hpTemp, 0, 999],
      ...(["str", "dex", "con", "int", "wis", "cha"] as const).map(
        (k) => [`Caratteristica ${k.toUpperCase()}`, draft.abilities[k], 1, 40] as [string, number, number, number],
      ),
    ];
    for (const [label, value, min, max] of numeric) {
      if (Number.isNaN(value) || value < min || value > max) {
        setError(`Controlla «${label}»: serve un numero tra ${min} e ${max}.`);
        return;
      }
    }
    onSave(
      {
        ...draft,
        name: draft.name.trim(),
        // Percezione passiva derivata: 10 + bonus di Percezione.
        passivePerception: passiveFor(draft, "Percezione", "wis"),
      },
      { ...hpDraft, hpCurrent: Math.min(hpDraft.hpCurrent, hpDraft.hpMax) },
    );
  };

  return (
    <form
      className="pbox !px-4 !py-4"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <h2 className="plabel !text-left !text-[13px]">Modifica la scheda</h2>
      <p className="mt-1 text-[15px] italic text-[var(--dim)]">
        Ogni campo è modificabile. Cambiando il livello si aggiornano da soli incantesimi sbloccati,
        slot, preparati suggeriti e risorse, senza cancellare ciò che hai già segnato.
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {text("Nome", "name", 120)}
        {number("Livello da paladino", draft.level, (v) => set("level", v), 1, 20,
          `Al livello ${suggested.level}: competenza ${signed(suggested.proficiency)}, ${suggested.prepared} incantesimi preparati, slot ${suggested.slots.filter((s) => s > 0).join("/") || "—"}.`)}
        {number("Punti esperienza (PE)", draft.experiencePoints, (v) => set("experiencePoints", v), 0, 9999999,
          suggested.level >= 20
            ? "Livello massimo raggiunto."
            : `Per il livello ${suggested.level + 1} servono ${formatXp(xpForLevel(suggested.level + 1))} PE.`)}
        {text("Specie", "species", 120)}
        {text("Background", "background", 120)}
        {text("Classe", "className", 120)}
        {text("Sottoclasse / Giuramento", "subclass")}
        {text("Allineamento", "alignment", 120)}
        {text("Taglia", "size", 60)}
        {text("Divinità", "deity", 200)}
      </div>

      <h3 className="mt-6 border-t border-[var(--border)] pt-3 plabel !text-left !text-[12px]">
        Caratteristiche
      </h3>
      <p className="text-[14px] italic text-[var(--dim)]">Il modificatore si ricalcola da solo dal punteggio.</p>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {(
          [
            ["str", "Forza (FOR)"],
            ["dex", "Destrezza (DES)"],
            ["con", "Costituzione (COS)"],
            ["int", "Intelligenza (INT)"],
            ["wis", "Saggezza (SAG)"],
            ["cha", "Carisma (CAR)"],
          ] as const
        ).map(([key, label]) => (
          <div key={key}>
            {number(label, draft.abilities[key], (v) => setAbility(key, v), 1, 40,
              Number.isNaN(draft.abilities[key]) ? undefined : `Modificatore ${signed(abilityMod(draft.abilities[key]))}`)}
          </div>
        ))}
      </div>

      <h3 className="mt-6 border-t border-[var(--border)] pt-3 plabel !text-left !text-[12px]">
        Combattimento e incantesimi
      </h3>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        {number("Classe Armatura (CA)", draft.armorClass, (v) => set("armorClass", v), 0, 99)}
        {text("Nota sulla CA", "armorNote")}
        {number("Iniziativa", draft.initiative, (v) => set("initiative", v), -20, 20)}
        {text("Velocità", "speed", 60)}
        <div>
          <span className={labelClass}>Percezione passiva (10 + Percezione)</span>
          <p className={`${inputClass} mt-1`} aria-label={`Percezione passiva calcolata: ${passiveFor(draft, "Percezione", "wis")}`}>
            {passiveFor(draft, "Percezione", "wis")}
          </p>
          <p className="mt-1 text-[14px] italic text-[var(--dim)]">
            Si calcola da sola; per correggerla usa la matita in Competenze su Percezione.
          </p>
        </div>
        {number("Bonus di competenza", draft.proficiencyBonus, (v) => set("proficiencyBonus", v), 0, 20,
          `Suggerito al livello ${suggested.level}: ${signed(suggested.proficiency)}`)}
        {text("Dadi Vita", "hitDice", 60)}
        {text("Caratteristica da incantatore", "spellAbility", 80)}
        {number("CD tiro salvezza incantesimi", draft.spellSaveDc, (v) => set("spellSaveDc", v), 0, 99,
          `Formula: 8 + competenza + Carisma = ${8 + (Number.isNaN(draft.proficiencyBonus) ? 0 : draft.proficiencyBonus) + chaMod}`)}
        {number("Bonus attacco incantesimi", draft.spellAttackBonus, (v) => set("spellAttackBonus", v), -20, 30,
          `Formula: competenza + Carisma = ${signed((Number.isNaN(draft.proficiencyBonus) ? 0 : draft.proficiencyBonus) + chaMod)}`)}
      </div>

      <h3 className="mt-6 border-t border-[var(--border)] pt-3 plabel !text-left !text-[12px]">
        Punti Ferita
      </h3>
      <div className="mt-3 grid grid-cols-3 gap-3">
        {number("PF attuali", hpDraft.hpCurrent, (v) => setHpDraft((h) => ({ ...h, hpCurrent: v })), 0, 999)}
        {number("PF massimi", hpDraft.hpMax, (v) => setHpDraft((h) => ({ ...h, hpMax: v })), 1, 999)}
        {number("PF temporanei", hpDraft.hpTemp, (v) => setHpDraft((h) => ({ ...h, hpTemp: v })), 0, 999)}
      </div>

      <div className="mt-6 space-y-4">
        <div>
          <label htmlFor="char-appearance" className={labelClass}>Aspetto e descrizione</label>
          <textarea
            {...FIELDS.updateCharacter.character.appearance}
            aria-label="Aspetto e descrizione"
            id="char-appearance"
            value={draft.appearance}
            rows={4}
            onChange={(e) => set("appearance", e.target.value)}
            className={`${inputClass} mt-1`}
          />
        </div>
        {text("Lingue", "languages", 400)}
      </div>

      {error && (
        <p role="alert" className="mt-4 text-[15px] font-semibold text-[var(--accent)]">{error}</p>
      )}
      <SaveBar saving={saving} saveLabel="Salva la scheda" onCancel={onCancel} />
    </form>
  );
}


/* ---------- Monete: caselle MR MA ME MO MP come sulla scheda ---------- */

export function CoinsEditor({
  coins,
  saving,
  onChange,
  className = "",
}: {
  coins: Character["coins"];
  saving: boolean;
  onChange: (coins: Character["coins"]) => void;
  className?: string;
}) {
  void saving;
  const cells = [
    ["copper", "MR", "Monete di rame"],
    ["silver", "MA", "Monete d'argento"],
    ["electrum", "ME", "Monete di electrum"],
    ["gold", "MO", "Monete d'oro"],
    ["platinum", "MP", "Monete di platino"],
  ] as const;
  return (
    <section aria-label="Monete" className={`pbox ${className}`}>
      <h3 className="plabel">Monete</h3>
      <div className="mt-1.5 grid grid-cols-5">
        {cells.map(([key, abbr, name], i) => (
          <div
            key={key}
            className={`px-0.5 py-1 text-center ${i > 0 ? "border-l border-[var(--border)]" : ""}`}
          >
            <p className="plabel" title={name}>{abbr}</p>
            <InlineNumber
              key={`${key}-${coins[key]}`}
              label={name}
              value={coins[key]}
              min={0}
              max={99999999}
              onCommit={(v) => onChange({ ...coins, [key]: v })}
              className="hand text-[21px] leading-tight"
            />
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- Incantesimi del paladino: tabella densa, come la seconda pagina ---------- */

function isAlwaysPrepared(spell: Spell, paladinLevel: number): boolean {
  return (
    (spell.oathAt !== undefined && paladinLevel >= spell.oathAt) ||
    (spell.alwaysAt !== undefined && paladinLevel >= spell.alwaysAt)
  );
}

type SpellFilter = "tutti" | "preparati" | "sbloccati" | "bloccati" | "giuramento";

export function SpellsSection({
  character,
  saving,
  onChange,
}: {
  character: Character;
  saving: boolean;
  onChange: (character: Character) => void;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<SpellFilter>("tutti");
  const level = character.level;
  const row = progressionFor(level);

  const preparedSet = new Set(character.preparedSpells);
  const manualPrepared = PALADIN_SPELLS.filter(
    (s) => preparedSet.has(s.name) && !isAlwaysPrepared(s, level) && level >= unlockAt(s.level),
  ).length;
  const customPrepared = character.customSpells.filter((s) => s.prepared).length;
  const alwaysCount = PALADIN_SPELLS.filter((s) => isAlwaysPrepared(s, level)).length;

  const toggle = (spell: Spell) => {
    const next = preparedSet.has(spell.name)
      ? character.preparedSpells.filter((n) => n !== spell.name)
      : [...character.preparedSpells, spell.name];
    onChange({ ...character, preparedSpells: next });
  };

  const matches = (spell: Spell) => {
    const locked = level < unlockAt(spell.level);
    const always = isAlwaysPrepared(spell, level);
    if (query) {
      const q = query.trim().toLowerCase();
      const detail = SPELL_DETAILS[spell.name];
      const haystack = `${spell.name} ${spell.school} ${spell.summary} ${detail?.effect ?? ""}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    if (filter === "preparati") return always || preparedSet.has(spell.name);
    if (filter === "sbloccati") return !locked;
    if (filter === "bloccati") return locked;
    if (filter === "giuramento") return spell.oathAt !== undefined;
    return true;
  };

  const filters: { id: SpellFilter; label: string }[] = [
    { id: "tutti", label: "Tutti" },
    { id: "preparati", label: "Preparati" },
    { id: "sbloccati", label: "Sbloccati" },
    { id: "bloccati", label: "Da sbloccare" },
    { id: "giuramento", label: "Giuramento" },
  ];

  return (
    <section aria-label="Incantesimi del paladino" className="pbox">
      <SearchFilterHeading
        label="incantesimi"
        align="center"
        forceOpen={Boolean(query)}
        filtersAlwaysOpen
        filterActive={filter !== "tutti"}
        heading={
          <h2 className="plabel flex flex-wrap items-center justify-center gap-1 !text-[12px]">
            <span className="min-w-0">Tutti gli incantesimi del paladino</span>
            <SectionHelp
              title="Tutti gli incantesimi del paladino"
              items={[
                {
                  label: "Tutti gli incantesimi del paladino",
                  text: `Sempre tutti visibili: quelli da sbloccare sono in grigio, con il livello a cui si aprono. Al livello ${level} prepari ${row.prepared} incantesimi a scelta (colonna «Incantesimi preparati» della tabella del paladino nel manuale, più gli sempre preparati che non contano nel numero), slot ${row.slots.filter((s) => s > 0).join(" / ") || "—"}. Segna il rombo per preparare e tocca il nome di un incantesimo per aprirne la scheda completa: tempo, gittata, componenti, durata, effetto nel dettaglio e potenziamento con slot superiori.`,
                },
              ]}
            />
          </h2>
        }
        search={
          <label className="relative min-w-44 flex-1">
            <Search size={15} aria-hidden className="pointer-events-none absolute top-1/2 left-2 -translate-y-1/2 text-[var(--dim)]" />
            <input
              type="search"
              aria-label="Cerca un incantesimo"
              placeholder="Cerca un incantesimo…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-10 w-full border border-[#999] bg-white py-1 pr-2 pl-8 text-[16px] outline-none placeholder:italic placeholder:text-[var(--dim)] focus:border-[#b42318]"
            />
          </label>
        }
        filters={
          <div className="flex flex-wrap gap-x-3" role="group" aria-label="Filtra gli incantesimi">
            {filters.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filter === f.id}
                onClick={() => setFilter(f.id)}
                className={`min-h-9 px-0.5 text-[13px] font-bold tracking-[0.08em] uppercase ${
                  filter === f.id
                    ? "text-[var(--accent)] underline decoration-2 underline-offset-4"
                    : "text-[var(--dim)] hover:text-[var(--text)]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        }
      />
      <p className="mt-2 text-[15px] font-semibold" role="status">
        Preparati da te: {manualPrepared + customPrepared} / {row.prepared}
        <span className="font-normal text-[var(--dim)]"> · Sempre preparati: {alwaysCount}</span>
        {manualPrepared + customPrepared > row.prepared && (
          <span className="block text-[14px] font-normal italic text-[var(--accent)]">
            Oltre il numero per il livello {level}: in gioco il limite è {row.prepared}, togli{" "}
            {manualPrepared + customPrepared - row.prepared}{" "}
            {manualPrepared + customPrepared - row.prepared === 1 ? "incantesimo" : "incantesimi"}.
          </span>
        )}
        {manualPrepared + customPrepared < row.prepared && (
          <span className="block text-[14px] font-normal italic text-[var(--accent)]">
            Te ne {row.prepared - manualPrepared - customPrepared === 1 ? "manca" : "mancano"}{" "}
            {row.prepared - manualPrepared - customPrepared} da preparare per completare la lista
            del livello {level}.
          </span>
        )}
      </p>

      {[1, 2, 3, 4, 5].map((spellLevel) => {
        const spells = PALADIN_SPELLS.filter((s) => s.level === spellLevel && matches(s));
        if (spells.length === 0) return null;
        const lockedGroup = level < unlockAt(spellLevel);
        return (
          <div key={spellLevel} className="mt-4">
            <h3 className="flex flex-wrap items-baseline gap-x-3 border-b border-[var(--line,var(--border))] pb-0.5">
              <span className="plabel !text-left !text-[12px]">Incantesimi di {spellLevel}° livello</span>
              <span className={`text-[13.5px] italic ${lockedGroup ? "font-semibold text-[var(--accent)]" : "text-[var(--dim)]"}`}>
                {lockedGroup
                  ? `si sbloccano al livello ${unlockAt(spellLevel)} da paladino`
                  : `sbloccati dal livello ${unlockAt(spellLevel)}`}
              </span>
            </h3>
            <div
              aria-hidden
              className="mt-1 hidden grid-cols-[2rem_1.5fr_1fr_3rem_2.2fr] gap-2 @min-[560px]:grid"
            >
              <span className="plabel" title="Preparato">Prep.</span>
              <span className="plabel !text-left">Nome</span>
              <span className="plabel !text-left">Scuola</span>
              <span className="plabel">C / R</span>
              <span className="plabel !text-left">Note</span>
            </div>
            <ul>
              {spells.map((spell) => (
                <SpellRow
                  key={spell.name}
                  spell={spell}
                  paladinLevel={level}
                  prepared={preparedSet.has(spell.name)}
                  saving={saving}
                  onToggle={() => toggle(spell)}
                />
              ))}
            </ul>
          </div>
        );
      })}

      {PALADIN_SPELLS.every((s) => !matches(s)) && (
        <p className="mt-4 text-center text-[15px] italic text-[var(--dim)]">
          Nessun incantesimo corrisponde alla ricerca.
        </p>
      )}

      <CustomSpells character={character} saving={saving} onChange={onChange} />
    </section>
  );
}

function SpellRow({
  spell,
  paladinLevel,
  prepared,
  saving,
  onToggle,
}: {
  spell: Spell;
  paladinLevel: number;
  prepared: boolean;
  saving: boolean;
  onToggle: () => void;
}) {
  const [open, setOpen] = useState(false);
  const locked = paladinLevel < unlockAt(spell.level);
  const always = isAlwaysPrepared(spell, paladinLevel);
  const isPrepared = always || prepared;
  const detail = SPELL_DETAILS[spell.name];
  const flags = [spell.concentration ? "C" : "", spell.ritual ? "R" : ""].filter(Boolean).join(" · ");
  const tags: string[] = [];
  if (spell.oathAt !== undefined)
    tags.push(`Giuramento di Devozione, sempre preparato dal liv. ${spell.oathAt}`);
  if (spell.alwaysAt !== undefined)
    tags.push(
      `Sempre preparato dal liv. ${spell.alwaysAt}${spell.alwaysNote ? ` (${spell.alwaysNote})` : ""}`,
    );
  if (locked) tags.push(`Si sblocca al livello ${unlockAt(spell.level)} da paladino`);

  const meta: [string, string][] = detail
    ? [
        ["Livello e scuola", `${spell.level}° livello · ${spell.school}`],
        ["Tempo di lancio", detail.castingTime],
        ["Gittata", detail.range],
        ["Componenti", detail.components],
        ["Durata", detail.duration],
        ["Tiro salvezza / attacco", detail.save],
      ]
    : [];

  return (
    <li className={`prow py-1 ${locked ? "text-[#9a9a9a]" : ""}`}>
      <div className="grid grid-cols-[2rem_minmax(0,1fr)] items-start gap-x-2 @min-[560px]:grid-cols-[2rem_minmax(0,1.5fr)_minmax(0,1fr)_3rem_minmax(0,2.2fr)] @min-[560px]:items-baseline">
        <Diamond
          filled={isPrepared && !locked}
          label={
            always
              ? `${spell.name}: sempre preparato`
              : locked
                ? `${spell.name}: si sblocca al livello ${unlockAt(spell.level)} da paladino`
                : prepared
                  ? `Togli ${spell.name} dai preparati`
                  : `Prepara ${spell.name}`
          }
          disabled={locked || always || saving}
          onToggle={onToggle}
          size={13}
        />
        <div className="min-w-0">
          <button
            type="button"
            aria-expanded={open}
            aria-label={`${open ? "Chiudi" : "Apri"} la scheda completa di ${spell.name}`}
            onClick={() => setOpen((v) => !v)}
            className="flex min-h-9 w-full items-center gap-1.5 text-left"
          >
            <span className={`min-w-0 text-[15px] leading-tight font-semibold break-words ${isPrepared && !locked ? "text-[var(--accent)]" : ""}`}>
              {spell.name}
              {always && <span className="ml-2 align-middle font-[family-name:var(--font-body)] text-[11px] font-bold tracking-[0.08em] uppercase">sempre preparato</span>}
            </span>
            <ChevronDown
              size={16}
              aria-hidden
              className={`shrink-0 text-[var(--dim)] transition-transform ${open ? "rotate-180" : ""}`}
            />
          </button>
          <p className="text-[14px] leading-snug @min-[560px]:hidden">
            {spell.school}
            {flags && <> · {flags === "C" ? "Concentrazione" : flags === "R" ? "Rituale" : "Concentrazione · Rituale"}</>}
            {" — "}
            {spell.summary}
            {tags.length > 0 && <span className="block italic">{tags.join(" · ")}</span>}
          </p>
        </div>
        <span className="hidden text-[15px] @min-[560px]:block">{spell.school}</span>
        <span className="hidden text-center text-[14px] font-semibold @min-[560px]:block">{flags || "—"}</span>
        <span className="hidden text-[14.5px] leading-snug @min-[560px]:block">
          {spell.summary}
          {tags.length > 0 && <span className="block italic">{tags.join(" · ")}</span>}
        </span>
      </div>

      {open && detail && (
        <div className="mt-1.5 mb-2 ml-8 border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-[var(--text)] @max-[559px]:ml-0">
          <p className="text-[15px] font-bold">
            {spell.name}
            <span className="ml-2 text-[13px] font-semibold tracking-wide text-[var(--dim)] uppercase">
              {spell.level}° livello · {spell.school}
              {spell.concentration ? " · Concentrazione" : ""}
              {spell.ritual ? " · Rituale" : ""}
            </span>
          </p>
          <dl className="mt-2 grid grid-cols-1 gap-x-5 gap-y-1.5 min-[420px]:grid-cols-2">
            {meta.map(([label, value]) => (
              <div key={label} className="min-w-0">
                <dt className="text-[11px] font-bold tracking-[0.07em] text-[var(--dim)] uppercase">{label}</dt>
                <dd className="text-[14.5px] leading-snug break-words">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-2.5 text-[15px] leading-relaxed break-words">{detail.effect}</p>
          <p className="mt-2 border-t border-[var(--border)] pt-2 text-[14.5px] leading-relaxed break-words">
            <span className="font-bold">Con uno slot superiore: </span>
            {detail.upcast}
          </p>
          {tags.length > 0 && (
            <p className="mt-1.5 text-[13.5px] text-[var(--dim)] italic">{tags.join(" · ")}</p>
          )}
        </div>
      )}
    </li>
  );
}

/* ---------- Incantesimi personalizzati / homebrew ---------- */

function CustomSpells({
  character,
  saving,
  onChange,
}: {
  character: Character;
  saving: boolean;
  onChange: (character: Character) => void;
}) {
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [draft, setDraft] = useState<CustomSpell>({
    id: "", name: "", level: 1, school: "", notes: "", prepared: false,
  });
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const spells = character.customSpells;

  const save = (next: CustomSpell[]) => onChange({ ...character, customSpells: next });

  return (
    <div className="mt-6">
      <h3 className="plabel !text-left !text-[12px] flex items-center gap-2 border-b border-[var(--line,var(--border))] pb-0.5">
        Incantesimi personalizzati
        {editing === null && (
          <PlusButton label="Aggiungi incantesimo" onClick={() => {
            setDraft({ id: newId("spell"), name: "", level: 1, school: "", notes: "", prepared: false });
            setError("");
            setEditing("new");
          }} />
        )}
      </h3>
      <p className="mt-1 text-[14px] italic text-[var(--dim)]">
        Incantesimi homebrew o concessi dal DM: segna il rombo per prepararli.
      </p>

      {editing !== null && (
        <form
          className="mt-2 border border-[var(--border)] bg-[var(--surface)]/60 px-3 py-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!draft.name.trim()) {
              setError("Serve il nome dell'incantesimo.");
              return;
            }
            if (Number.isNaN(draft.level) || draft.level < 0 || draft.level > 9) {
              setError("Il livello deve essere tra 0 (trucchetto) e 9.");
              return;
            }
            const value = { ...draft, name: draft.name.trim() };
            save(editing === "new" ? [...spells, value] : spells.map((s) => (s.id === value.id ? value : s)));
            setEditing(null);
          }}
        >
          <div className="grid gap-2.5 sm:grid-cols-2">
            <div>
              <label htmlFor="custom-spell-name" className={labelClass}>Nome</label>
              <input
                {...FIELDS.updateCharacter.character.customSpells.name}
                aria-label="Nome dell'incantesimo personalizzato"
                id="custom-spell-name"
                value={draft.name}
                onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                className={`${inputClass} mt-0.5`}
              />
            </div>
            <div>
              <label htmlFor="custom-spell-level" className={labelClass}>Livello (0 = trucchetto)</label>
              <input
                aria-label="Livello dell'incantesimo personalizzato"
                id="custom-spell-level"
                type="number"
                inputMode="numeric"
                min={0}
                max={9}
                value={Number.isNaN(draft.level) ? "" : draft.level}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, level: e.target.value === "" ? NaN : Number(e.target.value) }))
                }
                className={`${inputClass} mt-0.5`}
              />
            </div>
            <div>
              <label htmlFor="custom-spell-school" className={labelClass}>Scuola</label>
              <input
                {...FIELDS.updateCharacter.character.customSpells.school}
                aria-label="Scuola dell'incantesimo personalizzato"
                id="custom-spell-school"
                value={draft.school}
                onChange={(e) => setDraft((d) => ({ ...d, school: e.target.value }))}
                className={`${inputClass} mt-0.5`}
              />
            </div>
            <div>
              <label htmlFor="custom-spell-notes" className={labelClass}>Effetto / note</label>
              <input
                {...FIELDS.updateCharacter.character.customSpells.notes}
                aria-label="Effetto e note dell'incantesimo personalizzato"
                id="custom-spell-notes"
                value={draft.notes}
                onChange={(e) => setDraft((d) => ({ ...d, notes: e.target.value }))}
                className={`${inputClass} mt-0.5`}
              />
            </div>
          </div>
          <label className="mt-3 flex min-h-10 items-center gap-2.5 text-[16px] font-semibold">
            <input
              type="checkbox"
              checked={draft.prepared}
              onChange={(e) => setDraft((d) => ({ ...d, prepared: e.target.checked }))}
              className="h-5 w-5 accent-[var(--accent)]"
            />
            Preparato
          </label>
          {error && (
            <p role="alert" className="mt-2 text-[15px] font-semibold text-[var(--accent)]">{error}</p>
          )}
          <SaveBar saving={saving} onCancel={() => setEditing(null)} />
        </form>
      )}

      {spells.length === 0 && editing === null && (
        <p className="mt-1 text-[15px] italic text-[var(--dim)]">Nessun incantesimo personalizzato ancora.</p>
      )}

      <ul>
        {spells.map((spell) => (
          <li key={spell.id} className="prow py-1">
            <div className="flex items-center gap-1">
              <Diamond
                filled={spell.prepared}
                label={spell.prepared ? `Togli ${spell.name} dai preparati` : `Prepara ${spell.name}`}
                disabled={saving}
                onToggle={() =>
                  save(spells.map((s) => (s.id === spell.id ? { ...s, prepared: !s.prepared } : s)))
                }
                size={13}
              />
              <p className="min-w-0 flex-1 leading-snug">
                <span className={`text-[15px] font-semibold ${spell.prepared ? "text-[var(--accent)]" : ""}`}>
                  {spell.name}
                </span>
                <span className="text-[14px] text-[var(--dim)]">
                  {" "}· {spell.level === 0 ? "trucchetto" : `${spell.level}° livello`}
                  {spell.school && <> · {spell.school}</>} · personalizzato
                </span>
                {spell.notes && <span className="block text-[14px] text-[var(--dim)]">{spell.notes}</span>}
              </p>
              <GhostButton
                label={`Modifica ${spell.name}`}
                onClick={() => {
                  setDraft({ ...spell });
                  setError("");
                  setEditing(spell.id);
                }}
              >
                <Pencil size={14} aria-hidden />
              </GhostButton>
              <GhostButton label={`Elimina ${spell.name}`} onClick={() => setConfirmDelete(spell.id)}>
                <Trash2 size={14} aria-hidden />
              </GhostButton>
            </div>
            {confirmDelete === spell.id && (
              <div className="flex flex-wrap items-center gap-2 py-1 pl-8">
                <span className="text-[15px] font-semibold">Eliminare «{spell.name}»?</span>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDelete(null);
                    save(spells.filter((s) => s.id !== spell.id));
                  }}
                  className="min-h-9 rounded-[3px] border border-[var(--accent)] bg-[var(--accent)] px-3 py-1 text-sm font-bold text-[var(--on-accent)]"
                >
                  Sì, elimina
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(null)}
                  className="min-h-9 rounded-[3px] border border-[var(--border)] px-3 py-1 text-sm font-semibold"
                >
                  Annulla
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>

    </div>
  );
}

/* ---------- Progressione del paladino 1-20: tabella stampata ---------- */

export function ProgressionPage({ character }: { character: Character }) {
  const level = character.level;
  return (
    <div className="paper">
      <h1 className="plabel !text-[13px]">Progressione del Paladino</h1>

      <table className="prog-table" aria-label="Progressione del paladino dal livello 1 al 20">
        <colgroup>
          <col style={{ width: "7%" }} />
          <col style={{ width: "10%" }} />
          <col style={{ width: "9%" }} />
          <col style={{ width: "9%" }} />
          <col style={{ width: "17%" }} />
          <col style={{ width: "9%" }} />
          <col style={{ width: "39%" }} />
        </colgroup>
        <thead>
          <tr>
            <th scope="col">Liv.</th>
            <th scope="col"><span className="prog-h-full">PE richiesti</span><span className="prog-h-short">PE</span></th>
            <th scope="col"><span className="prog-h-full">Competenza</span><span className="prog-h-short">Comp.</span></th>
            <th scope="col"><span className="prog-h-full">Preparati</span><span className="prog-h-short">Prep.</span></th>
            <th scope="col"><span className="prog-h-full">Slot 1°–5°</span><span className="prog-h-short">Slot</span></th>
            <th scope="col"><span className="prog-h-full">Incanalare</span><span className="prog-h-short">Incan.</span></th>
            <th scope="col" className="prog-feats-head">Privilegi</th>
          </tr>
        </thead>
        <tbody>
          {PROGRESSION.map((row) => {
            const locked = row.level > level;
            const current = row.level === level;
            return (
              <tr
                key={row.level}
                aria-current={current ? "true" : undefined}
                className={`${locked ? "prog-locked" : ""} ${current ? "prog-current" : ""}`}
              >
                <td className="prog-lvl">
                  {row.level}
                  {current && <span className="prog-tag">attuale</span>}
                </td>
                <td>{formatXp(xpForLevel(row.level))}</td>
                <td>{signed(row.proficiency)}</td>
                <td>{row.prepared}</td>
                <td className="prog-slots">
                  {row.slots.map((s) => (s === 0 ? "—" : s)).join("/")}
                </td>
                <td>{row.channel === 0 ? "—" : `${row.channel} usi`}</td>
                <td className="prog-feats">
                  <ul>
                    {row.features.map((feature) => (
                      <li key={feature}>{feature}</li>
                    ))}
                    {row.level > 1 && (
                      <li>Imposizione delle Mani: riserva di {5 * row.level} punti</li>
                    )}
                  </ul>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="mt-3 text-center text-[14px] italic text-[var(--dim)]">
        Per cambiare livello tocca il numero del livello sulla scheda di {character.name}:
        sblocchi, slot e preparati si aggiornano da soli.
      </p>
    </div>
  );
}

/** Piccolo (?) come nei Sensi: apre la spiegazione completa della sezione da manuale. */
export function SectionHelp({ title, items }: { title: string; items: { label: string; text: string }[] }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" aria-label={`Spiegazione della sezione ${title}`} aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="ml-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#ccc] align-middle text-[12px] font-bold text-[#b42318]">?</button>
      {open && (
        <span className="mt-2 block basis-full space-y-1.5 text-left text-[13.5px] font-normal normal-case tracking-normal leading-relaxed text-[#444]">
          {items.map((i) => (
            <span key={i.label} className="block"><strong>{i.label}:</strong> {i.text}</span>
          ))}
        </span>
      )}
    </>
  );
}


/** Lente e imbuto piccoli, stessa misura e stessa riga del titolo.
 *  La lente apre la ricerca sotto il titolo; l'imbuto apre filtri/ordine.
 *  Chiusi di default, tranne i filtri della Scheda: Andrea li vuole sempre
 *  aperti e visibili (filtersAlwaysOpen), mentre la ricerca resta a lente. */
export function SearchFilterHeading({
  label,
  heading,
  forceOpen,
  filtersAlwaysOpen = false,
  filterActive,
  search,
  filters,
  align = "left",
  addAction,
  trailing,
  hideTools = false,
  className = "",
}: {
  label: string;
  heading: ReactNode;
  forceOpen?: boolean;
  filtersAlwaysOpen?: boolean;
  filterActive?: boolean;
  search: ReactNode;
  filters: ReactNode;
  align?: "left" | "center";
  addAction?: { label: string; onClick: () => void };
  trailing?: ReactNode;
  hideTools?: boolean;
  className?: string;
}) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const shown = searchOpen || Boolean(forceOpen);
  const filtersShown = filtersAlwaysOpen || filterOpen;
  const toolClass = (active: boolean) =>
    `search-filter-btn relative inline-flex h-8 w-8 shrink-0 items-center justify-center border ${
      active
        ? "border-[#b42318] bg-[#b42318] text-white"
        : "border-[#ccc] bg-white text-[#555] hover:border-[#b42318] hover:text-[#b42318]"
    }`;
  return (
    <div className={className}>
      <div className={`flex min-w-0 flex-wrap items-center gap-1.5 ${align === "center" ? "justify-center" : ""}`}>
        {heading}
        {!hideTools && (
          <span className="inline-flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              title="Cerca"
              aria-expanded={shown}
              aria-label={`${shown ? "Chiudi" : "Apri"} ricerca: ${label}`}
              onClick={() => setSearchOpen((v) => !v)}
              className={toolClass(shown)}
            >
              <Search size={15} aria-hidden strokeWidth={2} />
            </button>
            {!filtersAlwaysOpen && (
              <button
                type="button"
                title="Filtri e ordine"
                aria-expanded={filterOpen}
                aria-label={`${filterOpen ? "Chiudi" : "Apri"} filtri e ordine: ${label}`}
                onClick={() => setFilterOpen((v) => !v)}
                className={toolClass(filterOpen || Boolean(filterActive))}
              >
                <Filter size={15} aria-hidden strokeWidth={2} />
                {filterActive && (
                  <span aria-hidden className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-[#b42318] ring-2 ring-white" />
                )}
              </button>
            )}
            {addAction && <PlusButton label={addAction.label} onClick={addAction.onClick} />}
          </span>
        )}
        {trailing && <span className="ml-auto shrink-0">{trailing}</span>}
      </div>
      {!hideTools && shown && <div className="mt-2 flex items-start gap-2">{search}</div>}
      {!hideTools && filtersShown && (
        <div
          className="mt-2 border border-[#e3c7c3] bg-[#fdf9f8] px-3 py-2.5"
          aria-label={`Filtri e ordine: ${label}`}
        >
          {filters}
        </div>
      )}
    </div>
  );
}
