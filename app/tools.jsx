"use client";
import { useState, useEffect, useRef } from "react";
import { useLang } from "./language";
import { Icon, Mark } from "./ui";
import { createPortal } from "react-dom";
import brands from "./brands.json";
import { profile, normalise, featured } from "./data";
export function Brand({ name }) {
  const path =
    brands[
      { "Hugging Face": "HuggingFace", "Express.js": "Express" }[name] || name
    ];
  return path ? (
    <svg
      className="brand-icon"
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  ) : (
    <Icon name={name === "SQL" ? "data" : "code"} size={17} />
  );
}
export function Effects() {
  const [show, set] = useState(false),
    { t } = useLang();
  const ring = useRef(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      if (!location.hash && !localStorage.getItem("at-started")) {
        set(true);
        localStorage.setItem("at-started", "yes");
      }
    } catch {}
    const timer = setTimeout(() => set(false), 1450);
    function dismiss() {
      set(false);
    }
    let last;
    function move(e) {
      if (e.pointerType !== "mouse") return;
      const el = ring.current;
      el.style.transform =
        "translate3d(" + e.clientX + "px," + e.clientY + "px,0)";
      const hit = e.target.closest("a,button");
      el.className = hit ? "pointer hot" : "pointer active";
      const b = e.target.closest(".cta,.contact-btn");
      if (b !== last) last?.style.removeProperty("translate");
      last = b;
      if (b) {
        const r = b.getBoundingClientRect();
        b.style.translate =
          (e.clientX - r.x - r.width / 2) * 0.06 +
          "px " +
          (e.clientY - r.y - r.height / 2) * 0.1 +
          "px";
      }
    }
    function reset() {
      ring.current.className = "pointer";
      last?.style.removeProperty("translate");
    }
    addEventListener("pointermove", move);
    document.addEventListener("pointerleave", reset);
    addEventListener("keydown", dismiss);
    addEventListener("scroll", dismiss);
    return () => {
      clearTimeout(timer);
      removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", reset);
      removeEventListener("keydown", dismiss);
      removeEventListener("scroll", dismiss);
    };
  }, []);
  return (
    <>
      <div ref={ring} className="pointer" aria-hidden="true" />
      {show && (
        <div className="signal-lights">
          <Mark />
          <div className="lights">
            {[0, 1, 2, 3, 4].map((i) => (
              <i key={i} style={{ animationDelay: 150 + i * 185 + "ms" }} />
            ))}
          </div>
          <button onClick={() => set(false)}>
            {t("Passer", "Skip")} <Icon name="next" size={14} />
          </button>
        </div>
      )}
    </>
  );
}
export function Tools({ open }) {
  const [mounted, mount] = useState(false);
  useEffect(() => mount(true), []);
  const { en, t, toggle, projects, skills } = useLang(),
    [mode, set] = useState(""),
    ref = useRef(null);
  function modal(next) {
    set(next);
    ref.current.showModal();
    ref.current.scrollTop = 0;
  }
  function go(i) {
    ref.current.close();
    open(i);
  }
  return (
    <>
      <div className="quick">
        <button
          className="ask-launch"
          title={t("Interroger l’assistant", "Ask the assistant")}
          onClick={() => modal("ask")}
          aria-label={t("Interroger l’assistant", "Ask the assistant")}
        >
          <Icon name="chat" size={21} />
        </button>
        <button
          className="translate"
          onClick={toggle}
          aria-label={t("Switch to English", "Passer au français")}
        >
          {en ? "FR" : "EN"}
        </button>
        <button
          className="recruit"
          onClick={() => modal("recruit")}
          aria-label={t("Mode recruteur", "Recruiter mode")}
        >
          <Icon name="file" size={16} />
          <span>{t("Recruteur", "Recruiter")}</span>
        </button>
      </div>
      {mounted &&
        createPortal(
          <>
            <dialog
              className="utility"
              ref={ref}
              aria-labelledby="utility-title"
              onClick={(e) => {
                if (e.target === ref.current) ref.current.close();
              }}
            >
              <div className="sheet">
                <div className="sheet-bar">
                  <span className="eyeline">
                    AT /{" "}
                    {mode === "ask"
                      ? t("Assistant local", "Local assistant")
                      : t("Profil recruteur", "Recruiter view")}
                  </span>
                  <button
                    className="square"
                    aria-label={t("Fermer", "Close")}
                    onClick={() => ref.current.close()}
                  >
                    <Icon name="close" />
                  </button>
                </div>
                {mode === "ask" ? (
                  <Assistant go={go} />
                ) : (
                  <>
                    <h2 id="utility-title">
                      {profile.first} {profile.last}
                      <em>.</em>
                    </h2>
                    <p>
                      {t(
                        "Élève ingénieur en IA et Data Science à l’université Badji Mokhtar d’Annaba, Algérie. Diplôme prévu en 2027.",
                        "AI and Data Science engineering student at Badji Mokhtar University in Annaba, Algeria. Expected graduation in 2027.",
                      )}
                    </p>
                    <div className="tags">
                      {[
                        "Python",
                        "PyTorch",
                        "TensorFlow",
                        "FastAPI",
                        "SQL",
                        "OpenCV",
                      ].map((tag) => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </div>
                    {featured.map((i) => (
                      <button
                        key={i}
                        className="skill-project"
                        onClick={() => go(i)}
                      >
                        <span>
                          <b>{projects[i].name}</b>
                          <small>{projects[i].result}</small>
                        </span>
                        <Icon name="arrow" />
                      </button>
                    ))}
                    <div className="actions-row">
                      <a
                        className="cta"
                        href={profile.cv}
                        download={profile.cvFile}
                      >
                        {t("Télécharger le CV (EN)", "Download CV")}{" "}
                        <Icon name="download" />
                      </a>
                      <a href={"mailto:" + profile.email}>E-mail</a>
                      <a href={profile.github} target="_blank" rel="noreferrer">
                        GitHub ↗
                      </a>
                      <a
                        href={profile.linkedin}
                        target="_blank"
                        rel="noreferrer"
                      >
                        LinkedIn ↗
                      </a>
                    </div>
                    <button className="small-link" onClick={() => modal("ask")}>
                      {t("Poser une question", "Ask a question")}{" "}
                      <Icon name="chat" size={17} />
                    </button>
                  </>
                )}
              </div>
            </dialog>
          </>,
          document.body,
        )}
    </>
  );
}
// Rank bilingual excerpts locally with inverse document frequency. No generated facts.
function Assistant({ go }) {
  const { projects, skills, t } = useLang(),
    [q, set] = useState(""),
    [query, submit] = useState("");
  const bio = t(
    "Abdelrahmene étudie l’IA et la Data Science à l’université Badji Mokhtar d’Annaba. Diplôme d’ingénieur prévu en 2027. Il parle arabe, français et anglais.",
    "Abdelrahmene studies AI and Data Science at Badji Mokhtar University in Annaba. He expects to graduate in 2027. He speaks Arabic, French and English.",
  );
  const docs = [
    {
      title: t("Parcours", "Background"),
      body: bio,
      keys: "qui parcours formation etudes profil diplome langues cursus education graduate background languages who about experience",
    },
    {
      title: t("Contact", "Contact"),
      body: profile.email,
      keys: "contacter joindre email mail github linkedin cv resume recrutement disponibilite reach hire",
    },
    {
      title: t("Compétences", "Skills"),
      body: skills.map((s) => s.title + " · " + s.tools.join(", ")).join(" / "),
      keys: "stack competences outils connait technologies languages skills tools maitrise",
    },
    {
      title: t("Projets", "Projects"),
      body: projects.map((p) => p.name).join(" · "),
      keys: "projets projects realisations liste",
    },
    ...projects.map((p, i) => ({
      i,
      title: p.name,
      body: p.summary + " " + p.approach + " " + p.outcome,
      keys: p.tags.join(" ") + " " + p.field + " " + p.result,
    })),
  ];
  const tokens = (s) =>
    (normalise(s).match(/[a-z0-9+#]+/g) || []).filter(
      (k) =>
        !"quels quel quelles quelle sur les des une par pour dans avec aux est ses son vous votre tes the and with what his does are how you"
          .split(" ")
          .includes(k) && k.length > 1,
    );
  const corpus = docs.map(
    (d) => new Set(tokens(d.title + " " + d.body + " " + d.keys)),
  );
  const scored = docs
    .map((d, i) => ({
      ...d,
      score: [...new Set(tokens(query))].reduce(
        (sum, k) =>
          sum +
          (corpus[i].has(k)
            ? (tokens(d.title).includes(k) ? 3 : 1) *
              Math.log(
                1 + docs.length / corpus.filter((row) => row.has(k)).length,
              )
            : 0),
        0,
      ),
    }))
    .sort((a, b) => b.score - a.score);
  const top = scored[0];
  return (
    <>
      <h2 id="utility-title">
        {t("Une question sur mon travail ?", "Ask about my work")}
      </h2>
      <p>
        {t(
          "Recherche locale dans mes projets et mon parcours. Les réponses reprennent les passages les plus pertinents.",
          "Local search across my work and background. Answers use matching excerpts.",
        )}
      </p>
      <div className="suggestions">
        {[
          t("Quels projets en vision ?", "Computer vision projects?"),
          t("Quel résultat avec BERT ?", "BERT results?"),
          t("Quelle formation ?", "Education?"),
        ].map((k) => (
          <button
            key={k}
            onClick={() => {
              set(k);
              submit(k);
            }}
          >
            {k}
          </button>
        ))}
      </div>
      <form
        className="question"
        onSubmit={(e) => {
          e.preventDefault();
          submit(q.trim());
        }}
      >
        <input
          value={q}
          maxLength={180}
          placeholder={t("Votre question…", "Your question…")}
          aria-label={t("Votre question", "Your question")}
          onChange={(e) => set(e.target.value)}
        />
        <button aria-label={t("Interroger", "Ask")}>
          <Icon name="arrow" />
        </button>
      </form>
      <div aria-live="polite">
        {query &&
          (top.score ? (
            <>
              <h3>{top.title}</h3>
              <p>{top.body}</p>
              {top.i != null ? (
                <button className="small-link" onClick={() => go(top.i)}>
                  {t("Ouvrir le projet", "Open project")}
                  <Icon name="arrow" />
                </button>
              ) : top.title === "Contact" ? (
                <div className="actions-row">
                  <a href={profile.github}>GitHub</a>
                  <a href={profile.linkedin} target="_blank" rel="noreferrer">
                    LinkedIn ↗
                  </a>
                  <a download={profile.cvFile} href={profile.cv}>
                    CV
                  </a>
                </div>
              ) : null}
            </>
          ) : (
            <p>
              {t(
                "Je ne trouve pas ce renseignement. Vous pouvez me contacter à ",
                "No match found. Contact me at ",
              )}
              {profile.email}
            </p>
          ))}
      </div>
    </>
  );
}
