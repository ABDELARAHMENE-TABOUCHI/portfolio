"use client";
import { useState, useRef, useEffect } from "react";
import { useLang } from "./language";
import { features, predict, fit } from "./ml.mjs";
import model from "./weights.json";
import { Icon } from "./ui";
const scores = (list) =>
  list.map(([label, v]) => (
    <div className="score" key={label}>
      <span>{label}</span>
      <div className="meter">
        <i style={{ width: v * 100 + "%" }} />
      </div>
      <b>{(v * 100).toFixed(1)} %</b>
    </div>
  ));
export function Digits() {
  const { t } = useLang(),
    pad = useRef(null);
  const [result, set] = useState(null);
  function paint(e) {
    const el = e.currentTarget,
      ctx = el.getContext("2d");
    const b = el.getBoundingClientRect(),
      x = ((e.clientX - b.left) / b.width) * 196,
      y = ((e.clientY - b.top) / b.height) * 196;
    if (e.type === "pointerdown") {
      el.setPointerCapture(e.pointerId);
      ctx.beginPath();
      ctx.moveTo(x, y);
    } else if (!el.hasPointerCapture(e.pointerId)) return;
    ctx.lineWidth = 18;
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.strokeStyle = "#ff814a";
    ctx.lineTo(x, y);
    ctx.stroke();
    const data = ctx.getImageData(0, 0, 196, 196).data;
    const a = features(
      Float32Array.from({ length: 196 * 196 }, (_, i) => data[4 * i + 3] / 255),
      196,
    );
    if (a) set(predict(a, model));
  }
  const ranked = result
    ? Array.from(result.p, (p, i) => [i, p]).sort((a, b) => b[1] - a[1])
    : [];
  return (
    <div className="lab-grid">
      <div className="lab-copy">
        <p className="eyeline">MNIST / 144 → 32 → 10</p>
        <h3>
          {t("Dessinez un chiffre", "Draw a digit")}
          <em>.</em>
        </h3>
        <p className="summary">
          {t(
            "Tracez un chiffre de 0 à 9. Les 32 neurones cachés réagissent à chaque trait. Le réseau classe ensuite les dix possibilités.",
            "Draw a digit from 0 to 9. The 32 hidden neurons respond to every stroke. The network then ranks all ten digits.",
          )}
        </p>
        <p className="fine">
          {t(
            "Réseau entraîné sur 7 500 exemples. Il a reconnu 942 des 1 000 autres chiffres testés sur MNIST. Votre écriture peut donner des résultats différents.",
            "Trained on 7,500 examples and correct on 942 out of 1,000 held-out MNIST digits. Results on your handwriting may differ.",
          )}
        </p>
      </div>
      <div className="lab-screen lab-pad">
        <div className="readout">
          <span className="indicator" />
          {t("Dessin", "Input")}
          <span>{t("Prédiction", "Prediction")}</span>
        </div>
        <div className="hand">
          <canvas
            aria-label={t("Zone de dessin", "Drawing pad")}
            width="196"
            height="196"
            ref={pad}
            onPointerDown={paint}
            onPointerMove={paint}
          />
          {!result && <span>✎</span>}
          <svg viewBox="0 0 138 180" aria-hidden="true">
            {Array.from({ length: 32 }, (_, i) => {
              const v = result ? (result.h[i] + 1) / 2 : 0;
              const x = 15 + (i % 4) * 36,
                y = 15 + Math.floor(i / 4) * 21;
              return (
                <g key={i}>
                  <path
                    d={
                      i % 4 < 3
                        ? "M" +
                          x +
                          " " +
                          y +
                          "l36 0 M" +
                          x +
                          " " +
                          y +
                          " l36 " +
                          (y < 85 ? 21 : -21)
                        : ""
                    }
                    stroke={v > 0.5 ? "#ff793c88" : "#ffffff22"}
                    fill="none"
                  />
                  <circle
                    cx={x}
                    cy={y}
                    r={3 + 3 * v}
                    fill={result ? "#ff763d" : "#adb3bc"}
                    opacity={0.28 + v * 0.72}
                  />
                </g>
              );
            })}
          </svg>
          <strong aria-live="polite">{ranked[0]?.[0] ?? "?"}</strong>
        </div>
        {scores(ranked.slice(0, 3))}
        <div className="lab-bottom">
          <span>{t("Activations cachées", "Hidden activations")}</span>
          <button
            onClick={() => {
              pad.current.getContext("2d").clearRect(0, 0, 196, 196);
              set(null);
            }}
          >
            <Icon name="restart" />
            {t("Effacer", "Clear")}
          </button>
        </div>
      </div>
    </div>
  );
}
const initial = [
  [-0.8, -0.4, -1],
  [-0.4, -0.35, -1],
  [-0.73, 0.15, -1],
  [-0.6, 0.42, -1],
  [-0.34, 0.1, -1],
  [0.07, -0.47, -1],
  [0.64, 0.33, 1],
  [0.4, 0.08, 1],
  [0.45, 0.52, 1],
  [0.7, -0.17, 1],
  [0.14, 0.37, 1],
  [-0.05, 0.21, 1],
];
export function Svm() {
  const { t } = useLang(),
    [pts, set] = useState(initial),
    [sign, select] = useState(1),
    [C, penalty] = useState(3);
  const { w, a } = fit(pts, C);
  function equation(q) {
    const [u, v, b] = w;
    if (Math.abs(u) + Math.abs(v) < 0.00001) return "";
    const p = (f) =>
      Math.abs(u) > Math.abs(v)
        ? [200 + (200 * (q - b - v * f)) / u, 140 + f * 200]
        : [200 + f * 200, 140 + (200 * (q - b - u * f)) / v];
    return "M" + p(-2).join(" ") + "L" + p(2).join(" ");
  }
  return (
    <div className="lab-grid">
      <div className="lab-copy">
        <p className="eyeline">{t("SVM linéaire", "Linear SVM")}</p>
        <h3>
          {t("Déplacez la frontière", "Move the boundary")}
          <em>.</em>
        </h3>
        <p className="summary">
          {t(
            "Choisissez une classe et cliquez dans le graphique pour ajouter des points. Faites-les glisser pour réentraîner le modèle. Les cercles indiquent les vecteurs de support.",
            "Choose a class and click in the chart to add points. Drag them to retrain the model. Rings identify support vectors.",
          )}
        </p>
        <div className="categories">
          {[1, -1].map((n) => (
            <button key={n} aria-pressed={n === sign} onClick={() => select(n)}>
              {n === 1 ? "● Orange" : t("● Blanc", "● White")}
            </button>
          ))}
          <button
            onClick={() => {
              set(initial);
              penalty(3);
            }}
          >
            {t("Réinitialiser", "Reset")}
          </button>
        </div>
        <p className="fine">
          {t(
            "Un coût C élevé pénalise davantage les erreurs. Ces points sont fictifs.",
            "A larger C penalizes errors more heavily. These points are synthetic.",
          )}
        </p>
      </div>
      <div className="lab-screen">
        <div className="readout">
          SVM <span>{pts.length} points</span>
        </div>
        <svg
          className="solver plot"
          viewBox="0 0 400 280"
          onPointerDown={(e) => {
            const svg = e.currentTarget,
              p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
                svg.getScreenCTM().inverse(),
              );
            const node = e.target.getAttribute("data-i"),
              idx = node === null ? pts.length : Number(node);
            if (idx >= 80) return;
            svg.setPointerCapture(e.pointerId);
            const update = (p) =>
              set((prev) => {
                const a = prev.slice();
                a[idx] = [
                  Math.min(0.98, Math.max(-0.98, (p.x - 200) / 200)),
                  Math.min(0.68, Math.max(-0.68, (p.y - 140) / 200)),
                  a[idx]?.[2] ?? sign,
                ];
                return a;
              });
            if (node === null) update(p);
            svg.onpointermove = (ev) => {
              if (svg.hasPointerCapture(ev.pointerId))
                update(
                  new DOMPoint(ev.clientX, ev.clientY).matrixTransform(
                    svg.getScreenCTM().inverse(),
                  ),
                );
            };
          }}
        >
          {[-1, 0, 1].map((n) => (
            <path
              key={n}
              d={equation(n)}
              stroke={n ? "#ffffff80" : "#ff7440"}
              strokeWidth={n ? 1 : 2}
              strokeDasharray={n ? "6 6" : ""}
            />
          ))}
          {pts.map(([x, y, s], i) => (
            <g
              key={i}
              transform={
                "translate(" + (200 + x * 200) + " " + (140 + y * 200) + ")"
              }
            >
              <circle
                r={a[i] > 0.0001 ? 10 : 6}
                stroke={s === 1 ? "#ff743b" : "white"}
                fill="none"
              />
              <circle r={6} fill={s === 1 ? "#ff743b" : "white"} />
              <circle r={13} data-i={i} fill="transparent" />
            </g>
          ))}
        </svg>
        <label className="svm-range">
          C = {C}
          <input
            type="range"
            min=".1"
            max="10"
            step=".1"
            value={C}
            onChange={(e) => penalty(+e.target.value)}
          />
        </label>
      </div>
    </div>
  );
}
let loading;
function load() {
  if (!loading)
    loading = new Promise((resolve, reject) => {
      const init = () =>
        Promise.resolve()
          .then(() => window.loadFaces())
          .then(resolve, reject);
      if (window.loadFaces) return init();
      const script = document.createElement("script");
      script.src = "/vision.js";
      script.onload = init;
      script.onerror = reject;
      document.head.append(script);
    }).catch((err) => {
      loading = null;
      throw err;
    });
  return loading;
}
export function Camera() {
  const { t, en } = useLang(),
    video = useRef(null),
    fileInput = useRef(null),
    photo = useRef(null),
    session = useRef(0),
    stream = useRef(null);
  const [state, status] = useState("off"),
    [data, set] = useState([]);
  function stop(reason = "off") {
    session.current++;
    stream.current?.getTracks().forEach((s) => s.stop());
    stream.current = null;
    if (video.current) video.current.srcObject = null;
    if (photo.current) photo.current.width = 0;
    status(reason);
    set([]);
  }
  useEffect(() => {
    const hide = () => {
      if (document.hidden && stream.current) stop();
    };
    document.addEventListener("visibilitychange", hide);
    const observer = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting && stream.current) stop();
    });
    observer.observe(video.current);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", hide);
      stop();
    };
  }, []);
  async function analyze(api, el, id, still) {
    const face = await api
      .detectSingleFace(
        el,
        new api.TinyFaceDetectorOptions({ inputSize: still ? 512 : 224 }),
      )
      .withFaceExpressions();
    if (id !== session.current) return;
    status(still ? (face ? "result" : "noFace") : face ? "live" : "empty");
    set(
      face
        ? Object.entries(face.expressions)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
        : [],
    );
  }
  async function importPhoto(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    stop("reading");
    const id = session.current;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
      return status("invalid");
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      if (id !== session.current) return;
      const el = photo.current;
      const scale = Math.min(
        1,
        1440 / Math.max(img.naturalWidth, img.naturalHeight),
      );
      el.width = Math.max(1, Math.round(img.naturalWidth * scale));
      el.height = Math.max(1, Math.round(img.naturalHeight * scale));
      el.getContext("2d").drawImage(img, 0, 0, el.width, el.height);
    } catch {
      if (id === session.current) stop("invalid");
      return;
    } finally {
      URL.revokeObjectURL(url);
    }
    status("analyzing");
    try {
      const api = await load();
      if (id === session.current) await analyze(api, photo.current, id, true);
    } catch {
      if (id === session.current) stop("modelError");
    }
  }
  async function start() {
    stop("loading");
    const id = session.current;
    video.current.parentElement.scrollIntoView({ block: "nearest" });
    try {
      const videoStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 480, height: 360 },
        audio: false,
      });
      if (id !== session.current) {
        videoStream.getTracks().forEach((s) => s.stop());
        return;
      }
      stream.current = videoStream;
      const el = video.current;
      if (
        document.hidden ||
        el.getBoundingClientRect().bottom < 0 ||
        el.getBoundingClientRect().top > innerHeight
      ) {
        stop();
        return;
      }
      videoStream.getTracks().forEach((track) =>
        track.addEventListener("ended", () => {
          if (id === session.current) stop();
        }),
      );
      el.srcObject = videoStream;
      await el.play();
      const api = await load();
      while (id === session.current) {
        await analyze(api, el, id, false);
        await new Promise((r) => setTimeout(r, 290));
      }
    } catch {
      if (id === session.current) stop("error");
    }
  }
  const names = {
    happy: "Sourire",
    neutral: "Neutre",
    sad: "Tristesse",
    angry: "Colère",
    disgusted: "Dégoût",
    surprised: "Surprise",
    fearful: "Peur",
  };
  const active = ["loading", "live", "empty"].includes(state);
  const preview = ["analyzing", "result", "noFace"].includes(state);
  return (
    <div className="lab-grid">
      <div className="lab-copy">
        <p className="eyeline">Face-API / Tiny Face Detector</p>
        <h3>
          {t("Caméra ou photo", "Camera or photo")}
          <em>.</em>
        </h3>
        <p className="summary">
          {t(
            "Activez la caméra ou choisissez un portrait. Le modèle attribue des scores à sept expressions visibles. Ces scores ne révèlent pas vos émotions.",
            "Enable the camera or select a portrait. The model scores seven visible expressions. These scores cannot tell how you feel.",
          )}
        </p>
        <div className="lab-buttons">
          <button className="cta" onClick={() => (active ? stop() : start())}>
            <Icon name="focus" />
            {active
              ? t("Couper la caméra", "Stop camera")
              : t("Activer la caméra", "Enable camera")}
          </button>
          <input
            type="file"
            ref={fileInput}
            hidden
            accept="image/jpeg,image/png,image/webp"
            onChange={importPhoto}
          />
          <button
            type="button"
            className="outline"
            onClick={() => fileInput.current.click()}
          >
            <Icon name="upload" size={17} />
            {preview
              ? t("Changer de photo", "Change photo")
              : t("Importer une photo", "Upload a photo")}
          </button>
        </div>
        <p className="fine">
          {t(
            "Démonstration locale avec un modèle tiers, distinct de mon projet EmotiVision. Aucune image envoyée ou enregistrée.",
            "Local demo using a third-party model, separate from my EmotiVision project. No images are uploaded or saved.",
          )}
        </p>
      </div>
      <div className="lab-screen camera">
        <video
          style={preview ? { display: "none" } : undefined}
          muted
          playsInline
          ref={video}
        />
        <canvas
          ref={photo}
          className="portrait-preview"
          hidden={!preview}
          role="img"
          aria-label={t("Photo importée", "Selected photo")}
        />
        {preview && (
          <button
            className="clear-photo square"
            onClick={() => stop()}
            aria-label={t("Retirer la photo", "Remove photo")}
          >
            <Icon name="close" size={17} />
          </button>
        )}
        <div className="camera-readout" role="status">
          {
            {
              off: t(
                "Caméra éteinte · JPG, PNG ou WebP",
                "Camera off · JPG, PNG or WebP",
              ),
              reading: t("Ouverture de la photo…", "Opening photo…"),
              analyzing: t("Analyse de la photo…", "Analyzing photo…"),
              result: t(
                "Expressions estimées sur un visage",
                "Expression scores for one face",
              ),
              noFace: t(
                "Aucun visage détecté. Essayez un portrait de face bien éclairé.",
                "No face found. Try a well-lit, front-facing portrait.",
              ),
              invalid: t(
                "Photo illisible. Choisissez un fichier JPG, PNG ou WebP.",
                "Cannot open photo. Choose a JPG, PNG or WebP file.",
              ),
              modelError: t(
                "Modèle indisponible. Réessayez.",
                "Model unavailable. Please try again.",
              ),
              empty: t(
                "Placez votre visage dans le cadre",
                "Center your face in the frame",
              ),
              loading: t("Initialisation…", "Starting…"),
              error: t(
                "Caméra ou modèle indisponible. Vérifiez la permission et la connexion HTTPS ou locale.",
                "Camera or model unavailable. Check permissions and use HTTPS or localhost.",
              ),
            }[state]
          }
        </div>
        {scores(data.map(([k, v]) => [en ? k : names[k] || k, v]))}
      </div>
    </div>
  );
}
