// New Year's on the far side of the bay. The gallery clock drives everything,
// including the falling embers, so a skip or a resize leaves no timers behind.
import { mk, R, rng } from "../pixel.js";
import { light } from "../harbor/pixels.js";

export const showMs = 11000;
const round = Math.round;
const lift = 0.8;
// Burst time in seconds, position across the sky, height from the top, radius,
// main color, accent and optional pattern. Leave a little dark at both ends.
const shells = [
  [1.6,  0.46, 0.45, 0.38, "gold",  "gold"],
  [2.95, 0.71, 0.53, 0.26, "jade",  "gold"],
  [3.35, 0.63, 0.35, 0.34, "lilac", "gold"],
  [4.94, 0.46, 0.38, 0.33, "rose",  "rose", "heart"],
  [5.22, 0.66, 0.43, 0.36, "gold",  "rose", "cat"],
  [7.20, 0.70, 0.52, 0.32, "rose",  "gold"],
  [7.44, 0.42, 0.59, 0.25, "jade",  "gold"],
  [7.68, 0.55, 0.40, 0.43, "gold",  "rose"],
];

// Plot one side of each shell on a 16-unit radius. Each point is a flying
// spark. Keep a few empty pixels between them, even across the whiskers.
const patterns = {
  heart: [
    [0,-7], [2,-10], [5,-12], [8,-13], [11,-12], [14,-10], [16,-7],
    [16,-4], [15,-1], [14,1], [12,3], [10,5], [8,7], [6,9], [4,11], [2,13], [0,15],
  ],
  cat: [
    [0,-9], [3,-9], [6,-8], [9,-11], [12,-14], [14,-16], [14,-12],
    [14,-8], [14,-5], [15,-2], [15,3], [14,8], [12,10], [9,12], [6,13], [3,14], [0,14],
    [6,0], [6,2], [0,4,true],
    [11,2], [15,1], [19,0], [22,-1], [11,5], [15,6], [19,7], [22,8],
  ],
};

// Sound from the far shore arrives a little after the light.
export function hearBurst(previous, now) {
  return shells.some(([at]) => {
    const boom = at * 1000 + 320;
    return previous < boom && boom <= now;
  });
}

function starLight([tip, tint]) {
  const halo = mk(9, 9);
  light(halo.getContext("2d"), 4.5, 4.5, 4, 4, tint, 0.45);
  return { tip, tint, halo };
}

export function newYearSky({ W, horizon }, { skyline, waterline }, palette) {
  const colors = Object.fromEntries(Object.entries(palette).map(([k, pair]) => [k, starLight(pair)]));
  const scale = Math.min(horizon, W * 0.35, 96);
  const bursts = shells.map(([at, u, v, size, outer, inner, pattern], i) => {
    const r = rng(197 + i), willow = !pattern && outer === "gold";
    const span = pattern ? Math.min(scale, W * 0.30) : scale;
    const radius = size * span;
    const stars = [];
    let x = W * u;
    if (pattern) {
      // Keep the pair far enough apart to read together on phones.
      const side = pattern === "heart" ? -1 : 1;
      x += side * Math.max(0, span * 0.455 - W * 0.10);
      for (const [a, b, accent] of patterns[pattern]) {
        for (const sign of a ? [-1, 1] : [1]) {
          stars.push({
            dx: sign * a * radius / 16, dy: b * radius / 16,
            life: 1.68 + 0.52 * r(), fall: radius * (0.082 + 0.022 * r()),
            phase: r() * 6.28, color: colors[accent ? inner : outer],
          });
        }
      }
    } else {
      // Two shells of different speeds give the flower a bright, smaller heart.
      for (const ring of [1, 0.54]) {
        const count = round((willow ? 34 : 36) * ring * size / 0.36);
        for (let j = 0; j < count; j++) {
          const a = (j + r() * 0.7) * 2 * Math.PI / count;
          const speed = radius * (ring === 1 ? 0.68 + 0.44 * r() : 0.1 + 0.52 * r());
          stars.push({
            dx: speed * Math.cos(a), dy: speed * Math.sin(a),
            life: (willow ? 1.64 : 1.06) + 0.88 * r() - (1 - ring) * 0.65,
            fall: radius * (0.13 + r() * 0.14),
            phase: r() * 6.28, color: colors[ring === 1 ? outer : inner],
          });
        }
      }
    }
    // Stagger the heights more on portrait screens where the shells overlap.
    const y = horizon * v + (horizon - scale) * (v - 0.5);
    return {
      at, x: round(x), y: round(y), radius, stars, color: colors[outer], willow, pattern,
      lean: (i % 2 ? 1 : -1) * radius * 0.44,
    };
  });

  // The water breaks each star into a short moving streak. Let the shore,
  // the boats and the pier cut holes in the reflection.
  function glint(c, x, y, phase, age, tint) {
    const u = x + round(7 * Math.sin(phase * 2 + age * 4));
    const v = 2 * horizon - y + round(13 * Math.cos(phase + age * 2));
    const width = 2 + round(4 * phase / 6.28);
    for (let k = u; k < u + width; k++) {
      if (v >= waterline[k]) R(c, k, v, 1, 1, tint);
    }
  }

  // Drag slows the outward motion while gravity pulls the tips into long arcs.
  // Sample the same path a few frames back to leave a taper of coals.
  function flower(c, { x, y, radius, stars, color, willow, pattern }, age) {
    const flash = Math.max(0, 1 - age * 3);
    const glow = Math.max(0, 1 - age / (willow ? 2.4 : 1.8));
    c.globalAlpha = 1;
    light(c, x, y, radius * 1.95, radius * 1.8, color.tint, glow * 0.4);
    if (flash) light(c, x, y, 15, 15, colors.gold.tip, flash * 0.72);
    light(c, x, horizon * 2 - y, radius * 1.25, radius * 1.8, color.tint, glow * 0.21);
    const trail = willow ? 21 : 16;
    for (const star of stars) {
      if (age > star.life) continue;
      const { dx, dy, phase, color: ink } = star;
      const fade = Math.min(1, (star.life - age) * 2);
      const flicker = Math.sin(phase + age * 17);
      const shine = fade * Math.min(1, (pattern ? 0.92 : 0.78) + flicker * 0.22);
      const driftX = pattern ? radius * 0.24 * Math.sin(phase) : 0;
      const driftY = pattern ? radius * (0.54 + 0.34 * Math.cos(phase)) : 0;
      let lastX, lastY;
      for (let j = 0; j <= trail; j++) {
        const t = age - j * 0.046;
        if (t < 0) break;
        const travel = 1 - Math.exp(-(pattern ? 3.25 : 2.55) * t);
        // Hold the outline for a beat before the embers drift apart.
        const drift = Math.max(0, t - 1.18) ** 2;
        const u = round(x + dx * travel + 1.6 * t * t + drift * driftX);
        const v = round(y + dy * travel + star.fall * t * t + drift * driftY);
        if (u === lastX && v === lastY) continue;
        lastX = u;
        lastY = v;
        if (v >= skyline[u]) continue;
        if (j) {
          const ember = 0.63 + 0.23 * Math.sin(t * 28 + phase);
          c.globalAlpha = fade * (1 - j / (trail + 1)) * ember * Math.min(1, t * 3);
          R(c, u, v, 1, 1, ink.tint);
          continue;
        }
        c.globalAlpha = shine * Math.min(1, 0.25 + age * 2.2);
        c.drawImage(ink.halo, u - 4, v - 4);
        R(c, u, v, 1, 1, ink.tip);
        if (flicker > 0.96 && age > 0.4) {
          c.globalAlpha = fade * 0.5;
          R(c, u - 1, v, 3, 1, ink.tint);
          R(c, u, v - 1, 1, 3, ink.tint);
        }
        c.globalAlpha = shine * (0.36 + 0.15 * flicker);
        glint(c, u, v, phase, age, ink.tint);
      }
    }
  }

  function rocket(c, { x, y, lean }, age) {
    for (let i = 0; i < 18; i++) {
      const t = (i * 0.018 - age) / lift;
      if (t > 1) break;
      const u = round(x + lean * t * t), v = round(y + (horizon - y) * t ** 1.45);
      if (v >= skyline[u]) continue;
      c.globalAlpha = (1 - i / 18) ** 2;
      R(c, u, v, 1, 1, i ? colors.gold.tint : colors.gold.tip);
      if (!i) c.drawImage(colors.gold.halo, u - 4, v - 4);
    }
  }

  return (c, ms, calm) => {
    c.save();
    c.globalCompositeOperation = "lighter";
    for (const burst of bursts) {
      const age = (calm ? 6.1 : ms / 1000) - burst.at;
      if (age >= 0 && age < 2.6) flower(c, burst, age);
      else if (age >= -lift && age < 0) rocket(c, burst, age);
    }
    c.restore();
  };
}
