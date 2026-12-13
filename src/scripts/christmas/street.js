// Winter street furniture, shop signs, cocoa and warm air.
import { R } from "../pixel.js";
import { block, cream, ink, line, oval, poly, spriteGrid } from "../harbor/pixels.js";

// Make room above the cups. The parasol, its lights and its hit mask move together.
export const canopyLift = 9;

export function winterBench(c, p) {
  const { snow } = p.winter;
  const [iron, shine] = p.lantern;
  const [shadow, wood, edge] = p.winter.bench;
  // The seat and back run parallel to the outer rail. The visitor's shoes
  // hang just past the front lip, looking out across the end of the pier.
  const shift = p.day ? 6 : 0;
  poly(c, [[317 - shift, 265], [352 - shift, 247], [364, 253], [329, 271]], p.reading.shade);
  for (const [x, y] of [[332, 258], [360, 244]]) {
    for (const dx of [-8, 0]) {
      const base = y + 10 + dx / 2;
      oval(c, x + dx, base, 4, 1, p.reading.shadow);
      R(c, x + dx - 1, base - 11, 3, 11, ink);
      R(c, x + dx, base - 10, 1, 9, shine);
      R(c, x + dx - 2, base - 2, 5, 2, iron);
    }
    R(c, x - 9, y - 21, 3, 16, ink);
    R(c, x - 8, y - 20, 1, 14, shine);
  }
  block(c, 328, 260, 36, 10, 3, wood, shadow, edge);
  line(c, 328, 257, 363, 240, p.winter.gold[2]);
  line(c, 323, 255, 359, 237, shadow);
  line(c, 328, 260, 363, 243, ink);
  // A narrow gap between the two slats exposes the planks behind the seat.
  for (const y of [240, 246]) {
    line(c, 318, y, 353, y - 17, ink, 5);
    line(c, 319, y + 1, 352, y - 15, wood, 3);
    line(c, 319, y + 1, 352, y - 15, edge);
    for (const x of [324, 352]) R(c, x, y - ((x - 318) >> 1) + 2, 1, 1, shadow);
  }
  line(c, 318, 239, 352, 222, snow[1], 2);
  line(c, 318, 238, 352, 221, snow[3], 2);
  line(c, 319, 237, 325, 234, snow[4], 2);
  oval(c, 343, 246, 9, 3, p.reading.shade);
}

export function cameraSign(c, p) {
  // Raised viewfinder, shutter and a blue glass lens with a white catchlight.
  for (const [x, y] of [[147, 174], [156, 172]]) oval(c, x, y, 3, 1, p.winter.snow[1]);
  spriteGrid(c, 139, 153, [
    ".......kkkkkkkk........",
    "..kkk.kwwwwwwwwk.......",
    "..krkkwwkkkkkkwwkkkkk..",
    ".kkkkwwwkggggkwwwwwwwk.",
    "kwwwwwwwkkkkkkwwwwwwwwk",
    "kwdddddkkkkkkkkddkrrkdk",
    "kbbbbbkwwwwwwwwkbbbbbbk",
    "kbssbkwwkkkkkkwwkbbbbbk",
    "kbssbkwkkwwggkkwkbbbbbk",
    "kbssbkwkkwgggkkwkbbbbbk",
    "kbssbkwkkggbbkkwkbbbbbk",
    "kbssbkddkkkkkkddkbbbbbk",
    "kbbbbbkddddddddkbbbbbbk",
    "kddddddkkkkkkkkdddddddk",
    ".kkkkkkkkkkkkkkkkkkkkk.",
  ], { k: ink, w: cream, d: p.reading.pages[2], r: p.winter.red[2], b: p.slate[0], s: p.slate[2], g: p.jade[4] });
}

export function cocoaSign(c, p) {
  // Like the library sign, the little enamel plate faces the viewer.
  spriteGrid(c, 267, 155, [
    ".kkkkkkkkkkkkkk.",
    "kyyyyyyyyyyyyyyk",
    "kybbbwbbwbbbbbyk",
    "kybbwbbwbbbbbbyk",
    "kybbbwbbwbbbbbyk",
    "kybbbbbbbbbbbbyk",
    "kybwwwwwwwbbbbyk",
    "kybwwwwwwwwwwbyk",
    "kybwwwwwwwbbwbyk",
    "kybwwwwwwwbbwbyk",
    "kybbwwwwwwwwwbyk",
    "kybbbwwwwbbbbbyk",
    "kyyyyyyyyyyyyyyk",
    ".kkkkkkkkkkkkkk.",
  ], { k: ink, b: p.winter.red[0], y: p.winter.gold[1], w: cream });
}

// Centers are local to the cart. Steam is painted later in map coordinates.
const mugs = [[277, 150, "fir"], [264, 156, "red"]];
const wisps = mugs.map(([x, y]) => [x + 6, y + 3 - 12]);

export function overSteam(x, y) {
  return wisps.some(([u, v]) => Math.abs(x - u) <= 4 && y >= v - 10 && y <= v + 1);
}

export function counter(c, p) {
  const { cocoa } = p.winter;
  for (const [x, y, name] of mugs) {
    const color = p.winter[name];
    oval(c, x, y, 6, 2, p.reading.shade);
    spriteGrid(c, x - 5, y - 11, [
      "..kkk.wwkk.....",
      ".kwcccdwcck....",
      "kccwwccccwwk...",
      "kwwwwwwwwwwkkk.",
      "khRRRRRRRrrkRrk",
      "khRRwRwRRrrk..r",
      "khRRwwwRRrrk..r",
      "khRRRwRRRrrkrrk",
      ".khRRRRRrrkkk..",
      ".krrrrrrrrk....",
      "..kkkkkkkk.....",
    ], { k: ink, w: cream, d: p.reading.pages[2], c: cocoa, r: color[1], R: color[2], h: color[3] });
  }
}

export function mittens(c, p) {
  const { fir, red, cocoa } = p.winter;
  spriteGrid(c, 337, 246, [
    "...ww..ww....",
    "..wccccccwkk.",
    "..wwwwwwwwkrk",
    ".ggRrrrRgggrk",
    "glggRwrgglgk.",
    ".glgRrrglgg..",
    "..kkrrrkkk...",
    "....kkk......",
  ], { k: ink, w: cream, c: cocoa, g: fir[1], l: fir[4], R: red[2], r: red[1] });
}

function steam(c, p, x, y, t, height) {
  for (let i = 0; i < height; i++) {
    const phase = i * 0.58 - t / 340 + x;
    const u = x + Math.round(1.3 * Math.sin(phase));
    const opacity = (1 - (i / height) ** 2) * (0.8 + 0.2 * Math.cos(phase));
    c.globalAlpha = opacity * 0.52;
    R(c, u + 1, y - i, 2, 1, p.winter.melt);
    c.globalAlpha = opacity;
    R(c, u, y - i, i > height - 3 ? 1 : 2, 1, p.winter.frost);
  }
}

function smoke(c, p, x, y, t) {
  for (let i = 0; i < 11; i++) {
    const k = (t / 4400 + i / 11) % 1;
    const size = Math.floor(2 + k * 6);
    const u = x - Math.round(26 * k * k + 2 * Math.sin(k * 12 + t / 940));
    const v = y - Math.round(36 * k);
    c.globalAlpha = 0.38 * (1 - k);
    oval(c, u, v, size + 1, size, p.winter.smoke);
  }
}

export function warmAir(c, p, t, custom) {
  if (!custom("shop")) {
    smoke(c, p, 309, 9, t);
    smoke(c, p, 322, 11, t + 1550);
  }
  if (!custom("library")) smoke(c, p, 181, 29, t + 2100);
  if (!custom("cart")) {
    for (const [x, y] of wisps) steam(c, p, x, y, t, 10);
  }
  if (!custom("visitor")) steam(c, p, 340, 245, t, 9);
  c.globalAlpha = 1;
}
