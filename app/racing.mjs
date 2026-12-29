// Closed cubic spline, with independent lateral offsets for each control point.
const nodes = [
  [168, 324],
  [72, 293],
  [52, 202],
  [90, 100],
  [188, 67],
  [267, 112],
  [376, 69],
  [513, 52],
  [608, 102],
  [627, 206],
  [575, 280],
  [474, 254],
  [387, 218],
  [316, 304],
];
const K = nodes.length,
  N = K * 10;
function spline(v, u) {
  const i = Math.floor(u),
    f = u - i,
    a = v[(i + K - 1) % K],
    b = v[i % K],
    c = v[(i + 1) % K],
    d = v[(i + 2) % K];
  return (
    b +
    0.5 *
      f *
      (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)))
  );
}
const middle = Array.from({ length: N }, (_, i) =>
  [0, 1].map((k) =>
    spline(
      nodes.map((n) => n[k]),
      i / 10,
    ),
  ),
);
export const course = middle.map(([x, y], i) => {
  const [u, v] = middle[(i + 1) % N],
    [a, b] = middle[(N + i - 1) % N],
    r = Math.hypot(u - a, v - b);
  return [x, y, (u - a) / r, (v - b) / r];
});
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
export function evaluate(genes) {
  const line = course.map(([x, y, u, v], i) => {
    const lane = Math.min(19, Math.max(-19, spline(genes, i / 10)));
    return [x - v * lane, y + u * lane, lane];
  });
  const lengths = line.map((a, i) => dist(a, line[(i + 1) % N]));
  const speed = line.map(([x, y], i) => {
    const j = (i + N - 1) % N,
      a = line[j],
      b = line[(i + 1) % N];
    const turn = Math.abs((a[0] - x) * (b[1] - y) - (a[1] - y) * (b[0] - x));
    const curvature =
      (turn * 2) / (lengths[i] * lengths[j] * dist(a, b) + 0.00001);
    return Math.min(198, Math.sqrt(235 / Math.max(curvature, 0.00001)));
  });
  // Enforce braking before corners and finite acceleration on exit.
  for (let i = N * 2 - 1; i >= 0; i--) {
    let j = i % N;
    speed[j] = Math.min(
      speed[j],
      Math.sqrt(speed[(j + 1) % N] ** 2 + 456 * lengths[j]),
    );
  }
  for (let i = 0; i < N * 2; i++) {
    let j = i % N,
      k = (j + 1) % N;
    speed[k] = Math.min(speed[k], Math.sqrt(speed[j] ** 2 + 225 * lengths[j]));
  }
  const times = [0];
  lengths.forEach((s, i) =>
    times.push(times[i] + (2 * s) / (speed[i] + speed[(i + 1) % N])),
  );
  return { line, times, genes, time: times[N] };
}
export function train(seed = 7) {
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let pool = Array.from({ length: 26 }, () =>
    evaluate(nodes.map(() => rnd() * 32 - 16)),
  );
  const log = [];
  for (let g = 0; g <= 30; g++) {
    pool.sort((a, b) => a.time - b.time);
    log.push(pool[0]);
    const next = pool.slice(0, 4);
    while (next.length < 26) {
      const parent = () => pool[Math.floor(rnd() * 6)].genes;
      const a = parent(),
        b = parent(),
        k = Math.floor(rnd() * K);
      next.push(
        evaluate(
          a.map((v, j) =>
            Math.max(
              -18,
              Math.min(
                18,
                (j < k ? v : b[j]) +
                  (rnd() < 0.29 ? (rnd() - 0.5) * (18 - g * 0.46) : 0),
              ),
            ),
          ),
        ),
      );
    }
    pool = next;
  }
  return log;
}
export function sample(line, pos) {
  const i = Math.floor(pos) % N,
    j = (i + 1) % N,
    f = pos % 1;
  return line[i].map((v, k) => v + (line[j][k] - v) * f);
}
export function driver(bot, time) {
  let i = 0;
  while (i < N - 1 && bot.times[i + 1] < time) i++;
  return Math.min(
    N,
    i + (time - bot.times[i]) / (bot.times[i + 1] - bot.times[i]),
  );
}
export function advance(car, dt, keys) {
  const [, , u, v] = sample(course, car.pos),
    [, , p, q] = sample(course, car.pos + 1);
  const length = dist(
    course[Math.floor(car.pos) % N],
    course[(Math.floor(car.pos) + 1) % N],
  );
  const bend = (u * q - v * p) / length;
  const limit = Math.min(204, Math.sqrt(260 / (Math.abs(bend) + 0.0001)));
  car.speed = Math.max(
    0,
    Math.min(
      204,
      car.speed +
        dt * (keys.has("ArrowDown") ? -274 : keys.has("ArrowUp") ? 119 : -38),
    ),
  );
  const outside = Math.max(0, car.speed ** 2 * Math.abs(bend) - 260);
  car.lane +=
    dt *
    ((+keys.has("ArrowRight") - keys.has("ArrowLeft")) * 68 -
      Math.sign(bend) * outside * 0.26);
  if (Math.abs(car.lane) > 21) {
    car.speed *= Math.pow(0.035, dt);
    car.lane = Math.sign(car.lane) * 21;
  }
  car.pos += (dt * car.speed) / (length * Math.max(0.62, 1 - bend * car.lane));
  car.limit = limit;
  return car.pos >= N;
}
