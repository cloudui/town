// The booth's little tuxedo redrawn at the rooms' 24-pixel scale.
import { R } from "../pixel.js";
import { oval, spriteGrid } from "../harbor/pixels.js";
import { christmas } from "../season.js";
import { santaHat } from "../christmas/finery.js";

const tuxedo = [
  "..kkk.........kkk..",
  "..kpkk.......kkpk..",
  "..kppk.......kppk..",
  "..kbppkkkkkkkppbk..",
  "..kbbbbbbbbbbbbbk..",
  "..kbbbbbbbbbbbbbk..",
  ".kbbbbbbbbbbbbbbbk.",
  "kbbbbbbbbbbbbbbbbbk",
  "kbbbbgbbbbbbbgbbbbk",
  "kbbbbgbbbwbbbgbbbbk",
  "kbbbbgbbwwwbbgbbbbk",
  "kbbbbbbwwpwwbbbbbbk",
  ".kbbbbwwwwwwwbbbbk.",
  "..kbbwwwwwwwwwbbk..",
  "...krrrrrrrrrrrk...",
  "...krrrrrrrrrrrk...",
  "...kbbwwwywwwbbk...",
  "...kbbwwwwwwwbbk...",
  "..kbbbbwwwwwbbbbk..",
  "..kbbbbbwwwbbbbbk..",
  "..kbbbbbbwbbbbbbk..",
  "...kbwwwbkbwwwbk...",
  "...kbwwwbkbwwwbk...",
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
    R(c, left, feet - 4 - i, 2, 1, colors.b);
  }
  R(c, x + 21 + swing, feet - 11, 2, 1, colors.k);
  R(c, x + 14, feet - 4, 8, 2, colors.b);

  spriteGrid(c, x, y, tuxedo, colors);
  if (christmas) santaHat(c, palette, x, y);
  if (time % 4350 > 4190) {
    for (const dx of [5, 13]) {
      R(c, x + dx, y + 8, 1, 3, colors.b);
      R(c, x + dx - 1, y + 10, 3, 1, colors.g);
    }
  }
}
