// Shared sprite bounds in drawing order. Day and night art use the same anchors.
import { library, mall, shop } from "./harbor/buildings.js";
import { booth, cart, cat, mail, visitor } from "./harbor/neighbors.js";
import { christmas } from "./season.js";
import { pierTree } from "./christmas/tree.js";
import { canopyLift } from "./christmas/street.js";

function place(x, y, w, h, draw, headroom = 0) {
  return {
    x,
    y,
    w,
    h,
    headroom,
    draw(c, palette) {
      c.translate(-x, headroom - y);
      draw(c, palette);
    },
  };
}

export const harbor = {
  shop: place(240, 6, 134, 128, shop),
  library: place(108, 25, 158, 153, library),
  mall: place(-12, 94, 154, 146, mall),
  booth: place(136, 154, 46, 73, booth),
  cart: place(238, 114, 62, 73, cart, christmas ? canopyLift : 0),
  mailbox: place(188, 170, 32, 42, mail),
  tree: place(281, 154, 55, 85, pierTree),
  // Roomy enough for a hat above the head and a scarf blowing to the left.
  visitor: place(324, 221, 30, 36, visitor),
  cat: place(364, 234, 15, 16, cat, christmas ? 6 : 0),
};

// Follow the diagonal shopfronts, leaving the roof and upper floor for the directory.
export function mallSpot(x, y) {
  const u = x - 46,
    h = 238 - y - (u >> 1);
  if (u < 1 || h > 32) return "mall";
  return ["gh", "x", "in"][Math.min(2, Math.floor((u - 1) / 30))];
}
