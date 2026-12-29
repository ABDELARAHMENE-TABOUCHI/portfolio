"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import grid from "./grid.json";
import { evaluate, course, driver, sample, advance, train } from "./racing.mjs";
import { useLang } from "./language";
import { Icon } from "./ui";
const toPath = (line) =>
  "M" + line.map(([x, y]) => x.toFixed(2) + "," + y.toFixed(2)).join("L") + "Z";
const path = toPath(course);
function Single({ pos, lane, tint }) {
  const [x, y, u, v] = sample(course, pos);
  return (
    <g
      transform={
        "translate(" +
        (x - v * lane) +
        " " +
        (y + u * lane) +
        ") rotate(" +
        (Math.atan2(v, u) * 180) / Math.PI +
        ")"
      }
    >
      <rect
        x="-13"
        y="-8"
        width="27"
        height="16"
        rx="6"
        fill={tint}
        opacity=".22"
      />
      <path
        d="M-9 -7v14M9 -7v14"
        stroke="#080908"
        strokeWidth="6"
        strokeDasharray="5 4"
      />
      <path
        d="M-10 -3L-5 -5 6 -3 12 -1V1L6 3 -5 5 -10 3Z M-14 -7h4V7h-4Z M11 -7h3V7h-3Z"
        fill={tint}
        stroke="#211a16"
        strokeWidth=".8"
      />
      <ellipse rx="4" ry="2.7" fill="#17181b" stroke="white" strokeWidth=".6" />
    </g>
  );
}
const start = () => ({ pos: 0, speed: 90, lane: 7, time: -2, limit: 200 });
export default function Race() {
  const { t } = useLang(),
    [generation, setG] = useState(0),
    [mode, set] = useState("idle"),
    [car, render] = useState(start),
    keys = useRef(new Set()),
    carRef = useRef(car);
  const [seed, seedNext] = useState(7);
  const table = useMemo(
      () => (seed === 7 ? grid.map((genes) => evaluate(genes)) : train(seed)),
      [seed],
    ),
    bot = table[generation];
  const live = ["watch", "race"].includes(mode),
    human = mode === "race" || mode === "done";
  const [pause, hold] = useState(false);
  const track = useRef(null);
  function run(next) {
    keys.current.clear();
    render((carRef.current = start()));
    hold(false);
    set(next);
    if (innerWidth <= 1024 && ["watch", "race", "train"].includes(next))
      requestAnimationFrame(() =>
        track.current?.scrollIntoView({
          block: next === "race" ? "center" : "nearest",
        }),
      );
  }
  useEffect(() => {
    if (mode === "train") {
      if (generation === 30) {
        run("idle");
        return;
      }
      const timer = setTimeout(() => setG(generation + 1), 115);
      return () => clearTimeout(timer);
    }
    if (!live || pause) return;
    let frame,
      then = performance.now();
    const tick = (now) => {
      const c = carRef.current,
        dt = Math.min(0.05, (now - then) / 1000);
      then = now;
      c.time += dt;
      if (c.time >= 0) {
        if (
          (human && advance(c, dt, keys.current)) ||
          (!human && c.time >= bot.time) ||
          c.time >= 60
        ) {
          render({ ...c });
          set(human ? "done" : "finish");
          return;
        }
      }
      render({ ...c });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    const blur = () => {
      hold(true);
      keys.current.clear();
    };
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting && track.current.getBoundingClientRect().bottom < 0)
        blur();
    });
    io.observe(track.current);
    const offscreen = () => {
      const b = track.current.getBoundingClientRect();
      if (b.bottom < 0 || b.top > innerHeight + 15) blur();
    };
    window.addEventListener("scroll", offscreen);
    const watchModal = () => {
      if (document.querySelector("dialog[open]")) blur();
    };
    document.addEventListener("focusin", watchModal);
    const press = (e) => {
      if (e.key === "Escape") blur();
      if (!human || !e.key.startsWith("Arrow")) return;
      e.preventDefault();
      if (e.type === "keydown") keys.current.add(e.key);
      else keys.current.delete(e.key);
    };
    window.addEventListener("blur", blur);
    window.addEventListener("keydown", press);
    window.addEventListener("keyup", press);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      window.removeEventListener("scroll", offscreen);
      document.removeEventListener("focusin", watchModal);
      window.removeEventListener("blur", blur);
      window.removeEventListener("keydown", press);
      window.removeEventListener("keyup", press);
      keys.current.clear();
    };
  }, [mode, generation, pause]);
  const pos = driver(bot, Math.max(0, car.time)),
    lane = sample(bot.line, pos)[2];
  return (
    <div className="lab-grid racing">
      <div className="lab-copy">
        <p className="eyeline">AI Race Challenge</p>
        <h3>
          {t("Battez mon pilote IA", "Beat my AI driver")}
          <em>.</em>
        </h3>
        <p className="summary">
          {t(
            "Entraînez 26 trajectoires sur 30 générations. Les plus rapides transmettent leurs virages à la génération suivante. Affrontez ensuite la meilleure sur un tour.",
            "Evolve 26 racing lines over 30 generations. Faster lines pass their corners to the next generation. Then race the best one over a lap.",
          )}
        </p>
        <div className="lab-buttons">
          {live ? (
            <>
              <button className="cta" onClick={() => hold(!pause)}>
                {pause ? t("Reprendre", "Resume") : "Pause"}
              </button>
              <button className="outline" onClick={() => run("idle")}>
                {t("Quitter", "Exit")}
              </button>
            </>
          ) : (
            <>
              <button className="cta" onClick={() => run("race")}>
                <Icon name="play" size={15} />
                {t("Piloter", "Drive")}
              </button>
              <button
                className="outline"
                onClick={() => {
                  if (mode === "train") set("idle");
                  else {
                    if (generation > 0) seedNext((s) => s + 1);
                    setG(0);
                    run("train");
                  }
                }}
              >
                {mode === "train"
                  ? t("Arrêter", "Stop")
                  : t("Entraîner", "Train AI")}
              </button>
              <button className="small-link" onClick={() => run("watch")}>
                {t("Voir le tour IA", "Watch AI lap")}
                <Icon name="arrow" size={15} />
              </button>
            </>
          )}
        </div>
        <p className="fine">
          {t(
            "Orange, c’est vous. Maintenez ↑ pour accélérer, ↓ pour freiner et ← → pour changer de ligne. Direction assistée. Les sorties de piste vous ralentissent.",
            "You drive orange. Hold ↑ to accelerate, ↓ to brake, and ← → to move across the track. Steering is assisted. The grass slows you down.",
          )}
        </p>
      </div>
      <div className="lab-screen racetrack" ref={track}>
        <div className="readout">
          <span className="indicator" />
          ANNABA / 01
          <span>
            G{String(generation).padStart(2, "0")} · {bot.time.toFixed(2)} s
          </span>
        </div>
        <svg
          className="solver"
          viewBox="0 0 680 390"
          role="img"
          aria-label={t("Circuit de démonstration", "Demo track")}
        >
          <path d={path} fill="#ff914104" stroke="#09090c" strokeWidth="76" />
          <path d={path} stroke="#ece4da" strokeWidth="63" fill="none" />
          <path
            d={path}
            stroke="#f65e28"
            strokeDasharray="10 10"
            strokeWidth="64"
            fill="none"
          />
          <path d={path} stroke="#252830" strokeWidth="51" fill="none" />
          <path d={path} stroke="#131419" strokeWidth="28" fill="none" />
          <path
            d={toPath(bot.line)}
            fill="none"
            stroke="#e3edf7"
            strokeWidth="1.6"
            strokeDasharray="6 4"
            opacity=".66"
          />
          <g transform="translate(168 324) rotate(-4)">
            <path d="M0 -25V25" stroke="white" strokeWidth="8" />
            <path
              d="M-2 -25V25 M2 -21V25"
              stroke="black"
              strokeWidth="4"
              strokeDasharray="4 4"
            />
          </g>
          <Single pos={pos} lane={lane} tint="#f2f8ff" />
          {human && <Single pos={car.pos} lane={car.lane} tint="#ff631d" />}
          <text
            x="277"
            y="201"
            fill="#ff834e"
            fontSize="36"
            fontWeight="750"
            textAnchor="middle"
            fontStyle="italic"
          >
            {pause
              ? "II"
              : live && car.time < 0
                ? Math.ceil(-car.time)
                : mode === "train"
                  ? "G" + generation
                  : human
                    ? Math.floor(car.speed) + " u/s"
                    : "AT / 07"}
          </text>
        </svg>
        {mode === "done" || mode === "finish" ? (
          <div className="race-result" role="status">
            {mode === "finish"
              ? t("Tour IA terminé", "AI lap complete")
              : car.time >= 60
                ? t("Temps écoulé", "Time up")
                : car.time < bot.time
                  ? t("Victoire !", "You won!")
                  : t("L’IA gagne", "AI wins")}{" "}
            · {Math.min(car.time, mode === "finish" ? bot.time : 60).toFixed(2)}{" "}
            s
          </div>
        ) : null}
        {live ? (
          <div className="race-time">
            <span>{Math.max(car.time, 0).toFixed(2)} s</span>
            <span>
              {human && car.speed > car.limit
                ? t("Freinez", "Brake")
                : Math.floor((100 * (human ? car.pos : pos)) / course.length) +
                  " %"}
            </span>
          </div>
        ) : (
          <label className="svm-range">
            {t("Génération", "Generation")} {generation}
            <input
              aria-label={t("Génération", "Generation")}
              type="range"
              min="0"
              max="30"
              value={generation}
              onChange={(e) => {
                run("idle");
                setG(+e.target.value);
              }}
            />
          </label>
        )}
        {mode === "race" && (
          <div className="pedals">
            {["Left", "Right", "Down", "Up"].map((k, i) => (
              <button
                key={k}
                aria-label={
                  [
                    t("Gauche", "Left"),
                    t("Droite", "Right"),
                    t("Frein", "Brake"),
                    t("Accélérer", "Accelerate"),
                  ][i]
                }
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  keys.current.add("Arrow" + k);
                }}
                onLostPointerCapture={() => keys.current.delete("Arrow" + k)}
              >
                {["←", "→", "↓", "↑"][i]}
              </button>
            ))}
          </div>
        )}
        {generation > 0 && (
          <div className="evolution">
            <div>
              <small>G00 · {table[0].time.toFixed(2)} s</small>
              <small>
                G{String(generation).padStart(2, "0")} · {bot.time.toFixed(2)} s
              </small>
            </div>
            <svg
              viewBox="0 0 300 30"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <polyline
                fill="none"
                stroke="var(--orange)"
                strokeWidth="1.4"
                points={table
                  .slice(0, generation + 1)
                  .map((g, i) =>
                    [
                      i * 10,
                      3 +
                        (24 * (table[0].time - g.time)) /
                          Math.max(0.01, table[0].time - table[30].time),
                    ].join(","),
                  )
                  .join(" ")}
              />
            </svg>
          </div>
        )}
        <div className="lab-bottom">
          <span>{t("Meilleur temps simulé", "Best simulated lap")}</span>
          <b>
            {bot.time.toFixed(2)} s · {bot.time < table[0].time ? "−" : ""}
            {((1 - bot.time / table[0].time) * 100).toFixed(1)} %
          </b>
        </div>
      </div>
    </div>
  );
}
