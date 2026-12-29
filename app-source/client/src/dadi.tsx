import { useRef, useState } from "react";
import { Dices, Minus, Plus, Trash2 } from "lucide-react";
import type { Character } from "./editable";
import {
  SKILLS,
  abilityMod,
  saveBonusFor,
  signed,
  skillBonusFor,
  skillRollModeFor,
  weaponAttackFor,
} from "./paladin";
import { rollDice3D } from "./dadi3d";

const DICE = [4, 6, 8, 10, 12, 20, 100] as const;
type Die = (typeof DICE)[number];
type Mode = "normale" | "vantaggio" | "svantaggio";

type RollResult = {
  label: string;
  formula: string;
  rolls: number[];
  kept: number[];
  modifier: number;
  total: number;
  /** 0 = pool misto di forme diverse. */
  die: Die | 0;
  mode: Mode;
  time: string;
  /** Scomposizione del pool misto per forma (es. 2d10: 7, 3 · 1d4: 2). */
  pool?: { sides: Die; values: number[] }[];
};

const POOL_MAX = 20;

const ABILITIES = [
  { key: "str", name: "Forza", short: "FOR" },
  { key: "dex", name: "Destrezza", short: "DES" },
  { key: "con", name: "Costituzione", short: "COS" },
  { key: "int", name: "Intelligenza", short: "INT" },
  { key: "wis", name: "Saggezza", short: "SAG" },
  { key: "cha", name: "Carisma", short: "CAR" },
] as const;

function rollDie(die: Die): number {
  return 1 + Math.floor(Math.random() * die);
}

/** Forma del dado disegnata in SVG: triangolo d4, quadrato d6, rombo d8… */
function DieShape({ die, active, size = 64 }: { die: Die; active: boolean; size?: number }) {
  const fill = active ? "#b42318" : "#2b2b2b";
  const stroke = active ? "#8f1d14" : "#c9a24d";
  const inner = active ? "rgba(255,255,255,.35)" : "rgba(201,162,77,.55)";
  const shapes: Record<Die, React.ReactNode> = {
    4: (
      <>
        <polygon points="50,8 92,86 8,86" fill={fill} stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
        <polygon points="50,8 68,86 32,86" fill="none" stroke={inner} strokeWidth="2" />
      </>
    ),
    6: (
      <>
        <rect x="12" y="12" width="76" height="76" rx="14" fill={fill} stroke={stroke} strokeWidth="3" />
        <rect x="24" y="24" width="52" height="52" rx="9" fill="none" stroke={inner} strokeWidth="2" />
      </>
    ),
    8: (
      <>
        <polygon points="50,4 92,50 50,96 8,50" fill={fill} stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
        <path d="M8 50 H92 M50 4 L34 50 L50 96 M50 4 L66 50 L50 96" fill="none" stroke={inner} strokeWidth="2" />
      </>
    ),
    10: (
      <>
        <polygon points="50,4 88,34 50,96 12,34" fill={fill} stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
        <path d="M12 34 H88 M50 4 L34 34 L50 96 M50 4 L66 34 L50 96" fill="none" stroke={inner} strokeWidth="2" />
      </>
    ),
    12: (
      <>
        <polygon points="50,5 93,36 77,88 23,88 7,36" fill={fill} stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
        <polygon points="50,26 72,42 64,68 36,68 28,42" fill="none" stroke={inner} strokeWidth="2" />
      </>
    ),
    20: (
      <>
        <polygon points="50,3 91,26 91,74 50,97 9,74 9,26" fill={fill} stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
        <polygon points="50,24 74,66 26,66" fill="none" stroke={inner} strokeWidth="2" strokeLinejoin="round" />
        <path d="M50 3 V24 M9 74 L26 66 M91 74 L74 66" stroke={inner} strokeWidth="2" />
      </>
    ),
    100: (
      <>
        <circle cx="50" cy="50" r="44" fill={fill} stroke={stroke} strokeWidth="3" />
        <circle cx="50" cy="50" r="32" fill="none" stroke={inner} strokeWidth="2" />
        <path d="M50 6 V18 M50 82 V94 M6 50 H18 M82 50 H94" stroke={inner} strokeWidth="2" />
      </>
    ),
  };
  return (
    <svg aria-hidden viewBox="0 0 100 100" width={size} height={size} className="shrink-0">
      {shapes[die]}
      <text
        x="50"
        y={die === 4 ? 72 : 58}
        textAnchor="middle"
        fontFamily="Roboto Condensed, Roboto, sans-serif"
        fontWeight="700"
        fontSize={die === 100 ? 24 : 27}
        fill="#ffffff"
      >
        d{die}
      </text>
    </svg>
  );
}

export function DicePage({
  character,
  embedded = false,
}: {
  character: Character;
  /** Dentro la Modalità sessione: niente intestazione doppia, stessi dadi completi. */
  embedded?: boolean;
}) {
  const [die, setDie] = useState<Die>(20);
  const [quantity, setQuantity] = useState(1);
  const [modifier, setModifier] = useState(0);
  const [mode, setMode] = useState<Mode>("normale");
  const [label, setLabel] = useState("Tiro libero");
  const [result, setResult] = useState<RollResult | null>(null);
  const [history, setHistory] = useState<RollResult[]>([]);
  const [rolling, setRolling] = useState(false);
  const rollSeq = useRef(0);
  /* Pool misto: quanti dadi di ogni forma lanciare insieme (es. 2d10 + 1d4). */
  const [pool, setPool] = useState<Record<Die, number>>({
    4: 0, 6: 0, 8: 0, 10: 0, 12: 0, 20: 0, 100: 0,
  });
  const poolSpecs = DICE.filter((d) => pool[d] > 0).map((d) => ({ sides: d, count: pool[d] }));
  const poolTotal = poolSpecs.reduce((a, s) => a + s.count, 0);
  const poolFormula = poolSpecs.map((s) => `${s.count}d${s.sides}`).join(" + ");

  const advantageActive = die === 20 && mode !== "normale";

  /* Dadi 3D con fisica reale sopra la pagina: i valori sono le facce che
     restano sopra e alimentano risultato e cronologia come prima. Senza
     WebGL (o con "riduci movimento") tiro immediato. */
  const doRoll = (opts?: { die?: Die; quantity?: number; modifier?: number; label?: string; mode?: Mode }) => {
    const useDie = opts?.die ?? die;
    const useQty = opts?.quantity ?? quantity;
    const useMod = opts?.modifier ?? modifier;
    const useLabel = opts?.label ?? label;
    const useMode: Mode = useDie === 20 ? (opts?.mode ?? mode) : "normale";
    const count = useMode !== "normale" ? 2 : useQty;
    const seq = ++rollSeq.current;
    setRolling(true);
    void (async () => {
      const rolls =
        (await rollDice3D([{ sides: useDie, count }])) ??
        Array.from({ length: count }, () => rollDie(useDie));
      if (seq !== rollSeq.current) return; // superato: niente risultato/cronologia vecchi
      setRolling(false);
      const kept =
        useMode === "vantaggio"
          ? [Math.max(...rolls)]
          : useMode === "svantaggio"
            ? [Math.min(...rolls)]
            : rolls;
      const total = kept.reduce((a, b) => a + b, 0) + useMod;
      const formula =
        useMode !== "normale"
          ? `d20 ${useMode}${useMod !== 0 ? ` ${signed(useMod)}` : ""}`
          : `${count}d${useDie}${useMod !== 0 ? ` ${signed(useMod)}` : ""}`;
      const entry: RollResult = {
        label: useLabel,
        formula,
        rolls,
        kept,
        modifier: useMod,
        total,
        die: useDie,
        mode: useMode,
        time: new Date().toLocaleTimeString("it-IT", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
      };
      setResult(entry);
      setHistory((h) => [entry, ...h].slice(0, 60));
    })();
  };

  const quickRoll = (quickLabel: string, bonus: number, rollMode: Mode = mode) => {
    setDie(20);
    setQuantity(1);
    setModifier(bonus);
    setMode(rollMode);
    setLabel(quickLabel);
    doRoll({ die: 20, quantity: 1, modifier: bonus, label: quickLabel, mode: rollMode });
  };

  /* Pool misto: tutte le forme insieme in 3D sopra la pagina; il d100
     conta come un dado nel totale (decine + unità). */
  const doPoolRoll = () => {
    if (poolTotal === 0 || poolTotal > POOL_MAX) return;
    const specs = poolSpecs;
    const useMod = modifier;
    const formula = poolFormula + (useMod !== 0 ? ` ${signed(useMod)}` : "");
    const seq = ++rollSeq.current;
    setRolling(true);
    void (async () => {
      const values =
        (await rollDice3D(specs)) ??
        specs.flatMap((s) => Array.from({ length: s.count }, () => rollDie(s.sides)));
      if (seq !== rollSeq.current) return;
      setRolling(false);
      let at = 0;
      const breakdown = specs.map((s) => {
        const vals = values.slice(at, at + s.count);
        at += s.count;
        return { sides: s.sides, values: vals };
      });
      const entry: RollResult = {
        label: "Pool misto",
        formula,
        rolls: values,
        kept: values,
        modifier: useMod,
        total: values.reduce((a, b) => a + b, 0) + useMod,
        die: 0,
        mode: "normale",
        time: new Date().toLocaleTimeString("it-IT", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
        pool: breakdown,
      };
      setResult(entry);
      setHistory((h) => [entry, ...h].slice(0, 60));
    })();
  };

  const auraBonus = character.level >= 6 ? Math.max(1, abilityMod(character.abilities.cha)) : 0;
  /* Tiri rapidi con gli stessi bonus della scheda: armi con competenza
     inclusa e scomposizione, abilità con competenza e badge V/S, tiri
     salvezza con competenza e anello solo sui TS (saveBonusFor). */
  const quick: { label: string; bonus: number; mode?: Mode; hint?: string }[] = [
    { label: "Iniziativa", bonus: character.initiative },
    ...character.weapons.flatMap((w) => {
      const attack = weaponAttackFor(character, w);
      return attack === null
        ? []
        : [{ label: `Attacco: ${w.name}`, bonus: attack.bonus, hint: attack.breakdown }];
    }),
    { label: "Attacco con incantesimo", bonus: character.spellAttackBonus },
    ...SKILLS.map((skill) => {
      const rollMode = skillRollModeFor(character, skill.name);
      return {
        label: skill.name + (rollMode === "vantaggio" ? " (V)" : rollMode === "svantaggio" ? " (S)" : ""),
        bonus: skillBonusFor(character, skill),
        mode: (rollMode ?? mode) as Mode,
      };
    }),
    ...ABILITIES.map((a) => ({
      label: `Tiro salvezza di ${a.name}`,
      bonus: saveBonusFor(character, a.key),
    })),
  ];

  /* Chip risultato con la forma di ogni dado (pool misto: etichetta dX). */
  const resultChips: { value: number; sides: Die | 0 }[] = result
    ? result.pool
      ? result.pool.flatMap((g) => g.values.map((value) => ({ value, sides: g.sides })))
      : result.rolls.map((value) => ({ value, sides: result.die }))
    : [];
  const nat20 = result !== null && result.die === 20 && result.kept.includes(20);
  const nat1 = result !== null && result.die === 20 && result.kept.length === 1 && result.kept[0] === 1;
  const stepperBtn =
    "flex h-11 w-11 shrink-0 items-center justify-center border border-[#ccc] bg-white text-[#242424] hover:border-[#b42318] hover:text-[#b42318] disabled:opacity-40";

  return (
    <div>
      {!embedded && (
        <div className="text-center">
          <h1 className="ddb-cond flex items-center justify-center gap-2 text-[21px] font-bold tracking-[0.06em] uppercase">
            <Dices size={22} aria-hidden className="text-[#b42318]" /> Dadi digitali
          </h1>
          <p className="mx-auto mt-1 max-w-md text-[14px] text-[#6b6b6b]">
            I dadi di {character.name} per la sessione: scegli il dado, aggiungi il modificatore e tira.
          </p>
        </div>
      )}

      <div className={`${embedded ? "" : "mt-4 "}grid items-start gap-3 min-[768px]:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]`}>
        {/* Colonna tiro */}
        <section aria-label="Tira i dadi" className="rounded border border-[#dedede] bg-white px-3 py-3 sm:px-4">
          <div className="grid grid-cols-4 gap-1.5 min-[480px]:grid-cols-7" role="group" aria-label="Scegli il dado">
            {DICE.map((d) => (
              <button
                key={d}
                type="button"
                aria-label={`Seleziona il dado d${d}`}
                aria-pressed={die === d}
                onClick={() => {
                  setDie(d);
                  setLabel("Tiro libero");
                }}
                className={`flex min-h-[76px] flex-col items-center justify-center gap-0.5 rounded border px-1 py-1.5 ${
                  die === d
                    ? "border-[#b42318] bg-[#faf0ef]"
                    : "border-[#dedede] bg-white hover:border-[#c9a49e]"
                }`}
              >
                <DieShape die={d} active={die === d} size={46} />
                <span className={`ddb-cond text-[12px] font-bold tracking-wide ${die === d ? "text-[#b42318]" : "text-[#555]"}`}>
                  d{d}
                </span>
              </button>
            ))}
          </div>

          <div className="mt-4 grid gap-3 min-[480px]:grid-cols-2">
            <div>
              <p className="ddb-label !text-[11px]">Quantità di dadi</p>
              <div className="mt-1 flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Un dado in meno"
                  disabled={quantity <= 1 || advantageActive}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className={stepperBtn}
                >
                  <Minus size={18} aria-hidden />
                </button>
                <span aria-label={`Quantità: ${advantageActive ? 2 : quantity} dadi`} className="min-w-14 flex-1 border border-[#dedede] bg-[#fafafa] py-2 text-center text-[20px] font-bold">
                  {advantageActive ? 2 : quantity}
                  <span className="text-[14px] font-medium text-[#6b6b6b]">d{die}</span>
                </span>
                <button
                  type="button"
                  aria-label="Un dado in più"
                  disabled={quantity >= 20 || advantageActive}
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  className={stepperBtn}
                >
                  <Plus size={18} aria-hidden />
                </button>
              </div>
              {advantageActive && (
                <p className="mt-1 text-[12.5px] text-[#6b6b6b]">
                  Con {mode} si tirano 2d20 e si tiene il {mode === "vantaggio" ? "più alto" : "più basso"}.
                </p>
              )}
            </div>

            <div>
              <label htmlFor="dice-modifier" className="ddb-label block !text-[11px]">
                Modificatore
              </label>
              <div className="mt-1 flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Modificatore meno uno"
                  onClick={() => setModifier((m) => Math.max(-99, m - 1))}
                  className={stepperBtn}
                >
                  <Minus size={18} aria-hidden />
                </button>
                <input
                  id="dice-modifier"
                  aria-label="Modificatore da aggiungere al tiro"
                  type="number"
                  inputMode="numeric"
                  min={-99}
                  max={99}
                  value={modifier}
                  onChange={(e) => {
                    const n = Number.parseInt(e.target.value, 10);
                    setModifier(Number.isNaN(n) ? 0 : Math.min(99, Math.max(-99, n)));
                  }}
                  className="h-11 min-w-0 flex-1 border border-[#dedede] bg-[#fafafa] px-2 text-center text-[20px] font-bold outline-none focus:border-[#b42318]"
                />
                <button
                  type="button"
                  aria-label="Modificatore più uno"
                  onClick={() => setModifier((m) => Math.min(99, m + 1))}
                  className={stepperBtn}
                >
                  <Plus size={18} aria-hidden />
                </button>
              </div>
            </div>
          </div>

          <div className="mt-4">
            <p className="ddb-label !text-[11px]">Vantaggio / svantaggio (d20)</p>
            <div className="mt-1 grid grid-cols-3 gap-1.5" role="group" aria-label="Vantaggio o svantaggio">
              {(
                [
                  ["normale", "Normale"],
                  ["vantaggio", "Vantaggio"],
                  ["svantaggio", "Svantaggio"],
                ] as [Mode, string][]
              ).map(([value, text]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={mode === value}
                  disabled={die !== 20 && value !== "normale"}
                  onClick={() => setMode(value)}
                  className={`ddb-cond min-h-11 rounded-sm px-2 py-2 text-[12.5px] font-bold tracking-[0.05em] uppercase disabled:opacity-40 ${
                    mode === value && (die === 20 || value === "normale")
                      ? "bg-[#b42318] text-white"
                      : "bg-[#eeeeee] text-[#555] hover:bg-[#e2e2e2]"
                  }`}
                >
                  {text}
                </button>
              ))}
            </div>
            {die !== 20 && (
              <p className="mt-1 text-[12.5px] text-[#6b6b6b]">Vantaggio e svantaggio valgono solo per il d20.</p>
            )}
          </div>

          <button
            type="button"
            disabled={rolling}
            onClick={() => doRoll()}
            className="ddb-cond mt-4 flex min-h-14 w-full items-center justify-center gap-2 bg-[#b42318] px-6 py-3 text-[17px] font-bold tracking-[0.1em] text-white uppercase shadow-[0_2px_8px_rgba(143,29,20,.45)] hover:bg-[#8f1d14] disabled:opacity-60"
          >
            <Dices size={22} aria-hidden />
            {rolling
              ? "I dadi rotolano…"
              : `Tira ${advantageActive ? `d20 ${mode}` : `${quantity}d${die}`}${modifier !== 0 ? ` ${signed(modifier)}` : ""}`}
          </button>

          {/* Pool misto: forme diverse lanciate insieme, es. 2d10 + 1d4 */}
          <div className="mt-4 border-t border-[#e7e7e7] pt-3">
            <p className="ddb-label !text-[11px]">Pool misto — forme diverse insieme</p>
            <div className="mt-2 grid grid-cols-2 gap-1.5 min-[480px]:grid-cols-4">
              {DICE.map((d) => (
                <div
                  key={d}
                  className={`flex items-center justify-between gap-1 rounded border px-1.5 py-1 ${
                    pool[d] > 0 ? "border-[#b42318] bg-[#faf0ef]" : "border-[#dedede] bg-white"
                  }`}
                >
                  <span className="flex items-center gap-1">
                    <DieShape die={d} active={pool[d] > 0} size={30} />
                    <span className="ddb-cond text-[12px] font-bold">d{d}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label={`Un d${d} in meno nel pool`}
                      disabled={pool[d] <= 0}
                      onClick={() => setPool((p) => ({ ...p, [d]: Math.max(0, p[d] - 1) }))}
                      className="flex h-9 w-8 items-center justify-center border border-[#ccc] bg-white hover:border-[#b42318] hover:text-[#b42318] disabled:opacity-40"
                    >
                      <Minus size={15} aria-hidden />
                    </button>
                    <span
                      aria-label={`d${d} nel pool: ${pool[d]}`}
                      className="min-w-6 text-center text-[16px] font-bold"
                    >
                      {pool[d]}
                    </span>
                    <button
                      type="button"
                      aria-label={`Un d${d} in più nel pool`}
                      disabled={poolTotal >= POOL_MAX}
                      onClick={() => setPool((p) => ({ ...p, [d]: p[d] + 1 }))}
                      className="flex h-9 w-8 items-center justify-center border border-[#ccc] bg-white hover:border-[#b42318] hover:text-[#b42318] disabled:opacity-40"
                    >
                      <Plus size={15} aria-hidden />
                    </button>
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-center rounded border border-dashed border-[#dedede] px-1.5 py-1 text-center">
                <span className="text-[12px] leading-tight text-[#6b6b6b]">
                  {poolTotal}/{POOL_MAX} dadi
                </span>
              </div>
            </div>
            <p aria-live="polite" className="mt-2 text-center text-[15px]">
              {poolTotal === 0 ? (
                <span className="text-[#6b6b6b]">Aggiungi i dadi con i + : es. 2d10 + 1d4.</span>
              ) : (
                <>
                  <strong>{poolFormula}</strong>
                  {modifier !== 0 && <span className="text-[#555]"> {signed(modifier)}</span>}
                  <span className="text-[#6b6b6b]"> — modificatore qui sopra incluso</span>
                </>
              )}
            </p>
            {poolTotal >= POOL_MAX && (
              <p className="mt-1 text-center text-[12.5px] text-[#8f1d14]">
                Massimo {POOL_MAX} dadi nel pool, così restano grandi e leggibili.
              </p>
            )}
            <div className="mt-2 flex gap-1.5">
              <button
                type="button"
                disabled={rolling || poolTotal === 0}
                onClick={doPoolRoll}
                className="ddb-cond flex min-h-12 flex-1 items-center justify-center gap-2 bg-[#2b2b2b] px-4 py-2.5 text-[15px] font-bold tracking-[0.08em] text-white uppercase hover:bg-[#1a1a1a] disabled:opacity-50"
              >
                <Dices size={20} aria-hidden />
                {rolling ? "I dadi rotolano…" : poolTotal ? `Lancia pool ${poolFormula}` : "Lancia pool"}
              </button>
              <button
                type="button"
                disabled={poolTotal === 0}
                onClick={() => setPool({ 4: 0, 6: 0, 8: 0, 10: 0, 12: 0, 20: 0, 100: 0 })}
                className="ddb-cond inline-flex min-h-12 shrink-0 items-center gap-1.5 border border-[#ccc] px-3 py-2.5 text-[12px] font-bold tracking-wide uppercase hover:border-[#b42318] hover:text-[#b42318] disabled:opacity-40"
              >
                <Trash2 size={14} aria-hidden /> Svuota
              </button>
            </div>
          </div>

          <div
            aria-live="polite"
            className={`mt-3 rounded border px-3 py-3 text-center ${
              nat20
                ? "border-[#7ba05b] bg-[#eef5e6]"
                : nat1
                  ? "border-[#b42318] bg-[#faf0ef]"
                  : "border-[#dedede] bg-[#fafafa]"
            }`}
          >
            {rolling ? (
              <>
                <p className="ddb-label !text-[11px]">Tiro in corso…</p>
                <p className="py-2 text-[15px] text-[#6b6b6b]">
                  I dadi stanno rotolando sulla pagina: il risultato arriva appena si fermano.
                </p>
              </>
            ) : result ? (
              <>
                <p className="text-[13.5px] text-[#555]">
                  <span className="font-semibold text-[#242424]">{result.label}</span> · {result.formula} · {result.time}
                </p>
                <p className={`text-[52px] leading-none font-bold ${nat20 ? "text-[#4c7a34]" : nat1 ? "text-[#b42318]" : ""}`}>
                  {result.total}
                </p>
                {nat20 && <p className="ddb-cond text-[14px] font-bold tracking-[0.08em] text-[#4c7a34] uppercase">20 naturale — critico!</p>}
                {nat1 && <p className="ddb-cond text-[14px] font-bold tracking-[0.08em] text-[#b42318] uppercase">1 naturale!</p>}
                <p className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
                  {resultChips.map(({ value, sides }, i) => {
                    const discarded =
                      result.mode !== "normale" && value !== result.kept[0];
                    const isNat = result.die === 20 && !discarded && (value === 20 || value === 1);
                    return (
                      <span
                        key={i}
                        title={discarded ? "Dado scartato" : undefined}
                        className={`flex h-11 min-w-11 flex-col items-center justify-center rounded border px-1.5 text-[19px] leading-none font-bold ${
                          discarded
                            ? "border-[#dedede] bg-white text-[#b5b5b5] line-through"
                            : isNat && value === 20
                              ? "border-[#7ba05b] bg-[#4c7a34] text-white"
                              : isNat
                                ? "border-[#8f1d14] bg-[#b42318] text-white"
                                : "border-[#c9a24d] bg-[#2b2b2b] text-white"
                        }`}
                      >
                        {value}
                        {result.pool && (
                          <span className="text-[9px] font-bold tracking-wide text-[#c9a24d] uppercase">
                            d{sides}
                          </span>
                        )}
                      </span>
                    );
                  })}
                  {result.modifier !== 0 && (
                    <span className="text-[17px] font-semibold text-[#555]">{signed(result.modifier)}</span>
                  )}
                </p>
                <p className="mt-1.5 text-[13px] text-[#6b6b6b]">
                  {result.pool
                    ? `${result.pool
                        .map((g) => `${g.values.length}d${g.sides} (${g.values.join(", ")})`)
                        .join(" + ")}${result.modifier !== 0 ? ` ${signed(result.modifier)}` : ""} = ${result.total}.`
                    : result.mode !== "normale"
                      ? `Tenuto il ${result.kept[0]} (${result.mode}), scartato l'altro dado.`
                      : result.rolls.length > 1
                      ? `Dadi usciti: ${result.rolls.join(", ")}${result.modifier !== 0 ? `, modificatore ${signed(result.modifier)}` : ""}.`
                      : `Dado uscito: ${result.rolls[0]}${result.modifier !== 0 ? `, modificatore ${signed(result.modifier)}` : ""}.`}
                </p>
              </>
            ) : (
              <>
                <p className="ddb-label !text-[11px]">Risultato</p>
                <p className="py-2 text-[15px] text-[#6b6b6b]">
                  Nessun tiro ancora: premi <strong>Tira</strong> o usa un tiro rapido.
                </p>
              </>
            )}
          </div>
        </section>

        {/* Colonna tiri rapidi + cronologia */}
        <div className="space-y-3">
          <section aria-label="Tiri rapidi di Irath" className="rounded border border-[#dedede] bg-white px-3 py-3 sm:px-4">
            <h2 className="ddb-cond text-[14px] font-bold tracking-[0.06em] uppercase">
              Tiri rapidi di {character.name}
            </h2>
            <p className="mt-0.5 text-[13px] text-[#6b6b6b]">
              1d20 con i bonus attuali della scheda{auraBonus > 0 ? `, Aura di protezione ${signed(auraBonus)} inclusa nei tiri salvezza` : ""}.
              {mode !== "normale" ? ` Vantaggio/svantaggio attivo: ${mode}.` : ""}
            </p>
            <div className="mt-2.5 grid grid-cols-1 gap-1.5 min-[480px]:grid-cols-2">
              {quick.map((q) => (
                <button
                  key={q.label}
                  type="button"
                  aria-label={`Tira ${q.label}: 1d20 ${signed(q.bonus)}${q.hint ? ` (${q.hint})` : ""}`}
                  title={q.hint || undefined}
                  disabled={rolling}
                  onClick={() => quickRoll(q.label, q.bonus, q.mode ?? mode)}
                  className="flex min-h-11 items-center justify-between gap-2 rounded border border-[#dedede] bg-white px-2.5 py-1.5 text-left hover:border-[#b42318] disabled:opacity-50"
                >
                  <span className="min-w-0 text-[13.5px] leading-tight font-medium">{q.label}</span>
                  <span className="shrink-0 rounded border border-[#d9d9d9] bg-[#fafafa] px-2 py-0.5 text-[15px] font-bold text-[#8f1d14]">
                    {signed(q.bonus)}
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section aria-label="Cronologia dei tiri" className="rounded border border-[#dedede] bg-white px-3 py-3 sm:px-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="ddb-cond text-[14px] font-bold tracking-[0.06em] uppercase">
                Cronologia della sessione
              </h2>
              <button
                type="button"
                disabled={history.length === 0}
                onClick={() => setHistory([])}
                className="ddb-cond inline-flex min-h-9 shrink-0 items-center gap-1.5 border border-[#ccc] px-2.5 py-1 text-[11px] font-bold tracking-wide uppercase hover:border-[#b42318] hover:text-[#b42318] disabled:opacity-40"
              >
                <Trash2 size={13} aria-hidden /> Svuota
              </button>
            </div>
            {history.length === 0 ? (
              <p className="mt-2 text-[14px] text-[#6b6b6b]">
                I tiri di questa sessione appariranno qui, dal più recente.
              </p>
            ) : (
              <ol className="mt-2 divide-y divide-[#f0f0f0]">
                {history.map((entry, i) => {
                  const entryNat20 = entry.die === 20 && entry.kept.includes(20);
                  const entryNat1 =
                    entry.die === 20 && entry.kept.length === 1 && entry.kept[0] === 1;
                  return (
                    <li key={`${entry.time}-${i}`} className="flex items-center gap-2.5 py-1.5">
                      <span
                        className={`flex h-10 min-w-10 shrink-0 items-center justify-center rounded border px-1 text-[17px] font-bold ${
                          entryNat20
                            ? "border-[#7ba05b] bg-[#eef5e6] text-[#4c7a34]"
                            : entryNat1
                              ? "border-[#d9a49e] bg-[#faf0ef] text-[#b42318]"
                              : "border-[#dedede] bg-[#fafafa]"
                        }`}
                      >
                        {entry.total}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[14px] font-medium">
                          {entry.label}
                          {entryNat20 && <span className="ml-1.5 font-bold text-[#4c7a34]">20 naturale!</span>}
                          {entryNat1 && <span className="ml-1.5 font-bold text-[#b42318]">1 naturale!</span>}
                        </span>
                        <span className="block text-[12.5px] text-[#6b6b6b]">
                          {entry.formula} ·{" "}
                          {entry.pool
                            ? entry.pool
                                .map((g) => `${g.values.length}d${g.sides} (${g.values.join(", ")})`)
                                .join(" + ")
                            : `dadi ${entry.rolls.join(", ")}`}
                          {entry.mode !== "normale" ? ` · tenuto ${entry.kept[0]}` : ""}
                        </span>
                      </span>
                      <span className="shrink-0 text-[12.5px] text-[#9a9a9a]">{entry.time}</span>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
