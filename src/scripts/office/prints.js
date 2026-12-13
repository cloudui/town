// Small travel prints. Each one has a 70 × 39 painted area inside a timber frame.
import { R, rng, txt } from "../pixel.js";
import { line, oval, poly, pick, spriteGrid, ink, cream } from "../harbor/pixels.js";
import { P } from "../palette.js";
import { logos } from "../../content/logos.js";

function sky(c, colors) {
  colors.forEach((color, i) => R(c, 0, 5 + i * 8, 80, 8, color));
}

function bridge(c, r) {
  sky(c, ["#769ed0", "#97cadf", "#ffd6ac", "#ffac85", "#ff9773"]);
  oval(c, 53, 21, 6, 6, "#fff4b8");
  for (let i = 0; i < 17; i++) R(c, ~~(r() * 73), 10 + ~~(r() * 15), 3 + ~~(r() * 14), 1, "#fff4d0b0");
  poly(
    c,
    [
      [0, 20],
      [12, 29],
      [21, 27],
      [34, 32],
      [51, 30],
      [59, 24],
      [65, 26],
      [80, 19],
      [80, 40],
      [0, 40],
    ],
    "#767c9f",
  );
  R(c, 0, 31, 80, 14, "#528da9");
  for (let i = 0; i < 80; i++) {
    const x = ~~(r() * 78);
    R(c, x, 31 + ~~(r() * 13), 1 + ~~(r() * 5), 1, Math.abs(x - 52) < 5 ? "#ffe2a4" : pick(r, ["#96cecc", "#74b2c0", "#457b9d"]));
  }
  for (const [x, y, h] of [
    [56, 21, 14],
    [17, 10, 31],
  ]) {
    for (const dx of [0, 5]) {
      R(c, x + dx, y, 2, h, "#9b4053");
      R(c, x + dx, y, 1, h, "#f46245");
      R(c, x + dx, y, 1, 1, cream);
    }
    for (let j = 2; j < h - 4; j += 5) R(c, x + 1, y + j, 5, 2, "#c14a3f");
    R(c, x - 1, y + h - 2, 9, 2, "#744053");
  }
  for (let x = 0; x < 80; x++) {
    const y = Math.round(x < 18 ? 11 + 0.94 * (18 - x) : x < 57 ? 27 - 0.02 * (x - 46) ** 2 : 23 + (x - 57) * 0.44);
    R(c, x, y, 1, 1, "#ba4844");
    if (!(x % 3)) R(c, x, y, 1, Math.max(1, Math.round(35 - 0.08 * x - y)), "#ac5349a6");
  }
  line(c, 0, 35, 80, 29, "#783446", 2);
  line(c, 0, 34, 80, 28, "#fb8651");
  for (const [x, y] of [
    [66, 37],
    [35, 39],
  ]) {
    R(c, x, y, 5, 1, cream);
    poly(
      c,
      [
        [x + 1, y - 1],
        [x + 3, y - 5],
        [x + 3, y - 1],
      ],
      cream,
    );
  }
  poly(
    c,
    [
      [0, 31],
      [11, 36],
      [25, 43],
      [54, 45],
      [80, 36],
      [80, 49],
      [0, 49],
    ],
    "#365671",
  );
  for (let i = 0; i < 18; i++) oval(c, ~~(r() * 16), 38 + ~~(r() * 6), 3, 2, pick(r, P.day.leaves[2].slice(0, 3)));
}

function menlo(c, r) {
  sky(c, ["#89c9e0", "#bdebeb", "#fcf2c4", "#97be83", "#71ad6b"]);
  for (let i = 0; i < 12; i++) oval(c, ~~(r() * 78), 13 + ~~(r() * 6), 7, 2, "#fffce2");
  // Oaks and low hedges surrounding the campus entrance.
  for (const [x, y] of [
    [8, 14],
    [24, 21],
    [59, 20],
    [74, 11],
  ]) {
    R(c, x - 1, y, 3, 23, "#644051");
    for (let i = 0; i < 24; i++) {
      const dx = ~~(r() * 23) - 11,
        dy = ~~(r() * 12) - 6;
      oval(c, x + dx, y + dy, 4, 3, P.day.leaves[1][Math.max(0, Math.floor((6 - dy) / 3))]);
    }
  }
  R(c, 0, 34, 80, 11, "#779c53");
  R(c, 13, 14, 54, 25, "#47535b");
  R(c, 14, 14, 52, 24, "#fcf7df");
  R(c, 14, 15, 1, 23, "#cfd7bf");
  R(c, 16, 38, 48, 2, "#576456");
  spriteGrid(c, 30, 16, logos.meta.rows, logos.meta.colors);
  // One narrow digit, followed by the harbor's 3 × 5 sign lettering.
  R(c, 17, 31, 1, 5, ink);
  R(c, 16, 32, 1, 1, ink);
  R(c, 16, 35, 3, 1, ink);
  txt(c, "HACKER WAY", 22, 31, ink);
  for (let i = 0; i < 60; i++) {
    const x = ~~(r() * 79),
      y = (x < 11 || x > 68 ? 33 : 42) + ~~(r() * 4);
    oval(c, x, y, 4, 2, pick(r, P.day.leaves[2].slice(0, 4)));
    R(c, x, y - 2, 2, 1, pick(r, ["#ff9790", cream, "#faac52"]));
  }
}

function circle(c, r) {
  sky(c, ["#787ab4", "#cd89ac", "#ffa28c", "#ffd89e", "#f5ac91"]);
  for (let i = 0; i < 16; i++) R(c, ~~(r() * 70), 7 + ~~(r() * 16), ~~(r() * 10), 1, "#ffc9bd80");
  // Warm windows against two blue glass towers at the edge of the park.
  for (let x = 4; x < 76; x += 5) R(c, x, 16 + ~~(r() * 9), 5, 18, pick(r, ["#8a7195", "#6e6586", "#b57585"]));
  for (const [x, y, w] of [
    [6, 15, 7],
    [17, 7, 12],
    [46, 8, 12],
    [62, 18, 9],
  ]) {
    R(c, x, y, w, 32 - y, "#364363");
    R(c, x + 2, y - 1, w - 4, 1, "#434665");
    for (let i = 1; i < w - 1; i += 2) {
      R(c, x + i, y + 1, 1, 30 - y, i < 4 ? "#96a7c5" : "#5b7793");
      for (let j = y + 2; j < 31; j += 3) if (r() < 0.55) R(c, x + i, j, 1, 1, pick(r, [cream, "#ffad72"]));
    }
  }
  R(c, 13, 26, 47, 7, "#575c7a");
  for (let x = 15; x < 59; x += 3) R(c, x, 28, 2, 4, "#f1ae79");
  R(c, 0, 33, 80, 12, "#665471");
  for (let i = 0; i < 40; i++) {
    const x = ~~(r() * 80);
    if (x < 20 || x > 57) oval(c, x, 27 + ~~(r() * 7), 4, 3, pick(r, P.night.leaves[2].slice(1, 5)));
  }
  oval(c, 39, 36, 30, 4, "#b07b75");
  oval(c, 39, 35, 28, 3, "#62adbf");
  for (let x = 17; x <= 63; x += 4) {
    const h = 2 + ~~(r() * 4);
    R(c, x, 35 - h, 1, h, "#cdf7e9");
    R(c, x - 1, 35, 3, 1, cream);
  }
  // The column and statue rise out of the circular fountain.
  R(c, 35, 33, 9, 3, "#684860");
  R(c, 36, 30, 7, 4, "#e3b292");
  R(c, 38, 17, 3, 15, "#965f64");
  R(c, 38, 18, 1, 13, "#ffdaaa");
  R(c, 37, 17, 5, 2, "#724c5c");
  R(c, 38, 11, 3, 6, "#53394c");
  R(c, 39, 9, 1, 2, "#53394c");
  R(c, 37, 12, 1, 2, "#ffe0a2");
  R(c, 36, 16, 7, 1, "#fadba2");
  // Taxi on the outer lane.
  R(c, 53, 38, 10, 3, "#ffbc43");
  R(c, 55, 39, 7, 2, "#454261");
  R(c, 50, 40, 17, 3, "#ffb139");
  for (const x of [53, 62]) R(c, x, 42, 3, 2, ink);
  R(c, 50, 40, 2, 1, cream);
}

export function paintPrint(canvas, p) {
  const c = canvas.getContext("2d");
  const landscapes = { together: bridge, meta: menlo, viam: circle };
  (landscapes[canvas.dataset.painting] || bridge)(c, rng(46));
  if (!p.day) R(c, 0, 0, 80, 49, "#33235226");
  // Mitered timber, a linen inset and a single shadow pixel. No glass shine.
  for (const [n, top, side, foot] of [
    [0, ink, ink, ink],
    [1, p.post[3], p.post[1], p.pier[1]],
    [2, p.post[2], p.post[1], p.post[2]],
    [3, ink, ink, ink],
    [4, "#ffe9b6", "#ffe9b6", "#ffe9b6"],
  ]) {
    R(c, n, n, 80 - n * 2, 1, top);
    for (const x of [n, 79 - n]) R(c, x, n + 1, 1, 47 - n * 2, side);
    R(c, n, 48 - n, 80 - n * 2, 1, foot);
  }
}
