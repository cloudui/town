// A tuxedo in the pier cat's pose, drawn one pixel at a time for the room.
import { R } from "../pixel.js";
import { line, oval, spriteGrid } from "../harbor/pixels.js";

const tuxedo = [
  ".kk...........kk..",
  ".khk.........khk..",
  ".kspkk..kkkkkpsk..",
  ".kspbshhhsssbpbk..",
  ".khssbbbbbbbbbbk..",
  ".ksbbbbbbbbbbbbk..",
  "khbbbbbbbbbbbbbbk.",
  "ksbbegbbbbbegbbbk.",
  "ksbbggbbbwbggbbbk.",
  "ksbbbbbbwwbbbbbbk.",
  ".ksbbbwwwpwwbbbk..",
  "..kdwwwwwwwwwdk...",
  "...kkdddddddkk....",
  "...krrrrrrrrrk....",
  "....kswwywwwbkk...",
  "...khswwwwwwbbsk..",
  "...ksbbwwwwbbbbsk.",
  "..khbbbdwwdbbkbbk.",
  "..ksbbbbddbbbkbbk.",
  "..ksbkbbkbbbbkbbk.",
  "..kbbkbbkbbwwkbsk.",
  "...kkwwwkkwwwdkk..",
  "...kdwwwkdwwwdk...",
  "....kkkk.kkkkk....",
];

const coat = {
  k: "#1d182d",
  b: "#2b293d",
  s: "#404057",
  h: "#67627b",
  w: "#fff6df",
  d: "#d1bac0",
  p: "#e78b86",
  r: "#c74b49",
  e: "#fff6bf",
  g: "#d4ce79",
  y: "#ffcb52",
};
const moonlit = { ...coat, h: "#676a90", b: "#242239", w: "#e1d9d5", d: "#afa6bb", r: "#b54349" };

export function officeCat(c, x, feet, night, time) {
  const colors = night ? moonlit : coat;
  const y = feet - tuxedo.length;
  oval(c, x + 12, feet - 1, 14, 2, "#28162f75");
  // The tip curls up just short of the throw.
  const tip = x + 26 + Math.round(Math.sin(time / 520));
  line(c, x + 13, feet - 4, x + 22, feet - 5, colors.k, 4);
  line(c, x + 22, feet - 5, tip, feet - 10, colors.k, 4);
  line(c, x + 14, feet - 4, x + 22, feet - 5, colors.s, 2);
  line(c, x + 22, feet - 5, tip, feet - 10, colors.s, 2);
  R(c, tip, feet - 11, 2, 4, colors.k);
  R(c, tip, feet - 10, 1, 2, colors.h);
  spriteGrid(c, x, y, tuxedo, colors);
  if (time % 4350 > 4190) {
    for (const dx of [4, 11]) {
      R(c, x + dx, y + 7, 2, 1, colors.b);
      R(c, x + dx, y + 8, 2, 1, colors.h);
    }
  }
}
