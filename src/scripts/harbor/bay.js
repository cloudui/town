// The outer harbor, moorings and a beacon on the breakwater.
import { R, rng } from "../pixel.js";
import { christmas } from "../season.js";
import { block, cream, honey, ink, light, line, oval, pick, poly, spriteGrid } from "./pixels.js";

function island(c, p, x, y, tower) {
  const r = rng(900),
    rocks = p.stone.slice(2, 5);
  oval(c, x, y, 47, 14, p.stone[0]);
  for (let i = 0; i < 46; i++) {
    const dx = (r() * 86 - 43) | 0,
      dy = (r() * 10 - 6) | 0;
    const w = 2 + ((r() * 9) | 0),
      h = 2 + ((r() * 6) | 0);
    oval(c, x + dx, y + dy, w, h, p.stone[1]);
    oval(c, x + dx, y + dy - 3, w - 1, h, pick(r, rocks));
    R(c, x + dx - 1, y + dy - h - 2, w - 2, 1, p.stone[5]);
  }
  block(c, x, y + 7, 26, 26, 9, p.stone[6], p.stone[7], p.stone[8]);
  if (christmas) {
    block(c, x, y - 2, 26, 26, 2, ...p.winter.snow.slice(1, 4));
  } else if (p.day) {
    // A grass path and a low stone lip facing the sea.
    poly(
      c,
      [
        [x - 25, y - 15],
        [x, y - 3],
        [x + 25, y - 15],
        [x, y - 27],
      ],
      "#a5c460",
    );
    poly(
      c,
      [
        [x - 8, y - 14],
        [x + 6, y - 14],
        [x + 13, y - 9],
        [x + 2, y - 3],
        [x - 4, y - 5],
      ],
      "#fdd18e",
    );
    poly(
      c,
      [
        [x - 23, y - 13],
        [x - 11, y - 8],
        [x, y - 10],
        [x + 3, y - 17],
        [x - 8, y - 19],
      ],
      "#533e7175",
    );
    for (let j = 0; j < 24; j++) {
      const a = r() * 6.28,
        u = x + Math.round(19 * Math.cos(a)),
        v = y - 13 + Math.round(6 * Math.sin(a));
      R(c, u, v, 2, 1, pick(r, ["#ccec70", "#639853", "#fff7bf"]));
    }
    for (let i = -24; i < 25; i += 6) R(c, x + i, y - 3 - Math.abs(i) / 2, 1, 8, "#70565988");
  }
  for (const [u, v, h] of [
    [-27, -5, 26],
    [-18, -8, 35],
    [24, -4, 22],
    [31, -1, 13],
  ]) {
    for (let i = 0; i < 4; i++) {
      const b = y + v - (((i * h) / 6) | 0),
        w = ((h / 4) | 0) + 1 - i;
      poly(
        c,
        [
          [x + u - w, b],
          [x + u, b - Math.floor(h / 2)],
          [x + u + w, b],
          [x + u, b + 2],
        ],
        p.pine[0],
      );
      if (p.day) {
        const t = b - Math.floor(h / 2);
        poly(
          c,
          [
            [x + u, b],
            [x + u, t],
            [x + u + w, b],
            [x + u + 1, b + 1],
          ],
          "#62a657",
        );
        for (let j = 0; j < w; j++) {
          const dx = Math.floor(r() * w);
          R(c, x + u - dx, b - ((r() * 2) | 0), 2, 2, "#266763");
          R(c, x + u + dx, b - ((r() * 2) | 0), 2, 1, "#97c758");
        }
      }
      line(c, x + u, b - Math.floor(h / 2), x + u + w, b, p.pine[1], 2);
      if (christmas) {
        line(c, x + u - w + 1, b - 2, x + u, b, p.winter.snow[1], 2);
        line(c, x + u, b, x + u + w - 1, b - 2, p.winter.snow[3], 2);
      }
    }
  }
  tower();
  if (p.day) {
    for (let i = 0; i < 50; i++) {
      const a = r() * Math.PI,
        dx = Math.round(Math.cos(a) * 49),
        dy = Math.round(Math.sin(a) * 14);
      R(c, x + dx, y + dy + ((r() * 5) | 0), 2 + ((r() * 5) | 0), 1, "#e5ffefbc");
    }
    return;
  }
  const beam = c.createLinearGradient(x, y - 70, x + 144, y - 70);
  beam.addColorStop(0, "#ffcb8055");
  beam.addColorStop(1, "#ffe3b100");
  poly(
    c,
    [
      [x + 5, y - 73],
      [x + 144, y - 63],
      [x + 144, y - 23],
      [x + 5, y - 67],
    ],
    beam,
  );
  light(c, x, y - 69, 53, 51, "#ff8954", 0.24);
  light(c, x, y - 69, 31, 12, "#ffc16d", 0.4);
  light(c, x, y - 11, 22, 17, "#ffa054", 0.12);
}

// The beacon is a sprite of its own, so it can carry a label and take a PNG.
export const beaconBase = { x: 462, y: 111 };
const doorWreath = [
  "..gglgg..", ".glgggrg.", "glg...glg", "gg.....gg", "gr.....lg",
  "glg...grg", ".ggrgrgg.", "..rRhRr..", "..rr.rr..",
];

export function lighthouse(c, p) {
  const { x, y } = beaconBase;
  const [stripeShadow, stripe, stripeSun, wallShadow, wall, sun] = p.tower;
  // Tapered masonry, red banding and a glazed lantern room.
  for (let i = 0; i < 49; i++) {
    const w = 10 - Math.floor(i / 12),
      red = i > 15 && i < 28;
    R(c, x - w, y - 10 - i, w * 2 + 1, 1, red ? stripeShadow : wallShadow);
    R(c, x - w + 3, y - 10 - i, w, 1, red ? stripe : wall);
    R(c, x, y - 10 - i, w, 1, red ? stripeSun : sun);
  }
  if (p.day) {
    R(c, x - 6, y - 58, 13, 4, "#66467066");
    R(c, x + 6, y - 37, 1, 10, "#ffbf70");
    line(c, x, y - 84, x, y - 78, "#e35e47", 3);
  }
  R(c, x - 6, y - 20, 5, 11, ink);
  R(c, x - 5, y - 18, 3, 6, p.day ? p.dimGlass[1] : honey);
  if (christmas) {
    const { fir, red } = p.winter;
    spriteGrid(c, x - 8, y - 20, doorWreath, { g: fir[1], l: fir[4], r: red[1], R: red[2], h: red[3] });
  }
  for (const b of [y - 48, y - 32]) {
    R(c, x + 2, b, 4, 6, ink);
    R(c, x + 3, b + 1, 2, 4, p.day ? p.brightGlass[1] : cream);
  }
  for (let j = 11; j < 58; j += 4) {
    R(c, x - 5 + (j % 8), y - j, 3, 1, "#25244032");
    R(c, x - 7, y - j - 1, 2, 1, "#21193848");
  }
  oval(c, x, y - 59, 12, 2, ink);
  R(c, x - 11, y - 61, 23, 4, ink);
  R(c, x - 10, y - 60, 21, 1, "#c0786a");
  R(c, x - 8, y - 76, 17, 15, "#572e50");
  R(c, x - 6, y - 75, 13, 13, p.day ? p.brightGlass[0] : honey);
  R(c, x - 3, y - 74, 7, 11, p.day ? p.brightGlass[1] : cream);
  if (p.day) {
    line(c, x - 3, y - 67, x + 3, y - 73, cream);
    line(c, x, y - 66, x + 3, y - 69, cream);
    for (const i of [-4, 4]) R(c, x + i, y - 75, 1, 13, ink);
  }
  for (let i = -10; i <= 10; i += 4) R(c, x + i, y - 65, 1, 6, "#4c3553");
  R(c, x - 11, y - 65, 23, 1, ink);
  poly(
    c,
    [
      [x - 10, y - 76],
      [x, y - 85],
      [x + 11, y - 76],
    ],
    "#b94451",
  );
  line(c, x, y - 85, x + 10, y - 76, "#ff9971", 2);
  R(c, x - 11, y - 77, 23, 2, "#602b47");
  if (christmas) {
    line(c, x - 10, y - 79, x + 10, y - 79, p.winter.snow[3], 2);
    R(c, x - 11, y - 66, 23, 2, p.winter.snow[2]);
  }
  R(c, x, y - 91, 1, 8, "#513454");
  R(c, x - 1, y - 91, 3, 2, honey);
}

function ship(c, p, x, y) {
  const [shadow, keel, hull, deck, inside, stripe, cabin, front, glass, mullion, pane, fascia, eave, roof] = p.cruiser;
  c.save();
  c.translate(x, y);
  // A small cabin launch, with a cream gunwale and a dark waterline.
  oval(c, 0, 0, 39, 14, shadow);
  poly(
    c,
    [
      [-38, -22],
      [-14, -31],
      [30, -9],
      [40, 3],
      [38, 15],
      [24, 16],
      [10, 14],
      [-35, -7],
    ],
    keel,
  );
  poly(
    c,
    [
      [-38, -22],
      [36, 7],
      [40, 3],
      [38, 11],
      [23, 13],
      [10, 10],
      [-36, -11],
    ],
    hull,
  );
  poly(
    c,
    [
      [-38, -22],
      [-14, -33],
      [30, -11],
      [40, 3],
      [24, 5],
      [10, 2],
    ],
    deck,
  );
  poly(
    c,
    [
      [-34, -22],
      [-14, -31],
      [29, -10],
      [37, 2],
      [24, 3],
      [10, 0],
    ],
    inside,
  );
  line(c, -37, -20, 10, 4, stripe, 4);
  line(c, 10, 4, 24, 7, stripe, 4);
  line(c, 24, 7, 39, 5, stripe, 4);
  if (christmas) {
    const s = p.winter.snow;
    poly(c, [[-36,-22], [-14,-32], [27,-11], [38,2], [22,4], [10,1]], s[2]);
    line(c, -37, -22, 10, 2, s[3], 2);
    line(c, 10, 2, 24, 5, s[3], 2);
    line(c, 24, 5, 39, 3, s[3], 2);
  }
  block(c, -20, -17, 18, 10, 6, "#615675", "#52445e", "#908194");
  // Wheelhouse, windshield, hatch and navigation light.
  poly(
    c,
    [
      [-21, -17],
      [-17, -36],
      [9, -23],
      [14, -1],
    ],
    cabin,
  );
  poly(
    c,
    [
      [14, -1],
      [9, -23],
      [26, -31],
      [32, -10],
    ],
    front,
  );
  poly(
    c,
    [
      [14, -6],
      [11, -21],
      [24, -27],
      [29, -13],
    ],
    glass,
  );
  line(c, 18, -23, 22, -10, mullion, 2);
  for (let i = 0; i < 3; i++) {
    const a = -15 + 8 * i,
      b = -32 + i * 4;
    poly(
      c,
      [
        [a, b],
        [a + 6, b + 3],
        [a + 6, b + 13],
        [a, b + 10],
      ],
      i === 0 && !p.day ? "#ffbb7f" : pane,
    );
    line(c, a, b, a + 5, b + 2, "#4b364f");
  }
  block(c, 9, -21, 20, 28, 3, fascia, eave, roof);
  if (christmas) block(c, 9, -24, 20, 28, 2, ...p.winter.snow.slice(1, 4));
  block(c, 3, -35, 10, 10, 2, "#9996ab", "#686581", "#a69db6");
  if (christmas) block(c, 3, -37, 10, 10, 1, ...p.winter.snow.slice(2));
  line(c, -24, -15, 9, 1, "#bfb4c1");
  R(c, -3, -49, 1, 15, "#655776");
  R(c, -4, -50, 3, 2, cream);
  for (const a of [-22, -7, 6]) {
    const b = -10 + Math.floor(a / 2);
    R(c, a, b, 2, 9, ink);
    R(c, a - 1, b + 2, 3, 6, "#b9a7bd");
  }
  if (p.day) {
    line(c, 14, -10, 21, -22, "#b9eaea", 2);
    line(c, 24, -15, 27, -21, "#a1dbe8");
    for (let i = 0; i < 3; i++) line(c, -14 + 8 * i, -24 + 4 * i, -11 + 8 * i, -27 + 4 * i, "#acd6ed");
    R(c, -4, -50, 3, 2, "#df4741");
    line(c, -34, -12, 11, 9, "#fff1cd");
    line(c, 11, 9, 25, 12, "#fff1cd");
    line(c, 25, 12, 38, 10, "#fff1cd");
  } else light(c, -12, -26, 23, 20, "#ff9253", 0.32);
  c.restore();
}

function dinghy(c, p, x, y) {
  const [shadow, hull, rim, well, seat, edge] = p.dinghy;
  c.save();
  c.translate(x, y);
  oval(c, 1, 2, 22, 8, shadow);
  poly(
    c,
    [
      [-23, -8],
      [-11, -15],
      [14, -4],
      [24, 5],
      [23, 11],
      [9, 12],
      [-22, -2],
    ],
    hull,
  );
  poly(
    c,
    [
      [-24, -9],
      [-11, -16],
      [16, -4],
      [24, 5],
      [9, 6],
    ],
    rim,
  );
  poly(
    c,
    [
      [-20, -9],
      [-11, -14],
      [15, -3],
      [20, 4],
      [9, 4],
    ],
    well,
  );
  for (const a of [-12, 0]) line(c, a, -3 + (a >> 1), a + 10, -8 + (a >> 1), seat, 3);
  line(c, -23, -8, 9, 7, edge, 2);
  if (christmas) {
    const s = p.winter.snow;
    for (const a of [-12, 0]) line(c, a, -4 + (a >> 1), a + 10, -9 + (a >> 1), s[3], 2);
    line(c, -23, -10, 9, 5, s[2], 2);
    line(c, -11, -17, 15, -5, s[3], 2);
    line(c, 10, 5, 22, 4, s[3], 2);
  }
  c.restore();
}

// Layer several wavelengths of low-contrast noise beneath the sharp white wavelets.
function water(c, p, x0, y0, w, h) {
  const r = rng(417);
  const noise = Float32Array.from({ length: 65536 }, r);
  const sample = (x, y) => noise[(x & 255) + ((y & 255) << 8)];
  function swell(x, y) {
    const a = Math.floor(x),
      b = Math.floor(y),
      u = x - a,
      v = y - b;
    return (1 - v) * ((1 - u) * sample(a, b) + u * sample(a + 1, b)) + v * ((1 - u) * sample(a, b + 1) + u * sample(a + 1, b + 1));
  }
  const pixels = c.createImageData(w, h);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const x = x0 + i,
        y = y0 + j,
        k = (i + j * w) * 4;
      const f =
        swell(x / 50, y / 36) * 0.42 +
        swell(x / 20, y / 10) * 0.25 +
        swell(x / 7, y / 4) * 0.16 +
        swell(x / 3, y / 2) * 0.12 +
        r() * 0.05;
      if (p.day) {
        // Broad turquoise shoals around the quay give way to blue water.
        // Shorter waves break up the edge of the reflected sunlight.
        const distance = Math.min(Math.abs(y + x / 2 - 316), Math.hypot(x - 462, (y - 111) * 2));
        const shallows = Math.max(0, 1 - distance / 119);
        const gleam = Math.max(0, 1 - Math.abs(x - 506 + y * 0.19) / 83);
        const depth = Math.min(1, Math.max(0, 0.11 + f * 0.54 + shallows * 0.65 + y * 0.0009 - (x - 395) * 0.0016));
        const ripple = swell(x / 10 + y * 0.25, y / 2);
        const crest = Math.floor((f * 0.48 + ripple * 0.52) * 8) / 8;
        const shine = (crest - 0.42) * 54 + gleam ** 2 * 23;
        if (christmas) {
          const [deep, shoal] = p.winter.sea;
          for (let ch = 0; ch < 3; ch++) pixels.data[k + ch] = deep[ch] + depth * (shoal[ch] - deep[ch]) + shine;
        } else {
          pixels.data[k] = 24 + 56 * depth + 1.45 * shine;
          pixels.data[k + 1] = 127 + 92 * depth + shine;
          pixels.data[k + 2] = 181 + 20 * depth + shine * 0.68;
        }
        pixels.data[k + 3] = 255;
        continue;
      }
      const a = Math.max(0, f - 0.28);
      pixels.data[k] = 8 + 27 * a;
      pixels.data[k + 1] = 18 + 52 * a;
      pixels.data[k + 2] = 44 + 85 * a;
      pixels.data[k + 3] = 255;
    }
  c.putImageData(pixels, 0, 0);
}

// Oars shipped across the thwarts, in daylight only.
function oar(c) {
  line(c, 411, 168, 426, 196, "#764449", 2);
  line(c, 412, 168, 427, 196, "#ffda88");
}

// Where the rowboat is tied up, and where the lighthouse scene lands it under
// the rocks. Its reflection falls six rows below either spot.
export const mooring = { x: 420, y: 184 };
export const berth = { x: 437, y: 142 };
export function rowboat(c, p) {
  dinghy(c, p, mooring.x, mooring.y);
  if (p.day) oar(c);
}

// `parts` draws the two sprites in their place in the paint order. The lighthouse
// scene takes the boat out and moves its reflection. Its view back from the lamp
// leaves out the boat and the whole breakwater.
export function bay(c, p, x0, y0, w, h, parts) {
  const winterDay = christmas && p.day;
  const [quayShadow, pierShadow, mirror, wave] = winterDay ? p.winter.shadows : p.waterShadow;
  water(c, p, x0, y0, w, h);
  const r = rng(37);
  if (p.day) {
    // Narrow flecks of sea foam. Longer crests occur in pairs.
    for (let j = 0; j < (w * h) / 92; j++) {
      const x = x0 + ((r() * w) | 0),
        y = y0 + ((r() * h) | 0);
      const len = 2 + Math.floor(9 * r() ** 3);
      const color = pick(r, winterDay ? p.winter.foam : ["#9ff6ea6a", "#ddffef66", "#13779928"]);
      R(c, x, y, len, 1, color);
      if (len > 5) R(c, x + len - 1, y - 1, 2 + ((r() * 6) | 0), 1, color);
    }
    // Mirror the tapered tower vertically, breaking up the stripes with wavelets.
    for (let j = 0; j < 68; j++) {
      const x = 462 + Math.round(Math.sin(j * 0.53) * 4 + (r() - 0.5) * (j * 0.5 + 7));
      const length = 15 + Math.round(10 * r());
      c.globalAlpha = (1 - j / 72) * 0.52;
      R(c, x - (length >> 1), 124 + j, length, 1, j > 21 && j < 33 ? "#ec6955" : "#fff7d2");
      R(c, x + (length >> 1) + 3, 124 + j, 4, 1, "#cdeeed");
    }
    c.globalAlpha = 1;
  } else {
    // Draw rippled pools of reflected light below the lanterns.
    for (const [x, y, s, color] of [
      parts.tower && [462, 119, 70, "#ffa770"],
      [391, 140, 37, "#fa8755"],
      [304, 196, 26, "#ffaf6f"],
      [244, 250, 57, "#f69a55"],
      [320, 288, 40, "#ff9f60"],
      [388, 260, 46, "#ffb678"],
      [179, 250, 39, "#ff985f"],
      [96, 294, 43, "#f48177"],
    ].filter(Boolean)) {
      light(c, x, y, 34, s, color, 0.18);
      for (let i = 0; i < s * 2; i++) {
        const a = r(),
          dx = (r() + r() - 1) * (9 + a * 16);
        c.globalAlpha = (1 - a) * (0.2 + r() * 0.55) * (1 - Math.abs(dx) / 24);
        R(c, Math.floor(x + dx - 2), Math.floor(y + s * a), 1 + ((r() * 7) | 0), 1, r() < 0.4 ? cream : color);
      }
      c.globalAlpha = 1;
    }
  }
  // Deep reflected silhouettes below the quay and under the jetty.
  poly(
    c,
    [
      [x0, 326 - x0 / 2],
      [410, 121],
      [410, 153],
      [x0, 369 - x0 / 2],
    ],
    quayShadow,
  );
  poly(
    c,
    [
      [208, 221],
      [328, 281],
      [396, 247],
      [396, 274],
      [328, 309],
      [208, 249],
    ],
    pierShadow,
  );
  for (let j = 0; j < 700; j++) {
    const x = Math.floor(r() * 410),
      y = 344 - (x >> 1) + ((r() * 22) | 0);
    R(
      c,
      x,
      y,
      2 + ((r() * 8) | 0),
      1,
      pick(r, winterDay ? p.winter.wakes : p.day ? ["#38a7b980", "#a3e9d355", "#91e7eb66"] : ["#06082255", "#ac6c8822", "#57579744"]),
    );
  }
  if (p.day) {
    // Break the edges of the reflected wood and stone into short wavelets.
    for (let i = 0; i < 900; i++) {
      const x = 195 + ((r() * 205) | 0);
      const y = Math.min((x >> 1) + 145, 473 - (x >> 1)) + ((r() * 26) | 0) - 8;
      R(c, x, y, 1 + ((r() * 8) | 0), 1, pick(r, winterDay ? p.winter.wakes : ["#3797a26b", "#13567c50", "#8ce3ca69", "#adf0d929"]));
    }
    for (let i = 0; i < 94; i++) {
      const x = 213 + ((r() * 167) | 0);
      const y = Math.min((x >> 1) + 128, 456 - (x >> 1)) + ((r() * 14) | 0);
      R(c, x, y, 3 + ((r() * 7) | 0), 1, "#ffe6af34");
    }
  }
  // The reflections under the boats share their slant and taper at the far end.
  for (const [x, y, w, s] of [
    [366, 212, 35, 25],
    parts.afloat && [parts.afloat.x, parts.afloat.y + 6, 19, 13],
    parts.tower && [462, 117, 31, 15],
  ].filter(Boolean)) {
    for (let j = 0; j < s; j++) {
      const dx = Math.round(4 * r() - 2),
        span = Math.round(w * (1 - j / (2 * s)));
      const slope = w === 31 ? 0 : Math.round(span * 0.4);
      c.globalAlpha = 0.86 - (j * 0.56) / s;
      line(c, x + dx - span, y + j - slope, x + dx + span, y + j + slope, mirror, 2);
      c.globalAlpha = 1;
      R(c, x + Math.floor((r() - 0.5) * span), y + j, 2 + ((r() * 7) | 0), 1, wave);
    }
  }
  if (parts.tower) island(c, p, beaconBase.x, beaconBase.y, parts.tower);
  line(c, 353, 207, 366, 218, "#2c1f37", 2);
  line(c, 366, 218, 380, 225, "#36253b", 2);
  line(c, 380, 225, 407, 186, "#382743");
  ship(c, p, 366, 206);
  parts.boat?.();
  if (p.day) {
    for (const [x, y] of [
      [341, 202],
      [388, 222],
      [417, 192],
      [440, 198],
      [371, 220],
      [428, 197],
    ]) {
      R(c, x - 3, y, 6, 1, "#ddfff1");
      R(c, x + 3, y + 2, 4, 1, "#bbf7e9");
    }
    // Foam laps over the blade, so restate the oar above it.
    if (parts.boat) oar(c);
  }
}
