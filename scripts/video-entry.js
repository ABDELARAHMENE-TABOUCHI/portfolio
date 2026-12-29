import { Muxer, ArrayBufferTarget } from "mp4-muxer";
import { racingArt } from "../app/car-art";
import { motor } from "../app/motor";
import { drawScene } from "../app/graphics";
import { course, train, driver, sample } from "../app/racing.mjs";
async function render() {
  const width = 1280,
    height = 720,
    fps = 30,
    duration = 20;
  const target = new ArrayBufferTarget(),
    muxer = new Muxer({
      target,
      video: { codec: "avc", width, height, frameRate: fps },
      fastStart: "in-memory",
    });
  let failed;
  const encoder = new VideoEncoder({
    output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
    error: (e) => {
      failed = e;
    },
  });
  encoder.configure({
    codec: "avc1.42001f",
    width,
    height,
    framerate: fps,
    bitrate: 5e6,
  });
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const c = canvas.getContext("2d", { alpha: false });
  const orange = "#ff743d",
    white = "#fafafa";
  const sat = (a) => Math.max(0, Math.min(1, a)),
    ease = (a) => 1 - (1 - sat(a)) ** 4;
  const text = (s, x, y, size, col = white, style = "600", mono = false) => {
    c.font = style + " " + size + "px " + (mono ? "Consolas" : "Inter");
    c.fillStyle = col;
    c.letterSpacing = (mono ? 2 : -0.04 * size) + "px";
    c.fillText(s, x, y);
  };
  const mark = new Path2D(
    "M0 31 21 1h9l4 30h-9l-2-19L10 31zM33 1h24l-4 7h-6l-6 23h-5l-1.2-11.4L38 8h-4z",
  );
  let car;
  const bot = train(7)[30];
  const stroke = (line, w, col) => {
    c.strokeStyle = col;
    c.lineWidth = w;
    c.beginPath();
    for (const [x, y] of line) c.lineTo(x, y);
    c.closePath();
    c.stroke();
  };
  const deck = [
    [
      "NLP / TRAITEMENT DU LANGAGE",
      "NeuroMed AI",
      "Repérer les maladies et substances",
      "chimiques dans les articles scientifiques.",
      "−74,83 % sur la taille des modèles BERT",
      "neuromed",
    ],
    [
      "CNN / VISION PAR ORDINATEUR",
      "EmotiVision",
      "Classer les expressions faciales",
      "en temps réel avec un CNN.",
      "7 classes sur FER2013",
      "emotivision",
    ],
    [
      "GA / LABORATOIRE IA",
      "Pilote contre IA",
      "Entraînez un pilote virtuel,",
      "puis essayez de battre son chrono.",
      "26 trajectoires par génération",
      "race",
    ],
    [
      "AT / PORTFOLIO",
      "À vous de jouer",
      "7 projets et 6 expériences",
      "à tester dans votre navigateur.",
      "Abdelrahmene Tabouchi   /   IA & Data Science",
      "finish",
    ],
  ];
  for (let f = 0; f < fps * duration; f++) {
    if (failed) throw failed;
    const t = f / fps,
      idx = Math.floor(t / 4) - 1,
      u = t % 4;
    c.fillStyle = "#090a0e";
    c.fillRect(0, 0, width, height);
    if (idx < 0) {
      racingArt(
        c,
        width,
        height,
        { x: 578, y: 36, w: 650, h: 655 },
        t * 0.15,
        Math.sin(t * 1.6) * 0.41,
        100 + 8 * Math.exp(-u * 3),
        (source) => {
          car ??= motor(source);
          return car?.frame(
            990,
            0.19 + 0.85 * ease((u - 1.45) / 2.55),
            0.42 + 0.18 * Math.sin(u),
            u / 5,
          );
        },
      );
    } else {
      c.fillStyle = "#ffffff13";
      for (let x = 0; x < 1280; x += 22)
        for (let y = 0; y < 720; y += 22) c.fillRect(x, y, 1.5, 1.5);
      const k = 0.88 + 0.12 * ease(u * 1.5);
      c.save();
      c.translate(idx === 3 ? 1060 : 946, 354);
      c.scale(k, k);
      if (idx === 2) {
        c.scale(0.9, 0.9);
        c.translate(-340, -195);
        stroke(course, 61, "#ff6e38");
        c.setLineDash([10, 10]);
        stroke(course, 61, white);
        c.setLineDash([]);
        stroke(course, 48, "#24252b");
        c.setLineDash([5, 5]);
        stroke(bot.line, 1.6, "#e4e4e8");
        c.setLineDash([]);
        const [x, y] = sample(bot.line, driver(bot, (bot.time * u) / 4));
        c.shadowColor = orange;
        c.shadowBlur = 23;
        const [x2, y2] = sample(
          bot.line,
          driver(bot, (bot.time * u) / 4) + 0.04,
        );
        c.save();
        c.translate(x, y);
        c.rotate(Math.atan2(y2 - y, x2 - x));
        c.scale(1.65, 1.65);
        c.fillStyle = "#060708";
        for (const i of [-8, 7])
          for (const j of [-8, 3]) c.fillRect(i - 3, j, 6, 5);
        c.fillStyle = orange;
        c.fillRect(-14, -8, 4, 16);
        c.fillRect(11, -7, 3, 14);
        stroke(
          [
            [-10, -3],
            [-4, -5],
            [12, -1],
            [12, 1],
            [-4, 5],
            [-10, 3],
          ],
          1,
          "#fff2cd",
        );
        c.fill();
        c.fillStyle = "#1a1815";
        c.beginPath();
        c.arc(-1, 0, 3, 0, Math.PI * 2);
        c.fill();
        c.restore();
        c.shadowBlur = 0;
        text("G30", 240, 199, 40, white, "italic 800");
      } else {
        c.scale(1.15, 1.15);
        c.translate(-300, -200);
        drawScene(c, deck[idx][5], u * 1.3, 0.25 * Math.sin(u * 1.8), 0);
      }
      c.restore();
    }
    c.save();
    c.translate(76, 54);
    c.scale(1.28, 1.28);
    c.fillStyle = orange;
    c.fill(mark);
    c.restore();
    if (idx === 3) {
      const fade = c.createLinearGradient(482, 0, 821, 0);
      fade.addColorStop(0, "#090a0e");
      fade.addColorStop(1, "#090a0e00");
      c.fillStyle = fade;
      c.fillRect(475, 0, 351, 720);
    }
    text(
      "CIRCUIT IA    /    " + ("0" + (idx + 2)) + "   —   05",
      765,
      82,
      18,
      "#f3e4de",
      "500",
      true,
    );
    c.save();
    c.translate(0, idx === -1 ? 0 : 32 * (1 - ease(u * 2.1)));
    c.globalAlpha = idx === -1 ? 1 : 0.12 + 0.88 * ease(u * 2.1);
    if (idx < 0) {
      text(
        "ÉLÈVE INGÉNIEUR EN IA & DATA SCIENCE",
        76,
        237,
        20,
        orange,
        "700",
        true,
      );
      text("Abdelrahmene", 68, 340, 80, white, "italic 800");
      text("Tabouchi", 68, 426, 80, white, "italic 800");
      text("Et si vous affrontiez mon IA sur la piste ?", 76, 508, 26);
      for (let j = 0; j < 5; j++) {
        c.fillStyle = u > 0.13 * j ? orange : "#514038";
        c.beginPath();
        c.arc(87 + 38 * j, 595, 11, 0, Math.PI * 2);
        c.fill();
      }
    } else {
      const [k, title, a, b, hint] = deck[idx];
      text(k, 76, 223, 20, orange, "700", true);
      text(title, 68, 328, idx === 2 ? 68 : 74, white, "italic 800");
      text(a, 76, 409, 28, white, "500");
      text(b, 76, 450, 28, white, "500");
      c.fillStyle = orange;
      c.fillRect(76, 515, 34, 3);
      text(hint, 76, 560, 22, orange);
    }
    c.restore();
    c.fillStyle = "#ff773d";
    c.fillRect(0, 714, (width * f) / (duration * fps), 6);
    const phase = ((t + 0.19) % 4) / 0.38;
    if (t > 0.3 && t < 19.8 && phase <= 1) {
      c.save();
      c.transform(1, 0, -0.32, 1, phase * 2240 - 620, 0);
      for (const [x, w, col] of [
        [-85, 24, "#ff782d"],
        [-43, 48, "#faf5e9"],
        [26, 401, orange],
        [439, 38, "#ff782d"],
      ]) {
        c.fillStyle = col;
        c.fillRect(x, 0, w, 720);
      }
      c.restore();
    }
    if (f % 120 === 58)
      await saveStill(idx + 1, canvas.toDataURL("image/jpeg", 0.9));
    const frame = new VideoFrame(canvas, {
      timestamp: Math.round((f * 1e6) / fps),
      duration: Math.round(1e6 / fps),
    });
    encoder.encode(frame, { keyFrame: f % 60 === 0 });
    frame.close();
    if (encoder.encodeQueueSize > 8)
      await new Promise((r) =>
        encoder.addEventListener("dequeue", r, { once: true }),
      );
  }
  await encoder.flush();
  encoder.close();
  muxer.finalize();
  car?.dispose();
  const bytes = new Uint8Array(target.buffer);
  for (let i = 0; i < bytes.length; i += 32768)
    await chunk(btoa(String.fromCharCode(...bytes.subarray(i, i + 32768))));
}
window.exportVideo = render;
