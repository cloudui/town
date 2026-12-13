// Settled snow follows the surfaces beneath it. Airborne flakes use a separate seed.
import { mk, R, rng } from "../pixel.js";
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

// Cut uneven pools out of a separate layer. The original paving and grain show
// through the thaw, and the lamps can light both surfaces in one pass.
function snowCover(c, p, lamps, paint) {
  const sheet = mk(c.canvas.width, c.canvas.height);
  const layer = sheet.getContext("2d");
  layer.setTransform(c.getTransform());
  paint(layer);
  const r = rng(421);
  layer.globalCompositeOperation = "destination-out";
  for (const [x, y, radius = p.day ? 26 : 21] of lamps) {
    for (let i = -radius; i <= radius; i++) {
      const half = Math.round(0.48 * Math.sqrt(radius ** 2 - i ** 2) + r() * 2);
      R(layer, x + i, y - half - 6, 1, 2 * half + 4, "#0006");
      R(layer, x + i, y - half - 4, 1, 2 * half, "#000");
    }
  }
  c.save();
  c.resetTransform();
  c.drawImage(sheet, 0, 0);
  c.restore();
}

// The row houses and the hedge border a second, quieter lane behind the shops.
function backLane(c, p, start) {
  const r = rng(868), s = p.winter.snow;
  const center = x => 132 - (x >> 1) + Math.round(2 * Math.sin(x / 14));
  for (let x = 240; x >= start; x--) {
    const hedge = 156 - (x >> 1);
    const path = center(x);
    const far = path - 6 - Math.floor(r() * 3 + 2 * Math.cos(x / 6));
    const near = path + 5 + Math.floor(r() * 3 + 2 * Math.sin(x / 8));
    // Packed snow lets the flagstones show through between uneven drifts.
    c.globalAlpha = p.day ? 0.62 : 0.74;
    R(c, x, far, 1, near - far, s[3]);
    c.globalAlpha = 1;
    R(c, x, hedge - 62, 1, far - hedge + 62, s[3]);
    R(c, x, far - 2, 1, 2, s[2]);
    R(c, x, far - 5, 1, 2, s[4]);
    R(c, x, near, 1, hedge - near, s[3]);
    R(c, x, near, 1, 1 + Math.floor(r() * 3), s[4]);
    if (r() < 0.36) R(c, x, far + 1, 2, 1, s[3]);
    if (r() < 0.28) R(c, x, near - 2, 2, 1, s[3]);
  }
  for (let i = 0; i < 21; i++) {
    const x = 8 + i * 8;
    const y = center(x) + (i % 2 ? 2 : -2);
    line(c, x, y + 1, x + 2, y, s[3]);
    line(c, x, y, x + 2, y - 1, p.winter.melt);
  }
}

export function snowLane(c, p, start, lamps) {
  const r = rng(196), s = p.winter.snow;
  snowCover(c, p, lamps, layer => {
    backLane(layer, p, start);
    // The trodden center of the path is thinner and shows the stone joints.
    for (let x = start; x <= 410; x++) {
      const y = 326 - (x >> 1);
      const curb = Math.round(11 + 3 * Math.sin(x / 10) + 2 * r());
      const path = Math.round(28 + 4 * Math.sin(x / 13) + 3 * r());
      layer.globalAlpha = p.day ? 0.45 : 0.74;
      R(layer, x, y - 170, 1, 170, s[2]);
      layer.globalAlpha = 0.8;
      R(layer, x, y - 170, 1, 170 - path, s[2]);
      R(layer, x, y - curb, 1, curb, s[2]);
      layer.globalAlpha = 1;
      R(layer, x, y - curb + 2, 1, curb - 2, s[3]);
      if (r() < 0.4) R(layer, x, y - curb - Math.floor(r() * 12), 3, 1, s[3]);
    }
    for (let i = 0; i < 42; i++) {
      const x = 43 + i * 8;
      const y = 326 - (x >> 1) - Math.round(17 + 4 * Math.cos(x / 19)) + (i % 2) * 4;
      line(layer, x, y + 1, x + 3, y, s[3], 2);
      line(layer, x, y, x + 3, y - 1, p.winter.melt, 2);
      R(layer, x - 2, y + 1, 1, 1, p.winter.melt);
    }
  });
}

export function snowyPier(c, p) {
  const r = rng(404), s = p.winter.snow;
  snowCover(c, p, [[243, 232], [321, 268], [386, 247]], layer => {
    layer.globalAlpha = p.day ? 0.16 : 0.32;
    poly(layer, [[208, 221], [276, 187], [396, 247], [328, 281]], s[2]);
    layer.globalAlpha = 1;
    // Work along the planks from the shore to the end of the pier.
    for (let i = 0; i < 120; i++) {
      const x = 208 + i, y = 221 + (i >> 1);
      const bank = Math.floor(9 + 3 * Math.cos(i / 8) + r() * 4);
      if (i % 6 === 0) {
        const drift = 8 + 2 * Math.round(8 * r());
        line(layer, x, y, x + drift, y - drift / 2, s[2], 2);
        line(layer, x + 64 - drift, y - 32 + drift / 2, x + 64, y - 32, s[2], 2);
      }
      R(layer, x, y - bank, 1, bank + 2, s[2]);
      R(layer, x, y - bank + 2, 1, bank - 2, s[3]);
      R(layer, x + 68, y - 34, 1, 5 + Math.floor(r() * 4), s[2]);
      if (r() < 0.5) R(layer, x, y - bank - 3, 3, 1, s[3]);
    }
    line(layer, 329, 279, 395, 246, s[2], 4);
    line(layer, 329, 279, 395, 246, s[3], 2);
    for (let i = 0; i < 9; i++) {
      const x = 261 + i * 8, y = 221 + i * 4 - (i % 2 ? 4 : 0);
      R(layer, x, y, 2, 2, s[4]);
      R(layer, x + 1, y - 2, 1, 1, s[4]);
      R(layer, x + 3, y - 1, 1, 1, s[4]);
    }
  });
}

let flakes, lamplight;
export function seedSnow(w, h, ox, oy, day, lanterns) {
  const r = rng(247);
  const flake = () => ({ x: r() * w, y: r() * h, phase: r() * 6.28, depth: r() });
  flakes = Array.from({ length: Math.floor(w * h / (day ? 320 : 235)) }, flake);
  if (day) return;
  // Cache the falloff at each art pixel instead of testing every lamp for every flake.
  lamplight = new Float32Array(w * h);
  for (const [x, y] of lanterns) {
    const cx = x + ox, cy = y + oy;
    for (let v = Math.max(0, cy - 31); v < Math.min(h, cy + 32); v++) {
      for (let u = Math.max(0, cx - 31); u < Math.min(w, cx + 32); u++) {
        const intensity = 1 - ((u - cx) ** 2 + (v - cy) ** 2) / 1024;
        lamplight[v * w + u] = Math.max(lamplight[v * w + u], intensity);
      }
    }
    // Distant flecks are only visible as they cross the light.
    for (let i = 0; i < 17; i++) flakes.push({ ...flake(), cx, cy });
  }
}

export function snowfall(c, w, h, p, t) {
  for (const { x, y, phase, depth, cx, cy } of flakes) {
    const drift = Math.sin(phase + t / 1500) * 6;
    const fall = y + t * (0.009 + depth * 0.018);
    const u = Math.floor(cx == null ? (x + w + drift - (t * 0.004 % w)) % w : cx + x % 52 - 26 + drift);
    const v = Math.floor(cx == null ? fall % h : cy + fall % 64 - 32);
    if (u < 0 || v < 0 || u >= w || v >= h) continue;
    const warmth = p.day ? 0 : lamplight[v * w + u];
    const a = cx == null ? 0.22 + depth * 0.62 : 0;
    c.globalAlpha = Math.min(1, a + warmth * 0.9);
    const color = warmth > 0.35 ? p.reading.pages[5] : p.winter.frost;
    R(c, u, v, depth > 0.68 ? 2 : 1, depth > 0.84 ? 2 : 1, color);
    if (depth > 0.966) {
      R(c, u - 1, v, 4, 1, color);
      R(c, u, v - 1, 1, 4, color);
    }
  }
  c.globalAlpha = 1;
}
