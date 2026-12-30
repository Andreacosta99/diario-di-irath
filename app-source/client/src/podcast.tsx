import { useState } from "react";
import { Check, Headphones, Pencil, Play, Plus, Share2, Trash2, X } from "lucide-react";
import { newId, type Character } from "./editable";

/* Podcast in Diario (dal 2026-12-29, prima in Extra): due serie volute da Andrea —
   la campagna dal punto di vista di Irath e gli episodi pratici per lui
   (equipaggiamento e scheda). Episodi aggiungibili, modificabili ed
   eliminabili, salvati nella scheda come tutto il resto. Dal 2026-12-30
   l'unico episodio dai diari sta nel repository GitHub pubblico
   (podcast.js, MP3 ricompresso): il file viene caricato solo quando Andrea
   preme Ascolta, mai all'apertura del Diario. La condivisione manda alla
   pagina Podcast stabile, non al file JavaScript. */

export type PodcastEpisode = Character["podcasts"][number];
type SeriesId = PodcastEpisode["series"];

const SERIES: { id: SeriesId; title: string; intro: string; empty: string }[] = [
  {
    id: "campagna",
    title: "Campagna — dal punto di vista di Irath",
    intro: "Recap e cronache della campagna raccontati da Irath, dopo ogni sessione.",
    empty: "Nessun episodio ancora: aggiungi il primo recap della campagna.",
  },
  {
    id: "personale",
    title: "Per me — equipaggiamento e scheda",
    intro: "Episodi pratici su equipaggiamento, oggetti magici e scheda, da riascoltare prima di giocare.",
    empty: "Nessun episodio ancora: aggiungi il primo episodio su equipaggiamento e scheda.",
  },
];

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

function isPlayable(url: string): boolean {
  return /^https?:\/\/\S+$/i.test(url.trim());
}

const PODCAST_FILE_URL = "https://andreacosta99.github.io/diario-di-irath/podcast.js";
const PODCAST_PAGE_URL = "https://andreacosta99.github.io/diario-di-irath/?v=56#podcast";

function isGithubPodcast(episode: PodcastEpisode): boolean {
  return /\/podcast\.js(?:[?#].*)?$/i.test(episode.audioUrl.trim());
}

declare global {
  interface Window {
    PODCAST_IRATH?: string;
    PODCAST_IRATH_READY?: Promise<string>;
  }
}

let podcastAudioPromise: Promise<string> | null = null;

function loadGithubPodcastAudio(): Promise<string> {
  if (typeof window !== "undefined" && window.PODCAST_IRATH) {
    return Promise.resolve(window.PODCAST_IRATH);
  }
  if (podcastAudioPromise) return podcastAudioPromise;
  podcastAudioPromise = new Promise<string>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = PODCAST_FILE_URL;
    script.async = true;
    script.dataset.podcastIrath = "true";
    script.onload = () => {
      if (window.PODCAST_IRATH) {
        resolve(window.PODCAST_IRATH);
      } else if (window.PODCAST_IRATH_READY) {
        // podcast.js carica podcast-1.js e podcast-2.js e ricompone l'audio.
        window.PODCAST_IRATH_READY.then(resolve).catch(() => {
          podcastAudioPromise = null;
          reject(new Error("Audio non caricato dalle parti podcast-1.js/podcast-2.js."));
        });
      } else {
        podcastAudioPromise = null;
        script.remove();
        reject(new Error("Audio non trovato nel file podcast.js."));
      }
    };
    script.onerror = () => {
      podcastAudioPromise = null;
      script.remove();
      reject(new Error("Non riesco a caricare l'audio dal repository GitHub."));
    };
    document.head.appendChild(script);
  });
  return podcastAudioPromise;
}

type Draft = {
  id: string | null;
  series: SeriesId;
  title: string;
  dateText: string;
  description: string;
  audioUrl: string;
};

export function PodcastSection({
  character,
  saving,
  onSaveCharacter,
}: {
  character: Character;
  saving: boolean;
  onSaveCharacter: (character: Character) => void;
}) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [shareStatus, setShareStatus] = useState<Record<string, string>>({});
  const [loadedAudio, setLoadedAudio] = useState<Record<string, string>>({});
  const [loadingAudio, setLoadingAudio] = useState<Record<string, boolean>>({});
  const [audioError, setAudioError] = useState<Record<string, string>>({});

  const saveEpisodes = (podcasts: PodcastEpisode[]) =>
    onSaveCharacter({ ...character, podcasts });

  const startNew = (series: SeriesId) => {
    setDraft({
      id: null,
      series,
      title: "",
      dateText: new Date().toISOString().slice(0, 10),
      description: "",
      audioUrl: "",
    });
    setError("");
    setConfirmDelete(null);
  };

  const startEdit = (episode: PodcastEpisode) => {
    setDraft({ ...episode });
    setError("");
    setConfirmDelete(null);
  };

  const submit = () => {
    if (!draft) return;
    if (!draft.title.trim()) {
      setError("Serve un titolo per salvare l'episodio.");
      return;
    }
    const audioUrl = draft.audioUrl.trim();
    if (audioUrl && !isPlayable(audioUrl)) {
      setError("Il link audio deve iniziare con http:// o https:// (oppure lascialo vuoto finché la registrazione non è pronta).");
      return;
    }
    const episode: PodcastEpisode = {
      id: draft.id ?? newId("pod"),
      series: draft.series,
      title: draft.title.trim().slice(0, 160),
      dateText: draft.dateText.trim().slice(0, 40),
      description: draft.description.slice(0, 2000),
      audioUrl: audioUrl.slice(0, 2000),
    };
    saveEpisodes(
      draft.id
        ? character.podcasts.map((e) => (e.id === draft.id ? episode : e))
        : [...character.podcasts, episode],
    );
    setDraft(null);
    setError("");
  };

  const prepareGithubAudio = async (episode: PodcastEpisode) => {
    if (loadedAudio[episode.id] || loadingAudio[episode.id]) return;
    setLoadingAudio((state) => ({ ...state, [episode.id]: true }));
    setAudioError((state) => ({ ...state, [episode.id]: "" }));
    try {
      const src = await loadGithubPodcastAudio();
      setLoadedAudio((state) => ({ ...state, [episode.id]: src }));
    } catch {
      setAudioError((state) => ({
        ...state,
        [episode.id]: "Audio non caricato: controlla la connessione e riprova.",
      }));
    } finally {
      setLoadingAudio((state) => ({ ...state, [episode.id]: false }));
    }
  };

  const share = async (episode: PodcastEpisode) => {
    const url = isGithubPodcast(episode) ? PODCAST_PAGE_URL : episode.audioUrl.trim();
    const done = (text: string) =>
      setShareStatus((s) => ({ ...s, [episode.id]: text }));
    try {
      if (navigator.share) {
        await navigator.share({ title: episode.title, text: episode.title, url });
        done("Link condiviso.");
        return;
      }
      throw new Error("share non disponibile");
    } catch {
      try {
        await navigator.clipboard.writeText(url);
        done("Link copiato: incollalo dove vuoi.");
      } catch {
        done(`Copia il link a mano: ${url}`);
      }
    }
  };

  const inputClass =
    "w-full rounded-[3px] border border-[#d9d9d9] bg-white px-3 py-2 text-[15px] text-[#242424] outline-none placeholder:text-[#9a9a9a] focus:border-[#b42318]";
  const labelClass = "ddb-label block !text-left !text-[11px]";

  const form = draft && (
    <form
      className="mt-3 rounded-[5px] border border-[#dedede] bg-[#fafafa] px-3.5 py-3"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <h3 className="ddb-cond text-[13px] font-bold tracking-[0.05em] uppercase">
        {draft.id ? "Modifica episodio" : "Nuovo episodio"} ·{" "}
        {SERIES.find((s) => s.id === draft.series)?.title}
      </h3>
      <div className="mt-2.5 grid gap-3 sm:grid-cols-[minmax(0,1fr)_170px]">
        <div>
          <label htmlFor="pod-title" className={labelClass}>Titolo</label>
          <input
            id="pod-title"
            aria-label="Titolo dell'episodio"
            value={draft.title}
            maxLength={160}
            placeholder="Es. Recap: la notte in mongolfiera"
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            className={`${inputClass} mt-1`}
          />
        </div>
        <div>
          <label htmlFor="pod-date" className={labelClass}>Data</label>
          <input
            id="pod-date"
            aria-label="Data dell'episodio"
            type="date"
            value={/^\d{4}-\d{2}-\d{2}$/.test(draft.dateText) ? draft.dateText : ""}
            onChange={(e) => setDraft({ ...draft, dateText: e.target.value })}
            className={`${inputClass} mt-1`}
          />
        </div>
      </div>
      <div className="mt-3">
        <label htmlFor="pod-desc" className={labelClass}>Descrizione</label>
        <textarea
          id="pod-desc"
          aria-label="Descrizione dell'episodio"
          value={draft.description}
          maxLength={2000}
          rows={3}
          placeholder="Di cosa parla l'episodio, cosa ricordare, quando ascoltarlo…"
          onChange={(e) => setDraft({ ...draft, description: e.target.value })}
          className={`${inputClass} mt-1 resize-y leading-relaxed`}
        />
      </div>
      <div className="mt-3">
        <label htmlFor="pod-url" className={labelClass}>Link audio (MP3)</label>
        <input
          id="pod-url"
          aria-label="Link audio dell'episodio"
          type="url"
          inputMode="url"
          value={draft.audioUrl}
          maxLength={2000}
          placeholder="https://…/episodio.mp3 — vuoto finché la registrazione non è pronta"
          onChange={(e) => setDraft({ ...draft, audioUrl: e.target.value })}
          className={`${inputClass} mt-1`}
        />
      </div>
      {error && (
        <p role="alert" className="mt-2 text-[14px] font-semibold text-[#b42318]">{error}</p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={saving}
          className="ddb-cond inline-flex min-h-10 items-center gap-1.5 bg-[#b42318] px-4 py-2 text-[12px] font-bold tracking-[0.06em] text-white uppercase hover:bg-[#8f1d14] disabled:opacity-50"
        >
          <Check size={14} aria-hidden /> {saving ? "Salvo…" : "Salva episodio"}
        </button>
        <button
          type="button"
          onClick={() => { setDraft(null); setError(""); }}
          className="ddb-cond inline-flex min-h-10 items-center gap-1.5 border border-[#ccc] px-4 py-2 text-[12px] font-bold tracking-[0.06em] uppercase hover:border-[#b42318] hover:text-[#b42318]"
        >
          <X size={14} aria-hidden /> Annulla
        </button>
      </div>
    </form>
  );

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="text-center">
        <span className="ddb-cond block text-[12px] font-bold tracking-[0.08em] text-[#8f1d14] uppercase">
          Versione v56
        </span>
        <p className="mt-1 text-[14.5px] leading-relaxed text-[#555]">
          Due serie audio del diario: la campagna raccontata da Irath e gli episodi pratici
          su equipaggiamento e scheda. L'unico episodio dai diari è salvato nel repository
          GitHub pubblico e si carica solo quando premi Ascolta.
        </p>
      </div>
      {SERIES.map((series) => {
        const episodes = character.podcasts
          .filter((e) => e.series === series.id)
          .slice()
          .sort((a, b) => (b.dateText || "").localeCompare(a.dateText || ""));
        return (
          <section key={series.id} aria-label={`Podcast: ${series.title}`}>
            <h2 className="ddb-cond flex items-center gap-2 text-[16px] font-bold tracking-[0.04em] uppercase">
              <Headphones size={18} aria-hidden className="shrink-0 text-[#b42318]" />
              {series.title}
            </h2>
            <p className="mt-0.5 text-[14px] text-[#6b6b6b]">{series.intro}</p>
            {episodes.length === 0 && (
              <p className="mt-2.5 rounded-[5px] border border-dashed border-[#c9c9c9] bg-white px-4 py-3 text-[14.5px] text-[#555]">
                {series.empty}
              </p>
            )}
            <ul className="mt-2.5 space-y-2.5">
              {episodes.map((episode) => (
                <li
                  key={episode.id}
                  className="rounded-[5px] border border-[#dedede] bg-white px-4 py-3.5"
                >
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                    <h3 className="min-w-0 flex-1 text-[17px] leading-snug font-semibold">
                      {episode.title}
                    </h3>
                    {episode.dateText && (
                      <span className="text-[13px] whitespace-nowrap text-[#6b6b6b]">
                        {formatDate(episode.dateText)}
                      </span>
                    )}
                  </div>
                  {episode.description && (
                    <p className="mt-1 text-[14.5px] leading-relaxed text-[#333]">
                      {episode.description}
                    </p>
                  )}
                  {isPlayable(episode.audioUrl) ? (
                    <div className="mt-2.5">
                      {isGithubPodcast(episode) && !loadedAudio[episode.id] ? (
                        <button
                          type="button"
                          disabled={loadingAudio[episode.id]}
                          onClick={() => void prepareGithubAudio(episode)}
                          aria-label={`Ascolta: ${episode.title}`}
                          className="ddb-cond inline-flex min-h-11 items-center gap-2 bg-[#b42318] px-4 py-2 text-[12.5px] font-bold tracking-[0.06em] text-white uppercase hover:bg-[#8f1d14] disabled:opacity-60"
                        >
                          <Play size={16} aria-hidden />
                          {loadingAudio[episode.id] ? "Carico l'audio…" : "Ascolta l'episodio"}
                        </button>
                      ) : (
                        <audio
                          controls
                          autoPlay={isGithubPodcast(episode)}
                          preload={isGithubPodcast(episode) ? "auto" : "none"}
                          src={isGithubPodcast(episode) ? loadedAudio[episode.id] : episode.audioUrl.trim()}
                          aria-label={`Ascolta: ${episode.title}`}
                          className="w-full"
                        />
                      )}
                      {audioError[episode.id] && (
                        <p role="alert" className="mt-1.5 text-[13.5px] font-semibold text-[#b42318]">
                          {audioError[episode.id]}
                        </p>
                      )}
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void share(episode)}
                          aria-label={`Condividi o copia il link di: ${episode.title}`}
                          className="ddb-cond inline-flex min-h-10 items-center gap-1.5 bg-[#b42318] px-3.5 py-2 text-[12px] font-bold tracking-[0.06em] text-white uppercase hover:bg-[#8f1d14]"
                        >
                          <Share2 size={14} aria-hidden /> Condividi / copia link
                        </button>
                        <a
                          href={isGithubPodcast(episode) ? PODCAST_PAGE_URL : episode.audioUrl.trim()}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[14px] font-semibold text-[#b42318] underline"
                        >
                          {isGithubPodcast(episode) ? "Apri pagina Podcast" : "Apri l'audio"}
                        </a>
                      </div>
                      {shareStatus[episode.id] && (
                        <p role="status" className="mt-1.5 text-[13.5px] break-all text-[#555]">
                          {shareStatus[episode.id]}
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="mt-2 text-[13.5px] text-[#6b6b6b] italic">
                      Audio in arrivo: incolla il link con «Modifica episodio» quando la
                      registrazione è pronta.
                    </p>
                  )}
                  <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-[#f0f0f0] pt-2.5">
                    <button
                      type="button"
                      onClick={() => startEdit(episode)}
                      aria-label={`Modifica episodio: ${episode.title}`}
                      className="ddb-cond inline-flex min-h-9 items-center gap-1.5 border border-[#ccc] px-3 py-1.5 text-[11.5px] font-bold tracking-[0.05em] uppercase hover:border-[#b42318] hover:text-[#b42318]"
                    >
                      <Pencil size={13} aria-hidden /> Modifica episodio
                    </button>
                    {confirmDelete === episode.id ? (
                      <span className="inline-flex flex-wrap items-center gap-2">
                        <span className="text-[13.5px] font-semibold">
                          Eliminare «{episode.title}»?
                        </span>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => {
                            saveEpisodes(character.podcasts.filter((e) => e.id !== episode.id));
                            setConfirmDelete(null);
                            if (draft?.id === episode.id) setDraft(null);
                          }}
                          className="ddb-cond inline-flex min-h-9 items-center bg-[#b42318] px-3 py-1.5 text-[11.5px] font-bold tracking-[0.05em] text-white uppercase hover:bg-[#8f1d14] disabled:opacity-50"
                        >
                          Sì, elimina
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(null)}
                          className="ddb-cond inline-flex min-h-9 items-center border border-[#ccc] px-3 py-1.5 text-[11.5px] font-bold tracking-[0.05em] uppercase"
                        >
                          Annulla
                        </button>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(episode.id)}
                        aria-label={`Elimina episodio: ${episode.title}`}
                        className="ddb-cond inline-flex min-h-9 items-center gap-1.5 border border-[#ccc] px-3 py-1.5 text-[11.5px] font-bold tracking-[0.05em] uppercase hover:border-[#b42318] hover:text-[#b42318]"
                      >
                        <Trash2 size={13} aria-hidden /> Elimina
                      </button>
                    )}
                  </div>
                  {draft?.id === episode.id && form}
                </li>
              ))}
            </ul>
            {draft && draft.id === null && draft.series === series.id && form}
            <button
              type="button"
              onClick={() => startNew(series.id)}
              aria-label={`Aggiungi episodio alla serie: ${series.title}`}
              className="ddb-cond mt-3 inline-flex min-h-10 items-center gap-1.5 border border-[#b42318] px-4 py-2 text-[12px] font-bold tracking-[0.06em] text-[#b42318] uppercase hover:bg-[#b42318] hover:text-white"
            >
              <Plus size={14} aria-hidden /> Aggiungi episodio
            </button>
          </section>
        );
      })}
    </div>
  );
}
