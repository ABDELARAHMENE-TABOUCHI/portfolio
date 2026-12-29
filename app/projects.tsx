"use client";
import { useEffect, useRef, useState } from "react";
import { useLang } from "./language";
import { profile, featured, normalise, numberLabel, Project } from "./data";
import { Icon, SectionTitle } from "./ui";
import { stations } from "./algorithm.mjs";
import { Pipeline, Screens } from "./pro";
import { Scene } from "./scenes";

type LabLink = (tab: NonNullable<Project["lab"]>) => void;
const emblems = [
  "pulse",
  "face",
  "index",
  "split",
  "dna",
  "cap",
  "cube",
] as const;
const circuit =
  "M48 211 Q43 200 50 188 L103 68 Q111 49 130 61 L200 104 Q215 114 228 105 L321 52 Q336 39 345 58 L409 142 Q420 157 401 165 L311 204 Q293 212 277 226 L210 282 Q195 298 172 282 L61 221 Q51 215 48 211 Z";
function Track({
  active,
  visible,
  choose,
}: {
  active: number;
  visible: number[];
  choose: (i: number) => void;
}) {
  const { projects, t } = useLang();
  const beacon = useRef<SVGGElement>(null);
  const track = useRef<SVGPathElement>(null);
  const at = useRef<number | null>(null);
  useEffect(() => {
    const dot = beacon.current!,
      path = track.current!;
    const len = path.getTotalLength();
    const [x, y] = stations[active];
    let to = 0,
      dist = Infinity;
    for (let i = 0; i < 420; i++) {
      const t = i / 420,
        p = path.getPointAtLength(t * len);
      const d = (p.x - x) ** 2 + (p.y - y) ** 2;
      if (d < dist) {
        dist = d;
        to = t;
      }
    }
    to = (to + 0.041) % 1;
    const origin = at.current ?? (to + 0.77) % 1;
    const delta = ((to - origin + 1.5) % 1) - 0.5;
    const start = performance.now();
    let frame = 0;
    const render = (time: number) => {
      const f =
        window.matchMedia("(prefers-reduced-motion: reduce)").matches || !delta
          ? 1
          : Math.min(1, (time - start) / 700);
      at.current = (origin + delta * f * f * (3 - 2 * f) + 1) % 1;
      const pt = path.getPointAtLength(at.current * len);
      const tangent = path.getPointAtLength((at.current * len + 1) % len);
      dot.setAttribute(
        "transform",
        "translate(" +
          pt.x +
          " " +
          pt.y +
          ") rotate(" +
          ((Math.atan2(tangent.y - pt.y, tangent.x - pt.x) * 180) / Math.PI +
            (delta < 0 ? 180 : 0)) +
          ")",
      );
      if (f < 1) frame = requestAnimationFrame(render);
    };
    render(start);
    return () => cancelAnimationFrame(frame);
  }, [active]);
  return (
    <div
      className="project-map"
      role="group"
      aria-label={t("Circuit des projets", "Project track")}
    >
      <svg
        viewBox="0 0 460 340"
        fill="none"
        aria-hidden="true"
        className="track-svg"
      >
        <defs>
          <pattern
            id="finish"
            width="6"
            height="6"
            patternUnits="userSpaceOnUse"
          >
            <rect width="6" height="6" fill="#101114" />
            <path d="M0 0H3V3H0ZM3 3H6V6H3Z" fill="#efeeef" />
          </pattern>
        </defs>
        <g strokeLinejoin="round">
          <path
            d={circuit}
            transform="translate(0 7)"
            stroke="#070809"
            strokeWidth="22"
          />
          <path d={circuit} stroke="#af4824" strokeWidth="22" />
          <path
            d={circuit}
            stroke="#c2b7b3"
            strokeWidth="21"
            strokeDasharray="6 7"
          />
          <path d={circuit} stroke="#0b0c0f" strokeWidth="17" />
          <path d={circuit} stroke="#212227" strokeWidth="15" />
          <path
            d={circuit}
            stroke="#ff733d"
            strokeWidth="1.65"
            ref={track}
            pathLength="1"
            className="track-path"
          />
          <rect
            x="69"
            y="128"
            width="20"
            height="10"
            fill="url(#finish)"
            transform="rotate(25 79 133)"
          />
          <g ref={beacon} className="beacon">
            <path d="M-9 -5v10M6 -4v8" stroke="#090912" strokeWidth="6" />
            <path
              fill="#ff5a23"
              stroke="#fff3bb"
              d="M-12 -5h3v2L9 -1v-3h2v8H9V1L-9 3v2h-3Z"
            />
            <circle r="2" fill="#18191a" />
          </g>
        </g>
      </svg>
      <div key={active} className="track-emblem" aria-hidden="true">
        <Icon name={emblems[active]} size={34} />
      </div>
      {stations.map(([x, y]: number[], i: number) => (
        <button
          key={i}
          type="button"
          style={{
            left: x / 4.6 + "%",
            top: y / 3.4 + "%",
            animationDelay: i * 75 + "ms",
          }}
          hidden={!visible.includes(i)}
          disabled={!visible.includes(i)}
          aria-pressed={i === active}
          aria-label={
            t("Projet ", "Project ") +
            numberLabel(visible.indexOf(i) + 1) +
            " — " +
            projects[i].name
          }
          onClick={() => choose(i)}
        >
          <span>
            {visible.includes(i) ? numberLabel(visible.indexOf(i) + 1) : "·"}
          </span>
        </button>
      ))}
    </div>
  );
}

function Sources({ project: p, goLab }: { project: Project; goLab: LabLink }) {
  const { t } = useLang();
  return (
    <>
      {p.demo && (
        <a
          href={p.demo}
          target="_blank"
          rel="noopener noreferrer"
          className="small-link"
        >
          {t("Démo en ligne", "Live demo")} <Icon name="external" size={15} />
        </a>
      )}
      {p.repo && (
        <a
          href={profile.github + "/" + p.repo}
          target="_blank"
          rel="noopener noreferrer"
          className="small-link"
        >
          GitHub <Icon name="external" size={15} />
        </a>
      )}
      {p.lab && (
        <button
          type="button"
          className="small-link"
          onClick={() => goLab(p.lab!)}
        >
          {t("Tester la démo", "Try the demo")} <Icon name="route" size={16} />
        </button>
      )}
    </>
  );
}

export default function Projects({
  index,
  choose,
  goLab,
}: {
  index: number;
  choose: (i: number) => void;
  goLab: LabLink;
}) {
  const { t, en, projects } = useLang();
  const [category, setCategory] = useState(
    featured.includes(index) ? "Sélection" : "Tous",
  );
  const [view, setView] = useState("visual");
  const [paused, setPaused] = useState(false);
  const [query, setQuery] = useState("");
  const cinema = useRef<HTMLDialogElement>(null);
  const wheel = useRef(0);
  const swipe = useRef(0);
  const [full, expand] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const touch = useRef<Touch | null>(null);
  const [backwards, setBackwards] = useState(false);
  const change = (next: number, reverse = next < index) => {
    setBackwards(reverse);
    choose(next);
  };
  const match = (i: number, cat = category, q = query) => {
    const project = projects[i];
    const text = normalise(
      [
        project.name,
        project.field,
        project.summary,
        project.approach,
        project.outcome,
        project.result,
        ...project.tags,
      ].join(" "),
    );
    return (
      (cat === "Tous" ||
        (cat === "Sélection" && featured.includes(i)) ||
        project.category === cat) &&
      normalise(q)
        .split(/\s+/)
        .every((word) => text.includes(word))
    );
  };
  const ids = projects.map((_, i) => i);
  const filtered = ids.filter((i) => match(i));
  const p = projects[index];
  const mode = view === "app" && index > 1 ? "visual" : view;
  const map = mode === "track";
  const position = filtered.indexOf(index);
  const nextProject =
    filtered.length > 1
      ? projects[filtered[(position + 1) % filtered.length]]
      : null;
  const select = (cat: string, q: string) => {
    setCategory(cat);
    setQuery(q);
    const matches = ids.filter((i) => match(i, cat, q));
    if (matches.length && !matches.includes(index)) change(matches[0]);
  };
  const show = (n: number) =>
    change(filtered[(position + n + filtered.length) % filtered.length], n < 0);
  const revealStage = () =>
    requestAnimationFrame(() =>
      stage.current?.scrollIntoView({
        block: innerWidth <= 760 ? "start" : "nearest",
      }),
    );
  const browse = (direction: number) => {
    show(direction);
    if (innerWidth <= 760) revealStage();
  };
  const openLab = (tab: NonNullable<Project["lab"]>) => {
    dialog.current?.close();
    goLab(tab);
  };
  return (
    <section className="block projects" id="projets">
      <svg
        className="speedline"
        viewBox="0 0 1440 100"
        preserveAspectRatio="none"
        aria-hidden="true"
        fill="none"
      >
        <defs>
          <path
            id="sprint"
            pathLength="1"
            d="M1480 54H1150 Q1085 54 1059 39 L1031 22 Q974 -11 913 21 L816 70 Q773 90 711 90 H587 Q500 90 461 66 L429 46 Q394 26 335 26 H-40"
          />
        </defs>
        <use href="#sprint" stroke="#1b1c20" strokeWidth="13" />
        <use href="#sprint" stroke="#08090c" strokeWidth="10" />
        <use
          href="#sprint"
          stroke="#ff7039"
          strokeWidth="1.7"
          className="course-line"
        />
        <use
          href="#sprint"
          stroke="#ffe3c6"
          strokeWidth="6"
          className="course-car"
          strokeLinecap="round"
        />
      </svg>
      <div className="inner" data-reveal="">
        <div className="section-top">
          <SectionTitle
            num="01"
            label={t("Réalisations", "Selected work")}
            title={t("Mes projets", "Projects")}
          />
          <a
            className="small-link"
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t("Mon GitHub", "My GitHub")} <Icon name="external" size={16} />
          </a>
        </div>
        <div className="filter-line">
          <div
            className="categories"
            role="group"
            aria-label={t("Catégorie de projet", "Project category")}
          >
            {["Sélection", "Tous", "IA", "Optimisation", "Logiciel"].map(
              (c) => (
                <button
                  type="button"
                  key={c}
                  aria-pressed={c === category}
                  onClick={() => select(c, query)}
                >
                  {en
                    ? (
                        {
                          Sélection: "Featured",
                          Tous: "All",
                          IA: "AI",
                          Optimisation: "Optimization",
                          Logiciel: "Software",
                        } as Record<string, string>
                      )[c]
                    : c}
                  {c === "Tous" && <sup>07</sup>}
                  {c === "Sélection" && <sup>03</sup>}
                </button>
              ),
            )}
          </div>
          <label className="search">
            <Icon name="search" size={18} />
            <input
              type="search"
              aria-label={t(
                "Rechercher un projet ou une technologie",
                "Find a project or technology",
              )}
              placeholder={t("Projet ou technologie", "Project or technology")}
              value={query}
              onChange={(e) =>
                select(
                  category === "Sélection" ? "Tous" : category,
                  e.target.value,
                )
              }
            />
          </label>
        </div>
        {filtered.length ? (
          <>
            <div
              ref={stage}
              className="project-stage"
              onTouchStart={(e) => {
                touch.current =
                  e.touches.length === 1 &&
                  !(e.target as Element).closest("a,button")
                    ? e.nativeEvent.touches[0]
                    : null;
              }}
              onTouchCancel={() => {
                touch.current = null;
              }}
              onTouchEnd={(e) => {
                const start = touch.current;
                touch.current = null;
                if (!start || filtered.length < 2) return;
                const dx = e.changedTouches[0].clientX - start.clientX;
                const dy = e.changedTouches[0].clientY - start.clientY;
                if (Math.abs(dx) > Math.max(52, Math.abs(dy) * 2))
                  show(dx < 0 ? 1 : -1);
              }}
            >
              <div className="project-text">
                <article
                  key={index}
                  aria-live="polite"
                  data-reverse={backwards}
                >
                  <p className="eyeline">
                    <Icon name={emblems[index]} size={21} />{" "}
                    {numberLabel(position + 1)} <span>/</span> {p.field}
                  </p>
                  <h3>{p.name}</h3>
                  <p className="summary">{p.summary}</p>
                  <p className="outcome">
                    <Icon name="check" size={18} />
                    {p.result}
                  </p>
                  <div className="tags">
                    {p.tags.slice(0, 4).map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>
                  <div className="project-actions">
                    <button
                      className="outline"
                      onClick={() => dialog.current?.showModal()}
                    >
                      {t("Détails", "Details")} <Icon name="arrow" size={16} />
                    </button>
                    <Sources project={p} goLab={openLab} />
                  </div>
                </article>
                <div className="steps">
                  <button
                    aria-label={t("Projet précédent", "Previous project")}
                    disabled={filtered.length <= 1}
                    onClick={() => browse(-1)}
                  >
                    <Icon name="back" />
                  </button>
                  <button
                    aria-label={t("Projet suivant", "Next project")}
                    disabled={filtered.length <= 1}
                    onClick={() => browse(1)}
                  >
                    <Icon name="arrow" />
                  </button>
                  <span>
                    {numberLabel(position + 1)} / {numberLabel(filtered.length)}
                  </span>
                  <i className="step-progress" aria-hidden="true">
                    <i
                      style={{
                        transform:
                          "scaleX(" + (position + 1) / filtered.length + ")",
                      }}
                    />
                  </i>
                  {nextProject && (
                    <button className="next-name" onClick={() => browse(1)}>
                      <small>{t("À suivre", "Up next")}</small>{" "}
                      {nextProject.short} <Icon name="arrow" size={16} />
                    </button>
                  )}
                </div>
              </div>
              <div className="showcase">
                <div className="showcase-bar">
                  <div
                    className="views"
                    role="group"
                    aria-label={t("Présentation des projets", "Project layout")}
                  >
                    <button
                      aria-pressed={mode === "visual"}
                      onClick={() => setView("visual")}
                    >
                      <Icon name="cube" size={16} /> {t("Visuel", "Visual")}
                    </button>
                    {index < 2 && (
                      <button
                        aria-pressed={mode === "app"}
                        onClick={() => setView("app")}
                      >
                        Application
                      </button>
                    )}
                    <button
                      aria-pressed={mode === "flow"}
                      onClick={() => setView("flow")}
                    >
                      Architecture
                    </button>
                    <button aria-pressed={map} onClick={() => setView("track")}>
                      <Icon name="route" size={17} /> {t("Circuit", "Track")}
                    </button>
                  </div>
                  <button
                    title={t("Galerie plein écran", "Full screen gallery")}
                    className="fullscreen"
                    hidden={mode === "app" || mode === "flow"}
                    aria-label={t("Galerie plein écran", "Full screen gallery")}
                    onClick={() => {
                      expand(true);
                      cinema.current?.showModal();
                    }}
                  >
                    <Icon name="expand" size={17} />
                  </button>
                  {mode === "visual" && (
                    <button
                      className="pause-art"
                      onClick={() => setPaused(!paused)}
                      aria-label={
                        paused
                          ? t("Animer le visuel", "Animate visual")
                          : t("Suspendre le visuel", "Pause visual")
                      }
                    >
                      <Icon name={paused ? "play" : "pause"} size={13} />
                    </button>
                  )}
                </div>
                <div className="exhibit" key={mode + p.slug}>
                  {mode === "flow" ? (
                    <Pipeline index={index} />
                  ) : mode === "app" ? (
                    <Screens index={index} />
                  ) : map ? (
                    <Track active={index} visible={filtered} choose={change} />
                  ) : (
                    <Scene key={p.slug} name={p.slug} paused={paused || full} />
                  )}
                </div>
                <div className="exhibit-caption" aria-hidden="true">
                  <i /> {numberLabel(position + 1)} /{" "}
                  {numberLabel(filtered.length)} <span>{p.short}</span>
                </div>
              </div>
            </div>
            <div
              className="project-tabs"
              role="group"
              aria-label={t("Liste des projets", "Project list")}
              onKeyDown={(e) => {
                if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key))
                  return;
                e.preventDefault();
                const to =
                  e.key === "Home"
                    ? 0
                    : e.key === "End"
                      ? filtered.length - 1
                      : (position +
                          (e.key === "ArrowRight" ? 1 : -1) +
                          filtered.length) %
                        filtered.length;
                change(filtered[to]);
                e.currentTarget
                  .querySelectorAll("button")
                  [to]?.focus({ preventScroll: true });
              }}
            >
              {filtered.map((i, order) => (
                <button
                  type="button"
                  key={i}
                  aria-label={numberLabel(order + 1) + " " + projects[i].short}
                  style={{ animationDelay: order * 48 + "ms" }}
                  aria-pressed={i === index}
                  onClick={() => {
                    change(i);
                    revealStage();
                  }}
                >
                  <small>
                    <Icon name={emblems[i]} size={22} />
                    {numberLabel(order + 1)}
                  </small>
                  {projects[i].short}
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="empty" role="status">
            {t(
              "Aucun projet ne correspond à cette recherche.",
              "No projects match this search.",
            )}
            <button
              onClick={() => select("Tous", "")}
              className="text-btn accent"
            >
              {t("Tout afficher", "Show all")} <Icon name="restart" />
            </button>
          </div>
        )}
        <dialog
          ref={cinema}
          className="cinema"
          aria-label={t("Galerie immersive", "Immersive gallery")}
          onClose={() => expand(false)}
          onTouchStart={(e) => (swipe.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            const dx = e.changedTouches[0].clientX - swipe.current;
            if (Math.abs(dx) > 60) show(dx < 0 ? 1 : -1);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") show(1);
            if (e.key === "ArrowLeft") show(-1);
          }}
          onWheel={(e) => {
            const delta =
              Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
            if (
              performance.now() - wheel.current > 660 &&
              Math.abs(delta) > 12
            ) {
              wheel.current = performance.now();
              show(delta > 0 ? 1 : -1);
            }
          }}
        >
          {full && (
            <div className="cinema-frame">
              <div className="sheet-bar">
                <span className="eyeline">
                  AT / {numberLabel(position + 1)} —{" "}
                  {numberLabel(filtered.length)}
                </span>
                <button
                  className="square"
                  onClick={() => cinema.current?.close()}
                  aria-label={t("Quitter la galerie", "Close gallery")}
                >
                  <Icon name="close" />
                </button>
              </div>
              <div className="feature" key={index}>
                <div>
                  <span className="eyeline">{p.field}</span>
                  <h2>
                    {p.name}
                    <em>.</em>
                  </h2>
                  <p className="summary">{p.summary}</p>
                  <p className="outcome">{p.result}</p>
                  <button
                    className="outline"
                    onClick={() => {
                      cinema.current?.close();
                      dialog.current?.showModal();
                    }}
                  >
                    {t("Détails", "Details")} <Icon name="external" />
                  </button>
                </div>
                <Scene name={p.slug} paused={paused} />
              </div>
              <div className="cinema-nav">
                <button
                  className="square"
                  disabled={filtered.length === 1}
                  onClick={() => show(-1)}
                  aria-label={t("Précédent", "Previous")}
                >
                  <Icon name="back" />
                </button>
                {filtered.map((i) => (
                  <button
                    key={i}
                    aria-label={projects[i].name}
                    aria-pressed={index === i}
                    onClick={() => change(i)}
                  >
                    <Icon name={emblems[i]} size={22} />
                  </button>
                ))}
                <button
                  className="square"
                  disabled={filtered.length === 1}
                  onClick={() => show(1)}
                  aria-label={t("Suivant", "Next")}
                >
                  <Icon name="arrow" />
                </button>
              </div>
            </div>
          )}
        </dialog>
        <dialog
          ref={dialog}
          aria-labelledby="dialog-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) dialog.current?.close();
          }}
        >
          <div className="sheet">
            <div className="sheet-bar">
              <span className="eyeline">
                <Icon name={emblems[index]} size={22} />{" "}
                {t("Projet ", "Project ")}
                {numberLabel(position + 1)} / {numberLabel(filtered.length)}
              </span>
              <button
                className="square"
                onClick={() => dialog.current?.close()}
                aria-label={t("Fermer les détails", "Close details")}
              >
                <Icon name="close" />
              </button>
            </div>
            <h2 id="dialog-title">{p.name}</h2>
            <div className="tags">
              {p.tags.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
            <h3>{t("Question de départ", "Research question")}</h3>
            <p>{p.question}</p>
            <h3>{t("Démarche", "Approach")}</h3>
            <p>{p.approach}</p>
            <h3>{t("Résultat", "Outcome")}</h3>
            <p className="finding">{p.outcome}</p>
            <Pipeline index={index} compact />
            {p.notebook && (
              <a
                href={
                  profile.github + "/" + p.repo + "/blob/main/" + p.notebook
                }
                target="_blank"
                rel="noopener noreferrer"
                className="small-link evidence"
              >
                {t(
                  "Vérifier les résultats dans le notebook",
                  "View results in the notebook",
                )}
                <Icon name="external" size={16} />
              </a>
            )}
            <div className="project-actions">
              <Sources project={p} goLab={openLab} />
            </div>
          </div>
        </dialog>
      </div>
    </section>
  );
}
