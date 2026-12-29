"use client";
import { useEffect, useMemo, useState } from "react";
import {
  evolve,
  makePoints,
  stations,
  initialOrder,
  distance,
} from "./algorithm.mjs";
import { Icon, SectionTitle } from "./ui";
import { useLang } from "./language";
import { Digits, Svm, Camera } from "./experiments";
import Race from "./race";
import { normalise, numberLabel } from "./data";

function Circuit({ auto }: { auto: boolean }) {
  const { t, en } = useLang();
  const [seed, setSeed] = useState(0);
  const [step, setStep] = useState(0);
  const [running, setRunning] = useState(auto);
  const points: number[][] = useMemo(
    () => (seed === 0 ? stations : makePoints(seed)),
    [seed],
  );
  const history = useMemo(() => evolve(points, seed + 73), [points, seed]);
  const last = history.length - 1;
  const route = history[step];
  const base = distance(points, initialOrder);
  const gain = (1 - route.length / base) * 100;
  useEffect(() => {
    if (!running) return;
    if (step >= last) {
      setRunning(false);
      return;
    }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStep(last);
      return;
    }
    const timeout = setTimeout(
      () => setStep((v) => Math.min(v + 1, last)),
      step === 0 ? 1050 : step < 6 ? 410 : 95,
    );
    return () => clearTimeout(timeout);
  }, [running, step, last]);
  const path = (order: number[]) =>
    order.map((i) => points[i].join(",")).join(" ");
  const num = (value: number) =>
    value.toLocaleString(en ? "en-US" : "fr-FR", { maximumFractionDigits: 1 });
  return (
    <div className="lab-grid">
      <div className="lab-copy">
        <p className="eyeline">
          {t("Voyageur de commerce", "Travelling salesman")}
        </p>
        <h3>
          {t(
            "Sept étapes, un trajet plus court",
            "Seven stops, one shorter route",
          )}
          <em>.</em>
        </h3>
        <p className="summary">
          {t(
            "Quel chemin passe une fois par chaque étape et revient au départ ? À chaque génération, l’algorithme génétique conserve les meilleurs trajets, les combine et teste des variations.",
            "Which route visits each stop once and returns to the start? The genetic algorithm keeps the best routes, combines them and tests variations.",
          )}
        </p>
        <div className="lab-buttons">
          <button
            className="cta"
            onClick={() => {
              if (step === last) setStep(0);
              setRunning(!running);
            }}
          >
            <Icon
              name={running ? "pause" : step === last ? "restart" : "play"}
              size={16}
            />
            {running
              ? "Pause"
              : step === last
                ? t("Rejouer", "Replay")
                : step
                  ? t("Reprendre", "Resume")
                  : t("Lancer le calcul", "Run optimizer")}
          </button>
          <button
            className="outline"
            onClick={() => {
              setRunning(false);
              setStep(0);
              setSeed((s) => s + 1);
            }}
          >
            <Icon name="shuffle" size={16} />
            {t("Nouveau tracé", "New track")}
          </button>
        </div>
        <p className="fine">
          {t(
            "Démonstration sur des points simulés. Le gain est calculé par rapport au trajet initial et ne garantit pas l’optimum.",
            "Simulated points. Improvement is relative to the initial route. The solution may be suboptimal.",
          )}
        </p>
      </div>
      <div className="lab-screen">
        <div className="readout">
          <span className="indicator" />
          <span>
            {running
              ? t("Calcul en cours", "Computing")
              : step === last
                ? t("Calcul terminé", "Complete")
                : step
                  ? t("En pause", "Paused")
                  : t("Prêt", "Ready")}
          </span>
          <span>
            {t("Gén.", "Gen.")} {numberLabel(step)} / {last}
          </span>
        </div>
        <svg
          className="solver"
          viewBox="0 0 460 340"
          role="img"
          aria-label={
            t("Trajet de ", "Route of ") +
            num(route.length) +
            t(" unités, gain de ", " units, gain of ") +
            num(gain) +
            " %"
          }
        >
          <polygon
            points={path(initialOrder)}
            fill="none"
            stroke="#9e99a0"
            strokeDasharray="5 6"
            strokeWidth="1.6"
          />
          <polygon
            points={path(route.order)}
            fill="#ff712a08"
            stroke="var(--orange)"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {running && (
            <polygon
              className="tracing"
              points={path(route.order)}
              pathLength={1}
              fill="none"
              stroke="#fff2bc"
              strokeWidth="4"
              strokeDasharray=".044 .956"
              strokeLinecap="round"
            />
          )}
          {points.map(([x, y], i) => (
            <g key={i} transform={"translate(" + x + " " + y + ")"}>
              <circle
                r="17"
                fill={i === 0 ? "var(--orange)" : "#1a1c21"}
                stroke={i === 0 ? "#ffccab" : "#b2aea7"}
                strokeWidth="1.4"
              />
              <text
                textAnchor="middle"
                y="5.2"
                fontWeight="700"
                fontSize="15"
                fill={i === 0 ? "#0a090a" : "#fff"}
              >
                {String.fromCharCode(65 + i)}
              </text>
            </g>
          ))}
        </svg>
        <div className="meter">
          <i style={{ width: (step / last) * 100 + "%" }} />
        </div>
        <div className="telemetry">
          <div>
            <small>
              <i />
              {t("Départ", "Start")}
            </small>
            <b>{num(base)}</b>
          </div>
          <div>
            <small>
              <i />
              {t("Meilleur trajet", "Best route")}
            </small>
            <b>{num(route.length)}</b>
          </div>
          <div>
            <small>Gain</small>
            <b className="accent">{num(gain)} %</b>
          </div>
        </div>
        <div className="lab-bottom">
          <span>
            {t("Distances en unités de grille", "Distances in grid units")}
          </span>
          <button
            disabled={step === last}
            onClick={() => {
              setRunning(false);
              setStep((n) => Math.min(n + 1, last));
            }}
          >
            {t("Pas à pas", "Step")} <Icon name="next" size={15} />
          </button>
        </div>
        <span className="sr-only" role="status">
          {step === last
            ? t("Calcul terminé. Gain de ", "Complete. Gain of ") +
              num(gain) +
              " %."
            : ""}
        </span>
      </div>
    </div>
  );
}

function SearchLab() {
  const { projects, t, en } = useLang();
  const samples = projects.slice(0, 5).map((p) => ({
    name: p.name,
    text: normalise(
      [p.name, p.field, p.summary, p.approach, ...p.tags].join(" "),
    ).split(/[^a-z0-9]+/),
  }));
  const [query, setQuery] = useState(t("modèles images", "models images"));
  const [limit, setLimit] = useState(3);
  const words = Array.from(new Set(normalise(query).match(/[a-z0-9]+/g) ?? []));
  const ranked = samples
    .map((s) => ({
      name: s.name,
      hits: words.filter((w) => s.text.includes(w)),
    }))
    .filter((r) => r.hits.length)
    .sort((a, b) => b.hits.length - a.hits.length)
    .slice(0, limit);
  return (
    <div className="lab-grid">
      <div className="lab-copy">
        <p className="eyeline">
          {t("Recherche d’information", "Information retrieval")}
        </p>
        <h3>
          {t("Du mot au résultat", "From query to results")}
          <em>.</em>
        </h3>
        <p className="summary">
          {t(
            "Explorez cinq fiches du portfolio. Plus une fiche contient de mots distincts de votre requête, plus elle remonte dans la liste.",
            "Explore five projects. Each distinct query word found in a project improves its ranking.",
          )}
        </p>
        <label className="search">
          <Icon name="search" />
          <input
            aria-label={t("Mots à rechercher", "Search terms")}
            value={query}
            maxLength={90}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("Ex. Python, images…", "e.g. Python, images…")}
            type="search"
          />
        </label>
        <div className="suggestions">
          {[
            "images",
            "Python",
            t("modèles BERT", "BERT models"),
            t("recherche", "search"),
          ].map((term) => (
            <button key={term} onClick={() => setQuery(term)}>
              {term}
            </button>
          ))}
        </div>
        <p className="fine">
          {t(
            "Cette démo utilise une recherche exacte sans accents, sur un échantillon distinct de l’expérience CISI.",
            "Exact keyword matching, ignoring accents, on samples separate from the CISI experiment.",
          )}
        </p>
      </div>
      <div className="lab-screen ranking">
        <div className="readout">
          <span className="indicator" />
          {t("Classement", "Ranking")}
        </div>
        <label>
          {t("Nombre maximal de réponses", "Result limit")} <b>{limit}</b>
          <input
            type="range"
            min="1"
            max="5"
            value={limit}
            onChange={(e) => setLimit(Number(e.target.value))}
          />
        </label>
        <div aria-live="polite">
          {ranked.length ? (
            ranked.map((row, i) => (
              <div className="rank" key={row.name}>
                <span>{numberLabel(i + 1)}</span> <strong>{row.name}</strong>
                <small>
                  {row.hits.length} / {words.length}
                </small>
                <div className="meter">
                  <i
                    style={{
                      width: (row.hits.length / words.length) * 100 + "%",
                    }}
                  />
                </div>
              </div>
            ))
          ) : (
            <p>
              {words.length
                ? t(
                    "Aucune correspondance. Essayez « Python ».",
                    "No matches. Try Python.",
                  )
                : t(
                    "Saisissez quelques mots pour lancer la recherche.",
                    "Enter keywords to start searching.",
                  )}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
export type Experiment = {
  tab: "route" | "search" | "race" | "digits" | "camera" | "svm";
  run: number;
  auto: boolean;
};
export default function Lab({
  experiment,
  select,
}: {
  experiment: Experiment;
  select: (tab: Experiment["tab"]) => void;
}) {
  const { t, en } = useLang();
  const [expanded, expand] = useState(false);
  const tabs = [
    ["race", t("Course IA", "AI Race")],
    ["camera", t("Caméra", "Camera")],
    ["svm", "SVM"],
    ["digits", t("Chiffres", "Digits")],
    ["route", t("Optimisation", "Optimization")],
    ["search", t("Recherche", "Search")],
  ] as const;
  const primary = tabs.slice(0, 3);
  const extra = tabs.slice(3);
  const additional = extra.find(([tab]) => tab === experiment.tab);
  const shown = additional ? [...primary.slice(0, 2), additional] : primary;
  return (
    <section id="laboratoire" className="block lab">
      <div className="inner" data-reveal="">
        <div className="section-top">
          <SectionTitle
            num="02"
            label={t("Expériences", "Experiments")}
            title={t("Laboratoire IA", "AI laboratory")}
          />
          <div
            className="categories demo-tabs"
            role="group"
            aria-label={t("Démonstration", "Demonstration")}
          >
            {(expanded ? tabs : shown).map(([tab, title]) => (
              <button
                key={tab}
                aria-pressed={experiment.tab === tab}
                onClick={() => select(tab)}
              >
                {title}
              </button>
            ))}
            <button
              className="more-labs"
              aria-expanded={expanded}
              onClick={() => expand(!expanded)}
            >
              {expanded ? t("Réduire", "Less") : t("Plus", "More")}{" "}
              <Icon name="chevron" size={14} />
            </button>
          </div>
        </div>
        {experiment.tab === "race" ? (
          <Race />
        ) : experiment.tab === "digits" ? (
          <Digits />
        ) : experiment.tab === "svm" ? (
          <Svm />
        ) : experiment.tab === "camera" ? (
          <Camera />
        ) : experiment.tab === "route" ? (
          <Circuit key={experiment.run} auto={experiment.auto} />
        ) : (
          <SearchLab key={String(en)} />
        )}
      </div>
    </section>
  );
}
