// The same strands supply the painted bulbs and the burst when the star is pressed.
import { R } from "../pixel.js";
import { cream, light, ink } from "../harbor/pixels.js";
import { reduceMQ } from "../state.js";
import { pierFir, starY, trimFir } from "./tree.js";
import { canopyLift } from "./street.js";

let bulbs = [], start = -Infinity, steady = false, hasTree;
export const lanterns = [[64,75], [95,227], [181,197], [321,122], [391,85], [243,222], [321,260], [388,234], [462,42]];

export function twinkle() {
  steady = reduceMQ.matches && !steady;
  start = reduceMQ.matches ? -Infinity : performance.now();
}

function sparkle(c, x, y, r) {
  R(c, x - r, y, 2 * r + 1, 1, cream);
  R(c, x, y - r, 1, 2 * r + 1, cream);
}

export function animateLights(c, t, still) {
  const age = t - start;
  if (still ? !steady : age < 0 || age > 2250) return;
  // Three gentle peaks on a common clock. A still view toggles a single bright frame.
  const strength = still ? 1 : Math.sin(Math.PI * age / 750) ** 2;
  c.save();
  c.globalAlpha = strength;
  for (const [u, v, color] of bulbs) {
    light(c, u, v, 9, 9, color, 0.58);
    sparkle(c, u, v, 2);
  }
  if (hasTree) {
    light(c, pierFir.x, starY, 30, 30, cream, 0.6);
    sparkle(c, pierFir.x, starY, 11);
  }
  c.restore();
}

export function bulb(c, p, x, y, index) {
  const color = p.winter.bulbs[index];
  R(c, x - 1, y - 1, 3, 3, ink);
  R(c, x - 1, y - 1, 3, 2, color);
  R(c, x, y, 1, 2, color);
  R(c, x, y - 1, 1, 1, cream);
  if (!p.day) light(c, x, y, 6, 6, color, 0.41);
}

// Hang boughs between hooks. The sloped runs follow the roof or railing beneath.
export function garland(c, p, x, y, length, slope, span, hang) {
  const { fir } = p.winter;
  for (let i = 0; i <= length; i++) {
    const t = (i % span) / span;
    const u = x + i, v = y + slope * (i >> 1) + Math.round(12 * t * (1 - t));
    R(c, u, v, 1, 3, fir[0]);
    R(c, u, v - (i % 3 === 0 ? 1 : 0), 1, 2, fir[2 + (i % 3)]);
    if (i % 8 === 4) hang(u, v + 3, (Math.floor(i / 8) + y) % 6);
  }
}

export function harborLights(c, p, custom) {
  bulbs = [];
  function hang(x, y, i) {
    bulbs.push([x, y, p.winter.bulbs[i]]);
    bulb(c, p, x, y, i);
  }
  for (const [id, x, y, w, span] of [
    ["mall", 46, 187, 91, 30],
    ["library", 182, 111, 78, 26],
    ["shop", 309, 79, 55, 28],
    ["booth", 156, 186, 22, 22],
  ]) if (!custom(id)) garland(c, p, x, y, w, -1, span, hang);
  if (!custom("lighthouse")) garland(c, p, 452, 52, 20, 0, 20, hang);
  // Tiny festoons along both visible sides of the cabin roof.
  for (const [x, y, w, slope] of [[347, 169, 28, 1], [375, 183, 20, -1]]) {
    for (let i = 0; i <= w; i++) {
      const v = y + slope * (i >> 1) + Math.round(2 * Math.sin(i * Math.PI / w));
      R(c, x + i, v, 1, 1, ink);
      if (i % 7 === 2) hang(x + i, v + 1, (x + i) % 6);
    }
  }
  garland(c, p, 210, 214, 56, 1, 24, hang);
  garland(c, p, 287, 253, 36, 1, 24, hang);
  if (!custom("cart")) {
    for (let i = -3; i <= 3; i++) {
      const angle = i * Math.PI / 8;
      hang(266 + Math.round(27 * Math.sin(angle)), 138 - canopyLift + Math.round(6 * Math.cos(angle)), (i + 3) % 6);
    }
  }
  hasTree = !custom("tree");
  if (hasTree) {
    const { x, y } = pierFir;
    trimFir(pierFir, (u, v, i) => R(c, u, v, 1, 1, p.winter.gold[i % 2 ? 1 : 3]), hang);
    light(c, x, starY, 16, 16, p.winter.gold[2], p.day ? 0.1 : 0.26);
    if (!p.day) light(c, x, y, 32, 13, p.winter.gold[1], 0.23);
  }
  for (const [x, y] of lanterns) {
    bulbs.push([x, y, p.winter.gold[2]]);
  }
  if (!p.day) {
    for (const [id, windows] of [
      ["mall", [[55, 193], [67, 187], [85, 178], [115, 163], [127, 157]]],
      ["library", [[142, 114], [186, 125], [203, 117], [244, 96], [217, 75]]],
      ["shop", [[283, 83], [311, 88], [325, 81]]],
    ]) {
      if (!custom(id)) for (const [x, y] of windows) bulbs.push([x, y, p.winter.gold[2]]);
    }
  }
}
