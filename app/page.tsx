"use client";
import { Activity } from "./pro";
import { useEffect, useRef, useState } from "react";
import { Language, useLang } from "./language";
import { Effects, Brand } from "./tools";
import { profile } from "./data";
import { Navbar, Hero } from "./hero";
import { Scene } from "./scenes";
import { Icon, Mark, SectionTitle } from "./ui";
import Projects from "./projects";
import Lab, { type Experiment } from "./lab";

const skillIcons = ["chip", "data", "layers", "code"] as const;
function Skills({ open }: { open: (i: number) => void }) {
  const { skills, projects, t } = useLang();
  const [pick, setPick] = useState(0);
  const selected = skills[pick];
  return (
    <section id="competences" className="block">
      <div className="inner" data-reveal="">
        <SectionTitle
          num="03"
          label={t("Outils et méthodes", "Tools and methods")}
          title={t("Compétences", "Skills")}
        />
        <div className="skill-grid">
          <div className="processor" aria-hidden="true">
            <Mark />
          </div>
          <div
            className="skill-menu"
            role="group"
            aria-label={t("Domaines de compétences", "Skill areas")}
          >
            {skills.map((s, i) => (
              <button
                type="button"
                key={s.title}
                aria-pressed={i === pick}
                onClick={() => setPick(i)}
              >
                <Icon name={skillIcons[i]} size={24} />
                {s.title}
                <Icon name="arrow" />
              </button>
            ))}
          </div>
          <svg
            className="wiring"
            viewBox="0 0 100 400"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {[50, 150, 250, 350].map((y, i) => (
              <path
                key={i}
                d={`M0 ${y} H${20 + i * 7} L${67 + i * 6} ${158 + i * 28} H100`}
                className={pick === i ? "lit" : ""}
                pathLength="1"
              />
            ))}
          </svg>
          <div className="skill-info" key={pick} aria-live="polite">
            <div className="skill-head">
              <Icon name={skillIcons[pick]} size={26} />
              <span>{selected.title}</span>
              <small>0{pick + 1} / 04</small>
            </div>
            <p className="summary">{selected.text}</p>
            <div className="tool-grid">
              {selected.tools.map((t, i) => (
                <span key={t} style={{ animationDelay: i * 42 + "ms" }}>
                  <Brand name={t} />
                  {t}
                </span>
              ))}
            </div>
            <h3 className="eyeline">
              {t("Projets associés", "Related projects")}
            </h3>
            {selected.works.map((i) => (
              <button className="skill-project" key={i} onClick={() => open(i)}>
                {projects[i].name}
                <Icon name="external" size={17} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Journey() {
  const { t } = useLang();
  return (
    <section id="parcours" className="block journey">
      <div className="inner split" data-reveal="">
        <div>
          <SectionTitle
            num="04"
            label={t("Profil", "Profile")}
            title={t("Mon parcours", "My journey")}
          />
          <p className="summary">
            {t(
              "En cinquième année à l’université Badji Mokhtar d’Annaba, je me spécialise en intelligence artificielle et en science des données. Ce qui m’intéresse, c’est de suivre un modèle depuis les premiers essais jusqu’à son utilisation dans une application.",
              "I am a fifth-year engineering student at Badji Mokhtar University in Annaba, specializing in AI and data science. I enjoy taking a model from its first experiments into an application.",
            )}
          </p>
          <a href={profile.cv} className="cta" download={profile.cvFile}>
            {t("Télécharger le CV (EN)", "Download CV")}{" "}
            <Icon name="download" size={18} />
          </a>
          <p className="bio">
            {t(
              "Sur ce circuit, mon pilote apprend à prendre les virages par sélection et mutation. C’est ce qui m’attire dans l’IA, pouvoir observer et tester ce qu’un modèle apprend. Je recherche un stage ou un premier poste en IA.",
              "On this circuit my driver learns to corner through selection and mutation. What draws me to AI is being able to observe and test what a model learns. I’m looking for an internship or junior role in AI.",
            )}
          </p>
          <Activity />
        </div>
        <div className="timeline">
          <i className="journey-car" aria-hidden="true" />
          <article>
            <span>
              {t(
                "Formation · Diplôme prévu en 2027",
                "Education · Expected graduation in 2027",
              )}
            </span>
            <h3>
              {t(
                "Ingénieur d’État en informatique",
                "Computer engineering degree",
              )}
            </h3>
            <p>
              {t(
                "Université Badji Mokhtar d’Annaba, Algérie",
                "Badji Mokhtar University, Annaba, Algeria",
              )}
            </p>
          </article>
          <article>
            <span>{t("Langues", "Languages")}</span>
            <h3>
              {t("Arabe, français et anglais", "Arabic, French and English")}
            </h3>
          </article>
        </div>
      </div>
    </section>
  );
}
function Contact() {
  const { t } = useLang();
  const [status, setStatus] = useState("");
  const ref = useRef<HTMLAnchorElement>(null);
  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setStatus(t("Adresse copiée", "Copied"));
    } catch {
      if (ref.current) {
        const range = document.createRange();
        range.selectNodeContents(ref.current);
        const s = getSelection();
        s?.removeAllRanges();
        s?.addRange(range);
      }
      setStatus(
        t(
          "Adresse sélectionnée. Utilisez la commande Copier.",
          "Email selected. Use Copy.",
        ),
      );
    }
  }
  useEffect(() => {
    if (status) {
      const t = setTimeout(() => setStatus(""), 4000);
      return () => clearTimeout(t);
    }
  }, [status]);
  return (
    <section id="contact" className="contact block">
      <Scene name="finish" />
      <div className="inner" data-reveal="">
        <div className="kicker">
          05 <span>/</span> Contact
        </div>
        <h2>
          {t("Parlons de votre projet", "Let’s talk about your project")}
          <em>.</em>
        </h2>
        <p className="summary">
          {t(
            "Je suis disponible pour des collaborations en IA.",
            "I’m available for AI collaborations.",
          )}
        </p>
        <div className="email-line">
          <a className="mail" href={"mailto:" + profile.email} ref={ref}>
            {profile.email}
          </a>
          <button
            className="square"
            onClick={copy}
            aria-label={t("Copier l’adresse e-mail", "Copy email address")}
          >
            <Icon
              name={status === t("Adresse copiée", "Copied") ? "check" : "copy"}
              size={18}
            />
          </button>
        </div>
        <p className="copy-status" role="status">
          {status}
        </p>
        <div className="actions-row">
          <a className="cta" href={"mailto:" + profile.email}>
            <Icon name="mail" size={18} />
            {t("M’écrire", "Email me")}
          </a>
          <a
            className="text-btn"
            target="_blank"
            rel="noopener noreferrer"
            href={profile.github}
          >
            GitHub <Icon name="external" size={17} />
          </a>
          <a
            className="text-btn"
            target="_blank"
            rel="noopener noreferrer"
            href={profile.linkedin}
          >
            LinkedIn <Icon name="external" size={17} />
          </a>
        </div>
      </div>
    </section>
  );
}
function jump(id: string, anchor?: string) {
  const section = document.getElementById(id);
  if (!section) return;
  if (window.location.hash !== "#" + id) history.pushState(null, "", "#" + id);
  section.focus({ preventScroll: true });
  const dest = anchor ? section.querySelector(anchor) : null;
  (dest ?? section).scrollIntoView({ block: "start" });
}
export default function Home() {
  return (
    <Language>
      <Portfolio />
    </Language>
  );
}
function Portfolio() {
  const { t, en } = useLang();
  const [index, choose] = useState(0);
  const [version, setVersion] = useState(0);
  const [experiment, setExperiment] = useState<Experiment>({
    tab: "race",
    run: 0,
    auto: false,
  });
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.remove("queued");
            observer.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px 10px 0px" },
    );
    document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
      if (el.getBoundingClientRect().top > window.innerHeight) {
        el.classList.add("queued");
        observer.observe(el);
      }
    });
    document
      .querySelectorAll<HTMLElement>("main > section")
      .forEach((el) => (el.tabIndex = -1));
    return () => observer.disconnect();
  }, []);
  function showLab(tab: Experiment["tab"]) {
    setExperiment((old) => ({ tab, run: old.run + 1, auto: tab === "route" }));
    requestAnimationFrame(() =>
      jump(
        "laboratoire",
        tab === "route"
          ? innerWidth <= 900
            ? ".lab-buttons"
            : innerHeight < 735
              ? ".lab-grid"
              : undefined
          : undefined,
      ),
    );
  }
  function showProject(i: number) {
    choose(i);
    setVersion((v) => v + 1);
    requestAnimationFrame(() =>
      jump("projets", innerWidth <= 760 ? ".project-stage" : undefined),
    );
  }
  return (
    <>
      <a className="skip" href="#projets">
        {t("Aller aux projets", "Skip to projects")}
      </a>
      <Effects />
      <Navbar open={showProject} />
      <main>
        <Hero demo={() => showLab("race")} open={showProject} />
        <Projects
          key={String(en) + version}
          index={index}
          choose={choose}
          goLab={showLab}
        />
        <Lab
          experiment={experiment}
          select={(tab) => {
            if (tab !== experiment.tab)
              setExperiment((old) => ({ tab, run: old.run + 1, auto: false }));
          }}
        />
        <Skills open={showProject} />
        <Journey />
        <Contact />
      </main>
      <footer className="inner end">
        <a className="brand" aria-label="Accueil" href="#accueil">
          <Mark />
        </a>
        <span>
          © {new Date().getFullYear()} {profile.first} {profile.last}
        </span>
        <a className="text-btn" href="#accueil">
          {t("Retour en haut", "Back to top")} <Icon name="up" size={16} />
        </a>
      </footer>
    </>
  );
}
