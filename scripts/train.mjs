import mnist from "mnist";
import { writeFileSync } from "node:fs";
import { features, predict } from "../app/ml.mjs";
let seed = 121;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const weights = (n) =>
  Float32Array.from({ length: n }, () => 0.32 * (rnd() - 0.5));
const w = weights(145 * 32),
  v = weights(32 * 10);
const rows = Array.from({ length: 7500 }, (_, i) => [
  features(mnist[i % 10].get(Math.floor(i / 10)), 28),
  i % 10,
]);
for (let e = 0; e < 14; e++) {
  const lr = 0.04 / (1 + e * 0.18);
  for (let i = rows.length - 1; i > 0; i--) {
    let j = Math.floor(rnd() * (i + 1));
    [rows[i], rows[j]] = [rows[j], rows[i]];
  }
  for (const [a, k] of rows) {
    const { p, h } = predict(a, { w, v });
    p[k] -= 1;
    for (let j = 0; j < h.length; j++) {
      let d = 0;
      for (let i = 0; i < 10; i++) {
        d += p[i] * v[j * 10 + i];
        v[j * 10 + i] -= lr * p[i] * h[j];
      }
      d *= lr * (1 - h[j] * h[j]);
      for (let i = 0; i < a.length; i++) w[j * 145 + i] -= d * a[i];
      w[j * 145 + 144] -= d;
    }
  }
}
const pack = (a) => Array.from(a, (v) => +v.toFixed(5));
const model = { w: pack(w), v: pack(v) };
let correct = 0;
for (let i = 7500; i < 8500; i++) {
  const { p } = predict(
    features(mnist[i % 10].get(Math.floor(i / 10)), 28),
    model,
  );
  if (p.indexOf(Math.max(...p)) === i % 10) correct++;
}
console.log("Held-out MNIST samples", correct, "/1000");
writeFileSync("app/weights.json", JSON.stringify(model));
