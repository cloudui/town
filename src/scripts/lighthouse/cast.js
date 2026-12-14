// The gallery seen from behind. The three seated sprites can be replaced independently.
import { christmas } from "../season.js";
import { R } from "../pixel.js";
import { line, oval, spriteGrid } from "../harbor/pixels.js";

export const sizes = { keeper: [31, 39], keepercat: [25, 22], gull: [20, 15] };

// A little light from the lantern on the left shoulder, wool hat and the ends of the scarf.
export function keeper(c, p) {
  // The same red wool and striped scarf as the Santa on the pier.
  const { red, snow } = p.winter;
  const colors = { ...p.lookout.coat };
  if (christmas) Object.assign(colors, {
    a: red[2], o: red[1], y: red[3], R: red[2], r: red[1], s: red[3], d: snow[2],
  });
  spriteGrid(c, 1, 0, [
    "............kkkkkk...........",
    "..........kttffssRkk.........",
    ".........ktfssRRRRrrk........",
    ".......ktfsRRRRRRRrrrk.......",
    "......kfsRRsRRRRRRRrrrk......",
    ".....kfRRrsRRRRRrrrrrrk......",
    "....kfRrrRRRRRrrrrrrrrrk.....",
    "...kfRrkRRRRrrrrrrrrrrrk.....",
    "..ktwrktttttwwwwwwwwwwddk....",
    ".ktwwkwwwwwwwwwwwwddddddk....",
    ".kwwdkddddddddddddddddddk....",
    "..kdk.kekhhhhhbbhhhkhhkk.....",
    "...k..kfhhhbhhhhhhhhhhkk.....",
    "......kfhhhhhkhhhhhkhhkk.....",
    "......kebhhhhhhhhhhhhhhk.....",
    ".......kebhhhkhhhhhhhhk......",
    ".......kwkkhhhhkhhhkkfk......",
    "......ktwwwkkkkkkkkwwddk.....",
    ".....kttwwwwwwwwwwdddddk.....",
    "....ktttwwdwwwwddddddddk.....",
    "...kYkkddddddddddddddooyk....",
    "..kYYyrRRRroooooooooroaaok...",
    "..kYyyRRRrooaaaaaaooooaaok...",
    ".kYYywwwwryyaaaaaaaaaaaaook..",
    ".kYyawwdkyyaaaaaaaaaaaoaook..",
    ".kYyrRRrkaaaaaaaaaaaaaoaook..",
    ".kyyRRrkkaaaaaaaaaaaaaooook..",
    "kyyarRrkaaaaaaaaaaaaaaaooook.",
    "kyaakkkkaaaaaaaaaaaaaaaooook.",
    "kyaaakkoaaaaaaaaaaaaaaoooook.",
    "kyaaakooaaaaaaaaoooooooooook.",
    "kyaaokkkkkkkkkkkkkkkkkkkoook.",
    "kaaookbhhhhhhhhhhhhhhhhkoook.",
    "kaaookkooooooooooooooookkook.",
    "kbbbkkaakaooooooooooookaabbk.",
    "kbhhkkkaakkkkkkkkkkkkkaaahhk.",
    "khhkkkhhkkkkkkkkkkkkkkkhhhhk.",
    ".kkkkkhhhhhhhhhhhhhhhhkkkkk..",
    "......kkkkkkkkkkkkkkkk.......",
  ], colors);
  spriteGrid(c, 0, 7, [".kkk.", "kttwk", "kwwwk", "kdddk", ".kkk."], colors);
}

// The pier cat has a ginger saddle and a white tip to her tail.
export function keepercat(c, p) {
  spriteGrid(c, 0, 0, [
    ".k............k..",
    ".hkk........kyk..",
    ".hyyk......kyok..",
    ".hyyyk....kyoobk.",
    ".hyooyhhhyyoobbk.",
    ".hyyhyoooyyoobbk.",
    "khyyyyooyyyyobbk.",
    "khyyyooyyyooobbk.",
    "khhyyooooooobbbk.",
    ".khyyoooobbbbbk..",
    "..khhdooooodbk...",
    "...krrrrrrrrk....",
    "...khyyyoyobk....",
    "..khhyoooooobk...",
    "..khyyoooobbbk...",
    ".khoyyyooobbbbk..",
    ".khyoooooobbbbk..",
    ".khyooooobbbbbk..",
    "khoyyyooobbbbbbk.",
    "khyooooobbbbbbdk.",
    ".kwdbbbbbbbbbdk..",
    "..kkkkkkkkkkkk...",
  ], p.lookout.fur);
  spriteGrid(c, 13, 14, [".........wk.", "........kwk.", "........kydk", "........kyok", ".......kyobk","kk....kyobk.","oyyyyyoobk..","kkkkkkkkk..."], p.lookout.fur);
}

export function gull(c, p) {
  spriteGrid(c, 0, 0, [
    "...........hhhh.....",
    "..........hwwwwk....",
    ".........hwwwwwwk...",
    ".........hwwwkwwyy..",
    ".........kwwwwwwyyy.",
    "........hddwwwwwk...",
    "......hddgggwwwwk...",
    "....hddggggggwwwk...",
    "..kddggggggggwwk....",
    "kkggggggggggwwk.....",
    ".kkkkgggggggwk......",
    ".....kkkkkkkk.......",
    "........k..k........",
    "........k..k........",
    "........kk.kk.......",
  ], p.lookout.perch);
}

// In the close view the lamp only catches the leading edge of the wing.
// Keep the perch sprite's head in view as the wing folds against its back.
const landingMs = 880;
const landingWing = [
  [
    ".h...........", ".hh..........", "..hd.........", "..hwd........",
    "...hwwd......", "....hwwdd....", "....dwwwgd...", ".....dwwggd..",
    "......dwwggd.", ".......dggggk",
  ],
  ["hhhhdddd.....", ".ddwwwwwddd..", "...dwwwwwggd.", ".....dggggggk", "........kkkk."],
  ["........hhddk", "......hdwwwgk", "....hdwwwggk.", "...ddwwggkk..", "..dwgggkk....", ".dgggkk......", "kgkk........."],
];

function settle(c, p, s, geo, t) {
  const { bird, rail, source } = geo;
  const remaining = (1 - t / landingMs) ** 1.45;
  const x = bird - Math.round(Math.min(42, bird - source.x + 6) * remaining);
  const y = rail(bird) - 25 - Math.round(65 * remaining);
  // Extend the feet just before touching down.
  const h = t > 620 ? s.h : s.h - 3;
  c.drawImage(s.canvas, 0, 0, s.w, h, x - 10, y - s.h, s.w, h);
  const stroke = [0, 1, 2, 1][Math.floor(t * 10 / landingMs) % 4];
  spriteGrid(c, x - 12, y - [17, 11, 9][stroke], landingWing[stroke], p.lookout.perch);
}

// Her face turns toward the mouse. Keep the pier cat's uneven ginger
// patches, the stripe between her eyes and the pink nose in every pose.
const chaseFace = [
  "..ss............",
  "..swk.......kk..",
  "..sywk.....kwk..",
  "..sywwkkkkwwwk..",
  "..syywwwwwwwyok.",
  ".syyyywwwwwwwyk.",
  ".soyyyywwwwwwyk.",
  "sooyywwkwywwkwdk",
  "sooywwwkwywwkwwk",
  ".soywwwwwwpwwwk.",
  "..koywwwwwwwydk.",
  "...kbddwwwwwdk..",
];

// Gather, push off, reach and land. The collar sits just under her chin.
const strides = [
  [
    "..ss.....................",
    ".swwk....................",
    ".swwk..kkkkkk............",
    ".syyk.syyyyyykk..........",
    ".syyksyyooyyyyyk.........",
    "..soyyyyyoyyyyykk........",
    "...koyyyyyyyyyoork.......",
    "....koyyyooooyyyrrk......",
    ".....kyyyooywwyyrrrk.....",
    ".....koyywwwwwwyyrrrrk...",
    "......koywdkkddwwwwgwk...",
    ".......koyyk.kdkwyywk....",
    "........kwwk..kwwwkk.....",
    "........kwwwk.kwwk.......",
    ".........kkk...kk........",
  ],
  [
    ".........................",
    ".ss......................",
    "swwk.....................",
    "swwk.....kkkkk...........",
    ".syyk..ksyyyyykkk........",
    "..syyksyyyoyyyyyykk......",
    "...syyyyyyoyyyyyyk.......",
    "....koyyyyyyyoyyrwk......",
    ".....koyyyowwwyyrrrk.....",
    "......koywwwwwyyyrrrrkk..",
    ".....koyydkkkkdwwwwgwwk..",
    "....koywkddk..kdkkkwwwk..",
    "...kwwwkkdddk..kk..kkk...",
    "..kwwwk..kkk.............",
    "...kkk...................",
  ],
  [
    ".........................",
    ".........................",
    ".........................",
    ".ss......................",
    "swwkk....................",
    ".swwykkkkkkkkkkk.........",
    "..kooyyyyoyyyyyykk.......",
    "....koyyyoyyyyyyrwk......",
    ".....kyyyyyyoyyrwwwk.....",
    "....kyyyoywwwwwyrrrwk....",
    "...kyywwwwwwwwyyyrrrrk...",
    ".kkwwwkddkkkkkwwwwwgwkk..",
    "kwwwkk.kdddk..kddkwwwwwkk",
    ".kkk....kkk....kkkwwwwwwk",
    "...................kkkkk.",
  ],
  [
    ".........................",
    ".........................",
    ".........................",
    ".ss......................",
    "swwk...kkkkk.............",
    "swwykksyyyyykkk..........",
    ".koyyyyyyoyyyyykk........",
    "..kkoyyyyoyyyyyyrk.......",
    "....koyyyyyyoyyrwwwk.....",
    ".....koyyywwwwwrrwwwk....",
    "......koyywwwwwyrrrrrk...",
    ".......koywwkdwwwdwgwk...",
    "........kwwwkkddkkywwk...",
    ".........kkk..kk..kwwwk..",
    "...................kkk...",
  ],
];

function runner(c, p, x, y, age) {
  const stride = Math.floor(age / 80) % strides.length;
  const colors = p.lookout.runner;
  spriteGrid(c, x - 29, y - 15, strides[stride], colors);
  spriteGrid(c, x - 14, y - (stride < 2 ? 18 : 17), chaseFace, colors);
}

// The mouse squeaks, she turns and spots it, it bolts and she is after it.
// `still` is the one frame shown to visitors who prefer still art.
export const chaseMs = { notice: 800, bolt: 1600, leap: 1900, run: 1500, end: 3800, still: 1100 };
const mouse = [
  "...........kkk.....",
  "..........khhhk....",
  ".......kkkhppphkk..",
  "......khhbhppphhk..",
  ".....khoobkhphhhhk.",
  ".....kobbbokkhhkhk.",
  ".pp..kbbbbbboohhhhp",
  "p..ppkbbboooddddkk.",
  ".....pkbboddddk....",
  ".......pp....pp....",
];
// The pink tail trails behind as the paws tuck in.
const mouseStep = [
  ...mouse.slice(0, 6),
  ".....kbbbbbboohhhhp",
  "pp...kbbboooddddkk.",
  "..ppppkbboddddk....",
  ".........pp.pp.....",
];
const mouseWaiting = mouse.map(row => [...row].reverse().join(""));

function seated(c, s, x, y, lift = 0, trim = 0) {
  const left = x - Math.floor(s.w / 2), top = y - s.h + trim, h = s.h - trim;
  if (s.custom || !lift) return c.drawImage(s.canvas, 0, trim, s.w, h, left, top, s.w, h);
  // Only the white tip moves. Keep the hip planted on the boards.
  c.drawImage(s.canvas, 0, trim, 21, h, left, top, 21, h);
  c.drawImage(s.canvas, 21, trim, 4, h, left + 21, top - lift, 4, h);
}

// Tuck the chin into the scarf and lift the shoulders in two short tremors.
// Split at the scarf and the plain band of coat so the seat stays planted.
const shiverFrames = [[0, 1], [-1, 2], [0, 2], [1, 1], [0, 1], [-1, 2], [0, 1], [0, 1]];
function drawShiver(c, p, s, x, y, frame) {
  const [dx, lift] = shiverFrames[frame];
  const left = x - (s.w >> 1), top = y - s.h;
  c.drawImage(s.canvas, 0, 0, s.w, 16 - lift, left + dx, top + 1, s.w, 16 - lift);
  c.drawImage(s.canvas, 0, 17, s.w, 12, left, top + 17 - lift, s.w, 12);
  const hem = 29 - lift;
  c.drawImage(s.canvas, 0, hem, s.w, s.h - hem, left, top + hem, s.w, s.h - hem);

  // A pair of little frost-colored ripples on either side of the coat.
  c.save();
  c.globalAlpha = Math.min(1, (frame + 1) / 2, (shiverFrames.length - frame) / 3);
  for (const side of [-1, 1]) {
    const u = x + side * (15 + lift), v = y - 18 - lift;
    for (const [i, offset] of [0, 1, 1, 0, 0, 1, 1].entries()) {
      R(c, u + offset * side, v + i, 1, 1, p.winter.frost);
      if (i > 0 && i < 5) R(c, u + (offset + 3) * side, v + i, 1, 1, p.winter.snow[3]);
    }
  }
  c.restore();
}

export function company(c, p, sprites, geo, t, { scratch, chase, shiver, breath, reply, step, landing }, calm) {
  const { center, seats, rail, bird } = geo;
  const x = center - 11, y = seats, cat = center + 15;
  const shadow = p.reading.dim;
  const swat = calm ? step?.scratch : scratch >= 0 && scratch < 400;
  const lean = step?.sound === "purr" && !sprites.keepercat.custom;
  oval(c, x, y, 18, 3, shadow);
  const frame = calm ? 2 : Math.floor(shiver / 90);
  if (shiver != null && frame < shiverFrames.length && !sprites.keeper.custom) {
    drawShiver(c, p, sprites.keeper, x, y, frame);
  } else seated(c, sprites.keeper, x - (swat && !calm ? 2 : 0), y);
  // A glimpse of the pier portrait in profile, tucked between the hat and scarf.
  if ((step?.turn || step?.chase) && !sprites.keeper.custom) {
    spriteGrid(c, x - 1, y - 28, [
      "hmhmhhHHmmk..",
      "hhmmhmmhmhhk.",
      "hmHmmmpmmmhk.",
      "hhmmmpppppmk.",
      "hmmpppppipmk.",
      "hhmppccpippk.",
      ".hkkpppppppk.",
      "....kpppppk..",
    ], p.lookout.coat);
  }
  const { notice, bolt, leap, run: runMs } = chaseMs;
  if (chase == null || chase < leap) {
    oval(c, cat - 1, y, 11, 2, shadow);
    const flick = t % 4900;
    const lift = !calm && (reply < 650 || flick < 520) ? 1 : 0;
    const turn = chase >= notice && !sprites.keepercat.custom;
    // Keep her seated from the collar down while she looks round.
    seated(c, sprites.keepercat, cat - (swat || lean ? 3 : 0), y, lift, turn ? 11 : 0);
    if (chase >= notice) {
      if (turn) {
        spriteGrid(c, cat - 10, y - 23, chaseFace, p.lookout.runner);
        spriteGrid(c, cat - 3, y - 11, ["rrrk", ".ydk", "..wdk", "..odk", "...bk"], p.lookout.runner);
      }
      const pop = chase - notice < 90 ? 1 : 0;
      spriteGrid(c, cat - 5, y - 33 + pop, [
        "kkkk", "kyyk", "kyyk", "kyyk", "kyyk", "kkkk", "kyyk", "kkkk",
      ], { k: p.lookout.fur.k, y: p.winter.gold[3] });
    }
    if (swat && !sprites.keepercat.custom) {
      spriteGrid(c, cat - 16, y - 15, ["kkk.....","kwwkk...","kwwyykkk",".kkbyyyk","...kkkkk"], p.lookout.fur);
      for (const dx of [0, 3, 6]) line(c, cat - 17 + dx, y - 19, cat - 19 + dx, y - 15, p.winter.gold[3]);
    }
  }
  if (chase != null && chase < leap + runMs) {
    const run = (age, lead) => {
      const u = Math.max(0, Math.min(1, age / runMs));
      const left = cat + lead;
      const x = Math.round(left + (geo.W + 34 - left) * u ** 1.6);
      return [x, rail(x) + 9 + Math.round(6 * u)];
    };
    if (chase < bolt + runMs) {
      const age = chase - bolt;
      const [mx, my] = run(age, 37);
      const left = mx - mouse[0].length + 1;
      const pose = age < 0 ? mouseWaiting : age % 160 < 80 ? mouse : mouseStep;
      // The tail switches sides, but the shadow stays under the belly.
      oval(c, mx - (age < 0 ? 12 : 7), my, 7, 1, shadow);
      spriteGrid(c, left, my - mouse.length, pose, p.lookout.mouse);
      if (calm || chase < 450) {
        line(c, left - 1, my - 9, left - 3, my - 12, p.winter.gold[3]);
        line(c, left - 3, my - 6, left - 5, my - 7, p.winter.gold[3]);
      }
    }
    if (chase >= leap) {
      const [cx, cy] = run(chase - leap, 9);
      oval(c, cx - 12, cy, 12, 2, shadow);
      if (sprites.keepercat.custom) seated(c, sprites.keepercat, cx - 12, cy);
      else runner(c, p, cx, cy, chase - leap);
    }
  }
  if (landing && !calm && !sprites.gull.custom && t < landingMs) settle(c, p, sprites.gull, geo, t);
  else {
    const nod = !calm && t % 8300 > 7790 && !sprites.gull.custom;
    seated(c, sprites.gull, bird, rail(bird) - 25 + (nod ? 1 : 0));
  }
  if (breath != null && breath < 3000) {
    const u = calm ? 0.25 : (breath % 1500) / 1500;
    c.globalAlpha = (1 - u) * 0.7;
    const bx = x + 13 + Math.round(10 * u), by = y - 23 - Math.round(10 * u);
    oval(c, bx, by, 2 + Math.floor(u * 3), 1 + Math.floor(u * 3), p.winter.frost);
    R(c, bx - 3, by + 1, 3, 1, p.winter.frost);
    c.globalAlpha = 1;
  }
}
