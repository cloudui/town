// Small landmarks and the two friends on the pier.
import { sittingCat } from "./cat.js";
import { R } from "../pixel.js";
import { christmas } from "../season.js";
import { santaHat, scarf } from "../christmas/finery.js";
import { cameraSign, cocoaSign, counter, mittens, winterBench, canopyLift } from "../christmas/street.js";
import { block, cream, honey, ink, line, oval, poly, spriteGrid, wall } from "./pixels.js";

export function booth(c, p) {
  c.translate(10, 3);
  block(c, 146, 222, 22, 16, 37, p.day ? "#f88370" : "#ab475a", p.day ? "#b64856" : "#6d314f", "#c46366");
  wall(c, 146, 222, 22, 37, -1, (f) => {
    R(f, 1, 5, 14, 30, ink);
    R(f, 2, 6, 12, 25, "#532043");
    for (const i of [3, 7, 11]) {
      R(f, i, 6, 2, 22, "#a43b54");
      R(f, i, 6, 1, 20, "#d7585f");
    }
    R(f, 2, 5, 12, 2, cream);
    R(f, 16, 8, 5, 16, "#ffd5b2");
    for (let i = 0; i < 3; i++) {
      R(f, 17, 9 + i * 5, 3, 4, ink);
      R(f, 18, 10 + i * 5, 1, 2, honey);
    }
    R(f, 16, 26, 5, 2, ink);
    R(f, 0, 35, 22, 2, ink);
  });
  block(c, 146, 187, 24, 18, 4, "#fb8062", "#ad455e", "#e46765");
  block(c, 146, 184, 24, 18, 2, "#ffaf71", "#c55c65", "#ff9275");
  if (christmas) {
    block(c, 146, 183, 24, 18, 4, ...p.winter.snow.slice(1, 4));
    line(c, 146, 179, 169, 168, p.winter.snow[4], 2);
    line(c, 128, 170, 145, 179, p.winter.snow[3], 2);
  }
  wall(c, 132, 215, 13, 32, 1, (f) => {
    R(f, 0, 0, 2, 32, "#893956");
    R(f, 3, 6, 8, 14, "#a54a59");
    R(f, 4, 7, 6, 12, "#512941");
    for (let i = 0; i < 3; i++) R(f, 5, 8 + i * 4, 4, 2, "#ffb07e");
    R(f, 0, 30, 13, 2, ink);
  });
  R(c, 147, 157, 2, 17, ink);
  R(c, 156, 157, 2, 15, ink);
  if (christmas) return cameraSign(c, p);
  spriteGrid(
    c,
    141,
    154,
    [
      "......ooooooo......",
      "..ooo.owwwwwo......",
      ".ooooooooooooooooo.",
      "owwwwwwwwwwwwwwwwwo",
      "owbbbbbbwwwbbbbbywo",
      "owbbbbwwbbbwwbbbbyo",
      "oybbbwbbblbbbwbbsyo",
      "oybbbwbbblbbbwbbsyo",
      "oybbbwbbbbbbbwbbsyo",
      "oybbbbwwbbbwwbbbsyo",
      "oybbbbbbwwwbbbbbsyo",
      "oyyyyyyyyyyyyyyyyyo",
      ".ooooooooooooooooo.",
    ],
    { o: ink, w: cream, y: honey, b: "#50304c", s: "#a35765", l: "#98e8f4" },
  );
}

export function mail(c, p) {
  block(c, 202, 210, 10, 10, 3, ink, ink, "#7e5260");
  block(c, 202, 207, 4, 4, 10, "#d14c4f", "#842d49", "#ed7660");
  block(c, 202, 199, 14, 10, 14, "#df4849", "#93304b", "#ff8a6a");
  block(c, 202, 185, 16, 12, 3, "#ff795f", "#bc4651", "#ff9a70");
  wall(c, 202, 199, 14, 14, -1, (f) => {
    R(f, 2, 2, 10, 2, ink);
    R(f, 2, 4, 10, 1, "#ff9160");
    R(f, 3, 6, 8, 6, cream);
    line(f, 3, 6, 7, 9, "#bc5457");
    line(f, 7, 9, 10, 6, "#bc5457");
  });
  R(c, 193, 183, 1, 10, "#ff8863");
  line(c, 200, 199, 213, 193, "#7d3244", 2);
  line(c, 191, 194, 200, 199, "#682343", 2);
  line(c, 196, 188, 196, 194, "#4e2940", 3);
  R(c, 194, 186, 5, 4, honey);
  line(c, 188, 176, 202, 183, "#ffb479");
  if (christmas) {
    block(c, 202, 183, 16, 12, 3, ...p.winter.snow.slice(1, 4));
    line(c, 202, 180, 217, 173, p.winter.snow[4], 2);
    spriteGrid(c, 192, 178, ["gg....g", ".gl.glg", ".ggRgg.", "...rR.."], {
      g: p.winter.fir[2], l: p.winter.fir[4], R: p.winter.red[2], r: p.winter.red[1],
    });
  }
}

function wheel(c, x, y) {
  oval(c, x, y, 4, 5, ink);
  oval(c, x, y, 3, 4, "#cc7b66");
  oval(c, x, y, 2, 3, "#4c354e");
  R(c, x, y - 3, 1, 7, "#d99471");
  R(c, x - 2, y, 5, 1, honey);
  R(c, x, y, 1, 1, cream);
}

export function cart(c, p) {
  c.translate(6, 3);
  wheel(c, 249, 171);
  block(c, 262, 177, 28, 16, 13, "#ea8866", "#aa4655", "#ffcf8e");
  wall(c, 262, 177, 28, 13, -1, (f) => {
    R(f, 1, 1, 26, 11, "#ebb67f");
    for (let i = 2; i < 28; i += 4) R(f, i, 2, 2, 10, "#db7665");
    if (christmas) return;
    oval(f, 14, 6, 6, 5, "#bc4852");
    spriteGrid(f, 11, 2, ["..ww..", ".wwww.", "wpwwpw", "ppwwpp", ".yyyy.", "..yy..", "..yy.."], { w: cream, p: "#ffb4b2", y: honey });
  });
  block(c, 262, 165, 30, 18, 3, "#ae4f52", "#723750", p.day ? "#ffd993" : "#ca8773");
  const lift = christmas ? canopyLift : 0;
  const pole = christmas ? 253 : 255;
  R(c, pole, 130 - lift, 4, 24 + lift, "#863d47");
  R(c, pole + 1, 131 - lift, 1, 23 + lift, "#ffc27e");
  line(c, pole + 1, 147 - lift, 246, 142 - lift, "#784153", 2);
  if (christmas) {
    cocoaSign(c, p);
    counter(c, p);
  } else for (let i = 0; i < 3; i++) {
    const x = 264 + i * 7,
      y = 155 - i * 3;
    poly(
      c,
      [
        [x - 3, y],
        [x + 4, y],
        [x + 1, y + 6],
      ],
      "#d58847",
    );
    oval(c, x, y - 2, 4, 4, "#9f4750");
    oval(c, x, y - 2, 3, 3, ["#e8657e", "#f6c384", "#76cbbc"][i]);
    R(c, x - 1, y - 4, 2, 1, cream);
  }
  wheel(c, 266, 176);
  wheel(c, 286, 166);
  // Scalloped parasol. Stripes fan out from the finial.
  const x = 260,
    y = 114 - lift;
  oval(c, x, y + 18, 26, 6, "#9f4350");
  for (let i = -4; i < 4; i++) {
    const a = Math.round(27 * Math.sin((i * Math.PI) / 8)),
      b = Math.round(27 * Math.sin(((i + 1) * Math.PI) / 8));
    const h = 16 + Math.round(6 * Math.cos((i * Math.PI) / 8)),
      j = 16 + Math.round(6 * Math.cos(((i + 1) * Math.PI) / 8));
    poly(
      c,
      [
        [x, y],
        [x + Math.round(b * 0.62), y + 4],
        [x + b, y + j],
        [x + a, y + h],
        [x + Math.round(a * 0.62), y + 4],
      ],
      i % 2 ? "#e8585c" : p.day ? "#fff4cc" : "#f7cc95",
    );
    line(c, x + a, y + h, x + b, y + j, i % 2 ? "#bc384f" : "#e19972", 4);
    line(c, x + a, y + h, x + b, y + j, i % 2 ? "#ff8663" : cream);
    oval(c, x + Math.round((a + b) / 2), y + Math.round((h + j) / 2) + 3, Math.floor((b - a) / 2), 2, i % 2 ? "#b93952" : "#ffc485");
    R(c, x + a, y + h + 4, 1, 2, cream);
  }
  oval(c, x, y, 2, 2, honey);
  if (christmas) {
    oval(c, x, y + 2, 10, 2, p.winter.snow[2]);
    oval(c, x, y + 1, 8, 2, p.winter.snow[4]);
  }
  R(c, x - 1, y - 2, 2, 1, cream);
}

// The slatted bench at the end of the pier. The figure is a separate sprite so a PNG can replace it.
export function bench(c, p) {
  if (christmas) return winterBench(c, p);
  for (const x of [331, 351]) {
    R(c, x, 246 + ((x - 331) >> 1), 3, 15, ink);
    R(c, x + 9, 242 + ((x - 331) >> 1), 2, 13, ink);
  }
  block(c, 353, 258, 12, 24, 3, "#884657", "#572f43", "#c97954");
  R(c, 340, 232, 2, 14, ink);
  R(c, 362, 243, 2, 14, ink);
  for (let i = 0; i < 3; i++) line(c, 340, 232 + 5 * i, 364, 244 + 5 * i, "#914951", 4);
  line(c, 340, 232, 364, 244, "#f39a65");
}

export function visitor(c, p) {
  // Feet dangling from the bench, collar turned up against the drizzle.
  spriteGrid(
    c,
    334,
    228,
    [
      ".......kkk........",
      ".....kkhhhk.......",
      "....khhhhkkk......",
      ".....kkkkk........",
      "....kkkkkkkkk.....",
      "...khhhdhhddkk....",
      "..khhhddhhhddkk...",
      "..khdddhhdddddkk..",
      ".khdddddddhdhddk..",
      ".khdddhddhddhdddk.",
      ".khdhdhhdfdhffddk.",
      ".kddhdhfffdfffddk.",
      ".kddhdffbfffbffdk.",
      ".kkddfffbfffbffdk.",
      "..kddfrrffffffrk..",
      "..okkfffffffffk...",
      "..oyykkkkfffko....",
      ".oywyyoowwwyyo....",
      ".oyyywwoooyooyo...",
      ".oyyoyyyybyoywo...",
      ".oyyoyyyysyofyfo..",
      ".offoyyyybyokkk...",
      ".okkyyyyyyyokkk...",
      "..oyyyyyyyyoohhk..",
      "..okkkkoookkhhhk..",
      "...khhhk..kwwwk...",
      "...khhhk...kkk....",
      "...kwwwk..........",
      "....kkk...........",
    ],
    { k: ink, h: "#54425b", d: "#362d45", b: "#412438", f: "#f4bc85", r: "#e6755c", y: "#ffbf31", o: "#c1612d", w: cream, s: honey },
  );
  if (christmas) {
    scarf(c, p);
    mittens(c, p);
  } else if (p.day) {
    // A little camera slung around the visitor’s neck.
    line(c, 338, 244, 342, 250, ink);
    line(c, 347, 245, 346, 248, ink);
    spriteGrid(c, 341, 247, [".kk......", "kwwwwwwwk", "kkkdwdkkk", "kkdbbbdkk", "kkdbwbdkk", "kkkdddkkk", "kkkkkkkkk"], {
      k: ink,
      w: "#fbefc8",
      d: "#8896ad",
      b: "#294263",
    });
  }
}

export function cat(c, p) {
  sittingCat(c, 364, 234, p.day);
  if (christmas) santaHat(c, p, 364, 234, true);
}
