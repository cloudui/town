// Indoor trees, gifts, mistletoe, knit stockings and a mug of cocoa. All coordinates are room pixels.
import { R } from "../pixel.js";
import { light, ink, cream, oval, spriteGrid } from "../harbor/pixels.js";
import { fan, graphics } from "../office/computer.js";
import { fir, trimFir } from "./tree.js";
import { bulb, garland } from "./lights.js";

function bow(c, p, x, y) {
  const [b, r, h, l] = p.winter.red;
  spriteGrid(c, x - 6, y - 5, [
    ".bbb.....bbb.",
    "bhhhb...bhhhb",
    "bhlrhb.bhrlhb",
    "bhrbhrhrhbrhb",
    ".brhhhlhhhrb.",
    "...bbrhrbb...",
    "...brb.brb...",
  ], { b, r, h, l });
}

// Opposite pairs of leaves and white berries tied to the beam.
export function mistletoe(c, p, x, y) {
  const { fir, snow } = p.winter;
  R(c, x, y, 1, 9, p.reading.brass[2]);
  spriteGrid(c, x - 10, y + 6, [
    "..........k..........",
    ".........kgk.........",
    "........kgkgk........",
    "......kkgkkkgkk......",
    "....kkgkgkgkgkgkk....",
    "...khhgkgkgkgkhhgk...",
    "..khhgkkgkgkgkkghhk..",
    ".khggkkhgkgkghkkgghk.",
    ".kggkkhhgkgkghhkkggk.",
    ".kkk.khgkgkgkghk.kkk.",
    "....khggkgkgkgghk....",
    "....kggkhgkghkggk....",
    "....kkkhhgkghhkkk....",
    "......khgk.kghk......",
    ".....khggk.kgghk.....",
    ".....kggk...kggk.....",
    ".....kkk.....kkk.....",
  ], { k: fir[0], g: fir[3], h: fir[5] });
  for (const [dx, dy] of [[-2, 12], [2, 13], [-1, 16]]) {
    oval(c, x + dx, y + dy + 1, 2, 2, fir[0]);
    oval(c, x + dx, y + dy, 1, 1, snow[3]);
    R(c, x + dx - 1, y + dy - 1, 2, 2, cream);
  }
  bow(c, p, x, y + 6);
}

function wrapped(c, p, x, y, w, h, color) {
  const gold = p.winter.gold;
  oval(c, x, y, w / 2 + 2, 2, p.reading.shadow);
  const left = x - w / 2;
  R(c, left, y - h, w, h, ink);
  R(c, left + 1, y - h + 1, w - 2, h - 2, color[2]);
  R(c, left + 1, y - h + 1, 3, h - 2, color[3]);
  R(c, left + w - 4, y - h + 1, 3, h - 2, color[1]);
  R(c, left - 1, y - h - 1, w + 2, 5, ink);
  R(c, left, y - h, w, 3, color[3]);
  R(c, x - 2, y - h, 4, h - 1, gold[1]);
  R(c, x - 1, y - h, 2, h - 1, gold[3]);
  bow(c, p, x, y - h);
}

function gpuGift(c, p, x, y) {
  // Same shroud and twin fans as the PC, with a bare bracket and gold PCIe contacts.
  c.save();
  c.translate(x - 24, y - 28);
  const { gold, snow } = p.winter;
  oval(c, 24, 27, 24, 3, p.reading.shadow);
  R(c, 2, 5, 3, 23, snow[1]);
  R(c, 0, 5, 5, 2, snow[4]);
  R(c, 2, 7, 1, 20, snow[3]);
  R(c, 8, 25, 25, 3, gold[1]);
  for (let i = 9; i < 33; i += 2) R(c, i, 26, 1, 2, gold[3]);
  graphics(c, !p.day);
  for (const u of [13, 35]) fan(c, u, 16, 0);
  c.restore();
}

// Leave room for the branches above the card in the narrower office.
function smallGpuGift(c, p, x, y) {
  const { snow, gold } = p.winter;
  oval(c, x, y, 17, 2, p.reading.shadow);
  R(c, x - 16, y - 15, 32, 14, ink);
  R(c, x - 15, y - 14, 30, 12, snow[1]);
  R(c, x - 15, y - 14, 30, 1, snow[3]);
  R(c, x - 18, y - 16, 4, 2, snow[3]);
  R(c, x - 17, y - 15, 2, 15, snow[2]);
  for (let i = -11; i <= 7; i += 2) R(c, x + i, y - 1, 1, 2, gold[2]);
  for (const u of [x - 8, x + 8]) {
    oval(c, u, y - 8, 5, 5, ink);
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      R(c, u + Math.round(3 * Math.cos(a)) - 1, y - 9 + Math.round(3 * Math.sin(a)), 2, 2, p.tuxedo.h);
    }
    R(c, u - 1, y - 9, 2, 2, snow[3]);
  }
}

// Lift the ribbon free, then let the bow tumble onto the floor beside the GPU.
export function gpuRibbon(c, p, compact, t) {
  const { red, gold } = p.winter;
  const x = compact ? 140 : 431, y = 120, h = compact ? 15 : 21;
  const u = x + Math.round((compact ? 20 : 26) * t);
  const v = y - h + Math.round(t * (h + 2) - 88 * t * (1 - t));
  const length = Math.round((h - 1) * (1 - 3 * t));
  if (length > 0) {
    if (!compact) R(c, x - 3, y - h, 6, length + 1, red[1]);
    R(c, x - 2, y - h, 4, length, red[2]);
    R(c, x - 2, y - h, 1, length, red[3]);
  }
  if (t > 0) {
    const tail = Math.round(4 * Math.sin(Math.PI * t));
    for (const d of [-1, 1]) {
      R(c, u + d * 2 - 1, v, 3, 3 + tail, red[1]);
      R(c, u + d * 3 - 1, v + 1, 2, 2 + tail, red[2]);
    }
    if (t === 1) oval(c, u, v + 3, 8, 1, p.reading.shadow);
    for (const [dx, delay] of [[-10, .15], [5, .32], [13, .45]]) {
      const size = Math.round(3 - Math.abs(t - delay - .18) * 16);
      if (size < 1) continue;
      const top = y - h - Math.round((t - delay) * 25);
      R(c, x + dx - size, top, size * 2 + 1, 1, gold[2]);
      R(c, x + dx, top - size, 1, size * 2 + 1, cream);
    }
  }
  bow(c, p, u, v);
}

// The rooms darken the wall and furniture after painting. Save the bulbs in
// room coordinates so their cores stay bright through that last shadow pass.
export function roomBulb(c, p, x, y, i, lights, onTree = false) {
  if (p.day) return bulb(c, p, x, y, i);
  const { e, f } = c.getTransform();
  lights.push([x + e, y + f, i, onTree]);
}

export function lightRoom(c, p, lights) {
  for (const [x, y, i, onTree] of lights) {
    bulb(c, p, x, y, i);
    // Tree lights are close enough to share the glow of their neighbors.
    if (onTree) continue;
    const color = p.winter.bulbs[i];
    light(c, x, y, 11, 10, color, 0.26);
    light(c, x, y, 4, 4, color, 0.4);
    R(c, x, y, 1, 1, cream);
  }
}

export function indoorTree(c, p, x, y, height, lights, office = false) {
  const tree = { x, y, height };
  const { fir: green, gold } = p.winter;
  const radius = Math.floor(height * 0.43);
  oval(c, x, y - 1, radius, 4, p.reading.shadow);
  light(c, x, y - height / 2, height, height, gold[1], p.day ? 0.1 : 0.18);
  fir(c, p, tree);
  trimFir(tree, (u, v, i) => R(c, u, v, 1, 1, gold[i % 2 ? 0 : 2]), (u, v, i) => roomBulb(c, p, u, v, i, lights, true));
  light(c, x, y - height - 3, 12, 12, gold[2], p.day ? 0.25 : 0.55);
  if (office) {
    wrapped(c, p, x - 12, y + 2, 16, 14, green);
    wrapped(c, p, x - 3, y + 5, 14, 11, p.winter.red);
    if (height < 50) smallGpuGift(c, p, x + 20, y + 6);
    else gpuGift(c, p, x + 21, y + 6);
  } else {
    wrapped(c, p, x - 9, y, 14, 11, green);
    wrapped(c, p, x + 5, y + 1, 12, 9, p.winter.red);
  }
}

// The larger stocking has an E. The kitten's has a paw.
export function stockings(c, p, x, y) {
  const { red, fir, gold } = p.winter;
  const colors = { k: ink, y: gold[2], w: cream, d: p.reading.pages[2], r: red[1], R: red[2], h: red[3], g: fir[2], l: fir[4] };
  spriteGrid(c, x, y, [
    "................kyk.",
    "................krk.",
    "......kkkkkkkkkkkkk.",
    "......kwwwwwwwwwwwk.",
    "......kwwwwwwwwwwwk.",
    "......kwwwwwwwwwwwk.",
    "......kdddddddddddk.",
    ".......krrrrrrrrrk..",
    ".......khRRRRRRRrk..",
    ".......khRwwwwwRrk..",
    ".......khRwRRRRRrk..",
    ".......khRwRRRRRrk..",
    ".......khRwwwwRRrk..",
    ".......khRwRRRRRrk..",
    ".......khRwRRRRRrk..",
    ".......khRwwwwwRrk..",
    ".....kkkhRRRRRRRrk..",
    "...kkhhhRRRRRRwwwk..",
    ".kkwwdhRRRRRRwwwwk..",
    "kwwwwwdRRRRRRwwwdk..",
    "kwwwwwdRRRRRrdddk...",
    "kwwwwdrRRRRrrrrk....",
    ".kdddrrrrrrrrkk.....",
    "..kkrrrrrrrkk.......",
    "....kkkkkkk.........",
  ], colors);
  spriteGrid(c, x + 23, y, [
    "..............kyk",
    "..............kgk",
    ".....kkkkkkkkkkkk",
    ".....kwwwwwwwwwwk",
    ".....kwwwwwwwwwwk",
    ".....kddddddddddk",
    "......klgggggggk.",
    "......klggwgwggk.",
    "......klgwgggwgk.",
    "......klgggwgggk.",
    "......klggwwwggk.",
    "......klggwwwggk.",
    "....kklggggggggk.",
    "..kkllggggggwwdk.",
    ".kwwwlgggggwwwdk.",
    "kwwwwggggggdddk..",
    "kwwwggggggggkk...",
    ".kddggggggkk.....",
    "..kkkkkkkk.......",
  ], colors);
}

export function cookies(c, p) {
  oval(c, 151, 64, 10, 3, ink);
  oval(c, 151, 63, 10, 2, cream);
  for (const [x, y] of [[146, 62], [154, 62], [149, 59]]) {
    oval(c, x, y, 4, 2, p.winter.cocoa);
    oval(c, x, y - 1, 4, 2, p.reading.pages[1]);
    for (const dx of [-2, 0, 2]) R(c, x + dx, y - (dx ? 1 : 2), 1, 1, ink);
  }
}

export function cocoa(c, p) {
  const { red, cocoa, gold } = p.winter;
  oval(c, 276, 74, 13, 2, p.reading.shadow);
  spriteGrid(c, 264, 50, [
    "..............rrww....",
    ".............rwwwrr...",
    ".............ww..rr...",
    ".............rr..ww...",
    ".............rw.......",
    "............ww........",
    ".....ww..ww.rr........",
    "..kkkkkkkkrwwkkkk.....",
    ".kwwddwwwdwrwwwwwk....",
    ".kwccwwccwwcccccck....",
    ".kwwccccccccccccwk....",
    ".khhwwwwwwwwwwwhhkkkk.",
    ".khhRRRRRRRRRRRrrkrrrk",
    ".khhRRRRRwRRRRRrrkwwrk",
    ".khhRRRwRwRwRRRrrk..rk",
    ".khhRRRRwwwRRRRrrk..rk",
    ".khhRRwwwwwwwRRrrk..rk",
    ".khhRRRRwwwRRRRrrk..rk",
    ".khhRRRwRwRwRRRrrkrrrk",
    "..khRRRRRwRRRRrrrkkkk.",
    "..khRRRRRRRRRRrrk.....",
    "..krrrrrrrrrrrrrk.....",
    "...kyyyyyyyyyyyk......",
    "....kkkkkkkkkkk.......",
  ], { k: ink, r: red[1], R: red[2], h: red[3], w: cream, d: p.reading.pages[2], c: cocoa, y: gold[2] });
}

export function indoorGarland(c, p, x, y, width, lights, title) {
  const span = Math.round(width / Math.max(1, Math.round(width / 40)));
  garland(c, p, x, y, width, 0, span, (u, v, i) => {
    if (title !== undefined && Math.abs(u - title) < 50) return;
    if (i % 2 === 0) roomBulb(c, p, u, v, Math.floor((u - x) / 16) % 6, lights);
    else R(c, u, v - 1, 2, 2, p.winter.red[2]);
  });
}
