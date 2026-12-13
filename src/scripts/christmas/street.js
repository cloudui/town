// The cocoa counter, the visitor's mittens and warm air in the winter street.
import { R } from "../pixel.js";
import { cream, ink, oval, spriteGrid } from "../harbor/pixels.js";

export function counter(c, p) {
  const { fir, red, cocoa } = p.winter;
  for (const [x, y, color] of [[278, 155, fir], [265, 161, red]]) {
    oval(c, x, y, 6, 2, p.reading.shade);
    spriteGrid(c, x - 5, y - 11, [
      ".....ww......",
      "..ww.wdww....",
      ".kddcccdck...",
      "kwcccccccwk..",
      "khwwwwwwwhkk.",
      "khRRRwRRRrkrk",
      "khRRwwwRRrkwk",
      "khRRRwRRRrkrk",
      ".khRRRRRrkkk.",
      ".krrrrrrrk...",
      "..kkkkkkk....",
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

function steam(c, x, y, t, height) {
  for (let i = 0; i < height; i++) {
    const phase = i * 0.65 - t / 430 + x;
    c.globalAlpha = (0.54 + 0.2 * Math.sin(phase)) * (1 - i / height);
    R(c, x + Math.round(1.3 * Math.sin(phase)), y - i, i % 3 ? 1 : 2, 1, cream);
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
    steam(c, 265, 149, t, 9);
    steam(c, 278, 143, t, 7);
  }
  if (!custom("visitor")) steam(c, 340, 245, t, 9); // rises from the cocoa in the code-drawn figure's hands
  c.globalAlpha = 1;
}
