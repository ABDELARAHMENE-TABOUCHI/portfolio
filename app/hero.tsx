"use client";
import { useEffect, useRef, useState } from "react";
import { useLang } from "./language";
import { Score, Theme } from "./pro";
import { Tools } from "./tools";
import { profile } from "./data";
import { Icon, Mark } from "./ui";
import { racingArt } from "./car-art";

const nav = [
  ["accueil", "Accueil"],
  ["projets", "Projets"],
  ["laboratoire", "Labo IA"],
  ["competences", "Compétences"],
  ["parcours", "Parcours"],
];
export function Navbar({ open }: { open: (n: number) => void }) {
  const { t, en } = useLang();
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState("accueil");
  const [scrolled, setScrolled] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const update = () => {
      document.documentElement.style.setProperty(
        "--distance",
        (100 * window.scrollY) /
          Math.max(1, document.documentElement.scrollHeight - innerHeight) +
          "%",
      );
      setScrolled(window.scrollY > 24);
      const visible = Array.from(
        document.querySelectorAll("main > section[id]"),
      ).filter(
        (el) => el.getBoundingClientRect().top <= window.innerHeight * 0.35,
      );
      const id = visible.at(-1)?.id ?? "accueil";
      setActive(
        window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 5
          ? "contact"
          : id,
      );
    };
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape" && menu) {
        setMenu(false);
        button.current?.focus();
      }
    }
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    addEventListener("keydown", escape);
    return () => {
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
      removeEventListener("keydown", escape);
    };
  }, [menu]);
  const close = () => setMenu(false);
  return (
    <header
      className={"navbar" + (scrolled || menu ? " solid" : "")}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close();
      }}
    >
      <i className="mini-racer" aria-hidden="true" />
      <div className="inner bar">
        <a
          href="#accueil"
          onClick={close}
          aria-label={t("Retour à l’accueil", "Return home")}
        >
          <Mark />
        </a>
        <button
          type="button"
          className="mobile-menu"
          ref={button}
          onClick={() => setMenu(!menu)}
          aria-expanded={menu}
          aria-controls="nav"
          aria-label={
            menu
              ? t("Fermer le menu", "Close menu")
              : t("Ouvrir le menu", "Open menu")
          }
        >
          <Icon name={menu ? "close" : "bars"} size={24} />
        </button>
        <nav
          id="nav"
          aria-label={t("Navigation principale", "Main navigation")}
          className={menu ? "open" : ""}
        >
          {nav.map(([id, label]) => (
            <a
              key={id}
              className={
                id === "laboratoire" || id === "parcours"
                  ? "secondary-link"
                  : ""
              }
              href={"#" + id}
              aria-current={active === id ? "location" : undefined}
              onClick={close}
            >
              {en
                ? (
                    {
                      accueil: "Home",
                      projets: "Projects",
                      laboratoire: "AI lab",
                      competences: "Skills",
                      parcours: "Journey",
                    } as Record<string, string>
                  )[id]
                : label}
            </a>
          ))}
        </nav>
        <Tools open={open} />
        <a className="contact-btn" href="#contact" onClick={close}>
          Contact <Icon name="external" size={17} />
        </a>
      </div>
    </header>
  );
}

function Monoplace({
  paused,
  open,
}: {
  paused: boolean;
  open: (i: number) => void;
}) {
  const { t: tr } = useLang();
  const [scan, setScan] = useState(false);
  const [orbit, view] = useState(false);
  const mode = useRef(false);
  const [ready, available] = useState(false);
  const stop = useRef(false);
  stop.current = paused || scan;
  const canvas = useRef<HTMLCanvasElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const pose = useRef({ progress: 0, steer: 0 });
  useEffect(() => {
    const c = canvas.current!,
      scene = area.current!,
      ctx = c.getContext("2d", { alpha: false });
    if (!ctx) return;
    const hero = c.parentElement!;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let w = 0,
      h = 0,
      rect = { x: 0, y: 0, w: 0, h: 0 },
      frame = 0,
      last = 0,
      t = pose.current.progress,
      over = 0,
      pan = pose.current.steer,
      speed = 0,
      visible = true;
    let factory: typeof import("./motor").motor | undefined,
      car: ReturnType<typeof import("./motor").motor> = null,
      disposed = false,
      tilt = 0.18;
    let started = false;
    function activate() {
      if (started || disposed) return;
      started = true;
      resume();
      import("./motor")
        .then((mod) => {
          if (!disposed) {
            factory = mod.motor;
            resume();
          }
        })
        .catch(() => {});
    }
    const paint = (ms: number) => {
      frame = 0;
      const live =
        started &&
        !stop.current &&
        !motion.matches &&
        visible &&
        !document.hidden;
      if (live) frame = requestAnimationFrame(paint);
      if (live && ms - last < 32) return;
      const dt = Math.max(0, Math.min(65, ms - last));
      last = ms;
      if (live) {
        pan += (over - pan) * 0.12;
        speed += (Math.abs(over) * 0.5 - speed) * 0.12;
        t += dt * 0.00012 * (1 + speed);
        pose.current.progress = t;
        pose.current.steer = pan;
      }
      if (w && h && visible && !document.hidden) {
        const scroll = live ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
        racingArt(
          ctx,
          w,
          h,
          rect,
          t % 1,
          pan + Math.sin(t * 5) * 0.24,
          100 + scroll * 18,
          (source: HTMLCanvasElement) => {
            if (!car && factory) {
              try {
                car = factory(source);
                available(!!car);
              } catch {}
              factory = undefined;
            }
            if (!car) return;
            const target = mode.current
              ? 1.08
              : 0.16 + scroll * 0.68 + pan * 0.07;
            tilt =
              motion.matches || stop.current
                ? target
                : tilt + (target - tilt) * 0.105;
            return car.frame(
              Math.min(1250, Math.round(rect.w * 1.85)),
              tilt,
              0.38 +
                pan * 0.72 +
                (mode.current ? Math.sin(t * 6.283) * 1.1 : 0),
              t,
            );
          },
        );
      }
    };
    const resume = () => {
      cancelAnimationFrame(frame);
      last = 0;
      paint(performance.now());
    };
    const resize = () => {
      const bounds = c.getBoundingClientRect(),
        a = scene.getBoundingClientRect();
      const same =
        w === bounds.width &&
        h === bounds.height &&
        rect.x === a.left - bounds.left &&
        rect.y === a.top - bounds.top &&
        rect.w === a.width &&
        rect.h === a.height;
      w = bounds.width;
      h = bounds.height;
      if (!w || !h) return;
      rect = {
        x: a.left - bounds.left,
        y: a.top - bounds.top,
        w: a.width,
        h: a.height,
      };
      const ratio = Math.min(
        devicePixelRatio || 1,
        w < 700 ? 1.5 : 2,
        1920 / w,
      );
      if (
        same &&
        c.width === Math.round(w * ratio) &&
        c.height === Math.round(h * ratio) &&
        last
      )
        return;
      c.width = Math.round(w * ratio);
      c.height = Math.round(h * ratio);
      ctx.setTransform(c.width / w, 0, 0, c.height / h, 0, 0);
      resume();
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === "mouse")
        over = Math.max(-1, Math.min(1, (e.clientX / w - 0.7) * 3));
    };
    const leave = () => {
      over = 0;
    };
    let measure = 0;
    const resizeObserver = new ResizeObserver(() => {
      cancelAnimationFrame(measure);
      measure = requestAnimationFrame(resize);
    });
    const observer = new IntersectionObserver(([e]) => {
      if (visible === e.isIntersecting) return;
      visible = e.isIntersecting;
      resume();
    });
    const triggers = ["pointermove", "pointerdown", "keydown", "scroll"];
    triggers.forEach((type) =>
      window.addEventListener(type, activate, { passive: true, once: true }),
    );
    hero.addEventListener("repaint", resume);
    resizeObserver.observe(hero);
    resizeObserver.observe(scene);
    observer.observe(hero);
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", resume);
    motion.addEventListener("change", resume);
    measure = requestAnimationFrame(resize);
    return () => {
      cancelAnimationFrame(frame);
      disposed = true;
      triggers.forEach((type) => window.removeEventListener(type, activate));
      car?.dispose();
      hero.removeEventListener("repaint", resume);
      cancelAnimationFrame(measure);
      resizeObserver.disconnect();
      observer.disconnect();
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", resume);
      motion.removeEventListener("change", resume);
    };
  }, []);
  useEffect(() => {
    mode.current = orbit;
    canvas.current?.parentElement?.dispatchEvent(new Event("repaint"));
  }, [orbit, paused, scan]);
  return (
    <>
      <canvas ref={canvas} className="track-art" aria-hidden="true" />
      <div ref={area} className="car-position">
        {ready && !scan && (
          <button
            className="view3d"
            aria-pressed={orbit}
            aria-label={tr("Changer de caméra 3D", "Change 3D camera")}
            onClick={() => view(!orbit)}
          >
            <Icon name="cube" size={16} />
            3D
          </button>
        )}
        <button
          className="scan-switch"
          aria-expanded={scan}
          onClick={() => {
            view(false);
            setScan(!scan);
          }}
        >
          <Icon name={scan ? "close" : "focus"} size={17} />
          {scan ? tr("Fermer", "Close") : tr("Explorer", "Explore")}
        </button>
        {scan && (
          <div
            className="scan"
            role="group"
            aria-label={tr(
              "Accès rapide aux projets IA",
              "AI project shortcuts",
            )}
          >
            {(
              [
                ["NeuroMed AI", 0],
                ["EmotiVision", 1],
                [tr("Classification SVM", "SVM classification"), 3],
              ] as const
            ).map(([label, i]) => (
              <button
                key={i}
                onClick={() => {
                  setScan(false);
                  open(i);
                }}
              >
                {label} <Icon name="arrow" size={14} />
                <i />
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export function Hero({
  demo,
  open,
}: {
  demo: () => void;
  open: (i: number) => void;
}) {
  const { t, projects } = useLang();
  const [paused, setPaused] = useState(false);
  return (
    <section id="accueil" className="hero">
      <div className="hero-content inner">
        <Monoplace paused={paused} open={open} />
        <div className="intro">
          <p className="role">
            <i className="checker" />
            {t(
              "Étudiant en intelligence artificielle",
              "Artificial Intelligence Student",
            )}
          </p>
          <h1 aria-label={profile.first + " " + profile.last}>
            {profile.first.split("").map((s, i) => (
              <span key={i} style={{ animationDelay: i * 32 + "ms" }}>
                {s}
              </span>
            ))}
            <br />
            {profile.last.split("").map((s, i) => (
              <span key={i} style={{ animationDelay: (i + 8) * 32 + "ms" }}>
                {s}
              </span>
            ))}
            <em>.</em>
          </h1>
          <p className="intro-text">
            {t(
              "J’entraîne des modèles pour extraire des entités biomédicales et reconnaître des expressions faciales.",
              "I train models to extract biomedical entities from text and classify facial expressions.",
            )}
          </p>
          <div
            className="hero-results"
            role="group"
            aria-label={t("Résultats sur les jeux de test", "Test set results")}
          >
            {[
              t("F1 sur BC5CDR", "F1 on BC5CDR"),
              t("Exactitude sur FER2013", "FER2013 accuracy"),
            ].map((label, i) => (
              <button
                key={label}
                type="button"
                onClick={() => open(i)}
                title={projects[i].name}
              >
                <Score value={i === 0 ? 83.37 : 67.57} />
                <span>
                  {label} <Icon name="external" size={12} />
                </span>
              </button>
            ))}
          </div>
          <div className="hero-buttons">
            <a
              className="cta"
              href={profile.cv}
              download={profile.cvFile}
              title={t("CV en anglais · PDF", "English CV · PDF")}
            >
              {t("Télécharger le CV", "Download CV")}{" "}
              <Icon name="download" size={19} />
            </a>
            <a className="text-btn" href="#projets">
              {t("Voir mes projets", "Explore projects")}{" "}
              <Icon name="arrow" size={19} />
            </a>
          </div>
        </div>
      </div>
      <div className="inner hero-line">
        <Theme />
        <span>
          <Icon name="pin" size={16} />{" "}
          {t("Annaba, Algérie", "Annaba, Algeria")}
        </span>
        <span>{t("Promotion 2027", "Class of 2027")}</span>
        <button className="text-btn accent launch" onClick={demo}>
          <Icon name="route" size={20} />
          {t("Défier mon IA", "Race my AI")}
        </button>
        <button
          className="pause-art"
          type="button"
          title={
            paused
              ? t("Animer la monoplace", "Animate the car")
              : t("Suspendre l’animation", "Pause animation")
          }
          aria-label={
            paused
              ? t("Animer la monoplace", "Animate the car")
              : t("Suspendre l’animation", "Pause animation")
          }
          onClick={() => setPaused((a) => !a)}
        >
          <Icon name={paused ? "play" : "pause"} size={14} />
        </button>
      </div>
    </section>
  );
}
