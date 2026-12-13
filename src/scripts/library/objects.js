// The two low shelves. Each object has its own spot, ready for a real book.
import { R } from "../pixel.js";
import { lowShelves } from "../../content/shelves.js";
import { logos } from "../../content/logos.js";
import { ink, oval, spriteGrid } from "../harbor/pixels.js";
import { plant, trim } from "../office/furniture.js";

function camera(c, x, y, p) {
  const a = p.reading;
  // The leather strap trails off the end of the camera.
  for (const [dx, dy] of [[-22, -4], [-21, -7], [-19, -9], [-16, -10]]) {
    R(c, x + dx, y + dy, 3, 4, a.binding);
    R(c, x + dx, y + dy, 1, 3, a.throw[3]);
  }
  trim(c, x - 14, y - 16, 9, 5, a.brass[1], a.brass[3]);
  trim(c, x - 4, y - 19, 11, 7, a.pages[4], a.pages[5]);
  R(c, x - 2, y - 17, 7, 3, a.blue);
  trim(c, x - 16, y - 14, 32, 14, a.blue, a.pages[5], a.dark);
  R(c, x - 15, y - 12, 30, 2, a.pages[3]);
  R(c, x - 14, y - 10, 5, 8, ink);
  R(c, x + 10, y - 12, 3, 2, a.binding);
  for (const [r, color] of [ink, a.pages[3], p.slate[2], ink, p.jade[0], ink].entries()) {
    oval(c, x + 1, y - 8, 8 - r, 8 - r, color);
  }
  R(c, x - 3, y - 11, 3, 2, a.foil.b);
  R(c, x - 2, y - 12, 2, 2, a.foil.w);
  R(c, x + 3, y - 6, 2, 1, p.jade[3]);
}

function cube(c, x, y, p) {
  // Sit a whole edge on the shelf. The front is the Kernel works sign, with
  // five-pixel stickers. The two receding faces share one stepped edge.
  const { colors, rows } = logos.kernel;
  const top = ["ogy", "ywr", "wgb"], side = ["wgr", "bog", "yow"];
  c.save();
  c.translate(x - 14, y - 18);
  R(c, -1, 17, 23, 2, p.reading.shadow);
  R(c, 0, 0, 19, 19, ink);
  for (let depth = 1; depth <= 9; depth++) {
    const rise = Math.ceil(depth * 2 / 3);
    R(c, depth, -rise, 19, 1, ink);
    R(c, 18 + depth, -rise, 1, 19, ink);
  }
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    const u = 1 + 6 * j, v = 1 + 6 * i;
    R(c, u, v, 5, 5, colors[rows[1 + i * 4][1 + j * 4]]);
    R(c, u, v, 5, 1, p.reading.gleam);
    R(c, u + 7 - 3 * i, -5 + 2 * i, 5, 1, colors[top[i][j]]);
    R(c, 19 + j * 3, v - 1 - j * 2, 2, 5, colors[side[i][j]]);
    R(c, 19 + j * 3, v - 1 - j * 2, 2, 5, p.reading.shade);
  }
  c.restore();
}

function knight(c, x, y, p) {
  const a = p.reading;
  trim(c, x - 16, y - 4, 33, 4, a.brass[1], a.pages[3]);
  for (let i = 0; i < 8; i++) R(c, x - 15 + 4 * i, y - 3, 4, 2, i % 2 ? a.pages[3] : a.dark);
  spriteGrid(c, x - 9, y - 25, [
    ".........kk.......",
    "........kwgk......",
    ".....kkkwwgkk.....",
    "....kwwwwwwggk....",
    "...kwgwwwwwwgkk...",
    "...kwwkkwwwggkgk..",
    "..kwwwkkwwwggkgk..",
    ".kwwwwwwwwgggkkk..",
    "kwwwwwggwwwggkgk..",
    "kwgwwgkkwwwggkggk.",
    ".kgggkkwwwgggkkk..",
    "..kkk.kwwwgggkk...",
    ".....kwwwwggggk...",
    "....kwwwwgggggk...",
    "....kwggggggggk...",
    "...kwwwwwwwwgggk..",
    "...kkkkkkkkkkkkk..",
    "....kwwwwgggggk...",
    "...kwwwwwwwwgggk..",
    "..kwwwwwwwwwwgggk.",
    "..kgggggggggggggk.",
    "..kkkkkkkkkkkkkkk.",
  ], { k: a.dark, w: a.pages[4], g: a.pages[1] });
}

const objects = { camera, cube, knight, plant: (c, x, y) => plant(c, x, y) };

export function lowShelf(c, x, width, p, side, replaced) {
  for (const [i, name] of lowShelves[side].entries()) {
    if (replaced.has(name)) continue;
    const center = x + Math.round((i + 0.5) * width / 2);
    oval(c, center, 216, 17, 2, p.reading.shadow);
    objects[name](c, center, 216, p);
  }
}
