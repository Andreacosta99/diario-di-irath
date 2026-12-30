import { useMemo, useState } from "react";
import {
  Check,
  ChevronDown,
  Gem,
  Minus,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { Diamond, InlineNumber, InlineText, SearchFilterHeading, SectionHelp, newId, type Character } from "./editable";
import { itemDescription } from "./oggetti-descrizioni";

const FIELDS = actionFields<typeof Actions>();
import { abilityMod, signed } from "./paladin";

/* ---------- Titolo: interamente modificabile, con storico ---------- */

type Title = Character["title"];
type TitleHistoryEntry = Title["history"][number];

function TitleField({
  label,
  value,
  onCommit,
  rows,
  field,
  saving,
  placeholder,
}: {
  label: string;
  value: string;
  onCommit: (value: string) => void;
  rows?: number;
  field: Record<string, unknown>;
  saving: boolean;
  placeholder?: string;
}) {
  const cls =
    "mt-0.5 w-full border border-[#dedede] bg-white px-2.5 py-1.5 text-[14.5px] leading-snug outline-none focus:border-[#b42318]";
  return (
    <div>
      <span className="ddb-label block !text-[11px]">{label}</span>
      {rows ? (
        <textarea
          {...field}
          key={value}
          aria-label={label}
          title={`${label} — tocca per modificare`}
          defaultValue={value}
          rows={rows}
          disabled={saving}
          placeholder={placeholder}
          onBlur={(e) => {
            if (e.target.value.trim() !== value) onCommit(e.target.value.trim());
          }}
          className={`${cls} resize-y`}
        />
      ) : (
        <input
          {...field}
          key={value}
          aria-label={label}
          title={`${label} — tocca per modificare`}
          defaultValue={value}
          disabled={saving}
          placeholder={placeholder}
          onBlur={(e) => {
            if (e.target.value.trim() !== value) onCommit(e.target.value.trim());
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") (e.target as HTMLInputElement).blur();
          }}
          className={cls}
        />
      )}
    </div>
  );
}

export function TitleSection({
  character,
  saving,
  onSave,
}: {
  character: Character;
  saving: boolean;
  onSave: (patch: Partial<Character>) => void;
}) {
  const title = character.title;
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const set = (patch: Partial<Title>) => onSave({ title: { ...title, ...patch } });
  const setHistory = (history: TitleHistoryEntry[]) => set({ history });
  const updateEntry = (id: string, patch: Partial<TitleHistoryEntry>) =>
    setHistory(title.history.map((h) => (h.id === id ? { ...h, ...patch } : h)));

  const archiveCurrent = () =>
    setHistory([
      {
        id: newId("titolo"),
        full: title.full,
        prefix: title.prefix,
        suffix: title.suffix,
        bonus: title.prefixEffect,
        malus: title.suffixEffect,
        description: title.description,
        note: "",
      },
      ...title.history,
    ]);

  return (
    <section aria-label="Titolo di Irath" className="rounded border border-[#dedede] px-3 py-2.5">
      <h3 className="ddb-label !text-[11.5px]">Titolo</h3>
      <InlineText
        key={title.full}
        label="Titolo completo"
        value={title.full}
        maxLength={160}
        onCommit={(full) => full && set({ full })}
        align="left"
        className="text-[20px] font-semibold text-[#8f1d14]"
      />
      <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
        <TitleField
          label="Affisso (prefisso)"
          value={title.prefix}
          field={FIELDS.updateCharacter.character.title.prefix}
          saving={saving}
          onCommit={(prefix) => set({ prefix })}
        />
        <TitleField
          label="Suffisso"
          value={title.suffix}
          field={FIELDS.updateCharacter.character.title.suffix}
          saving={saving}
          onCommit={(suffix) => set({ suffix })}
        />
        <TitleField
          label={`Bonus${title.prefix ? ` (${title.prefix})` : ""}`}
          value={title.prefixEffect}
          field={FIELDS.updateCharacter.character.title.prefixEffect}
          rows={3}
          saving={saving}
          onCommit={(prefixEffect) => set({ prefixEffect })}
        />
        <TitleField
          label={`Malus${title.suffix ? ` (${title.suffix})` : ""}`}
          value={title.suffixEffect}
          field={FIELDS.updateCharacter.character.title.suffixEffect}
          rows={3}
          saving={saving}
          onCommit={(suffixEffect) => set({ suffixEffect })}
        />
      </div>
      <div className="mt-2.5">
        <TitleField
          label="Descrizione del titolo"
          value={title.description}
          field={FIELDS.updateCharacter.character.title.description}
          rows={2}
          saving={saving}
          placeholder="Origine e significato del titolo…"
          onCommit={(description) => set({ description })}
        />
      </div>

      <div className="mt-3 border-t border-[#eee] pt-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="ddb-label !text-[11px]">
            Storico dei titoli{title.history.length > 0 ? ` (${title.history.length})` : ""}
          </h4>
          <button
            type="button"
            disabled={saving}
            onClick={archiveCurrent}
            className="ddb-cond inline-flex min-h-8 items-center gap-1 border border-[#ccc] bg-white px-2.5 py-1 text-[11px] font-bold tracking-wide uppercase hover:border-[#b42318] hover:text-[#b42318] disabled:opacity-50"
          >
            <Plus size={13} aria-hidden /> Archivia il titolo attuale
          </button>
        </div>
        {title.history.length === 0 ? (
          <p className="mt-1 text-[13px] text-[#6b6b6b]">
            Nessun titolo precedente: quando il titolo cambia, archivia qui quello attuale.
          </p>
        ) : (
          <ul className="mt-1.5 space-y-2">
            {title.history.map((entry) => (
              <li key={entry.id} className="border border-[#e7e7e7] bg-[#fdf9f8] px-2.5 py-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="min-w-0 flex-1 text-[15px] font-semibold">
                    {entry.full || "Titolo senza nome"}
                  </span>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      set({
                        full: entry.full || title.full,
                        prefix: entry.prefix,
                        suffix: entry.suffix,
                        prefixEffect: entry.bonus,
                        suffixEffect: entry.malus,
                        description: entry.description,
                      })
                    }
                    className="ddb-cond min-h-8 border border-[#b42318] px-2.5 py-1 text-[11px] font-bold tracking-wide text-[#b42318] uppercase hover:bg-[#b42318] hover:text-white disabled:opacity-50"
                  >
                    Usa questo titolo
                  </button>
                  <button
                    type="button"
                    aria-label={`Elimina dallo storico il titolo ${entry.full || "senza nome"}`}
                    title="Elimina dallo storico"
                    onClick={() => setConfirmDelete(entry.id)}
                    className="flex h-8 w-8 items-center justify-center text-[#9a9a9a] hover:text-[#b42318]"
                  >
                    <Trash2 size={14} aria-hidden />
                  </button>
                </div>
                {confirmDelete === entry.id && (
                  <div className="flex flex-wrap items-center gap-2 py-1">
                    <span className="text-[14px] font-semibold">
                      Eliminare «{entry.full || "questo titolo"}» dallo storico?
                    </span>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => {
                        setConfirmDelete(null);
                        setHistory(title.history.filter((h) => h.id !== entry.id));
                      }}
                      className="ddb-cond min-h-8 bg-[#b42318] px-3 py-1 text-[11px] font-bold tracking-wide text-white uppercase disabled:opacity-50"
                    >
                      Sì, elimina
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(null)}
                      className="ddb-cond min-h-8 border border-[#ccc] px-3 py-1 text-[11px] font-bold tracking-wide uppercase"
                    >
                      Annulla
                    </button>
                  </div>
                )}
                <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
                  <TitleField
                    label="Titolo completo (storico)"
                    value={entry.full}
                    field={FIELDS.updateCharacter.character.title.history.full}
                    saving={saving}
                    onCommit={(full) => updateEntry(entry.id, { full })}
                  />
                  <TitleField
                    label="Nota (storico)"
                    value={entry.note}
                    field={FIELDS.updateCharacter.character.title.history.note}
                    saving={saving}
                    placeholder="Quando e perché è cambiato…"
                    onCommit={(note) => updateEntry(entry.id, { note })}
                  />
                  <TitleField
                    label="Affisso (storico)"
                    value={entry.prefix}
                    field={FIELDS.updateCharacter.character.title.history.prefix}
                    saving={saving}
                    onCommit={(prefix) => updateEntry(entry.id, { prefix })}
                  />
                  <TitleField
                    label="Suffisso (storico)"
                    value={entry.suffix}
                    field={FIELDS.updateCharacter.character.title.history.suffix}
                    saving={saving}
                    onCommit={(suffix) => updateEntry(entry.id, { suffix })}
                  />
                  <TitleField
                    label="Bonus (storico)"
                    value={entry.bonus}
                    field={FIELDS.updateCharacter.character.title.history.bonus}
                    rows={2}
                    saving={saving}
                    onCommit={(bonus) => updateEntry(entry.id, { bonus })}
                  />
                  <TitleField
                    label="Malus (storico)"
                    value={entry.malus}
                    field={FIELDS.updateCharacter.character.title.history.malus}
                    rows={2}
                    saving={saving}
                    onCommit={(malus) => updateEntry(entry.id, { malus })}
                  />
                </div>
                <div className="mt-2">
                  <TitleField
                    label="Descrizione (storico)"
                    value={entry.description}
                    field={FIELDS.updateCharacter.character.title.history.description}
                    rows={2}
                    saving={saving}
                    onCommit={(description) => updateEntry(entry.id, { description })}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

/* ---------- Inventario unico: tutti gli oggetti in una sola lista ---------- */

export const INVENTORY_CATEGORIES = [
  "Armi e armature",
  "Oggetti magici",
  "Consumabili",
  "Accampamento e cavalcatura",
  "Strumenti",
  "Altro",
] as const;

type InventoryCategory = (typeof INVENTORY_CATEGORIES)[number];
type InventoryItem = Character["inventory"][number];
type EquipmentItem = Character["equipment"][number];

function canonicalCategory(item: InventoryItem): InventoryCategory {
  const c = item.category;
  if ((INVENTORY_CATEGORIES as readonly string[]).includes(c)) return c as InventoryCategory;
  if (c === "Cavalcatura e accampamento") return "Accampamento e cavalcatura";
  if (c === "Strumenti ed esplorazione") return "Strumenti";
  if (/acqua santa|razioni/i.test(item.name)) return "Consumabili";
  if (c === "Generali") return /tenda/i.test(item.name) ? "Accampamento e cavalcatura" : "Strumenti";
  return "Altro";
}

function equipmentCategory(item: EquipmentItem): InventoryCategory {
  if (/scudo|cotta|armatura|piastre|elmo/i.test(item.name)) return "Armi e armature";
  if (/pozione|gallette|razioni|acqua santa/i.test(item.name)) return "Consumabili";
  if (/corda|rampino|martello/i.test(item.name)) return "Strumenti";
  return "Altro";
}

const normalizeName = (name: string) =>
  name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

function fmtMoney(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return Number.isInteger(rounded)
    ? String(rounded)
    : rounded.toFixed(2).replace(/0$/, "").replace(".", ",");
}

function DecimalInput({
  label,
  value,
  suffix,
  onCommit,
}: {
  label: string;
  value: number;
  suffix: string;
  onCommit: (value: number) => void;
}) {
  const [text, setText] = useState(fmtMoney(value));
  const commit = () => {
    const parsed = Number.parseFloat(text.replace(",", "."));
    if (Number.isNaN(parsed) || parsed < 0) {
      setText(fmtMoney(value));
      return;
    }
    const clamped = Math.min(999999, Math.round(parsed * 100) / 100);
    setText(fmtMoney(clamped));
    if (clamped !== value) onCommit(clamped);
  };
  return (
    <span className="inline-flex items-center gap-0.5">
      <input
        aria-label={label}
        title={`${label} — tocca per modificare`}
        type="text"
        inputMode="decimal"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") (e.target as HTMLInputElement).blur();
        }}
        className="h-10 w-12 border border-[#d9d9d9] bg-white px-1 text-center text-[15.5px] font-semibold text-[#242424] outline-none focus:border-[#b42318]"
      />
      <span className="text-[13px] font-semibold text-[#444]">{suffix}</span>
    </span>
  );
}

function CoinInput({
  label,
  abbr,
  value,
  prominent,
  onCommit,
}: {
  label: string;
  abbr: string;
  value: number;
  prominent?: boolean;
  onCommit: (value: number) => void;
}) {
  const formatted = value.toLocaleString("it-IT");
  const [text, setText] = useState(formatted);
  const commit = () => {
    const parsed = Number.parseInt(text.replace(/[^\d]/g, ""), 10);
    if (Number.isNaN(parsed) || parsed < 0) {
      setText(formatted);
      return;
    }
    const clamped = Math.min(99999999, parsed);
    setText(clamped.toLocaleString("it-IT"));
    if (clamped !== value) onCommit(clamped);
  };
  return (
    <label className={`flex items-baseline gap-1.5 ${prominent ? "" : "opacity-90"}`}>
      <span className={`ddb-cond font-bold tracking-wide uppercase ${prominent ? "text-[14px] text-[#8f1d14]" : "text-[12px] text-[#444]"}`}>
        {abbr}
      </span>
      <input
        aria-label={label}
        title={`${label} — tocca per modificare`}
        type="text"
        inputMode="numeric"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") (e.target as HTMLInputElement).blur();
        }}
        className={`border border-transparent bg-transparent px-1 text-right font-bold outline-none hover:border-[#d9d9d9] focus:border-[#b42318] focus:bg-white ${
          prominent ? "h-11 w-32 text-[27px] leading-none text-[#8f1d14]" : "h-9 w-[4.5rem] text-[16px] text-[#242424]"
        }`}
      />
    </label>
  );
}

function StateToggle({
  label,
  pressed,
  disabled,
  onToggle,
}: {
  label: string;
  pressed: boolean;
  disabled?: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      aria-label={label}
      disabled={disabled}
      onClick={onToggle}
      className={`ddb-cond inline-flex min-h-10 items-center gap-1.5 border px-2.5 py-1 text-[12px] font-bold tracking-wide whitespace-nowrap uppercase disabled:opacity-50 ${
        pressed
          ? "border-[#b42318] bg-[#b42318] text-white"
          : "border-[#999] bg-white text-[#333] hover:border-[#b42318] hover:text-[#b42318]"
      }`}
    >
      {pressed && <Check size={12} aria-hidden />}
      {label}
    </button>
  );
}

type UnifiedRow =
  | { key: string; source: "inventory"; item: InventoryItem; category: InventoryCategory }
  | { key: string; source: "equipment"; item: EquipmentItem; category: InventoryCategory }
  | { key: string; source: "magic"; item: MagicCatalogItem; category: "Oggetti magici" };

const rowName = (row: UnifiedRow) => row.item.name;
const rowQuantity = (row: UnifiedRow): number => {
  if (row.source === "inventory") return row.item.quantity;
  if (row.source === "equipment") {
    const match = row.item.detail.match(/(\d+)/);
    return match ? Number.parseInt(match[1] ?? "1", 10) : 1;
  }
  return 1;
};

export function InventorySection({
  character,
  saving,
  onSave,
}: {
  character: Character;
  saving: boolean;
  onSave: (patch: Partial<Character>) => void;
}) {
  const [filter, setFilter] = useState<"Tutti" | InventoryCategory>("Tutti");
  const [query, setQuery] = useState("");
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [draft, setDraft] = useState({ name: "", category: "Altro", quantity: "1", gold: "", silver: "", note: "" });
  const [error, setError] = useState("");
  const chaMod = abilityMod(character.abilities.cha);

  const rows = useMemo<UnifiedRow[]>(() => {
    const magicItems = MAGIC_CATALOG.filter((i) => i.kind === "Oggetto magico");
    const magicNames = magicItems.map((i) => normalizeName(i.name));
    const inventoryNames = new Set(character.inventory.map((i) => normalizeName(i.name)));
    const isMagicDuplicate = (name: string) => {
      const n = normalizeName(name);
      return magicNames.some((m) => n === m || n.startsWith(m) || m.startsWith(n));
    };
    const all: UnifiedRow[] = [
      ...character.inventory.map(
        (item): UnifiedRow => ({
          key: `inv-${item.id}`,
          source: "inventory",
          item,
          category: canonicalCategory(item),
        }),
      ),
      ...character.equipment
        .filter((item) => !isMagicDuplicate(item.name) && !inventoryNames.has(normalizeName(item.name)))
        .map(
          (item): UnifiedRow => ({
            key: `eq-${item.id}`,
            source: "equipment",
            item,
            category: equipmentCategory(item),
          }),
        ),
      ...magicItems.map(
        (item): UnifiedRow => ({ key: `magic-${item.id}`, source: "magic", item, category: "Oggetti magici" }),
      ),
    ];
    const order = new Map(INVENTORY_CATEGORIES.map((c, i) => [c, i]));
    return all.sort(
      (a, b) =>
        (order.get(a.category) ?? 99) - (order.get(b.category) ?? 99) ||
        rowName(a).localeCompare(rowName(b), "it"),
    );
  }, [character.inventory, character.equipment]);

  const q = query.trim().toLowerCase();
  const visible = rows.filter((row) => {
    if (filter !== "Tutti" && row.category !== filter) return false;
    if (!q) return true;
    const description = itemDescription(rowName(row));
    const haystack =
      `${rowName(row)} ${row.category} ${description ? `${description.title} ${description.desc} ${description.uso}` : ""}`.toLowerCase();
    return haystack.includes(q);
  });
  const countFor = (c: "Tutti" | InventoryCategory) =>
    c === "Tutti" ? rows.length : rows.filter((r) => r.category === c).length;
  const visibleGroups = INVENTORY_CATEGORIES.map((category) => ({
    category,
    rows: visible.filter((row) => row.category === category),
  })).filter((group) => group.rows.length > 0);

  const updateInventory = (id: string, patch: Partial<InventoryItem>) =>
    onSave({ inventory: character.inventory.map((i) => (i.id === id ? { ...i, ...patch } : i)) });
  const updateEquipment = (id: string, patch: Partial<EquipmentItem>) =>
    onSave({ equipment: character.equipment.map((i) => (i.id === id ? { ...i, ...patch } : i)) });

  const magicStateFor = (item: MagicCatalogItem): MagicState =>
    character.magicItems.find((m) => m.id === item.id) ?? {
      id: item.id,
      attuned: item.defaultAttuned ?? false,
      bonusIncluded: true,
      chargesUsed: 0,
      note: item.defaultNote ?? "",
    };
  const updateMagic = (item: MagicCatalogItem, patch: Partial<MagicState>) => {
    const next = { ...magicStateFor(item), ...patch };
    const exists = character.magicItems.some((m) => m.id === item.id);
    onSave({
      magicItems: exists
        ? character.magicItems.map((m) => (m.id === item.id ? next : m))
        : [...character.magicItems, next],
    });
  };

  const setQuantity = (row: UnifiedRow, quantity: number) => {
    const clamped = Math.min(99999, Math.max(0, quantity));
    if (row.source === "inventory") updateInventory(row.item.id, { quantity: clamped });
    else if (row.source === "equipment") updateEquipment(row.item.id, { detail: `×${clamped}` });
  };

  const submitAdd = () => {
    if (!draft.name.trim()) {
      setError("Serve il nome dell'oggetto.");
      return;
    }
    const quantity = Number.parseInt(draft.quantity, 10);
    const gold = Number.parseFloat(draft.gold.replace(",", "."));
    const silver = Number.parseFloat(draft.silver.replace(",", "."));
    onSave({
      inventory: [
        ...character.inventory,
        {
          id: newId("inv"),
          name: draft.name.trim(),
          category: draft.category,
          quantity: Number.isNaN(quantity) ? 1 : Math.min(99999, Math.max(0, quantity)),
          unitGold: Number.isNaN(gold) ? 0 : Math.min(999999, Math.max(0, gold)),
          unitSilver: Number.isNaN(silver) ? 0 : Math.min(999999, Math.max(0, silver)),
          note: draft.note.trim(),
          equipped: false,
        },
      ],
    });
    setDraft({ name: "", category: "Altro", quantity: "1", gold: "", silver: "", note: "" });
    setError("");
    setAdding(false);
  };

  const inputClass =
    "w-full rounded-[3px] border border-[#d9d9d9] bg-white px-2.5 py-1.5 text-[15px] outline-none focus:border-[#b42318]";
  const coins = character.coins;
  const setCoin = (key: keyof Character["coins"], value: number) =>
    onSave({ coins: { ...coins, [key]: value } });

  return (
    <section aria-label="Inventario" className="rounded-[5px] border border-[#dedede] bg-white px-2.5 py-3 sm:px-4">
      {/* Titolo, ricerca a lente e filtri della Scheda sempre aperti */}
      <SearchFilterHeading
        label="inventario"
        addAction={{ label: "Aggiungi oggetto", onClick: () => setAdding(true) }}
        forceOpen={Boolean(query)}
        filtersAlwaysOpen
        filterActive={filter !== "Tutti"}
        heading={
          <h2 className="ddb-cond flex flex-wrap items-center gap-1 text-[15px] font-bold tracking-[0.06em] text-[#b42318] uppercase">
            Inventario
            <SectionHelp title="Inventario" items={[
              { label: "Inventario", text: "tutto ciò che porti: armi, armature, oggetti magici e consumabili." },
              { label: "Sintonizzazione", text: "alcuni oggetti magici vanno sintonizzati per usarne i poteri (massimo 3)." },
              { label: "Monete", text: "10 monete d'argento = 1 d'oro; 10 di rame = 1 d'argento." },
            ]} />
          </h2>
        }
        search={
          <label className="relative min-w-44 flex-1">
            <Search size={17} aria-hidden className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-[#555]" />
            <input
              aria-label="Cerca un oggetto nell'inventario"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cerca un oggetto…"
              className="h-11 w-full border border-[#999] bg-white pr-2 pl-8 text-[16px] text-[#242424] outline-none placeholder:text-[#555] focus:border-[#b42318]"
            />
          </label>
        }
        filters={
          <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap" role="group" aria-label="Filtra l'inventario per categoria">
            {(["Tutti", ...INVENTORY_CATEGORIES] as const).map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={filter === c}
                onClick={() => setFilter(c)}
                className={`ddb-cond min-h-9 border px-2 py-1.5 text-[11.5px] font-bold tracking-wide uppercase sm:px-3 sm:text-[12.5px] ${
                  filter === c
                    ? "border-[#b42318] bg-[#b42318] text-white"
                    : "border-[#ccc] bg-white text-[#555] hover:border-[#b42318] hover:text-[#b42318]"
                }`}
              >
                {c} <span className="opacity-75">({countFor(c)})</span>
              </button>
            ))}
          </div>
        }
      />

      {/* Monete: oro in evidenza, le altre in una griglia regolare */}
      <section aria-label="Monete" className="mt-3 grid gap-3 border border-[#e7e7e7] bg-[#fdf9f8] px-3 py-3 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <CoinInput
            key={`gold-${coins.gold}`}
            label="Monete d'oro"
            abbr="MO"
            value={coins.gold}
            prominent
            onCommit={(v) => setCoin("gold", v)}
          />
          <span className="ddb-cond text-[13px] font-bold tracking-wide text-[#333] uppercase">
            monete d'oro
          </span>
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-2 lg:grid-cols-4">
          <div>
            <CoinInput key={`pp-${coins.platinum}`} label="Monete di platino" abbr="MP" value={coins.platinum} onCommit={(v) => setCoin("platinum", v)} />
            <p className="mt-0.5 text-[12px] font-medium text-[#666]">Platino</p>
          </div>
          <div>
            <CoinInput key={`ep-${coins.electrum}`} label="Monete di electrum" abbr="ME" value={coins.electrum} onCommit={(v) => setCoin("electrum", v)} />
            <p className="mt-0.5 text-[12px] font-medium text-[#666]">Electrum</p>
          </div>
          <div>
            <CoinInput key={`sp-${coins.silver}`} label="Monete d'argento" abbr="MA" value={coins.silver} onCommit={(v) => setCoin("silver", v)} />
            <p className="mt-0.5 text-[12px] font-medium text-[#666]">Argento</p>
          </div>
          <div>
            <CoinInput key={`cp-${coins.copper}`} label="Monete di rame" abbr="MR" value={coins.copper} onCommit={(v) => setCoin("copper", v)} />
            <p className="mt-0.5 text-[12px] font-medium text-[#666]">Rame</p>
          </div>
        </div>
      </section>

      <p role="status" className="mt-3 flex flex-wrap items-baseline justify-between gap-2 text-[14px] text-[#555]">
        <span>
          Oggetti mostrati: <strong className="text-[#242424]">{visible.length}</strong> di {rows.length}
        </span>
        <span className="font-semibold">{filter === "Tutti" ? "Tutte le categorie" : filter}</span>
      </p>

      {visible.length === 0 && (
        <p className="py-4 text-center text-[14.5px] text-[#6b6b6b]">
          Nessun oggetto {filter !== "Tutti" ? `in «${filter}»` : ""}{q ? ` per «${query.trim()}»` : ""}.
        </p>
      )}

      <div className="mt-2 space-y-5">
        {visibleGroups.map((group) => (
          <section key={group.category} aria-label={group.category}>
            <h3 className="ddb-cond flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-[#e3c7c3] pb-1.5 text-[13px] font-bold tracking-[0.06em] text-[#8f1d14] uppercase">
              <span>{group.category}</span>
              <span className="text-[12px] font-semibold tracking-normal text-[#666] normal-case">
                {group.rows.length} {group.rows.length === 1 ? "oggetto" : "oggetti"}
              </span>
            </h3>
            <ul className="mt-2 space-y-2">
              {group.rows.map((row, rowIndex) => {
          const name = rowName(row);
          const quantity = rowQuantity(row);
          const isPlate = /armatura a piastre/i.test(name);
          const description = row.source === "magic" ? null : itemDescription(name);
          const open = openKey === row.key;
          const magicState = row.source === "magic" ? magicStateFor(row.item) : null;
          const maxCharges =
            row.source === "magic" && row.item.charges
              ? row.item.charges.max === "carisma"
                ? Math.max(1, chaMod)
                : row.item.charges.max
              : 0;
          const noteValue =
            row.source === "inventory"
              ? row.item.note
              : row.source === "equipment"
                ? row.item.extra
                : (magicState?.note ?? "");
          return (
            <li key={row.key} className={`border border-[#e3e3e3] px-3 py-3 ${rowIndex % 2 === 1 ? "bg-[#fdf6f5]" : "bg-white"}`}>
              <div className="grid grid-cols-12 items-start gap-x-3 gap-y-3">
                {/* Nome: intero e leggibile, dettagli sotto */}
                <div className="col-span-12 row-start-1 flex min-w-0 items-start gap-2 sm:col-span-7">
                  {row.source === "magic" && (
                    <Gem size={15} aria-hidden className="mt-1 shrink-0 text-[#b42318]" />
                  )}
                  <div className="min-w-0 flex-1">
                    {row.source === "magic" ? (
                      <button
                        type="button"
                        aria-expanded={open}
                        aria-label={`${open ? "Chiudi" : "Apri"} la scheda di ${name}`}
                        onClick={() => setOpenKey(open ? null : row.key)}
                        className="flex min-h-8 w-full items-center gap-1 text-left"
                      >
                        <span className="inv-item-name min-w-0 flex-1 leading-snug font-bold text-[#1a1a1a]">{name}</span>
                        <ChevronDown size={16} aria-hidden className={`shrink-0 text-[#9a9a9a] transition-transform ${open ? "rotate-180" : ""}`} />
                      </button>
                    ) : (
                      <span className="flex items-center gap-1">
                        <InlineText
                          key={`${row.key}-${name}`}
                          label={`Nome dell'oggetto ${name}`}
                          value={name}
                          maxLength={160}
                          align="left"
                          onCommit={(newName) => {
                            if (!newName) return;
                            if (row.source === "inventory") updateInventory(row.item.id, { name: newName });
                            else if (row.source === "equipment") updateEquipment(row.item.id, { name: newName });
                          }}
                          className="inv-item-name leading-snug font-bold text-[#1a1a1a]"
                        />
                        <button
                          type="button"
                          aria-expanded={open}
                          aria-label={`${open ? "Chiudi" : "Apri"} la descrizione di ${name}`}
                          title={`Descrizione dal manuale: ${name}`}
                          onClick={() => setOpenKey(open ? null : row.key)}
                          className="flex h-9 w-9 shrink-0 items-center justify-center text-[#9a9a9a] hover:text-[#b42318]"
                        >
                          <ChevronDown size={17} aria-hidden className={`transition-transform ${open ? "rotate-180" : ""}`} />
                        </button>
                      </span>
                    )}
                    {(row.source === "magic" || isPlate) && (
                      <span className="mt-0.5 block text-[13.5px] leading-snug font-medium text-[#444]">
                        {row.source === "magic" && row.item.rarity}
                        {row.source === "magic" && row.item.charges && magicState
                          ? ` · cariche ${Math.max(0, maxCharges - magicState.chargesUsed)}/${maxCharges}`
                          : ""}
                        {isPlate && "CA base 18 · pesante · Forza 15"}
                      </span>
                    )}
                  </div>
                </div>

                {/* Quantità con +/- */}
                <div className="col-span-6 row-start-3 flex min-w-0 flex-col items-start gap-1 border-t border-[#eeeeee] pt-2.5 sm:col-span-3 sm:row-start-2">
                  <span className="ddb-label">Quantità</span>
                  {row.source === "magic" ? (
                    <span className="text-[16px] font-bold text-[#1a1a1a]">×1</span>
                  ) : (
                    <span className="inline-flex items-center border border-[#999] bg-white">
                      <button
                        type="button"
                        aria-label={`Diminuisci la quantità di ${name}`}
                        disabled={saving || quantity <= 0}
                        onClick={() => setQuantity(row, quantity - 1)}
                        className="flex h-10 w-8 items-center justify-center text-[#242424] hover:text-[#b42318] disabled:opacity-40"
                      >
                        <Minus size={14} aria-hidden />
                      </button>
                      <InlineNumber
                        key={`${row.key}-q-${quantity}`}
                        label={`Quantità di ${name}`}
                        value={quantity}
                        min={0}
                        max={99999}
                        onCommit={(v) => setQuantity(row, v)}
                        className="!w-11 text-[16px] font-bold text-[#1a1a1a]"
                      />
                      <button
                        type="button"
                        aria-label={`Aumenta la quantità di ${name}`}
                        disabled={saving}
                        onClick={() => setQuantity(row, quantity + 1)}
                        className="flex h-10 w-8 items-center justify-center text-[#242424] hover:text-[#b42318] disabled:opacity-40"
                      >
                        <Plus size={14} aria-hidden />
                      </button>
                    </span>
                  )}
                </div>

                {/* Valore unitario */}
                <div className="col-span-6 row-start-3 flex min-w-0 flex-col items-start gap-1 border-t border-[#eeeeee] pt-2.5 sm:col-span-3 sm:row-start-2">
                  <span className="ddb-label">Valore unitario</span>
                  {row.source === "inventory" ? (
                    <span className="inline-flex items-center">
                      <DecimalInput
                        key={`${row.key}-g-${row.item.unitGold}`}
                        label={`Valore unitario in monete d'oro di ${name}`}
                        value={row.item.unitGold}
                        suffix="mo"
                        onCommit={(unitGold) => updateInventory(row.item.id, { unitGold })}
                      />
                      <DecimalInput
                        key={`${row.key}-s-${row.item.unitSilver}`}
                        label={`Valore unitario in monete d'argento di ${name}`}
                        value={row.item.unitSilver}
                        suffix="ma"
                        onCommit={(unitSilver) => updateInventory(row.item.id, { unitSilver })}
                      />
                    </span>
                  ) : (
                    <span className="text-[15px] font-semibold text-[#555]">—</span>
                  )}
                </div>

                {/* Stato: indossato / sintonizzato */}
                <div className="col-span-10 row-start-2 flex min-w-0 items-center sm:col-span-3 sm:row-start-1 sm:justify-end">
                  {row.source === "magic" ? (
                    row.item.attunement && magicState ? (
                      <StateToggle
                        label="Sintonizzato"
                        pressed={magicState.attuned}
                        disabled={saving}
                        onToggle={() => updateMagic(row.item, { attuned: !magicState.attuned })}
                      />
                    ) : (
                      <span className="text-[15px] font-semibold text-[#555]">—</span>
                    )
                  ) : (
                    <StateToggle
                      label={isPlate ? "Indossata" : "Indossato"}
                      pressed={row.item.equipped}
                      disabled={saving}
                      onToggle={() => {
                        if (row.source === "inventory")
                          updateInventory(row.item.id, { equipped: !row.item.equipped });
                        else if (row.source === "equipment")
                          updateEquipment(row.item.id, { equipped: !row.item.equipped });
                      }}
                    />
                  )}
                </div>

                {/* Note */}
                <div className="col-span-12 row-start-4 flex min-w-0 flex-col gap-1 sm:col-span-6 sm:row-start-2 sm:border-t sm:border-[#eeeeee] sm:pt-2.5">
                  <span className="ddb-label !text-left">Note</span>
                  {row.source === "magic" ? (
                    <span className="block text-[14.5px] leading-snug text-[#333]" title={noteValue}>
                      {noteValue || "Scheda completa: tocca il nome"}
                    </span>
                  ) : (
                    <input
                      {...FIELDS.updateCharacter.character.inventory.note}
                      key={`${row.key}-note-${noteValue}`}
                      aria-label={`Note su ${name}`}
                      title="Note — tocca per modificare"
                      defaultValue={noteValue}
                      disabled={saving}
                      placeholder="Note…"
                      onBlur={(e) => {
                        const v = e.target.value.trim();
                        if (v === noteValue) return;
                        if (row.source === "inventory") updateInventory(row.item.id, { note: v });
                        else if (row.source === "equipment") updateEquipment(row.item.id, { extra: v });
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") (e.target as HTMLInputElement).blur();
                      }}
                      className="h-10 w-full min-w-0 border border-[#d9d9d9] bg-white px-2 text-[15px] text-[#242424] outline-none placeholder:text-[#666] focus:border-[#b42318]"
                    />
                  )}
                </div>

                {/* Elimina */}
                <div className="col-span-2 row-start-2 flex items-center justify-end sm:col-span-2 sm:row-start-1">
                  {row.source !== "magic" && (
                    <button
                      type="button"
                      aria-label={`Elimina ${name} dall'inventario`}
                      title={`Elimina ${name}`}
                      onClick={() => setConfirmDelete(row.key)}
                      className="flex h-10 w-10 items-center justify-center text-[#555] hover:text-[#b42318]"
                    >
                      <Trash2 size={17} aria-hidden />
                    </button>
                  )}
                </div>
              </div>

              {confirmDelete === row.key && row.source !== "magic" && (
                <div className="flex flex-wrap items-center gap-2 py-1">
                  <span className="text-[14px] font-semibold">Eliminare «{name}»?</span>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => {
                      setConfirmDelete(null);
                      if (row.source === "inventory")
                        onSave({ inventory: character.inventory.filter((i) => i.id !== row.item.id) });
                      else if (row.source === "equipment")
                        onSave({ equipment: character.equipment.filter((i) => i.id !== row.item.id) });
                    }}
                    className="ddb-cond min-h-8 bg-[#b42318] px-3 py-1 text-[11px] font-bold tracking-wide text-white uppercase disabled:opacity-50"
                  >
                    Sì, elimina
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(null)}
                    className="ddb-cond min-h-8 border border-[#ccc] px-3 py-1 text-[11px] font-bold tracking-wide uppercase"
                  >
                    Annulla
                  </button>
                </div>
              )}

              {open && row.source === "magic" && magicState && (
                <MagicItemDetail
                  item={row.item}
                  state={magicState}
                  chaMod={chaMod}
                  saving={saving}
                  onUpdate={(patch) => updateMagic(row.item, patch)}
                />
              )}
              {open && row.source !== "magic" && (
                <div className="mt-1.5 mb-1 border border-[#dedede] bg-[#fdf9f8] px-3 py-2.5">
                  {description ? (
                    <>
                      <p className="text-[13.5px] font-bold tracking-wide text-[#333] uppercase">
                        {description.type}
                      </p>
                      <p className="mt-1.5 text-[15px] leading-relaxed text-[#242424]">
                        {description.desc}
                      </p>
                      <p className="mt-2 text-[15px] leading-relaxed text-[#242424]">
                        <strong>Come si usa:</strong> {description.uso}
                      </p>
                      <p className="mt-2 text-[13.5px] font-medium text-[#555]">
                        {description.facts} · Descrizione dal manuale SRD 5.2.1
                      </p>
                    </>
                  ) : (
                    <p className="text-[15px] leading-relaxed text-[#242424]">
                      Nessuna descrizione dal manuale per «{name}»: è un oggetto aggiunto a mano.
                      Scrivi cosa fa e come si usa nel campo Note di questa riga.
                    </p>
                  )}
                  {isPlate && (
                    <p className="mt-1.5 text-[13.5px] text-[#6b6b6b]">
                      La CA in scheda resta {character.armorClass}
                      {character.armorNote ? ` (${character.armorNote})` : ""}: segnare
                      «Indossata» non la cambia automaticamente.
                    </p>
                  )}
                </div>
              )}
            </li>
              );
              })}
            </ul>
          </section>
        ))}
      </div>

      {adding ? (
        <form
          className="mt-3 border border-[#e3c7c3] bg-[#fdf9f8] px-3 py-3"
          onSubmit={(e) => {
            e.preventDefault();
            submitAdd();
          }}
        >
          <div className="grid gap-2.5 sm:grid-cols-2">
            <div>
              <label htmlFor="inv-new-name" className="ddb-label block !text-[11px]">Nome dell'oggetto</label>
              <input
                {...FIELDS.updateCharacter.character.inventory.name}
                id="inv-new-name"
                aria-label="Nome del nuovo oggetto"
                value={draft.name}
                onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                className={`${inputClass} mt-0.5`}
              />
            </div>
            <div>
              <label htmlFor="inv-new-category" className="ddb-label block !text-[11px]">Categoria</label>
              <select
                id="inv-new-category"
                aria-label="Categoria del nuovo oggetto"
                value={draft.category}
                onChange={(e) => setDraft((d) => ({ ...d, category: e.target.value }))}
                className={`${inputClass} mt-0.5`}
              >
                {INVENTORY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="inv-new-qty" className="ddb-label block !text-[11px]">Quantità</label>
              <input
                id="inv-new-qty"
                aria-label="Quantità del nuovo oggetto"
                type="number"
                inputMode="numeric"
                min={0}
                max={99999}
                value={draft.quantity}
                onChange={(e) => setDraft((d) => ({ ...d, quantity: e.target.value }))}
                className={`${inputClass} mt-0.5`}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="inv-new-gold" className="ddb-label block !text-[11px]">Valore unitario (mo)</label>
                <input
                  id="inv-new-gold"
                  aria-label="Valore unitario in monete d'oro"
                  type="text"
                  inputMode="decimal"
                  placeholder="0"
                  value={draft.gold}
                  onChange={(e) => setDraft((d) => ({ ...d, gold: e.target.value }))}
                  className={`${inputClass} mt-0.5`}
                />
              </div>
              <div>
                <label htmlFor="inv-new-silver" className="ddb-label block !text-[11px]">Valore unitario (ma)</label>
                <input
                  id="inv-new-silver"
                  aria-label="Valore unitario in monete d'argento"
                  type="text"
                  inputMode="decimal"
                  placeholder="0"
                  value={draft.silver}
                  onChange={(e) => setDraft((d) => ({ ...d, silver: e.target.value }))}
                  className={`${inputClass} mt-0.5`}
                />
              </div>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="inv-new-note" className="ddb-label block !text-[11px]">Note</label>
              <input
                {...FIELDS.updateCharacter.character.inventory.note}
                id="inv-new-note"
                aria-label="Note sul nuovo oggetto"
                value={draft.note}
                onChange={(e) => setDraft((d) => ({ ...d, note: e.target.value }))}
                className={`${inputClass} mt-0.5`}
              />
            </div>
          </div>
          {error && (
            <p role="alert" className="mt-2 text-[14px] font-semibold text-[#b42318]">{error}</p>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={saving}
              className="ddb-cond inline-flex min-h-9 items-center gap-1.5 bg-[#b42318] px-4 py-1.5 text-[11.5px] font-bold tracking-wide text-white uppercase hover:bg-[#8f1d14] disabled:opacity-50"
            >
              <Check size={14} aria-hidden /> Aggiungi all'inventario
            </button>
            <button
              type="button"
              onClick={() => setAdding(false)}
              className="ddb-cond inline-flex min-h-9 items-center gap-1.5 border border-[#ccc] bg-white px-4 py-1.5 text-[11.5px] font-bold tracking-wide uppercase"
            >
              <X size={14} aria-hidden /> Annulla
            </button>
          </div>
        </form>
      ) : null}
    </section>
  );
}

/* ---------- Oggetti magici e tratti speciali ---------- */

type MagicCatalogItem = {
  id: string;
  name: string;
  kind: "Oggetto magico" | "Tratto speciale";
  typeLine: string;
  rarity: string;
  attunement: string | null;
  defaultAttuned?: boolean;
  description: string;
  usage?: string;
  bonuses: string[];
  maluses: string[];
  charges?: { label: string; max: number | "carisma"; recharge: "breve" | "lungo" };
  defaultNote?: string;
};

export const MAGIC_CATALOG: MagicCatalogItem[] = [
  {
    id: "spezzamontagne",
    name: "Spezzamontagne di Granito Primordiale",
    kind: "Oggetto magico",
    typeLine: "Arma magica · Maglio a due mani (arma da mischia da guerra) · 2d6 danni contundenti · Pesante, Due Mani",
    rarity: "Raro",
    attunement: "Richiede sintonizzazione",
    description:
      "Imponente maglio cerimoniale forgiato in granito scuro e ossidiana, inciso con rune naniche che pulsano di una fredda luce dorata. Testa pesante e finiture in ferro grezzo: apparteneva al Re di Pietra. È anche nella tabella degli attacchi.",
    usage:
      "Si impugna a due mani come arma da mischia da guerra (è anche nella tabella degli attacchi): +10 per colpire (Forza +6 + competenza +3 + 1 magico), 2d6 + 1 danni contundenti (danni senza competenza). Con lo scudo riposto si perde il suo +2 alla CA ma l'arma a due mani dà +1 alla CA. Sintonizzazione richiesta per i suoi effetti.",
    bonuses: [
      "Impatto Sismico: +1 ai tiri per colpire e ai tiri per i danni con quest'arma.",
      "Al colpo critico l'impatto scuote il terreno: il bersaglio e ogni creatura di taglia Media o inferiore entro 1,5 m devono superare un tiro salvezza su Forza CD 14 o cadere Prone.",
      "Stasera della Montagna: impugnato a due mani, la pelle si indurisce come pietra grezza: +1 alla Classe Armatura e Vantaggio ai tiri salvezza contro effetti che spingono o fanno cadere Prono.",
    ],
    maluses: [
      "Peso dell'Etiandio: velocità ridotta di 1,5 m finché il maglio è impugnato o portato in spalla.",
      "Prove di Destrezza (Acrobazia e Furtività) con Svantaggio mentre l'arma è sintonizzata, per il tintinnio litico e l'ingombro.",
    ],
  },
  {
    id: "sigillo-firmamento",
    name: "Sigillo del Firmamento Sacro",
    kind: "Oggetto magico",
    typeLine: "Anello / gioiello · Sintonizzato con Irath",
    rarity: "Leggendario",
    attunement: "Richiede sintonizzazione da parte di un Paladino",
    defaultAttuned: true,
    description:
      "Anello maestoso in titanio dorato e platino sacro: diamanti e zaffiri ricreano la mappa di una costellazione antica e sul castone risplende un grande diamante stellare a nove sfaccettature, come il cuore di una stella nascente. Emana calore confortante per i puri di cuore e un'aura di maestà cosmica.",
    usage:
      "Anello sintonizzato: i bonus a Carisma, Forza e tiri salvezza sono permanenti finché è indossato e sintonizzato. Il Pilastro della Supernova Divina si attiva levando la mano inanellata, con usi al giorno pari al modificatore di Carisma (cariche qui sotto, ricarica a riposo lungo).",
    bonuses: [
      "Volontà della Stella Guida: +2 al Carisma e +2 alla Forza.",
      "Grazia del Giudizio Celestiale: +2 a tutti i tiri salvezza.",
      "Pilastro della Supernova Divina: Irath leva la mano inanellata e una colonna di luce cosmica larga 12 m piove su di lui e sull'area circostante. Tutte le creature nell'area subiscono 5d8 danni radiosi + 3d8 danni da fuoco; tiro salvezza su Costituzione (CD 8 + competenza + modificatore di Carisma) per dimezzare. In caso di fallimento: accecate per 1 minuto e Prone, e i residui luminosi impediscono di diventare invisibili.",
    ],
    maluses: [],
    charges: { label: "Pilastro della Supernova Divina (usi al giorno = mod. Carisma)", max: "carisma", recharge: "lungo" },
  },
  {
    id: "bracciali-duna",
    name: "Bracciali Protettivi del Guerriero di Duna",
    kind: "Oggetto magico",
    typeLine: "Paramani in metallo brunito · Edizione La Compagnia dei Sette",
    rarity: "Non comune",
    attunement: "Sintonizzazione non indicata",
    description:
      "Robusti paramani in metallo brunito progettati per deviare i colpi di striscio durante i duelli corpo a corpo.",
    usage:
      "Si indossano ai polsi: i bonus a Rapidità di Mano e ai tiri per colpire disarmato o con armi leggere sono passivi, senza azioni o cariche.",
    bonuses: [
      "Esplorazione: +1 alle prove di Destrezza (Rapidità di Mano) per manipolare meccanismi o disinnescare trappole semplici.",
      "Combattimento: +1 ai tiri per colpire con attacchi disarmati o armi leggere in mischia.",
    ],
    maluses: [],
  },
  {
    id: "pettorale-corteccia",
    name: "Pettorale di Corteccia Antica",
    kind: "Oggetto magico",
    typeLine: "Protezione toracica in legno fossile e metallo brunito · Edizione La Compagnia dei Sette",
    rarity: "Raro",
    attunement: "Sintonizzazione non indicata",
    description:
      "Robusta protezione toracica modellata su legno fossile e metallo brunito, rigida e resistente agli urti dei predatori silvani.",
    usage:
      "Si indossa sul torso, sopra o sotto l'armatura secondo il DM: +1 alla CA e +1 ai tiri salvezza su Costituzione, passivi e senza cariche. È compreso nel calcolo potenziale CA 22 con l'armatura a piastre.",
    bonuses: ["+1 alla Classe Armatura.", "+1 ai tiri salvezza su Costituzione."],
    maluses: [],
  },
  {
    id: "bastione-sacrificio",
    name: "Bastione del Sacrificio Eterno",
    kind: "Oggetto magico",
    typeLine: "Alabarda in basalto con occhio scolpito e incastonato",
    rarity: "Oggetto unico della campagna",
    attunement: "Sintonizzazione non indicata",
    description:
      "Alabarda intagliata in un pezzo unico di solido basalto, dalla lucentezza scura e compatta. Sulla sommità un occhio scolpito e incastonato guarda costantemente in ogni direzione, infondendo vigile protezione.",
    usage:
      "Alabarda da impugnare in combattimento (tabella degli attacchi): la Visione Perimetrale è passiva. Il malus −2 alla vista resta scritto qui sotto per tracciabilità, ma non più applicato da quando Irath ha l'occhio/gemma di Lendys (ora vede) e non è applicato ai tiri/valori. Il Monolite del Custode è un'azione bonus, 1 carica per riposo lungo (carica qui sotto): pianti il calcio nel terreno e resti immobile per 3 round mentre la barriera protegge gli alleati.",
    bonuses: [
      "Visione Perimetrale: i nemici non possono ottenere Vantaggio ai tiri per colpire contro Irath o gli alleati entro 1,5 m da lui.",
      "Monolite del Custode (azione bonus, 1 carica per riposo lungo): piantando il calcio di basalto nel terreno, l'occhio si chiude e si crea una barriera invisibile di raggio 3 m per 3 round. Gli alleati nella zona riducono di 1d6 i danni da attacchi a distanza e magici. Termina se l'alabarda viene rimossa dal suolo.",
    ],
    maluses: [
      "-2 permanente a tutti i tiri relativi alla vista — non più applicato da quando Irath ha l'occhio/gemma di Lendys (ora vede).",
      "Durante il Monolite del Custode Irath è immobile: non può attaccare, muoversi o compiere reazioni.",
    ],
    charges: { label: "Monolite del Custode", max: 1, recharge: "lungo" },
  },
  {
    id: "astro-ghiaccio-ardente",
    name: "L'Astro di Ghiaccio Ardente",
    kind: "Oggetto magico",
    typeLine: "Arma magica · Base spada lunga · Fiamme azzurre spettrali che sottraggono calore",
    rarity: "Oggetto unico della campagna",
    attunement: "Sintonizzazione non indicata",
    description:
      "Le fiamme che emana sono di un azzurro spettrale e, invece di emettere calore, sottraggono energia all'ambiente circostante.",
    usage:
      "Spada da impugnare in combattimento (tabella degli attacchi): +1d6 danni da freddo a segno e aura di luce fioca passivi. Il Rancore di Shurruth si attiva colpendo una creatura, 1 volta per riposo breve (carica qui sotto).",
    bonuses: [
      "Condanna del Gelo Fatidico: gli attacchi a segno infliggono 1d6 danni extra da freddo. Con Punizione Divina puoi convertire tutto il danno radiante in danno da freddo: la velocità del bersaglio è ridotta di 3 m fino all'inizio del tuo prossimo turno.",
      "Aura della Cripta Solare: luce fioca in un raggio di 6 m; Irath e gli alleati in questa luce hanno Vantaggio ai tiri salvezza contro l'essere spaventati.",
      "Rancore di Shurruth (1 per riposo breve): colpendo una creatura, esplosione di fiamme fredde; il bersaglio deve superare un tiro salvezza su Costituzione o essere Incapacitato fino alla fine del suo turno successivo.",
    ],
    maluses: [
      "Fame d'Essenza: entrando in combattimento e sguainando l'arma, 1d4 danni necrotici che non possono essere ridotti in alcun modo.",
      "Luminosità Traditrice: Svantaggio alle prove di Furtività basate sulla vista e niente beneficio della copertura dell'oscurità mentre l'arma è impugnata.",
    ],
    charges: { label: "Rancore di Shurruth", max: 1, recharge: "breve" },
  },
  {
    id: "medaglione-drago-spinato",
    name: "Medaglione del Drago Spinato",
    kind: "Oggetto magico",
    typeLine: "Medaglione · Cuore di Cenere",
    rarity: "Oggetto unico della campagna",
    attunement: "Sintonizzazione non indicata",
    description:
      "Il Cuore di Cenere pulsa di un calore confortante, impermeabile al calore estremo: è l'amuleto della sacra stirpe dei Draghi Spinati, ritrovato nello scrigno di famiglia.",
    usage:
      "Si indossa al collo: resistenza al fuoco e immunità a paura e charme magici sono passive, senza azioni o cariche. Attenzione ai malus: niente ritirata prima di aver colpito o subito una ferita significativa, e svantaggio a Persuasione e Inganno.",
    bonuses: [
      "Resistenza ai danni da fuoco.",
      "Risolutezza Ancestrale: ignora completamente gli effetti di paura o charme di origine magica.",
    ],
    maluses: [
      "Peso della Stirpe: non può ritirarsi o fuggire da un combattimento finché non ha inferto almeno un colpo o subito una ferita significativa.",
      "Presenza Intimidatoria: Svantaggio a Persuasione e Inganno; voce e portamento trasudano una superiorità che irrita o mette in soggezione.",
    ],
  },
  {
    id: "drago-senza-ali",
    name: "Drago senza Ali",
    kind: "Tratto speciale",
    typeLine: "Tratto di lore/carattere",
    rarity: "Tratto di campagna",
    attunement: null,
    description:
      "Le ali da drago di Irath sono state recise dal collasso planare del portale di Valerius, lasciando cicatrici fresche marchiate dal fuoco. Un drago senza ali è un simbolo potente.",
    usage:
      "Tratto permanente di campagna: il vantaggio alle prove di presenza fisica è sempre attivo, senza azioni o cariche.",
    bonuses: [
      "Vantaggio in tutte le prove di caratteristica in cui conta la sua presenza fisica (es. Carisma / Intimidazione / Persuasione).",
    ],
    maluses: [],
    defaultNote:
      "Nota: questo tratto entra in tensione con il Volo Draconico ancora in scheda (10 minuti, 1 uso per riposo lungo). Nulla è stato rimosso: da chiarire col DM quale vale.",
  },
];

type MagicState = Character["magicItems"][number];

function Toggle({
  label,
  pressed,
  disabled,
  onToggle,
}: {
  label: string;
  pressed: boolean;
  disabled?: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onToggle}
      className="flex min-h-9 items-center gap-2 text-left text-[13.5px] font-medium disabled:opacity-50"
    >
      <span
        aria-hidden
        className={`relative h-5 w-9 shrink-0 rounded-full border transition-colors ${
          pressed ? "border-[#b42318] bg-[#b42318]" : "border-[#c9c9c9] bg-[#eeeeee]"
        }`}
      >
        <span
          className={`absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-white shadow transition-all ${
            pressed ? "left-[17px]" : "left-[1px]"
          }`}
        />
      </span>
      {label}: <span className={pressed ? "font-bold text-[#8f1d14]" : "text-[#6b6b6b]"}>{pressed ? "sì" : "no"}</span>
    </button>
  );
}

function MagicItemDetail({
  item,
  state,
  chaMod,
  saving,
  onUpdate,
}: {
  item: MagicCatalogItem;
  state: MagicState;
  chaMod: number;
  saving: boolean;
  onUpdate: (patch: Partial<MagicState>) => void;
}) {
  const maxCharges =
    item.charges === undefined
      ? 0
      : item.charges.max === "carisma"
        ? Math.max(1, chaMod)
        : item.charges.max;
  const remaining = Math.max(0, maxCharges - state.chargesUsed);
  return (
    <div className="mt-1.5 mb-1 border border-[#dedede] bg-[#fdf9f8] px-3 py-2.5">
      <p className="text-[13.5px] font-bold tracking-wide text-[#333] uppercase">{item.typeLine}</p>
      <p className="mt-0.5 text-[14px] font-medium text-[#333]">
        Rarità: {item.rarity}
        {item.attunement ? ` · ${item.attunement}` : ""}
      </p>
      <p className="mt-2 text-[15px] leading-relaxed text-[#242424]">{item.description}</p>
      {item.usage && (
        <p className="mt-2 text-[15px] leading-relaxed text-[#242424]">
          <strong>Come si usa:</strong> {item.usage}
        </p>
      )}

      {item.bonuses.length > 0 && (
        <div className="mt-2.5">
          <h4 className="ddb-label !text-left !text-[#4c7a34]">Bonus ed effetti</h4>
          <ul className="mt-1 list-disc space-y-1.5 pl-5 text-[15px] leading-relaxed text-[#242424]">
            {item.bonuses.map((bonus) => (
              <li key={bonus}>{bonus}</li>
            ))}
          </ul>
        </div>
      )}
      {item.maluses.length > 0 && (
        <div className="mt-2.5">
          <h4 className="ddb-label !text-left !text-[#8f1d14]">Malus</h4>
          <ul className="mt-1 list-disc space-y-1.5 pl-5 text-[15px] leading-relaxed text-[#242424]">
            {item.maluses.map((malus) => (
              <li key={malus}>{malus}</li>
            ))}
          </ul>
        </div>
      )}

      {item.charges && (
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#eee] pt-2">
          <p className="min-w-0 flex-1 basis-52 text-[14px]">
            <span className="font-bold">{item.charges.label}</span>
            <span className="block text-[12.5px] text-[#6b6b6b]">
              Si ricarica con un riposo {item.charges.recharge}
              {item.charges.max === "carisma" ? ` · modificatore di Carisma ${signed(chaMod)}` : ""}.
            </span>
          </p>
          <span
            className="flex items-center"
            role="group"
            aria-label={`${item.charges.label}: ${remaining} su ${maxCharges} rimaste`}
          >
            {Array.from({ length: maxCharges }, (_, i) => {
              const filled = i < remaining;
              return (
                <Diamond
                  key={i}
                  filled={filled}
                  size={14}
                  label={`${item.charges?.label}: imposta a ${filled ? i : i + 1} rimaste`}
                  disabled={saving}
                  onToggle={() => onUpdate({ chargesUsed: maxCharges - (filled ? i : i + 1) })}
                />
              );
            })}
            <span className="ml-1 text-[14px] font-semibold">
              {remaining}/{maxCharges}
            </span>
          </span>
        </div>
      )}

      <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 border-t border-[#eee] pt-1.5">
        {item.attunement && (
          <Toggle
            label="Sintonizzato"
            pressed={state.attuned}
            disabled={saving}
            onToggle={() => onUpdate({ attuned: !state.attuned })}
          />
        )}
        <Toggle
          label="Bonus già incluso nella scheda"
          pressed={state.bonusIncluded}
          disabled={saving}
          onToggle={() => onUpdate({ bonusIncluded: !state.bonusIncluded })}
        />
      </div>

      <div className="mt-1.5">
        <label htmlFor={`magic-note-${item.id}`} className="ddb-label block !text-[11px]">
          Nota
        </label>
        <textarea
          {...FIELDS.updateCharacter.character.magicItems.note}
          key={state.note}
          id={`magic-note-${item.id}`}
          aria-label={`Nota su ${item.name}`}
          title="Nota — tocca per modificare"
          defaultValue={state.note}
          rows={state.note.length > 90 ? 3 : 2}
          disabled={saving}
          placeholder="Appunti su questo oggetto…"
          onBlur={(e) => {
            if (e.target.value !== state.note) onUpdate({ note: e.target.value });
          }}
          className="mt-0.5 w-full resize-y border border-[#dedede] bg-white px-2.5 py-1.5 text-[14px] leading-snug outline-none focus:border-[#b42318]"
        />
      </div>
    </div>
  );
}

export function MagicItemsSection({
  character,
  saving,
  onSave,
}: {
  character: Character;
  saving: boolean;
  onSave: (patch: Partial<Character>) => void;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const chaMod = abilityMod(character.abilities.cha);

  const stateFor = (item: MagicCatalogItem): MagicState =>
    character.magicItems.find((m) => m.id === item.id) ?? {
      id: item.id,
      attuned: item.defaultAttuned ?? false,
      bonusIncluded: true,
      chargesUsed: 0,
      note: item.defaultNote ?? "",
    };

  const update = (item: MagicCatalogItem, patch: Partial<MagicState>) => {
    const next = { ...stateFor(item), ...patch };
    const exists = character.magicItems.some((m) => m.id === item.id);
    onSave({
      magicItems: exists
        ? character.magicItems.map((m) => (m.id === item.id ? next : m))
        : [...character.magicItems, next],
    });
  };

  return (
    <section aria-label="Oggetti magici e tratti speciali" className="pbox">
      <h3 className="plabel">Oggetti magici e tratti speciali</h3>
      <ul className="mt-1">
        {MAGIC_CATALOG.map((item) => {
          const state = stateFor(item);
          const open = openId === item.id;
          const maxCharges =
            item.charges === undefined
              ? 0
              : item.charges.max === "carisma"
                ? Math.max(1, chaMod)
                : item.charges.max;
          const remaining = Math.max(0, maxCharges - state.chargesUsed);
          return (
            <li key={item.id} className="prow py-1">
              <button
                type="button"
                aria-expanded={open}
                aria-label={`${open ? "Chiudi" : "Apri"} la scheda di ${item.name}`}
                onClick={() => setOpenId(open ? null : item.id)}
                className="flex min-h-10 w-full items-center gap-2 text-left"
              >
                {item.kind === "Tratto speciale" ? (
                  <Sparkles size={16} aria-hidden className="shrink-0 text-[#b42318]" />
                ) : (
                  <Gem size={16} aria-hidden className="shrink-0 text-[#b42318]" />
                )}
                <span className="min-w-0 flex-1">
                  <span className="block text-[15.5px] leading-tight font-semibold">{item.name}</span>
                  <span className="block text-[12.5px] leading-tight text-[#6b6b6b]">
                    {item.kind} · {item.rarity}
                    {item.attunement && state.attuned ? " · sintonizzato" : ""}
                    {item.charges ? ` · cariche ${remaining}/${maxCharges}` : ""}
                  </span>
                </span>
                <ChevronDown
                  size={17}
                  aria-hidden
                  className={`shrink-0 text-[#9a9a9a] transition-transform ${open ? "rotate-180" : ""}`}
                />
              </button>
              {open && (
                <div className="ml-6 max-sm:ml-0">
                  <MagicItemDetail
                    item={item}
                    state={state}
                    chaMod={chaMod}
                    saving={saving}
                    onUpdate={(patch) => update(item, patch)}
                  />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
