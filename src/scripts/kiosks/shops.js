// Displays on the back wall. Each shop has its own local origin at the
// top left of its sign. The counter, doors and cabinets all end at 110.
import { logos } from "../../content/logos.js";
import { emblems } from "../../content/emblems.js";
import { R, rng } from "../pixel.js";
import { cream, ink, light, line, oval, poly, spriteGrid } from "../harbor/pixels.js";
import { shingle } from "../harbor/buildings.js";
import { fan } from "../office/computer.js";
import { books, drawer, llama, stack, trim, wash, wood } from "../office/furniture.js";
import { plate, stud } from "./fittings.js";

// Four shelf models, drawn around their contact points on the same plank.
function gpu(c, p) {
  const { foil, brass } = p.reading;
  R(c, -10, -5, 19, 4, ink);
  R(c, -9, -5, 16, 2, brass[3]);
  R(c, -6, -5, 1, 2, ink);
  R(c, -16, -24, 2, 23, foil.b);
  trim(c, -16, -22, 32, 18, p.reading.blue, foil.w, ink);
  for (const x of [-7, 7]) fan(c, x, -13, .35);
  line(c, -4, -20, 3, -6, foil.b);
  R(c, -15, -23, 10, 2, foil.m);
  R(c, 7, -23, 6, 1, foil.w);
}

function computer(c, p) {
  const { pages, velvet } = p.reading;
  trim(c, -11, -4, 22, 4, pages[1], pages[3], pages[0]);
  plate(c, -13, -30, 26, 28, ink);
  plate(c, -12, -29, 24, 25, pages[2]);
  R(c, -10, -29, 20, 1, cream);
  trim(c, -10, -27, 20, 17, velvet[1], velvet[0], velvet[4]);
  spriteGrid(c, -6, -25, logos.llama.rows, logos.llama.colors);
  R(c, -9, -8, 2, 2, velvet[2]);
  R(c, 1, -7, 9, 1, ink);
  if (!p.day) light(c, 0, -18, 19, 16, velvet[4], .2);
}

function camp(c, p) {
  const { brass, foil, velvet, cloth } = p.reading;
  oval(c, 0, -3, 16, 3, ink);
  oval(c, 0, -5, 16, 3, velvet[3]);
  for (const [x, y] of [[-12, -24], [7, -30], [12, -21]]) {
    R(c, x - 1, y, 2, -6 - y, ink);
    for (let j = 0; j < 3; j++) {
      const v = y + j * 5, r = j + 3;
      poly(c, [[x, v], [x + r, v + 8], [x - r, v + 8]], velvet[0]);
      line(c, x, v, x - r, v + 7, velvet[4], 2);
    }
  }
  poly(c, [[-14, -5], [-6, -21], [2, -20], [10, -5]], ink);
  poly(c, [[-12, -6], [-6, -20], [1, -19], [8, -6]], cloth.rust[2]);
  poly(c, [[-12, -6], [-6, -20], [1, -6]], brass[3]);
  poly(c, [[-8, -6], [-6, -17], [-2, -6]], ink);
  line(c, -5, -19, 1, -7, cream);
  line(c, 5, -4, 12, -6, ink, 2);
  line(c, 6, -6, 11, -4, brass[0], 2);
  oval(c, 9, -8, 3, 3, foil.r);
  line(c, 8, -14, 10, -7, foil.r, 2);
  oval(c, 9, -8, 1, 2, cream);
  light(c, 9, -8, 11, 11, brass[3], .4);
}

function lighthouse(c, p) {
  const { tower, sea } = p.desktop, a = p.reading;
  oval(c, 0, -3, 16, 3, ink);
  oval(c, 0, -5, 16, 3, sea[0]);
  R(c, -13, -5, 4, 1, sea[2]);
  R(c, 6, -4, 6, 1, sea[2]);
  oval(c, 0, -7, 10, 3, ink);
  oval(c, 0, -8, 9, 2, a.velvet[3]);
  for (let i = 0; i < 3; i++) {
    const w = 4 + i, y = i * 5 - 23;
    R(c, -w, y, w * 2 + 1, 5, ink);
    R(c, -w + 1, y, w * 2 - 1, 5, i === 1 ? tower[0] : cream);
    R(c, w - 3, y, 3, 5, a.shade);
  }
  R(c, -1, -12, 3, 4, ink);
  R(c, -5, -30, 11, 7, ink);
  R(c, -3, -29, 7, 5, tower[3]);
  R(c, -2, -29, 2, 4, cream);
  poly(c, [[-7, -30], [0, -35], [7, -30]], ink);
  poly(c, [[-4, -31], [0, -34], [5, -31]], tower[0]);
  R(c, -6, -24, 13, 2, ink);
  light(c, 0, -27, 17, 12, a.glow, p.day ? .2 : .48);
}

const miniatures = { gpu, computer, camp, lighthouse };

function github(c, p, w, projects) {
  const { velvet, brass } = p.reading;
  trim(c, 2, 0, w - 4, 107, velvet[1], velvet[4], velvet[0]);
  trim(c, 6, 23, w - 12, 49, velvet[0], ink, velvet[3]);
  wash(c, 8, 25, w - 16, 44, ink, velvet[1], velvet[2]);
  for (let x = 11; x < w - 10; x += 9) R(c, x, 27, 1, 42, p.reading.dim);
  for (const x of [45, 117]) {
    trim(c, x - 18, 25, 36, 5, brass[1], brass[2], ink);
    R(c, x - 15, 28, 30, 2, p.day ? brass[3] : cream);
    if (!p.day) {
      light(c, x, 30, 39, 15, brass[2], .52);
      light(c, x, 29, 27, 6, brass[3], .49);
      light(c, x, 51, 54, 46, brass[3], .34);
    }
  }
  for (const { model, center } of projects) {
    c.save();
    c.translate(center, 70);
    oval(c, 0, -1, 16, 2, p.hall.shadow);
    miniatures[model](c, p);
    c.restore();
  }
  wood(c, 4, 70, w - 8, 7);
  for (let x = 9; x < w - 10; x += 36) drawer(c, x, 78, 36, 20);
  wash(c, 6, 76, w - 12, 28, p.reading.shade, "transparent", p.hall.shadow);
  R(c, 9, 103, w - 18, 1, velvet[3]);
  plate(c, 34, 2, 94, 22, ink, 4);
  plate(c, 35, 3, 92, 19, brass[2], 3);
  plate(c, 36, 4, 90, 17, velvet[0]);
  shingle(c, 52, 3, "gh", cream);
  for (const x of [12, 149]) stud(c, p, x, 12);
}

function noticeboard(c, p, w) {
  const { brass, pages, cloth, binding, shade, shadow } = p.reading;
  const mid = w / 2, edge = w < 60 ? 3 : 6;
  trim(c, 2, 0, w - 4, 106, cloth.wine[1], cloth.wine[2], cloth.wine[0]);
  shingle(c, mid - 5, 4, "x", cream);
  wood(c, edge, 24, w - 2 * edge, 58);
  const cork = w - 2 * (edge + 4);
  R(c, edge + 3, 27, cork + 2, 51, brass[0]);
  R(c, edge + 4, 28, cork, 50, brass[1]);
  const r = rng(81);
  for (let i = 0; i < 180; i++) R(c, edge + 4 + ~~(r() * cork), 28 + ~~(r() * 50), 1, 1, shade);
  const paper = Math.min(28, cork - 4), left = mid - paper / 2, right = left + paper;
  R(c, left + 2, 41, paper, 33, shadow);
  R(c, left, 38, paper, 33, pages[3]);
  R(c, left, 38, paper, 2, pages[4]);
  for (const [i, gap] of [16, 9, 12, 10, 18].entries()) R(c, left + 4, 46 + 4 * i, paper - gap, 1, i ? pages[1] : binding);
  poly(c, [[right - 8, 71], [right, 63], [right, 71]], pages[0]);
  poly(c, [[right - 8, 71], [right - 8, 63], [right, 63]], pages[1]);
  oval(c, mid + 1, 40, 3, 3, shadow);
  oval(c, mid, 38, 2, 2, binding);
  R(c, mid - 1, 37, 2, 1, cream);
  trim(c, mid - 14, 24, 28, 5);
  R(c, mid - 11, 28, 22, 2, p.day ? brass[3] : cream);
  if (!p.day) {
    light(c, mid, 33, 36, 36, p.hall.shopLight.x, .48);
    light(c, mid, 29, 18, 7, brass[3], .42);
  }
  wood(c, 4, 81, w - 8, 6);
  trim(c, 9, 88, w - 18, 14, cloth.wine[0], cloth.wine[2], ink);
}

function closed(c, p, w) {
  const { frame } = p.hall;
  trim(c, 2, 6, w - 4, 100, frame[1], frame[2], frame[0]);
  for (let y = 15; y < 102; y += 5) {
    R(c, 4, y, w - 8, 3, frame[2]);
    R(c, 4, y, w - 8, 1, frame[3]);
  }
  trim(c, 2, 1, w - 4, 13, frame[1], frame[3], frame[0]);
  wash(c, 3, 13, w - 6, 89, p.hall.shadow, "transparent", p.hall.shade);
  R(c, 15, 93, 8, 3, frame[0]);
  R(c, 16, 93, 6, 1, frame[3]);
  R(c, 4, 46, 32, 25, p.hall.shadow);
  R(c, 3, 44, 32, 24, p.reading.pages[3]);
  R(c, 14, 42, 10, 4, p.reading.pages[1]);
}

function office(c, p, w) {
  const { brass, velvet, cloth } = p.reading;
  const narrow = w < 74, screen = narrow ? 28 : 35, size = narrow ? 21 : 26;
  trim(c, 2, 0, w - 4, 105, cloth.blue[1], cloth.blue[2], ink);
  trim(c, 5, 23, w - 10, 50, velvet[0], ink, velvet[3]);
  for (let y = 28; y < 64; y += 5) {
    R(c, 8, y, w - 16, 4, velvet[2]);
    R(c, 8, y, w - 16, 1, velvet[4]);
  }
  for (const x of [13, w - 16]) R(c, x, 27, 1, 31, velvet[0]);
  R(c, screen - 1, 50, size, 18, ink);
  R(c, screen + 5, 64, 9, 6, ink);
  trim(c, screen, 48, size, 18, velvet[0], velvet[2], ink);
  R(c, screen + (size >> 1) - 2, 55, 4, 4, velvet[2]);
  // The green banker's lamp shines onto the brass nameplate.
  const lamp = narrow ? 17 : 21;
  R(c, lamp - 1, 53, 2, 16, brass[2]);
  oval(c, lamp, 68, 7, 2, brass[1]);
  oval(c, lamp, 53, 9, 5, ink);
  oval(c, lamp, 52, 8, 4, p.jade[3]);
  R(c, lamp - 10, 54, 21, 4, ink);
  R(c, lamp - 9, 54, 19, 2, p.jade[4]);
  R(c, lamp - 7, 56, 15, 2, cream);
  wood(c, 4, 69, w - 8, 7);
  trim(c, 6, 76, w - 12, 26);
  const edge = narrow ? 5 : 10;
  trim(c, edge, 78, w - 2 * edge, 16, brass[3], cream, brass[1]);
  if (!narrow) for (const x of [13, 60]) R(c, x, 85, 2, 2, brass[1]);
  if (!p.day) {
    light(c, lamp, 56, 30, 29, p.hall.shopLight.linkedin, .34);
    light(c, lamp, 68, 23, 12, brass[3], .38);
  }
}

function bookshop(c, p, w) {
  const { wine, brass, glow, lamp } = p.reading;
  trim(c, 2, 0, w - 4, 106, wine, p.reading.binding, ink);
  shingle(c, 30, 3, "book", cream);
  trim(c, 5, 23, 45, 78);
  R(c, 8, 26, 39, 72, p.reading.dark);
  for (const y of [49, 74, 98]) {
    books(c, 9, y, 37, y);
    wood(c, 5, y, 45, 5);
  }
  stack(c, 9, 86, 3);
  llama(c, 29, 86, !p.day);
  wood(c, 4, 86, 47, 7);
  // A round fanlight over the bookshop door.
  oval(c, 71, 43, 19, 19, ink);
  R(c, 52, 43, 39, 64, ink);
  oval(c, 71, 43, 17, 17, brass[2]);
  oval(c, 71, 43, 15, 15, glow);
  for (const dx of [-12, 0, 12]) line(c, 71, 44, 71 + dx, dx ? 34 : 28, brass[0], 2);
  trim(c, 54, 43, 35, 63);
  trim(c, 57, 46, 29, 33, brass[1], brass[2]);
  wash(c, 59, 48, 25, 29, brass[2], cream, glow);
  R(c, 70, 48, 2, 29, brass[0]);
  R(c, 59, 58, 25, 2, brass[0]);
  trim(c, 57, 82, 29, 19);
  stud(c, p, 82, 79);
  if (!p.day) {
    light(c, 71, 59, 45, 59, lamp, .39);
    light(c, 32, 71, 31, 40, glow, .23);
    R(c, 56, 105, 31, 1, glow);
    light(c, 71, 104, 27, 9, lamp, .54);
  }
}

function cabinet(c, p, model, color) {
  const { foil } = p.reading;
  trim(c, -11, 40, 23, 65, color[1], color[3], color[0]);
  trim(c, -12, 39, 25, 10, color[2], color[3], color[0]);
  R(c, -9, 43, 19, 2, color[3]);
  trim(c, -9, 50, 19, 22, ink, color[0], color[3]);
  if (model === "chess") spriteGrid(c, -5, 55, emblems.knight, foil);
  if (model === "tetris") {
    const blocks = [".ggg.", "..g..", ".....", "....r", ".mm.r", "mm.rr"];
    blocks.forEach((row, j) => [...row].forEach((k, u) => {
      if (k === ".") return;
      R(c, u * 3 - 7, j * 3 + 52, 3, 3, foil[k]);
      R(c, u * 3 - 7, j * 3 + 52, 2, 1, cream);
    }));
  }
  if (model === "cube") spriteGrid(c, -6, 54, logos.kernel.rows, logos.kernel.colors);
  trim(c, -12, 74, 25, 8, color[2], color[3], color[0]);
  R(c, -7, 70, 2, 6, ink);
  oval(c, -6, 70, 2, 2, foil.r);
  R(c, -7, 69, 1, 1, cream);
  R(c, 2, 74, 3, 2, foil.g);
  R(c, 6, 74, 3, 2, foil.r);
  trim(c, -7, 83, 15, 17, color[0], color[2], ink);
  R(c, -1, 86, 3, 5, ink);
  R(c, 0, 87, 1, 3, foil.r);
  if (!p.day) {
    light(c, 0, 61, 17, 22, color[3], .28);
    light(c, 0, 44, 16, 8, color[3], .48);
  }
}

function games(c, p, w, cabinets) {
  const { cloth, blue } = p.reading;
  R(c, 2, 1, w - 4, 103, ink);
  wash(c, 4, 19, w - 8, 70, blue, cloth.plum[0], ink);
  plate(c, 4, 2, w - 8, 21, cloth.wine[1], 4);
  plate(c, 5, 3, w - 10, 19, ink, 3);
  for (const side of [-1, 1]) {
    const x = w / 2 + side * 26;
    line(c, x, 12, x + side * 4, 8, cloth.wine[3], 2);
    line(c, x, 12, x + side * 4, 16, cloth.wine[3], 2);
  }
  if (!p.day) light(c, w / 2, 15, 55, 30, p.hall.shopLight.games, .21);
  const colors = [cloth.blue, cloth.wine, cloth.teal];
  cabinets.forEach(({ model, center }, i) => {
    c.save();
    c.translate(center, i === 1 ? -4 : 0);
    cabinet(c, p, model, colors[i]);
    c.restore();
  });
}

const displays = { github, x: noticeboard, linkedin: office, blog: bookshop, games, closed };
export function shop(c, p, { x, y, width, id, models }) {
  c.save();
  c.translate(x, y);
  R(c, 0, 0, width, 110, p.hall.metal[0]);
  displays[id](c, p, width, models);
  wash(c, 2, 22, width - 4, 19, p.reading.shade, "transparent");
  wash(c, 2, 89, width - 4, 19, "transparent", p.hall.shade);
  if (p.day) R(c, 2, 22, width - 4, 85, p.reading.dim);
  const tint = p.hall.shopLight[id];
  if (tint && !p.day) light(c, width / 2, 101, width * .64, 33, tint, .24);
  c.restore();
}
