// Small repeatable pieces of joinery, shelf clutter and foliage.
import { R, rng } from "../pixel.js";
import { line, oval, pick, poly, spriteGrid } from "../harbor/pixels.js";

export const edge = "#321e34",
  gold = "#f4b663",
  cream = "#fff4cd";
export function wash(c, x, y, w, h, ...colors) {
  const g = c.createLinearGradient(0, y, 0, y + h);
  colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col));
  R(c, x, y, w, h, g);
}

export function trim(c, x, y, w, h, face = "#91483c", rim = "#f9ac64", bottom = "#602f38") {
  R(c, x, y, w, h, edge);
  R(c, x + 1, y + 1, w - 2, h - 2, face);
  R(c, x + 1, y + 1, w - 2, 1, rim);
  R(c, x + 1, y + 1, 1, h - 2, rim);
  R(c, x + 2, y + h - 2, w - 3, 1, bottom);
  R(c, x + w - 2, y + 2, 1, h - 4, bottom);
}

export function wood(c, x, y, w, h) {
  trim(c, x, y, w, h, "#ae5840", "#ffbc74");
  const r = rng(w + h);
  for (let i = 0; i < (w * h) / 23; i++) {
    const a = 2 + ~~(r() * (w - 5)),
      b = 2 + ~~(r() * (h - 4));
    const length = 4 + ~~(r() * 12);
    R(
      c,
      x + a,
      y + b,
      w > h ? Math.min(w - a - 2, length) : 1,
      h > w ? Math.min(h - b - 2, length) : 1,
      pick(r, ["#dd784a", "#8d4338", "#d36c46"]),
    );
  }
}

export function drawer(c, x, y, w, h) {
  trim(c, x, y, w, h, "#824039", "#c26b46");
  trim(c, x + 2, y + 2, w - 4, h - 4, "#b05a40", "#eb9158", "#8e3e35");
  const mid = x + (w >> 1),
    top = y + Math.floor(h * 0.32);
  R(c, mid - 4, top, 8, 3, edge);
  R(c, mid - 3, top, 6, 2, "#bb7044");
  R(c, mid - 3, top, 6, 1, gold);
}

// Stacks lean into the adjacent spines.
const bindings = ["#679c93", "#c4614a", "#567185", "#825276", "#bd9142", "#5f8c5e"];
export function books(c, x, y, w, seed) {
  const r = rng(seed);
  for (let i = 0; i < w - 2; ) {
    const bw = Math.min(w - i, 3 + ~~(r() * 5)),
      h = 12 + ~~(r() * 11);
    const color = pick(r, bindings);
    const tilt = i === 0 ? 4 : 0;
    for (let k = 0; k < bw; k++) line(c, x + i + k, y - h, x + i + k + tilt, y - 1, k === 0 ? edge : color);
    R(c, x + i + 1, y - h, bw - 1, 1, "#fff3bf81");
    R(c, x + i + 1, y - h + 3, bw - 2, 1, "#ffe7ab");
    R(c, x + i + 1 + tilt, y - 4, bw - 2, 1, "#fee6bd98");
    if (bw > 5) R(c, x + i + 2, y - h + 6, bw - 4, 4, "#f1d9af");
    i += bw + tilt;
  }
}

export function stack(c, x, y, n) {
  for (let i = 0; i < n; i++) {
    const left = x + (i % 2) * 3,
      top = y - 5 * i - 5;
    R(c, left, top, 22, 5, edge);
    R(c, left, top, 21, 4, bindings[(i + 1) % 6]);
    R(c, left + 2, top + 1, 19, 2, i % 2 ? "#c78c68" : "#ffdd9f");
    R(c, left + 2, top + 1, 15, 1, "#fff4d389");
  }
}

const greens = ["#173e4c", "#28575a", "#347864", "#60a760", "#9bd462", "#c9e876"];
export function vine(c, x, y, length, dir = 1) {
  const r = rng(x + length);
  let prev = x;
  for (let i = 0; i < length; i += 4) {
    const xx = x + Math.round(2 * Math.sin(i * 0.24));
    line(c, prev, y + i - 4, xx, y + i, greens[1]);
    const d = dir * (i % 8 ? 1 : -1);
    const u = xx + d * (2 + ~~(r() * 3));
    const j = 1 + ~~(r() * 3);
    oval(c, u, y + i, 3, 2, greens[j]);
    R(c, u - 1, y + i + 2, 2, 2, greens[j]);
    R(c, u - 2, y + i - 2, 4, 2, greens[j + 1]);
    R(c, u - 1, y + i - 2, 1, 1, greens[j + 2]);
    prev = xx;
  }
}

export function plant(c, x, y, s = 1) {
  const r = rng(x);
  for (let i = 0; i < 12 * s; i++) {
    const u = Math.round(x + (r() - 0.5) * 27 * s),
      v = y - Math.round((13 + r() * 14) * s);
    line(c, x, y - 6 * s, u, v, greens[1], 2);
    const j = 1 + ~~(r() * 3);
    oval(c, u, v, 4 * s, 3 * s, greens[j - 1]);
    oval(c, u, v - 1, 4 * s - 1, 3 * s, greens[j]);
    line(c, u - 2 * s, v - s, u + 1, v - 2 * s, greens[j + 2]);
    R(c, u - 2 * s, v - s, 2 * s, 1, greens[j + 1]);
  }
  const pot = (a, b, col) =>
    poly(
      c,
      [
        [x - a * s, y - 10 * s],
        [x + a * s, y - 10 * s],
        [x + b * s, y],
        [x - b * s, y],
      ],
      col,
    );
  pot(8, 6, edge);
  pot(7, 5, "#aa4b43");
  R(c, x - 5 * s, y - 9 * s, 7 * s, 8 * s, "#de7652");
  R(c, x - 4 * s, y - 8 * s, 2 * s, 5 * s, "#ffbc76");
  trim(c, x - 9 * s, y - 12 * s, 18 * s, 5 * s, "#cd6742", "#ffcb86");
}

// The same camera sits on the PC when the bookcase is out of view.
export function camera(c, x, y) {
  trim(c, x, y - 13, 22, 13, "#4c475e", "#a3acba");
  R(c, x + 5, y - 16, 9, 4, edge);
  oval(c, x + 10, y - 7, 6, 6, edge);
  oval(c, x + 10, y - 7, 5, 5, "#a1a2b1");
  oval(c, x + 10, y - 7, 4, 4, "#2a3853");
  R(c, x + 8, y - 9, 2, 2, "#bdf8ef");
  R(c, x + 16, y - 11, 3, 2, "#ffce91");
}

// A palm-sized llama plush with a red scarf.
export function llama(c, x, y, night) {
  oval(c, x + 9, y - 1, 9, 1, "#1a122670");
  spriteGrid(
    c,
    x,
    y - 20,
    [
      ".oo....oo.........",
      ".ow....wo.........",
      ".owoooowo.........",
      ".owwwwwwo.........",
      "owwwwwwwwo........",
      "owkwwwkwwo........",
      "owwsswwwwo........",
      ".owskswwo.........",
      "..osssso..........",
      "..rrrrrr..........",
      "..owwwrr..........",
      "..owwworooooo..oo.",
      "..owwwrgwwwwwoowo.",
      "..owwwwwwwwwwwwo..",
      "..owwwwwwwwwwwwo..",
      "..owwwwwwwwwwwwo..",
      "..oswwsssssswwo...",
      "...owwowwosowwo...",
      "...ossosso.osso...",
      "...ooooooo.oooo...",
    ],
    {
      o: edge,
      k: "#22172a",
      s: night ? "#bc8f84" : "#d29c77",
      w: night ? "#efd5b6" : "#fff1d3",
      r: "#e25748",
      g: gold,
    },
  );
}
