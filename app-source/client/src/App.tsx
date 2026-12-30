import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SafeAreaTopScrim, fileToBase64 } from "@hatch/space-sdk/client";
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
  ImagePlus,
  Map as MapIcon,
  Minus,
  NotebookPen,
  PenLine,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Shield,
  TrendingUp,
  Trash2, X,
  type LucideIcon
} from "lucide-react";
import type { Actions } from "../../server/src/actions";
import { api, type ApiResponse } from "./api";
import iconImage from "./assets/irath-icona.jpg";
import portraitImage from "./assets/irath-ritratto.jpg";
import { ProgressionPage, SearchFilterHeading, type Character } from "./editable";
import { ManualPage } from "./manuale";
import { DiaryBackdrop, SchedaPage, type SchedaTabId } from "./scheda";
import { downloadSchedaPdf } from "./export-pdf";
import { DicePage } from "./dadi";
/* Modalità sessione rimossa per ora su richiesta di Andrea (2026-12-29):
   il componente resta in sessione.tsx, basta ripristinare import, voce
   nell'Indice e blocco di rendering per riattivarla. Recap intatti. */
import { PodcastSection } from "./podcast";
import { TopBar, type NavPage } from "./topbar";
import mappaSonno from "./assets/mappa-sonno-del-drago.jpg";
import mappaVeridiana from "./assets/mappa-veridiana.jpg";
import mappaZahar from "./assets/mappa-zahar.jpg";
import mappaGlacis from "./assets/mappa-glacis-oros-vulk.jpg";
import { progressionFor } from "./paladin";
import grimorioVideo from "./assets/grimorio-apertura.mp4";
import grimorioPoster from "./assets/grimorio-poster.jpg";

const FIELDS = actionFields<typeof Actions>();

type Diary = ApiResponse<typeof api, "getDiary">;
type Entry = Diary["entries"][number];
type DiaryState = Diary["state"];
type Kind = Entry["kind"];
type Theme = DiaryState["theme"];
type Page = "copertina" | "indice" | "diario" | "irath" | "manuale" | "dadi" | "extra" | "sessione";
type DiarioSection = "storia" | "sessioni" | "lore" | "party" | "note" | "podcast";
/** Bozza di nuova sessione non ancora salvata (vedi newSession in App). */
type SessionDraft = { nonce: number; title: string; dateText: string; body: string };
type ExtraSection = "progressione" | "backup";

// Le 5 sezioni dell'indice, in quest'ordine. Copertina e Indice sono pagine
// di servizio: tutto il resto vive dentro Diario, Scheda ed Extra.
const PAGES: { id: Page; title: string; icon: LucideIcon }[] = [
  { id: "diario", title: "Diario", icon: Feather },
  { id: "irath", title: "Scheda", icon: Shield },
  { id: "manuale", title: "Manuale", icon: BookOpen },
  { id: "dadi", title: "Dadi", icon: Dices },
  { id: "extra", title: "Extra", icon: TrendingUp },
];
const PAGE_TITLES: Record<Page, string> = {
  copertina: "Copertina",
  indice: "Indice",
  diario: "Diario",
  irath: "Scheda",
  manuale: "Manuale",
  dadi: "Dadi digitali",
  extra: "Extra",
  sessione: "Modalità sessione",
};

const THEMES: { id: Theme; name: string; swatch: string }[] = [
  { id: "pergamena", name: "Classico", swatch: "linear-gradient(135deg,#efe2bf 55%,#7a1f2b 55%)" },
  { id: "cremisi", name: "Cremisi e oro", swatch: "linear-gradient(135deg,#571c26 55%,#c9a24d 55%)" },
  { id: "nero", name: "Nero draconico", swatch: "linear-gradient(135deg,#17120e 55%,#b13a48 55%)" },
];

// Mappe illustrate originali per i luoghi chiave (2026-12-27): mostrate nelle
// voci Lore finché Andrea non carica una sua mappa, che ha sempre precedenza.
const BUNDLED_MAPS: { match: RegExp; src: string; caption: string }[] = [
  { match: /sonno del drago/i, src: mappaSonno, caption: "Mappa illustrata di Sonno del Drago" },
  { match: /veridiana|foresta di smeraldo/i, src: mappaVeridiana, caption: "Mappa illustrata di Veridiana e della Foresta di Smeraldo" },
  { match: /^zahar$/i, src: mappaZahar, caption: "Mappa illustrata di Zahar" },
  { match: /distesa di glacis|oros vulk/i, src: mappaGlacis, caption: "Mappa illustrata della Distesa di Glacis e di Oros Vulk" },
];
function bundledMapFor(title: string) {
  return BUNDLED_MAPS.find((m) => m.match.test(title));
}

/* Apertura grimorio (video approvato da Andrea il 2026-12-29): autoplay muto,
   una volta per sessione, tap/click per saltare, poi scheda normale. */
function AperturaGrimorio({ onDone }: { onDone: () => void }) {
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    const prevOverflowX = document.documentElement.style.overflowX;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflowX = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
      document.documentElement.style.overflowX = prevOverflowX;
    };
  }, []);
  const finish = () => {
    if (leaving) return;
    setLeaving(true);
    window.setTimeout(onDone, 620);
  };
  return (
    <div
      role="button"
      aria-label="Animazione di apertura del grimorio: tocca per saltare"
      onClick={finish}
      className="fixed inset-0 z-[100] h-[100dvh] w-[100dvw] overflow-hidden bg-[#120b06] transition-opacity duration-[600ms]"
      style={{ opacity: leaving ? 0 : 1, pointerEvents: leaving ? "none" : "auto" }}
    >
      <video
        src={grimorioVideo}
        poster={grimorioPoster}
        autoPlay
        muted
        playsInline
        preload="auto"
        onEnded={finish}
        onError={finish}
        className="absolute inset-0 h-full w-full object-contain"
      />
      <span className="absolute right-4 bottom-6 rounded-full border border-[#c9a24d]/60 bg-black/50 px-3 py-1 text-[12px] text-[#e8d5a8]">
        Tocca per saltare
      </span>
    </div>
  );
}

export function App() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState<Page>("irath");
  const [diarioSection, setDiarioSection] = useState<DiarioSection>("storia");
  const [extraSection, setExtraSection] = useState<ExtraSection>("progressione");
  const [schedaTab, setSchedaTab] = useState<SchedaTabId>("azioni");
  // Bozza «Nuova sessione»: vive solo a schermo finché Andrea non salva.
  // Annullando (o cambiando pagina) non resta nessuna sessione vuota nel diario.
  const [sessionDraft, setSessionDraft] = useState<SessionDraft | null>(null);
  const [showIntro, setShowIntro] = useState(() => {
    try {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
      if (sessionStorage.getItem("grimorio-apertura-vista")) return false;
      sessionStorage.setItem("grimorio-apertura-vista", "1");
      return true;
    } catch {
      return false;
    }
  });
  const introNode = showIntro ? <AperturaGrimorio onDone={() => setShowIntro(false)} /> : null;

  // Cambio pagina: si riparte dall'alto. Apertura/chiusura degli espandibili
  // (aria-expanded) e caricamento mappe invece NON devono spostare la pagina:
  // posizione finestra e scroll interno dei box vengono fotografati prima e
  // ripristinati dopo il render (anche dopo il salvataggio che segue).
  const goPage = (next: Page) => {
    setPage(next);
    window.scrollTo(0, 0);
  };
  useEffect(() => {
    let timers: number[] = [];
    const snapshot = () => {
      const win = { x: window.scrollX, y: window.scrollY };
      const boxes = new Map<string, [number, number]>();
      document
        .querySelectorAll<HTMLElement>(".box-scroll, .def-scroll, .table-scroll")
        .forEach((el, i) => {
          boxes.set(el.getAttribute("aria-label") ?? `box-${i}`, [el.scrollTop, el.scrollLeft]);
        });
      const restore = () => {
        if (Math.abs(window.scrollY - win.y) > 1 || Math.abs(window.scrollX - win.x) > 1) {
          window.scrollTo(win.x, win.y);
        }
        document
          .querySelectorAll<HTMLElement>(".box-scroll, .def-scroll, .table-scroll")
          .forEach((el, i) => {
            const pos = boxes.get(el.getAttribute("aria-label") ?? `box-${i}`);
            if (pos && (Math.abs(el.scrollTop - pos[0]) > 1 || Math.abs(el.scrollLeft - pos[1]) > 1)) {
              el.scrollTop = pos[0];
              el.scrollLeft = pos[1];
            }
          });
      };
      timers.forEach((t) => window.clearTimeout(t));
      timers = [0, 60, 180, 400, 800].map((ms) => window.setTimeout(restore, ms));
      requestAnimationFrame(restore);
    };
    const onClick = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest("[aria-expanded]")) snapshot();
    };
    const onChange = (e: Event) => {
      if ((e.target as HTMLElement).matches('input[type="file"]')) snapshot();
    };
    const cancel = () => {
      timers.forEach((t) => window.clearTimeout(t));
      timers = [];
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("change", onChange, true);
    window.addEventListener("wheel", cancel, { passive: true });
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("change", onChange, true);
      window.removeEventListener("wheel", cancel);
      cancel();
    };
  }, []);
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

  const uploadMap = useMutation({
    mutationFn: async (payload: { id: number; file: File }) => {
      const resized = await resizeImageFile(payload.file);
      const { dataBase64, mimeType } = await fileToBase64(resized);
      if (
        mimeType !== "image/jpeg" && mimeType !== "image/png" &&
        mimeType !== "image/webp" && mimeType !== "image/gif"
      ) {
        throw new Error("Formato immagine non supportato.");
      }
      return api.uploadEntryMap({ id: payload.id, dataBase64, mimeType });
    },
    onSuccess: () => setNotice("Mappa salvata nel diario."),
    onError: () => setNotice("Non sono riuscito a salvare la mappa. Riprova con un'altra immagine."),
    onSettled: invalidate,
  });

  const removeMap = useMutation({
    mutationFn: (id: number) => api.removeEntryMap({ id }),
    onSuccess: () => setNotice("Mappa rimossa."),
    onError: () => setNotice("Non sono riuscito a rimuovere la mappa. Riprova."),
    onSettled: invalidate,
  });

  const uploadPhoto = useMutation({
    mutationFn: async (payload: { id: number; file: File }) => {
      const resized = await resizeImageFile(payload.file);
      const { dataBase64, mimeType } = await fileToBase64(resized);
      if (
        mimeType !== "image/jpeg" && mimeType !== "image/png" &&
        mimeType !== "image/webp" && mimeType !== "image/gif"
      ) {
        throw new Error("Formato immagine non supportato.");
      }
      return api.uploadEntryPhoto({ id: payload.id, dataBase64, mimeType });
    },
    onSuccess: () => setNotice("Foto salvata nella scheda party."),
    onError: () => setNotice("Non sono riuscito a salvare la foto. Riprova con un'altra immagine."),
    onSettled: invalidate,
  });

  const removePhoto = useMutation({
    mutationFn: (id: number) => api.removeEntryPhoto({ id }),
    onSuccess: () => setNotice("Foto rimossa dalla scheda party."),
    onError: () => setNotice("Non sono riuscito a rimuovere la foto. Riprova."),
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
  const currentTitle = PAGE_TITLES[page];
  const prevPage = pageIndex > 0 ? PAGES[pageIndex - 1] : undefined;
  const nextPage =
    pageIndex >= 0 && pageIndex < PAGES.length - 1 ? PAGES[pageIndex + 1] : undefined;

  const patchState = (patch: Partial<Omit<DiaryState, "sketchJson">>) => {
    if (!data) return;
    const { sketchJson: _sketch, ...rest } = data.state;
    updateState.mutate({ ...rest, ...patch });
  };

  // Nuova sessione: apre il recap di oggi già impostato (titolo, data e
  // modello) SENZA salvarlo. La voce nasce nel diario solo quando Andrea
  // scrive qualcosa e preme «Salva nel diario»; se annulla, non resta nulla.
  const newSession = () => {
    const today = new Date();
    const iso = today.toISOString().slice(0, 10);
    const label = today.toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" });
    setSessionDraft({
      nonce: Date.now(),
      title: `Sessione del ${label}`,
      dateText: iso,
      body: [
        "Luoghi: ",
        "",
        "Eventi: ",
        "",
        "Bottino: ",
        "",
        "PE guadagnati: ",
        "",
        "Domande aperte: ",
      ].join("\n"),
    });
    setDiarioSection("sessioni");
    goPage("diario");
  };

  if (data && page === "irath") {
    const channelMax = progressionFor(data.character.level).channel;
    return (
      <div data-theme={theme}>
        {introNode}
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
          onGo={(next) => {
            if (next === "extra") setExtraSection("progressione");
            goPage(next);
          }}
          tab={schedaTab}
          onTabChange={setSchedaTab}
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
    "ddb-cond inline-flex min-h-10 items-center justify-center gap-1.5 border border-[#8f1d14] bg-[#1c1c1c] px-2.5 py-1.5 text-[11px] font-bold tracking-[0.04em] whitespace-nowrap text-white uppercase hover:border-[#b42318] hover:bg-[#2e2e2e] disabled:opacity-40 min-[560px]:gap-2 min-[560px]:px-3.5 min-[560px]:text-[12px]";

  return (
    <div data-theme={theme} className="ddb-scope relative min-h-dvh-safe">
      {introNode}
      <SafeAreaTopScrim backgroundColor="#262626" />
      <DiaryBackdrop theme={theme} />
      <div className="relative z-10">
        {/* Barra nera identica in tutte le pagine (vedi topbar.tsx) */}
        <TopBar
          character={data ? data.character : null}
          active={
            page === "diario" || page === "irath" || page === "manuale" ||
            page === "dadi" || page === "extra" || page === "indice"
              ? (page as NavPage)
              : null
          }
          pageTitle={currentTitle}
          onGo={(next) => goPage(next)}
        />

        <div className="page-shell pt-4 pb-24">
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

        <main key={page} className={`ddb-panel page-in ${page === "irath" ? "" : "page-optimized"} ${page === "manuale" || page === "extra" ? "px-2 py-2.5 sm:px-3" : "px-3 py-4 sm:px-5"}`}>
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
          {data && page === "copertina" && (
            <CoverPage
              character={data.character}
              onOpen={() => goPage("indice")}
              onOpenScheda={() => goPage("irath")}
            />
          )}
          {data && page === "indice" && (
            <IndexPage
              entries={data.entries}
              state={data.state}
              character={data.character}
              onGo={goPage}
              onNewSession={newSession}
              onTheme={(t) => patchState({ theme: t })}
            />
          )}
          {data && page === "diario" && (
            <DiarioPage
              section={diarioSection}
              onSection={setDiarioSection}
              entries={data.entries}
              saving={saveEntry.isPending}
              onSave={(payload, onSuccess) => saveEntry.mutate(payload, { onSuccess })}
              onDelete={(id) => deleteEntry.mutate(id)}
              sketchJson={data.state.sketchJson}
              theme={theme}
              sketchSaving={saveSketch.isPending}
              onSaveSketch={(json, onSuccess) => saveSketch.mutate(json, { onSuccess })}
              onNewSession={newSession}
              sessionDraft={sessionDraft}
              onSessionDraftConsumed={() => setSessionDraft(null)}
              mapBusy={uploadMap.isPending || removeMap.isPending}
              onUploadMap={(id, file) => uploadMap.mutate({ id, file })}
              onRemoveMap={(id) => removeMap.mutate(id)}
              photoBusy={uploadPhoto.isPending || removePhoto.isPending}
              onUploadPhoto={(id, file) => uploadPhoto.mutate({ id, file })}
              onRemovePhoto={(id) => removePhoto.mutate(id)}
              character={data.character}
              characterSaving={updateCharacter.isPending}
              onSaveCharacter={(character) => updateCharacter.mutate(character)}
            />
          )}
          {data && page === "manuale" && (
            <ManualPage
              character={data.character}
              onGoSheet={() => goPage("irath")}
              onGoProgression={() => {
                setExtraSection("progressione");
                goPage("extra");
              }}
            />
          )}
          {data && page === "extra" && (
            <ExtraPage
              section={extraSection}
              onSection={setExtraSection}
              character={data.character}
              state={data.state}
              onGoSchedaExtra={() => {
                setSchedaTab("extra");
                goPage("irath");
              }}
              onNewSession={newSession}
            />
          )}
          {data && page === "dadi" && <DicePage character={data.character} />}
        </main>

        <footer className="mt-3 flex items-center justify-between gap-2 pb-safe">
          <button
            type="button"
            disabled={!prevPage}
            onClick={() => prevPage && goPage(prevPage.id)}
            className={darkButton}
          >
            <ChevronLeft size={15} aria-hidden />
            <span className="max-w-28 truncate min-[560px]:max-w-none">{prevPage ? prevPage.title : "Inizio"}</span>
          </button>
          {page !== "indice" && page !== "copertina" && (
            <button type="button" onClick={() => goPage("indice")} className={darkButton}>
              Torna all'indice
            </button>
          )}
          <button
            type="button"
            disabled={!nextPage}
            onClick={() => nextPage && goPage(nextPage.id)}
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

function CoverPage({
  character,
  onOpen,
  onOpenScheda,
}: {
  character: Character;
  onOpen: () => void;
  onOpenScheda: () => void;
}) {
  return (
    <div className="text-center">
      <button
        type="button"
        aria-label="Apri la scheda di Irath"
        title="Apri la scheda di Irath"
        onClick={onOpenScheda}
        className="mx-auto block w-full max-w-64 cursor-pointer sm:max-w-sm"
      >
        <img
          src={portraitImage}
          alt={`${character.title.full}, draconide in armatura con spada luminosa e gemma solare nell'orbita`}
          className="w-full border-[1.5px] border-[#b42318] shadow-[0_2px_10px_rgba(0,0,0,.25)]"
        />
      </button>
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

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

function IndexPage({
  entries,
  state,
  character,
  onGo,
  onNewSession,
  onTheme,
}: {
  entries: Entry[];
  state: DiaryState;
  character: Character;
  onGo: (page: Page) => void;
  onNewSession: () => void;
  onTheme: (theme: Theme) => void;
}) {
  const count = (kind: Kind) => entries.filter((e) => e.kind === kind).length;
  const maps = entries.filter((e) => e.kind === "lore" && (e.mapUrl || bundledMapFor(e.title))).length;
  // Indice: soltanto le 5 sezioni. Sessioni/lore/party/note/podcast in Diario;
  // progressione e backup in Extra; incantesimi, inventario e famiglio sono
  // schede (tab) della Scheda.
  const chapters: { page: Page; title: string; detail: string }[] = [
    {
      page: "diario",
      title: "Diario",
      detail: `Storia di Irath a capitoli (${count("storia")}), sessioni e recap (${count("session")}), lore e luoghi (${count("lore")}${maps ? `, ${maps} con mappa` : ""}), personaggi e party (${count("party")}), note e schizzi (${count("note")}), podcast della campagna e di equipaggiamento`,
    },
    {
      page: "irath",
      title: "Scheda",
      detail: `${character.title.full} · ${character.name} · ${character.species} · ${character.className} di ${character.level}° livello — azioni, incantesimi, inventario, famiglio, tratti, background, note ed extra`,
    },
    {
      page: "manuale",
      title: "Manuale",
      detail: "SRD 5.2.1 in italiano da leggere qui, con ricerca, segnalibri e indice per capitoli, più regole rapide e Manuale del Giocatore 2024 su Drive",
    },
    {
      page: "dadi",
      title: "Dadi",
      detail: "Dadi digitali d4, d6, d8, d10, d12, d20 e d100 con vantaggio, modificatori e tiri rapidi",
    },
    {
      page: "extra",
      title: "Extra",
      detail: `Progressione del paladino 1–20 (ora livello ${character.level}), contenuti extra, web app e backup`,
    },
  ];

  return (
    <div>
      <ChapterHeading title="Indice" intro="Le cinque sezioni del diario di Irath." />
      <nav aria-label="Sezioni del diario">
        <ol className="divide-y divide-[#e7e7e7]">
          {chapters.map((chapter, i) => (
            <li key={chapter.title} className="py-1">
              <button
                type="button"
                onClick={() => onGo(chapter.page)}
                className="flex w-full items-baseline gap-4 px-1 py-3 text-left hover:bg-[#faf6f5]"
              >
                <span className="ddb-cond w-10 shrink-0 text-center text-[16px] font-bold text-[#b42318]">
                  {ROMAN[i]}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[17px] font-semibold">{chapter.title}</span>
                  <span className="block text-[13.5px] text-[#6b6b6b]">{chapter.detail}</span>
                </span>
                <span aria-hidden className="hidden flex-1 border-b border-dotted border-[#d9d9d9] sm:block" />
                <ChevronRight size={18} aria-hidden className="shrink-0 self-center text-[#b42318]" />
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <div className="mt-3 flex flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={onNewSession}
          className="ddb-cond inline-flex min-h-11 items-center gap-2 border border-[#b42318] px-6 py-2.5 text-[13px] font-bold tracking-[0.07em] text-[#b42318] uppercase hover:bg-[#b42318] hover:text-white"
        >
          <NotebookPen size={16} aria-hidden /> Nuova sessione
        </button>
      </div>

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

function SectionTabs<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { id: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="mb-5 flex flex-wrap justify-center gap-1.5" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={value === option.id}
          onClick={() => onChange(option.id)}
          className={`ddb-cond inline-flex min-h-10 items-center gap-1.5 rounded-sm px-3.5 py-2 text-[12px] font-bold tracking-[0.05em] uppercase ${
            value === option.id
              ? "bg-[#b42318] text-white"
              : "bg-[#eeeeee] text-[#555] hover:bg-[#e2e2e2]"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

function DiarioPage({
  section,
  onSection,
  entries,
  saving,
  onSave,
  onDelete,
  sketchJson,
  theme,
  sketchSaving,
  onSaveSketch,
  onNewSession,
  sessionDraft,
  onSessionDraftConsumed,
  mapBusy,
  onUploadMap,
  onRemoveMap,
  photoBusy,
  onUploadPhoto,
  onRemovePhoto,
  character,
  characterSaving,
  onSaveCharacter,
}: {
  section: DiarioSection;
  onSection: (section: DiarioSection) => void;
  entries: Entry[];
  saving: boolean;
  onSave: (payload: EntryPayload, onSuccess: () => void) => void;
  onDelete: (id: number) => void;
  sketchJson: string;
  theme: Theme;
  sketchSaving: boolean;
  onSaveSketch: (json: string, onSuccess: () => void) => void;
  onNewSession: () => void;
  sessionDraft: SessionDraft | null;
  onSessionDraftConsumed: () => void;
  mapBusy: boolean;
  onUploadMap: (id: number, file: File) => void;
  onRemoveMap: (id: number) => void;
  photoBusy: boolean;
  onUploadPhoto: (id: number, file: File) => void;
  onRemovePhoto: (id: number) => void;
  character: Character;
  characterSaving: boolean;
  onSaveCharacter: (character: Character) => void;
}) {
  return (
    <div>
      <ChapterHeading title="Diario" intro="Storia di Irath, cronache, lore, compagni, appunti e podcast della campagna." />
      <SectionTabs
        label="Sezioni del diario"
        value={section}
        onChange={onSection}
        options={[
          { id: "storia", label: "Storia di Irath" },
          { id: "sessioni", label: "Sessioni e recap" },
          { id: "lore", label: "Lore e luoghi" },
          { id: "party", label: "Personaggi e party" },
          { id: "note", label: "Note e schizzi" },
          { id: "podcast", label: "Podcast" },
        ]}
      />
      {section === "storia" && (
        <EntrySection
          kind="storia"
          heading="Storia di Irath"
          intro="Diario in prima persona da paladino, capitolo dopo capitolo: da aggiornare dopo ogni sessione."
          emptyTitle="La storia è ancora da scrivere"
          emptyText="Aggiungi il primo capitolo della storia di Irath, dal castello bruciato alla gemma di Lendys."
          addLabel="Aggiungi il primo capitolo"
          titleLabel="Titolo del capitolo"
          titlePlaceholder="Es. Capitolo 13 — Dopo Oros Vulk"
          extraLabel="Capitolo e periodo"
          extraPlaceholder="Es. Capitolo 13 · Gennaio 2027"
          bodyLabel="Capitolo"
          bodyPlaceholder="Scrivi come Irath, in prima persona…"
          showDate
          entries={entries.filter((e) => e.kind === "storia")}
          saving={saving}
          onSave={onSave}
          onDelete={onDelete}
        />
      )}
      {section === "sessioni" && (
        <>
        <div className="mb-4 text-center">
          <button
            type="button"
            disabled={saving}
            onClick={onNewSession}
            className="ddb-cond inline-flex min-h-11 items-center gap-2 bg-[#b42318] px-6 py-2.5 text-[13px] font-bold tracking-[0.07em] text-white uppercase hover:bg-[#8f1d14] disabled:opacity-50"
          >
            <NotebookPen size={16} aria-hidden /> Nuova sessione
          </button>
          <p className="mt-1.5 text-[13.5px] text-[#6b6b6b]">
            Apre il recap di oggi con il modello (luoghi, eventi, bottino, PE, domande aperte):
            si salva nel diario solo quando scrivi e premi «Salva nel diario». Se annulli,
            nessuna sessione vuota resta nel diario.
          </p>
        </div>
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
          entries={entries.filter((e) => e.kind === "session")}
          saving={saving}
          onSave={onSave}
          onDelete={onDelete}
          draft={sessionDraft}
          onDraftConsumed={onSessionDraftConsumed}
        />
        </>
      )}
      {section === "lore" && (
        <EntrySection
          kind="lore"
          heading="Lore e luoghi"
          intro="Luoghi, fazioni, leggende e segreti scoperti lungo il cammino."
          emptyTitle="Le mappe sono ancora bianche"
          emptyText="Aggiungi il primo luogo o frammento di lore che il party ha scoperto, così non andrà perduto tra una sessione e l'altra."
          addLabel="Aggiungi la prima voce di lore"
          titleLabel="Nome del luogo o della voce"
          titlePlaceholder="Es. La torre sommersa"
          extraLabel="Tipo e area"
          extraPlaceholder="Es. Luogo · Deserto di Solis — oppure Fazione, Figura, Evento…"
          bodyLabel="Descrizione"
          bodyPlaceholder="Cosa sapete di questo luogo o di questa storia…"
          entries={entries.filter((e) => e.kind === "lore")}
          saving={saving}
          onSave={onSave}
          onDelete={onDelete}
          mapBusy={mapBusy}
          onUploadMap={onUploadMap}
          onRemoveMap={onRemoveMap}
        />
      )}
      {section === "party" && (
        <EntrySection
          kind="party"
          heading="Personaggi e party"
          intro="Compagni di viaggio e volti incontrati: chi sono e perché contano."
          emptyTitle="Irath viaggia ancora da solo, su queste pagine"
          emptyText="Aggiungi i compagni del party e i personaggi importanti incontrati in campagna."
          addLabel="Aggiungi il primo personaggio"
          titleLabel="Nome del personaggio"
          titlePlaceholder="Es. Nome del compagno"
          extraLabel="Ruolo, razza o classe"
          extraPlaceholder="Es. Compagnia dei Sette · Druida — oppure locandiere, rivale…"
          bodyLabel="Scheda: storia, relazioni, oggetti ed eventi"
          bodyPlaceholder="Storia nota, relazione con Irath, oggetti ed eventi importanti…"
          entries={entries.filter((e) => e.kind === "party")}
          saving={saving}
          onSave={onSave}
          onDelete={onDelete}
          photoBusy={photoBusy}
          onUploadPhoto={onUploadPhoto}
          onRemovePhoto={onRemovePhoto}
        />
      )}
      {section === "podcast" && (
        <PodcastSection
          character={character}
          saving={characterSaving}
          onSaveCharacter={onSaveCharacter}
        />
      )}
      {section === "note" && (
        <NotesPage
          entries={entries.filter((e) => e.kind === "note")}
          saving={saving}
          onSave={onSave}
          onDelete={onDelete}
          sketchJson={sketchJson}
          theme={theme}
          sketchSaving={sketchSaving}
          onSaveSketch={onSaveSketch}
        />
      )}
    </div>
  );
}

function ExtraPage({
  section,
  onSection,
  character,
  state,
  onGoSchedaExtra,
  onNewSession,
}: {
  section: ExtraSection;
  onSection: (section: ExtraSection) => void;
  character: Character;
  state: Diary["state"];
  onGoSchedaExtra: () => void;
  onNewSession: () => void;
}) {
  return (
    <div>
      <ChapterHeading title="Extra" intro="Progressione del paladino, contenuti extra e backup." />
      <SectionTabs
        label="Sezioni extra"
        value={section}
        onChange={onSection}
        options={[
          { id: "progressione", label: "Progressione del Paladino" },
          { id: "backup", label: "Contenuti extra e backup" },
        ]}
      />
      {section === "progressione" && <ProgressionPage character={character} />}
      {section === "backup" && (
        <div className="mx-auto max-w-2xl space-y-3">
          <section
            aria-label="Web app e backup GitHub"
            className="rounded-[5px] border border-[#dedede] bg-white px-4 py-3.5"
          >
            <h2 className="ddb-label !text-left !text-[12px]">Web app e backup GitHub</h2>
            <p className="mt-1.5 text-[15px] leading-relaxed text-[#333]">
              La web app per la sessione è su{" "}
              <a
                href="https://andreacosta99.github.io/diario-di-irath/"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-[#b42318] underline"
              >
                andreacosta99.github.io/diario-di-irath
              </a>
              . Lì, in Extra → «Contenuti extra e backup», trovi esporta/importa JSON e il
              «Backup GitHub»: incolli una volta il tuo token GitHub (resta solo sul dispositivo)
              e da quel momento ogni modifica si salva da sola anche nel repository pubblico, in{" "}
              <code>dati/backup.json</code>, da dove puoi ripristinarla su un altro dispositivo.
              Qui in Muse i dati si salvano invece nel diario stesso, mappe dei luoghi incluse.
            </p>
            <p className="mt-2 text-[15px] leading-relaxed text-[#333]">
              <strong>Sincronizzazione:</strong> all'apertura la web app controlla{" "}
              <code>dati/backup.json</code> su GitHub e, se è più recente dei dati sul
              dispositivo, ti avvisa e ti offre il ripristino con un tocco; dopo il ripristino
              il backup automatico continua come prima. Questo diario è stato allineato al
              backup aggiornato del 27 dicembre 2026 (incantesimi preparati 6 su 6, CA 21,
              monete e PE), senza toccare famiglio, mappe e note.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onNewSession}
                className="ddb-cond inline-flex min-h-10 items-center gap-2 border border-[#b42318] px-4 py-2 text-[12px] font-bold tracking-[0.06em] text-[#b42318] uppercase hover:bg-[#b42318] hover:text-white"
              >
                <NotebookPen size={14} aria-hidden /> Nuova sessione
              </button>
            </div>
            <button
              type="button"
              onClick={() => downloadSchedaPdf(character, state)}
              className="ddb-cond mt-3 mr-2 inline-flex min-h-10 items-center gap-2 border border-[#b42318] bg-[#b42318] px-4 py-2 text-[12px] font-bold tracking-[0.06em] text-white uppercase hover:bg-[#8f1d14]"
            >
              Export PDF scheda
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="ddb-cond mt-3 mr-2 inline-flex min-h-10 items-center gap-2 border border-[#b42318] px-4 py-2 text-[12px] font-bold tracking-[0.06em] text-[#b42318] uppercase hover:bg-[#b42318] hover:text-white"
            >
              Aggiorna app (dati intatti)
            </button>
            <button
              type="button"
              onClick={onGoSchedaExtra}
              className="ddb-cond mt-3 inline-flex min-h-10 items-center gap-2 border border-[#b42318] px-4 py-2 text-[12px] font-bold tracking-[0.06em] text-[#b42318] uppercase hover:bg-[#b42318] hover:text-white"
            >
              Contenuti extra nella scheda
            </button>
          </section>
        </div>
      )}
    </div>
  );
}

/** Ridimensiona la mappa scelta (lato lungo max 2048px, JPEG) così il
 *  caricamento resta leggero anche da telefono/tablet. */
async function resizeImageFile(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/")) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const maxSide = 2048;
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size < 1500000) return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    return await new Promise<Blob>((resolve) => {
      canvas.toBlob((blob) => resolve(blob ?? file), "image/jpeg", 0.87);
    });
  } catch {
    return file;
  }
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

/** Vero se il recap contiene solo le etichette del modello (o è vuoto):
 *  una sessione così non viene mai salvata nel diario. */
function sessionContentIsEmpty(body: string, extra: string): boolean {
  const stripped = body
    .replace(/^(Luoghi|Eventi|Bottino|PE guadagnati|Domande aperte)\s*:/gim, "")
    .trim();
  return stripped === "" && extra.trim() === "";
}

type EntrySort = "consigliato" | "titolo" | "recenti" | "vecchie";

function normalizeEntrySearch(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}
function entryMatchesQuery(entry: Entry, query: string): boolean {
  const terms = normalizeEntrySearch(query).split(" ").filter(Boolean);
  if (!terms.length) return true;
  const haystack = normalizeEntrySearch(
    `${entry.title} ${entry.extra} ${entry.body} ${entry.dateText}`,
  );
  return terms.every((term) => haystack.includes(term));
}
function entryUpdatedTime(entry: Entry): number {
  const time = Date.parse(entry.updatedAt || entry.createdAt || "");
  return Number.isFinite(time) ? time : 0;
}
function partyRank(entry: Entry): number {
  const title = normalizeEntrySearch(entry.title);
  const extra = normalizeEntrySearch(entry.extra);
  if (title.startsWith("irath")) return 0;
  const known: Record<string, number> = {
    thordak: 1, loki: 2, enel: 3, fiona: 4, zarak: 5, otto: 6, hiril: 7,
  };
  const first = title.split(" ")[0] ?? "";
  if (known[first] !== undefined) return known[first];
  if (title.startsWith("boreas")) return 90;
  if (extra.includes("compagnia dei sette")) return 20;
  if (extra.includes("alleat")) return 80;
  return 50;
}
function isCompagniaEntry(entry: Entry): boolean {
  return partyRank(entry) <= 20;
}
function loreTypeRank(type: string): number {
  const key = normalizeEntrySearch(type);
  if (key.startsWith("luog")) return 0;
  if (key.startsWith("figur")) return 1;
  if (key.startsWith("event")) return 2;
  if (key.startsWith("oggett")) return 3;
  if (key.startsWith("fazion")) return 4;
  if (key.startsWith("titol")) return 5;
  return type ? 6 : 7;
}
function loreGroupLabel(type: string): string {
  const key = normalizeEntrySearch(type);
  if (key.startsWith("luog")) return "Luoghi";
  if (key.startsWith("figur")) return "Figure";
  if (key.startsWith("event")) return "Eventi";
  if (key.startsWith("oggett")) return "Oggetti";
  if (key.startsWith("fazion")) return "Fazioni";
  if (key.startsWith("titol")) return "Titoli";
  return type || "Altre voci";
}
function noteTags(entry: Entry): string[] {
  return entry.extra.split(/[,;]/).map((tag) => tag.trim()).filter(Boolean);
}
function entryBodyPreview(body: string): string {
  if (body.length <= 760) return body;
  const cut = body.slice(0, 620);
  const paragraph = cut.lastIndexOf("\n\n");
  const space = cut.lastIndexOf(" ");
  const end = paragraph > 320 ? paragraph : space > 320 ? space : 620;
  return `${cut.slice(0, end).trim()}…`;
}

function storiaRank(entry: Entry): number {
  const text = `${entry.extra} ${entry.title}`;
  if (/prologo/i.test(text)) return 0;
  const match = /capitolo\s+(\d+)/i.exec(text);
  if (match) return Number(match[1]);
  if (/allineamento/i.test(text)) return 902;
  if (/appendice/i.test(text)) return 901;
  return 999;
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
  mapBusy = false,
  onUploadMap,
  onRemoveMap,
  photoBusy = false,
  onUploadPhoto,
  onRemovePhoto,
  draft = null,
  onDraftConsumed,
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
  mapBusy?: boolean;
  onUploadMap?: (id: number, file: File) => void;
  onRemoveMap?: (id: number) => void;
  photoBusy?: boolean;
  onUploadPhoto?: (id: number, file: File) => void;
  onRemovePhoto?: (id: number) => void;
  /** Bozza esterna da aprire nell'editor senza salvarla (Nuova sessione). */
  draft?: SessionDraft | null;
  onDraftConsumed?: () => void;
}) {
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const [title, setTitle] = useState("");
  const [dateText, setDateText] = useState("");
  const [body, setBody] = useState("");
  const [extra, setExtra] = useState("");
  const [formError, setFormError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<EntrySort>("consigliato");
  const [partyFilter, setPartyFilter] = useState("");
  const [noteTag, setNoteTag] = useState("");
  const [expandedEntries, setExpandedEntries] = useState<Set<number>>(new Set());
  const [originalTitle, setOriginalTitle] = useState("");
  // Filtri Lore: tipo e area si leggono da «Tipo · Area» nel campo tipo.
  const [loreType, setLoreType] = useState("");
  const [loreArea, setLoreArea] = useState("");
  const [onlyMaps, setOnlyMaps] = useState(false);
  const [mapViewer, setMapViewer] = useState<{ title: string; url: string } | null>(null);
  const [confirmRemoveMap, setConfirmRemoveMap] = useState<number | null>(null);
  const [confirmRemovePhoto, setConfirmRemovePhoto] = useState<number | null>(null);
  const loreParts = (entry: Entry) => {
    const parts = entry.extra.split(/[·|]/).map((x) => x.trim()).filter(Boolean);
    return { type: parts[0] ?? "", area: parts.slice(1).join(" · ") };
  };
  const countBy = (values: string[]) => {
    const counts = new Map<string, number>();
    values.filter(Boolean).forEach((value) => counts.set(value, (counts.get(value) ?? 0) + 1));
    return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0], "it"));
  };
  const loreTypes = countBy(entries.map((e) => loreParts(e).type));
  const loreAreas = countBy(entries.map((e) => loreParts(e).area));
  const noteTagOptions = countBy(entries.flatMap((e) => noteTags(e)));
  const duplicateTitleCounts = new Map<string, number>();
  entries.forEach((entry) => {
    const key = normalizeEntrySearch(entry.title);
    if (key) duplicateTitleCounts.set(key, (duplicateTitleCounts.get(key) ?? 0) + 1);
  });
  const duplicateTitles = [...duplicateTitleCounts.entries()]
    .filter(([, count]) => count > 1)
    .map(([key, count]) => ({
      title: entries.find((e) => normalizeEntrySearch(e.title) === key)?.title ?? key,
      count,
    }))
    .sort((a, b) => a.title.localeCompare(b.title, "it"));
  const isDuplicateTitle = (entry: Entry) =>
    (duplicateTitleCounts.get(normalizeEntrySearch(entry.title)) ?? 0) > 1;

  const visibleEntries = (() => {
    let filtered = entries.filter((e) => entryMatchesQuery(e, query));
    if (kind === "lore") {
      if (loreType) filtered = filtered.filter((e) => loreParts(e).type === loreType);
      if (loreArea) filtered = filtered.filter((e) => loreParts(e).area === loreArea);
      if (onlyMaps) filtered = filtered.filter((e) => e.mapUrl || bundledMapFor(e.title));
    }
    if (kind === "party") {
      if (partyFilter === "compagnia") filtered = filtered.filter(isCompagniaEntry);
      if (partyFilter === "alleati") filtered = filtered.filter((e) => !isCompagniaEntry(e));
      if (partyFilter === "foto") filtered = filtered.filter((e) => e.photoUrl);
      if (partyFilter === "senza-foto") filtered = filtered.filter((e) => !e.photoUrl);
    }
    if (kind === "note" && noteTag) {
      filtered = filtered.filter((e) =>
        noteTags(e).some((tag) => normalizeEntrySearch(tag) === normalizeEntrySearch(noteTag)),
      );
    }
    return [...filtered].sort((a, b) => {
      if (chronological && sort === "consigliato") {
        const ka = /^\d{4}-\d{2}-\d{2}$/.test(a.dateText) ? a.dateText : "";
        const kb = /^\d{4}-\d{2}-\d{2}$/.test(b.dateText) ? b.dateText : "";
        return ka.localeCompare(kb) || a.id - b.id;
      }
      if (sort === "titolo") return a.title.localeCompare(b.title, "it") || a.id - b.id;
      if (sort === "recenti") return entryUpdatedTime(b) - entryUpdatedTime(a) || b.id - a.id;
      if (sort === "vecchie") return entryUpdatedTime(a) - entryUpdatedTime(b) || a.id - b.id;
      if (kind === "lore") {
        const typeA = loreParts(a).type;
        const typeB = loreParts(b).type;
        return (
          loreTypeRank(typeA) - loreTypeRank(typeB) ||
          typeA.localeCompare(typeB, "it") ||
          a.title.localeCompare(b.title, "it") ||
          a.id - b.id
        );
      }
      if (kind === "party") {
        return partyRank(a) - partyRank(b) || a.title.localeCompare(b.title, "it") || a.id - b.id;
      }
      if (kind === "storia") {
        return storiaRank(a) - storiaRank(b) || a.id - b.id;
      }
      if (kind === "note") {
        const tagA = noteTags(a)[0] ?? "";
        const tagB = noteTags(b)[0] ?? "";
        return (
          (tagA ? 0 : 1) - (tagB ? 0 : 1) ||
          tagA.localeCompare(tagB, "it") ||
          entryUpdatedTime(b) - entryUpdatedTime(a) ||
          b.id - a.id
        );
      }
      return a.id - b.id;
    });
  })();
  const groupedEntries = (() => {
    if (chronological || sort !== "consigliato" || kind === "session" || kind === "storia") {
      return [{ label: "", entries: visibleEntries }];
    }
    const groups = new Map<string, Entry[]>();
    visibleEntries.forEach((entry) => {
      const label =
        kind === "lore"
          ? loreGroupLabel(loreParts(entry).type)
          : kind === "party"
            ? isCompagniaEntry(entry)
              ? "Compagnia dei Sette"
              : "Alleati e altri personaggi"
            : noteTags(entry)[0] || "Senza categoria";
      groups.set(label, [...(groups.get(label) ?? []), entry]);
    });
    const result = [...groups.entries()].map(([label, groupEntries]) => ({
      label,
      entries: groupEntries,
    }));
    if (kind === "note" && result.length === 1 && result[0]?.label === "Senza categoria") {
      return [{ label: "", entries: visibleEntries }];
    }
    return result;
  })();
  const hasActiveFilters = Boolean(
    query.trim() || loreType || loreArea || onlyMaps || partyFilter || noteTag || sort !== "consigliato",
  );
  const resetFilters = () => {
    setQuery("");
    setLoreType("");
    setLoreArea("");
    setOnlyMaps(false);
    setPartyFilter("");
    setNoteTag("");
    setSort("consigliato");
  };
  const toggleExpanded = (id: number) => {
    setExpandedEntries((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const startNew = () => {
    setEditing("new");
    setTitle("");
    setDateText(showDate && kind === "session" ? new Date().toISOString().slice(0, 10) : "");
    setBody("");
    setExtra("");
    setOriginalTitle("");
    setFormError("");
  };

  // Bozza «Nuova sessione»: apre l'editor già impostato, senza salvare nulla.
  // Viene consumata subito: annullando o cambiando pagina non resta traccia.
  useEffect(() => {
    if (!draft) return;
    setEditing("new");
    setTitle(draft.title);
    setDateText(draft.dateText);
    setBody(draft.body);
    setExtra("");
    setOriginalTitle("");
    setFormError("");
    onDraftConsumed?.();
    // Solo quando arriva una nuova bozza (nonce), non a ogni render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft?.nonce]);

  const startEdit = (entry: Entry) => {
    setEditing(entry.id);
    setTitle(entry.title);
    setDateText(entry.dateText);
    setBody(entry.body);
    setExtra(entry.extra);
    setOriginalTitle(entry.title);
    setFormError("");
    setConfirmDelete(null);
  };

  const submit = () => {
    if (!title.trim()) {
      setFormError("Serve un titolo per salvare questa voce.");
      return;
    }
    if (
      (kind === "lore" || kind === "party" || kind === "storia") &&
      normalizeEntrySearch(title) !== normalizeEntrySearch(originalTitle) &&
      entries.some(
        (entry) =>
          entry.id !== editing &&
          normalizeEntrySearch(entry.title) === normalizeEntrySearch(title),
      )
    ) {
      setFormError(
        `Esiste già una voce «${title.trim()}» in questa sezione: modifica quella oppure cambia titolo, così non creiamo duplicati.`,
      );
      return;
    }
    if (kind === "session" && sessionContentIsEmpty(body, extra)) {
      setFormError(
        "Il recap è ancora vuoto: scrivi almeno qualcosa (luoghi, eventi, bottino…) oppure premi Annulla: nessuna sessione vuota verrà salvata.",
      );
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
      {heading && (
        <div className="mx-auto mb-2 max-w-2xl">
          <SearchFilterHeading
            label={heading}
            align="center"
            forceOpen={Boolean(query)}
            filterActive={hasActiveFilters}
            hideTools={editing !== null}
            heading={
              <h2 className="ddb-cond text-[21px] font-bold tracking-[0.06em] uppercase">{heading}</h2>
            }
            search={
              <label className="relative block w-full flex-1">
            <Search size={16} aria-hidden className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-[#9a9a9a]" />
            <input
              type="search"
              aria-label={
                kind === "session"
                  ? "Cerca nei riassunti delle sessioni"
                  : kind === "lore"
                    ? "Cerca in lore e luoghi"
                    : kind === "party"
                      ? "Cerca nei personaggi e party"
                      : kind === "storia"
                        ? "Cerca nella Storia di Irath"
                        : "Cerca nelle note"
              }
              placeholder={
                kind === "session"
                  ? "Cerca nei riassunti (luogo, nome, evento)…"
                  : kind === "lore"
                    ? "Cerca un luogo, una figura, un evento…"
                    : kind === "party"
                      ? "Cerca un compagno, ruolo, oggetto…"
                      : kind === "storia"
                        ? "Cerca un capitolo, luogo, evento…"
                        : "Cerca nelle note (titolo, categoria, testo)…"
              }
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-[3px] border border-[#d9d9d9] bg-white py-2 pr-3 pl-9 text-[15px] outline-none placeholder:text-[#9a9a9a] focus:border-[#b42318]"
            />
              </label>
            }
            filters={
              <div className="flex flex-wrap items-center justify-center gap-2">
              {kind === "lore" && (
                <>
                  <label className="flex items-center gap-1.5 text-[13.5px] font-semibold">
                    Tipo
                    <select
                      aria-label="Filtra per tipo"
                      value={loreType}
                      onChange={(e) => setLoreType(e.target.value)}
                      className="min-h-10 border border-[#d9d9d9] bg-white px-2 py-1.5 text-[14px] font-normal outline-none focus:border-[#b42318]"
                    >
                      <option value="">Tutti i tipi ({entries.length})</option>
                      {loreTypes.map(([t, count]) => (
                        <option key={t} value={t}>{t} ({count})</option>
                      ))}
                    </select>
                  </label>
                  {loreAreas.length > 0 && (
                    <label className="flex items-center gap-1.5 text-[13.5px] font-semibold">
                      Area
                      <select
                        aria-label="Filtra per area o regione"
                        value={loreArea}
                        onChange={(e) => setLoreArea(e.target.value)}
                        className="min-h-10 max-w-[220px] border border-[#d9d9d9] bg-white px-2 py-1.5 text-[14px] font-normal outline-none focus:border-[#b42318]"
                      >
                        <option value="">Tutte le aree</option>
                        {loreAreas.map(([a, count]) => (
                          <option key={a} value={a}>{a} ({count})</option>
                        ))}
                      </select>
                    </label>
                  )}
                  <label className="flex min-h-10 cursor-pointer items-center gap-2 border border-[#d9d9d9] bg-white px-2.5 py-1.5 text-[13.5px] font-semibold">
                    <input
                      type="checkbox"
                      aria-label="Solo con mappa"
                      checked={onlyMaps}
                      onChange={(e) => setOnlyMaps(e.target.checked)}
                      className="h-4 w-4 accent-[#b42318]"
                    />
                    Solo con mappa
                  </label>
                </>
              )}
              {kind === "party" && (
                <label className="flex items-center gap-1.5 text-[13.5px] font-semibold">
                  Gruppo
                  <select
                    aria-label="Filtra personaggi per gruppo"
                    value={partyFilter}
                    onChange={(e) => setPartyFilter(e.target.value)}
                    className="min-h-10 border border-[#d9d9d9] bg-white px-2 py-1.5 text-[14px] font-normal outline-none focus:border-[#b42318]"
                  >
                    <option value="">Tutti ({entries.length})</option>
                    <option value="compagnia">
                      Compagnia dei Sette ({entries.filter(isCompagniaEntry).length})
                    </option>
                    <option value="alleati">
                      Alleati e altri ({entries.filter((e) => !isCompagniaEntry(e)).length})
                    </option>
                    <option value="foto">Con foto ({entries.filter((e) => e.photoUrl).length})</option>
                    <option value="senza-foto">
                      Senza foto ({entries.filter((e) => !e.photoUrl).length})
                    </option>
                  </select>
                </label>
              )}
              {kind === "note" && noteTagOptions.length > 0 && (
                <label className="flex items-center gap-1.5 text-[13.5px] font-semibold">
                  Categoria
                  <select
                    aria-label="Filtra note per categoria o tag"
                    value={noteTag}
                    onChange={(e) => setNoteTag(e.target.value)}
                    className="min-h-10 border border-[#d9d9d9] bg-white px-2 py-1.5 text-[14px] font-normal outline-none focus:border-[#b42318]"
                  >
                    <option value="">Tutte ({entries.length})</option>
                    {noteTagOptions.map(([tag, count]) => (
                      <option key={tag} value={tag}>{tag} ({count})</option>
                    ))}
                  </select>
                </label>
              )}
              <label className="flex items-center gap-1.5 text-[13.5px] font-semibold">
                Ordine
                <select
                  aria-label="Ordina le voci"
                  value={sort}
                  onChange={(e) => setSort(e.target.value as EntrySort)}
                  className="min-h-10 border border-[#d9d9d9] bg-white px-2 py-1.5 text-[14px] font-normal outline-none focus:border-[#b42318]"
                >
                  <option value="consigliato">Consigliato</option>
                  <option value="titolo">Titolo A–Z</option>
                  <option value="recenti">Più recenti</option>
                  <option value="vecchie">Più vecchie</option>
                </select>
              </label>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="ddb-cond min-h-10 border border-[#ccc] bg-white px-3 py-1.5 text-[11.5px] font-bold tracking-[0.06em] uppercase hover:border-[#b42318] hover:text-[#b42318]"
                >
                  Azzera filtri
                </button>
              )}
              </div>
            }
          />
          {intro && <p className="mx-auto mt-1 max-w-md text-center text-[14px] text-[#6b6b6b]">{intro}</p>}
          <Ornament />
          <p className="mt-1 text-center text-[13px] text-[#6b6b6b]" role="status">
            {visibleEntries.length} {visibleEntries.length === 1 ? "voce" : "voci"}
            {visibleEntries.length !== entries.length ? ` su ${entries.length}` : ""}
            {chronological ? " in ordine cronologico" : ""}
            {query.trim() ? ` per «${query.trim()}»` : ""}
            {kind === "lore" && loreType ? ` · tipo ${loreType}` : ""}
            {kind === "lore" && loreArea ? ` · area ${loreArea}` : ""}
            {kind === "lore" && onlyMaps ? " · solo con mappa" : ""}
            {kind === "party" && partyFilter ? ` · filtro ${partyFilter}` : ""}
            {kind === "note" && noteTag ? ` · categoria ${noteTag}` : ""}
          </p>
          {duplicateTitles.length > 0 && (
            <p className="mx-auto mt-2 max-w-xl border border-[#e3c7c3] bg-[#fdf9f8] px-3 py-2 text-center text-[13.5px] leading-relaxed text-[#5f4636]" role="status">
              Possibili duplicati:{" "}
              {duplicateTitles.map((d) => `${d.title} (${d.count} voci)`).join(", ")}.
              Non ho cancellato nulla: confronta le voci con lo stesso titolo ed elimina solo
              quella in più, se serve.
            </p>
          )}
        </div>
      )}

      {editing === null && (
        <div className="mb-5 text-center">
          <button
            type="button"
            onClick={startNew}
            className="ddb-cond inline-flex min-h-10 items-center gap-2 bg-[#b42318] px-6 py-2 text-[12.5px] font-bold tracking-[0.07em] text-white uppercase hover:bg-[#8f1d14]"
          >
            <Plus size={18} aria-hidden /> {entries.length === 0 ? addLabel : kind === "storia" ? "Aggiungi un capitolo" : "Aggiungi una voce"}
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
            {editing === "new" ? (kind === "session" ? "Nuova sessione — recap da compilare" : addLabel) : "Modifica la voce"}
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
                <label htmlFor={`${kind}-date`} className={labelClass}>{kind === "storia" ? "Periodo" : "Data della sessione"}</label>
                <input
                  {...FIELDS.saveEntry.dateText}
                  id={`${kind}-date`}
                  type={kind === "storia" ? "text" : "date"}
                  placeholder={kind === "storia" ? "Es. Gennaio 2027" : undefined}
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
          Nessuna voce corrisponde a ricerca e filtri.
        </p>
      )}

      <div className="space-y-8">
        {groupedEntries.map((group) => (
          <section key={group.label || "tutte"} aria-label={group.label || undefined}>
            {group.label && (
              <h3 className="ddb-cond mb-3 flex items-baseline gap-2 border-b-2 border-[#b42318] pb-1 text-[14px] font-bold tracking-[0.08em] text-[#242424] uppercase">
                {group.label}
                <span className="text-[12px] font-semibold tracking-normal text-[#6b6b6b] normal-case">
                  {group.entries.length} {group.entries.length === 1 ? "voce" : "voci"}
                </span>
              </h3>
            )}
            <div className="space-y-6">
              {group.entries.map((entry) => (
          <article key={entry.id} className="border-b border-[#e7e7e7] pb-5 last:border-b-0">
            <h2 className="flex items-center gap-2.5 text-[19px] font-semibold">
              {kind === "party" && /^irath/i.test(entry.title) && !entry.photoUrl && (
                <img
                  src={iconImage}
                  alt="Icona di Irath"
                  className="h-12 w-12 shrink-0 border border-[#8f1d14] object-cover object-[62%_18%]"
                />
              )}
              <span>{entry.title}</span>
              {isDuplicateTitle(entry) && (
                <span className="border border-[#e3c7c3] bg-[#fdf9f8] px-2 py-0.5 text-[11px] font-bold tracking-[0.05em] text-[#8f1d14] uppercase">
                  Possibile duplicato
                </span>
              )}
            </h2>
            {(entry.dateText || (entry.extra && !extraAsBlock) || kind === "note") && (
              <p className="mt-0.5 text-[13px] font-semibold tracking-wide text-[#6b6b6b] uppercase">
                {[
                  entry.dateText
                    ? formatDate(entry.dateText)
                    : chronological
                      ? "Prima del 25 marzo 2026"
                      : "",
                  entry.extra && !extraAsBlock ? entry.extra : "",
                  kind === "note" && entryUpdatedTime(entry)
                    ? `Aggiornata il ${new Date(entryUpdatedTime(entry)).toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" })}`
                    : "",
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            )}
            {kind === "party" && (
              <div className="mt-3">
                {entry.photoUrl && (
                  <div className="border border-[#d9d9d9] bg-[#fafafa] px-2 py-2">
                    <img
                      src={entry.photoUrl}
                      alt={`Foto di ${entry.title}`}
                      className="mx-auto max-h-80 w-auto max-w-full object-contain"
                      loading="lazy"
                    />
                  </div>
                )}
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <label className="ddb-cond inline-flex min-h-10 cursor-pointer items-center gap-1.5 border border-[#b42318] bg-white px-3.5 py-1.5 text-[11.5px] font-bold tracking-[0.06em] text-[#b42318] uppercase hover:bg-[#b42318] hover:text-white">
                    <ImagePlus size={15} aria-hidden />
                    {entry.photoUrl ? "Cambia foto" : "Carica foto"}
                    <input
                      type="file"
                      accept="image/*"
                      aria-label={`${entry.photoUrl ? "Cambia" : "Carica"} la foto di ${entry.title}`}
                      disabled={photoBusy}
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = "";
                        if (file) onUploadPhoto?.(entry.id, file);
                      }}
                    />
                  </label>
                  {entry.photoUrl && (confirmRemovePhoto === entry.id ? (
                    <>
                      <span className="text-[14px] font-semibold">Rimuovere la foto di «{entry.title}»?</span>
                      <button
                        type="button"
                        disabled={photoBusy}
                        onClick={() => {
                          setConfirmRemovePhoto(null);
                          onRemovePhoto?.(entry.id);
                        }}
                        className="ddb-cond min-h-10 bg-[#b42318] px-4 py-1.5 text-[11.5px] font-bold tracking-[0.06em] text-white uppercase hover:bg-[#8f1d14] disabled:opacity-50"
                      >
                        Sì, rimuovi
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmRemovePhoto(null)}
                        className="ddb-cond min-h-10 border border-[#ccc] bg-white px-4 py-1.5 text-[11.5px] font-bold tracking-[0.06em] uppercase hover:border-[#b42318] hover:text-[#b42318]"
                      >
                        Annulla
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      disabled={photoBusy}
                      onClick={() => setConfirmRemovePhoto(entry.id)}
                      className="ddb-cond inline-flex min-h-10 items-center gap-1.5 border border-[#ccc] bg-white px-3.5 py-1.5 text-[11.5px] font-bold tracking-[0.06em] uppercase hover:border-[#b42318] hover:text-[#b42318] disabled:opacity-50"
                    >
                      <Trash2 size={14} aria-hidden /> Rimuovi foto
                    </button>
                  ))}
                  <span role="status" className="text-[13px] text-[#6b6b6b]">
                    {photoBusy
                      ? "Salvo la foto…"
                      : entry.photoUrl
                        ? "Foto mostrata intera, senza ritaglio forzato."
                        : "Aggiungi una foto: verrà mostrata intera, senza ritaglio forzato."}
                  </span>
                </div>
              </div>
            )}
            {entry.body && (
              <>
                <p className="mt-2 text-[15px] leading-relaxed whitespace-pre-wrap">
                  {expandedEntries.has(entry.id) || query.trim()
                    ? entry.body
                    : entryBodyPreview(entry.body)}
                </p>
                {entry.body.length > 760 && !query.trim() && (
                  <button
                    type="button"
                    aria-expanded={expandedEntries.has(entry.id)}
                    aria-label={`${expandedEntries.has(entry.id) ? "Mostra meno" : "Leggi tutto"}: ${entry.title}`}
                    onClick={() => toggleExpanded(entry.id)}
                    className="ddb-cond mt-1.5 min-h-9 border border-[#ccc] bg-white px-3 py-1 text-[11.5px] font-bold tracking-[0.06em] uppercase hover:border-[#b42318] hover:text-[#b42318]"
                  >
                    {expandedEntries.has(entry.id) ? "Mostra meno" : "Leggi tutto"}
                  </button>
                )}
              </>
            )}
            {entry.extra && extraAsBlock && (
              <div className="mt-3 rounded border border-[#e3c7c3] bg-[#fdf9f8] px-3.5 py-2.5">
                <h3 className="ddb-label !text-[11px] !text-[#b42318]">
                  Momenti memorabili
                </h3>
                <p className="mt-1 text-[15px] whitespace-pre-wrap">{entry.extra}</p>
              </div>
            )}
            {kind === "lore" && (
              <div className="mt-3">
                {entry.mapUrl || bundledMapFor(entry.title) ? (
                  <div>
                    <button
                      type="button"
                      aria-label={`Ingrandisci la mappa di ${entry.title}`}
                      onClick={() =>
                        setMapViewer({
                          title: entry.title,
                          url: entry.mapUrl ?? bundledMapFor(entry.title)?.src ?? "",
                        })
                      }
                      className="block w-full cursor-zoom-in border border-[#d9d9d9] bg-[#fafafa]"
                    >
                      <img
                        src={entry.mapUrl ?? bundledMapFor(entry.title)?.src}
                        alt={entry.mapUrl ? `Mappa di ${entry.title}` : (bundledMapFor(entry.title)?.caption ?? `Mappa di ${entry.title}`)}
                        className="mx-auto max-h-72 w-auto max-w-full object-contain"
                        loading="lazy"
                      />
                    </button>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setMapViewer({
                            title: entry.title,
                            url: entry.mapUrl ?? bundledMapFor(entry.title)?.src ?? "",
                          })
                        }
                        className="ddb-cond inline-flex min-h-9 items-center gap-1.5 bg-[#b42318] px-3.5 py-1.5 text-[11.5px] font-bold tracking-[0.06em] text-white uppercase hover:bg-[#8f1d14]"
                      >
                        <MapIcon size={14} aria-hidden /> Ingrandisci mappa
                      </button>
                      {!entry.mapUrl && (
                        <span className="text-[13px] text-[#6b6b6b]">
                          {bundledMapFor(entry.title)?.caption}: carica la tua mappa per sostituirla.
                        </span>
                      )}
                      <label className="ddb-cond inline-flex min-h-9 cursor-pointer items-center gap-1.5 border border-[#ccc] bg-white px-3.5 py-1.5 text-[11.5px] font-bold tracking-[0.06em] uppercase hover:border-[#b42318] hover:text-[#b42318]">
                        {entry.mapUrl ? "Sostituisci mappa" : "Carica la tua mappa"}
                        <input
                          type="file"
                          accept="image/*"
                          aria-label={`Sostituisci la mappa di ${entry.title}`}
                          disabled={mapBusy}
                          className="sr-only"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            e.target.value = "";
                            if (file) onUploadMap?.(entry.id, file);
                          }}
                        />
                      </label>
                      {!entry.mapUrl ? null : confirmRemoveMap === entry.id ? (
                        <>
                          <span className="text-[14px] font-semibold">Rimuovere la mappa di «{entry.title}»?</span>
                          <button
                            type="button"
                            disabled={mapBusy}
                            onClick={() => {
                              setConfirmRemoveMap(null);
                              onRemoveMap?.(entry.id);
                            }}
                            className="ddb-cond min-h-9 bg-[#b42318] px-4 py-1.5 text-[11.5px] font-bold tracking-[0.06em] text-white uppercase hover:bg-[#8f1d14] disabled:opacity-50"
                          >
                            Sì, rimuovi
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmRemoveMap(null)}
                            className="ddb-cond min-h-9 border border-[#ccc] bg-white px-4 py-1.5 text-[11.5px] font-bold tracking-[0.06em] uppercase hover:border-[#b42318] hover:text-[#b42318]"
                          >
                            Annulla
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          disabled={mapBusy}
                          onClick={() => setConfirmRemoveMap(entry.id)}
                          className="ddb-cond inline-flex min-h-9 items-center gap-1.5 border border-[#ccc] bg-white px-3.5 py-1.5 text-[11.5px] font-bold tracking-[0.06em] uppercase hover:border-[#b42318] hover:text-[#b42318] disabled:opacity-50"
                        >
                          <Trash2 size={14} aria-hidden /> Rimuovi mappa
                        </button>
                      )}
                      {mapBusy && <span role="status" className="text-[13.5px] text-[#6b6b6b]">Salvo la mappa…</span>}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="ddb-cond inline-flex min-h-10 cursor-pointer items-center gap-2 border border-[#b42318] bg-white px-4 py-2 text-[11.5px] font-bold tracking-[0.06em] text-[#b42318] uppercase hover:bg-[#b42318] hover:text-white">
                      <MapIcon size={15} aria-hidden /> Carica mappa
                      <input
                        type="file"
                        accept="image/*"
                        aria-label={`Carica una mappa per ${entry.title}`}
                        disabled={mapBusy}
                        className="sr-only"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          e.target.value = "";
                          if (file) onUploadMap?.(entry.id, file);
                        }}
                      />
                    </label>
                    <span className="text-[13px] text-[#6b6b6b]">
                      {mapBusy ? "Salvo la mappa…" : "Immagine dal dispositivo, salvata nel diario."}
                    </span>
                  </div>
                )}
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
          </section>
        ))}
      </div>
      {mapViewer?.url && (
        <MapViewer
          title={mapViewer.title}
          url={mapViewer.url}
          onClose={() => setMapViewer(null)}
        />
      )}
    </div>
  );
}

/** Mappa a tutto schermo: zoom con pulsanti, rotella e pizzico; trascina per spostarla. */
function MapViewer({ title, url, onClose }: { title: string; url: string; onClose: () => void }) {
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinchDist = useRef<number | null>(null);
  const clampScale = (v: number) => Math.min(8, Math.max(1, v));
  const zoom = (factor: number) =>
    setScale((prev) => {
      const next = clampScale(prev * factor);
      if (next === 1) setOffset({ x: 0, y: 0 });
      return next;
    });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Mappa di ${title} a tutto schermo`}
      className="fixed inset-0 z-50 flex flex-col bg-black/95"
    >
      <div className="flex flex-wrap items-center gap-2 px-3 py-2.5 pt-safe">
        <p className="min-w-0 flex-1 truncate text-[16px] font-semibold text-white">
          Mappa · {title}
        </p>
        <button
          type="button"
          aria-label="Riduci zoom mappa"
          onClick={() => zoom(1 / 1.4)}
          className="flex h-10 w-10 items-center justify-center border border-white/40 text-white hover:bg-white/10"
        >
          <Minus size={18} aria-hidden />
        </button>
        <span aria-live="polite" className="w-14 text-center text-[14px] font-semibold text-white">
          {Math.round(scale * 100)}%
        </span>
        <button
          type="button"
          aria-label="Aumenta zoom mappa"
          onClick={() => zoom(1.4)}
          className="flex h-10 w-10 items-center justify-center border border-white/40 text-white hover:bg-white/10"
        >
          <Plus size={18} aria-hidden />
        </button>
        <button
          type="button"
          aria-label="Azzera zoom mappa"
          onClick={() => {
            setScale(1);
            setOffset({ x: 0, y: 0 });
          }}
          className="ddb-cond min-h-10 border border-white/40 px-3 py-1.5 text-[11.5px] font-bold tracking-[0.06em] text-white uppercase hover:bg-white/10"
        >
          Adatta
        </button>
        <button
          type="button"
          aria-label="Chiudi mappa"
          onClick={onClose}
          className="flex h-10 w-10 items-center justify-center bg-[#b42318] text-white hover:bg-[#8f1d14]"
        >
          <X size={19} aria-hidden />
        </button>
      </div>
      <div
        className="relative flex-1 touch-none overflow-hidden"
        onWheel={(e) => zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15)}
        onPointerDown={(e) => {
          (e.target as HTMLElement).setPointerCapture(e.pointerId);
          pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
          if (pointers.current.size === 2) {
            const [a, b] = [...pointers.current.values()];
            if (a && b) pinchDist.current = Math.hypot(a.x - b.x, a.y - b.y);
          }
        }}
        onPointerMove={(e) => {
          const prev = pointers.current.get(e.pointerId);
          if (!prev) return;
          pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
          if (pointers.current.size === 2) {
            const [a, b] = [...pointers.current.values()];
            if (a && b) {
              const dist = Math.hypot(a.x - b.x, a.y - b.y);
              if (pinchDist.current) zoom(dist / pinchDist.current);
              pinchDist.current = dist;
            }
          } else if (scale > 1) {
            setOffset((o) => ({ x: o.x + e.clientX - prev.x, y: o.y + e.clientY - prev.y }));
          }
        }}
        onPointerUp={(e) => {
          pointers.current.delete(e.pointerId);
          pinchDist.current = null;
        }}
        onPointerCancel={(e) => {
          pointers.current.delete(e.pointerId);
          pinchDist.current = null;
        }}
        onDoubleClick={() => zoom(scale > 1 ? 1 / scale : 2)}
      >
        <img
          src={url}
          alt={`Mappa di ${title}`}
          draggable={false}
          className="absolute inset-0 m-auto max-h-full max-w-full object-contain select-none"
          style={{
            transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
            cursor: scale > 1 ? "grab" : "zoom-in",
          }}
        />
      </div>
      <p className="px-3 py-2 pb-safe text-center text-[13px] text-white/70">
        Pizzica o usa +/− per ingrandire, trascina per spostare la mappa, doppio tocco per zoom rapido.
      </p>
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
      {tab === "schizzi" && <ChapterHeading title="Note e schizzi" intro="Appunti liberi e disegni a mano: mappe, simboli, idee." />}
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
          heading="Note scritte"
          intro="Appunti liberi: indizi, nomi e idee da non perdere tra una sessione e l'altra."
          emptyTitle="Nessuna nota ancora"
          emptyText="Scrivi qui idee, indizi, nomi da ricordare e tutto ciò che non deve andare perduto tra una sessione e l'altra."
          addLabel="Scrivi la prima nota"
          titleLabel="Titolo della nota"
          titlePlaceholder="Es. Indizi sulla cripta"
          extraLabel="Categoria o tag"
          extraPlaceholder="Es. Indizi, Da fare, Nomi…"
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
