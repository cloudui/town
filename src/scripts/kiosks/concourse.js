// Furniture between the shops and the caption rail. All four pieces
// stand on the same tile grid in the wide and narrow halls.
import { R, rng } from "../pixel.js";
import { sprite } from "../art.js";
import { animateCat } from "../harbor/cat.js";
import { cream, ink, light, line, oval, poly } from "../harbor/pixels.js";
import { llama, trim, wash } from "../office/furniture.js";
import { christmas } from "../season.js";
import { indoorTree } from "../christmas/rooms.js";
import { enamel } from "./fittings.js";

function bench(c, scene, x, y) {
  const { p } = scene, f = p.hall.frame, wood = p.boards;
  oval(c, x + 3, y, 40, 5, p.hall.shadow);
  if (p.day) {
    poly(c, [[x - 32, y], [x + 28, y], [x + 61, y + 12], [x, y + 12]], p.hall.shade);
  }
  for (const u of [x - 29, x + 24]) {
    trim(c, u, y - 30, 6, 30, f[1], f[3], f[0]);
    R(c, u - 1, y - 2, 8, 3, ink);
    R(c, u, y - 2, 6, 1, f[2]);
  }
  for (const v of [y - 30, y - 23, y - 14]) {
    trim(c, x - 34, v, 69, 7, wood[2], wood[5], wood[0]);
    R(c, x - 30, v + 3, 9, 1, wood[1]);
    for (const u of [x - 27, x + 26]) R(c, u, v + 3, 2, 1, ink);
  }
  R(c, x - 32, y - 15, 65, 3, wood[4]);
  R(c, x - 33, y - 13, 67, 1, wood[5]);
  for (const u of [x - 34, x + 31]) {
    R(c, u, y - 19, 4, 10, ink);
    trim(c, u - 2, y - 21, 8, 5, f[2], f[4], f[0]);
  }
  const cat = sprite("cat", p.day ? "day" : "night");
  const left = x - 3, feet = y - 12;
  oval(c, left + 8, feet, 10, 1, p.tuxedo.shadow);
  if (scene.prize) llama(c, x - 24, feet, !p.day);
  scene.drawCat = (ctx, time) => {
    ctx.drawImage(cat.canvas, left, feet - cat.h);
    // The hat adds headroom above the pier cat's 16-pixel body.
    if (!cat.custom) animateCat(ctx, left, feet - 16, time, time === 0);
  };
}

function palm(c, p, x, y) {
  const leaf = p.leaves[2], pot = p.pier;
  oval(c, x + 2, y, 19, 4, p.hall.shadow);
  if (p.day) {
    poly(c, [[x - 9, y], [x + 11, y], [x + 43, y + 9], [x + 17, y + 9]], p.hall.shade);
  }
  // Terracotta tub with a rolled lip, slightly in front of the bench.
  R(c, x - 10, y, 21, 1, ink);
  for (let v = 1; v < 18; v++) {
    const r = 10 + Math.floor(v / 5);
    R(c, x - r, y - v, r * 2 + 1, 1, ink);
    R(c, x - r + 1, y - v, r * 2 - 1, 1, pot[0]);
    R(c, x - r + 2, y - v, r, 1, pot[2]);
    R(c, x - r + 3, y - v, 3, 1, pot[3]);
  }
  trim(c, x - 15, y - 21, 31, 7, pot[2], pot[4], pot[1]);
  oval(c, x, y - 20, 13, 2, ink);
  for (const [dx, dy] of [[-7, -39], [6, -48], [0, -34]]) {
    line(c, x + dx, y + dy, x, y - 20, leaf[0], 3);
    line(c, x + dx - 1, y + dy, x - 1, y - 20, leaf[3]);
    for (const [span, rise] of [[-16, 10], [17, 9], [-8, 14], [10, 6], [-13, 5]]) {
      for (let i = 0; i < Math.abs(span); i++) {
        const t = i / Math.abs(span);
        const u = x + dx + i * Math.sign(span);
        const v = y + dy + Math.round(rise * t * (4 * t - 3));
        const h = Math.round(Math.sin(t * Math.PI) * 5);
        R(c, u, v, 1, h + 2, leaf[0]);
        R(c, u, v, 1, h, leaf[span < 0 ? 2 : 1]);
        if (i % 3) R(c, u, v, 1, 2, leaf[span < 0 ? 4 : 3]);
      }
    }
  }
}

function planter(c, p, x, y, width) {
  const wood = p.boards, metal = p.hall.frame, r = rng(261);
  const leaf = christmas ? p.winter.fir : p.leaves[2];
  const bloom = christmas ? p.winter.red : p.reading.pages;
  const left = x - width / 2;
  oval(c, x + 1, y, width / 2 + 4, 4, p.hall.shadow);
  if (p.day) line(c, left + 3, y, left + width + 17, y + 3, p.hall.shade, 3);
  trim(c, left + 3, y - 17, width - 6, 17, wood[1], wood[3], wood[0]);
  for (let u = left + 9; u < left + width - 6; u += 7) {
    R(c, u, y - 13, 1, 11, wood[0]);
    R(c, u + 1, y - 10, 1, 7, wood[3]);
  }
  for (const u of [left + 4, left + width - 9]) {
    trim(c, u, y - 16, 6, 17, metal[1], metal[3], metal[0]);
    R(c, u + 2, y - 5, 2, 1, p.reading.brass[2]);
  }
  trim(c, left, y - 19, width, 7, wood[3], wood[5], wood[0]);
  R(c, left + 3, y - 19, width - 6, 2, ink);
  // A low hedge leaves the light from the shelf visible behind it.
  for (let i = 0; i < width; i++) {
    const u = left + 3 + ~~(r() * (width - 6));
    const v = y - 18 - ~~(r() * 9 + Math.sin((u - x) / 7) * 3);
    const shade = 1 + ~~(r() * 3);
    oval(c, u, v, 4, 4, leaf[0]);
    oval(c, u, v - 1, 4, 3, leaf[shade]);
    line(c, u - 3, v - 2, u, v - 4, leaf[shade + 1], 2);
  }
  for (let u = left + 6; u < left + width - 4; u += 10 + ~~(r() * 4)) {
    const v = y - 21 - ~~(r() * 8);
    oval(c, u, v + 1, 4, 2, bloom[0]);
    oval(c, u, v, 4, 1, bloom[2]);
    oval(c, u, v - 1, 2, 3, bloom[2]);
    R(c, u - 2, v - 3, 2, 2, bloom[3]);
    R(c, u, v - 1, 2, 2, p.winter.gold[2]);
  }
  if (!p.day) light(c, x - 6, y - 28, width * .7, 22, p.reading.lamp, .16);
}

function clawMachine(c, { p, prize }, x, y) {
  const red = p.kiosk.enamel, { brass, foil, velvet } = p.reading;
  c.save();
  c.translate(x, y);
  oval(c, 1, 0, 25, 4, p.hall.shadow);
  if (p.day) poly(c, [[-18, -2], [14, -2], [46, 7], [8, 7]], p.hall.shade);
  else light(c, 0, 1, 40, 14, p.reading.lamp, .25);
  for (const u of [-16, 12]) R(c, u, -5, 5, 6, ink);
  trim(c, -20, -60, 41, 58, red[3], red[5], red[1]);
  trim(c, -17, -55, 35, 36, velvet[0], ink, red[4]);
  wash(c, -15, -54, 31, 33, velvet[3], velvet[1], velvet[0]);
  // The capsules stay behind when the llama moves to the bench.
  R(c, 4, -55, 2, 9, ink);
  for (const side of [-1, 1]) {
    const end = 5 + side * 6;
    line(c, 5, -48, end, -44, ink, 3);
    line(c, end, -44, end - side * 2, -40, ink, 2);
    line(c, 5, -48, end, -44, foil.b);
    line(c, end, -44, end - side * 2, -40, foil.w);
  }
  trim(c, 2, -50, 7, 5, brass[2], brass[4], brass[0]);
  if (!prize) llama(c, -9, -22, !p.day);
  for (const [u, v, color] of [[-12,-27,foil.r], [11,-29,foil.g], [-7,-22,foil.g], [3,-22,foil.m], [12,-23,foil.r]]) {
    oval(c, u, v, 4, 4, ink);
    oval(c, u, v, 3, 3, color);
    R(c, u - 2, v - 2, 2, 1, cream);
  }
  line(c, -15, -39, -8, -52, p.reading.gleam, 4);
  enamel(c, p, -21, -64, 43, 12, 3);
  // The little play arrow and bulbs flank the HTML lettering.
  trim(c, -14, -63, 29, 10, red[1], red[0], red[4]);
  for (let i = 0; i < 4; i++) R(c, -11 + i, -61 + i, 1, 7 - i * 2, brass[3]);
  for (const u of [-17, 17]) {
    oval(c, u, -58, 1, 1, brass[3]);
    R(c, u, -58, 1, 1, cream);
    if (!p.day) light(c, u, -58, 6, 6, brass[3], .6);
  }
  R(c, -15, -54, 31, 1, cream);
  trim(c, -21, -21, 43, 7, red[4], red[5], red[1]);
  R(c, -11, -23, 2, 5, ink);
  oval(c, -10, -24, 2, 2, red[2]);
  R(c, -11, -25, 2, 1, cream);
  R(c, 7, -22, 6, 2, foil.g);
  trim(c, -13, -13, 19, 9, ink, red[1], red[4]);
  trim(c, 9, -13, 6, 8, brass[1], brass[3], ink);
  R(c, 11, -11, 1, 4, ink);
  if (!p.day) {
    light(c, 0, -53, 24, 13, brass[3], .42);
    light(c, 0, -34, 24, 22, p.reading.glow, .18);
  }
  c.restore();
}

export function furnish(c, scene, floor, machineX) {
  const { w, p, lights } = scene, compact = w < 300;
  planter(c, p, compact ? 46 : 90, floor + 59, compact ? 44 : 74);
  bench(c, scene, w / 2 + 18, floor + 63);
  if (christmas) indoorTree(c, p, w / 2 - 38, floor + 66, 59, lights);
  else palm(c, p, w / 2 - 32, floor + 67);
  clawMachine(c, scene, machineX, floor + 72);
}
