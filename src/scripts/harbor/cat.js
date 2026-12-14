// Ginger cat on the pier. The office has its own larger sprite.
import { R } from "../pixel.js";
import { cream, ink, line, spriteGrid } from "./pixels.js";

const sitting = [
  ".oo.......oo...",
  ".owo.....owo...",
  ".oywoooowwyo...",
  ".owwwwwwwyyo...",
  "oyyywwwwwwyyo..",
  "oywkwywwkwwwo..",
  "owwkwywwkwwwo..",
  "owwwwwpwwwwwo..",
  ".oywwwwwwywo...",
  "..orrrrrrro....",
  "..oywwgwwwyoo..",
  ".oyywwwwwwyyo..",
  ".oyyywwwwwyyo..",
  ".oyyywwwwwyyo..",
  "..oywwoywwoo...",
  "...ooooooo.....",
];

function coat(day) {
  return {
    o: "#483048",
    w: day ? "#fff4d7" : "#f4d9b0",
    y: day ? "#ffae51" : "#eea050",
    p: "#d37463",
    k: ink,
    r: "#b83641",
    g: "#ffda5b",
  };
}

export function sittingCat(c, x, y, day) {
  spriteGrid(c, x, y, sitting, coat(day));
}

/** Her head and collar alone, closed off underneath, for a portrait. */
export function catHead(c, x, y, day) {
  spriteGrid(c, x, y, [...sitting.slice(0, 10), "..ooooooooo...."], coat(day));
}

export function animateCat(c, x, y, t, still) {
  const swing = Math.round(1.5 * Math.sin(t / 520));
  line(c, x + 10, y + 14, x + 16, y + 13, "#71384d", 3);
  line(c, x + 11, y + 14, x + 16, y + 13, "#ed9952", 2);
  line(c, x + 16, y + 13, x + 17 + swing, y + 10, "#f7bc75", 2);
  R(c, x + 17 + swing, y + 9, 2, 2, cream);
  if (!still && t % 4350 < 145) for (const dx of [3, 8]) R(c, x + dx, y + 5, 1, 1, cream);
}
