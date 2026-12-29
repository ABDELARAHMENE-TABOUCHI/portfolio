import test from "node:test";
import assert from "node:assert/strict";
import {
  distance,
  stations,
  initialOrder,
  makePoints,
  evolve,
} from "../app/algorithm.mjs";

test("La distance inclut le retour au départ", () => {
  assert.equal(
    distance(
      [
        [0, 0],
        [3, 0],
        [3, 4],
      ],
      [0, 1, 2],
    ),
    12,
  );
});
test("Chaque solution conserve les sept étapes et le meilleur trajet déjà trouvé", () => {
  for (let seed = 0; seed < 100; seed++) {
    const points = seed === 0 ? stations : makePoints(seed);
    const results = evolve(points, seed + 73);
    assert.equal(results.length, 41);
    assert.equal(results[0].length, distance(points, initialOrder));
    for (let i = 0; i < results.length; i++) {
      const { order, length } = results[i];
      assert.deepEqual([...order].sort(), [0, 1, 2, 3, 4, 5, 6]);
      assert.equal(order[0], 0);
      assert.equal(distance(points, order), length);
      if (i) assert.ok(length <= results[i - 1].length);
    }
  }
});
test("La démo initiale gagne de la distance et se rejoue à l’identique", () => {
  const steps = evolve(stations);
  assert.deepEqual(steps, evolve(stations));
  assert.ok(steps.at(-1).length < steps[0].length);
});
