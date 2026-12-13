// Native-size firs. Each tier has a scalloped skirt, a sunward face and a string of gold beads.
import { R, rng } from "../pixel.js";
import { block, cream, ink, line, oval, spriteGrid } from "../harbor/pixels.js";

export const pierFir = { x: 308, y: 229, height: 61 };
export const starY = pierFir.y - pierFir.height - 6;
const star = [
  ".......b.......",
  "......byb......",
  "......byb......",
  ".....bywyb.....",
  "bbbbbgywygbbbbb",
  ".byyyywwwyyyyb.",
  "..bgwwwwwwwgb..",
  "...bgwwwwwgb...",
  "....bywwwyb....",
  "....byywygb....",
  "...bgyygyygb...",
  "...bygb.bbgb...",
  "..bgb......bb..",
  "..bb........b..",
];
const smallStar = ["....g....", "...gyg...", "...gyg...", "ggyywyygg", ".gywwwyg.", "..gywyg..", "..gyyyg..", ".gyg.gyg.", ".gg...gg."];
const tiers = height => height > 50 ? 4 : 3;

function branches(c, p, radius, depth, outdoor, r) {
  const { fir, snow } = p.winter;
  for (let i = -radius; i <= radius; i++) {
    const edge = Math.abs(i) / radius;
    const top = Math.round(depth * edge ** 0.76);
    const fold = Math.round(1.7 * Math.cos(i * 0.86));
    const hem = depth + Math.round(4 * (1 - edge)) + fold;
    const lit = i > -radius / 3 && i < radius * 0.82 ? 1 : 0;
    R(c, i, top, 1, Math.max(2, hem + 2 - top), fir[0]);
    if (edge === 1) continue;
    R(c, i, top + 1, 1, Math.max(1, hem - top), fir[1]);
    R(c, i, top + 1, 1, Math.max(1, hem - top - 2), fir[2 + lit]);
    R(c, i, top + 1, 1, Math.max(1, Math.floor((hem - top) * 0.33)), fir[3 + lit]);
    if (outdoor && edge > 0.52) {
      const drift = Math.max(1, Math.round(2 + Math.cos(i / 2)));
      R(c, i, top, 1, drift + 1, snow[1]);
      R(c, i, top, 1, drift, snow[2 + lit]);
    }
  }
  for (let i = 0; i < radius * 2; i++) {
    const x = Math.round((r() - 0.5) * radius * 1.5);
    const y = Math.ceil((0.8 + r() * 0.18) * depth);
    R(c, x, y, 2, 1, fir[(x > -3 ? 3 : 2) + (i % 3) - 1]);
  }
  for (let i = 3; i < radius - 3; i += 4) {
    const y = depth - Math.round(4 * (1 - i / radius));
    for (const d of [-1, 1]) {
      line(c, d * i, y, d * (i + 2), y + 2, fir[1]);
      line(c, d * i, y - 1, d * (i + 2), y + 1, fir[d > 0 ? 4 : 3]);
    }
  }
}

// Lay out the bulbs separately so the harbor can relight the same pixels on demand.
export function trimFir({ x, y, height }, bead, bulb) {
  const n = tiers(height), step = Math.round((height - 11) / n);
  // Leave the bottom tier behind the parcels, with a few baubles peeking out.
  for (let j = 0; j < n - 1; j++) {
    const w = Math.round((j + 1) * step * 0.41) + 1;
    const cy = y - height + step * (j + 1);
    const at = i => cy + Math.round(3 * (1 - (i / w) ** 2) + i / w * (j % 2 ? 2 : -2));
    for (let i = -w; i <= w; i++) bead(x + i, at(i), i);
    const count = j + (height < 40 ? 2 : 3);
    for (let i = 0; i < count; i++) {
      const dx = Math.round(w * (2 * i / (count - 1) - 1));
      bulb(x + dx, at(dx) + 1, (i + 2 * j) % 6);
    }
  }
}

export function fir(c, p, tree, outdoor = false) {
  const { x, y, height } = tree;
  const { gold, red } = p.winter;
  const r = rng(2512);
  const n = tiers(height), step = Math.round((height - 11) / n);
  R(c, x - 4, y - 16, 9, 16, ink);
  R(c, x - 3, y - 16, 6, 15, p.post[1]);
  R(c, x + 1, y - 15, 2, 14, p.post[2]);
  for (let j = n - 1; j >= 0; j--) {
    c.save();
    c.translate(x, y - height + step * j - (j ? 5 : 0));
    branches(c, p, Math.round((j + 1) * step * 0.41) + 4, step + (j ? 9 : 4), outdoor, r);
    c.restore();
    const dx = Math.round((j + 1) * step * 0.18) * (j % 2 ? -1 : 1);
    const cy = y - height + (j + 1) * step - 3;
    for (const dir of [-1, 1]) {
      const u = x + dx * dir, v = cy + dir;
      const color = dir < 0 ? red : gold;
      oval(c, u, v, 2, 2, color[0]);
      oval(c, u, v - 1, 2, 1, color[2]);
      R(c, u - 1, v - 2, 1, 1, cream);
    }
  }
  const rows = outdoor ? star : smallStar;
  R(c, x - 1, y - height - 3, 3, 6, gold[1]);
  spriteGrid(c, x - (rows[0].length >> 1), y - height - rows.length + 2, rows,
    { b: gold[0], g: gold[1], y: gold[2], w: gold[3] });
}

function parcel(c, p, x, y, w, shade) {
  const { gold, red, fir } = p.winter;
  const paper = shade ? fir : red;
  block(c, x, y, w, w, w - 1, paper[2], paper[1], paper[3]);
  for (const d of [-1, 1]) {
    line(c, x + d * (w / 2), y - w - 1, x - d * (w / 2), y - 2 * w + 1, gold[3], 2);
    R(c, x + d * (w / 2) - 1, y - w - 1, 2, w - 1, gold[2]);
    oval(c, x + d * 2, y - w - w / 2 - 1, 2, 1, gold[2]);
  }
}

export function pierTree(c, p) {
  const { x, y } = pierFir;
  oval(c, x, y - 2, 8, 4, ink);
  oval(c, x, y - 3, 7, 3, p.post[1]);
  fir(c, p, pierFir, true);
  parcel(c, p, x + 16, y + 1, 8, true);
  parcel(c, p, x - 14, y + 4, 10, false);
  parcel(c, p, x + 6, y + 8, 8, false);
}
