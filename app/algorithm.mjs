// All distances use the same logical coordinates as the SVG, independently of screen size.
export const stations = [
  [48, 211],
  [116, 57],
  [215, 112],
  [335, 45],
  [414, 155],
  [292, 213],
  [195, 292],
];
export const initialOrder = [0, 3, 5, 1, 4, 2, 6];

export function distance(points, order) {
  return order.reduce((sum, id, i) => {
    const [x, y] = points[id],
      [u, v] = points[order[(i + 1) % order.length]];
    return sum + Math.hypot(x - u, y - v);
  }, 0);
}

export function random(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function makePoints(seed) {
  const rng = random(seed),
    result = [];
  for (let i = 0; i < 7; i++) {
    let point,
      tries = 0;
    do {
      point = [Math.round(40 + rng() * 374), Math.round(40 + rng() * 260)];
      tries++;
    } while (
      result.some(([x, y]) => Math.hypot(point[0] - x, point[1] - y) < 94) &&
      tries < 250
    );
    if (tries >= 250) return stations.map(([x, y]) => [450 - x, 340 - y]);
    result.push(point);
  }
  return result;
}

// Keep the starting city fixed. Ordered crossover and swap mutation preserve a valid tour.
export function evolve(points, seed = 73) {
  const rng = random(seed),
    index = () => 1 + Math.floor(rng() * 6);
  const mutate = (order) => {
    const next = order.slice();
    const i = index(),
      j = index();
    [next[i], next[j]] = [next[j], next[i]];
    return next;
  };
  const score = (order) => ({ order, length: distance(points, order) });
  let pool = [
    initialOrder,
    ...Array.from({ length: 9 }, () => mutate(initialOrder)),
  ].map(score);
  const history = [score(initialOrder)];
  for (let generation = 1; generation <= 40; generation++) {
    pool.sort((a, b) => a.length - b.length);
    history.push(pool[0]);
    const select = () => pool[Math.floor(rng() * 5)].order;
    const next = pool.slice(0, 2);
    while (next.length < 14) {
      const left = select().slice(0, index() + 1),
        right = select();
      const child = left.concat(right.filter((id) => !left.includes(id)));
      next.push(score(rng() < 0.74 ? mutate(child) : child));
    }
    pool = next;
  }
  return history;
}
