// The two low shelves. Each object has its own spot, ready for a real book.
import { R } from "../pixel.js";
import { lowShelves } from "../../content/shelves.js";
import { logos } from "../../content/logos.js";
import { ink, oval, poly, spriteGrid } from "../harbor/pixels.js";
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
  // All three grids meet at (18, 12). One sticker steps (6, 1) across
  // the front, (4, -3) into the shelf or (0, 6) down either face.
  const { colors, rows } = logos.kernel;
  const top = ["wgb", "ywr", "ogy"], side = ["wgr", "bog", "yow"];
  const { shadow, shade, gleam } = p.reading;
  c.save();
  c.translate(x - 15, y - 30);
  poly(c, [[-5, 27], [12, 21], [31, 21], [19, 31], [0, 29]], shadow);
  poly(c, [[0, 9], [12, 0], [31, 3], [31, 22], [19, 31], [0, 28]], ink);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    const u = 6 * j, v = 6 * i;
    // Sunlit top. Each diamond shares the same stepped outline.
    const tx = u + 4 * i, ty = 9 + j - 3 * i;
    for (const [dx, dy, width] of [[4, -2, 2], [3, -1, 5], [3, 0, 3]]) {
      R(c, tx + dx, ty + dy, width, 1, colors[top[i][j]]);
      R(c, tx + dx, ty + dy, width, 1, gleam);
    }
    // Carry the sign's scramble around the turn, one column at a time.
    for (let k = 1; k <= 5; k++) {
      const fy = 10 + v + j + (k > 2 ? 1 : 0);
      R(c, u + k, fy, 1, 5, colors[rows[1 + i * 4][1 + j * 4]]);
    }
    for (let k = 1; k <= 3; k++) {
      const sx = 18 + j * 4 + k;
      const sy = 13 + v - 3 * j - (k - 1);
      R(c, sx, sy, 1, 5, colors[side[i][j]]);
      R(c, sx, sy, 1, 5, shade);
    }
  }
  c.restore();
}

// The paper sticks out behind the creased cover. A ribbon hangs over the
// front of the table and brass loops catch the light from the reading lamp.
export function drawNotebook(canvas, p) {
  const c = canvas.getContext("2d"), a = p.reading;
  const { pages, brass, cloth } = a;
  const cover = cloth.teal;
  c.clearRect(0, 0, canvas.width, canvas.height);
  R(c, 4, 32, 31, 3, a.shadow);
  trim(c, 2, 1, 32, 33, cover[0], cover[2], a.dark);
  R(c, 4, 2, 29, 30, pages[2]);
  R(c, 4, 2, 28, 29, pages[5]);
  R(c, 27, 3, 6, 2, a.binding);
  R(c, 21, 29, 4, 7, a.wine);
  R(c, 21, 29, 3, 6, a.throw[1]);
  R(c, 21, 35, 1, 2, a.binding);
  trim(c, 2, 3, 29, 27, cover[1], cover[3], cover[0]);
  for (const y of [6, 11, 16, 21, 26]) {
    R(c, 0, y - 1, 6, 3, a.dark);
    R(c, 0, y - 1, 5, 2, brass[1]);
    R(c, 1, y - 1, 4, 1, brass[3]);
  }
  for (const [x, y] of [[26, 4], [28, 5], [27, 26], [28, 25], [7, 27], [9, 26]]) {
    R(c, x, y, 2, 1, brass[2]);
  }
  R(c, 6, 9, 23, 16, cover[0]);
  R(c, 6, 8, 23, 16, pages[3]);
  R(c, 7, 8, 21, 15, pages[4]);
  R(c, 26, 22, 2, 2, pages[2]);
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
