// A velvet chair, a reading stand and the old card catalog.
import { R } from "../pixel.js";
import { line, oval, spriteGrid } from "../harbor/pixels.js";
import { cream, drawer, edge, gold, plant, trim, wood } from "../office/furniture.js";
import { pocketBook } from "./bindings.js";
import { officeCat } from "../office/cat.js";
import { christmas } from "../season.js";
import { stockings } from "../christmas/rooms.js";

function rug(c, w, h, a) {
  const x = w / 2, y = h - 38, r = x - 33;
  for (let i = -r; i < r; i += 3) R(c, x + i, y + 22, 1, 4, a.pages[2]);
  for (const [i, color] of [edge, a.wine, a.throw[2], a.wine, a.velvet[1], gold, a.velvet[2]].entries()) {
    R(c, x - r + i, y + i, 2 * (r - i), 23 - 2 * i, color);
  }
  for (let i = -r + 13; i < r - 7; i += 15) {
    for (const d of [-1, 1]) {
      line(c, x + i - 6, y + 11, x + i, y + 11 + d * 4, a.velvet[4]);
      line(c, x + i, y + 11 + d * 4, x + i + 6, y + 11, a.velvet[4]);
    }
    R(c, x + i - 1, y + 10, 3, 3, a.throw[3]);
  }
}

// Cushions have stepped corners, a seam and a handful of tufted buttons.
function chair(c, x, y, a) {
  c.save();
  c.translate(x, y);
  const v = a.velvet;
  const cushion = (u, top, w, h, shade) => {
    for (let j = 0; j < h; j++) {
      const inset = [5, 3, 2, 1, 1][Math.min(j, h - j - 1)] || 0;
      R(c, u + inset, top + j, w - 2 * inset, 1, edge);
      if (!j || j === h - 1) continue;
      R(c, u + inset + 1, top + j, w - 2 * inset - 2, 1, v[j < 3 ? 4 : j > h - 6 ? 1 : shade]);
      R(c, u + w - inset - 5, top + j, 4, 1, v[1]);
      R(c, u + inset + 1, top + j, 2, 1, v[4]);
    }
  };
  oval(c, 36, -1, 43, 5, a.shadow);
  for (const u of [8, 58]) trim(c, u, -14, 8, 14);
  cushion(5, -65, 64, 53, 3);
  cushion(11, -61, 51, 42, 2);
  for (let j = 0; j < 3; j++) {
    for (let u = 17 + (j % 2) * 6; u < 59; u += 12) {
      R(c, u, -55 + j * 10, 2, 3, v[1]);
      R(c, u, -53 + j * 10, 2, 1, v[3]);
    }
  }
  cushion(4, -26, 65, 20, 2);
  cushion(9, -30, 55, 15, 3);
  for (const u of [0, 56]) {
    cushion(u, -36, 18, 29, 2);
    cushion(u - 1, -37, 20, 12, 3);
    R(c, u + 5, -34, 8, 1, v[5]);
  }
  // The throw rolls over the arm and slips down the outside of the chair.
  spriteGrid(c, -4, -39, [
    "..........kkkkkkkk....",
    ".......kkkmmhhhhhhkk..",
    ".....kkmmhhhlllllhmmk.",
    "....kmmhhhhmmmmhhhlhk.",
    "...krmhhmmmmrmmmmhhhk.",
    "...krmmmmmrrrrmmmmmhk.",
    "..krmmmmrrrmmmhmmmmrk.",
    "..krmmmrrbmmhhhmmrmrk.",
    "..krmmrrbrmmhhmmrrmrk.",
    "..krmrrbrmmhhmmrrmmrk.",
    "..krrbrrmmhhmmmrrmmrk.",
    "..krbrrmmhhmmmrbrmmrk.",
    "..kbrmmmhhmmmrrbrmmrk.",
    ".krrmmhhhmmmmrbrrmmrk.",
    ".krmmhhhmmmmrrbrmmhrk.",
    ".krmmhhmmmmmrrbrmmhrk.",
    ".krmhhmmmmmrrbrrmgmrk.",
    ".krmhhmmmmmrrbrrgwgrk.",
    ".krmhhmmmmmgrbrmmgmrk.",
    ".krmhmmmmmgwgrrmmhmrk.",
    ".krmhmmmmmrgbrrmmmttk.",
    ".krmmgmmmmrrbrggggggk.",
    ".krmgwgmmmrtttwwwwmrk.",
    ".krmmgmmmrtgggmmmmrbk.",
    ".krmmmmmttgrrmrrrrkks.",
    ".krmmmgtggrbbrkkkkgss.",
    "krggggwgmrbkkksgssw...",
    "kgwwwwmmrbksgssw..g...",
    "krmmmmrrkkssw.........",
    "kbrrrrkkgss.g.........",
    ".kkkkk..w.............",
    "..g..g..g.............",
    "..w..w................",
    "..g...................",
  ], {
    k: edge, s: a.shadow, b: a.cloth.wine[0], r: a.wine, m: a.binding,
    h: a.cloth.wine[2], l: a.cloth.wine[3], t: a.pages[1], g: a.pages[3], w: a.pages[5],
  });
  c.restore();
}

function table(c, x, y, a) {
  oval(c, x + 24, y, 28, 3, a.shadow);
  for (const dx of [5, 37]) wood(c, x + dx, y - 25, 6, 25);
  trim(c, x + 3, y - 26, 43, 11);
  R(c, x + 21, y - 22, 7, 2, gold);
  wood(c, x, y - 31, 49, 7);
  const mug = x + 33;
  trim(c, mug + 8, y - 40, 6, 7, cream);
  R(c, mug + 8, y - 38, 4, 3, a.recess);
  R(c, mug, y - 41, 10, 10, edge);
  R(c, mug + 1, y - 40, 8, 8, a.pages[3]);
  R(c, mug + 1, y - 40, 6, 7, cream);
  R(c, mug + 1, y - 41, 8, 1, a.recess);
  R(c, mug + 3, y - 37, 3, 2, a.binding);
}

function lamp(c, x, y, a) {
  oval(c, x, y, 14, 3, edge);
  oval(c, x, y - 2, 12, 2, a.brass[2]);
  trim(c, x - 2, y - 81, 5, 80, a.brass[1], gold);
  oval(c, x, y - 90, 3, 5, gold);
  for (let i = 0; i < 24; i++) {
    const w = 8 + ~~(i / 4);
    R(c, x - w - 1, y - 89 + i, w * 2 + 2, 1, edge);
    for (let j = 0; j < w * 2; j++) {
      const seam = Math.floor((j * 14) / w) % 4 === 0;
      R(c, x - w + j, y - 89 + i, 1, 1, a.brass[(i < 3 ? 2 : 3) + (seam ? 0 : 1)]);
    }
  }
  R(c, x - 14, y - 66, 28, 2, a.brass[1]);
  R(c, x - 13, y - 64, 26, 1, cream);
  line(c, x + 9, y - 63, x + 9, y - 49, gold);
  oval(c, x + 9, y - 49, 1, 2, a.brass[2]);
}

function catalog(c, x, y, a) {
  oval(c, x + 34, y, 40, 4, a.shadow);
  trim(c, x, y - 40, 68, 40);
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 2; j++) {
      const u = x + 2 + 21 * i, v = y - 25 + j * 12;
      drawer(c, u, v, 22, 13);
      R(c, u + 7, v + 4, 8, 3, a.pages[3]);
      R(c, u + 8, v + 8, 6, 1, edge);
    }
  }
  wood(c, x - 2, y - 41, 72, 6);
  trim(c, x + 2, y - 39, 64, 14, a.dark, gold, a.brass[1]);
  wood(c, x - 2, y, 72, 4);
}

function ladder(c, y, a) {
  // Wheels hang off the brass rail. Keep both rails beside the clickable rows.
  trim(c, 434, 29, 35, 5, a.brass[1], gold);
  for (let j = 49; j < y; j += 15) {
    const x = 443 + Math.round(9 * (j - 34) / (y - 34));
    trim(c, x, j, 18, 4, a.brass[2], a.brass[3]);
  }
  for (const x of [443, 457]) {
    for (let j = 34; j < y; j++) {
      const u = x + Math.round(9 * (j - 34) / (y - 34));
      R(c, u, j, 5, 1, edge);
      R(c, u + 1, j, 3, 1, a.brass[1]);
      R(c, u + 1, j, 1, 1, a.brass[3]);
    }
    for (const [u, v] of [[x + 2, 33], [x + 11, y]]) {
      oval(c, u, v, 4, 4, edge);
      oval(c, u, v, 2, 2, a.brass[2]);
      R(c, u, v, 1, 1, cream);
    }
  }
}

export function furniture(c, { w, h, compact, p, seat, side, floor }) {
  const a = p.reading;
  rug(c, w, h, a);
  if (!compact) {
    ladder(c, floor - 8, a);
    lamp(c, side + 29, floor - 12, a);
    plant(c, 341, floor - 5, 2);
  } else {
    lamp(c, 109, floor, a);
  }
  chair(c, seat, floor, a);
  table(c, side, floor, a);
  const cabinet = w - (compact ? 90 : 121);
  catalog(c, cabinet, h - 19, a);
  if (!christmas) plant(c, cabinet + 53, h - 60);
}

export function lectern(c, { w, h, compact, p, page, edition, pageTop: y }) {
  const x = w / 2, r = compact ? 105 : 88;
  const bottom = y + page;
  const a = p.reading, paper = a.pages, cloth = a.cloth[edition.cloth];
  const floor = compact ? bottom + 21 : h - 20;
  oval(c, x, floor, r - 4, 5, a.shadow);
  for (const d of [-1, 1]) {
    const leg = x + d * (r - 21);
    wood(c, leg - 5, bottom + 8, 11, floor - bottom - 8);
    trim(c, leg - 7, floor - 5, 15, 6);
  }
  wood(c, x - r + 3, bottom + 8, 2 * r - 6, compact ? 10 : 15);
  wood(c, x - r - 7, bottom + 4, 2 * r + 14, 9);
  if (christmas && compact) stockings(c, p, 30, bottom + 10);
  trim(c, x - r - 3, y + 4, 2 * r + 6, page + 2, cloth[1], cloth[3], a.dark);
  // Follow the bow of each page down to the gutter. The overlaid HTML
  // determines the height, so even a longer opening still fits on the stand.
  for (let i = -r; i <= r; i++) {
    const u = Math.abs(i), d = u / r;
    const top = y + Math.round(12 * (d - 0.6) ** 2);
    const bend = u < 2 ? 1 : u < 5 ? 2 : u < 10 || u > r - 3 ? 3 : 4;
    R(c, x + i, top, 1, page + 4, paper[0]);
    R(c, x + i, top - 1, 1, page + 3, paper[2]);
    R(c, x + i, top - 2, 1, page + 2, paper[1]);
    R(c, x + i, top - 3, 1, page + 1, paper[bend]);
    R(c, x + i, top - 3, 1, 2, paper[5]);
    R(c, x + i, top + page - 3, 1, 1, paper[3]);
  }
  // Soft shade in the binding, and a little more light at the outer edges.
  const shade = c.createLinearGradient(x - r, y, x + r, y);
  for (const [stop, tone] of [[0, a.gleam], [0.08, "transparent"], [0.46, "transparent"], [0.5, a.shade], [0.54, "transparent"], [0.93, "transparent"], [1, a.gleam]]) {
    shade.addColorStop(stop, tone);
  }
  R(c, x - r, y + 2, r * 2, page - 6, shade);
  R(c, x, y + 2, 1, page, paper[0]);
  for (let i = 0; i < 8; i++) R(c, x + r - 15 + i, y - 3, 1, 13 - Math.min(i, 7 - i), i < 2 ? cloth[0] : cloth[2]);
  for (const d of [-1, 1]) trim(c, x + d * (r - 16) - 5, bottom - 4, 10, 13, a.brass[2], gold);
}

export function reader(c, { seat, floor, side, p, edition }, t) {
  const x = seat + 28, y = floor - 26, a = p.reading;
  officeCat(c, x, y, p, t);
  pocketBook(c, x + 9, y, edition, p);
  for (let i = 0; i < 11; i++) {
    const u = side + 37 + Math.round(1.6 * Math.sin(i * 0.55 + t / 800));
    R(c, u, floor - 43 - i, 2, 1, a.gleam);
  }
}
