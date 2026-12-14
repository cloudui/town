// Front view of the red crane. The moving parts pass behind the prize
// hatch and the near row of capsules, but in front of the painted sky.
import { mk, R, rng, rgba } from "../pixel.js";
import { cream, ink, light, line, oval, pick, spriteGrid } from "../harbor/pixels.js";
import { trim, wash } from "../office/furniture.js";
import { enamel, plate, stud } from "./fittings.js";
import { logos } from "../../content/logos.js";

function lamp(c, p, x, y) {
  const b = p.reading.brass;
  oval(c, x, y + 1, 2, 2, b[0]);
  oval(c, x, y, 2, 2, b[2]);
  oval(c, x, y, 1, 1, b[4]);
  R(c, x, y - 1, 1, 1, cream);
  if (!p.day) light(c, x, y, 9, 9, b[3], .57);
}

function sparkle(c, x, y, color) {
  R(c, x, y - 3, 1, 7, color);
  R(c, x - 2, y, 5, 1, color);
  R(c, x - 1, y - 1, 3, 3, color);
}

function sky(c, p) {
  const { velvet, cloth, foil } = p.reading;
  const r = rng(393);
  wash(c, 12, 35, 196, 132, ...(p.day ? [velvet[0], velvet[2], velvet[4]] : [ink, cloth.blue[0], cloth.blue[2]]));
  for (let i = 0; i < 58; i++) {
    const x = 17 + ~~(r() * 183), y = 54 + ~~(r() * 73);
    if (i % 9 === 0) sparkle(c, x, y, p.day ? velvet[4] : cloth.blue[3]);
    else R(c, x, y, 1, 1, p.day ? velvet[5] : foil.b);
  }
  // Scallops on the backboard echo the waves in the harbor.
  for (let j = 0; j < 2; j++) {
    for (let x = 13 - j * 12; x < 221; x += 25) {
      const y = 139 + 9 * j + Math.round(4 * Math.sin(x / 21));
      oval(c, x, y, 17, 15, p.day ? velvet[4 - j] : cloth.blue[3 - j]);
      oval(c, x, y + 2, 17, 15, p.day ? velvet[3 - j] : cloth.blue[2 - j]);
    }
  }
  light(c, 110, 58, 119, 84, p.day ? foil.m : foil.b, .15);
  wash(c, 12, 40, 196, 18, p.hall.shadow, "transparent");
  trim(c, 13, 39, 194, 6, velvet[1], velvet[5], ink);
  for (let x = 17; x < 207; x += 5) R(c, x, 42, 2, 2, velvet[0]);
}

function capsules(c, p, front) {
  const r = rng(front ? 44 : 392);
  const { lime, berry, peach, mint, blue, cherry } = p.kiosk.scoops;
  for (let x = 65; x < 215; x += 12 + ~~(r() * 5)) {
    const y = (front ? 166 : 148) + ~~(r() * 7);
    const [shadow, body, shine] = pick(r, [lime, berry, peach, mint, blue, cherry]);
    const radius = 8 + ~~(r() * 4);
    oval(c, x, y, radius, radius, ink);
    oval(c, x, y, radius - 1, radius - 1, shadow);
    oval(c, x, y - 2, radius - 1, radius - 3, body);
    R(c, x - 4, y - radius + 3, 5, 2, shine);
    R(c, x - 6, y - radius + 5, 2, 2, cream);
    line(c, x - radius + 1, y + 2, x + radius - 2, y - 2, shadow);
    if (!front) oval(c, x, y, radius, radius, p.hall.shade);
  }
}

// The close-up plush has its own silhouette, stitching and scarf at this scale.
const plush = [
  "...kkk.......kkk.................",
  "..kwwwk.....kwwwk................",
  "..kwppk.....kwppk................",
  "..kwppk.kkk.kwppk................",
  "..kwswkkwwwkkwswk................",
  "...kwwwwwwwwwwwk.................",
  "..kwwwwwwwwwwwwwk................",
  ".kwwwwwwwwwwwwwwsk...............",
  ".kwwwwwwwwwwwwwwsk...............",
  "kwwwwwwwwwwwwwwwssk..............",
  "kwwwkkwwwwwwkkwwssk..............",
  "kwwwkhwwwwwwkhwwssk..............",
  "kwwwkkwwwwwwkkwwssk..............",
  "kwpppwwsssswwpppssk..............",
  "kwppwsssssssswppssk..............",
  ".kwwssskkkkssswwsk...............",
  ".kwwssssksssswwwsk...............",
  "..kwwssksksswwwsk................",
  "...kwwwwwwwwwwssk................",
  "....ksssssssssskk................",
  "...krrrrrrrrrrrrrk...............",
  "...kRrrrrrrrrrrRdk...............",
  "....kdddddddddrrdk.kkk.kkk...kkk.",
  "....kwwwkkgkkwrRdkkwwwkwwwkkkwwwk",
  "....kwwwkgggkwrRdwwwwwwwwwwkwsssk",
  "....kwwwskgkswrRdwwwwwwwwwwwkssk.",
  "....kwwwwkkwwwrddwwwwwwwwwwwwkk..",
  "....kwwwwwwwwwrRrwwwwwwwwwwwwsk..",
  "....kwwwwwwwwwwwwwwwwwwwwwwwwsk..",
  "....kwwwwwwwwwwwwwwwwwwwwwwwssk..",
  "....kwwwwwwwwwwwwwwwwwwwwwwwwsk..",
  "....kswwwwwwwwwwwwwwwwwwwwwsssk..",
  ".....kwwwwwwwwwwwwwwwwwwwwwwsk...",
  ".....kwwwwssssssssssssswwwwssk...",
  ".....kwwwsskksssssssskkwwwsssk...",
  ".....kwwwskdskkkkkkkkskwwwskk....",
  ".....kwwwskssk.....ksskwwwsk.....",
  ".....ksssskssk.....ksskssssk.....",
  "......kkkk.kk.......kk.kkkk......",
];

function toy(c, p, x, feet) {
  const { pages, cloth, brass } = p.reading;
  spriteGrid(c, x - 16, feet - plush.length, plush, {
    k: p.reading.dark, w: p.day ? cream : pages[4], h: cream, s: pages[2],
    p: cloth.wine[3], r: cloth.wine[2], R: cloth.wine[3], d: cloth.wine[0], g: brass[3],
  });
}

function claw(c, p, { x, hook, y, grip, toyX, feet, won }) {
  const { brass, foil, velvet } = p.reading;
  // The carriage stays on the rail while the cable and pincers swing below.
  for (let j = -2; j <= 2; j++) line(c, x + j, 45, hook + j, y, j === -1 ? velvet[4] : ink);
  for (const u of [x - 8, x + 8]) {
    oval(c, u, 42, 4, 4, ink);
    oval(c, u, 42, 2, 2, velvet[4]);
    R(c, u, 42, 1, 1, cream);
  }
  trim(c, x - 9, 38, 19, 10, brass[2], brass[4], brass[0]);
  R(c, x - 5, 42, 11, 2, brass[0]);
  R(c, x - 4, 42, 8, 1, foil.m);
  // The arms pass behind the ears. Only the two curved tips come forward.
  const elbow = 22 - Math.round(4 * grip), tip = 18 - Math.round(9 * grip);
  const metal = [[-2, ink], [2, ink], [0, foil.b], [-1, cream], [1, velvet[4]]];
  for (const side of [-1, 1]) {
    for (const [dx, color] of metal) {
      line(c, hook + dx, y, hook + side * elbow + dx, y + 12, color, 4);
    }
  }
  if (!won) toy(c, p, toyX, feet);
  for (const side of [-1, 1]) {
    const edge = hook + side * elbow;
    const end = hook + side * tip;
    for (const [dx, color] of metal) {
      line(c, edge + dx, y + 12, edge + dx, y + 23, color, 2);
      line(c, edge + dx, y + 23, end + dx, y + 31, color, 3);
    }
    oval(c, edge, y + 13, 4, 4, ink);
    oval(c, edge, y + 13, 3, 3, velvet[4]);
    oval(c, edge, y + 13, 1, 1, cream);
    oval(c, end, y + 32, 2, 2, ink);
    R(c, end - 1, y + 31, 3, 2, foil.b);
  }
  trim(c, hook - 6, y - 6, 13, 7, brass[2], brass[4], brass[0]);
  trim(c, hook - 8, y - 2, 17, 8, brass[1], brass[3], brass[0]);
  R(c, hook - 5, y + 1, 11, 2, brass[3]);
}

function casing(c, p) {
  const red = p.kiosk.enamel, { brass, velvet } = p.reading;
  for (const x of [13, 182]) trim(c, x, 238, 25, 10, red[0], red[2], ink);
  enamel(c, p, 3, 22, 214, 223);
  trim(c, 10, 31, 200, 142, red[1], red[0], red[5]);
  trim(c, 13, 175, 44, 62, red[2], red[0], red[5]);
  trim(c, 16, 178, 38, 56, ink, red[1], red[4]);
  wash(c, 18, 182, 34, 50, ink, velvet[0]);
  for (const y of [184, 190]) {
    line(c, 29, y, 35, y + 4, brass[2], 2);
    line(c, 35, y + 4, 41, y, brass[2], 2);
  }
  trim(c, 61, 175, 142, 30, velvet[0], red[0], red[5]);
  trim(c, 63, 177, 138, 26, velvet[0], velvet[2], ink);
  for (const x of [9, 210]) {
    stud(c, p, x, 172);
    stud(c, p, x, 236);
  }
  enamel(c, p, 0, 0, 220, 37, 7);
  plate(c, 34, 6, 152, 23, red[0], 5);
  plate(c, 35, 7, 150, 21, brass[2], 4);
  plate(c, 36, 8, 148, 19, red[1], 4);
  spriteGrid(c, 13, 11, logos.llama.rows, logos.llama.colors);
  plate(c, 190, 7, 21, 21, red[0], 3);
  plate(c, 191, 8, 19, 18, red[2]);
  for (let x = 41; x <= 179; x += 14) {
    lamp(c, p, x, 4);
    lamp(c, p, x, 31);
  }
  for (const x of [8, 211]) for (let y = 47; y < 169; y += 23) lamp(c, p, x, y);
}

function chute(c, p) {
  const { brass, velvet } = p.reading;
  R(c, 12, 139, 46, 32, ink);
  trim(c, 53, 125, 7, 47, velvet[2], velvet[4], ink);
  trim(c, 51, 124, 11, 6, brass[2], brass[4], brass[0]);
  trim(c, 11, 141, 47, 31, velvet[1], velvet[3], ink);
  for (let x = 12; x < 52; x += 10) {
    line(c, x, 150, x + 5, 144, brass[3], 3);
  }
  for (const dx of [-1, 1]) line(c, 35, 164, 35 + dx * 8, 158, brass[3], 3);
}

// Only the moving parts are redrawn during a play.
export function craneArt(canvas, p) {
  const c = canvas.getContext("2d");
  const back = mk(canvas.width, canvas.height), b = back.getContext("2d");
  const front = mk(canvas.width, canvas.height), f = front.getContext("2d");
  const glass = new Path2D();
  glass.rect(12, 37, 196, 134);
  casing(b, p);
  b.clip(glass);
  sky(b, p);
  capsules(b, p, false);
  f.save();
  f.clip(glass);
  capsules(f, p, true);
  chute(f, p);
  for (const x of [13, 18, 188]) line(f, x, 92, x + 23, 47, rgba(cream, .09), x === 13 ? 11 : 4);
  f.restore();
  if (!p.day) light(f, 110, 40, 133, 33, p.reading.glow, .18);
  return frame => {
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.drawImage(back, 0, 0);
    const { toyX, feet, won } = frame;
    c.save();
    c.clip(glass);
    if (!won && toyX > 60 && feet <= 155) oval(c, toyX, 154, 16, 3, p.hall.shadow);
    claw(c, p, frame);
    c.restore();
    c.drawImage(front, 0, 0);
    if (!won && feet > 180) {
      c.save();
      c.beginPath();
      c.rect(18, 180, 34, 52);
      c.clip();
      toy(c, p, toyX, feet);
      c.restore();
    }
    if (won && !frame.collected) {
      toy(c, p, 35, 232);
      for (const [x, y] of [[23,191],[51,199],[42,187]]) sparkle(c, x, y, p.reading.brass[4]);
      light(c, 35, 210, 46, 47, p.reading.lamp, .25);
    }
  };
}
