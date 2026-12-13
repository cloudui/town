// Integer drawing tools for the harbor. A step along either quay moves 2px across, 1px down.
import { mk, R, rgba } from "../pixel.js";

export const ink = "#211d36";
export const cream = "#fff6cf";
export const honey = "#ffb369";
export const pick = (r, colors) => colors[Math.floor(r() * colors.length)];

export function line(c, x, y, u, v, color, height = 1) {
  const n = Math.max(1, Math.abs(u - x), Math.abs(v - y));
  c.fillStyle = color;
  for (let i = 0; i <= n; i++) {
    c.fillRect(Math.round(x + ((u - x) * i) / n), Math.round(y + ((v - y) * i) / n), 1, height);
  }
}

// Fill scanlines rather than antialiasing the edges of paths.
export function poly(c, points, color) {
  const ys = points.map((p) => p[1]);
  const bottom = Math.max(...ys);
  c.fillStyle = color;
  for (let y = Math.min(...ys); y < bottom; y++) {
    const xs = [];
    let [u, v] = points.at(-1);
    for (const [x, h] of points) {
      if ((h > y) !== (v > y)) xs.push(Math.round(x + ((u - x) * (y + 0.5 - h)) / (v - h)));
      u = x;
      v = h;
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i < xs.length; i += 2) c.fillRect(xs[i], y, xs[i + 1] - xs[i], 1);
  }
}

export function oval(c, x, y, w, h, color) {
  c.fillStyle = color;
  for (let j = -h; j <= h; j++) {
    const s = Math.round(w * Math.sqrt(1 - (j / (h + 0.25)) ** 2));
    c.fillRect(x - s, y + j, 2 * s + 1, 1);
  }
}

export function spriteGrid(c, x, y, rows, colors) {
  rows.forEach((row, i) => {
    for (let j = 0; j < row.length; j++) if (colors[row[j]]) R(c, x + j, y + i, 1, 1, colors[row[j]]);
  });
}

// A painter works on a flat wall. Project each column into the scene on the pixel grid.
export function wall(c, x, y, w, h, slope, paint) {
  const panel = mk(w, h);
  paint(panel.getContext("2d"));
  for (let i = 0; i < w; i++) c.drawImage(panel, i, 0, 1, h, x + i, y + slope * (i >> 1) - h, 1, h);
}

// The front corner is (x, y). Width runs up-right, depth runs up-left.
export function block(c, x, y, w, d, h, face, side, top) {
  const a = w / 2,
    b = d / 2;
  poly(
    c,
    [
      [x, y],
      [x + w, y - a],
      [x + w, y - a - h],
      [x, y - h],
    ],
    face,
  );
  poly(
    c,
    [
      [x, y],
      [x - d, y - b],
      [x - d, y - b - h],
      [x, y - h],
    ],
    side,
  );
  poly(
    c,
    [
      [x, y - h],
      [x + w, y - a - h],
      [x + w - d, y - a - b - h],
      [x - d, y - b - h],
    ],
    top,
  );
}

// Light pools have a bright core and a much slower falloff at the edge.
export function light(c, x, y, w, h, color, strength, tilt = 0) {
  c.save();
  c.translate(x, y);
  c.transform(w, tilt * w, 0, h, 0, 0);
  c.globalCompositeOperation = "lighter";
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, rgba(color, strength));
  g.addColorStop(0.42, rgba(color, strength * 0.48));
  g.addColorStop(0.75, rgba(color, strength * 0.12));
  g.addColorStop(1, rgba(color, 0));
  c.fillStyle = g;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}
