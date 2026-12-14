// Cast enamel, brass, and the snow that settles on both little roofs.
import { R, rng } from "../pixel.js";
import { ink, oval } from "../harbor/pixels.js";

export function plate(c, x, y, w, h, color, cut = 2) {
  R(c, x, y + cut, w, h - 2 * cut, color);
  for (let i = 0; i < cut; i++) {
    const d = cut - i;
    R(c, x + d, y + i, w - d * 2, 1, color);
    R(c, x + d, y + h - 1 - i, w - d * 2, 1, color);
  }
}

export function enamel(c, p, x, y, w, h, cut = 4) {
  const red = p.kiosk.enamel;
  plate(c, x, y, w, h, ink, cut);
  plate(c, x + 1, y + 1, w - 2, h - 3, red[1], cut - 1);
  plate(c, x + 2, y + 1, w - 4, h - 5, red[4], cut - 1);
  plate(c, x + 2, y + 3, w - 4, h - 7, red[3], cut - 1);
  R(c, x + cut, y + 1, w - 2 * cut, 1, red[5]);
  R(c, x + cut, y + h - 5, w - 2 * cut, 1, red[2]);
  R(c, x + 3, y + cut, 2, h - 2 * cut, red[4]);
  R(c, x + w - 5, y + cut, 3, h - 2 * cut, red[2]);
}

export function stud(c, p, x, y) {
  const gold = p.reading.brass;
  oval(c, x, y + 1, 2, 2, ink);
  oval(c, x, y, 2, 2, gold[1]);
  oval(c, x, y, 1, 1, gold[3]);
  R(c, x - 1, y - 1, 2, 1, gold[4]);
}

export function snowcap(c, p, x, y, width) {
  const rand = rng(width);
  const snow = p.winter.snow;
  for (let i = 0; i < width; i++) {
    const at = x + i;
    const height = Math.round(3 + 0.95 * Math.cos(i / 8) + 0.65 * Math.sin(i / 3) + rand() * 0.6);
    const drip = Math.max(0, Math.round(6 * Math.cos(i / 4) + 2 * Math.sin(i / 8) - 4));
    R(c, at, y - height, 1, height + drip + 3, p.reading.shadow);
    R(c, at, y - height, 1, height + drip + 1, snow[1]);
    R(c, at, y - height, 1, height + drip, snow[3]);
    R(c, at, y - height, 1, 1 + Math.floor(rand() * 2), snow[4]);
  }
}

// Narrow peppermint twists on the two jambs. Keep the same cast shadow and
// specular edge through the red and white bands so they read as round posts.
export function peppermint(c, p, x, top, bottom) {
  const { red } = p.winter, { cane } = p.kiosk;
  R(c, x - 1, top, 10, bottom - top, p.reading.shadow);
  for (const [i, shade] of [1, 2, 3, 2, 2, 1, 0, 0].entries()) {
    for (let y = top; y < bottom; y++) {
      const color = (y - top + i) % 18 < 9 ? red : cane;
      R(c, x + i, y, 1, 1, color[shade]);
    }
  }
  for (const y of [top, bottom - 5]) {
    R(c, x - 1, y, 10, 5, ink);
    R(c, x - 1, y + 1, 10, 3, p.reading.brass[1]);
    R(c, x, y + 1, 8, 1, p.reading.brass[3]);
    R(c, x + 1, y + 1, 2, 2, p.reading.brass[4]);
  }
}

// A stripe widens from the back seam to the scalloped hem. Keep the seam
// positions shared so no sky shows through between two pieces of fabric.
export function canopy(c, p, x, y, width, rise, count, fabric) {
  const inset = Math.round(rise * .72);
  for (let j = 0; j <= rise; j++) {
    const dx = Math.round(inset * (1 - j / rise));
    const at = i => x + dx + Math.round(i * (width - 2 * dx) / count);
    R(c, at(0), y + j, width - 2 * dx, 1, ink);
    if (!j) continue;
    for (let i = 0; i < count; i++) {
      const left = at(i) + (i === 0 ? 1 : 0);
      const w = at(i + 1) - left - (i === count - 1 ? 1 : 0);
      R(c, left, y + j, w, 1, fabric[i % 2]);
      R(c, left, y + j, 1, 1, p.reading.gleam);
      R(c, left + w - 2, y + j, 2, 1, p.reading.dim);
    }
    if (j === 1 || j === rise) R(c, at(0) + 1, y + j, width - 2 * dx - 2, 1, p.reading.gleam);
  }
  for (let i = 0; i < width; i++) {
    const pos = (i + .5) * count / width;
    const stripe = Math.floor(pos) % 2;
    const drop = 3 + Math.round(Math.sqrt(1 - (2 * (pos % 1) - 1) ** 2) * rise * .25);
    R(c, x + i, y + rise + 1, 1, drop + 2, ink);
    if (i === 0 || i === width - 1) continue;
    R(c, x + i, y + rise + 1, 1, drop, fabric[stripe + 2]);
    R(c, x + i, y + rise + drop, 1, 1, fabric[stripe]);
  }
}
