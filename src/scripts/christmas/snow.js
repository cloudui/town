// Settled snow follows the surfaces beneath it. Airborne flakes use a separate seed.
import { R, rng } from "../pixel.js";
import { line, oval, poly } from "../harbor/pixels.js";

export function snowRoof(c, p, x, y, w, d, rise) {
  const r = rng(x + 1225);
  const s = p.winter.snow, half = d / 2, high = half / 2 + rise;
  const ridge = x - half, top = y - high;
  line(c, x - d, y - half - 1, ridge, top - 3, s[1], 4);
  line(c, x - d, y - half - 1, ridge, top - 3, s[3], 2);
  for (let k = 0; k <= w; k++) {
    const dy = k >> 1;
    const depth = 7 + Math.round(3 * Math.cos(k * 0.3) + 6 * Math.sin(k * 0.13) ** 2 + r() * 2);
    // Leave the middle courses of colored tiles exposed.
    for (let j = -4; j <= depth; j++) {
      const a = ridge + k + Math.round((Math.max(0, j) * half) / high);
      R(c, a, top + j - dy, 1, 2, s[j === depth ? 1 : j < -1 ? 4 : j < 4 ? 3 : 2]);
    }
    const hem = Math.round(2 + 3 * Math.sin(k / 4) ** 2 + r());
    R(c, x + k, y - dy - hem, 1, hem + 3 + (r() < 0.12 ? 2 : 0), s[1]);
    R(c, x + k, y - dy - hem, 1, hem + 1, s[3]);
    R(c, x + k, y - dy - hem, 1, 2, s[4]);
    if (r() < 0.22) R(c, x + k - 3, y - dy - hem - 2, 3, 1, s[2]);
  }
  line(c, ridge, top - 3, x, y - 1, s[1], 4);
  line(c, ridge, top - 3, x, y - 1, s[3], 2);
}

export function dormerSnow(c, p, x, y) {
  const s = p.winter.snow;
  poly(c, [[x - 13,y - 21],[x - 6,y - 30],[x + 6,y - 24],[x - 1,y - 15]], s[2]);
  line(c, x - 1, y - 15, x + 6, y - 25, s[3], 2);
  line(c, x + 6, y - 25, x + 14, y - 22, s[4], 2);
  line(c, x, y - 1, x + 13, y - 7, s[3], 2);
}

export function frostedLeaves(c, p, x, y, size, seed) {
  const s = p.winter.snow, r = rng(seed + 101);
  for (let i = 0; i < size; i++) {
    const dx = Math.round((r() - 0.5) * size * 1.78);
    const dy = Math.round(size * (0.39 + 0.37 * r() - 0.45 * (dx / size) ** 2));
    const radius = Math.min(5, Math.ceil(size * 0.23));
    oval(c, x + dx, y - dy, radius, 2, s[1]);
    oval(c, x + dx, y - dy - 1, radius, 1, s[dx < -2 ? 2 : 3]);
    R(c, x + dx, y - dy - 3, 3, 1, s[dx > 0 ? 4 : 2]);
  }
}

export function snowLane(c, p, start) {
  const r = rng(196), s = p.winter.snow;
  const drifts = p.day ? [s[1], s[2]] : [s[0], s[1]];
  // Banks along both sides of the footpath, thinner where people walk.
  for (let x = start; x <= 410; x++) {
    const y = 326 - (x >> 1);
    const a = Math.round(9 + 4 * Math.sin(x / 12) + 2 * r());
    const b = Math.round(35 + 6 * Math.sin(x / 19) + 3 * r());
    R(c, x, y - a, 1, a, drifts[0]);
    R(c, x, y - a + 2, 1, a - 2, drifts[1]);
    R(c, x, y - b - 150, 1, 150, drifts[0]);
    R(c, x, y - b - 150, 1, 148, drifts[1]);
    if (r() < 0.35) R(c, x, y - a - Math.floor(r() * 13), 4, 1, drifts[1]);
  }
  for (let i = 0; i < 40; i++) {
    const x = 43 + i * 8, y = 326 - (x >> 1) - Math.round(12 + 5 * Math.cos(x / 19)) + (i % 2) * 4;
    line(c, x, y, x + 3, y - 1, s[0], 2);
    R(c, x - 2, y + 1, 1, 1, s[0]);
  }
}

export function snowyPier(c, p) {
  const r = rng(404), s = p.winter.snow;
  for (let i = 0; i < 120; i++) {
    const bank = Math.floor(4 + 3 * Math.cos(i / 8) + r() * 3);
    const y = 221 + (i >> 1);
    R(c, 208 + i, y - bank, 1, bank + 2, s[2]);
    R(c, 208 + i, y - bank, 1, bank, s[3]);
    R(c, 276 + i, y - 34, 1, 3 + Math.floor(r() * 3), s[2]);
    if (r() < 0.27) R(c, 208 + i, y - bank - 3, 3, 1, s[3]);
  }
  line(c, 329, 281, 395, 248, s[2], 2);
  // A succession of little paw prints leading to the bench.
  for (let i = 0; i < 9; i++) {
    const x = 261 + i * 8, y = 221 + i * 4 - (i % 2 ? 4 : 0);
    R(c, x, y, 2, 2, s[4]);
    R(c, x + 1, y - 2, 1, 1, s[4]);
    R(c, x + 3, y - 1, 1, 1, s[4]);
  }
}

let flakes = [];
export function seedSnow(w, h) {
  const r = rng(247);
  flakes = Array.from({ length: Math.floor(w * h / 445) }, () => ({
    x: r() * w, y: r() * h, phase: r() * 6.28, depth: r(),
  }));
}

export function snowfall(c, w, h, p, t) {
  for (const { x, y, phase, depth } of flakes) {
    const u = Math.floor((x + w + Math.sin(phase + t / 1500) * 6 - (t * 0.004 % w)) % w);
    const v = Math.floor((y + t * (0.009 + depth * 0.018)) % h);
    c.globalAlpha = 0.38 + depth * 0.61;
    R(c, u, v, depth > 0.67 ? 2 : 1, depth > 0.9 ? 2 : 1, p.winter.frost);
    if (depth > 0.95) {
      R(c, u - 1, v, 4, 1, p.winter.frost);
      R(c, u, v - 1, 1, 4, p.winter.frost);
    }
  }
  c.globalAlpha = 1;
}
