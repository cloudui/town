// Elevation of the shop with its front removed. The window faces the lighthouse.
import { R, rng } from "../pixel.js";
import { christmas } from "../season.js";
import { indoorGarland, stockings } from "../christmas/rooms.js";
import { bulb } from "../christmas/lights.js";
import { line, oval, poly, light, pick, ink } from "../harbor/pixels.js";
import { trim, wood, wash, plant, books, stack, vine, drawer, llama, edge, gold, cream } from "./furniture.js";

export function structure(c, w, h, p, roof = p.jade) {
  const night = !p.day;
  // The plaster and timber carry the colors of the shop's street-facing wall.
  const grain = rng(13);
  R(c, 7, 11, w - 14, h - 47, night ? p.works[1] : p.paving[3]);
  for (let i = 0; i < (w * h) / 66; i++) {
    R(c, 10 + ~~(grain() * (w - 24)), 20 + ~~(grain() * (h - 95)), 1 + ~~(grain() * 5), 1, grain() < 0.5 ? "#36152f14" : "#fff6c31c");
  }
  for (let x = 24; x < w - 15; x += 26) {
    R(c, x, 21, 1, h - 98, "#24164119");
    R(c, x + 1, 21, 1, h - 98, "#fff2c314");
  }
  R(c, 8, 20, w - 16, 9, "#291b4540");
  R(c, 8, 28, w - 16, 3, "#291b4518");
  // Tongue and groove panels, then the boards facing the viewer.
  R(c, 8, h - 73, w - 16, 34, "#623243");
  for (let x = 10; x < w - 15; x += 11) {
    R(c, x, h - 71, 9, 31, night ? "#533048" : "#a05441");
    R(c, x, h - 71, 1, 31, night ? "#754158" : "#d78255");
  }
  wood(c, 7, h - 77, w - 14, 6);
  wood(c, 7, h - 52, w - 14, 8);
  const r = rng(7);
  for (let j = 0; j < 5; j++) {
    const y = h - 45 + j * 8;
    R(c, 6, y, w - 12, 8, edge);
    for (let x = 7; x < w - 9; ) {
      const len = Math.min(49 + ~~(r() * 67), w - 7 - x);
      R(c, x, y, len - 1, 7, pick(r, p.boards.slice(1, 5)));
      R(c, x, y, len - 1, 1, "#ffce8055");
      for (let k = 0; k < len / 7; k++) {
        const a = ~~(r() * len);
        R(c, x + a, y + 2 + ~~(r() * 5), Math.min(len - a, ~~(r() * 23)), 1, pick(r, ["#58243338", "#ffc67540"]));
      }
      x += len;
    }
  }
  wash(c, 6, h - 46, w - 12, 24, "#28152a97", "#371d3211");
  for (const x of [5, w - 16]) {
    wood(c, x, 12, 11, h - 18);
    for (const y of [20, h - 60, h - 18]) wood(c, x - 2, y, 15, 10);
  }
  wood(c, 2, h - 9, w - 4, 9);
  R(c, 6, h - 4, w - 12, 3, edge);
  // A projecting tiled eave above the ceiling beam.
  wood(c, 4, 9, w - 8, 12);
  R(c, 8, 21, w - 16, 3, "#41172e55");
  for (let j = 0; j < 2; j++) {
    const y = j * 6;
    R(c, j ? 0 : 5, y, w - (j ? 0 : 10), 9, edge);
    for (let x = j ? 1 : 6; x < w - 5; x += 12) {
      const len = Math.min(w - x - (j ? 1 : 6), 12);
      const color = pick(r, roof.slice(1, 4));
      R(c, x, y + 1, len - 1, 6, color);
      R(c, x + 1, y + 1, len - 2, 1, roof[4]);
      R(c, x, y + 2, 1, 4, "#fcfff838");
      R(c, x + 1, y + 6, len - 2, 2, "#16243b68");
    }
  }
}

function fixtures(c, w, p, title, prints) {
  const night = !p.day;
  const [cx, top, tw, th] = title;
  const compact = w === 300,
    signW = tw + (compact ? 14 : 24);
  const left = cx - (signW >> 1),
    sy = top - (compact ? 4 : 5);
  for (const [x, y, width] of prints) {
    const pin = compact ? y - 7 : 27;
    for (const d of [-1, 1]) line(c, x, pin, x + d * ~~(width * 0.35), y, edge);
    oval(c, x, pin, 2, 2, edge);
    R(c, x - 1, pin - 1, 2, 2, gold);
  }
  // Wire sags between hooks, with an incandescent bulb every few pixels.
  const span = compact ? 75 : 120;
  for (let x = 5; x < w - 5; x++) {
    const t = (x % span) / span,
      y = 16 + Math.round(43 * t * (1 - t));
    R(c, x, y, 1, 1, "#3a293a");
    if (x % 23 !== 8 || Math.abs(x - cx) < signW / 2) continue;
    R(c, x - 1, y, 3, 3, edge);
    if (christmas) {
      bulb(c, p, x, y + 4, Math.floor(x / 23) % 6);
      continue;
    }
    oval(c, x, y + 4, 2, 2, "#bc6b50");
    oval(c, x, y + 4, 1, 2, night ? "#ffde79" : "#a8cbc6");
    R(c, x, y + 3, 1, 2, night ? cream : "#e6e9cf");
    if (night) light(c, x, y + 4, 13, 12, "#ff983e", 0.36);
  }
  R(c, left - 1, sy + 1, signW + 2, th + 10, ink);
  trim(c, left, sy, signW, th + 11, "#392841", "#bc8066", "#9c6456");
  for (const x of [left + 6, left + signW - 7]) R(c, x, sy + (th >> 1) + 4, 2, 2, gold);
  if (!compact) {
    for (const [x, len] of [
      [14, 40],
      [20, 29],
      [34, 13],
      [455, 22],
      [465, 45],
    ])
      vine(c, x, 18, len);
  }
}

function seaWindow(c, base, night) {
  const y = 44,
    sill = base + 25,
    h = sill - y,
    x = 19;
  const horizon = base - 8;
  const r = rng(22);
  trim(c, 16, y - 4, 60, h + 10);
  c.save();
  c.beginPath();
  c.rect(x, y, 54, h);
  c.clip();
  wash(c, x, y, 54, h, ...(night ? ["#15244a", "#3f4780", "#9e7794"] : ["#52b9df", "#9ae8f2", "#ffe29d"]));
  if (night) {
    for (let i = 0; i < 48; i++) R(c, x + ~~(r() * 54), y + ~~(r() * (h - 40)), 1, 1, "#fff4ce");
    oval(c, 56, 68, 7, 7, "#fff6c2");
    oval(c, 53, 65, 6, 6, "#313967");
    light(c, 56, 68, 22, 22, "#c9e4ff", 0.22);
  } else {
    for (const [u, v] of [
      [24, 59],
      [59, 76],
      [28, horizon - 22],
      [60, horizon - 51],
    ]) {
      for (let i = 0; i < 9; i++) oval(c, u + ~~(r() * 20) - 10, v - ~~(r() * 5), 6, 3, "#fffee8");
      R(c, u - 16, v, 30, 2, "#fff4df");
    }
    for (const [u, v] of [
      [29, 69],
      [36, 73],
      [59, 98],
    ]) {
      line(c, u - 2, v, u, v + 1, "#59627b");
      line(c, u, v + 1, u + 2, v, "#59627b");
    }
  }
  R(c, 18, horizon, 56, 38, night ? "#1b365a" : "#3ebfc5");
  for (let i = 0; i < 110; i++) R(c, 19 + ~~(r() * 51), horizon + ~~(r() * 37), 1 + ~~(r() * 6), 1, night ? "#a4bdf24d" : "#d9fefd93");
  for (let i = 0; i < 9; i++) oval(c, 21 + ~~(r() * 51), horizon, 7, 1 + ~~(r() * 6), night ? "#243152" : "#6aafad");
  // The red and cream lighthouse, seen from across the harbor.
  const lx = 34,
    ly = horizon + 4;
  oval(c, lx, ly, 12, 3, night ? "#1e2341" : "#827276");
  R(c, lx - 4, ly - 22, 8, 21, night ? "#ad8492" : "#fff3c8");
  R(c, lx - 4, ly - 15, 8, 6, night ? "#953750" : "#dd583d");
  R(c, lx - 4, ly - 22, 2, 21, "#422a4e4f");
  R(c, lx - 4, ly - 27, 8, 7, edge);
  R(c, lx - 3, ly - 26, 6, 5, night ? "#ffeca1" : "#95cccc");
  poly(
    c,
    [
      [lx, ly - 33],
      [lx + 6, ly - 27],
      [lx - 6, ly - 27],
    ],
    "#c74042",
  );
  R(c, lx - 6, ly - 21, 12, 2, edge);
  if (night) light(c, lx, ly - 23, 19, 18, "#ffc266", 0.37);
  R(c, 19, y, 54, h, "#fff1b818");
  for (const j of [y + 16, y + 42, horizon - 56]) line(c, 33, j, 20, j + 23, "#fffdeb5e", 4);
  c.restore();
  for (const xx of [18, 44, 71]) trim(c, xx, y - 1, 4, h + 3);
  for (const yy of [y, y + 37, sill - 29]) trim(c, 18, yy, 57, 4);
  wood(c, 15, sill, 63, 7);
  // Gathered teal curtains drawn away from the center.
  for (const d of [1, -1]) {
    const u = d === 1 ? 16 : 75;
    for (let i = 0; i < h; i++) {
      const w = 4 + Math.round(12 * (i / h < 0.66 ? (1 - (i / h) * 1.5) ** 1.4 : (i / h - 0.66) * 1.8));
      for (let a = 0; a <= w; a++)
        R(
          c,
          u + d * a,
          y + i,
          1,
          1,
          a === w
            ? edge
            : (night ? ["#28435a", "#37627a", "#448388", "#3d707d"] : ["#347376", "#559f8c", "#92c98d", "#66b999"])[
                Math.floor((a * 9) / w) % 4
              ],
        );
    }
    trim(c, d === 1 ? 15 : 69, y + Math.round(h * 0.66), 8, 5, gold);
  }
  wood(c, 14, y - 4, 63, 5);
  plant(c, 61, sill);
}

export function windowWeather(c, base, night, t) {
  if (christmas) {
    for (let i = 0; i < 34; i++) {
      const y = 50 + Math.floor((i * 41 + t / (48 + i)) % (base - 35));
      const x = 29 + Math.round((i * 13) % 34 + 2 * Math.cos(t / 1300 + i));
      if (Math.abs(x - 46) < 3 || Math.abs(y - 82) < 4 || Math.abs(y - base + 2) < 4 || (x > 53 && y > base - 12)) continue;
      R(c, x, y, i % 4 ? 1 : 2, 1, cream);
    }
    return;
  }
  if (!night) {
    for (let i = 0; i < 22; i++) {
      const x = 45 + Math.round(74 * Math.sin(i * 81) ** 2 + 5 * Math.cos(t / 1800 + i));
      const y = base + 13 + Math.round(52 * Math.cos(i * 61) + 7 * Math.sin(t / 2300 + i));
      c.globalAlpha = 0.33 + 0.32 * Math.cos(t / 600 + i * 48);
      R(c, x, y, 1, 1, cream);
    }
    c.globalAlpha = 1;
    return;
  }
  for (let i = 0; i < 36; i++) {
    const y = 50 + ~~((i * 41 + t / 18) % (base - 33)),
      x = 24 + ~~((i * 31 + Math.floor((base + 32 - y) * 0.18)) % 43);
    if (x < 28 || x > 64 || Math.abs(x - 46) < 3 || Math.abs(y - 81) < 5 || Math.abs(y - base) < 5) continue;
    line(c, x, y, x - 1, y + 4, "#d3ebff66");
  }
}

function bookcase(c, base, night) {
  const bottom = base + 111,
    top = 68;
  R(c, 404, top + 2, 63, bottom - top, "#30152966");
  trim(c, 406, top, 56, bottom - top, night ? "#3f233e" : "#6f3a3c");
  for (const x of [406, 457]) wood(c, x, top, 6, bottom - top);
  let i = 0;
  for (let y = top + 30; y < bottom - 22; y += 30) {
    wash(c, 412, y - 27, 45, 27, "#241329b5", "#4d243200");
    switch (i % 4) {
      case 0:
        if (i === 0) {
          books(c, 413, y, 15, 4);
          llama(c, 431, y, night);
        } else books(c, 413, y, 38, 4);
        break;
      case 1:
        // A little camera with a sunset print behind it.
        trim(c, 436, y - 23, 18, 23, "#ffe7af");
        wash(c, 439, y - 20, 12, 15, "#ffa38c", "#ffd791", "#4d829c");
        oval(c, 446, y - 15, 2, 2, cream);
        trim(c, 416, y - 13, 22, 13, "#4c475e", "#a3acba");
        R(c, 421, y - 16, 9, 4, edge);
        oval(c, 426, y - 7, 6, 6, edge);
        oval(c, 426, y - 7, 5, 5, "#a1a2b1");
        oval(c, 426, y - 7, 4, 4, "#2a3853");
        R(c, 424, y - 9, 2, 2, "#bdf8ef");
        R(c, 432, y - 11, 3, 2, "#ffce91");
        break;
      case 2:
        stack(c, 414, y, 4);
        books(c, 441, y, 14, 29);
        break;
      case 3:
        books(c, 413, y, 17, 15);
        // Little ochre radio with a luminous dial.
        trim(c, 432, y - 16, 23, 16, "#d78954");
        for (let x = 435; x < 445; x += 2) R(c, x, y - 13, 1, 10, "#59323b");
        R(c, 446, y - 13, 6, 4, "#fff490");
        oval(c, 449, y - 5, 2, 2, edge);
        R(c, 448, y - 6, 2, 2, gold);
        if (night) light(c, 449, y - 11, 12, 11, "#ffa040", 0.38);
    }
    wood(c, 406, y, 56, 5);
    i++;
  }
  const lower = top + i * 30 + 4;
  if (bottom - lower > 10) drawer(c, 411, lower, 46, bottom - lower);
  wood(c, 403, top - 3, 62, 7);
  stack(c, 433, top - 3, 3);
  plant(c, 421, top - 3);
  vine(c, 411, top - 6, 32);
  vine(c, 415, top - 9, 17);
  if (!christmas) plant(c, 409, bottom + 6, 2);
}

function nook(c, base) {
  c.save();
  c.translate(0, base);
  R(c, 18, 97, 84, 13, "#3714275c");
  trim(c, 19, 74, 77, 32, "#67343b");
  for (const x of [21, 58]) drawer(c, x, 77, 36, 26);
  wood(c, 16, 70, 82, 8);
  trim(c, 20, 60, 72, 11, "#578a8b", "#a8d4b1", "#365065");
  trim(c, 22, 57, 68, 7, "#82b7a0", "#eae3a5", "#63928c");
  // A folded plaid throw follows the edge of the seat, with a fringed hem.
  R(c, 69, 58, 22, 25, "#2d1e3659");
  for (let i = 0; i < 22; i++) {
    const fold = Math.round(Math.sin(i * 0.6));
    const x = 67 + i;
    const end = 80 + fold - Math.floor(i / 6);
    R(c, x, 55 + fold, 1, end - 55 - fold, "#34455e");
    R(c, x, 56 + fold, 1, 5, "#93b6ad");
    R(c, x, 61, 1, end - 62, fold > 0 ? "#4f7882" : "#628e96");
    if (i % 7 < 2) R(c, x, 57 + fold, 1, end - 58 - fold, "#33486999");
    for (const y of [62, 69]) R(c, x, y + fold, 1, 2, "#a4c7b08c");
    R(c, x, end - 4, 1, 2, "#f4d7a0");
    if (i % 3 === 1) R(c, x, end, 1, 3 + fold, "#ffdeaa");
  }
  c.restore();
}

export function room(c, scene, title, prints) {
  const { image, night, compact, base } = scene;
  const { width: w, height: h } = image;
  structure(c, w, h, scene.palette);
  if (!compact) {
    seaWindow(c, base, night);
    bookcase(c, base, night);
    if (christmas) {
      indoorGarland(c, scene.palette, 405, 66, 56);
      stockings(c, scene.palette, 417, 129);
    }
    nook(c, base);
    if (scene.cat.custom) c.drawImage(scene.cat.canvas, 42, base + 59 - scene.cat.h);
  }
  for (const [x, y] of prints) light(c, x, y + 40, 76, 102, "#ffa44f", night ? 0.095 : 0.045);
  fixtures(c, w, scene.palette, title, prints);
}

// Leave the eave and foundation transparent. Only the interior catches the
// window light, warm bulbs and cool bounce from the computer.
export function lighting(c, { image, night, compact, base }) {
  const { width: w, height: h } = image;
  c.save();
  c.globalCompositeOperation = "source-atop";
  const fade = c.createRadialGradient(w / 2, base, 35, w / 2, base, w * 0.64);
  fade.addColorStop(0, night ? "#1f14481a" : "#42255200");
  fade.addColorStop(0.75, night ? "#11123964" : "#391b4818");
  fade.addColorStop(1, night ? "#0d123b98" : "#23113465");
  R(c, 0, 0, w, h, fade);
  c.restore();
  if (night) {
    if (!compact) {
      light(c, 44, base - 12, 65, 109, "#748aff", 0.24);
      light(c, 34, base - 27, 18, 16, "#ffc468", 0.37);
      light(c, 55, base + 48, 55, 42, "#839cff", 0.13);
    }
    const dx = compact ? -90 : 0;
    light(c, 142 + dx, base + 46, 44, 47, "#ff9039", 0.16);
    light(c, 146 + dx, base + 73, 47, 16, "#ffac68", 0.13);
    light(c, 216 + dx, base + 40, 67, 60, "#6ad0ff", 0.09);
  } else if (!compact) {
    // Oblique shafts projected by the two tall panes.
    light(c, 47, 113, 87, 114, "#ffed93", 0.095);
    light(c, 49, base + 48, 83, 59, "#ffcc8c", 0.08);
    poly(
      c,
      [
        [22, 99],
        [44, 99],
        [171, base + 120],
        [106, base + 120],
      ],
      "#fffab326",
    );
    poly(
      c,
      [
        [48, 99],
        [64, 99],
        [205, base + 118],
        [183, base + 118],
      ],
      "#fffdb81f",
    );
    poly(
      c,
      [
        [36, base + 112],
        [116, base + 112],
        [127, base + 123],
        [44, base + 123],
      ],
      "#ffdf8561",
    );
  }
}
