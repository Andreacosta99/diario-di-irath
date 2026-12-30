import { useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, Bookmark, ChevronDown, ChevronLeft, ChevronRight, ExternalLink, Search } from "lucide-react";
import { SearchFilterHeading, SectionHelp, type Character } from "./editable";
import { PALADIN_SPELLS, progressionFor, signed, unlockAt } from "./paladin";
import { searchSrd, type SrdSearchIndex } from "./srd-search";

/** Manuale del Giocatore 2024 di Andrea su Drive: manuale principale.
 * Il PDF resta sul suo Drive; qui c'e solo l'indice parola->pagine. */
const PHB_PARTS = [
  { from: 1, to: 49, id: "1lz-nEXYNX4esTjthklc6A4gqlBrkQHWT" },
  { from: 50, to: 98, id: "1G8dWMEiUKm663ereHTpC77zXU6PBE3di" },
  { from: 99, to: 147, id: "1B7SCDhkleD2fPQJROqPNi5kiY4u04ZZP" },
  { from: 148, to: 196, id: "1brVYiFp5cHVhX9XmfbuW8Egtd1xOOF-j" },
  { from: 197, to: 245, id: "119rA-TsDNHw3oAvc5t_Dad6rhWhvUFtO" },
  { from: 246, to: 294, id: "183EWrXZr9CZbt209BeWiHBXR_Po-g_1L" },
  { from: 295, to: 343, id: "1Kln6mLmoszuD75ZjPAjw7rK7NPqyAd5H" },
  { from: 344, to: 390, id: "1n7S3UZY-EZSfsXgKIs1lGL2ZrpVkbJ0_" },
];
/** Il manuale intero (256 MB) è troppo grande per l'anteprima Drive: è diviso in 8 parti sul Drive di Andrea. */
export function phbUrl(page: number): string {
  const part = PHB_PARTS.find((x) => page >= x.from && page <= x.to) ?? PHB_PARTS[0]!;
  return `https://drive.google.com/file/d/${part.id}/view?usp=drivesdk#page=${page - part.from + 1}`;
}
const PHB_CHAPTERS: { name: string; page: number }[] = [
  { name: "Capitolo 1 · Giocare a D&D", page: 10 },
  { name: "Capitolo 2 · Creazione del personaggio", page: 36 },
  { name: "Capitolo 3 · Classi (Paladino a pag. 134)", page: 52 },
  { name: "Capitolo 4 · Origini del personaggio", page: 180 },
  { name: "Capitolo 5 · Talenti", page: 202 },
  { name: "Capitolo 6 · Equipaggiamento", page: 216 },
  { name: "Capitolo 7 · Incantesimi", page: 238 },
];
const PHB_BOOKMARKS: { name: string; page: number }[] = [
  { name: "Combattimento", page: 26 },
  { name: "Condizioni e riposi", page: 31 },
  { name: "Paladino", page: 134 },
  { name: "Giuramento di Devozione", page: 138 },
  { name: "Equipaggiamento", page: 216 },
  { name: "Incantesimi", page: 238 },
];
type PhbIndex = { pages: number; index: Record<string, number[]>; titles: string[] };
function normalizePhb(value: string): string {
  return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}
function searchPhb(data: PhbIndex, query: string) {
  const terms = Array.from(new Set(normalizePhb(query).split(" ").filter((t) => t.length >= 3))).slice(0, 8);
  if (!terms.length) return { total: 0, results: [] as { page: number; title: string }[] };
  let pages: Set<number> | null = null;
  for (const term of terms) {
    const found = new Set<number>();
    for (const word of Object.keys(data.index)) {
      if (word === term || word.startsWith(term)) (data.index[word] as number[] | undefined)?.forEach((pg) => found.add(pg));
    }
    const current: Set<number> = pages ?? new Set<number>();
    pages = pages === null ? found : new Set<number>(Array.from(current).filter((pg) => found.has(pg)));
    if (!pages.size) break;
  }
  const sorted = Array.from(pages ?? []).sort((a, b) => a - b);
  return { total: sorted.length, results: sorted.slice(0, 20).map((page) => ({
    page, title: String(data.titles[page - 1] ?? "").replace(/\s+/g, " ").trim().slice(0, 70),
  })) };
}
export const MANUAL_DRIVE_URL =
  "https://drive.google.com/file/d/1NRRBVvQsblqrutjZb4b1pYpNNsPFkalF/preview?usp=drivesdk";

/** SRD 5.2.1 italiano (CC-BY-4.0): riferimento secondario.
 * Nel Diario si legge come testo pagina per pagina (srd-pages.json,
 * estratto dal PDF ufficiale e caricato solo aprendo la sezione): Safari
 * ignora #page nell'iframe e mostrava sempre pagina 1, quindi il visore
 * non dipende più da iframe/PDF. Il PDF ufficiale resta apribile a tutto
 * schermo con il pulsante dedicato. Pagina stampata = pagina PDF. */
export const SRD_PDF_URL =
  "https://media.dndbeyond.com/compendium-images/srd/5.2/IT_SRD_CC_v5.2.1.pdf";
export const SRD_TOTAL_PAGES = 405;
type SrdBlock = [string, string];
type SrdPages = SrdBlock[][];

/** Segnalibri rapidi per la sessione (pagina stampata = pagina del PDF). */
const SRD_BOOKMARKS: { name: string; page: number }[] = [
  { name: "Combattimento", page: 14 },
  { name: "Condizioni", page: 206 },
  { name: "Paladino", page: 70 },
  { name: "Giuramento di Devozione", page: 73 },
  { name: "Incantesimi", page: 118 },
  { name: "Descrizioni degli incantesimi", page: 121 },
  { name: "Equipaggiamento", page: 101 },
  { name: "Riposi", page: 213 },
  { name: "Danni, PF e tiri contro morte", page: 18 },
];

/** Indice per capitoli dell'SRD 5.2.1 italiano, con rimando alla pagina. */
const SRD_CHAPTERS: { name: string; page: number }[] = [
  { name: "Informazioni legali e attribuzione", page: 1 },
  { name: "Come si gioca", page: 5 },
  { name: "Prove con d20, vantaggio/svantaggio, competenza", page: 6 },
  { name: "Azioni, azioni bonus e reazioni", page: 10 },
  { name: "Esplorazione, visione, pericoli e viaggio", page: 12 },
  { name: "Combattimento", page: 14 },
  { name: "Danni e guarigione, PF, tiri contro morte", page: 18 },
  { name: "Creazione del personaggio e avanzamento", page: 21 },
  { name: "Classi", page: 32 },
  { name: "Paladino", page: 70 },
  { name: "Lista degli incantesimi da paladino", page: 73 },
  { name: "Giuramento di Devozione", page: 73 },
  { name: "Origini dei personaggi (background e specie)", page: 93 },
  { name: "Dragonide", page: 94 },
  { name: "Talenti", page: 98 },
  { name: "Equipaggiamento: monete, armi, armature", page: 101 },
  { name: "Equipaggiamento d'avventura", page: 107 },
  { name: "Cavalcature, veicoli, vitto e alloggio", page: 113 },
  { name: "Incantesimi: lanciarli e prepararli", page: 118 },
  { name: "Descrizioni degli incantesimi A–Z", page: 121 },
  { name: "Glossario delle regole (condizioni, riposi…)", page: 202 },
  { name: "Strumenti di gioco", page: 220 },
  { name: "Oggetti magici", page: 232 },
  { name: "Oggetti magici A–Z", page: 237 },
  { name: "Mostri", page: 289 },
  { name: "Mostri A–Z", page: 294 },
  { name: "Animali", page: 385 },
];

type ManualSection = {
  id: string;
  title: string;
  intro: string;
  items: { name: string; text: string }[];
};

const SECTIONS: ManualSection[] = [
  {
    id: "azioni",
    title: "Azioni in combattimento",
    intro: "Nel tuo turno hai movimento, un'azione, un'eventuale azione bonus e una reazione per round.",
    items: [
      { name: "Attacco", text: "Attacchi con un'arma o disarmato. Irath, dal livello 5, attacca due volte con questa azione (Attacco Extra). L'arma a soffio può sostituire uno dei due attacchi." },
      { name: "Scatto", text: "Guadagni movimento extra pari alla tua velocità per questo turno." },
      { name: "Disimpegno", text: "Il tuo movimento non provoca attacchi di opportunità per il resto del turno." },
      { name: "Schivata", text: "Fino all'inizio del tuo prossimo turno, gli attacchi contro di te hanno svantaggio (se vedi l'attaccante) e hai vantaggio ai tiri salvezza su Destrezza. Si perde se sei Incapacitato o la velocità diventa 0." },
      { name: "Afferrare / Spingere", text: "Prova di Atletica (Forza) o Acrobazia (Destrezza) contro la CD di afferrare/spingere del bersaglio: 8 + modificatore di Forza + bonus di competenza. Afferrare rende il bersaglio Afferrato; spingere lo fa cadere Prono o lo allontana di 1,5 m." },
      { name: "Aiutare", text: "Un alleato ha vantaggio alla prossima prova di caratteristica o al prossimo attacco contro una creatura entro 1,5 m da te, prima del tuo prossimo turno." },
      { name: "Nascondersi", text: "Prova di Furtività (Destrezza) CD 15: se riesci sei Invisibile finché non vieni scoperto, fai rumore, attacchi o lanci un incantesimo con componente verbale." },
      { name: "Influenzare", text: "Prova di Carisma (o Saggezza con Addestrare animali) per convincere una creatura a fare qualcosa, in base al suo atteggiamento." },
      { name: "Magia", text: "Lanci un incantesimo con tempo di lancio di un'azione, o usi un privilegio che richiede l'azione di Magia (es. Rimprovero dell'empio)." },
      { name: "Prepararsi", text: "Scegli una circostanza e l'azione (o il movimento) da compiere con la reazione quando si verifica." },
      { name: "Cercare / Studiare", text: "Cercare: prova di Saggezza (Percezione, Intuizione, Medicina o Sopravvivenza). Studiare: prova di Intelligenza (Arcano, Storia, Indagare, Natura o Religione) per ricordare o dedurre informazioni." },
      { name: "Utilizzare un oggetto", text: "Usi un oggetto che richiede un'azione, come bere una pozione o attivare un oggetto magico che lo richiede." },
      { name: "Attacco di opportunità (reazione)", text: "Quando una creatura che vedi esce dalla tua portata, puoi usare la reazione per un attacco in mischia contro di lei." },
      { name: "Copertura", text: "Mezza copertura: +2 a CA e tiri salvezza su Destrezza. Tre quarti: +5. Copertura totale: non puoi essere bersagliato direttamente." },
    ],
  },
  {
    id: "condizioni",
    title: "Condizioni",
    intro: "Gli effetti principali, in breve. Le condizioni attive di Irath si segnano in scheda, in Difese e condizioni.",
    items: [
      { name: "Accecato", text: "Non vedi: fallisci le prove basate sulla vista, attacchi contro di te con vantaggio, i tuoi attacchi con svantaggio." },
      { name: "Affascinato", text: "Non puoi attaccare chi ti ha affascinato né bersagliarlo con effetti dannosi; quella creatura ha vantaggio alle prove sociali con te." },
      { name: "Afferrato", text: "Velocità 0; svantaggio agli attacchi contro chiunque tranne chi ti afferra. Finisce se chi afferra è Incapacitato o vieni spostato fuori portata." },
      { name: "Assordato", text: "Non senti e fallisci le prove basate sull'udito." },
      { name: "Avvelenato", text: "Svantaggio ai tiri per colpire e alle prove di caratteristica." },
      { name: "Inabile", text: "Non puoi compiere azioni, azioni bonus o reazioni." },
      { name: "Incapacitato", text: "Non puoi compiere azioni, azioni bonus o reazioni; concentrazione interrotta; non puoi parlare; svantaggio all'iniziativa." },
      { name: "Invisibile", text: "Non puoi essere visto senza magia o sensi speciali: attacchi contro di te con svantaggio, i tuoi con vantaggio, e sei considerato in copertura totale per essere bersagliato." },
      { name: "Paralizzato", text: "Incapacitato, velocità 0, fallisci i tiri salvezza su Forza e Destrezza; attacchi contro di te con vantaggio e, da entro 1,5 m, sono critici automatici." },
      { name: "Pietrificato", text: "Trasformato in sostanza inanimata: Incapacitato, velocità 0, resistenza a tutti i danni, immunità a veleno e malattie, non invecchia." },
      { name: "Prono", text: "Movimento solo strisciando (o rialzandosi con metà movimento); svantaggio ai tuoi attacchi; attacchi contro di te con vantaggio da entro 1,5 m, con svantaggio da più lontano." },
      { name: "Spaventato", text: "Svantaggio a prove e attacchi mentre vedi la fonte della paura; non puoi avvicinarti volontariamente a essa." },
      { name: "Stordito", text: "Incapacitato, velocità 0, fallisci i tiri salvezza su Forza e Destrezza; attacchi contro di te con vantaggio." },
      { name: "Trattenuto", text: "Velocità 0; attacchi contro di te con vantaggio, i tuoi con svantaggio; svantaggio ai tiri salvezza su Destrezza." },
      { name: "Svenuto", text: "Incapacitato e Prono, lasci cadere ciò che impugni; attacchi contro di te con vantaggio e, da entro 1,5 m, critici automatici. A 0 PF inizi i tiri contro morte." },
      { name: "Affaticamento", text: "Livelli da 1 a 6: ogni livello dà −2 a prove, attacchi e CD degli incantesimi e −1,5 m di velocità; al livello 6 muori. Un riposo lungo ne rimuove 1." },
      { name: "Concentrazione", text: "Se subisci danni mentre mantieni un incantesimo a concentrazione: tiro salvezza su Costituzione, CD 10 o metà dei danni subiti (il maggiore). Solo un incantesimo a concentrazione alla volta." },
    ],
  },
  {
    id: "riposi",
    title: "Riposi, PF e tiri contro morte",
    intro: "Cosa si recupera e quando, per Irath.",
    items: [
      { name: "Riposo breve (1 ora)", text: "Puoi spendere Dadi Vita (1d10 + modificatore di Costituzione ciascuno) per recuperare PF. Irath recupera anche 1 uso di Incanalare Divinità e le cariche da riposo breve (Rancore di Shurruth)." },
      { name: "Riposo lungo (8 ore)", text: "PF al massimo, PF temporanei a zero, tutti gli slot incantesimo, Imposizione delle Mani, Incanalare Divinità, soffio, Punizione gratuita e cariche degli oggetti magici ripristinati; recuperi i Dadi Vita spesi. In scheda lo trovi nella tab Riposi." },
      { name: "PF temporanei", text: "Assorbono i danni prima dei PF veri; non si sommano tra loro (tieni il valore più alto) e non guariscono." },
      { name: "A 0 PF: tiri contro morte", text: "All'inizio di ogni tuo turno tira 1d20 senza bonus: 10+ è un successo, sotto 10 un fallimento. 3 successi: stabile. 3 fallimenti: morto. 20 naturale: torni a 1 PF. 1 naturale: due fallimenti. Subire danni a 0 PF è un fallimento (due se critico). I pallini Successi/Fallimenti sono nel box Punti Ferita della scheda." },
      { name: "Danni massicci", text: "Se un colpo ti porta a 0 PF e i danni restanti eguagliano o superano i tuoi PF massimi, muori sul colpo." },
      { name: "Guarigione a 0 PF", text: "Qualsiasi guarigione ti riporta cosciente e azzera successi e fallimenti. Imposizione delle Mani può spendere anche solo 1 punto per stabilizzare." },
    ],
  },
  {
    id: "incanalare",
    title: "Incanalare Divinità (paladino)",
    intro: "La riserva di energia divina: 2 usi dal livello 3, 3 dal livello 11. Riposo breve +1 uso, riposo lungo tutti.",
    items: [
      { name: "Percezione del divino (liv. 3)", text: "Azione bonus: per 10 minuti sai dove sono celestiali, immondi e non morti entro 18 m e percepisci luoghi/oggetti consacrati o profanati." },
      { name: "Arma sacra (Devozione, liv. 3)", text: "Quando compi l'azione di Attacco, consacri un'arma da mischia per 10 minuti: +modificatore di Carisma ai tiri per colpire, luce intensa 6 m e fioca altri 6 m, danni radianti a scelta." },
      { name: "Rimprovero dell'empio (Devozione, liv. 3)", text: "Azione di Magia: immondi e non morti entro 9 m, tiro salvezza su Saggezza contro la tua CD o Spaventati per 1 minuto e costretti ad allontanarsi." },
      { name: "Scacciare i nemici (liv. 9)", text: "Azione di Magia: creature scelte entro 18 m, tiro salvezza su Saggezza o Spaventate per 1 minuto con velocità 0." },
      { name: "In scheda", text: "Nella scheda Azioni, la sezione Incanalare Divinità spiega ogni opzione e il pulsante Usa consuma un uso e lascia il promemoria dell'effetto attivo." },
    ],
  },
  {
    id: "paladino",
    title: "Paladino: promemoria rapidi",
    intro: "I privilegi che usi più spesso in sessione.",
    items: [
      { name: "Imposizione delle Mani", text: "Riserva di 5 × livello punti: azione bonus, tocchi una creatura e ripristini PF dalla riserva. Spendendo 5 punti rimuovi anche la condizione Avvelenato. Dal livello 14 (Tocco ristoratore) rimuovi anche altre condizioni." },
      { name: "Punizione divina", text: "Sempre preparata dal livello 2, con 1 lancio gratuito per riposo lungo: subito dopo un colpo in mischia, azione bonus, 2d8 danni radianti extra (+1d8 per ogni slot sopra il 1°; +1d8 contro immondi e non morti)." },
      { name: "Aura di protezione (liv. 6)", text: "Tu e gli alleati entro 3 m (9 m dal livello 18) aggiungete il tuo modificatore di Carisma (minimo +1) ai tiri salvezza, finché sei cosciente." },
      { name: "Preparare incantesimi", text: "Dopo un riposo lungo puoi cambiare gli incantesimi preparati. Il numero dipende dal livello (vedi Progressione); quelli del Giuramento e dei privilegi sono sempre preparati e non contano nel numero." },
      { name: "Cavalcatura fedele (liv. 5)", text: "Trova cavalcatura sempre preparato, con 1 lancio gratuito per riposo lungo." },
    ],
  },
];

export function ManualPage({
  character,
  onGoSheet,
  onGoProgression,
}: {
  character: Character;
  onGoSheet: () => void;
  onGoProgression: () => void;
}) {
  const [query, setQuery] = useState("");
  // Ricerca con debounce: digitando in fretta o con query lunghe la pagina
  // non ricalcola a ogni lettera (niente freeze né salti di layout).
  const [debouncedQuery, setDebouncedQuery] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 250);
    return () => clearTimeout(timer);
  }, [query]);
  const shownQuery =
    debouncedQuery.trim().length > 42
      ? `${debouncedQuery.trim().slice(0, 42)}…`
      : debouncedQuery.trim();
  const [openId, setOpenId] = useState<string | null>(null);
  const [showSpells, setShowSpells] = useState(false);
  const [showSrd, setShowSrd] = useState(false);
  const [showPhb, setShowPhb] = useState(false);
  const [showQuick, setShowQuick] = useState(false);
  const [srdPage, setSrdPage] = useState(14);
  const [pageInput, setPageInput] = useState("14");
  const [srdPages, setSrdPages] = useState<SrdPages | null>(null);
  const [srdPagesState, setSrdPagesState] = useState<"idle" | "loading" | "error">("idle");
  const [showIndex, setShowIndex] = useState(false);
  const [searchIndex, setSearchIndex] = useState<SrdSearchIndex | null>(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const [phbIndex, setPhbIndex] = useState<PhbIndex | null>(null);
  const [phbState, setPhbState] = useState<"idle" | "loading" | "error">("idle");
  useEffect(() => {
    if (debouncedQuery.trim().length < 3 || phbIndex || phbState !== "idle") return;
    setPhbState("loading");
    import("./indice-manuale.json")
      .then((mod) => setPhbIndex(mod.default as PhbIndex))
      .catch(() => setPhbState("error"));
  }, [debouncedQuery, phbIndex, phbState]);
  const phbSearch = useMemo(
    () => (phbIndex && debouncedQuery.trim().length >= 3 ? searchPhb(phbIndex, debouncedQuery) : null),
    [phbIndex, debouncedQuery],
  );
  // Indice di ricerca nel testo SRD: caricato solo alla prima ricerca (file separato).
  useEffect(() => {
    if (debouncedQuery.trim().length < 3 || searchIndex || searchLoading || searchError) return;
    setSearchLoading(true);
    import("./srd-search-index")
      .then((mod) => setSearchIndex(mod.SRD_SEARCH_INDEX))
      .catch(() => setSearchError(true))
      .finally(() => setSearchLoading(false));
  }, [debouncedQuery, searchIndex, searchLoading, searchError]);
  const srdSectionRef = useRef<HTMLElement>(null);
  const srdContentRef = useRef<HTMLDivElement>(null);
  // Testo SRD caricato solo quando la sezione viene aperta la prima volta.
  useEffect(() => {
    if (!showSrd || srdPages || srdPagesState !== "idle") return;
    setSrdPagesState("loading");
    import("./srd-pages.json")
      .then((mod) => setSrdPages(mod.default as SrdPages))
      .catch(() => setSrdPagesState("error"));
  }, [showSrd, srdPages, srdPagesState]);
  useEffect(() => {
    if (!showSrd) return;
    const timer = setTimeout(() => {
      srdSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
    if (srdContentRef.current) srdContentRef.current.scrollTop = 0;
    return () => clearTimeout(timer);
  }, [showSrd, srdPage]);
  const row = progressionFor(character.level);
  const q = debouncedQuery.trim().toLowerCase();
  const goToSrdPage = (page: number) => {
    const clamped = Math.min(SRD_TOTAL_PAGES, Math.max(1, Math.trunc(page) || 1));
    setSrdPage(clamped);
    setPageInput(String(clamped));
    setShowSrd(true);
  };
  const visibleChapters = SRD_CHAPTERS.filter(
    (chapter) => !q || chapter.name.toLowerCase().includes(q),
  );
  const visibleSections = SECTIONS.map((section) => ({
    ...section,
    items: q
      ? section.items.filter((item) => `${section.title} ${item.name} ${item.text}`.toLowerCase().includes(q))
      : section.items,
  })).filter((section) => section.items.length > 0);
  const srdSearch = useMemo(
    () =>
      searchIndex && debouncedQuery.trim().length >= 3
        ? searchSrd(searchIndex, debouncedQuery, SRD_CHAPTERS, SRD_BOOKMARKS)
        : null,
    [searchIndex, debouncedQuery],
  );
  const visibleSpells = PALADIN_SPELLS.filter(
    (spell) => !q || `${spell.name} ${spell.school} ${spell.summary}`.toLowerCase().includes(q),
  );

  return (
    <div>
      <div className="text-center">
        <SearchFilterHeading
          label="manuale"
          align="center"
          forceOpen={Boolean(query)}
          filterActive={showSrd || showIndex}
          className="mx-auto max-w-xl text-left"
          heading={
            <h1 className="ddb-cond flex items-center gap-1 text-[21px] font-bold tracking-[0.06em] uppercase">
              Manuale
              <SectionHelp title="Manuale" items={[
                { label: "Manuale principale", text: "Manuale del Giocatore 2024 dal tuo Drive, con ricerca per pagine qui sotto." },
                { label: "SRD 5.2.1", text: "SRD 5.2.1 in italiano (System Reference Document), da leggere qui dentro come testo, pagina per pagina, nella sezione chiudibile qui sotto, con segnalibri, indice per capitoli e PDF ufficiale a tutto schermo." },
                { label: "Regole e incantesimi", text: "Poi trovi le regole che servono a Irath e l'elenco dei suoi incantesimi. Per la consultazione completa resta anche il Manuale del Giocatore 2024 nel tuo Google Drive." },
                { label: "Irath", text: `Livello ${character.level}: CD incantesimi ${character.spellSaveDc}, attacco con incantesimo ${signed(character.spellAttackBonus)}, ${row.prepared} incantesimi preparabili, slot ${row.slots.filter((x) => x > 0).join(" / ")}.` },
              ]} />
            </h1>
          }
          search={
            <form
              className="w-full flex-1"
              onSubmit={(e) => {
                e.preventDefault();
                const first = srdSearch?.results[0];
                if (first) goToSrdPage(first.page);
              }}
            >
              <label className="relative block">
                <Search size={17} aria-hidden className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-[#555]" />
                <input
                  type="search"
                  aria-label="Cerca nel testo dell'SRD, nell'indice, nelle regole rapide e negli incantesimi da paladino"
                  placeholder="Cerca nel manuale (es. paladino, condizioni, incantesimi)…"
                  value={query}
                  maxLength={80}
                  onChange={(e) => setQuery(e.target.value.slice(0, 80))}
                  className="h-11 w-full border border-[#999] bg-white pr-2 pl-9 text-[16px] text-[#242424] outline-none placeholder:text-[#555] focus:border-[#b42318]"
                />
              </label>
            </form>
          }
          filters={
            <div className="flex flex-wrap gap-2">
              <button type="button" aria-pressed={showSrd} onClick={() => setShowSrd((v) => !v)} className="min-h-10 border border-[#ccc] bg-white px-3 py-1.5 text-[13px] font-bold">{showSrd ? "Nascondi" : "Mostra"} SRD 5.2.1</button>
              <button type="button" aria-pressed={showIndex} onClick={() => setShowIndex((v) => !v)} className="min-h-10 border border-[#ccc] bg-white px-3 py-1.5 text-[13px] font-bold">{showIndex ? "Nascondi" : "Mostra"} indice capitoli</button>
            </div>
          }
        />
      </div>

      <div className="mx-auto max-w-xl text-left">        {debouncedQuery.trim().length >= 3 && (
          <div aria-label="Risultati della ricerca nell'SRD" className="mt-2 border border-[#dedede] bg-white text-left">
            <p className="border-b border-[#e7e7e7] px-3 py-2 text-[13.5px] font-semibold text-[#444]" role="status">
              {searchLoading
                ? "Carico l'indice di ricerca dell'SRD…"
                : searchError
                  ? "Indice di ricerca non caricato: riprova, oppure usa segnalibri e indice dei capitoli qui sotto."
                  : srdSearch && srdSearch.results.length > 0
                    ? `«${shownQuery}» compare in ${srdSearch.totalPages} pagine dell'SRD: tocca un risultato per aprirlo nel visore.`
                    : `Nessuna pagina dell'SRD contiene «${shownQuery}».`}
            </p>
            {srdSearch && srdSearch.results.length > 0 && (
              <ul>
                {srdSearch.results.map((result) => (
                  <li key={result.page} className="flex items-stretch border-b border-[#f0f0f0] last:border-b-0">
                    <button
                      type="button"
                      aria-label={`Apri pagina ${result.page} dell'SRD nel visore: ${result.context}`}
                      onClick={() => goToSrdPage(result.page)}
                      className="flex min-h-11 min-w-0 flex-1 items-center gap-3 px-3 py-1.5 text-left hover:bg-[#fdf6f5]"
                    >
                      <span className="shrink-0 text-[14px] font-bold whitespace-nowrap text-[#b42318]">
                        Pag. {result.page}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[14.5px] font-semibold">{result.context || "SRD 5.2.1"}</span>
                        <span className="block text-[12.5px] text-[#555]">
                          {result.matched.length > 0
                            ? `Contiene: ${result.matched.join(", ")}`
                            : "Capitolo o segnalibro corrispondente"}
                        </span>
                      </span>
                    </button>
                    <a
                      href={`${SRD_PDF_URL}#page=${result.page}`}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Apri pagina ${result.page} dell'SRD a tutto schermo`}
                      className="flex shrink-0 items-center px-2.5 text-[#8f1d14] hover:bg-[#fdf6f5]"
                    >
                      <ExternalLink size={15} aria-hidden />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <a
          href={phbUrl(1)}
          target="_blank"
          rel="noreferrer"
          className="ddb-cond inline-flex min-h-11 items-center gap-2 border border-[#999] px-5 py-2 text-[12.5px] font-bold tracking-[0.06em] uppercase hover:border-[#b42318] hover:text-[#b42318]"
        >
          Manuale del Giocatore 2024 su Drive
          <ExternalLink size={15} aria-hidden />
        </a>
        <button
          type="button"
          onClick={onGoSheet}
          className="ddb-cond inline-flex min-h-11 items-center gap-2 border border-[#999] px-5 py-2 text-[12.5px] font-bold tracking-[0.06em] uppercase hover:border-[#b42318] hover:text-[#b42318]"
        >
          Torna alla scheda
        </button>
        <button
          type="button"
          onClick={onGoProgression}
          className="ddb-cond inline-flex min-h-11 items-center gap-2 border border-[#999] px-5 py-2 text-[12.5px] font-bold tracking-[0.06em] uppercase hover:border-[#b42318] hover:text-[#b42318]"
        >
          Progressione 1–20
        </button>
      </div>

      <section
        ref={srdSectionRef}
        aria-label="SRD 5.2.1"
        className="mt-6 scroll-mt-32 border border-[#dedede] bg-white"
      >
        <button
          type="button"
          aria-expanded={showSrd}
          aria-label={showSrd ? "Chiudi la sezione SRD 5.2.1" : "Apri la sezione SRD 5.2.1"}
          onClick={() => setShowSrd((v) => !v)}
          className="flex min-h-14 w-full items-center gap-2 px-3.5 py-3 text-left"
        >
          <BookOpen size={20} aria-hidden className="shrink-0 text-[#b42318]" />
          <span className="min-w-0 flex-1">
            <span className="ddb-cond block text-[17px] font-bold tracking-[0.05em] uppercase">
              SRD 5.2.1
            </span>
            <span className="block text-[13.5px] leading-snug text-[#444]">
              {showSrd
                ? `Testo leggibile qui dentro, pagina ${srdPage} di ${SRD_TOTAL_PAGES}. Tocca per chiudere.`
                : "Tocca per aprirlo: segnalibri, testo pagina per pagina e PDF ufficiale."}
            </span>
          </span>
          <ChevronDown
            size={20}
            aria-hidden
            className={`shrink-0 text-[#555] transition-transform ${showSrd ? "rotate-180" : ""}`}
          />
        </button>

        {showSrd && (
          <div className="border-t border-[#e7e7e7] px-3 py-3 sm:px-3.5">
            <p className="ddb-cond text-center text-[12px] font-bold tracking-[0.06em] text-[#555] uppercase">
              Segnalibri rapidi SRD
            </p>
            <div aria-label="Segnalibri rapidi dell'SRD" className="mt-1.5 flex flex-wrap justify-center gap-1.5">
              {SRD_BOOKMARKS.map((bookmark) => (
                <button
                  key={bookmark.name}
                  type="button"
                  aria-label={`Vai a ${bookmark.name}, pagina ${bookmark.page} dell'SRD`}
                  aria-current={srdPage === bookmark.page ? "page" : undefined}
                  onClick={() => goToSrdPage(bookmark.page)}
                  className={`inline-flex min-h-10 max-w-full items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13.5px] font-semibold ${
                    srdPage === bookmark.page
                      ? "border-[#b42318] bg-[#b42318] text-white"
                      : "border-[#d9a49e] bg-[#fdf6f5] text-[#8f1d14] hover:border-[#b42318]"
                  }`}
                >
                  <Bookmark size={14} aria-hidden className="shrink-0" />
                  <span className="min-w-0">{bookmark.name} · pag. {bookmark.page}</span>
                </button>
              ))}
            </div>

            <div className="mt-3 border border-[#dedede] bg-white">
              <div className="flex flex-wrap items-center justify-center gap-2 border-b border-[#e7e7e7] px-2.5 py-2">
                <button
                  type="button"
                  disabled={srdPage <= 1}
                  aria-label="Pagina precedente dell'SRD"
                  onClick={() => goToSrdPage(srdPage - 1)}
                  className="ddb-cond inline-flex min-h-10 items-center gap-1 border border-[#999] px-3 py-1.5 text-[12px] font-bold tracking-wide uppercase hover:border-[#b42318] hover:text-[#b42318] disabled:opacity-40"
                >
                  <ChevronLeft size={15} aria-hidden /> Prec.
                </button>
                <label className="flex items-center gap-1.5 text-[14px]">
                  Pagina
                  <input
                    type="number"
                    min={1}
                    max={SRD_TOTAL_PAGES}
                    aria-label="Numero di pagina dell'SRD"
                    value={pageInput}
                    onChange={(e) => setPageInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") goToSrdPage(Number(pageInput));
                    }}
                    className="h-10 w-[4.5rem] border border-[#999] bg-white px-2 text-center text-[16px] outline-none focus:border-[#b42318]"
                  />
                  di {SRD_TOTAL_PAGES}
                </label>
                <button
                  type="button"
                  onClick={() => goToSrdPage(Number(pageInput))}
                  className="ddb-cond inline-flex min-h-10 items-center border border-[#b42318] px-3.5 py-1.5 text-[12px] font-bold tracking-wide text-[#b42318] uppercase hover:bg-[#b42318] hover:text-white"
                >
                  Vai alla pagina
                </button>
                <button
                  type="button"
                  disabled={srdPage >= SRD_TOTAL_PAGES}
                  aria-label="Pagina successiva dell'SRD"
                  onClick={() => goToSrdPage(srdPage + 1)}
                  className="ddb-cond inline-flex min-h-10 items-center gap-1 border border-[#999] px-3 py-1.5 text-[12px] font-bold tracking-wide uppercase hover:border-[#b42318] hover:text-[#b42318] disabled:opacity-40"
                >
                  Succ. <ChevronRight size={15} aria-hidden />
                </button>
                <a
                  href={`${SRD_PDF_URL}#page=${srdPage}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Apri il PDF ufficiale SRD a tutto schermo, pagina ${srdPage}`}
                  className="ddb-cond inline-flex min-h-10 items-center gap-1.5 bg-[#b42318] px-3.5 py-1.5 text-[12px] font-bold tracking-wide text-white uppercase hover:bg-[#8f1d14]"
                >
                  PDF ufficiale a tutto schermo
                  <ExternalLink size={14} aria-hidden />
                </a>
              </div>

              <div
                ref={srdContentRef}
                aria-label={`Testo della pagina ${srdPage} dell'SRD 5.2.1`}
                className="box-scroll max-h-[72dvh] min-w-0 overflow-x-hidden overflow-y-auto px-3.5 py-3 text-left break-words sm:px-5"
              >
                <p className="ddb-cond text-center text-[12px] font-bold tracking-[0.08em] text-[#8f1d14] uppercase">
                  SRD 5.2.1 · Pagina {srdPage} di {SRD_TOTAL_PAGES}
                </p>
                {!srdPages && srdPagesState !== "error" && (
                  <p role="status" className="py-10 text-center text-[15px] text-[#555]">
                    Carico il testo dell'SRD…
                  </p>
                )}
                {srdPagesState === "error" && !srdPages && (
                  <p role="alert" className="py-10 text-center text-[15px] font-semibold text-[#b42318]">
                    Testo SRD non caricato: usa «PDF ufficiale a tutto schermo» qui sopra.
                  </p>
                )}
                {srdPages && (
                  <div key={srdPage} className="mx-auto mt-2 max-w-[46rem]">
                    {(srdPages[srdPage - 1] ?? []).map(([type, text], index) => {
                      if (type === "h") {
                        return (
                          <h3
                            key={index}
                            className={`ddb-cond mt-4 font-bold tracking-[0.03em] text-[#8f1d14] first:mt-1 ${
                              index === 0 ? "text-[21px]" : "text-[17px]"
                            }`}
                          >
                            {text}
                          </h3>
                        );
                      }
                      if (type === "l") {
                        return (
                          <div key={index} className="mt-2 space-y-1 text-[15px] leading-relaxed text-[#242424]">
                            {text.split("\n").map((line, lineIndex) => (
                              <p key={lineIndex} className="min-w-0 break-words">{line}</p>
                            ))}
                          </div>
                        );
                      }
                      if (type === "r") {
                        return (
                          <p
                            key={index}
                            className="mt-1.5 border-b border-[#f0e2e0] pb-1.5 text-[14.5px] leading-relaxed break-words text-[#242424]"
                          >
                            {text}
                          </p>
                        );
                      }
                      return (
                        <p key={index} className="mt-2 text-[15.5px] leading-relaxed break-words text-[#242424]">
                          {text}
                        </p>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e7e7e7] px-2.5 py-2">
                <button
                  type="button"
                  disabled={srdPage <= 1}
                  aria-label="Pagina precedente dell'SRD"
                  onClick={() => goToSrdPage(srdPage - 1)}
                  className="ddb-cond inline-flex min-h-10 items-center gap-1 border border-[#999] px-3 py-1.5 text-[12px] font-bold tracking-wide uppercase hover:border-[#b42318] hover:text-[#b42318] disabled:opacity-40"
                >
                  <ChevronLeft size={15} aria-hidden /> Pagina {Math.max(1, srdPage - 1)}
                </button>
                <span className="text-[13.5px] font-semibold text-[#555]">
                  Pagina {srdPage} di {SRD_TOTAL_PAGES}
                </span>
                <button
                  type="button"
                  disabled={srdPage >= SRD_TOTAL_PAGES}
                  aria-label="Pagina successiva dell'SRD"
                  onClick={() => goToSrdPage(srdPage + 1)}
                  className="ddb-cond inline-flex min-h-10 items-center gap-1 border border-[#999] px-3 py-1.5 text-[12px] font-bold tracking-wide uppercase hover:border-[#b42318] hover:text-[#b42318] disabled:opacity-40"
                >
                  Pagina {Math.min(SRD_TOTAL_PAGES, srdPage + 1)} <ChevronRight size={15} aria-hidden />
                </button>
              </div>
            </div>

            <section aria-label="Indice dei capitoli dell'SRD" className="mt-3 border border-[#dedede] bg-white">
              <button
                type="button"
                aria-expanded={showIndex || q !== ""}
                aria-label="Apri o chiudi l'indice dei capitoli dell'SRD"
                onClick={() => setShowIndex((v) => !v)}
                className="flex min-h-12 w-full items-center gap-2 px-3.5 py-2.5 text-left"
              >
                <span className="min-w-0 flex-1">
                  <span className="ddb-cond block text-[16px] font-bold tracking-[0.04em] uppercase">
                    Indice dell'SRD per capitoli
                  </span>
                  <span className="block text-[13.5px] leading-snug text-[#444]">
                    Tocca un capitolo per aprirlo alla sua pagina qui sopra.
                  </span>
                </span>
                <ChevronDown
                  size={18}
                  aria-hidden
                  className={`shrink-0 text-[#555] transition-transform ${showIndex || q !== "" ? "rotate-180" : ""}`}
                />
              </button>
              {(showIndex || q !== "") && (
                <ul className="border-t border-[#e7e7e7] px-3.5 py-2">
                  {visibleChapters.map((chapter) => (
                    <li key={`${chapter.name}-${chapter.page}`} className="border-b border-[#f0f0f0] last:border-b-0">
                      <button
                        type="button"
                        aria-label={`Apri ${chapter.name} a pagina ${chapter.page} dell'SRD`}
                        aria-current={srdPage === chapter.page ? "page" : undefined}
                        onClick={() => goToSrdPage(chapter.page)}
                        className="flex min-h-11 w-full items-center gap-3 py-1.5 text-left"
                      >
                        <span className="min-w-0 flex-1 text-[15px] font-semibold text-[#1a1a1a]">{chapter.name}</span>
                        <span className="shrink-0 text-[14px] font-bold text-[#b42318]">pag. {chapter.page}</span>
                      </button>
                    </li>
                  ))}
                  {visibleChapters.length === 0 && (
                    <li className="py-2 text-[14.5px] text-[#444]">Nessun capitolo corrisponde alla ricerca.</li>
                  )}
                </ul>
              )}
            </section>
          </div>
        )}
      </section>

      <section aria-label="Manuale del Giocatore 2024" className="mt-4 border border-[#dedede] bg-white text-left">
        <button
          type="button"
          aria-expanded={showPhb || debouncedQuery.trim().length >= 3}
          aria-label={showPhb ? "Chiudi la sezione Manuale del Giocatore 2024" : "Apri la sezione Manuale del Giocatore 2024"}
          onClick={() => setShowPhb((v) => !v)}
          className="flex min-h-14 w-full items-center gap-2 px-3.5 py-3 text-left"
        >
          <BookOpen size={20} aria-hidden className="shrink-0 text-[#b42318]" />
          <span className="min-w-0 flex-1">
            <span className="ddb-cond block text-[17px] font-bold tracking-[0.05em] uppercase">
              Manuale del Giocatore 2024
            </span>
            <span className="block text-[13.5px] leading-snug text-[#444]">
              {showPhb
                ? "Il tuo manuale su Drive, in 8 parti. Tocca per chiudere."
                : "Tocca per aprirlo: parti su Drive, capitoli e segnalibri."}
            </span>
          </span>
          <ChevronDown size={20} aria-hidden className={`shrink-0 text-[#555] transition-transform ${showPhb ? "rotate-180" : ""}`} />
        </button>
        {(showPhb || debouncedQuery.trim().length >= 3) && (
          <div className="border-t border-[#e7e7e7] px-3.5 py-3">
        <p className="mt-1 text-[13.5px] text-[#555]">
          Il tuo manuale, dal tuo Drive: cerca qui sopra e tocca un risultato per aprirlo a tutto schermo nella parte giusta del manuale.
          Serve essere collegato al tuo account Google nel browser: le 8 parti sono private sul tuo Drive.
          Se Drive apre la prima pagina della parte, scorri fino alla pagina indicata sul segnalibro.
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5" aria-label="Parti del manuale su Drive">
          {PHB_PARTS.map((part, i) => (
            <a key={part.id} href={phbUrl(part.from)} target="_blank" rel="noreferrer"
              className="inline-flex min-h-9 items-center border border-[#dedede] bg-white px-2.5 py-1 text-[12.5px] font-semibold text-[#242424] hover:border-[#b42318]">
              Parte {i + 1} · pag. {part.from}–{part.to}
            </a>
          ))}
        </div>
        <a href={phbUrl(1)} target="_blank" rel="noreferrer"
          className="ddb-cond mt-2 inline-flex min-h-11 items-center gap-2 bg-[#b42318] px-5 py-2 text-[12.5px] font-bold tracking-[0.06em] text-white uppercase">
          <BookOpen size={17} aria-hidden /> Leggi a tutto schermo
        </a>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {PHB_CHAPTERS.map((ch) => (
            <a key={ch.page} href={phbUrl(ch.page)} target="_blank" rel="noreferrer"
              className="inline-flex min-h-9 items-center gap-1.5 border border-[#dedede] bg-white px-2.5 py-1 text-[13px] font-semibold text-[#242424] hover:border-[#b42318]">
              <Bookmark size={13} aria-hidden className="text-[#b42318]" /> {ch.name}
              <span className="text-[#8f1d14]">pag. {ch.page}</span>
            </a>
          ))}
        </div>
        <p className="ddb-cond mt-3 text-[12px] font-bold tracking-[0.06em] text-[#555] uppercase">Segnalibri rapidi · Manuale del Giocatore</p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {PHB_BOOKMARKS.map((b) => (
            <a key={b.name} href={phbUrl(b.page)} target="_blank" rel="noreferrer"
              className="inline-flex min-h-9 items-center gap-1.5 border border-[#b42318] bg-[#fdf6f5] px-2.5 py-1 text-[13px] font-semibold text-[#242424]">
              {b.name} <span className="text-[#8f1d14]">pag. {b.page}</span>
            </a>
          ))}
        </div>
        {debouncedQuery.trim().length >= 3 && (
          <div aria-label="Risultati nel Manuale del Giocatore 2024" className="mt-2 border border-[#dedede] bg-white">
            <p className="border-b border-[#e7e7e7] px-3 py-2 text-[13.5px] font-semibold text-[#444]" role="status">
              {!phbSearch
                ? phbState === "error" ? "Indice del manuale non caricato: riprova tra un attimo." : "Carico l'indice del manuale…"
                : phbSearch.results.length > 0
                  ? `«${shownQuery}» compare in ${phbSearch.total} pagine del Manuale del Giocatore: tocca per leggere su Drive.`
                  : `Nessuna pagina del Manuale del Giocatore contiene «${shownQuery}».`}
            </p>
            {phbSearch && phbSearch.results.length > 0 && (
              <ul>
                {phbSearch.results.map((r) => (
                  <li key={r.page} className="border-b border-[#f0f0f0] last:border-b-0">
                    <a href={phbUrl(r.page)} target="_blank" rel="noreferrer"
                      aria-label={`Apri pagina ${r.page} del Manuale del Giocatore su Drive`}
                      className="flex min-h-11 items-center gap-3 px-3 py-1.5 hover:bg-[#fdf6f5]">
                      <span className="shrink-0 text-[14px] font-bold whitespace-nowrap text-[#b42318]">Pag. {r.page}</span>
                      <span className="min-w-0 truncate text-[14.5px] font-semibold">{r.title || "Manuale del Giocatore 2024"}</span>
                      <ExternalLink size={15} aria-hidden className="ml-auto shrink-0 text-[#8f1d14]" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
                </div>
        )}
      </section>

      <section aria-label="Regole rapide per Irath" className="mt-4 border border-[#dedede] bg-white">
        <button
          type="button"
          aria-expanded={showQuick || q !== ""}
          aria-label={`${showQuick ? "Chiudi" : "Apri"} la sezione Regole rapide per Irath`}
          onClick={() => setShowQuick((v) => !v)}
          className="flex min-h-12 w-full items-center gap-2 px-3.5 py-2.5 text-left"
        >
          <span className="ddb-cond min-w-0 flex-1 text-[16px] font-bold tracking-[0.04em] uppercase">Regole rapide per Irath</span>
          <ChevronDown size={18} aria-hidden className={`shrink-0 text-[#555] transition-transform ${showQuick || q !== "" ? "rotate-180" : ""}`} />
        </button>
        {(showQuick || q !== "") && (
      <div className="space-y-2.5 border-t border-[#e7e7e7] px-2.5 py-2.5">
        {visibleSections.map((section) => {
          const open = q !== "" || openId === section.id;
          return (
            <section key={section.id} aria-label={section.title} className="border border-[#dedede] bg-white">
              <button
                type="button"
                aria-expanded={open}
                aria-label={`${open ? "Chiudi" : "Apri"} la sezione ${section.title}`}
                onClick={() => setOpenId(open && !q ? null : section.id)}
                className="flex min-h-12 w-full items-center gap-2 px-3.5 py-2.5 text-left"
              >
                <span className="min-w-0 flex-1">
                  <span className="ddb-cond block text-[16px] font-bold tracking-[0.04em] uppercase">
                    {section.title}
                  </span>
                  <span className="block text-[13.5px] leading-snug text-[#444]">{section.intro}</span>
                </span>
                <ChevronDown size={18} aria-hidden className={`shrink-0 text-[#555] transition-transform ${open ? "rotate-180" : ""}`} />
              </button>
              {open && (
                <dl className="border-t border-[#e7e7e7] px-3.5 py-2">
                  {section.items.map((item) => (
                    <div key={item.name} className="grid gap-x-4 border-b border-[#f0f0f0] py-2 last:border-b-0 sm:grid-cols-[13rem_minmax(0,1fr)]">
                      <dt className="text-[15px] font-bold text-[#1a1a1a]">{item.name}</dt>
                      <dd className="text-[15px] leading-relaxed text-[#242424]">{item.text}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </section>
          );
        })}
      </div>
        )}
      </section>

      <div className="mt-4">
        <section aria-label="Incantesimi da paladino" className="border border-[#dedede] bg-white">
          <button
            type="button"
            aria-expanded={showSpells || q !== ""}
            aria-label={`${showSpells ? "Chiudi" : "Apri"} la sezione Incantesimi da paladino`}
            onClick={() => setShowSpells((v) => !v)}
            className="flex min-h-12 w-full items-center gap-2 px-3.5 py-2.5 text-left"
          >
            <span className="min-w-0 flex-1">
              <span className="ddb-cond block text-[16px] font-bold tracking-[0.04em] uppercase">
                Incantesimi da paladino ({visibleSpells.length})
              </span>
              <span className="block text-[13.5px] leading-snug text-[#444]">Tocca per {showSpells ? "chiudere" : "aprire"} l'elenco 1°–5° livello.</span>
            </span>
            <ChevronDown size={18} aria-hidden className={`shrink-0 text-[#555] transition-transform ${showSpells ? "rotate-180" : ""}`} />
          </button>
          {(showSpells || q !== "") && (
          <div className="border-t border-[#e7e7e7] px-3.5 py-3">
          <p className="mt-0.5 text-[13.5px] text-[#444]">
            Tutti gli incantesimi di 1°–5° livello: la scheda completa di ciascuno (tempo,
            gittata, componenti, durata ed effetto nel dettaglio) è nella scheda Incantesimi.
          </p>
          {[1, 2, 3, 4, 5].map((spellLevel) => {
            const spells = visibleSpells.filter((spell) => spell.level === spellLevel);
            if (spells.length === 0) return null;
            const locked = character.level < unlockAt(spellLevel);
            return (
              <div key={spellLevel} className="mt-3">
                <h3 className="border-b border-[#e3c7c3] pb-1 text-[14px] font-bold">
                  {spellLevel}° livello
                  <span className={`ml-2 font-semibold ${locked ? "text-[#b42318]" : "text-[#444]"}`}>
                    {locked ? `si sbloccano al livello ${unlockAt(spellLevel)} da paladino` : "sbloccati"}
                  </span>
                </h3>
                <ul className={locked ? "text-[#666]" : ""}>
                  {spells.map((spell) => (
                    <li key={spell.name} className="grid gap-x-4 border-b border-[#f0f0f0] py-1.5 last:border-b-0 sm:grid-cols-[13rem_minmax(0,1fr)]">
                      <span className="text-[15px] font-bold">
                        {spell.name}
                        {spell.concentration && <span className="ml-1.5 text-[12px] font-bold tracking-wide uppercase">conc.</span>}
                        {spell.ritual && <span className="ml-1.5 text-[12px] font-bold tracking-wide uppercase">rituale</span>}
                      </span>
                      <span className="text-[14.5px] leading-snug">
                        {spell.school} — {spell.summary}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
          <button
            type="button"
            onClick={onGoSheet}
            className="ddb-cond mt-3 inline-flex min-h-10 items-center gap-2 border border-[#b42318] px-4 py-1.5 text-[12px] font-bold tracking-wide text-[#b42318] uppercase hover:bg-[#b42318] hover:text-white"
          >
            Schede complete degli incantesimi, in scheda
          </button>
          </div>
          )}
        </section>

        {visibleSections.length === 0 && visibleSpells.length === 0 && (
          <p className="py-6 text-center text-[15px] text-[#444]">
            Nessuna regola o incantesimo corrisponde a «{shownQuery}».
          </p>
        )}
      </div>
      <footer className="mt-4 border border-[#dedede] bg-white px-3.5 py-3 text-[13.5px] leading-relaxed text-[#444]">
        <p>
          Quest'opera include materiale tratto dal System Reference Document 5.2.1
          ("SRD 5.2.1") di Wizards of the Coast LLC, disponibile all'indirizzo{" "}
          <a href="https://www.dndbeyond.com/srd" target="_blank" rel="noreferrer" className="font-semibold text-[#b42318] underline">
            https://www.dndbeyond.com/srd
          </a>
          . Il SRD 5.2.1 è concesso in licenza ai sensi della licenza di attribuzione 4.0
          Internazionale di Creative Commons, disponibile all'indirizzo{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/legalcode" target="_blank" rel="noreferrer" className="font-semibold text-[#b42318] underline">
            https://creativecommons.org/licenses/by/4.0/legalcode
          </a>
          .
        </p>
        <p className="mt-1.5">
          Il Manuale del Giocatore 2024 su Drive resta collegato qui sopra come riferimento
          secondario personale di Andrea.
        </p>
      </footer>
    </div>
  );
}
