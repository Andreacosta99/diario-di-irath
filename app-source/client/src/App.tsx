import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SafeAreaTopScrim } from "@hatch/space-sdk/client";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Dices,
  Eraser,
  Feather,
  Heart,
  ListOrdered,
  Map as MapIcon,
  NotebookPen,
  PenLine,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Shield,
  TrendingUp,
  Trash2,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import type { Actions } from "../../server/src/actions";
import { api, type ApiResponse } from "./api";
import iconImage from "./assets/irath-icona.jpg";
import portraitImage from "./assets/irath-ritratto.jpg";
import { ProgressionPage, type Character } from "./editable";
import { ManualPage } from "./manuale";
import { DiaryBackdrop, SchedaPage } from "./scheda";
import { DicePage } from "./dadi";
import { progressionFor } from "./paladin";

const FIELDS = actionFields<typeof Actions>();

type Diary = ApiResponse<typeof api, "getDiary">;
type Entry = Diary["entries"][number];
type DiaryState = Diary["state"];
type Kind = Entry["kind"];
type Theme = DiaryState["theme"];
type Page = "copertina" | "indice" | "irath" | "dadi" | "manuale" | "sessioni" | "lore" | "party" | "note" | "progressione";

const PAGES: { id: Page; title: string; icon: LucideIcon }[] = [
  { id: "copertina", title: "Copertina", icon: BookOpen },
  { id: "indice", title: "Indice", icon: ListOrdered },
  { id: "irath", title: "Scheda", icon: Shield },
  { id: "dadi", title: "Dadi digitali", icon: Dices },
  { id: "manuale", title: "Manuale", icon: BookOpen },
  { id: "sessioni", title: "Sessioni e recap", icon: Feather },
  { id: "lore", title: "Lore e luoghi", icon: MapIcon },
  { id: "party", title: "Personaggi e party", icon: Users },
  { id: "note", title: "Note e schizzi", icon: NotebookPen },
  { id: "progressione", title: "Progressione del Paladino", icon: TrendingUp },
];

const THEMES: { id: Theme; name: string; swatch: string }[] = [
  { id: "pergamena", name: "Classico", swatch: "linear-gradient(135deg,#efe2bf 55%,#7a1f2b 55%)" },
  { id: "cremisi", name: "Cremisi e oro", swatch: "linear-gradient(135deg,#571c26 55%,#c9a24d 55%)" },
  { id: "nero", name: "Nero draconico", swatch: "linear-gradient(135deg,#17120e 55%,#b13a48 55%)" },
];

export function App() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState<Page>("irath");
  const [notice, setNotice] = useState("");

  const diary = useQuery({ queryKey: ["diary"], queryFn: () => api.getDiary({}) });
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["diary"] });

  const saveEntry = useMutation({
    mutationFn: (payload: {
      id: number | null;
      kind: Kind;
      title: string;
      dateText: string;
      body: string;
      extra: string;
    }) => api.saveEntry(payload),
    onSuccess: () => setNotice("Voce salvata nel diario."),
    onError: () => setNotice("Non sono riuscito a salvare la voce. Riprova."),
    onSettled: invalidate,
  });

  const deleteEntry = useMutation({
    mutationFn: (id: number) => api.deleteEntry({ id }),
    onSuccess: () => setNotice("Voce eliminata."),
    onError: () => setNotice("Non sono riuscito a eliminare la voce. Riprova."),
    onSettled: invalidate,
  });

  const updateState = useMutation({
    mutationFn: (state: Omit<DiaryState, "sketchJson">) => api.updateState(state),
    onError: () => setNotice("Non sono riuscito a salvare. Riprova."),
    onSettled: invalidate,
  });

  const shortRest = useMutation({
    mutationFn: () => api.shortRest({}),
    onSuccess: (result) =>
      setNotice(
        result.channelRecovered
          ? "Riposo breve completato: recuperato 1 uso di Incanalare Divinità e ricaricate le cariche da riposo breve."
          : "Riposo breve completato: cariche da riposo breve ricaricate (Incanalare Divinità già al massimo).",
      ),
    onError: () => setNotice("Il riposo breve non è riuscito. Riprova."),
    onSettled: invalidate,
  });

  const longRest = useMutation({
    mutationFn: () => api.longRest({}),
    onSuccess: () => setNotice("Riposo lungo completato: risorse ripristinate."),
    onError: () => setNotice("Il riposo lungo non è riuscito. Riprova."),
    onSettled: invalidate,
  });

  const saveSketch = useMutation({
    mutationFn: (sketchJson: string) => api.saveSketch({ sketchJson }),
    onError: () => setNotice("Non sono riuscito a salvare lo schizzo. Riprova."),
    onSettled: invalidate,
  });

  const updateCharacter = useMutation({
    mutationFn: (character: Character) => api.updateCharacter({ character }),
    onSuccess: () => setNotice("Scheda salvata nel diario."),
    onError: () => setNotice("Non sono riuscito a salvare la scheda. Riprova."),
    onSettled: invalidate,
  });

  const saveCharacterFull = useMutation({
    mutationFn: async (payload: {
      character: Character;
      hp: { hpCurrent: number; hpMax: number; hpTemp: number };
    }) => {
      if (!diary.data) throw new Error("Diario non ancora aperto.");
      const { sketchJson: _sketch, ...rest } = diary.data.state;
      await api.updateState({ ...rest, ...payload.hp });
      return api.updateCharacter({ character: payload.character });
    },
    onSuccess: () => setNotice("Scheda salvata nel diario."),
    onError: () => setNotice("Non sono riuscito a salvare la scheda. Riprova."),
    onSettled: invalidate,
  });

  const data = diary.data;
  const theme: Theme = data?.state.theme ?? "pergamena";
  const pageIndex = PAGES.findIndex((p) => p.id === page);
  const currentPage = PAGES[pageIndex] ?? PAGES[0]!;
  const prevPage = pageIndex > 0 ? PAGES[pageIndex - 1] : undefined;
  const nextPage = pageIndex < PAGES.length - 1 ? PAGES[pageIndex + 1] : undefined;

  const patchState = (patch: Partial<Omit<DiaryState, "sketchJson">>) => {
    if (!data) return;
    const { sketchJson: _sketch, ...rest } = data.state;
    updateState.mutate({ ...rest, ...patch });
  };

  if (data && page === "irath") {
    const channelMax = progressionFor(data.character.level).channel;
    return (
      <div data-theme={theme}>
        <SafeAreaTopScrim backgroundColor="#262626" />
        <SchedaPage
          state={data.state}
          character={data.character}
          theme={theme}
          busy={updateState.isPending || longRest.isPending || shortRest.isPending}
          saving={updateCharacter.isPending || saveCharacterFull.isPending}
          notice={notice}
          onClearNotice={() => setNotice("")}
          onPatch={patchState}
          onShortRest={() => {
            if (channelMax === 0) {
              setNotice("Incanalare Divinità si sblocca al livello 3.");
              return;
            }
            shortRest.mutate();
          }}
          onLongRest={() => longRest.mutate()}
          onSaveCharacter={(character) => updateCharacter.mutate(character)}
          onSaveFull={(character, hp) => saveCharacterFull.mutate({ character, hp })}
          onGo={setPage}
          notesNode={
            <NotesPage
              entries={data.entries.filter((e) => e.kind === "note")}
              saving={saveEntry.isPending}
              onSave={(payload, onSuccess) => saveEntry.mutate(payload, { onSuccess })}
              onDelete={(id) => deleteEntry.mutate(id)}
              sketchJson={data.state.sketchJson}
              theme={theme}
              sketchSaving={saveSketch.isPending}
              onSaveSketch={(json, onSuccess) => saveSketch.mutate(json, { onSuccess })}
            />
          }
          extraNode={<></>}
        />
      </div>
    );
  }

  const darkButton =
    "ddb-cond inline-flex min-h-9 items-center justify-center gap-1 border border-[#8f1d14] bg-[#1c1c1c] px-1.5 py-1 text-[10.5px] font-bold tracking-[0.04em] whitespace-nowrap text-white uppercase hover:border-[#b42318] hover:bg-[#2e2e2e] disabled:opacity-40 min-[560px]:gap-1.5 min-[560px]:px-2.5 min-[560px]:text-[11.5px]";

  return (
    <div data-theme={theme} className="ddb-scope relative min-h-dvh-safe">
      <SafeAreaTopScrim backgroundColor="#262626" />
      <DiaryBackdrop theme={theme} />
      <div className="relative z-10">
        {/* Barra superiore antracite, come sulla scheda */}
        <header className="sticky top-0 z-20 bg-[#262626] shadow-[0_2px_8px_rgba(0,0,0,.5)]">
          <div className="mx-auto flex max-w-[1240px] items-center gap-x-3 px-3 py-2 sm:px-4">
            <img
              src={iconImage}
              alt={data ? `Icona di ${data.character.title.full}` : "Icona di Irath"}
              className="h-12 w-12 shrink-0 border border-[#8f1d14] object-cover object-[62%_18%]"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[19px] leading-tight font-medium text-white">
                {data ? data.character.title.full : "Diario di Irath"}
              </p>
              <p className="truncate text-[12.5px] leading-tight text-[#bdbdbd]">
                {currentPage.title}
                {data && (
                  <span className="hidden min-[520px]:inline">
                    {" "}· {data.character.className} {data.character.species} · Livello {data.character.level}
                  </span>
                )}
              </p>
            </div>
            <nav aria-label="Pagine del diario" className="flex shrink-0 items-center gap-1.5">
              <button type="button" aria-label="Scheda del personaggio" onClick={() => setPage("irath")} className={darkButton}>
                <Shield size={14} aria-hidden className="text-[#e0655a]" />
                <span className="max-[559px]:hidden">Scheda</span>
              </button>
              <button type="button" onClick={() => setPage("dadi")} className={darkButton}>
                <Dices size={14} aria-hidden className="text-[#e0655a]" /> Dadi
              </button>
              <button type="button" aria-label="Manuale consultabile" onClick={() => setPage("manuale")} className={darkButton}>
                <BookOpen size={14} aria-hidden className="text-[#e0655a]" />
                <span className="max-[559px]:hidden">Manuale</span>
              </button>
              <button type="button" aria-label="Indice del diario" onClick={() => setPage("indice")} className={darkButton}>
                <ListOrdered size={14} aria-hidden />
                <span className="max-[559px]:hidden">Indice</span>
              </button>
              <button
                type="button"
                aria-label={prevPage ? `Pagina precedente: ${prevPage.title}` : "Nessuna pagina precedente"}
                disabled={!prevPage}
                onClick={() => prevPage && setPage(prevPage.id)}
                className={`${darkButton} !px-2 max-[559px]:hidden`}
              >
                <ChevronLeft size={16} aria-hidden />
              </button>
              <button
                type="button"
                aria-label={nextPage ? `Pagina successiva: ${nextPage.title}` : "Nessuna pagina successiva"}
                disabled={!nextPage}
                onClick={() => nextPage && setPage(nextPage.id)}
                className={`${darkButton} !px-2 max-[559px]:hidden`}
              >
                <ChevronRight size={16} aria-hidden />
              </button>
            </nav>
          </div>
        </header>

        <div className="mx-auto w-full max-w-[1240px] px-2 pt-3.5 pb-24 sm:px-3.5">
          {notice && (
            <div role="status" className="ddb-panel mb-2 flex items-center justify-between gap-3 px-3 py-1.5 text-[14px]">
              <span>{notice}</span>
              <button
                type="button"
                aria-label="Chiudi avviso"
                onClick={() => setNotice("")}
                className="flex h-8 w-8 shrink-0 items-center justify-center"
              >
                <X size={16} aria-hidden />
              </button>
            </div>
          )}

        <main key={page} className={`ddb-panel page-in ${page === "manuale" || page === "progressione" ? "px-2 py-2.5 sm:px-3" : "px-3 py-4 sm:px-5"}`}>
          {diary.isPending && <p className="py-16 text-center text-[15px] text-[#6b6b6b]">Apro il diario…</p>}
          {diary.error && (
            <div className="py-16 text-center">
              <p className="text-[16px] font-semibold">Il diario non si apre.</p>
              <button
                type="button"
                onClick={() => diary.refetch()}
                className="ddb-cond mt-4 min-h-10 bg-[#b42318] px-5 py-2 text-[12.5px] font-bold tracking-wide text-white uppercase hover:bg-[#8f1d14]"
              >
                Riprova
              </button>
            </div>
          )}
          {data && page === "copertina" && <CoverPage character={data.character} onOpen={() => setPage("indice")} />}
          {data && page === "indice" && (
            <IndexPage
              entries={data.entries}
              state={data.state}
              character={data.character}
              onGo={setPage}
              onTheme={(t) => patchState({ theme: t })}
            />
          )}
          {data && page === "sessioni" && (
            <EntrySection
              kind="session"
              heading="Sessioni e recap"
              intro="La cronaca delle imprese del party, sessione dopo sessione."
              emptyTitle="Nessuna sessione ancora raccontata"
              emptyText="Quando la prossima sessione finisce, scrivi qui il recap: cosa è successo, chi avete incontrato e il momento che non vuoi dimenticare."
              addLabel="Scrivi la prima sessione"
              titleLabel="Titolo della sessione"
              titlePlaceholder="Es. La discesa nella cripta"
              extraLabel="Momenti memorabili"
              extraPlaceholder="La frase, il tiro di dado o la scena da ricordare…"
              extraAsBlock
              bodyLabel="Recap"
              bodyPlaceholder="Racconta la sessione…"
              showDate
              chronological
              entries={data.entries.filter((e) => e.kind === "session")}
              saving={saveEntry.isPending}
              onSave={(payload, onSuccess) => saveEntry.mutate(payload, { onSuccess })}
              onDelete={(id) => deleteEntry.mutate(id)}
            />
          )}
          {data && page === "lore" && (
            <EntrySection
              kind="lore"
              heading="Lore e luoghi"
              intro="Luoghi, fazioni, leggende e segreti scoperti lungo il cammino."
              emptyTitle="Le mappe sono ancora bianche"
              emptyText="Aggiungi il primo luogo o frammento di lore che il party ha scoperto, così non andrà perduto tra una sessione e l'altra."
              addLabel="Aggiungi la prima voce di lore"
              titleLabel="Nome del luogo o della voce"
              titlePlaceholder="Es. La torre sommersa"
              extraLabel="Tipo"
              extraPlaceholder="Luogo, fazione, leggenda, oggetto…"
              bodyLabel="Descrizione"
              bodyPlaceholder="Cosa sapete di questo luogo o di questa storia…"
              entries={data.entries.filter((e) => e.kind === "lore")}
              saving={saveEntry.isPending}
              onSave={(payload, onSuccess) => saveEntry.mutate(payload, { onSuccess })}
              onDelete={(id) => deleteEntry.mutate(id)}
            />
          )}
          {data && page === "party" && (
            <EntrySection
              kind="party"
              heading="Personaggi e party"
              intro="Compagni di viaggio e volti incontrati: chi sono e perché contano."
              emptyTitle="Irath viaggia ancora da solo, su queste pagine"
              emptyText="Aggiungi i compagni del party e i personaggi importanti incontrati in campagna."
              addLabel="Aggiungi il primo personaggio"
              titleLabel="Nome del personaggio"
              titlePlaceholder="Es. Nome del compagno"
              extraLabel="Ruolo o classe"
              extraPlaceholder="Es. Chierica del party, locandiere, rivale…"
              bodyLabel="Note"
              bodyPlaceholder="Aspetto, carattere, legami con Irath, promesse fatte…"
              entries={data.entries.filter((e) => e.kind === "party")}
              saving={saveEntry.isPending}
              onSave={(payload, onSuccess) => saveEntry.mutate(payload, { onSuccess })}
              onDelete={(id) => deleteEntry.mutate(id)}
            />
          )}
          {data && page === "note" && (
            <NotesPage
              entries={data.entries.filter((e) => e.kind === "note")}
              saving={saveEntry.isPending}
              onSave={(payload, onSuccess) => saveEntry.mutate(payload, { onSuccess })}
              onDelete={(id) => deleteEntry.mutate(id)}
              sketchJson={data.state.sketchJson}
              theme={theme}
              sketchSaving={saveSketch.isPending}
              onSaveSketch={(json, onSuccess) => saveSketch.mutate(json, { onSuccess })}
            />
          )}
          {data && page === "manuale" && (
            <ManualPage
              character={data.character}
              onGoSheet={() => setPage("irath")}
              onGoProgression={() => setPage("progressione")}
            />
          )}
          {data && page === "progressione" && <ProgressionPage character={data.character} />}
          {data && page === "dadi" && <DicePage character={data.character} />}
        </main>

        <footer className="mt-3 flex items-center justify-between gap-2 pb-safe">
          <button
            type="button"
            disabled={!prevPage}
            onClick={() => prevPage && setPage(prevPage.id)}
            className={darkButton}
          >
            <ChevronLeft size={15} aria-hidden />
            <span className="max-w-28 truncate min-[560px]:max-w-none">{prevPage ? prevPage.title : "Inizio"}</span>
          </button>
          {page !== "indice" && page !== "copertina" && (
            <button type="button" onClick={() => setPage("indice")} className={darkButton}>
              Torna all'indice
            </button>
          )}
          <button
            type="button"
            disabled={!nextPage}
            onClick={() => nextPage && setPage(nextPage.id)}
            className={darkButton}
          >
            <span className="max-w-28 truncate min-[560px]:max-w-none">{nextPage ? nextPage.title : "Fine"}</span>
            <ChevronRight size={15} aria-hidden />
          </button>
        </footer>
        </div>
      </div>
    </div>
  );
}

function Ornament() {
  return (
    <div aria-hidden className="my-4 flex items-center gap-3 text-[#b42318]">
      <span className="h-px flex-1 bg-[#e3c7c3]" />
      <span className="text-[10px]">◆</span>
      <span className="h-px flex-1 bg-[#e3c7c3]" />
    </div>
  );
}

function ChapterHeading({ title, intro }: { title: string; intro?: string }) {
  return (
    <div className="text-center">
      <h1 className="ddb-cond text-[21px] font-bold tracking-[0.06em] uppercase">
        {title}
      </h1>
      {intro && <p className="mx-auto mt-1 max-w-md text-[14px] text-[#6b6b6b]">{intro}</p>}
      <Ornament />
    </div>
  );
}

function CoverPage({ character, onOpen }: { character: Character; onOpen: () => void }) {
  return (
    <div className="text-center">
      <img
        src={portraitImage}
        alt={`${character.title.full}, draconide in armatura con spada luminosa e gemma solare nell'orbita`}
        className="mx-auto w-full max-w-64 border-[1.5px] border-[#b42318] shadow-[0_2px_10px_rgba(0,0,0,.25)] sm:max-w-sm"
      />
      <h1 className="ddb-cond mx-auto mt-4 max-w-md text-[24px] leading-tight font-bold tracking-[0.04em] text-[#8f1d14] uppercase">
        {character.title.full}
      </h1>
      <p className="mx-auto mt-1 max-w-md text-[15px] text-[#555]">
        {character.name} · {character.className} {character.species} di {character.level}° livello
        — diario di campagna di Andrea: cronache, lore e appunti del paladino draconide.
      </p>
      <button
        type="button"
        onClick={onOpen}
        className="ddb-cond mt-4 inline-flex min-h-11 items-center gap-2 bg-[#b42318] px-7 py-2.5 text-[13px] font-bold tracking-[0.08em] text-white uppercase hover:bg-[#8f1d14]"
      >
        <BookOpen size={19} aria-hidden /> Apri il diario
      </button>
    </div>
  );
}

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];

function IndexPage({
  entries,
  state,
  character,
  onGo,
  onTheme,
}: {
  entries: Entry[];
  state: DiaryState;
  character: Character;
  onGo: (page: Page) => void;
  onTheme: (theme: Theme) => void;
}) {
  const count = (kind: Kind) => entries.filter((e) => e.kind === kind).length;
  const chapters: { page: Page; title: string; detail: string }[] = [
    {
      page: "irath",
      title: character.title.full,
      detail: `${character.name} · ${character.species} · ${character.className} di ${character.level}° livello · scheda del personaggio`,
    },
    {
      page: "dadi",
      title: "Dadi digitali",
      detail: "d4, d6, d8, d10, d12, d20 e d100 con vantaggio, modificatori e tiri rapidi",
    },
    {
      page: "manuale",
      title: "Manuale",
      detail: "SRD 5.2.1 in italiano da leggere qui, con segnalibri e indice per capitoli, più regole rapide e Manuale del Giocatore 2024 su Drive",
    },
    {
      page: "sessioni",
      title: "Sessioni e recap",
      detail: count("session") === 0 ? "Nessuna sessione ancora" : `${count("session")} ${count("session") === 1 ? "sessione raccontata" : "sessioni raccontate"}`,
    },
    {
      page: "lore",
      title: "Lore e luoghi",
      detail: count("lore") === 0 ? "Nessuna voce ancora" : `${count("lore")} ${count("lore") === 1 ? "voce" : "voci"}`,
    },
    {
      page: "party",
      title: "Personaggi e party",
      detail: count("party") === 0 ? "Nessun personaggio ancora" : `${count("party")} ${count("party") === 1 ? "personaggio" : "personaggi"}`,
    },
    {
      page: "note",
      title: "Note e schizzi",
      detail: count("note") === 0 ? "Pagine bianche da riempire" : `${count("note")} ${count("note") === 1 ? "nota" : "note"} e la pagina schizzi`,
    },
    {
      page: "progressione",
      title: "Progressione del Paladino",
      detail: `Privilegi e slot dal livello 1 al 20 · ora livello ${character.level}`,
    },
  ];

  return (
    <div>
      <ChapterHeading title="Indice" intro="Le pagine del diario di Irath." />
      <nav aria-label="Capitoli del diario">
        <ol className="divide-y divide-[#e7e7e7]">
          {chapters.map((chapter, i) => (
            <li key={chapter.page}>
              <button
                type="button"
                onClick={() => onGo(chapter.page)}
                className="flex w-full items-baseline gap-4 px-1 py-3 text-left hover:bg-[#faf6f5]"
              >
                <span className="ddb-cond w-10 shrink-0 text-center text-[16px] font-bold text-[#b42318]">
                  {ROMAN[i]}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[17px] font-semibold">
                    {chapter.title}
                  </span>
                  <span className="block text-[13.5px] text-[#6b6b6b]">{chapter.detail}</span>
                </span>
                <span aria-hidden className="hidden flex-1 border-b border-dotted border-[#d9d9d9] sm:block" />
                <ChevronRight size={18} aria-hidden className="shrink-0 self-center text-[#b42318]" />
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <Ornament />

      <div className="text-center">
        <p className="ddb-cond flex flex-wrap items-center justify-center gap-2 text-[14px] font-bold tracking-[0.05em] uppercase">
          <Heart size={16} aria-hidden className="text-[#b42318]" />
          PF {state.hpCurrent}/{state.hpMax}
          {state.hpTemp > 0 && <> (+{state.hpTemp} temp.)</>}
          <span aria-hidden className="text-[#b42318]">·</span>
          Slot{" "}
          {[state.slots1, state.slots2, state.slots3, state.slots4, state.slots5]
            .map((n, i) => (progressionFor(character.level).slots[i] ?? 0) > 0 ? `${n}×${i + 1}°` : null)
            .filter(Boolean)
            .join(" · ")}
        </p>
        <button
          type="button"
          onClick={() => onGo("irath")}
          className="mt-2 min-h-9 text-[14px] font-semibold text-[#b42318] underline underline-offset-4"
        >
          Apri la scheda del personaggio
        </button>
      </div>

      <Ornament />

      <div>
        <h2 className="ddb-cond text-center text-[15px] font-bold tracking-[0.06em] uppercase">
          Sfondo del diario
        </h2>
        <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3" role="group" aria-label="Tema del diario">
          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={state.theme === t.id}
              onClick={() => onTheme(t.id)}
              className={`rounded border px-2 py-3 text-center ${
                state.theme === t.id
                  ? "border-[#b42318] bg-[#faf0ef]"
                  : "border-[#dedede] hover:border-[#c9a49e]"
              }`}
            >
              <span
                aria-hidden
                className="mx-auto block h-10 w-10 rounded-full border border-[#ccc]"
                style={{ background: t.swatch }}
              />
              <span className="ddb-cond mt-2 block text-[12.5px] font-bold tracking-wide uppercase">
                {t.name}
              </span>
              {state.theme === t.id && (
                <span className="mt-0.5 flex items-center justify-center gap-1 text-[12.5px] text-[#6b6b6b]">
                  <Check size={13} aria-hidden /> in uso
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

type EntryPayload = {
  id: number | null;
  kind: Kind;
  title: string;
  dateText: string;
  body: string;
  extra: string;
};

function formatDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return value;
  const [, y = "1970", m = "1", d = "1"] = match;
  return new Date(Number(y), Number(m) - 1, Number(d)).toLocaleDateString("it-IT", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function EntrySection({
  kind,
  heading,
  intro,
  emptyTitle,
  emptyText,
  addLabel,
  titleLabel,
  titlePlaceholder,
  extraLabel,
  extraPlaceholder,
  extraAsBlock = false,
  bodyLabel,
  bodyPlaceholder,
  showDate = false,
  chronological = false,
  entries,
  saving,
  onSave,
  onDelete,
}: {
  kind: Kind;
  heading?: string;
  intro?: string;
  emptyTitle: string;
  emptyText: string;
  addLabel: string;
  titleLabel: string;
  titlePlaceholder: string;
  extraLabel?: string;
  extraPlaceholder?: string;
  extraAsBlock?: boolean;
  bodyLabel: string;
  bodyPlaceholder: string;
  showDate?: boolean;
  chronological?: boolean;
  entries: Entry[];
  saving: boolean;
  onSave: (payload: EntryPayload, onSuccess: () => void) => void;
  onDelete: (id: number) => void;
}) {
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const [title, setTitle] = useState("");
  const [dateText, setDateText] = useState("");
  const [body, setBody] = useState("");
  const [extra, setExtra] = useState("");
  const [formError, setFormError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);
  const [query, setQuery] = useState("");

  const visibleEntries = (() => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? entries.filter((e) =>
          `${e.title} ${e.body} ${e.extra} ${e.dateText}`.toLowerCase().includes(q),
        )
      : entries;
    if (!chronological) return filtered;
    // Cronologico crescente: le voci senza data (domande aperte) per prime.
    return [...filtered].sort((a, b) => {
      const ka = /^\d{4}-\d{2}-\d{2}$/.test(a.dateText) ? a.dateText : "";
      const kb = /^\d{4}-\d{2}-\d{2}$/.test(b.dateText) ? b.dateText : "";
      return ka.localeCompare(kb) || a.id - b.id;
    });
  })();

  const startNew = () => {
    setEditing("new");
    setTitle("");
    setDateText(showDate ? new Date().toISOString().slice(0, 10) : "");
    setBody("");
    setExtra("");
    setFormError("");
  };

  const startEdit = (entry: Entry) => {
    setEditing(entry.id);
    setTitle(entry.title);
    setDateText(entry.dateText);
    setBody(entry.body);
    setExtra(entry.extra);
    setFormError("");
    setConfirmDelete(null);
  };

  const submit = () => {
    if (!title.trim()) {
      setFormError("Serve un titolo per salvare questa voce.");
      return;
    }
    onSave(
      {
        id: editing === "new" ? null : editing,
        kind,
        title: title.trim(),
        dateText,
        body,
        extra: extra.trim(),
      },
      () => setEditing(null),
    );
  };

  const inputClass =
    "w-full rounded-[3px] border border-[#d9d9d9] bg-white px-3 py-2 text-[15px] text-[#242424] outline-none placeholder:text-[#9a9a9a] focus:border-[#b42318]";
  const labelClass = "ddb-label block !text-[11px]";

  return (
    <div>
      {heading && <ChapterHeading title={heading} intro={intro} />}

      {entries.length > 3 && editing === null && (
        <div className="mx-auto mb-4 max-w-md">
          <label className="relative block">
            <Search size={16} aria-hidden className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-[#9a9a9a]" />
            <input
              type="search"
              aria-label={kind === "session" ? "Cerca nei riassunti delle sessioni" : "Cerca in questa sezione"}
              placeholder={kind === "session" ? "Cerca nei riassunti (luogo, nome, evento)…" : "Cerca in questa sezione…"}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-[3px] border border-[#d9d9d9] bg-white py-2 pr-3 pl-9 text-[15px] outline-none placeholder:text-[#9a9a9a] focus:border-[#b42318]"
            />
          </label>
          <p className="mt-1 text-center text-[13px] text-[#6b6b6b]" role="status">
            {visibleEntries.length} {visibleEntries.length === 1 ? "voce" : "voci"}
            {chronological ? " in ordine cronologico" : ""}
            {query.trim() ? ` per «${query.trim()}»` : ""}
          </p>
        </div>
      )}

      {editing === null && (
        <div className="mb-5 text-center">
          <button
            type="button"
            onClick={startNew}
            className="ddb-cond inline-flex min-h-10 items-center gap-2 bg-[#b42318] px-6 py-2 text-[12.5px] font-bold tracking-[0.07em] text-white uppercase hover:bg-[#8f1d14]"
          >
            <Plus size={18} aria-hidden /> {entries.length === 0 ? addLabel : "Aggiungi una voce"}
          </button>
        </div>
      )}

      {editing !== null && (
        <form
          className="mb-6 rounded border border-[#e3c7c3] bg-[#fdf9f8] px-3 py-3.5 sm:px-4"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <h2 className="ddb-cond text-[16px] font-bold tracking-[0.05em] uppercase">
            {editing === "new" ? addLabel : "Modifica la voce"}
          </h2>
          <div className="mt-4 space-y-4">
            <div>
              <label htmlFor={`${kind}-title`} className={labelClass}>{titleLabel}</label>
              <input
                {...FIELDS.saveEntry.title}
                id={`${kind}-title`}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={titlePlaceholder}
                className={`${inputClass} mt-1`}
              />
            </div>
            {showDate && (
              <div>
                <label htmlFor={`${kind}-date`} className={labelClass}>Data della sessione</label>
                <input
                  id={`${kind}-date`}
                  type="date"
                  value={dateText}
                  onChange={(e) => setDateText(e.target.value)}
                  className={`${inputClass} mt-1 max-w-56`}
                />
              </div>
            )}
            {extraLabel && !extraAsBlock && (
              <div>
                <label htmlFor={`${kind}-extra`} className={labelClass}>{extraLabel}</label>
                <input
                  {...FIELDS.saveEntry.extra}
                  id={`${kind}-extra`}
                  value={extra}
                  onChange={(e) => setExtra(e.target.value)}
                  placeholder={extraPlaceholder}
                  className={`${inputClass} mt-1`}
                />
              </div>
            )}
            <div>
              <label htmlFor={`${kind}-body`} className={labelClass}>{bodyLabel}</label>
              <textarea
                {...FIELDS.saveEntry.body}
                id={`${kind}-body`}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder={bodyPlaceholder}
                rows={7}
                className={`${inputClass} mt-1 leading-relaxed`}
              />
            </div>
            {extraLabel && extraAsBlock && (
              <div>
                <label htmlFor={`${kind}-extra`} className={labelClass}>{extraLabel}</label>
                <textarea
                  {...FIELDS.saveEntry.extra}
                  id={`${kind}-extra`}
                  value={extra}
                  onChange={(e) => setExtra(e.target.value)}
                  placeholder={extraPlaceholder}
                  rows={3}
                  className={`${inputClass} mt-1`}
                />
              </div>
            )}
          </div>
          {formError && (
            <p role="alert" className="mt-3 text-[14px] font-semibold text-[#b42318]">
              {formError}
            </p>
          )}
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={saving}
              className="ddb-cond inline-flex min-h-10 items-center gap-2 bg-[#b42318] px-6 py-2 text-[12px] font-bold tracking-[0.07em] text-white uppercase hover:bg-[#8f1d14] disabled:opacity-50"
            >
              <Check size={16} aria-hidden /> {saving ? "Salvo…" : "Salva nel diario"}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="ddb-cond min-h-10 border border-[#ccc] bg-white px-5 py-2 text-[12px] font-bold tracking-[0.07em] uppercase hover:border-[#b42318] hover:text-[#b42318]"
            >
              Annulla
            </button>
          </div>
        </form>
      )}

      {entries.length === 0 && editing === null && (
        <div className="mx-auto max-w-md py-7 text-center">
          <Feather size={28} aria-hidden className="mx-auto text-[#b42318]" />
          <h2 className="ddb-cond mt-3 text-[18px] font-bold tracking-[0.05em] uppercase">{emptyTitle}</h2>
          <p className="mt-2 text-[14.5px] leading-relaxed text-[#6b6b6b]">{emptyText}</p>
        </div>
      )}

      {entries.length > 0 && visibleEntries.length === 0 && editing === null && (
        <p className="py-6 text-center text-[15px] text-[#6b6b6b]">
          Nessuna voce corrisponde alla ricerca «{query.trim()}».
        </p>
      )}

      <div className="space-y-6">
        {visibleEntries.map((entry) => (
          <article key={entry.id} className="border-b border-[#e7e7e7] pb-5 last:border-b-0">
            <h2 className="flex items-center gap-2.5 text-[19px] font-semibold">
              {kind === "party" && /^irath/i.test(entry.title) && (
                <img
                  src={iconImage}
                  alt="Icona di Irath"
                  className="h-12 w-12 shrink-0 border border-[#8f1d14] object-cover object-[62%_18%]"
                />
              )}
              <span>{entry.title}</span>
            </h2>
            {(entry.dateText || (entry.extra && !extraAsBlock)) && (
              <p className="mt-0.5 text-[13px] font-semibold tracking-wide text-[#6b6b6b] uppercase">
                {[entry.dateText ? formatDate(entry.dateText) : chronological ? "Prima del 25 marzo 2026" : "", entry.extra && !extraAsBlock ? entry.extra : ""]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            )}
            {entry.body && (
              <p className="mt-2 text-[15px] leading-relaxed whitespace-pre-wrap">{entry.body}</p>
            )}
            {entry.extra && extraAsBlock && (
              <div className="mt-3 rounded border border-[#e3c7c3] bg-[#fdf9f8] px-3.5 py-2.5">
                <h3 className="ddb-label !text-[11px] !text-[#b42318]">
                  Momenti memorabili
                </h3>
                <p className="mt-1 text-[15px] whitespace-pre-wrap">{entry.extra}</p>
              </div>
            )}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => startEdit(entry)}
                className="ddb-cond inline-flex min-h-9 items-center gap-1.5 border border-[#ccc] bg-white px-3.5 py-1.5 text-[11.5px] font-bold tracking-[0.06em] uppercase hover:border-[#b42318] hover:text-[#b42318]"
              >
                <Pencil size={14} aria-hidden /> Modifica
              </button>
              {confirmDelete === entry.id ? (
                <>
                  <span className="text-[14px] font-semibold">Eliminare davvero «{entry.title}»?</span>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmDelete(null);
                      onDelete(entry.id);
                    }}
                    className="ddb-cond min-h-9 bg-[#b42318] px-4 py-1.5 text-[11.5px] font-bold tracking-[0.06em] text-white uppercase hover:bg-[#8f1d14]"
                  >
                    Sì, elimina
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(null)}
                    className="ddb-cond min-h-9 border border-[#ccc] bg-white px-4 py-1.5 text-[11.5px] font-bold tracking-[0.06em] uppercase hover:border-[#b42318] hover:text-[#b42318]"
                  >
                    Annulla
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(entry.id)}
                  className="ddb-cond inline-flex min-h-9 items-center gap-1.5 border border-[#ccc] bg-white px-3.5 py-1.5 text-[11.5px] font-bold tracking-[0.06em] uppercase hover:border-[#b42318] hover:text-[#b42318]"
                >
                  <Trash2 size={14} aria-hidden /> Elimina
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function NotesPage({
  entries,
  saving,
  onSave,
  onDelete,
  sketchJson,
  theme,
  sketchSaving,
  onSaveSketch,
}: {
  entries: Entry[];
  saving: boolean;
  onSave: (payload: EntryPayload, onSuccess: () => void) => void;
  onDelete: (id: number) => void;
  sketchJson: string;
  theme: Theme;
  sketchSaving: boolean;
  onSaveSketch: (json: string, onSuccess: () => void) => void;
}) {
  const [tab, setTab] = useState<"note" | "schizzi">("note");
  return (
    <div>
      <ChapterHeading title="Note e schizzi" intro="Appunti liberi e disegni a mano: mappe, simboli, idee." />
      <div className="mb-5 flex justify-center gap-1.5" role="group" aria-label="Note scritte o schizzi">
        <button
          type="button"
          aria-pressed={tab === "note"}
          onClick={() => setTab("note")}
          className={`ddb-cond inline-flex min-h-9 items-center gap-1.5 rounded-sm px-3 py-1.5 text-[11.5px] font-bold tracking-[0.05em] uppercase ${
            tab === "note" ? "bg-[#b42318] text-white" : "bg-[#eeeeee] text-[#555] hover:bg-[#e2e2e2]"
          }`}
        >
          <NotebookPen size={16} aria-hidden /> Note scritte
        </button>
        <button
          type="button"
          aria-pressed={tab === "schizzi"}
          onClick={() => setTab("schizzi")}
          className={`ddb-cond inline-flex min-h-9 items-center gap-1.5 rounded-sm px-3 py-1.5 text-[11.5px] font-bold tracking-[0.05em] uppercase ${
            tab === "schizzi" ? "bg-[#b42318] text-white" : "bg-[#eeeeee] text-[#555] hover:bg-[#e2e2e2]"
          }`}
        >
          <PenLine size={16} aria-hidden /> Pagina schizzi
        </button>
      </div>
      {tab === "note" ? (
        <EntrySection
          kind="note"
          emptyTitle="Nessuna nota ancora"
          emptyText="Scrivi qui idee, indizi, nomi da ricordare e tutto ciò che non deve andare perduto tra una sessione e l'altra."
          addLabel="Scrivi la prima nota"
          titleLabel="Titolo della nota"
          titlePlaceholder="Es. Indizi sulla cripta"
          bodyLabel="Nota"
          bodyPlaceholder="Scrivi liberamente…"
          entries={entries}
          saving={saving}
          onSave={onSave}
          onDelete={onDelete}
        />
      ) : (
        <SketchPad
          initialJson={sketchJson}
          theme={theme}
          saving={sketchSaving}
          onSave={onSaveSketch}
        />
      )}
    </div>
  );
}

type Stroke = {
  tool: "pen" | "eraser";
  color: string;
  width: number;
  points: [number, number][];
};

const INK_COLORS = [
  { name: "Inchiostro", value: "#2b2016" },
  { name: "Cremisi", value: "#8e2434" },
  { name: "Oro", value: "#96702c" },
  { name: "Grigio", value: "#6b6b6b" },
];

function parseStrokes(json: string): Stroke[] {
  try {
    const parsed: unknown = JSON.parse(json);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (s): s is Stroke =>
        typeof s === "object" &&
        s !== null &&
        Array.isArray((s as Stroke).points),
    );
  } catch {
    return [];
  }
}

function SketchPad({
  initialJson,
  theme,
  saving,
  onSave,
}: {
  initialJson: string;
  theme: Theme;
  saving: boolean;
  onSave: (json: string, onSuccess: () => void) => void;
}) {
  void theme;
  const [strokes, setStrokes] = useState<Stroke[]>(() => parseStrokes(initialJson));
  const [tool, setTool] = useState<"pen" | "eraser">("pen");
  const [color, setColor] = useState("#2b2016");
  const [width, setWidth] = useState(4);
  const [status, setStatus] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const drawingRef = useRef<Stroke | null>(null);
  const [canvasWidth, setCanvasWidth] = useState(600);
  const canvasHeight = 440;

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const observer = new ResizeObserver(() => setCanvasWidth(wrap.clientWidth));
    observer.observe(wrap);
    setCanvasWidth(wrap.clientWidth);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(canvasWidth * dpr);
    canvas.height = Math.round(canvasHeight * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const stroke of strokes) {
      ctx.globalCompositeOperation = stroke.tool === "eraser" ? "destination-out" : "source-over";
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = stroke.tool === "eraser" ? stroke.width * 4 : stroke.width;
      ctx.beginPath();
      stroke.points.forEach(([x, y], i) => {
        const px = x * canvasWidth;
        const py = y * canvasHeight;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      if (stroke.points.length === 1) {
        const [x = 0, y = 0] = stroke.points[0] ?? [];
        ctx.lineTo(x * canvasWidth + 0.1, y * canvasHeight + 0.1);
      }
      ctx.stroke();
    }
    ctx.globalCompositeOperation = "source-over";
  }, [strokes, canvasWidth]);

  const persist = (next: Stroke[]) => {
    setStatus("Salvo lo schizzo…");
    onSave(JSON.stringify(next), () => setStatus("Schizzo salvato nel diario."));
  };

  const pointFromEvent = (e: React.PointerEvent<HTMLCanvasElement>): [number, number] => {
    const rect = e.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
      Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)),
    ];
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-pressed={tool === "pen"}
          onClick={() => setTool("pen")}
          className={`ddb-cond inline-flex min-h-9 items-center gap-1.5 rounded-sm px-3 py-1.5 text-[11.5px] font-bold tracking-[0.05em] uppercase ${
            tool === "pen" ? "bg-[#b42318] text-white" : "bg-[#eeeeee] text-[#555] hover:bg-[#e2e2e2]"
          }`}
        >
          <PenLine size={15} aria-hidden /> Penna
        </button>
        <button
          type="button"
          aria-pressed={tool === "eraser"}
          onClick={() => setTool("eraser")}
          className={`ddb-cond inline-flex min-h-9 items-center gap-1.5 rounded-sm px-3 py-1.5 text-[11.5px] font-bold tracking-[0.05em] uppercase ${
            tool === "eraser" ? "bg-[#b42318] text-white" : "bg-[#eeeeee] text-[#555] hover:bg-[#e2e2e2]"
          }`}
        >
          <Eraser size={15} aria-hidden /> Gomma
        </button>
        <div className="flex items-center gap-1.5" role="group" aria-label="Colore dell'inchiostro">
          {INK_COLORS.map((c) => (
            <button
              key={c.value}
              type="button"
              aria-label={`Inchiostro ${c.name}`}
              aria-pressed={color === c.value}
              onClick={() => {
                setColor(c.value);
                setTool("pen");
              }}
              className={`h-9 w-9 rounded-sm border-2 ${color === c.value ? "border-[#b42318]" : "border-[#d9d9d9]"}`}
              style={{ background: c.value }}
            />
          ))}
        </div>
        <div className="flex items-center gap-1.5" role="group" aria-label="Spessore del tratto">
          {[
            { name: "Sottile", value: 2 },
            { name: "Media", value: 4 },
            { name: "Spessa", value: 8 },
          ].map((w) => (
            <button
              key={w.value}
              type="button"
              aria-label={`Penna ${w.name.toLowerCase()}`}
              aria-pressed={width === w.value}
              onClick={() => setWidth(w.value)}
              className={`ddb-cond min-h-9 rounded-sm px-3 py-1.5 text-[11.5px] font-bold tracking-[0.05em] uppercase ${
                width === w.value ? "bg-[#b42318] text-white" : "bg-[#eeeeee] text-[#555] hover:bg-[#e2e2e2]"
              }`}
            >
              {w.name}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={wrapRef}
        className="mt-3 overflow-hidden rounded border border-[#d9d9d9] bg-white"
      >
        <canvas
          ref={canvasRef}
          aria-label="Pagina schizzi: disegna con il dito o con il mouse"
          role="img"
          style={{ width: "100%", height: canvasHeight, touchAction: "none", display: "block" }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            const stroke: Stroke = { tool, color, width, points: [pointFromEvent(e)] };
            drawingRef.current = stroke;
            setStrokes((prev) => [...prev, stroke]);
          }}
          onPointerMove={(e) => {
            const current = drawingRef.current;
            if (!current) return;
            current.points.push(pointFromEvent(e));
            setStrokes((prev) => [...prev]);
          }}
          onPointerUp={() => {
            if (!drawingRef.current) return;
            drawingRef.current = null;
            setStrokes((prev) => {
              persist(prev);
              return prev;
            });
          }}
          onPointerCancel={() => {
            drawingRef.current = null;
          }}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={saving}
          onClick={() => persist(strokes)}
          className="ddb-cond inline-flex min-h-9 items-center gap-1.5 bg-[#b42318] px-5 py-2 text-[11.5px] font-bold tracking-[0.06em] text-white uppercase hover:bg-[#8f1d14] disabled:opacity-50"
        >
          <Check size={15} aria-hidden /> Salva schizzo
        </button>
        <button
          type="button"
          disabled={strokes.length === 0}
          onClick={() => {
            const next = strokes.slice(0, -1);
            setStrokes(next);
            persist(next);
          }}
          className="ddb-cond inline-flex min-h-9 items-center gap-1.5 border border-[#ccc] bg-white px-4 py-2 text-[11.5px] font-bold tracking-[0.06em] uppercase hover:border-[#b42318] hover:text-[#b42318] disabled:opacity-40"
        >
          <RotateCcw size={15} aria-hidden /> Annulla ultimo tratto
        </button>
        {confirmClear ? (
          <>
            <span className="text-[14px] font-semibold">Cancellare tutto lo schizzo?</span>
            <button
              type="button"
              onClick={() => {
                setConfirmClear(false);
                setStrokes([]);
                persist([]);
              }}
              className="ddb-cond min-h-9 bg-[#b42318] px-4 py-2 text-[11.5px] font-bold tracking-[0.06em] text-white uppercase hover:bg-[#8f1d14]"
            >
              Sì, cancella
            </button>
            <button
              type="button"
              onClick={() => setConfirmClear(false)}
              className="ddb-cond min-h-9 border border-[#ccc] bg-white px-4 py-2 text-[11.5px] font-bold tracking-[0.06em] uppercase hover:border-[#b42318] hover:text-[#b42318]"
            >
              Annulla
            </button>
          </>
        ) : (
          <button
            type="button"
            disabled={strokes.length === 0}
            onClick={() => setConfirmClear(true)}
            className="ddb-cond inline-flex min-h-9 items-center gap-1.5 border border-[#ccc] bg-white px-4 py-2 text-[11.5px] font-bold tracking-[0.06em] uppercase hover:border-[#b42318] hover:text-[#b42318] disabled:opacity-40"
          >
            <Trash2 size={15} aria-hidden /> Cancella tutto
          </button>
        )}
        {status && (
          <span role="status" className="text-[13.5px] text-[#6b6b6b]">
            {status}
          </span>
        )}
      </div>
      <p className="mt-2.5 text-[13.5px] text-[#6b6b6b]">
        Disegna con il dito o con il mouse: lo schizzo si salva da solo quando sollevi la penna.
      </p>
    </div>
  );
}
