// Daylight on the water. The birds and petals only depend on the frame
// timestamp, so the reduced-motion view uses the same tableau at t = 0.
import { R, rng } from "../pixel.js";
import { P } from "../palette.js";
import { christmas, winterBirds } from "../season.js";
import { cream, ink, oval, spriteGrid } from "./pixels.js";
import { sprite } from "../art.js";
import { state } from "../state.js";

const gull = [
  ".......ooo..",
  "......owwwo.",
  "......owokwyy",
  "...oooowwwo.",
  "oooddwwwwo..",
  ".oddddwwwo..",
  "..owwwwwo...",
  "...ooooo....",
  "....y.y.....",
];

const duck = [
  "............kkk...",
  "...........kgggk..",
  "...........kgkgk..",
  "...........kgggyyy",
  "...........kggk...",
  "kk.........kwwk...",
  ".kkkkkkkkkkkbbk...",
  "..ksssssskwbbbk...",
  "...kwwaaaswbbbk...",
  "...ksswwwssbbk....",
  "....kkkkkkkkk.....",
];
const duckling = ["....kkk.", "...kyyyk", "...kykyo", "k..kyyk.", ".kkyyyk.", ".kbyyyk.", "..kkkk.."];

// The hen has a buff eyebrow, a speckled breast and a blue wing bar.
// Each pose ends at the waterline, even when her bill is submerged.
const hen = [
  "...........kkkk...",
  "..........kmmttk..",
  "..........kthhhk..",
  "..........kmkttoo.",
  "..........kmthhk..",
  "kk..kkkkkkkmttk...",
  ".kkmtmtmtmktmtk...",
  "..kmwwwwmtmthtk...",
  "...kaaaamthmtk....",
  "...ktwwthtttk.....",
  "....kkkkkkkk......",
];
const crouch = [
  "............kkkk..",
  "...........kmmttk.",
  "kk..kkkkkk.kthhhk.",
  ".kkmtmtmtmkkmktooo",
  "..kmwwwwmtmmthhk..",
  "...kaaaamthmtkk...",
  "...ktwwthtttk.....",
  "....kkkkkkkk......",
];
const reach = [
  "kk..kkkkkk...kkk..",
  ".kkmtmtmtmkkkmmtk.",
  "..kmwwwwmtmmkthhk.",
  "...kaaaamthtmkkto.",
  "...kttwthttmkthko.",
  "....kkkkkkkk.kk...",
];
const tip = [
  ".kk...............",
  "..kbkk............",
  "..kttbkk..........",
  "...kwtbtk.........",
  "...kawbtbkk.......",
  "....kaatbtbk......",
  "....kwtthtbtk.....",
  ".....khtbtbtk.....",
  "......kkkkkk......",
];
const tail = [
  "......kk..........",
  "......ktk.........",
  ".....kbwbk........",
  ".....ktwtk........",
  ".....kbwak........",
  "....ktbaabk.......",
  "....kttwtbk.......",
  "....kbthttk.......",
  ".....ktbtbk.......",
  ".....kkkkkk.......",
];
const plumage = {
  o: "#cb6939",
  k: ink,
  w: "#fffde1",
  d: "#a3c0cf",
  g: "#28896c",
  s: "#b8a7a0",
  b: "#ad5d37",
  a: "#365e90",
  y: "#ffca47",
  m: P.day.boards[0],
  t: P.day.reading.pages[1],
  h: P.day.clay[5],
};

function swim(c, rows, phase) {
  const small = rows === duckling;
  const w = small || rows === tail ? 4 : 8;
  // The wake spreads from the stern and dissipates as the bird moves.
  for (let i = 0; i < 3; i++) {
    const a = (phase + i / 3) % 1,
      dx = Math.floor(a * 14);
    c.globalAlpha = (rows === tail ? 0.25 : 0.8) * (1 - a);
    for (const sign of [-1, 1]) {
      const h = Math.round(1 + a * (small ? 3 : 5)) * sign;
      R(c, -w - dx, h, 3, 1, "#e3fff6");
    }
  }
  c.globalAlpha = 1;
  oval(c, 0, 1, w, 2, "#1a627c8c");
  R(c, -w, 3, 2 * w - 2, 1, "#ffffe299");
  R(c, w, 0, 3, 1, cream);
  spriteGrid(c, small ? -4 : -8, 1 - rows.length, rows, plumage);
}

function dabble(c, t, phase) {
  // Two dips per crossing, well away from the turns. At t = 0 both birds
  // are upright for reduced motion and the still preview.
  const elapsed = t % 15000 - 4800;
  const distance = Math.abs(elapsed - 1000);
  if (distance >= 1000) swim(c, hen, phase);
  else if (distance >= 860) swim(c, crouch, phase);
  else if (distance >= 680) swim(c, reach, phase);
  else if (distance >= 500) swim(c, tip, phase);
  else {
    swim(c, tail, phase);
    const kick = Math.round(Math.sin(elapsed / 90));
    R(c, -5, -3 + kick, 2, 2, plumage.o);
    R(c, -6, -4 + kick, 2, 2, plumage.y);
  }
  // Broken arcs spread from the bill as it goes under and comes back up.
  for (const start of [240, 1750]) {
    const a = (elapsed - start) / 950;
    if (a < 0 || a >= 1) continue;
    c.globalAlpha = 1 - a;
    for (const d of [-1, 1]) {
      R(c, 4 + d * Math.round(5 + 8 * a), 1, 3, 1, cream);
      R(c, 3 + d * Math.round(3 + 5 * a), 2 + Math.round(3 * a), 4, 1, cream);
    }
    c.globalAlpha = 1;
  }
}

export const gullPlumage = { ...plumage, o: "#564754" };
export const ropeGull = christmas ? [382, 124, -1] : [365, 132, -1];
export { gull as ropeGullGrid };

// A few flecks follow the prevailing breeze from the flowering trees.
const petals = [];
const r = rng(136);
for (const [x, y] of [
  [64, 79],
  [116, 95],
  [247, 23],
  [377, 65],
  [62, 248],
]) {
  for (let i = 0; i < 7; i++) petals.push({ x, y, delay: r(), speed: 0.0001 + r() * 0.0001, drift: 28 + r() * 46 });
}

export function morning(c, t, glints) {
  for (const { x, y, speed, phase, peak } of glints) {
    const a = (0.5 + 0.5 * Math.sin(t * speed + phase)) * peak;
    if (a < 0.08 || (x >= 322 && x <= 336 && y < 310)) continue;
    const u = x + Math.round(1.8 * Math.sin(t * 0.001 + phase));
    c.globalAlpha = Math.min(1, a * 1.55);
    R(c, u, y, 1 + Math.round(3 * a), 1, "#fffde1");
    if (a > 0.57) {
      R(c, u + 1, y - 1, 1, 3, "#ffffe7");
      R(c, u - 2, y + 2, 2, 1, "#e2fffe");
    }
  }
  c.globalAlpha = 1;

  // Stagger the adults in depth so their outlines stay clear as they turn.
  const angle = winterBirds ? t * Math.PI / 30000 : t / 9400;
  const drift = 18 * Math.sin(angle), direction = Math.cos(angle);
  const count = winterBirds ? 2 : 3;
  for (let i = 0; i < count; i++) {
    const lead = winterBirds ? 10 - 20 * i : (1 - i) * 15;
    const x = Math.round(453 + drift + lead * direction + Math.sin(t / 1060 + i * 4)),
      y = Math.round(230 + i * (winterBirds ? 16 : 8) + 3 * Math.sin(t / 3100 + i * 0.9) + Math.cos(t / 760 + i));
    c.save();
    c.translate(x, y);
    c.scale(direction >= 0 ? 1 : -1, 1);
    const phase = (t / 1570 + i * 0.3) % 1;
    if (winterBirds && i === 1) dabble(c, t, phase);
    else swim(c, i === 0 ? duck : duckling, phase);
    c.restore();
  }

  // Gulls on the ropes, one watching the ducks and one looking inland.
  // The second has hopped into the rowboat once the lighthouse trip begins.
  for (const [x, y, dir] of [
    [305, 258, 1],
    ropeGull,
  ]) {
    if (state.trip && x === ropeGull[0]) continue;
    c.save();
    c.translate(x, y);
    c.scale(dir, 1);
    spriteGrid(c, -5, -9, gull, gullPlumage);
    c.restore();
  }

  // A small pennant on the lighthouse. Each strip lags behind the previous one.
  if (!sprite("lighthouse", "day").custom) for (let i = 0; i < 14; i++) {
    const y = 21 + Math.round(Math.sin(i * 0.46 - t / 300) * Math.min(i / 4, 1)),
      h = 6 - Math.floor(i * 0.4);
    R(c, 463 + i, y + ((i / 5) | 0), 1, h, i < 4 ? "#fff5ce" : "#e7503e");
  }

  if (christmas) return;
  for (const { x, y, speed, delay, drift } of petals) {
    const a = (t * speed + delay) % 1;
    c.globalAlpha = Math.min(1, 5 * a, 4 * (1 - a));
    const u = Math.round(x + a * drift + 5 * Math.sin(a * 16)),
      v = Math.round(y + a * 89);
    R(c, u, v, 2, 1, "#ffdfd5");
    R(c, u + 1, v + 1, 1, 1, "#f68794");
  }
  c.globalAlpha = 1;
}
