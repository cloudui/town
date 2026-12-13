// A pillar box with a letter tucked under the lip of the brass slot.
import { R, rgba } from "../pixel.js";
import { cream, ink, light, line, oval, spriteGrid } from "../harbor/pixels.js";
import { plant, trim, vine } from "../office/furniture.js";
import { christmas } from "../season.js";
import { indoorGarland, indoorTree } from "../christmas/rooms.js";
import { snowman } from "../christmas/finery.js";
import { enamel, peppermint, plate, snowcap, stud } from "./fittings.js";

function envelope(c, p, x, y) {
  const paper = p.kiosk.paper;
  trim(c, x, y, 22, 14, paper[2], cream, paper[0]);
  for (const d of [-1, 1]) {
    line(c, x + 11 + d * 9, y + 11, x + 11, y + 4, paper[1]);
    line(c, x + 11 + d * 10, y + 2, x + 11, y + 8, paper[0], 2);
    line(c, x + 11 + d * 10, y + 2, x + 11, y + 8, cream);
  }
  oval(c, x + 11, y + 8, 2, 2, p.winter.red[1]);
  R(c, x + 10, y + 7, 2, 1, p.winter.red[3]);
}

function lantern(c, p, x, y, side) {
  const a = p.reading, gold = a.brass;
  const metal = p.slate;
  // The bracket turns up over the shade and hooks onto the ring.
  line(c, x, y - 12, x + 13 * side, y, ink, 2);
  R(c, x + Math.min(0, 16 * side), y - 13, 17, 3, ink);
  R(c, x + Math.min(0, 16 * side), y - 13, 17, 1, metal[3]);
  stud(c, p, x + 12 * side, y - 12);
  oval(c, x, y - 9, 3, 4, ink);
  oval(c, x, y - 9, 1, 2, gold[2]);
  plate(c, x - 9, y - 5, 19, 8, ink, 3);
  for (let i = 0; i < 4; i++) {
    R(c, x - 4 - i, y - 4 + i, 9 + i * 2, 1, metal[1]);
    R(c, x - 3 - i, y - 4 + i, 3, 1, metal[3]);
  }
  R(c, x - 8, y, 17, 20, ink);
  const glass = p.kiosk.glass;
  R(c, x - 6, y + 1, 13, 16, glass[1]);
  R(c, x - 5, y + 3, 11, 13, glass[2]);
  if (p.day) {
    // The wick is out. Two panes reflect the sky.
    line(c, x - 5, y + 9, x + 1, y + 3, glass[3], 2);
    line(c, x - 4, y + 12, x + 5, y + 3, glass[3]);
    R(c, x, y + 11, 1, 4, ink);
    R(c, x - 2, y + 14, 5, 2, metal[2]);
  } else {
    R(c, x - 3, y + 5, 7, 10, glass[3]);
    R(c, x - 1, y + 4, 3, 10, cream);
  }
  for (const dx of [-4, 4]) R(c, x + dx, y, 1, 17, glass[0]);
  trim(c, x - 10, y - 1, 21, 4, metal[1], gold[3]);
  trim(c, x - 9, y + 16, 19, 4, metal[1], gold[2]);
  stud(c, p, x, y + 21);
  if (christmas) snowcap(c, p, x - 7, y - 4, 15);
  if (!p.day) {
    light(c, x + 12 * side, y + 9, 25, 53, a.lamp, 0.51);
    light(c, x, y + 9, 14, 22, a.glow, 0.74);
    light(c, x + 22 * side, y + 13, 32, 48, a.lamp, 0.19);
  }
}

// A perforated miniature of the striped lighthouse across the bay.
function postage(c, p, x, y) {
  const a = p.reading;
  const paper = p.kiosk.paper;
  R(c, x - 1, y, 25, 27, paper[1]);
  R(c, x, y, 23, 26, cream);
  for (let i = 1; i < 24; i += 3) {
    for (const dx of [-1, 22]) R(c, x + dx, y + i, 2, 1, paper[3]);
    for (const dy of [0, 25]) R(c, x + i, y + dy, 1, 2, paper[3]);
  }
  R(c, x + 2, y + 2, 19, 22, a.blue);
  R(c, x + 3, y + 3, 17, 20, p.day ? p.slate[3] : a.sky[0]);
  R(c, x + 3, y + 18, 17, 5, p.jade[1]);
  R(c, x + 4, y + 19, 5, 1, p.jade[4]);
  R(c, x + 12, y + 21, 7, 1, p.jade[3]);
  for (const [u, v] of [[5, 9], [16, 5], [17, 13], [7, 4], [6, 15]]) R(c, x + u, y + v, 1, 1, cream);
  spriteGrid(c, x + 6, y + 4, [
    ".....k.....", "....rrr....", "...rhhhr...", "..kkkkkkk..", "...kywyk...",
    "...kywyk...", "..kkkkkkk..", "....wwd....", "....wwd....", "...rrrrb...",
    "...rrrrb...", "...wwwdd...", "...wwwdd...", "..rrrrrrb..", "..wwkkwdd..",
    ".kkkkkkkkk.", "kksskkkkssk",
  ], { k: a.dark, r: p.winter.red[2], b: p.winter.red[0], h: p.winter.red[3], w: cream, y: a.brass[3], d: p.winter.snow[2], s: p.slate[2] });
  if (!p.day) light(c, x + 11, y + 8, 6, 6, a.lamp, 0.65);
  const mark = p.day ? a.wine : a.brass[3];
  // Three waves and a paw-print cancellation mark.
  c.save();
  c.globalAlpha = p.day ? 0.6 : 0.8;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 19; j++) {
    R(c, x - 14 + j, y + 14 + 3 * i + Math.round(Math.sin(j * 0.47)), 1, 1, mark);
  }
  c.translate(x - 22, y + 17);
  for (let i = 0; i < 54; i++) R(c, Math.round(9 * Math.cos(i * 0.117)), Math.round(9 * Math.sin(i * 0.117)), 1, 1, mark);
  oval(c, 0, 2, 3, 2, mark);
  for (const [u, v] of [[-4, -1], [-2, -4], [2, -4], [4, -1]]) oval(c, u, v, 1, 1, mark);
  c.restore();
}

// The stamp opens out into a pair of little gold illustrations in the
// margins. The narrowest phones only have room for the stars.
function nightHarbor(c, p, x, y, width, margin) {
  const a = p.reading, gold = a.brass[3];
  for (const d of [-1, 1]) {
    const inset = margin < 34 ? 9 : 11;
    const at = d < 0 ? x + inset : x + width - inset - 1;
    for (const [i, j] of [[1, 12], [12, 18], [21, 11], [25, 15], [7, 22]]) {
      if (i > margin - 16 || (i === 1 && margin < 34)) continue;
      const u = at - d * i;
      R(c, u, y - j, 1, 1, cream);
      if (i === 1 || i === 25) {
        R(c, u - 1, y - j, 3, 1, gold);
        R(c, u, y - j - 1, 1, 3, cream);
      }
    }
    if (margin < 29) continue;
    const u = d < 0 ? at : at - 20;
    for (const [dx, dy, length] of [[0, 0, 7], [9, 0, 11], [4, 2, 8], [14, 2, 4], [21, 0, 1]]) {
      if (margin >= 34 || dx < 14) R(c, u + dx, y + dy, margin < 34 ? 6 : length, 1, a.lake[2]);
    }
  }
  if (margin < 29) return;
  spriteGrid(c, x + (margin < 34 ? 11 : 15), y - 14, [
    "......g......", ".....wg......", "....wwgg.....", "...wwwgwg....",
    "..wwwwgwwg...", ".wwwwwgwwwg..", "wwwwwwgwwwwg.", "......g......",
    "ggggggggggggg", ".ggggggggggg.", "..ggggggggg..",
  ], { g: gold, w: cream });
  const moon = x + width - (margin < 34 ? 17 : 23);
  spriteGrid(c, moon - 5, y - 15, [
    "...gg.....", "..gg......", ".gg.......", "wgg.......", "wgg.......",
    "wggg......", ".gggg....g", ".ggggggggg", "..ggggggg.", "....ggg...",
  ], { g: gold, w: cream });
  R(c, moon - 2, y - 3, 6, 1, cream);
}

function letter(c, p, x, y, w, h, margin) {
  const paper = p.kiosk.stationery, a = p.reading;
  R(c, x + 3, y, w, h + 4, a.shadow);
  trim(c, x, y, w, h, paper[2], paper[3], paper[0]);
  R(c, x + 3, y + 2, w - 6, h - 6, paper[3]);
  // Warm edges where the lanterns meet the folded paper.
  const shade = c.createLinearGradient(x, y, x + w, y);
  shade.addColorStop(0, rgba(paper[1], 0.52));
  shade.addColorStop(0.12, "transparent");
  shade.addColorStop(0.85, "transparent");
  shade.addColorStop(1, rgba(paper[1], 0.48));
  R(c, x + 3, y + 2, w - 6, h - 6, shade);
  R(c, x + 4, y + h - 6, w - 8, 1, paper[2]);
  // Alternating diagonal bars around the edge of the airmail paper.
  const colors = p.day
    ? [p.winter.red[2], christmas ? p.winter.fir[2] : p.slate[2]]
    : [a.brass[3], p.winter.snow[2]];
  for (let i = 0; i < w - 10; i += 9) {
    for (const v of [y + 3, y + h - 8]) line(c, x + 3 + i, v + 2, x + 6 + i, v, colors[(i / 9) % 2], 2);
  }
  for (let j = 9; j < h - 12; j += 9) {
    for (const u of [x + 3, x + w - 7]) line(c, u, y + j + 2, u + 3, y + j, colors[(j / 9) % 2], 2);
  }
  postage(c, p, x + w - 35, y + 10);
  if (!p.day) nightHarbor(c, p, x, y + h - 14, w, margin);
  for (const [i, color] of [a.shadow, a.shade, a.dim].entries()) R(c, x, y + 2 * i, w, 2, color);
}

export function mailbox(c, scene) {
  const { p, w, h, lights } = scene;
  const red = p.kiosk.enamel, gold = p.reading.brass;
  const mid = w / 2;
  enamel(c, p, 19, 37, w - 38, h - 52, 8);
  for (const x of [24, w - 32]) {
    R(c, x, 45, 8, h - 68, red[2]);
    R(c, x + 1, 45, 2, h - 68, red[4]);
    R(c, x + 3, 45, 1, h - 68, red[5]);
    for (const y of [64, h - 54]) stud(c, p, x + 4, y);
  }
  if (christmas) for (const x of [23, w - 31]) peppermint(c, p, x, 81, h - 33);
  // Layered cap and an enamel plate with two brass pinstripes.
  enamel(c, p, 21, 31, w - 42, 21, 9);
  enamel(c, p, 12, 38, w - 24, 12);
  R(c, 18, 44, w - 36, 1, gold[3]);
  R(c, 20, 50, w - 40, 4, p.reading.shade);
  plate(c, mid - 71, 47, 142, 24, ink, 4);
  plate(c, mid - 70, 48, 140, 21, gold[2], 3);
  plate(c, mid - 69, 49, 138, 19, red[1], 3);
  for (const dx of [-63, 63]) stud(c, p, mid + dx, 58);
  trim(c, 28, 74, w - 56, 13, gold[2], gold[4], gold[0]);
  R(c, 31, 77, w - 62, 8, ink);
  letter(c, p, 34, 81, w - 68, h - 123, scene.margin);
  trim(c, 26, 72, w - 52, 7, red[2], gold[3], red[1]);
  R(c, 31, 74, w - 62, 1, red[4]);
  for (const side of [-1, 1]) lantern(c, p, mid - side * 119, 99, side);

  enamel(c, p, 15, h - 26, w - 30, 13);
  enamel(c, p, 9, h - 17, w - 18, 12);
  R(c, 17, h - 13, w - 34, 1, gold[2]);
  for (const x of [42, mid + 13]) {
    R(c, x, h - 33, 77, 2, red[1]);
    R(c, x, h - 32, 77, 1, gold[2]);
  }
  oval(c, mid, h - 32, 8, 8, ink);
  oval(c, mid, h - 32, 7, 7, gold[2]);
  oval(c, mid, h - 33, 6, 6, gold[3]);
  oval(c, mid, h - 34, 2, 2, ink);
  R(c, mid - 1, h - 33, 3, 5, ink);

  if (christmas) {
    snowcap(c, p, 27, 32, w - 54);
    snowcap(c, p, 14, h - 16, w - 28);
    for (const x of [15, 202]) indoorGarland(c, p, x, 43, 47, lights);
    snowman(c, p, 24, h - 9);
    indoorTree(c, p, w - 24, h - 8, 39, lights);
  } else {
    vine(c, 23, 45, 27);
    vine(c, w - 24, 45, 24);
    plant(c, 24, h - 8);
    plant(c, w - 25, h - 8);
  }
  R(c, 34, 34, 38, 3, p.reading.shade);
  envelope(c, p, 49, 18);
  envelope(c, p, 34, 21);
  scene.cat = { x: 73, feet: 33 };
}
