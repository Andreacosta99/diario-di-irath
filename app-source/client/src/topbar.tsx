import {
  BookOpen,
  Dices,
  Feather,
  ListOrdered,
  Pencil,
  Shield,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import iconImage from "./assets/irath-icona.jpg";

/** Pagine raggiungibili dalla barra nera: identiche, nello stesso ordine e
 *  nelle stesse posizioni in ogni pagina del diario. La Modalità sessione
 *  NON è qui: si raggiunge solo dall'Indice. */
export type NavPage = "diario" | "irath" | "manuale" | "dadi" | "extra" | "indice";

const NAV_ITEMS: { id: NavPage; label: string; ariaLabel: string; icon: LucideIcon }[] = [
  { id: "diario", label: "Diario", ariaLabel: "Diario: sessioni, lore, party e note", icon: Feather },
  { id: "irath", label: "Scheda", ariaLabel: "Scheda del personaggio", icon: Shield },
  { id: "manuale", label: "Manuale", ariaLabel: "Manuale consultabile", icon: BookOpen },
  { id: "dadi", label: "Dadi", ariaLabel: "Dadi digitali", icon: Dices },
  { id: "extra", label: "Extra", ariaLabel: "Extra: progressione e backup", icon: TrendingUp },
  { id: "indice", label: "Indice", ariaLabel: "Indice del diario", icon: ListOrdered },
];

export type TopBarCharacter = {
  title: { full: string };
  name: string;
  className: string;
  species: string;
  level: number;
  /** Giuramento/sottoclasse: mostrato in modo discreto nel sottotitolo. */
  subclass?: string;
};

/** Barra nera superiore, uguale in tutte le pagine: a sinistra immagine e
 *  nome di Irath (collegamento alla Scheda), a destra sempre gli stessi sei
 *  pulsanti nello stesso ordine, con Indice ultimo sulla destra. La pagina
 *  attiva è evidenziata in rosso senza spostare gli altri pulsanti.
 *  Sotto gli 820px i pulsanti vanno a capo in una riga intera da sei, sempre
 *  nella stessa posizione, così si trovano a colpo d'occhio anche da telefono. */
export function TopBar({
  character,
  active,
  pageTitle,
  onGo,
  manage,
}: {
  character: TopBarCharacter | null;
  /** Pagina corrente; null per pagine fuori dal menu (Copertina, Modalità sessione). */
  active: NavPage | null;
  pageTitle: string;
  onGo: (page: NavPage) => void;
  /** Solo in Scheda: matita «Gestisci» accanto al nome, apre il modulo di modifica. */
  manage?: { expanded: boolean; onToggle: () => void };
}) {
  const title = character ? character.title.full : "Diario di Irath";
  const subtitleRest = character
    ? `${character.name} · ${character.className} ${character.species} · Livello ${character.level}` +
      (character.subclass ? ` · ${character.subclass}` : "")
    : pageTitle;
  return (
    <header className="top-banner z-20 bg-[#262626] shadow-[0_2px_8px_rgba(0,0,0,.5)]">
      <div className="topbar-shell flex flex-wrap items-center gap-x-4 gap-y-2 px-1 py-2.5 sm:px-2 sm:py-3">
        {/* Immagine e nome di Irath: collegamento alla Scheda. In Scheda, accanto
            al nome, la matita «Gestisci» (icona, niente bottone testuale). */}
        <div className="flex min-w-0 flex-1 items-center gap-x-2">
          <button
            type="button"
            aria-label="Apri la scheda di Irath"
            title="Apri la scheda di Irath"
            onClick={() => onGo("irath")}
            className="flex min-w-0 flex-1 cursor-pointer items-center gap-x-3 text-left min-[820px]:gap-x-4"
          >
            <img
              src={iconImage}
              alt={character ? `Icona di ${character.title.full}` : "Icona di Irath"}
              className="h-11 w-11 shrink-0 border border-[#8f1d14] object-cover object-[62%_18%] sm:h-12 sm:w-12"
            />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[17px] leading-snug font-medium text-white min-[560px]:text-[20px]">
                {title}
              </span>
              {/* Sottotitolo intero, mai troncato: va a capo se serve, così il
                  giuramento si legge sempre. Su telefono resta pagina + giuramento. */}
              <span className="mt-0.5 block text-[13px] leading-snug whitespace-normal text-[#c8c8c8]">
                <span className="hidden min-[560px]:inline">{subtitleRest}</span>
                <span className="min-[560px]:hidden">
                  {pageTitle}
                  {character?.subclass ? ` · ${character.subclass}` : ""}
                </span>
              </span>
            </span>
          </button>
          {manage && (
            <button
              type="button"
              aria-label={manage.expanded ? "Chiudi il modulo Gestisci scheda" : "Gestisci scheda: modifica i dati del personaggio"}
              aria-expanded={manage.expanded}
              title="Gestisci scheda"
              onClick={manage.onToggle}
              className={`flex h-9 w-9 shrink-0 items-center justify-center border ${
                manage.expanded
                  ? "border-[#e0655a] bg-[#b42318] text-white"
                  : "border-[#8f1d14] bg-[#1c1c1c] text-[#e0655a] hover:border-[#b42318] hover:bg-[#2e2e2e]"
              }`}
            >
              <Pencil size={16} aria-hidden />
            </button>
          )}
        </div>
        {/* Menu di navigazione: stessi pulsanti, stesso ordine, Indice a destra */}
        <nav
          aria-label="Pagine del diario"
          className="order-3 grid w-full grid-cols-6 gap-1.5 min-[820px]:order-none min-[820px]:flex min-[820px]:w-auto min-[820px]:shrink-0 min-[820px]:gap-2"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-label={item.ariaLabel}
                aria-current={isActive ? "page" : undefined}
                onClick={() => onGo(item.id)}
                className={`ddb-cond inline-flex min-h-12 min-w-0 flex-col items-center justify-center gap-0.5 border px-0.5 py-1.5 text-[10.5px] font-bold tracking-normal whitespace-nowrap text-white uppercase min-[820px]:min-h-10 min-[820px]:flex-row min-[820px]:gap-1.5 min-[820px]:px-3.5 min-[820px]:text-[12px] min-[820px]:tracking-[0.05em] ${
                  isActive
                    ? "border-[#e0655a] bg-[#b42318]"
                    : "border-[#8f1d14] bg-[#1c1c1c] hover:border-[#b42318] hover:bg-[#2e2e2e]"
                }`}
              >
                <Icon size={15} aria-hidden strokeWidth={2} className={isActive ? "text-white" : "text-[#e0655a]"} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
