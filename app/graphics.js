import { portrait } from "./portrait";
// Illustration space is 600 × 400. Coordinates are independent of pixel density.
const { PI, sin, cos, sqrt, abs, min, max, hypot } = Math;
const tau = 2 * PI;
const orange = "#ff733c",
  ice = "#ebf3ff";

function light(c, x, y, r, colour) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, colour.slice(0, 7) + "00");
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}
function path(c, points, stroke, width = 1, fill) {
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  if (fill) {
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = width;
    c.stroke();
  }
}
function ball(c, [x, y], r, hot = true) {
  const g = c.createRadialGradient(x - r * 0.32, y - r * 0.5, 0, x, y, r);
  g.addColorStop(0, "#fffdeb");
  g.addColorStop(0.3, hot ? "#ffac67" : "#eff3ff");
  g.addColorStop(0.78, hot ? "#fa591a" : "#95abc3");
  g.addColorStop(1, hot ? "#ac2803" : "#435269");
  c.fillStyle = g;
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fill();
}

// Project illustrations
// Isometric districts share a ground plane. Front walls occlude the next block.
function prism(
  c,
  view,
  u,
  v,
  w,
  h,
  top,
  bottom,
  roof,
  left,
  right,
  edge = "#adb4cf42",
) {
  const p = view(u, v, top),
    q = view(u + w, v, top),
    r = view(u + w, v + h, top),
    s = view(u, v + h, top);
  const z = view(u + w, v + h, bottom);
  path(c, [q, r, z, view(u + w, v, bottom)], edge, 0.74, right);
  path(c, [r, s, view(u, v + h, bottom), z], edge, 0.74, left);
  path(c, [p, q, r, s], edge, 0.82, roof);
}
function route(c, t, x, y) {
  c.translate(0, -10);
  c.scale(0.93, 0.93);
  const angle = 0.72 + x * 0.32 + 0.085 * sin(t * 0.51);
  const view = (u, v, z) => [
    (u * cos(angle) - v * sin(angle)) * 25,
    (u * sin(angle) + v * cos(angle)) * (13.4 + 3 * y) + 27 - z,
  ];
  const blocks = [
    [-8, -4],
    [-4, -8],
    [2, -8],
    [7, -5],
    [8, 2],
    [5, 7],
    [0, 7],
    [-5, 6],
    [-7, 1],
    [-2, 0],
    [3, -2],
  ];
  const level = blocks.map(([u, v], i) => 52 + sin(t + i) * 3);
  for (let i = -9; i <= 9; i++) {
    path(c, [view(-9, i, 0), view(9, i, 0)], "#adbec539");
    path(c, [view(i, -9, 0), view(i, 9, 0)], "#adbec539");
  }
  for (let i = -8; i < 8; i++)
    for (let j = -8; j < 8; j++) {
      const id = i * 503 + j + 9;
      if (
        hypot(i + 0.5, j + 0.5) > 8.65 ||
        i === 0 ||
        j === 0 ||
        rnd(id) < 0.18
      )
        continue;
      const n = 5 + Math.floor(rnd(id + 475) ** 3 * 8) * 4;
      const a = i + 0.09,
        b = j + 0.09;
      prism(c, view, a, b, 0.76, 0.76, n, 0, "#434c5e", "#1a202d", "#101520");
      for (let k = 4; k < n; k += 5) {
        path(
          c,
          [view(a + 0.17, b + 0.76, k), view(a + 0.59, b + 0.76, k)],
          rnd(id + k) > 0.76 ? "#ffc79ab5" : "#b3ddff70",
          1.4,
        );
        if (k % 2 === 0)
          path(
            c,
            [view(a + 0.76, b + 0.12, k), view(a + 0.76, b + 0.61, k)],
            "#f9b1745c",
            1,
          );
      }
    }
  const nodes = blocks.map(([u, v], i) => {
    const bottom = view(u, v, 1),
      p = view(u, v, level[i]);
    ellipse(c, bottom[0], bottom[1], 11, 5, "#ff713c", 1.3, "#ff713c44");
    path(c, [bottom, p], "#ff9457af", 1.45);
    return p;
  });
  const seq = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 0];
  const phase = t * 0.65;
  const route = seq.map((i) => nodes[i]);
  for (let i = 0; i < nodes.length; i++) {
    const s = nodes[i],
      e = nodes[(i + 4) % nodes.length];
    path(c, [s, e], "#f0dbd23a");
  }
  path(c, route, "#150f0d", 6);
  path(c, route, orange, 3.7);
  path(c, route, "#ffd49a", 1.2);
  dash(c, route, phase * 0.17, 3.4);
  nodes.forEach((p, i) => {
    const r = 10 + (sin(phase * 4 - i) + 1) * 2;
    ellipse(c, p[0], p[1], r, r * 0.68, "#ffa4679e", 1.2);
    bead(c, p, 5.2, false);
  });
  const f = (t * 1.58) % 11,
    a = route[Math.floor(f)],
    b = route[Math.floor(f) + 1];
  const q = a.map((u, i) => u + (b[i] - u) * (f % 1));
  light(c, ...q, 39, "#ff7621cc");
  bead(c, q, 8.5, true);
}
function network(c, t, x, y) {
  const r = 139;
  const spin = 0.29 * t + x * 1.2;
  c.rotate(-0.17 + y * 0.3);
  const sphere = (a, b, extra = 0) => [
    (r + extra) * sin(a + spin) * cos(b),
    -(r + extra) * sin(b),
    (r + extra) * cos(a + spin) * cos(b),
  ];
  const disk = c.createRadialGradient(-45, -46, 0, 0, 0, r);
  disk.addColorStop(0, "#293143");
  disk.addColorStop(0.68, "#10131b");
  disk.addColorStop(0.92, "#1e2937");
  disk.addColorStop(1, "#5c6d7f");
  light(c, -28, -4, 192, "#d6edff2f");
  ellipse(c, 0, 0, r, r, "#ffb18aab", 1.3, disk);
  c.save();
  c.clip();
  for (let i = -5; i <= 5; i++) {
    ellipse(c, 0, -r * sin(i * 0.26), r * 1.04, 1, "#bddeff15");
    if (i > 0) ellipse(c, 0, abs(r * sin(i * 0.26 + spin)), r, "#b5daf421");
  }
  const pts = range(480, (i) =>
    sphere(i * 2.39996, Math.asin((i + 0.5) / 240 - 1)),
  );
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    if (p[2] < 0) continue;
    for (const d of [8, 13, 21, 34]) {
      const q = pts[i + d];
      if (q && q[2] > 0 && hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) < 33)
        path(c, [p, q], "#b9ddff47", 0.8);
    }
    ball(c, p, 0.85 + p[2] * 0.009, i % 9 === 0);
  }
  c.restore();
  const hubs = [
    [-0.64, 0.4],
    [0.72, 0.59],
    [-0.05, -0.62],
    [0.3, 1.12],
    [-1.35, -0.19],
    [1.63, -0.48],
    [2.75, 0.63],
    [-2.4, -0.5],
    [-2.22, 0.84],
    [2.75, -1.07],
    [0.91, -0.06],
    [-0.8, -1.09],
  ];
  for (let i = 0; i < hubs.length; i++)
    for (const j of [1, 3, 7]) {
      const p = hubs[i],
        q = hubs[(i + j) % hubs.length];
      const dist = Math.atan2(sin(q[0] - p[0]), cos(q[0] - p[0]));
      const curve = [];
      for (let k = 0; k < 40; k++) {
        const f = k / 39;
        const a = sphere(
          p[0] + dist * f,
          p[1] + (q[1] - p[1]) * f,
          (25 + 23 * rnd(i * j)) * sin(f * PI),
        );
        if (a[2] > 0 || hypot(a[0], a[1]) > r) curve.push(a);
        else if (curve.length) break;
      }
      if (curve.length < 3) continue;
      path(c, curve, j === 7 ? "#ffd2b439" : "#ff7639b0", j === 7 ? 0.8 : 1.35);
      dash(c, curve, t * 0.55 + i * 0.47, 1.65);
    }
  hubs.forEach(([a, b], i) => {
    const [u, v, z] = sphere(a, b);
    if (z <= 0) return;
    const k = 8 + z * 0.065;
    light(c, u, v, k * 2.4, "#fc5d2baa");
    ellipse(c, u, v, k, k, "#ff9c6b", 1.5, "#1e1d25");
    ellipse(c, u, v - k * 0.21, k * 0.255, k * 0.255, null, 0, ice);
    c.beginPath();
    c.arc(u, v + k * 0.6, k * 0.485, PI, tau);
    c.fillStyle = ice;
    c.fill();
  });
  for (const side of [-1, 1]) {
    const q = range(88, (i) => {
      const a = (i / 87) * PI;
      return [side * (r + 57) * sin(a), -(r + 57) * cos(a) * 0.38];
    });
    c.save();
    c.rotate(-0.14);
    c.scale(1.16, 1);
    for (let i = 1; i < q.length; i++)
      if (hypot(...q[i]) > r) path(c, [q[i - 1], q[i]], "#ffb27a55");
    c.restore();
  }
}
function blocks(c, t, x, y) {
  c.scale(0.97, 0.97);
  light(c, 0, 128, 167, "#ff5a1324");
  const view = (u, v, z) => [
    (u - v) * 30 + (u + v) * x * 8,
    (u + v) * (14 + y * 4) + 36 - z,
  ];
  const block = (u, v, z, hot = false, base = -33) => {
    const cold = ["#56637b", "#333e52", "#192132"];
    const warm = ["#ff9148", "#e74a13", "#a12b0b"];
    prism(c, view, u, v, 0.95, 0.95, z, base + 7, ...(hot ? warm : cold));
    prism(
      c,
      view,
      u,
      v,
      0.95,
      0.95,
      base + 7,
      base + 4,
      hot ? "#ffb778" : "#ff6129",
      hot ? "#ff9841" : "#ff813c",
      hot ? "#ff6f2b" : "#bc491e",
    );
    prism(
      c,
      view,
      u,
      v,
      0.95,
      0.95,
      base + 4,
      base,
      "#373a4b",
      "#151824",
      "#10151a",
    );
  };
  const tileHeight = (a, b) =>
    a === -2 && b === -1
      ? 43
      : a > 1 && b < 0
        ? 55
        : a === -1 && b > 1
          ? 26
          : 12;
  for (let a = -3; a <= 3; a++)
    for (let b = -3; b <= 3; b++) {
      if (a * a + b * b > 15 || (a === 2 && b === -3) || (a === -3 && b === 2))
        continue;
      const z = tileHeight(a, b);
      block(
        a - 0.5,
        b - 0.5,
        z,
        (a === 0 && b === 0) ||
          (a === 1 && b === 0) ||
          (a === 2 && b === -1) ||
          (a === -1 && b === 1),
        -32 - 25 * rnd(a * 12 + b),
      );
    }
  // Pulsing gateway and the small player on the next platform.
  const [gx, gy] = view(2.3, -1.9, 109);
  light(c, gx, gy, 100, "#ff6e237c");
  c.save();
  c.translate(gx, gy);
  c.transform(0.85, -0.29, 0, 1, 0, 0);
  for (let k = 0; k < 3; k++) {
    const radius = 48 + 6 * k;
    const ring = range(9, (i) => [
      radius * cos((i * PI) / 4 + PI / 8),
      radius * sin((i * PI) / 4 + PI / 8),
    ]);
    path(
      c,
      ring,
      k === 1 ? "#ff671d" : k === 2 ? "#52617c" : "#ffe599",
      k === 1 ? 7 : 3,
      k ? "" : "#fe6e2833",
    );
    dash(c, ring, t * 0.37, 2.7);
  }
  for (let i = 0; i < 65; i++) {
    const k = (rnd(i) + t * 0.54) % 1,
      a = i * 2.4 + t * 1.23;
    c.fillStyle = i % 2 ? "#fff6df" : "#ff8541";
    c.fillRect(46 * k * cos(a), 46 * k * sin(a), 2, 2);
  }
  c.restore();
  const f = 0.5 + 0.5 * sin(t * 2.45),
    u = f * 1.85 - 1.92,
    v = 1 - f;
  const [rx, ry] = view(u, v, 15 + sin(f * PI) * 64);
  const shadow = view(u, v, 14);
  ellipse(c, ...shadow, 21, 9, null, 0, "#090d18a9");
  c.save();
  c.translate(rx, ry);
  for (let i of [-1, 1]) {
    const d = i * 5 * sin(t * 4);
    const thrust = sin(f * PI);
    if (thrust > 0.02) {
      const h = thrust * (24 + 4 * sin(t * 21 + i));
      light(c, i * 9, 6, 26 * thrust, "#ff6c20bf");
      path(
        c,
        [
          [i * 9 - 6, d],
          [i * 9, d + h],
          [i * 9 + 6, d],
        ],
        null,
        0,
        gradient(c, 0, d, 0, d + h, "#fff6c9", "#ff6322", "#ff550000"),
      );
    }
    c.fillStyle = "#121723";
    c.fillRect(i * 9 - 7, -12 + d, 14, 12);
    c.fillStyle = "#e4edf1";
    c.fillRect(i * 19 - 5, -30 - d, 10, 17);
  }
  c.fillStyle = "#f56120";
  c.fillRect(-16, -36, 32, 26);
  c.fillStyle = "#ffd07a";
  c.fillRect(-5, -28, 10, 8);
  path(
    c,
    [
      [-20, -63],
      [-11, -71],
      [29, -71],
      [20, -63],
    ],
    "#f6faff",
    1,
    "#fffdf4",
  );
  path(
    c,
    [
      [20, -63],
      [29, -71],
      [29, -44],
      [20, -36],
    ],
    "#cbd6ea",
    1,
    "#8090a6",
  );
  c.fillStyle = "#e0eaf5";
  c.fillRect(-20, -63, 40, 28);
  c.fillStyle = "#101821";
  c.fillRect(-13, -59, 33, 18);
  for (let i = 0; i < 2; i++) {
    c.fillStyle = "#ffa54f";
    c.fillRect(-6 + i * 16, -55, 5, 9);
  }
  c.restore();
  for (const [a, b, j] of [
    [-2.8, 2.65, 0],
    [-0.8, -2.4, 1],
    [-3, 1.15, 2],
  ]) {
    const [p, q] = view(a, b, 99 + 7 * sin(t * 2 + j) + j * 6);
    light(c, p, q, 34, "#ff632b77");
    const pts = range(5, (i) => [
      p + 14 * sin(t * 1.5 + (i * PI) / 2),
      q + 5 * cos(t * 1.5 + (i * PI) / 2),
    ]);
    for (let i = 0; i < 4; i++)
      if (pts[i][0] < pts[i + 1][0]) {
        path(
          c,
          [pts[i], [p, q - 22], pts[i + 1]],
          "#ffdaba",
          1,
          i % 2 ? "#ffb54d" : "#ff7622",
        );
        path(
          c,
          [pts[i], [p, q + 22], pts[i + 1]],
          "#ffa760",
          1,
          i % 2 ? "#fc4a13" : "#922b0b",
        );
      }
  }
}
function documents(c, t, x, y) {
  c.translate(7, -3);
  c.scale(0.9, 0.9);
  const searchX = 70 + 33 * sin(t * 0.96) + x * 69,
    searchY = 4 + 35 * cos(t * 1.05) + y * 76;
  const sheet = (i) => {
    c.save();
    const front = i === 2;
    c.translate(i * 39 - 42, sin(t * 0.84 + i) * 5 - i * 5);
    c.rotate((i - 1) * 0.105 + x * 0.12);
    const edge = front ? "#ff9558" : "#768ba580";
    const wash = gradient(
      c,
      -111,
      -125,
      100,
      143,
      front ? "#58372b" : "#354253",
      "#181d28",
      "#0c0f15",
    );
    c.shadowBlur = 18;
    c.shadowColor = "#0009";
    c.shadowOffsetY = 10;
    path(
      c,
      [
        [-111, -134],
        [75, -134],
        [111, -98],
        [111, 143],
        [-111, 143],
      ],
      edge,
      1.4,
      wash,
    );
    c.shadowBlur = 0;
    c.shadowOffsetY = 0;
    path(
      c,
      [
        [75, -134],
        [75, -98],
        [111, -98],
      ],
      edge,
      1,
      "#f6b88730",
    );
    path(
      c,
      [
        [-92, -109],
        [-92, -74],
      ],
      orange,
      4,
    );
    c.font = "bold 13px monospace";
    c.fillStyle = "#ffb17d";
    c.fillText("CISI / " + String(1460 - 2 + i), -80, -94);
    for (let k = 0; k < 16; k++) {
      let a = -92;
      const b = k * 11.7 - 65;
      for (let j = 0; j < 6; j++) {
        const length = 11 + rnd(k * 7 + j + i * 53) * 32;
        if (a + length > 94) break;
        c.fillStyle =
          (k + j * 3) % 7 === 0
            ? "#ff8246"
            : (k + 2 * j) % 4 === 0
              ? "#a9bed9ba"
              : "#667284b0";
        c.fillRect(a, b, length, 4.5);
        a += length + 6;
      }
    }
    c.restore();
  };
  for (let i = -2; i <= 2; i++) sheet(i);
  c.save();
  c.translate(searchX, searchY);
  path(
    c,
    [
      [44, 45],
      [110, 112],
    ],
    "#07080d",
    24,
  );
  path(
    c,
    [
      [43, 44],
      [110, 112],
    ],
    gradient(c, 80, 69, 65, 84, "#282d36", "#b3c7da", "#333c4e", "#12151a"),
    19,
  );
  path(
    c,
    [
      [60, 61],
      [68, 69],
    ],
    orange,
    21,
  );
  ellipse(
    c,
    0,
    0,
    67,
    67,
    gradient(c, -50, -60, 50, 60, "#fbdcca", "#697688", "#1c222f", "#c0d1e5"),
    10,
    "#141923f7",
  );
  ellipse(c, 0, 0, 61, 61, "#ff9a59", 2);
  c.save();
  c.clip();
  c.scale(1.47, 1.47);
  c.translate(-searchX, -searchY);
  sheet(2);
  c.restore();
  const glass = gradient(
    c,
    -30,
    -60,
    32,
    48,
    "#ddeeff64",
    "#cbeaff08",
    "#ff620926",
  );
  ellipse(c, 0, 0, 60, 60, "#dfeeffa0", 1, glass);
  light(c, 10, 1, 56, "#ff5b1635");
  const band = sin(t * 1.36) * 31;
  path(
    c,
    [
      [-52, band],
      [52, band],
    ],
    "#ffb879",
    1.6,
  );
  for (const s of [-1, 1])
    for (const j of [-1, 1])
      path(
        c,
        [
          [s * 37, j * 14],
          [s * 37, j * 24],
          [s * 28, j * 24],
        ],
        "#ffb175",
        2,
      );
  c.restore();
}
function cloud(c, t, x, y) {
  const theta = 0.53 + 0.21 * sin(t * 0.56) + x * 0.67;
  function project(u, v, h = 0) {
    const z = u * sin(theta) + v * cos(theta);
    const bend = 32 * sin(0.016 * u + t * 0.45) * cos(0.018 * v + t * 0.19);
    return [
      u * cos(theta) - v * sin(theta),
      z * (0.39 + y * 0.15) + bend + h,
      z,
    ];
  }
  const plane = [];
  const N = 22;
  for (let i = 0; i < N; i++)
    for (let j = 0; j < N; j++) {
      const a = (i / N - 0.5) * 355,
        b = (j / N - 0.5) * 254;
      const p = project(a, b),
        q = project(a + 355 / N, b),
        r = project(a + 355 / N, b + 254 / N),
        s = project(a, b + 254 / N);
      plane.push([
        p[2],
        () =>
          path(
            c,
            [p, q, r, s],
            "#ff945662",
            0.72,
            (i + j) % 2 ? "#773521b5" : "#6e331db2",
          ),
      ]);
    }
  plane.sort(([a], [b]) => a - b).forEach(([, fn]) => fn());
  for (const sign of [-1, 1]) {
    const rows = [
      range(48, (i) => project(sign * 177, (i / 47 - 0.5) * 254)),
      range(48, (i) => project((i / 47 - 0.5) * 355, sign * 127)),
    ];
    for (const row of rows) {
      path(c, row, "#ff7c30", 1.9);
      dash(c, row, t * 0.32, 2.25);
    }
    const group = [];
    for (let i = 0; i < 76; i++) {
      const a = i * 2.399,
        rad = sqrt((i + 1) / 76);
      const u = cos(a) * rad * 124 - sign * 23,
        v = sin(a) * rad * 81;
      const h =
        sign *
        (i % 19 === 0
          ? 24
          : 43 +
            sqrt(1 - rad * rad) * 64 * (0.52 + rnd(i + 16) * 0.57) +
            sin(t + i) * 4);
      group.push({
        p: project(u, v, h),
        base: project(u, v),
        support: i % 19 === 0,
      });
    }
    group.sort((a, b) => a.p[2] - b.p[2]);
    for (let j = 0; j < group.length; j++) {
      const { p, base, support } = group[j];
      c.globalAlpha = 0.79 + p[2] / 680;
      if (support) {
        path(c, [p, base], "#fed5a8b5", 1.1);
        ellipse(c, p[0], p[1], 10, 10, sign > 0 ? "#ffa771" : "#e0eeff", 1);
      } else if (
        j > 0 &&
        hypot(p[0] - group[j - 1].p[0], p[1] - group[j - 1].p[1]) < 60
      )
        path(c, [p, group[j - 1].p], "#cbd6f338");
      bead(c, p, support ? 6 : 4.5 + p[2] * 0.012, sign > 0);
    }
    c.globalAlpha = 1;
  }
}
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const rnd = (i) => {
  const a = sin(i * 123.43 + 8.731) * 29304.4;
  return a - Math.floor(a);
};
function gradient(c, x1, y1, x2, y2, ...colors) {
  const g = c.createLinearGradient(x1, y1, x2, y2);
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
  return g;
}
function ellipse(c, x, y, w, h, colour, line = 1, fill) {
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, tau);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (colour) {
    c.strokeStyle = colour;
    c.lineWidth = line;
    c.stroke();
  }
}
function dash(c, pts, t, width = 1, stroke = "#fff7d5") {
  const len = pts
    .slice(1)
    .reduce((s, p, i) => s + hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
  c.save();
  c.setLineDash([len * 0.09, len * 0.91]);
  c.lineDashOffset = -t * len;
  path(c, pts, stroke, width);
  c.restore();
}
function bead(c, p, size, hot) {
  if (hot) light(c, p[0], p[1], size * 3, "#ff5d164c");
  ball(c, p, size, hot);
}
function molecule(c, x, y, r, angle) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  for (const shift of [0, r * 1.732]) {
    const ring = range(7, (i) => [
      shift + r * sin((i * PI) / 3),
      r * cos((i * PI) / 3),
    ]);
    path(c, ring, "#c4d3ec5e", 1.2, "#bbc9e408");
    ring.slice(0, 6).forEach((p, i) => {
      if (i % 2 === 0) ball(c, p, 2.7, !i);
    });
  }
  c.restore();
}
function helix(c, t, x, y) {
  c.scale(0.93, 0.93);
  molecule(c, -208, -82 + 8 * sin(t), 28, -0.56 + 0.14 * cos(t));
  molecule(c, 126, 114 + 8 * cos(t), 34, 0.25 + 0.17 * sin(t));
  c.rotate(-0.42 + 0.1 * y);
  const curve = (u, s) => {
    const a = 0.025 * u + t * 0.78 + 1.9 * x;
    const z = 63 * s * sin(a),
      w = 1 + z / 620;
    return [u * w, (63 * s * cos(a) + 14 * sin(0.014 * u + t * 0.34)) * w, z];
  };
  const layers = [];
  for (let k = -14; k <= 14; k++) {
    const u = k * 16,
      p = curve(u, -1),
      q = curve(u, 1);
    const v = (s) => [p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s];
    layers.push([
      0,
      () => {
        c.lineCap = "round";
        path(c, [p, q], "#141a24", 7);
        path(
          c,
          [p, v(0.465)],
          gradient(
            c,
            ...p.slice(0, 2),
            ...q.slice(0, 2),
            "#7996b0",
            "#ddecff",
            "#fdd8ab",
          ),
          4,
        );
        path(
          c,
          [v(0.535), q],
          gradient(
            c,
            ...p.slice(0, 2),
            ...q.slice(0, 2),
            "#fffacc",
            "#ff8141",
            "#b8300c",
          ),
          4,
        );
        if (cos(k * 0.48 - t * 2.1) > 0.4) light(c, ...v(0.5), 18, "#ff78275c");
        for (let j = 1; j <= 4; j++) ball(c, v(j / 5), 1.8, j > 2);
      },
    ]);
  }
  for (const sign of [-1, 1]) {
    const hot = sign === 1;
    for (let i = -60; i <= 60; i++) {
      const u = i * 4,
        a = curve(u, sign),
        b = curve(u + 4, sign);
      const z = a[2];
      layers.push([
        z,
        () => {
          const w = 14 + z * 0.049;
          c.lineCap = "round";
          path(c, [a, b], hot ? "#973012" : "#55677d", w);
          path(c, [a, b], hot ? "#ff6319" : "#c4d3e5", w * 0.78);
          path(
            c,
            [
              [a[0] - 1, a[1] - 2],
              [b[0] - 1, b[1] - 2],
            ],
            hot ? "#ffac52" : "#f5ffff",
            w * 0.38,
          );
          path(
            c,
            [
              [a[0] - 2, a[1] - 2],
              [b[0] - 2, b[1] - 2],
            ],
            hot ? "#fff3c2" : "#ffffff",
            1.4,
          );
        },
      ]);
      if (i % 4 === 0)
        layers.push([
          z + 13,
          () => {
            bead(c, a, 7.8 + z * 0.031, hot);
            if ((i + 60) % 12 === 0) {
              const p = [
                a[0] + 14 * sin(0.025 * u + t * 0.78 + 1.9 * x) * sign,
                a[1] + (a[1] > 0 ? 17 : -17),
              ];
              path(c, [a, p], "#ffdfb488", 2);
              ball(c, p, 3.8, !hot);
            }
          },
        ]);
    }
  }
  layers
    .sort(([a], [b]) => a - b)
    .forEach(([z, draw]) => {
      c.globalAlpha = 0.83 + z * 0.0026;
      draw();
    });
}
// Draw one strip of cloth at a time so the checks follow the folds.
function finish(c, t) {
  c.rotate(-0.37);
  const fold = (u) =>
    sin(u * 0.019 - t * 1.3) + 0.52 * sin(u * 0.034 - t * 1.7 + 0.5);
  for (let i = -120; i < 120; i++) {
    const u = i * 3,
      a = fold(u),
      b = fold(u + 3.2);
    const shine =
      0.52 +
      0.31 * cos(u * 0.019 - t * 1.3) +
      0.16 * cos(u * 0.034 - t * 1.7 + 0.5);
    const edge = (v, f) => v * (0.97 + 0.075 * f) + f * 35;
    for (let j = -4; j < 4; j++) {
      const v = j * 45,
        white = (Math.floor(i / 15) + j) % 2 === 0;
      const shade = Math.round(white ? 76 + 178 * shine : 9 + 37 * shine);
      const col = white
        ? "rgb(" + shade + "," + shade * 0.97 + "," + shade * 0.93 + ")"
        : "rgb(" + shade + "," + (shade + 1) + "," + (shade + 6) + ")";
      path(
        c,
        [
          [u, edge(v, a)],
          [u + 3.3, edge(v, b)],
          [u + 3.3, edge(v + 45, b)],
          [u, edge(v + 45, a)],
        ],
        col,
        0.7,
        col,
      );
    }
  }
  light(c, 180, 140, 320, "#ff560077");
}
const drawings = {
  neuromed: helix,
  emotivision: portrait,
  recherche: documents,
  classification: cloud,
  optimisation: route,
  diplomes: network,
  unity: blocks,
  finish,
};
export function drawScene(c, name, t, x, y) {
  c.save();
  c.translate(300, 200);
  light(c, 0, 0, 207, "#f35b1420");
  for (let i = 0; i < 116; i++) {
    const a = i * 5.35 + t * 0.025,
      r = 80 + 190 * abs(cos(i * 23));
    c.fillStyle = i % 4 ? "#fff7de49" : "#ff6f3377";
    c.fillRect(r * cos(a) + x * 20, r * sin(a) * 0.72 + y * 22, 1.6, 1.6);
  }
  drawings[name](c, t, x, y);
  c.restore();
}
