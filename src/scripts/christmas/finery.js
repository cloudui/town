// Hand-drawn winter clothes, wreaths and the snowman outside Kernel works.
import { R } from "../pixel.js";
import { ink, cream, line, oval, spriteGrid } from "../harbor/pixels.js";

function cloth(p) {
  const { red, fir, snow, gold } = p.winter;
  return {
    k: ink, b: red[0], r: red[1], R: red[2], h: red[3],
    d: snow[2], w: cream, g: fir[2], l: fir[4], y: gold[2],
  };
}

const cap = [
  ".......bbbb....",
  ".....bbRhRRb...",
  "....bRhRRrrrb..",
  "...bRhRRrrbrrb.",
  "..bRhRRrrrbbwb.",
  "..bRRRrrrrbwwwb",
  ".kwwwwwwwwwkdk.",
  ".kwwwwwwwwwk...",
  "..kdddddddk....",
];
const velvetCap = [
  "..........bbbbb.....",
  "........bbRRRRRbb...",
  ".......bRhRRRRrrrb..",
  "......bRhRRRrrbrrb..",
  ".....bRhRRRrrrbbrrb.",
  "....bRhRRRRrrrbkwwk.",
  "...bRhRRRRrrrrkwwwwk",
  "...bRRRRRrrrrrbkwwk.",
  "..kwwwwwwwwwwwwkdk..",
  "..kwwwwwwwwwwwwk....",
  "..kddddddddddddk....",
  "...kkkkkkkkkkkk.....",
];

export function santaHat(c, p, x, y, small = false) {
  spriteGrid(c, x + (small ? 0 : 1), y - (small ? 6 : 7), small ? cap : velvetCap, cloth(p));
}

export function scarf(c, p) {
  spriteGrid(c, 328, 243, [
    ".........bb......bb.",
    "....bbbbbrRbbbbbRb..",
    "..bbRRhrRRRRRhhRRb..",
    "bbrrRwwRRrrrrrrrb...",
    "..bwwrrrb.bbbbbb....",
    "..brrb..............",
    ".bbrb...............",
  ], cloth(p));
}

export function wreath(c, p, x, y) {
  spriteGrid(c, x - 6, y - 7, [
    "....kk.kk....",
    "..kkllglgkk..",
    ".kglRgglyggk.",
    ".klggkkkgllk.",
    "klggk...kgRgk",
    "kgRk.....kglk",
    ".glk.....klg.",
    "klgk.....kygk",
    "kyggk...kglgk",
    ".kgllkkkgRgk.",
    ".kggRggllggk.",
    "..bbbrgrbbb..",
    "..bRRRyRRRb..",
    "..brbrRrbrb..",
    "....rr.rr....",
  ], cloth(p));
}

export function snowman(c, p, x, y) {
  const { red, snow, gold } = p.winter;
  oval(c, x - (p.day ? 6 : 0), y, 14, 4, p.reading.shadow);
  oval(c, x, y - 1, 12, 4, snow[1]);
  oval(c, x, y - 2, 12, 3, snow[3]);
  for (const d of [-1, 1]) {
    line(c, x + 6 * d, y - 12, x + d * 15, y - 20, ink, 2);
    line(c, x + d * 12, y - 17, x + d * 12, y - 21, ink);
  }
  for (const [v, w] of [[-10, 10], [-24, 8]]) {
    oval(c, x, y + v, w, w, snow[0]);
    oval(c, x, y + v - 1, w - 1, w - 1, snow[2]);
    oval(c, x + 1, y + v - 2, w - 2, w - 2, snow[3]);
    oval(c, x + 3, y + v - 3, w - 5, w - 5, snow[4]);
  }
  for (const v of [-13, -9, -5]) R(c, x - 3, y + v, 2, 2, ink);
  for (const u of [-5, 1]) R(c, x + u, y - 26, 2, 2, ink);
  line(c, x - 8, y - 22, x - 2, y - 23, gold[0], 2);
  line(c, x - 7, y - 22, x - 2, y - 23, gold[1]);
  R(c, x - 7, y - 19, 15, 4, red[1]);
  R(c, x - 6, y - 19, 14, 2, red[2]);
  R(c, x + 3, y - 18, 4, 10, red[2]);
  for (const v of [-16, -11]) R(c, x + 3, y + v, 4, 1, cream);
  oval(c, x + 1, y - 30, 9, 2, ink);
  R(c, x - 4, y - 38, 11, 8, ink);
  R(c, x - 4, y - 33, 11, 2, red[2]);
  R(c, x - 3, y - 39, 10, 2, snow[3]);
}

// A smaller snow sculpture beside the snowman's left arm.
export function snowCat(c, p, x, y) {
  const { snow, red } = p.winter;
  oval(c, x, y, 9, 3, p.reading.shade);
  oval(c, x, y - 1, 8, 2, snow[2]);
  spriteGrid(c, x - 6, y - 17, [
    ".dd.......dd...",
    ".dwd.....dwd...",
    ".dwwdddddwld...",
    ".dwwwwwwwlld...",
    "dwwwwwwwwwlld..",
    "dwwkwwwwwkwld..",
    "dwwwwwrwwwlld..",
    ".dlwwwwwwlld...",
    "..ddllllldd....",
    "..rRRRRRRRr....",
    "..dllwwwwld..d.",
    ".dllwwwwwlld.dw",
    ".dllwwwwwlld.dw",
    ".dllwwwwwlldldw",
    "..dllwwwwlldld.",
    "...ddddddddd...",
  ], { d: snow[0], l: snow[2], w: snow[4], k: ink, r: red[1], R: red[2] });
}
