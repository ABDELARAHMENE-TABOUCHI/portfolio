"use client";
import { useState, useEffect, useRef } from "react";
import { useLang } from "./language";
import { profile } from "./data";
import activity from "./activity.json";
import { Icon } from "./ui";

const paths = [
  [
    "Texte médical|Medical text",
    "PubMedBERT",
    "Entités|Entities",
    "F1 micro|Micro F1",
  ],
  ["Visage|Face", "CNN", "7 classes", "Évaluation|Evaluation"],
  [
    "Documents",
    "Lemmatisation|Lemmatization",
    "Index inversé|Inverted index",
    "Classement|Ranking",
  ],
  ["Données|Data", "SVM", "Scores", "Courbe ROC|ROC curve"],
  ["Population", "Sélection|Selection", "Croisement|Crossover", "Mutation"],
  ["Profils|Profiles", "Interface", "Application", "Base de données|Database"],
  [
    "Entrées|Input",
    "Scripts C#|C# scripts",
    "Objets|Objects",
    "Scène Unity|Unity scene",
  ],
];
const notes = [
  [
    "Le F1 mesure la détection des entités sur BC5CDR. Il ne valide pas un usage clinique.",
    "F1 measures entity detection on BC5CDR. It does not establish clinical validity.",
  ],
  [
    "Une expression faciale ne suffit pas à connaître l’état émotionnel d’une personne.",
    "A facial expression alone cannot establish a person’s emotional state.",
  ],
  [
    "Le nombre de documents décrit la taille du corpus. La pertinence dépend de la requête.",
    "The document count measures corpus size. Relevance depends on the query.",
  ],
  [
    "Le protocole de partitionnement de cette étude n’est pas documenté. La démo utilise des données distinctes.",
    "The original data split is undocumented. The demo uses separate data.",
  ],
  [
    "La meilleure solution trouvée dépend de la population initiale et du nombre de générations.",
    "The best solution found depends on the initial population and generation count.",
  ],
  [
    "La démonstration publique doit préserver la confidentialité des profils.",
    "A public demo must protect profile privacy.",
  ],
  [
    "Le prototype permet de tester les interactions à l’échelle d’une scène.",
    "The prototype tests interactions within a single scene.",
  ],
];
export function Pipeline({
  index,
  compact = false,
}: {
  index: number;
  compact?: boolean;
}) {
  const { en, t } = useLang();
  return (
    <div className={compact ? "flow compact" : "flow"}>
      <ol aria-label="Architecture">
        {paths[index].map((s, i) => (
          <li key={s}>
            <b>0{i + 1}</b>
            {s.split("|")[+en] || s.split("|")[0]}
          </li>
        ))}
      </ol>
      {compact && (
        <>
          <h3>{t("Portée et limites", "Scope and limits")}</h3>
          <p>{notes[index][+en]}</p>
        </>
      )}
    </div>
  );
}
const shots = [
  ["analysis-studio", "entity-explorer"],
  ["analytics", "live-camera"],
];
export function Screens({ index }: { index: number }) {
  const { t } = useLang(),
    [n, set] = useState(0),
    ref = useRef<HTMLDialogElement>(null);
  const file = shots[index][n],
    alt = [
      [
        t("Analyse de texte", "Text analysis"),
        t("Explorateur d’entités", "Entity explorer"),
      ],
      [t("Statistiques", "Analytics"), t("Caméra en direct", "Live camera")],
    ][index][n];
  const src =
    JSON.parse(process.env.NEXT_PUBLIC_SHOTS || "{}")[file] ||
    "/screens/" + file + ".png";
  return (
    <div className="shots">
      <button
        onClick={() => ref.current?.showModal()}
        aria-label={t("Agrandir", "Enlarge") + " · " + alt}
      >
        <img src={src} alt={alt} />
        <Icon name="expand" />
      </button>
      <div>
        {shots[index].map((f, i) => (
          <button key={f} aria-pressed={i === n} onClick={() => set(i)}>
            0{i + 1}
          </button>
        ))}
        <span>{alt}</span>
      </div>
      <dialog ref={ref} aria-label={alt} onClick={() => ref.current?.close()}>
        <img src={src} alt={alt} />
        <button aria-label={t("Fermer", "Close")}>
          <Icon name="close" />
        </button>
      </dialog>
    </div>
  );
}
export function Activity() {
  const { t, en } = useLang(),
    [items, set] = useState(activity),
    ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (location.protocol === "file:") return;
    const controller = new AbortController();
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        fetch("/api/activity", { signal: controller.signal })
          .then((r) => r.json())
          .then((data) => {
            if (Array.isArray(data) && data.length) set(data);
          })
          .catch(() => {});
      },
      { rootMargin: "300px" },
    );
    io.observe(ref.current!);
    return () => {
      io.disconnect();
      controller.abort();
    };
  }, []);
  return (
    <div ref={ref} className="activity">
      <h3>{t("Activité GitHub", "GitHub activity")}</h3>
      {items.map(({ name, date }) => (
        <a
          key={name}
          href={profile.github + "/" + encodeURIComponent(name)}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span>{name}</span>
          <time dateTime={date}>
            {new Date(date).toLocaleDateString(en ? "en-GB" : "fr-FR", {
              timeZone: "UTC",
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </time>
          <Icon name="external" size={14} />
        </a>
      ))}
    </div>
  );
}
export function Theme() {
  const { t } = useLang(),
    [day, set] = useState(false);
  function apply(light: boolean) {
    document.documentElement.dataset.theme = light ? "day" : "night";
    document
      .querySelector(".hero-content")
      ?.dispatchEvent(new Event("repaint"));
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", light ? "#e6ded0" : "#090a0d");
    set(light);
  }
  useEffect(() => {
    try {
      apply(localStorage.getItem("at-day") === "1");
    } catch {}
  }, []);
  const label = day ? t("Mode nuit", "Night mode") : t("Mode jour", "Day mode");
  return (
    <button
      className="day-switch"
      title={label}
      aria-label={label}
      onClick={() => {
        apply(!day);
        try {
          localStorage.setItem("at-day", day ? "0" : "1");
        } catch {}
      }}
    >
      {day ? "☾" : "☼"}
    </button>
  );
}
export function Score({ value }: { value: number }) {
  const { en } = useLang(),
    ref = useRef<HTMLSpanElement>(null);
  const format = (v: number) =>
    en ? v.toFixed(2) + "%" : v.toFixed(2).replace(".", ",") + " %";
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let id = 0;
    const start = performance.now();
    function run(now: number) {
      const u = Math.max(0, 1 - (now - start) / 850);
      if (ref.current) ref.current.textContent = format(value * (1 - u ** 3));
      if (u) id = requestAnimationFrame(run);
    }
    id = requestAnimationFrame(run);
    return () => cancelAnimationFrame(id);
  }, [value, en]);
  return (
    <strong aria-label={format(value)}>
      <span ref={ref} aria-hidden="true">
        {format(value)}
      </span>
    </strong>
  );
}
