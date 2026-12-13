// The Library's built-in shelves, arched harbor window and exposed clockwork.
import { R, rng } from "../pixel.js";
import { light, line, oval, pick, poly } from "../harbor/pixels.js";
import { cream, edge, gold, plant, trim, vine, wash, wood } from "../office/furniture.js";
import { lowShelf } from "./objects.js";
import { structure } from "../office/room.js";
import { christmas } from "../season.js";
import { libraryFrost } from "../christmas/windows.js";
import { indoorGarland } from "../christmas/rooms.js";

// The upper half of the arch is cut into integer scanlines.
function windowBay(c, p) {
  const { sky, lake, hills, brass, stars, shadow, velvet } = p.reading;
  const r = rng(525);
  const arch = (radius, color) => {
    oval(c, 240, 84, radius, radius, color);
    R(c, 240 - radius, 84, radius * 2 + 1, 52, color);
  };
  arch(54, shadow);
  arch(52, edge);
  arch(50, brass[2]);
  arch(49, brass[0]);
  arch(45, edge);
  c.save();
  c.beginPath();
  for (let y = 41; y <= 131; y++) {
    const half = Math.round(Math.sqrt(43 ** 2 - Math.max(0, 84 - y) ** 2));
    c.rect(240 - half, y, half * 2 + 1, 1);
  }
  c.clip();
  wash(c, 197, 41, 87, 62, ...sky);
  if (p.day) {
    for (let i = 0; i < 7; i++) {
      const x = 201 + ~~(r() * 70), y = 56 + ~~(r() * 34);
      for (let j = 0; j < 6; j++) oval(c, x + ~~(r() * 22), y - ~~(r() * 4), 6, 2, stars);
    }
    oval(c, 254, 79, 9, 9, stars);
    light(c, 254, 79, 27, 32, stars, 0.36);
  } else {
    for (let i = 0; i < 86; i++) R(c, 197 + ~~(r() * 87), 44 + ~~(r() * 54), 1, 1, stars);
    oval(c, 249, 62, 7, 7, stars);
    oval(c, 246, 60, 6, 6, sky[1]);
    light(c, 249, 62, 21, 21, stars, 0.19);
  }
  for (let j = 0; j < 3; j++) {
    for (let x = 197; x < 284; x++) {
      const y = Math.round(89 + j * 6 + 5 * Math.cos(x / 13 + j * 3) + 2 * Math.cos(x / 5) + r());
      R(c, x, y, 1, 115 - y, hills[j]);
      if (christmas) R(c, x, y, 1, 2, p.winter.snow[3 - j]);
      if (j === 2 && !p.day && r() < 0.12) R(c, x, y + 3, 2, 1, gold);
    }
  }
  wash(c, 197, 105, 87, 28, lake[0], lake[1]);
  for (let i = 0; i < 96; i++) {
    R(c, 197 + ~~(r() * 87), 106 + ~~(r() * 23), 1 + ~~(r() * 7), 1, pick(r, lake));
  }
  for (let i = 0; i < 16; i++) R(c, 247 + ~~(r() * 10), 105 + ~~(r() * 23), 2 + ~~(r() * 7), 1, lake[2]);
  // Leave water on both sides of each fir and daylight between the boughs.
  for (const x of [208, 276]) {
    R(c, x - 1, 113, 2, 15, hills[3]);
    for (let j = 0; j < 4; j++) {
      const top = 100 + 5 * j;
      for (let k = 0; k <= 7; k++) {
        const span = Math.round(k * (3 + j) / 7);
        R(c, x - span, top + k, 2 * span + 1, 1, hills[3]);
        if (christmas && k < 6) {
          R(c, x - span, top + k, span + 1, 1, p.winter.snow[3]);
          R(c, x + 1, top + k, span, 1, p.winter.snow[1]);
        }
      }
    }
  }
  poly(c, [[226, 111], [233, 100], [233, 111]], stars);
  line(c, 234, 99, 234, 113, hills[3]);
  R(c, 225, 112, 12, 2, hills[3]);
  R(c, 227, 114, 8, 1, hills[2]);
  // Fanlight, mullions and a few reflections in the panes.
  if (christmas) libraryFrost(c, p);
  for (const dx of [-35, 0, 35]) {
    line(c, 240, 84, 240 + dx, 40, edge, 3);
    line(c, 241, 84, 241 + dx, 40, brass[0], 2);
  }
  for (const x of [217, 239, 261]) trim(c, x, 80, 4, 53, brass[0], brass[2]);
  for (const y of [81, 94]) trim(c, 195, y, 90, 4, brass[0], brass[2]);
  for (const x of [220, 273, 278]) line(c, x, 60, x - 15, 89, p.reading.gleam, 4);
  c.restore();
  for (const d of [-1, 1]) {
    const x = 240 + d * 49;
    for (let y = 56; y < 132; y++) {
      const span = Math.max(0, Math.min(y - 56, 5 + ~~(Math.abs(106 - y) * 0.25)));
      for (let i = 0; i < span; i++) R(c, x - d * i, y, 1, 1, velvet[[1, 2, 4, 3, 2, 1][i % 6]]);
    }
    trim(c, x - 4, 104, 9, 5, gold);
  }
  wood(c, 183, 130, 114, 7);
  plant(c, 279, 131);
}

function bookcase(c, x, width, bottom, p, side, replaced) {
  const { dark, recess, shadow, shade, brass } = p.reading;
  R(c, x - 10, 33, width + 20, bottom - 30, shadow);
  trim(c, x - 7, 33, width + 14, bottom - 33, recess);
  for (const u of [x - 7, x + width]) {
    wood(c, u, 32, 7, bottom - 32);
    R(c, u + 3, 42, 1, bottom - 48, shade);
    for (const y of [34, 104, 175, bottom - 11]) trim(c, u - 1, y, 9, 7);
  }
  for (const y of [35, 106]) {
    wash(c, x, y + 12, width, 59, dark, recess, shade, shadow);
    wood(c, x - 9, y - 2, width + 18, 14);
    trim(c, x - 6, y + 10, width + 12, 5, brass[0], brass[2]);
    const mid = x + width / 2;
    const split = side === "left" && y === 35;
    const half = split ? 24 : y === 35 ? 36 : 46;
    for (const center of split ? [mid - 24, mid + 24] : [mid]) {
      trim(c, center - half, y, 2 * half, 14, dark, brass[2], brass[0]);
      if (!split) for (const dx of [3, 2 * half - 5]) R(c, center - half + dx, y + 6, 2, 2, gold);
    }
    // A brass stop keeps the last leaning volume upright.
    if (side === "right" && y === 35) {
      trim(c, mid + 42, 83, 5, 23, brass[1], gold);
      oval(c, mid + 44, 83, 3, 3, gold);
    }
  }
  wash(c, x, 185, width, 32, dark, recess, shade);
  R(c, x, 210, width, 6, brass[0]);
  R(c, x, 210, width, 2, shadow);
  lowShelf(c, x, width, p, side, replaced);
  if (bottom > 230) {
    for (const u of [x, x + width / 2]) {
      trim(c, u, 219, width / 2, bottom - 218, brass[0], brass[1], dark);
      trim(c, u + 4, 225, width / 2 - 8, bottom - 230, recess, brass[1], dark);
      oval(c, u + (u === x ? width / 2 - 9 : 9), 244, 2, 2, brass[2]);
    }
    wood(c, x - 1, 216, width + 2, 6);
  }
  wood(c, x - 9, 177, width + 18, 8);
  wood(c, x - 10, bottom - 2, width + 20, 8);
  wood(c, x - 9, 29, width + 18, 7);
  R(c, x - 7, 35, width + 14, 1, brass[1]);
}

// A pair of brass gears inside the case of the street clock.
function clock(c, x, y, a) {
  for (const [radius, color] of [[20, a.shadow], [19, edge], [18, a.brass[3]], [17, a.brass[1]], [15, edge], [14, a.dark]]) {
    oval(c, x, y, radius, radius, color);
  }
  for (const [dx, dy, r, n] of [[-4, 2, 8, 10], [7, -5, 5, 7]]) {
    const cx = x + dx, cy = y + dy;
    for (let i = 0; i < n; i++) {
      const t = (i * 2 * Math.PI) / n;
      R(c, cx + Math.round(r * Math.cos(t)) - 1, cy + Math.round(r * Math.sin(t)) - 1, 3, 3, a.brass[2]);
    }
    oval(c, cx, cy, r - 1, r - 1, a.brass[3]);
    oval(c, cx, cy, r - 3, r - 3, a.recess);
    for (const d of [-1, 1]) line(c, cx - r + 3, cy + d * (r - 3), cx + r - 3, cy - d * (r - 3), gold);
    oval(c, cx, cy, 2, 2, a.brass[1]);
    R(c, cx, cy, 1, 1, cream);
  }
}

function pendant(c, x, y, a) {
  line(c, x, 17, x, y - 8, edge, 2);
  for (let j = 22; j < y - 8; j += 6) R(c, x, j, 1, 2, gold);
  trim(c, x - 3, y - 12, 7, 6);
  oval(c, x, y + 1, 5, 5, cream);
  for (let j = 0; j <= 9; j++) {
    const w = 4 + j;
    R(c, x - w, y - 9 + j, w * 2 + 1, 1, edge);
    R(c, x - w + 2, y - 9 + j, w * 2 - 3, 1, a.brass[1 + ~~(j / 4)]);
    R(c, x - 2 - (j >> 1), y - 9 + j, 2, 1, a.brass[4]);
  }
  R(c, x - 12, y, 25, 2, a.brass[4]);
  light(c, x, y + 7, 38, 42, a.lamp, 0.58);
  light(c, x, y + 5, 13, 13, a.glow, 0.55);
}

export function room(c, { w, h, compact, p, title, lights, replaced }) {
  const a = p.reading;
  structure(c, w, h, p, p.clay);
  wash(c, 15, 21, w - 30, h - 99, ...a.wallpaper.slice(0, 3));
  for (let y = 31; y < h - 81; y += 9) {
    for (let x = 18 + (y % 2) * 6; x < w - 16; x += 12) {
      R(c, x, y, 1, 5, a.wallpaper[3]);
      R(c, x - 1, y + 1, 3, 2, a.wallpaper[3]);
    }
  }
  if (compact) {
    bookcase(c, 15, 96, 218, p, "left", replaced);
    bookcase(c, 129, 96, 218, p, "right", replaced);
  } else {
    windowBay(c, p);
    bookcase(c, 25, 102, h - 42, p, "left", replaced);
    bookcase(c, 343, 102, h - 42, p, "right", replaced);
    plant(c, 318, 98);
    wood(c, 304, 97, 30, 5);
    vine(c, 328, 95, 30);
    vine(c, 309, 94, 18);
  }
  // Greenery hangs clear of the spine labels.
  if (!compact || !christmas) {
    for (const [x, len] of [[9, 42], [16, 17], [w - 9, 38], [w - 18, 15]]) vine(c, x, 18, len);
  }
  if (!compact) {
    vine(c, 187, 19, 40);
    vine(c, 298, 19, 42);
    if (!christmas) {
      vine(c, 138, 18, 43);
      vine(c, 332, 19, 24);
    }
  }
  if (christmas) indoorGarland(c, p, 12, 18, w - 24, lights, title);
  trim(c, title - 47, 5, 94, 24, a.dark, gold, a.brass[0]);
  for (const d of [-1, 1]) R(c, title + d * 42, 16, 2, 2, gold);
  if (!compact) {
    pendant(c, 166, 106, a);
    clock(c, 166, 55, a);
    pendant(c, 306, 59, a);
  }
}
