// A 104 × 92 instant print from the shelf camera, looking back at the window.
import { R, rng } from "../pixel.js";
import { P } from "../palette.js";
import { light, line, oval, poly, spriteGrid } from "../harbor/pixels.js";
import { christmas } from "../season.js";
import { wash, wood, cream, edge } from "./furniture.js";

function windowSeat(c, p) {
  const { sky, hills, velvet, stars, shadow } = p.reading;
  wash(c, 0, 0, 104, 80, ...sky);
  const r = rng(191);
  for (let i = 0; i < 64; i++) {
    const x = ~~(r() * 84), y = ~~(r() * 62);
    if (christmas || !p.day) R(c, x, y, 1 + (i % 8 === 0), 1, stars);
    if (i < 18) oval(c, x, 56 + ~~(r() * 10), 11, 7, hills[i % 3]);
  }
  R(c, 0, 62, 88, 20, p.reading.lake[0]);
  wood(c, 0, 32, 88, 5);
  wood(c, 12, 0, 5, 80);
  for (let i = 0; i < 29; i++) {
    const x = 76 + i;
    const y = Math.round(54 * Math.sin(i / 19));
    R(c, x, y, 1, 80 - y, velvet[1 + Math.round(Math.cos(i * .6))]);
    R(c, x, 0, 1, y + 1, velvet[2 + Math.round(Math.cos(i * .7))]);
  }
  line(c, 84, 73, 104, 68, edge, 6);
  line(c, 84, 74, 104, 69, p.reading.brass[2], 4);
  line(c, 84, 74, 104, 69, p.reading.brass[3]);
  R(c, 0, 0, 104, 80, p.reading.dim);
  line(c, 0, 4, 39, 13, shadow, 2);
  line(c, 40, 13, 103, 4, shadow, 2);
  for (const [i, [x, y]] of [[6, 6], [27, 11], [41, 13], [59, 11], [77, 8], [96, 6]].entries()) {
    R(c, x - 1, y, 3, 4, edge);
    const color = christmas ? p.winter.bulbs[i] : p.reading.glow;
    oval(c, x, y + 5, 2, 2, color);
    R(c, x, y + 4, 1, 2, cream);
    light(c, x, y + 5, 12, 14, color, .48);
  }
}

function hat(c, p) {
  const [ink, dark, red, bright] = p.winter.red;
  const fur = p.tuxedo;
  poly(c, [[31, 23], [38, 13], [57, 3], [69, 3], [81, 8], [88, 22], [77, 19], [72, 28]], ink);
  poly(c, [[33, 23], [39, 14], [58, 5], [68, 5], [79, 9], [86, 21], [76, 16], [71, 28]], red);
  poly(c, [[36, 21], [40, 14], [57, 6], [63, 6], [50, 14]], bright);
  poly(c, [[54, 23], [72, 11], [78, 18], [72, 27]], dark);
  line(c, 30, 18, 74, 23, fur.k, 11);
  line(c, 31, 19, 73, 24, fur.d, 8);
  line(c, 31, 19, 72, 24, cream, 6);
  for (const x of [37, 45, 61, 69]) R(c, x, 25 + ((x - 30) >> 3), 3, 1, cream);
  oval(c, 85, 22, 6, 6, fur.k);
  oval(c, 85, 22, 5, 5, fur.d);
  oval(c, 85, 21, 5, 4, cream);
}

function caught(c, p) {
  const { k, b, s, h, d, w, e, g, r, y, p: pink } = p.tuxedo;
  oval(c, 52, 86, 28, 29, k);
  oval(c, 52, 85, 26, 28, b);
  oval(c, 52, 73, 16, 15, w);
  oval(c, 52, 68, 22, 7, k);
  oval(c, 52, 68, 21, 6, r);
  oval(c, 52, 75, 5, 5, k);
  oval(c, 52, 75, 4, 4, y);
  R(c, 50, 72, 3, 2, cream);
  R(c, 52, 76, 1, 3, edge);
  // The window-seat cat pulls her ears back and tucks her chin into the collar.
  for (const side of [-1, 1]) {
    const ear = (points, color) => poly(c, points.map(([x, y]) => [52 + x * side, y]), color);
    ear([[30, 41], [34, 22], [34, 17], [29, 17], [10, 29]], k);
    ear([[28, 39], [32, 22], [32, 19], [29, 19], [13, 30]], s);
    ear([[27, 36], [29, 22], [17, 30]], pink);
    ear([[27, 36], [28, 30], [19, 29]], r);
  }
  // Each run is one step around the mask, with the window light on the left.
  for (const [top, height, half] of [
    [24, 3, 16], [27, 3, 21], [30, 4, 26], [34, 7, 30], [41, 3, 31],
    [44, 13, 33], [57, 4, 32], [61, 3, 30], [64, 2, 27], [66, 2, 23], [68, 1, 20],
  ]) {
    R(c, 52 - half, top, 2 * half + 1, height, k);
    R(c, 54 - half, top, 2 * half - 3, height, top < 30 ? s : b);
    R(c, 54 - half, top, 3, height, top < 44 ? h : s);
  }
  R(c, 37, 26, 14, 2, h);
  R(c, 29, 32, 5, 2, s);
  R(c, 51, 48, 3, 7, w);
  R(c, 48, 52, 8, 5, w);
  R(c, 44, 55, 17, 5, w);
  R(c, 39, 58, 27, 5, w);
  R(c, 35, 61, 35, 5, d);
  R(c, 36, 60, 33, 4, w);
  R(c, 41, 64, 23, 1, w);
  R(c, 36, 66, 33, 1, d);
  if (christmas) hat(c, p);

  // The eyes keep the scale and spacing of the room cat's little gold rectangles.
  for (const side of [-1, 1]) {
    const x = 52 + side * 14;
    R(c, x - 3, 42, 7, 10, g);
    R(c, x - 3, 42, 3, 3, e);
    line(c, x + side * 4, 39, x - side * 3, 35, h, 2);
    R(c, x - side * 4 - 1, 35, 3, 2, h);
    for (let i = 0; i < 2; i++) line(c, 52 + side * 20, 56 + i * 3, 52 + side * (38 - i * 3), 58 + i * 7, h);
  }
  spriteGrid(c, 26, 45, [
    "..a..",
    ".aa..",
    ".aaa.",
    "awaaa",
    "awaaa",
    ".aaa.",
  ], { a: p.winter.snow[2], w: p.winter.snow[4] });
  spriteGrid(c, 46, 54, [
    "....ppppp....",
    "....rpppr....",
    ".....rrr.....",
    ".............",
    "....kkkkk....",
    "...kkkkkkk...",
    "..kkkkkkkkk..",
    "..kkkrrrkkk..",
    "..krrppprrk..",
    "..kkkkkkkkk..",
  ], p.tuxedo);
  poly(c, [[87, 39], [89, 30], [92, 31]], cream);
  poly(c, [[90, 41], [99, 34], [101, 37]], cream);
  poly(c, [[90, 44], [101, 43], [100, 46]], cream);
}

function snacks(c, p) {
  const { k, w, d, r, y } = p.tuxedo;
  const [crust, toast, dough, butter] = p.reading.pages;
  if (christmas) {
    // A scalloped bite missing from the cookie by her paw.
    oval(c, 68, 84, 13, 2, p.reading.shade);
    spriteGrid(c, 56, 64, [
      "...........kkkkk.......",
      "...........kwwwwkk.....",
      "...........kwhhhhhkk...",
      "..........kwhhhhhhhhk..",
      ".......kkkwhhhkkkhhhk..",
      ".......kwhhhhhkkkhhhhk.",
      "......kwhhhhhhhkhhhhdk.",
      ".....kwhhhhhhhhhhhhhddk",
      "..kkkwhhhkkhhhhhhhhhddk",
      "kkwwwhhhkkkhhhhhkkhhddk",
      "kwhhhhhhhkhhhhhhkkhhddk",
      "kwhhhhhhhhhhhhhhhhhhddk",
      "kwhhkkhhhhhhhhhhhhhhddk",
      "kdhhkkkhhhhhhkkhhhhdkk.",
      ".kdhhkhhhhhhkkkhhhddk..",
      ".kddhhhhhhhhhkhhhdddk..",
      "..kdddhhhhhhhhhddddk...",
      "...kkddddddddddhhkk....",
      ".....kkddddddddkk......",
      ".......kkkkkkkk........",
    ], { k: edge, w: butter, h: dough, d: toast });
    for (const [x, v] of [[60, 60], [63, 65], [57, 64], [81, 86], [54, 86], [88, 84]]) {
      R(c, x, v, 2, 3, crust);
      R(c, x, v, 2, 2, dough);
    }
  } else {
    poly(c, [[55, 74], [93, 74], [88, 96], [60, 96]], k);
    poly(c, [[57, 75], [91, 75], [87, 94], [61, 94]], r);
    for (const x of [62, 72, 82]) R(c, x, 76, 4, 16, w);
    for (const [x, v] of [[60, 72], [68, 70], [75, 72], [80, 68], [87, 71], [96, 57], [13, 69], [49, 23]]) {
      spriteGrid(c, x - 4, v - 3, ["...www...", "..wwwww..", ".wwwwyww.", "wwwwwwwww", "ywwyywwwy", ".yyyyyy.."], { w, y });
    }
    R(c, 55, 75, 38, 4, k);
    R(c, 56, 75, 36, 2, cream);
  }
  for (const [x, v] of [[31, 81], [christmas ? 84 : 78, 75]]) {
    oval(c, x, v + 4, 11, 3, p.reading.shade);
    oval(c, x, v, 10, 7, k);
    oval(c, x, v, 9, 6, d);
    oval(c, x, v - 1, 9, 5, w);
    for (const dx of [-3, 3]) R(c, x + dx, v + 1, 1, 4, d);
  }
}

export function snapshot(canvas) {
  const c = canvas.getContext("2d"), p = P[document.documentElement.dataset.mode];
  windowSeat(c, p);
  caught(c, p);
  wood(c, -2, 79, 108, 17);
  snacks(c, p);
}
