// The open sides of the cart face the bay. The chalkboard hangs from the
// canopy, leaving the worktop free for cones, cocoa and a small supervisor.
import { R, rng } from "../pixel.js";
import { chalk } from "../../content/chalk.js";
import { cream, ink, light, line, oval, pick, poly, spriteGrid } from "../harbor/pixels.js";
import { plant, trim, vine, wash, wood } from "../office/furniture.js";
import { christmas } from "../season.js";
import { cocoa, cookies, indoorGarland } from "../christmas/rooms.js";
import { canopy, enamel, peppermint, plate, snowcap, stud } from "./fittings.js";

function serving(c, p, x, y, flavor) {
  const [s, b, h] = p.kiosk.scoops[flavor];
  const [d, t, g] = p.reading.pages;
  const colors = { k: ink, s, b, h, d, t, g, w: cream, m: p.winter.cocoa, r: p.winter.red[2] };
  if (christmas) {
    spriteGrid(c, x, y + 1, [
      ".....w....w........",
      "....w....w.........",
      "....w....w.........",
      ".....w....w........",
      "...................",
      "..kkkkkwwkkkkk.....",
      ".kwwmmmwwmmmwwk....",
      "kwmmwwmmmmwwmmwk...",
      "kwwwwwwwwwwwwwwkkk.",
      "khhbbbbbbbbbsskbbsk",
      "khhbbbwbbwbbsskkksk",
      "khhbbwwwwwbbssk..bk",
      "khhbbwwwwwbbssk..bk",
      "kbhbbbwwwbbbsskkbsk",
      ".kbbbbbwbbbsskbssk.",
      ".kbbbbbbbbbsskkkk..",
      "..ksssssssssk......",
      "...kkkkkkkkk.......",
    ], colors);
  } else {
    spriteGrid(c, x + 1, y, [
      "......kkkkk......",
      "....kkhhhhhkk....",
      "...khwwwhhhbbk...",
      "..khwwbbbbbbssk..",
      "..khhbbbbbbbssk..",
      ".khhbbbbbbbbbssk.",
      ".khbbbbbbbbbsssk.",
      ".kbbbbbbbbbssssk.",
      "khbbssbbbbssbbssk",
      "kbbssbbssbbbbsssk",
      ".kssbbsbbsbbsssk.",
      "..kksskkbsskkdk..",
      "...kktggkkttdk...",
      "....kgtggtgdk....",
      "....kgttgtgdk....",
      ".....kggttdk.....",
      ".....ktgtgdk.....",
      "......ktgdk......",
      "......kgtdk......",
      ".......ktk.......",
      ".......kdk.......",
      "........k........",
    ], colors);
    if (flavor === "lime") spriteGrid(c, x + 4, y + 3, ["..w.....w..",".w.......w.","w.........w","w.........w"], colors);
    if (flavor === "mint" || flavor === "vanilla") {
      for (const [u,v] of [[6,6],[10,3],[12,7],[4,8]]) R(c, x + u, y + v, 2, 1, colors.m);
    }
    if (flavor === "cocoa") spriteGrid(c, x + 2, y, [
      "k.............k", "kbk.........kbk", "kbrk.......krbk", "kbbbk.....kbbbk",
      "...............", "....k.....k....", ".......r.......", "......w.w......",
    ], colors);
  }
}

function bay(c, { w, h, p }) {
  const a = p.reading, r = rng(154);
  const shore = h - 111;
  wash(c, 10, 25, w - 20, shore - 25, ...p.desktop.sky);
  for (const x of [15, w - 55]) {
    if (!p.day) {
      for (let i = 0; i < 39; i++) R(c, x + ~~(r() * 39), 45 + ~~(r() * (shore - 60)), 1, 1, a.stars);
    } else {
      for (let j = 0; j < 2; j++) {
        const y = shore - 30 - 37 * j - ~~(r() * 14);
        for (let i = 0; i < 8; i++) oval(c, x + 5 + ~~(r() * 27), y - ~~(r() * 5), 7, 2, p.desktop.cloud);
      }
    }
  }
  if (p.day) {
    for (const [u,v] of [[27, 94], [39, 99], [34, 107]]) {
      line(c, u - 3, v, u, v + 2, p.slate[0]);
      line(c, u, v + 2, u + 3, v, p.slate[0]);
    }
  } else {
    oval(c, 30, 115, 6, 6, a.stars);
    oval(c, 28, 113, 5, 5, p.desktop.sky[1]);
    light(c, 30, 115, 19, 20, a.stars, .2);
  }
  for (let x = 11; x < w - 11; x++) {
    const rise = Math.round(10 + 5 * Math.sin(x / 13) + 2 * Math.cos(x / 4) + r());
    R(c, x, shore - rise, 1, rise, a.hills[1]);
    R(c, x, shore - (rise >> 1), 1, rise >> 1, a.hills[2]);
    if (christmas) R(c, x, shore - rise, 1, 2, p.winter.snow[2]);
    if (!p.day && r() < .17) R(c, x, shore - 3, 2, 1, a.brass[3]);
  }
  wash(c, 11, shore, w - 22, 64, p.jade[3], p.jade[0]);
  for (let i = 0; i < w; i++) {
    R(c, 11 + ~~(r() * (w - 30)), shore + ~~(r() * 52), 2 + ~~(r() * 7), 1, pick(r, p.jade));
  }
  const x = w - 33;
  poly(c, [[x, shore + 5], [x, shore + 19], [x - 10, shore + 19]], p.kiosk.cane[3]);
  line(c, x + 1, shore + 3, x + 1, shore + 21, ink);
  line(c, x - 11, shore + 21, x + 8, shore + 21, p.kiosk.enamel[2], 2);
  R(c, x - 8, shore + 23, 15, 1, ink);
  wash(c, 11, 26, w - 22, 61, a.shadow, "transparent");
  for (const u of [8, w - 18]) {
    if (christmas) peppermint(c, p, u + 1, 34, h - 45);
    else wood(c, u, 33, 10, h - 80);
  }
}

function blackboard(c, { w, h, p }, compact) {
  const x = compact ? 14 : 48, y = 47, width = w - 2 * x, bottom = h - (compact ? 68 : 61);
  const a = p.reading, [edge, slate, rule] = p.kiosk.chalkboard;
  for (const u of [x + 21, w - x - 21]) {
    trim(c, u - 2, 26, 5, 27, a.brass[1], a.brass[3], a.brass[0]);
  }
  R(c, x + 3, y + 3, width, bottom - y, a.shadow);
  wood(c, x, y, width, bottom - y);
  trim(c, x + 3, y + 3, width - 6, bottom - y - 6, edge, a.brass[1], a.brass[3]);
  R(c, x + 6, y + 6, width - 12, bottom - y - 12, slate);
  wash(c, x + 6, y + 6, width - 12, 22, a.dim, "transparent");
  const r = rng(377);
  c.save();
  c.globalAlpha = .1;
  for (let i = 0; i < 210; i++) {
    R(c, x + 7 + ~~(r() * (width - 24)), y + 7 + ~~(r() * (bottom - y - 14)), 1 + ~~(r() * 9), 1, r() < .5 ? rule : edge);
  }
  c.restore();
  for (const u of [x + 6, w - x - 7]) {
    for (const v of [y + 6, bottom - 7]) {
      const dx = u < w / 2 ? 1 : -1, dy = v < 100 ? 1 : -1;
      R(c, u + dx * 2, v + dy * 2, dx * 7, dy, rule);
      R(c, u + dx * 2, v + dy * 2, dx, dy * 7, rule);
      R(c, u + dx * 4, v + dy * 4, dx * 2, dy * 2, a.brass[3]);
    }
  }
  for (const u of [x + 21, w - x - 21]) stud(c, p, u, y + 1);
  trim(c, x - 1, bottom - 3, width + 2, 5);
  for (const [i, col] of [cream, a.foil.r, a.foil.m].entries()) R(c, x + 23 + i * 10, bottom - 5, 8, 2, col);
  trim(c, w - x - 43, bottom - 9, 21, 6, p.boards[1], p.boards[5]);
  R(c, w - x - 42, bottom - 6, 19, 2, p.slate[0]);
}

function lantern(c, p, x, y) {
  const { brass, lamp } = p.reading;
  R(c, x, 36, 1, y - 34, ink);
  trim(c, x - 3, y - 3, 7, 6, brass[1], brass[3]);
  plate(c, x - 7, y + 2, 15, 20, ink);
  plate(c, x - 6, y + 3, 13, 18, p.lantern[3]);
  R(c, x - 4, y + 4, 8, 15, p.lantern[4]);
  R(c, x - 2, y + 5, 2, 12, cream);
  for (const u of [x - 4, x + 3]) R(c, u, y + 3, 1, 18, p.lantern[1]);
  for (const v of [y, y + 20]) trim(c, x - 9, v, 19, 4, brass[1], brass[3]);
  if (!p.day) {
    light(c, x, y + 11, 14, 19, lamp, .53);
    light(c, x, y + 11, 58, 66, lamp, .35);
  }
}

function roof(c, { w, p, lights }, compact) {
  const y = compact ? 30 : 23;
  canopy(c, p, 1, 7, w - 2, 21, compact ? 11 : 17, p.canvas);
  if (christmas) {
    snowcap(c, p, 17, 8, w - 34);
    if (compact) {
      for (const x of [5, w - 34]) indoorGarland(c, p, x, 34, 29, lights);
    } else indoorGarland(c, p, 5, 34, w - 10, lights);
  } else {
    for (const x of [13, w - 13]) vine(c, x, 33, compact ? 17 : 52);
  }
  const half = christmas ? 78 : 65;
  for (const [i, color] of [ink, p.reading.brass[1], p.reading.brass[3], p.reading.dark].entries()) {
    plate(c, w / 2 - half + i, y - 13 + i, half * 2 - 2 * i, 27 - 2 * i, color, 6 - i);
  }
  for (const x of [w / 2 - half + 8, w / 2 + half - 9]) stud(c, p, x, y);
  if (!compact) for (const x of [32, w - 32]) lantern(c, p, x, 62);
}

// Roll the wafers in cocoa. In winter the jar holds peppermint sticks instead.
function toppings(c, p, x, y) {
  const { glass, paper } = p.kiosk, a = p.reading;
  const r = rng(135);
  oval(c, x + 8, y, 21, 2, a.shadow);
  for (let j = -1; j <= 1; j++) {
    for (let i = 0; i < 19; i++) {
      const u = x + 4 * j + Math.round(i * j / 6);
      R(c, u - 2, y - 9 - i, 4, 1, ink);
      R(c, u - 1, y - 9 - i, 2, 1, i % 5 < 2 ? (christmas ? p.winter.red[2] : p.winter.cocoa) : paper[3]);
    }
  }
  for (const [dx, height] of [[0, 14], [20, 10]]) {
    const u = x + dx, v = y - height;
    plate(c, u - 8, v, 16, height + 1, ink);
    plate(c, u - 7, v + 1, 14, height - 1, glass[0]);
    R(c, u - 6, v + 2, 11, height - 4, dx ? a.recess : glass[1]);
    if (dx) {
      for (let i = 0; i < 35; i++) {
        R(c, u - 5 + ~~(r() * 10), y - 7 + ~~(r() * 5), 1, 1, christmas ? pick(r, paper.slice(1)) : pick(r, p.winter.bulbs));
      }
      trim(c, u - 7, v - 3, 14, 5, a.brass[1], a.brass[3]);
    } else trim(c, u - 9, v - 1, 18, 4, glass[1], glass[3]);
    R(c, u - 5, v + 3, 2, height - 6, a.gleam);
    R(c, u - 5, v + 4, 1, 3, cream);
  }
}

function counter(c, scene, compact) {
  const { p, w, h } = scene, mid = w / 2, a = p.reading;
  const y = h - 43;
  const r = rng(241);
  enamel(c, p, 9, y, w - 18, 41);
  for (let x = 21; x < w - 22; x += 11) {
    R(c, x, y + 12, 6, 21, p.kiosk.enamel[2]);
    R(c, x + 6, y + 12, 1, 21, p.kiosk.enamel[4]);
  }
  trim(c, 13, y + 32, w - 26, 4, a.brass[1], a.brass[3]);
  R(c, 11, y + 9, w - 22, 7, a.shadow);
  wood(c, 2, y - 6, w - 4, 17);
  R(c, 4, y - 5, w - 8, 9, p.boards[4]);
  for (let i = 0; i < 74; i++) R(c, 4 + ~~(r() * (w - 24)), y - 4 + ~~(r() * 7), 3 + ~~(r() * 15), 1, a.gleam);
  R(c, 4, y + 4, w - 8, 1, a.brass[3]);
  trim(c, 6, y + 10, w - 12, 4, a.brass[1], a.brass[3]);
  // The cart's emblem is embossed into the front apron.
  oval(c, mid, y + 24, 20, 15, ink);
  oval(c, mid, y + 24, 19, 14, a.brass[3]);
  oval(c, mid, y + 24, 18, 13, p.kiosk.enamel[1]);
  serving(c, p, mid - 9, y + 14, "cherry");
  const left = compact ? 22 : 33;
  oval(c, left, y, 15, 2, a.shadow);
  plant(c, left, y);
  if (!compact) toppings(c, p, 83, y + 1);
  if (christmas) {
    c.save();
    c.translate(mid - 265, y - 73);
    cocoa(c, p);
    c.translate(103, 10);
    cookies(c, p);
    c.restore();
  } else {
    oval(c, mid, y, 36, 2, a.shadow);
    for (const [i, color] of ["cherry", "vanilla", "mint"].entries()) {
      serving(c, p, mid - 32 + i * 23, y - 24, color);
    }
    trim(c, mid - 36, y - 8, 72, 5, p.jade[2], p.jade[5], p.jade[0]);
    for (const u of [mid - 33, mid + 28]) trim(c, u, y - 4, 5, 6, p.jade[1], p.jade[4]);
  }
  scene.cat = { x: w - (compact ? 46 : 48), feet: y + 2 };
  if (!p.day) light(c, mid, y, 86, 25, a.lamp, .21);
}

export function stand(c, scene, scoops) {
  const { w, p } = scene;
  const compact = w === 224;
  bay(c, scene);
  blackboard(c, scene, compact);
  roof(c, scene, compact);
  counter(c, scene, compact);
  for (const item of scoops) {
    const brush = item.getContext("2d");
    brush.clearRect(0, 0, item.width, item.height);
    serving(brush, p, 0, 0, item.dataset.scoop);
    const mark = item.parentElement.querySelector("[data-chalk]");
    if (!mark) continue;
    const rows = chalk[mark.dataset.chalk];
    const pen = mark.getContext("2d");
    pen.clearRect(0, 0, 11, 11);
    spriteGrid(pen, 0, (11 - rows.length) >> 1, rows, { "#": p.kiosk.scoops[item.dataset.scoop][2] });
  }
}
