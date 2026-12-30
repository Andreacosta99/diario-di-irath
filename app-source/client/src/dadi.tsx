import { useRef, useState } from "react";
import { Dices, Minus, Plus, Trash2, X } from "lucide-react";
import type { Character } from "./editable";
import {
  SKILLS,
  abilityMod,
  saveBonusFor,
  signed,
  skillBonusFor,
  skillRollModeFor,
  weaponAttackFor,
  weaponDamageFor,
} from "./paladin";
import { parseDamageFormula, rollDice3D } from "./dadi3d";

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

/* Ripiego senza WebGL: casualità da crypto, nessun seme fisso. */
function rollDie(die: Die): number {
  try {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return 1 + ((buf[0] ?? 0) % die);
  } catch {
    return 1 + Math.floor(Math.random() * die);
  }
}

/** Forma del dado disegnata in SVG: triangolo d4, quadrato d6, rombo d8… */
function DieShape({ die, active, size = 64, showLabel = true }: { die: Die; active: boolean; size?: number; showLabel?: boolean }) {
  const fill = active ? "#faf0ef" : "#ffffff";
  const stroke = active ? "#b42318" : "#9a9a9a";
  const inner = active ? "rgba(180,35,24,.45)" : "rgba(120,120,120,.55)";
  const shapes: Record<Die, React.ReactNode> = {
    4: (
      <>
        <polygon points="50,6 94,88 6,88" fill={fill} stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
        <path d="M50 6 L50 62 M50 62 L6 88 M50 62 L94 88" fill="none" stroke={inner} strokeWidth="2" />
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
        <polygon points="50,2 84,50 50,98 16,50" fill={fill} stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
        <path d="M16 50 H84 M50 2 L38 50 L50 98 M50 2 L62 50 L50 98" fill="none" stroke={inner} strokeWidth="2" />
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
        <polygon points="50,3 91,26 91,74 50,97 9,74 9,26" fill={fill} stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
        <polygon points="50,24 74,66 26,66" fill="none" stroke={inner} strokeWidth="2" strokeLinejoin="round" />
        <path d="M50 3 V24 M9 74 L26 66 M91 74 L74 66" stroke={inner} strokeWidth="2" />
      </>
    ),
  };
  return (
    <svg aria-hidden viewBox="0 0 100 100" width={size} height={size} className="shrink-0">
      {shapes[die]}
      {showLabel && (
      <text
        x="50"
        y={die === 4 ? 72 : 58}
        textAnchor="middle"
        fontFamily="Roboto Condensed, Roboto, sans-serif"
        fontWeight="700"
        fontSize={die === 100 ? 24 : 27}
        fill={active ? "#b42318" : "#555555"}
      >
        d{die}
      </text>
      )}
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
  /* Un'unica area di lancio: il pool di forme (di partenza 1d20).
     Niente sezioni doppie: contatori, modificatore, modo, un pulsante. */
  const [pool, setPoolState] = useState<Record<Die, number>>({
    4: 0, 6: 0, 8: 0, 10: 0, 12: 0, 20: 1, 100: 0,
  });
  const [modifier, setModifier] = useState(0);
  const [mode, setMode] = useState<Mode>("normale");
  const [label, setLabel] = useState("Tiro libero");
  const [result, setResult] = useState<RollResult | null>(null);
  const [showQuick, setShowQuick] = useState(false);
  const [history, setHistory] = useState<RollResult[]>([]);
  const [rolling, setRolling] = useState(false);
  const [alertClosedFor, setAlertClosedFor] = useState("");
  const rollSeq = useRef(0);

  const poolSpecs = DICE.filter((d) => pool[d] > 0).map((d) => ({ sides: d, count: pool[d] }));
  const poolTotal = poolSpecs.reduce((a, s) => a + s.count, 0);
  const poolFormula = poolSpecs.map((s) => `${s.count}d${s.sides}`).join(" + ");
  const singleD20 = poolTotal === 1 && pool[20] === 1;
  const advantageActive = singleD20 && mode !== "normale";

  const setPool = (next: Record<Die, number>) => {
    setPoolState(next);
    setLabel("Tiro libero");
    const total = DICE.reduce((a, d) => a + next[d], 0);
    if (!(total === 1 && next[20] === 1)) setMode("normale");
  };

  /* Dadi 3D con fisica reale sopra la pagina: valori = facce che restano
     sopra. Vantaggio/svantaggio solo con 1d20 nel pool (si tirano 2d20).
     Senza WebGL tiro immediato casuale con stessa scomposizione. */
  const launch = (opts?: {
    specs?: { sides: Die; count: number }[];
    modifier?: number;
    label?: string;
    mode?: Mode;
  }) => {
    const specs = opts?.specs ?? poolSpecs;
    const useMod = opts?.modifier ?? modifier;
    const useLabel = opts?.label ?? label;
    const useMode: Mode =
      specs.length === 1 && specs[0]?.sides === 20 && specs[0]?.count === 1
        ? (opts?.mode ?? mode)
        : "normale";
    const totalDice = specs.reduce((a, s) => a + s.count, 0);
    if (totalDice === 0 || totalDice > POOL_MAX) return;
    const throwSpecs: { sides: Die; count: number }[] =
      useMode !== "normale" ? [{ sides: 20, count: 2 }] : specs;
    const formula =
      useMode !== "normale"
        ? `d20 ${useMode}${useMod !== 0 ? ` ${signed(useMod)}` : ""}`
        : `${specs.map((s) => `${s.count}d${s.sides}`).join(" + ")}${useMod !== 0 ? ` ${signed(useMod)}` : ""}`;
    const seq = ++rollSeq.current;
    setRolling(true);
    void (async () => {
      const values =
        (await rollDice3D(throwSpecs)) ??
        throwSpecs.flatMap((s) => Array.from({ length: s.count }, () => rollDie(s.sides)));
      if (seq !== rollSeq.current) return; // superato: niente risultato/cronologia vecchi
      setRolling(false);
      let at = 0;
      const breakdown = throwSpecs.map((s) => {
        const vals = values.slice(at, at + s.count);
        at += s.count;
        return { sides: s.sides, values: vals };
      });
      const kept =
        useMode === "vantaggio"
          ? [Math.max(...values)]
          : useMode === "svantaggio"
            ? [Math.min(...values)]
            : values;
      const entry: RollResult = {
        label: useLabel,
        formula,
        rolls: values,
        kept,
        modifier: useMod,
        total: kept.reduce((a, b) => a + b, 0) + useMod,
        die: specs.length === 1 ? (specs[0]?.sides ?? 0) : 0,
        mode: useMode,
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

  const quickRoll = (quickLabel: string, bonus: number, rollMode: Mode = mode) => {
    setPoolState({ 4: 0, 6: 0, 8: 0, 10: 0, 12: 0, 20: 1, 100: 0 });
    setModifier(bonus);
    setMode(rollMode);
    setLabel(quickLabel);
    launch({ specs: [{ sides: 20, count: 1 }], modifier: bonus, label: quickLabel, mode: rollMode });
  };

  const auraBonus = character.level >= 6 ? Math.max(1, abilityMod(character.abilities.cha)) : 0;
  /* Tiri rapidi con gli stessi bonus della scheda: armi con competenza
     inclusa e scomposizione, abilità con competenza e badge V/S, tiri
     salvezza con competenza e anello solo sui TS (saveBonusFor). */
  type QuickItem = { label: string; bonus: number; mode?: Mode; hint?: string;
    damage?: { specs: { sides: Die; count: number }[]; modifier: number; display: string } };
  const quickGroups: { title: string; items: QuickItem[] }[] = [
    { title: "Armi", items: character.weapons.flatMap((w) => {
      const attack = weaponAttackFor(character, w);
      const dmg = weaponDamageFor(character, w);
      const parsed = parseDamageFormula(dmg.formulaText);
      const items: QuickItem[] = [];
      if (attack !== null) {
        items.push({ label: `Attacco: ${w.name}`, bonus: attack.bonus, hint: attack.breakdown });
      }
      if (parsed) {
        items.push({
          label: `Danni: ${w.name}`, bonus: parsed.modifier, hint: dmg.breakdown,
          damage: { specs: parsed.specs as { sides: Die; count: number }[],
            modifier: parsed.modifier, display: dmg.display },
        });
      }
      return items;
    }) },
    { title: "Tiri salvezza", items: ABILITIES.map((a) => ({
      label: `Tiro salvezza di ${a.name}`,
      bonus: saveBonusFor(character, a.key),
    })) },
    { title: "Abilità", items: SKILLS.map((skill) => {
      const rollMode = skillRollModeFor(character, skill.name);
      return {
        label: skill.name + (rollMode === "vantaggio" ? " (V)" : rollMode === "svantaggio" ? " (S)" : ""),
        bonus: skillBonusFor(character, skill),
        mode: (rollMode ?? mode) as Mode,
      };
    }) },
    { title: "Incantesimi e iniziativa", items: [
      { label: "Iniziativa", bonus: character.initiative },
      { label: "Attacco con incantesimo", bonus: character.spellAttackBonus },
    ] },
  ];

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
    <div className="box-border w-full max-w-full min-w-0 overflow-x-clip">
      {!embedded && (
        <div className="text-center">
          <h1 className="ddb-cond flex items-center justify-center gap-2 text-[21px] font-bold tracking-[0.06em] uppercase">
            <Dices size={22} aria-hidden className="text-[#b42318]" /> Dadi
          </h1>
        </div>
      )}

      <div className={`${embedded ? "" : "mt-3 "}grid items-start gap-3 min-[1024px]:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]`}>
        {/* Unica area di lancio */}
        <section aria-label="Lancia i dadi" className="box-border w-full max-w-full min-w-0 rounded border border-[#dedede] bg-white px-3 py-3 sm:px-4">
          <p className="ddb-label !text-[11px]">Dadi da lanciare — forme diverse insieme</p>
          <div className="mt-2 grid w-full max-w-full min-w-0 grid-cols-[repeat(4,minmax(0,1fr))] gap-1.5 min-[768px]:grid-cols-[repeat(7,minmax(0,1fr))]">
            {DICE.map((d) => (
              <div
                key={d}
                className={`flex flex-col items-center gap-0.5 rounded border px-0.5 py-1.5 min-[480px]:gap-1 min-[480px]:px-1 min-[480px]:py-2 ${
                  pool[d] > 0 ? "border-[#b42318] bg-[#faf0ef] shadow-[inset_0_0_0_1px_#b42318]" : "border-[#dedede] bg-white"
                }`}
              >
                <span className="flex flex-col items-center gap-0.5">
                  <span className="[&>svg]:h-8 [&>svg]:w-8 min-[480px]:[&>svg]:h-11 min-[480px]:[&>svg]:w-11"><DieShape die={d} active={pool[d] > 0} size={44} /></span>
                  <span className={`ddb-cond text-[13px] font-bold ${pool[d] > 0 ? "text-[#b42318]" : ""}`}>d{d}</span>
                </span>
                <span className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label={`Un d${d} in meno`}
                    disabled={pool[d] <= 0}
                    onClick={() => setPool({ ...pool, [d]: Math.max(0, pool[d] - 1) })}
                    className="flex h-11 w-8 items-center justify-center border border-[#999] bg-white text-[20px] leading-none font-bold text-[#242424] hover:border-[#b42318] hover:text-[#b42318] disabled:opacity-40 min-[480px]:w-9"
                  >
                    <span aria-hidden>−</span>
                  </button>
                  <span aria-label={`d${d} da lanciare: ${pool[d]}`} className="min-w-4 text-center text-[15px] font-bold min-[480px]:min-w-5 min-[480px]:text-[17px]">
                    {pool[d]}
                  </span>
                  <button
                    type="button"
                    aria-label={`Un d${d} in più`}
                    disabled={poolTotal >= POOL_MAX}
                    onClick={() => setPool({ ...pool, [d]: pool[d] + 1 })}
                    className="flex h-11 w-8 items-center justify-center border border-[#999] bg-white text-[20px] leading-none font-bold text-[#242424] hover:border-[#b42318] hover:text-[#b42318] disabled:opacity-40 min-[480px]:w-9"
                  >
                    <span aria-hidden>+</span>
                  </button>
                </span>
              </div>
            ))}
            <div className="flex items-center justify-center rounded border border-dashed border-[#dedede] px-1.5 py-1.5 text-center min-[768px]:col-span-7 min-[768px]:py-1">
              <span className="text-[12px] leading-tight text-[#6b6b6b]">{poolTotal}/{POOL_MAX} dadi</span>
            </div>
          </div>

          <p aria-live="polite" className="mt-2 text-center text-[19px]">
            {poolTotal === 0 ? (
              <span className="text-[#6b6b6b]">Aggiungi i dadi con i + : es. 2d10 + 1d4.</span>
            ) : (
              <>
                <strong>{advantageActive ? `d20 ${mode}` : poolFormula}</strong>
                {modifier !== 0 && <span className="text-[#555]"> {signed(modifier)}</span>}
              </>
            )}
          </p>
          {poolTotal >= POOL_MAX && (
            <p className="mt-1 text-center text-[12.5px] text-[#8f1d14]">
              Massimo {POOL_MAX} dadi, così restano grandi e leggibili.
            </p>
          )}

          <div className="mt-2.5 grid gap-3 min-[560px]:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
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

            <div>
              <p className="ddb-label !text-[11px]">Vantaggio / svantaggio (1d20)</p>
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
                    disabled={!singleD20 && value !== "normale"}
                    onClick={() => setMode(value)}
                    className={`ddb-cond min-h-11 rounded-sm px-2 py-2 text-[12.5px] font-bold tracking-[0.05em] uppercase disabled:opacity-40 ${
                      mode === value && (singleD20 || value === "normale")
                        ? "bg-[#b42318] text-white"
                        : "bg-[#eeeeee] text-[#555] hover:bg-[#e2e2e2]"
                    }`}
                  >
                    {text}
                  </button>
                ))}
              </div>
              {!singleD20 && (
                <p className="mt-1 text-[12.5px] text-[#6b6b6b]">
                  Vantaggio e svantaggio valgono solo con un solo d20.
                </p>
              )}
              {advantageActive && (
                <p className="mt-1 text-[12.5px] text-[#6b6b6b]">
                  Si tirano 2d20 e si tiene il {mode === "vantaggio" ? "più alto" : "più basso"}.
                </p>
              )}
            </div>
          </div>

          <div className="mt-4 flex gap-1.5">
            <button
              type="button"
              disabled={rolling || poolTotal === 0}
              onClick={() => launch()}
              className="ddb-cond flex min-h-14 flex-1 items-center justify-center gap-2 bg-[#b42318] px-4 py-3 text-[16px] font-bold tracking-[0.08em] text-white uppercase shadow-[0_2px_8px_rgba(143,29,20,.45)] hover:bg-[#8f1d14] disabled:opacity-60"
            >
              <Dices size={22} aria-hidden />
              {rolling
                ? "I dadi rotolano…"
                : poolTotal === 0
                  ? "Lancia"
                  : `Lancia ${advantageActive ? `d20 ${mode}` : poolFormula}${modifier !== 0 ? ` ${signed(modifier)}` : ""}`}
            </button>
            <button
              type="button"
              disabled={poolTotal === 0}
              onClick={() => setPool({ 4: 0, 6: 0, 8: 0, 10: 0, 12: 0, 20: 0, 100: 0 })}
              className="ddb-cond inline-flex min-h-14 shrink-0 items-center gap-1.5 border border-[#ccc] px-3 py-3 text-[12px] font-bold tracking-wide uppercase hover:border-[#b42318] hover:text-[#b42318] disabled:opacity-40"
            >
              <Trash2 size={14} aria-hidden /> Svuota
            </button>
          </div>

          {/* Unico risultato */}
          <div
            aria-live="polite"
            className={`relative z-30 mt-2.5 rounded border px-3 py-2.5 text-center shadow-[0_2px_10px_rgba(0,0,0,0.18)] ${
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
                  <span className="font-semibold text-[#242424]">{result.label}</span> · {result.time}
                </p>
                <p className={`text-[52px] leading-none font-bold ${nat20 ? "text-[#4c7a34]" : nat1 ? "text-[#b42318]" : ""}`}>
                  {result.total}
                </p>
                {nat20 && <p className="ddb-cond text-[14px] font-bold tracking-[0.08em] text-[#4c7a34] uppercase">20 naturale — critico!</p>}
                {nat1 && <p className="ddb-cond text-[14px] font-bold tracking-[0.08em] text-[#b42318] uppercase">1 naturale!</p>}
                <p className="mt-2 flex flex-wrap items-end justify-center gap-x-2 gap-y-2">
                  {resultChips.map(({ value, sides }, i) => {
                    const discarded = result.mode !== "normale" && value !== result.kept[0];
                    const isNat = result.die === 20 && !discarded && (value === 20 || value === 1);
                    return (
                      <span
                        key={i}
                        title={discarded ? "Dado scartato" : undefined}
                        className={`flex w-16 flex-col items-center ${discarded ? "opacity-40" : ""}`}
                      >
                        <span className="relative flex h-14 w-14 items-center justify-center">
                          {sides !== 0 && <DieShape die={sides} active={!discarded} size={56} showLabel={false} />}
                          <span
                            style={{ transform: `translateY(${sides === 4 ? 7 : sides === 12 ? 3 : sides === 10 ? -2 : 0}px)` }}
                            className={`absolute text-[22px] leading-none font-bold ${
                              discarded
                                ? "text-[#9a9a9a] line-through"
                                : isNat && value === 20
                                  ? "text-[#4c7a34]"
                                  : isNat
                                    ? "text-[#b42318]"
                                    : "text-[#242424]"
                            }`}
                          >
                            {value}
                          </span>
                        </span>
                        <span className="w-full text-center text-[13px] font-bold tracking-wide text-[#8f1d14] uppercase">d{sides}</span>
                      </span>
                    );
                  })}
                  {result.modifier !== 0 && (
                    <span className="text-[17px] font-semibold text-[#555]">{signed(result.modifier)}</span>
                  )}
                </p>
                <p className="mt-1.5 text-[13px] text-[#6b6b6b]">
                  {result.mode !== "normale"
                    ? `Tenuto il ${result.kept[0]} (${result.mode}), scartato l'altro dado.`
                    : result.pool
                      ? `${result.pool
                          .map((g) => `${g.values.length}d${g.sides} (${g.values.join(", ")})`)
                          .join(" + ")}${result.modifier !== 0 ? ` ${signed(result.modifier)}` : ""} = ${result.total}.`
                      : `Dadi usciti: ${result.rolls.join(", ")}.`}
                </p>
              </>
            ) : (
              <>
                <p className="ddb-label !text-[11px]">Risultato</p>
                <p className="py-2 text-[15px] text-[#6b6b6b]">
                  Nessun tiro ancora: premi <strong>Lancia</strong> o usa un tiro rapido.
                </p>
              </>
            )}
          </div>
        </section>

        {/* Tiri rapidi + cronologia, una volta sola */}
        <div className="space-y-3">
          <section aria-label="Tiri rapidi" className="rounded border border-[#dedede] bg-white">
            <button
              type="button"
              aria-expanded={showQuick}
              aria-label={showQuick ? "Chiudi la sezione Tiri rapidi" : "Apri la sezione Tiri rapidi"}
              onClick={() => setShowQuick((v) => !v)}
              className="flex min-h-12 w-full items-center gap-2 px-3 py-2.5 text-left sm:px-4"
            >
              <span className="ddb-cond min-w-0 flex-1 text-[15px] font-bold tracking-[0.06em] uppercase">
                TIRI RAPIDI
                <span className="block text-[12.5px] font-semibold tracking-normal text-[#6b6b6b] normal-case">
                  Armi, tiri salvezza, abilità, incantesimi e iniziativa. Tocca per {showQuick ? "chiudere" : "aprire"}.
                </span>
              </span>
              <span aria-hidden className={`shrink-0 text-[#b42318] transition-transform ${showQuick ? "rotate-180" : ""}`}>▾</span>
            </button>
            {showQuick && (
            <div className="border-t border-[#e7e7e7] px-3 py-3 sm:px-4">
            <p className="text-[13px] text-[#6b6b6b]">
              1d20 con i bonus attuali della scheda{auraBonus > 0 ? `, Aura di protezione ${signed(auraBonus)} inclusa nei tiri salvezza` : ""}.
              {mode !== "normale" && singleD20 ? ` Vantaggio/svantaggio attivo: ${mode}.` : ""}
            </p>
            {quickGroups.map((group) => (
              <div key={group.title} className="mt-3">
                <h3 className="ddb-cond text-[12px] font-bold tracking-[0.07em] text-[#8f1d14] uppercase">{group.title}</h3>
                <div className="mt-1.5 grid grid-cols-1 gap-1.5 min-[480px]:grid-cols-2">
              {group.items.map((q) => (
                <button
                  key={q.label}
                  type="button"
                  aria-label={`Tira ${q.label}: ${q.damage ? q.damage.display : `1d20 ${signed(q.bonus)}`}${q.hint ? ` (${q.hint})` : ""}`}
                  title={q.hint || undefined}
                  disabled={rolling}
                  onClick={() => q.damage
                    ? launch({ specs: q.damage.specs, modifier: q.damage.modifier, label: q.label, mode: "normale" })
                    : quickRoll(q.label, q.bonus, q.mode ?? mode)}
                  className="flex min-h-10 items-center justify-between gap-2 rounded border border-[#dedede] bg-white px-2.5 py-1 text-left hover:border-[#b42318] disabled:opacity-50"
                >
                  <span className="min-w-0 flex-1 text-[13.5px] leading-tight font-medium">{q.label}</span>
                  <span className="max-w-[52%] shrink-0 rounded border border-[#d9d9d9] bg-[#fafafa] px-2 py-0.5 text-right text-[14px] leading-tight font-bold break-words text-[#8f1d14]">
                    {q.damage ? q.damage.display : signed(q.bonus)}
                  </span>
                </button>
              ))}
                </div>
              </div>
            ))}
            </div>
            )}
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
                    <li key={`${entry.time}-${i}`} className="flex items-center gap-2.5 py-1">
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
      {result && !rolling && alertClosedFor !== result.time + result.label + result.total && (
        <div role="status" className="sticky bottom-4 z-30 mx-auto mt-3 flex w-max max-w-[calc(100%-1rem)] items-center gap-3 rounded border border-[#b42318] bg-[#262626] px-4 py-2.5 text-white shadow-[0_6px_24px_rgba(0,0,0,.55)]">
          <Dices size={20} aria-hidden className="shrink-0 text-[#e0655a]" />
          <p className="min-w-0 text-[14px] break-words">
            <span className="font-semibold">{result.label}</span>{" "}
            <span className="text-[#bdbdbd]">
              {result.pool
                ? result.pool.map((g) => `${g.values.length}d${g.sides} (${g.values.join(", ")})`).join(" + ")
                : `d${result.die} (${result.rolls.join(", ")})`}
              {result.mode !== "normale" ? ` con ${result.mode}, tieni ${result.kept[0]}` : ""}
              {result.modifier !== 0 ? ` ${signed(result.modifier)}` : ""} =
            </span>{" "}
            <span className="text-[20px] font-bold">{result.total}</span>
            {nat20 && <span className="ml-1 font-semibold text-[#8fd18b]">Critico!</span>}
            {nat1 && <span className="ml-1 font-semibold text-[#e0655a]">1 naturale</span>}
          </p>
          <button type="button" aria-label="Chiudi risultato del tiro" onClick={() => setAlertClosedFor(result.time + result.label + result.total)} className="flex h-8 w-8 shrink-0 items-center justify-center text-white">
            <X size={16} aria-hidden />
          </button>
        </div>
      )}
    </div>
  );
}
