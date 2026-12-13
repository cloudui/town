// Daylight on the water. The birds and petals only depend on the frame
// timestamp, so the reduced-motion view uses the same tableau at t = 0.
import { R, rng } from "../pixel.js";
import { christmas } from "../season.js";
import { cream, ink, oval, spriteGrid } from "./pixels.js";

const gull = [
  ".......ooo..",
  "......owwwo.",
  "......owokwyy",
  "...oooowwwo.",
  "oooddwwwwo..",
  ".oddddwwwo..",
  "..owwwwwo...",
  "...ooooo....",
  "....y.y.....",
];

const duck = [
  "............kkk...",
  "...........kgggk..",
  "...........kgkgk..",
  "...........kgggyyy",
  "...........kggk...",
  "kk.........kwwk...",
  ".kkkkkkkkkkkbbk...",
  "..ksssssskwbbbk...",
  "...kwwaaaswbbbk...",
  "...ksswwwssbbk....",
  "....kkkkkkkkk.....",
];
const duckling = ["....kkk.", "...kyyyk", "...kykyo", "k..kyyk.", ".kkyyyk.", ".kbyyyk.", "..kkkk.."];
const plumage = {
  o: "#cb6939",
  k: ink,
  w: "#fffde1",
  d: "#a3c0cf",
  g: "#28896c",
  s: "#b8a7a0",
  b: "#ad5d37",
  a: "#365e90",
  y: "#ffca47",
};

function swim(c, x, y, small, phase) {
  const w = small ? 4 : 8;
  // The wake spreads from the stern and dissipates as the bird moves.
  for (let i = 0; i < 3; i++) {
    const a = (phase + i / 3) % 1,
      dx = Math.floor(a * 14);
    c.globalAlpha = 0.8 * (1 - a);
    for (const sign of [-1, 1]) {
      const h = Math.round(1 + a * (small ? 3 : 5)) * sign;
      R(c, x - w - dx, y + h, 3, 1, "#e3fff6");
    }
  }
  c.globalAlpha = 1;
  oval(c, x, y + 1, w, 2, "#1a627c8c");
  R(c, x - w, y + 3, 2 * w - 2, 1, "#ffffe299");
  R(c, x + w, y, 3, 1, cream);
  const rows = small ? duckling : duck;
  spriteGrid(c, x - w, y - rows.length + 1, rows, plumage);
}

const gullPlumage = { ...plumage, o: "#564754" };

// A few flecks follow the prevailing breeze from the flowering trees.
const petals = [];
const r = rng(136);
for (const [x, y] of [
  [64, 79],
  [116, 95],
  [247, 23],
  [377, 65],
  [62, 248],
]) {
  for (let i = 0; i < 7; i++) petals.push({ x, y, delay: r(), speed: 0.0001 + r() * 0.0001, drift: 28 + r() * 46 });
}

export function morning(c, t, glints) {
  for (const { x, y, speed, phase, peak } of glints) {
    const a = (0.5 + 0.5 * Math.sin(t * speed + phase)) * peak;
    if (a < 0.08 || (x >= 322 && x <= 336 && y < 310)) continue;
    const u = x + Math.round(1.8 * Math.sin(t * 0.001 + phase));
    c.globalAlpha = Math.min(1, a * 1.55);
    R(c, u, y, 1 + Math.round(3 * a), 1, "#fffde1");
    if (a > 0.57) {
      R(c, u + 1, y - 1, 1, 3, "#ffffe7");
      R(c, u - 2, y + 2, 2, 1, "#e2fffe");
    }
  }
  c.globalAlpha = 1;

  // Follow a shallow loop. Mirror the family when it swims back toward the pier.
  const drift = 18 * Math.sin(t / 9400);
  const facing = Math.cos(t / 9400) >= 0 ? 1 : -1;
  for (let i = 0; i < 3; i++) {
    const x = Math.round(453 + drift + (1 - i) * 15 * Math.cos(t / 9400) + Math.sin(t / 1060 + i * 4)),
      y = Math.round(230 + i * 8 + 3 * Math.sin(t / 3100 + i * 0.9) + Math.cos(t / 760 + i));
    c.save();
    c.translate(x, y);
    c.scale(facing, 1);
    swim(c, 0, 0, i > 0, (t / 1570 + i * 0.3) % 1);
    c.restore();
  }

  // Gulls on the ropes, one watching the ducklings and one looking inland.
  for (const [x, y, dir] of [
    [305, 258, 1],
    christmas ? [382, 124, -1] : [365, 132, -1],
  ]) {
    c.save();
    c.translate(x, y);
    c.scale(dir, 1);
    spriteGrid(c, -5, -9, gull, gullPlumage);
    c.restore();
  }

  // A small pennant on the lighthouse. Each strip lags behind the previous one.
  for (let i = 0; i < 14; i++) {
    const y = 21 + Math.round(Math.sin(i * 0.46 - t / 300) * Math.min(i / 4, 1)),
      h = 6 - Math.floor(i * 0.4);
    R(c, 463 + i, y + ((i / 5) | 0), 1, h, i < 4 ? "#fff5ce" : "#e7503e");
  }

  if (christmas) return;
  for (const { x, y, speed, delay, drift } of petals) {
    const a = (t * speed + delay) % 1;
    c.globalAlpha = Math.min(1, 5 * a, 4 * (1 - a));
    const u = Math.round(x + a * drift + 5 * Math.sin(a * 16)),
      v = Math.round(y + a * 89);
    R(c, u, v, 2, 1, "#ffdfd5");
    R(c, u + 1, v + 1, 1, 1, "#f68794");
  }
  c.globalAlpha = 1;
}
