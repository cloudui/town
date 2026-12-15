// The foreground of Kernel works. All positions are relative to the desk area.
import { R } from "../pixel.js";
import { oval, line, poly, light } from "../harbor/pixels.js";
import { trim, wood, drawer, stack, wash, llama, camera, edge, gold, cream } from "./furniture.js";
import { computer, animateComputer, pc } from "./computer.js";
import { christmas } from "../season.js";
import { cocoa, cookies, indoorTree, stockings } from "../christmas/rooms.js";

function rug(c) {
  R(c, 126, 97, 220, 27, edge);
  for (let x = 129; x < 346; x += 4) {
    R(c, x, 123, 2, 3, "#ffc288");
    R(c, x, 122, 2, 2, "#af5b48");
  }
  for (const [i, v] of ["#702942", "#e58760", "#993849", "#ffc982", "#ad4246", "#be4d4a"].entries()) {
    R(c, 127 + i, 97 + i, 218 - i * 2, 26 - i * 2, v);
  }
  for (let x = 141; x < 345; x += 20) {
    for (const d of [1, -1]) {
      line(c, x - 8, 110, x, 110 + d * 5, "#ef9465");
      line(c, x, 110 + d * 5, x + 8, 110, "#ef9465");
      R(c, x - 2, 110 + d, 5, 1, "#ffca84");
    }
    R(c, x - 3, 110, 7, 1, "#ffca84");
  }
}

function table(c) {
  oval(c, 241, 103, 139, 9, "#28132859");
  // Two runs of cable loop behind the desk.
  for (const x of [169, 243]) {
    for (let i = 0; i <= 95; i++) R(c, x + i, 81 + Math.round(14 * Math.sin((i / 95) * Math.PI)), 1, 2, "#2f2139");
  }
  for (const x of [111, 309]) {
    trim(c, x, 75, 56, 37, "#63323b");
    for (const dx of [1, 46]) trim(c, x + dx, 105, 8, 10, "#703137");
    for (let j = 0; j < 3; j++) drawer(c, x + 1, 78 + j * 11, 54, 12);
    R(c, x, 80, 56, 5, "#34182960");
    R(c, x + 52, 84, 3, 25, "#55293b74");
  }
  wood(c, 106, 74, 263, 9);
  R(c, 107, 81, 261, 2, "#532437");
  trim(c, 101, 70, 273, 10, "#bb5e3d", "#ffbb6c");
  wash(c, 103, 69, 269, 7, "#c36e4b", "#eda867", "#f9bc78");
  R(c, 103, 76, 269, 1, cream);
  R(c, 111, 78, 112, 1, "#e48951");
}

function lamp(c, night) {
  c.save();
  c.translate(108, 10);
  // Articulated green reading lamp with a brass hinge.
  const joints = [
    [11, 60],
    [2, 32],
    [26, 17],
  ];
  for (let i = 0; i < 2; i++) {
    const [x, y] = joints[i],
      [u, v] = joints[i + 1];
    for (const d of [0, 4]) {
      line(c, x + d, y, u + d, v, edge, 3);
      line(c, x + d + 1, y, u + d + 1, v, "#cd804a");
    }
  }
  for (const [x, y] of joints) {
    oval(c, x + 2, y, 4, 4, edge);
    oval(c, x + 2, y, 3, 3, "#c17d4c");
    R(c, x + 1, y - 1, 2, 2, gold);
  }
  trim(c, 2, 59, 24, 5, "#366366", "#79ad92");
  trim(c, 7, 57, 14, 4, "#518079", "#ffde91");
  const cone = [
    [20, 31],
    [38, 26],
    [80, 64],
    [14, 64],
  ];
  if (night) poly(c, cone, "#ffcb6d39");
  oval(c, 34, 31, 5, 5, night ? "#ffbf56" : "#916460");
  oval(c, 34, 31, 4, 4, night ? cream : "#ffdfb3");
  poly(
    c,
    [
      [18, 34],
      [18, 26],
      [24, 18],
      [31, 16],
      [37, 18],
      [44, 26],
    ],
    edge,
  );
  poly(
    c,
    [
      [19, 32],
      [20, 26],
      [25, 19],
      [31, 17],
      [36, 19],
      [42, 26],
    ],
    "#367871",
  );
  poly(
    c,
    [
      [19, 31],
      [20, 26],
      [25, 19],
      [31, 18],
      [24, 27],
      [24, 30],
    ],
    "#6cb795",
  );
  line(c, 18, 33, 43, 25, "#542c34", 3);
  line(c, 18, 33, 43, 25, gold, 2);
  if (night) {
    light(c, 34, 34, 24, 24, "#ff963b", 0.37);
    light(c, 45, 53, 37, 25, "#ffc363", 0.23);
  }
  c.restore();
}

function screen(c, { day, desktop: p }) {
  const night = !day;
  light(c, 215, 40, 86, 54, "#61d1eb", night ? 0.23 : 0.075);
  trim(c, 201, 57, 17, 15, "#8799ae", "#cddbe1");
  trim(c, 193, 69, 33, 4, "#9aa5b3", cream);
  trim(c, 163, 11, 94, 54, "#212436", "#464156", "#201934");
  // A miniature of the four windows. The whole glass is one HTML button.
  R(c, 166, 14, 88, 11, "#22243d");
  R(c, 170, 17, 4, 2, gold);
  R(c, 170, 18, 9, 5, gold);
  R(c, 170, 19, 9, 1, cream);
  for (const x of [242, 246, 250]) R(c, x, 19, 2, 2, p.sun);
  wash(c, 166, 25, 88, 24, ...p.sky);
  wash(c, 166, 49, 88, 12, ...p.sea);
  for (const x of [172, 212]) {
    R(c, x, 27, 36, 19, edge);
    R(c, x + 1, 28, 34, 3, x === 172 ? "#b8bbff" : "#ffb392");
    R(c, x + 1, 42, 34, 3, day ? cream : "#575572");
    R(c, x, 48, 36, 10, "#191b33");
    R(c, x + 1, 49, 34, 2, "#526283");
    R(c, x + 3, 52, x === 172 ? 24 : 17, 1, cream);
    R(c, x + 3, 55, 11, 1, "#8af5d2");
  }
  // The cutaway Sun and the walk along the bay.
  R(c, 173, 31, 34, 11, "#25243a");
  oval(c, 190, 36, 4, 4, gold);
  poly(c, [[190,36], [194,34], [194,41]], "#d35236");
  R(c, 189, 35, 2, 3, cream);
  wash(c, 213, 31, 34, 8, "#644e83", "#ffc085");
  R(c, 213, 39, 34, 3, "#44405a");
  for (const x of [236, 243]) R(c, x, 33, 1, 6, "#b34c49");
  R(c, 230, 36, 17, 1, "#b34c49");
  R(c, 216, 33, 2, 2, cream);
  for (const x of [222, 227]) R(c, x, 37, 2, 4, edge);
  R(c, 250, 62, 3, 1, "#76fcca");
}

function mug(c) {
  trim(c, 146, 55, 16, 11, "#96aa98", cream);
  trim(c, 140, 52, 18, 15, "#fff0b8", cream, "#e3a163");
  R(c, 142, 53, 14, 2, "#7d3b34");
  R(c, 146, 58, 2, 2, edge);
  R(c, 152, 58, 2, 2, edge);
  R(c, 148, 61, 4, 1, edge);
  R(c, 144, 61, 2, 1, "#e19179");
  R(c, 154, 61, 2, 1, "#e19179");
}

function accessories(c, p) {
  stack(c, 143, 75, 2);
  if (christmas) cookies(c, p);
  else mug(c);
  trim(c, 177, 70, 90, 7, "#5a5872", "#91839b");
  trim(c, 184, 69, 54, 7, "#a5aaba", "#dddddb");
  for (let i = 0; i < 13; i++) {
    R(c, 186 + i * 4, 70, 3, 2, i ? "#fff1d3" : "#de7657");
    R(c, 186 + i * 4, 73, 3, 1, "#fffcdf");
  }
  R(c, 199, 73, 17, 1, "#ffefd4");
  oval(c, 253, 72, 5, 3, edge);
  oval(c, 253, 71, 4, 3, cream);
  R(c, 253, 69, 1, 2, "#868999");
}

function chair(c) {
  oval(c, 185, 118, 32, 4, "#2f1a335d");
  trim(c, 181, 95, 7, 20, "#5c5366");
  for (const x of [162, 181, 202]) {
    line(c, 184, 111, x + 2, 116, edge, 3);
    line(c, 184, 111, x + 2, 115, "#827084", 2);
    oval(c, x + 1, 118, 3, 3, edge);
    R(c, x, 117, 2, 1, "#74647b");
  }
  trim(c, 167, 96, 41, 6, "#375164", "#5d9b91");
  trim(c, 195, 89, 5, 11, "#563440");
  trim(c, 191, 87, 13, 5, "#713b37");
  trim(c, 154, 87, 4, 13, "#563440");
  trim(c, 149, 85, 12, 5, "#733831");
  trim(c, 160, 74, 32, 29, "#38596a", "#66a38e");
  trim(c, 157, 68, 36, 30, "#3a716e", "#7bbd98", "#304659");
  trim(c, 159, 66, 32, 31, "#49887c", "#a2cf9e", "#345663");
  R(c, 159, 70, 2, 23, "#68a689");
  R(c, 190, 70, 2, 25, "#39616a");
  R(c, 160, 67, 30, 2, "#73b598");
  for (const x of [163, 185]) R(c, x, 71, 1, 22, "#35566566");
  R(c, 171, 74, 8, 4, "#2f4a5c");
  R(c, 172, 75, 6, 2, gold);
  trim(c, 172, 92, 6, 14, "#485263", "#887985");
}

// A flared cinema tub with a few loose kernels on the desktop.
function popcorn(c, night) {
  c.save();
  c.translate(274, 74);
  const paper = night ? "#e6b897" : "#fff1c6";
  const red = night ? "#c3504d" : "#e35b47";
  oval(c, 1, 0, 12, 2, "#51223e72");
  for (let i = 0; i < 18; i++) {
    const half = 8 + Math.floor(i / 6);
    R(c, -half, -i, half * 2 + 1, 1, edge);
    if (!i) continue;
    R(c, 1 - half, -i, half * 2 - 1, 1, red);
    for (const d of [-1, 1]) {
      R(c, d * Math.round(half * 0.46) - 1, -i, 3, 1, paper);
      R(c, d * (half - 1), -i, 1, 1, paper);
    }
    R(c, half - 4, -i, 4, 1, "#61253f55");
  }
  R(c, -8, -1, 17, 1, "#923744");
  const kernels = [
    [-8, -19],
    [-4, -21],
    [1, -23],
    [6, -21],
    [9, -19],
    [-3, -18],
    [4, -19],
    [0, -17],
    [-14, -1],
    [-10, -2],
    [13, 0],
  ];
  for (const [x, y] of kernels) {
    oval(c, x, y, 2, 2, "#a3603c");
    oval(c, x, y, 2, 1, gold);
    R(c, x - 1, y - 2, 3, 2, paper);
    R(c, x - 2, y - 1, 2, 2, cream);
  }
  R(c, -11, -17, 23, 3, edge);
  R(c, -10, -17, 21, 2, paper);
  R(c, -9, -15, 19, 1, "#96374a");
  c.restore();
}

export function desk(c, p, compact, lights) {
  const night = !p.day;
  if (night) {
    light(c, 194, 48, 83, 61, "#65ffff", 0.15);
  } else {
    // Hardware and the angled lamp cast shadows on the plaster to the right.
    R(c, 171, 16, 95, 56, "#62274048");
    line(c, 126, 69, 116, 44, "#77323955", 5);
    line(c, 116, 44, 145, 32, "#77323955", 5);
    oval(c, 145, 37, 13, 8, "#77323955");
  }
  rug(c);
  table(c);
  lamp(c, night);
  screen(c, p);
  computer(c, night, compact);
  if (christmas) {
    cocoa(c, p);
    indoorTree(c, p, compact ? 120 : 410, 114, compact ? 44 : 67, lights, true);
    if (compact) stockings(c, p, 263, 78);
  } else popcorn(c, night);
  // The bookshelves are out of frame on phones.
  if (compact) {
    llama(c, pc.x + 23, pc.y, night);
    camera(c, pc.x + 44, pc.y);
  }
  accessories(c, p);
  chair(c);
  if (night) {
    light(c, 144, 76, 61, 58, "#ff9b32", 0.11);
    light(c, 241, 66, 47, 37, "#70eeff", 0.12);
  } else light(c, 118, 93, 116, 49, "#ffde88", 0.13);
}

export function animateDesk(c, t, p) {
  animateComputer(c, t, p);
  if (t % 1200 < 700) R(c, 188, 54, 2, 3, "#9cffe6");
  for (let j = 0; j < 6; j++) {
    const k = (t / 2550 + j / 6) % 1;
    c.globalAlpha = 0.58 * (1 - k);
    R(c, (christmas ? 271 : 149) + Math.round(2 * Math.sin(9 * k + t / 480)), (christmas ? 54 : 50) - ~~(k * 14), 2, 2, cream);
  }
  c.globalAlpha = 1;
}
