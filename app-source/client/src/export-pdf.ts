import type { Character } from "./editable";
import {
  ABILITIES, SKILLS, abilityMod, saveBonusFor, signed, skillBonusFor,
  weaponAttackFor, weaponDamageFor, weaponSpecialtyDefault,
} from "./paladin";
import type { SchedaState } from "./scheda";

/* Export PDF della scheda: PDF generato in locale dai dati correnti,
   testo pulito e stampabile, nessuna libreria esterna. */

function pdfEscape(text: string): string {
  return text
    .replace(/[àá]/g, "a").replace(/[èé]/g, "e").replace(/[ìí]/g, "i")
    .replace(/[òó]/g, "o").replace(/[ùú]/g, "u").replace(/À/g, "A")
    .replace(/È/g, "E").replace(/·/g, "-").replace(/—/g, "-")
    .replace(/«|»/g, '"').replace(/’/g, "'").replace(/−/g, "-")
    .replace(/[^\x20-\x7E]/g, "")
    .replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function wrap(line: string, max = 92): string[] {
  if (line.length <= max) return [line];
  const out: string[] = [];
  let rest = line;
  while (rest.length > max) {
    let cut = rest.lastIndexOf(" ", max);
    if (cut < 20) cut = max;
    out.push(rest.slice(0, cut));
    rest = "  " + rest.slice(cut).trim();
  }
  out.push(rest);
  return out;
}

export function schedaLines(character: Character, state: SchedaState): string[] {
  const c = character;
  const lines: string[] = [];
  const add = (s = "") => lines.push(...wrap(s));
  add(`${c.title.full}`);
  add(`${c.name} - ${c.species} ${c.className} livello ${c.level}${c.subclass ? " - " + c.subclass : ""} - Background ${c.background}`);
  add(`PE ${c.experiencePoints} - Allineamento ${c.alignment} - Taglia ${c.size}`);
  add("");
  add(`CA ${c.armorClass} (${c.armorNote}) - PF ${state.hpCurrent}/${state.hpMax}${state.hpTemp ? ` (+${state.hpTemp} temp)` : ""} - Velocita ${c.speed} - Iniziativa ${signed(c.initiative)} - Competenza ${signed(c.proficiencyBonus)}`);
  add(`Dadi Vita ${c.hitDice} - Percezione passiva ${c.passivePerception} - CD incantesimi ${c.spellSaveDc} - Attacco incantesimi ${signed(c.spellAttackBonus)}`);
  add("");
  add("CARATTERISTICHE");
  for (const a of ABILITIES) {
    add(`${a.name}: ${c.abilities[a.key]} (${signed(abilityMod(c.abilities[a.key]))}) - Tiro salvezza ${signed(saveBonusFor(c, a.key))}`);
  }
  add("");
  add("ABILITA");
  for (const skill of SKILLS) {
    add(`${skill.name}: ${signed(skillBonusFor(c, skill))}`);
  }
  add("");
  add("ARMI E ATTACCHI");
  for (const w of c.weapons) {
    const attack = weaponAttackFor(c, w);
    const dmg = weaponDamageFor(c, w);
    add(`${w.name}: colpire ${attack ? signed(attack.bonus) : w.detail} - danni ${dmg.display}`);
    add(`  ${w.specialty || weaponSpecialtyDefault(w.name)}`);
    if (w.extra) add(`  ${w.extra}`);
  }
  add("");
  add("RISORSE");
  add(`Slot incantesimo: 1o ${state.slots1} - 2o ${state.slots2} - 3o ${state.slots3} - 4o ${state.slots4} - 5o ${state.slots5}`);
  add(`Imposizione delle Mani ${state.layOnHands} - Incanalare Divinita ${state.channelDivinity} - Soffio ${c.breathUses} usi`);
  add("");
  add("INCANTESIMI PREPARATI");
  add(c.preparedSpells.join(", ") || "Nessuno");
  add("");
  add("DIFESE E RESISTENZE");
  if (c.title?.prefixEffect) add(c.title.prefixEffect);
  if (c.title?.suffixEffect) add(c.title.suffixEffect);
  for (const r of c.resistances) add(`${r.name}${r.detail ? " (" + r.detail + ")" : ""}`);
  if (c.conditions.length) add(`Condizioni: ${c.conditions.join(", ")}`);
  add("");
  add("TRATTI E TALENTI");
  for (const t of [...c.features, ...c.traits, ...c.feats]) {
    add(`${t.name}${t.detail ? " - " + t.detail : ""}`);
  }
  add("");
  add("INVENTARIO ESSENZIALE");
  for (const item of c.equipment) add(`${item.name}${item.detail ? " " + item.detail : ""}`);
  add(`Monete: ${c.coins.gold} mo, ${c.coins.silver} ma, ${c.coins.copper} mr, ${c.coins.platinum} mp, ${c.coins.electrum} me`);
  add("");
  add(`Lingue: ${c.languages}`);
  return lines;
}

export function downloadSchedaPdf(character: Character, state: SchedaState): void {
  const lines = schedaLines(character, state);
  const perPage = 52;
  const pages: string[][] = [];
  for (let i = 0; i < lines.length; i += perPage) pages.push(lines.slice(i, i + perPage));
  const objects: string[] = [];
  const pageIds: number[] = [];
  // 1 catalogo, 2 pagine, 3 font; poi pagina+contenuto a coppie
  pages.forEach((pageLines, index) => {
    const contentId = 4 + index * 2;
    const pageId = contentId + 1;
    pageIds.push(pageId);
    const stream = [
      "BT /F1 11 Tf 42 800 Td 14 TL",
      ...pageLines.map((line, i) =>
        `${i === 0 && index === 0 ? "/F1 16 Tf " : ""}(${pdfEscape(line)}) Tj T*${i === 0 && index === 0 ? " /F1 11 Tf" : ""}`),
      "ET",
    ].join("\n");
    objects[contentId] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`;
    objects[pageId] =
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] ` +
      `/Resources << /Font << /F1 3 0 R >> >> /Contents ${contentId} 0 R >>`;
  });
  objects[1] = "<< /Type /Catalog /Pages 2 0 R >>";
  objects[2] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>`;
  objects[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>";
  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];
  for (let id = 1; id < objects.length; id++) {
    offsets[id] = pdf.length;
    pdf += `${id} 0 obj\n${objects[id]}\nendobj\n`;
  }
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
  for (let id = 1; id < objects.length; id++) {
    pdf += `${String(offsets[id]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  const blob = new Blob([pdf], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "scheda-irath.pdf";
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
