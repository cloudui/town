// Bake the glow into the map, then animate the sky reflections and weather.
import { mk, R, rng } from "../pixel.js";
import { animateCat } from "./cat.js";
import { morning } from "./morning.js";
import { sprite } from "../art.js";
import { state, reduceMQ } from "../state.js";
import { cream, light, line, pick } from "./pixels.js";
import { christmas } from "../season.js";
import { seedSnow, snowfall } from "../christmas/snow.js";
import { animateLights, lanterns } from "../christmas/lights.js";
import { warmAir } from "../christmas/street.js";
import { animateVisitor } from "../christmas/visitor.js";
import { P } from "../palette.js";
import { mooring } from "./bay.js";
import { drawBoatGull } from "../lighthouse/cast.js";

// Separable box blur with a running sum. Keeps the light identical in browsers
// without CanvasRenderingContext2D.filter. Never blur the underlying artwork.
function blur(source, target, w, h, radius, step) {
  const width = step === 1 ? w : h,
    height = step === 1 ? h : w;
  for (let i = 0; i < height; i++) {
    const base = step === 1 ? i * w : i;
    let sum = 0;
    for (let j = -radius; j < width; j++) {
      if (j + radius < width) sum += source[base + (j + radius) * step];
      if (j > radius) sum -= source[base + (j - radius - 1) * step];
      if (j >= 0) target[base + j * step] = sum / (radius * 2 + 1);
    }
  }
}

export function glowHighlights(c, day) {
  const { width: w, height: h } = c.canvas;
  const img = c.getImageData(0, 0, w, h),
    px = img.data;
  const glow = new Float32Array(w * h),
    tmp = new Float32Array(w * h);
  // At night the source is amber lamplight. Daylight only scatters around
  // near-white highlights, including the sunlit faces of the awnings.
  for (let i = 0; i < glow.length; i++) {
    const k = 4 * i;
    glow[i] = day ? Math.max(0, (px[k] + px[k + 1] + px[k + 2] - 625) / 136) : Math.max(0, (px[k] + px[k + 1] - 380) / 120);
  }
  for (const [r, intensity] of [
    [2, 67],
    [5, 90],
    [12, 114],
  ]) {
    for (let j = 0; j < 2; j++) {
      blur(glow, tmp, w, h, r, 1);
      blur(tmp, glow, w, h, r, w);
    }
    for (let i = 0; i < glow.length; i++) {
      const a = glow[i] * intensity * (day ? 0.53 : 1);
      px[i * 4] += a;
      px[i * 4 + 1] += a * 0.56;
      px[i * 4 + 2] += a * 0.28;
    }
  }
  c.putImageData(img, 0, 0);
}

export function bloom(c, day) {
  const { width: w, height: h } = c.canvas;
  glowHighlights(c, day);
  // Cool peripheral shadows keep the central lane and the pier in focus.
  const shade = c.createRadialGradient(249, 162, 117, 249, 162, 334);
  if (day) {
    shade.addColorStop(0, "#38387600");
    shade.addColorStop(0.67, "#372d780c");
    shade.addColorStop(1, "#2440864a");
    R(c, -state.ox, -state.oy, w, h, shade);
    light(c, 423, 8, 242, 206, "#fff19a", 0.088);
    return;
  }
  shade.addColorStop(0, "#16143c00");
  shade.addColorStop(0.7, "#0c0f3236");
  shade.addColorStop(1, "#08092591");
  R(c, -state.ox, -state.oy, w, h, shade);
}

function openWater(x, y) {
  if (x < 400 && y < 342 - x / 2) return false;
  if (x < 414 && y < 140) return false;
  if (Math.abs(x - 462) < 51 && y < 131) return false;
  if (x > 320 && x < 410 && y > 153 && y < 224) return false;
  if (x > 396 && x < 446 && y > 162 && y < 200) return false;
  if (x >= 201 && x <= 401 && y > Math.min(180, x / 2 + 1) && y < Math.min(308, x / 2 + 132, 490 - x / 2)) return false;
  return true;
}

let glints, drops, star;
export function atmosphere() {
  const { W, H, ox, oy } = state;
  const r = rng(53);
  glints = [];
  drops = [];
  const day = state.mode === "day";
  if (!day) {
    star = mk(13, 13);
    const c = star.getContext("2d");
    light(c, 6, 6, 6, 6, "#a1b9ff", 0.12);
    light(c, 6, 6, 2.4, 2.4, "#d3eaff", 0.46);
    R(c, 6, 6, 1, 1, cream);
  }
  for (let i = 0; i < (W * H) / 114; i++) {
    const x = ((r() * W) | 0) - ox,
      y = ((r() * H) | 0) - oy;
    if (openWater(x, y)) glints.push({ x, y, phase: r() * 6.28, speed: 0.001 + r() * 0.002, peak: r() ** 1.8 });
  }
  if (christmas) return seedSnow(W, H, ox, oy, day, lanterns);
  if (day) return;
  for (let i = 0; i < (W * H) / 740; i++) {
    const x = ((r() * (W + 80)) | 0) - ox,
      y = ((r() * (H + 50)) | 0) - oy;
    drops.push({
      x,
      y,
      delay: r(),
      duration: 1800 + r() * 1800,
      water: openWater(x, y),
      color: pick(r, ["#9aaee2", "#c5d6ff", "#ffe9de"]),
    });
  }
}

export function animateHarbor(c, time) {
  const still = reduceMQ.matches,
    t = still ? 0 : time;
  c.save();
  c.translate(state.ox, state.oy);
  // A few small animations, independent of the rain.
  const out = state.trip?.out;
  if (christmas && !out) animateVisitor(c, sprite("visitor", state.mode), t, still);
  if (!out && !sprite("cat", state.mode).custom) animateCat(c, 364, 234, t, still);
  // On December nights a gull sleeps on the bow of the rowboat until someone takes it out.
  if (christmas && state.mode === "night" && !state.trip) drawBoatGull(c, P.night, mooring.x + 15, mooring.y - 2, t, false);
  if (christmas) warmAir(c, P[state.mode], t, id => sprite(id, state.mode).custom);
  else if (!still && !sprite("shop", state.mode).custom) {
    for (let i = 0; i < 9; i++) {
      const k = (t / 4700 + i / 9) % 1,
        s = 1 + Math.floor(k * 5);
      const x = 309 + Math.round(k * k * 22 + 2 * Math.sin(k * 9 + i)),
        y = 10 - Math.round(29 * k);
      c.globalAlpha = 0.35 * (1 - k);
      R(c, x - s, y - s, s * 2, s * 2, state.mode === "day" ? "#fff5df" : "#bca1b4");
    }
    c.globalAlpha = 1;
  }
  if (state.mode === "day") morning(c, t, glints);
  else nightWater(c, t, still);
  if (christmas) {
    animateLights(c, time, still);
    c.translate(-state.ox, -state.oy);
    snowfall(c, state.W, state.H, P[state.mode], t);
  }
  c.restore();
}

function nightWater(c, t, still) {
  c.save();
  c.globalCompositeOperation = "lighter";
  if (!still) light(c, 462, 42, 32, 31, "#ffc788", 0.1 + 0.09 * Math.cos(t / 1250));
  for (let i = 0; i < 35; i++) {
    const x = Math.round(462 + Math.sin(81 * i + t / 1700) * Math.cos(129 * i) * 17);
    const y = Math.round(126 + i * 1.6 + Math.sin(t / 400 + i));
    c.globalAlpha = (1 - i / 35) * (0.18 + 0.17 * Math.sin(i * 47 + t / 480));
    R(c, x - 2, y, 3 + (i % 5), 1, "#ffc389");
  }
  for (const { x, y, phase, speed, peak } of glints) {
    const a = (0.64 + 0.45 * Math.sin(t * speed + phase)) * peak;
    if (a < 0.06) continue;
    c.globalAlpha = Math.min(a, 1);
    c.drawImage(star, x - 6, y - 6);
    if (a > 0.77) {
      c.globalAlpha = (a - 0.77) * 2;
      R(c, x - 2, y, 5, 1, cream);
      R(c, x, y - 2, 1, 5, cream);
    }
  }
  if (!still) {
    for (const { x, y, delay, duration, water, color } of drops) {
      const k = (t / duration + delay) % 1;
      if (k < 0.42) {
        const v = Math.round((0.42 - k) * 640),
          u = Math.floor(v * 0.32);
        c.globalAlpha = 0.17;
        line(c, x + u, y - v, x + u + 3, y - v - 9, color);
      } else if (water && k < 0.78) {
        const a = (k - 0.42) / 0.36,
          w = Math.round(1 + 7 * Math.sqrt(a)),
          h = Math.round(w * 0.5);
        c.globalAlpha = 0.36 * (1 - a);
        for (let j = -h + 1; j < h; j++) {
          const dx = Math.round(w * Math.sqrt(1 - (j / h) ** 2));
          R(c, x - dx, y + j, 1, 1, color);
          R(c, x + dx, y + j, 1, 1, color);
        }
        R(c, x - (w >> 1), y - h, w, 1, color);
        R(c, x - (w >> 1), y + h, w, 1, color);
      }
    }
  }
  c.restore();
}
