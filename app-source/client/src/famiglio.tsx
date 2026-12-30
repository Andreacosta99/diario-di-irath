import { useState } from "react";
import { Dices, Heart, Moon, Sparkles } from "lucide-react";
import { Diamond, InlineNumber, InlineText, SectionHelp, type Character } from "./editable";
import { abilityMod, signed } from "./paladin";
import type { SchedaState } from "./scheda";

type Familiar = Character["familiar"];
type Patch = Partial<Omit<SchedaState, "sketchJson">>;

const ABILITIES = [
  { key: "str", name: "Forza", short: "FOR" },
  { key: "dex", name: "Destrezza", short: "DES" },
  { key: "con", name: "Costituzione", short: "COS" },
  { key: "int", name: "Intelligenza", short: "INT" },
  { key: "wis", name: "Saggezza", short: "SAG" },
  { key: "cha", name: "Carisma", short: "CAR" },
] as const;

// Forme a scelta rapida per la cavalcatura ultraterrena (aspetto animale Grande;
// CA e PF restano quelli da slot: 10 + slot e 5 + 10 × slot, SRD 5.2.1).
const FORM_PRESETS: { form: string; speed: string; note: string }[] = [
  { form: "Cavallo da guerra", speed: "18 m", note: "La forma classica del destriero." },
  { form: "Cavallo da tiro", speed: "12 m", note: "Robusto, per carichi e viaggi lunghi." },
  { form: "Alce", speed: "18 m", note: "Corna imponenti, passo sicuro nei boschi." },
  { form: "Cammello", speed: "15 m", note: "Ideale per il Deserto di Solis e Zahar." },
  { form: "Lupo feroce", speed: "15 m", note: "Feroce e leale, fiuto acuto." },
  { form: "Orso bruno", speed: "12 m", note: "Massiccio e protettivo." },
];

const BONUS_BY_TYPE: Record<string, { name: string; text: string }> = {
  celestiale: {
    name: "Tocco guaritore",
    text: "Azione bonus (ricarica dopo un riposo lungo): una creatura entro 1,5 m recupera 2d8 + livello dello slot PF.",
  },
  folletto: {
    name: "Passo fatato",
    text: "Azione bonus (ricarica dopo un riposo lungo): la cavalcatura si teletrasporta con il cavaliere in uno spazio libero entro 18 m.",
  },
  immondo: {
    name: "Sguardo letale",
    text: "Azione bonus (ricarica dopo un riposo lungo): una creatura entro 18 m che la cavalcatura vede tira su Saggezza contro la CD incantesimi di Irath o è Spaventata fino alla fine del suo prossimo turno.",
  },
};

function TextAreaField({
  label,
  value,
  saving,
  onSave,
}: {
  label: string;
  value: string;
  saving: boolean;
  onSave: (value: string) => void;
}) {
  const [text, setText] = useState(value);
  return (
    <div>
      <label className="ddb-label !text-[11px]" htmlFor={`fam-${label}`}>
        {label}
      </label>
      <textarea
        id={`fam-${label}`}
        aria-label={label}
        value={text}
        maxLength={2000}
        rows={3}
        disabled={saving}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => {
          if (text !== value) onSave(text);
        }}
        className="mt-1 w-full border border-[#d9d9d9] bg-white px-2.5 py-2 text-[14.5px] leading-relaxed outline-none focus:border-[#b42318] disabled:opacity-50"
      />
    </div>
  );
}

/** Scheda del famiglio da Fido destriero (Trova cavalcatura, sempre preparato dal liv. 5).
 *  Nome e forma vuoti da compilare; valori base SRD modificabili e salvati. */
export function FamiliarTab({
  state,
  character,
  busy,
  saving,
  onPatch,
  onSaveCharacter,
  onRoll,
  onDamageRoll,
}: {
  state: SchedaState;
  character: Character;
  busy: boolean;
  saving: boolean;
  onPatch: (patch: Patch) => void;
  onSaveCharacter: (patch: Partial<Character>) => void;
  onRoll: (label: string, bonus: number) => void;
  onDamageRoll: (label: string, damageText: string) => void;
}) {
  const fam = character.familiar;
  const [notice, setNotice] = useState("");
  const save = (patch: Partial<Familiar>) =>
    onSaveCharacter({ familiar: { ...fam, ...patch } });
  const uploadImage = async (file: File) => {
    try {
      const bitmap = await createImageBitmap(file);
      const maxSide = 800;
      const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("canvas");
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      save({ image: canvas.toDataURL("image/jpeg", 0.82) });
      setNotice("Immagine del destriero salvata.");
    } catch {
      setNotice("Non sono riuscito a caricare l'immagine. Prova con un'altra foto.");
    }
  };
  const slots = [state.slots1, state.slots2, state.slots3, state.slots4, state.slots5];
  const slotKeys = ["slots1", "slots2", "slots3", "slots4", "slots5"] as const;
  const bonus = BONUS_BY_TYPE[fam.creatureType];
  const displayName = fam.name.trim() || "Cavalcatura ultraterrena";

  const applyBaseValues = (slotLevel: number) => {
    const hpMax = 5 + 10 * slotLevel;
    save({
      slotLevel,
      armorClass: 10 + slotLevel,
      hpMax,
      hpCurrent: hpMax,
      speed: slotLevel >= 4 ? "18 m, volo 18 m" : "18 m",
    });
    setNotice(`Valori base con slot di ${slotLevel}° livello applicati: CA ${10 + slotLevel}, PF ${hpMax}.`);
  };

  const summon = () => {
    // Fido destriero: 1 lancio gratuito per riposo lungo, poi si consuma lo slot.
    if (!character.steedFreeUsed) {
      onSaveCharacter({
        steedFreeUsed: true,
        familiar: { ...fam, summoned: true, hpCurrent: fam.hpCurrent > 0 ? fam.hpCurrent : fam.hpMax },
      });
      setNotice(`${displayName} evocato con il lancio gratuito di Fido destriero (nessuno slot consumato).`);
      return;
    }
    const available = slots[fam.slotLevel - 1] ?? 0;
    if (available <= 0) {
      setNotice(
        `Lancio gratuito già usato e nessuno slot di ${fam.slotLevel}° livello rimasto: scegli un altro slot o fai un riposo lungo.`,
      );
      return;
    }
    onPatch({ [slotKeys[fam.slotLevel - 1] as string]: available - 1 } as Patch);
    save({ summoned: true, hpCurrent: fam.hpCurrent > 0 ? fam.hpCurrent : fam.hpMax });
    setNotice(`${displayName} evocato con uno slot di ${fam.slotLevel}° livello (slot consumato).`);
  };

  const setHp = (hpCurrent: number) => {
    const clamped = Math.min(fam.hpMax, Math.max(0, hpCurrent));
    save({ hpCurrent: clamped, summoned: clamped > 0 ? fam.summoned : false });
    if (clamped === 0) setNotice(`${displayName} scende a 0 PF e scompare (non muore davvero).`);
  };

  return (
    <div className="space-y-3">
      <section aria-label="Stato del famiglio" className="rounded border border-[#e3c7c3] bg-[#fdf9f8] px-3 py-2.5">
        <div className="flex flex-wrap items-start gap-2">
          <div className="min-w-0 flex-1">
            <h3 className="flex flex-wrap items-center gap-2 text-[16px] font-bold">
              <Sparkles size={17} aria-hidden className="text-[#b42318]" />
              Fido destriero — {displayName}
              <SectionHelp title="Famiglio" items={[
                { label: "Fido destriero", text: "evocazione del paladino dal livello 5: 1 lancio gratuito per riposo lungo, poi consuma uno slot." },
                { label: "Valori", text: "CA 10 + livello dello slot; PF 5 + 10 per livello dello slot." },
              ]} />
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-bold tracking-wide uppercase ${
                  fam.summoned ? "bg-[#eef5e6] text-[#4c7a34]" : "bg-[#eeeeee] text-[#555]"
                }`}
              >
                {fam.summoned ? "Evocato" : "Non evocato"}
              </span>
            </h3>
            <p className="mt-1 text-[13.5px] leading-relaxed text-[#444]">
              Dal livello 5 da paladino, <strong>Trova cavalcatura</strong> (2° livello) è{" "}
              <strong>sempre preparato</strong> (privilegio Fido destriero, SRD 5.2.1). Nome e
              forma sono da compilare: a ogni lancio scegli forma animale Grande e tipo
              (celestiale, folletto o immondo).
            </p>
          </div>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1.5 text-[13.5px] font-semibold">
            Slot per evocarla
            <select
              aria-label="Livello dello slot usato per evocare la cavalcatura"
              value={fam.slotLevel}
              disabled={saving}
              onChange={(e) => save({ slotLevel: Number(e.target.value) })}
              className="min-h-9 border border-[#d9d9d9] bg-white px-1.5 text-[14px]"
            >
              {[2, 3, 4, 5].map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}° livello ({slots[lvl - 1] ?? 0} rimasti)
                </option>
              ))}
            </select>
          </label>
          <span className="text-[13px] text-[#6b6b6b]">
            {character.steedFreeUsed
              ? "Lancio gratuito già usato: l'evocazione consuma lo slot scelto."
              : "Lancio gratuito disponibile: la prima evocazione non consuma slot."}
          </span>
          {!fam.summoned ? (
            <button
              type="button"
              disabled={busy || saving}
              onClick={summon}
              className="ddb-cond min-h-9 bg-[#b42318] px-4 py-1.5 text-[12px] font-bold tracking-wide text-white uppercase hover:bg-[#8f1d14] disabled:opacity-50"
            >
              Evoca
            </button>
          ) : (
            <button
              type="button"
              disabled={saving}
              onClick={() => {
                save({ summoned: false });
                setNotice(`${displayName} è scomparso. Per richiamarlo serve un nuovo lancio.`);
              }}
              className="ddb-cond min-h-9 border border-[#b42318] px-4 py-1.5 text-[12px] font-bold tracking-wide text-[#b42318] uppercase hover:bg-[#b42318] hover:text-white disabled:opacity-50"
            >
              Segna scomparsa
            </button>
          )}
          <button
            type="button"
            disabled={saving}
            onClick={() => applyBaseValues(fam.slotLevel)}
            className="ddb-cond min-h-9 border border-[#ccc] px-3 py-1.5 text-[11.5px] font-bold tracking-wide uppercase hover:border-[#b42318] hover:text-[#b42318] disabled:opacity-50"
          >
            Valori base slot {fam.slotLevel}°
          </button>
        </div>
        {notice && (
          <p role="status" className="mt-2 text-[13.5px] font-semibold text-[#8f1d14]">
            {notice}
          </p>
        )}
      </section>

      <section aria-label="Scheda del destriero" className="rounded border border-[#e7e7e7] bg-white px-3 py-2.5">
        <div className="grid gap-2.5 sm:grid-cols-3">
          <div>
            <p className="ddb-label !text-[11px]">Nome</p>
            <InlineText
              key={fam.name}
              label="Nome del destriero"
              value={fam.name}
              maxLength={120}
              onCommit={(name) => save({ name })}
              align="left"
              className="w-full border border-[#d9d9d9] px-2 py-1.5 text-[15px]"
            />
          </div>
          <div>
            <p className="ddb-label !text-[11px]">Forma scelta</p>
            <InlineText
              key={fam.form}
              label="Forma del destriero, per esempio cavallo o lupo feroce"
              value={fam.form}
              maxLength={120}
              onCommit={(form) => save({ form })}
              align="left"
              className="w-full border border-[#d9d9d9] px-2 py-1.5 text-[15px]"
            />
          </div>
          <div>
            <label className="ddb-label block !text-[11px]" htmlFor="fam-type">
              Tipo di creatura
            </label>
            <select
              id="fam-type"
              aria-label="Tipo di creatura del destriero"
              value={fam.creatureType}
              disabled={saving}
              onChange={(e) => save({ creatureType: e.target.value as Familiar["creatureType"] })}
              className="mt-0.5 min-h-10 w-full border border-[#d9d9d9] bg-white px-1.5 text-[15px]"
            >
              <option value="">Da scegliere</option>
              <option value="celestiale">Celestiale</option>
              <option value="folletto">Folletto</option>
              <option value="immondo">Immondo</option>
            </select>
          </div>
        </div>

        <div className="mt-3">
          <p className="ddb-label !text-[11px]">Forma a scelta rapida</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {FORM_PRESETS.map((preset) => (
              <button
                key={preset.form}
                type="button"
                disabled={saving}
                aria-pressed={fam.form === preset.form}
                title={preset.note}
                onClick={() => {
                  save({ form: preset.form, speed: preset.speed });
                  setNotice(
                    `Forma «${preset.form}» scelta (velocità ${preset.speed}). CA e PF restano quelli da slot: CA ${10 + fam.slotLevel}, PF ${5 + 10 * fam.slotLevel}.`,
                  );
                }}
                className={`min-h-9 rounded-full border px-3 py-1 text-[13.5px] font-semibold disabled:opacity-50 ${
                  fam.form === preset.form
                    ? "border-[#b42318] bg-[#b42318] text-white"
                    : "border-[#d9d9d9] bg-white hover:border-[#b42318] hover:text-[#b42318]"
                }`}
              >
                {preset.form}
              </button>
            ))}
          </div>
          <p className="mt-1 text-[12.5px] text-[#6b6b6b]">
            L'aspetto è a scelta; CA (10 + slot) e PF (5 + 10 × slot) sono quelli della
            cavalcatura ultraterrena.
          </p>
        </div>

        <div className="mt-3 flex flex-wrap items-start gap-3">
          {fam.image ? (
            <img
              src={fam.image}
              alt={`Immagine di ${displayName}`}
              className="max-h-44 w-auto max-w-full border border-[#d9d9d9] object-contain"
            />
          ) : (
            <p className="text-[13.5px] text-[#6b6b6b]">
              Nessuna immagine del destriero: caricala dal dispositivo.
            </p>
          )}
          <div className="flex flex-wrap gap-1.5">
            <label className="ddb-cond inline-flex min-h-9 cursor-pointer items-center gap-1.5 border border-[#b42318] bg-white px-3.5 py-1.5 text-[11.5px] font-bold tracking-[0.06em] text-[#b42318] uppercase hover:bg-[#b42318] hover:text-white">
              {fam.image ? "Sostituisci immagine" : "Carica immagine"}
              <input
                type="file"
                accept="image/*"
                aria-label="Carica l'immagine del destriero"
                disabled={saving}
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (file) void uploadImage(file);
                }}
              />
            </label>
            {fam.image && (
              <button
                type="button"
                disabled={saving}
                onClick={() => save({ image: "" })}
                className="ddb-cond min-h-9 border border-[#ccc] bg-white px-3.5 py-1.5 text-[11.5px] font-bold tracking-[0.06em] uppercase hover:border-[#b42318] hover:text-[#b42318] disabled:opacity-50"
              >
                Rimuovi immagine
              </button>
            )}
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded border border-[#dedede] px-2 py-1.5 text-center">
            <InlineNumber
              key={`fam-ca-${fam.armorClass}`}
              label="Classe Armatura del destriero"
              value={fam.armorClass}
              min={0}
              max={99}
              onCommit={(armorClass) => save({ armorClass })}
              className="text-[24px] leading-tight font-bold"
            />
            <p className="ddb-label">Classe Armatura</p>
          </div>
          <div className="rounded border border-[#dedede] px-2 py-1.5 text-center">
            <p className="flex items-baseline justify-center gap-1">
              <InlineNumber
                key={`fam-hp-${fam.hpCurrent}`}
                label="Punti Ferita attuali del destriero"
                value={fam.hpCurrent}
                min={0}
                max={999}
                onCommit={setHp}
                className="!w-14 text-[24px] leading-tight font-bold"
              />
              <span aria-hidden className="text-[#9a9a9a]">/</span>
              <InlineNumber
                key={`fam-hpmax-${fam.hpMax}`}
                label="Punti Ferita massimi del destriero"
                value={fam.hpMax}
                min={1}
                max={999}
                onCommit={(hpMax) => save({ hpMax, hpCurrent: Math.min(fam.hpCurrent, hpMax) })}
                className="!w-14 text-[20px] leading-tight font-medium"
              />
            </p>
            <p className="ddb-label flex items-center justify-center gap-1">
              <Heart size={12} aria-hidden className="text-[#b42318]" /> Punti Ferita
            </p>
            <span className="mt-1 flex justify-center gap-1">
              {[-5, -1, 1, 5].map((delta) => (
                <button
                  key={delta}
                  type="button"
                  aria-label={`${delta < 0 ? "Danni" : "Guarigione"} ${Math.abs(delta)} PF al destriero`}
                  disabled={saving}
                  onClick={() => setHp(fam.hpCurrent + delta)}
                  className="min-h-8 min-w-9 rounded border border-[#d9d9d9] px-1.5 text-[13px] font-semibold hover:border-[#b42318] hover:text-[#b42318] disabled:opacity-50"
                >
                  {delta > 0 ? `+${delta}` : `−${Math.abs(delta)}`}
                </button>
              ))}
            </span>
          </div>
          <div className="rounded border border-[#dedede] px-2 py-1.5 text-center">
            <InlineText
              key={fam.speed}
              label="Velocità del destriero"
              value={fam.speed}
              maxLength={80}
              onCommit={(speed) => save({ speed })}
              className="text-[19px] leading-tight font-medium"
            />
            <p className="ddb-label">Velocità</p>
          </div>
          <div className="rounded border border-[#dedede] px-2 py-1.5 text-center">
            <button
              type="button"
              aria-label={`Tira iniziativa del destriero: 1d20 ${signed(character.initiative)}, stessa iniziativa di Irath`}
              onClick={() => onRoll(`Iniziativa: ${displayName}`, character.initiative)}
              className="flex min-h-9 w-full items-center justify-center gap-1.5 text-[24px] leading-tight font-medium hover:text-[#b42318]"
            >
              <Dices size={16} aria-hidden className="text-[#b42318]" />
              {signed(character.initiative)}
            </button>
            <p className="ddb-label">Iniziativa (come Irath)</p>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {ABILITIES.map((a) => {
            const score = fam.abilities[a.key];
            const mod = abilityMod(score);
            return (
              <div key={a.key} className="rounded border border-[#dedede] px-1 py-1.5 text-center">
                <p className="ddb-label !text-[10px]">{a.name}</p>
                <button
                  type="button"
                  aria-label={`Tira una prova di ${a.name} del destriero: 1d20 ${signed(mod)}`}
                  onClick={() => onRoll(`${displayName}: prova di ${a.name}`, mod)}
                  className="min-h-9 w-full text-[21px] leading-tight font-medium hover:text-[#b42318]"
                >
                  {signed(mod)}
                </button>
                <InlineNumber
                  key={`${a.key}-${score}`}
                  label={`Punteggio di ${a.name} del destriero`}
                  value={score}
                  min={1}
                  max={40}
                  onCommit={(v) => save({ abilities: { ...fam.abilities, [a.key]: v } })}
                  className="text-[13px] font-bold"
                />
              </div>
            );
          })}
        </div>

        <div className="mt-3">
          <p className="ddb-label !text-[11px]">Sensi e legame telepatico</p>
          <InlineText
            key={fam.senses}
            label="Sensi del destriero e legame telepatico"
            value={fam.senses}
            maxLength={300}
            onCommit={(senses) => save({ senses })}
            align="left"
            className="w-full border border-[#d9d9d9] px-2 py-1.5 text-[14.5px]"
          />
        </div>

        <div className="mt-3 grid gap-2.5">
          <TextAreaField
            key={`traits-${fam.traits}`}
            label="Tratti"
            value={fam.traits}
            saving={saving}
            onSave={(traits) => save({ traits })}
          />
          <TextAreaField
            key={`actions-${fam.actions}`}
            label="Azioni e attacchi"
            value={fam.actions}
            saving={saving}
            onSave={(actions) => save({ actions })}
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded border border-[#e7e7e7] bg-[#fdf9f8] px-3 py-2.5">
          <div className="min-w-0 flex-1 basis-56">
            <p className="text-[14.5px] font-bold">
              {bonus ? `Azione bonus: ${bonus.name}` : "Azione bonus speciale"}
            </p>
            <p className="text-[13px] leading-snug text-[#555]">
              {bonus
                ? bonus.text
                : "Scegli il tipo di creatura: celestiale, folletto e immondo hanno un'azione bonus diversa, che si ricarica dopo un riposo lungo."}
            </p>
          </div>
          <Diamond
            filled={!fam.bonusActionUsed}
            size={14}
            label={
              fam.bonusActionUsed
                ? "Azione bonus del famiglio usata: tocca per ripristinarla"
                : "Azione bonus del famiglio disponibile: tocca per segnarla usata"
            }
            disabled={saving}
            onToggle={() => save({ bonusActionUsed: !fam.bonusActionUsed })}
          />
          <span className="text-[13px] text-[#555]">
            {fam.bonusActionUsed ? "usata" : "disponibile"}
          </span>
          <span className="flex items-center gap-1 text-[12.5px] text-[#555]">
            <Moon size={13} aria-hidden /> ricarica: riposo lungo
          </span>
        </div>

        <div className="mt-3">
          <TextAreaField
            key={`notes-${fam.notes}`}
            label="Note sul destriero"
            value={fam.notes}
            saving={saving}
            onSave={(notes) => save({ notes })}
          />
        </div>
      </section>

      <section aria-label="Regole di Fido destriero" className="rounded border border-[#e7e7e7] bg-white px-3 py-2.5">
        <h3 className="ddb-cond text-[13px] font-bold tracking-[0.05em] text-[#b42318] uppercase">
          Come funziona (riassunto)
        </h3>
        <ul className="mt-1.5 list-disc space-y-1 pl-5 text-[14px] leading-relaxed text-[#333]">
          <li>
            <strong>Evocazione:</strong> azione, gittata 9 m, componenti V e S. Appare in uno
            spazio libero entro gittata come animale Grande a tua scelta; se ne hai già una
            evocata, la nuova la sostituisce. Non più di una alla volta.
          </li>
          <li>
            <strong>Valori base:</strong> CA 10 + livello dello slot, PF 5 + 10 per livello
            dello slot, velocità 18 m (volo 18 m solo con slot di 4° livello o superiore).
          </li>
          <li>
            <strong>Legame:</strong> telepatia entro 1,5 km solo con te; obbedisce ai tuoi
            comandi ed è un alleato per te e per i tuoi compagni.
          </li>
          <li>
            <strong>Combattimento:</strong> stessa iniziativa di Irath; in sella la guidi come
            cavalcatura controllata. Se Irath è Incapacitato, agisce subito dopo di lui,
            indipendente, proteggendolo.
          </li>
          <li>
            <strong>Scomparsa:</strong> a 0 PF o se Irath muore, scompare lasciando gli oggetti
            che indossava o trasportava. Richiamarla richiede un nuovo lancio: puoi scegliere la
            stessa cavalcatura o una diversa.
          </li>
          <li>
            <strong>Schianto ultraterreno:</strong> colpisce con il bonus di attacco con
            incantesimo di Irath ({signed(character.spellAttackBonus)}), portata 1,5 m, danni
            1d8 + livello dello slot del tipo legato alla creatura scelta.
          </li>
        </ul>
        <button
          type="button"
          aria-label={`Tira per colpire con lo Schianto ultraterreno del destriero: 1d20 ${signed(character.spellAttackBonus)}`}
          onClick={() => onRoll(`Schianto ultraterreno: ${displayName}`, character.spellAttackBonus)}
          className="ddb-cond mt-2 inline-flex min-h-9 items-center gap-1.5 border border-[#b42318] px-3 py-1.5 text-[11.5px] font-bold tracking-wide text-[#b42318] uppercase hover:bg-[#b42318] hover:text-white"
        >
          <Dices size={14} aria-hidden /> Tira Schianto ultraterreno {signed(character.spellAttackBonus)}
        </button>
        <button
          type="button"
          aria-label={`Tira i danni dello Schianto ultraterreno del destriero: 1d8 + ${fam.slotLevel}`}
          onClick={() =>
            onDamageRoll(`Danni Schianto ultraterreno: ${displayName}`, `1d8 + ${fam.slotLevel}`)
          }
          className="ddb-cond mt-2 ml-2 inline-flex min-h-9 items-center gap-1.5 border border-[#ccc] px-3 py-1.5 text-[11.5px] font-bold tracking-wide uppercase hover:border-[#b42318] hover:text-[#b42318]"
        >
          <Dices size={14} aria-hidden /> Danni 1d8 + {fam.slotLevel}
        </button>
      </section>
    </div>
  );
}
