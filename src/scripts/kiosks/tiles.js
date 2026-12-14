// Light on the concourse. The tile seams stay visible through the sun
// patches in the afternoon and break up the shop reflections at night.
import { R, rng, rgba } from "../pixel.js";
import { light, line, pick, poly } from "../harbor/pixels.js";
import { wash } from "../office/furniture.js";
import { christmas } from "../season.js";

function paving(c, { w, p }, y, depth) {
  const { tile } = p.hall, r = rng(78);
  const mid = w / 2;
  const joint = (i, v) => mid + Math.round((i + .5) * (21 + v * .065));
  R(c, 0, y, w, depth, tile[0]);
  for (let v = 0, row = 0; v < depth; row++) {
    const next = v + 8 + row;
    for (let i = -14; i < 14; i++) {
      const l = joint(i, v), b = joint(i, next), u = joint(i + 1, v), d = joint(i + 1, next);
      if (u < 0 || l >= w) continue;
      const tone = (i + row) % 2 ? tile[2] : pick(r, [tile[3], tile[4]]);
      poly(c, [[l, y + v], [u, y + v], [d, y + next], [b, y + next]], tone);
      line(c, l, y + v, b, y + next, tile[1]);
      R(c, l, y + v, u - l, 1, tile[1]);
      R(c, l + 1, y + v + 1, u - l - 2, 1, tile[5]);
      for (let j = 0; j < 3; j++) {
        R(c, l + 3 + ~~(r() * 12), y + v + 2 + ~~(r() * 5), 1 + ~~(r() * 5), 1, rgba(tile[6], .24));
      }
      if (row % 2 === 0 && i % 2 === 0) {
        poly(c, [[l - 3, y + v], [l, y + v - 2], [l + 4, y + v], [l, y + v + 3]], tile[0]);
        R(c, l, y + v, 1, 1, tile[4]);
      }
    }
    v = next;
  }
  wash(c, 0, y, w, 21, p.hall.shadow, "transparent");
}

// Each rib cuts a thin diagonal bar out of the same pool of sunlight.
function sunlight(c, { w, p }, y, depth) {
  const { sun, dust } = p.hall;
  // A snow-filled sky diffuses the sunlight and cools the tile shadows.
  if (christmas) R(c, 0, y, w, depth, rgba(p.winter.melt, .23));
  const daylight = christmas ? p.winter.frost : sun;
  const span = w > 300 ? 49 : 38;
  const r = rng(219);
  c.save();
  c.globalCompositeOperation = "lighter";
  for (let v = 0; v < depth; v++) {
    const s = v / depth;
    const band = Math.min(1, (v - 3) / 6, (depth - v - 4) / 7);
    if (band <= 0) continue;
    const crossbar = Math.abs(s - .46) < .032;
    const start = Math.round(w * .012 + v * .94);
    const panes = w > 300 ? 9 : 5;
    for (let x = start; x < start + panes * span; x += span) {
      const shade = .73 + .26 * Math.sin(x * .038);
      const strength = shade * band * (crossbar ? .04 : christmas ? .12 : .31);
      R(c, x, y + v, span - 5, 1, rgba(daylight, strength));
      if (r() < .16) R(c, x + ~~(r() * 21), y + v, 3, 1, rgba(dust, .12));
    }
  }
  c.restore();
  light(c, w * .43, y + depth * .55, w * .39, depth, daylight, christmas ? .18 : .105);
}

// Copy narrow, increasingly faint strips of the actual shop onto the tile.
// The light extends further into the hall than the reflected furniture.
function reflections(c, { p }, bays, y, depth) {
  c.save();
  for (const { x, width, id } of bays) {
    const tint = p.hall.shopLight[id];
    if (!tint) continue;
    for (let v = 0; v < depth * .8; v++) {
      const sy = y - 2 - Math.floor(v * 1.25);
      c.globalAlpha = .24 * (1 - v / (depth * .8)) ** 1.6;
      c.drawImage(c.canvas, x, sy, width, 1, x, y + v, width, 1);
    }
    c.globalAlpha = 1;
    const mid = x + width / 2;
    light(c, mid, y + 8, width * .84, 77, tint, .31);
    light(c, mid, y + 2, width * .52, 26, tint, .18);
    const count = id === "github" ? 4 : id === "games" ? 3 : id === "blog" ? 2 : 1;
    const span = (width - 12) / count;
    for (let i = 0; i < count; i++) {
      const u = Math.round(x + 6 + (i + .5) * span);
      const col = id === "games" ? [p.reading.foil.b, tint, p.reading.foil.g][i] : tint;
      light(c, u, y + 6, span * .52, 58, col, .39);
      for (const v of [2, 9, 18, 28]) {
        const width = Math.round(span * (.56 - .01 * v));
        R(c, u - (width >> 1), y + v, width, 1, rgba(col, .35 - v / 100));
      }
    }
  }
  c.restore();
}

export function tiles(c, scene, bays, depth) {
  const { p, w } = scene, y = bays[0].bottom;
  c.save();
  c.beginPath();
  c.rect(6, y, w - 12, depth);
  c.clip();
  paving(c, scene, y, depth);
  if (p.day) sunlight(c, scene, y, depth);
  else reflections(c, scene, bays, y, depth);
  wash(c, 6, y + depth - 13, w - 12, 13, "transparent", p.hall.shade);
  c.restore();
}
