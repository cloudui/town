// The three on the gallery, seen from behind: me, the cat and the gull who
// rode out. Each is a sprite of its own so a PNG can replace it. The lamp is
// above them, so they are dark shapes with a warm edge along the top. Also owns
// the small motions of the code-drawn ones, the little gull of the boat ride
// and the two faces in the dialogue box.
import { R } from "../pixel.js";
import { christmas } from "../season.js";
import { spriteGrid } from "../harbor/pixels.js";
import { catHead } from "../harbor/cat.js";
import { santaHat } from "../christmas/finery.js";

// Sprite sizes. Each is anchored by the middle of its bottom row.
export const sizes = { keeper: [27, 40], keepercat: [24, 23], gull: [13, 12] };

// Sitting on the boards in a winter coat, hat flopped to one side, scarf down the back.
const me = [
  "..........hHHh.............",
  ".........hHHHHh............",
  "........hHHHiiih...........",
  "........hHHiiiiih..........",
  ".......hHHiiiiiiihh........",
  ".......hHiiiiiiiiihhh......",
  ".......hiiiiiiiiiih.hhTT...",
  "......TTTTTTTTTTTTT..TTTT..",
  "......wTTTTTTTTTTww..wTTw..",
  "......twwwwwwwwwwwt...ww...",
  ".......jjjjjjjjjjj.........",
  ".......jjjjjjjjjjj.........",
  "........jjjjjjjjj..........",
  ".......eeSSSSSSSSSs........",
  "......eSSSSSSSSSSsss.......",
  "....rrrsSSssssssssssrrr....",
  "..rrrqkkksSSskkkkkkkkqrrr..",
  ".rrqkkkkkksSskkkkkkkkkkqrr.",
  ".rqkkkkkkksSskkkkkkkkkkkqr.",
  ".qkkdkkkkksSskkkkkkkkdkkkq.",
  "qkkkdkkkkksSskkkkkkkkdkkkkq",
  "qkkkdkkkkksSskkkkkkkkdkkkkq",
  "kkkkdkkkkkeeekkkkkkkkdkkkkk",
  "kkkkdkkkkkssskkkkkkkkdkkkkk",
  "kkkkdkkkkks.skkkkkkkkdkkkkk",
  "kkkkdkkkkkkkkkkkkkkkkdkkkkk",
  "kkkkdkkkkkkkkkkkkkkkkdkkkkk",
  "kkkkdkkkkkkkkkkkkkkkkdkkkkk",
  "kkkkdkkkkkkkkkkkkkkkkdkkkkk",
  "kkkkdkkkkkkkkkkkkkkkkdkkkkk",
  "kkkkddkkkkkkkkkkkkkkddkkkkk",
  ".kkkkdkkkkkkkkkkkkkkdkkkkk.",
  ".kkkkdkkkkkkkkkkkkkkdkkkkk.",
  ".kkkkkdkkkkkkkkkkkkdkkkkkk.",
  "..kkkkkddddddddddddkkkkkk..",
  "..kkkkkkkkkkkkkkkkkkkkkkk..",
  ".kkkkkkkkkkkkkkkkkkkkkkkkk.",
  ".kkkkkkkkkkkkkkkkkkkkkkkkk.",
  "..kkkkkkkkkkkkkkkkkkkkkkk..",
  "...kkkkkkkkkkkkkkkkkkkkk...",
];

// The cat beside me, ears up, tail laid along the boards. Her hat sits over
// one ear, so the other still says cat.
const cat = [
  "........................",
  "........................",
  "........................",
  "..r.........r...........",
  ".rkk.......kkr..........",
  ".kkkk.....kkkk..........",
  ".kkkkrrrrrkkkk..........",
  "kkkkkkkkkkkkkkk.........",
  "kkkkkkkkkkkkkkk.........",
  "kkkkkkkkkkkkkkk.........",
  ".kkkkkkkkkkkkk..........",
  "..ccccccccccc...........",
  "..rkkkkkkkkkr...........",
  ".rkkkkkkkkkkkr..........",
  ".kkkkdddddkkkk..........",
  "kkkkkkkkkkkkkkk.........",
  "kkkkkdddddkkkkk.........",
  "kkkkkkkkkkkkkkk.........",
  "kkkkkkkkkkkkkkk.........",
  "kkkkkkkkkkkkkkk.........",
  "kkkkkkkkkkkkkkkk........",
  ".kkkkkkkkkkkkkkkk.......",
  "..kkkkkkkkkkkkk.........",
];
const catHat = [
  ".hH.....",
  "hHiiw...",
  "hiiih...",
  "TTTTTt..",
  "wwwwwt..",
];
// Her tail from the hip to the tip. The last few pixels lift when it flicks.
const tail = [[15, 21], [16, 21], [17, 21], [18, 21], [19, 20], [20, 20], [21, 19], [22, 18], [22, 17]];

// Two strides for the dash along the deck, nose first.
const dash = [
  [
    "....................k.k...",
    "k..................kkkkr..",
    ".kk................kkkkkk.",
    "..kkk..rrrrrrrrrrrkkkkkkk.",
    "...kkkkkkkkkkkkkkkkkkkkk..",
    "....kkkkkkkkkkkkkkkkkk....",
    "....kkkkkkkkkkkkkkkkk.....",
    "...kkkkkkkkkkkkkkkkkk.....",
    "..kkk.kk.......kk..kkk....",
    ".kk...k.........k....kk...",
    "kk....................kk..",
  ],
  [
    "....................k.k...",
    "...................kkkkr..",
    "kk.................kkkkkk.",
    ".kkkk..rrrrrrrrrrrkkkkkkk.",
    "...kkkkkkkkkkkkkkkkkkkkk..",
    "....kkkkkkkkkkkkkkkkkk....",
    "....kkkkkkkkkkkkkkkkk.....",
    "....kkkkkkkkkkkkkkkk......",
    ".....kkkk.....kkkk........",
    "......kkkk...kkk..........",
    ".......kk....kk...........",
  ],
];

// The gull on the rail, looking toward us two. Every so often it looks out to sea.
const perch = [
  "...hww.......",
  "..hwwww......",
  "yyhkwww......",
  "..hwwwww.....",
  "...wwwwggg...",
  "...wwwggggg..",
  "...wwgggggggd",
  "....wwggggdd.",
  ".....wwwwd...",
  "......o.o....",
  "......o.o....",
  ".....oo.oo...",
];
const perchAway = [
  "....wwh......",
  "...wwwwh.....",
  "...wwwkhyy...",
  "..wwwwwh.....",
];
const wings = [
  [
    "..g...........g..",
    "..gg.........gg..",
    "...ggg.....ggg...",
    "....ggggwgggg....",
    "..yyhkwwwwww.....",
    "....hwwwwwwd.....",
    ".....wwwww.......",
  ],
  [
    ".....hww.........",
    "..yyhkwwwwwd.....",
    "...gggwwwwggg....",
    "..ggg.wwww..ggg..",
    ".gg...........gg.",
    ".g.............g.",
  ],
];

// The same gull at the harbor's size, for the boat ride.
const bird = [
  "..hww....",
  ".yhkww...",
  "..hwwgg..",
  "..hwgggg.",
  "...wgggd.",
  "...wwgd..",
  "....o.o..",
];
const flying = [
  [".d.....d.", ".gg...gg.", "..ggwgg..", ".yhwwwg..", "...www..."],
  ["...hww...", ".yhkwwg..", ".ggwwwgg.", "gg.www.gg", "d.......d"],
];
// Head tucked under a wing on the bow.
const asleep = [".hwwg..", "hwwgggd", ".wggggd"];

function cloth(p) {
  const { body, fold, rim, ember, hair, hat: velvet, trim, scarf: wool } = p.lookout;
  return {
    k: body, d: fold, r: rim, q: ember, j: hair,
    h: velvet[0], i: velvet[1], H: velvet[2], t: trim[0], w: trim[1], T: trim[2],
    s: wool[0], S: wool[1], e: wool[2],
  };
}
const fur = p => ({ ...cloth(p), ...p.lookout.cat });

export function keeper(c, p) {
  spriteGrid(c, 0, 0, me, cloth(p));
}

export function keepercat(c, p) {
  spriteGrid(c, 0, 0, cat, fur(p));
  for (const [x, y] of tail) R(c, x, y, 1, 2, p.lookout.cat.k);
  if (christmas) spriteGrid(c, 0, 1, catHat, cloth(p));
}

export function gull(c, p) {
  spriteGrid(c, 0, 0, perch, p.lookout.gull);
}

/** Top-left corner for a sprite that sits with the middle of its bottom row on `seat`. */
const corner = (s, seat) => [seat.x - (s.w >> 1), seat.y - s.h];

export function drawKeeper(c, s, seat) {
  const [x, y] = corner(s, seat);
  c.drawImage(s.canvas, x, y);
}

/** The cat at the edge of the deck. Her tail flicks now and then. */
export function drawCat(c, p, s, seat, t, still, nudge = 0) {
  const [x, y] = corner(s, seat);
  c.drawImage(s.canvas, x + nudge, y);
  if (s.custom) return;
  const beat = still ? 0 : t % 5200;
  const lift = beat > 4300 ? Math.round(1.6 * Math.sin(((beat - 4300) / 900) * Math.PI * 3)) : 0;
  const { k, r } = p.lookout.cat;
  // Redraw the tip where it is this frame, with the lamp catching the top of it.
  tail.slice(-4).forEach(([u, v], i) => {
    R(c, x + nudge + u, y + v, 1, 2, k);
    if (lift && i > 1) R(c, x + nudge + u + lift, y + v - 1, 1, 2, k);
  });
  const [u, v] = tail.at(-1);
  R(c, x + nudge + u + lift, y + v - (lift ? 2 : 1), 1, 1, r);
}

/** The gull on the rail. `seat` is the top of the rail under its feet. */
export function drawGull(c, p, s, seat, t, still) {
  const [x, y] = corner(s, seat);
  if (s.custom || still || t % 9400 < 7100) return void c.drawImage(s.canvas, x, y);
  c.drawImage(s.canvas, 0, 4, s.w, s.h - 4, x, y + 4, s.w, s.h - 4);
  spriteGrid(c, x, y, perchAway, p.lookout.gull);
}

/** The gull coming in to land. (x, y) is the middle of its body. */
export function drawWings(c, p, x, y, t) {
  const frame = wings[Math.floor(t / 150) % 2];
  spriteGrid(c, x - 8, y - 4, frame, p.lookout.gull);
}

/** The cat mid-stride. (x, y) is her nose and the row her paws touch. */
export function drawDash(c, p, x, y, t) {
  const frame = dash[Math.floor(t / 110) % 2];
  spriteGrid(c, x - 25, y - frame.length + 1, frame, fur(p));
}

/** A mouse is a few pale pixels and a tail. (x, y) is its nose. */
export function drawMouse(c, p, x, y) {
  const [coat, shade] = p.lookout.mouse;
  R(c, x - 4, y - 1, 4, 2, coat);
  R(c, x - 1, y, 2, 1, coat);
  R(c, x - 3, y - 2, 1, 1, coat);
  R(c, x - 7, y, 3, 1, shade);
}

/** A cloud of breath beside my head that drifts up and thins. `age` runs from 0 to 1. */
export function drawBreath(c, p, seat, age) {
  const x = seat.x - 9, y = seat.y - 27;
  const rise = Math.round(age * 9), drift = Math.round(age * 8), grow = age > 0.3 ? 1 : 0;
  c.globalAlpha = 0.8 * (1 - age) ** 1.3;
  R(c, x - 4 - drift, y - rise, 4 + grow, 3, p.lookout.breath);
  R(c, x - 6 - drift - grow, y + 1 - rise, 3 + grow, 2, p.lookout.breath);
  R(c, x - 3 - drift, y - 2 - rise, 2 + grow, 2, p.lookout.breath);
  if (grow) R(c, x - 8 - drift, y - 1 - rise, 2, 1, p.lookout.breath);
  c.globalAlpha = 1;
}

export function drawFlight(c, p, x, y, t, facing) {
  const frame = flying[Math.floor(t / 130) % 2];
  c.save();
  c.translate(x, y);
  c.scale(facing, 1);
  spriteGrid(c, -4, -2, frame, p.lookout.gull);
  c.restore();
}

/** The gull standing in the boat, or asleep on its bow with a slow breath. */
export function drawBoatGull(c, p, x, y, t, awake, facing = 1) {
  if (awake) {
    c.save();
    c.translate(x, y);
    c.scale(facing, 1);
    spriteGrid(c, -4, -6, bird, p.lookout.gull);
    c.restore();
    return;
  }
  spriteGrid(c, x - 3, y - 2, asleep, p.lookout.gull);
  if (Math.sin(t / 1500) > 0.55) spriteGrid(c, x - 3, y - 3, [asleep[0]], p.lookout.gull);
}

/**
 * Faces for the dialogue box. Mine is cropped from the figure on the pier, so
 * it follows whatever is drawn there. The cat's is the head from the favicon.
 */
export function paintFace(c, who, visitor, p) {
  const { width, height } = c.canvas;
  c.clearRect(0, 0, width, height);
  if (who === "me") {
    c.drawImage(visitor.canvas, 4, visitor.h - 33, 24, 21, 0, height - 21, 24, 21);
    return;
  }
  const left = (width - 15) >> 1, top = height - 11;
  catHead(c, left, top, false);
  if (christmas) santaHat(c, p, left, top, true);
}
