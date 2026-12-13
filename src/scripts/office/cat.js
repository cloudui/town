// A tuxedo with the pier cat's face, white bib and socks.
import { R } from "../pixel.js";
import { oval, spriteGrid } from "../harbor/pixels.js";
import { christmas } from "../season.js";
import { santaHat } from "../christmas/finery.js";

const tuxedo = [
  "..kkk.........kkk..",
  "..khsk.......khbk..",
  "..kspkk.....kkpbk..",
  "..ksppbkkkkkbppbk..",
  "..khbbshhhssbbbbk..",
  "..ksbbbbbbbbbbbbk..",
  ".khbbbbbbbbbbbbbbk.",
  ".ksbbegbbbbbegbbbk.",
  ".ksbbggbbbbbggbbbk.",
  ".kbbbggbbwbbggbbbk.",
  ".kbbbbbbwwbbbbbbbk.",
  ".kbbbbwwwpwwwbbbbk.",
  "..ksbwwwwwwwwwbbk..",
  "...kkdddddddddkk...",
  "....krrrrrrrrrk....",
  "...khswwwywwwbsk...",
  "...ksbwwwwwwwbbk...",
  "...ksbbwwwwwbbbk...",
  "..khsbbbwwwbbbbsk..",
  "..ksbbbbdddbbbbsk..",
  "..ksbbbbbbbbbbbsk..",
  "...kbbwwwkbwwwbk...",
  "...kdwwwwkwwwwdk...",
  "....kkkkkkkkkkk....",
];

export function officeCat(c, x, feet, palette, time) {
  const colors = palette.tuxedo;
  const y = feet - tuxedo.length;
  oval(c, x + 12, feet - 1, 12, 2, colors.shadow);

  // Draw the curl in rows to keep its width as the tip swings.
  const swing = 3 + Math.round(2 * Math.sin(time / 520));
  R(c, x + 14, feet - 5, 10, 4, colors.k);
  for (let i = 0; i < 7; i++) {
    const left = x + 21 + Math.round((swing * i) / 6);
    R(c, left - 1, feet - 4 - i, 4, 1, colors.k);
    R(c, left, feet - 4 - i, 2, 1, i < 4 ? colors.s : colors.h);
  }
  R(c, x + 21 + swing, feet - 11, 2, 1, colors.k);
  R(c, x + 14, feet - 4, 8, 2, colors.s);

  spriteGrid(c, x, y, tuxedo, colors);
  if (christmas) santaHat(c, palette, x, y);
  if (time % 4350 > 4190) {
    for (const dx of [5, 12]) {
      R(c, x + dx, y + 7, 2, 2, colors.b);
      R(c, x + dx, y + 9, 2, 1, colors.h);
    }
  }
}
