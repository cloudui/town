// Night from the gallery. Cache the shore and the foreground separately so
// the rotating light crosses the bay behind the two silhouettes.
import { mk, R, rng, rgba } from "../pixel.js";
import { P } from "../palette.js";
import { sprite } from "../art.js";
import { cream, light, line, oval, pick, poly } from "../harbor/pixels.js";
import { water } from "../harbor/bay.js";
import { glowHighlights } from "../harbor/weather.js";
import { shoreline } from "./shore.js";
import { gallery, housing } from "./gallery.js";
import { company } from "./cast.js";
import { newYearSky } from "./fireworks.js";

const p = P.night, colors = p.lookout;
const round = Math.round;
function layout(canvas, available) {
  // Let portrait screens have more sky and water. Measure the longest line
  // before fitting the gallery, including on a short landscape screen.
  const w = canvas.clientWidth, h = canvas.clientHeight;
  const scale = Math.max(0.65, Math.min(h / 306, w / 200, available / 184));
  const W = canvas.width = Math.ceil(w / scale), H = canvas.height = Math.ceil(h / scale);
  const compact = W < 395;
  const center = round(W * (compact ? 0.45 : 0.47));
  const seats = Math.floor(available / scale) - 21;
  const horizon = round((seats - 20) * 0.412);
  const source = { x: round(Math.min(68, W * 0.104)), y: Math.min(46, round(horizon * 0.35)) };
  // Keep the reflection in open water beside the pier on narrow screens.
  const moon = { x: round(Math.min(W * 0.295, W * 0.4 - 31)), y: round(horizon * 0.51) };
  // On short portrait screens the longer lines push the sky up under Back.
  if (moon.x * scale < 140) moon.y = Math.max(moon.y, Math.min(horizon - 14, round(62 / scale) + 12));
  const rail = x => seats - 5 + round(0.00091 * (x - center) ** 2 * Math.min(1.6, 480 / W));
  const bird = center - Math.min(round(W * 0.33), 157);
  return { W, H, compact, center, seats, horizon, source, moon, rail, bird };
}

// A thin veil of ice catches the moonlight. The thicker clouds interrupt
// the ring on either side of the opening.
function moonClouds(c, { x, y }) {
  const { cloud, ice } = colors, r = rng(742);
  c.save();
  c.translate(x, y);
  const halo = c.createRadialGradient(0.5, 0.5, 0, 0.5, 0.5, 38);
  for (const [t, weight] of [[0, 0.16], [0.53, 0.02], [0.64, 0.023], [0.71, 0.082], [0.82, 0.036], [1, 0]]) {
    halo.addColorStop(t, rgba(ice, weight));
  }
  c.globalCompositeOperation = "lighter";
  R(c, -38, -38, 77, 77, halo);
  c.globalCompositeOperation = "source-over";

  // Merge flattened lobes before shading. Each bank has one broken silver
  // edge, on the side facing the gap. Let wisps trail off with the wind.
  function bank(direction, lobes) {
    // [horizontal offset, distance from the opening, half-width, half-height]
    const left = Math.min(...lobes.map(([x, , w]) => x - w));
    const right = Math.max(...lobes.map(([x, , w]) => x + w));
    let ripple = 0;
    for (let i = left; i <= right; i++) {
      let top = Infinity, base = -Infinity;
      for (const [x, y, w, h] of lobes) {
        if (Math.abs(i - x) > w) continue;
        const dy = h * Math.sqrt(1 - ((i - x) / w) ** 2);
        top = Math.min(top, y - dy);
        base = Math.max(base, y + dy);
      }
      if (r() < 0.34) ripple = round(1.6 * r() - 0.8);
      const height = round(base - top);
      if (height < 1) continue;
      const rim = round(top) + ripple;
      const lit = Math.max(0, 1 - Math.hypot(i, rim) / 122) ** 2;
      const fade = Math.min(1, height / 7);
      function band(h, pigment, strength) {
        c.globalAlpha = strength * fade;
        R(c, i, direction === 1 ? rim : -rim - h, 1, h, pigment);
      }
      band(height, cloud[0], 0.6);
      band(round(height * 0.65), cloud[1], 0.28 + 0.59 * lit);
      band(round(height * 0.3), cloud[2], 0.13 + 0.51 * lit);
      band(1, cloud[3], 0.05 + 0.5 * lit);
    }
    for (const [x, y, w, h] of lobes) {
      for (let j = 0; j < 4; j++) {
        c.globalAlpha = 0.07 + r() * 0.1;
        const v = direction * round(y + (r() - 0.3) * h);
        R(c, round(x + (r() - 0.6) * w * 2), v, round(3 + r() * 23), 1, pick(r, cloud));
      }
    }
  }
  bank(-1, [
    [-114, 19, 44, 9], [-77, 22, 29, 15], [-58, 19, 23, 14], [-42, 19, 14, 9], [-33, 25, 19, 11],
    [-17, 25, 13, 7], [-7, 28, 16, 6], [13, 28, 19, 2],
  ]);
  bank(1, [
    [16, 20, 17, 3], [39, 18, 24, 6], [54, 15, 17, 8], [72, 13, 16, 12], [88, 13, 13, 8],
    [117, 16, 54, 7], [113, 13, 19, 7], [148, 18, 49, 4],
  ]);
  c.restore();
}

function sky(c, { W, H, moon, horizon: y }) {
  const r = rng(831), g = c.createLinearGradient(0, 0, 0, y);
  colors.sky.forEach((color, i) => g.addColorStop([0, 0.56, 0.84, 1][i], color));
  R(c, 0, 0, W, y, g);
  for (let i = 0; i < W * y / 380; i++) {
    const u = Math.floor(r() * W), v = Math.floor(r() * y * 0.85);
    c.globalAlpha = r() * 0.65 + 0.15;
    R(c, u, v, 1, 1, p.winter.frost);
    if (i % 21 === 0) {
      R(c, u - 1, v, 3, 1, cream);
      R(c, u, v - 2, 1, 5, cream);
      light(c, u, v, 5, 6, "#939fff", 0.44);
    }
  }
  c.globalAlpha = 1;
  moonClouds(c, moon);
  light(c, moon.x, moon.y, 47, 45, "#ffcc9a", 0.13);
  // A crescent cut out of a small disk, echoing the welcome sign.
  for (let v = -10; v <= 10; v++) for (let u = -10; u <= 10; u++) {
    const d = Math.hypot(u, v);
    if (d < 10.3 && Math.hypot(u - 4, v + 4) > 9.3) R(c, moon.x + u, moon.y + v, 1, 1, colors.moon[+(d < 9)]);
  }
  for (let i = 0; i < W / 23; i++) {
    const u = Math.floor(r() * W), v = y - Math.floor(r() * y * 0.38);
    c.globalAlpha = 0.17 + r() * 0.16;
    for (let j = 0; j < 7; j++) {
      const b = Math.floor(r() * 8);
      R(c, u - 30 + Math.floor(46 * r()), v + b, 4 + Math.floor(40 * r()), 1 + Math.floor(3 * r()), colors.haze[0]);
    }
  }
  c.globalAlpha = 1;
  // Two ridgelines break apart at the mouth of the bay.
  const skyline = new Uint16Array(W).fill(y);
  for (let i = 0; i < 3; i++) {
    let noise = 0;
    for (let x = 0; x < W; x++) {
      noise = noise * 0.91 + (r() - 0.5) * 1.6;
      const lift = Math.min(1, Math.abs(x - moon.x * 1.05) / 135);
      const height = round((15 - 5 * i + 5 * Math.sin(x / 19 + i * 14) + 3 * Math.sin(x / 7 + i) + noise) * lift);
      skyline[x] = Math.min(skyline[x], y - height);
      if (height > 0) R(c, x, y - height, 1, height, colors.haze[i + 1]);
      if (height > 2 && i === 2 && r() < 0.1) R(c, x, y - 1, 1, 1, pick(r, [p.tower[5], p.brightGlass[0]]));
    }
  }
  const sea = c.createLinearGradient(0, y, 0, H * 0.64);
  colors.water.forEach((color, i) => sea.addColorStop([0, 0.37, 1][i], rgba(color, [0.86, 0.38, 0][i])));
  R(c, 0, y, W, H - y, sea);
  for (let i = 0; i < W * (H - y) / 46; i++) {
    const u = Math.floor(r() * W), v = y + Math.floor(r() ** 1.8 * (H - y));
    const len = Math.floor(1 + r() * (2 + (v - y) / 14));
    R(c, u, v, len, 1, pick(r, ["#9295cf29", "#9fb7f81f", "#0b113f35"]));
  }
  return skyline;
}

// Read the opaque silhouette once. Reflect short strips of its actual colors
// so a roof, boat or window breaks up with the chop just below its own edge.
function reflections(c, shore, { W, H, horizon }) {
  const pixels = shore.getContext("2d").getImageData(0, 0, W, H).data;
  const waterline = new Uint16Array(W).fill(horizon), r = rng(917);
  for (let x = 0; x < W; x++) {
    let y = H - 1;
    while (y > horizon && pixels[(y * W + x) * 4 + 3] < 216) y--;
    if (y === horizon) continue;
    waterline[x] = y + 1;
  }
  for (let i = 0; i < 40; i++) {
    const shift = round((r() - 0.5) * (3 + i * 0.34));
    for (let x = 0; x < W; ) {
      const w = 2 + Math.floor(r() * 6);
      const y = waterline[x];
      if (y > horizon && r() > i / 56) {
        c.globalAlpha = (1 - i / 40) * (0.25 + r() * 0.4);
        const sample = Math.floor(i * (0.84 + r() * 0.61));
        c.drawImage(shore, x, y - 1 - sample, w, 1, x + shift, y + i, w, 1);
      }
      x += w;
    }
  }
  c.globalAlpha = 1;
  return waterline;
}

function distance(geo) {
  const { W, H, horizon, moon, seats } = geo;
  const canvas = mk(W, H), c = canvas.getContext("2d");
  water(c, p, 0, 0, W, H);
  const skyline = sky(c, geo);
  const lights = [[moon.x, horizon, seats - horizon, "#ffe5bc"]];
  const { shore, chimneys } = shoreline(p, geo, lights);
  const waterline = reflections(c, shore, geo);
  const r = rng(792), waves = [];
  for (const [x, base, length, color] of lights) {
    const y = Math.max(base, waterline[x]);
    light(c, x, y + 6, 19, length, color, 0.13);
    for (let i = 0; i < length * 2; i++) {
      const a = r(), dx = (r() + r() - 1) * (6 + 18 * a);
      const u = x + round(dx), v = y + Math.floor(length * a);
      const width = 1 + Math.floor(r() * 6), opacity = (1 - a) * (0.15 + r() * 0.52);
      // Moving glints travel two pixels each way over the cached scene.
      // Leave the rest under the shoreline so its silhouette clips them.
      if (i % 4 === 0 && waterline.subarray(Math.max(0, u - 2), u + width + 2).every(edge => edge <= v)) {
        waves.push({ u, v, width, opacity, color, phase: r() * 6.28 });
      } else R(c, u, v, width, 1, rgba(color, opacity));
    }
  }
  c.drawImage(shore, 0, 0);
  glowHighlights(c, false);
  return { canvas, waves, chimneys, skyline, waterline };
}

// At this distance individual puffs can blink as they overlap. Keep each
// plume continuous, with a slow curl rising through it and a feathered edge.
function smoke(c, { x, y, height }, t) {
  for (let i = 0; i < height; i++) {
    const k = i / height, phase = i * 0.53 - t / 1080 + x;
    const center = x + 0.5 - 0.74 * height * k * k + k * (1.8 * Math.sin(phase) + 2.2 * Math.sin(t / 3440));
    const radius = 2.25 + k * height * 0.39 + 0.48 * Math.cos(phase);
    const opacity = 0.47 * (1 - k) ** 1.18;
    for (let u = Math.ceil(center - radius); u <= center + radius; u++) {
      const d = Math.abs(center - u) / radius;
      c.globalAlpha = opacity * (1 - d * d);
      R(c, u, y - i, 1, 1, p.winter.smoke);
    }
  }
}

// A thin fan seen obliquely. Its far end rakes the water first and climbs
// the crooked roofline before it passes out of view around the lantern.
function sweep(c, { W, horizon, source }, t) {
  const { x, y } = source;
  const angle = ((t / 11400 + 0.49) % 1) * Math.PI;
  const k = 0.5 - 0.59 * Math.cos(angle);
  const u = round(W * k), v = horizon + round(29 - 7 * k);
  const spread = round(22 + 0.052 * Math.max(0, u - x));
  const power = Math.min(1, Math.sin(angle) * 3);
  if (!power) return;
  const g = c.createLinearGradient(x, y, u, v);
  g.addColorStop(0, rgba("#ffb860", 0.30 * power));
  g.addColorStop(0.72, rgba("#ffda91", 0.105 * power));
  g.addColorStop(1, rgba("#ffefbc", 0.025 * power));
  c.save();
  c.globalCompositeOperation = "lighter";
  const reach = Math.max(1, Math.hypot(u - x, v - y));
  const dx = round((v - y) * spread / reach), dy = round((u - x) * spread * 0.53 / reach);
  poly(c, [[x - 3, y - 6], [u + dx, v - dy], [u - dx, v + dy], [x - 3, y + 7]], g);
  light(c, u, v, spread * 1.4, 15, "#ffcd86", power * 0.19);
  light(c, x, y, 53, 41, "#ffbb76", power * 0.24);
  c.restore();
  return (a, b) => {
    const f = ((a - x) * (u - x) + (b - y) * (v - y)) / (reach * reach);
    const d = Math.abs((b - y) * (u - x) - (a - x) * (v - y)) / reach;
    return f > 0 && f < 1 && d < 6 + (Math.hypot(dx, dy) - 6) * f;
  };
}

export function lookout(canvas, available) {
  const geo = layout(canvas, available), { W, H, center, seats } = geo;
  const c = canvas.getContext("2d"), far = distance(geo);
  const deck = mk(W, H), front = deck.getContext("2d");
  gallery(front, p, geo);
  housing(front, p, geo);
  const sprites = Object.fromEntries(["keeper", "keepercat", "gull"].map(id => [id, sprite(id, "night")]));
  const r = rng(143);
  const flakes = Array.from({ length: Math.ceil(W * H / 570) }, () => ({
    x: r() * W, y: r() * H, rate: 0.007 + 0.024 * r() ** 2, phase: r() * 6.28, strength: 0.22 + 0.6 * r(),
  }));
  const vignette = c.createRadialGradient(center, seats - 40, 45, center, seats - 40, Math.max(W, H) * 0.68);
  vignette.addColorStop(0, "#08092500");
  vignette.addColorStop(0.7, "#08092524");
  vignette.addColorStop(1, "#080925b0");

  let stillFrame, fireworks;
  const draw = (time, action, calm) => {
    if (calm && stillFrame === action.index) return;
    stillFrame = calm ? action.index : null;
    const t = calm ? 0 : time;
    c.drawImage(far.canvas, 0, 0);
    for (const { u, v, width, opacity, color, phase } of far.waves) {
      c.globalAlpha = opacity * (0.86 + 0.65 * Math.cos(t / 560 + phase));
      R(c, u + round(2 * Math.sin(t / 810 + phase)), v, width, 1, color);
    }
    for (const chimney of far.chimneys) smoke(c, chimney, t);
    c.globalAlpha = 1;
    if (action.fireworks != null) {
      fireworks ??= newYearSky(geo, far, colors.fireworks);
      fireworks(c, action.fireworks, calm);
    }
    const beam = sweep(c, geo, t);
    for (const flake of flakes) {
      const fall = t * flake.rate;
      const x = Math.floor((flake.x + fall * 0.24 + Math.sin(fall / 17 + flake.phase) * 4 + W) % W);
      const y = Math.floor((flake.y + fall) % H);
      const lit = beam?.(x, y);
      c.globalAlpha = lit ? 0.98 : flake.strength;
      const size = flake.rate > 0.026 ? 2 : 1;
      R(c, x, y, size, size, lit ? cream : p.winter.frost);
    }
    c.globalAlpha = 1;
    c.drawImage(deck, 0, 0);
    company(c, p, sprites, geo, t, action, calm);
    R(c, 0, 0, W, H, vignette);
  };
  // For her speech bubble, in CSS pixels: the middle and top of her head,
  // and the right edge of the figure beside her.
  const dot = canvas.clientWidth / W;
  draw.cat = { x: (center + 11) * dot, y: (seats - 22) * dot, clear: (center + 6) * dot };
  return draw;
}
