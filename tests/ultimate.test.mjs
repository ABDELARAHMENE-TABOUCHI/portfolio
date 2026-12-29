import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import mnist from "mnist";
import { fit, features, predict } from "../app/ml.mjs";
import { course, train, driver, advance } from "../app/racing.mjs";
test("Each racing line stays in bounds and the fastest lap is retained", () => {
  for (const seed of [7, 11, 45]) {
    const log = train(seed);
    assert.equal(log.length, 31);
    assert(log[30].time < log[0].time);
    log.forEach((lap, i) => {
      if (i) assert(lap.time <= log[i - 1].time);
      assert(lap.line.every((p) => Math.abs(p[2]) <= 19));
      assert.equal(driver(lap, lap.time), course.length);
    });
  }
});
test("Manual driver can finish and braking slows down", () => {
  const car = { pos: 0, speed: 100, lane: 0 };
  advance(car, 1 / 60, new Set(["ArrowDown"]));
  assert(car.speed < 100);
  let win = false;
  for (let i = 0; i < 1200 && !win; i++)
    win = advance(car, 1 / 60, new Set(["ArrowUp"]));
  assert(win);
});
test("Decision boundary separates simple samples", () => {
  const { w, a } = fit(
    [
      [1, 0, 1],
      [-1, 0, -1],
    ],
    3,
  );
  assert(w[0] > 0.9 && Math.abs(w[2]) < 0.001 && a.every((x) => x > 0));
});
test("MNIST holdout on indices 750 through 849 for each class", () => {
  const model = JSON.parse(readFileSync("app/weights.json", "utf8"));
  let n = 0;
  for (let i = 7500; i < 8500; i++) {
    const k = i % 10,
      { p } = predict(features(mnist[k].get(Math.floor(i / 10)), 28), model);
    if (p.indexOf(Math.max(...p)) === k) n++;
  }
  assert.equal(n, 942);
});
