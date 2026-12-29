const TAU = Math.PI * 2;
function randomSeed(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function surface(w, h) {
  const c = document.createElement("canvas");
  c.width = Math.round(w);
  c.height = Math.round(h);
  return c;
}
function glow(g, x, y, r, rgb, alpha) {
  const light = g.createRadialGradient(x, y, 0, x, y, r);
  light.addColorStop(0, "rgba(" + rgb + "," + alpha + ")");
  light.addColorStop(0.35, "rgba(" + rgb + "," + alpha * 0.46 + ")");
  light.addColorStop(1, "rgba(" + rgb + ",0)");
  g.fillStyle = light;
  g.fillRect(x - r, y - r, r * 2, r * 2);
}
function poly(g, pts, fill, stroke, w = 1) {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = w;
    g.stroke();
  }
}
function seg(g, pts, c, w = 1) {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.strokeStyle = c;
  g.lineWidth = w;
  g.stroke();
}
function dot(g, x, y, r, c) {
  g.fillStyle = c;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
}
function paintCar(g) {
  const paint = (d, fill, stroke, w = 1) => {
    const p = new Path2D(d);
    if (fill) {
      g.fillStyle = fill;
      g.fill(p);
    }
    if (stroke) {
      g.lineWidth = w;
      g.strokeStyle = stroke;
      g.stroke(p);
    }
  };
  const box = (x, y, w, h, r, fill, stroke, l = 1) => {
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    if (fill) {
      g.fillStyle = fill;
      g.fill();
    }
    if (stroke) {
      g.strokeStyle = stroke;
      g.lineWidth = l;
      g.stroke();
    }
  };
  const grad = (x, y, u, v, inks) => {
    const t = g.createLinearGradient(x, y, u, v);
    inks.forEach((ink, i) => t.addColorStop(i / (inks.length - 1), ink));
    return t;
  };
  const band = (x, x2, ...inks) => grad(x, 0, x2, 0, inks);
  const vert = (y, y2, ...inks) => grad(0, y, 0, y2, inks);
  const dark = "#090a0e",
    coal = "#181a20",
    steel = "#565860",
    light = "#eeeae2";
  const metal = band(
    -31,
    31,
    "#15151b",
    "#4f525a",
    "#28292f",
    "#191b22",
    "#363842",
    "#08090e",
  );
  const enamel = band(
    -25,
    25,
    "#5f0a08",
    "#ec2d0c",
    "#ff6b25",
    "#ff902c",
    "#ff5214",
    "#ea2710",
    "#5d0709",
  );
  const orange = band(
    14,
    74,
    "#932408",
    "#ff4a10",
    "#ff7811",
    "#ffa337",
    "#ff490d",
    "#9a0d05",
    "#450805",
  );
  const mirror = (cb) => {
    for (let side of [1, -1]) {
      g.save();
      g.scale(side, 1);
      cb(side);
      g.restore();
    }
  };
  g.lineJoin = "round";
  g.shadowColor = "#000";
  g.shadowBlur = 27;
  g.shadowOffsetY = 7;
  box(-75, -131, 150, 201, 10, "#030406");
  box(-87, 221, 174, 45, 3, "#020204");
  box(-58, -260, 116, 64, 6, "#030305");
  mirror(() => {
    box(56, -203, 40, 69, 8, "#030305");
    box(63, 127, 34, 68, 8, "#030305");
  });
  g.shadowBlur = 0;
  g.shadowOffsetY = 0;
  g.shadowColor = "transparent";
  box(-21, -238, 42, 404, 7, "#181a1e");
  box(-8, -235, 16, 55, 3, metal);
  for (let j = 0; j < 12; j++) box(-42 + j * 7.2, -214, 2, 31, 0, "#17171b");
  mirror(() => {
    paint(
      "M0 -130 L72 -147 L81 -123 L84 44 L76 67 L37 89 L0 85Z",
      band(0, 84, "#090a0b", "#1f2227", "#050608", "#171a1f"),
      "#484a51",
      1.25,
    );
    paint("M65 -124 L79 -112 L79 41 L63 62 L68 37Z", "#0b0c10", "#4e5057", 1);
    paint("M81 -110 L83 15 L79 45 L76 -112Z", "#34373c");
    seg(
      g,
      [
        [82, -73],
        [82, 16],
        [78, 37],
      ],
      "#ff5a22",
      1.5,
    );
    for (let k = 0; k < 9; k++)
      seg(
        g,
        [
          [70, -42 + 9 * k],
          [78, -48 + 9 * k],
        ],
        "#6c626455",
        1,
      );
    for (let axle of [-169, 162]) {
      const h = axle > 0 ? 69 : 74,
        width = axle > 0 ? 33 : 40;
      const hub = axle > 0 ? 66 : 59,
        edge = hub + width,
        y = axle - h / 2;
      for (const [i, d] of [
        [-1, 57],
        [1, 38],
        [0, 15],
      ]) {
        const oy = axle + i * d + (i === 0 ? -16 : 0),
          ey = axle + i * 11;
        seg(
          g,
          [
            [10, oy],
            [hub + 7, ey],
          ],
          "#040406",
          8,
        );
        seg(
          g,
          [
            [10, oy - 2],
            [hub + 7, ey - 2],
          ],
          i === 0 ? "#726955" : "#4b4e51",
          1.6,
        );
      }
      box(
        hub - 6,
        axle - 12,
        12,
        24,
        4,
        band(hub - 6, hub + 6, "#111218", "#c58b54", "#070609"),
      );
      box(hub - 3, y - 1.5, width + 6, h + 3, 9, "#070809", "#111217", 1);
      box(
        hub,
        y,
        width,
        h,
        8,
        band(
          hub,
          edge,
          "#0a0a0e",
          "#34363d",
          "#24262c",
          "#1e2024",
          "#24262b",
          "#08090c",
        ),
        "#474a4e",
        0.8,
      );
      box(
        hub,
        y,
        width,
        h,
        8,
        vert(
          y,
          y + h,
          "#050607ef",
          "#17182170",
          "#77797c1c",
          "#171a2428",
          "#000107ce",
        ),
      );
      for (let i = 1; i < width; i += 2) {
        const heat = i % 7;
        box(
          hub + i,
          y + 4,
          heat === 0 ? 1.2 : 0.6,
          h - 8,
          0,
          heat < 3 ? "#01020733" : "#65676c27",
        );
      }
      seg(
        g,
        [
          [hub + 0.5, y + 10],
          [hub + 0.5, y + h - 12],
        ],
        "#f44714",
        1.8,
      );
      seg(
        g,
        [
          [edge - 1, y + 7],
          [edge - 1, y + h - 7],
        ],
        "#fc723c8a",
        1.5,
      );
      paint(
        "M" +
          (hub + 3) +
          " " +
          (y + 7) +
          "q1 -6 8 -6h" +
          (width - 22) +
          "q7 0 8 6",
        null,
        "#b1a1916b",
        1.4,
      );
    }
  });
  box(-60, -261, 120, 53, 4, "#090a0e", "#54575b", 1);
  box(
    -56,
    -260,
    112,
    30,
    2,
    vert(-260, -230, "#eb2e09", "#ff7029", "#fa5108", "#b21a03", "#441105"),
  );
  box(-54, -227, 108, 14, 2, vert(-227, -213, "#ffa650", "#ff520f", "#ab2405"));
  box(-50, -234, 100, 5, 0, dark);
  box(-2, -232, 4, 9, 0, "#90949d");
  mirror(() => {
    box(
      54,
      -264,
      6,
      66,
      1,
      band(54, 60, "#040508", "#626066", "#0a0a0a"),
      "#c0aea5",
      0.5,
    );
    box(51, -252, 2, 37, 0.2, "#e4e1d5");
    box(33, -213, 4, 18, 1, "#121215");
  });
  g.save();
  g.translate(0, -240);
  g.scale(1.27, 1);
  g.fillStyle = "#180f12";
  g.textAlign = "center";
  g.font = "italic 900 15px Arial";
  g.fillText("A T    /    0 7", 0, 0);
  g.restore();
  box(-6, -212, 12, 5, 1, "#ff3014");
  glow(g, 0, -211, 13, "255,33,3", 0.96);
  mirror(() => {
    paint(
      "M2 -194 L15 -184 C18 -150 24 -127 43 -102 C65 -76 76 -17 69 20 L57 47 Q49 57 24 60 L10 41 Z",
      band(
        2,
        70,
        "#0b0c11",
        "#242832",
        "#34333b",
        "#13151b",
        "#09090b",
        "#28252b",
      ),
      "#4b5154",
      1,
    );
    paint(
      "M17 -143 Q36 -104 53 -94 C66 -73 77 -12 65 25 L36 41 L21 13 C36 -25 28 -75 17 -143Z",
      orange,
    );
    paint("M23 -108 C37 -89 50 -81 63 -53 L71 -25 Q67 -66 51 -87Z", "#ffc066");
    paint(
      "M23 -97 C30 -81 42 -66 52 -42 C57 -24 57 16 49 26 L28 27 C36 -24 32 -64 23 -97Z",
      band(20, 61, "#07080a", "#15171e", "#242329", "#060609"),
    );
    for (let i = 0; i < 9; i++)
      seg(
        g,
        [
          [32 + i * 0.25, -62 + i * 6],
          [45 + i * 0.88, -50 + i * 6],
        ],
        "#07080c",
        2.8,
      );
    paint("M29 16 Q52 25 68 10 L66 30 Q62 45 30 49Z", dark, "#fb561d", 1.5);
    paint("M31 22 Q48 30 65 17 Q57 38 31 39Z", "#030407", "#585659", 1);
    seg(
      g,
      [
        [30, 45],
        [55, 38],
        [64, 31],
      ],
      "#ffb752",
      2.5,
    );
    paint(
      "M21 51 L65 38 L40 57 L21 63Z",
      band(20, 62, "#c73009", "#ff5e19", "#f8af5f", "#d31e04"),
    );
    seg(
      g,
      [
        [25, 60],
        [57, 61],
        [54, 43],
      ],
      "#0b0b0e",
      3,
    );
    box(47, 55, 19, 8, 3, vert(55, 63, "#ffd58d", "#fd4b0c", "#470e02"));
    seg(
      g,
      [
        [26, 65],
        [54, 69],
        [59, 64],
      ],
      "#64626a",
      1,
    );
    paint("M72 87 L76 67 L84 34 Q86 68 72 87Z", steel);
    g.save();
    g.translate(60, -20);
    g.rotate(-Math.PI / 2);
    g.fillStyle = dark;
    g.font = "italic 900 10px Arial";
    g.fillText("AT", 0, 2);
    g.restore();
  });
  paint(
    "M-4 -206 C-19 -180 -14 -153 -24 -110 Q-39 -44 -32 -18 L-29 56 Q-21 77 -17 116 L-12 208 L12 208 L17 116 Q21 77 29 56 L32 -18 Q39 -44 24 -110 C14 -153 19 -180 4 -206Z",
    enamel,
    "#250d08",
    1.3,
  );
  paint(
    "M-3 -203 L-9 -155 Q-30 -62 -23 -20 L23 -20 Q30 -62 9 -155 L3 -203Z",
    metal,
  );
  paint("M0 -195 Q-2 -149 -17 -51 L17 -51 Q2 -149 0 -195Z", enamel);
  seg(
    g,
    [
      [0, -180],
      [0, -57],
    ],
    "#ffb96b",
    1.6,
  );
  for (let j = 0; j < 6; j++) box(-8, -131 + j * 6, 16, 2, 1, "#0c0b10a6");
  box(-17, -64, 34, 31, 10, "#0a0b11", "#ff8340", 1.8);
  box(-11, -51, 22, 11, 4, "#33313a");
  box(-10, -49, 20, 7, 2, "#040407");
  box(-21, -43, 42, 5, 1, light);
  box(-5, -47, 10, 10, 2, "#0e0e12");
  paint(
    "M0 -33 C-33 -34 -28 4 -26 19 Q-21 58 0 69 Q21 58 26 19 C28 4 33 -34 0 -33Z",
    band(-28, 28, "#111318", "#2b2c35", "#07080d", "#040507", "#24262e"),
    "#1b1411",
    2,
  );
  dot(g, 0, -2, 19, "#07090a");
  dot(
    g,
    0,
    -3,
    15.2,
    band(-15, 15, "#414450", "#dbe5f0", "#ffffff", "#939398", "#262f3c"),
  );
  dot(g, 0, -4, 12.8, vert(-16, 8, "#e17824", "#ff6d16", "#e33706", "#8e2403"));
  box(-5, -16, 10, 16, 3, "#f7f1df");
  paint(
    "M-14 -2 Q0 6 14 -2 L12 8 Q0 15 -12 8Z",
    vert(-2, 11, "#71e7f7", "#193b49", "#07090d"),
  );
  mirror(() => {
    paint("M24 -20 C34 -3 20 18 0 22 L0 63", null, "#000103", 8);
    paint("M24 -20 C34 -3 20 18 0 22 L0 63", null, "#66636a", 3);
    paint("M24 -20 C34 -3 20 18 0 22 L0 63", null, "#1a191f", 1.5);
  });
  paint(
    "M-16 74 L-11 206 L11 206 L16 74 Q0 91 -16 74Z",
    band(-16, 16, "#cd2105", "#fd5721", "#ffa455", "#ff7830", "#fc330d"),
  );
  seg(
    g,
    [
      [-15, 79],
      [-10, 197],
    ],
    "#ffe0a9",
    1.5,
  );
  seg(
    g,
    [
      [15, 79],
      [10, 197],
    ],
    "#a21a05",
    2,
  );
  g.save();
  g.translate(0, 119);
  g.rotate(Math.PI);
  g.textAlign = "center";
  g.font = "italic 900 18px Arial";
  g.fillStyle = "#16151a";
  g.fillText("07", 0, 0);
  g.restore();
  for (let i = 0; i < 3; i++) box(-6, 137 + i * 6, 12, 2, 0.4, "#20171c");
  mirror(() => {
    paint(
      "M2 219 Q18 206 44 204 L91 213 L97 264 L70 256 L43 257 Q29 262 0 262Z",
      "#06070a",
      "#33333c",
      1.2,
    );
    for (let i = 0; i < 4; i++) {
      g.save();
      g.translate(0, i * 11);
      paint(
        "M6 221 C22 212 39 209 54 210 L91 214 L93 222 Q35 214 7 229Z",
        i === 3 || i === 0
          ? orange
          : vert(211, 225, "#54555c", "#111319", "#08090f"),
        i === 3 ? "#ff7a32" : "#6f696a",
        0.75,
      );
      g.restore();
    }
    paint(
      "M89 209 L98 215 L98 262 L94 266 L92 232Z",
      band(90, 98, "#b91a06", "#ff7a33", "#d72905"),
    );
    seg(
      g,
      [
        [81, 215],
        [86, 257],
      ],
      "#26242a",
      2.2,
    );
    seg(
      g,
      [
        [49, 215],
        [50, 235],
      ],
      "#d4cdb9",
      1.4,
    );
  });
  paint(
    "M-12 184 L12 184 L10 242 Q10 260 0 262 Q-10 260 -10 242Z",
    band(-12, 12, "#851804", "#ff5d12", "#ff9637", "#f73d0c", "#860f05"),
  );
  box(-7, 205, 14, 20, 5, "#141318");
  box(-3, 214, 6, 5, 1, "#ecf1ec");
}
let chassis, road;
let dayRoad;
export function racingArt(g, w, h, rect, travel, pan, zoom, render3D) {
  const day=document.documentElement.dataset.theme==="day";
  const paper=day?"#e6ded0":"#090a0d";
  const compact = rect.x < w * 0.2;
  const cx = rect.x + rect.w * 0.52,
    cy = rect.y + rect.h * 0.485;
  const s =
    (Math.min(rect.w / 487, rect.h / (compact ? 548 : 495)) * zoom) / 100;
  g.fillStyle = paper;
  g.fillRect(0, 0, w, h);
  const rnd = randomSeed(913);
  if (!road) {
    road = surface(1000, 1512);
    const c = road.getContext("2d");
    c.fillStyle = "#222328";
    c.fillRect(0, 0, 1000, 1512);
    for (let i = 0; i < 70000; i++) {
      c.fillStyle = rnd() > 0.5 ? "#eee4dd0d" : "#00000023";
      c.fillRect(
        rnd() * 1000,
        rnd() * 1512,
        1 + rnd() * 2,
        1 + rnd() ** 3 * 15,
      );
    }
    for (let i = 0; i < 2100; i++) {
      c.fillStyle = rnd() > 0.53 ? "#07060814" : "#a6a5b50b";
      c.fillRect(rnd() * 1000, rnd() * 1512, 0.2 + rnd() * 2, rnd() * 164);
    }
    for (const val of [-182, -109, -66, 74, 91, 118]) {
      for (let i = 0; i < 48; i++) {
        c.fillStyle = "#0202070c";
        c.fillRect(500 + val + rnd() * 35, 0, 1 + rnd() * 4, 1512);
      }
    }
    c.fillStyle = "#dad7c9";
    c.fillRect(644, 0, 5, 1512);
    c.fillStyle = "#953e30";
    c.fillRect(657, 0, 66, 1512);
    for (let j = 0; j < 36; j++) {
      const t = j * 42;
      c.fillStyle = j % 2 ? "#d14b2c" : "#a8a7a2";
      c.fillRect(657, t, 66, 42);
      for (let k = 0; k < 4; k++) {
        c.fillStyle = "#19070936";
        c.fillRect(657, t + k * 10, 66, 2);
        c.fillStyle = "#ebe5d737";
        c.fillRect(657, t + k * 10 + 2, 66, 1.4);
      }
    }
    c.fillStyle = "#43180e";
    c.fillRect(723, 0, 277, 1512);
    c.fillStyle = "#ec400e";
    c.fillRect(732, 0, 4, 1512);
    c.fillStyle = "#ff632b73";
    c.fillRect(740, 0, 1.8, 1512);
    c.fillStyle = "#fdf6e457";
    c.fillRect(327, 0, 3, 1512);
    for (let k = 0; k < 2300; k++) {
      c.fillStyle = k % 2 ? "#20101013" : "#fff7e60d";
      c.fillRect(655 + rnd() * 70, rnd() * 1512, 0.8 + rnd() * 1.4, rnd() * 32);
    }
  }
  if (!chassis) {
    chassis = surface(780, 1776);
    const car = chassis.getContext("2d");
    car.scale(3, 3);
    car.translate(130, 296);
    paintCar(car);
  }
  g.save();
  g.translate(cx, cy);
  g.scale(s, s);
  g.rotate(0.815 + pan * 0.046);
  const dash = travel * 1512,
    side = pan * 13;
  g.save();
  g.translate(side, 0);
  if(day&&!dayRoad){
    dayRoad=surface(1000,1512);
    const c=dayRoad.getContext("2d");
    c.drawImage(road,0,0);
    c.fillStyle="#e7dac4ad";c.fillRect(0,0,640,1512);
    c.fillStyle="#ffdfcfa5";c.fillRect(744,0,256,1512);
    c.fillStyle="#ffffffa6";c.fillRect(327,0,3,1512);
  }
  const pavement=day?dayRoad:road;
  g.drawImage(pavement, -500, -756 - dash);
  if (dash > 0) g.drawImage(pavement, -500, 756 - dash);
  g.fillStyle = day?"#ffffff18":"#04040775";
  g.fillRect(-500, -760, 1000, 1520);
  glow(g, 96, -158, 362, "206,64,19", 0.28);
  glow(g, -160, -186, 301, "115,148,178", 0.18);
  for (let i = 0; i < 100; i++) {
    const x = -323 + 553 * rnd(),
      y = rnd() * 1400 - 700;
    const py = ((((y + 1600 - dash) % 870) + 870) % 870) - 435;
    if (Math.abs(x) > 94)
      seg(
        g,
        [
          [x, py],
          [x, py + 30 + rnd() * 155],
        ],
        "rgba(246,225,203," + rnd() ** 2 * 0.16 + ")",
        rnd() * 0.9 + 0.1,
      );
  }
  g.restore();
  g.save();
  g.translate(pan * 5, -pan * 3);
  for (let sign of [-1, 1]) {
    const shine = sign > 0 ? "255,81,17" : "172,200,230";
    glow(g, sign * 86, -195, 116, shine, 0.28);
    for (let i = 0; i < 12; i++) {
      const a = sign * (56 + 43 * rnd()),
        y = -139 - rnd() * 70;
      const t = g.createLinearGradient(a, -490, a, y);
      t.addColorStop(0, "rgba(" + shine + ",0)");
      t.addColorStop(1, "rgba(" + shine + "," + (0.11 + rnd() * 0.42) + ")");
      g.fillStyle = t;
      g.fillRect(a, -490, 1 + rnd() ** 4 * 6, 490 + y);
    }
  }
  const shadow = g.createRadialGradient(0, 0, 60, 0, 0, 162);
  shadow.addColorStop(0, day?"#1b202b82":"#030305");
  shadow.addColorStop(1, "#00000000");
  g.save();
  g.scale(1, 1.9);
  dot(g, 0, 0, 162, shadow);
  g.restore();
  const model=render3D?.(chassis)
 if(model)g.drawImage(model,-310,-310,620,620)
 else g.drawImage(chassis,-130,-296,260,592)
  glow(g, 0, -235, 130, "255,64,4", 0.21);
  for (let i = 0; i < 122; i++) {
    const p = (rnd() + travel * 2) % 1,
      x = (rnd() - 0.5) * (152 + p * 176),
      y = -218 - p * 257;
    seg(
      g,
      [
        [x, y],
        [x * (1 + p * 0.07), y - 1 - rnd() ** 5 * 31],
      ],
      "rgba(255," +
        Math.round(85 + 157 * rnd()) +
        ",100," +
        (0.92 - p * 0.88) +
        ")",
      0.38 + rnd() * 1.55,
    );
  }
  g.restore();
  g.restore();
  const shade = g.createLinearGradient(0, 0, 0, h);
  shade.addColorStop(0, paper);
  shade.addColorStop(0.21, paper+"51");
  shade.addColorStop(0.36, paper+"00");
  shade.addColorStop(0.67, paper+"00");
  shade.addColorStop(0.89, paper+"ca");
  shade.addColorStop(1, paper);
  if (compact) {
    const m = g.createLinearGradient(0, rect.y - 75, 0, rect.y + rect.h + 48);
    m.addColorStop(0, paper);
    m.addColorStop(0.35, paper+"00");
    m.addColorStop(0.65, paper+"00");
    m.addColorStop(1, paper);
    g.fillStyle = m;
    g.fillRect(0, 0, w, h);
  } else {
    g.fillStyle = shade;
    g.fillRect(0, 0, w, h);
    const veil = g.createLinearGradient(0, 0, w, 0);
    veil.addColorStop(0.12, paper);
    veil.addColorStop(0.32, paper+"fb");
    veil.addColorStop(0.465, paper+"eb");
    veil.addColorStop(0.6, paper+"22");
    veil.addColorStop(0.8, paper+"00");
    veil.addColorStop(1, paper+"4a");
    g.fillStyle = veil;
    g.fillRect(0, 0, w, h);
  }
}
