// The waterfront buildings. Draw timber frames and window interiors flat, then
// project them onto each wall. Roof shingles, chimneys and awnings sit in world space.
import { logos } from "../../content/logos.js";
import { R, rng, txt } from "../pixel.js";
import { christmas } from "../season.js";
import { snowRoof, dormerSnow } from "../christmas/snow.js";
import { wreath } from "../christmas/finery.js";
import { block, cream, honey, ink, light, line, oval, pick, poly, spriteGrid, wall } from "./pixels.js";

const timber = "#482b42";

function roof(c, x, y, w, d, rise, colors) {
  const r = rng(x + 456),
    half = d / 2,
    high = half / 2 + rise;
  const ridge = x - half,
    top = y - high;
  const [dark, shade, mid, tile, bright, rim] = colors;
  // Verge, slates and the overlaps on each course.
  line(c, x - d, y - half, ridge, top, ink, 5);
  line(c, x - d, y - half, ridge, top, shade, 3);
  line(c, x - d, y - half, ridge, top, rim);
  line(c, x, y, x + w, y - w / 2, ink, 5);
  line(c, x, y, x + w, y - w / 2, shade, 3);
  for (let j = 0; j < high; j++) {
    const a = ridge + Math.round((j * half) / high);
    const row = Math.floor(j / 6);
    let col;
    for (let k = 0; k < w; k++) {
      const seam = (k + row * 4) % 9;
      if (!seam || !k) col = pick(r, [mid, mid, tile, tile, tile, bright]);
      const paint = j < 2 ? dark : j % 6 === 5 || !seam ? shade : col;
      R(c, a + k, top + j - (k >> 1), 1, 2, paint);
    }
  }
  line(c, x, y, x + w, y - w / 2, dark, 2);
  line(c, x, y, x + w, y - w / 2, bright);
  line(c, ridge, top, x, y, ink, 5);
  line(c, ridge, top, x, y, bright, 3);
  line(c, ridge, top, x, y, rim);
  line(c, ridge, top - 2, ridge + w, top - 2 - w / 2, dark, 3);
  line(c, ridge, top - 3, ridge + w, top - 3 - w / 2, rim, 2);
  for (let i = 2; i < w; i += 6) R(c, ridge + i, top - 3 - i / 2, 1, 2, bright);
}

function chimney(c, p, x, y, h) {
  const [brick, side, top, joint, darkJoint, cap, capSide, capTop] = p.brick;
  if (p.day)
    poly(
      c,
      [
        [x - 8, y - 4],
        [x + 8, y - 4],
        [x - 8, y + 6],
        [x - 20, y],
      ],
      "#66405d5c",
    );
  block(c, x, y, 8, 8, h, brick, side, top);
  for (let j = 3; j < h; j += 4) {
    line(c, x, y - j, x + 7, y - j - 3, joint);
    line(c, x - 7, y - j - 3, x, y - j, darkJoint);
  }
  block(c, x, y - h + 1, 10, 10, 4, cap, capSide, capTop);
  if (christmas) block(c, x, y - h - 3, 10, 10, 2, ...p.winter.snow.slice(1, 4));
  block(c, x, y - h - 5, 6, 6, 1, ink, ink, ink);
}

function dormer(c, p, x, y, color, lit) {
  if (p.day)
    poly(
      c,
      [
        [x - 16, y - 8],
        [x, y],
        [x + 12, y - 6],
        [x - 1, y + 5],
        [x - 25, y - 1],
      ],
      "#62335253",
    );
  poly(
    c,
    [
      [x - 16, y - 8],
      [x, y],
      [x, y - 13],
      [x - 16, y - 21],
    ],
    color[0],
  );
  wall(c, x, y, 13, 13, -1, (f) => {
    R(f, 0, 0, 13, 13, p.day ? "#fff0c1" : "#d2a093");
    pane(f, p, 2, 2, 9, 10, lit);
  });
  poly(
    c,
    [
      [x, y - 13],
      [x + 6, y - 22],
      [x + 13, y - 20],
    ],
    p.day ? "#fff0c1" : "#d2a093",
  );
  poly(
    c,
    [
      [x - 13, y - 20],
      [x - 6, y - 29],
      [x + 6, y - 22],
      [x - 1, y - 13],
    ],
    color[1],
  );
  line(c, x - 14, y - 20, x - 1, y - 13, color[0], 3);
  line(c, x - 1, y - 13, x + 6, y - 23, ink, 3);
  line(c, x + 6, y - 23, x + 14, y - 20, ink, 3);
  line(c, x - 1, y - 14, x + 6, y - 24, color[5], 2);
  line(c, x + 6, y - 24, x + 14, y - 21, color[5], 2);
  line(c, x, y, x + 13, y - 6, color[4], 2);
  if (christmas) dormerSnow(c, p, x, y);
}

function pane(f, p, x, y, w, h, lit, books = false) {
  const [edge, glass, reflection, streak, frame, sill] = lit ? p.brightGlass : p.dimGlass;
  R(f, x - 1, y - 1, w + 2, h + 3, ink);
  R(f, x, y, w, h, edge);
  R(f, x + 1, y + 1, w - 2, h - 2, glass);
  R(f, x + 2, y + 3, w - 4, h - 4, reflection);
  R(f, x + 1, y + 2, 1, h - 3, streak);
  if (p.day) {
    // The top of the glass reflects the eaves. Two thin diagonals catch the sky.
    R(f, x + 1, y + 1, w - 2, 2, edge);
    line(f, x + 2, y + h - 3, x + w - 3, y + 3, streak);
    if (w > 10) line(f, x + 6, y + h - 2, x + w - 2, y + 5, streak);
  }
  R(f, x, y + Math.floor(h * 0.3), w, 1, frame);
  if (w > 7) R(f, x + (w >> 1), y, 1, h, frame);
  if (books) {
    const r = rng(69 + x);
    for (const j of [h - 1, h - 7]) {
      R(f, x, y + j, w, 1, timber);
      for (let i = 0; i < w - 1; i += 2) {
        const size = 2 + Math.floor(r() * 3);
        if (r() < 0.18) continue;
        R(f, x + i, y + j - size, 2, size, pick(r, ["#97404b", "#a76c54", "#525170", "#695368", "#db7350"]));
        R(f, x + i, y + j - size + 1, 1, 1, honey);
      }
    }
  }
  R(f, x - 2, y + h, w + 4, 1, sill);
  R(f, x - 2, y + h + 1, w + 4, 1, "#492a41");
}

function door(f, p, x, y, w, h) {
  R(f, x - 2, y - 2, w + 4, h + 2, ink);
  R(f, x, y, w, h, "#874456");
  R(f, x + 1, y + 1, w - 2, h - 2, timber);
  pane(f, p, x + 2, y + 2, w - 4, h - 9, true);
  R(f, x + 2, y + h - 5, w - 4, 3, "#9c5354");
  R(f, x + w - 3, y + h - 9, 2, 2, cream);
}

function awning(c, x, y, w, fabric) {
  for (let i = 0; i < w; i++) {
    const b = y - (i >> 1);
    const k = Math.floor(i / 4) % 2;
    line(c, x + i, b, x + i + 6, b + 7, fabric[k], 3);
    R(c, x + i + 6, b + 8, 1, i % 4 === 3 ? 2 : 4, fabric[2 + k]);
    R(c, x + i + 6, b + 8, 1, 1, fabric[k]);
  }
  line(c, x, y, x + w - 1, y - w / 2, ink, 2);
  line(c, x, y + 1, x + w - 1, y + 1 - w / 2, "#ffc68d");
}

function clock(c, x, y) {
  oval(c, x, y, 10, 11, ink);
  oval(c, x, y, 9, 10, "#b67561");
  oval(c, x, y, 8, 9, "#633651");
  oval(c, x, y, 7, 8, "#ffdfa0");
  for (let i = 0; i < 12; i++)
    R(c, x + Math.round(6 * Math.cos((i * Math.PI) / 6)), y + Math.round(7 * Math.sin((i * Math.PI) / 6)), 1, 1, timber);
  line(c, x, y, x + 3, y - 3, timber);
  line(c, x, y, x - 3, y - 1, timber);
  R(c, x, y, 1, 2, timber);
}

const icons = {
  book: [
    "..ooo.....ooo..",
    "..oooo...oooo..",
    "o.ooooo.ooooo.o",
    "o.ooooo.ooooo.o",
    "o.ooooo.ooooo.o",
    "o.ooooo.ooooo.o",
    "o.ooooo.ooooo.o",
    "o....oo.oo....o",
    "oooo...o...oooo",
    "....oo...oo....",
    "......ooo......",
  ],
  kernel: logos.kernel.rows,
  gh: [
    "..o.......o..",
    "..ooo...ooo..",
    "..ooooooooo..",
    ".ooooooooooo.",
    ".ooooooooooo.",
    ".ooooooooooo.",
    "..ooooooooo..",
    "....ooooo....",
    "o...ooooo....",
    ".oooooooo....",
    "....ooooo....",
    "....ooooo....",
  ],
  x: [
    "oo......oo",
    ".oo....oo.",
    ".ooo..oo..",
    "..oo.oo...",
    "...ooo....",
    "...ooo....",
    "..oo.oo...",
    ".oo..ooo..",
    "oo....ooo.",
    "oo......oo",
  ],
  in: [
    "oo.........",
    "oo.........",
    "...........",
    "oo.oo.oooo.",
    "oo.oooooooo",
    "oo.ooo...oo",
    "oo.oo....oo",
    "oo.oo....oo",
    "oo.oo....oo",
    "oo.oo....oo",
  ],
};

// The shop signs hang square to the camera, clear of the slant of the buildings.
export function shingle(c, x, y, icon, color) {
  const rows = icons[icon],
    w = rows[0].length + 6,
    h = rows.length + 6;
  const left = x - (w >> 1);
  R(c, left - 1, y + 1, w + 2, h, ink);
  R(c, left, y, w, h + 2, ink);
  R(c, left, y + 1, w, h - 1, "#bb7d68");
  R(c, left + 1, y + 2, w - 2, h - 3, "#392841");
  R(c, left + 2, y + 3, w - 4, 1, "#5b3b50");
  spriteGrid(c, left + 3, y + 3, rows, icon === "kernel" ? logos.kernel.colors : { o: color });
}

// Two-storey shell. The west gable is cooler, in shadow, with a lit attic.
function house(c, p, x, y, w, d, h, rise, tone, colors, facade, gable) {
  const r = rng(x);
  const [lit, shadow, deep, post] = tone;
  wall(c, x - d, y - d / 2, d, h, 1, (f) => {
    R(f, 0, 0, d, h, shadow);
    R(f, 0, 0, d, 6, deep);
    R(f, 0, h - 6, d, 6, deep);
    for (let i = 0; i < d; i += 14) R(f, i, 3, 2, h - 3, deep);
    R(f, 0, h - 32, d, 2, deep);
    for (let j = 0; j < d; j++) R(f, (r() * d) | 0, (r() * h) | 0, 3, 1, "#191b371e");
    gable(f);
    if (p.day) {
      // A low bounce of warm light beneath the cool shadow of the eaves.
      const shadow = f.createLinearGradient(0, 0, 0, h);
      shadow.addColorStop(0, "#37255269");
      shadow.addColorStop(0.68, "#614c840b");
      shadow.addColorStop(1, "#ffbf6e35");
      R(f, 0, 0, d, h, shadow);
    }
    R(f, 0, 0, 2, h, ink);
    R(f, d - 3, 0, 3, h, deep);
  });
  wall(c, x, y, w, h, -1, (f) => {
    R(f, 0, 0, w, h, lit);
    for (let i = 0; i < w * 2; i++) R(f, (r() * w) | 0, (r() * h) | 0, 3 + ((r() * 3) | 0), 1, r() < 0.5 ? "#36152f18" : "#ffc58e14");
    R(f, 0, 0, w, 5, deep);
    R(f, 0, 5, w, 2, shadow);
    R(f, 0, h - 6, w, 6, shadow);
    R(f, 0, h - 32, w, 3, post);
    R(f, 0, h - 32, w, 1, "#e49778");
    for (const i of [0, w - 3]) {
      R(f, i, 0, 3, h, post);
      R(f, i, 3, 1, h - 6, "#ce8172");
    }
    facade(f);
    if (p.day) {
      poly(
        f,
        [
          [0, 0],
          [w, 0],
          [w - 9, 10],
          [0, 10],
        ],
        "#552d4f38",
      );
      // Awnings shade the bottom row of glass.
      R(f, 1, h - 23, w - 2, 10, "#4a3a632c");
    }
    R(f, 0, h - 2, w, 2, deep);
  });
  poly(
    c,
    [
      [x - d, y - h - d / 2 + 1],
      [x - d / 2, y - h - rise - d / 4],
      [x, y - h + 1],
    ],
    shadow,
  );
  line(c, x - d, y - h - d / 2, x, y - h, deep, 3);
  R(c, x - d / 2 - 1, y - h - rise - d / 4, 3, rise, deep);
  roof(c, x, y - h - 1, w + 8, d + 8, rise, colors);
  if (christmas) snowRoof(c, p, x, y - h - 1, w + 8, d + 8, rise);
}

function flowerBox(c, x, y) {
  block(c, x, y + 4, 12, 2, 3, "#a04e42", "#703c46", "#ed9161");
  const r = rng(x);
  for (let i = 0; i < 13; i++) {
    const b = y - (i >> 1) - ((r() * 3) | 0);
    R(c, x + i, b, 2, 3, i % 2 ? "#487f54" : "#80ad44");
    if (r() < 0.65) R(c, x + i, b, 2, 2, pick(r, ["#ff5361", "#ff9692", "#fff5c9"]));
  }
}

export function library(c, p) {
  house(
    c,
    p,
    174,
    176,
    82,
    56,
    62,
    26,
    p.library,
    p.clay,
    (f) => {
      for (const i of [8, 25, 49, 66]) pane(f, p, i, 10, 9, 15, i !== 49);
      for (const i of [20, 40, 61]) R(f, i, 5, 2, 25, "#71374d");
      door(f, p, 34, 39, 14, 21);
      for (const i of [6, 55]) pane(f, p, i, 40, 21, 16, true, true);
      R(f, 25, 28, 32, 10, ink);
      R(f, 26, 29, 30, 8, timber);
      txt(f, "LIBRARY", 28, 30, cream);
    },
    (f) => {
      for (const i of [6, 20, 35]) pane(f, p, i, 10, 8, 14, i === 20);
      pane(f, p, 7, 37, 13, 16, false);
      pane(f, p, 33, 37, 14, 16, true, true);
    },
  );
  chimney(c, p, 181, 64, 26);
  dormer(c, p, 211, 85, p.clay, true);
  dormer(c, p, 237, 72, p.clay, false);
  clock(c, 146, 91);
  if (p.day && !christmas) {
    for (const a of [7, 24, 48, 65]) flowerBox(c, 174 + a, 139 - Math.floor(a / 2));
  }
  for (const i of [3, 52]) awning(c, 174 + i, 148 - (i >> 1), 26, p.canvas);
  block(c, 208, 161, 18, 6, 3, "#604253", "#54374e", "#cc8974");
  block(c, 212, 163, 18, 4, 2, "#755067", "#57354a", "#eaad84");
  shingle(c, 173, 117, "book", "#ffe4a0");
  if (christmas) wreath(c, p, 215, 142);
}

export function shop(c, p) {
  house(
    c,
    p,
    302,
    131,
    60,
    52,
    49,
    19,
    p.works,
    p.jade,
    (f) => {
      for (const i of [6, 20, 36, 48]) pane(f, p, i, 7, 7, 8, i < 35);
      door(f, p, 40, 23, 13, 24);
      pane(f, p, 6, 23, 28, 19, true);
      R(f, 9, 31, 19, 12, ink);
      R(f, 10, 32, 17, 9, "#194053");
      for (let i = 0; i < 4; i++) R(f, 12, 33 + i * 2, 3 + ((i * 5) % 10), 1, "#9ffff1");
      R(f, 30, 36, 2, 7, timber);
      R(f, 30, 37, 2, 1, honey);
    },
    (f) => {
      for (const i of [6, 18, 30]) pane(f, p, i, 7, 7, 9, i > 20);
      for (const i of [10, 24]) pane(f, p, i, 25, 9, 15, false);
    },
  );
  chimney(c, p, 309, 42, 24);
  chimney(c, p, 322, 36, 16);
  // Copper ventilation pipe and its collars on the end wall.
  R(c, 291, 79, 5, 45, "#322941");
  R(c, 292, 80, 3, 43, "#966074");
  R(c, 293, 81, 1, 42, "#e79a75");
  for (const y of [83, 103, 119]) R(c, 290, y, 7, 2, timber);
  awning(c, 305, 99, 34, p.glasshouse);
  block(c, 344, 113, 16, 6, 3, "#50445f", "#42344e", "#b38480");
  shingle(c, 302, 84, "kernel");
  oval(c, 276, 58, 6, 7, ink);
  oval(c, 276, 58, 5, 6, "#528698");
  for (let j = -3; j <= 3; j += 3) R(c, 272, 58 + j, 9, 1, "#28334c");
  if (christmas) wreath(c, p, 349, 93);
}

export function mall(c, p) {
  house(
    c,
    p,
    46,
    238,
    90,
    48,
    52,
    22,
    p.mall,
    p.slate,
    (f) => {
      for (let i = 0; i < 3; i++) {
        const a = 30 * i;
        R(f, a, 4, 2, 46, "#523b53");
        for (const j of [5, 17]) pane(f, p, a + j, 6, 8, 11, i !== 1 || j === 5);
        pane(f, p, a + 4, 27, 21, 19, true);
        door(f, p, a + 11, 29, 9, 21);
      }
    },
    (f) => {
      for (const x of [5, 19, 33]) {
        pane(f, p, x, 6, 8, 11, x === 19);
        pane(f, p, x, 26, 9, 18, x === 33);
      }
    },
  );
  dormer(c, p, 57, 168, p.slate, true);
  dormer(c, p, 89, 152, p.slate, false);
  dormer(c, p, 121, 136, p.slate, true);
  const fabrics = p.day
    ? [
        ["#ee765d", "#fff5cf", "#b94442", "#e8b591"],
        ["#f5b342", "#fff3bf", "#d97a3a", "#e9b67c"],
        ["#4aa7af", "#fff8ce", "#407895", "#d8ba9d"],
      ]
    : [
        ["#a8545d", "#ffd6a0", "#783c56", "#c88971"],
        ["#86517c", "#f9bb95", "#69385b", "#cd7c73"],
        ["#4c788d", "#f3dbac", "#39557a", "#ad9ba0"],
      ];
  for (let i = 0; i < 3; i++) {
    const x = 46 + 30 * i,
      y = 238 - 15 * i;
    awning(c, x + 2, y - 31, 26, fabrics[i]);
    shingle(c, x + 21, y - 34, ["gh", "x", "in"][i], ["#ffdb9d", "#ffd8c7", "#b4efff"][i]);
  }
  wall(c, 1, 190, 37, 13, 1, (f) => {
    R(f, 0, 0, 37, 13, ink);
    R(f, 1, 1, 35, 11, "#805069");
    txt(f, "MALL", 11, 4, cream);
  });
}

// Muted row houses behind the promenade.
export function backgroundHouse(c, p, x, y, w, colors) {
  const r = rng(x + 573);
  house(
    c,
    p,
    x,
    y,
    w,
    52,
    54,
    20,
    p.back,
    colors === 0 ? p.slate : p.clay,
    (f) => {
      for (let i = 6; i < w - 9; i += 16) for (const j of [8, 28]) pane(f, p, i, j, 8, 12, r() < 0.45);
      door(f, p, w - 20, 31, 12, 22);
    },
    (f) => {
      for (let i = 6; i < 45; i += 15) pane(f, p, i, 29, 8, 13, r() < 0.4);
    },
  );
  if (r() < 0.7) chimney(c, p, x + 5, y - 76, 19);
  if (!p.day) light(c, x + 18, y - 20, 26, 28, "#f07852", 0.17);
}
