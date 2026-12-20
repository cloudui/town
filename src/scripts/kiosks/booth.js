// A curtained booth. Each line follows a row of real prints hanging from wooden pegs.
import { R, rng } from "../pixel.js";
import { cream, ink, light, line, oval, pick, spriteGrid } from "../harbor/pixels.js";
import { gingerCoat, sittingCat } from "../harbor/cat.js";
import { plant, trim, vine, wood } from "../office/furniture.js";
import { christmas } from "../season.js";
import { indoorGarland, indoorTree, roomBulb } from "../christmas/rooms.js";
import { enamel, peppermint, plate, snowcap, stud } from "./fittings.js";

function camera(c, p, x, y) {
  const metal = p.slate, gold = p.reading.brass;
  plate(c, x - 17, y + 1, 9, 6, ink);
  R(c, x - 16, y + 2, 7, 3, p.winter.red[2]);
  R(c, x - 15, y + 2, 5, 1, p.winter.red[3]);
  plate(c, x - 9, y, 18, 7, ink);
  plate(c, x - 8, y + 1, 16, 6, cream);
  trim(c, x - 5, y + 2, 10, 4, p.jade[1], p.jade[4]);
  plate(c, x - 21, y + 5, 43, 23, ink, 3);
  plate(c, x - 20, y + 6, 41, 20, cream, 2);
  R(c, x - 20, y + 10, 41, 14, metal[0]);
  R(c, x - 19, y + 11, 4, 12, ink);
  for (const u of [-19, -17]) R(c, x + u, y + 11, 1, 11, metal[2]);
  R(c, x + 12, y + 7, 6, 2, p.winter.red[1]);
  R(c, x + 13, y + 7, 2, 1, p.winter.red[3]);
  for (const [r, color] of [ink, gold[2], cream, metal[1], ink, p.jade[1], p.jade[0], ink].entries()) {
    oval(c, x, y + 16, 11 - r, 11 - r, color);
  }
  R(c, x - 4, y + 12, 3, 3, p.jade[4]);
  R(c, x - 4, y + 12, 2, 2, cream);
  R(c, x + 2, y + 18, 2, 1, p.jade[3]);
}

// In daylight these are opaque bulbs in brass sockets. At night the warm
// bulbs take turns brightening as a highlight travels around the sign.
function socket(c, p, x, y) {
  const { brass, lamp } = p.reading;
  oval(c, x, y, 2, 2, p.kiosk.enamel[1]);
  oval(c, x, y, 1, 1, p.day ? brass[2] : brass[3]);
  R(c, x, y - 1, 1, p.day ? 1 : 2, cream);
  if (!p.day) light(c, x, y, 6, 6, lamp, 0.42);
}

export function marqueeLights(c, { w, p }, time) {
  const step = Math.floor(time / 260) % 13;
  // Opposite points on the loop lie on opposite edges of the sign.
  for (const sign of [-1, 1]) {
    const x = w / 2 + sign * (step < 11 ? (step - 5) * 11 : 60);
    const y = step < 11 ? (sign > 0 ? 28 : 53) : 40 + sign * (step === 11 ? -4 : 4);
    light(c, x, y, 12, 10, p.reading.lamp, 0.43);
    R(c, x - 1, y - 1, 3, 3, cream);
  }
}

function marquee(c, scene) {
  const { w, p, lights } = scene;
  const mid = w / 2, a = p.reading, red = p.kiosk.enamel;
  enamel(c, p, 2, 29, w - 4, 25, 6);
  for (const y of [34, 47]) {
    R(c, 9, y, w - 18, 2, red[1]);
    R(c, 10, y, w - 20, 1, a.brass[3]);
  }
  for (const x of [16, w - 16]) stud(c, p, x, 41);
  if (christmas) {
    snowcap(c, p, 9, 30, w - 18);
    indoorGarland(c, p, 7, 48, w - 14, lights, mid);
  }
  camera(c, p, mid, 1);
  for (const [offset, color] of [ink, a.brass[1], a.brass[3], red[1], red[2]].entries()) {
    plate(c, mid - 65 + offset, 24 + offset, 130 - offset * 2, 34 - offset * 2, color, 7 - offset);
  }
  plate(c, mid - 54, 31, 108, 20, a.dark, 3);
  R(c, mid - 51, 50, 102, 1, a.brass[1]);
  for (const y of [28, 53]) for (let i = -5; i <= 5; i++) socket(c, p, mid + i * 11, y);
  for (const x of [mid - 60, mid + 60]) for (const y of [36, 44]) socket(c, p, x, y);
}

// Trace every fold into the tie-back, then let the hem flare back out.
function curtain(c, p, x, y, width, height, dir) {
  const velvet = p.kiosk.curtain, gold = p.reading.brass;
  const tie = Math.round(height * 0.54);
  const narrow = Math.floor(width * 0.42);
  c.save();
  c.translate(x, y);
  if (dir < 0) c.scale(-1, 1);
  for (let j = 0; j < height; j++) {
    const t = j < tie ? 1 - j / tie : (j - tie) / (height - tie);
    const span = narrow + Math.round((width - narrow) * Math.sin(1.52 * t) * (j < tie ? 1 : 0.79));
    R(c, 0, j, span + 6, 1, p.reading.shade);
    R(c, 0, j, span + 1, 1, ink);
    for (let i = 1; i < span; i++) {
      const fold = i / span * (width > 20 ? 4 : 2);
      const shade = Math.cos(fold * 6.28 + 0.35 * Math.sin(j / 21));
      const v = Math.round(2.25 + shade * 1.48 + i / span - (t < 0.13 ? 0.9 : 0));
      R(c, i, j, 1, 1, velvet[Math.max(0, v)]);
    }
    R(c, span - 1, j, 1, 1, velvet[5]);
    if (j > height - 9 && j < height - 6) R(c, 1, j, span - 1, 1, gold[2]);
  }
  // The night velvet has a crescent and a trail of embroidered stars.
  const stars = width > 20 ? [[9, 22], [23, 36], [10, 50]] : [[6, 31]];
  if (!p.day) {
    stars.push([7, tie - 22], [8, height - 25]);
    if (width > 20) {
      stars.push([18, height - 37], [15, tie - 42]);
      spriteGrid(c, 6, 29, [
        "....gg....", "..ggg.....", ".ggg......", ".gwg......", "ggwg......",
        "ggwgg.....", ".ggwgg...g", ".ggggggggg", "..ggggggg.", "....ggg...",
      ], { g: gold[2], w: gold[4] });
    }
  }
  for (const [u, v] of stars) {
    R(c, u, v - 3, 1, 7, gold[2]);
    R(c, u - 2, v, 5, 1, gold[3]);
    R(c, u, v - 1, 1, 3, gold[4]);
    if (!p.day) {
      R(c, u + 3, v - 7, 1, 1, gold[3]);
      R(c, u - 2, v + 6, 1, 1, gold[4]);
    }
  }
  line(c, 0, tie - 5, narrow, tie, ink, 7);
  line(c, 0, tie - 4, narrow, tie + 1, gold[1], 5);
  line(c, 0, tie - 4, narrow, tie + 1, gold[3], 2);
  line(c, narrow, tie + 2, narrow + 4, tie + 13, gold[1], 3);
  line(c, narrow, tie + 1, narrow + 4, tie + 12, gold[3], 2);
  for (const dx of [2, 4, 6]) R(c, narrow + dx, tie + 13, 2, 9, gold[2]);
  stud(c, p, narrow + 4, tie + 13);
  stud(c, p, narrow, tie + 1);
  c.restore();
}

// The counter reserves room for a strip to hang free below the machine.
const stripHeight = 39;
const overhang = stripHeight - 16;
export const feedMs = stripHeight * 30;

function gallery(c, scene, cols, rows) {
  const { p, w, h, lights } = scene;
  const panel = p.kiosk.panel;
  const rand = rng(601);
  const floor = h - overhang - 29;
  R(c, 9, 43, w - 18, floor - 43, panel[1]);
  for (let x = 16; x < w - 24; x += 15) {
    R(c, x, 46, 14, floor - 46, pick(rand, [panel[2], panel[2], panel[3]]));
    R(c, x, 46, 1, floor - 46, panel[3]);
    for (let j = 0; j < 18; j++) {
      R(c, x + 1 + Math.floor(rand() * 12), 52 + Math.floor(rand() * (floor - 70)), 1, 3 + Math.floor(rand() * 10), p.reading.dim);
    }
  }
  R(c, 9, 49, w - 18, 12, p.reading.shade);
  for (const [row, y] of rows.entries()) {
    const wire = x => y - (cols === 3 ? 9 : 7) + Math.round(9 * (1 - (2 * x / w - 1) ** 2) * (cols === 3 ? 1 : 0.55));
    light(c, w / 2, y + 6, w / 2, 98, p.reading.lamp, p.day ? 0.2 : 0.11);
    for (let x = 10; x < w - 10; x++) {
      R(c, x, wire(x) + 2, 1, 1, p.reading.shadow);
      R(c, x, wire(x), 1, 1, ink);
    }
    // Hang the bulbs between the prints so they stay clear of the paper.
    if (christmas) {
      const gaps = cols === 3 ? [151, 249] : [118];
      if (cols === 3 && row > 0) gaps.push(46, w - 46);
      for (const [i, x] of gaps.entries()) {
        const drop = 4 + Math.floor(rand() * 3);
        R(c, x, wire(x), 1, drop, ink);
        roomBulb(c, p, x, wire(x) + drop, (i + 2 * row) % 6, lights);
      }
    }
  }
  for (const d of [1, -1]) {
    const inset = cols === 3 ? 12 : 9;
    curtain(c, p, d === 1 ? inset : w - inset, 46, cols === 3 ? 44 : 14, floor - 46, d);
    const post = d === 1 ? 4 : w - 12;
    if (christmas) peppermint(c, p, post, 52, floor - 3);
    else {
      wood(c, post, 46, 8, floor - 39);
      trim(c, post + 1, 53, 5, floor - 56, panel[1], panel[4], panel[0]);
    }
  }
}

// A brief glint in the lens spills onto the brass above the sign.
export function flash(c, { w, p }, age) {
  if (age >= 260) return;
  const x = w / 2, y = 17;
  c.save();
  c.globalAlpha = (1 - age / 260) ** 2;
  light(c, x, y, 68, 55, p.reading.lamp, 0.72);
  light(c, x, y, 24, 24, cream, 1);
  R(c, x - 13, y, 27, 1, cream);
  R(c, x, y - 13, 1, 27, cream);
  oval(c, x, y, 5, 5, cream);
  c.restore();
}

// Each exposure is 19 × 16. Sitting side by side, she's one pixel shorter
// than the pier cat. She leans in for the wink on the second exposure.
function tuxedoPrint(c, x, y, p, close) {
  if (!close) {
    R(c, x + 1, y + 6, 1, 1, cream);
    R(c, x + 17, y + 3, 1, 1, cream);
    spriteGrid(c, x + 11, y + 9, [
      ".....kk", "....kbk", "....kbk", "...kbbk", "kkkbbk.", "bbbbk..", "kkkk...",
    ], p.tuxedo);
    spriteGrid(c, x + 2, y + 1, [
      ".kk.......kk.",
      ".kpk.....kpk.",
      ".kbpkkkkkpbk.",
      ".kbbbbbbbbbk.",
      "kbbbbbbbbbbbk",
      "kbbgbbbbbgbbk",
      "kbbgbbwbbgbbk",
      "kbbbbwpwbbbbk",
      ".kbbwwwwwbbk.",
      "..krrrrrrrk..",
      "..kbwwgwwbk..",
      ".kbbbwwwbbbk.",
      ".kbbbbwbbbbk.",
      "..kbwwkwwbk..",
      "...kkkkkkk...",
    ], p.tuxedo);
    return;
  }
  spriteGrid(c, x, y, [
    ".kk.........kk.",
    ".kpk.......kpk.",
    ".kbpkkkkkkkpbk.",
    ".kbbbbbbbbbbbk.",
    "kbbbbbbbbbbbbbk",
    "kbbbgbbbbbbbbbk",
    "kbbbgbbbbwwwbbk",
    "kbbbbbbwbbbbbbk",
    "kbbbbbwpwbbbbbk",
    ".kbbbwwwwwbbbk.",
    "..krrrrrrrrrk..",
    "..kbwwwgwwwbk..",
    ".kbbbwwwwwbbbk.",
    ".kbbbbwwwbbbbk.",
    ".kbbbbbwbbbbbbk",
    "kbbbbbbbbbbbbbk",
  ], p.tuxedo);
  spriteGrid(c, x + 14, y + 1, ["rr.rr", "rprrr", ".rrr.", "..r.."], { r: p.winter.red[3], p: cream });
}

// A polite pose, then a paw against the glass.
function gingerPrint(c, x, y, p, close) {
  const coat = gingerCoat(p.day);
  if (!close) {
    sittingCat(c, x + 2, y, p.day);
    spriteGrid(c, x + 13, y + 9, [
      "...ww", "...wy", "....y", "...yy", "..yy.", "yyy..",
    ], coat);
    R(c, x + 1, y + 7, 1, 1, cream);
    R(c, x + 16, y + 3, 1, 1, cream);
    return;
  }
  spriteGrid(c, x, y, [
    ".ooo........ooo....",
    ".oyoo......ooyo....",
    ".oywoooooooowyo....",
    ".oyywwwwwwwwyyo....",
    "oyyyywwywwwwyyyo...",
    "oywwwwwywwwwwwyo...",
    "oywwkwwywwkwwwwo...",
    "owwwkwwwwwkwwwwo...",
    "owwwwwwpwwwwwwwo...",
    ".oywwwwwwwwwwyo....",
    "..oywwwwwwwwyo.....",
    "...orrrrrrrro......",
    "..oywwwgwwwwyo.....",
    ".oyyywwwwwwwyyo....",
    ".oyyywwwwwwwyyo....",
    "oyyyywwwwwwwyyyo...",
  ], coat);
  spriteGrid(c, x + 10, y + 7, [
    "...ooo...", ".oowpwoo.", "owpwwwpwo", "owwwwwwwo", "owwpppwwo",
    ".owpppwo.", "..owwwo..", "..oyyyo..", ".oyyyyo..",
  ], coat);
}

// Keep both portraits clipped at the rollers as the paper advances.
export function printStrip(c, { w, h, p }, elapsed, ginger, drop = 0) {
  const x = w / 2 - 11, slot = h - overhang - 19;
  const length = Math.min(stripHeight, Math.floor(stripHeight * elapsed / feedMs));
  const y = slot + length - stripHeight;
  c.save();
  if (drop) c.translate(0, Math.round((h - slot) * drop ** 2));
  c.beginPath();
  c.rect(x, slot, 25, stripHeight + 2);
  c.clip();
  R(c, x + 2, y + 2, 23, stripHeight, p.reading.shadow);
  R(c, x, y, 23, stripHeight, p.kiosk.paper[3]);
  const portrait = ginger ? gingerPrint : tuxedoPrint;
  for (let i = 0; i < 2; i++) {
    const v = y + 2 + i * 18;
    R(c, x + 2, v, 19, 16, i ? p.jade[2] : p.slate[2]);
    portrait(c, x + 2, v, p, i === 1);
  }
  if (!drop) R(c, x, slot, 23, 2, p.reading.shade);
  c.restore();
}

function counter(c, scene, compact) {
  const { p, w, lights } = scene;
  const h = scene.h - overhang;
  const mid = w / 2, a = p.reading;
  enamel(c, p, 6, h - 33, w - 12, 29);
  wood(c, 2, h - 33, w - 4, 8);
  trim(c, 6, h - 26, w - 12, 4, a.brass[2], a.brass[3], a.brass[0]);
  for (const dx of [-1, 1]) {
    const x = dx < 0 ? 12 : mid + 39;
    const length = mid - 51;
    trim(c, x, h - 21, length, 13, a.dark, a.brass[1]);
    for (let u = x + 3; u < x + length - 5; u += 6) {
      for (const y of [h - 19, h - 12]) R(c, u, y, 3, 2, a.brass[2]);
    }
    for (let u = x + 3; u < x + length - 15; u += 15) R(c, u, h - 16, 13, 4, p.kiosk.panel[2]);
  }
  trim(c, mid - 36, h - 23, 72, 17, a.brass[2], a.brass[3], a.brass[0]);
  trim(c, mid - 31, h - 20, 62, 9, ink, a.brass[0], a.brass[3]);
  scene.cat = { x: w - (compact ? 44 : 49), feet: h - 30 };
  if (christmas) {
    indoorTree(c, p, compact ? 25 : 34, h - 30, compact ? 32 : 46, lights);
  } else plant(c, compact ? 24 : 32, h - 30);
}

export function booth(c, scene, cols, rows) {
  const { w, p } = scene;
  const h = scene.h - overhang;
  gallery(c, scene, cols, rows);
  // Let the recesses under the marquee and above the counter fall into shade.
  const wash = c.createLinearGradient(0, 49, 0, h - 31);
  wash.addColorStop(0, p.reading.shadow);
  wash.addColorStop(0.18, p.reading.dim);
  wash.addColorStop(0.68, "transparent");
  wash.addColorStop(1, p.reading.shade);
  R(c, 10, 49, w - 20, h - 80, wash);
  marquee(c, scene);
  for (const x of [w / 2 - 55, w / 2 + 55]) {
    light(c, x, 54, 56, 32, p.reading.lamp, p.day ? 0.04 : 0.34);
  }
  if (!christmas) for (const x of [15, w - 15]) vine(c, x, 50, 34);
  counter(c, scene, cols === 2);
  light(c, w / 2, h - 31, w / 3, 12, p.reading.glow, p.day ? 0.08 : 0.18);
  if (!p.day) {
    // The printer has a small lamp over the slot.
    R(c, w / 2 - 17, h - 21, 34, 1, p.reading.brass[4]);
    light(c, w / 2, h - 20, 34, 13, p.reading.lamp, 0.47);
  }
}
