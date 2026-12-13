// Wet flagstones, timber pier, quay walls and the small gardens between shops.
import { R, rng } from "../pixel.js";
import { block, cream, honey, ink, light, line, oval, pick, poly } from "./pixels.js";
import { backgroundHouse } from "./buildings.js";
import { christmas } from "../season.js";
import { frostedLeaves, snowLane, snowyPier } from "../christmas/snow.js";

export function lamp(c, p, x, y, tall = true) {
  const [iron, shine, rim, tint, glass, cap, base] = p.lantern;
  const h = tall ? 30 : 8;
  oval(c, x, y, 6, 2, "#1f1b3866");
  R(c, x - 2, y - h, 5, h, iron);
  R(c, x - 1, y - h, 1, h, shine);
  R(c, x - 3, y - 3, 7, 4, iron);
  R(c, x - 3, y - 3, 7, 1, "#a26459");
  R(c, x - 4, y - h - 11, 9, 14, rim);
  R(c, x - 3, y - h - 10, 7, 11, tint);
  R(c, x - 2, y - h - 9, 5, 9, glass);
  R(c, x - 5, y - h - 12, 11, 2, iron);
  R(c, x - 4, y - h - 13, 9, 1, cap);
  R(c, x - 2, y - h - 15, 5, 2, "#64364b");
  R(c, x, y - h - 16, 1, 2, honey);
  if (christmas) {
    R(c, x - 5, y - h - 14, 10, 2, p.winter.snow[2]);
    R(c, x - 3, y - h - 15, 7, 2, p.winter.snow[4]);
  }
  R(c, x - 4, y - h, 9, 2, base);
  R(c, x - 2, y - h + 2, 5, 1, honey);
  if (p.day) {
    line(c, x - 2, y - h - 4, x + 2, y - h - 8, "#fff9e9");
    R(c, x, y - h - 10, 1, 10, "#497677");
    R(c, x - 3, y - h - 4, 7, 1, "#497677");
  } else light(c, x, y - h - 5, 22, 22, "#ff8837", 0.43);
}

// Small overlapping masses with broken edges, a dark underside and flecks of leaf color.
export function crown(c, p, x, y, size, type, seed) {
  const colors = christmas ? p.winter.fir : p.leaves[type],
    r = rng(seed);
  oval(c, x, y, size, Math.floor(size * 0.75), colors[0]);
  for (let i = 0; i < 58; i++) {
    const a = r() * 6.28,
      k = Math.sqrt(r()),
      dx = Math.round(Math.cos(a) * k * size),
      dy = Math.round(Math.sin(a) * k * size * 0.75);
    const s = Math.ceil((0.14 + r() * 0.19) * size);
    const tone = Math.max(0, Math.min(4, Math.round(2.1 + (dx * 0.6 - dy * 2) / size + r() - 0.5)));
    oval(c, x + dx, y + dy, s, s, colors[Math.max(0, tone - 1)]);
    oval(c, x + dx, y + dy - 1, s - 1, Math.max(1, s - 1), colors[tone]);
    for (let j = 0; j < s * 2; j++) {
      const px = x + dx + Math.round((r() - 0.5) * s * 1.8),
        py = y + dy - Math.round(r() * s);
      R(c, px, py, 1 + ((r() * 3) | 0), 1 + ((r() * 2) | 0), colors[tone + (r() < 0.52 ? 1 : 0)]);
    }
  }
  if (christmas && size > 6) frostedLeaves(c, p, x, y, size, seed);
}

function tree(c, p, x, y, s, type) {
  const r = rng(x * 3 + y);
  if (p.day) {
    const shade = "#47366847";
    oval(c, x - s, y + 4, s, Math.floor(s * 0.48), shade);
    line(c, x - s, y + 4, x, y, "#45385863", 3);
  } else oval(c, x, y, s + 6, Math.floor(s * 0.48), "#1b1c3966");
  oval(c, x, y, 10, 4, "#30213b88");
  const b = y - Math.round(s * 1.6);
  line(c, x - 1, b, x - 2, y - 3, "#442941", 4);
  poly(
    c,
    [
      [x - 6, y],
      [x - 3, y - 8],
      [x - 3, b],
      [x + 3, b],
      [x + 2, y - 6],
      [x + 6, y],
    ],
    "#422840",
  );
  line(c, x + 2, b, x + 1, y - 3, "#ac5d50", 2);
  line(c, x, y - 10, x + 10, b, "#763b46", 3);
  line(c, x - 1, y - 14, x - 12, b, "#532b42", 3);
  crown(c, p, x, b - 3, s, type, x * y);
  if (christmas) return;
  for (let i = 0; i < s; i++) {
    const dx = Math.round((r() - 0.35) * s * 2),
      dy = Math.round((r() - 0.4) * s * 0.92);
    R(c, x + dx, y + dy, 2, 1, pick(r, p.leaves[type].slice(2)));
  }
}

export function pot(c, p, x, y, s = 5) {
  oval(c, x, y, s + 2, 2, "#27193355");
  R(c, x - s + 1, y - 7, 2 * s - 1, 7, "#6f3a4e");
  R(c, x, y - 7, s - 1, 6, "#bf6559");
  R(c, x - s, y - 7, 2 * s + 1, 2, "#e49266");
  crown(c, p, x, y - 10, s, 2, x * y);
  for (const [a, b] of [
    [-3, -2],
    [2, 1],
    [4, -3],
  ])
    R(c, x + a, y - 10 + b, 2, 2, "#ff9574");
}

function promenade(c, p, left, top) {
  const r = rng(723);
  // Center of the quay is y = 326 - x/2. It turns a corner at the far end.
  const slabs = p.paving.slice(1, 6);
  const bricks = p.quay.slice(1, 5);
  const start = left - 80,
    end = 410;
  line(c, start, 326 - start / 2, end, 121, p.quay[0], 16);
  for (let row = 0; row < 3; row++)
    for (let i = 0; i < end - start; i += 14) {
      const x = end - i - (row % 2) * 7,
        y = 326 - x / 2 + row * 5;
      line(c, x - 13, y + 6, x, y, pick(r, bricks), 4);
      R(c, x - 3, y + 1, 3, 1, p.quay[5]);
    }
  // Local terrain texture is clipped to the two edges of the headland.
  c.save();
  c.beginPath();
  c.moveTo(start, 326 - start / 2);
  c.lineTo(410, 121);
  c.lineTo(168 + 2 * top, top);
  c.lineTo(start, top);
  c.clip();
  R(c, start, top, end - start, 500 - top, p.paving[0]);
  for (let b = 0; b < 480; b += 8) {
    for (let a = -600; a < 430; a += 12) {
      const x = a - b,
        y = 326 - (a + b) / 2;
      if (x < start - 20 || y < top - 12) continue;
      poly(
        c,
        [
          [x, y - 1],
          [x + 11, y - 6],
          [x + 4, y - 10],
          [x - 7, y - 5],
        ],
        pick(r, slabs),
      );
      line(c, x - 6, y - 5, x, y - 2, p.paving[6]);
      if (r() < 0.23) R(c, x + 1, y - 7, 3, 1, p.paving[7]);
    }
  }
  for (let i = 0; i < 900; i++) {
    const x = (r() * 440) | 0,
      y = (r() * 310) | 0;
    R(c, x, y, 1 + ((r() * 5) | 0), 1, r() < 0.62 ? "#fcbec927" : "#14255330");
  }
  if (christmas) snowLane(c, p, start, lights);
  if (p.day) {
    // Morning shadows fall left along the street. Draw them before the
    // objects so the shops and projecting awnings naturally mask their bases.
    const shade = "#55437453";
    for (const [x, y, d] of [
      [46, 238, 48],
      [174, 176, 56],
      [302, 131, 52],
      [156, 225, 16],
      [202, 210, 10],
    ]) {
      const len = d > 30 ? 31 : 16;
      poly(
        c,
        [
          [x - d, y - d / 2],
          [x, y],
          [x - len, y + 7],
          [x - d - len, y - d / 2 + 7],
        ],
        shade,
      );
    }
    oval(c, 242, 184, 27, 11, shade);
    for (const [x, y] of lights) {
      line(c, x - 23, y + 9, x, y, shade, 2);
      oval(c, x - 24, y + 10, 4, 2, shade);
    }
    // Cool shadow across the back lane and the ground underneath the eaves.
    for (const [x, y, w] of [
      [46, 238, 90],
      [174, 176, 82],
      [302, 131, 60],
    ]) {
      line(c, x, y, x + w, y - w / 2, "#59335550", 3);
      line(c, x, y, x + w, y - w / 2, "#5933553c", 6);
    }
    for (let i = 0; i < 80; i++) {
      const x = Math.floor(380 * r()),
        y = 304 - (x >> 1) - ((r() * 24) | 0);
      R(c, x, y, 2, 1, "#fffbcc77");
    }
  } else {
    // Cast light along the glazed shop fronts and out onto the wet paving.
    for (const [x, y, w] of [
      [93, 224, 77],
      [222, 165, 67],
      [333, 126, 53],
      [147, 216, 28],
      [265, 170, 32],
      [22, 86, 63],
    ]) {
      light(c, x, y, w, 42, "#fa7353", christmas ? 0.17 : 0.34, -0.5);
      light(c, x, y - 6, w * 0.8, 26, "#ffc06c", christmas ? 0.08 : 0.18, -0.5);
      if (christmas) continue;
      for (let i = -w / 2; i < w / 2; i += 25) {
        const ax = x + Math.floor(i),
          ay = y - Math.floor(i / 2);
        poly(
          c,
          [
            [ax, ay - 6],
            [ax + 10, ay - 11],
            [ax + 29, ay + 3],
            [ax + 12, ay + 9],
          ],
          "#ffbd7829",
        );
        for (let j = 0; j < 18; j++) R(c, ax + ((r() * 12) | 0), ay + ((r() * 16) | 0), 2 + ((r() * 6) | 0), 1, "#ffe5b93b");
      }
    }
    for (const [x, y] of lights) {
      light(c, x, y, 41, 24, "#ff9c53", 0.44);
      if (christmas) light(c, x, y - 5, 23, 12, honey, 0.3);
    }
  }
  for (const [x, y, w] of [
    [156, 222, 28],
    [275, 177, 34],
    [202, 208, 17],
    [122, 234, 26],
    [295, 137, 34],
  ]) {
    oval(c, x - 3, y, w, 7, "#2b1a403b");
    oval(c, x, y, w - 4, 5, "#1b102f45");
  }
  // Damp leaves collect at the curb and catch the pools of lamplight.
  for (let i = 0; !christmas && i < 125; i++) {
    const x = (r() * 397) | 0,
      y = 319 - (x >> 1) - Math.floor(r() ** 2 * 41);
    R(c, x, y, 2, 1, p.day ? "#cc8278" : "#473451");
    R(
      c,
      x + 1,
      y - 1,
      1 + ((r() * 2) | 0),
      1,
      pick(r, p.day ? ["#ffefdc", "#ee8690", "#ffb5aa", "#fff2b4"] : ["#edaa57", "#da7355", "#f6ca76", "#b55c51"]),
    );
  }
  c.restore();
  for (let x = end; x > start; x -= 16) {
    const y = 326 - x / 2;
    line(c, x - 15, y + 7, x, y, p.quay[6], 3);
    line(c, x - 15, y + 6, x, y - 1, p.quay[7]);
    line(c, x - 15, y + 9, x, y + 2, p.quay[8]);
    if (christmas) {
      line(c, x - 15, y + 6, x, y - 1, p.winter.snow[2], 3);
      line(c, x - 15, y + 5, x, y - 2, p.winter.snow[3], 2);
    }
  }
}

function rope(c, p, x, y, u, v, steps) {
  const [wood, lit, cap, rim, twine] = p.post;
  const post = (x, y) => {
    R(c, x - 2, y - 9, 5, 11, wood);
    R(c, x - 1, y - 9, 1, 10, lit);
    R(c, x - 2, y - 10, 5, 2, cap);
    R(c, x - 1, y - 10, 3, 1, rim);
    if (christmas) {
      R(c, x - 3, y - 11, 7, 2, p.winter.snow[2]);
      R(c, x - 2, y - 12, 5, 2, p.winter.snow[4]);
    }
  };
  for (let i = 0; i < steps; i++) {
    const a = x + ((u - x) * i) / steps,
      b = y + ((v - y) * i) / steps;
    for (let j = 0; j < 20; j++) {
      const t = j / 20;
      const px = Math.round(a + ((u - x) * t) / steps),
        py = Math.round(b + ((v - y) * t) / steps + 3 * Math.sin(Math.PI * t));
      R(c, px, py - 7, 2, 2, wood);
      R(c, px, py - 7, 1, 1, twine);
    }
    post(Math.round(a), Math.round(b));
  }
  post(u, v);
}

const lights = [
  [95, 262],
  [181, 232],
  [321, 157],
  [391, 120],
  [64, 110, 13], // Smaller patch of thaw on the narrow back lane.
  [228, 75],
];

// The street continues into a park on extra-wide screens.
function park(c, p, left) {
  for (let x = -24; x > left - 55; x -= 96) {
    backgroundHouse(c, p, x - 46, 189, 54, 1);
    tree(c, p, x, 171, 20, 2);
    block(c, x, 237, 18, 66, 5, "#493453", "#322941", "#455368");
    for (let i = 0; i < 5; i++) crown(c, p, x + 4 - i * 13, 222 - i * 6, 11, 2, x + i);
    tree(c, p, x - 30, 204, 23, 3);
    tree(c, p, x + 6, 224, 25, 1);
    if (!p.day) light(c, x - 8, 266, 42, 27, "#fe8448", 0.54);
    lamp(c, p, x - 8, 266);
    for (let i = 0; i < 4; i++) tree(c, p, x - i * 24, 305 + i * 14, 19 + i * 4, (i % 2) + 1);
  }
}

export function town(c, p, left, top) {
  promenade(c, p, left, top);
  const r = rng(34);
  for (let x = left - 30; x < 285; x += 24) {
    for (let y = top - 10; y < Math.min(120, 90 - x * 0.25); y += 24) crown(c, p, x, y, 25, r() < 0.85 ? 1 : 2, Math.abs(x * y));
  }
  if (left < 0) park(c, p, left);
  backgroundHouse(c, p, 130, 48, 70, 1);
  backgroundHouse(c, p, 82, 68, 54, 0);
  backgroundHouse(c, p, 25, 97, 52, 1);
  tree(c, p, 105, 93, 23, 1);
  tree(c, p, 157, 66, 15, 2);
  tree(c, p, 228, 46, 16, 1);
  tree(c, p, 251, 52, 15, 0);
  tree(c, p, 64, 119, 19, 0);
  tree(c, p, 5, 143, 27, 1);
  lamp(c, p, 64, 110);
  for (let i = 0; i < 17; i++) crown(c, p, 20 + i * 8, 146 - 4 * i, 10, 2, i + 22);
  // Atmospheric haze knocks the back street into the distance.
  const mist = c.createLinearGradient(0, 15, 65, 145);
  mist.addColorStop(0, p.day ? "#c0e4f596" : "#151b42bb");
  mist.addColorStop(1, p.day ? "#ffeacd00" : "#20204400");
  poly(
    c,
    [
      [left - 20, top],
      [top * 2 + 168, top],
      [305, 70],
      [left - 20, 236 - left / 2],
    ],
    mist,
  );
  tree(c, p, 268, 99, 21, 2);
  tree(c, p, 117, 143, 25, 0);
  tree(c, p, 382, 107, 18, 0);
  pot(c, p, 363, 103);
  lamp(c, p, 391, 120);
  rope(c, p, 282, 183, 398, 125, 7);
  rope(c, p, 16, 316, 210, 219, 11);
}

export function garden(c, p) {
  pot(c, p, 177, 178);
  pot(c, p, 239, 146);
  pot(c, p, 303, 135);
  pot(c, p, 364, 105);
  tree(c, p, 273, 125, 13, 2);
  // Wooden bench, facing the water.
  for (const x of [106, 126]) R(c, x, 288 - (x >> 1), 3, 11, ink);
  block(c, 107, 242, 26, 10, 3, "#784354", "#462843", "#d68056");
  for (let i = 0; i < 2; i++) line(c, 98, 222 + i * 5, 123, 210 + i * 5, "#975158", 4);
  line(c, 98, 222, 123, 210, "#f09866");
  if (christmas) {
    block(c, 107, 239, 26, 10, 2, ...p.winter.snow.slice(1, 4));
    line(c, 98, 220, 123, 208, p.winter.snow[3], 3);
    line(c, 99, 220, 122, 209, p.winter.snow[4]);
  }
  for (const [x, y] of lights.slice(0, 3)) lamp(c, p, x, y);
  for (let x = -100; x < 70; x += 11) crown(c, p, x, 276 - (x >> 1), 12, 2, x + 41);
  tree(c, p, 61, 287, 19, 0);
  tree(c, p, 14, 269, 27, 3);
  tree(c, p, 29, 295, 33, 1);
}

export function pier(c, p) {
  const r = rng(12),
    planks = p.boards.slice(1, 5);
  for (let i = 0; i <= 120; i += 30) {
    R(c, 206 + i, 222 + i / 2, 7, 24, ink);
    R(c, 208 + i, 222 + i / 2, 1, 22, "#58354b");
  }
  block(c, 328, 291, 68, 120, 10, p.pier[0], p.pier[1], p.pier[2]);
  for (let i = 0; i < 120; i += 6) {
    const x = 208 + i,
      y = 221 + i / 2;
    line(c, x, y, x + 67, y - 33, p.boards[0], 3);
    line(c, x, y + 1, x + 67, y - 32, pick(r, planks), 3);
    line(c, x, y + 1, x + 67, y - 32, p.boards[5]);
    for (let j = 0; j < 4; j++) {
      const a = Math.floor(r() * 54);
      line(c, x + a, y + 2 - (a >> 1), x + a + 6, y - 1 - (a >> 1), "#572d4233");
    }
    for (const k of [4, 29, 62]) R(c, x + k, y - (k >> 1) + 1, 1, 1, "#582d4299");
  }
  line(c, 208, 222, 328, 282, p.pier[3], 2);
  line(c, 328, 282, 396, 248, p.pier[4], 2);
  if (christmas) snowyPier(c, p);
  if (p.day) {
    // Railing, crates and the bench cast crisp shadows on the decking.
    for (let i = 0; i <= 9; i++) {
      const dx = Math.round((i * 116) / 9);
      line(c, 278 + dx, 188 + (dx >> 1), 271 + dx, 192 + (dx >> 1), "#5834518a", 2);
    }
    line(c, 274, 191, 390, 249, "#6c43545c");
    if (!christmas) poly(
      c,
      [
        [275, 210],
        [296, 203],
        [314, 213],
        [294, 222],
      ],
      "#56345566",
    );
    if (!christmas) poly(
      c,
      [
        [316, 258],
        [339, 246],
        [357, 257],
        [334, 269],
      ],
      "#653b5463",
    );
    line(c, 388, 247, 376, 253, "#5733508c", 3);
    for (let i = 0; i < 18; i++) {
      const x = 216 + i * 6,
        y = 222 + i * 3,
        a = 12 + ((i * 31) % 40);
      line(c, x + a, y - (a >> 1), x + a + 2, y + 2 - (a >> 1), "#834a4288");
    }
  } else
    for (const [x, y] of [
      [243, 228],
      [319, 266],
      [380, 249],
    ]) {
      light(c, x, y, 39, 26, "#ff9442", 0.48);
      light(c, x, y, 19, 12, "#ffcf70", 0.34);
    }
  rope(c, p, 278, 188, 394, 246, 9);

  if (!christmas) crates(c);
  if (!p.day) light(c, 349, 253, 53, 35, "#ff9a4e", 0.25);
  if (!christmas) oval(c, 349, 259, 22, 7, "#2d153d77");
  oval(c, 372, 249, 11, 4, "#2d153d70");
}

function crates(c) {
  block(c, 292, 213, 12, 12, 11, "#844957", "#4a304c", "#e89669");
  block(c, 306, 216, 10, 10, 8, "#9e5f56", "#673753", "#df8d66");
  for (const [x, y, w] of [
    [292, 213, 12],
    [306, 216, 10],
  ]) {
    const b = y - w + 1;
    line(c, x, b, x + w - 1, b - (w >> 1), "#ffb374");
    line(c, x - w, b - (w >> 1), x, b, "#b9765e");
    line(c, x - w + 1, b - (w >> 1) + 1, x - 1, y - 2, "#c87a57");
    line(c, x - 1, b + 1, x - w + 1, y - (w >> 1) - 1, "#b96854");
    line(c, x + 1, b + 1, x + w - 1, y - (w >> 1) - 2, "#b36c4f");
    line(c, x + w - 1, b - (w >> 1) + 2, x + 1, y - 2, "#dc8c60");
    line(c, x - 2, b - 1, x + w - 3, b - (w >> 1) - 1, "#ae6652");
    R(c, x, b, 1, w - 1, "#cf865d");
  }
}

export function rail(c, p) {
  rope(c, p, 209, 220, 329, 280, 10);
  rope(c, p, 329, 280, 395, 247, 5);
  // Life ring slung over the outside rail.
  oval(c, 278, 260, 6, 7, ink);
  oval(c, 278, 259, 6, 7, "#d8554a");
  R(c, 277, 252, 3, 15, "#ffdeab");
  R(c, 272, 257, 13, 4, "#ffdea8");
  oval(c, 278, 259, 3, 4, "#672d44");
  oval(c, 278, 260, 3, 3, "#322337");
  lamp(c, p, 243, 235, false);
  lamp(c, p, 321, 273, false);
  lamp(c, p, 388, 247, false);
}
