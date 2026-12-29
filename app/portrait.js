// Geometry adapted from the MediaPipe canonical face. See face-mesh.json and
// public/mediapipe-license.txt. Blend shapes, particles, and shading are local.
import mesh from "./face-mesh.json";
const { sin, cos, sqrt, exp, abs, max, min, PI } = Math;
const tau = 2 * PI;
const clamp = (v) => max(0, min(1, v));
const gauss = (x, y) => exp(-x * x - y * y);
const eye = [
  33, 246, 161, 160, 159, 158, 157, 173, 133, 155, 154, 153, 145, 144, 163, 7,
];
const mouth = [
  78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308, 324, 318, 402, 317, 14, 87,
  178, 88, 95,
];
const lips = [
  61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17, 84,
  181, 91, 146,
];
const sides = [...mesh.vertices].map(([x, y, z], i) => {
  if (x === 0) return i;
  return mesh.vertices.findIndex(
    ([a, b, d]) => abs(x + a) + abs(y - b) + abs(z - d) < 0.001,
  );
});
const eyeSet = new Set(eye.concat(eye.map((i) => sides[i])));
const mouthSet = new Set(mouth);
function cross(A, B, C) {
  const u = B[0] - A[0],
    v = B[1] - A[1],
    w = B[2] - A[2],
    x = C[0] - A[0],
    y = C[1] - A[1],
    z = C[2] - A[2];
  return [v * z - w * y, w * x - u * z, u * y - v * x];
}
function build() {
  let seed = 17;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const triangles = [];
  for (const f of mesh.faces) {
    if (f.every((i) => eyeSet.has(i)) || f.every((i) => mouthSet.has(i)))
      continue;
    const [a, b, d] = f.map((i) => mesh.vertices[i]);
    const area = Math.hypot(...cross(a, b, d)) / 2;
    // Jittered triangular sampling keeps density stable across large cheeks and tiny lip facets.
    const n = max(2, Math.round(sqrt(area * 108)));
    const dots = [];
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n - i; j++) {
        const u = (i + 0.085 + 0.77 * random()) / (n + 0.25),
          v = (j + 0.085 + 0.77 * random()) / (n + 0.25);
        if (u + v < 1) dots.push(u, v, random());
      }
    triangles.push({ f, dots });
  }
  const shapes = mesh.vertices.map(([x, y, z], i) => {
    const h = abs(x),
      dir = Math.sign(x);
    const corner = gauss((h - 2.43) / 1.55, (y + 4.3) / 1.38);
    const jaw = clamp((-y - 4.17) * 3.8) * gauss(x / 5, (y + 5.8) / 5);
    const brow = gauss((h - 3.2) / 2.15, (y - 4.55) / 1.0);
    const lid = eyeSet.has(i) ? 1 : gauss((h - 3.1) / 1.3, (y - 2.62) / 0.59);
    const cheek = gauss((h - 4) / 1.9, (y + 0.5) / 2.05);
    return { x, y, z, h, dir, corner, jaw, brow, lid, cheek };
  });
  return { triangles, shapes };
}
let geometry;
function stroke(c, points, color, w = 1, fill = null) {
  c.beginPath();
  for (const pt of points) c.lineTo(pt[0], pt[1]);
  if (fill) {
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  }
  if (color) {
    c.strokeStyle = color;
    c.lineWidth = w;
    c.stroke();
  }
}
function dot(c, x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fill();
}
function glow(c, x, y, r, col) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col);
  g.addColorStop(1, "#f95e1300");
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}
function readout(c, weights) {
  // Illustrative blend weights, not observations or camera predictions.
  c.save();
  c.translate(179, -9);
  c.font = "600 10px monospace";
  c.fillStyle = "#d4d6df";
  c.fillText("SIM.", -9, -22);
  weights.forEach((v, j) => {
    const y = j * 35;
    c.strokeStyle = v > 0.45 ? "#ff8854" : "#9c9faa";
    c.lineWidth = 1.3;
    c.beginPath();
    c.arc(0, y, 9, 0, tau);
    c.stroke();
    for (const u of [-3, 3]) dot(c, u, y - 2, 1, c.strokeStyle);
    c.beginPath();
    if (j === 2) c.arc(0, y + 3, 2.25, 0, tau);
    else {
      c.moveTo(-4, y + 2);
      c.quadraticCurveTo(0, y + (j === 1 ? 7 : 2), 4, y + 2);
    }
    c.stroke();
    for (let n = 0; n < 10; n++) {
      c.fillStyle = n < v * 10 ? "#ff773d" : "#434047";
      c.fillRect(18 + n * 5, y - 4, 3, 8);
    }
  });
  c.restore();
}
export function portrait(c, t, mx, my) {
  geometry ??= build();
  const { triangles, shapes } = geometry;
  const smile = clamp(1.42 * sin(0.83 * t + 0.27) - 0.2);
  const surprise = clamp(-1.24 * sin(0.83 * t + 0.04) - 0.22);
  const blink = Math.pow(max(0, cos(2.08 * t + 1.22)), 110);
  const disperse = Math.pow(max(0, cos(0.67 * t + 1.56)), 12);
  const scan = 162 * sin(t * 0.97 - 1.06);
  const yaw = 0.34 * cos(0.59 * t) + 0.055 + mx * 0.65,
    pitch = 0.015 + 0.055 * sin(t * 0.8) - my * 0.34;
  const cy = cos(yaw),
    sy = sin(yaw),
    cp = cos(pitch),
    sp = sin(pitch);
  const project = (x, y, z) => {
    const a = x * cy + (z - 1.35) * sy,
      depth = (z - 1.35) * cy - x * sy;
    const d = depth * cp + y * sp,
      k = 16.65 / (1 - d * 0.009);
    return [k * a, -k * ((y + 0.78) * cp - depth * sp), d];
  };
  c.save();
  c.translate(-26, 5 + sin(t * 1.2) * 3);
  glow(c, -76, -18, 194, "#bd491735");
  const points = shapes.map(
    ({ x, y, z, dir, h, corner, jaw, brow, lid, cheek }) => {
      const mouthOpen = surprise * 0.78 + smile * 0.13 - 0.39 * (1 - surprise);
      const lx = x + dir * corner * (smile * 0.51 - surprise * 0.31);
      const ly =
        y +
        clamp((y - 5) / 3) * 0.72 +
        smile * (corner * 0.81 + cheek * 0.32) +
        brow * (surprise * 0.54 + smile * 0.1) -
        jaw * mouthOpen +
        lid *
          ((2.62 - y) * blink +
            (y - 2.62) * (surprise * 0.47 - smile * 0.18 + 0.11) * (1 - blink));
      const lz =
        z +
        cheek * smile * 0.28 -
        mouthOpen * jaw * 0.3 -
        corner * smile * 0.25;
      return project(lx, ly, lz);
    },
  );
  const normals = points.map(() => [0, 0, 0]);
  for (const f of triangles) {
    const [i, j, k] = f.f,
      n = cross(points[i], points[j], points[k]);
    // Screen Y is inverted. Z is in model units.
    n[0] *= -17;
    n[1] *= -17;
    n[2] *= -1;
    f.facing = n[2] > 0;
    for (const q of f.f) {
      const v = normals[q];
      v[0] += n[0];
      v[1] += n[1];
      v[2] += n[2];
    }
  }
  const shades = normals.map((v) => {
    const l = Math.hypot(...v) || 1;
    const nx = v[0] / l,
      ny = v[1] / l,
      nz = v[2] / l;
    const key = clamp(-0.68 * nx - 0.59 * ny + 0.45 * nz);
    return [
      0.045 + 1.12 * key * key + 0.16 * clamp(1 - nz * 3),
      clamp(1.6 * nx - 0.14 * ny - 0.74),
      nz,
    ];
  });
  const drift = disperse * 0.97;
  for (const {
    f: [i, j, k],
    facing,
  } of triangles) {
    if (!facing) continue;
    const a = points[i],
      b = points[j],
      d = points[k],
      s = shades[i];
    const fade = clamp(1 - drift * clamp((a[0] + 145) / 115));
    c.globalAlpha = fade * (0.065 + 0.32 * s[0]);
    stroke(c, [a, b, d], null, 0, s[1] > 0.5 ? "#d8581e" : "#9aadc5");
    c.globalAlpha = fade * (0.12 + 0.22 * s[0]);
    stroke(c, [a, b, d, a], s[1] > 0.35 ? "#ff935e" : "#e6f5ff", 0.48);
  }
  // Phong-style vertex lighting interpolated over the point cloud.
  c.fillStyle = "#e2f3ff";
  for (const {
    f: [i, j, k],
    dots,
    facing,
  } of triangles) {
    if (!facing) continue;
    const a = points[i],
      b = points[j],
      d = points[k],
      A = shades[i],
      B = shades[j],
      D = shades[k];
    for (let n = 0; n < dots.length; n += 3) {
      const u = dots[n],
        v = dots[n + 1],
        w = 1 - u - v,
        r = dots[n + 2];
      const x = u * a[0] + v * b[0] + w * d[0],
        y = u * a[1] + v * b[1] + w * d[1];
      const l = A[0] * u + B[0] * v + D[0] * w;
      const rim = A[1] * u + B[1] * v + D[1] * w;
      const laser = clamp(1 - abs(y - scan) / 8);
      const fly =
        clamp((x + 106) / 140) * drift * r +
        (0.05 + 0.05 * sin(r * 96 + t)) * clamp((abs(x) - 77) / 42) * r * r;
      const radius = 0.58 + r * 0.74 + l * 0.64 + laser * 0.65;
      c.globalAlpha = clamp(
        (l * (0.6 + r * 0.8) + rim * 0.78 + laser) * (0.88 - 0.82 * fly),
      );
      c.fillStyle =
        laser > 0.08 || rim > 0.26
          ? "#ff762d"
          : r > 0.72
            ? "#ffffff"
            : "#d6e8ff";
      c.fillRect(
        x + (x > 0 ? 1 : -1) * 131 * fly,
        y + fly * 155 * sin(95 * r + t),
        radius,
        radius,
      );
    }
  }
  c.globalAlpha = 1 - 0.98 * disperse;
  const chain = (ids) => ids.map((i) => points[i]);
  for (const side of [false, true]) {
    const mirror = (ids) => (side ? ids.map((i) => sides[i]) : ids);
    const pts = chain(mirror(eye));
    const [a, b] = [pts[0], pts[8]],
      w = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (w < 10) continue;
    c.save();
    stroke(c, pts, "#b7d5edba", 0.7, "#b2d2e197");
    c.clip();
    const x = (pts[4][0] + pts[12][0]) * 0.5 + 2.3 * sin(t * 0.63) + mx * 6,
      y = (pts[4][1] + pts[12][1]) * 0.5 + my * 3;
    dot(c, x, y - 1.2, 10, "#0e1722");
    dot(c, x, y - 1.2, 8, "#f17130");
    dot(c, x, y - 1.2, 6.7, "#382529");
    dot(c, x, y - 1.2, 4.8, "#080b0e");
    dot(c, x - 2.6, y - 3.6, 1.85, "#fff5c8");
    c.restore();
    stroke(c, pts.slice(0, 9), "#141a28", 2.3);
    stroke(
      c,
      pts.slice(0, 9).map(([x, y]) => [x, y - 4]),
      "#b6d2ed77",
      0.9,
    );
    stroke(c, pts.slice(9), "#dce6f8a6", 0.84);
    const brow = chain(mirror([70, 63, 105, 66, 107, 55, 65, 52, 53, 46]));
    for (let k = 0; k < 4; k++) {
      const a = brow[k],
        b = brow[k + 1],
        d = brow[9 - k],
        e = brow[8 - k];
      for (let j = 0; j < 15; j++) {
        const f = j / 15,
          g = min(1, f + 0.3),
          dy = sin(k * 6 + j * 17);
        const x = a[0] * (1 - g) + b[0] * g,
          y = a[1] * (1 - g) + b[1] * g;
        const u = d[0] * (1 - f) + e[0] * f,
          v = d[1] * (1 - f) + e[1] * f;
        stroke(
          c,
          [
            [u, v - 2 + dy],
            [x, y + 2 + dy],
          ],
          j % 4 ? "#131d26ba" : "#c3dbf94a",
          1.2,
        );
      }
    }
    for (const id of mirror([33, 133, 105, 61, 98]))
      dot(c, points[id][0], points[id][1], 2, "#ff853f");
    stroke(c, chain(mirror([98, 97, 2])), "#10151fc9", 2.75);
    stroke(c, chain(mirror([45, 4, 1])), "#ffede091", 0.65);
  }
  stroke(c, chain(lips), "#efc8b24d", 0.65, "#b5552a42");
  stroke(c, chain(mouth), "#ffa776a8", 0.83, "#0c0c12");
  stroke(c, chain([181, 84, 17, 314, 405]), "#fff1dc8c", 1.15);
  c.globalAlpha = 1;
  for (const i of [-1, 1])
    for (const j of [-1, 1])
      stroke(
        c,
        [
          [i * 166, j * 132],
          [i * 166, j * 163],
          [i * 136, j * 163],
        ],
        "#ff925aae",
        1.5,
      );
  const gradient = c.createLinearGradient(-170, 0, 170, 0);
  gradient.addColorStop(0, "#ff521a00");
  gradient.addColorStop(0.5, "#ff8a43");
  gradient.addColorStop(1, "#ff521a00");
  c.fillStyle = gradient;
  c.fillRect(-170, scan, 340, 1.25);
  c.globalAlpha = 0.23;
  c.fillRect(-170, scan - 4, 340, 9);
  c.restore();
  readout(c, [1 - smile - surprise, smile, surprise]);
}
