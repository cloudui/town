// Each cloth binding is drawn in shelf pixels. The same stamp belongs to the
// spine, the open book and the little dust jacket in the cat's paws.
import { mk, R, rng } from "../pixel.js";
import { line, spriteGrid } from "../harbor/pixels.js";
import { trim } from "../office/furniture.js";
import { emblems } from "../../content/emblems.js";

function stamp(c, x, y, emblem, a) {
  spriteGrid(c, x - 5, y - 5, emblems[emblem], a.foil);
}

function jacket(c, w, h, cloth, emblem, a) {
  const { g, w: ivory } = a.foil;
  trim(c, 0, 0, w, h, cloth[1], cloth[3], cloth[0]);
  R(c, 1, 1, 4, h - 3, cloth[0]);
  R(c, 2, 1, 2, h - 3, cloth[2]);
  trim(c, 6, 3, w - 9, h - 7, cloth[1], g, g);
  for (const x of [8, w - 6]) for (const y of [6, h - 7]) {
    R(c, x - 1, y, 3, 1, g);
    R(c, x, y - 1, 1, 3, g);
  }
  // A little night sky gilded around the emblem.
  const mid = Math.round(w / 2) + 1;
  for (const [x, y] of [[-10, 12], [11, 17], [-8, 20], [8, 9]]) {
    R(c, mid + x - 1, y, 3, 1, g);
    R(c, mid + x, y - 1, 1, 3, ivory);
  }
  stamp(c, mid, 15, emblem, a);
  R(c, mid - 9, 23, 19, 1, cloth[3]);
  for (const y of [8, 12, h - 12]) R(c, 1, y, 4, 1, g);
}

function spine(c, w, h, cloth, emblem, a) {
  const flat = w > h, pattern = (w + h) % 3;
  const { g, w: ivory } = a.foil;
  const rand = rng(w * 51 + h);
  // Lay out the grain along the binding. Even on flat books the mark stays upright.
  c.save();
  if (flat) c.transform(0, 1, 1, 0, 0, 0);
  const depth = flat ? h : w, length = flat ? w : h;
  trim(c, 0, 0, depth, length, cloth[1], cloth[3], cloth[0]);
  R(c, 2, 2, 2, length - 4, cloth[2]);
  R(c, depth - 3, 2, 1, length - 4, cloth[0]);
  for (let i = 0; i < length; i++) {
    const u = 1 + Math.floor(rand() * (depth - 2));
    const v = 1 + Math.floor(rand() * (length - 2));
    R(c, u, v, 1, 1, i % 2 ? a.shade : a.gleam);
  }
  for (const v of [4, length - 6]) {
    R(c, 1, v, depth - 2, 2, cloth[0]);
    R(c, 1, v, depth - 3, 1, g);
    R(c, 2, v, 2, 1, ivory);
    if (pattern === 1 || (pattern === 2 && v === 4)) R(c, 1, v + 2, depth - 3, 1, cloth[3]);
  }
  // A scuffed corner and exposed page edges.
  R(c, 1, 1, 3, 1, a.pages[3]);
  R(c, depth - 4, length - 2, 2, 1, a.pages[1]);
  if (pattern === 0) R(c, 3, 1, depth - 6, 1, a.pages[2]);
  c.restore();
  stamp(c, w >> 1, h >> 1, emblem, a);
}

export function bind(canvas, p) {
  const { width, height, dataset } = canvas;
  const { emblem, cloth, cover } = dataset;
  const lean = Number(dataset.lean || 0);
  const w = width - lean, image = mk(w, height), c = image.getContext("2d");
  const a = p.reading, dyes = a.cloth[cloth];
  if (cover !== undefined) jacket(c, w, height, dyes, emblem, a);
  else if (w === height) {
    trim(c, 0, 0, w, height, dyes[1], dyes[3], dyes[0]);
    stamp(c, 7, 7, emblem, a);
  } else spine(c, w, height, dyes, emblem, a);
  // Foil catches more light than the wood. The open book sits in lamplight.
  if (!p.day && w !== height) {
    c.globalAlpha = cover !== undefined ? 0.35 : 0.62;
    R(c, 0, 0, w, height, a.dim);
  }
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, width, height);
  // Shift integer rows so a tipped book keeps the room's hard pixel edges.
  if (!lean) return ctx.drawImage(image, 0, 0);
  for (let y = 0; y < height; y++) {
    const dx = Math.round(lean * y / (height - 1));
    ctx.drawImage(image, 0, y, w, 1, dx, y, w, 1);
  }
}

export function pocketBook(c, x, y, edition, p) {
  const a = p.reading, cloth = a.cloth[edition.cloth];
  for (const d of [-1, 1]) {
    line(c, x, y - 7, x + d * 13, y - 10, a.dark, 15);
    line(c, x, y - 7, x + d * 12, y - 10, a.foil.w, 2);
    line(c, x, y - 5, x + d * 12, y - 8, cloth[1], 12);
    R(c, x + d * 13 - 1, y - 5, 3, 3, p.tuxedo.w);
  }
  R(c, x, y - 5, 1, 12, cloth[3]);
  R(c, x - 8, y - 1, 4, 1, a.foil.g);
  stamp(c, x + 6, y - 1, edition.emblem, a);
}
