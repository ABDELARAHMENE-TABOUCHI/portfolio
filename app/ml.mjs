// Area-pool the drawing inside its bounding box, preserving aspect ratio.
export function features(data, n) {
  let l = n,
    r = -1,
    u = n,
    b = -1;
  for (let i = 0; i < data.length; i++)
    if (data[i] > 0.12) {
      const x = i % n,
        y = Math.floor(i / n);
      l = Math.min(l, x);
      r = Math.max(r, x);
      u = Math.min(u, y);
      b = Math.max(b, y);
    }
  if (r < 0) return null;
  const a = new Float32Array(144),
    k = 10 / Math.max(r - l + 1, b - u + 1);
  for (let j = u; j <= b; j++)
    for (let i = l; i <= r; i++) {
      const x = 5.5 + (i - (l + r) / 2) * k,
        y = 5.5 + (j - (u + b) / 2) * k,
        fx = Math.floor(x),
        fy = Math.floor(y);
      for (let p = fx; p <= fx + 1; p++)
        for (let q = fy; q <= fy + 1; q++)
          a[q * 12 + p] +=
            k *
            k *
            data[j * n + i] *
            (1 - Math.abs(p - x)) *
            (1 - Math.abs(q - y));
    }
  return a;
}
export function predict(a, { w, v }) {
  const h = new Float32Array(32),
    p = new Float32Array(10);
  for (let j = 0; j < 32; j++) {
    let sum = w[j * 145 + 144];
    for (let i = 0; i < a.length; i++) sum += w[j * 145 + i] * a[i];
    h[j] = Math.tanh(sum);
    for (let k = 0; k < 10; k++) p[k] += v[j * 10 + k] * h[j];
  }
  let total = 0;
  for (let j = 0; j < 10; j++) total += p[j] = Math.exp(p[j]);
  return { h, p: p.map((i) => i / total) };
}
// Coordinate ascent on the dual objective of a linear soft-margin SVM.
// The constant feature gives the plane a regularized intercept.
export function fit(points, C) {
  const a = points.map(() => 0),
    w = [0, 0, 0];
  for (let pass = 0; pass < 150; pass++)
    points.forEach(([x, y, s], i) => {
      const step = (1 - s * (w[0] * x + w[1] * y + w[2])) / (1 + x * x + y * y);
      const next = Math.min(C, Math.max(0, a[i] + step)),
        d = (next - a[i]) * s;
      a[i] = next;
      w[0] += x * d;
      w[1] += y * d;
      w[2] += d;
    });
  return { a, w };
}
